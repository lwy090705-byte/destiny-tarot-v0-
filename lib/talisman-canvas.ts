'use client'

/**
 * 2027 맞춤 행운 부적 — 1080×1920 Canvas 합성기
 *
 * - 베이스 이미지는 `public/talisman/*.webp` (UI 크롬·샘플 문구를 제거한 깨끗한 부적).
 * - 개인화 문구(이름·간지·기원·일련번호)를 정확한 빈 슬롯에 그린다.
 * - `倒福` 부적의 `福`은 베이스에 굽지 않고, 최종 확정된 3번 행서 붓글씨 Ma Shan Zheng 글리프의
 *   정식 외곽선(SVG Path, `lib/talisman-fu-glyph.ts`)을 **정확히 180° 회전**해 그린다.
 *   (`ctx.fillText('福')`는 붓글씨/세리프 CJK 글꼴이 없는 기기에서 고딕체로 떨어지므로 쓰지 않는다.)
 * - 개인화 문구의 한글/한자는 목업과 같은 Noto Serif 서브셋(`/talisman/fonts/*.woff2`)을
 *   필요할 때만 지연 로드해 `FontFace` 로 등록한다. 로드 실패 시 시스템 세리프로 폴백한다.
 * - 결제 전 미리보기는 `watermark: true`로만 그린다.
 * - 결제 후 원본은 `watermark: false`로 그려 1080×1920 PNG를 만든다.
 */

import {
  TALISMAN_HEIGHT,
  TALISMAN_WIDTH,
  talismanImageFor,
  type TalismanItem,
} from '@/lib/talisman-catalog'
import { FU_GLYPH_METRICS, FU_GLYPH_PATH } from '@/lib/talisman-fu-glyph'

export const TALISMAN_FONT_SERIF =
  '"Noto Serif KR", "Noto Serif CJK KR", "Noto Serif SC", "Noto Serif CJK SC", "Songti SC", "STSong", "SimSun", "Yu Mincho", "Hiragino Mincho ProN", "AppleMyungjo", "Batang", Georgia, serif'
/** 목업(Noto Serif KR/SC 900) 서브셋을 먼저 쓰는 세리프 스택 — 한글 이름·간지·한자 문구용. */
export const TALISMAN_FONT_SERIF_CJK = `"Talisman Serif KR", "Talisman Serif SC", ${TALISMAN_FONT_SERIF}`
export const TALISMAN_FONT_SANS =
  '"Noto Sans KR", "Noto Sans CJK KR", "Noto Sans SC", "Noto Sans CJK SC", "Malgun Gothic", Arial, sans-serif'

/**
 * 탈리스만 캔버스 전용 세리프 서브셋 (Noto Serif KR/SC 900, SIL OFL 1.1).
 * 앱 전체 폰트가 아니라 Canvas 로 부적을 그릴 때만, 문구에 필요한 것만 로드한다.
 */
const TALISMAN_SERIF_FACES = {
  kr: { family: 'Talisman Serif KR', url: '/talisman/fonts/talisman-serif-kr-900.woff2' },
  sc: { family: 'Talisman Serif SC', url: '/talisman/fonts/talisman-serif-sc-900.woff2' },
} as const

/** 60갑자(간지) 한자 + 年·福·倒 — KR 서브셋이 품고 있는 한자 집합. */
const TALISMAN_GANJI_HANJA = new Set(
  Array.from('甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥年福倒')
)

const serifFontTasks = new Map<string, Promise<void>>()

function loadSerifFace(face: { family: string; url: string }): Promise<void> {
  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return Promise.resolve()
  const cached = serifFontTasks.get(face.family)
  if (cached) return cached
  const task = (async () => {
    try {
      const fontFace = new FontFace(face.family, `url(${face.url})`, {
        weight: '900',
        style: 'normal',
        display: 'swap',
      })
      await fontFace.load()
      document.fonts.add(fontFace)
    } catch (error) {
      // 글꼴 로드 실패는 치명적이지 않다 — 시스템 세리프 폴백으로 계속 그린다.
      console.warn('[talisman] serif subset font unavailable, using system fallback', face.family, error)
    }
  })()
  serifFontTasks.set(face.family, task)
  return task
}

/** 부적 문구에 필요한 한글/한자 계열 세리프 서브셋만 골라 로드한다. */
export async function ensureTalismanSerifFonts(text: string): Promise<void> {
  const needKr = /[\u1100-\u11FF\uAC00-\uD7A3]/.test(text)
  let needSc = /[\u3040-\u30FF]/.test(text)
  if (!needSc) {
    for (const ch of text) {
      const code = ch.codePointAt(0) ?? 0
      if (code >= 0x4e00 && code <= 0x9fff && !TALISMAN_GANJI_HANJA.has(ch)) {
        needSc = true
        break
      }
    }
  }
  const tasks: Promise<void>[] = []
  if (needKr) tasks.push(loadSerifFace(TALISMAN_SERIF_FACES.kr))
  if (needSc) tasks.push(loadSerifFace(TALISMAN_SERIF_FACES.sc))
  if (tasks.length === 0) return
  await Promise.all(tasks)
}

/**
 * 베이스 이미지 좌표(472×770 카드 → 540×960 화면 중앙 스케일 1.1440678 → 2x)
 * 슬롯 위치는 목업 HTML의 실제 DOM 측정값에서 변환했다.
 */
const CARD_SCALE = 540 / 472
const SCREEN_CENTER_X = 270
const SCREEN_CENTER_Y = 480
const CARD_CENTER_X = 236
const CARD_CENTER_Y = 385

function slotX(cardX: number): number {
  return (SCREEN_CENTER_X + (cardX - CARD_CENTER_X) * CARD_SCALE) * 2
}
function slotY(cardY: number): number {
  return (SCREEN_CENTER_Y + (cardY - CARD_CENTER_Y) * CARD_SCALE) * 2
}

/** 472×770 카드의 DOM 측정 y값 → 1080×1920 캔버스 좌표. */
const POS = {
  kr: {
    nameY: slotY(600.21),
    wishY: slotY(636.61),
    serialY: slotY(687.61),
  },
  global: {
    nameY: slotY(587.25),
    wishY: slotY(620),
    serialY: slotY(648.5),
  },
  classic: {
    line1Y: slotY(683.5),
    serialY: slotY(710.5),
  },
  daofu: {
    // 비교 시안 3번(style-3) 글리프 중심 — 실측 보정 포함(카드 좌표 235.95, 294.5)
    fuX: slotX(FU_GLYPH_METRICS.anchorCardX),
    fuY: slotY(FU_GLYPH_METRICS.anchorCardY),
    line1Y: slotY(597.5),
    serialY: slotY(624),
  },
} as const

export interface TalismanRenderInput {
  item: TalismanItem
  /** 부적에 새길 이름 (비어 있으면 호출부에서 기본값을 넣는다). */
  displayName: string
  /** 태어난 해 간지. 예: `癸丑年` */
  ganji: string
  /** 짧은 기원 문구. 예: `성장·건강` */
  wish: string
  /** `NO.`를 뺀 일련번호. 예: `DT-2027-0482` */
  serial: string
  watermark: boolean
  /** 미리보기 워터마크에 반복 표시할 문구. */
  watermarkText: string
  /** 화면 언어 — 한국어가 아니면 한글을 뺀 영어판 베이스 이미지(imageEn)를 쓴다. */
  language?: string
}

const imageCache = new Map<string, Promise<HTMLImageElement>>()

export function loadTalismanImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src)
  if (cached) return cached
  const task = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`TALISMAN_IMAGE_LOAD_FAILED: ${src}`))
    img.src = src
  })
  imageCache.set(src, task)
  task.catch(() => imageCache.delete(src))
  return task
}

function clampText(value: string, max = 24): string {
  const cleaned = value.replace(/\s+/g, ' ').trim()
  if (cleaned.length <= max) return cleaned
  return `${cleaned.slice(0, max - 1)}…`
}

function goldGradient(
  ctx: CanvasRenderingContext2D,
  centerY: number,
  height: number
): CanvasGradient {
  const gradient = ctx.createLinearGradient(0, centerY - height / 2, 0, centerY + height / 2)
  gradient.addColorStop(0, '#fff8dc')
  gradient.addColorStop(0.42, '#ffe7a3')
  gradient.addColorStop(0.74, '#d9ad4a')
  gradient.addColorStop(1, '#a97a22')
  return gradient
}

interface CenteredTextOptions {
  x?: number
  y: number
  text: string
  maxWidth: number
  size: number
  minSize?: number
  family: string
  weight?: number | string
  italic?: boolean
  fill?: string | CanvasGradient
  stroke?: string
  strokeWidth?: number
  shadowColor?: string
  shadowBlur?: number
  shadowOffsetY?: number
  letterSpacingPx?: number
}

function drawCenteredText(
  ctx: CanvasRenderingContext2D,
  options: CenteredTextOptions
): void {
  const {
    x = TALISMAN_WIDTH / 2,
    y,
    text,
    maxWidth,
    minSize = 18,
    family,
    weight = 800,
    italic = false,
    fill = '#ffe9a8',
    stroke,
    strokeWidth = 0,
    shadowColor,
    shadowBlur = 0,
    shadowOffsetY = 0,
    letterSpacingPx = 0,
  } = options

  let size = options.size
  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (typeof ctx.letterSpacing === 'string') {
    ctx.letterSpacing = `${letterSpacingPx}px`
  }
  while (size > minSize) {
    ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`
    if (ctx.measureText(text).width <= maxWidth) break
    size -= 2
  }
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`
  ctx.fillStyle = fill
  if (stroke && strokeWidth > 0) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = strokeWidth
    ctx.lineJoin = 'round'
    ctx.strokeText(text, x, y, maxWidth)
  }
  if (shadowColor) {
    ctx.shadowColor = shadowColor
    ctx.shadowBlur = shadowBlur
    ctx.shadowOffsetY = shadowOffsetY
  }
  ctx.fillText(text, x, y, maxWidth)
  ctx.restore()
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(Math.PI / 4)
  ctx.fillStyle = color
  ctx.fillRect(-size / 2, -size / 2, size, size)
  ctx.restore()
}

function drawSerialLine(
  ctx: CanvasRenderingContext2D,
  serial: string,
  centerY: number,
  options: { color: string; fontSize?: number; shadowColor?: string }
): void {
  const text = `NO. ${serial}`
  const fontSize = options.fontSize ?? 30
  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${fontSize}px ${TALISMAN_FONT_SERIF}`
  if (typeof ctx.letterSpacing === 'string') ctx.letterSpacing = '4px'
  const textWidth = ctx.measureText(text).width
  const gap = 22
  const diamondSize = 9
  const totalWidth = textWidth + (gap + diamondSize) * 2
  const left = TALISMAN_WIDTH / 2 - totalWidth / 2
  const right = TALISMAN_WIDTH / 2 + totalWidth / 2
  drawDiamond(ctx, left + diamondSize / 2, centerY, diamondSize, options.color)
  drawDiamond(ctx, right - diamondSize / 2, centerY, diamondSize, options.color)
  ctx.fillStyle = options.color
  if (options.shadowColor) {
    ctx.shadowColor = options.shadowColor
    ctx.shadowBlur = 14
  }
  ctx.fillText(text, TALISMAN_WIDTH / 2, centerY + 1)
  ctx.restore()
}

/** 시안 3번 `.fu-glyph` 의 글리프 박스 — 185.8px, line-height 1 (CSS px). */
const FU_CSS_FONT_SIZE = FU_GLYPH_METRICS.cssFontSize

let fuGlyphPath: Path2D | null = null
function getFuGlyphPath(): Path2D {
  if (!fuGlyphPath) fuGlyphPath = new Path2D(FU_GLYPH_PATH)
  return fuGlyphPath
}

/**
 * 倒福: 福을 정확히 180° 회전해 그린다.
 * 베이스 이미지에는 福이 비어 있고, 이 함수가 유일한 福 렌더러다.
 *
 * 시안 `mockup-daofu-brush` style-3(`#fu-glyph` override)의 배치·그라데이션·그림자를 그대로 재현한다:
 *  - Ma Shan Zheng Regular, 185.8px 박스(카드 스케일 1.1440678 × 2배)를 카드 좌표
 *    (235.95, 294.5) 중심에 놓고 180° 회전. (원래 시안과 같은 금박 그라데이션·drop-shadow 사용)
 *  - baseline 은 line-height 1 + hhea 메트릭(ascent 880 / descent -120)에서 계산.
 *  - 시스템 글꼴을 전혀 쓰지 않으므로 고딕 폴백이 생길 수 없다.
 */
function drawUpsideDownFu(ctx: CanvasRenderingContext2D): void {
  const { fuX, fuY } = POS.daofu
  const m = FU_GLYPH_METRICS
  const scale2x = CARD_SCALE * 2
  const fontSize = FU_CSS_FONT_SIZE * scale2x
  const unit = fontSize / m.unitsPerEm

  // 시안: line-height 1 박스 안에서의 baseline 위치 → 박스 중심 기준 오프셋
  const contentHeight = ((m.ascent - m.descent) / m.unitsPerEm) * FU_CSS_FONT_SIZE
  const halfLeading = (FU_CSS_FONT_SIZE - contentHeight) / 2
  const baselineFromTop = halfLeading + (m.ascent / m.unitsPerEm) * FU_CSS_FONT_SIZE
  const baselineOffset = (baselineFromTop - FU_CSS_FONT_SIZE / 2) * scale2x
  // 현재(스케일 전) 사용자 좌표(em 단위)에서 글자 박스의 세로 중심
  const boxCenterY = baselineOffset / unit

  const path = getFuGlyphPath()

  ctx.save()
  ctx.translate(fuX, fuY)
  // ★ 필수: 福을 정확히 180° 회전 (倒福 = 거꾸로 福, 福到了)
  ctx.rotate(Math.PI)
  // 글리프 좌표(em, y 위쪽 +) → 회전 전 박스 로컬 좌표(px)
  ctx.translate(-fontSize / 2, baselineOffset)
  ctx.scale(unit, -unit)

  // 시안 background-clip 그라데이션: 박스 아래(0%)→위(100%), 회전 후 화면 위쪽이 밝은 금.
  const gradient = ctx.createLinearGradient(
    0,
    boxCenterY - m.unitsPerEm / 2,
    0,
    boxCenterY + m.unitsPerEm / 2
  )
  gradient.addColorStop(0, '#fff7d6')
  gradient.addColorStop(0.2, '#ffe8a0')
  gradient.addColorStop(0.42, '#ffd166')
  gradient.addColorStop(0.64, '#e8b23a')
  gradient.addColorStop(0.84, '#c48a1e')
  gradient.addColorStop(1, '#9c6410')

  // 시안 filter: drop-shadow(...) 3겹 — 캔버스 그림자 패스로 근사한다(오프셋·블러는 기기 px).
  // CSS filter 는 180° 회전 *전* 요소 로컬 좌표에서 적용되므로, 화면에서는 y 오프셋이 반대로 뒤집힌다.
  const shadowPasses = [
    { color: 'rgba(0, 0, 0, 0.5)', blur: 16 * scale2x, offsetY: -10 * scale2x },
    { color: 'rgba(255, 200, 90, 0.42)', blur: 22 * scale2x, offsetY: 0 },
    { color: 'rgba(70, 20, 4, 0.78)', blur: 0, offsetY: -3 * scale2x },
  ]
  ctx.fillStyle = gradient
  for (const pass of shadowPasses) {
    ctx.shadowColor = pass.color
    ctx.shadowBlur = pass.blur
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = pass.offsetY
    ctx.fill(path)
  }
  ctx.shadowColor = 'rgba(0, 0, 0, 0)'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.fill(path)
  ctx.restore()
}

function drawWatermark(ctx: CanvasRenderingContext2D, text: string): void {
  const watermark = clampText(text, 34)
  ctx.save()
  ctx.translate(TALISMAN_WIDTH / 2, TALISMAN_HEIGHT / 2)
  ctx.rotate(-Math.PI / 7)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `900 42px ${TALISMAN_FONT_SANS}`
  ctx.globalAlpha = 0.34
  ctx.lineJoin = 'round'
  for (let row = -5; row <= 5; row += 1) {
    for (let col = -2; col <= 2; col += 1) {
      const x = col * 560 + (row % 2 === 0 ? 0 : 280)
      const y = row * 270
      ctx.strokeStyle = 'rgba(4, 6, 20, 0.75)'
      ctx.lineWidth = 5
      ctx.strokeText(watermark, x, y)
      ctx.fillStyle = '#fff5d6'
      ctx.fillText(watermark, x, y)
    }
  }
  ctx.restore()

  // 하단 라벨 — 미리보기임을 한눈에 표시
  const badgeWidth = 430
  const badgeHeight = 52
  const bx = TALISMAN_WIDTH - badgeWidth - 34
  const by = TALISMAN_HEIGHT - badgeHeight - 34
  ctx.save()
  ctx.globalAlpha = 0.9
  ctx.fillStyle = 'rgba(6, 8, 24, 0.78)'
  ctx.strokeStyle = 'rgba(255, 233, 168, 0.75)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(bx, by, badgeWidth, badgeHeight, badgeHeight / 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#ffe9a8'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 21px ${TALISMAN_FONT_SANS}`
  ctx.fillText(watermark, bx + badgeWidth / 2, by + badgeHeight / 2 + 1, badgeWidth - 28)
  ctx.restore()
}

export async function drawTalisman(
  ctx: CanvasRenderingContext2D,
  input: TalismanRenderInput
): Promise<void> {
  const { item, displayName, ganji, wish, serial, watermark, watermarkText, language } = input
  const image = await loadTalismanImage(talismanImageFor(item, language ?? 'ko'))

  ctx.save()
  ctx.clearRect(0, 0, TALISMAN_WIDTH, TALISMAN_HEIGHT)
  ctx.drawImage(image, 0, 0, TALISMAN_WIDTH, TALISMAN_HEIGHT)
  ctx.restore()

  const name = clampText(displayName || 'Friend', 22)
  const yearPillar = clampText(ganji || '2027 丁未年', 12)
  const wishText = clampText(wish, 44)

  // 개인화 문구에 한글/한자가 있으면 목업과 같은 Noto Serif 서브셋을 먼저 등록한다.
  await ensureTalismanSerifFonts(`${name} ${yearPillar} ${wishText}`)

  if (item.layout === 'daofu') {
    drawUpsideDownFu(ctx)

    const line1 = `${name} · ${wishText}`
    drawCenteredText(ctx, {
      y: POS.daofu.line1Y,
      text: line1,
      maxWidth: 800,
      size: 46,
      minSize: 24,
      family: TALISMAN_FONT_SERIF_CJK,
      weight: 800,
      fill: goldGradient(ctx, POS.daofu.line1Y, 52),
      stroke: 'rgba(40, 4, 4, 0.55)',
      strokeWidth: 3,
      shadowColor: 'rgba(20, 2, 2, 0.6)',
      shadowBlur: 8,
      shadowOffsetY: 2,
    })
    drawSerialLine(ctx, serial, POS.daofu.serialY, {
      color: '#f6d98a',
      fontSize: 27,
      shadowColor: 'rgba(40, 6, 4, 0.7)',
    })
  } else if (item.layout === 'classic') {
    const line1 = `${name} · ${yearPillar} · ${wishText}`
    drawCenteredText(ctx, {
      y: POS.classic.line1Y,
      text: line1,
      maxWidth: 820,
      size: 44,
      minSize: 22,
      family: TALISMAN_FONT_SERIF_CJK,
      weight: 900,
      fill: goldGradient(ctx, POS.classic.line1Y, 50),
      stroke: 'rgba(22, 10, 3, 0.55)',
      strokeWidth: 3,
      shadowColor: 'rgba(14, 6, 2, 0.65)',
      shadowBlur: 8,
      shadowOffsetY: 2,
    })
    drawSerialLine(ctx, serial, POS.classic.serialY, {
      color: '#f2d58f',
      fontSize: 27,
      shadowColor: 'rgba(20, 8, 2, 0.7)',
    })
  } else if (item.layout === 'global') {
    const upperName = /[\uAC00-\uD7A3\u3040-\u30FF\u4E00-\u9FFF]/.test(name)
      ? name
      : name.toUpperCase()
    drawCenteredText(ctx, {
      y: POS.global.nameY,
      text: upperName,
      maxWidth: 840,
      size: 58,
      minSize: 28,
      family: TALISMAN_FONT_SERIF,
      weight: 700,
      fill: goldGradient(ctx, POS.global.nameY, 66),
      letterSpacingPx: 3,
      shadowColor: 'rgba(2, 6, 24, 0.75)',
      shadowBlur: 10,
      shadowOffsetY: 2,
    })
    drawCenteredText(ctx, {
      y: POS.global.wishY,
      text: `“${wishText}”`,
      maxWidth: 840,
      size: 40,
      minSize: 22,
      family: TALISMAN_FONT_SERIF,
      weight: 500,
      italic: true,
      fill: 'rgba(255, 240, 200, 0.92)',
      shadowColor: 'rgba(2, 6, 24, 0.7)',
      shadowBlur: 8,
      shadowOffsetY: 2,
    })
    drawSerialLine(ctx, serial, POS.global.serialY, {
      color: '#ffe6a6',
      fontSize: 28,
      shadowColor: 'rgba(4, 8, 30, 0.7)',
    })
  } else {
    // KR layout
    const nameLine = `${name} · ${yearPillar}`
    drawCenteredText(ctx, {
      y: POS.kr.nameY,
      text: nameLine,
      maxWidth: 840,
      size: 56,
      minSize: 26,
      family: TALISMAN_FONT_SERIF_CJK,
      weight: 900,
      fill: goldGradient(ctx, POS.kr.nameY, 64),
      letterSpacingPx: 2,
      shadowColor: 'rgba(2, 6, 20, 0.75)',
      shadowBlur: 10,
      shadowOffsetY: 2,
    })
    drawCenteredText(ctx, {
      y: POS.kr.wishY,
      text: wishText,
      maxWidth: 840,
      size: 35,
      minSize: 20,
      family: TALISMAN_FONT_SANS,
      weight: 600,
      fill: 'rgba(231, 239, 235, 0.92)',
      shadowColor: 'rgba(2, 6, 20, 0.7)',
      shadowBlur: 8,
      shadowOffsetY: 2,
    })
    drawSerialLine(ctx, serial, POS.kr.serialY, {
      color: '#ffe9a8',
      fontSize: 29,
      shadowColor: 'rgba(2, 6, 20, 0.7)',
    })
  }

  if (watermark) {
    drawWatermark(ctx, watermarkText)
  }
}

/** 주어진 캔버스를 1080×1920으로 맞추고 부적을 그린다. */
export async function renderTalismanToCanvas(
  canvas: HTMLCanvasElement,
  input: TalismanRenderInput
): Promise<void> {
  canvas.width = TALISMAN_WIDTH
  canvas.height = TALISMAN_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('TALISMAN_CANVAS_UNAVAILABLE')
  await drawTalisman(ctx, input)
}

/** 깨끗한 원본(또는 워터마크)을 1080×1920 PNG data URL로 만든다. */
export async function renderTalismanDataUrl(
  input: TalismanRenderInput
): Promise<string> {
  const canvas = document.createElement('canvas')
  await renderTalismanToCanvas(canvas, input)
  return canvas.toDataURL('image/png')
}

export function talismanFileName(item: TalismanItem, serial: string): string {
  return `destiny-talisman-${item.id}-${serial}.png`
}
