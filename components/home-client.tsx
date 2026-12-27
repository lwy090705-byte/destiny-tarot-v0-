"use client"
// Build: 20260413-v13-korean-only
// Stage 2: moved verbatim from app/page.tsx so that app/page.tsx can be a
// Server Component. Behavior, modals and layout are unchanged.

import { useState, useEffect, useRef, useCallback } from "react"
import type { ReactNode } from "react"
import dynamic from "next/dynamic"
import { Header } from "@/components/header"
import { ProfileManager } from "@/components/profile-manager"
import { CategoryTabs } from "@/components/category-tabs"
// v4.0 본진 홈 ‘✦ 프리미엄’ 박스 — 전생 리포트 · 길일 캘린더 · 손금 풀이 · AI 관상(2×2) + 2027 맞춤 행운 부적 가로 배너.
// (Play 판 8733bc5 홈 구조 이식 · 2027-01-01 공개 — 홈 상단 신년운세 배너·연말 3연타 티저는 제거됐다.)
import { HomeV4FeatureCards, type HomeV4CardId } from "@/components/home-v4-feature-cards"
// 구버전(8위 App Studio · 7161) 셸 전용 잠금 — 신버전 전용 6종(전생 리포트 · 별자리 × 오행 · 손금 풀이 · 길일 캘린더 · AI 관상 · 2027 맞춤 행운 부적).
import { LegacyLockCard } from "@/components/legacy-lock-card"
import { isLegacyAppStudioShell, openMigrationModal } from "@/lib/legacy-shell"
import { FortuneViewToggle, type FortuneView } from "@/components/fortune-view-toggle"

/**
 * 카테고리별 계산 화면은 **누른 뒤에** 받는다(코드 스플리팅).
 *
 * 예전에는 사주·오늘의 운세·타로·궁합·MBTI·꿈해몽·행운번호 7개 섹션을 전부 정적
 * import해서, 방문자가 하나도 열지 않아도 그 코드와 문장 데이터를 모두 내려받았다
 * (2026-12-12 실측: 홈 초기 JS 1.27MB 전송). 이제 첫 화면은 헤더·카테고리·안내글만
 * 받고, 실제 계산 화면은 그 카테고리를 고를 때 해당 청크만 받는다.
 * 한국어 문장 데이터는 섹션 모듈 안에 있으므로 함께 지연된다.
 */
function SectionLoading() {
  return (
    <div className="py-10 text-center text-[12px] text-[#c4b5e8]" role="status" aria-live="polite">
      <span className="inline-block animate-pulse">불러오는 중…</span>
    </div>
  )
}

const MyungliSection = dynamic(
  () => import("@/components/myungli-section").then((m) => m.MyungliSection),
  { ssr: false, loading: SectionLoading },
)
const DailyFortuneSection = dynamic(
  () => import("@/components/daily-fortune").then((m) => m.DailyFortuneSection),
  { ssr: false, loading: SectionLoading },
)
const TarotSection = dynamic(
  () => import("@/components/tarot-section").then((m) => m.TarotSection),
  { ssr: false, loading: SectionLoading },
)
const CompatibilitySection = dynamic(
  () => import("@/components/compatibility-section").then((m) => m.CompatibilitySection),
  { ssr: false, loading: SectionLoading },
)
const MbtiSection = dynamic(
  () => import("@/components/mbti-section").then((m) => m.MbtiSection),
  { ssr: false, loading: SectionLoading },
)
const DreamSection = dynamic(
  () => import("@/components/dream-section").then((m) => m.DreamSection),
  { ssr: false, loading: SectionLoading },
)
// 『이번 주 행운번호』 3D 추첨기 — 8위 App Studio 앱과 같은 위젯.
// 입구는 카테고리 카드 위 전체 너비 배너이고, 누르면 카테고리 영역에 화면이 열린다.
const LuckyLottoSection = dynamic(
  () => import("@/components/lucky-lotto-section").then((m) => m.LuckyLottoSection),
  { ssr: false, loading: SectionLoading },
)
// 📜 전생 리포트 (Past Life Archive) — 24종 아르카나 카드 (누를 때만 받는다)
const PastLifeSection = dynamic(
  () => import("@/components/past-life-section").then((m) => m.PastLifeSection),
  { ssr: false, loading: SectionLoading },
)
// 3탄 · 2027 맞춤 행운 부적 — 카테고리 6카드 아래 독립 입구로 연다.
const TalismanSection = dynamic(
  () => import("@/components/talisman-section").then((m) => m.TalismanSection),
  { ssr: false, loading: SectionLoading },
)
// ✨ 별자리(Big 3) × 동양 오행 — East × West Chart (별도 섹션, 누를 때만 받는다)
const ZodiacEastWestSection = dynamic(
  () => import("@/components/zodiac-eastwest-section").then((m) => m.ZodiacEastWestSection),
  { ssr: false, loading: SectionLoading },
)
// ✋ 손금 v4 — 기기 내 MediaPipe 21관절 + 흑백 보정 + 4대선 참고 그림 + 3단계 터치 (무료)
const PalmReadingSection = dynamic(
  () => import("@/components/palm-reading-section").then((m) => m.PalmReadingSection),
  { ssr: false, loading: SectionLoading },
)
// 📅 길일(택일) 캘린더 — 테스트 버전 (누를 때만 받는다)
const AuspiciousCalendarSection = dynamic(
  () => import("@/components/auspicious-calendar-section").then((m) => m.AuspiciousCalendarSection),
  { ssr: false, loading: SectionLoading },
)
import { BottomNav } from "@/components/bottom-nav"
import { CosmicBackground } from "@/components/cosmic-background"
import { ErrorBoundary } from "@/components/error-boundary"
import { AnnouncementModal } from "@/components/announcement-modal"
import { VoteThanksModal, isVoteThanksDismissed } from "@/components/vote-thanks-modal"
import { safeStorage } from "@/lib/safe-storage"
import { insertProfileToSupabase, userProfileToSupabaseRow } from "@/lib/save-profile-supabase"
import { useAnnouncement } from "@/lib/announcement-context"
import { useUser } from "@/lib/user-context"
import type { UserProfile, Category, ProfileDraft } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"
import { HomeFeatureButtons } from "@/components/home-feature-buttons"
import { UsageGuideModal } from "@/components/usage-guide-modal"
import { AnnouncementsViewModal } from "@/components/announcements-view-modal"
import { useIntroFinished } from "@/components/intro-gate"
import { useResultScroll } from "@/hooks/use-result-scroll"
import { replaceUrlPreservingState, useBackLayer } from "@/lib/back-nav"

interface HomeClientProps {
  /**
   * 하단 애드센스용 안내글(서버 렌더링 HTML).
   * 최초 로드·SSR·초기 하이드레이션에서는 그대로 노출되고,
   * 사용자가 카테고리 카드를 직접 누른 뒤에만 화면에서 숨긴다.
   */
  children?: ReactNode
}

/**
 * 홈에서 열 수 있는 화면 — 기본 카테고리 + 구버전(7161) 셸에서 AI 관상 카드를 누를 때의
 * 잠금 안내(`face`). 정상 모드의 AI 관상은 `/face-reading` 라우트로 이동한다.
 */
type HomeCategory = Category | 'face'

export function HomeClient({ children }: HomeClientProps) {
  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null)
  const [activeCategory, setActiveCategory] = useState<HomeCategory>('daily')
  // 사주·운세 화면 안의 '오늘 운세' ↔ '2027 신년운세' 전환.
  // 전환 탭이 생년월일 입력/저장 영역보다 위에 있어야 해서 상태를 여기서 들고 있다.
  const [fortuneView, setFortuneView] = useState<FortuneView>('today')
  // 카테고리 카드를 직접 누른 횟수. 0에서 시작하므로 최초 로드 시에는 스크롤하지 않는다.
  const [categoryScrollCount, setCategoryScrollCount] = useState(0)
  // 사용자가 카테고리 카드를 직접 누른 뒤에만 하단 안내글을 숨긴다.
  // useState(false)로 시작하므로 SSR HTML과 초기 하이드레이션에는 안내글이 100% 그대로 존재한다.
  const [hasClickedCategory, setHasClickedCategory] = useState(false)
  const categoryDetailRef = useRef<HTMLDivElement | null>(null)
  // 저장된 이름을 고른 직후, 아래 입력/결과 영역으로 이동하는 데 사용한다.
  const { targetRef: contentScrollRef, requestScroll: requestContentScroll } = useResultScroll()
  const [calendarType, setCalendarType] = useState<'solar' | 'lunar'>('solar')
  // 기본정보 입력칸의 현재 값. 사용자가 날짜·시간·성별을 고치고 저장을 누르지 않아도
  // '운세 보기'가 이 값으로 계산하도록, 저장된 프로필보다 이 값을 우선한다.
  // (프로필을 고르거나 새로 저장하면 ProfileManager가 null로 돌려보낸다.)
  const [draftProfile, setDraftProfile] = useState<ProfileDraft | null>(null)
  const handleDraftProfileChange = useCallback((draft: ProfileDraft | null) => {
    setDraftProfile(draft)
  }, [])
  const [isHydrated, setIsHydrated] = useState(false)
  const [showAnnouncement, setShowAnnouncement] = useState(false)
  // 🎁 1/1 완성본 투표 결과 감사 팝업 — 홈 첫 방문에 공지사항보다 먼저 1회 표시
  const [showVoteThanks, setShowVoteThanks] = useState(false)
  // 이번 방문에서 감사 팝업을 열었는지(1방문 1팝업 — 공지사항과 동시 중첩 금지)
  const voteThanksStateRef = useRef<'pending' | 'shown' | 'done'>('pending')
  const [showUsageGuide, setShowUsageGuide] = useState(false)
  const [showAnnouncementsView, setShowAnnouncementsView] = useState(false)
  // '이번 주 행운번호' 화면 — 카테고리 카드 위 배너로 열고, 카테고리를 고르면 닫힌다.
  const [showLucky, setShowLucky] = useState(false)
  // 구버전(8위 App Studio · 7161) 셸인가 — 클라이언트 마운트 뒤에만 정한다(SSR 불일치 방지).
  // 이 셸에서는 신버전 전용인 `전생 리포트` · `별자리 × 오행` 두 화면을 열지 않고 잠금 안내 카드를
  // 보여 주며, 누르면 mm9 안내 팝업을 다시 연다.
  const [legacyLocked, setLegacyLocked] = useState(false)

  const introFinished = useIntroFinished()
  const { language, t, isLanguageReady, hasCompletedLanguageOnboarding } = useLanguage()
  const { shouldShowAnnouncement } = useAnnouncement()
  const { user, isHydrated: userHydrated, needsNickname } = useUser()

  // ── 폰 뒤로가기: 홈(기본 화면) ↔ 카테고리·프리미엄·행운번호·2027 신년운세 ──
  // 기본 화면(오늘의 운세 · 카테고리 기본 · 행운번호 닫힘)일 때는 겹을 쌓지 않아
  // 홈에서 뒤로가기를 누르면 앱이 정상 종료된다. 카테고리끼리 옮겨 다닐 때는
  // 같은 겹을 유지하므로 뒤로가기 한 번이면 홈으로 돌아온다.
  const homeSubViewActive = showLucky || activeCategory !== 'daily' || fortuneView === 'year2027'
  const resetHomeView = useCallback(() => {
    setShowLucky(false)
    setActiveCategory('daily')
    setFortuneView('today')
    // 초대·테스트 바로가기 쿼리(?ew= · ?pl= · ?palm=1 · ?cal=1)가 남아 있으면
    // 뒤로가기로 홈에 돌아온 뒤 새로고침 때 다시 그 화면이 열리므로 지운다.
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href)
        let changed = false
        for (const key of ['ew', 'pl', 'palm', 'cal']) {
          if (url.searchParams.has(key)) {
            url.searchParams.delete(key)
            changed = true
          }
        }
        if (changed) replaceUrlPreservingState(`${url.pathname}${url.search}${url.hash}`)
      } catch {
        /* ignore */
      }
    }
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      /* ignore */
    }
  }, [])
  useBackLayer(homeSubViewActive, resetHomeView)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  // 구버전(7161) 셸 판정 — 마운트 뒤 클라이언트에서만 계산한다.
  useEffect(() => {
    setLegacyLocked(isLegacyAppStudioShell())
  }, [])

  // 친구 초대 링크(?pl=PL13, 선택 ?ref=ABCDEF)로 들어오면 전생 리포트를 연다.
  // URL에는 유형 코드와 추천인 코드만 있고 생년월일은 없다.
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const params = new URLSearchParams(window.location.search)
      const code = params.get('pl')
      if (!code || !/^PL(0[1-9]|1[0-9]|2[0-4])$/i.test(code.trim())) return
      setShowLucky(false)
      setActiveCategory('pastlife')
      setHasClickedCategory(true)
      // 구버전(7161) 셸: 전생 리포트는 신버전 전용 — 기능 화면 대신 잠금 안내를 보여 주고 mm9 를 다시 연다.
      if (isLegacyAppStudioShell()) {
        setLegacyLocked(true)
        openMigrationModal()
      }
    } catch {
      /* ignore malformed URL */
    }
  }, [])

  // 테스트 바로가기(?cal=1) — 길일 캘린더 화면을 바로 연다 (PR Preview 체험용).
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const params = new URLSearchParams(window.location.search)
      if (params.get('cal') === '1') {
        setShowLucky(false)
        setActiveCategory('calendar')
        setHasClickedCategory(true)
        // 구버전(7161) 셸: 길일 캘린더도 신버전 전용 — 잠금 안내를 보여 주고 mm9 를 다시 연다.
        if (isLegacyAppStudioShell()) {
          setLegacyLocked(true)
          openMigrationModal()
        }
      }
    } catch {
      /* ignore malformed URL */
    }
  }, [])

  // 초대 링크(?ew=sun-moon-rising-elem-branch)로 들어오면 별자리×오행 비교 화면을 연다.
  // URL에는 Big 3·오행 코드만 있고 생년월일은 없다.
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const params = new URLSearchParams(window.location.search)
      const code = params.get('ew')
      if (!code) return
      // 형식 검증: 숫자-숫자-(숫자|x)-숫자-숫자
      if (!/^\d{1,2}-\d{1,2}-(\d{1,2}|x)-\d-\d{1,2}$/.test(code)) return
      setActiveCategory('zodiac')
      setHasClickedCategory(true)
      // 구버전(7161) 셸: 별자리 × 오행은 신버전 전용 — 기능 화면 대신 잠금 안내를 보여 주고 mm9 를 다시 연다.
      if (isLegacyAppStudioShell()) {
        setLegacyLocked(true)
        openMigrationModal()
      }
    } catch {
      /* ignore malformed URL */
    }
  }, [])

  // 테스트용 바로가기 ?palm=1 — 손금 풀이 화면을 처음부터 열어 둔다.
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const params = new URLSearchParams(window.location.search)
      if (params.get('palm') === '1') {
        setActiveCategory('palm')
        setHasClickedCategory(true)
        // 구버전(7161) 셸: 손금도 신버전 전용 — 잠금 안내를 보여 주고 mm9 를 다시 연다.
        if (isLegacyAppStudioShell()) {
          setLegacyLocked(true)
          openMigrationModal()
        }
      }
    } catch {
      /* ignore malformed URL */
    }
  }, [])

  // 언어·닉네임 온보딩·인트로 완료 후 팝업 표시.
  // 1) '다시 보지 않기'로 닫은 적이 없으면 → 투표 결과 감사 팝업을 먼저 띄우고 이번 방문은 끝.
  //    (같은 화면에 AnnouncementModal 을 겹쳐 띄우지 않는다 — 닫기 직후 연달아 뜨지도 않는다.)
  // 2) 이미 닫은 방문이면 → 기존 AnnouncementModal 흐름을 그대로 탄다.
  useEffect(() => {
    if (!introFinished) return
    if (!isLanguageReady || !userHydrated) return
    if (!hasCompletedLanguageOnboarding || needsNickname) return
    if (voteThanksStateRef.current === 'pending') {
      if (!isVoteThanksDismissed()) {
        voteThanksStateRef.current = 'shown'
        setShowVoteThanks(true)
        return
      }
      voteThanksStateRef.current = 'done'
    }
    if (voteThanksStateRef.current === 'shown') return
    if (shouldShowAnnouncement) {
      setShowAnnouncement(true)
    }
  }, [
    introFinished,
    isLanguageReady,
    userHydrated,
    hasCompletedLanguageOnboarding,
    needsNickname,
    shouldShowAnnouncement,
  ])

  const handleCloseVoteThanks = useCallback(() => {
    setShowVoteThanks(false)
  }, [])

  // '✦ 새해 기능 보러가기 ›' — 팝업을 닫고 새해 기능(프리미엄 v4 카드) 구역으로 부드럽게 스크롤.
  const handleVoteThanksCta = useCallback(() => {
    setShowVoteThanks(false)
    if (typeof window === 'undefined') return
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const target = document.getElementById('home-v4-features')
        if (!target) return
        const reduceMotion =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
      })
    })
  }, [])

  useEffect(() => {
    if (!isHydrated) return
    const savedProfiles = safeStorage.getItem<UserProfile[]>('fortune-profiles', null)
    if (savedProfiles && Array.isArray(savedProfiles) && savedProfiles.length > 0) {
      setProfiles(savedProfiles)
      setSelectedProfile(savedProfiles[0])
    }
  }, [isHydrated])

  useEffect(() => {
    if (isHydrated && profiles.length > 0) {
      safeStorage.setItem('fortune-profiles', profiles)
    }
  }, [profiles, isHydrated])

  const handleAddProfile = async (profile: UserProfile) => {
    await insertProfileToSupabase(userProfileToSupabaseRow(profile))
    const newProfiles = [...profiles, { ...profile }]
    setProfiles(newProfiles)
    setSelectedProfile(profile)
    requestContentScroll()
  }

  const handleDeleteProfile = (id: string) => {
    const newProfiles = profiles.filter(p => p.id !== id)
    setProfiles(newProfiles)
    if (newProfiles.length === 0) localStorage.removeItem('fortune-profiles')
    if (selectedProfile?.id === id) setSelectedProfile(newProfiles[0] || null)
  }

  // 카테고리 선택: 상태를 바꾸고, 아래 기본정보/입력 영역으로 이동 요청을 보낸다.
  // (같은 카테고리를 다시 눌러도 이동하도록 카운터로 요청을 구분한다.)
  const handleCategoryChange = useCallback((category: HomeCategory) => {
    // 구버전(7161) 셸: 정식 메인넷 신버전 전용인 v4.0 기능(전생 리포트 · 별자리 × 오행 · 2027 맞춤 행운 부적 ·
    // 손금 풀이 · 길일 캘린더 · AI 관상)은 화면을 열지 않는다. 잠금 안내 카드를 띄우고 mm9 안내 팝업을
    // 다시 연다(닫았어도). 타로·사주 등 기존 기능은 잠그지 않는다.
    if (
      (category === 'pastlife' || category === 'zodiac' || category === 'talisman' || category === 'palm' || category === 'calendar' || category === 'face') &&
      (legacyLocked || isLegacyAppStudioShell())
    ) {
      if (!legacyLocked) setLegacyLocked(true)
      setShowLucky(false)
      setActiveCategory(category)
      setCategoryScrollCount((count) => count + 1)
      setHasClickedCategory(true)
      openMigrationModal()
      return
    }
    // 정상 모드의 AI 관상은 카드가 <Link href="/face-reading"> 로 직접 이동한다 — 홈 상태를 바꾸지 않는다.
    if (category === 'face') return
    setShowLucky(false)
    setActiveCategory(category)
    // 카테고리를 직접 고르면 사주·운세 화면은 그 카테고리의 기본 보기로 돌린다.
    // ('2027 신년운세' 배너로 열어 둔 상태에서 '오늘의 운세' 카드를 눌러도 신년운세가 남던 문제)
    if (category === 'daily') setFortuneView('today')
    // 초대 코드(?pl=·?ew=)로 각 화면에 들어온 뒤 다른 카테고리를 고르면 주소의 코드를 지운다.
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href)
        let changed = false
        if (category !== 'pastlife' && url.searchParams.has('pl')) {
          url.searchParams.delete('pl')
          changed = true
        }
        if (category !== 'zodiac' && url.searchParams.has('ew')) {
          url.searchParams.delete('ew')
          changed = true
        }
        if (changed) replaceUrlPreservingState(`${url.pathname}${url.search}${url.hash}`)
      } catch {
        /* ignore */
      }
    }
    // 테스트 바로가기(?palm=1 · ?cal=1)도 다른 카테고리를 고르면 주소에서 지운다.
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href)
        let changed = false
        if (category !== 'palm' && url.searchParams.has('palm')) {
          url.searchParams.delete('palm')
          changed = true
        }
        if (category !== 'calendar' && url.searchParams.has('cal')) {
          url.searchParams.delete('cal')
          changed = true
        }
        if (changed) window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
      } catch {
        /* ignore */
      }
    }
    setCategoryScrollCount((count) => count + 1)
    // 하단 안내글은 사용자가 카테고리를 직접 누른 뒤에만 숨긴다(AdSense 심사용 SSR 노출 유지).
    setHasClickedCategory(true)
  }, [legacyLocked])

  // 선택된 카테고리의 기본정보/입력 영역이 화면에 자리 잡은 뒤 부드럽게 스크롤한다.
  // 타로·MBTI는 기본정보 영역이 숨어 있고 사주·운세·궁합은 새로 마운트되므로,
  // 상태 변경 커밋 후 두 프레임을 기다려 실제 DOM 높이가 잡힌 시점에 이동한다.
  useEffect(() => {
    if (categoryScrollCount === 0) return
    const target = categoryDetailRef.current
    if (!target) return

    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let secondFrame = 0
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        target.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start',
        })
      })
    })

    return () => {
      cancelAnimationFrame(firstFrame)
      cancelAnimationFrame(secondFrame)
    }
  }, [categoryScrollCount])

  // v4.0 ‘✦ 프리미엄’ 박스 카드 → 해당 화면을 연다. (구버전 7161 셸이면 잠금 안내 카드 + mm9)
  const handleV4FeatureSelect = useCallback((id: HomeV4CardId) => {
    handleCategoryChange(id)
  }, [handleCategoryChange])

  // 카테고리 카드 위 배너 → 행운번호 화면을 열고 그 영역으로 이동한다.
  const handleOpenLucky = useCallback(() => {
    setShowLucky(true)
    setCategoryScrollCount((count) => count + 1)
    // 카테고리를 고른 것과 같게 취급해, 행운번호 화면 아래에 AdSense용 안내글이 겹치지 않게 한다.
    setHasClickedCategory(true)
  }, [])

  const handleSelectProfile = (profile: UserProfile) => {
    setSelectedProfile(profile)
    setCalendarType(profile.calendarType)
    // 선택한 이름으로 아래 입력/결과 영역이 갱신되므로 그쪽으로 부드럽게 이동한다.
    requestContentScroll()
  }

  const handleCalendarTypeChange = (type: 'solar' | 'lunar') => {
    setCalendarType(type)
    if (selectedProfile) {
      const updated = { ...selectedProfile, calendarType: type }
      setSelectedProfile(updated)
      setProfiles(profiles.map(p => p.id === updated.id ? updated : p))
    }
  }

  // 사주·운세 계산에 쓸 생년월일·시간·성별·달력.
  // 입력칸을 고친 값(draft)이 있으면 그 값, 없으면 선택된 프로필 값을 쓴다.
  const fortuneBirth = {
    year: draftProfile?.birthYear ?? selectedProfile?.birthYear,
    month: draftProfile?.birthMonth ?? selectedProfile?.birthMonth,
    day: draftProfile?.birthDay ?? selectedProfile?.birthDay,
    hour: draftProfile ? draftProfile.birthHour : selectedProfile?.birthHour,
    gender: draftProfile?.gender ?? selectedProfile?.gender,
    calendar: draftProfile?.calendarType ?? calendarType,
  }

  // 부적 화면에는 저장된 프로필 또는 입력 중인 생년월일 초안을 그대로 넘긴다.
  const talismanProfile: UserProfile | null =
    fortuneBirth.year && fortuneBirth.month && fortuneBirth.day
      ? {
          id: selectedProfile?.id ?? 'talisman-draft',
          name: selectedProfile?.name ?? '',
          birthYear: fortuneBirth.year,
          birthMonth: fortuneBirth.month,
          birthDay: fortuneBirth.day,
          birthHour: fortuneBirth.hour,
          calendarType: fortuneBirth.calendar,
          gender: fortuneBirth.gender,
        }
      : selectedProfile

  return (
    <>
    <div
      className="min-h-screen relative isolate overflow-hidden"
      style={{
        background:
          'radial-gradient(125% 85% at 50% -18%, #1b2a6b 0%, #121c55 26%, #0b1244 48%, #070d2c 74%, #04081e 100%)',
      }}
    >
      {/* 럭셔리 밤하늘 배경 — 천궁도·보름달·산과 호수 */}
      <CosmicBackground />
      
      <Header />

      <VoteThanksModal
        isOpen={showVoteThanks}
        onClose={handleCloseVoteThanks}
        onCta={handleVoteThanksCta}
      />

      <AnnouncementModal
        isOpen={showAnnouncement}
        onClose={() => setShowAnnouncement(false)}
      />

      <UsageGuideModal
        isOpen={showUsageGuide}
        onClose={() => setShowUsageGuide(false)}
      />

      <AnnouncementsViewModal
        isOpen={showAnnouncementsView}
        onClose={() => setShowAnnouncementsView(false)}
      />

      <main className="container mx-auto px-4 py-3 max-w-lg pb-16 relative z-10">

        <HomeFeatureButtons
          onUsageGuideClick={() => setShowUsageGuide(true)}
          onAnnouncementsClick={() => setShowAnnouncementsView(true)}
        />

        {/* 이번 주 행운번호 — 3D 로또 추첨기 입구 (8위 App Studio 앱과 동일) */}
        <button
          type="button"
          onClick={handleOpenLucky}
          aria-expanded={showLucky}
          data-lucky-entry="1"
          className="relative mb-2.5 flex w-full items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-3 text-left transition-all active:scale-[0.985]"
          style={{
            background:
              'linear-gradient(120deg, rgba(57,26,96,0.96) 0%, rgba(26,14,58,0.97) 52%, rgba(74,46,8,0.94) 100%)',
            border: '1.5px solid rgba(212,175,55,0.55)',
            boxShadow:
              '0 10px 26px rgba(4,1,16,0.5), inset 0 1px 0 rgba(255,255,255,0.12), 0 0 18px rgba(212,175,55,0.18)',
          }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -left-6 top-0 h-full w-24 opacity-70"
            style={{
              background:
                'radial-gradient(circle at 40% 50%, rgba(251,191,36,0.35) 0%, rgba(251,191,36,0) 70%)',
            }}
          />
          <span
            aria-hidden
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[22px]"
            style={{
              background: 'linear-gradient(150deg, rgba(74,38,132,0.95) 0%, rgba(22,10,52,0.95) 100%)',
              border: '1.5px solid rgba(246,211,101,0.75)',
              boxShadow: '0 0 14px rgba(251,191,36,0.4), inset 0 1px 0 rgba(255,255,255,0.22)',
            }}
          >
            🎰
          </span>
          <span className="relative min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span
                className="block truncate text-[15px] font-black tracking-tight"
                style={{ color: '#ffe9a8', textShadow: '0 1px 8px rgba(120,60,0,0.6)' }}
              >
                {t('lotto.title')}
              </span>
              <span
                className="shrink-0 rounded-full px-1.5 py-[1px] text-[8.5px] font-black"
                style={{ background: 'linear-gradient(135deg, #f7e7a8 0%, #d4af37 100%)', color: '#3a2400' }}
              >
                3D
              </span>
            </span>
            <span className="mt-0.5 block truncate text-[10px] leading-snug text-[#d9c9a3]">
              {t('lotto.subtitle')}
            </span>
          </span>
          <span aria-hidden className="relative shrink-0 text-[18px] leading-none text-[#f6d365]">
            ›
          </span>
        </button>

        {/* v4.0 ‘✦ 프리미엄’ 박스 — Play 판 8733bc5 홈 구조 이식 (2027-01-01 공개).
            정사각 2×2: 전생 리포트(10P) · 길일 캘린더(무료) / 손금 풀이(무료) · AI 관상(무료)
            + 하단 가로 배너: 2027 맞춤 행운 부적 (Pi Browser 5·10 Pi / 일반 웹 50P·100P).
            홈 상단 신년운세 배너·연말 3연타 티저는 제거됐다(신년운세는 아래 ‘오늘 운세 | 2027 신년운세’ 탭). */}
        <HomeV4FeatureCards onSelect={handleV4FeatureSelect} legacyLocked={legacyLocked} />

        {/* 카테고리 선택 — 바깥 흰 박스 대신 은은한 다크 유리 */}
        <div
          className="rounded-3xl p-4 mb-2"
          style={{
            background: 'linear-gradient(180deg, rgba(15,23,52,0.34) 0%, rgba(8,12,38,0.28) 100%)',
            border: '1px solid rgba(212,175,55,0.24)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
            backdropFilter: 'blur(6px)',
          }}
        >
          {/* 장식 헤더: ✦ 🌙 카테고리 선택 🌙 ✦ */}
          <div className="mb-3.5 flex items-center gap-2" suppressHydrationWarning>
            <span className="h-px flex-1 lux-gold-line" aria-hidden />
            <span className="text-[13px]" style={{ color: '#f7e7a8' }} aria-hidden>✦</span>
            <span className="text-[15px]" aria-hidden>🌙</span>
            <h2
              className="lux-gold-text whitespace-nowrap text-[18px] font-extrabold tracking-wide"
              style={{ letterSpacing: '0.06em' }}
            >
              {t('category.title')}
            </h2>
            <span className="text-[15px]" aria-hidden>🌙</span>
            <span className="text-[13px]" style={{ color: '#f7e7a8' }} aria-hidden>✦</span>
            <span className="h-px flex-1 lux-gold-line" aria-hidden />
          </div>
          <CategoryTabs
            activeCategory={activeCategory}
            onCategoryChange={handleCategoryChange}
            legacyLocked={legacyLocked}
          />
        </div>

        {/* 카테고리 카드를 누르면 이 아래 기본정보/입력 영역으로 부드럽게 이동한다.
            scroll-mt-4: 이동 후 대상 상단에 여백을 두어 제목이 화면 끝에 붙지 않게 한다. */}
        <div ref={categoryDetailRef} id="category-detail" className="scroll-mt-4">
          {showLucky ? (
            <div
              className="rounded-3xl px-3 py-4"
              style={{
                background:
                  'linear-gradient(180deg, rgba(15,23,52,0.62) 0%, rgba(10,16,44,0.68) 100%)',
                boxShadow:
                  '0 14px 44px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.1), 0 0 0 1px rgba(212,175,55,0.12)',
                border: '1.5px solid rgba(212,175,55,0.45)',
                backdropFilter: 'blur(12px) saturate(120%)',
              }}
            >
              <div className="mb-1 flex justify-end px-1">
                <button
                  type="button"
                  onClick={() => setShowLucky(false)}
                  className="rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors active:scale-95"
                  style={{
                    background: 'rgba(28,14,58,0.85)',
                    color: '#e9d9a3',
                    border: '1px solid rgba(212,175,55,0.42)',
                  }}
                >
                  ← {t('button.back')}
                </button>
              </div>
              <ErrorBoundary>
                <LuckyLottoSection key={language} selectedProfile={selectedProfile} />
              </ErrorBoundary>
            </div>
          ) : (
          <>
          {/* 사주·운세 화면 맨 꼭대기의 전환 탭 — 생년월일 입력카드·저장 목록보다 위. */}
          {activeCategory === 'daily' && (
            <div className="mb-3">
              <FortuneViewToggle view={fortuneView} onChange={setFortuneView} />
            </div>
          )}

          {/* 기본정보 + 결과 영역 - 타로/MBTI/별자리×오행은 자체 입력 폼을 쓴다. 부적은 생년월일 저장 영역을 쓴다. */}
          {(activeCategory === 'myungli' || activeCategory === 'daily' || activeCategory === 'compatibility' || activeCategory === 'talisman') && (
            <div className="mb-4">
              <ProfileManager
                profiles={profiles}
                selectedProfile={selectedProfile}
                onAddProfile={handleAddProfile}
                onDeleteProfile={handleDeleteProfile}
                onSelectProfile={handleSelectProfile}
                onDraftChange={handleDraftProfileChange}
                isHydrated={isHydrated}
              />
            </div>
          )}

          {/* 콘텐츠 섹션 */}
          <div
            ref={contentScrollRef}
            className="rounded-3xl py-5 px-3 scroll-mt-4"
            style={{
              background:
                'linear-gradient(180deg, rgba(15,23,52,0.62) 0%, rgba(10,16,44,0.68) 100%)',
              boxShadow:
                '0 14px 44px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.1), 0 0 0 1px rgba(212,175,55,0.12)',
              border: '1.5px solid rgba(212,175,55,0.45)',
              backdropFilter: 'blur(12px) saturate(120%)',
            }}
          >
            <ErrorBoundary>
              {activeCategory === 'myungli' && (
                <MyungliSection
                  key={`${language}-${selectedProfile?.id || 'default'}`}
                  profileId={selectedProfile?.id}
                  userCode={user?.referralCode}
                  nickname={user?.nickname}
                  initialYear={fortuneBirth.year}
                  initialMonth={fortuneBirth.month}
                  initialDay={fortuneBirth.day}
                  initialHour={fortuneBirth.hour}
                  initialName={selectedProfile?.name}
                  initialGender={fortuneBirth.gender}
                  calendarType={fortuneBirth.calendar}
                  onCalendarTypeChange={handleCalendarTypeChange}
                />
              )}

              {activeCategory === 'daily' && (
                <DailyFortuneSection
                  key={`${language}-${selectedProfile?.id ?? 'default'}`}
                  view={fortuneView}
                  profileId={selectedProfile?.id}
                  userCode={user?.referralCode}
                  nickname={user?.nickname}
                  initialYear={fortuneBirth.year}
                  initialMonth={fortuneBirth.month}
                  initialDay={fortuneBirth.day}
                  initialHour={fortuneBirth.hour}
                  initialGender={fortuneBirth.gender}
                  initialName={selectedProfile?.name ?? ''}
                  calendarType={fortuneBirth.calendar}
                  onCalendarTypeChange={handleCalendarTypeChange}
                />
              )}

              {activeCategory === 'tarot' && (
                <TarotSection
                  key={`${language}-${selectedProfile?.id ?? 'guest'}`}
                  selectedProfile={selectedProfile}
                  userCode={user?.referralCode}
                  nickname={user?.nickname}
                />
              )}

              {activeCategory === 'compatibility' && (
                <CompatibilitySection
                  key={language}
                  profiles={profiles}
                  selectedProfile={selectedProfile}
                  userCode={user?.referralCode}
                />
              )}

              {activeCategory === 'mbti' && (
                <MbtiSection key={language} />
              )}

              {activeCategory === 'dream' && (
                <DreamSection key={language} />
              )}

              {activeCategory === 'talisman' &&
                (legacyLocked ? (
                  <LegacyLockCard feature="talisman" />
                ) : (
                  <TalismanSection
                    key={language}
                    selectedProfile={talismanProfile}
                    nickname={selectedProfile?.name || user?.nickname}
                  />
                ))}

              {activeCategory === 'palm' &&
                (legacyLocked ? (
                  <LegacyLockCard feature="palm" />
                ) : (
                  <PalmReadingSection key={language} />
                ))}


              {activeCategory === 'pastlife' &&
                (legacyLocked ? (
                  <LegacyLockCard feature="pastlife" />
                ) : (
                  <PastLifeSection
                    key={language}
                    profileId={selectedProfile?.id}
                    userCode={user?.referralCode}
                    initialYear={fortuneBirth.year}
                    initialMonth={fortuneBirth.month}
                    initialDay={fortuneBirth.day}
                    calendarType={fortuneBirth.calendar}
                  />
                ))}

              {activeCategory === 'zodiac' &&
                (legacyLocked ? (
                  <LegacyLockCard feature="zodiac" />
                ) : (
                  <ZodiacEastWestSection
                    key={language}
                    profileId={selectedProfile?.id}
                    userCode={user?.referralCode}
                    nickname={user?.nickname}
                    initialYear={fortuneBirth.year}
                    initialMonth={fortuneBirth.month}
                    initialDay={fortuneBirth.day}
                    initialHour={fortuneBirth.hour}
                    initialName={selectedProfile?.name}
                    initialGender={fortuneBirth.gender}
                    calendarType={fortuneBirth.calendar}
                    onCalendarTypeChange={handleCalendarTypeChange}
                  />
                ))}

              {activeCategory === 'calendar' &&
                (legacyLocked ? (
                  <LegacyLockCard feature="calendar" />
                ) : (
                  <AuspiciousCalendarSection
                    key={language}
                    profileId={selectedProfile?.id}
                    initialYear={fortuneBirth.year}
                    initialMonth={fortuneBirth.month}
                    initialDay={fortuneBirth.day}
                    calendarType={fortuneBirth.calendar}
                    onCalendarTypeChange={handleCalendarTypeChange}
                  />
                ))}

              {/* 🔮 AI 관상 — 구버전(7161) 셸에서 카드를 누를 때만: 이동 없이 잠금 안내 카드 + mm9 팝업 */}
              {activeCategory === 'face' && legacyLocked && <LegacyLockCard feature="face" />}
            </ErrorBoundary>
          </div>
          </>
          )}
        </div>

        <div className="h-20" />
      </main>

      <BottomNav />
    </div>

    {/* 하단 안내글(애드센스 심사·SEO용 SSR 콘텐츠).
        사용자가 카테고리 카드를 직접 누르기 전까지는 항상 그대로 노출된다. */}
    {children && !hasClickedCategory ? children : null}

    {/* 숨김 상태에서도 안내글을 다시 볼 수 있는 작은 토글
        — 하단 고정 내비(BottomNav)에 가려지지 않도록 내비 높이+여유만큼 아래 여백을 둔다 */}
    {children && hasClickedCategory ? (
      <div className="relative z-10 max-w-lg mx-auto px-4 pb-[calc(env(safe-area-inset-bottom,0px)+96px)] text-center">
        <button
          type="button"
          onClick={() => setHasClickedCategory(false)}
          className="text-[11px] text-[#c4b5e8] underline decoration-[#c4b5e8]/40 underline-offset-2 transition-colors hover:text-[#e9dcff]"
        >
          {t('home.guideShowAgain')}
        </button>
      </div>
    ) : null}
    </>
  )
}
