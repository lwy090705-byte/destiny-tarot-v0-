'use client'

/**
 * 손금(손바닥) 사진 전용 0원 브라우저 자동 보정.
 *
 * - 외부 라이브러리·서버 호출 없이 브라우저 Canvas 안에서만 처리한다 (비용 0원).
 * - 긴 변 최대 1280px를 유지하면서
 *   ① 그레이스케일 → ② 백분위 히스토그램 스트레치(전체 밝기 정규화)
 *   → ③ 국부 평균·표준편차 기반 적응형 국부 대비 강화(비스듬한 빛 그림자 보정)
 *   → ④ 작은 반경 언샤프 마스크(주름 선명도) → ⑤ 부드러운 하이라이트/섀도 롤오프(날아감 방지)
 *   후 JPEG data URL로 돌려준다.
 * - 실패하거나 지원하지 않는 환경이면 null을 반환한다. 호출부는 조용히 원본 사진으로 진행한다.
 */

export const PALM_ENHANCE_MAX_SIDE = 1280
export const PALM_ENHANCE_JPEG_QUALITY = 0.9

export type PalmEnhanceSource = File | Blob | string

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

/** 256-bin 히스토그램에서 pLo~pHi 백분위 구간을 찾아 0~255로 선형 스트레치한다 (in place). */
function stretchPercentile(arr: Float32Array, pLo: number, pHi: number): void {
  const hist = new Uint32Array(256)
  let total = 0
  for (let i = 0; i < arr.length; i++) {
    const v = arr[i]
    if (v < 0 || v > 255 || Number.isNaN(v)) continue
    hist[Math.round(v)]++
    total++
  }
  if (total === 0) return
  const loTarget = total * pLo
  const hiTarget = total * pHi
  let acc = 0
  let lo = 0
  let hi = 255
  let foundLo = false
  for (let i = 0; i < 256; i++) {
    acc += hist[i]
    if (!foundLo && acc >= loTarget) {
      lo = i
      foundLo = true
    }
    if (acc >= hiTarget) {
      hi = i
      break
    }
  }
  if (hi <= lo + 1) return
  const scale = 255 / (hi - lo)
  for (let i = 0; i < arr.length; i++) {
    arr[i] = (arr[i] - lo) * scale
  }
}

function stdOf(arr: Float32Array): number {
  let sum = 0
  let sumSq = 0
  for (let i = 0; i < arr.length; i++) {
    const v = arr[i]
    sum += v
    sumSq += v * v
  }
  const mean = sum / arr.length
  return Math.sqrt(Math.max(0, sumSq / arr.length - mean * mean))
}

/** 적분 이미지(합·제곱합)로 박스 창의 국부 평균·표준편차를 O(1)씩 구한다. */
function localMeanStd(
  arr: Float32Array,
  w: number,
  h: number,
  radius: number
): { mean: Float32Array; std: Float32Array } {
  const iw = w + 1
  const integral = new Float64Array(iw * (h + 1))
  const integralSq = new Float64Array(iw * (h + 1))
  for (let y = 0; y < h; y++) {
    let rowSum = 0
    let rowSumSq = 0
    const row = y * w
    const prev = y * iw
    const cur = (y + 1) * iw
    for (let x = 0; x < w; x++) {
      const v = arr[row + x]
      rowSum += v
      rowSumSq += v * v
      integral[cur + x + 1] = integral[prev + x + 1] + rowSum
      integralSq[cur + x + 1] = integralSq[prev + x + 1] + rowSumSq
    }
  }
  const mean = new Float32Array(w * h)
  const std = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - radius)
    const y1 = Math.min(h - 1, y + radius)
    const r0 = y0 * iw
    const r1 = (y1 + 1) * iw
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - radius)
      const x1 = Math.min(w - 1, x + radius)
      const cnt = (x1 - x0 + 1) * (y1 - y0 + 1)
      const s = integral[r1 + x1 + 1] - integral[r0 + x1 + 1] - integral[r1 + x0] + integral[r0 + x0]
      const sq = integralSq[r1 + x1 + 1] - integralSq[r0 + x1 + 1] - integralSq[r1 + x0] + integralSq[r0 + x0]
      const m = s / cnt
      const variance = Math.max(0, sq / cnt - m * m)
      const idx = y * w + x
      mean[idx] = m
      std[idx] = Math.sqrt(variance)
    }
  }
  return { mean, std }
}

/** 분리형 박스 블러 (반경 radius, 경계는 가장자리 값 유지). */
function boxBlur(arr: Float32Array, w: number, h: number, radius: number): Float32Array {
  const tmp = new Float32Array(w * h)
  const out = new Float32Array(w * h)
  const diameter = radius * 2 + 1
  for (let y = 0; y < h; y++) {
    const row = y * w
    let sum = 0
    for (let k = -radius; k <= radius; k++) sum += arr[row + clamp(k, 0, w - 1)]
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / diameter
      const outIdx = clamp(x - radius, 0, w - 1)
      const inIdx = clamp(x + radius + 1, 0, w - 1)
      sum += arr[row + inIdx] - arr[row + outIdx]
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0
    for (let k = -radius; k <= radius; k++) sum += tmp[clamp(k, 0, h - 1) * w + x]
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / diameter
      const outIdx = clamp(y - radius, 0, h - 1)
      const inIdx = clamp(y + radius + 1, 0, h - 1)
      sum += tmp[inIdx * w + x] - tmp[outIdx * w + x]
    }
  }
  return out
}

/**
 * RGBA 픽셀 배열을 받아 손금용 흑백 강조 RGBA로 돌려준다 (순수 함수, DOM 비의존 — 테스트 가능).
 */
export function enhancePalmPixels(src: Uint8ClampedArray, w: number, h: number): Uint8ClampedArray {
  const n = w * h
  const gray = new Float32Array(n)
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    gray[i] = 0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2]
  }

  // ① 전체 밝기 정규화 — 어둡게/뿌옇게 찍힌 손바닥 사진의 기본 대비를 살린다.
  stretchPercentile(gray, 0.01, 0.99)

  // ② 국부 대비 강화 — 창 크기는 이미지 짧은 변의 1/16 (512px→32, 1280px→80).
  const radius = clamp(Math.round(Math.min(w, h) / 16), 8, 80)
  const { mean, std } = localMeanStd(gray, w, h, radius)

  // 국부 표준편차가 작은(밋밋한) 부분은 더 키우되, 최대 이득 1.9배로 제한해 노이즈·과장을 막는다.
  const globalStd = stdOf(gray)
  const targetStd = clamp(globalStd * 1.08, 36, 50)
  const MAX_GAIN = 1.9
  const local = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const m = mean[i]
    const gain = clamp(targetStd / (std[i] + 4), 1, MAX_GAIN)
    const norm = m + (gray[i] - m) * gain
    // 원본 질감을 35% 섞어 피부가 플라스틱처럼 보이지 않게 한다.
    local[i] = gray[i] * 0.35 + norm * 0.65
  }

  // ③ 작은 반경 언샤프 마스크 — 생명선·두뇌선·감정선·재물선의 가는 골을 또렷하게.
  //    아주 작은 차이(|d| <= 4)는 코링으로 눌러 JPEG 노이즈·배경 질감이 과하게 튀지 않게 한다.
  const sharpRadius = clamp(Math.round(Math.min(w, h) / 300), 1, 4)
  const blurred = boxBlur(local, w, h, sharpRadius)
  const SHARPEN = 0.6
  const sharp = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const d = local[i] - blurred[i]
    const mag = Math.abs(d)
    const coring = mag <= 4 ? 0 : (mag - 4) / mag
    sharp[i] = local[i] + SHARPEN * d * coring
  }

  // ④ 부드러운 하이라이트/섀도 롤오프 — 상·하위 값을 tanh로 눌러 하얗게 날아가거나 까맣게 뭉개지지 않게.
  //     (하드 클리핑 대신 180~253 / 40~2 구간을 완만하게 압축해 피부 주름의 그라데이션을 남긴다.)
  const out = new Uint8ClampedArray(src.length)
  const HI = 178
  const HI_MAX = 253
  const LO = 42
  const LO_MIN = 2
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    let v = sharp[i]
    if (v > HI) v = HI + (HI_MAX - HI) * Math.tanh((v - HI) / (HI_MAX - HI))
    else if (v < LO) v = LO - (LO - LO_MIN) * Math.tanh((LO - v) / (LO - LO_MIN))
    if (!(v >= 0)) v = 0
    if (v > 255) v = 255
    out[p] = v
    out[p + 1] = v
    out[p + 2] = v
    out[p + 3] = 255
  }
  return out
}

function loadImageElement(source: PalmEnhanceSource): Promise<{ img: HTMLImageElement; revoke: () => void }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    let objectUrl: string | null = null
    const cleanup = () => {
      img.onload = null
      img.onerror = null
    }
    img.onload = () => {
      cleanup()
      resolve({ img, revoke: () => objectUrl && URL.revokeObjectURL(objectUrl) })
    }
    img.onerror = () => {
      cleanup()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
      reject(new Error('palm image load failed'))
    }
    if (typeof source === 'string') {
      img.src = source
    } else {
      objectUrl = URL.createObjectURL(source)
      img.src = objectUrl
    }
  })
}

/**
 * 손금 사진(File/Blob/data URL)을 자동 보정해 JPEG data URL로 돌려준다.
 * 어떤 단계에서든 실패하면 null (호출부는 원본 사진으로 그대로 진행).
 */
export async function enhancePalmPhoto(source: PalmEnhanceSource): Promise<string | null> {
  let revoke: (() => void) | null = null
  try {
    if (typeof document === 'undefined') return null
    const loaded = await loadImageElement(source)
    revoke = loaded.revoke
    const { img } = loaded
    const nw = img.naturalWidth || img.width
    const nh = img.naturalHeight || img.height
    if (!nw || !nh) return null

    const scale = Math.min(1, PALM_ENHANCE_MAX_SIDE / Math.max(nw, nh))
    const w = Math.max(1, Math.round(nw * scale))
    const h = Math.max(1, Math.round(nh * scale))

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, w, h)
    const imageData = ctx.getImageData(0, 0, w, h)
    const enhanced = enhancePalmPixels(imageData.data, w, h)
    imageData.data.set(enhanced)
    ctx.putImageData(imageData, 0, 0)

    const dataUrl = canvas.toDataURL('image/jpeg', PALM_ENHANCE_JPEG_QUALITY)
    if (!dataUrl || !dataUrl.startsWith('data:image/jpeg')) return null
    return dataUrl
  } catch {
    return null
  } finally {
    if (revoke) revoke()
  }
}
