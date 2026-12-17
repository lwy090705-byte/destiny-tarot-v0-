import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'
import { resolveBonusAccount } from '@/lib/mainnet-bonus-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/shared/mainnet-bonus/intent — 정식 메인넷으로 옮기겠다는 의사를 기록한다.
 *
 * 8위 앱 셸(`destinytarot7161.pinet.com`)의 안내 팝업에서 황금 버튼을 누른 직후
 * `keepalive` 로 호출된다. 정식 메인넷(`https://destinytarot2286.pinet.com/?promo=mainnet100`)에
 * 도착하면 `/claim` 이 이 기록을 보고 +100P 를 지급한다 — Pi Browser 가 주소의 쿼리를
 * 떨어뜨려 `promo` 표식이 사라지는 경우에도 보너스가 누락되지 않게 하는 보조 경로다.
 *
 * 저장은 `mainnet_bonus_intents` 테이블(`supabase/mainnet_bonus.sql`)에 한다.
 * SQL 을 아직 넣지 않은 DB 에서는 저장만 건너뛰고 `ok: true` 로 답한다(이동을 막지 않는다).
 * 닉네임은 profiles 에 있는 것만 인정하므로 아무 문자열이나 쌓이지 않는다.
 */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`mainnet-bonus-intent:${clientIp(request)}`, 60, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: { nickname?: string; piUid?: string | null; source?: string }
  try {
    body = (await request.json()) as typeof body
  } catch {
    return sharedError(400, 'Invalid JSON')
  }

  try {
    const account = await resolveBonusAccount(request, body.nickname, body.piUid)
    if (!account) {
      return sharedJson({ ok: false, stored: false, reason: 'profile_not_found' }, { status: 404 })
    }

    const admin = createSupabaseAdmin()
    const source =
      typeof body.source === 'string' ? body.source.trim().slice(0, 40) : 'shell-cta'

    const { error } = await admin
      .from('mainnet_bonus_intents')
      .upsert(
        {
          nickname: account.nickname,
          pi_uid: account.piUid,
          source,
          intent_at: new Date().toISOString(),
        },
        { onConflict: 'nickname', ignoreDuplicates: true }
      )

    if (error) {
      // 테이블이 없거나 스키마 캐시에 없으면 저장만 건너뛴다(이동은 계속).
      console.warn('[mainnet-bonus] intent not stored', error.message)
      return sharedJson({ ok: true, stored: false, nickname: account.nickname })
    }

    return sharedJson({ ok: true, stored: true, nickname: account.nickname })
  } catch (err) {
    console.error(
      '[mainnet-bonus] intent error',
      err instanceof Error ? err.message : 'error'
    )
    return sharedJson({ ok: true, stored: false })
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
