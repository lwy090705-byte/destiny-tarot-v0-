import { createHash, timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { assertOperatorAccess } from '@/lib/operator-auth-server'
import { isUnifiedAdminAuthorized } from '@/lib/unified-admin-auth'
import { isPiAppsShowcaseEnabled, isShowcaseUuid } from '@/lib/pi-showcase'
import {
  applyShowcaseAdminAction,
  deleteShowcaseApp,
  fetchAllShowcaseRowsForAdmin,
  listPendingFallback,
  type ShowcaseAdminAction,
} from '@/lib/pi-showcase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const ADMIN_ACTIONS: ShowcaseAdminAction[] = [
  'approve',
  'reject',
  'hide',
  'restore',
  'feature',
  'unfeature',
  'delete',
]

const NO_STORE = { 'Cache-Control': 'no-store' }

function jsonError(status: number, error: string, code: string) {
  return NextResponse.json({ error, code }, { status, headers: NO_STORE })
}

function sha256(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest()
}

function secretMatches(presented: string, expected: string): boolean {
  const a = sha256(presented)
  const b = sha256(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

function presentedMasterSecret(request: NextRequest): string | null {
  const header = request.headers.get('x-master-secret')?.trim()
  if (header) return header
  const auth = request.headers.get('authorization')?.trim() ?? ''
  const bearer = /^bearer\s+(.+)$/i.exec(auth)
  return bearer?.[1]?.trim() ?? null
}

/**
 * 관리자 인증 — 기존 운영자(Pi 세션) 인증 패턴(`assertOperatorAccess`)을 그대로 쓴다.
 *  - 0) /admin/all 통합 관리자 로그인 쿠키(`dt_unified_admin`) 또는 마스터 시크릿 헤더
 *       (`x-master-secret` / `Authorization: Bearer`) — `isUnifiedAdminAuthorized`.
 *       /admin/all 의 `Pi 앱` 탭이 이 쿠키로 GET·POST 를 호출하므로 반드시 먼저 통과시킨다.
 *  - 1) 서버 환경변수 `ADMIN_MASTER_SECRET`(또는 `DESTINY_TAROT_MASTER_SECRET`)이 설정돼
 *       있고 `x-master-secret` / `Authorization: Bearer` 가 일치하면 통과(마스터 도구·스크립트용).
 *  - 2) Pi 세션 쿠키/헤더가 이 서버에서 서명 검증되고, 그 uid 가 운영자(마스터·운영자)이면 통과.
 *  - 그 외에는 401(미인증) — 403(로그인했지만 운영자 아님)은 그대로 403.
 */
async function authorizeAdmin(
  request: NextRequest
): Promise<{ ok: true; by: string } | { ok: false; status: number; error: string }> {
  if (isUnifiedAdminAuthorized(request)) {
    return { ok: true, by: 'unified-admin' }
  }

  const envSecret = (
    process.env.ADMIN_MASTER_SECRET ??
    process.env.DESTINY_TAROT_MASTER_SECRET ??
    ''
  ).trim()
  const presented = presentedMasterSecret(request)
  if (envSecret && presented && secretMatches(presented, envSecret)) {
    return { ok: true, by: 'master-secret' }
  }

  const gate = await assertOperatorAccess(request)
  if (gate.ok) return { ok: true, by: gate.label }

  // 운영자 확인 단계에서 서비스 롤/DB 오류가 난 경우(세션은 있는데 확인 불가)는 503,
  // 세션 자체가 없으면 401, 로그인은 했으나 운영자가 아니면 403.
  if (gate.status === 401 || gate.status === 403) {
    return { ok: false, status: gate.status, error: gate.error }
  }
  if (gate.status === 503) {
    return { ok: false, status: 503, error: gate.error }
  }
  return { ok: false, status: 401, error: gate.error }
}

/**
 * GET /api/admin/pi-apps — 관리자 전체 목록(대기·승인·거절·숨김).
 * DB 미연결 환경에서도 500 대신 `dbAvailable:false` + 메모리 대기열을 돌려준다.
 */
export async function GET(request: NextRequest) {
  if (!isPiAppsShowcaseEnabled()) {
    return jsonError(404, 'Not found', 'FEATURE_DISABLED')
  }
  const auth = await authorizeAdmin(request)
  if (!auth.ok) return jsonError(auth.status, auth.error, 'UNAUTHORIZED')

  const rows = await fetchAllShowcaseRowsForAdmin()
  const fallback = listPendingFallback().map((entry) => ({
    id: entry.id,
    created_at: entry.createdAt,
    app_name: entry.appName,
    tagline: entry.tagline,
    icon_url: entry.iconUrl,
    app_url: entry.appUrl,
    status: entry.status,
    is_featured: false,
    featured_until: null,
    click_count: 0,
    persisted: false,
  }))

  return NextResponse.json(
    {
      ok: true,
      dbAvailable: rows !== null,
      total: (rows?.length ?? 0) + fallback.length,
      apps: [...fallback, ...(rows ?? [])],
      ...(rows === null
        ? { note: 'Database unavailable — showing in-memory pending submissions only' }
        : {}),
    },
    { headers: NO_STORE }
  )
}

type ActionBody = {
  id?: unknown
  action?: unknown
  note?: unknown
  featuredUntil?: unknown
}

/**
 * POST /api/admin/pi-apps — 승인·거절·숨김·복원·Featured 토글·완전 삭제.
 * body: `{ id: uuid, action: 'approve'|'reject'|'hide'|'restore'|'feature'|'unfeature'|'delete', note?, featuredUntil? }`
 *
 * `delete` 안전 가드(deleteShowcaseApp):
 *  - `rejected`·`hidden` 상태만 허용 — `pending`·`approved` 는 409 INVALID_STATUS 로 거부
 *  - 없는 행은 404 NOT_FOUND
 *  - DB 행 삭제 후 `pi-showcase-icons` 공개 버킷 `icons/...` 경로인 icon_url 만 Storage 에서도 삭제
 */
export async function POST(request: NextRequest) {
  if (!isPiAppsShowcaseEnabled()) {
    return jsonError(404, 'Not found', 'FEATURE_DISABLED')
  }
  const auth = await authorizeAdmin(request)
  if (!auth.ok) return jsonError(auth.status, auth.error, 'UNAUTHORIZED')

  let body: ActionBody
  try {
    body = (await request.json()) as ActionBody
  } catch {
    return jsonError(400, 'Invalid JSON', 'INVALID_JSON')
  }

  const id = typeof body.id === 'string' ? body.id.trim() : ''
  const action = typeof body.action === 'string' ? (body.action.trim() as ShowcaseAdminAction) : ('' as ShowcaseAdminAction)

  if (!isShowcaseUuid(id)) {
    return jsonError(400, 'A valid row id (uuid) is required', 'INVALID_ID')
  }
  if (!ADMIN_ACTIONS.includes(action)) {
    return jsonError(400, `action must be one of: ${ADMIN_ACTIONS.join(', ')}`, 'INVALID_ACTION')
  }

  if (action === 'delete') {
    const deleted = await deleteShowcaseApp(id)
    if (!deleted.ok) return jsonError(deleted.status, deleted.error, deleted.code)
    return NextResponse.json(
      {
        ok: true,
        action: 'delete',
        id: deleted.id,
        iconDeleted: deleted.iconDeleted,
        ...(deleted.iconError ? { iconError: deleted.iconError } : {}),
      },
      { headers: NO_STORE }
    )
  }

  const result = await applyShowcaseAdminAction(id, action, {
    reviewedBy: auth.by,
    note: typeof body.note === 'string' ? body.note : null,
    featuredUntil: typeof body.featuredUntil === 'string' ? body.featuredUntil : null,
  })

  if (!result.ok) {
    return jsonError(result.status, result.error, result.code)
  }
  return NextResponse.json({ ok: true, action, app: result.row }, { headers: NO_STORE })
}
