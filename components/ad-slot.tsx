'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/lib/language-context'
import { IS_PLAYSTORE } from '@/lib/platform'
import { hideAdMobBanner, initInterstitialGate, showAdMobBanner, type AdPlacement } from '@/lib/admob'

/**
 * AdMob 배너 자리 (Play 스토어 빌드).
 *
 * Android 껍데기는 배너를 **네이티브 뷰**로 화면 위에 얹는다. 웹은 그 자리에
 * 높이만 잡아 두고(콘텐츠를 가리지 않게), 브리지가 없으면(브라우저 미리보기)
 * 점선 테두리의 "광고 영역" 표시만 그린다. 가짜 광고 이미지를 만들지 않는다.
 *
 * Pi 빌드는 이 컴포넌트를 아예 그리지 않는다(웹은 애드센스 사용).
 */
export function AdSlot({
  placement,
  className = '',
}: {
  placement: AdPlacement
  className?: string
}) {
  const { t } = useLanguage()
  const [native, setNative] = useState(false)

  useEffect(() => {
    if (!IS_PLAYSTORE) return
    // 홈(앱) 진입 즉시 전면 광고 20분 쿨다운의 '앱을 켠 시각'을 기록한다.
    initInterstitialGate()
    let cancelled = false
    void showAdMobBanner(placement).then((res) => {
      if (!cancelled) setNative(res.native)
    })
    return () => {
      cancelled = true
      void hideAdMobBanner()
    }
  }, [placement])

  if (!IS_PLAYSTORE) return null

  return (
    <div
      data-ad-slot={placement}
      className={`mx-auto w-full max-w-lg px-4 ${className}`}
      aria-label={t('playstore.adPlaceholder')}
    >
      <div
        className="flex h-[56px] w-full items-center justify-center rounded-xl"
        style={{
          border: native ? 'none' : '1px dashed rgba(128,128,128,0.45)',
          background: native ? 'transparent' : 'rgba(128,128,128,0.06)',
        }}
      >
        {!native && (
          <span className="text-[11px] tracking-wide" style={{ color: 'rgba(128,128,128,0.75)' }}>
            {t('playstore.adPlaceholder')}
          </span>
        )}
      </div>
    </div>
  )
}
