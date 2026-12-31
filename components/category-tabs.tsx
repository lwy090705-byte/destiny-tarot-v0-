"use client"

import Image from "next/image"
import type { Category } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"

interface CategoryTabsProps {
  /** 구버전(7161) 셸 잠금 안내(`activeCategory === 'face'`)도 홈이 함께 그린다. */
  activeCategory: Category | 'face'
  onCategoryChange: (category: Category) => void
  /**
   * 구버전(8위 App Studio · 7161) 셸인가 — 정식 메인넷 신버전 전용 기능
   * (`별자리 × 오행` 히어로 카드)에 `🔒 신버전 전용` 배지를 띄운다.
   * 기본 6카테고리(사주·운세·궁합·타로·MBTI·꿈해몽)는 잠그지 않는다.
   */
  legacyLocked?: boolean
}

/** v3 포인트 컬러 — 카드 자체 1.5px 테두리·외곽 글로우·스크림 색조 (rgb 는 쉼표 구분 숫자) */
interface CategoryTheme {
  border: string
  glow: string
  rgb: string
}

interface CategoryConfig {
  id: Category
  labelKey: string
  descriptionKey: string
  image: string
  imageAlt: string
  theme: CategoryTheme
  badge?: {
    text: string
    bg: string
    color: string
  }
}

/**
 * 6개 카테고리를 모두 같은 크기의 카드로 보여준다 (2×3 균형).
 * v3 포인트 컬러 풀블리드: 하나의 사각 버튼 안에 새 아이콘이 `object-fit: cover`로 꽉 차고(이중 금테 0),
 * 하단 전용 다크 그라데이션 스크림 위에 기존 코드 텍스트(제목·부제, 17개국어)를 얹는다.
 * 카드 테두리·글로우·스크림만 각 포인트 컬러로 은은하게 보정한다.
 * 모바일 2열 → 태블릿/데스크톱 3열, 어떤 화면에서도 카드 크기는 동일하다.
 *
 * 맨 위의 `별자리×오행`(East × West)은 2×3 그리드 위의 전체 너비 히어로 카드로 따로 보여
 * 기존 6장 그리드의 균형(2×3)을 그대로 유지한다.
 *
 * v4.0 본진(2027-01-01) — Play 판 8733bc5 홈 아이콘 12종 이식:
 *  · 이 파일은 `별자리×오행`(07) 히어로 + 기본 6종(01~06) 풀블리드 2×3 그리드만 그린다.
 *  · `전생 리포트`·`길일 캘린더`·`손금 풀이`·`AI 관상`·`2027 맞춤 행운 부적` 5종은
 *    `components/home-v4-feature-cards.tsx` 의 `✦ 프리미엄` 박스(2×2 + 가로 배너)로 옮겼다.
 *  · 구버전(7161) 셸에서는 `별자리×오행` 히어로에 `🔒 신버전 전용` 배지를 띄운다.
 */
const FEATURED_CATEGORY: CategoryConfig = {
  id: 'zodiac',
  labelKey: 'category.zodiac',
  descriptionKey: 'category.desc.zodiac',
  image: '/images/home-icons/07-zodiac.webp',
  imageAlt: '별자리 × 오행 — 청록 천구 휠',
  theme: { border: 'rgba(250,204,72,0.96)', glow: '40,186,178,0.46', rgb: '6,40,50' },
  badge: { text: 'NEW', bg: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)', color: '#33230a' },
}

/**
 * 별자리×오행 히어로 카드 — v3 · 딥 청록×골드 포인트.
 * 시안 v3의 배경·테두리·원반 마스크 수치를 그대로 옮겼다.
 * 오른쪽 천구 원반(07-zodiac · 딥 청록×골드)은 액자 없이 128×128로 크게 얹고
 * 원형 페이드 마스크로 배경과 자연스럽게 합성한다(이중 사각 액자 0).
 */
const ZODIAC_TEAL = {
  bg: 'linear-gradient(112deg, rgba(6,40,50,0.98) 0%, rgba(12,70,78,0.97) 44%, rgba(7,44,56,0.98) 74%, rgba(10,60,68,0.97) 100%)',
  border: '1.8px solid rgba(250,204,72,0.96)',
  borderActive: '2px solid rgba(253,214,110,0.98)',
  shadow:
    '0 0 0 1px rgba(250,204,21,0.36), 0 12px 30px rgba(2,6,24,0.55), 0 0 24px rgba(40,186,178,0.46), 0 1px 0 rgba(255,255,255,0.18) inset',
  shadowActive:
    '0 0 0 1px rgba(250,204,21,0.55), 0 12px 34px rgba(250,204,72,0.30), 0 0 28px rgba(40,186,178,0.58), 0 1px 0 rgba(255,255,255,0.22) inset',
  inner: '1px solid rgba(247,231,168,0.30)',
  /** 틸 글로우 — 원반 위에 얹혀 배경과 자연 합성 */
  glow: 'radial-gradient(ellipse at 78% 52%, rgba(52,206,196,0.50) 0%, rgba(16,120,130,0.22) 42%, transparent 68%)',
  /** 천구 원반 원형 페이드 마스크 */
  discMask:
    'radial-gradient(circle at 50% 50%, #000 50%, rgba(0,0,0,0.88) 57%, rgba(0,0,0,0.35) 64%, transparent 70%)',
} as const

const CATEGORY_CONFIG: CategoryConfig[] = [
  {
    id: 'myungli',
    labelKey: 'category.myungli',
    descriptionKey: 'category.desc.myungli',
    image: '/images/home-icons/01-myungli.webp',
    imageAlt: '동양사주 — 팔괘와 태극',
    theme: { border: 'rgba(226,186,78,0.72)', glow: '124,92,255,0.24', rgb: '6,8,28' },
  },
  {
    id: 'daily',
    labelKey: 'category.daily',
    descriptionKey: 'category.desc.daily',
    image: '/images/home-icons/02-daily.webp',
    imageAlt: '오늘의 운세 — 황금 태양',
    theme: { border: 'rgba(251,191,36,0.95)', glow: '250,184,72,0.50', rgb: '26,14,6' },
  },
  {
    id: 'compatibility',
    labelKey: 'category.compatibility',
    descriptionKey: 'category.desc.compatibility',
    image: '/images/home-icons/03-compatibility.webp',
    imageAlt: '궁합 — 겹쳐진 하트',
    theme: { border: 'rgba(240,150,180,0.84)', glow: '236,110,150,0.30', rgb: '30,8,20' },
  },
  {
    id: 'tarot',
    labelKey: 'category.tarot',
    descriptionKey: 'category.desc.tarot',
    image: '/images/home-icons/04-tarot.webp',
    imageAlt: '타로 — 황금 타로 카드',
    theme: { border: 'rgba(226,186,78,0.72)', glow: '124,92,255,0.24', rgb: '6,8,28' },
  },
  {
    id: 'mbti',
    labelKey: 'category.mbti',
    descriptionKey: 'category.desc.mbti',
    image: '/images/home-icons/05-mbti.webp',
    imageAlt: 'MBTI — 빛나는 두뇌',
    theme: { border: 'rgba(156,196,238,0.84)', glow: '104,158,240,0.30', rgb: '8,12,28' },
    badge: { text: 'HOT', bg: '#e11d48', color: '#ffffff' },
  },
  {
    id: 'dream',
    labelKey: 'category.dream',
    descriptionKey: 'category.desc.dream',
    image: '/images/home-icons/06-dream.webp',
    imageAlt: '꿈해몽 — 초승달과 별',
    theme: { border: 'rgba(94,200,200,0.84)', glow: '44,172,182,0.30', rgb: '4,14,22' },
    badge: { text: 'NEW', bg: '#3b5bdb', color: '#ffffff' },
  },
]

export function CategoryTabs({ activeCategory, onCategoryChange, legacyLocked = false }: CategoryTabsProps) {
  const { t } = useLanguage()
  const featuredActive = activeCategory === FEATURED_CATEGORY.id

  /** 구버전 셸 잠금 배지 — 히어로 카드 우상단에 `🔒 신버전 전용` 을 선명하게 보여 준다. */
  const renderLockBadge = (categoryId: string) => (
    <span
      data-legacy-lock-badge={categoryId}
      className="absolute right-2.5 top-2.5 z-30 inline-flex max-w-[64%] items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-extrabold leading-none"
      style={{
        background: 'linear-gradient(180deg, rgba(18,10,44,0.95) 0%, rgba(8,5,22,0.97) 100%)',
        color: '#ffe9a8',
        border: '1px solid rgba(246,211,101,0.88)',
        boxShadow: '0 2px 8px rgba(2,6,24,0.55), 0 0 12px rgba(251,191,36,0.4)',
      }}
    >
      <span aria-hidden>🔒</span>
      <span className="truncate">{t('legacyLock.badge')}</span>
    </span>
  )

  return (
    <>
      {/* ★ 별자리 × 오행 — 2×3 그리드 위의 전체 너비 히어로 카드 (v3 딥 청록×골드) */}
      <button
        type="button"
        data-category={FEATURED_CATEGORY.id}
        onClick={() => onCategoryChange(FEATURED_CATEGORY.id)}
        className="group relative mb-3 block w-full overflow-hidden rounded-[20px] text-left transition-all duration-300 active:scale-[0.98]"
        aria-pressed={featuredActive}
        style={{
          aspectRatio: '2.55 / 1',
          background: ZODIAC_TEAL.bg,
          border: featuredActive ? ZODIAC_TEAL.borderActive : ZODIAC_TEAL.border,
          boxShadow: featuredActive ? ZODIAC_TEAL.shadowActive : ZODIAC_TEAL.shadow,
          transform: featuredActive ? 'scale(1.012)' : 'scale(1)',
          backdropFilter: 'blur(10px) saturate(120%)',
        }}
      >
        {/* 천구 원반(07-zodiac) — 액자 없이 오른쪽에 크게 + 원형 페이드 마스크 */}
        <span
          aria-hidden
          className="pointer-events-none absolute right-[-2px] top-1/2 z-[1] block h-[128px] w-[128px] -translate-y-1/2"
          style={{ WebkitMaskImage: ZODIAC_TEAL.discMask, maskImage: ZODIAC_TEAL.discMask }}
        >
          <img
            src={FEATURED_CATEGORY.image}
            alt={FEATURED_CATEGORY.imageAlt}
            draggable={false}
            className="block h-full w-full object-cover"
          />
        </span>
        {/* 틸 글로우 — 원반 위에 얹혀 배경과 자연 합성 */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{ background: ZODIAC_TEAL.glow }}
        />
        {/* 상단 유리 반사 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-1/3 opacity-60"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, transparent 100%)' }}
        />
        {/* 내부 금테 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-[3px] rounded-[17px]"
          style={{ border: ZODIAC_TEAL.inner }}
        />

        {/* NEW 배지 — 구버전(7161) 셸에서는 🔒 신버전 전용 잠금 배지로 바뀐다 */}
        {legacyLocked
          ? renderLockBadge(FEATURED_CATEGORY.id)
          : FEATURED_CATEGORY.badge && (
              <span
                className="absolute right-2.5 top-2.5 z-20 rounded-full px-2 py-0.5 text-[11px] font-extrabold"
                style={{
                  background: FEATURED_CATEGORY.badge.bg,
                  color: FEATURED_CATEGORY.badge.color,
                  border: '1px solid rgba(255,255,255,0.4)',
                  boxShadow: '0 2px 8px rgba(2,6,24,0.45)',
                }}
              >
                {FEATURED_CATEGORY.badge.text}
              </span>
            )}

        {/* 텍스트 */}
        <div className="absolute inset-y-0 left-0 z-10 flex w-[62%] flex-col justify-center px-4">
          <span
            className="text-[10px] font-extrabold tracking-[0.2em]"
            style={{ color: '#f7d774', textShadow: '0 1px 6px rgba(2,6,24,0.9)' }}
          >
            ✦ EAST × WEST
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
            {t(FEATURED_CATEGORY.labelKey)}
          </h3>
          <p
            className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug"
            style={{ color: featuredActive ? '#ffe9a8' : '#e9d9a3', textShadow: '0 1px 6px rgba(2,6,24,0.9)' }}
          >
            {t(FEATURED_CATEGORY.descriptionKey)}
          </p>
          <span
            className="mt-2 inline-flex w-fit items-center gap-1 rounded-full px-2 py-[2px] text-[10px] font-extrabold"
            style={{
              background: 'rgba(8,12,38,0.72)',
              border: '1px solid rgba(251,191,36,0.65)',
              color: '#ffe9a8',
            }}
          >
            Big 3 × 五行 · 10P ›
          </span>
        </div>
      </button>

      <div className="grid auto-rows-fr grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      {CATEGORY_CONFIG.map((cat) => {
        const isActive = activeCategory === cat.id
        const { border, glow, rgb } = cat.theme
        return (
          <button
            key={cat.id}
            data-category={cat.id}
            onClick={() => onCategoryChange(cat.id)}
            className="group relative h-full w-full overflow-hidden rounded-[20px] transition-all duration-300 active:scale-[0.97]"
            aria-pressed={isActive}
            style={{
              aspectRatio: '1 / 1',
              background: '#120c34',
              border: isActive ? '2px solid rgba(251,191,36,0.95)' : `1.5px solid ${border}`,
              boxShadow: isActive
                ? '0 0 0 1px rgba(250,204,21,0.40), 0 8px 24px rgba(2,6,24,0.5), 0 0 22px rgba(251,184,64,0.52)'
                : `0 8px 24px rgba(2,6,24,0.5), 0 0 18px rgba(${glow}), 0 1px 0 rgba(255,255,255,0.10) inset`,
              transform: isActive ? 'scale(1.02)' : 'scale(1)',
              backdropFilter: 'blur(10px) saturate(120%)',
            }}
          >
            {/* 풀블리드 아이콘 — 카드 전체를 꽉 채운다(이중 액자 0) */}
            <Image
              src={cat.image}
              alt={cat.imageAlt}
              fill
              className="z-[1] object-cover object-center transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 45vw, 30vw"
              style={{ opacity: 1, filter: 'none' }}
            />

            {/* 다크 스크림 — 하단 전용 · 카드 포인트 컬러 색조 */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-[2]"
              style={{
                background: `linear-gradient(180deg, rgba(${rgb},0) 0%, rgba(${rgb},0) 38%, rgba(${rgb},0.28) 55%, rgba(${rgb},0.76) 75%, rgba(${rgb},0.97) 100%)`,
              }}
            />

            {/* 상단 유리 반사 — 은은하게 · 카드 포인트 컬러 색조 */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[22%]"
              style={{
                opacity: 0.66,
                background: `linear-gradient(180deg, rgba(${rgb},0.30) 0%, rgba(${rgb},0.10) 55%, transparent 100%)`,
              }}
            />

            {/* HOT / NEW 배지 — 카드 우상단 */}
            {cat.badge && (
              <span
                className="absolute right-2 top-2 z-20 rounded-full px-2 py-0.5 text-[10px] font-extrabold"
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
          </button>
        )
      })}
    </div>
    </>
  )
}
