'use client'

/**
 * v4.0 본진 홈 — ‘✦ 프리미엄’ 박스 (Play 판 8733bc5 홈 구조 이식 · 2027-01-01 공개).
 *
 * 구성
 *  - 정사각 풀블리드 카드 4장(2×2)
 *      1행: 전생 리포트(`08-pastlife.webp`, 10P) | 길일 캘린더(`09-calendar.webp`, 무료)
 *      2행: 손금 풀이(`10-palm.webp`, 무료)     | AI 관상(`11-face.webp`, 무료)
 *  - 하단 가로 배너: 2027 맞춤 행운 부적(`12-talisman.webp`)
 *      Pi Browser 에서는 Pi(일반 5 Pi · 스페셜 10 Pi), 일반 웹에서는 포인트(일반 50P · 스페셜 100P).
 *
 * 본진 규칙
 *  - 가격·무료 표기는 Play 판(20P/20P/30P/30P)을 복사하지 않고 Pi 본진 실제 코드와 맞춘다
 *    (별자리×오행 10P · 전생 리포트 10P · 길일 캘린더/손금 풀이/AI 관상 무료 · 부적 5·10 Pi / 50P·100P).
 *  - AI 관상: 정상 모드에서는 `<Link href="/face-reading">` 으로 이동,
 *    구버전(7161) 셸(`legacyLocked`)에서는 이동을 막고 `LegacyLockCard` + mm9 팝업만 연다.
 *  - 구버전(7161) 셸에서는 5종 카드 전부에 `🔒 신버전 전용` 배지를 띄운다.
 *  - 문구는 17개국어 기존 검증 키를 그대로 쓴다
 *    (category.pastlife/calendar/palm/face · category.desc.* · talisman.title/entrySubtitle ·
 *     palm.free · category.free.face · home.v4.free · legacyLock.badge).
 */

import Link from 'next/link'
import { useEffect, useState, type CSSProperties } from 'react'
import { useLanguage } from '@/lib/language-context'
import { isPiBrowserEnvironment } from '@/lib/pi-browser'

export type HomeV4CardId = 'pastlife' | 'calendar' | 'palm' | 'face' | 'talisman'

interface HomeV4FeatureCardsProps {
  /** 카드를 눌렀을 때 — 일반 카테고리처럼 홈 아래 영역을 연다. (face 잠금 시 잠금 안내 카드) */
  onSelect: (id: HomeV4CardId) => void
  /** 구버전(8위 App Studio · 7161) 셸 — 5종 전부 `🔒 신버전 전용` 잠금 표시 */
  legacyLocked?: boolean
}

type SquareCardId = 'pastlife' | 'calendar' | 'palm' | 'face'

/**
 * 정사각 카드 4장(2×2) — `운세·타로` 카테고리 카드와 같은 1:1 풀블리드 카드.
 * `price` 는 본진 포인트 가격, `freeKey` 는 무료 배지에 쓸 17개국어 키(기존 검증 키).
 */
const SQUARE_CARDS: {
  id: SquareCardId
  image: string
  titleKey: string
  descKey: string
  price?: string
  freeKey?: string
}[] = [
  {
    id: 'pastlife',
    image: '/images/home-icons/08-pastlife.webp',
    titleKey: 'category.pastlife',
    descKey: 'category.desc.pastlife',
    price: '10P',
  },
  {
    id: 'calendar',
    image: '/images/home-icons/09-calendar.webp',
    titleKey: 'category.calendar',
    descKey: 'category.desc.calendar',
    freeKey: 'home.v4.free',
  },
  {
    id: 'palm',
    image: '/images/home-icons/10-palm.webp',
    titleKey: 'category.palm',
    descKey: 'category.desc.palm',
    freeKey: 'palm.free',
  },
  {
    id: 'face',
    image: '/images/home-icons/11-face.webp',
    titleKey: 'category.face',
    descKey: 'category.desc.face',
    freeKey: 'category.free.face',
  },
]

/** 하단 가로 배너 — 2027 맞춤 행운 부적 (v3 은은한 딥 레드×골드 톤 · 부적 그림 140px 우측 0% 페이드 마스크) */
const TALISMAN_BANNER = {
  id: 'talisman' as const,
  image: '/images/home-icons/12-talisman.webp',
  titleKey: 'talisman.title',
  descKey: 'talisman.entrySubtitle',
}

/** 본진 부적 가격 — Pi Browser: 일반 5 Pi·스페셜 10 Pi / 일반 웹: 일반 50P·스페셜 100P (lib/talisman-catalog.ts) */
const TALISMAN_PRICE_PI = '5 Pi·10 Pi'
const TALISMAN_PRICE_POINTS = '50P·100P'

/** 프리미엄 정사각 카드 하단 전용 다크 그라데이션 스크림 */
const PREMIUM_SCRIM =
  'linear-gradient(180deg, rgba(6,8,28,0) 0%, rgba(6,8,28,0) 32%, rgba(6,8,28,0.28) 52%, rgba(5,7,24,0.74) 72%, rgba(4,6,22,0.96) 100%)'

/**
 * 부적 배너 그림 — 오른쪽 끝이 0% 투명하게 끝나는 가로 페이드 마스크.
 * (기존 타원형 마스크는 래퍼 오른쪽 경계에서 아직 ~65% 불투명해 수직 일자 경계선이 생겼다.)
 */
const TALISMAN_MASK =
  'linear-gradient(to right, #000 0%, #000 66%, rgba(0,0,0,0.65) 80%, transparent 100%)'
/** 부적 그림 자체의 타원형 비네트 — 위·아래·왼쪽 가장자리를 부드럽게 깎아 자연 블렌드 */
const TALISMAN_VIGNETTE =
  'radial-gradient(ellipse 60% 64% at 50% 47%, #000 52%, rgba(0,0,0,0.68) 78%, transparent 100%)'

const PRICE_BADGE_STYLE: CSSProperties = {
  background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 46%, #d4af37 100%)',
  color: '#3a2a06',
  border: '1px solid rgba(255,255,255,0.6)',
  boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
  letterSpacing: '0.01em',
}

const LOCK_BADGE_STYLE: CSSProperties = {
  background: 'linear-gradient(180deg, rgba(18,10,44,0.95) 0%, rgba(8,5,22,0.97) 100%)',
  color: '#ffe9a8',
  border: '1px solid rgba(246,211,101,0.88)',
  boxShadow: '0 2px 8px rgba(2,6,24,0.55), 0 0 12px rgba(251,191,36,0.4)',
}

export function HomeV4FeatureCards({ onSelect, legacyLocked = false }: HomeV4FeatureCardsProps) {
  const { t } = useLanguage()
  // Pi Browser 여부는 마운트 뒤에만 판정한다(SSR/CSR 불일치 방지).
  const [isPiEnv, setIsPiEnv] = useState(false)

  useEffect(() => {
    setIsPiEnv(isPiBrowserEnvironment())
  }, [])

  const talismanPrice = isPiEnv ? TALISMAN_PRICE_PI : TALISMAN_PRICE_POINTS

  /** 구버전 셸 잠금 배지 — `🔒 신버전 전용` */
  const renderLockBadge = (id: string, className: string, style?: CSSProperties) => (
    <span
      data-legacy-lock-badge={id}
      className={`inline-flex items-center gap-1 rounded-full px-1.5 py-[3px] text-[9.5px] font-extrabold leading-none ${className}`}
      style={{ ...LOCK_BADGE_STYLE, ...style }}
    >
      <span aria-hidden>🔒</span>
      <span className="truncate">{t('legacyLock.badge')}</span>
    </span>
  )

  return (
    <section
      id="home-v4-features"
      data-testid="home-v4-feature-cards"
      aria-label={t('home.v4.section')}
      className="relative mb-2 scroll-mt-4 overflow-hidden rounded-3xl p-4"
      style={{
        background: 'linear-gradient(180deg, rgba(18,27,72,0.78) 0%, rgba(8,12,38,0.88) 100%)',
        border: '1.5px solid rgba(212,175,55,0.46)',
        boxShadow: '0 10px 26px rgba(4,1,16,0.45), inset 0 1px 0 rgba(255,255,255,0.09)',
        backdropFilter: 'blur(8px) saturate(120%)',
      }}
    >
      {/* 박스 헤더 — ✦ 프리미엄 [NEW] */}
      <div className="mb-3 flex items-center gap-1.5">
        <span aria-hidden className="shrink-0 text-[12px]" style={{ color: '#f7e7a8' }}>✦</span>
        <h2
          className="lux-gold-text min-w-0 flex-1 break-words text-[17px] font-extrabold leading-tight"
          style={{ letterSpacing: '0.03em' }}
        >
          {t('home.v4.section')}
        </h2>
        <span
          aria-hidden
          className="shrink-0 rounded-full px-1.5 py-[2px] text-[9px] font-black leading-none"
          style={{
            background: 'linear-gradient(135deg, rgba(45,212,191,0.24) 0%, rgba(251,191,36,0.22) 100%)',
            border: '1px solid rgba(153,246,228,0.42)',
            color: '#d7fff6',
          }}
        >
          NEW
        </span>
      </div>

      {/* 정사각 카드 4장 — 1행: 전생 리포트 · 길일 캘린더 / 2행: 손금 풀이 · AI 관상 */}
      <div className="grid grid-cols-2 gap-3" data-testid="v4-cards-grid">
        {SQUARE_CARDS.map((card) => {
          const cardClass =
            'group relative flex aspect-square w-full min-w-0 flex-col items-center justify-end overflow-hidden rounded-[20px] px-[6px] pb-[8px] pt-0 text-center transition-all duration-300 active:scale-[0.97]'
          const cardStyle: CSSProperties = {
            background: '#140c38',
            border: '1.5px solid rgba(226,186,78,0.85)',
            boxShadow:
              '0 8px 24px rgba(2,6,24,0.5), 0 0 16px rgba(124,92,255,0.26), 0 1px 0 rgba(255,255,255,0.14) inset',
          }

          const inner = (
            <>
              {/* 풀블리드 아이콘 — 카드 전체(inset 0)를 꽉 채운다(이중 액자 0) */}
              <img
                src={card.image}
                alt=""
                aria-hidden
                draggable={false}
                className="pointer-events-none absolute inset-0 z-[1] block h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              {/* 하단 전용 다크 그라데이션 스크림 */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-[2]"
                style={{ background: PREMIUM_SCRIM }}
              />
              {/* 상단 유리 반사 — 은은하게 */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[24%] opacity-70"
                style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, transparent 100%)' }}
              />

              {/* 가격/무료 배지 (본진 규칙) — 구버전(7161) 셸에서는 🔒 신버전 전용 잠금 배지로 바뀐다 */}
              {legacyLocked ? (
                renderLockBadge(card.id, 'pointer-events-none absolute z-20 max-w-[calc(100%-14px)]', {
                  top: 7,
                  insetInlineEnd: 7,
                })
              ) : (
                <span
                  data-testid={`v4-price-${card.id}`}
                  aria-hidden
                  className="pointer-events-none absolute z-20 rounded-full px-[6px] py-[2px] text-[9.5px] font-black leading-none"
                  style={{ top: 7, insetInlineEnd: 7, ...PRICE_BADGE_STYLE }}
                >
                  {card.price ?? t(card.freeKey ?? 'home.v4.free')}
                </span>
              )}

              {/* 제목 16px bold + 부제 10.5px */}
              <span className="relative z-10 flex w-full min-w-0 flex-col items-center">
                <span
                  dir="auto"
                  className="block w-full break-words"
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    lineHeight: '22.4px',
                    letterSpacing: '-0.01em',
                    color: '#ffffff',
                    textShadow: '0 2px 8px rgba(2,6,24,0.95), 0 0 14px rgba(2,6,24,0.7)',
                  }}
                >
                  {t(card.titleKey)}
                </span>
                <span
                  dir="auto"
                  className="mt-[2px] block w-full break-words"
                  style={{
                    fontSize: 10.5,
                    fontWeight: 400,
                    lineHeight: '13.125px',
                    color: '#e9d9a3',
                    textShadow: '0 1px 6px rgba(2,6,24,0.9)',
                  }}
                >
                  {t(card.descKey)}
                </span>
              </span>
            </>
          )

          // 🔮 AI 관상 — 정상 모드에서는 /face-reading 이동(Link),
          // 구버전(7161) 셸에서는 이동 차단하고 잠금 안내 카드 + mm9 팝업만 연다(button).
          if (card.id === 'face' && !legacyLocked) {
            return (
              <Link
                key={card.id}
                href="/face-reading"
                data-category="face"
                data-testid="v4-feature-face"
                className={cardClass}
                style={cardStyle}
              >
                {inner}
              </Link>
            )
          }

          return (
            <button
              key={card.id}
              type="button"
              data-category={card.id}
              data-testid={`v4-feature-${card.id}`}
              onClick={() => onSelect(card.id)}
              className={cardClass}
              style={cardStyle}
            >
              {inner}
            </button>
          )
        })}
      </div>

      {/* 하단 가로 배너 — 2027 맞춤 행운 부적 */}
      <button
        type="button"
        data-category="talisman"
        data-testid="v4-feature-talisman"
        onClick={() => onSelect('talisman')}
        className="group relative mt-3 flex min-h-[86px] w-full min-w-0 items-center gap-3 overflow-hidden rounded-[20px] px-3 py-2 text-left transition-all duration-300 active:scale-[0.98]"
        style={{
          background:
            'linear-gradient(112deg, rgba(74,24,42,0.98) 0%, rgba(50,16,34,0.98) 46%, rgba(26,10,24,0.99) 100%)',
          border: '1.5px solid rgba(232,186,84,0.86)',
          boxShadow:
            '0 8px 24px rgba(2,6,24,0.5), 0 0 18px rgba(226,120,96,0.30), 0 1px 0 rgba(255,255,255,0.14) inset',
          backdropFilter: 'blur(10px) saturate(120%)',
        }}
      >
        {/* 부적 그림 — 액자 없이 크게, 오른쪽 0% 가로 페이드 + 타원형 비네트로 배경과 자연 블렌드 */}
        <span
          aria-hidden
          data-testid="v4-talisman-image-wrap"
          className="pointer-events-none absolute left-0 top-0 z-[1] block h-full w-[96px] overflow-hidden"
          style={{ WebkitMaskImage: TALISMAN_MASK, maskImage: TALISMAN_MASK }}
        >
          <img
            src={TALISMAN_BANNER.image}
            alt=""
            aria-hidden
            draggable={false}
            className="block max-w-none object-cover"
            style={{
              position: 'absolute',
              left: 38,
              top: 43,
              width: 140,
              height: 140,
              transform: 'translate(-50%, -50%)',
              WebkitMaskImage: TALISMAN_VIGNETTE,
              maskImage: TALISMAN_VIGNETTE,
            }}
          />
        </span>
        {/* 딥 레드 글로우 */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              'radial-gradient(at 12% 50%, rgba(236,120,104,0.50) 0%, rgba(186,66,78,0.22) 42%, transparent 66%)',
          }}
        />
        {/* 상단 유리 반사 */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[26%] opacity-70"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 100%)' }}
        />

        <span className="relative z-10 ml-[78px] flex min-w-0 flex-1 flex-col">
          <span
            dir="auto"
            className="block w-full break-words"
            style={{
              fontSize: 16,
              fontWeight: 800,
              lineHeight: '22.4px',
              letterSpacing: '-0.01em',
              color: '#ffffff',
              textShadow: '0 2px 8px rgba(2,6,24,0.95), 0 0 14px rgba(2,6,24,0.7)',
            }}
          >
            {t(TALISMAN_BANNER.titleKey)}
          </span>
          <span
            dir="auto"
            className="mt-[2px] block w-full break-words"
            style={{
              fontSize: 10.5,
              fontWeight: 400,
              lineHeight: '13.125px',
              color: '#e9d9a3',
              textShadow: '0 1px 6px rgba(2,6,24,0.9)',
            }}
          >
            {t(TALISMAN_BANNER.descKey)}
          </span>
        </span>

        {legacyLocked ? (
          renderLockBadge('talisman', 'relative z-10 max-w-[112px] shrink-0')
        ) : (
          <span
            aria-hidden
            data-testid="v4-price-talisman"
            className="relative z-10 shrink-0 rounded-full px-2 py-1 text-[10px] font-black leading-none"
            style={PRICE_BADGE_STYLE}
          >
            {talismanPrice}
          </span>
        )}
        <span
          aria-hidden
          className="relative z-10 shrink-0 text-[18px] font-extrabold leading-none"
          style={{ color: '#f6d365' }}
        >
          ›
        </span>
      </button>
    </section>
  )
}
