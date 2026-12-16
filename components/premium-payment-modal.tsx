"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { X, Zap, Check, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/language-context"
import { usePiAuth } from "@/lib/pi-auth-context"
import { PiSignInButton } from "@/components/pi-sign-in-button"
import type { PlanId, PremiumPaymentPayload } from "@/lib/premium-plans"
import { formatPlanPrice, PREMIUM_PLANS_BY_ID } from "@/lib/premium-plans"
import { piProductIdForPremium } from "@/lib/pi-products"
import { payWithPi, piPaymentDiagnostic, piPaymentErrorKey } from "@/lib/pi-payment-client"
import { escapePiNetShellToMainSite, isPiNetShellPage } from "@/lib/pi-client"
import { markAutoPayStarted } from "@/lib/auto-pay"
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
  /**
   * 8위 셸에서 `결제하기` 한 번으로 넘어온 흐름(`?autoPay=1&plan=…`).
   * 페이지가 모달을 열어 주면 열린 순간 결제를 **1회 자동 실행**한다.
   */
  autoStart?: boolean
  /** 자동 실행을 시작했다고 페이지에 알린다(같은 모달을 다시 열 때 또 결제하지 않게). */
  onAutoStarted?: () => void
}

export function PremiumPaymentModal({
  isOpen,
  onClose,
  plan,
  paymentPayload,
  onPayment,
  nickname,
  appStudioReturn = false,
  autoStart = false,
  onAutoStarted,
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
    // 고른 플랜을 함께 실어 보내 본진 `/premium` 이 **추가 클릭 없이** 그 플랜으로
    // 지갑을 열게 한다(autoPay=1).
    if (
      escapePiNetShellToMainSite({
        autoPay: '1',
        plan: plan.id,
        months: String(PREMIUM_PLANS_BY_ID[plan.id]?.durationMonths ?? ''),
      })
    )
      return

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

  /** 8위 셸에서 넘어온 흐름: 모달이 열린 순간 결제를 한 번만 자동 실행한다. */
  const autoStartedRef = useRef(false)
  useEffect(() => {
    if (!isOpen || !autoStart || autoStartedRef.current) return
    autoStartedRef.current = true
    markAutoPayStarted()
    onAutoStarted?.()
    void handlePayment()
  }, [autoStart, handlePayment, isOpen, onAutoStarted])

  const handleClose = useCallback(() => {
    if (isProcessing) return
    setErrorKey(null)
    setErrorDetail(null)
    setIsPaid(false)
    setPaidNickname(null)
    onClose()
  }, [isProcessing, onClose])

  if (!isOpen) return null

  if (paymentPayload.amount !== amount) {
    console.warn("[premium] modal amount mismatch — using plan price", {
      planId: plan.id,
      planPrice: amount,
      payloadAmount: paymentPayload.amount,
    })
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto relative shadow-2xl">
        <button
          onClick={handleClose}
          disabled={isProcessing}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition disabled:opacity-40"
          type="button"
          aria-label={t("premium.cancel")}
        >
          <X className="h-6 w-6" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div
            className={`w-10 h-10 bg-gradient-to-br ${plan.color} rounded-full flex items-center justify-center`}
          >
            <Zap className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">{t("premium.modalPayTitle")}</h2>
        </div>

        <div className="space-y-4 mb-5">
          <div className="rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500 mb-1">{t("premium.labelPlan")}</p>
            <p className="text-base font-bold text-gray-900">
              {plan.name}
              <span className="text-gray-500 font-normal text-sm"> / {plan.period}</span>
            </p>
          </div>

          <div
            className={`rounded-xl p-4 border-2 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200`}
          >
            <p className="text-xs text-gray-600 mb-1">{t("premium.labelAmount")}</p>
            <p className={`text-2xl font-bold bg-gradient-to-r ${plan.color} bg-clip-text text-transparent`}>
              {priceLabel}
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
            <p className="text-xs text-gray-500 mb-2">{t("premium.modalPayBody")}</p>
            <ul className="space-y-1.5 text-xs text-gray-700">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
                {t("premium.noteNoRenew")}
              </li>
            </ul>
          </div>
        </div>

        {!isSignedIn && piStatus !== 'loading' && (
          pinetShell ? (
            <div className="mb-4 p-3 bg-amber-50 rounded-xl border border-amber-200">
              <p className="text-xs text-amber-800 leading-relaxed">{t('payment.pinetRedirect')}</p>
            </div>
          ) : (
            <div className="mb-4 p-3 bg-blue-50 rounded-xl border border-blue-200">
              <p className="text-xs text-blue-700 leading-relaxed">{t('payment.loginThenPay')}</p>
              <div className="mt-2 flex justify-end">
                <PiSignInButton />
              </div>
            </div>
          )
        )}

        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isProcessing}
            className="flex-1"
          >
            {t("premium.cancel")}
          </Button>
          <Button
            type="button"
            onClick={() => void handlePayment()}
            disabled={isProcessing || isPaid}
            className={`flex-1 bg-gradient-to-r ${plan.color} text-white font-bold border-0 hover:opacity-90 disabled:opacity-60`}
          >
            {isProcessing
              ? t('payment.processing')
              : isPaid
                ? t('payment.success')
                : `${t("premium.payNow")} · ${priceLabel}`}
          </Button>
        </div>

        {isPaid && (
          <div className="mt-3 p-4 bg-green-50 rounded-xl border border-green-300 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-green-800 mb-1">
                {t('payment.success')}
              </p>
              <p className="text-xs text-green-700">{t('payment.premiumActivated')}</p>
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
          <div className="mt-3 p-4 bg-amber-50 rounded-xl border border-amber-300 flex items-start gap-3">
            <span className="text-amber-500 text-lg leading-none mt-0.5">ℹ</span>
            <div>
              <p className="text-sm text-amber-800">{t(errorKey)}</p>
              {errorDetail && (
                <p className="mt-1 break-words font-mono text-[10px] leading-relaxed text-amber-700/80">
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
