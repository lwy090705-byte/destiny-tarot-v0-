/**
 * 🔮 AI 관상 — 사진 모드용 MediaPipe Face Landmarker 로더 (브라우저 전용)
 *
 * · `@mediapipe/tasks-vision`(CDN ESM) + WASM + face_landmarker.task 모델을
 *   브라우저가 **직접** 내려받아 기기 안에서만 추론한다(우리 서버로 사진·좌표 전송 0).
 * · 번들러가 외부 URL을 해석하지 않도록 동적 `import()` 는 `<script type="module">`
 *   안에서 실행하고 결과 모듈만 `window.__faceVision` 에 담는다.
 * · 모델·WASM은 한 번만 받아 캐시한다(재시도 빨라짐). 사진 데이터는 캐시하지 않는다.
 */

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

async function createLandmarker(vision: VisionModule): Promise<FaceLandmarkerLike> {
  const fileset = await vision.FilesetResolver.forVisionTasks(WASM_CDN)
  const make = (delegate: 'GPU' | 'CPU') =>
    vision.FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate },
      runningMode: 'IMAGE',
      numFaces: 1,
      outputFaceBlendshapes: false,
      outputFacialTransformationMatrixes: false,
    })
  try {
    return await make('GPU')
  } catch {
    // GPU delegate 를 못 쓰는 기기(구형·헤드리스)는 CPU 로 내려간다.
    return await make('CPU')
  }
}

/** Face Landmarker 인스턴스(모델 포함)를 한 번만 만든다. */
export function getFaceLandmarker(): Promise<FaceLandmarkerLike> {
  if (!landmarkerPromise) {
    landmarkerPromise = loadVisionModule()
      .then((vision) => createLandmarker(vision))
      .catch((error) => {
        landmarkerPromise = null
        throw error
      })
  }
  return landmarkerPromise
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

/** 사진 파일 → 최대 변 720px 캔버스(메모리 절약) */
export async function fileToScaledCanvas(file: File, maxSide = 720): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.decoding = 'async'
  try {
    img.src = url
    await img.decode()
  } catch {
    URL.revokeObjectURL(url)
    throw new Error('image_decode_failed')
  }
  try {
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height))
    const w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale))
    const h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale))
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('no_canvas')
    ctx.drawImage(img, 0, 0, w, h)
    return canvas
  } finally {
    // 원본 이미지·object URL 참조를 바로 놓아준다(분석 후 메모리 해제).
    img.src = ''
    URL.revokeObjectURL(url)
  }
}
