'use client'

import type { CSSProperties } from 'react'
import { useLanguage } from '@/lib/language-context'

interface HomeFeatureButtonsProps {
  onUsageGuideClick: () => void
  onAnnouncementsClick: () => void
}

/**
 * 이용방법 · 공지사항 — 반투명 다크 사파이어 글래스 + 금테두리 버튼.
 * (기존 클릭 동작·번역 키는 그대로 유지)
 */
export function HomeFeatureButtons({
  onUsageGuideClick,
  onAnnouncementsClick,
}: HomeFeatureButtonsProps) {
  const { t, isLanguageReady } = useLanguage()

  if (!isLanguageReady) return null

  const glassButton: CSSProperties = {
    background:
      'linear-gradient(180deg, rgba(26,38,96,0.78) 0%, rgba(10,16,48,0.86) 55%, rgba(8,12,38,0.9) 100%)',
    border: '1.5px solid rgba(212,175,55,0.75)',
    boxShadow:
      '0 8px 26px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.16), 0 0 18px rgba(212,175,55,0.12)',
    backdropFilter: 'blur(12px) saturate(120%)',
  }

  const labelStyle: CSSProperties = {
    color: '#fff8dc',
    textShadow: '0 1px 4px rgba(0,0,0,0.65), 0 0 12px rgba(212,175,55,0.35)',
  }

  return (
    <div className="mb-2 flex gap-[11px]">
      <button
        type="button"
        onClick={onUsageGuideClick}
        className="relative flex h-[52px] flex-1 items-center overflow-hidden rounded-[19px] transition-all active:scale-[0.98] hover:brightness-110"
        style={glassButton}
        aria-label={t('home.buttons.usageGuide')}
      >
        {/* 상단 유리 하이라이트 */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[19px]"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, transparent 100%)',
          }}
        />
        <span className="absolute left-3.5 select-none text-lg leading-none" aria-hidden>
          📖
        </span>
        <span
          className="flex-1 text-center text-[15px] font-bold"
          style={labelStyle}
          suppressHydrationWarning
        >
          {t('home.buttons.usageGuide')}
        </span>
      </button>

      <button
        type="button"
        onClick={onAnnouncementsClick}
        className="relative flex h-[52px] flex-1 items-center overflow-hidden rounded-[19px] transition-all active:scale-[0.98] hover:brightness-110"
        style={glassButton}
        aria-label={t('home.buttons.announcements')}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[19px]"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, transparent 100%)',
          }}
        />
        <span className="absolute left-3.5 select-none text-lg leading-none" aria-hidden>
          📢
        </span>
        <span
          className="flex-1 text-center text-[15px] font-bold"
          style={labelStyle}
          suppressHydrationWarning
        >
          {t('home.buttons.announcements')}
        </span>
      </button>
    </div>
  )
}
