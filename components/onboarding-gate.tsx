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
  const pathname = usePathname()
  // 운영자 전용 화면(/admin, /admin/all)에는 언어·닉네임 온보딩 모달을 띄우지 않는다.
  const isAdminPath = Boolean(pathname && (pathname === '/admin' || pathname.startsWith('/admin/')))
  const {
    isLanguageReady,
    hasCompletedLanguageOnboarding,
    completeLanguageOnboarding,
  } = useLanguage()
  const { isHydrated: userHydrated, needsNickname, saveNickname } = useUser()

  const showLanguageOnboarding = !isAdminPath && isLanguageReady && !hasCompletedLanguageOnboarding
  const showNicknameOnboarding =
    !isAdminPath && isLanguageReady && hasCompletedLanguageOnboarding && userHydrated && needsNickname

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
