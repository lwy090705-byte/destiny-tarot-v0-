import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { adminJson, requirePlayAdmin } from '@/lib/play-admin-http'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type AdminActionBody = {
  action?: string
  targetType?: string
  id?: string
}

/** GET /api/play/admin/community — Play 전용 게시글 + 신고 내역. */
export async function GET(request: NextRequest) {
  const denied = requirePlayAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) return adminJson({ error: 'SERVICE_ROLE_MISSING' }, 503)

  try {
    const admin = createSupabaseAdmin()
    const [postsRes, reportsRes, postCount, hiddenCount, reportCount, openReportCount] = await Promise.all([
      admin
        .from('play_community_posts')
        .select('id, created_at, title, content, category, author, likes, comments_count, is_hidden, hidden_by, hidden_at')
        .order('created_at', { ascending: false })
        .limit(100),
      admin
        .from('play_community_reports')
        .select('id, created_at, target_type, target_id, author, reason, content_preview, reporter, resolved, resolved_at')
        .order('created_at', { ascending: false })
        .limit(100),
      admin.from('play_community_posts').select('id', { count: 'exact', head: true }),
      admin.from('play_community_posts').select('id', { count: 'exact', head: true }).eq('is_hidden', true),
      admin.from('play_community_reports').select('id', { count: 'exact', head: true }),
      admin.from('play_community_reports').select('id', { count: 'exact', head: true }).eq('resolved', false),
    ])

    if (postsRes.error) throw new Error(postsRes.error.message)
    if (reportsRes.error) throw new Error(reportsRes.error.message)

    return adminJson({
      generatedAt: new Date().toISOString(),
      posts: postsRes.data ?? [],
      reports: reportsRes.data ?? [],
      counts: {
        posts: postCount.count ?? 0,
        hiddenPosts: hiddenCount.count ?? 0,
        reports: reportCount.count ?? 0,
        openReports: openReportCount.count ?? 0,
      },
    })
  } catch (err) {
    console.error('[play/admin/community] GET error', err instanceof Error ? err.message : 'error')
    return adminJson({ error: 'Failed to load community' }, 500)
  }
}

/** POST /api/play/admin/community — 숨김/복원/삭제/신고 처리 (인증 세션 전용). */
export async function POST(request: NextRequest) {
  const denied = requirePlayAdmin(request)
  if (denied) return denied
  if (!hasSupabaseServiceRole()) return adminJson({ error: 'SERVICE_ROLE_MISSING' }, 503)

  let body: AdminActionBody
  try {
    body = (await request.json()) as AdminActionBody
  } catch {
    return adminJson({ error: 'Invalid JSON' }, 400)
  }

  const action = (body.action ?? '').trim().toLowerCase()
  const id = (body.id ?? '').trim()
  if (!id) return adminJson({ error: 'id is required' }, 400)

  try {
    const admin = createSupabaseAdmin()
    const now = new Date().toISOString()

    if (action === 'resolve-report' || action === 'unresolve-report') {
      if (!UUID_RE.test(id)) return adminJson({ error: 'Invalid report id' }, 400)
      const resolved = action === 'resolve-report'
      const { error } = await admin
        .from('play_community_reports')
        .update({ resolved, resolved_at: resolved ? now : null })
        .eq('id', id)
      if (error) throw new Error(error.message)
      return adminJson({ ok: true, action, id, resolved })
    }

    if (!UUID_RE.test(id)) return adminJson({ error: 'Invalid id' }, 400)
    const targetType = (body.targetType ?? 'post').trim().toLowerCase()

    if (targetType === 'post') {
      if (action === 'hide' || action === 'unhide') {
        const hidden = action === 'hide'
        const { error } = await admin
          .from('play_community_posts')
          .update({ is_hidden: hidden, hidden_by: hidden ? 'play-admin' : null, hidden_at: hidden ? now : null })
          .eq('id', id)
        if (error) throw new Error(error.message)
        return adminJson({ ok: true, action, targetType, id })
      }
      if (action === 'delete') {
        await admin.from('play_community_post_likes').delete().eq('post_id', id)
        await admin.from('play_community_comments').delete().eq('post_id', id)
        const { error } = await admin.from('play_community_posts').delete().eq('id', id)
        if (error) throw new Error(error.message)
        return adminJson({ ok: true, action, targetType, id })
      }
      return adminJson({ error: 'Unsupported action' }, 400)
    }

    if (targetType === 'comment') {
      if (action === 'hide' || action === 'unhide') {
        const hidden = action === 'hide'
        const { error } = await admin
          .from('play_community_comments')
          .update({ is_hidden: hidden, hidden_by: hidden ? 'play-admin' : null, hidden_at: hidden ? now : null })
          .eq('id', id)
        if (error) throw new Error(error.message)
        return adminJson({ ok: true, action, targetType, id })
      }
      if (action === 'delete') {
        const { data: comment, error: readErr } = await admin
          .from('play_community_comments')
          .select('id, post_id')
          .eq('id', id)
          .maybeSingle()
        if (readErr || !comment) return adminJson({ error: 'Comment not found' }, 404)
        const { error } = await admin.from('play_community_comments').delete().eq('id', id)
        if (error) throw new Error(error.message)
        const postId = String((comment as { post_id?: string }).post_id ?? '')
        if (postId) {
          const { error: counterErr } = await admin.rpc('play_adjust_post_comments', {
            p_post_id: postId,
            p_delta: -1,
          })
          if (counterErr) console.warn('[play/admin/community] comment counter failed', counterErr.message)
        }
        return adminJson({ ok: true, action, targetType, id, postId })
      }
      return adminJson({ error: 'Unsupported action' }, 400)
    }

    return adminJson({ error: 'targetType must be post or comment' }, 400)
  } catch (err) {
    console.error('[play/admin/community] POST error', err instanceof Error ? err.message : 'error')
    return adminJson({ error: 'Action failed' }, 500)
  }
}
