import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/shared/points?nickname=...
 *
 * App Studio 앱(`destinytarot7161.pinet.com`)은 자기 출처에 Supabase 열쇠가 없어
 * 포인트 원장을 직접 읽을 수 없다. 앱은 localStorage에만 데이터를 두므로, 결제로
 * 본진에 쌓인 포인트가 앱 상단에 보이지 않았다(2026-12-11 제보).
 *
 * 이 라우트는 **닉네임 하나의 보유 포인트 합계만** 돌려준다(원장 내용·프로필
 * 정보는 돌려주지 않는다). 표시 기준은 본진과 같다 — `points.amount` 합계
 * (`lib/supabase-points.ts`의 fetchPointsTotalByNickname과 동일한 값).
 */

const PAGE_SIZE = 1000
const MAX_ROWS = 50_000

function escapeIlike(value: string): string {
  return value.replace(/[%_\\]/g, '\\$&')
}

export async function GET(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`shared-points:${clientIp(request)}`, 120, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  const nickname = (new URL(request.url).searchParams.get('nickname') ?? '')
    .trim()
    .slice(0, 40)
  if (!nickname) {
    return sharedError(400, 'nickname is required', 'NICKNAME_REQUIRED')
  }

  try {
    const admin = createSupabaseAdmin()

    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .select('nickname')
      .ilike('nickname', escapeIlike(nickname))
      .limit(1)
      .maybeSingle()

    if (profileError) {
      console.error('[shared/points] profile lookup failed', profileError.message)
      return sharedError(502, 'Failed to read the profile', 'PROFILE_LOOKUP_FAILED')
    }

    // 아직 본진에 없는 앱 전용 닉네임 — 앱이 자기 로컬 값을 그대로 쓰도록 알린다.
    if (!profile?.nickname) {
      return sharedJson({ ok: true, nickname, exists: false, points: 0 })
    }

    const exactNickname = String(profile.nickname)

    let total = 0
    let fetched = 0
    for (let from = 0; from < MAX_ROWS; from += PAGE_SIZE) {
      const { data: rows, error: rowsError } = await admin
        .from('points')
        .select('amount')
        .eq('nickname', exactNickname)
        .range(from, from + PAGE_SIZE - 1)

      if (rowsError) {
        console.error('[shared/points] ledger read failed', rowsError.message)
        return sharedError(502, 'Failed to read points', 'POINTS_READ_FAILED')
      }

      const page = (rows ?? []) as { amount?: number | string | null }[]
      for (const row of page) total += Number(row.amount) || 0
      fetched += page.length
      if (page.length < PAGE_SIZE) break
    }

    return sharedJson({
      ok: true,
      nickname: exactNickname,
      exists: true,
      points: total,
      rows: fetched,
    })
  } catch (err) {
    console.error(
      '[shared/points] error',
      err instanceof Error ? err.message : 'error'
    )
    return sharedError(500, 'Failed to read points')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
