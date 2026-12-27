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

const REASONS = ['spam', 'inappropriate', 'abuse', 'privacy'] as const
type Reason = (typeof REASONS)[number]

type ReportBody = {
  targetType?: string
  targetId?: string
  author?: string
  reason?: string
  contentPreview?: string
}

/**
 * POST /api/shared/community/report
 *
 * 사용자가 게시글·댓글을 신고하면 사유와 함께 접수한다.
 * (Google Play UGC 정책: 부적절한 콘텐츠를 신고할 수 있어야 한다.)
 *
 * `community_reports` 테이블이 있으면 그곳에 저장하고,
 * 아직 없으면 서버 로그에 남긴 뒤 접수 결과만 돌려준다
 * (테이블 정의: `supabase/community_reports.sql`).
 */
export async function POST(request: NextRequest) {
  if (!allowRequest(`report:${clientIp(request)}`, 10, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: ReportBody
  try {
    body = (await request.json()) as ReportBody
  } catch {
    return sharedError(400, 'Invalid JSON', 'INVALID_JSON')
  }

  const targetType = (body.targetType ?? '').trim().toLowerCase()
  const targetId = (body.targetId ?? '').trim()
  const author = (body.author ?? '').trim()
  const reason = (body.reason ?? '').trim().toLowerCase()

  if (targetType !== 'post' && targetType !== 'comment') {
    return sharedError(400, 'targetType must be post or comment', 'INVALID_TARGET')
  }
  if (!targetId || targetId.length > 80) {
    return sharedError(400, 'targetId is required', 'INVALID_TARGET')
  }
  if (!(REASONS as readonly string[]).includes(reason)) {
    return sharedError(400, 'Invalid reason', 'INVALID_REASON')
  }
  if (author.length > 64) {
    return sharedError(400, 'Author is too long', 'TOO_LONG')
  }

  const preview = (body.contentPreview ?? '').trim().slice(0, 200)
  const entry = {
    target_type: targetType,
    target_id: targetId,
    author,
    reason: reason as Reason,
    content_preview: preview,
    reporter: 'playstore-user',
    created_at: new Date().toISOString(),
  }

  if (!hasSupabaseServiceRole()) {
    console.warn('[shared/community/report] service role missing — logged only', entry)
    return sharedJson({ ok: true, stored: false })
  }

  try {
    const admin = createSupabaseAdmin()
    const { error } = await admin.from(PLAY_COMMUNITY.reports).insert(entry)

    if (error) {
      // 테이블이 아직 없으면(마이그레이션 전) 로그만 남기고 접수는 성공으로 처리한다.
      console.warn('[shared/community/report] insert failed', error.message, entry)
      return sharedJson({ ok: true, stored: false })
    }

    return sharedJson({ ok: true, stored: true })
  } catch (err) {
    console.error(
      '[shared/community/report] error',
      err instanceof Error ? err.message : 'error',
      entry
    )
    return sharedJson({ ok: true, stored: false })
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
