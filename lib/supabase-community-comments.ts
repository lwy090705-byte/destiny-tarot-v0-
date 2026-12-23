import { formatCommunityPostDate } from '@/lib/supabase-community-posts'
import { piAuthHeaders } from '@/lib/pi-session-client'

export type CommunityCommentRow = {
  id: string
  created_at: string
  post_id: string
  author: string
  content: string
  /** Requires is_hidden on community_comments — see supabase/community_hidden_columns.sql */
  is_hidden: boolean
  hidden_by: string | null
  hidden_at: string | null
}

export type CommunityCommentInsert = {
  post_id: string
  author: string
  content: string
}

export type CommunityCommentView = {
  id: string
  author: string
  date: string
  text: string
  isHidden: boolean
}

function mapRawRow(row: Record<string, unknown>): CommunityCommentRow {
  return {
    id: String(row.id ?? ''),
    created_at: String(row.created_at ?? ''),
    post_id: String(row.post_id ?? ''),
    author: String(row.author ?? ''),
    content: String(row.content ?? ''),
    is_hidden: row.is_hidden === true,
    hidden_by: row.hidden_by != null ? String(row.hidden_by) : null,
    hidden_at: row.hidden_at != null ? String(row.hidden_at) : null,
  }
}

export function mapCommentRowToView(row: CommunityCommentRow): CommunityCommentView {
  return {
    id: row.id,
    author: row.author,
    date: formatCommunityPostDate(row.created_at),
    text: row.content,
    isHidden: row.is_hidden,
  }
}

export type FetchCommunityCommentsOptions = {
  includeHidden?: boolean
  /**
   * Logged-in nickname (shadow hide): hidden comments authored by this viewer
   * are returned as ordinary comments. Ignored when `includeHidden` is true.
   */
  viewer?: string | null
}

/** Load comments for a post, oldest first, via the shared API. Never throws. */
export async function fetchCommunityCommentsByPostId(
  postId: string,
  options?: FetchCommunityCommentsOptions
): Promise<CommunityCommentRow[]> {
  const id = postId.trim()
  if (!id) return []
  const includeHidden = options?.includeHidden === true
  const viewer = (options?.viewer ?? '').trim()

  try {
    const search = new URLSearchParams()
    search.set('postId', id)
    if (includeHidden) {
      search.set('includeHidden', '1')
    } else if (viewer) {
      search.set('viewer', viewer)
    }

    const res = await fetch(`/api/shared/community/comments?${search.toString()}`, {
      cache: 'no-store',
    })
    if (!res.ok) {
      console.error('[community_comments] fetch API failed', res.status)
      return []
    }

    let body: { comments?: Record<string, unknown>[] } = {}
    try {
      body = (await res.json()) as typeof body
    } catch {
      return []
    }

    const visible = (body.comments ?? []).map((row) => mapRawRow(row))
    console.log('[community_comments] fetch success', {
      post_id: id,
      visible: visible.length,
      includeHidden,
      viewer: includeHidden ? null : viewer || null,
    })
    return visible
  } catch (err) {
    console.error('[community_comments] fetch error', err)
    return []
  }
}

/**
 * Insert a comment through POST /api/shared/community/comments (service_role).
 * `community_comments` is locked for anon writes (see supabase/all_tables_rls_lock.sql).
 * The API also bumps community_posts.comments_count, so callers must not.
 * Never throws.
 */
export async function insertCommunityComment(
  row: CommunityCommentInsert
): Promise<CommunityCommentRow | null> {
  const payload = {
    post_id: row.post_id.trim(),
    author: row.author.trim(),
    content: row.content.trim(),
  }

  if (!payload.post_id || !payload.content) return null

  try {
    const res = await fetch('/api/shared/community/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        postId: payload.post_id,
        author: payload.author,
        content: payload.content,
      }),
    })

    let body: { comment?: Record<string, unknown> } = {}
    try {
      body = (await res.json()) as typeof body
    } catch {
      /* ignore */
    }

    if (!res.ok || !body.comment) {
      console.error('[community_comments] insert API failed', res.status)
      return null
    }

    console.log('[community_comments] insert success (api)', body.comment)
    return mapRawRow(body.comment)
  } catch (err) {
    console.error('[community_comments] insert error', err)
    return null
  }
}

/** Delete one comment via secured API only (no anon DELETE fallback). */
export async function deleteCommunityComment(
  commentId: string,
  nickname?: string
): Promise<{ ok: boolean; status: number; message: string }> {
  const id = commentId.trim()
  if (!id) {
    return { ok: false, status: 400, message: '잘못된 댓글입니다.' }
  }

  try {
    const res = await fetch('/api/community/comment-mutate', {
      method: 'POST',
      credentials: 'include',
      headers: piAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        action: 'delete',
        commentId: id,
      }),
    })
    let payload: { error?: string; reason?: string } = {}
    try {
      payload = (await res.json()) as typeof payload
    } catch {
      /* ignore */
    }
    if (!res.ok) {
      const message =
        payload.error ||
        (res.status === 401
          ? '운영자 권한이 없습니다.'
          : res.status === 403
            ? '삭제 권한이 없습니다.'
            : res.status === 503
              ? '서버 설정(SUPABASE_SERVICE_ROLE_KEY)이 필요합니다.'
              : '댓글 삭제에 실패했습니다.')
      console.error('[community_comments] delete API failed', res.status, {
        reason: payload.reason,
      })
      return { ok: false, status: res.status, message }
    }
    console.log('[community_comments] delete success (api)', { comment_id: id })
    return { ok: true, status: 200, message: '삭제되었습니다.' }
  } catch (err) {
    console.error('[community_comments] delete error', err)
    return { ok: false, status: 0, message: '네트워크 오류로 삭제하지 못했습니다.' }
  }
}

/**
 * Soft-hide a comment via secured API only.
 */
export async function hideCommunityComment(
  commentId: string,
  hiddenBy: string
): Promise<{ ok: boolean; status: number; message: string }> {
  const id = commentId.trim()
  const by = hiddenBy.trim()
  if (!id) {
    return { ok: false, status: 400, message: '잘못된 댓글입니다.' }
  }

  try {
    const res = await fetch('/api/community/comment-mutate', {
      method: 'POST',
      credentials: 'include',
      headers: piAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        action: 'hide',
        commentId: id,
      }),
    })
    let payload: { error?: string; reason?: string } = {}
    try {
      payload = (await res.json()) as typeof payload
    } catch {
      /* ignore */
    }
    if (!res.ok) {
      const message =
        payload.error ||
        (res.status === 401
          ? '운영자 권한이 없습니다.'
          : res.status === 403
            ? '숨김 권한이 없습니다.'
            : res.status === 503
              ? '서버 설정(SUPABASE_SERVICE_ROLE_KEY)이 필요합니다.'
              : '댓글 숨김에 실패했습니다.')
      console.error('[community_comments] hide API failed', res.status, {
        reason: payload.reason,
      })
      return { ok: false, status: res.status, message }
    }
    console.log('[community_comments] hide success (api)', { comment_id: id })
    return { ok: true, status: 200, message: '숨김 처리되었습니다.' }
  } catch (err) {
    console.error('[community_comments] hide error', err)
    return { ok: false, status: 0, message: '네트워크 오류로 숨기지 못했습니다.' }
  }
}

/** Unhide a comment via secured API only. */
export async function unhideCommunityComment(
  commentId: string,
  nickname?: string
): Promise<{ ok: boolean; status: number; message: string }> {
  const id = commentId.trim()
  if (!id) {
    return { ok: false, status: 400, message: '잘못된 댓글입니다.' }
  }

  try {
    const res = await fetch('/api/community/comment-mutate', {
      method: 'POST',
      credentials: 'include',
      headers: piAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        action: 'unhide',
        commentId: id,
      }),
    })
    let payload: { error?: string } = {}
    try {
      payload = (await res.json()) as { error?: string }
    } catch {
      /* ignore */
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message: payload.error || '댓글 숨김 해제에 실패했습니다.',
      }
    }
    return { ok: true, status: 200, message: '숨김이 해제되었습니다.' }
  } catch {
    return { ok: false, status: 0, message: '네트워크 오류로 숨김 해제에 실패했습니다.' }
  }
}
