import type { NextRequest } from 'next/server'
import { createSupabaseAdmin } from '@/lib/supabase-admin'
import { fetchProfileByPiUid } from '@/lib/operator-auth-server'
import { readPiSessionFromRequest } from '@/lib/pi-session-server'
import { MAINNET_BONUS_POINT_TYPE } from '@/lib/mainnet-bonus-config'

/**
 * 정식 메인넷 이동 보너스(+100P) — 서버 공용 헬퍼.
 *
 * 계정 판정 순서
 *  ① Pi 세션(`pi_session` 쿠키 또는 Bearer)이 있으면 그 `uid` 로 profiles 를 찾아
 *     **서버가 아는 닉네임**을 쓴다(클라이언트가 보낸 닉네임을 신뢰하지 않는다).
 *  ② 세션이 없으면(8위 App Studio 셸에서는 Pi 브릿지가 막혀 세션이 없는 사용자가 많다)
 *     클라이언트가 보낸 닉네임을 쓰되, **profiles 에 실제로 있는 닉네임일 때만** 인정한다.
 *     → 아무 문자열이나 넣어 포인트를 만들 수 없다.
 */

export const NICK_MAX = 32

export function cleanNickname(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().slice(0, NICK_MAX) : ''
}

/** PostgREST `ilike` 와일드카드를 막아 정확히 같은 닉네임만 찾는다. */
export function escapeIlike(value: string): string {
  return value.replace(/[%_\\]/g, '\\$&')
}

export type BonusAccount = {
  nickname: string
  piUid: string | null
  fromSession: boolean
}

export async function resolveBonusAccount(
  request: NextRequest,
  rawNickname: unknown,
  rawPiUid: unknown
): Promise<BonusAccount | null> {
  const admin = createSupabaseAdmin()
  const session = readPiSessionFromRequest(request)

  if (session?.uid) {
    const profile = await fetchProfileByPiUid(session.uid).catch(() => null)
    const sessionNickname = profile?.nickname?.trim() ?? ''
    if (sessionNickname) {
      return { nickname: sessionNickname, piUid: session.uid, fromSession: true }
    }
    // 세션은 있는데 연결된 프로필이 아직 없으면 아래 닉네임 경로로 내려간다.
  }

  const nickname = cleanNickname(rawNickname)
  if (!nickname) return null

  const { data, error } = await admin
    .from('profiles')
    .select('nickname, pi_uid')
    .ilike('nickname', escapeIlike(nickname))
    .limit(1)
    .maybeSingle()

  if (error || !data?.nickname) return null

  const storedPiUid = data.pi_uid != null ? String(data.pi_uid) : null
  const claimedPiUid =
    (typeof rawPiUid === 'string' ? rawPiUid.trim().slice(0, 64) : '') || storedPiUid
  return {
    nickname: String(data.nickname).trim(),
    piUid: claimedPiUid,
    fromSession: false,
  }
}

const PAGE_SIZE = 1_000
const MAX_BALANCE_ROWS = 50_000

/** 닉네임의 포인트 잔액(원장 amount 합계) — `/api/shared/points` 와 같은 기준. */
export async function readPointsBalance(
  admin: ReturnType<typeof createSupabaseAdmin>,
  nickname: string
): Promise<number> {
  let total = 0
  try {
    for (let from = 0; from < MAX_BALANCE_ROWS; from += PAGE_SIZE) {
      const { data, error } = await admin
        .from('points')
        .select('amount')
        .eq('nickname', nickname)
        .range(from, from + PAGE_SIZE - 1)
      if (error) throw new Error(error.message)
      const page = (data ?? []) as { amount?: number | string | null }[]
      for (const row of page) total += Number(row.amount) || 0
      if (page.length < PAGE_SIZE) break
    }
  } catch (err) {
    console.error(
      '[mainnet-bonus] balance read failed',
      err instanceof Error ? err.message : 'error'
    )
  }
  return total
}

export type BonusRow = { id: number | string | null }

/**
 * 이미 지급된 `+100P` 행(중복 포함)을 id 오름차순으로 돌려준다.
 * 1회 보장의 기준은 이 원장 행이다 — 프로필 플래그가 아니라 실제 적립 기록.
 */
export async function findBonusRows(
  admin: ReturnType<typeof createSupabaseAdmin>,
  nickname: string
): Promise<BonusRow[]> {
  const { data, error } = await admin
    .from('points')
    .select('id')
    .eq('nickname', nickname)
    .eq('point_type', MAINNET_BONUS_POINT_TYPE)
    .order('id', { ascending: true })
    .limit(10)

  if (error) {
    console.error('[mainnet-bonus] bonus row lookup failed', error.message)
    return []
  }
  return (data ?? []) as BonusRow[]
}

/** 고유 인덱스가 없는 DB에서도 1회로 수렴시키는 보정 — 가장 먼저 들어온 행만 남긴다. */
export async function dropDuplicateBonusRows(
  admin: ReturnType<typeof createSupabaseAdmin>,
  nickname: string,
  keepId: number | string | null
): Promise<number> {
  if (keepId == null) return 0
  // id 타입(bigint·uuid)을 몰라도 되도록 `같지 않음` 으로 지운다.
  const { error } = await admin
    .from('points')
    .delete()
    .eq('nickname', nickname)
    .eq('point_type', MAINNET_BONUS_POINT_TYPE)
    .neq('id', keepId)
  if (error) {
    console.error('[mainnet-bonus] duplicate cleanup failed', error.message)
    return 0
  }
  return 1
}
