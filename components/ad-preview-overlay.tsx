'use client'

/**
 * 보상형 광고 미리보기 카운트다운(브리지가 없는 브라우저 검수용).
 * Android 앱에서는 `AdMobBridge.showRewarded` 가 네이티브 광고를 띄우므로 이 화면은 나오지 않는다.
 */

import { useLanguage } from '@/lib/language-context'

export function AdPreviewOverlay({ progress }: { progress: number | null }) {
  const { t } = useLanguage()
  if (progress === null) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('playstore.adPreviewWatching').replace('{progress}', String(progress))}
      data-ad-preview="1"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        className="w-full max-w-xs rounded-2xl px-5 py-5 text-center"
        style={{
          background: 'linear-gradient(160deg, rgba(16,26,79,0.98) 0%, rgba(6,10,30,0.99) 100%)',
          border: '1.5px solid rgba(212,175,55,0.55)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      >
        <p className="text-[13px] font-bold leading-snug" style={{ color: '#f7e7a8' }}>
          {t('playstore.adPreviewWatching').replace('{progress}', String(progress))}
        </p>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full transition-all duration-100"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #fbe7a1 0%, #d9a93c 100%)',
            }}
          />
        </div>
      </div>
    </div>
  )
}
