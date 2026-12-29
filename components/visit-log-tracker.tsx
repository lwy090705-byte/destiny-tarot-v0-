'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useUser } from '@/lib/user-context'
import { useLanguage } from '@/lib/language-context'
import { ALL_LANGUAGES } from '@/lib/i18n'
import {
  getOrCreateAnonymousVisitorId,
  recordDailyVisit,
} from '@/lib/supabase-visit-logs'
import { detectVisitSource, detectVisitSourceDetail } from '@/lib/visit-source'

/**
 * 방문자가 실제로 고른 언어 — 저장된 선택(localStorage)이나 주소의 ?lang= 이 있을 때만.
 * 첫 방문·언어 선택 전에는 null 을 돌려주어 서버가 브라우저 Accept-Language 로 판별하게 한다.
 * (여기서 콘텍스트 기본값 'ko' 를 보내면 모든 첫 방문이 한국어로 집계된다 — 2026-12-25 수정)
 */
function explicitSelectedLanguage(): string | null {
  if (typeof window === 'undefined') return null
  const supported = ALL_LANGUAGES as readonly string[]
  try {
    const saved = localStorage.getItem('language')?.trim()
    if (saved && supported.includes(saved)) return saved
  } catch {
    /* 저장소를 못 읽으면 아래 ?lang= 확인 */
  }
  try {
    const raw = new URLSearchParams(window.location.search)
      .get('lang')
      ?.trim()
      .toLowerCase()
      .replace('_', '-')
    const base = raw?.split('-')[0] ?? ''
    if (base && supported.includes(base)) return base
  } catch {
    /* 잘못된 주소는 무시 */
  }
  return null
}

/**
 * Records at most one visit_logs row per visitor identity per KST calendar day.
 * Identity: referral code → else anonymous visitor id in localStorage → nickname.
 * Runs in Chrome and Pi Browser (localStorage + insert).
 */
export function VisitLogTracker() {
  const pathname = usePathname()
  const isAdminPath = Boolean(pathname && (pathname === '/admin' || pathname.startsWith('/admin/')))
  const { user, isHydrated } = useUser()
  const { language, hasCompletedLanguageOnboarding } = useLanguage()
  const recordedRef = useRef(false)
  const lastLangRef = useRef<string | null>(null)

  useEffect(() => {
    if (!isHydrated) return
    // 운영자 전용 화면(/admin, /admin/all)은 방문 통계에 넣지 않는다.
    if (isAdminPath) return

    const nickname = user?.nickname?.trim() ?? ''
    const referral = user?.referralCode?.trim() ?? ''
    const user_code = referral || getOrCreateAnonymousVisitorId()

    if (!nickname && !user_code) return

    // 7161(8위 앱) / 2286(정식 메인넷) / web(일반 웹) 유입을 함께 기록한다.
    // 2286 은 팝업 경유(2286_popup) / 직접 진입(2286_direct) 세부 구분도 함께 남긴다.
    const source = detectVisitSource()
    const detail = detectVisitSourceDetail(source)
    const lang = explicitSelectedLanguage()

    if (!recordedRef.current) {
      recordedRef.current = true
      lastLangRef.current = lang
      void recordDailyVisit({
        nickname,
        user_code,
        source,
        detail,
        lang,
      })
      return
    }

    // 언어 온보딩을 마쳤거나 언어를 바꿨으면, 오늘 기록의 lang 만 1회 갱신한다
    // (새 행·중복 집계 없음).
    if (lang && lang !== lastLangRef.current) {
      lastLangRef.current = lang
      void recordDailyVisit({
        nickname,
        user_code,
        source,
        detail,
        lang,
        updateLang: true,
      })
    }
  }, [
    isHydrated,
    isAdminPath,
    user?.nickname,
    user?.referralCode,
    language,
    hasCompletedLanguageOnboarding,
  ])

  return null
}
