"use client"
// Build: 20260403-v11-force-reload

export const dynamic = 'force-dynamic'

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Heart, Gift, UserCircle2, CheckCircle, Star } from "lucide-react"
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
import { IS_PLAYSTORE } from "@/lib/platform"
import { getAnonymousSupporterName, getSupportSampleSupporters } from "@/lib/support-sample-supporters"

interface Supporter {
  id: string
  name: string
  amount: string
  date: string
  message?: string
}

// 닉네임 마스킹 함수
function maskName(name: string): string {
  if (name.length <= 2) return name + "***"
  if (name.length <= 3) return name.substring(0, 1) + "*".repeat(name.length + 2)
  return name.substring(0, Math.ceil(name.length / 2)) + "*".repeat(Math.ceil(name.length / 2))
}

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
  const [recentSupporters, setRecentSupporters] = useState<Supporter[]>(() =>
    getSupportSampleSupporters(language)
  )
  const [showSuccess, setShowSuccess] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")
  /** 8위 App Studio 앱에서 넘어온 화면인가 (뒤로가기·결제 후 복귀를 앱 주소로) */
  const [fromAppStudio, setFromAppStudio] = useState(false)
  /** 본진이 결제를 적립한 프로필 닉네임 */
  const [paidNickname, setPaidNickname] = useState<string | null>(null)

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

  useEffect(() => {
    setRecentSupporters(getSupportSampleSupporters(language))
  }, [language])

  // localStorage에서 후원자 목록 로드
  useEffect(() => {
    try {
      const stored = localStorage.getItem("supportersList")
      if (stored) {
        const parsed = JSON.parse(stored) as Supporter[]
        setRecentSupporters(parsed)
      }
    } catch (error) {
      console.log("[v0] Error loading supporters list:", error)
    }
  }, [])

  // Pi 결제 처리 — only called after the server confirmed the payment
  const handlePiPayment = useCallback((amount: number, info?: { nickname?: string | null }) => {
    try {
      setPaidNickname(info?.nickname ?? null)
      // 후원 포인트 전환 반영 (서버에서 지급됨)
      void refreshPoints()

      // 새로운 후원자 추가 (현재 사용자를 익명으로 표시)
      const newSupporter: Supporter = {
        id: Date.now().toString(),
        name: maskName(getAnonymousSupporterName(language)),
        amount: `${amount}π`,
        date: new Date().toISOString().split('T')[0],
        message: "",
      }

      // 최근 후원자 목록 업데이트 (최신순, 최대 5개)
      const updated = [newSupporter, ...recentSupporters].slice(0, 5)
      setRecentSupporters(updated)

      // localStorage에 저장
      try {
        localStorage.setItem("supportersList", JSON.stringify(updated))
      } catch (e) {
        console.log("[v0] Error saving supporters list:", e)
      }

      // 성공 메시지 표시
      setSuccessMessage(t('support.piThankAmount').replace('{amount}', String(amount)))
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 3000)
    } catch (error) {
      console.log("[v0] Error processing payment:", error)
    }
  }, [recentSupporters, t, language, refreshPoints])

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

      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {/* 상단 소개 */}
        <div className="lg-glass p-6 text-center overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-20 mx-auto h-44 w-64 rounded-full blur-2xl"
            style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.30) 0%, transparent 70%)' }}
          />
          <div
            className="relative w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{
              background: 'radial-gradient(circle at 35% 28%, #6335b4 0%, #2c1454 58%, #160929 100%)',
              border: '1.5px solid rgba(245,208,111,0.78)',
              boxShadow: '0 0 24px rgba(212,175,55,0.45), inset 0 1px 0 rgba(255,255,255,0.25)',
            }}
          >
            <Heart
              className="h-7 w-7"
              style={{ color: '#f7e2a0', filter: 'drop-shadow(0 0 8px rgba(251,191,36,0.8))' }}
            />
          </div>
          <h2 className="text-xl font-extrabold lg-gold-text leading-snug">{t('support.thankYou')}</h2>
          <div className="lg-gold-rule mx-auto mt-3 w-2/3" aria-hidden />
        </div>

        {/* Play 스토어 빌드: 후원(결제)은 제공하지 않는다 — 문의 안내만 남긴다 */}
        {IS_PLAYSTORE && (
          <div className="lg-glass p-5">
            <h3 className="font-bold flex items-center gap-2 mb-3" style={{ color: '#f7e2a0' }}>
              <Heart className="h-5 w-5" style={{ color: '#f5d06f', filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.7))' }} />
              {t('support.title')}
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: '#e2e7fb' }}>
              {t('playstore.supportUnavailable')}
            </p>
            <p className="mt-3 text-sm font-semibold" style={{ color: '#f7e2a0' }}>
              lwy090705@gmail.com
            </p>
          </div>
        )}

        {/* 후원 금액 선택 — Play 스토어 빌드에서는 렌더하지 않는다 */}
        {!IS_PLAYSTORE && (
        <div className="lg-glass p-5">
          <h3 className="font-bold flex items-center gap-2 mb-4" style={{ color: '#f7e2a0' }}>
            <Gift className="h-5 w-5" style={{ color: '#f5d06f', filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.7))' }} />
            {t('support.selectAmount')}
          </h3>

          {/* 후원하기 버튼 */}
          <Button
            onClick={() => setShowPiModal(true)}
            className="lg-btn-gold w-full hover:brightness-110 transition py-6 text-lg rounded-2xl flex items-center justify-center gap-2"
          >
            <Heart className="h-5 w-5" />
            {t('support.supportNow')}
          </Button>

          {/* 안내 문구 */}
          <div className="lg-glass-soft mt-4 p-3">
            <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: '#c6cdf0' }}>
              {t('support.helperLines')}
            </p>
          </div>
        </div>

        )}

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

        {/* 후원자 리스트 — Play 스토어 빌드에서는 후원 기능이 없어 렌더하지 않는다 */}
        {!IS_PLAYSTORE && (
        <div className="lg-glass p-5">
          <h3 className="font-bold flex items-center gap-2 mb-4" style={{ color: '#f7e2a0' }}>
            <UserCircle2 className="h-5 w-5" style={{ color: '#f5d06f', filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.7))' }} />
            {t('support.topSupporters')}
          </h3>

          <div className="space-y-2.5">
            {recentSupporters.map((supporter, idx) => {
              const rank = RANK_STYLES[Math.min(idx, RANK_STYLES.length - 1)]
              return (
                <div
                  key={supporter.id}
                  className="flex items-center gap-3 p-3 lg-glass-soft rounded-xl"
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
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
                      <span className="font-bold text-sm shrink-0" style={{ color: '#f7e2a0' }}>{supporter.amount}</span>
                    </div>
                    {supporter.message && (
                      <p className="text-xs mt-0.5" style={{ color: '#c6cdf0' }}>&quot;{supporter.message}&quot;</p>
                    )}
                    <p className="text-xs" style={{ color: '#98a0cb' }}>{supporter.date}</p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* 전체 보기 */}
          <button className="w-full mt-4 py-3 text-sm font-semibold rounded-xl transition border" style={{ color: '#f7e2a0', borderColor: 'rgba(245,208,111,0.35)', background: 'rgba(245,208,111,0.05)' }}>
            {t('support.viewAll')}
          </button>
        </div>
        )}

        {/* 후원 혜택 — Play 스토어 빌드에서는 렌더하지 않는다 */}
        {!IS_PLAYSTORE && (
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
        )}
      </main>

      {/* Pi 결제 모달 — Play 스토어 빌드에서는 렌더하지 않는다 */}
      {!IS_PLAYSTORE && (
      <PiPaymentModal
        isOpen={showPiModal}
        onClose={() => setShowPiModal(false)}
        onPayment={handlePiPayment}
        title={t('support.piPaymentTitle')}
        mode="donation"
        appStudioReturn={fromAppStudio}
      />
      )}
    </div>
  )
}
