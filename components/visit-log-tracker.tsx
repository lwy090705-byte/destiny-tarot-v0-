'use client'

import { useEffect, useRef } from 'react'
import { useUser } from '@/lib/user-context'
import { useLanguage } from '@/lib/language-context'
import {
  getOrCreateAnonymousVisitorId,
  recordDailyVisit,
} from '@/lib/supabase-visit-logs'
import { detectVisitSource, detectVisitSourceDetail } from '@/lib/visit-source'

/** 지금 고른 앱 언어 — localStorage('language') 우선(언어팩 로드 전에도 정확), 없으면 콘텍스트 값. */
function selectedLanguage(fallback: string): string {
  if (typeof window === 'undefined') return fallback
  try {
    const saved = localStorage.getItem('language')?.trim()
    if (saved) return saved
  } catch {
    /* 저장소를 못 읽으면 콘텍스트 값 */
  }
  return fallback
}

/**
 * Records at most one visit_logs row per visitor identity per KST calendar day.
 * Identity: referral code → else anonymous visitor id in localStorage → nickname.
 * Runs in Chrome and Pi Browser (localStorage + insert).
 */
export function VisitLogTracker() {
  const { user, isHydrated } = useUser()
  const { language } = useLanguage()
  const recordedRef = useRef(false)

  useEffect(() => {
    if (!isHydrated || recordedRef.current) return

    const nickname = user?.nickname?.trim() ?? ''
    const referral = user?.referralCode?.trim() ?? ''
    const user_code = referral || getOrCreateAnonymousVisitorId()

    if (!nickname && !user_code) return

    recordedRef.current = true
    // 7161(8위 앱) / 2286(정식 메인넷) / web(일반 웹) 유입을 함께 기록한다.
    // 2286 은 팝업 경유(2286_popup) / 직접 진입(2286_direct) 세부 구분도 함께 남긴다.
    const source = detectVisitSource()
    const detail = detectVisitSourceDetail(source)
    void recordDailyVisit({
      nickname,
      user_code,
      source,
      detail,
      lang: selectedLanguage(language),
    })
  }, [isHydrated, user?.nickname, user?.referralCode, language])

  return null
}
