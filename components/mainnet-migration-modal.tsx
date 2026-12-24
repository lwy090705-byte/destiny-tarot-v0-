'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { useLanguage } from '@/lib/language-context'
import { useUser } from '@/lib/user-context'
import { usePiAuth } from '@/lib/pi-auth-context'
import { isPiNetShellPage } from '@/lib/pi-client'
import { useBackLayer } from '@/lib/back-nav'
import { daysUntilKst } from '@/lib/year-end-vote'
import {
  MAINNET_MIGRATION_URL,
  markMigrationModalDismissed,
  requestMainnetBonusIntent,
  sendMainnetBonusIntentBeacon,
  wasMigrationModalDismissed,
} from '@/lib/mainnet-bonus'

/** 외국어 카드 상단 히어로 배너(마법사). */
const HERO_IMAGE_SRC = '/images/mainnet-wizard-bg.jpg'

/**
 * D-day 자물쇠 티저 칩(행운 부적)의 공개일(KST) — 홈 연말 3연타 티저
 * (`components/year-end-teaser.tsx`)와 같은 날짜다. 날짜를 바꿀 때는 두 곳을 함께 고친다.
 * (2탄 전생 리포트는 2026-12-25 00:00 KST 공개와 함께 NEW 새 기능 줄로 승격했다.)
 */
const LUCKY_TALISMAN_OPEN = { year: 2026, month: 12, day: 31 }

type StarDot = { x: number; y: number; r: number; fill: string; o: number }
type Sparkle = { x: number; y: number; r: number; o: number }

/** 시드 고정 난수 — 서버/클라이언트 렌더가 같은 별자리를 그린다(하이드레이션 불일치 없음). */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 모달 뒤 별밭 — 시안 `stars.js` 와 같은 분포(70개 별 + 5개 반짝이). */
const BACKDROP_STARS: StarDot[] = (() => {
  const rnd = mulberry32(20261220)
  const out: StarDot[] = []
  for (let i = 0; i < 70; i++) {
    out.push({
      x: +(rnd() * 390).toFixed(1),
      y: +(rnd() * 844).toFixed(1),
      r: +(0.35 + rnd() * 1.05).toFixed(2),
      fill: rnd() > 0.72 ? '#ffe9a8' : '#dfe6ff',
      o: +(0.18 + rnd() * 0.5).toFixed(2),
    })
  }
  return out
})()

const BACKDROP_SPARKLES: Sparkle[] = (() => {
  const rnd = mulberry32(20261221)
  const out: Sparkle[] = []
  for (let s = 0; s < 5; s++) {
    out.push({
      x: +(24 + rnd() * 342).toFixed(1),
      y: +(30 + rnd() * 780).toFixed(1),
      r: +(2.2 + rnd() * 2.4).toFixed(2),
      o: +(0.35 + rnd() * 0.4).toFixed(2),
    })
  }
  return out
})()

/** 카드 안 별가루 — 카드 아래쪽 66% 영역에 옅게 뿌린다(시안 `.sky`). */
const CARD_DUST: StarDot[] = (() => {
  const rnd = mulberry32(777)
  const out: StarDot[] = []
  for (let i = 0; i < 42; i++) {
    out.push({
      x: +(rnd() * 100).toFixed(2),
      y: +(34 + rnd() * 66).toFixed(2),
      r: +(0.35 + rnd() * 0.85).toFixed(2),
      fill: rnd() > 0.65 ? '#ffe9a8' : '#e6e9ff',
      o: +(0.12 + rnd() * 0.34).toFixed(2),
    })
  }
  return out
})()

function sparklePath(x: number, y: number, r: number): string {
  const k = r * 0.28
  return `M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k} Z`
}

/** 새 기능 1줄의 금빛 스파클 아이콘(시안의 인라인 SVG 그대로). */
function SparkIcon() {
  return (
    <svg className="mm8-em-svg" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="mm8-spark-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.5" stopColor="#ffe066" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <path
        d="M13.6 0.8 Q15.01 8.19 22.4 9.6 Q15.01 11.01 13.6 18.4 Q12.19 11.01 4.8 9.6 Q12.19 8.19 13.6 0.8 Z"
        fill="url(#mm8-spark-gold)"
        stroke="#fff8dc"
        strokeWidth="0.5"
        strokeLinejoin="round"
      />
      <path
        d="M5.4 12.8 Q6.23 17.17 10.6 18.0 Q6.23 18.83 5.4 23.2 Q4.57 18.83 0.2 18.0 Q4.57 17.17 5.4 12.8 Z"
        fill="url(#mm8-spark-gold)"
      />
      <path
        d="M19.8 16.9 Q20.25 19.25 22.6 19.7 Q20.25 20.15 19.8 22.5 Q19.35 20.15 17.0 19.7 Q19.35 19.25 19.8 16.9 Z"
        fill="#fff3c4"
      />
    </svg>
  )
}

/** D-day 티저 칩 앞의 황금 자물쇠(시안의 인라인 SVG 그대로). */
function LockIcon() {
  return (
    <svg viewBox="0 0 12 14" fill="none" aria-hidden="true">
      <path d="M3 6V4.4a3 3 0 0 1 6 0V6" stroke="#ffe9a8" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="1.6" y="6" width="8.8" height="6.8" rx="1.8" fill="#f3d67f" stroke="#8a6a22" strokeWidth="0.6" />
      <circle cx="6" cy="9" r="1.1" fill="#5a3f08" />
      <path d="M6 9.7v1.6" stroke="#5a3f08" strokeWidth="1" strokeLinecap="round" />
    </svg>
  )
}

/**
 * 공개일까지 남은 일수(KST)를 `D-N` 으로. 당일은 `D-DAY`, 지난 뒤에는 짧은 공개 표시.
 */
function ddayText(target: { year: number; month: number; day: number }, openLabel: string): string {
  const days = daysUntilKst(target)
  if (days > 0) return `D-${days}`
  if (days === 0) return 'D-DAY'
  return openLabel
}

/**
 * 8위 App Studio 앱 셸(`isPiNetShellPage() === true`)에서만 자동으로 열리는
 * **정식 메인넷 신버전 안내 팝업 — v8 B안(깔끔 요약형)**.
 *
 * - 정식 메인넷(`destinytarot2286.pinet.com`·`www.destiny-tarot.kr`)에서는 절대 뜨지 않는다
 *   (`isPiNetShellPage()` 가 false).
 * - `X` 또는 `지금 화면에서 계속 이용하기` 를 누르면 sessionStorage 표식을 남겨
 *   같은 세션에서는 다시 열지 않는다.
 * - 황금 버튼은 이동 의사를 서버에 남기고(keepalive) 최상위 창을
 *   `https://destinytarot2286.pinet.com/?promo=mainnet100` 으로 넘긴다.
 *   (`?promo=mainnet100` 은 2286 유입을 `2286_popup` 으로 기록하는 표식 — v7 과 동일)
 *
 * 17개국어 모두 같은 카드 레이아웃을 코드로 그린다(한국어도 그림이 아닌 카드).
 * 시안: `mockup-popup-v8/b-ko.html` · `base.css` (390×844).
 */
export function MainnetMigrationModal() {
  const { language, t } = useLanguage()
  const { user } = useUser()
  const { piUser } = usePiAuth()
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)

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

  // 폰 뒤로가기 → 메인넷 이동 안내 팝업을 닫는다(앱 밖으로 나가지 않게).
  useBackLayer(open, dismiss)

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
  const labelCta = `${t('mm.cta')} ${t('mm.ctaOnce')}`
  const labelStay = t('mm.stay')
  /** 버튼 화살표 — 아랍어(오른쪽→왼쪽)는 반대 방향으로 그린다. */
  const arrow = language === 'ar' ? '←' : '→'

  const ddayTalisman = ddayText(LUCKY_TALISMAN_OPEN, t('mm.open'))

  return (
    <div
      className="mm8-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Destiny & Tarot — ${t('mm.badge')}`}
      data-testid="mainnet-migration-modal"
      data-lang={language}
    >
      <div className="mm8-backdrop" aria-hidden="true" />
      <div className="mm8-stars" aria-hidden="true">
        <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
          {BACKDROP_STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.fill} opacity={s.o} />
          ))}
          {BACKDROP_SPARKLES.map((p, i) => (
            <path key={`sp-${i}`} d={sparklePath(p.x, p.y, p.r)} fill="#ffe9a8" opacity={p.o} />
          ))}
        </svg>
      </div>

      <div className="mm8-card" data-testid="mainnet-migration-card">
        {/* 카드 안 별가루 */}
        <div className="mm8-sky" aria-hidden="true">
          {CARD_DUST.map((s, i) => (
            <span
              key={i}
              className="mm8-dust"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: `${(s.r * 2).toFixed(2)}px`,
                height: `${(s.r * 2).toFixed(2)}px`,
                background: s.fill,
                opacity: s.o,
              }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label={labelClose}
          data-testid="mainnet-migration-card-close"
          className="mm8-close"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </button>

        <div className="mm8-hero">
          <Image
            src={HERO_IMAGE_SRC}
            alt=""
            fill
            priority
            sizes="(max-width: 480px) 366px, 366px"
            className="mm8-hero-img"
          />
          <div className="mm8-hero-fade" aria-hidden="true" />
          <div className="mm8-badge">
            <span className="mm8-badge-sp" aria-hidden="true">
              ✦
            </span>{' '}
            {t('mm.badge')}{' '}
            <span className="mm8-badge-sp" aria-hidden="true">
              ✦
            </span>
          </div>
        </div>

        <div className="mm8-body">
          <div className="mm8-head" role="heading" aria-level={2}>
            <span className="mm8-h1">{t('mm.title1')}</span>
            <span className="mm8-h2">
              {t('mm.title2')} <span className="mm8-emph mm8-gold">{t('mm.titleEmph')}</span>
            </span>
          </div>
          <p className="mm8-lead">{t('mm.subtitle')}</p>

          <div className="mm8-rows">
            <div className="mm8-row" data-testid="mainnet-migration-feature-zodiac">
              <SparkIcon />
              <span className="mm8-row-tx">{t('mm.f1')}</span>
              <span className="mm8-new">NEW</span>
            </div>
            <div className="mm8-row" data-testid="mainnet-migration-feature-pastlife">
              <span className="mm8-em" aria-hidden="true">
                📜
              </span>
              <span className="mm8-row-tx">{t('mm.dday1')}</span>
              <span className="mm8-new">NEW</span>
            </div>
            <div className="mm8-row" data-testid="mainnet-migration-feature-tarot">
              <span className="mm8-em" aria-hidden="true">
                🔮
              </span>
              <span className="mm8-row-tx">{t('mm.f2')}</span>
              <span className="mm8-new">NEW</span>
            </div>
          </div>

          <div className="mm8-ddays">
            <div className="mm8-dday" data-testid="mainnet-migration-dday-talisman">
              <LockIcon />
              <span className="mm8-dday-tx">{t('mm.dday2')}</span>
              <b>{ddayTalisman}</b>
            </div>
          </div>

          {/* v7 크림 골드 해커톤 즐겨찾기 배너 — 반짝임(mm-banner-*)은 기존 스타일을 그대로 쓴다. */}
          <div className="mm8-hack mm-banner-frame" data-testid="mainnet-migration-hack-banner">
            <span aria-hidden="true" className="mm-banner-sheen mm-banner-sheen-a" />
            <span aria-hidden="true" className="mm-banner-sheen mm-banner-sheen-b" />
            <span aria-hidden="true" className="mm-spark mm-spark-1">
              ✦
            </span>
            <span aria-hidden="true" className="mm-spark mm-spark-2">
              ✦
            </span>
            <span aria-hidden="true" className="mm-spark mm-spark-3">
              ✦
            </span>
            <span aria-hidden="true" className="mm-spark mm-spark-4">
              ✦
            </span>
            <span className="mm8-hack-l1">{t('mm.b3t')}</span>
            <span className="mm8-hack-l2">{t('mm.b3s')}</span>
          </div>

          <button
            type="button"
            onClick={goToMainnet}
            disabled={leaving}
            data-testid="mainnet-migration-card-cta"
            aria-label={labelCta}
            className="mm8-cta"
          >
            <span className="mm8-cta-tx">
              {t('mm.cta')}{' '}
              <span className="mm8-cta-once">{t('mm.ctaOnce')}</span>
            </span>
            <span className="mm8-cta-ar" aria-hidden="true">
              {arrow}
            </span>
          </button>

          <p className="mm8-keep" data-testid="mainnet-migration-keep-safe">
            {t('mm.keepSafe')}
          </p>

          <button
            type="button"
            onClick={dismiss}
            data-testid="mainnet-migration-card-stay"
            aria-label={labelStay}
            className="mm8-stay"
          >
            <svg className="mm8-cal" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3.5" y="5" width="17" height="15" rx="3" stroke="#f3d98a" strokeWidth="1.8" />
              <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" stroke="#f3d98a" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span className="mm8-stay-tx">{labelStay}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
