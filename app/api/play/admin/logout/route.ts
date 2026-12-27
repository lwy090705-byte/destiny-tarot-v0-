import { adminJson } from '@/lib/play-admin-http'
import { PLAY_ADMIN_COOKIE } from '@/lib/play-admin-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** POST /api/play/admin/logout — 관리자 세션 쿠키 삭제. */
export async function POST() {
  const res = adminJson({ ok: true })
  res.cookies.set(PLAY_ADMIN_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return res
}
