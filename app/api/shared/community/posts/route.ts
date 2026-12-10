import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { createDeleteToken } from '@/lib/shared-delete-token'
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

function clampInt(value: string | null, fallback: number, min: number, max: number): number {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, Math.floor(n)))
}

function unauthorized(): ReturnType<typeof sharedError> {
  return sharedError(503, 'Shared community API is not configured', 'SERVICE_ROLE_MISSING')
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
    const { data, error } = await admin
      .from('community_posts')
      .insert({ title, content, category, author, likes: 0, comments_count: 0 })
      .select(POST_SELECT)
      .single()

    if (error || !data) {
      console.error('[shared/posts] insert failed', error?.message)
      return sharedError(502, 'Failed to create post', 'POST_CREATE_FAILED')
    }

    const id = String(data.id)
    return sharedJson({ post: data, deleteToken: createDeleteToken('post', id) })
  } catch (err) {
    console.error('[shared/posts] insert error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to create post')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
