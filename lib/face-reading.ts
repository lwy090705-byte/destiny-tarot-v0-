/**
 * 🔮 AI 관상 (얼굴형 · 오행상) — 순수 계산 엔진
 * ─────────────────────────────────────────────────────────────────────────────
 * · 사진 모드: 브라우저 안(MediaPipe Face Landmarker 468 특징점)에서 얻은 얼굴 비율을
 *   오행(목·화·토·금·수) 점수로 바꾼다. 원본 사진은 이 모듈로도, 서버로도 넘어오지 않는다
 *   (좌표 배열만 받는다).
 * · 선택형 모드: 얼굴형·눈매·코·입/턱선 칩 4개(각 5가지)를 고르면 같은 점수 체계로
 *   같은 오행 관상 결과를 만든다.
 * · 결과는 참고용 오락 콘텐츠다(과학적·의학적 진단이 아니다). 모든 수식은 결정적이다.
 */

/** AI 관상 결과 열람 1회 포인트 비용 (Play 판) */
export const FACE_READING_COST = 30

export type ElementKey = 'wood' | 'fire' | 'earth' | 'metal' | 'water'

export const ELEMENT_KEYS: ElementKey[] = ['wood', 'fire', 'earth', 'metal', 'water']

export const ELEMENT_HANJA: Record<ElementKey, string> = {
  wood: '木',
  fire: '火',
  earth: '土',
  metal: '金',
  water: '水',
}

/** 결과 화면 막대·레이더·캔버스 카드에 쓰는 오행 색 */
export const ELEMENT_COLORS: Record<ElementKey, string> = {
  wood: '#6fd3a0',
  fire: '#ff9a6b',
  earth: '#e8c86a',
  metal: '#ffe9a8',
  water: '#71b8ff',
}

/** 막대 그라데이션 시작색 */
export const ELEMENT_BAR_FROM: Record<ElementKey, string> = {
  wood: '#2f8f68',
  fire: '#c2410c',
  earth: '#a16207',
  metal: '#b8860b',
  water: '#1d4ed8',
}

export type SubtypeKey =
  | 'wood_strong'
  | 'wood_soft'
  | 'fire_strong'
  | 'fire_soft'
  | 'earth_strong'
  | 'earth_soft'
  | 'metal_strong'
  | 'metal_soft'
  | 'water_strong'
  | 'water_soft'

export const SUBTYPE_KEYS: SubtypeKey[] = [
  'wood_strong', 'wood_soft',
  'fire_strong', 'fire_soft',
  'earth_strong', 'earth_soft',
  'metal_strong', 'metal_soft',
  'water_strong', 'water_soft',
]

export function elementOfSubtype(subtype: SubtypeKey): ElementKey {
  return subtype.split('_')[0] as ElementKey
}

/** 같은 오행이라도 '단단한' 쪽으로 읽히는 두 번째 기운 */
const STRONG_PARTNER: Record<ElementKey, ElementKey[]> = {
  wood: ['earth', 'metal'],
  fire: ['wood', 'earth'],
  earth: ['metal', 'fire'],
  metal: ['earth', 'fire'],
  water: ['metal', 'earth'],
}

/* ── 선택형 모드 칩 ────────────────────────────────────────────── */

export type FaceShapeKey = 'round' | 'oval' | 'long' | 'square' | 'inverted'
export type EyeKey = 'round' | 'soft' | 'upturned' | 'downturned' | 'sharp'
export type NoseKey = 'short' | 'balanced' | 'long' | 'wide' | 'sharp'
export type JawKey = 'soft' | 'slim' | 'round' | 'square' | 'pointed'

export const FACE_SHAPE_KEYS: FaceShapeKey[] = ['round', 'oval', 'long', 'square', 'inverted']
export const EYE_KEYS: EyeKey[] = ['round', 'soft', 'upturned', 'downturned', 'sharp']
export const NOSE_KEYS: NoseKey[] = ['short', 'balanced', 'long', 'wide', 'sharp']
export const JAW_KEYS: JawKey[] = ['soft', 'slim', 'round', 'square', 'pointed']

export interface ManualChoices {
  face: FaceShapeKey
  eyes: EyeKey
  nose: NoseKey
  jaw: JawKey
}

/** 가중치 튜플 순서: [목, 화, 토, 금, 수] */
type Weights = [number, number, number, number, number]

const FACE_WEIGHTS: Record<FaceShapeKey, Weights> = {
  round: [0, 1, 1.5, 0.5, 3],
  oval: [2, 1, 1, 1, 2],
  long: [4, 1, 0.5, 1, 0.5],
  square: [0.5, 0.5, 2.5, 3.5, 0.5],
  inverted: [0.5, 3.5, 0.5, 2.5, 0.5],
}

const EYE_WEIGHTS: Record<EyeKey, Weights> = {
  round: [0.5, 1.5, 0.5, 0, 3],
  soft: [1, 1.5, 1, 0.5, 2.5],
  upturned: [1, 3.5, 0.5, 1, 0.5],
  downturned: [1, 0.5, 2.5, 0.5, 2],
  sharp: [0.5, 1, 0.5, 3.5, 0.5],
}

const NOSE_WEIGHTS: Record<NoseKey, Weights> = {
  short: [0, 2.5, 1.5, 0.5, 0.5],
  balanced: [1, 1, 2, 1.5, 1],
  long: [3, 0.5, 1.5, 1, 0.5],
  wide: [0.5, 0.5, 3.5, 0.5, 1.5],
  sharp: [1, 0.5, 0.5, 3.5, 0.5],
}

const JAW_WEIGHTS: Record<JawKey, Weights> = {
  soft: [0.5, 0.5, 2, 0.5, 3],
  slim: [3, 0.5, 0.5, 1, 1.5],
  round: [0.5, 0.5, 1.5, 0.5, 3.5],
  square: [0.5, 0.5, 3.5, 2.5, 0.5],
  pointed: [0.5, 3, 0.5, 2.5, 0.5],
}

/* ── 결과 타입 ─────────────────────────────────────────────────── */

export interface Sanjeong {
  /** 상정 % (이마 · 초년운) */
  upper: number
  /** 중정 % (눈썹~코끝 · 중년운) */
  middle: number
  /** 하정 % (코끝~턱 · 말년운) */
  lower: number
  /** 삼정 균형 점수 60~99 */
  balance: number
}

export interface FortuneScores {
  wealth: number
  love: number
  social: number
}

/** 사진 모드에서 실제로 측정한 얼굴 비율 — 결과 화면의 '측정값' 줄에 표시한다. */
export interface FaceMeasurements {
  /** 세로 ÷ 가로 (얼굴 길이 비율) */
  faceRatio: number
  /** 양쪽 눈 사이 ÷ 눈 너비 (미간 비율) */
  eyeGap: number
  /** 눈매 상승 각도(도, 위로 올라가면 +) */
  eyeTilt: number
  /** 코 길이(콧대 시작~코밑) ÷ 얼굴 세로 */
  noseRatio: number
  /** 턱선 각도(도) */
  jawAngle: number
}

export interface FaceReadingResult {
  element: ElementKey
  subtype: SubtypeKey
  scores: Record<ElementKey, number>
  sanjeong: Sanjeong
  fortunes: FortuneScores
  source: 'photo' | 'manual'
  measurements?: FaceMeasurements
}

/* ── 공통 유틸 ─────────────────────────────────────────────────── */

const clamp = (min: number, max: number, v: number) => Math.max(min, Math.min(max, v))
const clamp01 = (v: number) => clamp(0, 1, v)

function round1(v: number): number {
  return Math.round(v * 10) / 10
}

/** 원시 가중치 5개를 42~92 범위의 정수 점수로 펼친다(가장 높은 기운이 92). */
function normalizeScores(raw: Record<ElementKey, number>): Record<ElementKey, number> {
  const values = ELEMENT_KEYS.map((k) => raw[k])
  const min = Math.min(...values)
  const max = Math.max(...values)
  const out = {} as Record<ElementKey, number>
  for (const k of ELEMENT_KEYS) {
    out[k] = max - min < 1e-9
      ? 66
      : Math.round(42 + ((raw[k] - min) / (max - min)) * 50)
  }
  return out
}

/** 1위 기운과 2위 기운으로 세부 타입(단단한 쪽/유연한 쪽)을 고른다. */
export function pickSubtype(scores: Record<ElementKey, number>): SubtypeKey {
  const ranked = [...ELEMENT_KEYS].sort((a, b) => scores[b] - scores[a])
  const top = ranked[0]
  const second = ranked[1]
  const strong = STRONG_PARTNER[top].includes(second)
  return `${top}_${strong ? 'strong' : 'soft'}` as SubtypeKey
}

function computeFortunes(scores: Record<ElementKey, number>): FortuneScores {
  const wealth = Math.round(clamp(62, 96, 50 + scores.metal * 0.18 + scores.earth * 0.16 + scores.wood * 0.14))
  const love = Math.round(clamp(62, 96, 52 + scores.water * 0.15 + scores.fire * 0.16 + scores.wood * 0.10))
  const social = Math.round(clamp(62, 96, 52 + scores.fire * 0.14 + scores.metal * 0.15 + scores.earth * 0.10))
  return { wealth, love, social }
}

function computeBalance(upper: number, middle: number, lower: number): number {
  // 황금 삼정 비율(상정 33.3 · 중정 34.5 · 하정 32.2)에서 벗어난 만큼 점수를 깎는다.
  const dev = Math.abs(upper - 33.3) + Math.abs(middle - 34.5) + Math.abs(lower - 32.2)
  return Math.round(clamp(60, 99, 100 - dev * 1.35))
}

/* ── 선택형 모드 ───────────────────────────────────────────────── */

export function computeManualResult(choices: ManualChoices): FaceReadingResult {
  const raw: Record<ElementKey, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 }
  const add = (w: Weights) => {
    ELEMENT_KEYS.forEach((k, i) => {
      raw[k] += w[i]
    })
  }
  add(FACE_WEIGHTS[choices.face])
  add(EYE_WEIGHTS[choices.eyes])
  add(NOSE_WEIGHTS[choices.nose])
  add(JAW_WEIGHTS[choices.jaw])

  const scores = normalizeScores(raw)
  const subtype = pickSubtype(scores)

  // 선택값에서 삼정 비율을 결정적으로 만든다(화·수 기운은 상정, 토·목 기운은 하정 쪽).
  let upper = 33.4 + (scores.fire - scores.water) * 0.10 + (scores.wood - scores.metal) * 0.04
  let lower = 32.6 + (scores.earth - scores.wood) * 0.10 + (scores.metal - scores.fire) * 0.03
  upper = clamp(27, 40, upper)
  lower = clamp(26, 40, lower)
  const roundedUpper = round1(upper)
  const roundedLower = round1(lower)
  const middle = round1(100 - roundedUpper - roundedLower)

  return {
    element: elementOfSubtype(subtype),
    subtype,
    scores,
    sanjeong: {
      upper: roundedUpper,
      middle,
      lower: roundedLower,
      balance: computeBalance(roundedUpper, middle, roundedLower),
    },
    fortunes: computeFortunes(scores),
    source: 'manual',
  }
}

/* ── 사진 모드 (MediaPipe 좌표 → 비율 → 오행 점수) ────────────── */

export interface LandmarkPoint {
  x: number
  y: number
  z?: number
}

type Pt = { X: number; Y: number }

function toPx(p: LandmarkPoint, width: number, height: number): Pt {
  return { X: p.x * width, Y: p.y * height }
}

function dist(a: Pt, b: Pt): number {
  return Math.hypot(a.X - b.X, a.Y - b.Y)
}

/** 점 a에서 b·c를 바라보는 사잇각(도) */
function angleAt(a: Pt, b: Pt, c: Pt): number {
  const v1x = b.X - a.X, v1y = b.Y - a.Y
  const v2x = c.X - a.X, v2y = c.Y - a.Y
  const dot = v1x * v2x + v1y * v2y
  const mag = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y)
  if (mag < 1e-9) return 0
  return (Math.acos(clamp(-1, 1, dot / mag)) * 180) / Math.PI
}

/**
 * MediaPipe Face Landmarker의 468+ 특징점(정규화 좌표)에서 얼굴 비율을 뽑는다.
 * 좌표가 모자라거나 비정상이면 null.
 *
 * 사용하는 표준 랜드마크 번호:
 *  10 이마 위 · 152 턱 끝 · 234/454 좌우 광대 · 127/356 좌우 관자놀이
 *  105/334 눈썹 위 · 168 콧대 시작(미간 아래) · 1 코끝 · 2 코밑
 *  33/263 바깥눈꼬리 · 133/362 안쪽눈꼬리 · 159/145 위·아래 눈꺼풀(왼) · 386/374(오)
 *  172/397 좌우 턱 모서리(광대뼈 아래)
 */
interface FaceAnalysisInternal {
  measurements: FaceMeasurements
  raw: Record<ElementKey, number>
  sanjeong: { upper: number; lower: number }
}

export function measureFaceLandmarks(
  points: LandmarkPoint[],
  width: number,
  height: number,
): FaceMeasurements | null {
  return analyzeLandmarks(points, width, height)?.measurements ?? null
}

function analyzeLandmarks(
  points: LandmarkPoint[],
  width: number,
  height: number,
): FaceAnalysisInternal | null {
  if (!points || points.length < 468 || width <= 0 || height <= 0) return null
  const P = (i: number) => toPx(points[i], width, height)

  const p10 = P(10), p152 = P(152), p234 = P(234), p454 = P(454)
  const p105 = P(105), p334 = P(334)
  const p1 = P(1), p168 = P(168), p2 = P(2)
  const p33 = P(33), p133 = P(133), p263 = P(263), p362 = P(362)
  const p159 = P(159), p145 = P(145), p386 = P(386), p374 = P(374)
  const p172 = P(172), p397 = P(397)

  const faceHeight = dist(p10, p152)
  const faceWidth = dist(p234, p454)
  if (faceHeight < 10 || faceWidth < 10) return null

  const faceRatio = faceHeight / faceWidth

  // 삼정: 이마 위 → 눈썹선 → 코끝 → 턱 끝
  const browY = (p105.Y + p334.Y) / 2
  const upperH = clamp(0, faceHeight, browY - p10.Y)
  const midH = clamp(0, faceHeight, p1.Y - browY)
  const lowerH = clamp(0, faceHeight, p152.Y - p1.Y)

  // 미간: 두 눈 안쪽 사이 ÷ 평균 눈 너비
  const eyeWidthL = dist(p33, p133)
  const eyeWidthR = dist(p263, p362)
  const eyeWidth = (eyeWidthL + eyeWidthR) / 2
  const eyeGap = eyeWidth > 1 ? dist(p133, p362) / eyeWidth : 1

  // 눈매 각도: 안쪽 눈꼬리 대비 바깥 눈꼬리가 위로 올라간 각도(+)
  const tiltL = Math.atan2(p133.Y - p33.Y, Math.abs(p133.X - p33.X)) * 180 / Math.PI
  const tiltR = Math.atan2(p362.Y - p263.Y, Math.abs(p362.X - p263.X)) * 180 / Math.PI
  const eyeTilt = (tiltL + tiltR) / 2

  // 눈 뜬 정도(세로 ÷ 가로) — 둥글수록 큼
  const eyeOpenL = dist(p159, p145) / Math.max(1, eyeWidthL)
  const eyeOpenR = dist(p386, p374) / Math.max(1, eyeWidthR)
  const eyeOpen = (eyeOpenL + eyeOpenR) / 2

  // 코 길이: 콧대 시작 ~ 코밑
  const noseRatio = dist(p168, p2) / faceHeight

  // 턱선 각도: 턱 모서리에서 광대 쪽과 턱 끝을 바라보는 사잇각
  const jawAngle = (angleAt(p172, p234, p152) + angleAt(p397, p454, p152)) / 2

  // 턱 너비 ÷ 광대 너비 (작을수록 뾰족, 클수록 넓적)
  const jawRatio = dist(p172, p397) / faceWidth

  // 좌우 대칭(0~1, 클수록 대칭)
  const dL = dist(p10, p234)
  const dR = dist(p10, p454)
  const sym = 1 - Math.abs(dL - dR) / Math.max(1, dL + dR)
  const sym2 = 1 - Math.abs(dist(p152, p234) - dist(p152, p454)) / Math.max(1, dist(p152, p234) + dist(p152, p454))
  const symmetry = (sym + sym2) / 2

  const upperPct = (upperH / faceHeight) * 100
  const lowerPct = (lowerH / faceHeight) * 100

  // ── 오행 원시 점수(0~1) ──
  // 목(木): 긴 얼굴형 + 긴 코
  const woodRaw = 0.6 * clamp01((faceRatio - 1.32) / 0.42) + 0.4 * clamp01((noseRatio - 0.27) / 0.10)
  // 화(火): 올라간 눈매 + 뾰족한 턱 + 넓은 상정
  const fireRaw =
    0.42 * clamp01((eyeTilt + 3) / 14) +
    0.33 * clamp01((0.78 - jawRatio) / 0.18) +
    0.25 * clamp01((upperPct - 30) / 9)
  // 수(水): 둥근 얼굴 + 둥글고 큰 눈
  const waterRaw = 0.5 * clamp01((1.68 - faceRatio) / 0.38) + 0.5 * clamp01((eyeOpen - 0.24) / 0.26)
  // 토(土): 넓은 턱 + 긴 하정 + 둔탁한 턱선 각도
  const earthRaw =
    0.42 * clamp01((jawRatio - 0.64) / 0.22) +
    0.33 * clamp01((lowerPct - 29) / 9) +
    0.25 * clamp01((jawAngle - 128) / 26)
  // 금(金): 각진 턱선(작은 각) + 날카로운 눈 + 균형 잡힌 대칭
  const metalRaw =
    0.4 * clamp01((128 - jawAngle) / 26) +
    0.3 * clamp01((0.44 - eyeOpen) / 0.18) +
    0.3 * clamp01((symmetry - 0.82) / 0.18)

  void midH

  return {
    measurements: {
      faceRatio: round1(faceRatio),
      eyeGap: round1(eyeGap),
      eyeTilt: Math.round(eyeTilt),
      noseRatio: Math.round(noseRatio * 100) / 100,
      jawAngle: Math.round(jawAngle),
    },
    raw: { wood: woodRaw, fire: fireRaw, earth: earthRaw, metal: metalRaw, water: waterRaw },
    sanjeong: { upper: round1(upperPct), lower: round1(lowerPct) },
  }
}

/** 사진 모드 최종 결과 — 측정 비율과 오행 점수를 합쳐 결과를 만든다. */
export function computePhotoResult(points: LandmarkPoint[], width: number, height: number): FaceReadingResult | null {
  const analysis = analyzeLandmarks(points, width, height)
  if (!analysis) return null
  const scores = normalizeScores(analysis.raw)
  const subtype = pickSubtype(scores)

  const upper = clamp(27, 40, analysis.sanjeong.upper)
  const lower = clamp(26, 40, analysis.sanjeong.lower)
  const roundedUpper = round1(upper)
  const roundedLower = round1(lower)
  const middle = round1(100 - roundedUpper - roundedLower)

  const measurements: FaceMeasurements = { ...analysis.measurements }

  return {
    element: elementOfSubtype(subtype),
    subtype,
    scores,
    sanjeong: {
      upper: roundedUpper,
      middle,
      lower: roundedLower,
      balance: computeBalance(roundedUpper, middle, roundedLower),
    },
    fortunes: computeFortunes(scores),
    source: 'photo',
    measurements,
  }
}

/** 결과 정렬 — 점수가 높은 오행부터 */
export function rankedElements(scores: Record<ElementKey, number>): ElementKey[] {
  return [...ELEMENT_KEYS].sort((a, b) => scores[b] - scores[a])
}

/* ── 결과 리포트 확장 해석용 구간(band) 선택 — 모두 결정적 ──── */

/** 삼정 중 어느 구간이 앞서는지(균형 포함) — 초·중·말년 흐름 해석 키 */
export type SamjeongBand = 'upper' | 'middle' | 'lower' | 'balanced'

export function samjeongBand(s: Sanjeong): SamjeongBand {
  if (s.balance >= 88) return 'balanced'
  const max = Math.max(s.upper, s.middle, s.lower)
  if (max === s.upper) return 'upper'
  if (max === s.middle) return 'middle'
  return 'lower'
}

/** 측정값 5부위별 3구간: 0 = 낮음·좁음·짧음·날렵, 1 = 균형, 2 = 높음·넓음·김·둥금 */
export type MeasureBand = 0 | 1 | 2

export interface MeasureBands {
  faceRatio: MeasureBand
  eyeGap: MeasureBand
  eyeTilt: MeasureBand
  nose: MeasureBand
  jaw: MeasureBand
}

export function measureBands(m: FaceMeasurements): MeasureBands {
  return {
    faceRatio: m.faceRatio < 1.5 ? 0 : m.faceRatio > 1.62 ? 2 : 1,
    eyeGap: m.eyeGap < 0.95 ? 0 : m.eyeGap > 1.15 ? 2 : 1,
    eyeTilt: m.eyeTilt < -1 ? 0 : m.eyeTilt > 3 ? 2 : 1,
    nose: m.noseRatio < 0.3 ? 0 : m.noseRatio > 0.35 ? 2 : 1,
    jaw: m.jawAngle < 128 ? 0 : m.jawAngle > 140 ? 2 : 1,
  }
}
