import type { LevelTierKey } from '@/lib/level-system'

/**
 * v4 dark-purple & gold luxury tier card themes.
 * Every value is a ready-to-use CSS string / hex so the card can be painted
 * with inline styles (no Tailwind class scanning needed).
 */
export type LevelCardTheme = {
  /** card body gradient */
  cardBg: string
  /** resting hairline border colour */
  border: string
  /** border colour of the current tier (bright gold) */
  borderActive: string
  /** rgb triple used for glows / auras */
  glowRgb: string
  /** tier title colour */
  titleColor: string
  /** points value colour */
  pointColor: string
  /** divider between title and points */
  divider: string
  /** circular LV medal face gradient */
  medalHi: string
  medalMid: string
  medalLo: string
  medalBorder: string
  medalText: string
  /** small crown chip */
  crownColor: string
  chipBg: string
  chipBorder: string
  chipText: string
}

export const LEVEL_CARD_THEMES: Record<LevelTierKey, LevelCardTheme> = {
  // LV.1 마스터 — 태양 · 버건디 & 골드
  master: {
    cardBg: 'linear-gradient(135deg, #4a1526 0%, #30102f 46%, #1d0a26 100%)',
    border: 'rgba(245,208,111,0.58)',
    borderActive: 'rgba(255,226,140,0.98)',
    glowRgb: '251,191,36',
    titleColor: '#f9dc8a',
    pointColor: '#fde7a8',
    divider: 'rgba(245,208,111,0.30)',
    medalHi: '#ffe9a8',
    medalMid: '#e8b64a',
    medalLo: '#8a5a14',
    medalBorder: 'rgba(255,238,178,0.9)',
    medalText: '#2a1804',
    crownColor: '#ffe6a0',
    chipBg: 'linear-gradient(180deg, rgba(120,74,14,0.55), rgba(60,32,8,0.6))',
    chipBorder: 'rgba(245,208,111,0.55)',
    chipText: '#fbe3a0',
  },
  // LV.2 현자 — 달+수정구 · 문라이트 인디고 & 실버
  sage: {
    cardBg: 'linear-gradient(135deg, #1b2f62 0%, #161c46 48%, #110e34 100%)',
    border: 'rgba(203,213,255,0.48)',
    borderActive: 'rgba(235,242,255,0.98)',
    glowRgb: '191,219,254',
    titleColor: '#e8eeff',
    pointColor: '#f1f5ff',
    divider: 'rgba(203,213,255,0.26)',
    medalHi: '#f6f8ff',
    medalMid: '#b9c4e6',
    medalLo: '#56618c',
    medalBorder: 'rgba(236,242,255,0.9)',
    medalText: '#141a38',
    crownColor: '#e6ecff',
    chipBg: 'linear-gradient(180deg, rgba(70,84,140,0.55), rgba(28,36,80,0.62))',
    chipBorder: 'rgba(203,213,255,0.5)',
    chipText: '#e8eeff',
  },
  // LV.3 해석자 — 타로+눈 · 로얄 바이올렛 & 골드
  reader: {
    cardBg: 'linear-gradient(135deg, #3a2274 0%, #28145a 48%, #180c3e 100%)',
    border: 'rgba(245,208,111,0.55)',
    borderActive: 'rgba(255,226,140,0.98)',
    glowRgb: '196,150,255',
    titleColor: '#f9dc8a',
    pointColor: '#fde7a8',
    divider: 'rgba(245,208,111,0.28)',
    medalHi: '#ffe9a8',
    medalMid: '#e0b24c',
    medalLo: '#7e5214',
    medalBorder: 'rgba(255,238,178,0.9)',
    medalText: '#2a1804',
    crownColor: '#ffe6a0',
    chipBg: 'linear-gradient(180deg, rgba(96,54,170,0.6), rgba(46,22,96,0.66))',
    chipBorder: 'rgba(245,208,111,0.55)',
    chipText: '#fbe3a0',
  },
  // LV.4 탐구자 — 나침반 · 앰버 브론즈 & 골드
  explorer: {
    cardBg: 'linear-gradient(135deg, #4b2c10 0%, #311c1b 48%, #1e1122 100%)',
    border: 'rgba(245,190,110,0.55)',
    borderActive: 'rgba(255,222,150,0.98)',
    glowRgb: '245,170,60',
    titleColor: '#fbd590',
    pointColor: '#fde0a4',
    divider: 'rgba(245,190,110,0.28)',
    medalHi: '#ffe2ac',
    medalMid: '#dd9a48',
    medalLo: '#7c4714',
    medalBorder: 'rgba(255,228,176,0.9)',
    medalText: '#2a1604',
    crownColor: '#ffdfa0',
    chipBg: 'linear-gradient(180deg, rgba(130,76,26,0.58), rgba(60,32,14,0.64))',
    chipBorder: 'rgba(245,190,110,0.55)',
    chipText: '#fde0a4',
  },
  // LV.5 수련생 — 마법책 · 딥 사파이어 & 실버
  trainee: {
    cardBg: 'linear-gradient(135deg, #122e5e 0%, #111e4a 48%, #0d1134 100%)',
    border: 'rgba(170,200,255,0.46)',
    borderActive: 'rgba(228,240,255,0.98)',
    glowRgb: '125,180,255',
    titleColor: '#e2ecff',
    pointColor: '#eef4ff',
    divider: 'rgba(170,200,255,0.26)',
    medalHi: '#f4f8ff',
    medalMid: '#b7c5e8',
    medalLo: '#4f5d8c',
    medalBorder: 'rgba(232,240,255,0.9)',
    medalText: '#121a3a',
    crownColor: '#e2ecff',
    chipBg: 'linear-gradient(180deg, rgba(56,88,158,0.58), rgba(22,36,86,0.64))',
    chipBorder: 'rgba(170,200,255,0.5)',
    chipText: '#e6efff',
  },
  // LV.6 입문자 — 보라 수정 · 미스틱 퍼플 & 크리스탈
  beginner: {
    cardBg: 'linear-gradient(135deg, #331c66 0%, #24114a 48%, #170b32 100%)',
    border: 'rgba(206,160,255,0.46)',
    borderActive: 'rgba(236,214,255,0.98)',
    glowRgb: '206,150,255',
    titleColor: '#f3e6ff',
    pointColor: '#fde7a8',
    divider: 'rgba(206,160,255,0.26)',
    medalHi: '#f1e2ff',
    medalMid: '#b48be8',
    medalLo: '#5a3392',
    medalBorder: 'rgba(238,222,255,0.9)',
    medalText: '#1c0c3a',
    crownColor: '#fbe3a0',
    chipBg: 'linear-gradient(180deg, rgba(92,54,160,0.58), rgba(44,22,88,0.64))',
    chipBorder: 'rgba(206,160,255,0.5)',
    chipText: '#fbe3a0',
  },
}

export function getLevelCardTheme(key: LevelTierKey): LevelCardTheme {
  return LEVEL_CARD_THEMES[key]
}
