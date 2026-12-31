"use client"
// Build: 20260403-v11-force-reload

export const dynamic = 'force-dynamic'

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Heart, Gift, CheckCircle, Star, Crown } from "lucide-react"
import { BackButton } from "@/components/back-button"
import { usePathname } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import { usePoints } from "@/lib/points-context"
import { PiPaymentModal } from "@/components/pi-payment-modal"
import { useUser } from "@/lib/user-context"
import {
  appStudioReturnUrl,
  isAppStudioEntry,
  returnToAppStudio,
} from "@/lib/appstudio-bridge"
import { AppStudioBackGuard } from "@/components/appstudio-back-guard"

interface HonorSupporter {
  rank: number
  name: string
  amount: number
  date: string
}

/** 명예의 전당 기본 노출 인원 — 「전체 후원자 보기」로 전체 펼침 */
const TOP_SUPPORTERS_COUNT = 5
const HONOR_FETCH_LIMIT = 100

const RANK_STYLES = [
  { bg: 'linear-gradient(180deg, #fff0bd 0%, #e0ab45 100%)', star: '#6b4a08' },
  { bg: 'linear-gradient(180deg, #eef2ff 0%, #aeb8d8 100%)', star: '#3d4766' },
  { bg: 'linear-gradient(180deg, #ffd7a8 0%, #d08a3c 100%)', star: '#6b3d12' },
  { bg: 'linear-gradient(180deg, #6b3fc0 0%, #3a1e84 100%)', star: '#f7e2a0' },
]

export default function SupportPage() {
  const { t, language } = useLanguage()
  const { refreshPoints } = usePoints()
  const pathname = usePathname()
  const { user } = useUser()
  const [showPiModal, setShowPiModal] = useState(false)
  const [supporters, setSupporters] = useState<HonorSupporter[]>([])
  const [supportersLoading, setSupportersLoading] = useState(true)
  const [showAllSupporters, setShowAllSupporters] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")
  /** 8위 App Studio 앱에서 넘어온 화면인가 (뒤로가기·결제 후 복귀를 앱 주소로) */
  const [fromAppStudio, setFromAppStudio] = useState(false)
  /** 본진이 결제를 적립한 프로필 닉네임 */
  const [paidNickname, setPaidNickname] = useState<string | null>(null)

  /** 서버 명예의 전당(메인넷 완료 후원만) — 상위 100명까지 받아 실제 목록만 표시 */
  const fetchSupporters = useCallback(async () => {
    try {
      const res = await fetch(`/api/shared/honor?limit=${HONOR_FETCH_LIMIT}`, { cache: "no-store" })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = (await res.json()) as { supporters?: unknown }
      const list = Array.isArray(data?.supporters) ? data.supporters : []
      const normalized: HonorSupporter[] = []
      for (const raw of list) {
        if (!raw || typeof raw !== "object") continue
        const item = raw as { rank?: unknown; name?: unknown; amount?: unknown; date?: unknown }
        if (typeof item.name !== "string" || !item.name.trim()) continue
        const amount = Number(item.amount)
        normalized.push({
          rank: Number.isFinite(Number(item.rank)) ? Number(item.rank) : normalized.length + 1,
          name: item.name,
          amount: Number.isFinite(amount) ? amount : 0,
          date: typeof item.date === "string" ? item.date : "",
        })
      }
      setSupporters(normalized)
    } catch (error) {
      console.warn("[v0] Error loading honor supporters:", error)
    } finally {
      setSupportersLoading(false)
    }
  }, [])
  /** 시안의 「후원 금액 선택」 카드 — 기존 빠른 금액 칩(1·5·10·20π) + 직접 입력 */
  const [donateAmount, setDonateAmount] = useState<number | null>(1)
  const [donateCustom, setDonateCustom] = useState<string>("")
  const donateOptions = [1, 5, 10, 20]

  const handlePickAmount = (amount: number) => {
    setDonateAmount(amount)
    setDonateCustom("")
  }

  const handleCustomAmount = (value: string) => {
    // 숫자와 소수점만 허용 (PiPaymentModal 과 동일한 규칙)
    const filtered = value.replace(/[^\d.]/g, "")
    const parts = filtered.split(".")
    setDonateCustom(parts.length > 2 ? `${parts[0]}.${parts[1]}` : filtered)
    setDonateAmount(null)
  }

  useEffect(() => {
    setFromAppStudio(isAppStudioEntry())
  }, [])

  // Detect language changes
  useEffect(() => {
    console.log("[v0] Support: Language changed to:", language)
  }, [language])

  // Detect route changes
  useEffect(() => {
    console.log("[v0] Support: Route changed to:", pathname)
  }, [pathname])

  // 실제 후원자 목록(서버 명예의 전당) 로드 — 가짜 샘플·localStorage 의존 제거
  useEffect(() => {
    try {
      localStorage.removeItem("supportersList")
    } catch (error) {
      console.log("[v0] Error clearing legacy supporters list:", error)
    }
    void fetchSupporters()
  }, [fetchSupporters])

  // Pi 결제 처리 — only called after the server confirmed the payment
  const handlePiPayment = useCallback(async (amount: number, info?: { nickname?: string | null }) => {
    try {
      setPaidNickname(info?.nickname ?? null)
      // 후원 포인트 전환 반영 (서버에서 지급됨)
      void refreshPoints()

      // 성공 메시지 표시
      setSuccessMessage(t('support.piThankAmount').replace('{amount}', String(amount)))
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 3000)

      // 결제 완료 직후 서버의 실제 후원자 목록을 다시 조회해 반영
      await fetchSupporters()
    } catch (error) {
      console.log("[v0] Error processing payment:", error)
    }
  }, [t, refreshPoints, fetchSupporters])

  return (
    <div className="lg-page min-h-screen pb-12">
      <AppStudioBackGuard />
      {/* 헤더 */}
      <header className="lg-header sticky top-0 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <BackButton
            label={t('button.back')}
            color="#ffffff"
            href={fromAppStudio ? appStudioReturnUrl({ nick: paidNickname ?? user?.nickname }) : undefined}
          />
          <h1 className="text-lg font-extrabold lg-gold-text">{t('support.title')}</h1>
        </div>
      </header>

      {/* 시안 1000041926 상단 히어로 — 빛나는 보라 하트를 든 마법사 (원본 픽셀 그대로) */}
      <section className="lg-hero max-w-lg mx-auto" style={{ minHeight: 236 }}>
        <img
          src="/v4-hero/support-hero.webp"
          alt=""
          aria-hidden="true"
          className="lg-hero-img"
          draggable={false}
        />
        <div
          className="relative z-10 flex items-center px-5"
          style={{ minHeight: 236, paddingTop: 24, paddingBottom: 40 }}
        >
          <h2 className="lg-gold-text lg-hero-title text-[23px] font-extrabold leading-[1.24] max-w-[62%]">
            {t('support.thankYou')}
          </h2>
        </div>
        <div className="lg-hero-fade" aria-hidden="true" />
      </section>

      <main className="max-w-lg mx-auto px-4 pt-3 space-y-4">
        {/* 후원 금액 선택 — 시안의 카드 그대로 (금액 칩·직접 입력·황금 후원하기 버튼·안내 문구) */}
        <div className="lg-glass p-5 space-y-3.5">
          <h3 className="font-extrabold text-[19px] flex items-center gap-2" style={{ color: '#f7e2a0' }}>
            <Gift className="h-[20px] w-[20px]" style={{ color: '#f6d879', filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.7))' }} />
            {t('support.selectAmount')}
          </h3>

          {/* 기존 금액 선택 칩 — 그대로 유지 */}
          <div className="grid grid-cols-4 gap-2" role="group" aria-label={t('support.selectAmount')}>
            {donateOptions.map((amount) => {
              const active = donateAmount === amount && !donateCustom
              return (
                <button
                  key={amount}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handlePickAmount(amount)}
                  className="rounded-xl py-2.5 text-[15px] font-extrabold tabular-nums transition-all active:scale-[0.97]"
                  style={
                    active
                      ? {
                          color: '#2a1404',
                          background: 'linear-gradient(180deg, #ffef9e 0%, #fbd769 36%, #e9ae3a 100%)',
                          border: '1px solid rgba(255,240,180,0.92)',
                          boxShadow: '0 0 14px rgba(233,170,52,0.38), inset 0 1px 0 rgba(255,255,255,0.7)',
                        }
                      : {
                          color: '#f3f5ff',
                          background: 'linear-gradient(160deg, rgba(20,28,80,0.86) 0%, rgba(10,15,52,0.92) 100%)',
                          border: '1px solid rgba(226,190,120,0.38)',
                          boxShadow: 'inset 0 1px 0 rgba(255,236,180,0.1)',
                        }
                  }
                >
                  {amount}π
                </button>
              )
            })}
          </div>

          {/* 기존 직접 금액 입력 — 그대로 유지 */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="decimal"
              value={donateCustom}
              onChange={(e) => handleCustomAmount(e.target.value)}
              placeholder={t('support.enterAmount')}
              aria-label={t('support.custom')}
              className="lg-input flex-1 px-4 py-2.5 text-sm font-bold tabular-nums"
            />
            <span className="font-extrabold text-lg" style={{ color: '#f7e2a0' }}>π</span>
          </div>

          {/* 시안의 둥근 황금빛 후원하기 메인 버튼 */}
          <Button
            onClick={() => setShowPiModal(true)}
            className="lg-btn-gold w-full hover:brightness-110 transition rounded-full py-4 text-[18px] flex items-center justify-center gap-2"
          >
            <Heart className="h-[22px] w-[22px]" />
            {t('support.supportNow')}
          </Button>

          {/* 안내 문구 */}
          <div
            className="rounded-2xl px-4 py-3.5"
            style={{ background: 'rgba(8,12,46,0.72)', border: '1px solid rgba(226,190,120,0.42)' }}
          >
            <p className="text-[13px] leading-[1.6] whitespace-pre-line" style={{ color: '#e2e7fb' }}>
              {t('support.helperLines')}
            </p>
          </div>
        </div>

        {/* 성공 메시지 */}
        {showSuccess && (
          <div className="lg-overlay fixed inset-0 flex items-center justify-center z-[70] p-4">
            <div className="lg-modal-card rounded-3xl p-8 text-center shadow-2xl animate-in zoom-in duration-200 max-w-sm w-full">
              <CheckCircle
                className="h-16 w-16 mx-auto mb-4"
                style={{ color: '#8ff0bd', filter: 'drop-shadow(0 0 12px rgba(110,231,183,0.65))' }}
              />
              <h3 className="text-xl font-extrabold lg-gold-text mb-2">{t('support.successTitle')}</h3>
              <p style={{ color: '#dde3fb' }}>{successMessage || t('support.successMessage')}</p>
              {fromAppStudio && (
                <button
                  type="button"
                  onClick={() =>
                    returnToAppStudio({
                      nick: paidNickname,
                      paid: true,
                    })
                  }
                  className="mt-4 w-full rounded-xl px-4 py-3 text-[13px] font-black text-[#2a1d04] transition-all hover:brightness-110 active:scale-[0.99]"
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

        {/* 후원자 명예의 전당 */}
        <div className="lg-glass p-5">
          <h3 className="font-extrabold text-[19px] flex items-center gap-2 mb-4" style={{ color: '#f7e2a0' }}>
            <Crown className="h-[20px] w-[20px]" style={{ color: '#f6d879', filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.7))' }} />
            {t('support.topSupporters')}
          </h3>

          {supportersLoading ? (
            <div className="flex items-center justify-center gap-2 py-6" role="status" aria-live="polite" data-testid="honor-loading">
              <span
                className="h-5 w-5 rounded-full border-2 animate-spin"
                style={{ borderColor: 'rgba(245,208,111,0.25)', borderTopColor: '#f7e2a0' }}
                aria-hidden="true"
              />
              <span className="text-sm" style={{ color: '#c6cdf0' }}>{t('support.loading')}</span>
            </div>
          ) : supporters.length === 0 ? (
            <div
              className="rounded-2xl px-4 py-6 text-center text-sm leading-relaxed"
              data-testid="honor-empty"
              style={{
                background: 'rgba(8,12,46,0.72)',
                border: '1px solid rgba(226,190,120,0.42)',
                color: '#c6cdf0',
              }}
            >
              {t('support.empty')}
            </div>
          ) : (
            <>
              <div className="space-y-2.5" data-testid="honor-supporters">
                {(showAllSupporters ? supporters : supporters.slice(0, TOP_SUPPORTERS_COUNT)).map((supporter, idx) => {
                  const rank = RANK_STYLES[Math.min(idx, RANK_STYLES.length - 1)]
                  return (
                    <div
                      key={`${supporter.rank}-${supporter.name}-${supporter.date}`}
                      className="flex items-center gap-3 p-3 rounded-2xl"
                      data-testid="honor-supporter-row"
                      style={{
                        border: '1px solid rgba(226,190,120,0.38)',
                        background: 'linear-gradient(160deg, rgba(16,22,66,0.78) 0%, rgba(8,12,46,0.84) 100%)',
                      }}
                    >
                      <div
                        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          background: rank.bg,
                          border: '1px solid rgba(255,236,180,0.55)',
                          boxShadow: '0 0 10px rgba(212,175,55,0.28), inset 0 1px 0 rgba(255,255,255,0.45)',
                        }}
                      >
                        {idx < 3 ? (
                          <Star className="h-4 w-4" style={{ color: rank.star }} />
                        ) : (
                          <Heart className="h-4 w-4" style={{ color: rank.star }} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm truncate" style={{ color: '#f3f5ff' }}>{supporter.name}</span>
                          <span className="font-bold text-sm shrink-0" style={{ color: '#f7e2a0' }}>{`${supporter.amount}π`}</span>
                        </div>
                        <p className="text-xs" style={{ color: '#98a0cb' }}>{supporter.date}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* 전체 보기 — 후원자가 6명 이상일 때만 표시(펼치기 ↔ 접기) */}
              {supporters.length > TOP_SUPPORTERS_COUNT && (
                <button
                  type="button"
                  onClick={() => setShowAllSupporters((prev) => !prev)}
                  aria-expanded={showAllSupporters}
                  data-testid="honor-toggle"
                  className="w-full mt-4 min-h-[44px] py-3 px-4 flex items-center justify-center text-sm font-semibold rounded-xl transition border"
                  style={{ color: '#f7e2a0', borderColor: 'rgba(245,208,111,0.35)', background: 'rgba(245,208,111,0.05)' }}
                >
                  {showAllSupporters ? t('support.collapse') : t('support.viewAll')}
                </button>
              )}
            </>
          )}
        </div>

        {/* 후원 혜택 */}
        <div className="lg-glass p-5">
          <h3 className="font-bold mb-4" style={{ color: '#f7e2a0' }}>{t('support.benefits')}</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: '#f5d06f' }} />
              <p style={{ color: '#e2e7fb' }}>{t('support.badge')}</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: '#f5d06f' }} />
              <p style={{ color: '#e2e7fb' }}>{t('support.earlyAccess')}</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: '#f5d06f' }} />
              <p style={{ color: '#e2e7fb' }}>{t('support.listing')}</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: '#f5d06f' }} />
              <p style={{ color: '#e2e7fb' }}>{t('support.feedback')}</p>
            </div>
          </div>
        </div>
      </main>

      {/* Pi 결제 모달 */}
      <PiPaymentModal
        isOpen={showPiModal}
        onClose={() => setShowPiModal(false)}
        onPayment={handlePiPayment}
        title={t('support.piPaymentTitle')}
        mode="donation"
        appStudioReturn={fromAppStudio}
        initialAmount={donateAmount}
        initialCustomAmount={donateCustom}
      />
    </div>
  )
}
