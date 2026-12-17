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
 *
 * 속도(2026-12-12 개선):
 *  1) `get_shared_points_total` RPC 한 번으로 끝나는 경로를 먼저 시도한다.
 *     SQL은 `supabase/shared_points_total.sql` — Supabase SQL Editor에서 한 번 실행하면
 *     이후 이 라우트는 요청 1회로 답한다. (이 프로젝트의 PostgREST는 집계 함수가
 *     막혀 있어 `amount.sum()` 방식은 쓸 수 없다 — PGRST123.)
 *  2) SQL을 아직 넣지 않은 상태에서는 예전과 같은 조회로 자동 폴백한다.
 *     다만 ① 대소문자까지 같은 닉네임은 프로필 조회를 건너뛰고 원장만 한 번에 읽고
 *     (요청 2회 → 1회), ② 1,000행을 넘을 때만 다음 페이지를 이어 읽는다.
 *  3) 같은 닉네임을 짧은 간격으로 다시 묻는 경우(앱 상단 표시)를 위해 10초 신선
 *     캐시 + 60초 stale-while-revalidate를 메모리에 둔다. 결제·출석 직후에도 10초
 *     안에 새 값으로 바뀌므로 묵은 잔액이 오래 남지 않고, 조회가 실패해도 마지막
 *     값을 그대로 돌려줘 앱이 0P로 초기화되지 않는다.
 */

const PAGE_SIZE = 1000
const MAX_ROWS = 50_000

/** 이 시간 안의 요청은 메모리 값으로 즉시 응답. */
const FRESH_MS = 10_000
/** 이 시간까지는 마지막 값을 즉시 주고 뒤에서 갱신한다. */
const STALE_MS = 60_000
/** 닉네임별 캐시 상한(메모리 보호). */
const MAX_CACHE_ENTRIES = 500

type PointsPayload = {
  ok: true
  nickname: string
  exists: boolean
  points: number
  rows?: number
}

const cache = new Map<string, { at: number; payload: PointsPayload }>()
const inflight = new Map<string, Promise<PointsPayload>>()

function escapeIlike(value: string): string {
  return value.replace(/[%_\\]/g, '\\$&')
}

function readCache(key: string): { payload: PointsPayload; age: number } | null {
  const hit = cache.get(key)
  if (!hit) return null
  return { payload: hit.payload, age: Date.now() - hit.at }
}

function writeCache(key: string, payload: PointsPayload): PointsPayload {
  if (cache.size >= MAX_CACHE_ENTRIES && !cache.has(key)) {
    // 가장 먼저 들어온 항목부터 정리한다(Map은 삽입 순서).
    const oldest = cache.keys().next().value
    if (oldest != null) cache.delete(oldest)
  }
  cache.delete(key)
  cache.set(key, { at: Date.now(), payload })
  return payload
}

/** RPC 한 번으로 프로필 해석 + 잔액 합계. RPC가 없으면 null. */
async function readWithRpc(nickname: string): Promise<PointsPayload | null> {
  const admin = createSupabaseAdmin()
  const { data, error } = await admin.rpc('get_shared_points_total', {
    p_nickname: nickname,
  })

  if (error) {
    // SQL을 아직 넣지 않은 데이터베이스(함수 없음)면 조용히 폴백한다.
    if (/does not exist|Could not find the function|schema cache|PGRST202/i.test(error.message)) {
      return null
    }
    throw new Error(error.message)
  }

  const row = (Array.isArray(data) ? data[0] : data) as Record<string, unknown> | null
  if (!row || typeof row !== 'object' || !('points' in row)) return null

  const rows = Number(row.rows)
  return {
    ok: true,
    nickname: typeof row.nickname === 'string' && row.nickname ? row.nickname : nickname,
    exists: row.exists === true,
    points: Number(row.points) || 0,
    ...(Number.isFinite(rows) ? { rows } : {}),
  }
}

/** 원장 행을 읽어 더한다. `rows`(정확한 총 행 수)를 함께 받아 페이지 수를 줄인다. */
async function readLedger(
  nickname: string,
  knownTotal?: number
): Promise<{ points: number; rows: number }> {
  const admin = createSupabaseAdmin()
  let total = 0
  let fetched = 0

  for (let from = 0; from < MAX_ROWS; from += PAGE_SIZE) {
    const { data, error, count } = await admin
      .from('points')
      .select('amount', { count: from === 0 ? 'exact' : undefined })
      .eq('nickname', nickname)
      .range(from, from + PAGE_SIZE - 1)

    if (error) throw new Error(`POINTS_READ_FAILED: ${error.message}`)

    const page = (data ?? []) as { amount?: number | string | null }[]
    for (const row of page) total += Number(row.amount) || 0
    fetched += page.length

    const expected = typeof count === 'number' ? count : knownTotal
    if (page.length < PAGE_SIZE) break
    if (typeof expected === 'number' && fetched >= expected) break
  }

  return { points: total, rows: fetched }
}

/** 예전 방식: 프로필(대소문자 무시) → 원장 합산. SQL을 넣기 전의 기본 경로. */
async function readWithPaging(nickname: string): Promise<PointsPayload> {
  const admin = createSupabaseAdmin()

  // 1) 대소문자까지 같은 닉네임이면 프로필 조회를 건너뛴다(요청 1회 절약).
  const direct = await readLedger(nickname)
  if (direct.rows > 0) {
    return { ok: true, nickname, exists: true, points: direct.points, rows: direct.rows }
  }

  // 2) 원장이 비었으면 본진 프로필에서 정확한 표기를 찾는다(대소문자 무시).
  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('nickname')
    .ilike('nickname', escapeIlike(nickname))
    .limit(1)
    .maybeSingle()

  if (profileError) {
    throw new Error(`PROFILE_LOOKUP_FAILED: ${profileError.message}`)
  }
  // 아직 본진에 없는 앱 전용 닉네임 — 앱이 자기 로컬 값을 그대로 쓰도록 알린다.
  if (!profile?.nickname) {
    return { ok: true, nickname, exists: false, points: 0 }
  }

  const exactNickname = String(profile.nickname)
  if (exactNickname === nickname) {
    // 프로필은 있지만 원장 행이 없다 = 실제 잔액 0.
    return { ok: true, nickname: exactNickname, exists: true, points: 0, rows: 0 }
  }

  const ledger = await readLedger(exactNickname)
  return {
    ok: true,
    nickname: exactNickname,
    exists: true,
    points: ledger.points,
    rows: ledger.rows,
  }
}

async function computePoints(nickname: string): Promise<PointsPayload> {
  const viaRpc = await readWithRpc(nickname)
  if (viaRpc) return viaRpc
  return readWithPaging(nickname)
}

function refresh(key: string, nickname: string): Promise<PointsPayload> {
  const running = inflight.get(key)
  if (running) return running

  const task = computePoints(nickname)
    .then((payload) => writeCache(key, payload))
    .finally(() => {
      inflight.delete(key)
    })

  inflight.set(key, task)
  return task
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

  const key = nickname.toLowerCase()

  // `?fresh=1` — 캐시를 건너뛰고 지금 잔액을 다시 계산한다.
  // (+100P 지급 직후 화면 숫자를 바로 맞추기 위해 `/claim` 이 쓰는 경로다.)
  const fresh = (new URL(request.url).searchParams.get('fresh') ?? '') === '1'
  if (fresh) cache.delete(key)

  try {
    const hit = readCache(key)
    if (hit && hit.age < FRESH_MS) {
      return sharedJson({ ...hit.payload, cached: true })
    }
    if (hit && hit.age < STALE_MS) {
      // 묵은 값은 바로 주고, 새 값은 뒤에서 받아 둔다.
      void refresh(key, nickname).catch((err) => {
        console.error(
          '[shared/points] background refresh failed',
          err instanceof Error ? err.message : 'error'
        )
      })
      return sharedJson({ ...hit.payload, cached: true })
    }

    const payload = await refresh(key, nickname)
    return sharedJson(payload)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'error'
    console.error('[shared/points] error', message)

    // 이미 보여 준 값이 있으면 0으로 덮지 않는다(앱이 0P로 초기화되는 문제 방지).
    const last = readCache(key)
    if (last) return sharedJson({ ...last.payload, cached: true })

    if (message.startsWith('PROFILE_LOOKUP_FAILED')) {
      return sharedError(502, 'Failed to read the profile', 'PROFILE_LOOKUP_FAILED')
    }
    if (message.startsWith('POINTS_READ_FAILED')) {
      return sharedError(502, 'Failed to read points', 'POINTS_READ_FAILED')
    }
    return sharedError(500, 'Failed to read points')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
