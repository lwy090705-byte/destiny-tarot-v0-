/**
 * ✋ 손금 풀이 — 사진 손형 분석 엔진 (기기 안 · 무료 · 결정적)
 * ─────────────────────────────────────────────────────────────────────────────
 *  · MediaPipe Hand Landmarker 가 준 **손 관절 21개 좌표**만으로 측정한다.
 *  · 측정 항목
 *      - 손형 4종(불 · 땅 · 공기 · 물): 손바닥 가로/세로 비율 + 중지 길이/손바닥 비율
 *      - 검지/약지 비율(2D:4D): 검지 길이 ÷ 약지 길이
 *      - 엄지 벌어짐 각도: 엄지(관절 2→4)와 검지(관절 5→8)가 벌어진 각도(도)
 *  · 가는 손금 주름 선(생명선·감정선·두뇌선)은 사진으로 판독하지 않는다 —
 *    그 3개는 사용자가 터치로 직접 고른다(하이브리드).
 *  · 좌표는 브라우저 메모리에서만 계산하고 서버로 보내지 않는다.
 *  · 문장은 두지 않는다 — 모든 안내 문구는 `lib/i18n/palm-reading` 17개국어 키를 쓴다.
 */

import type { RawLandmark } from './palm-reading-mediapipe'

export type PalmHandType = 'fire' | 'earth' | 'air' | 'water'

/** 손형 4종 표시 순서 */
export const PALM_HAND_TYPES: PalmHandType[] = ['fire', 'earth', 'air', 'water']

/** 손형 이모지(화면·카드 공용) */
export const PALM_HAND_EMOJI: Record<PalmHandType, string> = {
  fire: '🔥',
  earth: '🏔️',
  air: '🌬️',
  water: '💧',
}

/**
 * 손바닥 가로/세로 비율 임계값 — 이 값 이상이면 '가로로 넓은 손바닥'
 * (MediaPipe 21관절 실측 4개 샘플 0.61~0.68의 중앙값 기준 · 휴리스틱)
 */
export const PALM_WIDE_THRESHOLD = 0.65
/** 중지 길이/손바닥 비율 임계값 — 이 값 이상이면 '긴 손가락' (4개 샘플 0.78~0.92의 중앙값 기준) */
export const FINGER_LONG_THRESHOLD = 0.85

/** 엄지 벌어짐 각도 구간(도) — 25 미만 좁게 / 25~44 보통 / 45 이상 넓게 */
export const THUMB_ANGLE_CLOSE = 25
export const THUMB_ANGLE_WIDE = 45

export type PalmThumbLevel = 'close' | 'mid' | 'wide'

export type PalmPhotoAnalysis = {
  /** 손형 4종 — 손바닥 비율 × 손가락 비율 2×2 */
  handType: PalmHandType
  /** 손바닥 가로/세로: 너클 폭(관절 5→17) ÷ 손목→중지 너클(0→9) */
  palmRatio: number
  /** 중지 길이/손바닥: 중지(9→12) ÷ 손목→중지 너클(0→9) */
  fingerRatio: number
  /** 검지/약지 비율(2D:4D) = 검지 길이 ÷ 약지 길이 */
  indexRingRatio: number
  /** 엄지 벌어짐 각도(도, 0~90) */
  thumbAngle: number
  /** 엄지 각도 구간 */
  thumbLevel: PalmThumbLevel
  /** 측정에 쓴 관절 개수(항상 21) */
  landmarkCount: number
}

type Pt = { x: number; y: number }

function distance(a: Pt, b: Pt): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/** 관절 사이 거리 합(손가락이 살짝 굽어도 길이를 안정적으로 잰다) */
function chainLength(points: Pt[], indices: number[]): number {
  let sum = 0
  for (let i = 1; i < indices.length; i += 1) {
    sum += distance(points[indices[i - 1]], points[indices[i]])
  }
  return sum
}

function angleBetweenDeg(a: Pt, b: Pt): number {
  const la = Math.hypot(a.x, a.y)
  const lb = Math.hypot(b.x, b.y)
  if (la < 1e-6 || lb < 1e-6) return 0
  const cos = (a.x * b.x + a.y * b.y) / (la * lb)
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI
}

const round2 = (v: number): number => Math.round(v * 100) / 100

export function thumbLevelOf(angle: number): PalmThumbLevel {
  if (angle < THUMB_ANGLE_CLOSE) return 'close'
  if (angle >= THUMB_ANGLE_WIDE) return 'wide'
  return 'mid'
}

/**
 * 손 관절 21개(정규화 0~1 좌표) + 이미지 크기 → 사진 손형 분석.
 * 좌표가 부족하거나 비정상이면 null.
 */
export function analyzeHandLandmarks(
  landmarks: RawLandmark[],
  width: number,
  height: number,
): PalmPhotoAnalysis | null {
  if (!Array.isArray(landmarks) || landmarks.length < 21) return null
  if (!(width > 0) || !(height > 0)) return null

  const pts: Pt[] = []
  for (let i = 0; i < 21; i += 1) {
    const p = landmarks[i]
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null
    pts.push({ x: p.x * width, y: p.y * height })
  }

  // 손바닥: 너클 폭(검지 MCP 5 ~ 소지 MCP 17) ÷ 손목(0) → 중지 MCP(9) 길이
  const palmWidth = distance(pts[5], pts[17])
  const palmLength = distance(pts[0], pts[9])
  if (palmLength < 1e-6) return null
  const palmRatio = palmWidth / palmLength

  // 중지 길이(9→10→11→12) ÷ 손바닥 길이
  const middleLength = chainLength(pts, [9, 10, 11, 12])
  const fingerRatio = middleLength / palmLength

  // 검지(5→8) · 약지(13→16) 길이 — 2D:4D
  const indexLength = chainLength(pts, [5, 6, 7, 8])
  const ringLength = chainLength(pts, [13, 14, 15, 16])
  if (ringLength < 1e-6 || indexLength < 1e-6) return null
  const indexRingRatio = indexLength / ringLength

  // 엄지 벌어짐: 엄지 방향(2→4)과 검지 방향(5→8) 사이 각도
  const thumbVec = { x: pts[4].x - pts[2].x, y: pts[4].y - pts[2].y }
  const indexVec = { x: pts[8].x - pts[5].x, y: pts[8].y - pts[5].y }
  const thumbAngle = Math.max(0, Math.min(90, angleBetweenDeg(thumbVec, indexVec)))

  // 손형 2×2: 가로로 넓은 손바닥(≥0.65) × 긴 손가락(≥0.85)
  const widePalm = palmRatio >= PALM_WIDE_THRESHOLD
  const longFinger = fingerRatio >= FINGER_LONG_THRESHOLD
  let handType: PalmHandType
  if (widePalm && longFinger) handType = 'air'
  else if (widePalm && !longFinger) handType = 'earth'
  else if (!widePalm && longFinger) handType = 'water'
  else handType = 'fire'

  if (
    !Number.isFinite(palmRatio) ||
    !Number.isFinite(fingerRatio) ||
    !Number.isFinite(indexRingRatio) ||
    !Number.isFinite(thumbAngle)
  ) {
    return null
  }

  return {
    handType,
    palmRatio: round2(palmRatio),
    fingerRatio: round2(fingerRatio),
    indexRingRatio: round2(indexRingRatio),
    thumbAngle: Math.round(thumbAngle),
    thumbLevel: thumbLevelOf(thumbAngle),
    landmarkCount: 21,
  }
}

/** 화면·카드에 보여 줄 소수점 2자리 비율 문자열(로케일 소수점 구분자 적용) */
export function formatRatio(value: number, language: string): string {
  try {
    return new Intl.NumberFormat(language, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  } catch {
    return value.toFixed(2)
  }
}
