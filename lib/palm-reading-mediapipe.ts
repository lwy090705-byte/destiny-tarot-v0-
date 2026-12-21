/**
 * ✋ 손금 풀이 — 사진 모드용 MediaPipe Hand Landmarker 로더 (브라우저 전용)
 *
 * · `@mediapipe/tasks-vision`(CDN ESM) + WASM + hand_landmarker.task 모델을
 *   브라우저가 **직접** 내려받아 기기 안에서만 추론한다(우리 서버로 사진·좌표 전송 0).
 * · 무료 Hand Landmarker 는 손 관절 21개 좌표만 준다 — 손바닥의 가는 주름 선
 *   (생명선·감정선·두뇌선)은 읽지 못한다. 그래서 사진은 손형·손가락 비율·엄지 각도만
 *   측정하고, 손금 선 3개는 사용자가 직접 고른다(하이브리드).
 * · 번들러가 외부 URL을 해석하지 않도록 동적 `import()` 는 `<script type="module">`
 *   안에서 실행하고 결과 모듈만 `window.__palmVision` 에 담는다.
 * · 모델·WASM은 한 번만 받아 캐시한다(재시도 빨라짐). 사진 데이터는 캐시하지 않는다.
 * · 검출이 한 번에 안 되면 공용 재시도 파이프라인(`vision-photo-utils`)으로 명암 보정·
 *   중앙 줌·회전을 차례로 시도하고, GPU 델리게이트가 빈 결과만 주는 기기는 CPU 로 확인한다.
 */

import {
  detectWithPreprocessRetries,
  fileToScaledCanvas,
  type PreprocessHit,
  type PreprocessVariant,
} from './vision-photo-utils'

export { fileToScaledCanvas }
export type { PreprocessVariant }

export interface RawLandmark {
  x: number
  y: number
  z?: number
}

interface HandLandmarkerLike {
  detect: (image: HTMLCanvasElement | ImageBitmap | HTMLImageElement) => {
    landmarks?: RawLandmark[][]
  }
  close?: () => void
}

interface VisionModule {
  FilesetResolver: {
    forVisionTasks: (wasmPath: string) => Promise<unknown>
  }
  HandLandmarker: {
    createFromOptions: (fileset: unknown, options: Record<string, unknown>) => Promise<HandLandmarkerLike>
  }
}

declare global {
  interface Window {
    __palmVision?: VisionModule
    __palmVisionState?: 'loading' | 'ready' | 'failed'
    __palmVisionError?: string
  }
}

/** 신뢰도 임계값 — 기본값 0.5는 어두움·기울어진 손에서 너무 깐깐해 0.35로 낮춘다. */
const HAND_CONFIDENCE = 0.35

/** 검증된 버전으로 고정 (wasm·task 모델 경로가 같은 버전) */
const VISION_VERSION = '0.10.14'
const VISION_CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/vision_bundle.mjs`
const WASM_CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/wasm`
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

/** 손 관절 21개 — 점(점선 없음) 개수 */
export const HAND_LANDMARK_COUNT = 21

/** 손 관절 21개 연결선(손가락 5쌍 + 손바닥 아치) — 오버레이 스캔 화면용 */
export const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [0, 17],
]

let visionPromise: Promise<VisionModule> | null = null
let landmarkerPromise: Promise<HandLandmarkerLike> | null = null

/** CDN ESM 모듈을 한 번만 불러온다. 실패하면 다음 호출에서 다시 시도한다. */
export function loadVisionModule(): Promise<VisionModule> {
  if (typeof window === 'undefined') return Promise.reject(new Error('no_window'))
  if (window.__palmVision) return Promise.resolve(window.__palmVision)
  if (visionPromise) return visionPromise

  visionPromise = new Promise<VisionModule>((resolve, reject) => {
    let settled = false
    const cleanup = () => {
      window.removeEventListener('palm-vision-ready', onReady)
      window.removeEventListener('palm-vision-failed', onFail)
      window.clearTimeout(timer)
    }
    const onReady = () => {
      if (settled) return
      const mod = window.__palmVision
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
      visionPromise = null
      reject(new Error(window.__palmVisionError || 'vision_load_failed'))
    }
    const timer = window.setTimeout(() => {
      if (settled) return
      window.__palmVisionState = 'failed'
      onFail()
    }, 25_000)

    window.addEventListener('palm-vision-ready', onReady)
    window.addEventListener('palm-vision-failed', onFail)

    window.__palmVisionState = 'loading'
    const script = document.createElement('script')
    script.type = 'module'
    script.dataset.palmVision = '1'
    // 외부 CDN ESM 을 동적으로 import 해 전역에 담는다. (CSP 없음, CORS 허용된 jsdelivr)
    script.textContent = `
      import(${JSON.stringify(VISION_CDN)})
        .then((m) => {
          window.__palmVision = m.default && m.default.HandLandmarker ? m.default : m
          window.__palmVisionState = 'ready'
          window.dispatchEvent(new Event('palm-vision-ready'))
        })
        .catch((e) => {
          window.__palmVisionState = 'failed'
          window.__palmVisionError = String((e && e.message) || e)
          window.dispatchEvent(new Event('palm-vision-failed'))
        })
    `
    script.onerror = () => {
      window.__palmVisionError = 'script_error'
      window.dispatchEvent(new Event('palm-vision-failed'))
    }
    document.head.appendChild(script)
  })
  return visionPromise
}

let cpuLandmarkerPromise: Promise<HandLandmarkerLike> | null = null
/** GPU 델리게이트가 빈 결과만 돌려주는 기기로 확인되면 true (이후 CPU 우선) */
let handCpuPreferred = false
/** 기본 landmarker 가 실제로 어느 델리게이트로 만들어졌는지 */
let primaryDelegate: 'GPU' | 'CPU' = 'GPU'

export function isHandCpuPreferred(): boolean {
  return handCpuPreferred
}

async function makeLandmarker(delegate: 'GPU' | 'CPU'): Promise<HandLandmarkerLike> {
  const vision = await loadVisionModule()
  const fileset = await vision.FilesetResolver.forVisionTasks(WASM_CDN)
  return vision.HandLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate },
    runningMode: 'IMAGE',
    numHands: 1,
    minHandDetectionConfidence: HAND_CONFIDENCE,
    minHandPresenceConfidence: HAND_CONFIDENCE,
    minTrackingConfidence: HAND_CONFIDENCE,
  })
}

/** Hand Landmarker 인스턴스(모델 포함)를 한 번만 만든다. GPU 우선, 생성 실패 시 CPU. */
export function getHandLandmarker(): Promise<HandLandmarkerLike> {
  if (!landmarkerPromise) {
    landmarkerPromise = makeLandmarker('GPU')
      .catch(() => {
        // GPU delegate 를 못 쓰는 기기(구형·헤드리스)는 CPU 로 내려간다.
        handCpuPreferred = true
        primaryDelegate = 'CPU'
        return makeLandmarker('CPU')
      })
      .catch((error) => {
        landmarkerPromise = null
        throw error
      })
  }
  return landmarkerPromise
}

/** CPU 델리게이트 인스턴스 — GPU 가 빈 결과만 돌려주는 기기에서 대신 쓴다. */
export function getHandLandmarkerCpu(): Promise<HandLandmarkerLike> {
  if (!cpuLandmarkerPromise) {
    cpuLandmarkerPromise = makeLandmarker('CPU').catch((error) => {
      cpuLandmarkerPromise = null
      throw error
    })
  }
  return cpuLandmarkerPromise
}

/** 이미지(캔버스)에서 손 하나의 관절 21개 좌표를 뽑는다. 손이 없으면 null. */
export async function detectSingleHand(
  landmarker: HandLandmarkerLike,
  image: HTMLCanvasElement,
): Promise<RawLandmark[] | null> {
  const out = landmarker.detect(image)
  const first = out?.landmarks?.[0]
  return first && first.length >= HAND_LANDMARK_COUNT ? first : null
}

/**
 * 사진 한 장에서 손 관절 21개를 잡는다 — 재시도 파이프라인 포함.
 * · 원본(GPU→CPU) → 자동 명암 보정 → 중앙 줌 → 90·270·180° 회전 → 줌+명암 보정
 * · 돌려주는 좌표는 원본 캔버스 정규화 좌표.
 */
export async function detectHandWithRetries(
  canvas: HTMLCanvasElement,
): Promise<PreprocessHit<RawLandmark> | null> {
  // 엔진(모델·WASM)이 아직 안 떴으면 여기서 실패를 던져 App 이 'engine' 오류로 안내한다.
  const primary = await getHandLandmarker()
  const sync = (lm: HandLandmarkerLike) => (img: HTMLCanvasElement): RawLandmark[] | null => {
    const out = lm.detect(img)
    const first = out?.landmarks?.[0]
    return first && first.length >= HAND_LANDMARK_COUNT ? first : null
  }
  const primaryRun = sync(primary)

  if (primaryDelegate === 'GPU' && !handCpuPreferred) {
    let first: RawLandmark[] | null = null
    try {
      first = primaryRun(canvas)
    } catch {
      first = null
    }
    if (first) return { landmarks: first, variant: 'orig' }

    // GPU 가 빈 결과 → 일부 기기의 '무음 GPU 실패'인지 CPU 로 원본을 한 번 더 확인한다.
    let cpu: HandLandmarkerLike | null = null
    try {
      cpu = await getHandLandmarkerCpu()
    } catch {
      cpu = null
    }
    if (cpu) {
      const cpuRun = sync(cpu)
      let c: RawLandmark[] | null = null
      try {
        c = cpuRun(canvas)
      } catch {
        c = null
      }
      if (c) {
        handCpuPreferred = true
        return { landmarks: c, variant: 'cpu' }
      }
      return detectWithPreprocessRetries<RawLandmark>(canvas, {
        detectGpu: primaryRun,
        detectCpu: cpuRun,
        markCpuPreferred: () => {
          handCpuPreferred = true
        },
      })
    }
    return detectWithPreprocessRetries<RawLandmark>(canvas, { detectGpu: primaryRun })
  }

  return detectWithPreprocessRetries<RawLandmark>(canvas, {
    detectGpu: primaryRun,
    cpuPreferred: () => true,
  })
}

/**
 * 분석용 캔버스와 별개로, 스캔 화면에 보여 줄 **작은 미리보기(data URL)** 를 만든다.
 * 원본 사진은 서버로 보내지 않고, 스캔 화면을 벗어나면 참조를 바로 지운다.
 */
export function canvasToPreviewDataUrl(canvas: HTMLCanvasElement, maxSide = 460): { url: string; width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(canvas.width, canvas.height))
  const w = Math.max(1, Math.round(canvas.width * scale))
  const h = Math.max(1, Math.round(canvas.height * scale))
  const preview = document.createElement('canvas')
  preview.width = w
  preview.height = h
  const ctx = preview.getContext('2d')
  if (!ctx) return { url: canvas.toDataURL('image/jpeg', 0.82), width: w, height: h }
  ctx.drawImage(canvas, 0, 0, w, h)
  const url = preview.toDataURL('image/jpeg', 0.82)
  // 미리보기 캔버스도 바로 해제한다.
  preview.width = 1
  preview.height = 1
  return { url, width: w, height: h }
}
