import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { PLAY_COMMUNITY } from '@/lib/play-community-tables'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function notConfigured() {
  return sharedError(503, 'Shared community API is not configured', 'SERVICE_ROLE_MISSING')
}

/** GET /api/shared/community/likes?userCode=…&nickname=… — post ids this visitor liked. */
export async function GET(request: NextRequest) {
  if (!hasSupabaseServiceRole()) return notConfigured()

  const url = new URL(request.url)
  const userCode = (url.searchParams.get('userCode') ?? '').trim().toUpperCase()
  const nickname = (url.searchParams.get('nickname') ?? '').trim()
  if (!userCode && !nickname) return sharedJson({ postIds: [] })

  try {
    const admin = createSupabaseAdmin()
    let query = admin.from(PLAY_COMMUNITY.likes).select('post_id')
    query = userCode ? query.eq('user_code', userCode) : query.eq('nickname', nickname)
    const { data, error } = await query.limit(500)

    if (error) {
      console.error('[shared/likes] select failed', error.message)
      return sharedError(502, 'Failed to load likes', 'LIKES_UNAVAILABLE')
    }

    const postIds = (data ?? []).map((row) => String((row as { post_id: string }).post_id))
    return sharedJson({ postIds })
  } catch (err) {
    console.error('[shared/likes] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to load likes')
  }
}

type LikeBody = {
  postId?: string
  userCode?: string
  nickname?: string
}

/** POST /api/shared/community/likes — like once per visitor; returns the shared count. */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) return notConfigured()

  if (!allowRequest(`likes:${clientIp(request)}`, 60, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: LikeBody
  try {
    body = (await request.json()) as LikeBody
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const postId = (body.postId ?? '').trim()
  const userCode = (body.userCode ?? '').trim().toUpperCase()
  const nickname = (body.nickname ?? '').trim() || 'guest'
  if (!postId || !userCode) {
    return sharedError(400, 'postId and userCode are required')
  }

  try {
    const admin = createSupabaseAdmin()

    const { data: post, error: postErr } = await admin
      .from(PLAY_COMMUNITY.posts)
      .select('id, likes')
      .eq('id', postId)
      .maybeSingle()
    if (postErr || !post) return sharedError(404, 'Post not found', 'POST_NOT_FOUND')

    const { error: insertErr } = await admin
      .from('community_post_likes')
      .insert({ post_id: postId, user_code: userCode, nickname })

    if (insertErr) {
      // 23505 = already liked (unique index on post_id + user_code)
      if (insertErr.code === '23505') {
        return sharedJson({
          status: 'already_liked',
          likes: Number(post.likes) || 0,
        })
      }
      console.error('[shared/likes] insert failed', insertErr.message)
      return sharedError(502, 'Failed to like post', 'LIKE_FAILED')
    }

    const { data: likes, error: rpcErr } = await admin.rpc(PLAY_COMMUNITY.incrementLikesRpc, {
      p_post_id: postId,
    })
    if (rpcErr) {
      console.warn('[shared/likes] counter rpc failed', rpcErr.message)
      return sharedJson({ status: 'success', likes: (Number(post.likes) || 0) + 1 })
    }

    return sharedJson({ status: 'success', likes: Number(likes) || 0 })
  } catch (err) {
    console.error('[shared/likes] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Failed to like post')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
