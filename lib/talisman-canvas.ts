'use client'

/**
 * 2027 맞춤 행운 부적 — 1080×1920 Canvas 합성기
 *
 * - 베이스 이미지는 `public/talisman/*.webp` (UI 크롬·샘플 문구를 제거한 깨끗한 부적).
 * - 개인화 문구(이름·간지·기원·일련번호)를 정확한 빈 슬롯에 그린다.
 * - `倒福` 부적의 `福`은 베이스에 굽지 않고 여기서 **정확히 180° 회전**해 그린다:
 *       ctx.translate(cx, cy); ctx.rotate(Math.PI); ctx.fillText('福', 0, 0)
 * - 결제 전 미리보기는 `watermark: true`로만 그린다.
 * - 결제 후 원본은 `watermark: false`로 그려 1080×1920 PNG를 만든다.
 */

import {
  TALISMAN_HEIGHT,
  TALISMAN_WIDTH,
  type TalismanItem,
} from '@/lib/talisman-catalog'

export const TALISMAN_FONT_SERIF =
  '"Noto Serif KR", "Noto Serif CJK KR", "Noto Serif SC", "Noto Serif CJK SC", "AppleMyungjo", "Batang", Georgia, serif'
export const TALISMAN_FONT_SANS =
  '"Noto Sans KR", "Noto Sans CJK KR", "Noto Sans SC", "Noto Sans CJK SC", "Malgun Gothic", Arial, sans-serif'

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
    fuX: slotX(235.09),
    fuY: slotY(300),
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

/**
 * 倒福: 福을 정확히 180° 회전해 그린다.
 * 베이스 이미지에는 福이 비어 있고, 이 함수가 유일한 福 렌더러다.
 */
function drawUpsideDownFu(ctx: CanvasRenderingContext2D): void {
  const { fuX, fuY } = POS.daofu
  const fontSize = 400

  ctx.save()
  ctx.translate(fuX, fuY)
  // ★ 필수: 福을 정확히 180° 회전 (倒福 = 거꾸로 福, 福到了)
  ctx.rotate(Math.PI)
  // 회전된 로컬 좌표계에서 그라데이션을 만든다.
  // 회전 후 로컬 +y가 화면 위쪽이므로, +y(밝은 금) → -y(진한 금)로 정의한다.
  const gradient = ctx.createLinearGradient(0, fontSize / 2, 0, -fontSize / 2)
  gradient.addColorStop(0, '#fff8d8')
  gradient.addColorStop(0.3, '#ffe29a')
  gradient.addColorStop(0.62, '#e7b33d')
  gradient.addColorStop(0.86, '#bd841b')
  gradient.addColorStop(1, '#94600f')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `900 ${fontSize}px ${TALISMAN_FONT_SERIF}`
  ctx.fillStyle = gradient
  ctx.shadowColor = 'rgba(62, 14, 3, 0.85)'
  ctx.shadowBlur = 6
  ctx.shadowOffsetY = 5
  ctx.fillText('福', 0, 0)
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
  const { item, displayName, ganji, wish, serial, watermark, watermarkText } = input
  const image = await loadTalismanImage(item.image)

  ctx.save()
  ctx.clearRect(0, 0, TALISMAN_WIDTH, TALISMAN_HEIGHT)
  ctx.drawImage(image, 0, 0, TALISMAN_WIDTH, TALISMAN_HEIGHT)
  ctx.restore()

  const name = clampText(displayName || 'Friend', 22)
  const yearPillar = clampText(ganji || '2027 丁未年', 12)
  const wishText = clampText(wish, 44)

  if (item.layout === 'daofu') {
    drawUpsideDownFu(ctx)

    const line1 = `${name} · ${wishText}`
    drawCenteredText(ctx, {
      y: POS.daofu.line1Y,
      text: line1,
      maxWidth: 800,
      size: 46,
      minSize: 24,
      family: TALISMAN_FONT_SERIF,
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
      family: TALISMAN_FONT_SERIF,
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
      family: TALISMAN_FONT_SERIF,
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
