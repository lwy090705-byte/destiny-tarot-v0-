"use client"
// Build: 20260403-v11-force-reload

export const dynamic = 'force-dynamic'

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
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

interface HonorSupporter {
  rank: number
  name: string
  amount: number
  date: string
}

/** 명예의 전당 기본 노출 인원 — 「전체 후원자 보기」로 전체 펼침 */
const TOP_SUPPORTERS_COUNT = 5
const HONOR_FETCH_LIMIT = 100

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
    <div className="min-h-screen bg-gradient-to-br from-pink-900 via-purple-900 to-indigo-900 pb-12">
      <AppStudioBackGuard />
      {/* 헤더 */}
      <header className="sticky top-0 bg-white/10 backdrop-blur-md border-b border-white/20 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <BackButton
            label={t('button.back')}
            color="#ffffff"
            href={fromAppStudio ? appStudioReturnUrl({ nick: paidNickname ?? user?.nickname }) : undefined}
          />
          <h1 className="text-lg font-bold text-white">{t('support.title')}</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-3 space-y-4">
        {/* 상단 소개 */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="h-8 w-8 text-pink-200" />
          </div>
          <h2 className="text-xl font-bold mb-2">{t('support.thankYou')}</h2>
        </div>

        {/* 후원 금액 선택 */}
        <div className="bg-white rounded-2xl p-5 shadow-lg">
          <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
            <Gift className="h-5 w-5 text-pink-500" />
            {t('support.selectAmount')}
          </h3>
          
          {/* 후원하기 버튼 */}
          <Button
            onClick={() => setShowPiModal(true)}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white py-6 text-lg font-bold rounded-xl flex items-center justify-center gap-2"
          >
            <Heart className="h-5 w-5" />
            {t('support.supportNow')}
          </Button>

          {/* 안내 문구 */}
          <div className="mt-4 p-3 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 leading-relaxed whitespace-pre-line">
              {t('support.helperLines')}
            </p>
          </div>
        </div>

        {/* 성공 메시지 */}
        {showSuccess && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
            <div className="bg-white rounded-2xl p-8 text-center shadow-2xl animate-in zoom-in duration-200">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">{t('support.successTitle')}</h3>
              <p className="text-gray-600">{successMessage || t('support.successMessage')}</p>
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

        {/* 후원자 리스트 */}
        <div className="bg-white rounded-2xl p-5 shadow-lg">
          <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                <UserCircle2 className="h-5 w-5 text-purple-500" />
            {t('support.topSupporters')}
          </h3>
          
          {supportersLoading ? (
            <div className="flex items-center justify-center gap-2 py-6" role="status" aria-live="polite" data-testid="honor-loading">
              <span className="h-5 w-5 rounded-full border-2 border-purple-200 border-t-purple-600 animate-spin" aria-hidden="true" />
              <span className="text-sm text-gray-500">{t('support.loading')}</span>
            </div>
          ) : supporters.length === 0 ? (
            <div className="rounded-xl bg-gray-50 px-4 py-6 text-center text-sm text-gray-500 leading-relaxed" data-testid="honor-empty">
              {t('support.empty')}
            </div>
          ) : (
            <>
              <div className="space-y-3" data-testid="honor-supporters">
                {(showAllSupporters ? supporters : supporters.slice(0, TOP_SUPPORTERS_COUNT)).map((supporter, idx) => (
                  <div
                    key={`${supporter.rank}-${supporter.name}-${supporter.date}`}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                    data-testid="honor-supporter-row"
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      idx === 0 ? 'bg-amber-100' : idx === 1 ? 'bg-gray-200' : idx === 2 ? 'bg-orange-100' : 'bg-purple-100'
                    }`}>
                      {idx < 3 ? (
                        <Star className={`h-4 w-4 ${idx === 0 ? 'text-amber-500' : idx === 1 ? 'text-gray-500' : 'text-orange-500'}`} />
                      ) : (
                        <Heart className="h-4 w-4 text-purple-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-gray-800 text-sm truncate">{supporter.name}</span>
                        <span className="text-pink-600 font-bold text-sm shrink-0">{`${supporter.amount}π`}</span>
                      </div>
                      <p className="text-xs text-gray-400">{supporter.date}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* 전체 보기 — 후원자가 6명 이상일 때만 표시(펼치기 ↔ 접기) */}
              {supporters.length > TOP_SUPPORTERS_COUNT && (
                <button
                  type="button"
                  onClick={() => setShowAllSupporters((prev) => !prev)}
                  aria-expanded={showAllSupporters}
                  data-testid="honor-toggle"
                  className="w-full mt-4 min-h-[44px] py-3 px-4 flex items-center justify-center text-sm text-purple-600 font-medium hover:bg-purple-50 rounded-xl transition"
                >
                  {showAllSupporters ? t('support.collapse') : t('support.viewAll')}
                </button>
              )}
            </>
          )}
        </div>

        {/* 후원 혜택 */}
        <div className="bg-white rounded-2xl p-5 shadow-lg">
          <h3 className="font-bold text-gray-800 mb-4">{t('support.benefits')}</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-gray-700">{t('support.badge')}</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-gray-700">{t('support.earlyAccess')}</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-gray-700">{t('support.listing')}</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-gray-700">{t('support.feedback')}</p>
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
      />
    </div>
  )
}
