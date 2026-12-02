"use client"

import { useLanguage } from '@/lib/language-context'
import type { Language } from '@/lib/i18n'

/**
 * Returns the language the editorial content should render in.
 *
 * During server rendering and the initial client render this is always 'ko', so
 * AdSense/SEO crawlers receive the full Korean HTML. Once the language context is
 * mounted (`isLanguageReady`), the visitor's selected language takes over.
 */
export function useEditorialLanguage(): Language {
  const { language, isLanguageReady } = useLanguage()
  return isLanguageReady ? language : 'ko'
}
