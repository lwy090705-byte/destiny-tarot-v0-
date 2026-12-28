'use client'

import { useState, useEffect } from 'react'
import { Check } from 'lucide-react'
import { languages, translations, koTranslations, loadLanguagePack, type Language } from '@/lib/i18n'
import { resolveTranslation } from '@/lib/i18n/resolve-translation'
import { useLanguage } from '@/lib/language-context'
import { getLocalizedTextDir } from '@/lib/language-typography'
import { OnboardingCtaButton, OnboardingLuxuryModal, OnboardingOrnament } from '@/components/onboarding-luxury'

type LanguageOnboardingModalProps = {
  isOpen: boolean
  onComplete: (lang: Language) => void
}

export function LanguageOnboardingModal({ isOpen, onComplete }: LanguageOnboardingModalProps) {
  const { t, language: currentLang } = useLanguage()
  const [selected, setSelected] = useState<Language>('ko')
  const [, bumpPreview] = useState(0)
  const previewTextDir = getLocalizedTextDir(selected)

  useEffect(() => {
    if (!isOpen) return
    const saved = localStorage.getItem('language') as Language | null
    if (saved && languages.some((l) => l.id === saved)) {
      setSelected(saved)
    }
  }, [isOpen])

  // 고른 언어의 문구 미리보기를 그 언어로 보여 주기 위해, 선택이 바뀔 때 그 언어팩을
  // 받아 온다(이미 받았으면 즉시 끝난다). 받고 나면 다시 그린다.
  useEffect(() => {
    if (!isOpen) return
    let cancelled = false
    void loadLanguagePack(selected).then(() => {
      if (!cancelled) bumpPreview((n) => n + 1)
    })
    return () => {
      cancelled = true
    }
  }, [isOpen, selected])

  if (!isOpen) return null

  const handleContinue = () => {
    onComplete(selected)
  }

  const previewT = (key: string) => {
    if (selected === currentLang) return t(key)
    return resolveTranslation(selected, translations[selected], koTranslations, key)
  }

  return (
    <OnboardingLuxuryModal
      zIndex={61}
      icon="languages"
      appTitle={previewT('app.title')}
      heading={previewT('onboarding.selectLanguage')}
      hint={previewT('onboarding.selectLanguageHint')}
      headingDir={previewTextDir}
      hintDir={previewTextDir}
      footer={
        <>
          <OnboardingCtaButton
            onClick={handleContinue}
            label={previewT('onboarding.continue')}
            dir={previewTextDir}
            trailing="chevron"
            testId="onboarding-language-continue"
          />
          <OnboardingOrnament />
        </>
      }
    >
      <div className="onb-body onb-lang-list" data-testid="onboarding-language-list">
        {languages.map((lang) => {
          const isSelected = lang.id === selected
          return (
            <button
              key={lang.id}
              type="button"
              data-lang-id={lang.id}
              aria-pressed={isSelected}
              onClick={() => setSelected(lang.id)}
              className={`onb-lang-item${isSelected ? ' onb-lang-item--selected' : ''}`}
            >
              <span className="onb-flag-wrap shrink-0" aria-hidden="true">
                <img
                  src={`/onboarding/flags/${lang.id}.svg`}
                  alt=""
                  draggable={false}
                  className="onb-flag-img select-none"
                />
              </span>
              <span
                className="min-w-0 flex-1 truncate text-start text-[15px] font-semibold"
                dir={getLocalizedTextDir(lang.id)}
              >
                {lang.label}
              </span>
              {isSelected && (
                <span className="onb-lang-check" aria-hidden="true">
                  <Check className="h-[14px] w-[14px]" strokeWidth={3.5} />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </OnboardingLuxuryModal>
  )
}
