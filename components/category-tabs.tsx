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
  idleBg: string
  idleTitleColor: string
  idleBorder: string
  activeBg: string
  activeBorder: string
  activeGlow: string
  badge?: {
    text: string
    idleBg: string
    idleColor: string
  }
}

/**
 * 6개 카테고리를 모두 같은 크기의 큰 정사각 카드로 보여준다 (2×3 균형).
 * 모바일 2열 → 태블릿/데스크톱 3열, 어떤 화면에서도 카드 크기는 동일하다.
 */
const CATEGORY_CONFIG: CategoryConfig[] = [
  {
    id: 'myungli',
    labelKey: 'category.myungli',
    descriptionKey: 'category.desc.myungli',
    image: '/icons/saju.jpg',
    imageAlt: '동양사주 - 초승달과 별',
    idleBg: '#fdf6e3',
    idleTitleColor: '#3d2800',
    idleBorder: '#e8d48b',
    activeBg: 'linear-gradient(135deg, #d4af37 0%, #b8962e 50%, #8a6c00 100%)',
    activeBorder: 'rgba(255,255,255,0.45)',
    activeGlow: 'rgba(212,175,55,0.55)',
  },
  {
    id: 'daily',
    labelKey: 'category.daily',
    descriptionKey: 'category.desc.daily',
    image: '/icons/daily.jpg',
    imageAlt: '오늘의 운세 - 태양',
    idleBg: '#ede8fb',
    idleTitleColor: '#2d0a6e',
    idleBorder: '#c9aaf0',
    activeBg: 'linear-gradient(135deg, #8b3ff5 0%, #6c2bd9 50%, #4a1a9e 100%)',
    activeBorder: 'rgba(255,255,255,0.45)',
    activeGlow: 'rgba(108,43,217,0.55)',
  },
  {
    id: 'compatibility',
    labelKey: 'category.compatibility',
    descriptionKey: 'category.desc.compatibility',
    image: '/icons/compatibility.jpg',
    imageAlt: '궁합 - 겹쳐진 하트',
    idleBg: '#fff0f6',
    idleTitleColor: '#9d174d',
    idleBorder: '#fbb6d4',
    activeBg: 'linear-gradient(135deg, #f472b6 0%, #e11d74 50%, #be185d 100%)',
    activeBorder: 'rgba(255,255,255,0.45)',
    activeGlow: 'rgba(225,29,116,0.55)',
  },
  {
    id: 'tarot',
    labelKey: 'category.tarot',
    descriptionKey: 'category.desc.tarot',
    image: '/icons/tarot.jpg',
    imageAlt: '타로 - 수정구슬',
    idleBg: '#f0ebff',
    idleTitleColor: '#3b1280',
    idleBorder: '#c4b5fd',
    activeBg: 'linear-gradient(135deg, #5a22b8 0%, #3d1278 50%, #2d0a6e 100%)',
    activeBorder: 'rgba(255,255,255,0.45)',
    activeGlow: 'rgba(90,34,184,0.55)',
  },
  {
    id: 'mbti',
    labelKey: 'category.mbti',
    descriptionKey: 'category.desc.mbti',
    image: '/icons/mbti.jpg',
    imageAlt: 'MBTI - 퍼즐 조각',
    idleBg: '#f5f0ff',
    idleTitleColor: '#4c1d95',
    idleBorder: '#d8b4fe',
    activeBg: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 40%, #ec4899 100%)',
    activeBorder: 'rgba(255,255,255,0.4)',
    activeGlow: 'rgba(168,85,247,0.5)',
    badge: { text: 'HOT', idleBg: '#ef4444', idleColor: '#ffffff' },
  },
  {
    id: 'dream',
    labelKey: 'category.dream',
    descriptionKey: 'category.desc.dream',
    image: '/icons/dream.jpg',
    imageAlt: '꿈해몽 - 달과 별',
    idleBg: '#eef4ff',
    idleTitleColor: '#3730a3',
    idleBorder: '#a5b4fc',
    activeBg: 'linear-gradient(135deg, #38bdf8 0%, #6366f1 55%, #4338ca 100%)',
    activeBorder: 'rgba(255,255,255,0.45)',
    activeGlow: 'rgba(99,102,241,0.5)',
    badge: { text: 'NEW', idleBg: '#4f46e5', idleColor: '#ffffff' },
  },
]

export function CategoryTabs({ activeCategory, onCategoryChange }: CategoryTabsProps) {
  const { t } = useLanguage()

  return (
    <div className="grid auto-rows-fr grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      {CATEGORY_CONFIG.map((cat) => {
        const isActive = activeCategory === cat.id
        return (
          <button
            key={cat.id}
            onClick={() => onCategoryChange(cat.id)}
            className="group relative flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-300 active:scale-95"
            aria-pressed={isActive}
            style={{
              background: isActive ? cat.activeBg : cat.idleBg,
              border: `2px solid ${isActive ? cat.activeBorder : cat.idleBorder}`,
              boxShadow: isActive
                ? `0 8px 32px ${cat.activeGlow}, 0 0 0 1px ${cat.activeBorder}`
                : '0 2px 12px rgba(180,140,60,0.13)',
              transform: isActive ? 'scale(1.03)' : 'scale(1)',
            }}
          >
            {/* 이미지 영역 — 6개 모두 동일한 정사각 비율 */}
            <div className="relative w-full shrink-0" style={{ aspectRatio: '1 / 1' }}>
              <Image
                src={cat.image}
                alt={cat.imageAlt}
                fill
                className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 768px) 45vw, 30vw"
              />
              {/* 하단 그라데이션 오버레이 - 텍스트 가독성 */}
              <div
                className="absolute inset-x-0 bottom-0 h-1/3"
                style={{
                  background: isActive
                    ? 'linear-gradient(to top, rgba(0,0,0,0.28) 0%, transparent 100%)'
                    : 'linear-gradient(to top, rgba(0,0,0,0.10) 0%, transparent 100%)',
                }}
              />
              {/* 활성 반짝임 오버레이 */}
              {isActive && (
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at 70% 20%, rgba(255,255,255,0.18) 0%, transparent 65%)',
                  }}
                />
              )}
              {/* HOT / NEW 배지 — 카드 우상단 */}
              {cat.badge && (
                <span
                  className="absolute right-1.5 top-1.5 z-10 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm"
                  style={
                    isActive
                      ? { background: 'rgba(255,255,255,0.9)', color: '#1f2937' }
                      : { background: cat.badge.idleBg, color: cat.badge.idleColor }
                  }
                >
                  {cat.badge.text}
                </span>
              )}
            </div>

            {/* 텍스트 */}
            <div className="flex flex-1 flex-col justify-center px-2 pb-3 pt-2 text-center">
              <h3
                className="text-sm font-bold tracking-tight leading-tight"
                style={{ color: isActive ? '#ffffff' : cat.idleTitleColor }}
              >
                {t(cat.labelKey)}
              </h3>
              <p
                className="text-xs mt-0.5 leading-tight line-clamp-2"
                style={{ color: isActive ? 'rgba(255,255,255,0.82)' : '#6b7280' }}
              >
                {t(cat.descriptionKey)}
              </p>
            </div>

            {/* 활성 테두리 내부 하이라이트 */}
            {isActive && (
              <div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3)' }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
