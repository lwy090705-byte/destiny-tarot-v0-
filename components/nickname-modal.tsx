'use client'

import { useState } from 'react'
import { User } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { getLocalizedTextDir, isRtlLanguage } from '@/lib/language-typography'
import { OnboardingCtaButton, OnboardingLuxuryModal } from '@/components/onboarding-luxury'
import {
  NICKNAME_ERROR_I18N_KEYS,
  NICKNAME_MAX_LENGTH,
  validateNicknameLength,
  type NicknameValidationError,
} from '@/lib/nickname-validation'

interface NicknameModalProps {
  isOpen: boolean
  onSave: (nickname: string) => Promise<NicknameValidationError | null>
}

export function NicknameModal({ isOpen, onSave }: NicknameModalProps) {
  const { t, language } = useLanguage()
  const textDir = getLocalizedTextDir(language)
  const rtlText = isRtlLanguage(language)
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSave = async () => {
    const lengthCheck = validateNicknameLength(nickname)
    if (!lengthCheck.ok) {
      setError(t(NICKNAME_ERROR_I18N_KEYS[lengthCheck.error]))
      return
    }

    const saveError = await onSave(lengthCheck.nickname)
    if (saveError) {
      setError(t(NICKNAME_ERROR_I18N_KEYS[saveError]))
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave()
  }

  return (
    <OnboardingLuxuryModal
      zIndex={60}
      icon="user"
      appTitle={t('app.title')}
      heading={t('nickname.welcome')}
      hint={t('nickname.subtitle')}
      headingDir={textDir}
      hintDir={textDir}
      footer={
        <>
          <OnboardingCtaButton
            onClick={handleSave}
            label={t('nickname.start')}
            dir={textDir}
            leading="play"
            testId="onboarding-nickname-start"
          />
          <div className="onb-book-wrap" aria-hidden="true">
            <img
              src="/onboarding/golden-book.png"
              alt=""
              draggable={false}
              className="onb-book-img select-none"
            />
          </div>
        </>
      }
    >
      <div className="onb-body onb-nick-body">
        <label
          htmlFor="onboarding-nickname-input"
          className="onb-nick-label break-words"
          dir={textDir}
        >
          {t('nickname.label')}
        </label>
        <div className="onb-nick-field mt-1.5 flex items-center px-3.5">
          <User
            className="mr-2.5 h-[22px] w-[22px] shrink-0 text-[#e8c477]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            id="onboarding-nickname-input"
            type="text"
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value)
              setError('')
            }}
            onKeyDown={handleKeyDown}
            placeholder={t('nickname.placeholder')}
            maxLength={NICKNAME_MAX_LENGTH}
            autoFocus
            dir={rtlText ? 'auto' : 'ltr'}
            className="onb-nick-input min-w-0 flex-1"
          />
        </div>
        <div className="mt-1 flex items-start justify-between gap-2">
          <p className="min-w-0 flex-1 break-words text-[12px] leading-snug text-[#ff9a9a]" dir={textDir}>
            {error}
          </p>
          <p className="shrink-0 text-[12px] font-medium tabular-nums text-[#d9d0f0]" dir="ltr">
            {nickname.trim().length}/{NICKNAME_MAX_LENGTH}
          </p>
        </div>
        <div className="onb-nick-hint mt-2.5 flex items-center gap-2.5 px-3.5 py-2.5">
          <span className="onb-nick-hint-icon" aria-hidden="true">
            !
          </span>
          <p
            className="min-w-0 flex-1 text-start text-[12.5px] leading-relaxed break-words text-[#ece5ff]"
            dir={textDir}
          >
            {t('nickname.hint')}
          </p>
        </div>
      </div>
    </OnboardingLuxuryModal>
  )
}
