"use client"

import Image from "next/image"
import Link from "next/link"
import type { Category } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"
import { PALM_ART } from "@/lib/palm-reading"
import { openMigrationModal } from "@/lib/legacy-shell"

interface CategoryTabsProps {
  activeCategory: Category
  onCategoryChange: (category: Category) => void
  /**
   * 구버전(8위 App Studio · 7161) 셸인가 — 정식 메인넷 신버전 전용 기능
   * (`전생 리포트` · `별자리 × 오행`)의 히어로 카드에 `🔒 신버전 전용` 배지를 띄운다.
   * 타로 카드는 잠그지 않는다.
   */
  legacyLocked?: boolean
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
 * 맨 위의 `전생 리포트`(Past Life Archive)와 `별자리×오행`(East × West)은 2×3 그리드 위의
 * 전체 너비 히어로 카드로 따로 보여 기존 6장 그리드의 균형(2×3)을 그대로 유지한다.
 * 두 히어로 카드는 높이(aspectRatio 2.55/1)·라운드(20px)·패딩·타이포 구조가 완전히 같다.
 */
const FEATURED_CATEGORY: CategoryConfig = {
  id: 'zodiac',
  labelKey: 'category.zodiac',
  descriptionKey: 'category.desc.zodiac',
  image: '/icons/zodiac.jpg',
  imageAlt: '별자리 × 오행 — 천구 휠',
  badge: { text: 'NEW', bg: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)', color: '#33230a' },
}

/**
 * 별자리×오행 히어로 카드 — 2안 · 딥 청록(틸) & 골드 테마.
 * 시안(render.py "2")의 배경·테두리·블렌드 레이어를 그대로 옮겼다.
 * 원반·마스크·오라 반지름은 390px 폰 기준 px(원판 34px, 금테 41~46px 등)를
 * 카드 2.55:1 비율의 퍼센트 타원(ellipse 가로% 세로%)으로 환산해,
 * 360~430px 어떤 폭에서도 천구 휠 원반과 정렬이 어긋나지 않게 했다.
 */
const ZODIAC_TEAL = {
  bg: 'linear-gradient(115deg, rgba(6,44,52,0.97) 0%, rgba(12,80,88,0.95) 42%, rgba(8,56,70,0.96) 70%, rgba(12,74,86,0.94) 100%)',
  border: '1.8px solid rgba(250,204,72,0.96)',
  borderActive: '2px solid rgba(253,214,110,0.98)',
  shadow:
    '0 0 0 1px rgba(250,204,21,0.42), 0 12px 30px rgba(2,6,24,0.55), 0 0 24px rgba(45,212,191,0.42), inset 0 1px 0 rgba(255,255,255,0.20)',
  shadowActive:
    '0 0 0 1px rgba(250,204,21,0.55), 0 12px 34px rgba(250,204,72,0.30), 0 0 28px rgba(45,212,191,0.58), inset 0 1px 0 rgba(255,255,255,0.24)',
  imgFilter: 'saturate(1.08) brightness(1.03)',
  imgFilterActive: 'saturate(1.14) brightness(1.06)',
  scrim:
    'linear-gradient(90deg, rgba(3,26,34,0.95) 0%, rgba(5,36,44,0.80) 42%, rgba(8,54,62,0.16) 74%, rgba(8,50,58,0.32) 100%)',
  inner: '1px solid rgba(153,246,228,0.36)',
  tint: 'linear-gradient(115deg, #0a3a44 0%, #0e5e68 42%, #0b4454 70%, #0e5666 100%)',
  // 원판 내부(34→39px)는 color 블렌드(#12626f) 마스크로 보라색 잔존을 제거
  disc: '#12626f',
  discMask:
    'radial-gradient(ellipse 11.73% 30.43% at 74.2% 52%, #000 0 87.18%, transparent 100%)',
  // 금테 41px 크림-골드 링 하이라이트 + 청록 확산광 (screen)
  aura:
    'radial-gradient(ellipse 14.14% 36.68% at 74.2% 52%, transparent 0 78.72%, rgba(255,226,140,0.50) 87.23%, rgba(251,191,36,0.12) 93.62%, transparent 100%), radial-gradient(ellipse 24.07% 62.43% at 74.2% 52%, rgba(255,230,150,0.36) 0%, rgba(251,191,36,0.16) 15%, rgba(45,212,191,0.22) 45%, rgba(20,184,166,0.08) 72.5%, transparent 100%)',
} as const

/**
 * 전생 리포트 히어로 카드 — 2탄 · 오픈! (보라 & 골드).
 * 바로 아래 `별자리×오행` 카드와 똑같은 껍데기(aspectRatio 2.55/1 · rounded-[20px] · 금테 · 내부 금테 ·
 * 왼쪽 텍스트 px-4)를 쓰고, 색 기운과 우측 풀블리드 배경 아트만 다르다.
 * 배경 아트는 v4.0 전생 리포트 일러스트(`/icons/pastlife-v4.jpg`, 원본 `08-pastlife.png`)를
 * 금테 아이콘 박스 없이 카드 우측에 풀블리드로 깔고 왼쪽 텍스트 쪽으로 마스크·스크림 페이드한다.
 */
const PASTLIFE_VIOLET = {
  bg: 'linear-gradient(115deg, rgba(24,18,66,0.97) 0%, rgba(52,36,116,0.95) 42%, rgba(28,18,72,0.96) 70%, rgba(46,32,104,0.94) 100%)',
  border: '1.8px solid rgba(250,204,72,0.96)',
  borderActive: '2px solid rgba(253,214,110,0.98)',
  shadow:
    '0 0 0 1px rgba(250,204,21,0.42), 0 12px 30px rgba(2,6,24,0.55), 0 0 24px rgba(139,92,246,0.42), inset 0 1px 0 rgba(255,255,255,0.20)',
  shadowActive:
    '0 0 0 1px rgba(250,204,21,0.55), 0 12px 34px rgba(250,204,72,0.30), 0 0 28px rgba(139,92,246,0.58), inset 0 1px 0 rgba(255,255,255,0.24)',
  scrim:
    'linear-gradient(90deg, rgba(10,8,40,0.96) 0%, rgba(14,10,52,0.90) 34%, rgba(18,12,58,0.60) 48%, rgba(20,14,64,0.16) 62%, rgba(20,14,64,0.0) 74%, rgba(20,14,64,0.0) 100%)',
  // 풀블리드 배경 아트를 왼쪽 텍스트 영역 쪽으로 부드럽게 페이드 (이미지 자체를 투명하게) — 별자리×오행 카드와 같은 방식
  artFade:
    'linear-gradient(90deg, transparent 0%, transparent 50%, rgba(0,0,0,0.14) 54%, rgba(0,0,0,0.52) 61%, rgba(0,0,0,0.88) 68%, #000 76%, #000 100%)',
  imgFilter: 'saturate(1.06) brightness(1.03)',
  imgFilterActive: 'saturate(1.12) brightness(1.06)',
  inner: '1px solid rgba(196,181,253,0.36)',
} as const

const PASTLIFE_CATEGORY = {
  id: 'pastlife' as Category,
  labelKey: 'category.pastlife',
  descriptionKey: 'category.desc.pastlife',
  image: '/icons/pastlife-v4.jpg',
  imageAlt: '전생 리포트 — 아르카나 항해선',
  eyebrow: '✦ PAST LIFE ARCHIVE',
  meta: 'ARCANA 24 · 10P ›',
} as const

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

export function CategoryTabs({ activeCategory, onCategoryChange, legacyLocked = false }: CategoryTabsProps) {
  const { t } = useLanguage()
  const featuredActive = activeCategory === FEATURED_CATEGORY.id
  const pastlifeActive = activeCategory === PASTLIFE_CATEGORY.id

  /** 구버전 셸 잠금 배지 — 두 히어로 카드 우상단에 `🔒 신버전 전용` 을 선명하게 보여 준다. */
  const renderLockBadge = (categoryId: string) => (
    <span
      data-legacy-lock-badge={categoryId}
      className="absolute right-2.5 top-2.5 z-10 inline-flex max-w-[64%] items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-extrabold leading-none"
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

  const talismanActive = activeCategory === 'talisman'
  const palmActive = activeCategory === 'palm'

  // 🔮 AI 관상 카드 — 정상 모드에서는 /face-reading 으로 이동하는 Link,
  // 구버전(7161) 셸에서는 누르면 mm9 안내 팝업을 다시 여는 button 으로 그린다.
  const faceCardClass =
    'group relative mb-3 flex w-full items-center gap-3 overflow-hidden rounded-[20px] px-3.5 py-3 text-left transition-all duration-300 active:scale-[0.98]'
  const faceCardStyle = {
    background:
      'linear-gradient(120deg, rgba(57,26,96,0.96) 0%, rgba(20,14,58,0.97) 52%, rgba(74,46,8,0.94) 100%)',
    border: '1.5px solid rgba(212,175,55,0.6)',
    boxShadow:
      '0 10px 26px rgba(4,1,16,0.5), inset 0 1px 0 rgba(255,255,255,0.12), 0 0 18px rgba(212,175,55,0.16)',
  }
  const faceCardInner = (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute -left-6 top-0 h-full w-24 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 40% 50%, rgba(244,114,182,0.28) 0%, rgba(244,114,182,0) 70%)',
        }}
      />
      <span
        aria-hidden
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[22px] leading-none"
        style={{
          background: 'linear-gradient(150deg, rgba(74,38,132,0.95) 0%, rgba(22,10,52,0.95) 100%)',
          border: '1.5px solid rgba(246,211,101,0.75)',
          boxShadow: '0 0 14px rgba(251,191,36,0.4), inset 0 1px 0 rgba(255,255,255,0.22)',
        }}
      >
        🔮
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span
            className="block text-[15px] font-black leading-tight tracking-tight line-clamp-2"
            style={{ color: '#ffe9a8', textShadow: '0 1px 8px rgba(120,60,0,0.6)' }}
          >
            {t('category.face')}
          </span>
          <span
            className="shrink-0 rounded-full px-1.5 py-[1px] text-[8.5px] font-black"
            style={{ background: 'linear-gradient(135deg, #f7e7a8 0%, #d4af37 100%)', color: '#3a2400' }}
          >
            {t('category.free.face')}
          </span>
          {!legacyLocked && (
            <span
              className="shrink-0 rounded-full px-1.5 py-[1px] text-[8.5px] font-black"
              style={{ background: 'rgba(8,12,38,0.72)', border: '1px solid rgba(251,191,36,0.65)', color: '#ffe9a8' }}
            >
              {t('face.card.badge')}
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-[10.5px] leading-snug text-[#d9c9a3] line-clamp-2">
          {t('category.desc.face')}
        </span>
      </span>
      <span aria-hidden className="relative shrink-0 text-[18px] leading-none text-[#f6d365]">
        ›
      </span>
    </>
  )

  return (
    <div>
    <>
      {/* ★ 전생 리포트 — 2×3 그리드 위의 전체 너비 히어로 카드 (별자리×오행 카드와 같은 높이·라운드·패딩) */}
      <button
        type="button"
        data-category={PASTLIFE_CATEGORY.id}
        onClick={() => onCategoryChange(PASTLIFE_CATEGORY.id)}
        className="group relative mb-3 block w-full overflow-hidden rounded-[20px] text-left transition-all duration-300 active:scale-[0.98]"
        aria-pressed={pastlifeActive}
        style={{
          aspectRatio: '2.55 / 1',
          background: PASTLIFE_VIOLET.bg,
          border: pastlifeActive ? PASTLIFE_VIOLET.borderActive : PASTLIFE_VIOLET.border,
          boxShadow: pastlifeActive ? PASTLIFE_VIOLET.shadowActive : PASTLIFE_VIOLET.shadow,
          transform: pastlifeActive ? 'scale(1.012)' : 'scale(1)',
          backdropFilter: 'blur(10px) saturate(120%)',
        }}
      >
        {/* 풀블리드 배경 아트 — 별자리×오행 카드의 우측 천체 아트처럼 카드 전체에 깔고 왼쪽 텍스트 쪽으로 페이드 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ WebkitMaskImage: PASTLIFE_VIOLET.artFade, maskImage: PASTLIFE_VIOLET.artFade }}
        >
          <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
            <Image
              src={PASTLIFE_CATEGORY.image}
              alt=""
              fill
              className="object-contain"
              sizes="(max-width: 768px) 60vw, 320px"
              style={{
                objectPosition: 'right center',
                transform: 'scale(1.24)',
                transformOrigin: 'right 55%',
                opacity: pastlifeActive ? 0.98 : 0.96,
                filter: pastlifeActive ? PASTLIFE_VIOLET.imgFilterActive : PASTLIFE_VIOLET.imgFilter,
              }}
            />
          </div>
        </div>
        {/* 보라 기운 광채 — 텍스트 뒤 은은한 확산 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 42% 70% at 22% 54%, rgba(167,139,250,0.22) 0%, rgba(124,92,255,0.08) 46%, transparent 72%)',
          }}
        />
        {/* 왼쪽 텍스트 가독성 스크림 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: PASTLIFE_VIOLET.scrim }}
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
          style={{ border: PASTLIFE_VIOLET.inner }}
        />
        {pastlifeActive && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(ellipse at 20% 0%, rgba(167,139,250,0.24) 0%, transparent 60%)' }}
          />
        )}

        {/* 2탄 · 오픈! 배지 — 구버전(7161) 셸에서는 🔒 신버전 전용 잠금 배지로 바뀐다 */}
        {legacyLocked ? (
          renderLockBadge(PASTLIFE_CATEGORY.id)
        ) : (
          <span
            className="absolute right-2.5 top-2.5 z-10 rounded-full px-2 py-0.5 text-[11px] font-extrabold"
            style={{
              background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)',
              color: '#33230a',
              border: '1px solid rgba(255,255,255,0.4)',
              boxShadow: '0 2px 8px rgba(2,6,24,0.45)',
            }}
          >
            {t('teaser.t2.openBadge')}
          </span>
        )}

        {/* 텍스트 */}
        <div className="absolute inset-y-0 left-0 z-10 flex w-[64%] flex-col justify-center px-4">
          <span
            className="text-[10px] font-extrabold tracking-[0.2em]"
            style={{ color: '#f7d774', textShadow: '0 1px 6px rgba(2,6,24,0.9)' }}
          >
            {PASTLIFE_CATEGORY.eyebrow}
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
            {t(PASTLIFE_CATEGORY.labelKey)}
          </h3>
          <p
            className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug"
            style={{ color: pastlifeActive ? '#e9dcff' : '#d9cbf7', textShadow: '0 1px 6px rgba(2,6,24,0.9)' }}
          >
            {t(PASTLIFE_CATEGORY.descriptionKey)}
          </p>
          <span
            className="mt-2 inline-flex w-fit items-center gap-1 rounded-full px-2 py-[2px] text-[10px] font-extrabold"
            style={{
              background: 'rgba(8,12,38,0.72)',
              border: '1px solid rgba(251,191,36,0.65)',
              color: '#ffe9a8',
            }}
          >
            {PASTLIFE_CATEGORY.meta}
          </span>
        </div>
      </button>

      {/* ★ 별자리 × 오행 — 2×3 그리드 위의 전체 너비 히어로 카드 */}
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
        <Image
          src={FEATURED_CATEGORY.image}
          alt={FEATURED_CATEGORY.imageAlt}
          fill
          className="object-cover transition-all duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 92vw, 640px"
          style={{
            objectPosition: '72% 42%',
            opacity: featuredActive ? 0.96 : 0.92,
            filter: featuredActive ? ZODIAC_TEAL.imgFilterActive : ZODIAC_TEAL.imgFilter,
          }}
        />
        {/* 틸 틴트 — 카드 전체를 lighten 으로 물들여 남색 배경을 청록으로 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: ZODIAC_TEAL.tint,
            mixBlendMode: 'lighten',
          }}
        />
        {/* 원판 내부 마스크 — 보라색 잔존 제거(color 블렌드 #12626f) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: ZODIAC_TEAL.disc,
            mixBlendMode: 'color',
            WebkitMaskImage: ZODIAC_TEAL.discMask,
            maskImage: ZODIAC_TEAL.discMask,
          }}
        />
        {/* 왼쪽 텍스트 가독성 스크림 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: ZODIAC_TEAL.scrim,
          }}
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
          style={{ border: ZODIAC_TEAL.inner }}
        />
        {featuredActive && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(ellipse at 20% 0%, rgba(45,212,191,0.24) 0%, transparent 60%)' }}
          />
        )}

        {/* NEW 배지 — 구버전(7161) 셸에서는 🔒 신버전 전용 잠금 배지로 바뀐다 */}
        {legacyLocked
          ? renderLockBadge(FEATURED_CATEGORY.id)
          : FEATURED_CATEGORY.badge && (
              <span
                className="absolute right-2.5 top-2.5 z-10 rounded-full px-2 py-0.5 text-[11px] font-extrabold"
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
        <div className="absolute inset-y-0 left-0 z-10 flex w-[68%] flex-col justify-center px-4">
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
        {/* 금테 링 하이라이트 + 청록 확산광 — 텍스트 위에 screen 블렌드로 얹는다 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: ZODIAC_TEAL.aura,
            mixBlendMode: 'screen',
          }}
        />
      </button>

      {/* ✋ 손금 풀이 — 사진 분석(기기 내 MediaPipe) + 3단계 터치 보정, 무료. 누르면 바로 풀이 화면이 열린다. */}
      <button
        type="button"
        data-category="palm"
        onClick={() => onCategoryChange('palm')}
        aria-pressed={palmActive}
        className="group relative mb-3 flex w-full items-center gap-3 overflow-hidden rounded-[20px] px-3.5 py-3 text-left transition-all duration-300 active:scale-[0.98]"
        style={{
          background:
            'linear-gradient(120deg, rgba(57,26,96,0.96) 0%, rgba(20,14,58,0.97) 52%, rgba(74,46,8,0.94) 100%)',
          border: palmActive ? '2px solid rgba(253,214,110,0.98)' : '1.5px solid rgba(212,175,55,0.6)',
          boxShadow: palmActive
            ? '0 0 0 1px rgba(250,204,21,0.5), 0 12px 32px rgba(250,204,72,0.28), 0 0 24px rgba(212,175,55,0.32), inset 0 1px 0 rgba(255,255,255,0.22)'
            : '0 10px 26px rgba(4,1,16,0.5), inset 0 1px 0 rgba(255,255,255,0.12), 0 0 18px rgba(212,175,55,0.16)',
          transform: palmActive ? 'scale(1.012)' : 'scale(1)',
        }}
      >
        {legacyLocked && renderLockBadge('palm')}
        <span
          aria-hidden
          className="pointer-events-none absolute -left-6 top-0 h-full w-24 opacity-70"
          style={{
            background:
              'radial-gradient(circle at 40% 50%, rgba(244,114,182,0.28) 0%, rgba(244,114,182,0) 70%)',
          }}
        />
        <span
          aria-hidden
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          style={{
            background: 'linear-gradient(150deg, rgba(74,38,132,0.95) 0%, rgba(22,10,52,0.95) 100%)',
            border: '1.5px solid rgba(246,211,101,0.75)',
            boxShadow: '0 0 14px rgba(251,191,36,0.4), inset 0 1px 0 rgba(255,255,255,0.22)',
          }}
        >
          <svg viewBox="0 0 48 48" width="27" height="27" style={{ display: 'block' }}>
            <path
              d={PALM_ART.miniHand}
              fill="rgba(124,58,237,0.28)"
              stroke="rgba(247,231,168,0.75)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M37 26 L17 25" fill="none" stroke="#f472b6" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M18 30 L37 33" fill="none" stroke="#a78bfa" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M17 29 C14 33 15 38 21 43" fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </span>
        <span className="relative min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <span
              className="block text-[15px] font-black tracking-tight"
              style={{ color: '#ffe9a8', textShadow: '0 1px 8px rgba(120,60,0,0.6)' }}
            >
              {t('category.palm')}
            </span>
            <span
              className="shrink-0 rounded-full px-1.5 py-[1px] text-[8.5px] font-black"
              style={{ background: 'linear-gradient(135deg, #f7e7a8 0%, #d4af37 100%)', color: '#3a2400' }}
            >
              {t('palm.free')}
            </span>
            <span
              className="shrink-0 rounded-full px-1.5 py-[1px] text-[8.5px] font-black"
              style={{ background: 'rgba(8,12,38,0.72)', border: '1px solid rgba(251,191,36,0.65)', color: '#ffe9a8' }}
            >
              TEST
            </span>
          </span>
          <span className="mt-0.5 block text-[10.5px] leading-snug text-[#d9c9a3]">
            {t('category.desc.palm')}
          </span>
        </span>
        <span aria-hidden className="relative shrink-0 text-[18px] leading-none text-[#f6d365]">
          ›
        </span>
      </button>

      {/* 📅 길일 캘린더 — 테스트 버전(PR Preview) 진입용 전체 너비 히어로 카드.
          다크 보라·골드 럭셔리 톤(시안 calendar-pastlife-mockup)과 같은 계열. */}
      <button
        type="button"
        data-category="calendar"
        onClick={() => onCategoryChange('calendar')}
        aria-pressed={activeCategory === 'calendar'}
        className="group relative mb-3 block w-full overflow-hidden rounded-[20px] text-left transition-all duration-300 active:scale-[0.98]"
        style={{
          aspectRatio: '2.55 / 1',
          background:
            'linear-gradient(120deg, rgba(44,20,96,0.97) 0%, rgba(24,14,66,0.96) 48%, rgba(66,42,10,0.94) 100%)',
          border:
            activeCategory === 'calendar'
              ? '2px solid rgba(253,214,110,0.98)'
              : '1.8px solid rgba(250,204,72,0.9)',
          boxShadow:
            activeCategory === 'calendar'
              ? '0 0 0 1px rgba(250,204,21,0.55), 0 12px 34px rgba(250,204,72,0.3), 0 0 26px rgba(168,85,247,0.5), inset 0 1px 0 rgba(255,255,255,0.24)'
              : '0 0 0 1px rgba(250,204,21,0.32), 0 12px 30px rgba(2,6,24,0.55), 0 0 22px rgba(168,85,247,0.32), inset 0 1px 0 rgba(255,255,255,0.18)',
          transform: activeCategory === 'calendar' ? 'scale(1.012)' : 'scale(1)',
          backdropFilter: 'blur(10px) saturate(120%)',
        }}
      >
        {/* 오른쪽 달력 엠블럼 — 투표 B안 미니 엠블럼(emblem-calendar.webp) 재사용 */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-0 w-[46%]">
          <Image
            src="/images/vote/emblem-calendar.webp"
            alt=""
            fill
            sizes="(max-width: 768px) 42vw, 300px"
            className="object-contain object-right"
            style={{
              opacity: activeCategory === 'calendar' ? 1 : 0.92,
              filter: 'drop-shadow(0 4px 18px rgba(251,191,36,0.45))',
              right: 6,
            }}
          />
        </div>
        {/* 왼쪽 가독성 스크림 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(20,10,58,0.96) 0%, rgba(22,12,62,0.84) 46%, rgba(22,12,56,0.10) 76%, rgba(22,10,50,0.28) 100%)',
          }}
        />
        {/* 상단 유리 반사 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/3"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, transparent 100%)' }}
        />
        {/* 내부 테두리 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-[3px] rounded-[17px]"
          style={{ border: '1px solid rgba(176,156,255,0.3)' }}
        />
        {activeCategory === 'calendar' && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(ellipse at 20% 0%, rgba(168,85,247,0.28) 0%, transparent 60%)' }}
          />
        )}
        {/* TEST 배지 — 구버전(7161) 셸에서는 🔒 신버전 전용 잠금 배지로 바뀐다 */}
        {legacyLocked ? (
          renderLockBadge('calendar')
        ) : (
          <span
            className="absolute right-2.5 top-2.5 z-10 rounded-full px-2 py-0.5 text-[10px] font-extrabold"
            style={{
              background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)',
              color: '#33230a',
              border: '1px solid rgba(255,255,255,0.4)',
              boxShadow: '0 2px 8px rgba(2,6,24,0.45)',
            }}
          >
            {t('category.badge.calendar')}
          </span>
        )}
        {/* 텍스트 */}
        <div className="absolute inset-y-0 left-0 z-10 flex w-[64%] flex-col justify-center px-4">
          <span
            className="text-[10px] font-extrabold tracking-[0.2em]"
            style={{ color: '#f7d774', textShadow: '0 1px 6px rgba(2,6,24,0.9)' }}
          >
            ✦ AUSPICIOUS DAY
          </span>
          <h3
            dir="auto"
            className="mt-1 text-[19px] font-extrabold leading-tight tracking-tight"
            style={{
              background: 'linear-gradient(180deg, #fff8dc 0%, #f7e7a8 40%, #e8c86a 70%, #d4af37 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              filter: 'drop-shadow(0 2px 6px rgba(2,6,24,0.85))',
            }}
          >
            {t('category.calendar')}
          </h3>
          <p
            dir="auto"
            className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug"
            style={{
              color: activeCategory === 'calendar' ? '#ffe9a8' : '#e9d9a3',
              textShadow: '0 1px 6px rgba(2,6,24,0.9)',
            }}
          >
            {t('category.desc.calendar')}
          </p>
          <span
            className="mt-2 inline-flex w-fit items-center gap-1 rounded-full px-2 py-[2px] text-[10px] font-extrabold"
            style={{
              background: 'rgba(8,12,38,0.72)',
              border: '1px solid rgba(251,191,36,0.65)',
              color: '#ffe9a8',
            }}
          >
            {t('category.meta.calendar')}
          </span>
        </div>
      </button>

      {/* 🔮 AI 관상 — 얼굴형·오행상 (별도 화면 /face-reading 으로 이동, 무료).
          구버전(7161) 셸에서는 🔒 잠금 배지를 띄우고 누르면 mm9 안내 팝업을 다시 연다. */}
      {legacyLocked ? (
        <button
          type="button"
          data-category="face"
          onClick={() => openMigrationModal()}
          className={faceCardClass}
          style={faceCardStyle}
        >
          {faceCardInner}
          {renderLockBadge('face')}
        </button>
      ) : (
        <Link href="/face-reading" data-category="face" className={faceCardClass} style={faceCardStyle}>
          {faceCardInner}
        </Link>
      )}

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

    {/* 2027 맞춤 행운 부적 — 기존 6카드 2×3 그리드는 그대로 두고,
        아래 전체 너비 입구로 독립 연결한다. */}
    <button
      type="button"
      data-category="talisman"
      onClick={() => onCategoryChange('talisman')}
      aria-pressed={talismanActive}
      className="relative mt-3 flex min-h-[84px] w-full items-center gap-3.5 overflow-hidden rounded-[22px] px-4 py-[15px] text-left transition-all duration-300 active:scale-[0.985]"
      style={{
        background: talismanActive
          ? 'linear-gradient(120deg, rgba(92,52,140,0.96) 0%, rgba(40,18,78,0.98) 48%, rgba(108,70,12,0.96) 100%)'
          : 'linear-gradient(120deg, rgba(56,28,104,0.92) 0%, rgba(24,14,58,0.96) 52%, rgba(82,48,10,0.92) 100%)',
        border: talismanActive
          ? '2px solid rgba(251,191,36,0.98)'
          : '1.5px solid rgba(212,175,55,0.62)',
        boxShadow: talismanActive
          ? '0 0 0 1px rgba(251,191,36,0.55), 0 12px 32px rgba(251,191,36,0.28), inset 0 1px 0 rgba(255,255,255,0.2)'
          : '0 10px 26px rgba(4,1,16,0.5), inset 0 1px 0 rgba(255,255,255,0.12), 0 0 18px rgba(212,175,55,0.16)',
      }}
    >
      {legacyLocked && renderLockBadge('talisman')}
      <span
        aria-hidden
        className="pointer-events-none absolute -left-6 top-0 h-full w-28 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 40% 50%, rgba(251,191,36,0.35) 0%, rgba(251,191,36,0) 70%)',
        }}
      />
      <span
        aria-hidden
        className="relative flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full text-[26px]"
        style={{
          background: 'linear-gradient(150deg, rgba(88,44,146,0.98) 0%, rgba(24,10,56,0.98) 100%)',
          border: '1.5px solid rgba(246,211,101,0.78)',
          boxShadow: '0 0 14px rgba(251,191,36,0.4), inset 0 1px 0 rgba(255,255,255,0.22)',
        }}
      >
        🧿
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span
            className="block text-[17.5px] font-black leading-tight tracking-tight line-clamp-2"
            style={{ color: '#ffe9a8', textShadow: '0 1px 8px rgba(120,60,0,0.6)' }}
          >
            {t('talisman.title')}
          </span>
          <span
            className="shrink-0 rounded-full px-2 py-[2px] text-[9.5px] font-black"
            style={{ background: 'linear-gradient(135deg, #f7e7a8 0%, #d4af37 100%)', color: '#3a2400' }}
          >
            {t('talisman.entryBadge')}
          </span>
        </span>
        <span className="mt-1 block text-[11.5px] leading-snug text-[#d9c9a3] line-clamp-2">
          {t('talisman.entrySubtitle')}
        </span>
      </span>
      <span aria-hidden className="relative shrink-0 text-[21px] leading-none text-[#f6d365]">
        ›
      </span>
    </button>
    </div>
  )
}
