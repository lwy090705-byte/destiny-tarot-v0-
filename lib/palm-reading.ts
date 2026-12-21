/**
 * ✋ 선택형 손금 풀이 — 엔진 · 점수 · SVG 아트 데이터 (비용 0원 · 외부 API 0)
 * ─────────────────────────────────────────────────────────────────────────────
 *  · 사진 업로드 없이 3번의 터치(생명선 · 감정선 · 두뇌선)로 64가지(4×4×4) 조합을 만든다.
 *  · 각 선택지는 재물·연애·건강·추진력 지수에 더해지는 고정 가중치를 가진다.
 *  · 같은 선택지는 언제나 같은 결과를 낸다(결정적 · 로그인·서버 저장 없음).
 *  · 모든 문구는 `lib/i18n/palm-reading`의 17개국어 키를 쓴다(이 파일에는 문장 없음).
 *  · 이 콘텐츠는 전통 손금 문화를 재해석한 엔터테인먼트이며,
 *    과학적 근거나 의학적 진단·수명 예측이 아니다.
 */

/** 손금 풀이 결과 열람 1회 포인트 비용 (Play 판) */
export const PALM_READING_COST = 30

export type PalmLineId = 'life' | 'heart' | 'head'
export type PalmOptionId =
  | 'life-deep'
  | 'life-fine'
  | 'life-short'
  | 'life-double'
  | 'heart-curve'
  | 'heart-straight'
  | 'heart-short'
  | 'heart-wave'
  | 'head-straight'
  | 'head-curve'
  | 'head-short'
  | 'head-forked'
export type PalmStatKey = 'wealth' | 'love' | 'health' | 'drive'

/** 선택 순서(생명선 → 감정선 → 두뇌선) */
export const PALM_LINE_ORDER: PalmLineId[] = ['life', 'heart', 'head']

/** 결과 지수 4종 — 화면·공유 카드의 막대 순서 */
export const PALM_STAT_KEYS: PalmStatKey[] = ['wealth', 'love', 'health', 'drive']

/** 지수 기본값(선택 3개 가중치 합 위에 더해진다) */
const STAT_BASE = 38

export type PalmOption = {
  id: PalmOptionId
  line: PalmLineId
  /** 그 선 안에서의 순서(0~3) — 64조합 인덱스 계산에 사용 */
  index: number
  /** 4대 지수에 더하는 가중치 */
  stats: Record<PalmStatKey, number>
}

/**
 * 12개 선택지 정의(선 3종 × 4가지 모양).
 *  · 가중치 합이 지수 56~91 범위에 고르게 퍼지도록 설계했다.
 *  · 모든 선택지의 가중치 합이 서로 달라 64개 조합의 지수도 서로 다르게 나온다.
 */
export const PALM_OPTIONS: PalmOption[] = [
  // ── 생명선 4종 ──
  { id: 'life-deep', line: 'life', index: 0, stats: { wealth: 8, love: 6, health: 24, drive: 8 } },
  { id: 'life-fine', line: 'life', index: 1, stats: { wealth: 8, love: 8, health: 15, drive: 15 } },
  { id: 'life-short', line: 'life', index: 2, stats: { wealth: 11, love: 7, health: 11, drive: 20 } },
  { id: 'life-double', line: 'life', index: 3, stats: { wealth: 12, love: 11, health: 19, drive: 7 } },
  // ── 감정선 4종 ──
  { id: 'heart-curve', line: 'heart', index: 0, stats: { wealth: 6, love: 24, health: 8, drive: 7 } },
  { id: 'heart-straight', line: 'heart', index: 1, stats: { wealth: 13, love: 13, health: 10, drive: 12 } },
  { id: 'heart-short', line: 'heart', index: 2, stats: { wealth: 12, love: 15, health: 12, drive: 9 } },
  { id: 'heart-wave', line: 'heart', index: 3, stats: { wealth: 9, love: 23, health: 6, drive: 13 } },
  // ── 두뇌선 4종 ──
  { id: 'head-straight', line: 'head', index: 0, stats: { wealth: 24, love: 6, health: 6, drive: 13 } },
  { id: 'head-curve', line: 'head', index: 1, stats: { wealth: 14, love: 13, health: 8, drive: 8 } },
  { id: 'head-short', line: 'head', index: 2, stats: { wealth: 11, love: 8, health: 8, drive: 20 } },
  { id: 'head-forked', line: 'head', index: 3, stats: { wealth: 17, love: 13, health: 9, drive: 11 } },
]

export const PALM_OPTIONS_BY_LINE: Record<PalmLineId, PalmOption[]> = {
  life: PALM_OPTIONS.filter((o) => o.line === 'life'),
  heart: PALM_OPTIONS.filter((o) => o.line === 'heart'),
  head: PALM_OPTIONS.filter((o) => o.line === 'head'),
}

const OPTION_INDEX: Record<PalmOptionId, PalmOption> = PALM_OPTIONS.reduce(
  (acc, o) => {
    acc[o.id] = o
    return acc
  },
  {} as Record<PalmOptionId, PalmOption>,
)

export function getPalmOption(id: PalmOptionId): PalmOption {
  return OPTION_INDEX[id]
}

export type PalmSelection = {
  life: PalmOptionId
  heart: PalmOptionId
  head: PalmOptionId
}

export type PalmResult = {
  selection: PalmSelection
  /** 0~63 — 생명선(0~3)×16 + 감정선(0~3)×4 + 두뇌선(0~3) */
  comboIndex: number
  /** 4대 지수(0~100) */
  stats: Record<PalmStatKey, number>
  /** 종합 점수(0~100) — 네 지수의 평균(반올림) */
  total: number
  /** 가장 높은 지수 */
  topStat: PalmStatKey
  /** 가장 낮은 지수(오늘의 보완 포인트) */
  lowStat: PalmStatKey
}

export function isPalmOptionOfLine(id: string, line: PalmLineId): id is PalmOptionId {
  return id in OPTION_INDEX && OPTION_INDEX[id as PalmOptionId].line === line
}

const clampStat = (v: number): number => Math.max(30, Math.min(99, Math.round(v)))

/**
 * 4대 지수 점수 구간 — 항목별 맞춤 해석 키(`palm.statread.<stat>.<tier>`) 선택에 쓴다.
 *  · 64조합 분포 기준: 높음 ≥ 78 / 보통 68~77 / 성장형 < 68
 */
export type PalmStatTier = 'high' | 'mid' | 'grow'
export const PALM_STAT_TIER_HIGH = 78
export const PALM_STAT_TIER_MID = 68

export function getPalmStatTier(value: number): PalmStatTier {
  if (value >= PALM_STAT_TIER_HIGH) return 'high'
  if (value >= PALM_STAT_TIER_MID) return 'mid'
  return 'grow'
}

/**
 * 검지/약지 비율(2D:4D) 구간 — 약지 우세 < 0.97 / 균형 0.97~1.01 / 검지 우세 > 1.01
 *  · 사진 분석 모드(`photo.indexRingRatio`) 전용 — 수동 선택 모드에서는 쓰지 않는다.
 */
export type PalmRatioTier = 'ring' | 'bal' | 'index'
export const PALM_RATIO_RING_MAX = 0.97
export const PALM_RATIO_INDEX_MIN = 1.01

export function getPalmRatioTier(ratio: number): PalmRatioTier {
  if (ratio < PALM_RATIO_RING_MAX) return 'ring'
  if (ratio > PALM_RATIO_INDEX_MIN) return 'index'
  return 'bal'
}

/** 선택 3개 → 4대 지수·종합 점수·64조합 인덱스 (결정적) */
export function computePalmResult(selection: PalmSelection): PalmResult {
  const life = OPTION_INDEX[selection.life]
  const heart = OPTION_INDEX[selection.heart]
  const head = OPTION_INDEX[selection.head]
  const parts = [life, heart, head]

  const stats = {} as Record<PalmStatKey, number>
  for (const key of PALM_STAT_KEYS) {
    stats[key] = clampStat(STAT_BASE + parts.reduce((sum, p) => sum + p.stats[key], 0))
  }

  let topStat: PalmStatKey = PALM_STAT_KEYS[0]
  let lowStat: PalmStatKey = PALM_STAT_KEYS[0]
  for (const key of PALM_STAT_KEYS) {
    if (stats[key] > stats[topStat]) topStat = key
    if (stats[key] < stats[lowStat]) lowStat = key
  }

  const total = Math.round(
    PALM_STAT_KEYS.reduce((sum, key) => sum + stats[key], 0) / PALM_STAT_KEYS.length,
  )

  return {
    selection,
    comboIndex: life.index * 16 + heart.index * 4 + head.index,
    stats,
    total,
    topStat,
    lowStat,
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
 * SVG 손바닥 아트 — 큰 지도(354×280 좌표계) · 미니 카드(48×48 좌표계)
 *  · mockup-new-features 의 손바닥 라인아트를 그대로 이어받아 선택지마다 선 모양을 바꾼다.
 * ───────────────────────────────────────────────────────────────────────────── */

/** 큰 손 지도 viewBox — 손이 가운데 오도록 좌우 여백을 줄인 좌표계 */
export const PALM_MAP_VIEWBOX = '20 4 268 280'

export const PALM_ART = {
  handPath:
    'M 134 266 C 128 248 118 228 112 210 C 108 198 104 190 98 184 C 84 178 68 168 58 154 C 50 143 52 130 64 126 C 74 123 82 130 88 138 C 94 146 100 154 106 158 L 110 110 C 110 88 111 62 114 48 C 116 37 132 37 134 49 C 137 66 138 90 138 108 L 142 30 C 143 18 160 18 162 30 C 164 52 166 82 166 104 L 176 42 C 178 31 194 32 195 44 C 197 64 197 90 194 112 L 214 64 C 218 53 232 56 231 68 C 228 88 220 112 212 128 C 224 144 230 166 224 194 C 217 222 202 242 196 266 C 178 272 150 272 134 266 Z',
  fingerCreases: [
    'M 117 72 Q 124 75 131 72',
    'M 117 96 Q 125 99 134 96',
    'M 147 54 Q 154 57 161 54',
    'M 146 82 Q 154 85 164 82',
    'M 180 64 Q 187 67 194 64',
    'M 180 90 Q 187 93 194 90',
    'M 217 88 Q 222 91 228 88',
    'M 214 108 Q 219 111 225 108',
    'M 68 142 Q 78 148 88 142',
  ],
  palmCreases: [
    'M 128 200 C 140 192 154 192 168 198',
    'M 176 197 C 190 190 202 192 210 198',
    'M 186 150 C 196 154 204 160 208 168',
    'M 138 258 Q 165 264 192 258',
    'M 142 250 Q 166 256 190 250',
  ],
  /** 장식용 운명선(점선) */
  fateLine: 'M 158 246 C 158 220 162 192 160 166',
  /** 선택지별 큰 손 지도 선 — 배열이면 이중선 */
  lines: {
    'heart-curve': ['M 220 127 C 200 117 178 111 158 107 C 146 104 136 100 128 96'],
    'heart-straight': ['M 220 126 L 126 98'],
    'heart-short': ['M 204 122 C 190 115 172 110 152 107'],
    'heart-wave': [
      'M 220 127 C 212 112 202 128 192 114 C 183 102 172 120 162 108 C 153 99 143 108 132 96',
    ],
    'head-straight': ['M 113 157 L 218 176'],
    'head-curve': ['M 113 157 C 136 166 176 168 216 190'],
    'head-short': ['M 113 157 L 172 168'],
    'head-forked': [
      'M 113 157 L 158 166',
      'M 158 166 C 176 163 196 168 216 178',
      'M 158 166 C 168 178 184 190 202 200',
    ],
    'life-deep': ['M 113 158 C 90 182 92 222 132 254'],
    'life-fine': ['M 113 158 C 105 182 108 222 138 264'],
    'life-short': ['M 113 158 C 104 178 106 198 124 222'],
    'life-double': [
      'M 113 158 C 96 182 98 214 128 248',
      'M 128 160 C 114 182 116 210 142 240',
    ],
  } as Record<PalmOptionId, string[]>,
  /** 선택지마다 큰 선의 굵기(가는 선·두꺼운 선 구분) */
  strokeWidth: {
    'life-deep': 5.6,
    'life-fine': 3.0,
    'life-short': 5.2,
    'life-double': 4.2,
    'heart-curve': 4.8,
    'heart-straight': 4.8,
    'heart-short': 4.2,
    'heart-wave': 4.6,
    'head-straight': 4.8,
    'head-curve': 4.8,
    'head-short': 4.2,
    'head-forked': 4.2,
  } as Record<PalmOptionId, number>,

  /** 미니 카드 48×48 손바닥 */
  miniHand:
    'M13 43 C11 36 10 28 11 21 L13 10 C14 7 18 7 19 10 L20 19 L21 6 C22 3 26 3 27 6 L28 19 L30 8 C31 5 35 6 35 9 L35 20 L38 13 C40 10 43 12 42 15 L38 28 C40 33 38 39 34 43 Z',
  miniLines: {
    'heart-curve': ['M37 27 C32 22 25 21 18 24'],
    'heart-straight': ['M37 26 L17 25'],
    'heart-short': ['M34 25 C29 23 25 23 21 24'],
    'heart-wave': ['M37 26 C33 21 29 30 25 25 C22 21 19 29 16 26'],
    'life-deep': ['M17 29 C14 33 15 38 21 43'],
    'life-fine': ['M17 29 C16 34 18 39 24 44'],
    'life-short': ['M17 29 C15 32 16 36 19 39'],
    'life-double': ['M17 29 C14 33 16 38 21 42', 'M21 30 C19 33 20 36 24 39'],
    'head-straight': ['M18 30 L37 33'],
    'head-curve': ['M18 30 C24 32 30 32 36 37'],
    'head-short': ['M18 30 L28 32'],
    'head-forked': ['M18 30 L27 32', 'M27 32 L36 34', 'M27 32 C30 35 33 37 36 38'],
  } as Record<PalmOptionId, string[]>,
  miniStrokeWidth: {
    'life-deep': 2.5,
    'life-fine': 1.7,
    'life-short': 2.4,
    'life-double': 2.0,
    'heart-curve': 2.2,
    'heart-straight': 2.2,
    'heart-short': 2.0,
    'heart-wave': 2.2,
    'head-straight': 2.2,
    'head-curve': 2.2,
    'head-short': 2.0,
    'head-forked': 2.0,
  } as Record<PalmOptionId, number>,
} as const

/** 선 색 — 생명선 호박금 · 감정선 로즈 · 두뇌선 바이올렛 */
export const PALM_LINE_COLORS: Record<PalmLineId, { from: string; mid: string; to: string; glow: string }> = {
  life: { from: '#fff6d4', mid: '#fbbf24', to: '#f59e0b', glow: 'rgba(251,191,36,0.75)' },
  heart: { from: '#ffe8f3', mid: '#f472b6', to: '#db2777', glow: 'rgba(244,114,182,0.72)' },
  head: { from: '#efe6ff', mid: '#a78bfa', to: '#7c3aed', glow: 'rgba(167,139,250,0.72)' },
}

/** 선택지 id → 선 색 */
export function palmOptionColor(id: PalmOptionId): { from: string; mid: string; to: string; glow: string } {
  return PALM_LINE_COLORS[OPTION_INDEX[id].line]
}
