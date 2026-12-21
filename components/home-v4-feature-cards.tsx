'use client'

import { useLanguage } from '@/lib/language-context'
import { usePointsExemption } from '@/lib/use-points-exemption'
import { usePremium } from '@/lib/use-premium'
import { shouldSkipFortunePointCharge } from '@/lib/premium-access'
import { getPlayV4Cards, type PlayV4CardId } from '@/lib/i18n/play-v4-cards'

interface HomeV4FeatureCardsProps {
  onSelect: (id: PlayV4CardId) => void
}

type SquareCardId = 'pastlife' | 'calendar' | 'palm' | 'face'

/**
 * 정사각 카드 4장(2×2) — `운세·타로` 카테고리 카드와 같은 163×163급 1:1 카드.
 * 1행: 전생 리포트 | 길일 캘린더 / 2행: 손금 분석 | AI 관상
 * 버튼 안 이미지는 카드 안에서 최대(약 92~100px)로 키우고,
 * 긴 설명·`열기 ›` 는 빼고 제목 16px·1줄 부제 10.5px만 둔다.
 */
const SQUARE_CARDS: {
  id: SquareCardId
  image: string
  glow: string
  bg: string
  pos: string
  /** 1회 열람 포인트 (Play 판) */
  price: string
}[] = [
  { id: 'pastlife', image: '/icons/pastlife.jpg', glow: 'rgba(124,92,255,0.34)', bg: '#241a5e', pos: '50% 45%', price: '20P' },
  { id: 'calendar', image: '/images/vote/emblem-calendar.webp', glow: 'rgba(251,191,36,0.30)', bg: '#2a2410', pos: '50% 50%', price: '20P' },
  { id: 'palm', image: '/images/vote/emblem-palm.webp', glow: 'rgba(45,212,191,0.28)', bg: '#0c2e3a', pos: '50% 50%', price: '30P' },
  { id: 'face', image: '/images/vote/emblem-face.webp', glow: 'rgba(244,114,182,0.26)', bg: '#33203a', pos: '50% 50%', price: '30P' },
]

/** 하단 가로 배너 — 2027 맞춤 행운 부적 (붉은 도복 福 이미지 68px) */
const TALISMAN_BANNER = {
  id: 'talisman' as const,
  image: '/talisman/thumbs/cn-daofu-2027.webp',
  pos: '50% 30%',
  glow: 'rgba(251,146,60,0.30)',
  bg: '#3a1610',
  price: '50P·100P',
}

/**
 * Play v4.0 홈 — ‘프리미엄’ 섹션(전생·길일·손금·관상 + 2027 맞춤 행운 부적).
 *
 * - 박스 좌우 패딩(13px)을 아래 `카테고리 선택` 박스와 똑같이 맞춰 카드 세로줄을 정렬한다.
 * - 정사각 카드 4장: 1:1 비율·radius 20px·금테 1.5px — `운세·타로` 카드와 동일한 크기·타이포.
 * - 하단 배너: 336px 풀와이드·높이 86px·도복 福 이미지 68px.
 * 모든 텍스트는 17개국어 `lib/i18n/play-v4-cards.ts` 에서 온다.
 */
export function HomeV4FeatureCards({ onSelect }: HomeV4FeatureCardsProps) {
  const { language } = useLanguage()
  const copy = getPlayV4Cards(language)
  const banner = copy.items[TALISMAN_BANNER.id]
  const isPointsExempt = usePointsExemption()
  const { premium } = usePremium()
  // 운영자(무한 포인트)·프리미엄 이용 중에는 차감되지 않으므로 가격 배지를 숨긴다.
  const hidePrices = isPointsExempt || shouldSkipFortunePointCharge(premium, 'myungli')

  return (
    <section
      data-testid="play-v4-feature-cards"
      aria-label={copy.section}
      className="relative mb-2 overflow-hidden rounded-3xl p-4"
      style={{
        background: 'linear-gradient(180deg, rgba(18,27,72,0.78) 0%, rgba(8,12,38,0.88) 100%)',
        border: '1.5px solid rgba(212,175,55,0.46)',
        boxShadow: '0 10px 26px rgba(4,1,16,0.45), inset 0 1px 0 rgba(255,255,255,0.09)',
        backdropFilter: 'blur(8px) saturate(120%)',
      }}
    >
      <div className="mb-2 flex items-center gap-1.5">
        <span aria-hidden className="shrink-0 text-[12px]">✦</span>
        <h2
          className="lux-gold-text min-w-0 flex-1 break-words text-[13px] font-extrabold leading-tight"
          style={{ letterSpacing: '0.03em' }}
        >
          {copy.section}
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

      {/* 정사각 카드 4장 — 1행: 전생 리포트 · 길일 캘린더 / 2행: 손금 분석 · AI 관상 */}
      <div className="grid grid-cols-2 gap-3" data-testid="v4-cards-grid">
        {SQUARE_CARDS.map((card) => {
          const item = copy.items[card.id]
          return (
            <button
              key={card.id}
              type="button"
              data-testid={`v4-feature-${card.id}`}
              onClick={() => onSelect(card.id)}
              className="group relative flex aspect-square w-full min-w-0 flex-col items-center justify-between overflow-hidden rounded-[20px] px-[6px] pb-[6px] pt-[8px] text-center transition-all duration-300 active:scale-[0.97]"
              style={{
                background: 'linear-gradient(160deg, rgba(15,23,52,0.80) 0%, rgba(8,12,38,0.92) 100%)',
                border: '1.5px solid rgba(212,175,55,0.55)',
                boxShadow: '0 8px 24px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.12)',
                backdropFilter: 'blur(10px) saturate(120%)',
              }}
            >
              {/* 카드별 은은한 색 기운 */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ background: `radial-gradient(ellipse at 50% 34%, ${card.glow} 0%, transparent 62%)` }}
              />
              {/* 상단 유리 반사 */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-1/3"
                style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, transparent 100%)' }}
              />
              {/* 내부 금테 라인 */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-[3px] rounded-[17px]"
                style={{ border: '1px solid rgba(247,231,168,0.16)' }}
              />

              {/* 가격 배지 — 누르기 전에 포인트를 알 수 있게 */}
              {!hidePrices && (
                <span
                  data-testid={`v4-price-${card.id}`}
                  aria-hidden
                  className="pointer-events-none absolute z-20 rounded-full px-[6px] py-[2px] text-[9.5px] font-black leading-none"
                  style={{
                    top: 7,
                    insetInlineEnd: 7,
                    background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 46%, #d4af37 100%)',
                    color: '#3a2a06',
                    border: '1px solid rgba(255,255,255,0.6)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
                    letterSpacing: '0.01em',
                  }}
                >
                  {card.price}
                </span>
              )}

              {/* 이미지 — 카드 안 최대 크기(390px에서 100px, 360px에서 92px) */}
              <span
                aria-hidden
                className="relative z-10 block aspect-square shrink-0 overflow-hidden"
                style={{
                  width: 'clamp(90px, 25.6vw, 100px)',
                  borderRadius: 18,
                  border: '1.5px solid rgba(240,201,74,0.92)',
                  background: card.bg,
                  boxShadow: `0 6px 16px rgba(0,0,0,0.5), 0 0 14px ${card.glow}, inset 0 1px 0 rgba(255,255,255,0.18)`,
                }}
              >
                <img
                  src={card.image}
                  alt=""
                  draggable={false}
                  className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  style={{ objectPosition: card.pos, filter: 'brightness(1.08) saturate(1.05)' }}
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-[2px] block rounded-[15px]"
                  style={{ border: '1px solid rgba(247,231,168,0.24)' }}
                />
              </span>

              {/* 제목 16px bold + 1줄 부제 10.5px (운세·타로 카드와 동일 타이포) */}
              <span className="relative z-10 flex w-full min-w-0 flex-col items-center">
                <span
                  dir="auto"
                  className="block w-full truncate"
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    lineHeight: '22.4px',
                    letterSpacing: '-0.01em',
                    color: '#ffffff',
                    textShadow: '0 2px 8px rgba(2,6,24,0.95), 0 0 14px rgba(2,6,24,0.7)',
                  }}
                >
                  {item.title}
                </span>
                <span
                  dir="auto"
                  className="block w-full truncate"
                  style={{
                    marginTop: 2,
                    fontSize: 10.5,
                    fontWeight: 400,
                    lineHeight: '13.125px',
                    color: '#e9d9a3',
                    textShadow: '0 1px 6px rgba(2,6,24,0.9)',
                  }}
                >
                  {item.desc}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* 하단 가로 배너 — 2027 맞춤 행운 부적 */}
      <button
        type="button"
        data-testid={`v4-feature-${TALISMAN_BANNER.id}`}
        onClick={() => onSelect(TALISMAN_BANNER.id)}
        className="group relative mt-3 flex h-[86px] w-full min-w-0 items-center gap-3 overflow-hidden rounded-[20px] px-3 text-left transition-all duration-300 active:scale-[0.98]"
        style={{
          background: 'linear-gradient(160deg, rgba(72,38,20,0.84) 0%, rgba(16,10,30,0.94) 100%)',
          border: '1.5px solid rgba(212,175,55,0.55)',
          boxShadow: '0 8px 24px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.12)',
          backdropFilter: 'blur(10px) saturate(120%)',
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(ellipse at 16% 50%, ${TALISMAN_BANNER.glow} 0%, transparent 60%)` }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 100%)' }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-[3px] rounded-[17px]"
          style={{ border: '1px solid rgba(247,231,168,0.16)' }}
        />

        {/* 도복 福 이미지 — 68px */}
        <span
          aria-hidden
          className="relative z-10 block h-[68px] w-[68px] shrink-0 overflow-hidden"
          style={{
            borderRadius: 14,
            border: '1.5px solid rgba(240,201,74,0.92)',
            background: TALISMAN_BANNER.bg,
            boxShadow: `0 5px 14px rgba(0,0,0,0.5), 0 0 14px ${TALISMAN_BANNER.glow}, inset 0 1px 0 rgba(255,255,255,0.18)`,
          }}
        >
          <img
            src={TALISMAN_BANNER.image}
            alt=""
            draggable={false}
            className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            style={{ objectPosition: TALISMAN_BANNER.pos, filter: 'brightness(1.08) saturate(1.05)' }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-[2px] block rounded-[11px]"
            style={{ border: '1px solid rgba(247,231,168,0.24)' }}
          />
        </span>

        <span className="relative z-10 flex min-w-0 flex-1 flex-col">
          <span
            dir="auto"
            className="block w-full truncate"
            style={{
              fontSize: 16,
              fontWeight: 800,
              lineHeight: '22.4px',
              letterSpacing: '-0.01em',
              color: '#ffffff',
              textShadow: '0 2px 8px rgba(2,6,24,0.95), 0 0 14px rgba(2,6,24,0.7)',
            }}
          >
            {banner.title}
          </span>
          <span
            dir="auto"
            className="block w-full truncate"
            style={{
              marginTop: 2,
              fontSize: 10.5,
              fontWeight: 400,
              lineHeight: '13.125px',
              color: '#e9d9a3',
              textShadow: '0 1px 6px rgba(2,6,24,0.9)',
            }}
          >
            {banner.desc}
          </span>
        </span>

        <span
          aria-hidden
          data-testid="v4-price-talisman"
          className="relative z-10 shrink-0 rounded-full px-2 py-1 text-[10px] font-black leading-none"
          style={{
            display: hidePrices ? 'none' : undefined,
            background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 46%, #d4af37 100%)',
            color: '#3a2a06',
            border: '1px solid rgba(255,255,255,0.6)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
            letterSpacing: '0.01em',
          }}
        >
          {TALISMAN_BANNER.price}
        </span>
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
