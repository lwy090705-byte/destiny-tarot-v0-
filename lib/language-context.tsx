"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import type { Language } from "@/lib/i18n"
import { ALL_LANGUAGES, translations, koTranslations, loadLanguagePack } from "@/lib/i18n"
import { resolveTranslation } from "@/lib/i18n/resolve-translation"
import {
  injectLanguageTypographyStyles,
  getLanguageTypographyClass,
} from "@/lib/language-typography"
import {
  isLanguageOnboardingComplete,
  markLanguageOnboardingComplete,
} from "@/lib/onboarding-storage"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
  isLanguageReady: boolean
  hasCompletedLanguageOnboarding: boolean
  completeLanguageOnboarding: (lang: Language) => void
}

/**
 * Server-render fallback.
 *
 * `LanguageProvider` does not wrap its children until it has mounted (it needs
 * localStorage), so every page rendered on the server — including the static
 * policy pages Googlebot reads — resolves `t()` from this default context.
 * Returning the raw key here left `privacy.title`-style strings in the HTML and
 * Google AdSense rejected the site for low-value content. Resolve the Korean
 * string instead, so the served HTML carries the real Korean body text.
 */
function translateKoreanFallback(key: string): string {
  const korean = translations.ko[key]
  if (korean != null && korean !== '') return korean
  return resolveTranslation('ko', undefined, koTranslations, key)
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'ko',
  setLanguage: () => {},
  t: translateKoreanFallback,
  isLanguageReady: false,
  hasCompletedLanguageOnboarding: false,
  completeLanguageOnboarding: () => {},
})

function readSavedLanguage(): Language | null {
  if (typeof window === 'undefined') return null
  const saved = localStorage.getItem('language') as Language | null
  return saved && (ALL_LANGUAGES as readonly string[]).includes(saved) ? saved : null
}

/**
 * `?lang=ko` — the App Studio app hands its chosen language over when it sends
 * the visitor to the main site, because localStorage is per origin and would
 * otherwise fall back to Korean/English on destiny-tarot.kr.
 */
function readLanguageFromQuery(): Language | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = new URLSearchParams(window.location.search).get('lang')
    const value = (raw ?? '').trim().toLowerCase().replace('_', '-')
    if (!value) return null
    const base = value.split('-')[0]
    if ((ALL_LANGUAGES as readonly string[]).includes(base)) return base as Language
  } catch {
    /* ignore malformed query */
  }
  return null
}

function migrateLanguageOnboardingIfReturningUser(): boolean {
  if (isLanguageOnboardingComplete()) return true
  try {
    const raw = localStorage.getItem('fortune-app-user')
    if (!raw) return false
    const parsed = JSON.parse(raw) as { nickname?: string }
    if (parsed.nickname?.trim()) {
      markLanguageOnboardingComplete()
      return true
    }
  } catch {
    /* ignore */
  }
  return false
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('ko')
  const [isMounted, setIsMounted] = useState(false)
  const [hasCompletedLanguageOnboarding, setHasCompletedLanguageOnboarding] = useState(false)
  const pathname = usePathname()

  const applyLanguageStyles = useCallback((lang: Language) => {
    injectLanguageTypographyStyles(lang)
    document.documentElement.lang = lang
    document.documentElement.dir = 'ltr'
    document.documentElement.setAttribute('data-lang', lang)
    const htmlElement = document.documentElement
    htmlElement.className = htmlElement.className.replace(/lang-\w+/, '')
    htmlElement.classList.add(getLanguageTypographyClass(lang))
  }, [])

  useEffect(() => {
    let cancelled = false
    setIsMounted(true)
    const onboardingDone = migrateLanguageOnboardingIfReturningUser()
    const fromQuery = readLanguageFromQuery()
    const saved = readSavedLanguage()
    const langToUse = fromQuery ?? (onboardingDone && saved ? saved : 'ko')

    // A language handed over in the URL wins and sticks for this origin, so the
    // payment screen keeps the language the visitor already chose in the app.
    if (fromQuery) {
      localStorage.setItem('language', fromQuery)
      markLanguageOnboardingComplete()
    }

    setHasCompletedLanguageOnboarding(onboardingDone || Boolean(fromQuery))

    // 한국어는 이미 메모리에 있다. 다른 언어는 그 언어팩(동적 import)을 받은 뒤에
    // 적용해서, 잠깐 한국어가 보였다가 바뀌는 대신 처음부터 그 언어로 그린다.
    if (langToUse === 'ko') {
      setLanguageState('ko')
      applyLanguageStyles('ko')
      return
    }
    void loadLanguagePack(langToUse).then(() => {
      if (cancelled) return
      setLanguageState(langToUse)
      applyLanguageStyles(langToUse)
    })
    return () => {
      cancelled = true
    }
  }, [applyLanguageStyles])

  useEffect(() => {
    if (!isMounted || !hasCompletedLanguageOnboarding) return
    const saved = readSavedLanguage()
    if (!saved) return
    let cancelled = false
    void loadLanguagePack(saved).then(() => {
      if (cancelled) return
      setLanguageState(saved)
      applyLanguageStyles(saved)
    })
    return () => {
      cancelled = true
    }
  }, [pathname, isMounted, hasCompletedLanguageOnboarding, applyLanguageStyles])

  useEffect(() => {
    if (isMounted) {
      applyLanguageStyles(language)
    }
  }, [language, isMounted, applyLanguageStyles])

  /** 언어팩을 준비한 뒤 언어를 바꾼다(한국어는 준비돼 있어 즉시 바뀐다). */
  const applyLanguage = (lang: Language) => {
    localStorage.setItem('language', lang)
    if (lang === 'ko') {
      setLanguageState(lang)
      applyLanguageStyles(lang)
      return
    }
    void loadLanguagePack(lang).then(() => {
      setLanguageState(lang)
      applyLanguageStyles(lang)
    })
  }

  const setLanguage = (lang: Language) => {
    applyLanguage(lang)
  }

  const completeLanguageOnboarding = (lang: Language) => {
    markLanguageOnboardingComplete()
    setHasCompletedLanguageOnboarding(true)
    applyLanguage(lang)
  }

  const t = (key: string): string => {
    return resolveTranslation(language, translations[language], koTranslations, key)
  }

  if (!isMounted) {
    return <>{children}</>
  }

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isLanguageReady: isMounted,
        hasCompletedLanguageOnboarding,
        completeLanguageOnboarding,
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
