"use client"

/**
 * 홈 화면 2×3 카테고리 카드 바로 위의 「2027 정미년 신년운세」 황금 배너.
 * - 럭셔리 다크 글래스 + 금빛 테두리/글로우 (2×3 카드와 같은 톤)
 * - 대각선 금빛 쉬머 · 테두리 글로우 펄스 · 우측 화살표 반짝임은
 *   `app/globals.css`의 `.ny-banner-*` 클래스가 담당하고,
 *   `prefers-reduced-motion: reduce`에서는 모두 정지한다(정적인 금테는 유지).
 * - 우측 상단에 `무료` / `FREE` 17개국어 뱃지(`ny2027.banner.badge`).
 * - 누르면 사주/운세 화면의 `2027 신년운세` 탭이 열린 상태로 이동한다.
 * - `NEW_YEAR_2027_BANNER_END_KST`(KST) 이후에는 스스로 렌더링을 멈춘다.
 */

import { useEffect, useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { isNewYear2027BannerVisible } from "@/lib/new-year-2027-banner"

interface NewYear2027BannerProps {
  onOpen: () => void
}

export function NewYear2027Banner({ onOpen }: NewYear2027BannerProps) {
  const { t, isLanguageReady } = useLanguage()
  // SSR/CSR 날짜 판정이 갈라지지 않도록 최초 값은 렌더 시점에 계산하고,
  // 마운트 직후 한 번 더 확인한다(자정을 넘겨 열린 탭 대비).
  const [visible, setVisible] = useState(() => isNewYear2027BannerVisible())

  useEffect(() => {
    setVisible(isNewYear2027BannerVisible())
  }, [])

  if (!visible || !isLanguageReady) return null

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={t('ny2027.banner.title')}
      className="relative mb-2 flex w-full items-center gap-3 overflow-hidden rounded-[20px] px-4 py-3 text-left transition-all duration-300 hover:brightness-110 active:scale-[0.985]"
      style={{
        background:
          'linear-gradient(115deg, rgba(92,64,14,0.92) 0%, rgba(52,40,24,0.9) 36%, rgba(14,21,52,0.94) 100%)',
        border: '1.5px solid rgba(251,191,36,0.8)',
        boxShadow:
          '0 10px 30px rgba(2,6,24,0.55), 0 0 24px rgba(212,175,55,0.22), inset 0 1px 0 rgba(255,255,255,0.16)',
        backdropFilter: 'blur(12px) saturate(120%)',
      }}
    >
      {/* 왼쪽 금빛 후광 */}
      <span
        aria-hidden
        className="pointer-events-none absolute -left-10 -top-10 h-32 w-32 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.45) 0%, transparent 68%)' }}
      />
      {/* 상단 유리 반사 */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
        style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.13) 0%, transparent 100%)' }}
      />
      {/* 대각선 금빛 쉬머 (3.9초 주기) */}
      <span aria-hidden className="ny-banner-sheen" />
      {/* 테두리 금빛 글로우 펄스 (4.8초 호흡) */}
      <span aria-hidden className="ny-banner-rim-pulse" />
      {/* 내부 금테 라인 */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[3px] rounded-[17px]"
        style={{ border: '1px solid rgba(247,231,168,0.22)' }}
      />

      {/* 말(정미년) 엠블럼 */}
      <span
        aria-hidden
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[21px] leading-none"
        style={{
          background:
            'linear-gradient(150deg, rgba(255,248,219,0.24) 0%, rgba(212,175,55,0.18) 60%, rgba(212,175,55,0.08) 100%)',
          border: '1px solid rgba(251,191,36,0.7)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3), 0 0 14px rgba(251,191,36,0.28)',
        }}
      >
        🐴
      </span>

      <span className="relative min-w-0 flex-1">
        <span
          className="lux-gold-text block break-words text-[15px] font-extrabold leading-tight"
          style={{ letterSpacing: '0.01em', overflowWrap: 'anywhere' }}
        >
          {t('ny2027.banner.title')}
        </span>
        <span
          className="mt-1 block text-[11.5px] font-semibold leading-tight line-clamp-2"
          style={{ color: '#f4e3ba', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}
        >
          {t('ny2027.banner.subtitle')}
        </span>
      </span>

      {/* 무료 뱃지 + 이동 표시 (세로 스택) */}
      <span className="relative flex shrink-0 flex-col items-center justify-center gap-1">
        <span
          className="inline-flex items-center justify-center rounded-full px-1.5 py-px text-[9.5px] font-black uppercase leading-[1.35] tracking-[0.06em]"
          style={{
            color: '#2a1a03',
            whiteSpace: 'nowrap',
            background:
              'linear-gradient(140deg, #fff6cf 0%, #ffe184 38%, #f0c23c 68%, #c99a24 100%)',
            boxShadow:
              'inset 0 0 0 1px rgba(255,252,236,0.7), inset 0 -1px 0 rgba(120,84,12,0.35), 0 1px 7px rgba(251,191,36,0.5)',
          }}
        >
          {t('ny2027.banner.badge')}
        </span>
        <span
          aria-hidden
          className="ny-banner-arrow-glow relative flex h-7 w-7 items-center justify-center rounded-full text-[15px] font-extrabold leading-none"
          style={{
            paddingBottom: '2px',
            color: '#1a1206',
            background: 'linear-gradient(135deg, rgba(251,191,36,0.98) 0%, rgba(217,119,6,0.98) 100%)',
          }}
        >
          ›
          <span aria-hidden className="ny-banner-glint">✦</span>
        </span>
      </span>
    </button>
  )
}
