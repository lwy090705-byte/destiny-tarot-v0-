"use client"
// Build: 20260413-v13-korean-only
// Stage 2: moved verbatim from app/page.tsx so that app/page.tsx can be a
// Server Component. Behavior, modals and layout are unchanged.

import { useState, useEffect, useRef, useCallback } from "react"
import type { ReactNode } from "react"
import { Header } from "@/components/header"
import { ProfileManager } from "@/components/profile-manager"
import { CategoryTabs } from "@/components/category-tabs"
import { MyungliSection } from "@/components/myungli-section"
import { DailyFortuneSection } from "@/components/daily-fortune"
import { FortuneViewToggle, type FortuneView } from "@/components/fortune-view-toggle"
import { NewYear2027Banner } from "@/components/new-year-2027-banner"
import { TarotSection } from "@/components/tarot-section"
import { CompatibilitySection } from "@/components/compatibility-section"
import { MbtiSection } from "@/components/mbti-section"
import { DreamSection } from "@/components/dream-section"
import { BottomNav } from "@/components/bottom-nav"
import { CosmicBackground } from "@/components/cosmic-background"
import { ErrorBoundary } from "@/components/error-boundary"
import { AnnouncementModal } from "@/components/announcement-modal"
import { safeStorage } from "@/lib/safe-storage"
import { insertProfileToSupabase, userProfileToSupabaseRow } from "@/lib/save-profile-supabase"
import { useAnnouncement } from "@/lib/announcement-context"
import { useUser } from "@/lib/user-context"
import type { UserProfile, Category } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"
import { HomeFeatureButtons } from "@/components/home-feature-buttons"
import { UsageGuideModal } from "@/components/usage-guide-modal"
import { AnnouncementsViewModal } from "@/components/announcements-view-modal"
import { useIntroFinished } from "@/components/intro-gate"
import { useResultScroll } from "@/hooks/use-result-scroll"

interface HomeClientProps {
  /**
   * 하단 애드센스용 안내글(서버 렌더링 HTML).
   * 최초 로드·SSR·초기 하이드레이션에서는 그대로 노출되고,
   * 사용자가 카테고리 카드를 직접 누른 뒤에만 화면에서 숨긴다.
   */
  children?: ReactNode
}

export function HomeClient({ children }: HomeClientProps) {
  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null)
  const [activeCategory, setActiveCategory] = useState<Category>('daily')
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
  const [isHydrated, setIsHydrated] = useState(false)
  const [showAnnouncement, setShowAnnouncement] = useState(false)
  const [showUsageGuide, setShowUsageGuide] = useState(false)
  const [showAnnouncementsView, setShowAnnouncementsView] = useState(false)

  const introFinished = useIntroFinished()
  const { language, t, isLanguageReady, hasCompletedLanguageOnboarding } = useLanguage()
  const { shouldShowAnnouncement } = useAnnouncement()
  const { user, isHydrated: userHydrated, needsNickname } = useUser()

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  // 언어·닉네임 온보딩·인트로 완료 후 공지사항 표시
  useEffect(() => {
    if (!introFinished) return
    if (!isLanguageReady || !userHydrated) return
    if (!hasCompletedLanguageOnboarding || needsNickname) return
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
  const handleCategoryChange = useCallback((category: Category) => {
    setActiveCategory(category)
    // 카테고리를 직접 고르면 사주·운세 화면은 그 카테고리의 기본 보기로 돌린다.
    // ('2027 신년운세' 배너로 열어 둔 상태에서 '오늘의 운세' 카드를 눌러도 신년운세가 남던 문제)
    if (category === 'daily') setFortuneView('today')
    setCategoryScrollCount((count) => count + 1)
    // 하단 안내글은 사용자가 카테고리를 직접 누른 뒤에만 숨긴다(AdSense 심사용 SSR 노출 유지).
    setHasClickedCategory(true)
  }, [])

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

  // 홈 상단 신년운세 배너 → 사주·운세 화면의 '2027 신년운세' 탭을 열린 상태로 이동.
  const handleOpenNewYear2027 = useCallback(() => {
    setFortuneView('year2027')
    setActiveCategory('daily')
    setCategoryScrollCount((count) => count + 1)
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

  return (
    <>
    <div
      className="min-h-screen relative overflow-hidden"
      style={{
        background:
          'radial-gradient(125% 85% at 50% -18%, #1b2a6b 0%, #121c55 26%, #0b1244 48%, #070d2c 74%, #04081e 100%)',
      }}
    >
      {/* 럭셔리 밤하늘 배경 — 천궁도·보름달·산과 호수 */}
      <CosmicBackground />
      
      <Header />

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

        {/* 2027 정미년 신년운세 — 2×3 카테고리 카드 바로 위 황금 배너.
            누르면 사주·운세 화면의 '2027 신년운세' 탭이 열린 상태로 이동한다.
            지정일(KST) 이후에는 배너 컴포넌트가 스스로 렌더링을 멈춘다. */}
        <NewYear2027Banner onOpen={handleOpenNewYear2027} />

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
          />
        </div>

        {/* 카테고리 카드를 누르면 이 아래 기본정보/입력 영역으로 부드럽게 이동한다.
            scroll-mt-4: 이동 후 대상 상단에 여백을 두어 제목이 화면 끝에 붙지 않게 한다. */}
        <div ref={categoryDetailRef} id="category-detail" className="scroll-mt-4">
          {/* 사주·운세 화면 맨 꼭대기의 전환 탭 — 생년월일 입력카드·저장 목록보다 위. */}
          {activeCategory === 'daily' && (
            <div className="mb-3">
              <FortuneViewToggle view={fortuneView} onChange={setFortuneView} />
            </div>
          )}

          {/* 기본정보 + 결과 영역 - 타로/MBTI는 숨김 */}
          {(activeCategory === 'myungli' || activeCategory === 'daily' || activeCategory === 'compatibility') && (
            <div className="mb-4">
              <ProfileManager
                profiles={profiles}
                selectedProfile={selectedProfile}
                onAddProfile={handleAddProfile}
                onDeleteProfile={handleDeleteProfile}
                onSelectProfile={handleSelectProfile}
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
                  initialYear={selectedProfile?.birthYear}
                  initialMonth={selectedProfile?.birthMonth}
                  initialDay={selectedProfile?.birthDay}
                  initialHour={selectedProfile?.birthHour}
                  initialName={selectedProfile?.name}
                  initialGender={selectedProfile?.gender}
                  calendarType={calendarType}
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
                  initialYear={selectedProfile?.birthYear}
                  initialMonth={selectedProfile?.birthMonth}
                  initialDay={selectedProfile?.birthDay}
                  initialHour={selectedProfile?.birthHour}
                  initialGender={selectedProfile?.gender}
                  initialName={selectedProfile?.name ?? ''}
                  calendarType={calendarType}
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
            </ErrorBoundary>
          </div>
        </div>

        <div className="h-20" />
      </main>

      <BottomNav />
    </div>

    {/* 하단 안내글(애드센스 심사·SEO용 SSR 콘텐츠).
        사용자가 카테고리 카드를 직접 누르기 전까지는 항상 그대로 노출된다. */}
    {children && !hasClickedCategory ? children : null}

    {/* 숨김 상태에서도 안내글을 다시 볼 수 있는 작은 토글 */}
    {children && hasClickedCategory ? (
      <div className="relative z-10 max-w-lg mx-auto px-4 pb-6 text-center">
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
