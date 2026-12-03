"use client"
// Build: 20260413-v13-korean-only
// Stage 2: moved verbatim from app/page.tsx so that app/page.tsx can be a
// Server Component. Behavior, modals and layout are unchanged.

import { useState, useEffect, useRef, useCallback } from "react"
import { Header } from "@/components/header"
import { ProfileManager } from "@/components/profile-manager"
import { CategoryTabs } from "@/components/category-tabs"
import { MyungliSection } from "@/components/myungli-section"
import { DailyFortuneSection } from "@/components/daily-fortune"
import { TarotSection } from "@/components/tarot-section"
import { CompatibilitySection } from "@/components/compatibility-section"
import { MbtiSection } from "@/components/mbti-section"
import { BottomNav } from "@/components/bottom-nav"
import { MysticalBackground } from "@/components/mystical-background"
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

export function HomeClient() {
  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null)
  const [activeCategory, setActiveCategory] = useState<Category>('daily')
  // 카테고리 카드를 직접 누른 횟수. 0에서 시작하므로 최초 로드 시에는 스크롤하지 않는다.
  const [categoryScrollCount, setCategoryScrollCount] = useState(0)
  const categoryDetailRef = useRef<HTMLDivElement | null>(null)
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
    setCategoryScrollCount((count) => count + 1)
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

  const handleSelectProfile = (profile: UserProfile) => {
    setSelectedProfile(profile)
    setCalendarType(profile.calendarType)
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
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #0f0520 0%, #1a0a35 15%, #2d1560 40%, #3d1a80 60%, #2d1560 80%, #1a0a35 100%)' }}>
      {/* Mystical celestial background effects */}
      <MysticalBackground />
      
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

        {/* 카테고리 선택 */}
        <div
          className="rounded-3xl p-5 mb-2"
          style={{
            background: 'linear-gradient(180deg, #fefcf8 0%, #faf5ff 50%, #fefcf8 100%)',
            boxShadow: '0 8px 40px rgba(108, 43, 217, 0.18), 0 0 0 2px #d4af37',
            border: '2px solid #d4af37',
          }}
        >
          <h2 className="text-xl font-bold text-[#5b21b6] mb-4 text-center" suppressHydrationWarning>
            {t('category.title')}
          </h2>
          <CategoryTabs
            activeCategory={activeCategory}
            onCategoryChange={handleCategoryChange}
          />
        </div>

        {/* 카테고리 카드를 누르면 이 아래 기본정보/입력 영역으로 부드럽게 이동한다.
            scroll-mt-4: 이동 후 대상 상단에 여백을 두어 제목이 화면 끝에 붙지 않게 한다. */}
        <div ref={categoryDetailRef} id="category-detail" className="scroll-mt-4">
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
            className="rounded-3xl py-5 px-3"
            style={{
              background: 'linear-gradient(180deg, #fefcf8 0%, #faf5ff 50%, #fefcf8 100%)',
              boxShadow: '0 8px 40px rgba(108, 43, 217, 0.12)',
              border: '2px solid #d4af37',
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
            </ErrorBoundary>
          </div>
        </div>

        <div className="h-20" />
      </main>

      <BottomNav />
    </div>
  )
}
