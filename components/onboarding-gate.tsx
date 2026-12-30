'use client'

import { useCallback } from 'react'
import { usePathname } from 'next/navigation'
import type { Language } from '@/lib/i18n'
import { useLanguage } from '@/lib/language-context'
import { useUser } from '@/lib/user-context'
import type { NicknameValidationError } from '@/lib/nickname-validation'
import { LanguageOnboardingModal } from '@/components/language-onboarding-modal'
import { NicknameModal } from '@/components/nickname-modal'

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const {
    isLanguageReady,
    hasCompletedLanguageOnboarding,
    completeLanguageOnboarding,
  } = useLanguage()
  const { isHydrated: userHydrated, needsNickname, saveNickname } = useUser()
  const pathname = usePathname()
  // 🔮 AI 관상 테스트 미리보기(`/face-reading`)는 닉네임·언어 온보딩 없이 바로 열리게 한다
  //    (닉네임은 운영 profiles 에 저장되므로 미리보기 방문자가 더미 행을 만들지 않도록).
  const isStandalonePreview = pathname === '/face-reading' || (pathname?.startsWith('/face-reading/') ?? false)
  // 운영자 전용 화면(/admin, /admin/all)에는 언어·닉네임 온보딩 모달을 띄우지 않는다.
  const isAdminPath = Boolean(pathname && (pathname === '/admin' || pathname.startsWith('/admin/')))

  const showLanguageOnboarding = !isStandalonePreview && !isAdminPath && isLanguageReady && !hasCompletedLanguageOnboarding
  const showNicknameOnboarding =
    !isStandalonePreview && !isAdminPath && isLanguageReady && hasCompletedLanguageOnboarding && userHydrated && needsNickname

  const handleLanguageComplete = useCallback(
    (lang: Language) => {
      completeLanguageOnboarding(lang)
    },
    [completeLanguageOnboarding]
  )

  const handleNicknameSave = useCallback(
    async (nickname: string): Promise<NicknameValidationError | null> => {
      return saveNickname(nickname)
    },
    [saveNickname]
  )

  return (
    <>
      {children}
      <LanguageOnboardingModal
        isOpen={showLanguageOnboarding}
        onComplete={handleLanguageComplete}
      />
      <NicknameModal isOpen={showNicknameOnboarding} onSave={handleNicknameSave} />
    </>
  )
}
