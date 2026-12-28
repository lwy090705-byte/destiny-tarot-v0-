import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { createDeleteToken } from '@/lib/shared-delete-token'
import {
  autoHideInsertFields,
  decideCommunityAutoHide,
  maskAutoHiddenRow,
  pickRequestPiUid,
} from '@/lib/community-auto-hide'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const COMMENT_SELECT = 'id, created_at, post_id, author, content, is_hidden, hidden_by, hidden_at'
/** Max rows scanned in JS for the shadow-hide viewer match. */
const VIEWER_SCAN_LIMIT = 1000

/** Author identity: trims, drops leading '@' (legacy nicknames), folds case. */
function normalizeAuthorKey(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.trim().replace(/^@+/, '').trim().toLowerCase()
}

/** Shadow hide: never expose moderation traces to non-master responses. */
function maskHiddenRow(row: Record<string, unknown>): Record<string, unknown> {
  if (row.is_hidden !== true) return row
  return { ...row, is_hidden: false, hidden_by: null, hidden_at: null }
}

/** GET /api/shared/community/comments?postId=… — shared comments for one post.
 *  - includeHidden=1 → master view: every row (hidden included, with moderation fields).
 *  - viewer=<nickname> → shadow hide: public rows + hidden rows authored by that viewer,
 *    returned as ordinary comments (is_hidden=false, hidden_by/hidden_at masked).
 *  - neither → public rows only.
 */
export async function GET(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared community API is not configured', 'SERVICE_ROLE_MISSING')
  }

  const url = new URL(request.url)
  const postId = (url.searchParams.get('postId') ?? '').trim()
  const includeHidden = url.searchParams.get('includeHidden') === '1'
  const limitRaw = url.searchParams.get('limit')
  // Number(null) === 0, so an absent limit must not collapse to limit=1.
  const limitParam =
    limitRaw == null || limitRaw.trim() === '' ? Number.NaN : Number(limitRaw)
  const limit = Number.isFinite(limitParam)
    ? Math.max(1, Math.min(200, Math.floor(limitParam)))
    : 200
  const viewerRaw = (url.searchParams.get('viewer') ?? '').trim().slice(0, 64)
  const viewerKey = normalizeAuthorKey(viewerRaw)

  if (!postId) return sharedError(400, 'postId is required')

  try {
    const admin = createSupabaseAdmin()

    // Shadow hide (non-master viewer): visible comments + the viewer's own hidden
    // comments. `viewer` is never interpolated into a PostgREST filter string;
    // hidden rows are matched in JS with normalizeAuthorKey().
    if (!includeHidden && viewerKey) {
      const { data, error } = await admin
        .from('community_comments')
        .select(COMMENT_SELECT)
        .eq('post_id', postId)
        .order('created_at', { ascending: true })
        .limit(VIEWER_SCAN_LIMIT)

      if (error) {
        console.error('[shared/comments] select failed', error.message)
        return sharedError(502, 'Failed to load comments', 'COMMENTS_UNAVAILABLE')
      }

      const comments = ((data ?? []) as Record<string, unknown>[])
        .filter(
          (row) =>
            row.is_hidden !== true || normalizeAuthorKey(row.author) === viewerKey
        )
        .slice(0, limit)
        .map(maskHiddenRow)

      return sharedJson({ comments })
    }

    let query = admin
      .from('community_comments')
      .select(COMMENT_SELECT)
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
      .limit(limit)

    if (!includeHidden) {
      query = query.or('is_hidden.is.null,is_hidden.eq.false')
    }

    const { data, error } = await query
    if (error) {
      console.error('[shared/comments] select failed', error.message)
      return sharedError(502, 'Failed to load comments', 'COMMENTS_UNAVAILABLE')
    }

    return sharedJson({ comments: data ?? [] })
  } catch (err) {
    console.error('[shared/comments] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to load comments')
  }
}

type CreateBody = {
  postId?: string
  author?: string
  content?: string
  pi_uid?: string
  piUid?: string
  uid?: string
}

/** POST /api/shared/community/comments — create a shared comment; returns a delete token. */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared community API is not configured', 'SERVICE_ROLE_MISSING')
  }

  if (!allowRequest(`comments:${clientIp(request)}`, 20, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: CreateBody
  try {
    body = (await request.json()) as CreateBody
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const postId = (body.postId ?? '').trim()
  const author = (body.author ?? '').trim()
  const content = (body.content ?? '').trim()

  if (!postId || !author || !content) {
    return sharedError(400, 'postId, author and content are required')
  }
  if (content.length > 2000 || author.length > 32) {
    return sharedError(400, 'Too long', 'TOO_LONG')
  }

  try {
    const admin = createSupabaseAdmin()

    const { data: post, error: postErr } = await admin
      .from('community_posts')
      .select('id')
      .eq('id', postId)
      .maybeSingle()
    if (postErr || !post) return sharedError(404, 'Post not found', 'POST_NOT_FOUND')

    // 실시간 자동 숨김(섀도우): li7503·@li7503·pi_uid·V46SVA 프로필이면 is_hidden=true 로 저장.
    const autoHide = await decideCommunityAutoHide(admin, {
      author,
      piUid: pickRequestPiUid(body as Record<string, unknown>),
    })
    const { data, error } = await admin
      .from('community_comments')
      .insert({ post_id: postId, author, content, ...autoHideInsertFields(autoHide) })
      .select(COMMENT_SELECT)
      .single()

    if (error || !data) {
      console.error('[shared/comments] insert failed', error?.message)
      return sharedError(502, 'Failed to create comment', 'COMMENT_CREATE_FAILED')
    }

    if (autoHide.hide) {
      console.warn('[shared/comments] auto-hidden comment (shadow)', {
        id: String(data.id),
        reason: autoHide.reason,
      })
    }

    const { error: counterErr } = await admin.rpc('adjust_community_post_comments', {
      p_post_id: postId,
      p_delta: 1,
    })
    if (counterErr) {
      console.warn('[shared/comments] counter rpc failed', counterErr.message)
    }

    const id = String(data.id)
    return sharedJson({
      comment: maskAutoHiddenRow(data as Record<string, unknown>, autoHide),
      deleteToken: createDeleteToken('comment', id),
    })
  } catch (err) {
    console.error('[shared/comments] insert error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to create comment')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
