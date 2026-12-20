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
 *
 * 맨 위의 `별자리×오행`(East × West)과 `전생 리포트`(Past Life Archive)는 2×3 그리드 위의
 * 전체 너비 히어로 카드로 따로 보여 기존 6장 그리드의 균형(2×3)을 그대로 유지한다.
 */
interface FeaturedCategoryConfig extends CategoryConfig {
  /** 카드 상단 작은 영문 아이브로우 */
  eyebrow: string
  /** 카드 하단 배지 문구 */
  meta: string
  /** 배경 이미지 초점 위치 */
  objectPosition: string
  /** 왼쪽 텍스트 가독성 스크림 */
  scrim: string
  /** 텍스트 영역 너비 클래스 */
  textWidthClass: string
  /** 비활성 배경 이미지 불투명도·필터 */
  idleOpacity: number
  idleFilter: string
}

const FEATURED_CATEGORIES: FeaturedCategoryConfig[] = [
  {
    id: 'zodiac',
    labelKey: 'category.zodiac',
    descriptionKey: 'category.desc.zodiac',
    image: '/icons/zodiac.jpg',
    imageAlt: '별자리 × 오행 — 천구 휠',
    badge: { text: 'NEW', bg: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)', color: '#33230a' },
    eyebrow: '✦ EAST × WEST',
    meta: 'Big 3 × 五行 · 10P ›',
    objectPosition: '72% 42%',
    scrim: 'linear-gradient(90deg, rgba(5,9,30,0.94) 0%, rgba(5,9,30,0.78) 42%, rgba(5,9,30,0.18) 74%, rgba(5,9,30,0.34) 100%)',
    textWidthClass: 'w-[68%]',
    idleOpacity: 0.82,
    idleFilter: 'saturate(0.95) brightness(0.95)',
  },
  {
    id: 'pastlife',
    labelKey: 'category.pastlife',
    descriptionKey: 'category.desc.pastlife',
    image: '/icons/pastlife.jpg',
    imageAlt: '전생 리포트 — 아르카나 엠블럼',
    badge: { text: 'NEW', bg: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)', color: '#33230a' },
    eyebrow: '✦ PAST LIFE ARCHIVE',
    meta: 'ARCANA 24 · 10P ›',
    objectPosition: '78% 45%',
    scrim: 'linear-gradient(90deg, rgba(5,9,30,0.95) 0%, rgba(5,9,30,0.82) 42%, rgba(5,9,30,0.22) 72%, rgba(5,9,30,0.30) 100%)',
    textWidthClass: 'w-[64%]',
    idleOpacity: 0.85,
    idleFilter: 'saturate(0.98) brightness(0.96)',
  },
]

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

  return (
    <>
      {FEATURED_CATEGORIES.map((featured) => {
        const featuredActive = activeCategory === featured.id
        return (
          <button
            key={featured.id}
            type="button"
            data-category={featured.id}
            onClick={() => onCategoryChange(featured.id)}
            className="group relative mb-3 block w-full overflow-hidden rounded-[20px] text-left transition-all duration-300 active:scale-[0.98]"
            aria-pressed={featuredActive}
            style={{
              aspectRatio: '2.55 / 1',
              background: featuredActive
                ? 'linear-gradient(120deg, rgba(32,46,110,0.94) 0%, rgba(20,16,64,0.94) 55%, rgba(70,44,10,0.92) 100%)'
                : 'linear-gradient(120deg, rgba(15,23,52,0.86) 0%, rgba(20,14,52,0.9) 55%, rgba(44,28,8,0.86) 100%)',
              border: featuredActive
                ? '2px solid rgba(251,191,36,0.95)'
                : '1.5px solid rgba(212,175,55,0.62)',
              boxShadow: featuredActive
                ? '0 0 0 1px rgba(251,191,36,0.55), 0 12px 34px rgba(251,191,36,0.30), 0 0 26px rgba(212,175,55,0.26), inset 0 1px 0 rgba(255,255,255,0.22)'
                : '0 10px 28px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
              transform: featuredActive ? 'scale(1.012)' : 'scale(1)',
              backdropFilter: 'blur(10px) saturate(120%)',
            }}
          >
            <Image
              src={featured.image}
              alt={featured.imageAlt}
              fill
              className="object-cover transition-all duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 92vw, 640px"
              style={{
                objectPosition: featured.objectPosition,
                opacity: featuredActive ? 0.95 : featured.idleOpacity,
                filter: featuredActive ? 'saturate(1.15) brightness(1.05)' : featured.idleFilter,
              }}
            />
            {/* 왼쪽 텍스트 가독성 스크림 */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ background: featured.scrim }}
            />
            {/* 상단 유리 반사 */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-1/3"
              style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, transparent 100%)' }}
            />
            {/* 내부 금테 */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-[3px] rounded-[17px]"
              style={{ border: '1px solid rgba(247,231,168,0.18)' }}
            />
            {featuredActive && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ background: 'radial-gradient(ellipse at 20% 0%, rgba(251,191,36,0.26) 0%, transparent 60%)' }}
              />
            )}

            {/* NEW 배지 */}
            {featured.badge && (
              <span
                className="absolute right-2.5 top-2.5 z-10 rounded-full px-2 py-0.5 text-[10px] font-extrabold"
                style={{
                  background: featured.badge.bg,
                  color: featured.badge.color,
                  border: '1px solid rgba(255,255,255,0.4)',
                  boxShadow: '0 2px 8px rgba(2,6,24,0.45)',
                }}
              >
                {featured.badge.text}
              </span>
            )}

            {/* 텍스트 */}
            <div className={`absolute inset-y-0 left-0 z-10 flex ${featured.textWidthClass} flex-col justify-center px-4`}>
              <span
                className="text-[8.5px] font-extrabold tracking-[0.2em]"
                style={{ color: '#f7d774', textShadow: '0 1px 6px rgba(2,6,24,0.9)' }}
              >
                {featured.eyebrow}
              </span>
              <h3
                className="mt-1 text-[19px] font-extrabold leading-tight tracking-tight"
                style={{
                  background: 'linear-gradient(180deg, #fff8dc 0%, #f7e7a8 40%, #e8c86a 70%, #d4af37 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  filter: 'drop-shadow(0 2px 6px rgba(2,6,24,0.85))',
                }}
              >
                {t(featured.labelKey)}
              </h3>
              <p
                className="mt-0.5 line-clamp-2 text-[11px] leading-snug"
                style={{ color: featuredActive ? '#ffe9a8' : '#e9d9a3', textShadow: '0 1px 6px rgba(2,6,24,0.9)' }}
              >
                {t(featured.descriptionKey)}
              </p>
              <span
                className="mt-2 inline-flex w-fit items-center gap-1 rounded-full px-2 py-[2px] text-[9px] font-extrabold"
                style={{
                  background: 'rgba(8,12,38,0.72)',
                  border: '1px solid rgba(251,191,36,0.65)',
                  color: '#ffe9a8',
                }}
              >
                {featured.meta}
              </span>
            </div>
          </button>
        )
      })}

      <div className="grid auto-rows-fr grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      {CATEGORY_CONFIG.map((cat) => {
        const isActive = activeCategory === cat.id
        return (
          <button
            key={cat.id}
            data-category={cat.id}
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
    </div>
    </>
  )
}
