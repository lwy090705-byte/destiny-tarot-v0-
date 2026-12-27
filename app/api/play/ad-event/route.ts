import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { allowRequest, clientIp } from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type AdEventBody = {
  placement?: string
  adType?: string
  result?: string
  nickname?: string
}

/**
 * POST /api/play/ad-event — AdMob 보상형·전면 광고 완료 이벤트 기록(최선 노력).
 * 앱(클라이언트)이 광고가 실제로 끝났을 때만 호출한다. 실패해도 앱 흐름에는 영향이 없다.
 */
export async function POST(request: NextRequest) {
  if (!allowRequest(`ad-event:${clientIp(request)}`, 60, 60_000)) {
    return NextResponse.json({ ok: false, code: 'RATE_LIMITED' }, { status: 429 })
  }
  if (!hasSupabaseServiceRole()) {
    return NextResponse.json({ ok: true, stored: false })
  }

  let body: AdEventBody
  try {
    body = (await request.json()) as AdEventBody
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 })
  }

  const placement = (body.placement ?? '').trim().slice(0, 40) || 'unknown'
  const adType = body.adType === 'interstitial' ? 'interstitial' : 'rewarded'
  const result = (body.result ?? '').trim().slice(0, 20) || 'unknown'
  const nickname = (body.nickname ?? '').trim().slice(0, 32) || null

  try {
    const admin = createSupabaseAdmin()
    const { error } = await admin.from('play_ad_events').insert({ placement, ad_type: adType, result, nickname })
    if (error) {
      console.warn('[play/ad-event] insert skipped', error.code ?? error.message)
      return NextResponse.json({ ok: true, stored: false })
    }
    return NextResponse.json({ ok: true, stored: true })
  } catch (err) {
    console.warn('[play/ad-event] error', err instanceof Error ? err.message : 'error')
    return NextResponse.json({ ok: true, stored: false })
  }
}
