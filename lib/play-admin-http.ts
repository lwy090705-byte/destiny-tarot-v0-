import { NextResponse, type NextRequest } from 'next/server'
import { isPlayAdminAuthorized } from '@/lib/play-admin-auth'

/** /api/play/admin/* 공통 응답 — 항상 no-store. */
export function adminJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

/** 인증 게이트: 통과하면 null, 아니면 401 응답(민감 데이터 0바이트). */
export function requirePlayAdmin(request: NextRequest): NextResponse | null {
  if (isPlayAdminAuthorized(request)) return null
  return adminJson({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, 401)
}

/** KST 기준 어제/오늘/주 시작(월요일)/월 시작 날짜(YYYY-MM-DD). */
export function kstBounds(now: Date = new Date()): {
  yesterday: string
  today: string
  weekStart: string
  monthStart: string
} {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  const today = kst.toISOString().slice(0, 10)
  const yesterday = new Date(kst.getTime() - 86400000).toISOString().slice(0, 10)
  const day = kst.getUTCDay() // 0=Sun
  const isoDow = day === 0 ? 7 : day
  const weekStart = new Date(kst.getTime() - (isoDow - 1) * 86400000).toISOString().slice(0, 10)
  const monthStart = `${today.slice(0, 7)}-01`
  return { yesterday, today, weekStart, monthStart }
}

/** KST 날짜의 00:00:00 → UTC ISO 문자열 (created_at 비교용). */
export function kstDateStartIso(ymd: string): string {
  return new Date(`${ymd}T00:00:00+09:00`).toISOString()
}
