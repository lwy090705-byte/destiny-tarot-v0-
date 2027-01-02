'use client'

import { useLanguage } from '@/lib/language-context'
import { getSisterAppBanner, SISTER_APP_PLAY_URL } from '@/lib/i18n/sister-app-banner'

/**
 * 자매 앱 배너 — `운명과 타로`(Play 판) 홈에서 `갓 신내린 AI`(갓 쓴 로봇 도사 1:1 점집)로 보내는 1줄 카드.
 *
 * - 위치: `이번 주 행운번호 3D` 바로 아래 · `✦ 프리미엄` 섹션 바로 위
 *   (2026-12-28 확정 시안 `downloads/cross-promo-mock-2026-12-28` 왼쪽 화면 그대로).
 * - 스타일: `app/globals.css`의 `.sister-banner*` — 남색·보라 글로우 + 금장 테두리.
 * - 문구: 17개국어 `lib/i18n/sister-app-banner.ts` (한국어가 기준 시안).
 * - 아이콘: `public/images/shinaerin-ai-icon.webp` — 신내린 AI 공식 앱 아이콘(오빠 확정본) 축소.
 */
export function SisterAppBanner() {
  const { language } = useLanguage()
  const copy = getSisterAppBanner(language)

  return (
    <a
      className="sister-banner"
      data-lang={language}
      data-testid="sister-app-banner"
      href={SISTER_APP_PLAY_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="sister-banner-frame">
        <span className="sister-banner-inner">
          <span className="sister-banner-star sister-banner-star--a" aria-hidden="true">
            ✦
          </span>
          <span className="sister-banner-star sister-banner-star--b" aria-hidden="true">
            ✦
          </span>
          <span className="sister-banner-icon">
            <img src="/images/shinaerin-ai-icon.webp" alt="" aria-hidden="true" loading="eager" />
          </span>
          <span className="sister-banner-text">
            <span className="sister-banner-row">
              <span className="sister-banner-brand">{copy.brand}</span>
              <span className="sister-banner-dot" aria-hidden="true">
                ·
              </span>
              <span className="sister-banner-tag">{copy.tag}</span>
            </span>
            <span className="sister-banner-sub">{copy.sub}</span>
          </span>
          <span className="sister-banner-side">
            <span className="sister-banner-eye">{copy.free}</span>
            <span className="sister-banner-cta">{copy.cta}</span>
          </span>
        </span>
      </span>
    </a>
  )
}
