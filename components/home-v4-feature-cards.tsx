'use client'

import { useLanguage } from '@/lib/language-context'
import { getPlayV4Cards, type PlayV4CardId } from '@/lib/i18n/play-v4-cards'

interface HomeV4FeatureCardsProps {
  onSelect: (id: PlayV4CardId) => void
}

const TOP_CARDS: {
  id: 'pastlife' | 'talisman'
  image: string
  tone: 'violet' | 'amber'
}[] = [
  { id: 'pastlife', image: '/icons/pastlife.jpg', tone: 'violet' },
  { id: 'talisman', image: '/talisman/thumbs/cn-daofu-2027.webp', tone: 'amber' },
]

const BOTTOM_CARDS: {
  id: 'palm' | 'calendar' | 'face'
  emblem: string
  accent: 'teal' | 'gold' | 'rose'
}[] = [
  { id: 'palm', emblem: '/images/vote/emblem-palm.webp', accent: 'teal' },
  { id: 'calendar', emblem: '/images/vote/emblem-calendar.webp', accent: 'gold' },
  { id: 'face', emblem: '/images/vote/emblem-face.webp', accent: 'rose' },
]

/**
 * Play v4.0 홈 — 새 기능 체험 카드.
 *
 * 기존 `연말 3연타` 자물쇠 2칸과 `다음 업데이트 투표` 3칸을 대신할 **활성 입구 5종**이다.
 * - 위 2칸: 전생 리포트 · 2027 맞춤 행운 부적 (터치 영역 >= 84px)
 * - 아래 3칸: 손금 분석 · 길일 캘린더 · AI 관상 (다크네이비 + 골드/청록 톤)
 * 모든 텍스트는 17개국어 `lib/i18n/play-v4-cards.ts` 에서 온다.
 */
export function HomeV4FeatureCards({ onSelect }: HomeV4FeatureCardsProps) {
  const { language } = useLanguage()
  const copy = getPlayV4Cards(language)

  return (
    <section
      data-testid="play-v4-feature-cards"
      aria-label={copy.section}
      className="relative mb-2.5 overflow-hidden rounded-2xl px-3 pb-2.5 pt-2.5"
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

      {/* 위 2칸 — 전생 리포트 · 2027 맞춤 행운 부적 */}
      <div className="grid grid-cols-2 gap-2" data-testid="v4-cards-top">
        {TOP_CARDS.map((card) => {
          const item = copy.items[card.id]
          const violet = card.tone === 'violet'
          return (
            <button
              key={card.id}
              type="button"
              data-testid={`v4-feature-${card.id}`}
              onClick={() => onSelect(card.id)}
              className="group relative flex min-h-[96px] w-full min-w-0 flex-col justify-between gap-1.5 overflow-hidden rounded-[15px] p-2 text-left transition-all active:scale-[0.97]"
              style={{
                background: violet
                  ? 'linear-gradient(160deg, rgba(42,36,108,0.86) 0%, rgba(10,12,44,0.94) 100%)'
                  : 'linear-gradient(160deg, rgba(72,38,20,0.82) 0%, rgba(16,10,30,0.94) 100%)',
                border: '1.4px solid rgba(212,175,55,0.52)',
                boxShadow: '0 6px 18px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.1)',
              }}
            >
              <div className="flex w-full min-w-0 items-center gap-2">
                <span
                  aria-hidden
                  className="relative block h-[52px] w-[42px] shrink-0 overflow-hidden rounded-[9px]"
                  style={{
                    border: '1.2px solid rgba(240,201,74,0.9)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.18)',
                    background: violet ? '#2a1f6a' : '#3a1610',
                  }}
                >
                  <img
                    src={card.image}
                    alt=""
                    width={42}
                    height={52}
                    draggable={false}
                    className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-[2px] block rounded-[7px]"
                    style={{ border: '1px solid rgba(247,231,168,0.24)' }}
                  />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    dir="auto"
                    className="line-clamp-3 break-words text-[13px] font-extrabold leading-tight"
                    style={{
                      color: '#fff7e0',
                      textShadow: '0 1px 6px rgba(2,6,24,0.9)',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {item.title}
                  </span>
                  <span
                    dir="auto"
                    className="mt-1 break-words text-[10.5px] leading-snug"
                    style={{ color: '#c9bfe6', overflowWrap: 'anywhere' }}
                  >
                    {item.desc}
                  </span>
                </span>
              </div>
              <div className="flex w-full items-center justify-between gap-1">
                <span
                  className="text-[10px] font-extrabold leading-none"
                  style={{ color: '#f6d365', letterSpacing: language === 'ar' ? 0 : '0.05em' }}
                >
                  {copy.open}
                </span>
                <span aria-hidden className="shrink-0 text-[14px] font-extrabold leading-none" style={{ color: '#f6d365' }}>
                  ›
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* 아래 3칸 — 손금 분석 · 길일 캘린더 · AI 관상 */}
      <div className="mt-2 grid grid-cols-3 gap-1.5" data-testid="v4-cards-bottom">
        {BOTTOM_CARDS.map((card) => {
          const item = copy.items[card.id]
          const accent =
            card.accent === 'teal'
              ? { border: 'rgba(94,234,212,0.55)', glow: 'rgba(45,212,191,0.28)', bg: 'rgba(10,48,58,0.72)' }
              : card.accent === 'gold'
                ? { border: 'rgba(251,191,36,0.58)', glow: 'rgba(251,191,36,0.24)', bg: 'rgba(48,34,12,0.72)' }
                : { border: 'rgba(244,114,182,0.52)', glow: 'rgba(244,114,182,0.22)', bg: 'rgba(52,22,52,0.72)' }
          return (
            <button
              key={card.id}
              type="button"
              data-testid={`v4-feature-${card.id}`}
              onClick={() => onSelect(card.id)}
              className="group relative flex min-h-[122px] w-full min-w-0 flex-col items-stretch justify-start overflow-hidden rounded-[13px] px-1.5 py-1.5 text-left transition-all active:scale-[0.97]"
              style={{
                background: 'linear-gradient(180deg, rgba(24,34,82,0.82) 0%, rgba(9,13,42,0.92) 100%)',
                border: `1.2px solid ${accent.border}`,
                boxShadow: `0 5px 16px rgba(2,6,24,0.4), inset 0 1px 0 rgba(255,255,255,0.07), 0 0 14px ${accent.glow}`,
              }}
            >
              <span className="relative mb-[6px] flex justify-center">
                <span
                  aria-hidden
                  className="relative block h-[44px] w-[44px] shrink-0 overflow-hidden rounded-[11px]"
                  style={{
                    border: '1.2px solid rgba(240,201,74,0.92)',
                    background: accent.bg,
                    boxShadow: `0 4px 12px rgba(0,0,0,0.5), 0 0 10px ${accent.glow}, inset 0 1px 0 rgba(255,255,255,0.18)`,
                  }}
                >
                  <img
                    src={card.emblem}
                    alt=""
                    width={44}
                    height={44}
                    draggable={false}
                    className="block h-full w-full object-cover"
                    style={{ filter: 'brightness(1.1) contrast(1.05) saturate(1.05)' }}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-[2px] block rounded-[8px]"
                    style={{ border: '1px solid rgba(247,231,168,0.24)' }}
                  />
                </span>
              </span>
              <span
                dir="auto"
                className="block w-full break-words text-[12px] font-extrabold leading-tight"
                style={{ color: '#efe6cf', overflowWrap: 'anywhere' }}
              >
                {item.title}
              </span>
              <span
                dir="auto"
                className="mt-1 block w-full flex-1 break-words text-[10px] leading-[1.28]"
                style={{ color: '#a99fd0', overflowWrap: 'anywhere' }}
              >
                {item.desc}
              </span>
              <span
                className="mt-1.5 flex w-full items-center justify-between text-[9px] font-extrabold leading-none"
                style={{ color: '#f6d365' }}
              >
                <span>{copy.open}</span>
                <span aria-hidden>›</span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
