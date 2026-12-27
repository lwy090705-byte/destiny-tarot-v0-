import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { verifyDeleteToken } from '@/lib/shared-delete-token'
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

type DeleteBody = {
  postId?: string
  commentId?: string
  deleteToken?: string
}

/**
 * POST /api/shared/community/delete
 * Deletes a post/comment created through the Pi app, authorised by the HMAC
 * delete token that was returned to its creator.
 */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared community API is not configured', 'SERVICE_ROLE_MISSING')
  }

  if (!allowRequest(`delete:${clientIp(request)}`, 30, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: DeleteBody
  try {
    body = (await request.json()) as DeleteBody
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const postId = (body.postId ?? '').trim()
  const commentId = (body.commentId ?? '').trim()
  const token = (body.deleteToken ?? '').trim()

  if ((!postId && !commentId) || !token) {
    return sharedError(400, 'postId or commentId and deleteToken are required')
  }

  try {
    const admin = createSupabaseAdmin()

    if (postId) {
      if (!verifyDeleteToken('post', postId, token)) {
        return sharedError(403, 'Invalid delete token', 'FORBIDDEN')
      }

      const { data: post, error: postErr } = await admin
        .from(PLAY_COMMUNITY.posts)
        .select('id')
        .eq('id', postId)
        .maybeSingle()
      if (postErr || !post) return sharedError(404, 'Post not found', 'POST_NOT_FOUND')

      await admin.from(PLAY_COMMUNITY.likes).delete().eq('post_id', postId)
      await admin.from(PLAY_COMMUNITY.comments).delete().eq('post_id', postId)
      const { error: delErr } = await admin.from(PLAY_COMMUNITY.posts).delete().eq('id', postId)
      if (delErr) {
        console.error('[shared/delete] post delete failed', delErr.message)
        return sharedError(502, 'Delete failed', 'DELETE_FAILED')
      }
      return sharedJson({ ok: true, target: 'post', postId })
    }

    if (!verifyDeleteToken('comment', commentId, token)) {
      return sharedError(403, 'Invalid delete token', 'FORBIDDEN')
    }

    const { data: comment, error: cErr } = await admin
      .from(PLAY_COMMUNITY.comments)
      .select('id, post_id')
      .eq('id', commentId)
      .maybeSingle()
    if (cErr || !comment) return sharedError(404, 'Comment not found', 'COMMENT_NOT_FOUND')

    const { error: delErr } = await admin
      .from(PLAY_COMMUNITY.comments)
      .delete()
      .eq('id', commentId)
    if (delErr) {
      console.error('[shared/delete] comment delete failed', delErr.message)
      return sharedError(502, 'Delete failed', 'DELETE_FAILED')
    }

    const commentPostId = comment.post_id != null ? String(comment.post_id) : ''
    if (commentPostId) {
      const { error: counterErr } = await admin.rpc(PLAY_COMMUNITY.adjustCommentsRpc, {
        p_post_id: commentPostId,
        p_delta: -1,
      })
      if (counterErr) {
        console.warn('[shared/delete] counter rpc failed', counterErr.message)
      }
    }

    return sharedJson({ ok: true, target: 'comment', commentId, postId: commentPostId })
  } catch (err) {
    console.error('[shared/delete] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Delete failed')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
