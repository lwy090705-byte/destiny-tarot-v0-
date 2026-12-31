/**
 * 📷 관상·손금 공용 사진 전처리 유틸 (브라우저 전용 · 서버 전송 0)
 * ─────────────────────────────────────────────────────────────────────────────
 * · 사진 디코드: `createImageBitmap(file, { imageOrientation: 'from-image' })` 를 먼저
 *   써서 앨범 사진의 EXIF 회전을 브라우저가 확실히 반영하게 한다. 지원하지 않는
 *   구형 브라우저는 기존 `<img>` + `decode()` 경로로 내려간다.
 * · 전처리 변형: 자동 명암 보정(어두움·역광·저대비), 중앙 줌 크롭(얼굴·손이 작은 사진),
 *   정사각 회전(앨범 사진 회전 보정). 변형 캔버스에서 얻은 정규화 좌표는 원본 캔버스
 *   좌표계로 되돌려서 돌려준다 — 그래야 비율·각도 계산이 원본 기준으로 맞는다.
 * · 화질 진단: 평균 밝기·대비·선명도로 “너무 어두움 / 흔들림”을 판정해 실패 안내문에 쓴다.
 */

export interface NormPoint {
  x: number
  y: number
  z?: number
}

type Ctx2D = CanvasRenderingContext2D

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: Ctx2D | null } {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, w)
  canvas.height = Math.max(1, h)
  return { canvas, ctx: canvas.getContext('2d') }
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 1) 사진 파일 → 최대 변 maxSide 캔버스 (EXIF 회전 반영)
 * ───────────────────────────────────────────────────────────────────────────── */

function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image_decode_failed'))
    img.src = url
  })
}

export async function fileToScaledCanvas(file: File, maxSide = 720): Promise<HTMLCanvasElement> {
  // 1) createImageBitmap: EXIF 방향(from-image)을 반영해 디코드한다.
  if (typeof createImageBitmap === 'function') {
    let bmp: ImageBitmap | null = null
    try {
      bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      bmp = null
    }
    if (bmp) {
      try {
        const sw = bmp.width || 1
        const sh = bmp.height || 1
        const scale = Math.min(1, maxSide / Math.max(sw, sh))
        const w = Math.max(1, Math.round(sw * scale))
        const h = Math.max(1, Math.round(sh * scale))
        const { canvas, ctx } = makeCanvas(w, h)
        if (!ctx) throw new Error('no_canvas')
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(bmp, 0, 0, w, h)
        return canvas
      } finally {
        try {
          bmp.close()
        } catch {
          /* ignore */
        }
      }
    }
  }

  // 2) 폴백: <img> + decode (구형 WebView). applyOrientation 이 없던 브라우저에서도 동작.
  const url = URL.createObjectURL(file)
  try {
    let img: HTMLImageElement
    try {
      img = new Image()
      img.decoding = 'async'
      img.src = url
      await img.decode()
    } catch {
      // decode() 미지원/거부 → onload 로 한 번 더 시도
      img = await loadImageElement(url)
    }
    const sw = img.naturalWidth || img.width || 1
    const sh = img.naturalHeight || img.height || 1
    const scale = Math.min(1, maxSide / Math.max(sw, sh))
    const w = Math.max(1, Math.round(sw * scale))
    const h = Math.max(1, Math.round(sh * scale))
    const { canvas, ctx } = makeCanvas(w, h)
    if (!ctx) throw new Error('no_canvas')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, w, h)
    return canvas
  } finally {
    try {
      URL.revokeObjectURL(url)
    } catch {
      /* ignore */
    }
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 2) 전처리 변형 캔버스
 * ───────────────────────────────────────────────────────────────────────────── */

/** 중앙 줌 크롭 배율 — 얼굴·손이 작게 나온 사진에서 가운데를 확대해 다시 본다. */
export const CENTER_ZOOM_FRAC = 0.6

/**
 * 자동 명암 보정(2% 클리핑 스트레치 + 감마 0.85).
 * 어두운 사진·역광·저대비 사진에서 얼굴/손 윤곽이 검출기에 더 잘 보이게 한다.
 * 명암만 바꾸므로 좌표는 원본과 동일하다.
 */
export function buildAutoLevelsCanvas(src: HTMLCanvasElement): HTMLCanvasElement {
  const w = src.width
  const h = src.height
  const { canvas: out, ctx } = makeCanvas(w, h)
  if (!ctx) return src
  ctx.drawImage(src, 0, 0)
  let imgData: ImageData
  try {
    imgData = ctx.getImageData(0, 0, w, h)
  } catch {
    return out
  }
  const d = imgData.data
  const n = w * h
  const hist = new Uint32Array(256)
  for (let i = 0, p = 0; i < n; i += 1, p += 4) {
    const l = (d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114) | 0
    hist[l] += 1
  }
  let lo = 0
  let hi = 255
  let acc = 0
  for (let i = 0; i < 256; i += 1) {
    acc += hist[i]
    if (acc > n * 0.02) {
      lo = i
      break
    }
  }
  acc = 0
  for (let i = 255; i >= 0; i -= 1) {
    acc += hist[i]
    if (acc > n * 0.02) {
      hi = i
      break
    }
  }
  // 거의 단색(검은 화면 등)은 늘려도 정보가 없으므로 그대로 둔다.
  if (hi - lo < 12) return out
  const range = hi - lo
  const lut = new Uint8ClampedArray(256)
  for (let i = 0; i < 256; i += 1) {
    let t = (i - lo) / range
    if (t < 0) t = 0
    else if (t > 1) t = 1
    lut[i] = Math.round(Math.pow(t, 0.85) * 255)
  }
  for (let p = 0; p < d.length; p += 4) {
    d[p] = lut[d[p]]
    d[p + 1] = lut[d[p + 1]]
    d[p + 2] = lut[d[p + 2]]
  }
  ctx.putImageData(imgData, 0, 0)
  return out
}

/** 가운데 frac(0~1) 영역을 잘라 같은 크기로 확대한다. 좌표는 mapLandmarksFromZoom 으로 되돌린다. */
export function centerZoomCanvas(src: HTMLCanvasElement, frac = CENTER_ZOOM_FRAC): HTMLCanvasElement {
  const w = src.width
  const h = src.height
  const { canvas: out, ctx } = makeCanvas(w, h)
  if (!ctx) return src
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  const sw = w * frac
  const sh = h * frac
  ctx.drawImage(src, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, w, h)
  return out
}

/** 원본을 정사각 캔버스(side×side) 가운데에 두고 deg 도(도, 시계방향) 회전한다. */
export function rotateSquareCanvas(src: HTMLCanvasElement, deg: number): HTMLCanvasElement {
  const w = src.width
  const h = src.height
  const side = Math.ceil(Math.hypot(w, h))
  const { canvas: out, ctx } = makeCanvas(side, side)
  if (!ctx) return src
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(side / 2, side / 2)
  ctx.rotate((deg * Math.PI) / 180)
  ctx.drawImage(src, -w / 2, -h / 2)
  return out
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 3) 변형 캔버스 좌표 → 원본 캔버스 정규화 좌표로 되돌리기
 * ───────────────────────────────────────────────────────────────────────────── */

export function mapLandmarksFromZoom<T extends NormPoint>(landmarks: T[], frac = CENTER_ZOOM_FRAC): T[] {
  const off = (1 - frac) / 2
  return landmarks.map((p) => ({ ...p, x: off + p.x * frac, y: off + p.y * frac }))
}

export function mapLandmarksFromRotation<T extends NormPoint>(
  landmarks: T[],
  side: number,
  origW: number,
  origH: number,
  deg: number,
): T[] {
  const rad = (deg * Math.PI) / 180
  const c = Math.cos(-rad)
  const s = Math.sin(-rad)
  const half = side / 2
  return landmarks.map((p) => {
    const vx = p.x * side - half
    const vy = p.y * side - half
    const dx = vx * c - vy * s
    const dy = vx * s + vy * c
    return { ...p, x: (origW / 2 + dx) / origW, y: (origH / 2 + dy) / origH }
  })
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 4) 화질 진단 — “너무 어두워요 / 흔들렸어요” 안내용
 * ───────────────────────────────────────────────────────────────────────────── */

export interface PhotoQuality {
  /** 평균 밝기 0~255 */
  meanLuma: number
  /** 밝기 표준편차(대비) */
  contrast: number
  /** 선명도(라플라시안 분산 ÷ 대비² — 대비와 무관한 흔들림 지표) */
  sharpness: number
  tooDark: boolean
  tooBlurry: boolean
}

let qualityScratch: HTMLCanvasElement | null = null

export function measurePhotoQuality(canvas: HTMLCanvasElement): PhotoQuality {
  const w = canvas.width
  const h = canvas.height
  const fallback: PhotoQuality = { meanLuma: 128, contrast: 40, sharpness: 0.1, tooDark: false, tooBlurry: false }
  if (w < 8 || h < 8) return fallback
  const scale = Math.min(1, 256 / Math.max(w, h))
  const qw = Math.max(8, Math.round(w * scale))
  const qh = Math.max(8, Math.round(h * scale))
  try {
    if (!qualityScratch) qualityScratch = document.createElement('canvas')
    qualityScratch.width = qw
    qualityScratch.height = qh
    const ctx = qualityScratch.getContext('2d', { willReadFrequently: true })
    if (!ctx) return fallback
    ctx.drawImage(canvas, 0, 0, qw, qh)
    const { data } = ctx.getImageData(0, 0, qw, qh)
    const gray = new Float32Array(qw * qh)
    let sum = 0
    for (let i = 0, p = 0; i < gray.length; i += 1, p += 4) {
      const g = data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114
      gray[i] = g
      sum += g
    }
    const meanLuma = sum / gray.length
    let varSum = 0
    for (let i = 0; i < gray.length; i += 1) {
      const dv = gray[i] - meanLuma
      varSum += dv * dv
    }
    const contrast = Math.sqrt(varSum / gray.length)
    // 라플라시안 분산(가장자리 · 주름 · 이목구비의 선명함)
    let lapSum = 0
    let lapSq = 0
    let cnt = 0
    for (let y = 1; y < qh - 1; y += 1) {
      for (let x = 1; x < qw - 1; x += 1) {
        const i = y * qw + x
        const lap = -4 * gray[i] + gray[i - 1] + gray[i + 1] + gray[i - qw] + gray[i + qw]
        lapSum += lap
        lapSq += lap * lap
        cnt += 1
      }
    }
    let lapVar = 0
    if (cnt > 0) {
      const m = lapSum / cnt
      lapVar = Math.max(0, lapSq / cnt - m * m)
    }
    const sharpness = lapVar / (contrast * contrast + 1)
    const tooDark = meanLuma < 40 || (meanLuma < 65 && contrast < 16)
    const tooBlurry = contrast >= 8 && sharpness < 0.03
    return { meanLuma, contrast, sharpness, tooDark, tooBlurry }
  } catch {
    return fallback
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 5) 검출 재시도 파이프라인 — 원본 → 명암보정 → 중앙줌 → 회전 → 줌+명암보정
 * ───────────────────────────────────────────────────────────────────────────── */

export type PreprocessVariant = 'orig' | 'cpu' | 'levels' | 'zoom' | 'rot90' | 'rot270' | 'rot180' | 'zoom-levels'

export interface PreprocessHit<T> {
  landmarks: T[]
  variant: PreprocessVariant
}

export interface PreprocessDetectOptions<T extends NormPoint> {
  /** GPU(기본) 델리게이트 검출 — 실패·빈 결과면 null */
  detectGpu: (img: HTMLCanvasElement) => T[] | null
  /** CPU 델리게이트 검출 — 있으면 GPU 빈 결과일 때 대신 사용 */
  detectCpu?: (img: HTMLCanvasElement) => T[] | null
  /** 이 기기는 GPU 델리게이트가 빈 결과만 주는 것으로 이미 판정됐는지 */
  cpuPreferred?: () => boolean
  /** GPU 빈 결과 → CPU 성공을 확인했을 때 기록 */
  markCpuPreferred?: () => void
}

/**
 * 한 장의 사진 캔버스에서 얼굴/손 특징점을 잡는다.
 *
 * 순서: 원본(GPU→CPU 확인) → 자동 명암 보정 → 중앙 줌 → 90·270·180° 회전 → 줌+명암 보정.
 * · 일부 안드로이드 기기에서 WebGL GPU 델리게이트가 오류 없이 빈 결과만 돌려주는 사례가
 *   있어서, 원본이 비면 CPU 델리게이트로 한 번 더 확인하고 그 뒤 변형도 CPU 로 잡는다.
 * · 모든 변형에서 얻은 좌표는 원본 캔버스 정규화 좌표로 되돌려 돌려준다.
 */
export async function detectWithPreprocessRetries<T extends NormPoint>(
  canvas: HTMLCanvasElement,
  opts: PreprocessDetectOptions<T>,
): Promise<PreprocessHit<T> | null> {
  const W = canvas.width
  const H = canvas.height
  if (W < 2 || H < 2) return null

  const safe =
    (fn: ((img: HTMLCanvasElement) => T[] | null) | undefined) =>
    (img: HTMLCanvasElement): T[] | null => {
      if (!fn) return null
      try {
        const r = fn(img)
        return r && r.length ? r : null
      } catch {
        return null
      }
    }
  const gpu = safe(opts.detectGpu)
  const cpu = opts.detectCpu ? safe(opts.detectCpu) : null
  // 이미 GPU 델리게이트가 빈 결과만 주는 기기로 판정됐을 때만 CPU 단독으로 간다.
  // 평소에는 변형마다 GPU 우선 → 빈 결과면 CPU로 확인한다(CPU 는 GPU 와 미세한 점수 차이가 있어
  //   경계선 사진을 GPU 가 잡을 수 있으므로, 변형까지 무조건 CPU 로 돌리지 않는다).
  let cpuOnly = !!cpu && !!opts.cpuPreferred?.()

  const run = (img: HTMLCanvasElement): T[] | null => {
    if (cpuOnly && cpu) return cpu(img)
    const g = gpu(img)
    if (g) return g
    if (cpu) {
      const c = cpu(img)
      if (c) {
        // GPU 가 오류 없이 빈 결과만 주는 기기 → 이후 사진부터는 CPU 우선
        cpuOnly = true
        opts.markCpuPreferred?.()
        return c
      }
    }
    return null
  }

  // 1) 원본
  const first = run(canvas)
  if (first) return { landmarks: first, variant: cpuOnly ? 'cpu' : 'orig' }

  // 2) 자동 명암 보정 — 어두움·역광·저대비
  const levels = buildAutoLevelsCanvas(canvas)
  let l = run(levels)
  if (l) return { landmarks: l, variant: 'levels' }

  // 3) 중앙 줌 — 얼굴·손이 작게 나온 사진
  const zoom = centerZoomCanvas(canvas, CENTER_ZOOM_FRAC)
  l = run(zoom)
  if (l) return { landmarks: mapLandmarksFromZoom(l, CENTER_ZOOM_FRAC), variant: 'zoom' }

  // 4) 회전 — 앨범 사진이 돌아가 있거나 기울어진 경우
  for (const deg of [90, 270, 180]) {
    const rot = rotateSquareCanvas(canvas, deg)
    l = run(rot)
    if (l) {
      return { landmarks: mapLandmarksFromRotation(l, rot.width, W, H, deg), variant: `rot${deg}` as PreprocessVariant }
    }
  }

  // 5) 줌 + 명암 보정
  const zoomLevels = buildAutoLevelsCanvas(zoom)
  l = run(zoomLevels)
  if (l) return { landmarks: mapLandmarksFromZoom(l, CENTER_ZOOM_FRAC), variant: 'zoom-levels' }

  return null
}
