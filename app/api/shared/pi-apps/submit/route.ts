import { createHash, randomUUID } from 'node:crypto'
import type { NextRequest } from 'next/server'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'
import {
  isPiAppsShowcaseEnabled,
  validateShowcaseSubmission,
} from '@/lib/pi-showcase'
import {
  insertPendingShowcaseApp,
  pushPendingFallback,
} from '@/lib/pi-showcase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function hashIp(ip: string): string {
  return createHash('sha256').update(`pi-showcase:${ip}`).digest('hex').slice(0, 24)
}

/**
 * POST /api/shared/pi-apps/submit — Pi 앱 홍보 신청 접수.
 *
 * 방어선(모두 서버에서 강제):
 *  1. 필수 체크박스(`confirmed === true`) — 아니면 400 CHECKBOX_REQUIRED
 *  2. `https://` 공개 주소만 허용 — `*.pinet.com` 권장, 일반 `https://` 도 가능
 *     (`http:`·`javascript:`·`data:`·사설 IP·자격증명 URL·`..` 는 계속 차단)
 *  3. 불법·도박·스캠·성인·피싱·과장 수익 키워드 차단 필터
 *  4. 저장은 **항상 `status='pending'` 고정** — 자동 게시 없음(목록에 절대 바로 노출되지 않음)
 *  5. IP당 10분에 5회 제한
 */
export async function OPTIONS() {
  return sharedPreflight()
}

export async function POST(request: NextRequest) {
  if (!isPiAppsShowcaseEnabled()) {
    return sharedError(404, 'Not found', 'FEATURE_DISABLED')
  }

  const ip = clientIp(request)
  // IP당 10분에 10회 — 차단 테스트(400)도 카운트되므로 실제 사용자 오탐을 막을 만큼만 좁게 건다.
  if (!allowRequest(`pi-apps-submit:${ip}`, 10, 10 * 60 * 1000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return sharedError(400, 'Invalid JSON', 'INVALID_JSON')
  }
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>

  // ① 필수 확인 체크박스
  if (body.confirmed !== true) {
    return sharedError(
      400,
      'You must confirm the app complies with the listing policy',
      'CHECKBOX_REQUIRED'
    )
  }

  // ②③ 검증 (이름·소개·https:// 앱 주소(*.pinet.com 권장)·아이콘 URL·금지 키워드)
  const check = validateShowcaseSubmission({
    appName: body.appName,
    tagline: body.tagline,
    appUrl: body.appUrl,
    iconUrl: body.iconUrl,
  })
  if (!check.ok) {
    return sharedError(400, check.message, check.code)
  }
  const record = check.value

  // ④ 항상 pending 고정 저장. DB 저장 실패 시에도 응답은 pending 이지만
  //    `persisted:false` 로 알리고 같은 인스턴스 메모리 대기열에만 남긴다.
  const dbId = await insertPendingShowcaseApp({
    appName: record.appName,
    tagline: record.tagline,
    iconUrl: record.iconUrl,
    appUrl: record.appUrl,
    submitterIpHash: hashIp(ip),
  })

  const id = dbId ?? `local-${randomUUID()}`
  if (!dbId) {
    pushPendingFallback({
      id,
      appName: record.appName,
      tagline: record.tagline,
      iconUrl: record.iconUrl,
      appUrl: record.appUrl,
      status: 'pending',
      createdAt: new Date().toISOString(),
    })
  }

  return sharedJson(
    { ok: true, status: 'pending', id, persisted: Boolean(dbId) },
    { status: 201 }
  )
}
