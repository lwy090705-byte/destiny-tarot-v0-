"use client"

import Image from "next/image"
import type { Category } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"

interface CategoryTabsProps {
  activeCategory: Category
  onCategoryChange: (category: Category) => void
}

interface CategoryConfig {
  id: Category
  labelKey: string
  descriptionKey: string
  image: string
  imageAlt: string
  badge?: {
    text: string
    bg: string
    color: string
  }
}

/**
 * 6개 카테고리를 모두 같은 크기의 카드로 보여준다 (2×3 균형).
 * 럭셔리 다크 글래스 + 황금 테두리: 카드 이미지를 배경처럼 깔고 그 위에 제목/부제를 얹는다.
 * 모바일 2열 → 태블릿/데스크톱 3열, 어떤 화면에서도 카드 크기는 동일하다.
 * 『이번 주 행운번호』는 6개 카드 아래 전체 너비 피처 카드로 따로 배치한다.
 */
const CATEGORY_CONFIG: CategoryConfig[] = [
  {
    id: 'myungli',
    labelKey: 'category.myungli',
    descriptionKey: 'category.desc.myungli',
    image: '/icons/saju.jpg',
    imageAlt: '동양사주 - 초승달과 별',
  },
  {
    id: 'daily',
    labelKey: 'category.daily',
    descriptionKey: 'category.desc.daily',
    image: '/icons/daily.jpg',
    imageAlt: '오늘의 운세 - 태양',
  },
  {
    id: 'compatibility',
    labelKey: 'category.compatibility',
    descriptionKey: 'category.desc.compatibility',
    image: '/icons/compatibility.jpg',
    imageAlt: '궁합 - 겹쳐진 하트',
  },
  {
    id: 'tarot',
    labelKey: 'category.tarot',
    descriptionKey: 'category.desc.tarot',
    image: '/icons/tarot.jpg',
    imageAlt: '타로 - 수정구슬',
  },
  {
    id: 'mbti',
    labelKey: 'category.mbti',
    descriptionKey: 'category.desc.mbti',
    image: '/icons/mbti.jpg',
    imageAlt: 'MBTI - 퍼즐 조각',
    badge: { text: 'HOT', bg: '#e11d48', color: '#ffffff' },
  },
  {
    id: 'dream',
    labelKey: 'category.dream',
    descriptionKey: 'category.desc.dream',
    image: '/icons/dream.jpg',
    imageAlt: '꿈해몽 - 달과 별',
    badge: { text: 'NEW', bg: '#3b5bdb', color: '#ffffff' },
  },
]

export function CategoryTabs({ activeCategory, onCategoryChange }: CategoryTabsProps) {
  const { t } = useLanguage()
  const lottoActive = activeCategory === 'lotto'

  return (
    <div className="grid auto-rows-fr grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      {CATEGORY_CONFIG.map((cat) => {
        const isActive = activeCategory === cat.id
        return (
          <button
            key={cat.id}
            onClick={() => onCategoryChange(cat.id)}
            className="group relative h-full w-full overflow-hidden rounded-[20px] transition-all duration-300 active:scale-[0.97]"
            aria-pressed={isActive}
            style={{
              aspectRatio: '1 / 1',
              background: isActive
                ? 'linear-gradient(160deg, rgba(32,46,110,0.88) 0%, rgba(14,20,58,0.92) 100%)'
                : 'linear-gradient(160deg, rgba(15,23,52,0.72) 0%, rgba(8,12,38,0.84) 100%)',
              border: isActive
                ? '2px solid rgba(251,191,36,0.95)'
                : '1.5px solid rgba(212,175,55,0.55)',
              boxShadow: isActive
                ? '0 0 0 1px rgba(251,191,36,0.55), 0 12px 34px rgba(251,191,36,0.32), 0 0 26px rgba(212,175,55,0.28), inset 0 1px 0 rgba(255,255,255,0.22)'
                : '0 8px 24px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.12)',
              transform: isActive ? 'scale(1.02)' : 'scale(1)',
              backdropFilter: 'blur(10px) saturate(120%)',
            }}
          >
            {/* 카드 이미지 — 배경처럼 은은하게 */}
            <Image
              src={cat.image}
              alt={cat.imageAlt}
              fill
              className="object-cover object-center transition-all duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 45vw, 30vw"
              style={{
                opacity: isActive ? 0.95 : 0.82,
                filter: isActive ? 'saturate(1.15) brightness(1.05)' : 'saturate(0.9) brightness(0.92)',
              }}
            />

            {/* 다크 스크림 — 텍스트 가독성 */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,10,32,0.32) 0%, rgba(6,10,32,0.05) 34%, rgba(6,10,32,0.62) 68%, rgba(4,8,26,0.94) 100%)',
              }}
            />

            {/* 상단 유리 반사 */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-1/3"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, transparent 100%)',
              }}
            />

            {/* 활성 카드의 금빛 후광 */}
            {isActive && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% -10%, rgba(251,191,36,0.30) 0%, transparent 62%)',
                }}
              />
            )}

            {/* 내부 금테 라인 */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-[3px] rounded-[17px]"
              style={{ border: '1px solid rgba(247,231,168,0.16)' }}
            />

            {/* HOT / NEW 배지 — 카드 우상단 */}
            {cat.badge && (
              <span
                className="absolute right-2 top-2 z-10 rounded-full px-2 py-0.5 text-[10px] font-extrabold"
                style={{
                  background: cat.badge.bg,
                  color: cat.badge.color,
                  border: '1px solid rgba(255,255,255,0.35)',
                  boxShadow: '0 2px 8px rgba(2,6,24,0.45)',
                }}
              >
                {cat.badge.text}
              </span>
            )}

            {/* 제목 · 부제 — 카드 하단 중앙 */}
            <div className="absolute inset-x-0 bottom-0 z-10 px-2 pb-2.5 pt-8 text-center">
              <h3
                className="text-[14px] font-extrabold leading-tight tracking-tight md:text-[15px]"
                style={{
                  color: '#ffffff',
                  textShadow: '0 2px 8px rgba(2,6,24,0.95), 0 0 14px rgba(2,6,24,0.7)',
                }}
              >
                {t(cat.labelKey)}
              </h3>
              <p
                className="mt-0.5 line-clamp-2 text-[10.5px] leading-tight md:text-[11.5px]"
                style={{
                  color: isActive ? '#ffe9a8' : '#e9d9a3',
                  textShadow: '0 1px 6px rgba(2,6,24,0.9)',
                }}
              >
                {t(cat.descriptionKey)}
              </p>
            </div>

            {/* 활성 카드 금빛 반짝임 */}
            {isActive && (
              <span
                aria-hidden
                className="pointer-events-none absolute left-3 top-2.5 text-[10px]"
                style={{ color: '#ffe9a8', textShadow: '0 0 8px rgba(251,191,36,0.9)' }}
              >
                ✦
              </span>
            )}
          </button>
        )
      })}

      {/* 『이번 주 행운번호』 — 6개 카드 아래 전체 너비 피처 카드 */}
      <button
        onClick={() => onCategoryChange('lotto')}
        className="group relative col-span-2 w-full overflow-hidden rounded-[20px] transition-all duration-300 active:scale-[0.98] md:col-span-3"
        aria-pressed={lottoActive}
        style={{
          height: 108,
          background: lottoActive
            ? 'linear-gradient(120deg, rgba(49,26,96,0.95) 0%, rgba(22,16,60,0.95) 48%, rgba(64,42,12,0.95) 100%)'
            : 'linear-gradient(120deg, rgba(35,20,74,0.9) 0%, rgba(13,11,40,0.94) 52%, rgba(46,31,10,0.92) 100%)',
          border: lottoActive
            ? '2px solid rgba(251,191,36,0.95)'
            : '1.5px solid rgba(212,175,55,0.6)',
          boxShadow: lottoActive
            ? '0 0 0 1px rgba(251,191,36,0.5), 0 12px 34px rgba(251,191,36,0.3), 0 0 30px rgba(212,175,55,0.26), inset 0 1px 0 rgba(255,255,255,0.22)'
            : '0 8px 24px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
          transform: lottoActive ? 'scale(1.01)' : 'scale(1)',
          backdropFilter: 'blur(10px) saturate(120%)',
        }}
      >
        {/* 오른쪽 일러스트 — 황금 유리볼 추첨기 */}
        <Image
          src="/icons/lotto.jpg"
          alt="이번 주 행운번호 - 황금 유리볼 추첨기"
          fill
          className="object-cover object-center transition-all duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 640px"
          style={{
            opacity: lottoActive ? 0.95 : 0.8,
            filter: lottoActive ? 'saturate(1.2) brightness(1.05)' : 'saturate(0.95) brightness(0.9)',
          }}
        />

        {/* 좌→우 다크 스크림 — 왼쪽 글자 가독성 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(6,8,28,0.96) 0%, rgba(8,10,34,0.82) 42%, rgba(8,10,34,0.28) 72%, rgba(6,8,28,0.18) 100%)',
          }}
        />

        {/* 상단 유리 반사 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, transparent 100%)',
          }}
        />

        {/* 활성 금빛 후광 */}
        {lottoActive && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 82% 0%, rgba(251,191,36,0.32) 0%, transparent 60%)',
            }}
          />
        )}

        {/* 내부 금테 라인 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-[3px] rounded-[17px]"
          style={{ border: '1px solid rgba(247,231,168,0.18)' }}
        />

        {/* NEW 배지 */}
        <span
          className="absolute right-2.5 top-2.5 z-10 rounded-full px-2 py-0.5 text-[10px] font-extrabold"
          style={{
            background: 'linear-gradient(135deg, #f7e7a8 0%, #d4af37 55%, #b8962e 100%)',
            color: '#2a1b02',
            border: '1px solid rgba(255,255,255,0.45)',
            boxShadow: '0 2px 10px rgba(251,191,36,0.45)',
          }}
        >
          NEW
        </span>

        {/* 텍스트 — 왼쪽 정렬 */}
        <div className="absolute inset-y-0 left-0 z-10 flex max-w-[72%] flex-col justify-center px-4 text-left">
          <span
            aria-hidden
            className="mb-0.5 text-[11px] leading-none"
            style={{ color: '#ffe9a8', textShadow: '0 0 10px rgba(251,191,36,0.85)' }}
          >
            👑 ✦
          </span>
          <h3
            className="text-[15px] font-extrabold leading-tight tracking-tight md:text-[17px]"
            style={{
              color: '#ffffff',
              textShadow: '0 2px 10px rgba(2,6,24,0.95), 0 0 16px rgba(2,6,24,0.75)',
            }}
          >
            {t('category.lotto')}
          </h3>
          <p
            className="mt-1 line-clamp-2 text-[11px] leading-snug md:text-[12px]"
            style={{
              color: lottoActive ? '#ffe9a8' : '#e9d9a3',
              textShadow: '0 1px 6px rgba(2,6,24,0.95)',
            }}
          >
            {t('category.desc.lotto')}
          </p>
        </div>
      </button>
    </div>
  )
}
