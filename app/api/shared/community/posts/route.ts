import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { createDeleteToken } from '@/lib/shared-delete-token'
import {
  autoHideInsertFields,
  decideCommunityAutoHide,
  maskAutoHiddenRow,
  pickRequestPiUid,
} from '@/lib/community-auto-hide'
import { IS_PLAYSTORE } from '@/lib/platform'
import { PLAY_COMMUNITY } from '@/lib/play-community-tables'
import { isBlockedCommunityText } from '@/lib/community-content-filter'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const CATEGORY_KEYS = ['tarot', 'saju', 'compatibility', 'fortune', 'other'] as const
const POST_SELECT =
  'id, created_at, title, content, category, author, likes, comments_count, is_hidden, hidden_by, hidden_at'

/** Play 빌드에서 걸러 낸 글을 채우기 위해 훑는 최대 행 수. */
const PLAYSTORE_MAX_SCAN = 400

type PostRow = Record<string, unknown>

function clampInt(value: string | null, fallback: number, min: number, max: number): number {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, Math.floor(n)))
}

function unauthorized(): ReturnType<typeof sharedError> {
  return sharedError(503, 'Shared community API is not configured', 'SERVICE_ROLE_MISSING')
}

type PostQueryOptions = {
  recommended: boolean
  includeHidden: boolean
  limit: number
  offset: number
}

function isAllowedPost(row: PostRow): boolean {
  return !isBlockedCommunityText({
    title: String(row.title ?? ''),
    content: String(row.content ?? ''),
    author: String(row.author ?? ''),
  })
}

async function loadPostPage(
  admin: ReturnType<typeof createSupabaseAdmin>,
  options: PostQueryOptions
): Promise<{ rows: PostRow[]; error: string | null }> {
  let query = admin
    .from(PLAY_COMMUNITY.posts)
    .select(POST_SELECT)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })

  if (options.recommended) {
    query = query
      .gte('likes', 80)
      .order('likes', { ascending: false })
      .limit(options.limit)
  } else {
    query = query.range(options.offset, options.offset + options.limit - 1)
  }
  if (!options.includeHidden) {
    query = query.or('is_hidden.is.null,is_hidden.eq.false')
  }

  const { data, error } = await query
  if (error) return { rows: [], error: error.message }
  return { rows: (data ?? []) as PostRow[], error: null }
}

/** GET /api/shared/community/posts — shared post list (same rows as www.destiny-tarot.kr). */
export async function GET(request: NextRequest) {
  if (!hasSupabaseServiceRole()) return unauthorized()

  const url = new URL(request.url)
  const includeHidden = url.searchParams.get('includeHidden') === '1'
  const recommended = url.searchParams.get('recommended') === '1'
  const limit = clampInt(url.searchParams.get('limit'), 50, 1, 100)
  const offset = clampInt(url.searchParams.get('offset'), 0, 0, 100000)

  try {
    const admin = createSupabaseAdmin()

    // Pi 빌드(본진): 지금과 똑같이 그대로 돌려준다.
    if (!IS_PLAYSTORE) {
      const { rows, error } = await loadPostPage(admin, {
        recommended,
        includeHidden,
        limit,
        offset,
      })
      if (error) {
        console.error('[shared/posts] select failed', error)
        return sharedError(502, 'Failed to load posts', 'POSTS_UNAVAILABLE')
      }
      return sharedJson({ posts: rows, limit, offset })
    }

    // Play 빌드: Pi·포인트 항의·스팸 글은 응답에 넣지 않는다.
    // 걸러 낸 만큼 다음 행을 더 읽어 요청한 개수를 채운다.
    const posts: PostRow[] = []
    let scanned = 0
    let cursor = offset

    while (posts.length < limit && scanned < PLAYSTORE_MAX_SCAN) {
      const remaining = PLAYSTORE_MAX_SCAN - scanned
      const pageSize = Math.min(limit, remaining)
      const { rows, error } = await loadPostPage(admin, {
        recommended,
        includeHidden,
        limit: recommended ? Math.min(limit * 3, 100) : pageSize,
        offset: recommended ? 0 : cursor,
      })
      if (error) {
        console.error('[shared/posts] select failed', error)
        if (posts.length === 0) {
          return sharedError(502, 'Failed to load posts', 'POSTS_UNAVAILABLE')
        }
        break
      }

      scanned += rows.length
      if (!recommended) cursor += rows.length

      for (const row of rows) {
        if (posts.length >= limit) break
        if (isAllowedPost(row)) posts.push(row)
      }

      if (rows.length < (recommended ? Math.min(limit * 3, 100) : pageSize)) break
      if (recommended) break
    }

    return sharedJson({ posts: posts.slice(0, limit), limit, offset })
  } catch (err) {
    console.error('[shared/posts] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to load posts')
  }
}

type CreateBody = {
  title?: string
  content?: string
  category?: string
  author?: string
  pi_uid?: string
  piUid?: string
  uid?: string
}

/** POST /api/shared/community/posts — create a shared post; returns a delete token. */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) return unauthorized()

  if (!allowRequest(`posts:${clientIp(request)}`, 10, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: CreateBody
  try {
    body = (await request.json()) as CreateBody
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const title = (body.title ?? '').trim()
  const content = (body.content ?? '').trim()
  const author = (body.author ?? '').trim()
  const rawCategory = (body.category ?? 'other').trim().toLowerCase()
  const category = (CATEGORY_KEYS as readonly string[]).includes(rawCategory)
    ? rawCategory
    : 'other'

  if (!title || !content || !author) {
    return sharedError(400, 'title, content and author are required')
  }
  if (title.length > 120 || content.length > 5000 || author.length > 32) {
    return sharedError(400, 'Too long', 'TOO_LONG')
  }

  try {
    const admin = createSupabaseAdmin()
    // 실시간 자동 숨김(섀도우): li7503·@li7503·pi_uid·V46SVA 프로필이면 is_hidden=true 로 저장.
    const autoHide = await decideCommunityAutoHide(admin, {
      author,
      piUid: pickRequestPiUid(body as Record<string, unknown>),
    })
    const { data, error } = await admin
      .from(PLAY_COMMUNITY.posts)
      .insert({
        title,
        content,
        category,
        author,
        likes: 0,
        comments_count: 0,
        ...autoHideInsertFields(autoHide),
      })
      .select(POST_SELECT)
      .single()

    if (error || !data) {
      console.error('[shared/posts] insert failed', error?.message)
      return sharedError(502, 'Failed to create post', 'POST_CREATE_FAILED')
    }

    const id = String(data.id)
    if (autoHide.hide) {
      console.warn('[shared/posts] auto-hidden post (shadow)', { id, reason: autoHide.reason })
    }
    return sharedJson({
      post: maskAutoHiddenRow(data as Record<string, unknown>, autoHide),
      deleteToken: createDeleteToken('post', id),
    })
  } catch (err) {
    console.error('[shared/posts] insert error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to create post')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
