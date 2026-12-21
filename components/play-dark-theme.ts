import type { CSSProperties } from 'react'

/**
 * 『운명과 타로』 Play 판 — A안 · 딥 미드나잇 네이비 × 샴페인 골드 공용 토큰.
 *
 * 6개 카테고리(동양사주·오늘의 운세·궁합·타로·MBTI·꿈해몽) 입력/선택/결과 화면에서
 * 흰 카드를 걷어내고 같은 재질로 통일하기 위한 값 모음이다.
 * (mock: downloads/tarot-input-dark-mockup/_work/mock.css)
 */
export const PLAY_COLORS = {
  gold: '#e8c773',
  goldHi: '#f7e3a6',
  goldText: '#f3d98b',
  goldText2: '#e6c46a',
  goldLo: '#c99733',
  goldInk: '#231906',
  text: '#f4f1e6',
  textSoft: '#e9ecf5',
  muted: '#b8c0d9',
  faint: 'rgba(184,192,217,0.62)',
  line: 'rgba(232,199,115,0.42)',
  lineSoft: 'rgba(232,199,115,0.22)',
  lineHair: 'rgba(232,199,115,0.14)',
} as const

/** 카드 표면 — 딥 미드나잇 네이비 유리 + 얇은 금빛 테두리 */
export const PLAY_CARD: CSSProperties = {
  background: 'linear-gradient(180deg, rgba(16,24,48,0.92) 0%, rgba(11,17,36,0.95) 100%)',
  border: '1px solid rgba(232,199,115,0.42)',
  boxShadow:
    '0 16px 40px rgba(2,6,20,0.58), inset 0 1px 0 rgba(255,255,255,0.10), 0 0 24px rgba(232,199,115,0.07)',
  backdropFilter: 'blur(12px) saturate(120%)',
}

/** 카드 안쪽의 보조 패널 — 반투명 유리 + 얇은 금 테두리 */
export const PLAY_SOFT: CSSProperties = {
  background: 'linear-gradient(180deg, rgba(255,255,255,0.065) 0%, rgba(255,255,255,0.02) 100%), rgba(20,32,66,0.55)',
  border: '1px solid rgba(232,199,115,0.22)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 3px 10px rgba(0,0,0,0.22)',
}

/** 더 어두운 함몰 패널(본문 안쪽 박스·읽기 전용 칸) */
export const PLAY_INSET: CSSProperties = {
  background: 'rgba(2,6,24,0.45)',
  border: '1px solid rgba(232,199,115,0.16)',
}

/** 입력/셀렉트 필드 */
export const PLAY_FIELD: CSSProperties = {
  background: 'rgba(6,11,28,0.64)',
  border: '1px solid rgba(232,199,115,0.30)',
  color: '#f4f1e6',
  boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.38), inset 0 0 0 1px rgba(255,255,255,0.02)',
}

/** 미선택 버튼·탭·칩 */
export const PLAY_CHIP: CSSProperties = {
  background:
    'linear-gradient(180deg, rgba(255,255,255,0.065) 0%, rgba(255,255,255,0.015) 100%), rgba(24,37,76,0.56)',
  border: '1px solid rgba(232,199,115,0.22)',
  color: '#f4f1e6',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.09), 0 3px 9px rgba(0,0,0,0.28)',
}

/** 선택된 버튼·탭 */
export const PLAY_CHIP_ON: CSSProperties = {
  background: 'linear-gradient(135deg, #fbeab6 0%, #f3d98b 30%, #e4be60 60%, #c99733 100%)',
  border: '1px solid rgba(255,246,212,0.96)',
  color: '#231906',
  boxShadow:
    '0 6px 20px rgba(232,199,115,0.36), inset 0 1px 0 rgba(255,255,255,0.65), inset 0 -2px 4px rgba(125,82,8,0.28), 0 0 0 3px rgba(232,199,115,0.10)',
}

/** 주요 CTA — 샴페인 골드 그라데이션 + 진한 갈색 글씨 */
export const PLAY_CTA: CSSProperties = {
  background: 'linear-gradient(135deg, #fbeab6 0%, #f3d98b 28%, #e4be60 58%, #c99733 100%)',
  border: '1px solid rgba(255,246,214,0.95)',
  color: '#231906',
  boxShadow:
    '0 12px 30px rgba(232,199,115,0.40), 0 0 0 4px rgba(232,199,115,0.08), inset 0 1px 0 rgba(255,255,255,0.65), inset 0 -3px 5px rgba(120,78,8,0.28)',
}

/** 셀렉트 드롭다운(포털로 body에 붙으므로 배경·테두리·글자색을 직접 지정) */
export const PLAY_SELECT_CONTENT: CSSProperties = {
  background: '#0d1730',
  border: '1px solid rgba(232,199,115,0.45)',
  color: '#f4f1e6',
  boxShadow: '0 16px 40px rgba(2,6,20,0.7), 0 0 0 1px rgba(232,199,115,0.12)',
}

/** 상태 칩(강점/약점·길몽/흉몽·조언/주의 등) — 어두운 딥 틴트 + 밝은 글씨 */
export const PLAY_TINTS = {
  gold: {
    bg: 'rgba(232,199,115,0.14)',
    border: '1px solid rgba(232,199,115,0.40)',
    title: '#f3d98b',
    text: '#f3ecd8',
    dot: '#e8c773',
  },
  green: {
    bg: 'rgba(52,211,153,0.13)',
    border: '1px solid rgba(110,231,183,0.36)',
    title: '#86efac',
    text: '#d9f5ea',
    dot: '#34d399',
  },
  orange: {
    bg: 'rgba(251,146,60,0.13)',
    border: '1px solid rgba(253,186,116,0.36)',
    title: '#fdba74',
    text: '#fbe7d3',
    dot: '#fb923c',
  },
  rose: {
    bg: 'rgba(244,63,94,0.13)',
    border: '1px solid rgba(253,164,175,0.36)',
    title: '#fda4af',
    text: '#f9e1e5',
    dot: '#fb7185',
  },
  violet: {
    bg: 'rgba(139,92,246,0.16)',
    border: '1px solid rgba(196,181,253,0.36)',
    title: '#d8c7ff',
    text: '#e9e2ff',
    dot: '#a78bfa',
  },
  blue: {
    bg: 'rgba(96,165,250,0.14)',
    border: '1px solid rgba(147,197,253,0.36)',
    title: '#bfdbfe',
    text: '#e0edff',
    dot: '#60a5fa',
  },
  slate: {
    bg: 'rgba(148,163,184,0.13)',
    border: '1px solid rgba(203,213,225,0.30)',
    title: '#cbd5e1',
    text: '#e2e8f0',
    dot: '#94a3b8',
  },
} as const

export type PlayTintKey = keyof typeof PLAY_TINTS

export function playTint(key: PlayTintKey, radius = 16): CSSProperties {
  const tint = PLAY_TINTS[key]
  return {
    background: tint.bg,
    border: tint.border,
    borderRadius: radius,
  }
}
