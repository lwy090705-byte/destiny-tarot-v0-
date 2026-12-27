import type { NextRequest } from 'next/server'
import { adminJson } from '@/lib/play-admin-http'
import { isPlayAdminAuthorized } from '@/lib/play-admin-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** GET /api/play/admin/session — 로그인 여부만 알려 준다(민감 데이터 0바이트). */
export async function GET(request: NextRequest) {
  return adminJson({ authenticated: isPlayAdminAuthorized(request) })
}
