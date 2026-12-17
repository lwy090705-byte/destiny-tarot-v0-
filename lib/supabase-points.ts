import { supabase } from '@/lib/supabase'
import { countReferralsByReferrerCode } from '@/lib/supabase-referrals'
import { cachedFetch, invalidateCachedFetch } from '@/lib/supabase-request-cache'

export type PointInsert = {
  nickname: string
  point_type: string
  amount: number
  description: string | null
}

const POINTS_TOTAL_TTL_MS = 15_000

function pointsTotalCacheKey(nick: string): string {
  return `points-total:${nick.trim().toLowerCase()}`
}

/** Sum of all `amount` rows for a nickname (source of truth for balance). */
export async function fetchPointsTotalByNickname(nickname: string): Promise<number> {
  const nick = nickname.trim()
  if (!nick) return 0

  return cachedFetch(
    pointsTotalCacheKey(nick),
    async () => {
      try {
        // Prefer aggregate so we do not download every ledger row
        const { data, error } = await supabase
          .from('points')
          .select('amount.sum()')
          .eq('nickname', nick)

        if (!error && Array.isArray(data) && data.length > 0) {
          const raw = data[0] as { sum?: number | string | null }
          const total = Number(raw.sum ?? 0) || 0
          console.log('[points] fetch success (aggregate)', { nickname: nick, total })
          return total
        }

        if (!error && data && !Array.isArray(data)) {
          const raw = data as { sum?: number | string | null }
          const total = Number(raw.sum ?? 0) || 0
          console.log('[points] fetch success (aggregate)', { nickname: nick, total })
          return total
        }

        // Fallback: client-side sum if aggregate is unavailable
        if (error) {
          console.warn('[points] aggregate unavailable, falling back', error.message)
        }

        const { data: rows, error: rowsError } = await supabase
          .from('points')
          .select('amount')
          .eq('nickname', nick)

        if (rowsError) {
          console.error('[points] sum failed', rowsError)
          return 0
        }

        const total = (rows ?? []).reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
        console.log('[points] fetch success (rows)', { nickname: nick, total })
        return total
      } catch (err) {
        console.error('[points] fetch error', err)
        return 0
      }
    },
    POINTS_TOTAL_TTL_MS
  )
}

export function invalidatePointsTotalCache(nickname: string): void {
  invalidateCachedFetch(pointsTotalCacheKey(nickname.trim()))
}

/**
 * 서버·클라이언트 캐시를 모두 건너뛰고 지금 잔액을 읽는다.
 * 정식 메인넷 이동 보너스(+100P) 지급 직후 헤더 숫자를 바로 맞출 때 쓴다.
 * 실패하면 `null`(화면은 마지막 값을 그대로 유지).
 */
export async function fetchPointsTotalFresh(nickname: string): Promise<number | null> {
  const nick = nickname.trim()
  if (!nick) return null
  try {
    const res = await fetch(
      `/api/shared/points?nickname=${encodeURIComponent(nick)}&fresh=1`,
      { cache: 'no-store' }
    )
    if (!res.ok) return null
    const data = (await res.json()) as { points?: number | string | null }
    const total = Number(data?.points)
    if (!Number.isFinite(total)) return null
    // 서버가 새 값을 캐시에 넣었으므로 클라이언트 캐시만 비우면 다음 조회가 새 값이다.
    invalidatePointsTotalCache(nick)
    return total
  } catch (err) {
    console.warn('[points] fresh fetch failed', err)
    return null
  }
}

/** True if this nickname already received the one-time referral input bonus. */
export async function refereeBonusAlreadyPaid(nickname: string): Promise<boolean> {
  const nick = nickname.trim()
  if (!nick) return false

  try {
    const { data, error } = await supabase
      .from('points')
      .select('id')
      .eq('nickname', nick)
      .eq('point_type', 'referral_bonus')
      .limit(1)

    if (error) {
      console.error('[points] referee bonus check failed', error)
      return false
    }
    return (data?.length ?? 0) > 0
  } catch (err) {
    console.error('[points] referee bonus check error', err)
    return false
  }
}

/** True if referrer +30P already issued for all completed referrals (per pair). */
export async function referrerRewardAlreadyPaid(
  referrerNickname: string,
  referrerCode: string,
  _referredCode: string
): Promise<boolean> {
  const nick = referrerNickname.trim()
  const code = referrerCode.trim().toUpperCase()
  if (!nick || !code) return false

  try {
    const referralCount = await countReferralsByReferrerCode(code)
    if (referralCount === 0) return false

  const { count, error } = await supabase
      .from('points')
      .select('id', { count: 'exact', head: true })
      .eq('nickname', nick)
      .eq('point_type', 'referral_reward')

    if (error) {
      console.error('[points] referrer reward check failed', error)
      return false
    }
    return (count ?? 0) >= referralCount
  } catch (err) {
    console.error('[points] referrer reward check error', err)
    return false
  }
}

/**
 * Inserts a points ledger row through POST /api/shared/points/ledger.
 * `points` is locked for anon writes — see supabase/all_tables_rls_lock.sql.
 * Never throws.
 */
export async function insertPointTransaction(row: PointInsert): Promise<boolean> {
  try {
    const nick = row.nickname.trim()
    const res = await fetch('/api/shared/points/ledger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nickname: nick,
        pointType: row.point_type,
        amount: row.amount,
        description: row.description,
      }),
    })

    if (!res.ok) {
      let detail = ''
      try {
        const payload = (await res.json()) as { code?: string }
        detail = payload.code ?? ''
      } catch {
        /* ignore */
      }
      console.error('[points] insert failed', res.status, detail)
      return false
    }

    invalidatePointsTotalCache(nick)
    console.log('[points] insert success (api)', { nickname: nick, amount: row.amount })
    return true
  } catch (err) {
    console.error('[points] insert error', err)
    return false
  }
}

export type PointLedgerEntry = {
  id: string
  point_type: string
  amount: number
  description: string | null
  created_at: string
}

/**
 * Latest ledger rows for a nickname — the points shop shows these as its real
 * purchase/top-up history instead of sample entries.
 */
export async function fetchRecentPointTransactions(
  nickname: string,
  limit = 10
): Promise<PointLedgerEntry[]> {
  const nick = nickname.trim()
  if (!nick) return []

  try {
    const { data, error } = await supabase
      .from('points')
      .select('id,point_type,amount,description,created_at')
      .eq('nickname', nick)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.warn('[points] history fetch failed', error.message)
      return []
    }

    return ((data ?? []) as PointLedgerEntry[]).map((row) => ({
      id: String(row.id),
      point_type: String(row.point_type ?? ''),
      amount: Number(row.amount) || 0,
      description: row.description != null ? String(row.description) : null,
      created_at: String(row.created_at ?? ''),
    }))
  } catch (err) {
    console.warn('[points] history fetch error', err)
    return []
  }
}
