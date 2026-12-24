'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { useLanguage } from '@/lib/language-context'
import { useUser } from '@/lib/user-context'
import { usePiAuth } from '@/lib/pi-auth-context'
import { useBackLayer } from '@/lib/back-nav'
import { daysUntilKst } from '@/lib/year-end-vote'
import {
  OPEN_MIGRATION_MODAL_EVENT,
  consumePendingMigrationModalOpen,
  isLegacyAppStudioShell,
} from '@/lib/legacy-shell'
import {
  MAINNET_MIGRATION_URL,
  markMigrationModalDismissed,
  requestMainnetBonusIntent,
  sendMainnetBonusIntentBeacon,
  wasMigrationModalDismissed,
} from '@/lib/mainnet-bonus'

/**
 * v9(사용자 레퍼런스 시안) — 카드 상단 마법사 히어로 아트.
 * 레퍼런스 이미지의 상단(배지·문구 위)만 잘라낸 것으로 글자는 들어 있지 않다
 * (17개국어 문구는 모두 아래 코드가 그린다). 상단 금빛 테두리·모서리 장식과
 * 닫기 원은 그림에 함께 들어 있고, 닫기 버튼은 그 자리 위에 실제 버튼을 덮어 놓는다.
 */
const HERO_IMAGE_SRC = '/images/mm9-wizard-hero.jpg'

/**
 * 새 기능 2줄의 아이콘 — 레퍼런스에서 잘라낸 투명 PNG(별·두루마리).
 * (2026-12-25: 타로는 구버전 셸에서도 그대로 열려 있어 팝업의 새 기능 줄에서 뺐다 —
 *  팝업은 구버전에서 실제로 잠겨 있는 별자리 × 오행 · 전생 리포트 두 줄만 보여 준다.)
 */
const FEATURE_ICONS = {
  zodiac: { src: '/images/mm9-ic-zodiac.png', w: 108, h: 68 },
  pastlife: { src: '/images/mm9-ic-pastlife.png', w: 106, h: 68 },
} as const

/** 카드 아래 좌/우 모서리의 금빛 덩굴 장식 — 레퍼런스 하단 모서리에서 잘라낸 투명 PNG. */
const CORNER_IMAGE = { src: '/images/mm9-corner-bl.png', w: 198, h: 200 } as const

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
      o: +(0.38 + rnd() * 0.4).toFixed(2),
    })
  }
  return out
})()

/** 카드 안 별가루 — 카드 아래쪽 70% 영역에 옅게 뿌린다. */
const CARD_DUST: StarDot[] = (() => {
  const rnd = mulberry32(777)
  const out: StarDot[] = []
  for (let i = 0; i < 42; i++) {
    out.push({
      x: +(rnd() * 100).toFixed(2),
      y: +(30 + rnd() * 70).toFixed(2),
      r: +(0.35 + rnd() * 0.9).toFixed(2),
      fill: rnd() > 0.65 ? '#ffe9a8' : '#e9e6ff',
      o: +(0.14 + rnd() * 0.38).toFixed(2),
    })
  }
  return out
})()

function sparklePath(x: number, y: number, r: number): string {
  const k = r * 0.28
  return `M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k} Z`
}

/** 제목 좌우의 황금 월계관 가지 — 레퍼런스의 잎사귀 월계관을 코드 SVG 로 그린다. */
const LAUREL_STEM = 'M31 3 C11 14 4 38 14 56 C19 64 25 69 32 71'
const LAUREL_POINTS: Array<[number, number]> = [
  [29.5, 6],
  [20.5, 12],
  [14.5, 21],
  [12.5, 31],
  [13.5, 42],
  [17.5, 52],
  [24, 61],
  [31, 67],
]
const LAUREL_LEAVES = LAUREL_POINTS.map(([x, y], i) => {
  const prev = LAUREL_POINTS[Math.max(0, i - 1)]
  const next = LAUREL_POINTS[Math.min(LAUREL_POINTS.length - 1, i + 1)]
  // 가지 끝(위) 쪽을 향하는 접선 각도
  const ang = Math.atan2(prev[1] - next[1], prev[0] - next[0]) * (180 / Math.PI)
  const s = 0.78 + Math.sin((i / (LAUREL_POINTS.length - 1)) * Math.PI) * 0.32
  return { x, y, a1: ang + 34, a2: ang - 34, s }
})

function LaurelBranch({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className={`mm8-laurel${flip ? ' mm8-laurel-r' : ''}`}
      viewBox="0 0 44 76"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mm9-laurel-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6c9" />
          <stop offset="0.45" stopColor="#ffd65a" />
          <stop offset="1" stopColor="#d98a12" />
        </linearGradient>
        <linearGradient id="mm9-laurel-stem" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0b0" />
          <stop offset="1" stopColor="#c57d0c" />
        </linearGradient>
      </defs>
      <path d={LAUREL_STEM} stroke="url(#mm9-laurel-stem)" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      {LAUREL_LEAVES.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) scale(${l.s})`}>
          {/* 바깥쪽 잎 */}
          <path
            d="M0 0 C4.2 -4.6 11.5 -4.2 15.5 0 C11.5 4.2 4.2 4.6 0 0 Z"
            fill="url(#mm9-laurel-gold)"
            stroke="#8a5c12"
            strokeWidth="0.45"
            transform={`rotate(${l.a1.toFixed(1)})`}
          />
          {/* 안쪽 잎 */}
          <path
            d="M0 0 C3.6 -3.9 9.8 -3.6 13.2 0 C9.8 3.6 3.6 3.9 0 0 Z"
            fill="url(#mm9-laurel-gold)"
            stroke="#8a5c12"
            strokeWidth="0.45"
            opacity="0.92"
            transform={`rotate(${l.a2.toFixed(1)})`}
          />
        </g>
      ))}
      {/* 끝잎 */}
      <path
        d="M31 5.4 C33.5 1.4 38.5 0.4 42 0.8 C39.6 4.2 36.4 6.4 31 5.4 Z"
        fill="url(#mm9-laurel-gold)"
        stroke="#8a5c12"
        strokeWidth="0.45"
        transform="translate(-1.5 -0.6)"
      />
    </svg>
  )
}

/** 부제목 좌우의 가는 금빛 덩굴 꾸밈선. */
function LeadOrnament({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className={`mm8-lead-orn${flip ? ' mm8-lead-orn-r' : ''}`}
      viewBox="0 0 46 12"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mm9-orn-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffd65a" stopOpacity="0.15" />
          <stop offset="0.55" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#ffd65a" />
        </linearGradient>
      </defs>
      <path
        d="M2 6 C11 6 16 2.2 21 2.2 C25.4 2.2 25.4 9.6 20.8 9.6 C17.8 9.6 17 6.6 19.6 5.4"
        fill="none"
        stroke="url(#mm9-orn-gold)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M26 6 H43" stroke="url(#mm9-orn-gold)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="24.4" cy="6" r="1.7" fill="#ffe9a8" />
    </svg>
  )
}

/** D-day 티저 칩 앞의 황금 자물쇠. */
function LockIcon() {
  return (
    <svg className="mm8-lock" viewBox="0 0 12 14" fill="none" aria-hidden="true">
      <path d="M3 6V4.4a3 3 0 0 1 6 0V6" stroke="#ffe9a8" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="1.6" y="6" width="8.8" height="6.8" rx="1.8" fill="#f3d67f" stroke="#8a6a22" strokeWidth="0.6" />
      <circle cx="6" cy="9" r="1.1" fill="#5a3f08" />
      <path d="M6 9.7v1.6" stroke="#5a3f08" strokeWidth="1" strokeLinecap="round" />
    </svg>
  )
}

/** 지금 화면에서 계속 이용하기 버튼의 모니터 아이콘. */
function MonitorIcon() {
  return (
    <svg className="mm8-mon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="12" rx="2.2" stroke="#efe4ff" strokeWidth="1.8" />
      <path d="M9 20h6M12 16.6V20" stroke="#efe4ff" strokeWidth="1.8" strokeLinecap="round" />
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
 * 구버전 8위 App Studio 앱 셸(`isLegacyAppStudioShell() === true`)에서만 자동으로 열리는
 * **정식 메인넷 신버전 안내 팝업 — v9(레퍼런스 시안)**.
 *
 * - 정식 메인넷(`destinytarot2286.pinet.com`·`www.destiny-tarot.kr`)과 Play Store 웹에서는
 *   절대 뜨지 않는다(`isLegacyAppStudioShell()` 이 false).
 * - iframe 안의 셸(7161 pinet · vusercontent)뿐 아니라, 최상위 창으로 넘어온
 *   `?from=appstudio` · `?shell=1` 흐름도 구버전 셸로 본다.
 * - `X` 또는 `지금 화면에서 계속 이용하기` 를 누르면 sessionStorage 표식을 남겨
 *   같은 세션에서는 자동으로 다시 열지 않는다.
 * - 다만 구버전 셸에서 잠긴 카드(`전생 리포트` · `별자리 × 오행`)를 누르면
 *   `dt:open-migration-modal` 이벤트(`openMigrationModal()`)로 **닫음 표식과 무관하게 다시 열린다**.
 * - 황금 버튼은 이동 의사를 서버에 남기고(beacon/keepalive) 최상위 창을
 *   `https://destinytarot2286.pinet.com/?promo=mainnet100` 으로 넘긴다.
 *   (`?promo=mainnet100` 은 2286 유입을 `2286_popup` 으로 기록하는 표식 — v7 과 동일)
 *
 * 17개국어 모두 같은 카드 레이아웃을 코드로 그린다(한국어도 그림이 아닌 카드).
 * 그림에는 글자가 없다 — 이미지: `public/images/mm9-*`.
 */
export function MainnetMigrationModal() {
  const { language, t } = useLanguage()
  const { user } = useUser()
  const { piUser } = usePiAuth()
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)

  // 구버전(7161) 셸 안에서만, 세션당 한 번.
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!isLegacyAppStudioShell()) return
    if (wasMigrationModalDismissed()) return
    // 첫 페인트 뒤에 띄운다(셸 첫 화면이 팝업 때문에 멈추지 않게).
    const timer = window.setTimeout(() => setOpen(true), 120)
    return () => window.clearTimeout(timer)
  }, [])

  // 잠긴 카드를 누르면 닫음 표식과 무관하게 mm9 를 다시 연다 — `openMigrationModal()` 신호.
  useEffect(() => {
    const onForceOpen = () => {
      consumePendingMigrationModalOpen()
      setLeaving(false)
      setOpen(true)
    }
    window.addEventListener(OPEN_MIGRATION_MODAL_EVENT, onForceOpen)
    // 팝업이 아직 마운트되기 전에 눌린 신호가 있으면 여기서 받는다.
    if (consumePendingMigrationModalOpen()) setOpen(true)
    return () => window.removeEventListener(OPEN_MIGRATION_MODAL_EVENT, onForceOpen)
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

        {/* 아래 좌/우 모서리 금빛 덩굴 장식 (레퍼런스에서 잘라낸 장식 — 클릭을 가로막지 않는다) */}
        <Image
          src={CORNER_IMAGE.src}
          alt=""
          width={CORNER_IMAGE.w}
          height={CORNER_IMAGE.h}
          className="mm8-corner mm8-corner-l"
          aria-hidden="true"
        />
        <Image
          src={CORNER_IMAGE.src}
          alt=""
          width={CORNER_IMAGE.w}
          height={CORNER_IMAGE.h}
          className="mm8-corner mm8-corner-r"
          aria-hidden="true"
        />

        <div className="mm8-hero">
          <div className="mm8-hero-clip">
            <Image
              src={HERO_IMAGE_SRC}
              alt=""
              fill
              priority
              sizes="(max-width: 480px) 366px, 366px"
              className="mm8-hero-img"
            />
            <div className="mm8-hero-fade" aria-hidden="true" />
          </div>

          <div className="mm8-badge">
            <span className="mm8-badge-sp mm8-badge-sp-l" aria-hidden="true">
              ✦
            </span>
            <span className="mm8-badge-tx">{t('mm.badge')}</span>
            <span className="mm8-badge-sp mm8-badge-sp-r" aria-hidden="true">
              ✦
            </span>
          </div>

          {/* 레퍼런스 그림의 닫기 원 바로 위를 덮는 실제 닫기 버튼 */}
          <button
            type="button"
            onClick={dismiss}
            aria-label={labelClose}
            data-testid="mainnet-migration-card-close"
            className="mm8-close"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mm8-body">
          <div className="mm8-head">
            <LaurelBranch />
            <LaurelBranch flip />
            <div className="mm8-head-tx" role="heading" aria-level={2}>
              <span className="mm8-h1">{t('mm.title1')}</span>
              <span className="mm8-h2">
                {t('mm.title2')} <span className="mm8-emph mm8-gold">{t('mm.titleEmph')}</span>
              </span>
            </div>
          </div>

          <p className="mm8-lead">
            <LeadOrnament />
            <span className="mm8-lead-tx">{t('mm.subtitle')}</span>
            <LeadOrnament flip />
          </p>

          <div className="mm8-rows">
            <div className="mm8-row" data-testid="mainnet-migration-feature-zodiac">
              <Image
                src={FEATURE_ICONS.zodiac.src}
                alt=""
                width={FEATURE_ICONS.zodiac.w}
                height={FEATURE_ICONS.zodiac.h}
                className="mm8-row-ic"
                aria-hidden="true"
              />
              <span className="mm8-row-tx">{t('mm.f1')}</span>
              <span className="mm8-new">NEW</span>
            </div>
            <div className="mm8-row" data-testid="mainnet-migration-feature-pastlife">
              <Image
                src={FEATURE_ICONS.pastlife.src}
                alt=""
                width={FEATURE_ICONS.pastlife.w}
                height={FEATURE_ICONS.pastlife.h}
                className="mm8-row-ic"
                aria-hidden="true"
              />
              <span className="mm8-row-tx">{t('mm.dday1')}</span>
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

          {/* 해커톤 즐겨찾기 배너 — 깊은 보라 바탕 + 금빛 테두리, 글자를 가리지 않는 은은한 테두리 맥박 */}
          <div className="mm8-hack" data-testid="mainnet-migration-hack-banner">
            <span aria-hidden="true" className="mm8-hack-tr">
              🏆
            </span>
            <span aria-hidden="true" className="mm8-hack-st">
              ⭐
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
            <span className="mm8-cta-gift" aria-hidden="true">
              🎁
            </span>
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
            <MonitorIcon />
            <span className="mm8-stay-tx" data-testid="mainnet-migration-stay">
              {labelStay}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
