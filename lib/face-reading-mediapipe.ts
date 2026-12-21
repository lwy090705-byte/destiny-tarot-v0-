/**
 * 🔮 AI 관상 — 사진 모드용 MediaPipe Face Landmarker 로더 (브라우저 전용)
 *
 * · `@mediapipe/tasks-vision`(CDN ESM) + WASM + face_landmarker.task 모델을
 *   브라우저가 **직접** 내려받아 기기 안에서만 추론한다(우리 서버로 사진·좌표 전송 0).
 * · 번들러가 외부 URL을 해석하지 않도록 동적 `import()` 는 `<script type="module">`
 *   안에서 실행하고 결과 모듈만 `window.__faceVision` 에 담는다.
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

interface FaceLandmarkerLike {
  detect: (image: HTMLCanvasElement | ImageBitmap | HTMLImageElement) => {
    faceLandmarks?: RawLandmark[][]
  }
  close?: () => void
}

interface VisionModule {
  FilesetResolver: {
    forVisionTasks: (wasmPath: string) => Promise<unknown>
  }
  FaceLandmarker: {
    createFromOptions: (fileset: unknown, options: Record<string, unknown>) => Promise<FaceLandmarkerLike>
  }
}

declare global {
  interface Window {
    __faceVision?: VisionModule
    __faceVisionState?: 'loading' | 'ready' | 'failed'
    __faceVisionError?: string
  }
}

/**
 * 신뢰도 임계값 — 기본값 0.5 보다 살짝 낮은 0.45.
 * (실측: 0.35 이하로 더 낮추면 일부 사진에서 오히려 검출이 안 되는 역전 사례가 있어 0.45 로 둔다.
 *  검출을 넓히는 역할은 재시도 파이프라인의 명암 보정·중앙 줌·회전이 대신한다.)
 */
const FACE_CONFIDENCE = 0.45

/** 검증된 버전으로 고정 (wasm·task 모델 경로가 같은 버전) */
const VISION_VERSION = '0.10.14'
const VISION_CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/vision_bundle.mjs`
const WASM_CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/wasm`
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

let visionPromise: Promise<VisionModule> | null = null
let landmarkerPromise: Promise<FaceLandmarkerLike> | null = null

/** CDN ESM 모듈을 한 번만 불러온다. 실패하면 다음 호출에서 다시 시도한다. */
export function loadVisionModule(): Promise<VisionModule> {
  if (typeof window === 'undefined') return Promise.reject(new Error('no_window'))
  if (window.__faceVision) return Promise.resolve(window.__faceVision)
  if (visionPromise) return visionPromise

  visionPromise = new Promise<VisionModule>((resolve, reject) => {
    let settled = false
    const cleanup = () => {
      window.removeEventListener('face-vision-ready', onReady)
      window.removeEventListener('face-vision-failed', onFail)
      window.clearTimeout(timer)
    }
    const onReady = () => {
      if (settled) return
      const mod = window.__faceVision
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
      reject(new Error(window.__faceVisionError || 'vision_load_failed'))
    }
    const timer = window.setTimeout(() => {
      if (settled) return
      window.__faceVisionState = 'failed'
      onFail()
    }, 25_000)

    window.addEventListener('face-vision-ready', onReady)
    window.addEventListener('face-vision-failed', onFail)

    window.__faceVisionState = 'loading'
    const script = document.createElement('script')
    script.type = 'module'
    script.dataset.faceVision = '1'
    // 외부 CDN ESM 을 동적으로 import 해 전역에 담는다. (CSP 없음, CORS 허용된 jsdelivr)
    script.textContent = `
      import(${JSON.stringify(VISION_CDN)})
        .then((m) => {
          window.__faceVision = m.default && m.default.FaceLandmarker ? m.default : m
          window.__faceVisionState = 'ready'
          window.dispatchEvent(new Event('face-vision-ready'))
        })
        .catch((e) => {
          window.__faceVisionState = 'failed'
          window.__faceVisionError = String((e && e.message) || e)
          window.dispatchEvent(new Event('face-vision-failed'))
        })
    `
    script.onerror = () => {
      window.__faceVisionError = 'script_error'
      window.dispatchEvent(new Event('face-vision-failed'))
    }
    document.head.appendChild(script)
  })
  return visionPromise
}

let cpuLandmarkerPromise: Promise<FaceLandmarkerLike> | null = null
/** GPU 델리게이트가 빈 결과만 돌려주는 기기로 확인되면 true (이후 CPU 우선) */
let faceCpuPreferred = false
/** 기본 landmarker 가 실제로 어느 델리게이트로 만들어졌는지 */
let primaryDelegate: 'GPU' | 'CPU' = 'GPU'

export function isFaceCpuPreferred(): boolean {
  return faceCpuPreferred
}

async function makeLandmarker(delegate: 'GPU' | 'CPU'): Promise<FaceLandmarkerLike> {
  const vision = await loadVisionModule()
  const fileset = await vision.FilesetResolver.forVisionTasks(WASM_CDN)
  return vision.FaceLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate },
    runningMode: 'IMAGE',
    numFaces: 1,
    minFaceDetectionConfidence: FACE_CONFIDENCE,
    minFacePresenceConfidence: FACE_CONFIDENCE,
    minTrackingConfidence: FACE_CONFIDENCE,
    outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: false,
  })
}

/** Face Landmarker 인스턴스(모델 포함)를 한 번만 만든다. GPU 우선, 생성 실패 시 CPU. */
export function getFaceLandmarker(): Promise<FaceLandmarkerLike> {
  if (!landmarkerPromise) {
    landmarkerPromise = makeLandmarker('GPU')
      .catch(() => {
        // GPU delegate 를 못 쓰는 기기(구형·헤드리스)는 CPU 로 내려간다.
        faceCpuPreferred = true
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
export function getFaceLandmarkerCpu(): Promise<FaceLandmarkerLike> {
  if (!cpuLandmarkerPromise) {
    cpuLandmarkerPromise = makeLandmarker('CPU').catch((error) => {
      cpuLandmarkerPromise = null
      throw error
    })
  }
  return cpuLandmarkerPromise
}

/** 이미지(캔버스)에서 얼굴 하나의 468+ 특징점을 뽑는다. 얼굴이 없으면 null. */
export async function detectSingleFace(
  landmarker: FaceLandmarkerLike,
  image: HTMLCanvasElement,
): Promise<RawLandmark[] | null> {
  const out = landmarker.detect(image)
  const first = out?.faceLandmarks?.[0]
  return first && first.length >= 468 ? first : null
}

/**
 * 사진 한 장에서 얼굴 특징점을 잡는다 — 재시도 파이프라인 포함.
 * · 원본(GPU→CPU) → 자동 명암 보정 → 중앙 줌 → 90·270·180° 회전 → 줌+명암 보정
 * · 돌려주는 좌표는 원본 캔버스 정규화 좌표(비율 계산은 computePhotoResult 그대로 사용).
 */
export async function detectFaceWithRetries(
  canvas: HTMLCanvasElement,
): Promise<PreprocessHit<RawLandmark> | null> {
  // 엔진(모델·WASM)이 아직 안 떴으면 여기서 실패를 던져 App 이 'cdn' 오류로 안내한다.
  const primary = await getFaceLandmarker()
  const sync = (lm: FaceLandmarkerLike) => (img: HTMLCanvasElement): RawLandmark[] | null => {
    const out = lm.detect(img)
    const first = out?.faceLandmarks?.[0]
    return first && first.length >= 468 ? first : null
  }
  const primaryRun = sync(primary)

  if (primaryDelegate === 'GPU' && !faceCpuPreferred) {
    // 1) GPU 로 원본 먼저. 성공하면 CPU 모델은 아예 만들지 않는다(메모리·시간 절약).
    let first: RawLandmark[] | null = null
    try {
      first = primaryRun(canvas)
    } catch {
      first = null
    }
    if (first) return { landmarks: first, variant: 'orig' }

    // 2) GPU 가 빈 결과 → 일부 기기의 '무음 GPU 실패'인지 CPU 로 원본을 한 번 더 확인한다.
    let cpu: FaceLandmarkerLike | null = null
    try {
      cpu = await getFaceLandmarkerCpu()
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
        faceCpuPreferred = true
        return { landmarks: c, variant: 'cpu' }
      }
      // 둘 다 원본에서 비면, 변형 재시도는 GPU 우선·비면 CPU 확인으로 돌린다.
      return detectWithPreprocessRetries<RawLandmark>(canvas, {
        detectGpu: primaryRun,
        detectCpu: cpuRun,
        markCpuPreferred: () => {
          faceCpuPreferred = true
        },
      })
    }
    return detectWithPreprocessRetries<RawLandmark>(canvas, { detectGpu: primaryRun })
  }

  // GPU 생성 자체가 실패했거나 CPU 우선 판정된 기기 → primary(CPU) 로 원본+변형 재시도
  return detectWithPreprocessRetries<RawLandmark>(canvas, {
    detectGpu: primaryRun,
    cpuPreferred: () => true,
  })
}
