"use client"

import { useState, useMemo, useEffect, useCallback, useRef } from "react"
import { Coins, Gift, History, Play, Sparkles, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CosmicBackground } from "@/components/cosmic-background"
import { BackButton } from "@/components/back-button"
import { usePoints } from "@/lib/points-context"
import { useLanguage } from "@/lib/language-context"
import { usePremium } from "@/lib/use-premium"
import { useUser } from "@/lib/user-context"
import { POINT_PACKAGES, POINTS_PER_PI, totalPointsOfPackage } from "@/lib/points-packages"
import type { PointsPackage } from "@/lib/points-packages"
import { piProductIdForPoints, CUSTOM_POINTS_PRODUCT_ID, RANGED_MIN_PI } from "@/lib/pi-products"
import { payWithPi, piPaymentDiagnostic, piPaymentErrorKey } from "@/lib/pi-payment-client"
import { escapePiNetShellToMainSite, isPiNetShellPage } from "@/lib/pi-client"
import { fetchRecentPointTransactions, type PointLedgerEntry } from "@/lib/supabase-points"
import {
  appStudioReturnUrl,
  isAppStudioEntry,
  returnToAppStudio,
} from "@/lib/appstudio-bridge"
import { AppStudioBackGuard } from "@/components/appstudio-back-guard"
import { consumeAutoPayIntent, markAutoPayStarted } from "@/lib/auto-pay"

/**
 * 포인트 충전 — 럭셔리 다크 글래스.
 *
 * 2026-12-11 개편: 보라색 10/40/70/120 Pi 패키지 화면을 없애고
 * `1 Pi · 5 Pi · 10 Pi · 20 Pi` + 직접 입력(0.1 Pi부터, 1 Pi = 10P)만 남겼다.
 * App Studio 앱의 결제 버튼이 `?skipIntro=1&lang=ko&amount=5`로 같은 창에서
 * 넘어오면 인트로 없이 이 화면이 바로 뜨고, 넘겨받은 금액이 선택돼 있다.
 */

type Selection = { kind: "package"; id: string } | { kind: "custom" } | null

function formatEntryAmount(entry: PointLedgerEntry): string {
  const sign = entry.amount >= 0 ? "+" : "−"
  return `${sign}${Math.abs(entry.amount)}P`
}

export default function PointsShopPage() {
  const { points, addPoints, refreshPoints, isUnlimitedPoints } = usePoints()
  const { t, language } = useLanguage()
  const { premium } = usePremium()
  const { user } = useUser()
  const hideAds = premium.benefits.hideAds

  const AD_REWARDS = useMemo(
    () => [
      { id: '1', duration: t('pointsShop.adDuration15'), durationSec: 15, reward: 10, description: t('pointsShop.adShort') },
      { id: '2', duration: t('pointsShop.adDuration30'), durationSec: 30, reward: 20, description: t('pointsShop.adStandard') },
      { id: '3', duration: t('pointsShop.adDuration60'), durationSec: 60, reward: 50, description: t('pointsShop.adLong') },
    ],
    [t]
  )

  const [selection, setSelection] = useState<Selection>(null)
  const [customAmount, setCustomAmount] = useState("")
  const [hasAutoFocus, setHasAutoFocus] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentErrorKey, setPaymentErrorKey] = useState<string | null>(null)
  /** 진단용: 오류 코드와 SDK 원문 (다음 실패를 바로 알아보기 위해 작게 표시) */
  const [paymentErrorDetail, setPaymentErrorDetail] = useState<string | null>(null)
  const [paidPoints, setPaidPoints] = useState<number | null>(null)
  /** 본진이 결제를 적립한 프로필 닉네임 (앱으로 돌려보낼 때 함께 넘긴다) */
  const [paidNickname, setPaidNickname] = useState<string | null>(null)
  /** 8위 App Studio 앱에서 넘어온 화면인가 (뒤로가기를 앱 주소로 보낸다) */
  const [fromAppStudio, setFromAppStudio] = useState(false)
  /**
   * 8위 App Studio 셸(pinet.com) iframe 안인가 — 거기서는 Pi 지갑이 열리지 않는다.
   * 그 자리에서는 결제하기를 누를 때 본진 결제 화면으로 넘긴다(안내 문구를 따로 띄운다).
   */
  const [pinetShell, setPinetShell] = useState(false)

  useEffect(() => {
    setFromAppStudio(isAppStudioEntry())
    setPinetShell(isPiNetShellPage())
  }, [])
  const [history, setHistory] = useState<PointLedgerEntry[]>([])
  const [showAdReward, setShowAdReward] = useState(false)
  const [selectedAd, setSelectedAd] = useState<string | null>(null)
  const [isWatchingAd, setIsWatchingAd] = useState(false)
  const [adProgress, setAdProgress] = useState(0)

  const nickname = user?.nickname?.trim() ?? ""

  // 같은 창으로 넘어온 링크에서 금액을 미리 선택해 둔다 (?amount=5 또는 ?points=50).
  useEffect(() => {
    if (hasAutoFocus) return
    try {
      const params = new URLSearchParams(window.location.search)
      const amountRaw = params.get('amount')
      const pointsRaw = params.get('points')
      const pointsToPi = pointsRaw && Number(pointsRaw) > 0 ? Number(pointsRaw) / POINTS_PER_PI : null
      const wanted = Number(amountRaw) > 0 ? Number(amountRaw) : pointsToPi
      if (!wanted || !Number.isFinite(wanted)) return

      const asPackage = POINT_PACKAGES.find(
        (pkg) => Math.abs(pkg.pricePi - wanted) < 0.001
      )
      if (asPackage) {
        setSelection({ kind: 'package', id: asPackage.id })
      } else if (wanted >= RANGED_MIN_PI) {
        setSelection({ kind: 'custom' })
        setCustomAmount(String(Math.round(wanted * 100) / 100))
      }
    } catch {
      /* ignore malformed query */
    }
    setHasAutoFocus(true)
  }, [hasAutoFocus])

  const loadHistory = useCallback(async () => {
    if (!nickname) {
      setHistory([])
      return
    }
    const rows = await fetchRecentPointTransactions(nickname, 8)
    setHistory(rows)
  }, [nickname])

  useEffect(() => {
    void loadHistory()
  }, [loadHistory])

  const selectedPackage = selection?.kind === 'package'
    ? POINT_PACKAGES.find((pkg) => pkg.id === selection.id) ?? null
    : null

  const finalAmountPi = useMemo(() => {
    if (selection?.kind === 'package') return selectedPackage?.pricePi ?? null
    if (selection?.kind === 'custom') {
      const value = parseFloat(customAmount)
      if (!Number.isFinite(value) || value <= 0) return null
      return Math.round(value * 100) / 100
    }
    return null
  }, [selection, selectedPackage, customAmount])

  const pointsPreview = finalAmountPi
    ? (selectedPackage
        ? totalPointsOfPackage(selectedPackage)
        : Math.floor(finalAmountPi * POINTS_PER_PI + 1e-9))
    : 0

  const handleSelectPackage = useCallback((id: string) => {
    setPaymentErrorKey(null)
    setPaymentErrorDetail(null)
    setPaidPoints(null)
    setSelection({ kind: 'package', id })
    setCustomAmount("")
  }, [])

  const handleCustomInput = useCallback((value: string) => {
    setPaymentErrorKey(null)
    setPaymentErrorDetail(null)
    setPaidPoints(null)
    const filtered = value.replace(/[^\d.]/g, '')
    const parts = filtered.split('.')
    const normalized = parts.length > 2 ? `${parts[0]}.${parts[1].slice(0, 2)}` : filtered
    setCustomAmount(normalized)
    setSelection({ kind: 'custom' })
  }, [])

  /**
   * 실제 결제 실행 — `결제하기` 버튼과 `autoPay` 자동 실행이 같은 길을 쓴다.
   * 금액·패키지를 인자로 받아, 화면 state 가 아직 반영되지 않은 자동 실행에서도
   * 셸에서 고른 금액 그대로 지갑까지 이어진다.
   */
  const runPayment = useCallback(async (amountPi: number, pkg: PointsPackage | null) => {
    if (!amountPi || amountPi <= 0 || isProcessing) return
    setPaymentErrorKey(null)
    setPaymentErrorDetail(null)
    setPaidPoints(null)

    // 8위 App Studio 셸(pinet.com) iframe 안이면 이 자리에서 지갑이 열리지 않는다 —
    // 결제하기를 누른 이 제스처 안에서 최상위 창을 본진 같은 화면으로 넘기고 끝낸다.
    // 고른 금액을 함께 실어 보내 본진이 **추가 클릭 없이** 지갑을 열게 한다(autoPay=1).
    if (escapePiNetShellToMainSite({ autoPay: '1', amount: String(amountPi) })) return

    setPaidNickname(null)
    setIsProcessing(true)

    try {
      // 포인트는 /api/pi/complete 가 서버에서 지급한다 — 여기서는 결과만 받는다.
      const result = await payWithPi({
        productId: pkg ? piProductIdForPoints(pkg.id) : CUSTOM_POINTS_PRODUCT_ID,
        amountPi: pkg ? undefined : amountPi,
        nickname: nickname || undefined,
      })

      if (!result.ok) {
        setPaymentErrorKey(piPaymentErrorKey(result.code))
        setPaymentErrorDetail(piPaymentDiagnostic(result))
        console.warn('[points-shop] Pi payment failed', result.code, result.detail ?? '')
        return
      }

      setPaidPoints(
        typeof result.pointsAdded === 'number' ? result.pointsAdded : pointsPreview
      )
      setPaidNickname(result.nickname ?? null)
      await refreshPoints()
      void loadHistory()
    } catch (error) {
      // 결제 도중 예외가 나도 버튼이 "처리하는 중"에 갇히지 않게 한다.
      console.warn('[points-shop] Pi payment threw', error)
      setPaymentErrorKey('payment.failed')
      setPaymentErrorDetail(error instanceof Error ? `EXCEPTION · ${error.message}` : 'EXCEPTION')
    } finally {
      setIsProcessing(false)
    }
  }, [isProcessing, nickname, pointsPreview, refreshPoints, loadHistory])

  const handlePayment = useCallback(() => {
    if (!finalAmountPi) return
    void runPayment(finalAmountPi, selectedPackage)
  }, [finalAmountPi, runPayment, selectedPackage])

  /**
   * 8위 셸에서 `결제하기` 한 번으로 넘어온 흐름: 그 금액을 선택으로 세우고
   * 도착하자마자 결제(로그인 → 지갑)를 **1회** 자동 실행한다.
   * (`autoPay` 는 consumeAutoPayIntent 가 주소에서 이미 지웠다 — 새로고침 중복 방지.)
   */
  const autoPayCheckedRef = useRef(false)
  useEffect(() => {
    if (autoPayCheckedRef.current) return
    autoPayCheckedRef.current = true
    const intent = consumeAutoPayIntent()
    if (!intent) return
    const wanted = intent.amountPi ?? (intent.points ? intent.points / POINTS_PER_PI : null)
    if (!wanted) return
    const asPackage =
      POINT_PACKAGES.find((pkg) => Math.abs(pkg.pricePi - wanted) < 0.001) ?? null
    if (asPackage) {
      setSelection({ kind: 'package', id: asPackage.id })
      setCustomAmount('')
    } else {
      setSelection({ kind: 'custom' })
      setCustomAmount(String(wanted))
    }
    setHasAutoFocus(true)
    markAutoPayStarted()
    void runPayment(wanted, asPackage)
  }, [runPayment])

  const handleWatchAd = () => {
    const ad = AD_REWARDS.find((item) => item.id === selectedAd)
    if (!ad) return

    setIsWatchingAd(true)
    setAdProgress(0)

    const adDuration = ad.durationSec * 1000
    const interval = setInterval(() => {
      setAdProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 100 / (adDuration / 100)
      })
    }, 100)

    setTimeout(() => {
      setIsWatchingAd(false)
      addPoints(ad.reward, {
        point_type: "ad_shop",
        description: `Points shop ad reward (+${ad.reward}P)`,
      })
      setShowAdReward(false)
      setSelectedAd(null)
      void loadHistory()
    }, adDuration)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#04081e] pb-16 text-white">
      <AppStudioBackGuard />
      <CosmicBackground />

      <div className="relative z-10">
        {/* 헤더 */}
        <div
          className="sticky top-0 z-20"
          style={{
            background: 'linear-gradient(180deg, rgba(5,9,28,0.94) 0%, rgba(5,9,28,0.72) 100%)',
            backdropFilter: 'blur(16px) saturate(125%)',
            borderBottom: '1px solid rgba(212,175,55,0.38)',
            boxShadow: '0 6px 20px rgba(2,6,24,0.45)',
          }}
        >
          <div className="max-w-lg mx-auto px-4 h-14 flex items-center gap-3">
            <BackButton
              label={t('button.back')}
              href={
                fromAppStudio
                  ? appStudioReturnUrl({
                      nick: paidNickname ?? nickname,
                      paid: paidPoints !== null,
                    })
                  : undefined
              }
            />
            <h1 className="lux-gold-text text-lg font-extrabold leading-tight">
              {t('pointsShop.title')}
            </h1>
          </div>
        </div>

        <div className="max-w-lg mx-auto px-4 py-5 space-y-5">
          {/* 보유 포인트 */}
          <div
            className="relative overflow-hidden rounded-[22px] px-5 py-4"
            style={{
              background:
                'linear-gradient(150deg, rgba(27,42,107,0.60) 0%, rgba(11,18,68,0.88) 52%, rgba(4,8,30,0.95) 100%)',
              border: '1.5px solid rgba(212,175,55,0.55)',
              boxShadow:
                '0 16px 40px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.14)',
            }}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.26) 0%, transparent 70%)' }}
            />
            <div className="relative flex items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold tracking-wide" style={{ color: 'rgba(247,231,168,0.85)' }}>
                  {t('pointsShop.balance')}
                </p>
                <p className="mt-1 text-[30px] font-black leading-none lux-gold-text">
                  {isUnlimitedPoints ? '∞' : `${points.toLocaleString()}P`}
                </p>
                {nickname && (
                  <p className="mt-1.5 text-[11px] font-semibold" style={{ color: 'rgba(247,231,168,0.62)' }}>
                    {`@${nickname}`}
                  </p>
                )}
              </div>
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full"
                style={{
                  background: 'linear-gradient(160deg, rgba(251,191,36,0.28) 0%, rgba(160,110,20,0.22) 100%)',
                  border: '1px solid rgba(251,191,36,0.6)',
                  boxShadow: '0 0 18px rgba(251,191,36,0.35)',
                }}
              >
                <Coins className="h-6 w-6" style={{ color: '#f7e7a8' }} />
              </div>
            </div>
          </div>

          {/* 충전 금액 */}
          <div className="space-y-3">
            <div className="flex items-end justify-between">
              <h2 className="flex items-center gap-2 text-[15px] font-bold" style={{ color: '#f7e7a8' }}>
                <Sparkles className="h-4 w-4" />
                {t('pointsShop.selectAmount')}
              </h2>
              <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.6)' }}>
                1 Pi = {POINTS_PER_PI}P
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {POINT_PACKAGES.map((pkg) => {
                const active = selection?.kind === 'package' && selection.id === pkg.id
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => handleSelectPackage(pkg.id)}
                    disabled={isProcessing}
                    className="relative overflow-hidden rounded-2xl px-4 py-4 text-left transition-all active:scale-[0.99] disabled:opacity-60"
                    style={{
                      background: active
                        ? 'linear-gradient(160deg, rgba(251,191,36,0.20) 0%, rgba(11,18,68,0.92) 70%)'
                        : 'rgba(15,23,52,0.66)',
                      border: active
                        ? '1.5px solid rgba(251,191,36,0.9)'
                        : '1px solid rgba(212,175,55,0.32)',
                      boxShadow: active
                        ? '0 0 22px rgba(251,191,36,0.28), inset 0 1px 0 rgba(255,255,255,0.14)'
                        : 'inset 0 1px 0 rgba(255,255,255,0.08)',
                      backdropFilter: 'blur(12px) saturate(120%)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[20px] font-black" style={{ color: active ? '#fff8dc' : '#f6f1e3' }}>
                        {totalPointsOfPackage(pkg)}P
                      </span>
                      {active && (
                        <CheckCircle2 className="h-4 w-4" style={{ color: '#f7e7a8' }} />
                      )}
                    </div>
                    <p className="mt-1 text-[13px] font-semibold" style={{ color: 'rgba(247,231,168,0.92)' }}>
                      {pkg.pricePi} Pi
                    </p>
                  </button>
                )
              })}
            </div>

            {/* 직접 입력 */}
            <div
              className="rounded-2xl px-4 py-4"
              style={{
                background: 'rgba(15,23,52,0.66)',
                border:
                  selection?.kind === 'custom'
                    ? '1.5px solid rgba(251,191,36,0.9)'
                    : '1px solid rgba(212,175,55,0.32)',
                boxShadow:
                  selection?.kind === 'custom'
                    ? '0 0 22px rgba(251,191,36,0.22), inset 0 1px 0 rgba(255,255,255,0.1)'
                    : 'inset 0 1px 0 rgba(255,255,255,0.08)',
                backdropFilter: 'blur(12px) saturate(120%)',
              }}
            >
              <label
                htmlFor="custom-pi"
                className="mb-2 block text-[12.5px] font-semibold"
                style={{ color: 'rgba(247,231,168,0.9)' }}
              >
                {t('pointsShop.customLabel')}
              </label>
              <div className="flex items-center gap-2">
                <Input
                  id="custom-pi"
                  type="text"
                  inputMode="decimal"
                  placeholder={t('pointsShop.customPlaceholder')}
                  value={customAmount}
                  onChange={(event) => handleCustomInput(event.target.value)}
                  disabled={isProcessing}
                  className="h-11 flex-1 border-white/15 bg-black/30 text-[16px] font-bold text-white placeholder:text-white/35"
                />
                <span className="text-[15px] font-bold" style={{ color: '#f7e7a8' }}>π</span>
              </div>
              <p className="mt-2 text-[11px]" style={{ color: 'rgba(255,255,255,0.55)' }}>
                {t('pointsShop.customHint')}
              </p>
            </div>
          </div>

          {/* 결제 요약 */}
          <div
            className="rounded-[22px] px-5 py-4"
            style={{
              background:
                'linear-gradient(160deg, rgba(16,26,79,0.62) 0%, rgba(6,10,30,0.9) 100%)',
              border: '1px solid rgba(212,175,55,0.42)',
              boxShadow: '0 12px 32px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
            }}
          >
            <div className="flex items-center justify-between text-[13px]">
              <span style={{ color: 'rgba(255,255,255,0.72)' }}>{t('pointsShop.youGet')}</span>
              <span className="font-bold" style={{ color: '#f7e7a8' }}>
                {pointsPreview > 0 ? `${pointsPreview.toLocaleString()}P` : '—'}
              </span>
            </div>
            <div className="my-3 h-px w-full lux-gold-line" />
            <div className="flex items-center justify-between">
              <span className="text-[13px]" style={{ color: 'rgba(255,255,255,0.72)' }}>
                {t('pointsShop.payAmount')}
              </span>
              <span className="text-[22px] font-black lux-gold-text">
                {finalAmountPi ? `${finalAmountPi} Pi` : '0 Pi'}
              </span>
            </div>

            <Button
              type="button"
              onClick={() => void handlePayment()}
              disabled={!finalAmountPi || isProcessing}
              className="mt-4 w-full rounded-xl border-0 py-3 text-[15px] font-black text-[#2a1d04] transition-all hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                background: 'linear-gradient(180deg, #fbe7a1 0%, #f4cf6a 38%, #d9a93c 72%, #b8862a 100%)',
                boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.6)',
              }}
            >
              {isProcessing
                ? t('payment.processing')
                : finalAmountPi
                  ? t('pointsShop.payNow').replace('{amount}', String(finalAmountPi))
                  : t('pointsShop.pay')}
            </Button>

            {pinetShell && (
              <div className="mt-3 rounded-xl border border-amber-300/60 bg-amber-300/10 px-3 py-2.5">
                <p className="text-[12px] leading-relaxed text-amber-100">
                  {t('payment.pinetRedirect')}
                </p>
              </div>
            )}

            {paymentErrorKey && (
              <div className="mt-3 rounded-xl border border-amber-300/60 bg-amber-300/10 px-3 py-2.5">
                <p className="text-[12px] leading-relaxed text-amber-100">
                  {t(paymentErrorKey)}
                </p>
                {paymentErrorDetail && (
                  <p className="mt-1 break-words font-mono text-[10px] leading-relaxed text-amber-200/70">
                    {paymentErrorDetail}
                  </p>
                )}
              </div>
            )}

            {paidPoints !== null && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-300/50 bg-emerald-400/10 px-3 py-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <div>
                  <p className="text-[12.5px] font-bold text-emerald-200">{t('payment.success')}</p>
                  <p className="mt-0.5 text-[11.5px] text-emerald-100/85">
                    {t('payment.pointsAdded').replace('{n}', String(paidPoints))}
                  </p>
                  {fromAppStudio && (
                    <button
                      type="button"
                      onClick={() =>
                        returnToAppStudio({
                          nick: paidNickname ?? nickname,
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
          </div>

          {/* 광고 시청 보상 */}
          {!hideAds && (
            <div className="space-y-3">
              <h2 className="flex items-center gap-2 text-[15px] font-bold" style={{ color: '#f7e7a8' }}>
                <Play className="h-4 w-4" />
                {t('pointsShop.adRewards')}
              </h2>
              <button
                type="button"
                onClick={() => setShowAdReward(true)}
                className="w-full rounded-2xl px-4 py-4 text-left transition-all active:scale-[0.99]"
                style={{
                  background: 'rgba(15,23,52,0.66)',
                  border: '1px solid rgba(212,175,55,0.32)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
                  backdropFilter: 'blur(12px) saturate(120%)',
                }}
              >
                <div className="flex items-center gap-3">
                  <Gift className="h-5 w-5" style={{ color: '#f7e7a8' }} />
                  <span className="text-[13.5px] font-semibold text-white/90">
                    {t('pointsShop.watchAdCta')}
                  </span>
                </div>
              </button>
            </div>
          )}

          {/* 구매 내역 */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-[15px] font-bold" style={{ color: '#f7e7a8' }}>
              <History className="h-4 w-4" />
              {t('pointsShop.history')}
            </h2>

            <div className="space-y-2">
              {history.length > 0 ? (
                history.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3"
                    style={{
                      background: 'rgba(13,20,48,0.55)',
                      border: '1px solid rgba(212,175,55,0.22)',
                    }}
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <p className="truncate text-[12.5px] font-medium text-white/90">
                        {entry.description || entry.point_type}
                      </p>
                      <p className="mt-0.5 text-[11px]" style={{ color: 'rgba(255,255,255,0.5)' }}>
                        {entry.created_at
                          ? new Date(entry.created_at).toLocaleDateString(language)
                          : ''}
                      </p>
                    </div>
                    <p
                      className="text-[13px] font-bold"
                      style={{ color: entry.amount >= 0 ? '#f7e7a8' : '#f0a7a7' }}
                    >
                      {formatEntryAmount(entry)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-[12.5px]" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  {t('pointsShop.noHistory')}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 광고 선택 모달 */}
      {showAdReward && !isWatchingAd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div
            className="w-full max-w-sm rounded-2xl p-5"
            style={{
              background: 'linear-gradient(160deg, rgba(16,26,79,0.96) 0%, rgba(6,10,30,0.98) 100%)',
              border: '1px solid rgba(212,175,55,0.55)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
            }}
          >
            <h3 className="mb-4 text-center text-[16px] font-bold" style={{ color: '#f7e7a8' }}>
              {t('pointsShop.selectAd')}
            </h3>
            <div className="mb-4 space-y-2">
              {AD_REWARDS.map((ad) => (
                <button
                  key={ad.id}
                  type="button"
                  onClick={() => setSelectedAd(ad.id)}
                  className="w-full rounded-xl px-3 py-3 text-left transition-all"
                  style={{
                    background: selectedAd === ad.id ? 'rgba(251,191,36,0.16)' : 'rgba(255,255,255,0.05)',
                    border:
                      selectedAd === ad.id
                        ? '1.5px solid rgba(251,191,36,0.8)'
                        : '1px solid rgba(255,255,255,0.14)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[13px] font-semibold text-white/90">{ad.description}</p>
                      <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.55)' }}>{ad.duration}</p>
                    </div>
                    <p className="text-[13px] font-bold" style={{ color: '#f7e7a8' }}>+{ad.reward}P</p>
                  </div>
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 border-white/25 bg-transparent text-white/85 hover:bg-white/10"
                onClick={() => { setShowAdReward(false); setSelectedAd(null) }}
              >
                {t('pointsShop.close')}
              </Button>
              <Button
                className="flex-1 border-0 font-bold text-[#2a1d04]"
                style={{ background: 'linear-gradient(180deg, #fbe7a1 0%, #d9a93c 100%)' }}
                onClick={handleWatchAd}
                disabled={!selectedAd}
              >
                {t('pointsShop.watchAd')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 광고 시청 중 */}
      {isWatchingAd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <div
            className="w-full max-w-sm rounded-2xl p-6 text-center"
            style={{
              background: 'linear-gradient(160deg, rgba(16,26,79,0.96) 0%, rgba(6,10,30,0.98) 100%)',
              border: '1px solid rgba(212,175,55,0.5)',
            }}
          >
            <p className="mb-4 text-[15px] font-bold" style={{ color: '#f7e7a8' }}>
              {t('pointsShop.watchingAd')}
            </p>
            <div className="mb-4 flex aspect-video items-center justify-center rounded-xl bg-black">
              <Play className="h-12 w-12 text-white/25" />
            </div>
            <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${adProgress}%`,
                  background: 'linear-gradient(90deg, #fbe7a1 0%, #d9a93c 100%)',
                }}
              />
            </div>
            <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.6)' }}>
              {t('pointsShop.completed')} {Math.round(adProgress)}%
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
