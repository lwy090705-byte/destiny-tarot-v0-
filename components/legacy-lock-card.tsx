'use client'

/**
 * 구버전(8위 App Studio · 7161) 셸 전용 잠금 안내 카드.
 *
 * mm9 안내 팝업이 약속한 "정식 메인넷 신버전 전용" 기능(`전생 리포트` · `별자리 × 오행`)을
 * 구버전 셸에서 열려고 할 때, 실제 기능 화면 대신 이 카드를 보여 준다.
 * 버튼을 누르면 mm9 안내 팝업을 다시 연다(닫았어도 강제로).
 *
 * 타로는 잠그지 않는다 — 이 카드는 두 기능에만 쓴다.
 */

import { useLanguage } from '@/lib/language-context'
import { openMigrationModal } from '@/lib/legacy-shell'

export type LegacyLockFeature = 'pastlife' | 'zodiac' | 'talisman' | 'palm' | 'face' | 'calendar'

const FEATURE_TITLE_KEY: Record<LegacyLockFeature, string> = {
  pastlife: 'category.pastlife',
  zodiac: 'category.zodiac',
  talisman: 'talisman.title',
  palm: 'category.palm',
  face: 'category.face',
  calendar: 'category.calendar',
}

export function LegacyLockCard({ feature }: { feature: LegacyLockFeature }) {
  const { language, t } = useLanguage()
  const isRtl = language === 'ar'

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="legacy-lock-card"
      data-legacy-lock-card={feature}
      className="flex flex-col items-center px-3 py-7 text-center"
    >
      <span
        aria-hidden
        className="flex h-14 w-14 items-center justify-center rounded-full text-[26px] leading-none"
        style={{
          background:
            'radial-gradient(circle at 35% 30%, rgba(74,38,132,0.95) 0%, rgba(22,10,52,0.95) 100%)',
          border: '1.5px solid rgba(246,211,101,0.78)',
          boxShadow: '0 0 18px rgba(251,191,36,0.42), inset 0 1px 0 rgba(255,255,255,0.22)',
        }}
      >
        🔒
      </span>

      <span
        data-testid="legacy-lock-card-badge"
        className="mt-3 inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-extrabold leading-none"
        style={{
          background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)',
          color: '#33230a',
          border: '1px solid rgba(255,255,255,0.4)',
          boxShadow: '0 2px 8px rgba(2,6,24,0.45)',
        }}
      >
        <span aria-hidden>🔒</span>
        <span className="truncate">{t('legacyLock.badge')}</span>
      </span>

      <h3
        className="mt-3 text-[19px] font-extrabold leading-tight tracking-tight"
        style={{
          background: 'linear-gradient(180deg, #fff8dc 0%, #f7e7a8 40%, #e8c86a 70%, #d4af37 100%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          filter: 'drop-shadow(0 2px 6px rgba(2,6,24,0.85))',
        }}
      >
        {t(FEATURE_TITLE_KEY[feature])}
      </h3>

      <p
        data-testid="legacy-lock-card-body"
        className="mt-2 max-w-[300px] text-[13px] font-semibold leading-relaxed"
        style={{ color: '#d9cbf7', wordBreak: 'keep-all', overflowWrap: 'anywhere' }}
      >
        {t('legacyLock.body')}
      </p>

      <button
        type="button"
        data-testid="legacy-lock-open"
        onClick={() => openMigrationModal()}
        className="mt-4 w-full max-w-[300px] rounded-full px-4 py-3 text-[13.5px] font-extrabold leading-tight transition-all active:scale-[0.98]"
        style={{
          background:
            'linear-gradient(180deg, #fff0a8 0%, #ffd452 18%, #ffb31f 52%, #f08a08 78%, #d97200 100%)',
          color: '#2a1400',
          border: '2px solid #ffe9a8',
          boxShadow:
            '0 0 18px rgba(255,190,50,0.55), 0 6px 20px rgba(255,140,0,0.35), inset 0 2px 0 rgba(255,255,255,0.75)',
        }}
      >
        {t('legacyLock.open')} ›
      </button>

      <p className="mt-2.5 text-[11.5px] font-bold leading-snug" style={{ color: '#ffe08a' }}>
        ✦ {t('mm.keepSafe')} ✦
      </p>
    </div>
  )
}
