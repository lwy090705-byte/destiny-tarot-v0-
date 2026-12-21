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
 * v2 풀블리드: 카드 전체를 새 아이콘이 `object-fit: cover`로 꽉 채우고(이중 액자 0),
 * 하단 전용 다크 그라데이션 스크림 위에 제목 16px·1줄 부제 10.5px만 둔다.
 */
const SQUARE_CARDS: {
  id: SquareCardId
  image: string
  /** 1회 열람 포인트 (Play 판) */
  price: string
}[] = [
  { id: 'pastlife', image: '/images/home-icons/08-pastlife.webp', price: '20P' },
  { id: 'calendar', image: '/images/home-icons/09-calendar.webp', price: '20P' },
  { id: 'palm', image: '/images/home-icons/10-palm.webp', price: '30P' },
  { id: 'face', image: '/images/home-icons/11-face.webp', price: '30P' },
]

/** 하단 가로 배너 — 2027 맞춤 행운 부적 (v3 은은한 딥 레드×골드 톤 · 부적 그림 140px 우측 0% 페이드 마스크) */
const TALISMAN_BANNER = {
  id: 'talisman' as const,
  image: '/images/home-icons/12-talisman.webp',
  price: '50P·100P',
}

/** 프리미엄 정사각 카드 하단 전용 다크 그라데이션 스크림 */
const PREMIUM_SCRIM =
  'linear-gradient(180deg, rgba(6,8,28,0) 0%, rgba(6,8,28,0) 36%, rgba(6,8,28,0.26) 56%, rgba(5,7,24,0.72) 74%, rgba(4,6,22,0.96) 100%)'

/**
 * 부적 배너 그림 — 오른쪽 끝이 0% 투명하게 끝나는 가로 페이드 마스크.
 * (기존 타원형 마스크는 래퍼 오른쪽 경계에서 아직 ~65% 불투명해 수직 일자 경계선이 생겼다.)
 * 부적 펜타곤 오른쪽 꼭짓점(약 73px)까지는 또렷하게 두고, 그 뒤 96px(래퍼 끝)에서 완전 투명으로 잇는다.
 */
const TALISMAN_MASK =
  'linear-gradient(to right, #000 0%, #000 66%, rgba(0,0,0,0.65) 80%, transparent 100%)'
/** 부적 그림 자체의 타원형 비네트 — 위·아래·왼쪽 가장자리를 부드럽게 깎아 자연 블렌드 */
const TALISMAN_VIGNETTE =
  'radial-gradient(ellipse 60% 64% at 50% 47%, #000 52%, rgba(0,0,0,0.68) 78%, transparent 100%)'

/**
 * Play v4.0 홈 — ‘프리미엄’ 섹션(전생·길일·손금·관상 + 2027 맞춤 행운 부적).
 *
 * - 박스 좌우 패딩(13px)을 아래 `카테고리 선택` 박스와 똑같이 맞춰 카드 세로줄을 정렬한다.
 * - 정사각 카드 4장: 1:1 비율·radius 20px·금테 1.5px 한 겹 — 카드 전체가 새 아이콘 풀블리드.
 * - 하단 배너: 336px 풀와이드·높이 86px·딥 레드×골드, 왼쪽 부적 그림은 액자 없이 우측 0% 페이드 + 타원형 비네트 블렌드.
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
              className="group relative flex aspect-square w-full min-w-0 flex-col items-center justify-end overflow-hidden rounded-[20px] px-[6px] pb-[8px] pt-0 text-center transition-all duration-300 active:scale-[0.97]"
              style={{
                background: '#140c38',
                border: '1.5px solid rgba(226,186,78,0.85)',
                boxShadow:
                  '0 8px 24px rgba(2,6,24,0.5), 0 0 16px rgba(124,92,255,0.26), 0 1px 0 rgba(255,255,255,0.14) inset',
              }}
            >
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
