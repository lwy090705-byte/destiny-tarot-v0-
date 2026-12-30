'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { IntroVideoOverlay } from '@/components/intro-video-overlay'
import { shouldShowIntroToday } from '@/lib/intro-storage'
import { isPiNetShellPage } from '@/lib/pi-client'

type IntroGateContextValue = {
  introFinished: boolean
}

const IntroGateContext = createContext<IntroGateContextValue>({ introFinished: false })

/** Screens that are reached straight from another app's payment button. */
const PAYMENT_PATHS = ['/points-shop', '/support', '/premium']

/** 운영자 전용 화면 — 인트로 영상을 절대 재생하지 않는다. */
function isAdminPath(pathname: string | null): boolean {
  return Boolean(pathname && (pathname === '/admin' || pathname.startsWith('/admin/')))
}

/**
 * True when this load must not play the wizard intro again:
 *  - `?skipIntro=1` (also `true`/`yes`) — set by the App Studio app's payment links
 *    so the main site opens directly on the payment screen,
 *  - `?from=appstudio` / `?autoPay=1` — same intent from older links,
 *  - or the visitor is standing on a payment path itself.
 * Read from `window.location` inside the effect so the intro decision stays a
 * client-only one (no Suspense requirement from useSearchParams).
 */
function shouldSkipIntro(pathname: string | null): boolean {
  if (typeof window === 'undefined') return false
  // 8위 App Studio 셸(`*.pinet.com` iframe)에서는 마법사 인트로 영상을 절대 재생하지 않는다.
  // 셸에서는 그 자리에 **정식 메인넷 안내 팝업**(`MainnetMigrationModal`)이 먼저 뜬다.
  // 정식 메인넷(`destinytarot2286.pinet.com`·`www.destiny-tarot.kr`)은 false 라
  // 인트로가 그대로 재생된다(`?promo=mainnet100` 으로 들어와도 그대로다).
  if (isPiNetShellPage()) return true
  if (isAdminPath(pathname)) return true
  if (pathname && PAYMENT_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return true
  }
  // 🔮 AI 관상 테스트 미리보기(`/face-reading`)는 마법사 인트로 없이 바로 열린다.
  if (pathname === '/face-reading' || (pathname?.startsWith('/face-reading/') ?? false)) {
    return true
  }
  try {
    const params = new URLSearchParams(window.location.search)
    const skip = (params.get('skipIntro') ?? '').trim().toLowerCase()
    if (['1', 'true', 'yes', 'on'].includes(skip)) return true
    if (params.get('from') === 'appstudio') return true
    if (params.get('autoPay') === '1') return true
  } catch {
    /* ignore malformed query */
  }
  return false
}

export function useIntroFinished(): boolean {
  return useContext(IntroGateContext).introFinished
}

export function IntroGate({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)
  const [showIntro, setShowIntro] = useState(false)
  const [introFinished, setIntroFinished] = useState(false)
  // Once the intro has played (or was skipped) in this tab, a later route
  // change must not replay it.
  const decidedRef = useRef(false)

  useEffect(() => {
    setMounted(true)
    if (decidedRef.current) {
      setShowIntro(false)
      setIntroFinished(true)
      return
    }
    if (shouldSkipIntro(pathname)) {
      decidedRef.current = true
      setShowIntro(false)
      setIntroFinished(true)
      return
    }
    if (shouldShowIntroToday()) {
      decidedRef.current = true
      setShowIntro(true)
      setIntroFinished(false)
    } else {
      setIntroFinished(true)
    }
  }, [pathname])

  return (
    <IntroGateContext.Provider value={{ introFinished }}>
      {children}
      {mounted && showIntro && (
        <IntroVideoOverlay
          onComplete={() => {
            setShowIntro(false)
            setIntroFinished(true)
          }}
        />
      )}
    </IntroGateContext.Provider>
  )
}
