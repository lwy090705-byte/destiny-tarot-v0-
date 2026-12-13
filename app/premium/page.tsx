"use client"

import { useState, useMemo, useCallback, useRef, useEffect } from "react"
import { Star, Crown, Zap, Check, Sparkles } from "lucide-react"
import { BackButton } from "@/components/back-button"
import { useLanguage } from "@/lib/language-context"
import { useUser } from "@/lib/user-context"
import { PremiumPaymentModal, type PremiumPlanModalView } from "@/components/premium-payment-modal"
import {
  PREMIUM_PLANS,
  DEFAULT_PREMIUM_PLAN_ID,
  resolvePremiumCheckout,
  formatPlanPrice,
  type PlanId,
  type PremiumCheckoutSnapshot,
  type PremiumPaymentPayload,
} from "@/lib/premium-plans"
import { fetchProfilePremium } from "@/lib/supabase-premium"
import { usePremium } from "@/lib/use-premium"
import { appStudioReturnUrl, isAppStudioEntry } from "@/lib/appstudio-bridge"
import { AppStudioBackGuard } from "@/components/appstudio-back-guard"
import { IS_PLAYSTORE } from "@/lib/platform"
import {
  findPlayPremiumProduct,
  formatPlayPrice,
  loadPlayBillingPrices,
} from "@/lib/play-billing"
import { PlayBillingSheet } from "@/components/play-billing-sheet"

type PremiumPlanView = ReturnType<typeof buildPlanViews>[number]

type PremiumModalData = PremiumCheckoutSnapshot & {
  planView: PremiumPlanModalView
}

/** 등급별 메탈(동·은·금) 테마 — 카드 테두리·배지·가격·버튼에 같은 금속 광택을 쓴다. */
type MetalTheme = {
  /** 테두리·배지·버튼에 쓰는 금속 그라데이션 */
  metal: string
  /** 가격 숫자용으로 조금 더 밝게 올린 금속 그라데이션 */
  textMetal: string
  /** 어두운 배경 위에서도 또렷하게 읽히는 등급 대표색 */
  bright: string
  /** 테두리 헤어라인 색 */
  line: string
  /** 등급 엠블럼(원반) 배경 */
  emblem: string
  /** 엠블럼 아이콘 색 */
  emblemIcon: string
  /** 기본 상태 외곽 글로우 */
  glow: string
  /** 선택 상태 외곽 글로우 */
  glowSelected: string
  /** 글로우 색상값(그림자 조합용) */
  glowColor: string
  /** 체크 아이콘 색 */
  check: string
  /** 배지(인기·최고 혜택) 배경/글자 */
  badgeBg: string
  badgeText: string
  badgeShadow: string
  /** 등급 칩(동·은·금) 배경/글자 */
  chipText: string
  /** 결제 버튼 */
  button: string
  buttonText: string
  buttonGlow: string
  /** 결제 확인 모달에 넘기는 그라데이션 클래스 */
  modalColor: string
  /** 금빛 쉬머 연출 사용 여부 */
  sheen: boolean
  /** 등급 이름 번역 키 */
  tierKey: 'premium.tierBronze' | 'premium.tierSilver' | 'premium.tierGold'
  glyph: 'star' | 'crown'
}

const BRONZE_METAL =
  'linear-gradient(135deg, #f6d5ae 0%, #d29a68 24%, #9c5c30 48%, #e8b489 70%, #77401f 100%)'
const SILVER_METAL =
  'linear-gradient(135deg, #ffffff 0%, #dbe5f4 22%, #96a5bd 48%, #f2f7ff 70%, #7c8aa3 100%)'
const GOLD_METAL =
  'linear-gradient(135deg, #fffdf0 0%, #ffe58a 20%, #d9a521 48%, #fff6c2 70%, #b1800f 100%)'

const METAL_THEMES: Record<PlanId, MetalTheme> = {
  monthly: {
    metal: BRONZE_METAL,
    textMetal: 'linear-gradient(180deg, #ffe9d3 0%, #f2c19a 46%, #d08a52 100%)',
    bright: '#f7cfa8',
    line: 'rgba(226,168,120,0.55)',
    emblem:
      'radial-gradient(circle at 50% 30%, rgba(255,231,206,0.30) 0%, rgba(176,106,60,0.35) 55%, rgba(70,36,16,0.5) 100%)',
    emblemIcon: '#ffe0c2',
    glow: '0 12px 30px rgba(2,6,24,0.55), 0 0 16px rgba(196,124,71,0.16)',
    glowSelected:
      '0 14px 34px rgba(2,6,24,0.62), 0 0 26px rgba(214,141,84,0.48), 0 0 54px rgba(176,106,60,0.22)',
    glowColor: 'rgba(226,168,120,0.45)',
    check: '#e8b489',
    badgeBg: 'linear-gradient(140deg, #ffe3c8 0%, #e0a273 45%, #a76a3c 100%)',
    badgeText: '#2a1407',
    badgeShadow: 'inset 0 0 0 1px rgba(255,248,236,0.55), 0 2px 10px rgba(196,124,71,0.45)',
    chipText: '#2a1407',
    button: 'linear-gradient(135deg, #ffe8d2 0%, #e5ab7c 34%, #c07f4c 68%, #8b4a24 100%)',
    buttonText: '#2a1407',
    buttonGlow:
      '0 8px 22px rgba(196,124,71,0.40), inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -1px 0 rgba(90,45,18,0.45)',
    modalColor: 'from-[#b9824f] via-[#8a4f28] to-[#5e3218]',
    sheen: false,
    tierKey: 'premium.tierBronze',
    glyph: 'star',
  },
  quarterly: {
    metal: SILVER_METAL,
    textMetal: 'linear-gradient(180deg, #ffffff 0%, #e9f0fb 46%, #b3c1d8 100%)',
    bright: '#eef4ff',
    line: 'rgba(198,212,232,0.62)',
    emblem:
      'radial-gradient(circle at 50% 30%, rgba(255,255,255,0.38) 0%, rgba(160,176,200,0.32) 55%, rgba(30,40,60,0.5) 100%)',
    emblemIcon: '#ffffff',
    glow: '0 12px 30px rgba(2,6,24,0.55), 0 0 18px rgba(200,214,235,0.20)',
    glowSelected:
      '0 14px 34px rgba(2,6,24,0.62), 0 0 28px rgba(214,228,248,0.52), 0 0 58px rgba(150,167,190,0.26)',
    glowColor: 'rgba(214,228,248,0.5)',
    check: '#dbe6f7',
    badgeBg: 'linear-gradient(140deg, #ffffff 0%, #dee8f7 42%, #a9b8cf 100%)',
    badgeText: '#131a28',
    badgeShadow: 'inset 0 0 0 1px rgba(255,255,255,0.75), 0 2px 10px rgba(150,167,190,0.45)',
    chipText: '#131a28',
    button: 'linear-gradient(135deg, #ffffff 0%, #e6eefb 30%, #b6c4da 66%, #8593ad 100%)',
    buttonText: '#101828',
    buttonGlow:
      '0 8px 24px rgba(190,206,230,0.42), inset 0 1px 0 rgba(255,255,255,0.8), inset 0 -1px 0 rgba(70,84,110,0.4)',
    modalColor: 'from-[#9dabc4] via-[#7c8aa3] to-[#54606f]',
    sheen: true,
    tierKey: 'premium.tierSilver',
    glyph: 'star',
  },
  yearly: {
    metal: GOLD_METAL,
    textMetal: 'linear-gradient(180deg, #fffce4 0%, #ffe184 46%, #e2b53c 100%)',
    bright: '#ffe9a8',
    line: 'rgba(251,191,36,0.72)',
    emblem:
      'radial-gradient(circle at 50% 30%, rgba(255,252,222,0.42) 0%, rgba(212,175,55,0.34) 55%, rgba(70,52,8,0.5) 100%)',
    emblemIcon: '#fff3bf',
    glow: '0 12px 32px rgba(2,6,24,0.55), 0 0 22px rgba(251,191,36,0.26)',
    glowSelected:
      '0 16px 38px rgba(2,6,24,0.62), 0 0 30px rgba(251,191,36,0.58), 0 0 64px rgba(212,175,55,0.34)',
    glowColor: 'rgba(251,191,36,0.55)',
    check: '#ffe184',
    badgeBg: 'linear-gradient(140deg, #fff9dc 0%, #ffe184 40%, #e8b52f 100%)',
    badgeText: '#2a1a03',
    badgeShadow: 'inset 0 0 0 1px rgba(255,252,236,0.8), 0 2px 12px rgba(251,191,36,0.6)',
    chipText: '#2a1a03',
    button: 'linear-gradient(135deg, #fffbe0 0%, #ffe184 30%, #e8b52f 64%, #b9821a 100%)',
    buttonText: '#2a1a03',
    buttonGlow:
      '0 10px 26px rgba(251,191,36,0.45), inset 0 1px 0 rgba(255,255,255,0.85), inset 0 -1px 0 rgba(120,84,12,0.4)',
    modalColor: 'from-[#c99a24] via-[#a8801a] to-[#7a5a0c]',
    sheen: true,
    tierKey: 'premium.tierGold',
    glyph: 'crown',
  },
}

/** 딥 사파이어 밤하늘에 흩뿌리는 별 (위치·크기·깜빡임 주기를 고정값으로 두어 서버/클라이언트 렌더를 일치시킨다) */
const STARS = [
  { top: '4%', left: '7%', size: 2.0, dur: '4.2s', delay: '0s', min: '0.2', max: '0.85' },
  { top: '9%', left: '78%', size: 2.6, dur: '5.6s', delay: '0.6s', min: '0.15', max: '0.9' },
  { top: '15%', left: '34%', size: 1.6, dur: '6.4s', delay: '1.4s', min: '0.25', max: '0.8' },
  { top: '21%', left: '91%', size: 1.8, dur: '4.8s', delay: '2.1s', min: '0.2', max: '0.85' },
  { top: '27%', left: '16%', size: 2.2, dur: '7.2s', delay: '0.9s', min: '0.15', max: '0.75' },
  { top: '34%', left: '61%', size: 1.5, dur: '5.2s', delay: '1.9s', min: '0.25', max: '0.9' },
  { top: '42%', left: '5%', size: 1.9, dur: '6.8s', delay: '0.3s', min: '0.2', max: '0.8' },
  { top: '49%', left: '86%', size: 2.1, dur: '5.9s', delay: '2.6s', min: '0.15', max: '0.85' },
  { top: '57%', left: '28%', size: 1.5, dur: '7.8s', delay: '1.1s', min: '0.25', max: '0.8' },
  { top: '64%', left: '72%', size: 2.4, dur: '4.5s', delay: '0.4s', min: '0.2', max: '0.9' },
  { top: '72%', left: '12%', size: 1.7, dur: '6.1s', delay: '2.3s', min: '0.2', max: '0.75' },
  { top: '79%', left: '54%', size: 2.0, dur: '5.4s', delay: '1.7s', min: '0.15', max: '0.85' },
  { top: '86%', left: '88%', size: 1.6, dur: '7.0s', delay: '0.8s', min: '0.25', max: '0.8' },
  { top: '93%', left: '23%', size: 2.2, dur: '4.9s', delay: '2.9s', min: '0.2', max: '0.88' },
]

function stripBullet(line: string): string {
  return line.trim().replace(/^[•·\-\u2022]\s*/, '')
}

function buildPlanViews(t: (key: string) => string) {
  return PREMIUM_PLANS.map((p) => {
    let badgeText: string | null = null
    if (p.badge === "popular") badgeText = t("premium.badgePopular")
    if (p.badge === "best") badgeText = t("premium.badgeBestValue")
    return {
      ...p,
      price: formatPlanPrice(p),
      name: t(`premium.planName.${p.id}`),
      period: t(p.periodKey),
      tierLabel: t(METAL_THEMES[p.id].tierKey),
      badgeText,
      features: t(p.featureKey)
        .split("\n")
        .map(stripBullet)
        .filter(Boolean),
    }
  })
}

function toPlanView(plan: PremiumPlanView): PremiumPlanModalView {
  return {
    id: plan.id,
    name: plan.name,
    period: plan.period,
    pricePi: plan.pricePi,
    color: METAL_THEMES[plan.id].modalColor,
  }
}

function buildModalData(
  planId: PlanId,
  plans: PremiumPlanView[],
  existingExpiresAt: string | null
): PremiumModalData {
  const checkout = resolvePremiumCheckout(planId, existingExpiresAt)
  const plan = plans.find((p) => p.id === planId) ?? plans[0]
  return {
    ...checkout,
    planView: toPlanView(plan),
  }
}

export default function PremiumPage() {
  const { t, language } = useLanguage()
  const { user } = useUser()
  const { refreshPremium } = usePremium()
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>(DEFAULT_PREMIUM_PLAN_ID)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [existingExpiresAt, setExistingExpiresAt] = useState<string | null>(null)
  const [modalData, setModalData] = useState<PremiumModalData | null>(null)
  /** Play 스토어 빌드: Google Play 콘솔이 정한 실제 표시가 (없으면 제안가) */
  const [playPrices, setPlayPrices] = useState<Map<string, string>>(new Map())
  /** Play 스토어 빌드: 결제 확인 시트에 올린 상품 기간 */
  const [playSheetPlan, setPlaySheetPlan] = useState<PlanId | null>(null)
  /** 8위 App Studio 앱에서 넘어온 화면인가 (뒤로가기·결제 후 복귀를 앱 주소로) */
  const [fromAppStudio, setFromAppStudio] = useState(false)

  useEffect(() => {
    setFromAppStudio(isAppStudioEntry())
  }, [])

  // Play 스토어 빌드에서는 Play Console에 등록된 실제 표시가를 먼저 읽어 둔다.
  useEffect(() => {
    if (!IS_PLAYSTORE) return
    let cancelled = false
    void loadPlayBillingPrices().then((prices) => {
      if (!cancelled) setPlayPrices(prices)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // App Studio 앱이 ?months=3 처럼 넘겨 주면 그 기간 상품을 미리 선택한다.
  useEffect(() => {
    try {
      const months = Number(new URLSearchParams(window.location.search).get('months'))
      if (!Number.isFinite(months) || months <= 0) return
      const match = PREMIUM_PLANS.find((plan) => plan.durationMonths === months)
      if (match) setSelectedPlanId(match.id)
    } catch {
      /* ignore malformed query */
    }
  }, [])
  const existingExpiresAtRef = useRef(existingExpiresAt)

  existingExpiresAtRef.current = existingExpiresAt

  const plans = useMemo(() => {
    const base = buildPlanViews(t)
    if (!IS_PLAYSTORE) return base
    // Play 스토어 빌드: Pi 가격 대신 Google Play 상품의 표시가(제안가)를 쓴다.
    return base.map((plan) => {
      const product = findPlayPremiumProduct(plan.id)
      return {
        ...plan,
        price: formatPlayPrice(product, language, playPrices.get(product.productId)),
      }
    })
  }, [t, language, playPrices])

  const checkout = useMemo(
    () => resolvePremiumCheckout(selectedPlanId, existingExpiresAt),
    [selectedPlanId, existingExpiresAt]
  )

  const selectedPlan = plans.find((p) => p.id === selectedPlanId) ?? plans[0]
  const selectedMetal = METAL_THEMES[selectedPlan.id]

  const selectPlan = useCallback((planId: PlanId) => {
    setSelectedPlanId(planId)
    setShowPaymentModal(false)
    setModalData(null)
  }, [])

  const openPaymentModal = useCallback(
    async (planId: PlanId) => {
      setSelectedPlanId(planId)

      // Play 스토어 빌드: Pi 결제 모달 대신 Google Play 결제 확인 시트를 연다.
      if (IS_PLAYSTORE) {
        setPlaySheetPlan(planId)
        return
      }

      let expiresAt = existingExpiresAtRef.current
      if (user?.nickname) {
        const { ok, premium } = await fetchProfilePremium(user.nickname)
        if (ok && premium?.premium_expires_at) {
          expiresAt = premium.premium_expires_at
          setExistingExpiresAt(expiresAt)
          existingExpiresAtRef.current = expiresAt
        }
      }

      const nextModal = buildModalData(planId, plans, expiresAt)
      setModalData(nextModal)
      setShowPaymentModal(true)
    },
    [user?.nickname, plans]
  )

  const handlePayment = useCallback(
    async (payload: PremiumPaymentPayload) => {
      const planId = payload.planId
      const freshCheckout = resolvePremiumCheckout(planId, existingExpiresAtRef.current)

      if (freshCheckout.paymentAmount !== payload.amount) {
        console.warn("[premium] payment amount corrected", {
          stale: payload.amount,
          fresh: freshCheckout.paymentAmount,
          planId,
        })
      }

      // Premium is granted by /api/pi/complete (server, service role) only after
      // Pi confirmed the payment. Refresh the DB state instead of writing it.
      const state = await refreshPremium()
      if (state.isActive) {
        setExistingExpiresAt(state.premium_expires_at)
        existingExpiresAtRef.current = state.premium_expires_at
      }
    },
    [refreshPremium]
  )

  return (
    <div
      className="relative min-h-screen pb-32"
      style={{
        background:
          'radial-gradient(125% 85% at 50% -18%, #1b2a6b 0%, #121c55 26%, #0b1244 48%, #070d2c 74%, #04081e 100%)',
      }}
    >
      <AppStudioBackGuard />
      {/* 별이 흩어진 밤하늘 (장식) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {STARS.map((star, i) => (
          <span
            key={i}
            className="lux-star absolute rounded-full"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              background: '#fff8dc',
              boxShadow: '0 0 6px rgba(255,248,220,0.85)',
              animationDuration: star.dur,
              animationDelay: star.delay,
              ['--lux-star-min' as string]: star.min,
              ['--lux-star-max' as string]: star.max,
            }}
          />
        ))}
      </div>

      <div
        className="sticky top-0 z-20"
        style={{
          background: 'linear-gradient(180deg, rgba(5,9,28,0.94) 0%, rgba(5,9,28,0.74) 100%)',
          backdropFilter: 'blur(16px) saturate(125%)',
          borderBottom: '1px solid rgba(212,175,55,0.38)',
          boxShadow: '0 6px 20px rgba(2,6,24,0.45)',
        }}
      >
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center gap-3">
          <BackButton
            label={t('button.back')}
            color="#f7e7a8"
            href={fromAppStudio ? appStudioReturnUrl({ nick: user?.nickname }) : undefined}
          />
          <h1 className="lux-gold-text text-lg font-extrabold leading-tight">{t("premium.titlePage")}</h1>
        </div>
      </div>

      <div className="relative max-w-lg mx-auto px-4 py-5 space-y-5">
        {/* 상단 배너 — 딥 사파이어 밤하늘 + 금빛 글래스 테두리 + 왕관 엠블럼 */}
        <div
          className="relative overflow-hidden rounded-[24px] px-5 py-7 text-center"
          style={{
            background:
              'linear-gradient(160deg, rgba(27,42,107,0.62) 0%, rgba(11,18,68,0.88) 48%, rgba(4,8,30,0.95) 100%)',
            border: '1.5px solid rgba(212,175,55,0.62)',
            boxShadow:
              '0 18px 44px rgba(2,6,24,0.6), 0 0 26px rgba(212,175,55,0.14), inset 0 1px 0 rgba(255,255,255,0.14)',
            backdropFilter: 'blur(16px) saturate(125%)',
          }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -left-14 -top-14 h-44 w-44 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.28) 0%, transparent 68%)' }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-16 -right-10 h-44 w-44 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(59,90,200,0.32) 0%, transparent 70%)' }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 100%)' }}
          />
          <span aria-hidden className="metal-card-sheen" />
          <span aria-hidden className="ny-banner-rim-pulse" />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-[3px] rounded-[21px]"
            style={{ border: '1px solid rgba(247,231,168,0.18)' }}
          />

          <div className="relative flex justify-center">
            <div
              className="relative flex h-[76px] w-[76px] items-center justify-center rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 50% 30%, rgba(255,248,219,0.26) 0%, rgba(212,175,55,0.18) 48%, rgba(8,12,38,0.55) 100%)',
                border: '1.5px solid rgba(251,191,36,0.78)',
                boxShadow:
                  '0 0 26px rgba(251,191,36,0.34), inset 0 1px 0 rgba(255,255,255,0.38)',
              }}
            >
              <span
                aria-hidden
                className="lux-halo pointer-events-none absolute inset-[-12px] rounded-full"
                style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.30) 0%, transparent 68%)' }}
              />
              <Crown
                className="relative h-9 w-9"
                strokeWidth={1.8}
                style={{ color: '#ffeaa8', filter: 'drop-shadow(0 0 10px rgba(251,191,36,0.9))' }}
              />
            </div>
          </div>

          <h2 className="lux-gold-text relative mt-4 text-[26px] font-black leading-tight">
            {t("premium.heroTitle")}
          </h2>
          <p
            className="relative mx-auto mt-2 max-w-[280px] text-[12.5px] font-medium leading-relaxed"
            style={{ color: '#f4e3ba', textShadow: '0 1px 6px rgba(0,0,0,0.6)' }}
          >
            {t("premium.heroSubtitle")}
          </p>
          <div className="lux-rule relative mt-4 text-[9px]">
            <span aria-hidden>✦</span>
          </div>
        </div>

        {/* 등급 카드 — 동 · 은 · 금 */}
        <div className="space-y-3.5">
          {plans.map((plan) => {
            const isSelected = selectedPlanId === plan.id
            const metal = METAL_THEMES[plan.id]
            return (
              <div
                key={plan.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                className="relative cursor-pointer rounded-[22px] p-[1.5px] transition-all duration-300"
                style={{
                  background: metal.metal,
                  boxShadow: isSelected ? metal.glowSelected : metal.glow,
                }}
                onClick={() => selectPlan(plan.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    selectPlan(plan.id)
                  }
                }}
              >
                <div
                  className="relative overflow-hidden rounded-[20.5px] px-4 pb-4 pt-3.5"
                  style={{
                    background:
                      'linear-gradient(158deg, rgba(21,31,80,0.95) 0%, rgba(10,15,44,0.97) 55%, rgba(5,9,30,0.98) 100%)',
                    backdropFilter: 'blur(14px) saturate(125%)',
                  }}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 h-24"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0) 100%)',
                    }}
                  />
                  {metal.sheen && <span aria-hidden className="metal-card-sheen" />}
                  {metal.sheen && <span aria-hidden className="ny-banner-rim-pulse" />}

                  <div className="relative flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[10px] font-black uppercase tracking-[0.16em]"
                      style={{
                        background: metal.metal,
                        color: metal.chipText,
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 2px 8px rgba(0,0,0,0.42)',
                      }}
                    >
                      <span aria-hidden style={{ fontSize: 6.5, lineHeight: 1 }}>◆</span>
                      {plan.tierLabel}
                    </span>
                    <span className="flex items-center gap-1.5">
                      {plan.badgeText && (
                        <span
                          className="rounded-full px-2.5 py-[3px] text-[10px] font-black tracking-tight"
                          style={{
                            background: metal.badgeBg,
                            color: metal.badgeText,
                            boxShadow: metal.badgeShadow,
                          }}
                        >
                          {plan.badgeText}
                        </span>
                      )}
                      {isSelected && (
                        <span
                          className="flex h-5 w-5 items-center justify-center rounded-full"
                          style={{
                            background: 'rgba(4,8,28,0.75)',
                            border: `1px solid ${metal.line}`,
                            boxShadow: `0 0 10px ${metal.glowColor}`,
                          }}
                        >
                          <Check className="h-3 w-3" strokeWidth={3.2} style={{ color: metal.bright }} />
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="relative mt-3 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                        style={{
                          background: metal.emblem,
                          border: `1px solid ${metal.line}`,
                          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 0 14px ${metal.glowColor}`,
                        }}
                      >
                        {metal.glyph === 'crown' ? (
                          <Crown className="h-5 w-5" strokeWidth={1.9} style={{ color: metal.emblemIcon }} />
                        ) : (
                          <Star className="h-5 w-5" strokeWidth={1.9} style={{ color: metal.emblemIcon }} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[17px] font-extrabold leading-[1.35] text-white">
                          {plan.name}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div
                        className="bg-clip-text text-[22px] font-black leading-none text-transparent"
                        style={{
                          backgroundImage: metal.textMetal,
                          filter: `drop-shadow(0 0 10px ${metal.glowColor})`,
                        }}
                      >
                        {plan.price}
                      </div>
                      <div className="mt-1 text-[11px]" style={{ color: 'rgba(255,255,255,0.55)' }}>
                        / {plan.period}
                      </div>
                    </div>
                  </div>

                  <div className="relative mt-3 space-y-1.5">
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <Check
                          className="mt-[3px] h-3 w-3 shrink-0"
                          strokeWidth={3.2}
                          style={{ color: metal.check }}
                        />
                        <span
                          className="text-[12.5px] leading-[1.5]"
                          style={{ color: 'rgba(255,255,255,0.86)' }}
                        >
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      void openPaymentModal(plan.id)
                    }}
                    className="relative mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-[14px] font-black transition-all duration-200 hover:brightness-110 active:scale-[0.99]"
                    style={
                      isSelected
                        ? {
                            background: metal.button,
                            color: metal.buttonText,
                            border: '1px solid rgba(255,255,255,0.45)',
                            boxShadow: metal.buttonGlow,
                          }
                        : {
                            background: 'rgba(255,255,255,0.06)',
                            color: metal.bright,
                            border: `1px solid ${metal.line}`,
                            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)',
                          }
                    }
                  >
                    <Zap className="h-4 w-4" />
                    {IS_PLAYSTORE
                      ? isSelected
                        ? t('playstore.subscribeCta')
                        : t('premium.selectPlan')
                      : isSelected
                        ? t("premium.checkoutCta").replace("{amount}", String(plan.pricePi))
                        : t("premium.selectPlan")}
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* 결제 안내 */}
        <div
          className="relative overflow-hidden rounded-2xl p-4"
          style={{
            background:
              'linear-gradient(160deg, rgba(16,26,79,0.62) 0%, rgba(6,10,30,0.88) 100%)',
            border: '1px solid rgba(212,175,55,0.30)',
            boxShadow: '0 10px 26px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
        >
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4" style={{ color: '#f7e7a8' }} />
            <span className="text-[13px] font-bold" style={{ color: '#f7e7a8' }}>
              {t("premium.paymentInfoTitle")}
            </span>
          </div>
          <div className="space-y-1.5">
            {(IS_PLAYSTORE
              ? [t("playstore.premiumNote"), t("premium.noteContact")]
              : [t("premium.notePi"), t("premium.noteNoRenew"), t("premium.noteContact")]
            ).map((note, i) => (
              <p key={i} className="whitespace-pre-line text-[11.5px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.7)' }}>
                {note}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* 하단 고정 결제 바 — 어두운 반투명 유리 위에 금빛/흰색 고대비 글씨 */}
      <div
        className="fixed bottom-0 left-0 right-0 z-30"
        style={{
          background: 'linear-gradient(180deg, rgba(6,10,30,0.88) 0%, rgba(3,6,20,0.98) 100%)',
          backdropFilter: 'blur(18px) saturate(130%)',
          borderTop: '1px solid rgba(212,175,55,0.6)',
          boxShadow: '0 -12px 34px rgba(2,6,24,0.65), inset 0 1px 0 rgba(255,255,255,0.16)',
        }}
      >
        <div
          aria-hidden
          className="h-[2px] w-full"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(251,191,36,0.85) 50%, transparent 100%)',
          }}
        />
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold tracking-wide" style={{ color: '#f7e7a8' }}>
              {t("premium.checkoutDueLabel")}
            </p>
            <p
              className="mt-0.5 truncate text-[21px] font-black leading-none"
              style={{ color: selectedMetal.bright, textShadow: `0 0 16px ${selectedMetal.glowColor}` }}
            >
              {IS_PLAYSTORE ? selectedPlan.price : checkout.paymentLabel}
            </p>
            <p className="mt-1 truncate text-[11px] font-medium" style={{ color: 'rgba(255,255,255,0.78)' }}>
              {selectedPlan.name}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void openPaymentModal(selectedPlanId)}
            className="shrink-0 flex items-center gap-1.5 rounded-xl px-4 py-3 text-[14px] font-black transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
            style={{
              background: selectedMetal.button,
              color: selectedMetal.buttonText,
              border: '1px solid rgba(255,255,255,0.5)',
              boxShadow: selectedMetal.buttonGlow,
            }}
          >
            <Zap className="h-4 w-4" />
            {IS_PLAYSTORE
              ? t('playstore.subscribeCta')
              : t("premium.checkoutCta").replace("{amount}", String(checkout.paymentAmount))}
          </button>
        </div>
      </div>

      {!IS_PLAYSTORE && showPaymentModal && modalData && (
        <PremiumPaymentModal
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false)
            setModalData(null)
          }}
          plan={modalData.planView}
          paymentPayload={modalData.paymentPayload}
          onPayment={handlePayment}
          nickname={user?.nickname}
          appStudioReturn={fromAppStudio}
        />
      )}

      {IS_PLAYSTORE && playSheetPlan && (
        <PlayBillingSheet
          isOpen
          onClose={() => setPlaySheetPlan(null)}
          product={findPlayPremiumProduct(playSheetPlan)}
          priceLabel={playPrices.get(findPlayPremiumProduct(playSheetPlan).productId)}
          name={plans.find((p) => p.id === playSheetPlan)?.name ?? ''}
          onCompleted={async () => {
            await refreshPremium()
          }}
        />
      )}
    </div>
  )
}
