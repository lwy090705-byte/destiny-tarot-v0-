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

const CATEGORY_KEYS = ['tarot', 'saju', 'compatibility', 'fortune', 'other'] as const
const POST_SELECT =
  'id, created_at, title, content, category, author, likes, comments_count, is_hidden, hidden_by, hidden_at'
/** Max hidden rows scanned in JS for the shadow-hide viewer match. */
const HIDDEN_SCAN_LIMIT = 1000

function clampInt(value: string | null, fallback: number, min: number, max: number): number {
  // Number(null) === 0, so an absent value must fall back instead of clamping to min.
  if (value == null || value.trim() === '') return fallback
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, Math.floor(n)))
}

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

function sortPostsNewestFirst(a: Record<string, unknown>, b: Record<string, unknown>): number {
  const ta = String(a.created_at ?? '')
  const tb = String(b.created_at ?? '')
  if (ta !== tb) return ta < tb ? 1 : -1
  const ia = String(a.id ?? '')
  const ib = String(b.id ?? '')
  return ia < ib ? 1 : ia > ib ? -1 : 0
}

function unauthorized(): ReturnType<typeof sharedError> {
  return sharedError(503, 'Shared community API is not configured', 'SERVICE_ROLE_MISSING')
}

/** GET /api/shared/community/posts — shared post list (same rows as www.destiny-tarot.kr).
 *  - includeHidden=1 → master view: every row (hidden included, with moderation fields).
 *  - viewer=<nickname> → shadow hide: public rows + hidden rows authored by that viewer,
 *    returned as ordinary posts (is_hidden=false, hidden_by/hidden_at masked).
 *  - neither → public rows only.
 */
export async function GET(request: NextRequest) {
  if (!hasSupabaseServiceRole()) return unauthorized()

  const url = new URL(request.url)
  const includeHidden = url.searchParams.get('includeHidden') === '1'
  const recommended = url.searchParams.get('recommended') === '1'
  const limit = clampInt(url.searchParams.get('limit'), 50, 1, 100)
  const offset = clampInt(url.searchParams.get('offset'), 0, 0, 100000)
  const viewerRaw = (url.searchParams.get('viewer') ?? '').trim().slice(0, 64)
  const viewerKey = normalizeAuthorKey(viewerRaw)

  try {
    const admin = createSupabaseAdmin()

    // Shadow hide (non-master viewer): visible rows + the viewer's own hidden rows.
    // `viewer` is never interpolated into a PostgREST filter string; hidden rows are
    // matched in JS with normalizeAuthorKey() so user input cannot inject filters.
    if (!includeHidden && viewerKey) {
      const visibleLimit = recommended ? Math.min(HIDDEN_SCAN_LIMIT, limit + 100) : offset + limit
      let visibleQuery = admin
        .from('community_posts')
        .select(POST_SELECT)
        .or('is_hidden.is.null,is_hidden.eq.false')
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
      if (recommended) {
        visibleQuery = visibleQuery.gte('likes', 80).order('likes', { ascending: false }).limit(visibleLimit)
      } else {
        visibleQuery = visibleQuery.range(0, visibleLimit - 1)
      }

      const [visibleRes, hiddenRes] = await Promise.all([
        visibleQuery,
        admin
          .from('community_posts')
          .select(POST_SELECT)
          .eq('is_hidden', true)
          .order('created_at', { ascending: false })
          .order('id', { ascending: false })
          .limit(HIDDEN_SCAN_LIMIT),
      ])
      const selErr = visibleRes.error ?? hiddenRes.error
      if (selErr) {
        console.error('[shared/posts] select failed', selErr.message)
        return sharedError(502, 'Failed to load posts', 'POSTS_UNAVAILABLE')
      }

      const ownHidden = ((hiddenRes.data ?? []) as Record<string, unknown>[])
        .filter((row) => normalizeAuthorKey(row.author) === viewerKey)
        .filter((row) => !recommended || Number(row.likes) >= 80)
        .map(maskHiddenRow)

      const merged = [
        ...((visibleRes.data ?? []) as Record<string, unknown>[]),
        ...ownHidden,
      ].sort(sortPostsNewestFirst)
      const posts = recommended
        ? merged.slice(0, limit)
        : merged.slice(offset, offset + limit)

      return sharedJson({ posts, limit, offset })
    }

    let query = admin
      .from('community_posts')
      .select(POST_SELECT)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })

    if (recommended) {
      query = query.gte('likes', 80).order('likes', { ascending: false }).limit(limit)
    } else {
      query = query.range(offset, offset + limit - 1)
    }
    if (!includeHidden) {
      query = query.or('is_hidden.is.null,is_hidden.eq.false')
    }

    const { data, error } = await query
    if (error) {
      console.error('[shared/posts] select failed', error.message)
      return sharedError(502, 'Failed to load posts', 'POSTS_UNAVAILABLE')
    }

    return sharedJson({ posts: data ?? [], limit, offset })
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
      .from('community_posts')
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
