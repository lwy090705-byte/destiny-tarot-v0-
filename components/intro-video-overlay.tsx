'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Cormorant_Garamond } from 'next/font/google'
import { useLanguage } from '@/lib/language-context'
import { markIntroShownToday } from '@/lib/intro-storage'

const brandFont = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
  variable: '--font-intro-brand',
})

const INTRO_SRC = '/videos/intro-orb.mp4?v=36'
const FADE_OUT_MS = 400
const LOAD_TIMEOUT_MS = 12000
// 인트로 마지막 구간에 영문 브랜드 타이틀을 띄운다.
const BRAND_TITLE_WINDOW_SEC = 1.8
// 영상 길이를 아직 모를 때(메타데이터 로딩 전) 쓰는 폴백 시작 시각 (5초 영상 기준)
const BRAND_TITLE_FALLBACK_START_SEC = 3.2

interface IntroVideoOverlayProps {
  onComplete: () => void
}

export function IntroVideoOverlay({ onComplete }: IntroVideoOverlayProps) {
  const { t } = useLanguage()
  const videoRef = useRef<HTMLVideoElement>(null)
  const completedRef = useRef(false)
  const brandTitleShownRef = useRef(false)
  const [fadeOut, setFadeOut] = useState(false)
  const [showBrandTitle, setShowBrandTitle] = useState(false)
  // 모바일 자동재생 정책 때문에 처음에는 음소거로 재생을 시작한다.
  const [isMuted, setIsMuted] = useState(true)

  const finish = useCallback(
    (withFade: boolean) => {
      if (completedRef.current) return
      completedRef.current = true
      markIntroShownToday()

      if (withFade) {
        setFadeOut(true)
        window.setTimeout(onComplete, FADE_OUT_MS)
      } else {
        onComplete()
      }
    },
    [onComplete]
  )

  const toggleMuted = useCallback(() => {
    const video = videoRef.current
    const nextMuted = !isMuted
    setIsMuted(nextMuted)

    if (!video) return
    video.muted = nextMuted
    if (!nextMuted) {
      video.volume = 1
      // 소리를 켠 순간 바로 들리도록, 멈춰 있으면 이어서 재생한다.
      if (video.paused) {
        void video.play().catch(() => {})
      }
    }
  }, [isMuted])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleError = () => finish(false)
    const handleEnded = () => finish(true)

    video.addEventListener('error', handleError)
    video.addEventListener('ended', handleEnded)

    const loadTimeout = window.setTimeout(() => {
      if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        finish(false)
      }
    }, LOAD_TIMEOUT_MS)

    video.play().catch(() => finish(false))

    // 마지막 ~1.8초 구간에 브랜드 타이틀을 한 번만 띄운다.
    // 영상 길이를 알면 그 길이 기준, 아직 모르면 3.2초 폴백 기준으로 판단한다.
    let rafId = 0
    const watchBrandTitle = () => {
      if (!brandTitleShownRef.current) {
        const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : null
        const startAt = duration
          ? Math.max(0, duration - BRAND_TITLE_WINDOW_SEC)
          : BRAND_TITLE_FALLBACK_START_SEC

        if (video.currentTime >= startAt) {
          brandTitleShownRef.current = true
          setShowBrandTitle(true)
        }
      }
      rafId = window.requestAnimationFrame(watchBrandTitle)
    }
    rafId = window.requestAnimationFrame(watchBrandTitle)

    return () => {
      video.removeEventListener('error', handleError)
      video.removeEventListener('ended', handleEnded)
      window.clearTimeout(loadTimeout)
      window.cancelAnimationFrame(rafId)
    }
  }, [finish])

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black flex items-center justify-center transition-opacity duration-[400ms] ease-out"
      style={{ opacity: fadeOut ? 0 : 1 }}
      role="dialog"
      aria-label={t('intro.videoLabel')}
    >
      <video
        ref={videoRef}
        src={INTRO_SRC}
        autoPlay
        muted={isMuted}
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover md:object-contain bg-black"
      />

      {/* 영상 마지막 구간 브랜드 타이틀 — 버튼을 가리지 않도록 클릭을 통과시킨다 */}
      {showBrandTitle ? (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[22%] z-[5] flex justify-center px-2 md:bottom-[16%]"
        >
          <span className={`intro-brand-title ${brandFont.variable}`}>
            <span aria-hidden="true" className="intro-brand-ornament intro-brand-ornament-top" />
            <span className="intro-brand-title-text">Destiny &amp; Tarot</span>
            <span aria-hidden="true" className="intro-brand-ornament intro-brand-ornament-bottom" />
          </span>
        </div>
      ) : null}

      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMuted}
          aria-pressed={!isMuted}
          aria-label={isMuted ? t('intro.soundOn') : t('intro.mute')}
          className="lux-glass flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-semibold tracking-wide text-[#f7e7a8] hover:text-white hover:brightness-125 transition-[color,filter,transform] active:scale-95"
        >
          <span aria-hidden="true" className="text-[15px] leading-none">
            {isMuted ? '🔊' : '🔇'}
          </span>
          <span>{isMuted ? t('intro.soundOn') : t('intro.mute')}</span>
        </button>

        <button
          type="button"
          onClick={() => finish(false)}
          className="px-4 py-2 rounded-full text-sm font-semibold text-white/95 bg-white/15 hover:bg-white/25 border border-white/30 backdrop-blur-sm transition-colors active:scale-95"
        >
          {t('intro.skip')}
        </button>
      </div>
    </div>
  )
}
