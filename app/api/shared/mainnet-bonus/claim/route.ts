import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'
import {
  MAINNET_BONUS_POINT_TYPE,
  MAINNET_BONUS_POINTS,
} from '@/lib/mainnet-bonus-config'
import {
  dropDuplicateBonusRows,
  findBonusRows,
  readPointsBalance,
  resolveBonusAccount,
} from '@/lib/mainnet-bonus-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/shared/mainnet-bonus/claim — 정식 메인넷 이동 보너스 +100P (계정당 1회)
 *
 * 지급 조건
 *  - 로그인 확인: Pi 세션이 있으면 그 uid 의 프로필, 없으면 **profiles 에 실제로 있는
 *    닉네임**이어야 한다(아무 문자열로 포인트를 만들 수 없다).
 *  - 이동 확인: `promo=true`(정식 메인넷 주소의 `?promo=mainnet100`) 또는 서버에 남은
 *    이동 의사(`mainnet_bonus_intents`)가 있어야 한다. 둘 다 없으면 지급하지 않는다.
 *  - 1회 보장: `points` 원장에 `point_type='mainnet_migration_100p'` 행이 이미 있으면
 *    `alreadyClaimed: true` 로 끝난다. 동시 요청이 겹쳐 2행이 들어간 경우에는 가장 먼저
 *    들어간 행만 남기고 나머지를 지워 한 번으로 수렴시킨다. (SQL의 부분 고유 인덱스가
 *    있으면 23505 로 즉시 막힌다 — `supabase/mainnet_bonus.sql`)
 *
 * 응답: { ok, eligible, claimed, alreadyClaimed, points }
 */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`mainnet-bonus-claim:${clientIp(request)}`, 30, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: { nickname?: string; piUid?: string | null; promo?: boolean }
  try {
    body = (await request.json()) as typeof body
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  const promo = body.promo === true

  try {
    const account = await resolveBonusAccount(request, body.nickname, body.piUid)
    if (!account) {
      return sharedJson(
        { ok: false, eligible: false, claimed: false, alreadyClaimed: false, loginRequired: true },
        { status: 401 }
      )
    }

    const admin = createSupabaseAdmin()
    const nickname = account.nickname

    // 1) 이미 받았는가 — 받았으면 바로 알려 준다(잔액은 새로 읽어 준다).
    const before = await findBonusRows(admin, nickname)
    if (before.length > 0) {
      if (before.length > 1 && before[0]?.id != null) {
        await dropDuplicateBonusRows(admin, nickname, before[0].id)
      }
      const points = await readPointsBalance(admin, nickname)
      return sharedJson({ ok: true, eligible: true, claimed: false, alreadyClaimed: true, points })
    }

    // 2) 이동 확인 — promo 표식 또는 서버에 남은 이동 의사.
    let eligible = promo
    if (!eligible) {
      eligible = await hasRecordedIntent(admin, nickname)
    }
    if (!eligible) {
      const points = await readPointsBalance(admin, nickname)
      return sharedJson({ ok: true, eligible: false, claimed: false, alreadyClaimed: false, points })
    }

    // 3) 지급 — 원장에 한 행을 넣고, 그 id 로 1회를 확정한다.
    const { data: inserted, error } = await admin
      .from('points')
      .insert({
        nickname,
        point_type: MAINNET_BONUS_POINT_TYPE,
        amount: MAINNET_BONUS_POINTS,
        description: '정식 메인넷 이동 보너스 (+100P, 1회)',
      })
      .select('id')
      .maybeSingle()

    if (error) {
      // 부분 고유 인덱스가 걸린 DB — 이미 다른 요청이 먼저 넣었다.
      if (error.code === '23505' || /duplicate key/i.test(error.message)) {
        const points = await readPointsBalance(admin, nickname)
        return sharedJson({ ok: true, eligible: true, claimed: false, alreadyClaimed: true, points })
      }
      console.error('[mainnet-bonus] insert failed', error.message)
      return sharedError(502, 'Failed to grant the bonus', 'BONUS_INSERT_FAILED')
    }

    // 4) 동시 요청 보정 — 경합이 있었다면 가장 먼저 들어간 행만 남긴다.
    const rows = await findBonusRows(admin, nickname)
    const insertedId = (inserted as { id?: number | string } | null)?.id ?? null
    if (rows.length > 1 && rows[0]?.id != null) {
      const keptId = rows[0].id
      await dropDuplicateBonusRows(admin, nickname, keptId)
      if (insertedId != null && String(insertedId) !== String(keptId)) {
        const points = await readPointsBalance(admin, nickname)
        return sharedJson({ ok: true, eligible: true, claimed: false, alreadyClaimed: true, points })
      }
    }

    await markIntentClaimed(admin, nickname)
    const points = await readPointsBalance(admin, nickname)
    console.log('[mainnet-bonus] granted', { nickname, points })
    return sharedJson({ ok: true, eligible: true, claimed: true, alreadyClaimed: false, points })
  } catch (err) {
    console.error(
      '[mainnet-bonus] claim error',
      err instanceof Error ? err.message : 'error'
    )
    return sharedError(500, 'Failed to grant the bonus')
  }
}

/**
 * 이동 의사 테이블(`mainnet_bonus_intents`)을 읽는다.
 * SQL(`supabase/mainnet_bonus.sql`)을 아직 넣지 않은 DB에서는 조용히 `false`.
 */
async function hasRecordedIntent(
  admin: ReturnType<typeof createSupabaseAdmin>,
  nickname: string
): Promise<boolean> {
  try {
    const { data, error } = await admin
      .from('mainnet_bonus_intents')
      .select('nickname')
      .eq('nickname', nickname)
      .limit(1)
      .maybeSingle()
    if (error) return false
    return Boolean(data?.nickname)
  } catch {
    return false
  }
}

async function markIntentClaimed(
  admin: ReturnType<typeof createSupabaseAdmin>,
  nickname: string
): Promise<void> {
  try {
    await admin
      .from('mainnet_bonus_intents')
      .update({ claimed_at: new Date().toISOString() })
      .eq('nickname', nickname)
  } catch {
    /* 테이블이 없어도 지급 자체는 끝났다 */
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
