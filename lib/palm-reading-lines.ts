/**
 * ✋ 손금 선(감정선 · 두뇌선 · 생명선) 기기 내 세그멘테이션 — 무료 · 서버 전송 0
 * ─────────────────────────────────────────────────────────────────────────────
 *  · 모델: palm-line-reader (MIT License, Copyright (c) 2026 Sam Barber)
 *      https://github.com/samuelwbarber/palm-line-reader — models/student_fp16.onnx
 *      전처리·후처리 상수는 원본 web/palmLines.js · models/model_meta.json 과 동일하게 맞췄다.
 *      (정규화·RGB 순서가 어긋나면 출력이 깨지므로 원본 구현을 그대로 따른다.)
 *  · onnxruntime-web(CDN 스크립트)은 첫 사진 분석 때만 동적으로 불러오고,
 *    모델(.onnx)은 같은 출처의 정적 파일(`/models/palm-lines/student_fp16.onnx`)로 받는다.
 *  · 사진은 MediaPipe Hand Landmarker의 손 관절 21개로 만든 정사각 크롭(오른손은 좌우 반전)만
 *    기기 안에서 추론하고, 사진·좌표·마스크는 서버로 보내지 않는다.
 *  · 마스크(512×512, 0 배경 · 1 감정선 · 2 두뇌선 · 3 생명선)에서
 *    길이(주축 범위) · 굴곡(직선 잔차) · 물결(2차 곡선 잔차) · 굵기 · 가지(2번째 성분) · 확신도(softmax)
 *    를 재어 기존 4종 선택지(생명선·감정선·두뇌선 각 4개)로 자동 매칭한다.
 *  · 자동 매칭은 참고용 추정이며, 사용자가 3단계 선택 화면에서 직접 보정할 수 있다.
 */

import type { RawLandmark } from './palm-reading-mediapipe'
import type { PalmOptionId } from './palm-reading'
import { buildAutoLevelsCanvas } from './vision-photo-utils'

export type PalmLineKey = 'heart' | 'head' | 'life'
export const PALM_LINE_KEYS: PalmLineKey[] = ['heart', 'head', 'life']

/** 클래스 인덱스 — 모델 출력 순서(0 배경, 1 heart, 2 head, 3 life) */
export const PALM_LINE_CLASS: Record<PalmLineKey, 1 | 2 | 3> = { heart: 1, head: 2, life: 3 }

/** 사진 오버레이 색 — 감정선 로즈 · 두뇌선 바이올렛 · 생명선 에메랄드 */
export const PALM_LINE_OVERLAY_RGB: Record<PalmLineKey, [number, number, number]> = {
  heart: [251, 113, 133],
  head: [139, 122, 255],
  life: [52, 211, 153],
}

export const PALM_LINE_MODEL_SIZE = 512
export const PALM_LINE_MODEL_URL = '/models/palm-lines/student_fp16.onnx'
const ORT_VERSION = '1.20.1'
const ORT_SCRIPT_URL = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/ort.min.js`
const ORT_WASM_PATH = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`

const IMAGENET_MEAN = [0.485, 0.456, 0.406]
const IMAGENET_STD = [0.229, 0.224, 0.225]

/* ─────────────────────────────────────────────────────────────────────────────
 * onnxruntime-web (CDN) 로더 — 한 번만 불러오고 실패하면 다음 호출에서 재시도
 * ───────────────────────────────────────────────────────────────────────────── */

type OrtTensor = { data: Float32Array }
type OrtSession = {
  inputNames: string[]
  outputNames: string[]
  run: (feeds: Record<string, unknown>) => Promise<Record<string, OrtTensor>>
}
type OrtModule = {
  env: { wasm: { wasmPaths?: string; numThreads?: number }; logLevel?: string }
  Tensor: new (type: string, data: Float32Array, dims: number[]) => unknown
  InferenceSession: {
    create: (url: string, options: Record<string, unknown>) => Promise<OrtSession>
  }
}

declare global {
  interface Window {
    ort?: OrtModule
    __palmOrt?: OrtModule
    __palmOrtState?: 'loading' | 'ready' | 'failed'
    __palmOrtError?: string
  }
}

let ortPromise: Promise<OrtModule> | null = null

export function loadOrt(): Promise<OrtModule> {
  if (typeof window === 'undefined') return Promise.reject(new Error('no_window'))
  if (window.__palmOrt) return Promise.resolve(window.__palmOrt)
  if (window.ort) {
    window.__palmOrt = window.ort
    return Promise.resolve(window.ort)
  }
  if (ortPromise) return ortPromise

  ortPromise = new Promise<OrtModule>((resolve, reject) => {
    let settled = false
    const cleanup = () => {
      window.removeEventListener('palm-ort-ready', onReady)
      window.removeEventListener('palm-ort-failed', onFail)
      window.clearTimeout(timer)
    }
    const onReady = () => {
      if (settled) return
      const mod = window.__palmOrt
      if (!mod) {
        onFail()
        return
      }
      settled = true
      cleanup()
      resolve(mod)
    }
    const onFail = () => {
      if (settled) return
      settled = true
      cleanup()
      ortPromise = null
      reject(new Error(window.__palmOrtError || 'ort_load_failed'))
    }
    const timer = window.setTimeout(() => {
      if (settled) return
      window.__palmOrtState = 'failed'
      onFail()
    }, 25_000)

    window.addEventListener('palm-ort-ready', onReady)
    window.addEventListener('palm-ort-failed', onFail)
    window.__palmOrtState = 'loading'

    const finishReady = () => {
      const mod = window.ort
      if (!mod) {
        window.__palmOrtError = 'ort_missing'
        window.dispatchEvent(new Event('palm-ort-failed'))
        return
      }
      try {
        // WASM 런타임 파일은 CDN에서 같은 버전으로 받는다. 멀티스레드는 COOP/COEP가 없으면
        // 어차피 1스레드로 떨어지므로 명시해 둔다(모바일 인앱 WebView 안전).
        mod.env.wasm.wasmPaths = ORT_WASM_PATH
        mod.env.wasm.numThreads = 1
        mod.env.logLevel = 'error'
      } catch {
        /* ignore */
      }
      window.__palmOrt = mod
      window.__palmOrtState = 'ready'
      window.dispatchEvent(new Event('palm-ort-ready'))
    }

    if (window.ort) {
      finishReady()
      return
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-palm-ort="1"]')
    if (existing) {
      existing.addEventListener('load', finishReady)
      existing.addEventListener('error', () => {
        window.__palmOrtError = 'script_error'
        window.dispatchEvent(new Event('palm-ort-failed'))
      })
      return
    }

    const script = document.createElement('script')
    script.src = ORT_SCRIPT_URL
    script.async = true
    script.dataset.palmOrt = '1'
    script.onload = finishReady
    script.onerror = () => {
      window.__palmOrtError = 'script_error'
      window.dispatchEvent(new Event('palm-ort-failed'))
    }
    document.head.appendChild(script)
  })
  return ortPromise
}

let sessionPromise: Promise<OrtSession> | null = null
let wasmSessionPromise: Promise<OrtSession> | null = null
/** WebGPU 세션이 실행 중 예외를 내면 true — 이후에는 WASM 전용 세션으로 바로 간다. */
let autoSessionBroken = false

/** ONNX 세션(모델 포함)을 한 번만 만든다. WebGPU 우선, 안 되면 WASM. */
export function getPalmLineSession(): Promise<OrtSession> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const ort = await loadOrt()
      const opts = (providers: string[]) => ({
        executionProviders: providers,
        graphOptimizationLevel: 'all',
      })
      try {
        return await ort.InferenceSession.create(PALM_LINE_MODEL_URL, opts(['webgpu', 'wasm']))
      } catch {
        // WebGPU 초기화가 예외로 끝나는 기기 → WASM 만으로 재시도
        return await ort.InferenceSession.create(PALM_LINE_MODEL_URL, opts(['wasm']))
      }
    })().catch((error) => {
      sessionPromise = null
      throw error
    })
  }
  return sessionPromise
}

/** WASM 전용 세션 — WebGPU 세션이 실행 중 실패하는 기기에서 대신 쓴다. */
export function getPalmLineWasmSession(): Promise<OrtSession> {
  if (!wasmSessionPromise) {
    wasmSessionPromise = (async () => {
      const ort = await loadOrt()
      return await ort.InferenceSession.create(PALM_LINE_MODEL_URL, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      })
    })().catch((error) => {
      wasmSessionPromise = null
      throw error
    })
  }
  return wasmSessionPromise
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 손 전체 정사각 크롭 + 손 좌우 판별(오른손은 좌우 반전해 모델에 넣는다)
 * ───────────────────────────────────────────────────────────────────────────── */

export type PalmSquareCrop = {
  /** 원본(분석 캔버스) 픽셀 좌표의 크롭 중심 */
  cx: number
  cy: number
  /** 크롭 정사각형 한 변(원본 픽셀) */
  side: number
  /**
   * 손을 손목(0)→중지 MCP(9) 축이 위를 향하도록 돌리는 각도(rad, 캔버스 rotate 와 같은 방향).
   * 모델은 '손가락을 위로 든 왼손바닥' 정면 크롭으로 학습됐기 때문에,
   * 기울어진 손 사진도 이 각도로 돌려야 학습과 같은 구도가 된다.
   */
  angle: number
  /** 오른손 → true (추론 전 좌우 반전, 마스크를 되돌릴 때 다시 반전) */
  mirrored: boolean
}

/** 회전 후 손 여백 배율 — 학습 크롭(관절 bbox + 여백)과 비슷하게 12% 여백 */
export const PALM_CROP_MARGIN = 1.12

export function computePalmCrop(
  landmarks: RawLandmark[],
  width: number,
  height: number,
): PalmSquareCrop | null {
  if (!Array.isArray(landmarks) || landmarks.length < 21) return null
  if (!(width > 0) || !(height > 0)) return null

  const pts: { x: number; y: number }[] = []
  for (let i = 0; i < 21; i += 1) {
    const p = landmarks[i]
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null
    pts.push({ x: p.x * width, y: p.y * height })
  }

  // 손목(0) → 중지 MCP(9) 방향이 위(0,-1)를 향하도록 회전한다.
  // (원본 palm-line-reader 의 crop_and_rotate_hand 와 같은 '손가락 위' 정면 구도)
  let vx = pts[9].x - pts[0].x
  let vy = pts[9].y - pts[0].y
  if (Math.hypot(vx, vy) < 1e-3) {
    vx = 0
    vy = -1
  }
  const angle = -Math.PI / 2 - Math.atan2(vy, vx)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)

  // 회전 좌표계에서 21개 관절 bbox 를 잡는다.
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const p of pts) {
    const rx = p.x * cos - p.y * sin
    const ry = p.x * sin + p.y * cos
    if (rx < minX) minX = rx
    if (rx > maxX) maxX = rx
    if (ry < minY) minY = ry
    if (ry > maxY) maxY = ry
  }
  const bw = maxX - minX
  const bh = maxY - minY
  const cxr = (minX + maxX) / 2
  const cyr = (minY + maxY) / 2
  let side = Math.max(bw, bh) * PALM_CROP_MARGIN
  if (!Number.isFinite(side) || side < 8) return null
  side = Math.min(side, Math.max(width, height))

  // 회전 좌표계의 크롭 중심을 원본 캔버스 좌표로 되돌린다.
  const cx = cxr * cos + cyr * sin
  const cy = -cxr * sin + cyr * cos

  // 손 좌우(손바닥이 카메라를 향한 사진 기준):
  //  A = 손목(0) → 중지 MCP(9), B = 소지 MCP(17) → 검지 MCP(5)
  //  A×B > 0 이면 왼손(엄지가 이미지 오른쪽), < 0 이면 오른손.
  //  회전·거울 변환에 영향을 받지 않는 2D 외적이다.
  const ax = pts[9].x - pts[0].x
  const ay = pts[9].y - pts[0].y
  const bx = pts[5].x - pts[17].x
  const by = pts[5].y - pts[17].y
  const cross = ax * by - ay * bx
  const mirrored = cross < 0

  return { cx, cy, side, angle, mirrored }
}

/** 손 전체 크롭을 512×512 모델 입력 캔버스로 만든다(손가락 위로 회전 · 오른손은 좌우 반전). */
export function buildCropCanvas(
  source: HTMLCanvasElement,
  crop: PalmSquareCrop,
): HTMLCanvasElement {
  const S = PALM_LINE_MODEL_SIZE
  const cropCanvas = document.createElement('canvas')
  cropCanvas.width = S
  cropCanvas.height = S
  const ctx = cropCanvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('no_canvas')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(S / 2, S / 2)
  if (crop.mirrored) ctx.scale(-1, 1)
  const k = S / crop.side
  ctx.scale(k, k)
  ctx.rotate(crop.angle)
  ctx.translate(-crop.cx, -crop.cy)
  ctx.drawImage(source, 0, 0)
  return cropCanvas
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 추론: 512×512 정사각 크롭 → 마스크(0~3) + 클래스별 평균 softmax 확신도
 * ───────────────────────────────────────────────────────────────────────────── */

export type PalmMaskRun = {
  mask: Uint8Array
  /** 클래스별 평균 softmax 확률(그 클래스로 분류된 픽셀들에 대한 평균) */
  meanProb: Record<1 | 2 | 3, number>
}

let workCanvas: HTMLCanvasElement | null = null

async function runSessionOnCrop(session: OrtSession, cropCanvas: HTMLCanvasElement): Promise<PalmMaskRun> {
  const S = PALM_LINE_MODEL_SIZE
  const ort = await loadOrt()

  if (!workCanvas) {
    workCanvas = document.createElement('canvas')
    workCanvas.width = S
    workCanvas.height = S
  }
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('no_canvas')
  ctx.drawImage(cropCanvas, 0, 0, S, S)
  const { data } = ctx.getImageData(0, 0, S, S)

  const plane = S * S
  const chw = new Float32Array(3 * plane)
  for (let i = 0, p = 0; i < plane; i += 1, p += 4) {
    chw[i] = (data[p] / 255 - IMAGENET_MEAN[0]) / IMAGENET_STD[0]
    chw[plane + i] = (data[p + 1] / 255 - IMAGENET_MEAN[1]) / IMAGENET_STD[1]
    chw[2 * plane + i] = (data[p + 2] / 255 - IMAGENET_MEAN[2]) / IMAGENET_STD[2]
  }

  const input = new ort.Tensor('float32', chw, [1, 3, S, S])
  const feeds: Record<string, unknown> = {}
  feeds[session.inputNames[0]] = input
  const out = await session.run(feeds)
  const logits = out[session.outputNames[0]].data // [1,4,S,S] class-major
  if (!logits || logits.length < 4 * plane) throw new Error('bad_output')

  const mask = new Uint8Array(plane)
  const probSum = [0, 0, 0, 0]
  const probCnt = [0, 0, 0, 0]
  for (let i = 0; i < plane; i += 1) {
    const l0 = logits[i]
    const l1 = logits[plane + i]
    const l2 = logits[2 * plane + i]
    const l3 = logits[3 * plane + i]
    let best = 0
    let bestVal = l0
    if (l1 > bestVal) {
      bestVal = l1
      best = 1
    }
    if (l2 > bestVal) {
      bestVal = l2
      best = 2
    }
    if (l3 > bestVal) {
      bestVal = l3
      best = 3
    }
    mask[i] = best
    const mx = bestVal
    const e0 = Math.exp(l0 - mx)
    const e1 = Math.exp(l1 - mx)
    const e2 = Math.exp(l2 - mx)
    const e3 = Math.exp(l3 - mx)
    const sum = e0 + e1 + e2 + e3
    probSum[best] += 1 / sum // argmax 클래스의 exp(logit-max) = 1
    probCnt[best] += 1
  }
  const meanProb = {
    1: probCnt[1] ? probSum[1] / probCnt[1] : 0,
    2: probCnt[2] ? probSum[2] / probCnt[2] : 0,
    3: probCnt[3] ? probSum[3] / probCnt[3] : 0,
  }
  return { mask, meanProb }
}

/**
 * 크롭 → 마스크 + 클래스별 평균 softmax 확신도.
 * · WebGPU 세션이 실행 중 예외를 내는 기기(안드로이드 일부)에서는 WASM 전용 세션으로
 *   한 번 더 시도한다 — “분석 엔진을 불러오지 못했어요”/무응답으로 끝나지 않게.
 */
export async function segmentCrop(cropCanvas: HTMLCanvasElement): Promise<PalmMaskRun> {
  if (!autoSessionBroken) {
    try {
      const session = await getPalmLineSession()
      return await runSessionOnCrop(session, cropCanvas)
    } catch {
      autoSessionBroken = true
    }
  }
  const wasmSession = await getPalmLineWasmSession()
  return await runSessionOnCrop(wasmSession, cropCanvas)
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 마스크 → 선별 특징(길이·굴곡·물결·굵기·가지·확신도) → 4종 선택지 자동 매칭
 * ───────────────────────────────────────────────────────────────────────────── */

export type PalmLineDetection = {
  key: PalmLineKey
  detected: boolean
  /** 자동 매칭된 기존 선택지 id (미검출이면 null) */
  optionId: PalmOptionId | null
  /** 선 길이(512 크롭 기준 주축 범위, 0~1) */
  lengthRatio: number
  /** 직선에서 벗어난 정도(곡률 잔차 ÷ 현 길이) */
  bend: number
  /** 2차 곡선에서 벗어난 물결 정도(잔차 RMS ÷ 현 길이) */
  wave: number
  /** 평균 굵기(px) */
  thickness: number
  /** 두 번째 성분 면적 ÷ 주 성분 면적 */
  branch: number
  /** 모델 확신도(평균 softmax) */
  strength: number
  /** 끝부분 두 갈래(포크) 여부 */
  endSplit: boolean
  /** 검출 픽셀 수 */
  area: number
}

export type PalmLinesAnalysis = {
  lines: Record<PalmLineKey, PalmLineDetection>
  crop: PalmSquareCrop
  /** crop 공간(512×512)의 클래스 마스크 — 오버레이 그리기용 */
  mask: Uint8Array
  /** 검출된 선 개수(0~3) */
  detectedCount: number
  /** 3개 선이 모두 검출·매칭됐는지 */
  allDetected: boolean
}

const MIN_LINE_AREA = 140
const SHORT_EXTENT = 0.3
const BEND_CURVE_HEART = 0.055
const BEND_CURVE_HEAD = 0.06
const WAVE_RMS = 0.012
const WIGGLE_MIN = 3
const BRANCH_FORK = 0.22
const BRANCH_DOUBLE = 0.28
const DEEP_STRENGTH = 0.945

type RawFeatures = {
  area: number
  extent: number
  bend: number
  wave: number
  wiggle: number
  thickness: number
  branch: number
  endSplit: boolean
}

function solve3(m: number[][], b: number[]): number[] | null {
  // 3×3 가우스 소거(피벗팅)
  const a = m.map((row, i) => [...row, b[i]])
  for (let col = 0; col < 3; col += 1) {
    let piv = col
    for (let r = col + 1; r < 3; r += 1) {
      if (Math.abs(a[r][col]) > Math.abs(a[piv][col])) piv = r
    }
    if (Math.abs(a[piv][col]) < 1e-12) return null
    if (piv !== col) {
      const tmp = a[piv]
      a[piv] = a[col]
      a[col] = tmp
    }
    for (let r = col + 1; r < 3; r += 1) {
      const f = a[r][col] / a[col][col]
      for (let c = col; c < 4; c += 1) a[r][c] -= f * a[col][c]
    }
  }
  const x = [0, 0, 0]
  for (let r = 2; r >= 0; r -= 1) {
    let s = a[r][3]
    for (let c = r + 1; c < 3; c += 1) s -= a[r][c] * x[c]
    x[r] = s / a[r][r]
  }
  return x
}

function extractLineFeatures(mask: Uint8Array, cls: 1 | 2 | 3): RawFeatures | null {
  const S = PALM_LINE_MODEL_SIZE
  const hw = S * S
  const labels = new Int32Array(hw)
  const sizes: number[] = [0]
  let nextLabel = 0
  const stack: number[] = []

  for (let i = 0; i < hw; i += 1) {
    if (mask[i] !== cls || labels[i] !== 0) continue
    nextLabel += 1
    let size = 0
    stack.length = 0
    stack.push(i)
    labels[i] = nextLabel
    while (stack.length) {
      const p = stack.pop() as number
      size += 1
      const x = p % S
      const y = (p - x) / S
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue
          const nx = x + dx
          const ny = y + dy
          if (nx < 0 || nx >= S || ny < 0 || ny >= S) continue
          const q = ny * S + nx
          if (mask[q] === cls && labels[q] === 0) {
            labels[q] = nextLabel
            stack.push(q)
          }
        }
      }
    }
    sizes.push(size)
  }

  if (nextLabel === 0) return null
  let mainLabel = 1
  let secondLabel = 0
  for (let l = 2; l <= nextLabel; l += 1) {
    if (sizes[l] > sizes[mainLabel]) {
      secondLabel = mainLabel
      mainLabel = l
    } else if (secondLabel === 0 || sizes[l] > sizes[secondLabel]) {
      secondLabel = l
    }
  }
  const mainArea = sizes[mainLabel]
  if (mainArea < MIN_LINE_AREA) return null
  const secondArea = secondLabel ? sizes[secondLabel] : 0

  // 주 성분 픽셀 좌표 수집 + 평균
  let sumX = 0
  let sumY = 0
  for (let i = 0; i < hw; i += 1) {
    if (labels[i] !== mainLabel) continue
    const x = i % S
    sumX += x
    sumY += (i - x) / S
  }
  const meanX = sumX / mainArea
  const meanY = sumY / mainArea

  // 공분산(2×2) → 주축(major)/보조축(minor)
  let sxx = 0
  let syy = 0
  let sxy = 0
  for (let i = 0; i < hw; i += 1) {
    if (labels[i] !== mainLabel) continue
    const x = i % S
    const y = (i - x) / S
    const dx = x - meanX
    const dy = y - meanY
    sxx += dx * dx
    syy += dy * dy
    sxy += dx * dy
  }
  const theta = 0.5 * Math.atan2(2 * sxy, sxx - syy)
  const majX = Math.cos(theta)
  const majY = Math.sin(theta)
  const minX = -majY
  const minY = majX

  // 주축 좌표 u(진행 방향) · 보조축 좌표 v(수직)
  const us: number[] = []
  const vs: number[] = []
  let uMin = Infinity
  let uMax = -Infinity
  for (let i = 0; i < hw; i += 1) {
    if (labels[i] !== mainLabel) continue
    const x = i % S
    const y = (i - x) / S
    const dx = x - meanX
    const dy = y - meanY
    const u = dx * majX + dy * majY
    const v = dx * minX + dy * minY
    us.push(u)
    vs.push(v)
    if (u < uMin) uMin = u
    if (u > uMax) uMax = u
  }
  const extent = uMax - uMin
  if (!(extent > 1)) return null

  // 주축을 28구간으로 나눠 중심선(v 평균) 구성
  const NB = 28
  const cu: number[] = []
  const cv: number[] = []
  const binSumV = new Float64Array(NB)
  const binSumU = new Float64Array(NB)
  const binCnt = new Int32Array(NB)
  for (let i = 0; i < us.length; i += 1) {
    const t = (us[i] - uMin) / extent
    const b = Math.max(0, Math.min(NB - 1, Math.floor(t * (NB - 1) + 0.5)))
    binSumU[b] += us[i] - uMin
    binSumV[b] += vs[i]
    binCnt[b] += 1
  }
  for (let b = 0; b < NB; b += 1) {
    if (binCnt[b] > 0) {
      cu.push(binSumU[b] / binCnt[b])
      cv.push(binSumV[b] / binCnt[b])
    }
  }
  if (cu.length < 4) return null

  let arc = 0
  for (let i = 1; i < cu.length; i += 1) {
    arc += Math.hypot(cu[i] - cu[i - 1], cv[i] - cv[i - 1])
  }
  const chord = Math.hypot(cu[cu.length - 1] - cu[0], cv[cv.length - 1] - cv[0])
  const denom = Math.max(chord, 1e-6)

  // 직선 최소제곱 잔차의 최댓값 → 굴곡(bend)
  let su = 0
  let sv = 0
  let suu = 0
  let suv = 0
  const n = cu.length
  for (let i = 0; i < n; i += 1) {
    su += cu[i]
    sv += cv[i]
    suu += cu[i] * cu[i]
    suv += cu[i] * cv[i]
  }
  const det = n * suu - su * su
  const aLin = Math.abs(det) > 1e-9 ? (n * suv - su * sv) / det : 0
  const bLin = (sv - aLin * su) / n
  let bend = 0
  for (let i = 0; i < n; i += 1) {
    const resid = Math.abs(cv[i] - (aLin * cu[i] + bLin))
    if (resid > bend) bend = resid
  }
  bend /= denom

  // 2차 곡선 최소제곱 잔차 RMS → 물결(wave)
  let s2 = 0
  let s3 = 0
  let s4 = 0
  let su2v = 0
  for (let i = 0; i < n; i += 1) {
    const u = cu[i]
    const v = cv[i]
    s2 += u * u
    s3 += u * u * u
    s4 += u * u * u * u
    su2v += u * u * v
  }
  const qc = solve3(
    [
      [s4, s3, s2],
      [s3, s2, su],
      [s2, su, n],
    ],
    [su2v, suv, sv],
  )
  let wave = 0
  if (qc) {
    let rss = 0
    for (let i = 0; i < n; i += 1) {
      const u = cu[i]
      const fit = qc[0] * u * u + qc[1] * u + qc[2]
      rss += (cv[i] - fit) * (cv[i] - fit)
    }
    wave = Math.sqrt(rss / n) / denom
  }

  // 방향 전환 횟수(작은 흔들림 제외)
  let wiggle = 0
  let prevSign = 0
  for (let i = 1; i < n; i += 1) {
    const d = cv[i] - cv[i - 1]
    const s = d > 0.15 ? 1 : d < -0.15 ? -1 : 0
    if (s !== 0) {
      if (prevSign !== 0 && s !== prevSign) wiggle += 1
      prevSign = s
    }
  }

  const thickness = mainArea / Math.max(arc, 1e-6)

  // 끝부분(주축 양 끝 35%)에서 보조축 분포가 두 갈래로 갈라지는지 → 포크
  let endSplit = false
  for (const end of [0, 1] as const) {
    let vMin = Infinity
    let vMax = -Infinity
    for (let i = 0; i < us.length; i += 1) {
      const t = (us[i] - uMin) / extent
      const inEnd = end === 0 ? t <= 0.35 : t >= 0.65
      if (!inEnd) continue
      if (vs[i] < vMin) vMin = vs[i]
      if (vs[i] > vMax) vMax = vs[i]
    }
    if (!Number.isFinite(vMin) || !Number.isFinite(vMax) || vMax - vMin < 6) continue
    const bins = 24
    const hist = new Int32Array(bins)
    for (let i = 0; i < us.length; i += 1) {
      const t = (us[i] - uMin) / extent
      const inEnd = end === 0 ? t <= 0.35 : t >= 0.65
      if (!inEnd) continue
      const bi = Math.max(0, Math.min(bins - 1, Math.floor(((vs[i] - vMin) / (vMax - vMin)) * bins)))
      hist[bi] += 1
    }
    let histMax = 0
    for (let b = 0; b < bins; b += 1) if (hist[b] > histMax) histMax = hist[b]
    const peaks: number[] = []
    for (let b = 1; b < bins - 1; b += 1) {
      if (hist[b] >= hist[b - 1] && hist[b] >= hist[b + 1] && hist[b] >= Math.max(3, 0.12 * histMax)) {
        peaks.push(b)
      }
    }
    if (peaks.length >= 2) {
      for (let k = 0; k < peaks.length - 1; k += 1) {
        const a = peaks[k]
        const b = peaks[k + 1]
        if (b - a < 2) continue
        let valley = Infinity
        for (let q = a + 1; q < b; q += 1) if (hist[q] < valley) valley = hist[q]
        if (valley <= 0.25 * Math.min(hist[a], hist[b])) {
          endSplit = true
          break
        }
      }
    }
    if (endSplit) break
  }

  return {
    area: mainArea,
    extent: extent / S,
    bend,
    wave,
    wiggle,
    thickness,
    branch: secondArea / mainArea,
    endSplit,
  }
}

function classifyLine(
  key: PalmLineKey,
  f: RawFeatures,
  strength: number,
): PalmOptionId {
  if (key === 'heart') {
    if (f.extent < SHORT_EXTENT) return 'heart-short'
    if (f.wave >= WAVE_RMS || f.wiggle >= WIGGLE_MIN) return 'heart-wave'
    if (f.bend >= BEND_CURVE_HEART) return 'heart-curve'
    return 'heart-straight'
  }
  if (key === 'head') {
    if (f.branch >= BRANCH_FORK || f.endSplit) return 'head-forked'
    if (f.extent < SHORT_EXTENT) return 'head-short'
    if (f.bend >= BEND_CURVE_HEAD) return 'head-curve'
    return 'head-straight'
  }
  // life
  if (f.branch >= BRANCH_DOUBLE) return 'life-double'
  if (f.extent < SHORT_EXTENT) return 'life-short'
  if (strength >= DEEP_STRENGTH && f.thickness >= 8) return 'life-deep'
  return 'life-fine'
}

export function analyzePalmMask(mask: Uint8Array, meanProb: Record<1 | 2 | 3, number>): Record<PalmLineKey, PalmLineDetection> {
  const out = {} as Record<PalmLineKey, PalmLineDetection>
  for (const key of PALM_LINE_KEYS) {
    const cls = PALM_LINE_CLASS[key]
    const f = extractLineFeatures(mask, cls)
    const strength = meanProb[cls] || 0
    if (!f) {
      out[key] = {
        key,
        detected: false,
        optionId: null,
        lengthRatio: 0,
        bend: 0,
        wave: 0,
        thickness: 0,
        branch: 0,
        strength: 0,
        endSplit: false,
        area: 0,
      }
      continue
    }
    out[key] = {
      key,
      detected: true,
      optionId: classifyLine(key, f, strength),
      lengthRatio: Math.round(f.extent * 100) / 100,
      bend: Math.round(f.bend * 1000) / 1000,
      wave: Math.round(f.wave * 10000) / 10000,
      thickness: Math.round(f.thickness * 10) / 10,
      branch: Math.round(f.branch * 100) / 100,
      strength: Math.round(strength * 1000) / 1000,
      endSplit: f.endSplit,
      area: f.area,
    }
  }
  return out
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 마스크 → 사진 위 반투명 오버레이 캔버스(원본 사진 좌표로 되돌림)
 * ───────────────────────────────────────────────────────────────────────────── */

/** 512×512 마스크를 색칠한 캔버스로 만든다(배경 투명). */
export function maskToOverlayCanvas(mask: Uint8Array): HTMLCanvasElement {
  const S = PALM_LINE_MODEL_SIZE
  const canvas = document.createElement('canvas')
  canvas.width = S
  canvas.height = S
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('no_canvas')
  const rgba = new Uint8ClampedArray(S * S * 4)
  const rgbByClass: Record<number, [number, number, number]> = {
    1: PALM_LINE_OVERLAY_RGB.heart,
    2: PALM_LINE_OVERLAY_RGB.head,
    3: PALM_LINE_OVERLAY_RGB.life,
  }
  for (let i = 0; i < mask.length; i += 1) {
    const c = mask[i]
    if (c === 0) continue
    const rgb = rgbByClass[c]
    if (!rgb) continue
    const o = i * 4
    rgba[o] = rgb[0]
    rgba[o + 1] = rgb[1]
    rgba[o + 2] = rgb[2]
    rgba[o + 3] = 235
  }
  ctx.putImageData(new ImageData(rgba, S, S), 0, 0)
  return canvas
}

/**
 * 마스크를 **출력 캔버스 크기(outW×outH)** 의 투명 오버레이로 그린다.
 * 크롭 좌표(원본 분석 캔버스 픽셀)를 출력 좌표로 비율 환산하고,
 * 오른손이면 추론 때 반전했으므로 다시 좌우 반전해 제자리에 놓는다.
 */
export function buildLineOverlayCanvas(
  mask: Uint8Array,
  crop: PalmSquareCrop,
  srcW: number,
  srcH: number,
  outW: number,
  outH: number,
): HTMLCanvasElement {
  const S = PALM_LINE_MODEL_SIZE
  const maskCanvas = maskToOverlayCanvas(mask)
  const out = document.createElement('canvas')
  out.width = outW
  out.height = outH
  const ctx = out.getContext('2d')
  if (!ctx) return out
  const sx = outW / srcW
  const sy = outH / srcH
  const k = crop.side / S
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.save()
  // buildCropCanvas 의 역변환: 마스크(512) → 원본 캔버스 좌표(회전·좌우 반전 되돌림)
  ctx.translate(crop.cx * sx, crop.cy * sy)
  ctx.rotate(-crop.angle)
  ctx.scale(sx * k * (crop.mirrored ? -1 : 1), sy * k)
  ctx.translate(-S / 2, -S / 2)
  ctx.drawImage(maskCanvas, 0, 0)
  ctx.restore()
  maskCanvas.width = 1
  maskCanvas.height = 1
  return out
}

/** 원본 캔버스 → 크롭 → 추론 → 특징·자동 매칭 → 오버레이 캔버스까지 한 번에. */
export async function analyzePalmLines(
  sourceCanvas: HTMLCanvasElement,
  landmarks: RawLandmark[],
): Promise<{ analysis: PalmLinesAnalysis; overlayCanvas: HTMLCanvasElement } | null> {
  const crop = computePalmCrop(landmarks, sourceCanvas.width, sourceCanvas.height)
  if (!crop) return null
  const cropCanvas = buildCropCanvas(sourceCanvas, crop)
  let run: PalmMaskRun
  let lines: Record<PalmLineKey, PalmLineDetection>
  try {
    run = await segmentCrop(cropCanvas)
    lines = analyzePalmMask(run.mask, run.meanProb)
    // 3개 선이 모두 잡히지 않으면 명암을 보정한 크롭으로 한 번 더 추론해
    // 더 많이 잡힌 쪽을 쓴다(어두운·저대비 사진에서 흐린 선을 살리기 위함).
    const countLines = (l: Record<PalmLineKey, PalmLineDetection>) =>
      PALM_LINE_KEYS.filter((k) => l[k].optionId !== null).length
    if (countLines(lines) < PALM_LINE_KEYS.length) {
      let enhanced: HTMLCanvasElement | null = null
      try {
        enhanced = buildAutoLevelsCanvas(cropCanvas)
        const run2 = await segmentCrop(enhanced)
        const lines2 = analyzePalmMask(run2.mask, run2.meanProb)
        if (countLines(lines2) > countLines(lines)) {
          run = run2
          lines = lines2
        }
      } catch {
        /* 명암 보정 재시도 실패 → 원래 결과 유지 */
      } finally {
        if (enhanced) {
          enhanced.width = 1
          enhanced.height = 1
        }
      }
    }
  } finally {
    cropCanvas.width = 1
    cropCanvas.height = 1
  }
  const detectedCount = PALM_LINE_KEYS.filter((k) => lines[k].detected).length
  const allDetected = PALM_LINE_KEYS.every((k) => lines[k].optionId !== null)
  const overlayCanvas = buildLineOverlayCanvas(
    run.mask,
    crop,
    sourceCanvas.width,
    sourceCanvas.height,
    sourceCanvas.width,
    sourceCanvas.height,
  )
  return {
    analysis: { lines, crop, mask: run.mask, detectedCount, allDetected },
    overlayCanvas,
  }
}
