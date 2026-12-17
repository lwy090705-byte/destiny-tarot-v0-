'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { useLanguage } from '@/lib/language-context'
import { useUser } from '@/lib/user-context'
import { usePiAuth } from '@/lib/pi-auth-context'
import { isPiNetShellPage } from '@/lib/pi-client'
import {
  MAINNET_MIGRATION_URL,
  markMigrationModalDismissed,
  requestMainnetBonusIntent,
  sendMainnetBonusIntentBeacon,
  wasMigrationModalDismissed,
} from '@/lib/mainnet-bonus'

/** 한국어 완성본 이미지(1162×1353 원본을 1000×1164로 압축). */
const KO_IMAGE_SRC = '/images/mainnet-migration-ko.jpg'
/** 외국어 카드 상단 히어로 배너. */
const HERO_IMAGE_SRC = '/images/mainnet-wizard-bg.jpg'
/** 이미지 가로/세로 비율 — 좌표(%)가 그림과 어긋나지 않게 이 비율로만 그린다. */
const KO_ASPECT_RATIO = 1000 / 1164

/**
 * 한국어 완성본 v7 그림 안의 **해커톤 즐겨찾기(크림색) 배너** 영역(%%, 1162×1353 기준 실측).
 *
 * 그 자리에만 `pointer-events-none` 반짝임 오버레이를 얹는다 — 그림이 바뀌어도
 * 좌표는 그림 비율이라 어떤 화면 폭에서도 배너 위에 정확히 겹친다.
 */
const KO_BANNER_OVERLAY = {
  left: '24.96%',
  top: '57.50%',
  width: '62.48%',
  height: '15.52%',
  borderRadius: 'clamp(5px, 2.1vw, 9px)',
} as const

/**
 * 한국어 완성본 이미지 위의 **투명 버튼 좌표(%)**.
 *
 * 좌표는 그림에서 실제로 그려진 버튼 영역을 픽셀로 재서 백분율로 옮긴 값이다
 * (원본 1162×1353: X 1043~1162 / 5~129, 황금 버튼 130~1060 / 1028~1150,
 *  계속 이용하기 220~1035 / 1192~1272). 컨테이너가 같은 비율로 줄어들기 때문에
 * 어떤 화면 폭에서도 그림과 겹친다.
 */
const KO_HOTSPOTS = {
  close: { left: '89.76%', top: '0.37%', width: '10.24%', height: '9.16%' },
  cta: { left: '11.19%', top: '75.98%', width: '80.03%', height: '9.02%' },
  stay: { left: '18.93%', top: '88.10%', width: '70.14%', height: '5.91%' },
} as const

/**
 * 8위 App Studio 앱 셸(`isPiNetShellPage() === true`)에서만 자동으로 열리는
 * **정식 메인넷 신버전 안내 팝업**.
 *
 * - 정식 메인넷(`destinytarot2286.pinet.com`·`www.destiny-tarot.kr`)에서는 절대 뜨지 않는다
 *   (`isPiNetShellPage()` 가 false).
 * - `X` 또는 `지금 화면에서 계속 이용하기` 를 누르면 sessionStorage 표식을 남겨
 *   같은 세션에서는 다시 열지 않는다.
 * - 황금 버튼은 이동 의사를 서버에 남기고(keepalive) 최상위 창을
 *   `https://destinytarot2286.pinet.com/?promo=mainnet100` 으로 넘긴다.
 */
export function MainnetMigrationModal() {
  const { language, t } = useLanguage()
  const { user } = useUser()
  const { piUser } = usePiAuth()
  const [open, setOpen] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const isKorean = language === 'ko'
  const useImageLayout = isKorean && !imageFailed

  // 셸 안에서만, 세션당 한 번.
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!isPiNetShellPage()) return
    if (wasMigrationModalDismissed()) return
    // 첫 페인트 뒤에 띄운다(셸 첫 화면이 팝업 때문에 멈추지 않게).
    const timer = window.setTimeout(() => setOpen(true), 120)
    return () => window.clearTimeout(timer)
  }, [])

  const dismiss = useCallback(() => {
    markMigrationModalDismissed()
    setOpen(false)
  }, [])

  // ESC 로도 닫힌다.
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, dismiss])

  const goToMainnet = useCallback(() => {
    if (leaving) return
    setLeaving(true)
    markMigrationModalDismissed()

    const url = MAINNET_MIGRATION_URL
    let navigated = false
    const navigate = () => {
      if (navigated) return
      navigated = true
      const fallback = () => {
        try {
          window.location.href = url
        } catch {
          /* ignore */
        }
      }
      // 최상위 창으로 넘긴다 — 셸 iframe 안에서는 그 창에서만 인증·결제가 된다.
      try {
        if (window.top) {
          window.top.location.href = url
          return
        }
      } catch {
        /* cross-origin 등으로 막히면 아래 수단 */
      }
      try {
        const opened = window.open(url, '_top')
        if (opened) return
      } catch {
        /* ignore */
      }
      fallback()
    }

    // 이동 의사를 먼저 남긴다 — `sendBeacon` 이 화면을 넘겨도 브라우저가 마저 보낸다.
    // (beacon 을 못 쓰는 환경이면 fetch + keepalive 로 대신한다.)
    const intentSent = sendMainnetBonusIntentBeacon({
      nickname: user?.nickname ?? '',
      piUid: piUser?.uid ?? null,
      source: 'shell-cta',
    })
    if (!intentSent) {
      void requestMainnetBonusIntent({
        nickname: user?.nickname ?? '',
        piUid: piUser?.uid ?? null,
        source: 'shell-cta',
      })
    }

    // 최상위 이동은 **클릭 제스처 안에서 바로** 한다. 크로스오리진 iframe 이 top 을
    // 넘길 때는 사용자 제스처가 살아 있어야 브라우저가 막고, 120ms 만 늦춰도 막혔다
    // (2026-12-17 실측: 제스처 없는·지연된 `top.location` 대입은 조용히 무시된다).
    // 의사 기록은 beacon 이 알아서 들고 가므로 여기서 기다리지 않는다.
    navigate()
  }, [leaving, piUser?.uid, user?.nickname])

  if (!open) return null

  const labelClose = t('mm.close')
  const labelCta = t('mm.cta')
  const labelStay = t('mm.stay')

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={useImageLayout ? labelCta : `Destiny & Tarot — ${t('mm.badge')}`}
      data-testid="mainnet-migration-modal"
    >
      {useImageLayout ? (
        <div
          className="relative w-full max-w-[440px]"
          style={{
            aspectRatio: `${KO_ASPECT_RATIO}`,
            width: `min(440px, 94vw, calc(88dvh * ${KO_ASPECT_RATIO}))`,
          }}
        >
          <Image
            src={KO_IMAGE_SRC}
            alt={`${t('mm.badge')} — ${labelCta}`}
            fill
            priority
            sizes="(max-width: 480px) 94vw, 440px"
            className="rounded-2xl object-contain shadow-[0_0_50px_rgba(251,191,36,0.35)]"
            onError={() => setImageFailed(true)}
          />
          {/*
            해커톤 즐겨찾기 배너 위의 반짝임 — 강한 황금 네온 테두리 맥박,
            진한 금빛 + 백색 코어 이중 대각선 빛줄기, 모서리 별빛(✦).
            `pointer-events-none` 이라 아래 투명 버튼 클릭을 가로막지 않는다.
          */}
          <div
            aria-hidden="true"
            data-testid="mainnet-migration-banner-glow"
            className="mm-banner-frame pointer-events-none absolute overflow-hidden"
            style={KO_BANNER_OVERLAY}
          >
            <span className="mm-banner-sheen mm-banner-sheen-a" />
            <span className="mm-banner-sheen mm-banner-sheen-b" />
            <span className="mm-spark mm-spark-1">✦</span>
            <span className="mm-spark mm-spark-2">✦</span>
            <span className="mm-spark mm-spark-3">✦</span>
            <span className="mm-spark mm-spark-4">✦</span>
          </div>
          {/* 보이는 그림과 똑같은 자리에 놓이는 투명 버튼 3개 */}
          <button
            type="button"
            onClick={dismiss}
            aria-label={labelClose}
            data-testid="mainnet-migration-close"
            data-hotspot="close"
            className="absolute rounded-full bg-transparent transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            style={KO_HOTSPOTS.close}
          />
          <button
            type="button"
            onClick={goToMainnet}
            aria-label={labelCta}
            data-testid="mainnet-migration-cta"
            data-hotspot="cta"
            className="absolute rounded-full bg-transparent transition active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
            style={KO_HOTSPOTS.cta}
          />
          <button
            type="button"
            onClick={dismiss}
            aria-label={labelStay}
            data-testid="mainnet-migration-stay"
            data-hotspot="stay"
            className="absolute rounded-full bg-transparent transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            style={KO_HOTSPOTS.stay}
          />
        </div>
      ) : (
        <MigrationCard
          onClose={dismiss}
          onMove={goToMainnet}
          t={t}
          leaving={leaving}
          labelClose={labelClose}
          labelCta={labelCta}
          labelStay={labelStay}
          arrow={language === 'ar' ? '←' : '→'}
        />
      )}
    </div>
  )
}

/**
 * 외국어(16개국어) 카드형 팝업 — 그림 없이 번역 문구로 그린다.
 * 긴 언어(독일어·포르투갈어·러시아어·아랍어)에서도 넘치지 않도록
 * 제목·본문은 clamp 글자 크기, `break-words`, 줄바꿈 허용으로 받친다.
 */
function MigrationCard({
  onClose,
  onMove,
  t,
  leaving,
  labelClose,
  labelCta,
  labelStay,
  arrow,
}: {
  onClose: () => void
  onMove: () => void
  t: (key: string) => string
  leaving: boolean
  labelClose: string
  labelCta: string
  labelStay: string
  /** 버튼 화살표 — 아랍어(오른쪽→왼쪽)는 반대 방향으로 그린다. */
  arrow: string
}) {
  return (
    <div
      className="relative max-h-[92dvh] w-full max-w-[420px] overflow-y-auto overscroll-contain rounded-[26px] border-2 border-amber-300/80 bg-gradient-to-b from-[#201149] via-[#2a1559] to-[#12082e] shadow-[0_0_50px_rgba(251,191,36,0.35)]"
      data-testid="mainnet-migration-card"
    >
      {/* 이중 골드 테두리 */}
      <div className="pointer-events-none absolute inset-[5px] rounded-[21px] border border-amber-200/35" />

      <button
        type="button"
        onClick={onClose}
        aria-label={labelClose}
        data-testid="mainnet-migration-card-close"
        className="absolute right-2.5 top-2.5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/70 bg-[#0d0620]/80 text-amber-200 transition hover:bg-[#1b0f3b] active:scale-95"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          <path
            d="M6 6l12 12M18 6L6 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* 히어로 배너 */}
      <div className="relative h-[132px] w-full overflow-hidden rounded-t-[24px] sm:h-[150px]">
        <Image
          src={HERO_IMAGE_SRC}
          alt=""
          fill
          priority
          sizes="(max-width: 480px) 100vw, 420px"
          className="object-cover object-[50%_18%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#160a34]/25 via-[#1b0e3f]/55 to-[#201149]" />
        <span className="absolute bottom-2 left-1/2 max-w-[92%] -translate-x-1/2 whitespace-nowrap rounded-full border border-amber-300/70 bg-[#150a33]/85 px-3 py-1 text-center text-[10.5px] font-semibold tracking-tight text-amber-200 shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
          {t('mm.badge')}
        </span>
      </div>

      <div className="relative z-10 px-4 pb-4 pt-3">
        <h2 className="text-center font-extrabold leading-tight tracking-tight text-white [text-wrap:balance]">
          <span className="block text-[clamp(15px,4.2vw,18px)] text-amber-100/95">
            {t('mm.title1')}
          </span>
          <span className="block text-[clamp(15px,4.2vw,18px)] text-amber-100/95">
            {t('mm.title2')}{' '}
            <span className="bg-gradient-to-b from-[#fff3c4] via-[#fbbf24] to-[#d97706] bg-clip-text text-[clamp(19px,5.4vw,24px)] text-transparent">
              {t('mm.titleEmph')}
            </span>
          </span>
        </h2>

        <p className="mx-auto mt-2 max-w-[95%] text-center text-[clamp(11px,3vw,12.5px)] leading-snug text-violet-100/80 break-words">
          {t('mm.subtitle')}
        </p>

        <ul className="mt-3.5 space-y-2">
          {[{ icon: '▶️', title: 'mm.b2t', sub: 'mm.b2s' }].map((row) => (
            <li
              key={row.title}
              className="flex items-start gap-2.5 rounded-xl border border-amber-300/25 bg-white/[0.045] px-2.5 py-2"
            >
              <span aria-hidden="true" className="mt-[1px] text-[15px] leading-none">
                {row.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[clamp(11.5px,3.1vw,13px)] font-bold leading-snug text-amber-100 break-words">
                  {t(row.title)}
                </span>
                <span className="mt-0.5 block text-[clamp(10.5px,2.8vw,11.5px)] leading-snug text-violet-100/75 break-words">
                  {t(row.sub)}
                </span>
              </span>
            </li>
          ))}
        </ul>

        {/*
          해커톤 즐겨찾기 안내 — 한국어 v7 그림의 크림색 배너와 같은 모양·같은 반짝임.
          (첫 줄 `+100P 보너스 지급` 안내 행은 그림과 같이 뺐고, 보너스는 아래 이동 버튼에 붙였다.)
        */}
        <div
          data-testid="mainnet-migration-hack-banner"
          className="mm-banner-frame relative mt-2.5 overflow-hidden rounded-xl bg-[linear-gradient(180deg,#fffdf3_0%,#fdf3d0_55%,#f7e4b0_100%)] px-2.5 py-2 text-center"
        >
          <span aria-hidden="true" className="mm-banner-sheen mm-banner-sheen-a" />
          <span aria-hidden="true" className="mm-banner-sheen mm-banner-sheen-b" />
          <span aria-hidden="true" className="mm-spark mm-spark-1">✦</span>
          <span aria-hidden="true" className="mm-spark mm-spark-2">✦</span>
          <span aria-hidden="true" className="mm-spark mm-spark-3">✦</span>
          <span aria-hidden="true" className="mm-spark mm-spark-4">✦</span>
          <span className="relative z-10 block text-[clamp(12px,3.4vw,14px)] font-extrabold leading-tight tracking-tight text-[#241505] break-words">
            {t('mm.b3t')}
          </span>
          <span className="relative z-10 mt-0.5 block text-[clamp(12.5px,3.6vw,15px)] font-extrabold leading-tight tracking-tight text-[#b91c1c] break-words">
            {t('mm.b3s')}
          </span>
        </div>

        <button
          type="button"
          onClick={onMove}
          disabled={leaving}
          data-testid="mainnet-migration-card-cta"
          className="mt-4 w-full rounded-full border-2 border-amber-200/90 bg-gradient-to-b from-[#ffe9a3] via-[#f7b733] to-[#d97706] px-3 py-3 text-center text-[clamp(13px,3.5vw,15px)] font-extrabold leading-tight text-[#2a1502] shadow-[0_6px_24px_rgba(251,191,36,0.45)] transition active:scale-[0.99] disabled:opacity-80 break-words"
        >
          {labelCta} {arrow}
        </button>

        <button
          type="button"
          onClick={onClose}
          data-testid="mainnet-migration-card-stay"
          className="mt-2 w-full rounded-full border border-amber-200/45 bg-[#0e0624]/70 px-3 py-2.5 text-center text-[clamp(11.5px,3.1vw,13px)] font-semibold leading-snug text-amber-100/90 transition hover:bg-[#1a0f3c] active:scale-[0.99] break-words"
        >
          {labelStay}
        </button>
      </div>
    </div>
  )
}
