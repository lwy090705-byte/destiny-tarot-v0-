'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/lib/language-context'
import { markIntroShownToday } from '@/lib/intro-storage'

const INTRO_SRC = '/videos/intro-orb.mp4?v=35'
const FADE_OUT_MS = 400
const LOAD_TIMEOUT_MS = 12000

interface IntroVideoOverlayProps {
  onComplete: () => void
}

export function IntroVideoOverlay({ onComplete }: IntroVideoOverlayProps) {
  const { t } = useLanguage()
  const videoRef = useRef<HTMLVideoElement>(null)
  const completedRef = useRef(false)
  const [fadeOut, setFadeOut] = useState(false)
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

    return () => {
      video.removeEventListener('error', handleError)
      video.removeEventListener('ended', handleEnded)
      window.clearTimeout(loadTimeout)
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
