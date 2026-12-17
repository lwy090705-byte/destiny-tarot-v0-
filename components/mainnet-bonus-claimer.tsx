'use client'

import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/lib/language-context'
import { useIntroFinished } from '@/components/intro-gate'
import { usePoints } from '@/lib/points-context'
import { useUser } from '@/lib/user-context'
import { usePiAuth } from '@/lib/pi-auth-context'
import { isPiNetShellPage } from '@/lib/pi-client'
import { fetchPointsTotalFresh } from '@/lib/supabase-points'
import {
  claimMainnetBonus,
  checkedMainnetBonusRecently,
  clearMainnetPromoParam,
  hasMainnetPromoParam,
  markMainnetBonusChecked,
  markMainnetBonusClaimedLocally,
} from '@/lib/mainnet-bonus'

/**
 * 정식 메인넷(`isPiNetShellPage() === false`)에서 **+100P 이동 보너스를 자동 지급**하고
 * 결과를 작은 배너로 알린다.
 *
 * 실행 조건
 *  - 8위 셸이 아닐 것(정식 메인넷·본진 웹),
 *  - 닉네임(프로필)이 있을 것 — Pi 세션이 있으면 서버가 그 uid 의 프로필을 쓴다,
 *  - `?promo=mainnet100` 으로 들어왔거나, 서버에 이동 의사가 남아 있을 수 있는 계정.
 *
 * 1회 보장은 서버(`points` 원장)가 한다. 여기서는 지급 결과를 화면에 반영하고
 * 헤더 포인트 숫자를 즉시 새로 읽는 일만 한다.
 */
export function MainnetBonusClaimer() {
  const { t } = useLanguage()
  const { user, isHydrated } = useUser()
  const { piUser } = usePiAuth()
  const { refreshPoints, applyServerPoints } = usePoints()
  // 인트로 영상(z-9999)이 재생 중이면 배너가 그 뒤에 가려진다 — 인트로가 끝난 뒤에 띄운다.
  const introFinished = useIntroFinished()
  const [notice, setNotice] = useState<'success' | 'already' | null>(null)
  const [pendingNotice, setPendingNotice] = useState<'success' | 'already' | null>(null)
  const ranRef = useRef(false)

  const nickname = user?.nickname?.trim() ?? ''
  const piUid = piUser?.uid ?? null

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!isHydrated || !nickname) return
    if (isPiNetShellPage()) return
    if (ranRef.current) return

    const promo = hasMainnetPromoParam()
    // promo 표식이 없으면 하루에 몇 번씩 서버에 묻지 않는다(닉네임별 6시간).
    if (!promo && checkedMainnetBonusRecently(nickname)) return

    ranRef.current = true
    let cancelled = false

    void (async () => {
      const result = await claimMainnetBonus({ nickname, piUid, promo })
      if (cancelled) return

      if (result.claimed) {
        markMainnetBonusClaimedLocally(nickname)
        markMainnetBonusChecked(nickname)
        clearMainnetPromoParam()
        // 서버·클라이언트 캐시를 모두 건너뛰고 새 잔액을 읽어 화면에 바로 반영한다.
        const fresh = await fetchPointsTotalFresh(nickname)
        if (typeof fresh === 'number') applyServerPoints(fresh)
        else await refreshPoints()
        if (!cancelled) setPendingNotice('success')
        return
      }

      if (result.alreadyClaimed) {
        markMainnetBonusClaimedLocally(nickname)
        markMainnetBonusChecked(nickname)
        clearMainnetPromoParam()
        // promo 로 들어온 경우에만 안내한다(평소 방문마다 띄우지 않는다).
        if (promo) setPendingNotice('already')
        return
      }

      if (!promo && result.ok) markMainnetBonusChecked(nickname)
    })()

    return () => {
      cancelled = true
    }
  }, [isHydrated, nickname, piUid, refreshPoints, applyServerPoints])

  // 인트로 영상이 끝난 뒤에 배너를 띄운다(가려지지 않게).
  useEffect(() => {
    if (!pendingNotice || !introFinished) return
    setNotice(pendingNotice)
    setPendingNotice(null)
  }, [pendingNotice, introFinished])

  // 10초 뒤 스스로 사라진다.
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 10_000)
    return () => window.clearTimeout(timer)
  }, [notice])

  if (!notice) return null

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[120] flex justify-center px-3"
      data-testid="mainnet-bonus-toast"
    >
      <div className="pointer-events-auto flex w-full max-w-[380px] items-start gap-2.5 rounded-2xl border border-amber-300/80 bg-gradient-to-b from-[#2a1559]/97 to-[#150a33]/97 px-3.5 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
        <span aria-hidden="true" className="mt-[1px] text-lg leading-none">
          {notice === 'success' ? '🎉' : '💎'}
        </span>
        <p className="min-w-0 flex-1 text-[13px] font-semibold leading-snug text-amber-100 break-words">
          {t(notice === 'success' ? 'mm.claimSuccess' : 'mm.claimAlready')}
        </p>
        <button
          type="button"
          onClick={() => setNotice(null)}
          aria-label={t('mm.close')}
          className="mt-[1px] flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-amber-300/50 text-amber-200/90"
        >
          <svg viewBox="0 0 24 24" className="h-3 w-3" aria-hidden="true">
            <path
              d="M6 6l12 12M18 6L6 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}
