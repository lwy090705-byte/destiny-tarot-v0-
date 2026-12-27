import { supabase } from '@/lib/supabase'
import { PLAY_COMMUNITY } from '@/lib/play-community-tables'

/**
 * Required table: community_post_likes
 * - id uuid PK default gen_random_uuid()
 * - created_at timestamptz default now()
 * - post_id uuid
 * - user_code text
 * - nickname text
 * See: supabase/community_post_likes.sql
 *
 * Security (2026-12-13): the table is locked with RLS — anon/authenticated can
 * only SELECT. Likes are written through the service-role API
 * `POST /api/shared/community/likes` (atomic counter RPC included).
 * See: supabase/community_rls_lock.sql
 */

export type CommunityLikeUser = {
  user_code: string
  nickname: string
}

export type LikeCommunityPostResult = {
  status: 'success' | 'already_liked' | 'failed'
  /** Server-side likes after atomic increment (when available). */
  likes?: number
}

/** Post ids the user already liked. Never throws. */
export async function fetchLikedPostIdsForUser(
  user: CommunityLikeUser
): Promise<string[]> {
  const userCode = user.user_code.trim().toUpperCase()
  const nickname = user.nickname.trim()
  if (!userCode && !nickname) return []

  try {
    let query = supabase.from(PLAY_COMMUNITY.likes).select('post_id')

    if (userCode) {
      query = query.eq('user_code', userCode)
    } else {
      query = query.eq('nickname', nickname)
    }

    const { data, error } = await query

    if (error) {
      console.error('[community_post_likes] fetch failed', error)
      return []
    }

    const ids = (data ?? []).map((row) => String((row as { post_id: string }).post_id))
    console.log('[community_post_likes] fetch success', { count: ids.length })
    return ids
  } catch (err) {
    console.error('[community_post_likes] fetch error', err)
    return []
  }
}

/**
 * Like a post once through the service-role API (no anon table write).
 * The API inserts the like row and bumps community_posts.likes atomically;
 * the unique index on (post_id, user_code) turns a repeat into `already_liked`.
 */
export async function likeCommunityPost(
  postId: string,
  user: CommunityLikeUser
): Promise<LikeCommunityPostResult> {
  const id = postId.trim()
  const userCode = user.user_code.trim().toUpperCase()
  const nickname = user.nickname.trim()
  if (!id || (!userCode && !nickname)) return { status: 'failed' }

  try {
    const res = await fetch('/api/shared/community/likes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        postId: id,
        // Visitors without a Pi user code are counted by their nickname.
        userCode: userCode || nickname.toUpperCase(),
        nickname: nickname || 'guest',
      }),
    })

    if (!res.ok) {
      console.error('[community_post_likes] like API failed', res.status)
      return { status: 'failed' }
    }

    let payload: { status?: string; likes?: number } = {}
    try {
      payload = (await res.json()) as typeof payload
    } catch {
      return { status: 'failed' }
    }

    const likes = typeof payload.likes === 'number' ? payload.likes : undefined

    if (payload.status === 'already_liked') {
      console.log('[community_post_likes] already liked', { post_id: id })
      return { status: 'already_liked', likes }
    }

    if (payload.status === 'success') {
      console.log('[community_post_likes] like success (api)', { post_id: id, likes })
      return { status: 'success', likes }
    }

    return { status: 'failed' }
  } catch (err) {
    console.error('[community_post_likes] like error', err)
    return { status: 'failed' }
  }
}
