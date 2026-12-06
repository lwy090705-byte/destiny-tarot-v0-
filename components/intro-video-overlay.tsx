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
// 인트로 마지막 2.2초: 브랜드 타이틀이 작게 시작해 점점 커지며 자리 잡는다.
const BRAND_TITLE_WINDOW_SEC = 2.2
// 영상 끝 0.65초: 영상과 타이틀이 흩어지며 사라진다.
const SCATTER_WINDOW_SEC = 0.65
// 영상 길이를 아직 모를 때(메타데이터 로딩 전) 쓰는 폴백 시각 (5.03초 영상 기준)
const BRAND_TITLE_FALLBACK_START_SEC = 2.84
const SCATTER_FALLBACK_START_SEC = 4.38

// 흩어져 사라지는 금빛 입자 — 서버·클라이언트 렌더 결과가 같도록 고정 시드로 만든다.
const SPARK_COUNT = 44
function buildSparks() {
  let seed = 20261207
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  return Array.from({ length: SPARK_COUNT }, (_, i) => {
    const angle = (i / SPARK_COUNT) * Math.PI * 2 + (rand() - 0.5) * 0.6
    const distance = 15 + rand() * 42 // vmax
    return {
      id: i,
      dx: `${(Math.cos(angle) * distance).toFixed(2)}vmax`,
      dy: `${(Math.sin(angle) * distance).toFixed(2)}vmax`,
      delay: `${Math.round(rand() * 170)}ms`,
      size: `${(2.2 + rand() * 3.4).toFixed(1)}px`,
    }
  })
}
const SPARKS = buildSparks()

interface IntroVideoOverlayProps {
  onComplete: () => void
}

export function IntroVideoOverlay({ onComplete }: IntroVideoOverlayProps) {
  const { t } = useLanguage()
  const videoRef = useRef<HTMLVideoElement>(null)
  const completedRef = useRef(false)
  const brandTitleShownRef = useRef(false)
  const scatterStartedRef = useRef(false)
  const [fadeOut, setFadeOut] = useState(false)
  const [showBrandTitle, setShowBrandTitle] = useState(false)
  const [isScattering, setIsScattering] = useState(false)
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

    // 마지막 2.2초에 타이틀을 띄우고, 끝 0.65초에 흩어짐을 시작한다.
    // 영상 길이를 알면 그 길이 기준, 아직 모르면 폴백 시각 기준으로 판단한다.
    let rafId = 0
    const watchTimeline = () => {
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : null
      const titleStartAt = duration
        ? Math.max(0, duration - BRAND_TITLE_WINDOW_SEC)
        : BRAND_TITLE_FALLBACK_START_SEC
      const scatterStartAt = duration
        ? Math.max(0, duration - SCATTER_WINDOW_SEC)
        : SCATTER_FALLBACK_START_SEC

      if (!brandTitleShownRef.current && video.currentTime >= titleStartAt) {
        brandTitleShownRef.current = true
        setShowBrandTitle(true)
      }
      if (!scatterStartedRef.current && video.currentTime >= scatterStartAt) {
        scatterStartedRef.current = true
        setIsScattering(true)
      }
      rafId = window.requestAnimationFrame(watchTimeline)
    }
    rafId = window.requestAnimationFrame(watchTimeline)

    return () => {
      video.removeEventListener('error', handleError)
      video.removeEventListener('ended', handleEnded)
      window.clearTimeout(loadTimeout)
      window.cancelAnimationFrame(rafId)
    }
  }, [finish])

  return (
    <div
      className={`intro-overlay fixed inset-0 z-[9999] flex items-center justify-center ${
        isScattering ? 'is-scattering' : ''
      } ${fadeOut ? 'is-fade-out' : ''}`}
      role="dialog"
      aria-label={t('intro.videoLabel')}
    >
      {/* 영상 + 타이틀은 함께 확대·블러되며 흩어진다 */}
      <div className={`intro-stage ${isScattering ? 'is-scattering' : ''}`}>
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
          <div className="intro-title-slot z-[5] flex justify-center px-3">
            <span className={`intro-brand-title ${brandFont.variable}`}>
              <span aria-hidden="true" className="intro-brand-ornament intro-brand-ornament-top" />
              <span className="intro-brand-title-text">
                <span className="intro-brand-line">Destiny</span>
                <span className="intro-brand-line intro-brand-line-amp">&amp; Tarot</span>
              </span>
              <span aria-hidden="true" className="intro-brand-ornament intro-brand-ornament-bottom" />
            </span>
          </div>
        ) : null}
      </div>

      {/* 영상이 흩어질 때 바깥으로 날아가는 금빛 입자 */}
      {isScattering ? (
        <>
          <div className="intro-burst" aria-hidden="true" />
          <div className="intro-spark-field" aria-hidden="true">
            {SPARKS.map((spark) => (
              <span
                key={spark.id}
                className="intro-spark"
                style={
                  {
                    '--dx': spark.dx,
                    '--dy': spark.dy,
                    '--spark-delay': spark.delay,
                    '--spark-size': spark.size,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </>
      ) : null}

      <div
        className={`absolute top-4 right-4 z-10 flex items-center gap-2 transition-opacity duration-300 ${
          isScattering ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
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
