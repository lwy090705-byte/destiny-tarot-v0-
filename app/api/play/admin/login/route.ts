import type { NextRequest } from 'next/server'
import { allowRequest, clientIp } from '@/lib/shared-cors'
import { adminJson } from '@/lib/play-admin-http'
import {
  PLAY_ADMIN_COOKIE,
  PLAY_ADMIN_COOKIE_MAX_AGE,
  createPlayAdminCookieValue,
  verifyPlayAdminPassword,
} from '@/lib/play-admin-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/play/admin/login  { password }
 * 서버에서 마스터 시크릿(=DESTINY_TAROT_MASTER_SECRET)을 timing-safe 지문 비교로 검증하고
 * HMAC 서명된 HttpOnly; Secure; SameSite=Lax 쿠키(dt_play_admin, 7일)를 발급한다.
 */
export async function POST(request: NextRequest) {
  const ip = clientIp(request)
  if (!allowRequest(`play-admin-login:${ip}`, 8, 60_000)) {
    return adminJson({ ok: false, error: '시도가 너무 많아요. 잠시 후 다시 시도해 주세요.', code: 'RATE_LIMITED' }, 429)
  }

  let body: { password?: unknown }
  try {
    body = (await request.json()) as { password?: unknown }
  } catch {
    return adminJson({ ok: false, error: 'Invalid JSON' }, 400)
  }

  const password = typeof body.password === 'string' ? body.password : ''
  if (!verifyPlayAdminPassword(password)) {
    // 실패 시 짧은 지연(무차별 대입 완화) + 경고 로그(값은 절대 남기지 않는다)
    await new Promise((resolve) => setTimeout(resolve, 300))
    console.warn('[play/admin/login] failed attempt', { ip })
    return adminJson({ ok: false, error: '비밀번호가 올바르지 않아요.', code: 'INVALID_PASSWORD' }, 401)
  }

  const res = adminJson({ ok: true })
  res.cookies.set(PLAY_ADMIN_COOKIE, createPlayAdminCookieValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: PLAY_ADMIN_COOKIE_MAX_AGE,
  })
  return res
}
