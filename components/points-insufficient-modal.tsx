'use client'

import { useState } from 'react'
import { X, Play } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { usePoints } from '@/lib/points-context'
import { useBackLayer } from '@/lib/back-nav'
import { goToDailyBonusProfile } from '@/lib/bonus-nav'
import { PiPaymentModal } from './pi-payment-modal'

/**
 * 포인트 부족 모달 — 딥네이비 × 샴페인 골드 (1/1 대기본 A안).
 *
 * - `일일 포인트 받기`: 내 프로필의 보너스 카드(#bonus-card)로 이동한다.
 *   모달이 닫히며 쌓였던 히스토리 겹을 먼저 접고(`navigateApp`) 이동하므로
 *   뒤로가기(`useBackLayer`)와 이동이 서로 취소되지 않는다(`lib/bonus-nav.ts`).
 * - `Pi로 구매`: 이 자리에서 Pi 결제 모달(포인트 상품)을 연다.
 * - z-index: 오버레이 z-[74] · 모달 z-[75] (기존 유지).
 */
interface PointsInsufficientModalProps {
  isOpen: boolean
  onClose: () => void
  currentPoints: number
  requiredPoints: number
  /** Premium subscribers — hide ad reward CTA */
  hideAdOptions?: boolean
}

export function PointsInsufficientModal({
  isOpen,
  onClose,
  currentPoints,
  requiredPoints,
  hideAdOptions = false,
}: PointsInsufficientModalProps) {
  const { t } = useLanguage()
  const { refreshPoints } = usePoints()
  const [isClosing, setIsClosing] = useState(false)
  const [showPiModal, setShowPiModal] = useState(false)
  const pointsNeeded = requiredPoints - currentPoints

  const handleClose = () => {
    setIsClosing(true)
    setTimeout(() => {
      setIsClosing(false)
      onClose()
    }, 300)
  }

  // 일일 포인트 받기 → 겹을 한 번에 접고 내 프로필 보너스 카드로 이동한다.
  // (여기서 모달을 먼저 닫으면 useBackLayer 가 history.go(-1) 을 불러 이동을 취소하므로
  //  상태를 먼저 바꾸지 않고 navigateApp 이 겹 정리(popstate) 후 이동하게 둔다.)
  const handleDailyPoints = () => {
    goToDailyBonusProfile()
  }

  // 폰 뒤로가기 → 포인트 부족 모달을 닫는다.
  useBackLayer(isOpen, handleClose)

  if (!isOpen) return null

  return (
    <>
      {/* Background overlay */}
      <div
        data-testid="points-insufficient-overlay"
        className={`fixed inset-0 bg-[#020514]/80 backdrop-blur-sm z-[74] transition-opacity duration-300 ${
          isClosing ? 'opacity-0' : 'opacity-100'
        }`}
        onClick={handleClose}
      />

      {/* Modal */}
      <div
        className={`fixed inset-0 flex items-center justify-center z-[75] p-4 transition-all duration-300 ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
        onClick={handleClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="points-insufficient-title"
          data-testid="points-insufficient-modal"
          className="w-full max-w-sm rounded-3xl overflow-hidden lg-modal-card"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header — 딥네이비 유리 + 골드 헤어라인 */}
          <div
            className="relative px-6 pb-5 pt-6 overflow-hidden"
            style={{
              background:
                'linear-gradient(135deg, rgba(36,52,107,0.96) 0%, rgba(14,23,52,0.98) 55%, rgba(66,48,14,0.94) 100%)',
              borderBottom: '1px solid rgba(232,199,115,0.42)',
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(246,216,121,0.24) 0%, transparent 70%)' }}
            />
            <button
              type="button"
              onClick={handleClose}
              aria-label={t('common.close') || '닫기'}
              data-testid="points-insufficient-x"
              className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full transition-colors"
              style={{
                background: 'rgba(10,14,44,0.82)',
                border: '1px solid rgba(212,175,55,0.55)',
                color: '#f7e7a8',
              }}
            >
              <X size={18} strokeWidth={2.4} />
            </button>

            <div className="relative pr-10">
              <p aria-hidden className="mb-2 text-[11px] font-black tracking-[0.3em] text-[#f3d98b]">
                ✦ ✦ ✦
              </p>
              <h2
                id="points-insufficient-title"
                className="mb-2 text-[22px] font-extrabold leading-snug lg-gold-text"
              >
                {t('points.insufficient') || '포인트가 부족합니다'}
              </h2>
              <p className="text-[13px] leading-relaxed text-[#c6cdf0]">
                {t('points.insufficientDesc') ||
                  '포인트를 충전하거나 보너스를 받아 포인트를 획득할 수 있습니다'}
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-4 p-5">
            {/* Points display */}
            <div className="space-y-2.5">
              {/* Current points */}
              <div className="lg-glass-soft flex items-center justify-between rounded-xl px-4 py-3">
                <span className="text-[13px] font-semibold text-[#c6cdf0]">
                  {t('points.current') || '현재 보유 포인트'}
                </span>
                <span
                  className="text-lg font-extrabold tabular-nums text-[#f7e7a8]"
                  data-testid="points-insufficient-current"
                >
                  {currentPoints} P
                </span>
              </div>

              {/* Required points */}
              <div
                className="flex items-center justify-between rounded-xl px-4 py-3"
                style={{
                  background: 'rgba(251,146,60,0.12)',
                  border: '1px solid rgba(253,186,116,0.38)',
                }}
              >
                <span className="text-[13px] font-semibold text-[#f6dcc4]">
                  {t('points.required') || '필요한 포인트'}
                </span>
                <span
                  className="text-lg font-extrabold tabular-nums text-[#ffc98f]"
                  data-testid="points-insufficient-required"
                >
                  {requiredPoints} P
                </span>
              </div>

              {/* Points needed */}
              <div
                className="flex items-center justify-between rounded-xl px-4 py-3"
                style={{
                  background: 'rgba(244,63,94,0.13)',
                  border: '1px solid rgba(253,164,175,0.42)',
                }}
              >
                <span className="text-[13px] font-semibold text-[#f7d9e0]">
                  {t('points.needed') || '부족한 포인트'}
                </span>
                <span
                  className="text-lg font-extrabold tabular-nums text-[#ff9db0]"
                  data-testid="points-insufficient-needed"
                >
                  {pointsNeeded} P
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="space-y-2.5 pt-1">
              {!hideAdOptions && (
                <button
                  type="button"
                  data-testid="points-insufficient-daily"
                  onClick={handleDailyPoints}
                  className="lg-btn-gold flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-[15px] font-black transition-all"
                >
                  <Play className="h-5 w-5" strokeWidth={2.4} />
                  <span>{t('points.watchAd') || '일일 포인트 받기'}</span>
                </button>
              )}

              {/* Buy Pi button — 이 자리에서 Pi 결제 모달을 연다 */}
              <button
                type="button"
                data-testid="points-insufficient-buy-pi"
                onClick={() => setShowPiModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-[15px] font-extrabold transition-all active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(180deg, rgba(40,56,120,0.9) 0%, rgba(14,22,58,0.95) 100%)',
                  border: '1px solid rgba(240,210,130,0.55)',
                  color: '#f7e7a8',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 6px 18px rgba(2,6,24,0.45)',
                }}
              >
                <span
                  aria-hidden
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[13px] font-black leading-none"
                  style={{
                    background: 'rgba(246,216,121,0.2)',
                    border: '1px solid rgba(246,216,121,0.6)',
                    color: '#ffe9a8',
                  }}
                >
                  π
                </span>
                <span>{t('points.buyPi') || 'Pi로 구매'}</span>
              </button>

              {/* Close button */}
              <button
                type="button"
                data-testid="points-insufficient-close"
                onClick={handleClose}
                className="w-full rounded-xl px-4 py-3 text-[14px] font-bold text-[#c6cdf0] transition-colors hover:text-white active:scale-[0.98]"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.12)',
                }}
              >
                {t('common.close') || '닫기'}
              </button>
            </div>

            {/* Info text */}
            <p className="text-center text-[11px] leading-relaxed text-[#98a0cb]">
              {t('points.info') ||
                '포인트는 일정 시간 후 계정에 적용됩니다. 환불은 불가능합니다.'}
            </p>
          </div>
        </div>
      </div>

      {/* Pi Payment Modal — 포인트 부족 모달(z-[74]/z-[75]) 위에 뜨도록 z-[76] */}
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
        zIndexClass="z-[76]"
      />
    </>
  )
}
