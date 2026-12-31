"use client"

import { useState, useCallback, useEffect } from "react"
import { X, Zap, Check, CheckCircle2 } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { useBackLayer } from "@/lib/back-nav"
import { usePiAuth } from "@/lib/pi-auth-context"
import { PiSignInButton } from "@/components/pi-sign-in-button"
import type { PlanId, PremiumPaymentPayload } from "@/lib/premium-plans"
import { formatPlanPrice } from "@/lib/premium-plans"
import { piProductIdForPremium } from "@/lib/pi-products"
import { payWithPi, piPaymentDiagnostic, piPaymentErrorKey } from "@/lib/pi-payment-client"
import { escapePiNetShellToMainSite, isPiNetShellPage } from "@/lib/pi-client"
import { returnToAppStudio } from "@/lib/appstudio-bridge"

export type PremiumPlanModalView = {
  id: PlanId
  name: string
  period: string
  pricePi: number
  color: string
}

interface PremiumPaymentModalProps {
  isOpen: boolean
  onClose: () => void
  plan: PremiumPlanModalView
  paymentPayload: PremiumPaymentPayload
  /** Called only after the server confirmed the Pi payment and granted premium. */
  onPayment: (payload: PremiumPaymentPayload) => void
  /** App nickname — links the Pi account to the profile before paying. */
  nickname?: string
  /** 8위 App Studio 앱에서 넘어왔으면 결제 완료 화면에 '앱으로 돌아가기'를 둔다. */
  appStudioReturn?: boolean
}

/**
 * 프리미엄 결제 확인 모달 — 딥네이비 × 샴페인 골드 (1/1 대기본 A안).
 * Pi 결제 흐름(로그인 → payWithPi → 서버 확인 → onPayment)은 기존 그대로 보존한다.
 */
export function PremiumPaymentModal({
  isOpen,
  onClose,
  plan,
  paymentPayload,
  onPayment,
  nickname,
  appStudioReturn = false,
}: PremiumPaymentModalProps) {
  const { t } = useLanguage()
  const { piUser, status: piStatus, signIn } = usePiAuth()
  const [isProcessing, setIsProcessing] = useState(false)
  const [errorKey, setErrorKey] = useState<string | null>(null)
  /** 진단용 오류 코드·SDK 원문 (작게 표시) */
  const [errorDetail, setErrorDetail] = useState<string | null>(null)
  const [isPaid, setIsPaid] = useState(false)
  /** 본진이 결제를 적립한 프로필 닉네임 — 앱으로 돌아갈 때 함께 넘긴다. */
  const [paidNickname, setPaidNickname] = useState<string | null>(null)

  const amount = plan.pricePi
  const priceLabel = formatPlanPrice({ pricePi: amount })
  const isSignedIn = piStatus === 'authenticated' && Boolean(piUser)
  /**
   * 8위 App Studio 셸(pinet.com) iframe 안인가 — 거기서는 Pi 브릿지가 부모 셸에 끊겨
   * 인증 창도 지갑도 열리지 않는다. 그래서 그 자리에서는 안내 문구 대신 **누르면 본진
   * 결제 화면으로 넘긴다**(`escapePiNetShellToMainSite`). effect 에서 판단해
   * 하이드레이션 차이를 피한다.
   */
  const [pinetShell, setPinetShell] = useState(false)
  useEffect(() => {
    setPinetShell(isPiNetShellPage())
  }, [])

  const handlePayment = useCallback(async () => {
    if (isProcessing || isPaid) return

    // 8위 App Studio 셸(pinet.com) iframe 안이면 이 자리에서 지갑이 열리지 않는다 —
    // 결제하기를 누른 이 제스처 안에서 최상위 창을 본진 같은 화면으로 넘기고 끝낸다.
    if (escapePiNetShellToMainSite()) return

    setIsProcessing(true)
    setErrorKey(null)
    setErrorDetail(null)

    // 미로그인 상태에서도 막지 않는다: 이 클릭 안에서 Pi 로그인을 먼저 열고,
    // 성공하면 그 인증(동의)을 그대로 결제에 넘겨 **곧바로 지갑 창**까지 이어간다.
    // (`Pi.authenticate` 는 결제 전체에서 한 번뿐 — payWithPi 가 넘겨받은 동의를 재사용)
    let consent: PiAuthResult | null = null
    if (!isSignedIn) {
      const signedIn = await signIn()
      if (!signedIn.ok) {
        setIsProcessing(false)
        setErrorKey(pinetShell ? 'payment.pinetBlocked' : 'payment.authRequired')
        setErrorDetail(signedIn.error ? `LOGIN · ${signedIn.error}` : 'LOGIN · cancelled')
        return
      }
      consent = signedIn.auth
    }

    const result = await payWithPi({
      productId: piProductIdForPremium(plan.id),
      nickname,
      auth: consent,
    })

    setIsProcessing(false)

    if (result.ok) {
      setIsPaid(true)
      setPaidNickname(result.nickname ?? null)
      onPayment({
        ...paymentPayload,
        planId: plan.id,
        amount: plan.pricePi,
      })
      return
    }

    setErrorKey(piPaymentErrorKey(result.code))
    setErrorDetail(piPaymentDiagnostic(result))
    console.warn('[premium] Pi payment failed', result.code, result.detail ?? '')
  }, [
    isProcessing,
    isPaid,
    isSignedIn,
    onPayment,
    paymentPayload,
    pinetShell,
    plan.id,
    plan.pricePi,
    nickname,
    signIn,
  ])

  const handleClose = useCallback(() => {
    if (isProcessing) return
    setErrorKey(null)
    setErrorDetail(null)
    setIsPaid(false)
    setPaidNickname(null)
    onClose()
  }, [isProcessing, onClose])

  // 폰 뒤로가기 → 프리미엄 결제 확인 모달을 닫는다(결제 진행 중에는 닫지 않는다).
  useBackLayer(isOpen, handleClose)

  if (!isOpen) return null

  if (paymentPayload.amount !== amount) {
    console.warn("[premium] modal amount mismatch — using plan price", {
      planId: plan.id,
      planPrice: amount,
      payloadAmount: paymentPayload.amount,
    })
  }

  return (
    <div
      data-testid="premium-payment-overlay"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#020514]/80 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("premium.modalPayTitle")}
        data-testid="premium-payment-modal"
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl p-6 lg-modal-card"
      >
        <button
          onClick={handleClose}
          disabled={isProcessing}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-40"
          style={{
            background: 'rgba(10,14,44,0.82)',
            border: '1px solid rgba(212,175,55,0.55)',
            color: '#f7e7a8',
          }}
          type="button"
          aria-label={t("premium.cancel")}
        >
          <X className="h-4 w-4" strokeWidth={2.4} />
        </button>

        <div className="mb-5 flex items-center gap-3 pr-10">
          <div
            className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${plan.color}`}
            style={{
              boxShadow: '0 0 0 2px rgba(255,240,190,0.35), 0 0 18px rgba(246,216,121,0.32)',
            }}
          >
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p aria-hidden className="mb-0.5 text-[10px] font-black tracking-[0.28em] text-[#f3d98b]">
              ✦ ✦ ✦
            </p>
            <h2 className="text-xl font-extrabold leading-snug lg-gold-text">
              {t("premium.modalPayTitle")}
            </h2>
          </div>
        </div>

        <div className="mb-5 space-y-3">
          <div className="lg-glass-soft rounded-2xl p-4">
            <p className="mb-1 text-xs font-semibold text-[#98a0cb]">{t("premium.labelPlan")}</p>
            <p className="text-base font-bold text-[#f3f5ff]">
              {plan.name}
              <span className="text-sm font-normal text-[#b8c0d9]"> / {plan.period}</span>
            </p>
          </div>

          <div
            className="rounded-2xl p-4"
            style={{
              background:
                'linear-gradient(135deg, rgba(251,191,36,0.15) 0%, rgba(8,12,38,0.55) 100%)',
              border: '1px solid rgba(240,210,130,0.55)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10)',
            }}
          >
            <p className="mb-1 text-xs font-semibold text-[#e6d7a8]">{t("premium.labelAmount")}</p>
            <p className="text-2xl font-extrabold lg-gold-text">{priceLabel}</p>
          </div>

          <div className="lg-glass-soft rounded-2xl p-3.5">
            <p className="mb-2 text-xs font-semibold text-[#98a0cb]">{t("premium.modalPayBody")}</p>
            <ul className="space-y-1.5 text-xs text-[#dbe1f7]">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 flex-shrink-0 text-[#86efac]" />
                {t("premium.noteNoRenew")}
              </li>
            </ul>
          </div>
        </div>

        {!isSignedIn && piStatus !== 'loading' && (
          pinetShell ? (
            <div
              className="mb-4 rounded-2xl p-3.5"
              style={{
                background: 'rgba(251,191,36,0.12)',
                border: '1px solid rgba(251,191,36,0.45)',
              }}
            >
              <p className="text-xs leading-relaxed text-[#f7e3a6]">{t('payment.pinetRedirect')}</p>
            </div>
          ) : (
            <div
              className="mb-4 rounded-2xl p-3.5"
              style={{
                background: 'rgba(96,165,250,0.12)',
                border: '1px solid rgba(147,197,253,0.4)',
              }}
            >
              <p className="text-xs leading-relaxed text-[#d7e6ff]">{t('payment.loginThenPay')}</p>
              <div className="mt-2 flex justify-end">
                <PiSignInButton />
              </div>
            </div>
          )
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={isProcessing}
            className="flex-1 rounded-xl px-4 py-3 text-[14px] font-bold text-[#f7e7a8] transition-colors hover:text-white disabled:opacity-50"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(240,210,130,0.45)',
            }}
          >
            {t("premium.cancel")}
          </button>
          <button
            type="button"
            data-testid="premium-pay-now"
            onClick={() => void handlePayment()}
            disabled={isProcessing || isPaid}
            className="lg-btn-gold flex-1 rounded-xl px-4 py-3 text-[14px] font-black transition-all disabled:opacity-60"
          >
            {isProcessing
              ? t('payment.processing')
              : isPaid
                ? t('payment.success')
                : `${t("premium.payNow")} · ${priceLabel}`}
          </button>
        </div>

        {isPaid && (
          <div
            className="mt-3 flex items-start gap-3 rounded-2xl p-4"
            style={{
              background: 'rgba(52,211,153,0.13)',
              border: '1px solid rgba(110,231,183,0.42)',
            }}
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#86efac]" />
            <div>
              <p className="mb-1 text-sm font-bold text-[#c9f7e3]">
                {t('payment.success')}
              </p>
              <p className="text-xs leading-relaxed text-[#a7e8cf]">{t('payment.premiumActivated')}</p>
              {appStudioReturn && (
                <button
                  type="button"
                  onClick={() =>
                    returnToAppStudio({
                      nick: paidNickname ?? nickname ?? null,
                      paid: true,
                    })
                  }
                  className="mt-2.5 w-full rounded-xl px-3 py-2.5 text-[12.5px] font-black text-[#2a1d04] transition-all hover:brightness-110 active:scale-[0.99]"
                  style={{
                    background:
                      'linear-gradient(180deg, #fbe7a1 0%, #f4cf6a 38%, #d9a93c 72%, #b8862a 100%)',
                    boxShadow:
                      '0 8px 22px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.6)',
                  }}
                >
                  {t('payment.backToApp')}
                </button>
              )}
            </div>
          </div>
        )}

        {errorKey && !isPaid && (
          <div
            className="mt-3 flex items-start gap-3 rounded-2xl p-4"
            style={{
              background: 'rgba(251,191,36,0.12)',
              border: '1px solid rgba(251,191,36,0.45)',
            }}
          >
            <span className="mt-0.5 text-lg leading-none text-[#f7d67a]">ℹ</span>
            <div>
              <p className="text-sm leading-relaxed text-[#f7e3a6]">{t(errorKey)}</p>
              {errorDetail && (
                <p className="mt-1 break-words font-mono text-[10px] leading-relaxed text-[#e6d7a8]/80">
                  {errorDetail}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
