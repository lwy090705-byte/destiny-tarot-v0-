'use client'

import type { ReactNode } from 'react'
import { ChevronRight, Languages, Play, User } from 'lucide-react'

/**
 * 럭셔리 입장(온보딩) 화면 공통 껍데기 — 2026-12-28 시안.
 *
 * · 상단: 마법사 + 수정구슬 히어로(`/onboarding/hero-wizard.jpg`, 시안에서 글자 영역만 밤하늘로 복원)
 *   위에 "Destiny & Tarot" · 현지어 앱명 · "Discover Your Destiny" 를 실제 텍스트(금빛 그라데이션)로 얹는다.
 *   → 해외 16개 언어에서도 시안의 한글("운명과 타로")이 이미지로 새어 나오지 않는다.
 * · 하단: 다크 네이비 유리 카드 + 금빛 이중 프레임 + 보라 원형 금테 아이콘 배지.
 * · 360×640 작은 폰·키보드 올라온 화면에서도 모달이 화면 밖으로 넘치지 않도록
 *   상단 히어로 높이를 dvh 로 제한(넘치면 아래만 잘림 — 제목 정렬은 cqw 로 유지),
 *   중간 본문만 스크롤(`.onb-body`), CTA 버튼은 항상 하단 고정.
 */

export type OnboardingIconKind = 'languages' | 'user'

const BRAND_LATIN = 'Destiny & Tarot'
const BRAND_TAGLINE = 'Discover Your Destiny'

type OnboardingLuxuryModalProps = {
  /** 기존 모달과 같은 z-index (언어 61 / 닉네임 60) */
  zIndex: number
  icon: OnboardingIconKind
  /** 현지어 앱 이름(t('app.title')) — 'Destiny & Tarot' 과 같으면 중복 표기를 생략한다. */
  appTitle: string
  heading: string
  hint: string
  headingDir?: 'ltr' | 'rtl'
  hintDir?: 'ltr' | 'rtl'
  /** 중간 영역 (스크롤 가능) */
  children: ReactNode
  /** 하단 고정 영역 (CTA 버튼 + 장식) */
  footer: ReactNode
}

export function OnboardingLuxuryModal({
  zIndex,
  icon,
  appTitle,
  heading,
  hint,
  headingDir,
  hintDir,
  children,
  footer,
}: OnboardingLuxuryModalProps) {
  const Icon = icon === 'languages' ? Languages : User
  const nativeTitle = appTitle && appTitle.trim() !== BRAND_LATIN ? appTitle : null

  return (
    <div
      className="onb-overlay fixed inset-0 flex items-center justify-center sm:p-4"
      style={{ zIndex }}
      dir="ltr"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        data-testid="onboarding-luxury-modal"
        className="onb-shell relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-[#07081a] sm:h-auto sm:max-h-[94dvh] sm:rounded-[30px]"
      >
        {/* ── 상단 히어로: 마법사 · 수정구슬 · 왕관 · 밤하늘 ── */}
        <div className="onb-hero relative w-full shrink-0 overflow-hidden">
          <img
            src="/onboarding/hero-wizard.jpg"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="onb-hero-img pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-top"
          />
          <div className="onb-hero-fade" aria-hidden="true" />
          <div className="onb-title-wrap" aria-hidden="true">
            <div className="onb-title-main onb-gold-text">{BRAND_LATIN}</div>
            {nativeTitle && (
              <div className="onb-title-native onb-gold-text" dir={headingDir}>
                {nativeTitle}
              </div>
            )}
            <div className={`onb-title-tag${nativeTitle ? '' : ' onb-title-tag--solo'}`}>
              <span className="onb-tag-line" />
              <span className="onb-tag-diamond" />
              <span className="onb-tag-text">{BRAND_TAGLINE}</span>
              <span className="onb-tag-diamond" />
              <span className="onb-tag-line onb-tag-line--r" />
            </div>
          </div>
        </div>

        {/* ── 하단 카드 ── */}
        <div className="onb-card relative flex min-h-0 flex-1 flex-col">
          <div className="onb-frame-outer" aria-hidden="true" />
          <div className="onb-frame-inner" aria-hidden="true" />

          {/* 상단 중앙 보라 원형 금테 아이콘 배지 */}
          <div
            className="onb-badge absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2"
            aria-hidden="true"
          >
            <div className="onb-badge-ring">
              <div className="onb-badge-core">
                <Icon className="h-[24px] w-[24px] text-[#ffe9a8]" strokeWidth={2.1} />
              </div>
            </div>
          </div>

          <div className="onb-header relative z-10 shrink-0 text-center">
            <h2 className="onb-heading onb-gold-text" dir={headingDir}>
              {heading}
            </h2>
            <p className="onb-hint" dir={hintDir}>
              {hint}
            </p>
          </div>

          {children}

          <div className="onb-footer relative z-10 shrink-0">{footer}</div>
        </div>
      </div>
    </div>
  )
}

type OnboardingCtaButtonProps = {
  onClick: () => void
  label: string
  dir?: 'ltr' | 'rtl'
  /** 시작하기 앞의 재생 아이콘 */
  leading?: 'play' | null
  /** 계속하기 뒤의 화살표 */
  trailing?: 'chevron' | null
  testId?: string
}

/** 시안의 굵은 금테 + 은하수 보라 그라데이션 CTA (높이 56px 고정) */
export function OnboardingCtaButton({
  onClick,
  label,
  dir,
  leading = null,
  trailing = null,
  testId,
}: OnboardingCtaButtonProps) {
  return (
    <button type="button" onClick={onClick} data-testid={testId} className="onb-cta" dir={dir}>
      <span className="onb-cta-gem onb-cta-gem--l" aria-hidden="true" />
      <span className="onb-cta-gem onb-cta-gem--r" aria-hidden="true" />
      {leading === 'play' && (
        <Play
          className="onb-cta-icon h-[18px] w-[18px] shrink-0 fill-[#ffe9a8] text-[#ffe9a8]"
          aria-hidden="true"
        />
      )}
      <span className="onb-cta-label">{label}</span>
      {trailing === 'chevron' && (
        <ChevronRight className="onb-cta-icon h-[22px] w-[22px] shrink-0" strokeWidth={3} aria-hidden="true" />
      )}
    </button>
  )
}

/** 언어 카드 하단의 금빛 별 장식 */
export function OnboardingOrnament() {
  return (
    <div className="onb-ornament" aria-hidden="true">
      <span className="onb-ornament-line onb-ornament-line--l" />
      <svg viewBox="0 0 24 24" fill="none" className="onb-ornament-star">
        <defs>
          <linearGradient id="onb-gold-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff6d2" />
            <stop offset="50%" stopColor="#e0b055" />
            <stop offset="100%" stopColor="#b8842c" />
          </linearGradient>
        </defs>
        <path
          d="M12 1.6 14.5 9.5 22.4 12 14.5 14.5 12 22.4 9.5 14.5 1.6 12 9.5 9.5Z"
          fill="url(#onb-gold-grad)"
          stroke="#ffe9a8"
          strokeWidth="0.7"
        />
      </svg>
      <span className="onb-ornament-line onb-ornament-line--r" />
    </div>
  )
}
