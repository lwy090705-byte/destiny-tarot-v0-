"use client"

import { useState, useCallback, useEffect } from "react"
import { X, Zap, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/lib/language-context"
import { useUser } from "@/lib/user-context"
import { useBackLayer } from "@/lib/back-nav"
import { usePiAuth } from "@/lib/pi-auth-context"
import { PiSignInButton } from "@/components/pi-sign-in-button"
import {
  CUSTOM_POINTS_PRODUCT_ID,
  DONATION_PRODUCT_ID,
  PI_POINTS_PER_PI,
} from "@/lib/pi-products"
import { payWithPi, piPaymentDiagnostic, piPaymentErrorKey } from "@/lib/pi-payment-client"
import { escapePiNetShellToMainSite, isPiNetShellPage } from "@/lib/pi-client"
import { returnToAppStudio } from "@/lib/appstudio-bridge"

type PaymentMode = 'donation' | 'points'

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
  /** 후원 화면 카드에서 고른 금액 — 모달을 열 때 그 금액으로 미리 선택해 둔다. */
  initialAmount?: number | null
  initialCustomAmount?: string
  /**
   * 오버레이 z-index 클래스. 기본 z-[70] — 포인트 부족 모달(z-[74]/z-[75]) 위에
   * 겹쳐 띄울 때는 더 높은 값을 넘긴다(예: 'z-[76]').
   */
  zIndexClass?: string
}

export function PiPaymentModal({
  isOpen,
  onClose,
  onPayment,
  title,
  mode = 'donation',
  appStudioReturn = false,
  initialAmount,
  initialCustomAmount,
  zIndexClass = 'z-[70]',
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

  // 후원 화면 카드에서 고른 금액을 그대로 이어 받는다 (모달이 열릴 때만).
  useEffect(() => {
    if (!isOpen) return
    if (initialAmount === undefined && initialCustomAmount === undefined) return
    if (initialCustomAmount) {
      setCustomAmount(initialCustomAmount)
      setSelectedAmount(null)
    } else {
      setCustomAmount('')
      setSelectedAmount(initialAmount ?? null)
    }
    setErrorKey(null)
    setErrorDetail(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  const piOptions = [1, 5, 10, 20]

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
  const handlePayment = useCallback(async () => {
    const amount = getFinalAmount()
    if (!amount || isProcessing) return

    // 8위 App Studio 셸(pinet.com) iframe 안이면 이 자리에서 지갑이 열리지 않는다 —
    // 결제하기를 누른 이 제스처 안에서 최상위 창을 본진 같은 화면으로 넘기고 끝낸다.
    if (escapePiNetShellToMainSite()) return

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

  const handleClose = useCallback(() => {
    if (isProcessing) return
    setErrorKey(null)
    setErrorDetail(null)
    setPaidAmount(null)
    setPaidNickname(null)
    onClose()
  }, [isProcessing, onClose])

  // 폰 뒤로가기 → Pi 결제 모달을 닫는다(결제 진행 중에는 닫지 않는다).
  useBackLayer(isOpen, handleClose)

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
    <div className={`lg-overlay fixed inset-0 flex items-center justify-center ${zIndexClass} p-4`}>
      <div className="lg-modal-card rounded-3xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto relative shadow-2xl">
        {/* 닫기 버튼 */}
        <button
          onClick={handleClose}
          disabled={isProcessing}
          className="absolute top-4 right-4 transition disabled:opacity-40"
          style={{ color: '#c6cdf0' }}
          type="button"
          aria-label={t('common.close')}
        >
          <X className="h-6 w-6" />
        </button>

        {/* 헤더 */}
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{
              background: 'linear-gradient(135deg,#fff0bd,#d9a63f)',
              boxShadow: '0 0 16px rgba(212,175,55,0.5), inset 0 1px 0 rgba(255,255,255,0.6)',
            }}
          >
            <Zap className="h-5 w-5" style={{ color: '#2a1a04' }} />
          </div>
          <h2 className="text-xl font-extrabold lg-gold-text leading-tight">{headerTitle}</h2>
        </div>

        {/* 설명 문구 */}
        <p className="text-sm mb-5" style={{ color: '#c6cdf0' }}>
          {t('support.piModalIntro')}
        </p>

        {/* 빠른 선택 버튼 */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {piOptions.map((amount) => {
            const active = selectedAmount === amount && !customAmount
            return (
              <button
                key={amount}
                type="button"
                onClick={() => handleQuickSelect(amount)}
                disabled={isProcessing || paidAmount !== null}
                className="p-4 rounded-xl border-2 transition-all font-bold text-center disabled:opacity-60"
                style={
                  active
                    ? {
                        borderColor: 'rgba(255,226,140,0.95)',
                        background: 'linear-gradient(160deg, rgba(120,80,20,0.62) 0%, rgba(60,34,10,0.74) 100%)',
                        color: '#fde7a8',
                        boxShadow: '0 0 18px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,236,180,0.3)',
                      }
                    : {
                        borderColor: 'rgba(212,175,55,0.32)',
                        background: 'linear-gradient(160deg, rgba(12,18,58,0.82) 0%, rgba(7,12,42,0.88) 100%)',
                        color: '#f3f5ff',
                        boxShadow: 'inset 0 1px 0 rgba(255,236,180,0.1)',
                      }
                }
              >
                <div className="text-lg">{amount} Pi</div>
                <div className="text-xs mt-1" style={{ color: active ? '#f7e2a0' : '#98a0cb' }}>{amount}π</div>
              </button>
            )
          })}
        </div>

        {/* 직접 입력 */}
        <div className="mb-5">
          <label className="text-sm font-medium block mb-2" style={{ color: '#dde3fb' }}>
            {t('support.piModalCustomLabel')}
          </label>
          <div className="flex gap-2 items-center">
            <Input
              type="text"
              placeholder={t('support.piModalPlaceholder')}
              value={customAmount}
              onChange={(e) => handleCustomInput(e.target.value)}
              className="lg-input flex-1"
              inputMode="decimal"
              disabled={isProcessing || paidAmount !== null}
            />
            <span className="font-bold" style={{ color: '#f7e2a0' }}>π</span>
          </div>
          <p className="text-xs mt-2" style={{ color: '#98a0cb' }}>
            {t('support.piModalDecimalHint')}
          </p>
        </div>

        {/* 금액 표시 */}
        <div
          className="rounded-2xl p-4 mb-5"
          style={{
            background: 'linear-gradient(160deg, rgba(20,30,86,0.72) 0%, rgba(8,13,46,0.85) 100%)',
            border: '1px solid rgba(245,208,111,0.38)',
            boxShadow: 'inset 0 1px 0 rgba(255,236,180,0.14)',
          }}
        >
          <div className="mb-3">
            <p className="text-xs mb-1" style={{ color: '#c6cdf0' }}>{t('support.piModalSelectedLabel')}</p>
            <p className="text-2xl font-black" style={{ color: '#f9dc8a', textShadow: '0 0 14px rgba(251,191,36,0.4)' }}>
              {finalAmount ? `${finalAmount} Pi` : "0 Pi"}
            </p>
          </div>
          <div className="pt-3" style={{ borderTop: '1px solid rgba(212,175,55,0.24)' }}>
            <p className="text-xs mb-1" style={{ color: '#c6cdf0' }}>{t('support.piModalDueLabel')}</p>
            <p className="text-lg font-bold" style={{ color: '#f9dc8a' }}>
              {finalAmount ? `${finalAmount} Pi` : "0 Pi"}
            </p>
          </div>
          {mode === 'points' && pointsPreview > 0 && (
            <div className="pt-3 mt-3" style={{ borderTop: '1px solid rgba(212,175,55,0.24)' }}>
              <p className="text-xs mb-1" style={{ color: '#c6cdf0' }}>{t('pointsShop.totalPoints')}</p>
              <p className="text-lg font-bold" style={{ color: '#b7a8ff' }}>{pointsPreview}P</p>
            </div>
          )}
        </div>

        {/* 로그인 안내 */}
        {!isSignedIn && piStatus !== 'loading' && (
          pinetShell ? (
            <div className="mb-4 p-3 rounded-xl lg-panel-warm">
              <p className="text-xs leading-relaxed" style={{ color: '#fbe3a0' }}>{t('payment.pinetRedirect')}</p>
            </div>
          ) : (
            <div
              className="mb-4 p-3 rounded-xl"
              style={{ background: 'rgba(30,58,138,0.35)', border: '1px solid rgba(147,197,253,0.3)' }}
            >
              <p className="text-xs leading-relaxed" style={{ color: '#bfdbfe' }}>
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
          onClick={() => void handlePayment()}
          disabled={!finalAmount || isProcessing || paidAmount !== null}
          className="lg-btn-gold w-full disabled:opacity-50 disabled:cursor-not-allowed py-3 rounded-xl transition-all"
        >
          {isProcessing
            ? t('payment.processing')
            : finalAmount
              ? t('support.piModalPayCta').replace('{amount}', String(finalAmount))
              : t('support.piModalPayCtaGeneric')}
        </Button>

        {/* 결제 완료 */}
        {paidAmount !== null && (
          <div
            className="mt-3 p-4 rounded-xl flex items-start gap-3"
            style={{ background: 'rgba(16,64,48,0.5)', border: '1px solid rgba(110,231,183,0.4)' }}
          >
            <CheckCircle2 className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: '#8ff0bd' }} />
            <div>
              <p className="text-sm font-semibold mb-1" style={{ color: '#c8f7dc' }}>
                {t('payment.success')}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: '#a7e9c6' }}>{successText}</p>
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
          <div className="mt-3 p-4 rounded-xl flex items-start gap-3 lg-panel-warm">
            <span className="text-lg leading-none mt-0.5" style={{ color: '#f5d06f' }}>ℹ</span>
            <div>
              <p className="text-xs leading-relaxed" style={{ color: '#fbe3a0' }}>{t(errorKey)}</p>
              {errorDetail && (
                <p className="mt-1 break-words font-mono text-[10px] leading-relaxed" style={{ color: '#dde3fb' }}>
                  {errorDetail}
                </p>
              )}
            </div>
          </div>
        )}

        {/* 안내 문구 */}
        <div
          className="mt-4 p-3 rounded-xl"
          style={{ background: 'rgba(16,24,70,0.45)', border: '1px solid rgba(150,170,255,0.3)' }}
        >
          <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: '#d3d9f7' }}>
            💡 {t('support.piModalFooterHint')}
          </p>
        </div>
      </div>
    </div>
  )
}
