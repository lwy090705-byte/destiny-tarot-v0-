'use client'

import { useState, useEffect } from 'react'
import { Check } from 'lucide-react'
import { languages, translations, koTranslations, loadLanguagePack, ALL_LANGUAGES, type Language } from '@/lib/i18n'
import { resolveTranslation } from '@/lib/i18n/resolve-translation'
import { useLanguage } from '@/lib/language-context'
import { getLocalizedTextDir } from '@/lib/language-typography'
import { OnboardingCtaButton, OnboardingLuxuryModal, OnboardingOrnament } from '@/components/onboarding-luxury'

type LanguageOnboardingModalProps = {
  isOpen: boolean
  onComplete: (lang: Language) => void
}

/**
 * 브라우저·OS 언어(navigator.languages)에서 지원 언어를 고른다.
 * 예: zh-CN / zh-TW → zh, en-US → en, vi-VN → vi, fr-FR → fr, fil-PH → tl, in-ID → id.
 * 지원하는 언어가 하나도 없으면 null.
 */
function detectBrowserLanguage(): Language | null {
  if (typeof navigator === 'undefined') return null
  const supported = ALL_LANGUAGES as readonly string[]
  const tags = [...(navigator.languages ?? []), navigator.language]
  for (const raw of tags) {
    const tag = (raw ?? '').trim().toLowerCase().replace('_', '-')
    if (!tag || tag === '*') continue
    const base = tag.split('-')[0]
    const mapped =
      base === 'fil' ? 'tl' : base === 'in' ? 'id' : base
    if (supported.includes(mapped)) return mapped as Language
  }
  return null
}

/**
 * 모달을 열었을 때 미리 선택해 둘 언어.
 * 저장된 선택(localStorage)이 있으면 그것을, 없으면 브라우저 언어를 쓴다
 * (예전에는 무조건 'ko' 여서 비한국어 방문자도 한국어가 선택된 채로 보였다).
 */
function initialSelectedLanguage(): Language {
  if (typeof window === 'undefined') return 'ko'
  try {
    const saved = localStorage.getItem('language') as Language | null
    if (saved && languages.some((l) => l.id === saved)) return saved
  } catch {
    /* 저장소를 못 읽으면 브라우저 언어로 */
  }
  return detectBrowserLanguage() ?? 'ko'
}

export function LanguageOnboardingModal({ isOpen, onComplete }: LanguageOnboardingModalProps) {
  const { t, language: currentLang } = useLanguage()
  const [selected, setSelected] = useState<Language>(() => initialSelectedLanguage())
  const [, bumpPreview] = useState(0)
  const previewTextDir = getLocalizedTextDir(selected)

  useEffect(() => {
    if (!isOpen) return
    setSelected(initialSelectedLanguage())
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
