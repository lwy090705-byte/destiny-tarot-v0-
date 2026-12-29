import { NextResponse, type NextRequest } from 'next/server'
import {
  UNIFIED_ADMIN_COOKIE,
  UNIFIED_ADMIN_COOKIE_MAX_AGE,
  createUnifiedAdminCookieValue,
  verifyUnifiedAdminPassword,
} from '@/lib/unified-admin-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
} as const

/** 아주 가벼운 IP 기준 로그인 시도 제한(인스턴스 메모리, 베스트 에포트). */
const hits = new Map<string, { count: number; resetAt: number }>()
const LIMIT = 20
const WINDOW_MS = 60_000

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for') ?? ''
  const first = forwarded.split(',')[0]?.trim()
  return first || request.headers.get('x-real-ip') || 'unknown'
}

function overLimit(ip: string): boolean {
  const now = Date.now()
  const entry = hits.get(ip)
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    if (hits.size > 5000) {
      for (const [key, value] of hits) {
        if (value.resetAt <= now) hits.delete(key)
      }
    }
    return false
  }
  entry.count += 1
  return entry.count > LIMIT
}

/** POST /api/admin/all/login  { password } — 기존 마스터 비밀번호로 통합 현황 로그인. */
export async function POST(request: NextRequest) {
  if (overLimit(clientIp(request))) {
    return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429, headers: NO_STORE })
  }

  let body: Record<string, unknown> | null = null
  try {
    const parsed: unknown = await request.json()
    body = typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : null
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400, headers: NO_STORE })
  }
  const password = body && typeof body.password === 'string' ? body.password : ''
  if (!password) {
    return NextResponse.json({ ok: false, error: 'missing_password' }, { status: 400, headers: NO_STORE })
  }

  if (!verifyUnifiedAdminPassword(password)) {
    return NextResponse.json({ ok: false, error: 'wrong_password' }, { status: 401, headers: NO_STORE })
  }

  const response = NextResponse.json({ ok: true, authed: true }, { headers: NO_STORE })
  response.cookies.set({
    name: UNIFIED_ADMIN_COOKIE,
    value: createUnifiedAdminCookieValue(),
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: UNIFIED_ADMIN_COOKIE_MAX_AGE,
  })
  return response
}
