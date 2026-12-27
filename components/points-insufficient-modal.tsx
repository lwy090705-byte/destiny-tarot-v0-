'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { usePoints } from '@/lib/points-context'
import { PiPaymentModal } from './pi-payment-modal'
import { IS_PLAYSTORE } from '@/lib/platform'
import { navigateApp, useBackLayer } from '@/lib/back-nav'
import { AdPreviewOverlay } from '@/components/ad-preview-overlay'
import { useAdMobRewarded } from '@/hooks/use-admob-rewarded'
import {
  DAILY_POINTS_AD_REWARD_LIMIT,
  POINTS_AD_REWARD_AMOUNT,
  canWatchPointsAdReward,
  incrementPointsAdRewardWatch,
  loadPointsAdRewardState,
  type AdRewardState,
} from '@/lib/ad-reward-storage'

interface PointsInsufficientModalProps {
  isOpen: boolean
  onClose: () => void
  currentPoints: number
  requiredPoints: number
  onWatchAd: () => void
  onBuyPi: () => void
  /** Premium subscribers — hide ad reward CTA */
  hideAdOptions?: boolean
  /** Play 스토어 빌드: 보상형 광고 +20P 적립 직후 호출(부족 팝업은 이어서 자동으로 닫힌다). */
  onAdRewarded?: (amount: number) => void
}

export function PointsInsufficientModal({
  isOpen,
  onClose,
  currentPoints,
  requiredPoints,
  onWatchAd,
  onBuyPi,
  hideAdOptions = false,
  onAdRewarded,
}: PointsInsufficientModalProps) {
  const { t } = useLanguage()
  const { refreshPoints, addPoints } = usePoints()
  const [isClosing, setIsClosing] = useState(false)
  const [showPiModal, setShowPiModal] = useState(false)
  const pointsNeeded = requiredPoints - currentPoints

  /* Play 스토어 빌드: 「광고 보고 +20P 받기 (하루 3회)」 */
  const { watch: watchRewardedAd, busy: adBusy, previewProgress } = useAdMobRewarded('points_reward')
  const [adRewardState, setAdRewardState] = useState<AdRewardState>(() => ({
    date: '',
    watchCount: 0,
    remainingCount: DAILY_POINTS_AD_REWARD_LIMIT,
    lastAdRewardAt: null,
  }))
  const [adNotice, setAdNotice] = useState<string | null>(null)
  /** 광고 보상(+20P)을 원장에 저장하고 잔액을 새로고침하는 동안 버튼을 잠근다. */
  const [granting, setGranting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setAdRewardState(loadPointsAdRewardState())
    setAdNotice(null)
  }, [isOpen])

  const adRemaining = adRewardState.remainingCount
  const adAvailable = adRemaining > 0

  const handleClose = () => {
    setIsClosing(true)
    setTimeout(() => {
      setIsClosing(false)
      onClose()
    }, 300)
  }

  const handlePlaystoreAdReward = async () => {
    if (adBusy || granting) return
    if (!canWatchPointsAdReward()) {
      setAdRewardState(loadPointsAdRewardState())
      setAdNotice(t('points.adRewardLimitReached'))
      return
    }
    setAdNotice(null)

    // 광고 시청(Android: AdMobBridge 보상형 / 브라우저 미리보기: 카운트다운)
    const status = await watchRewardedAd()
    if (status !== 'rewarded') {
      if (status === 'dismissed') setAdNotice(t('points.adRewardDismissed'))
      else if (status === 'failed' || status === 'unavailable') setAdNotice(t('points.adRewardFailed'))
      return
    }

    const next = incrementPointsAdRewardWatch()
    if (!next) {
      setAdRewardState(loadPointsAdRewardState())
      setAdNotice(t('points.adRewardLimitReached'))
      return
    }
    setAdRewardState(next)

    // +20P 를 원장에 저장하고 잔액 새로고침이 끝날 때까지 기다린다.
    // (곧바로 이어서 결제(차감)를 실행해도 원장 잔액과 순서가 어긋나지 않는다.)
    setGranting(true)
    try {
      await addPoints(POINTS_AD_REWARD_AMOUNT, {
        point_type: 'ad_reward',
        description: `Rewarded ad (+${POINTS_AD_REWARD_AMOUNT}P)`,
      })
    } finally {
      setGranting(false)
    }
    onAdRewarded?.(POINTS_AD_REWARD_AMOUNT)
    // 부족 팝업을 닫아 바로 기능을 이어서 쓸 수 있게 한다.
    handleClose()
  }

  // 폰 뒤로가기 → 포인트 부족 모달을 닫는다.
  useBackLayer(isOpen, handleClose)

  if (!isOpen) return null

  return (
    <>
      {/* Background overlay */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[74] transition-opacity duration-300 ${
          isClosing ? 'opacity-0' : 'opacity-100'
        }`}
        onClick={handleClose}
      />

      {/* Modal */}
      <div
        className={`fixed inset-0 flex items-center justify-center z-[75] p-4 transition-all duration-300 ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header with gradient */}
          <div className="bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 p-6 relative">
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-full transition-colors"
            >
              <X size={24} className="text-white" />
            </button>

            <div className="pr-8">
              <h2 className="text-2xl font-bold text-white mb-2">
                {t('points.insufficient') || '포인트가 부족합니다'}
              </h2>
              <p className="text-white/90 text-sm leading-relaxed">
                {t('points.insufficientDesc') ||
                  '포인트를 충전하거나 보너스를 받아 포인트를 획득할 수 있습니다'}
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Points display */}
            <div className="space-y-4">
              {/* Current points */}
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                <span className="text-sm font-medium text-gray-700">
                  {t('points.current') || '현재 보유 포인트'}
                </span>
                <span className="text-lg font-bold text-blue-600">{currentPoints} P</span>
              </div>

              {/* Required points */}
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border border-red-100">
                <span className="text-sm font-medium text-gray-700">
                  {t('points.required') || '필요한 포인트'}
                </span>
                <span className="text-lg font-bold text-red-600">{requiredPoints} P</span>
              </div>

              {/* Points needed */}
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                <span className="text-sm font-medium text-gray-700">
                  {t('points.needed') || '부족한 포인트'}
                </span>
                <span className="text-lg font-bold text-purple-600">{pointsNeeded} P</span>
              </div>
            </div>

            {/* Buttons */}
            <div className="space-y-3">
              {/* Play 스토어 빌드: AdMob 보상형 광고를 보고 +20P (하루 3회) */}
              {IS_PLAYSTORE && !hideAdOptions && (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => void handlePlaystoreAdReward()}
                    disabled={adBusy || granting || !adAvailable}
                    data-testid="points-ad-reward-btn"
                    className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold rounded-xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>
                      {adBusy && previewProgress !== null
                        ? t('playstore.adPreviewWatching').replace('{progress}', String(previewProgress))
                        : t('points.adReward20')}
                    </span>
                  </button>
                  <p className="text-[11px] text-center text-gray-500" data-testid="points-ad-reward-remaining">
                    {adAvailable
                      ? t('points.adRewardLeft')
                          .replace('{left}', String(adRemaining))
                          .replace('{max}', String(DAILY_POINTS_AD_REWARD_LIMIT))
                      : t('points.adRewardLimitReached')}
                  </p>
                  {adNotice && (
                    <p className="text-[11px] text-center text-rose-500" role="status">
                      {adNotice}
                    </p>
                  )}
                </div>
              )}

              {!IS_PLAYSTORE && !hideAdOptions && (
              <button
                onClick={onWatchAd}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold rounded-xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>{t('points.watchAd') || '일일 포인트 받기'}</span>
              </button>
              )}

              {/* Play 스토어 빌드: Pi 결제 대신 Google Play 충전 화면으로 보낸다 */}
              {IS_PLAYSTORE && (
                <button
                  onClick={() => {
                    navigateApp('/points-shop')
                  }}
                  data-testid="points-topup-btn"
                  className="w-full py-3 px-4 bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 hover:from-violet-600 hover:via-purple-600 hover:to-pink-600 text-white font-semibold rounded-xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                >
                  <span className="text-base font-black">P</span>
                  <span>{t('points.topUpPlaystore') || '포인트 충전하기'}</span>
                </button>
              )}

              {/* Buy Pi button */}
              {!IS_PLAYSTORE && (
              <button
                onClick={() => setShowPiModal(true)}
                className="w-full py-3 px-4 bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 hover:from-violet-600 hover:via-purple-600 hover:to-pink-600 text-white font-semibold rounded-xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.2" />
                  <text
                    x="12"
                    y="16"
                    fontSize="14"
                    fontWeight="bold"
                    textAnchor="middle"
                    fill="currentColor"
                  >
                    π
                  </text>
                </svg>
                <span>{t('points.buyPi') || 'Pi로 구매'}</span>
              </button>
              )}

              {/* Close button */}
              <button
                onClick={handleClose}
                className="w-full py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors duration-200 active:scale-95"
              >
                {t('common.close') || '닫기'}
              </button>
            </div>

            {/* Info text */}
            <p className="text-xs text-center text-gray-500">
              {t('points.info') ||
                '포인트는 일정 시간 후 계정에 적용됩니다. 환불은 불가능합니다.'}
            </p>
          </div>
        </div>
      </div>

      {/* Play 스토어 빌드: 브리지가 없는 미리보기에서 보상형 광고 카운트다운 */}
      <AdPreviewOverlay progress={previewProgress} />

      {/* Pi Payment Modal — Play 스토어 빌드에서는 렌더하지 않는다 */}
      {!IS_PLAYSTORE && (
      <PiPaymentModal
        isOpen={showPiModal}
        onClose={() => setShowPiModal(false)}
        onPayment={() => {
          // Points were added server-side in /api/pi/complete — refresh the balance.
          void refreshPoints()
          setShowPiModal(false)
          // Pi 결제 후 포인트 부족 모달도 닫기
          setIsClosing(true)
          setTimeout(() => {
            setIsClosing(false)
            onClose()
          }, 300)
        }}
        title={t('pointsShop.title')}
        mode="points"
      />
      )}
    </>
  )
}
