"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { X, Zap, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/language-context"
import { useUser } from "@/lib/user-context"
import { usePiAuth } from "@/lib/pi-auth-context"
import { PiSignInButton } from "@/components/pi-sign-in-button"
import {
  CUSTOM_POINTS_PRODUCT_ID,
  DONATION_PRODUCT_ID,
  PI_POINTS_PER_PI,
} from "@/lib/pi-products"
import { payWithPi, piPaymentDiagnostic, piPaymentErrorKey } from "@/lib/pi-payment-client"
import { escapePiNetShellToMainSite, isPiNetShellPage } from "@/lib/pi-client"
import { markAutoPayStarted } from "@/lib/auto-pay"
import { returnToAppStudio } from "@/lib/appstudio-bridge"

type PaymentMode = 'donation' | 'points'

/** 빠른 선택 버튼 금액(Pi). 직접 입력은 이 밖의 값도 받는다. */
const PI_AMOUNTS = [1, 5, 10, 20]

interface PiPaymentModalProps {
  isOpen: boolean
  onClose: () => void
  /** Called only after the server confirmed the Pi payment. */
  onPayment: (amount: number, info?: { nickname?: string | null }) => void
  title?: string
  /**
   * `donation` → 후원하기 (records a donation + points),
   * `points`   → Pi로 포인트 충전 (points at the base shop rate).
   */
  mode?: PaymentMode
  /** 8위 App Studio 앱에서 넘어왔으면 결제 완료 화면에 '앱으로 돌아가기'를 둔다. */
  appStudioReturn?: boolean
  /**
   * 8위 셸에서 `결제하기` 한 번으로 넘어온 금액(`?autoPay=1&amount=5`).
   * 주어지면 모달이 열린 순간 그 금액을 선택해 두고 결제를 **1회 자동 실행**한다.
   */
  autoStartAmount?: number | null
}

export function PiPaymentModal({
  isOpen,
  onClose,
  onPayment,
  title,
  mode = 'donation',
  appStudioReturn = false,
  autoStartAmount = null,
}: PiPaymentModalProps) {
  const { t } = useLanguage()
  const { user } = useUser()
  const { piUser, status: piStatus, signIn } = usePiAuth()
  const headerTitle = title ?? t('support.piPaymentTitle')
  const [selectedAmount, setSelectedAmount] = useState<number | null>(1)
  const [customAmount, setCustomAmount] = useState<string>("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [errorKey, setErrorKey] = useState<string | null>(null)
  /** 진단용 오류 코드·SDK 원문 (작게 표시) */
  const [errorDetail, setErrorDetail] = useState<string | null>(null)
  const [paidAmount, setPaidAmount] = useState<number | null>(null)
  /** 본진이 결제를 적립한 프로필 닉네임 — 앱으로 돌아갈 때 함께 넘긴다. */
  const [paidNickname, setPaidNickname] = useState<string | null>(null)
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

  const piOptions = PI_AMOUNTS

  // 현재 선택된 금액 가져오기
  const getFinalAmount = useCallback((): number | null => {
    if (customAmount && !isNaN(parseFloat(customAmount))) {
      const value = parseFloat(customAmount)
      return value > 0 ? Math.round(value * 100) / 100 : null
    }
    return selectedAmount && selectedAmount > 0 ? selectedAmount : null
  }, [customAmount, selectedAmount])

  // 직접 입력 처리
  const handleCustomInput = useCallback((value: string) => {
    // 숫자와 소수점만 허용
    const filtered = value.replace(/[^\d.]/g, '')
    // 소수점이 하나만 있도록 처리
    const parts = filtered.split('.')
    if (parts.length > 2) {
      setCustomAmount(parts[0] + '.' + parts[1])
    } else {
      setCustomAmount(filtered)
    }
    // 직접 입력 시 버튼 선택 해제
    setSelectedAmount(null)
  }, [])

  // 버튼 클릭 처리
  const handleQuickSelect = useCallback((amount: number) => {
    setSelectedAmount(amount)
    setCustomAmount("")
    setErrorKey(null)
  }, [])

  const finalAmount = getFinalAmount()
  const isSignedIn = piStatus === 'authenticated' && Boolean(piUser)
  const pointsPreview = finalAmount
    ? Math.floor(finalAmount * PI_POINTS_PER_PI + 1e-9)
    : 0

  // 실제 Pi 결제 — (미로그인 시) 같은 클릭 안에서 Pi 로그인 → Pi.createPayment →
  // /api/pi/approve → /api/pi/complete.
  // `amountOverride` 는 `autoPay` 자동 실행처럼 화면 state 가 아직 반영되기 전에
  // 을 호출할 때 쓴다(셸에서 고른 금액을 그대로 지갑까지 넘긴다).
  const handlePayment = useCallback(async (amountOverride?: number) => {
    const amount = amountOverride ?? getFinalAmount()
    if (!amount || isProcessing) return

    // 8위 App Studio 셸(pinet.com) iframe 안이면 이 자리에서 지갑이 열리지 않는다 —
    // 결제하기를 누른 이 제스처 안에서 최상위 창을 본진 같은 화면으로 넘기고 끝낸다.
    // 고른 금액을 함께 실어 보내 본진이 **추가 클릭 없이** 지갑을 열게 한다(autoPay=1).
    if (escapePiNetShellToMainSite({ autoPay: '1', amount: String(amount) })) return

    setIsProcessing(true)
    setErrorKey(null)
    setErrorDetail(null)

    // 미로그인 상태에서도 막지 않는다: 이 클릭 안에서 Pi 로그인을 먼저 열고,
    // 성공하면 그 인증(동의)을 그대로 결제에 넘겨 **곧바로 지갑 창**까지 이어간다.
    // (Pi.authenticate 는 결제 전체에서 이 한 번뿐이다 — payWithPi 의
    //  ensurePiPaymentsConsent 가 넘겨받은 동의를 재사용한다.)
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
      productId: mode === 'points' ? CUSTOM_POINTS_PRODUCT_ID : DONATION_PRODUCT_ID,
      amountPi: amount,
      nickname: user?.nickname,
      auth: consent,
    })

    setIsProcessing(false)

    if (result.ok) {
      setPaidAmount(amount)
      setPaidNickname(result.nickname ?? null)
      onPayment(amount, { nickname: result.nickname ?? null })
      return
    }

    setErrorKey(piPaymentErrorKey(result.code))
    setErrorDetail(piPaymentDiagnostic(result))
    console.warn('[pi-payment] failed', result.code, result.detail ?? '')
  }, [getFinalAmount, isProcessing, isSignedIn, mode, onPayment, pinetShell, signIn, user?.nickname])

  /**
   * 8위 셸에서 넘어온 흐름: 모달이 열린 순간 고른 금액을 선택해 두고 결제를 1회 실행한다.
   * (주소의 `autoPay` 는 페이지가 이미 지웠다 — `lib/auto-pay.ts` 참고.)
   */
  const autoStartedRef = useRef(false)
  useEffect(() => {
    if (!isOpen || !autoStartAmount || autoStartedRef.current) return
    autoStartedRef.current = true
    // 남겨 둔 사본을 지워, 마운트가 반복돼도 결제가 두 번 시작되지 않게 한다.
    markAutoPayStarted()
    if (PI_AMOUNTS.includes(autoStartAmount)) {
      setSelectedAmount(autoStartAmount)
      setCustomAmount("")
    } else {
      setSelectedAmount(null)
      setCustomAmount(String(autoStartAmount))
    }
    void handlePayment(autoStartAmount)
  }, [autoStartAmount, handlePayment, isOpen])

  const handleClose = useCallback(() => {
    if (isProcessing) return
    setErrorKey(null)
    setErrorDetail(null)
    setPaidAmount(null)
    setPaidNickname(null)
    onClose()
  }, [isProcessing, onClose])

  if (!isOpen) return null

  const successText = paidAmount
    ? mode === 'points'
      ? t('payment.pointsAdded').replace(
          '{n}',
          String(Math.floor(paidAmount * PI_POINTS_PER_PI + 1e-9))
        )
      : t('payment.supportThanks')
    : ''

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto relative shadow-2xl">
        {/* 닫기 버튼 */}
        <button
          onClick={handleClose}
          disabled={isProcessing}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition disabled:opacity-40"
          type="button"
        >
          <X className="h-6 w-6" />
        </button>

        {/* 헤더 */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">{headerTitle}</h2>
        </div>

        {/* 설명 문구 */}
        <p className="text-sm text-gray-600 mb-5">
          {t('support.piModalIntro')}
        </p>

        {/* 빠른 선택 버튼 */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {piOptions.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => handleQuickSelect(amount)}
              disabled={isProcessing || paidAmount !== null}
              className={`p-4 rounded-xl border-2 transition-all font-bold text-center disabled:opacity-60 ${
                selectedAmount === amount && !customAmount
                  ? 'border-amber-500 bg-amber-50 text-amber-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-amber-300'
              }`}
            >
              <div className="text-lg">{amount} Pi</div>
              <div className="text-xs text-gray-500 mt-1">{amount}π</div>
            </button>
          ))}
        </div>

        {/* 직접 입력 */}
        <div className="mb-5">
          <label className="text-sm font-medium text-gray-700 block mb-2">
            {t('support.piModalCustomLabel')}
          </label>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder={t('support.piModalPlaceholder')}
              value={customAmount}
              onChange={(e) => handleCustomInput(e.target.value)}
              className="flex-1"
              inputMode="decimal"
              disabled={isProcessing || paidAmount !== null}
            />
            <span className="flex items-center text-gray-600 font-bold">π</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {t('support.piModalDecimalHint')}
          </p>
        </div>

        {/* 금액 표시 */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-4 mb-5 border border-amber-200">
          <div className="mb-3">
            <p className="text-xs text-gray-600 mb-1">{t('support.piModalSelectedLabel')}</p>
            <p className="text-2xl font-bold text-amber-700">
              {finalAmount ? `${finalAmount} Pi` : "0 Pi"}
            </p>
          </div>
          <div className="border-t border-amber-200 pt-3">
            <p className="text-xs text-gray-600 mb-1">{t('support.piModalDueLabel')}</p>
            <p className="text-lg font-bold text-amber-700">
              {finalAmount ? `${finalAmount} Pi` : "0 Pi"}
            </p>
          </div>
          {mode === 'points' && pointsPreview > 0 && (
            <div className="border-t border-amber-200 pt-3 mt-3">
              <p className="text-xs text-gray-600 mb-1">{t('pointsShop.totalPoints')}</p>
              <p className="text-lg font-bold text-purple-700">{pointsPreview}P</p>
            </div>
          )}
        </div>

        {/* 로그인 안내 */}
        {!isSignedIn && piStatus !== 'loading' && (
          pinetShell ? (
            <div className="mb-4 p-3 bg-amber-50 rounded-xl border border-amber-200">
              <p className="text-xs text-amber-800 leading-relaxed">{t('payment.pinetRedirect')}</p>
            </div>
          ) : (
            <div className="mb-4 p-3 bg-blue-50 rounded-xl border border-blue-200">
              <p className="text-xs text-blue-700 leading-relaxed">
                {t('payment.loginThenPay')}
              </p>
              <div className="mt-2 flex justify-end">
                <PiSignInButton />
              </div>
            </div>
          )
        )}

        {/* 결제 버튼 */}
        <Button
          onClick={() => void handlePayment()}          disabled={!finalAmount || isProcessing || paidAmount !== null}
          className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all"
        >
          {isProcessing
            ? t('payment.processing')
            : finalAmount
              ? t('support.piModalPayCta').replace('{amount}', String(finalAmount))
              : t('support.piModalPayCtaGeneric')}
        </Button>

        {/* 결제 완료 */}
        {paidAmount !== null && (
          <div className="mt-3 p-4 bg-green-50 rounded-xl border border-green-300 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-green-800 mb-1">
                {t('payment.success')}
              </p>
              <p className="text-xs text-green-700 leading-relaxed">{successText}</p>
              {appStudioReturn && (
                <button
                  type="button"
                  onClick={() =>
                    returnToAppStudio({
                      nick: paidNickname ?? user?.nickname ?? null,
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

        {/* 결제 오류 */}
        {errorKey && paidAmount === null && (
          <div className="mt-3 p-4 bg-amber-50 rounded-xl border border-amber-300 flex items-start gap-3">
            <span className="text-amber-500 text-lg leading-none mt-0.5">ℹ</span>
            <div>
              <p className="text-xs text-amber-800 leading-relaxed">{t(errorKey)}</p>
              {errorDetail && (
                <p className="mt-1 break-words font-mono text-[10px] leading-relaxed text-amber-700/80">
                  {errorDetail}
                </p>
              )}
            </div>
          </div>
        )}

        {/* 안내 문구 */}
        <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-200">
          <p className="text-xs text-blue-700 leading-relaxed whitespace-pre-line">
            💡 {t('support.piModalFooterHint')}
          </p>
        </div>
      </div>
    </div>
  )
}
