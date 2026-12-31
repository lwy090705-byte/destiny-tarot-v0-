/**
 * 🔮 AI 관상 — 결과 카드 PNG(1080×1920) 캔버스 생성기
 *
 * 확정 시안의 결과 카드 톤(다크 네이비 + 골드)을 공유용 세로 카드로 그린다.
 * 만들어진 data URL은 기존 `POST /api/share-card` 로 올려 `?page=1` 보기 페이지에서 저장한다.
 * 모든 문구는 17개국어 `FaceReadingCopy` 에서 가져온다(하드코딩 한글 0).
 *
 * 세로 배치(1080×1920): 브랜드 96 · 제목 144 · 인장 292 · 유형 446 · 태그라인 556 ·
 * 칩 658 · 오행 734~1098 · 삼정 1136~1346 · 운세 1366~1588 · 성격/조언 1610~1830 · 푸터 1856.
 */

import {
  ELEMENT_BAR_FROM,
  ELEMENT_COLORS,
  ELEMENT_HANJA,
  ELEMENT_KEYS,
  rankedElements,
  type FaceReadingResult,
} from '@/lib/face-reading'
import type { FaceReadingCopy } from '@/lib/i18n/face-reading/types'
import { fillTemplate } from '@/lib/i18n/face-reading/types'

const W = 1080
const H = 1920
const GOLD = '#f7e7a8'
const IVORY = '#f6f1e3'
const LAV = '#c9b6ff'
const MUTED = '#9f92c9'

/** 본문 글꼴 — 한글·CJK·데바나가리·아랍·키릴 모두 시스템 폴백으로 그린다. */
const FONT =
  "'Noto Sans KR', 'Noto Sans', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Segoe UI', Roboto, 'DejaVu Sans', system-ui, sans-serif"
const SERIF = "'Noto Serif KR', 'Noto Serif', 'Playfair Display', Georgia, 'DejaVu Serif', serif"

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

/** 넘친 줄은 마지막 줄 끝을 `…`로 줄여 표시한다. */
function trimLastLine(ctx: CanvasRenderingContext2D, line: string, maxWidth: number): string {
  let s = line
  while (s.length > 1 && ctx.measureText(`${s}…`).width > maxWidth) {
    s = s.slice(0, -1)
  }
  return `${s.trimEnd()}…`
}

/** maxLines 안에 들어오는 가장 큰 글자 크기를 고른다. */
function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  sizes: number[],
  weight: number,
  family: string,
): { size: number; lines: string[]; truncated: boolean } {
  for (const size of sizes) {
    ctx.font = `${weight} ${size}px ${family}`
    const lines = wrapLines(ctx, text, maxWidth)
    if (lines.length <= maxLines) return { size, lines, truncated: false }
  }
  const size = sizes[sizes.length - 1]
  ctx.font = `${weight} ${size}px ${family}`
  const all = wrapLines(ctx, text, maxWidth)
  const lines = all.slice(0, maxLines)
  lines[maxLines - 1] = trimLastLine(ctx, lines[maxLines - 1], maxWidth)
  return { size, lines, truncated: true }
}

function drawTextBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  maxLines: number,
  sizes: number[],
  weight: number,
  family: string,
  color: string,
  rtl: boolean,
  lineHeightRatio = 1.3,
): number {
  const { size, lines } = fitText(ctx, text, maxWidth, maxLines, sizes, weight, family)
  ctx.font = `${weight} ${size}px ${family}`
  ctx.fillStyle = color
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.textBaseline = 'top'
  const lh = Math.round(size * lineHeightRatio)
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lh))
  return y + lines.length * lh
}

/** 가운데 정렬 여러 줄 텍스트 */
function drawCenteredBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  maxWidth: number,
  maxLines: number,
  sizes: number[],
  weight: number,
  family: string,
  color: string,
  lineHeightRatio = 1.3,
): number {
  const { size, lines } = fitText(ctx, text, maxWidth, maxLines, sizes, weight, family)
  ctx.font = `${weight} ${size}px ${family}`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  const lh = Math.round(size * lineHeightRatio)
  lines.forEach((line, i) => ctx.fillText(line, cx, y + i * lh))
  return y + lines.length * lh
}

/** 한 줄 가운데 정렬 — 폭에 맞게 글자 크기를 줄인다. */
function drawCenteredLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  maxWidth: number,
  sizes: number[],
  weight: number,
  family: string,
  color: string,
) {
  let size = sizes[sizes.length - 1]
  for (const s of sizes) {
    ctx.font = `${weight} ${s}px ${family}`
    if (ctx.measureText(text).width <= maxWidth) {
      size = s
      break
    }
  }
  ctx.font = `${weight} ${size}px ${family}`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let t = text
  if (ctx.measureText(t).width > maxWidth) {
    while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1)
    t = `${t.trimEnd()}…`
  }
  ctx.fillText(t, cx, y)
}

export function buildFaceReadingCardPng(
  result: FaceReadingResult,
  copy: FaceReadingCopy,
  language: string,
): string {
  const rtl = language === 'ar'
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  if ('direction' in ctx) (ctx as CanvasRenderingContext2D & { direction: string }).direction = rtl ? 'rtl' : 'ltr'

  const el = result.element
  const elCopy = copy.elements[el]
  const st = copy.subtypes[result.subtype]
  const fort = copy.fortunes[el]
  const topEl = rankedElements(result.scores)[0]

  // ── 배경 ──
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#060a26')
  bg.addColorStop(0.34, '#0b1244')
  bg.addColorStop(0.7, '#170f42')
  bg.addColorStop(1, '#04081e')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  const glow = ctx.createRadialGradient(W / 2, 120, 20, W / 2, 120, 760)
  glow.addColorStop(0, 'rgba(124,58,237,0.5)')
  glow.addColorStop(1, 'rgba(124,58,237,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  const glow2 = ctx.createRadialGradient(900, 300, 10, 900, 300, 420)
  glow2.addColorStop(0, 'rgba(251,191,36,0.18)')
  glow2.addColorStop(1, 'rgba(251,191,36,0)')
  ctx.fillStyle = glow2
  ctx.fillRect(0, 0, W, H)

  // 별
  let seed = 20261220
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  for (let i = 0; i < 90; i++) {
    const x = next() * W
    const y = next() * H
    const r = next() * 2.2 + 0.8
    const o = next() * 0.5 + 0.2
    ctx.fillStyle = next() > 0.45 ? `rgba(255,233,168,${o})` : `rgba(205,188,255,${o})`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // 금테 프레임
  ctx.strokeStyle = 'rgba(212,175,55,0.85)'
  ctx.lineWidth = 4
  roundRect(ctx, 34, 34, W - 68, H - 68, 52)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(247,231,168,0.25)'
  ctx.lineWidth = 1.5
  roundRect(ctx, 50, 50, W - 100, H - 100, 42)
  ctx.stroke()

  const cx = W / 2

  // ── 상단 브랜드 ──
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = GOLD
  ctx.font = `800 26px ${SERIF}`
  ctx.fillText('✦  Destiny & Tarot  ✦', cx, 98)
  ctx.fillStyle = IVORY
  ctx.font = `900 36px ${FONT}`
  ctx.fillText(copy.share.cardTitle, cx, 146)

  // ── 인장 원 ──
  const sealY = 292
  const sealR = 88
  const sealGrad = ctx.createRadialGradient(cx - 24, sealY - 30, 10, cx, sealY, sealR)
  sealGrad.addColorStop(0, '#3b2a86')
  sealGrad.addColorStop(0.6, '#1a1148')
  sealGrad.addColorStop(1, '#0a0e30')
  ctx.fillStyle = sealGrad
  ctx.beginPath()
  ctx.arc(cx, sealY, sealR, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(251,191,36,0.95)'
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.setLineDash([6, 8])
  ctx.strokeStyle = 'rgba(247,231,168,0.5)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx, sealY, sealR - 12, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = GOLD
  ctx.font = `900 96px ${SERIF}`
  ctx.textBaseline = 'middle'
  ctx.fillText(ELEMENT_HANJA[el], cx, sealY + 5)

  // ── 유형 제목 (금색 그라데이션) ──
  const titleGrad = ctx.createLinearGradient(0, 412, 0, 480)
  titleGrad.addColorStop(0, '#fff8dc')
  titleGrad.addColorStop(0.5, '#e8c86a')
  titleGrad.addColorStop(1, '#b8902f')
  drawCenteredLine(ctx, elCopy.title, cx, 446, 920, [66, 60, 52, 44], 900, SERIF, '#e8c86a')
  // 그라데이션으로 다시 덮어쓰기
  ctx.fillStyle = titleGrad
  ctx.fillText(elCopy.title, cx, 446) // 폰트/크기/정렬은 drawCenteredLine 그대로

  // 세부 타입명
  drawCenteredLine(ctx, st.name, cx, 512, 920, [36, 32, 28, 24], 800, FONT, IVORY)

  // 태그라인 (가운데 정렬, 최대 2줄)
  drawCenteredBlock(ctx, st.tagline, cx, 552, 860, 2, [29, 26, 23], 600, FONT, LAV, 1.32)

  // 형용 칩 3개
  const chips = st.chips
  const chipY = 658
  const chipH = 42
  ctx.font = `800 24px ${FONT}`
  const chipWidths = chips.map((c) => ctx.measureText(c).width + 40)
  const totalChip = chipWidths.reduce((a, b) => a + b, 0) + 14 * (chips.length - 1)
  let chipX = cx - totalChip / 2
  chips.forEach((c, i) => {
    const w = chipWidths[i]
    ctx.fillStyle = 'rgba(212,175,55,0.16)'
    roundRect(ctx, chipX, chipY, w, chipH, chipH / 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(212,175,55,0.55)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.fillStyle = GOLD
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(c, chipX + w / 2, chipY + chipH / 2 + 1)
    chipX += w + 14
  })

  const divider = (yy: number) => {
    ctx.strokeStyle = 'rgba(212,175,55,0.45)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(90, yy)
    ctx.lineTo(W - 90, yy)
    ctx.stroke()
    ctx.fillStyle = GOLD
    ctx.font = `700 20px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('✦', cx, yy)
  }

  const drawBadge = (text: string, rightX: number, centerY: number, alignedRight: boolean) => {
    ctx.font = `900 23px ${FONT}`
    const bw = ctx.measureText(text).width + 38
    const bx = alignedRight ? rightX - bw : rightX
    const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0)
    grad.addColorStop(0, '#fff3c4')
    grad.addColorStop(1, '#d4af37')
    ctx.fillStyle = grad
    roundRect(ctx, bx, centerY - 21, bw, 42, 21)
    ctx.fill()
    ctx.fillStyle = '#33230a'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, bx + bw / 2, centerY + 1)
  }

  // ── 오행 밸런스 ──
  divider(734)
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = GOLD
  ctx.font = `800 30px ${FONT}`
  ctx.fillText(copy.result.balanceTitle, rtl ? W - 90 : 90, 770)
  drawBadge(
    fillTemplate(copy.result.balanceBest, { el: copy.elements[topEl].short, score: result.scores[topEl] }),
    rtl ? 90 : W - 90,
    770,
    !rtl,
  )

  // 레이더 (오른쪽 라벨이 막대 라벨과 겹치지 않게 조금 왼쪽·작게)
  const rcx = 286, rcy = 968, R = 102
  const pt = (i: number, r: number) => {
    const a = ((-90 + i * 72) * Math.PI) / 180
    return [rcx + Math.cos(a) * r, rcy + Math.sin(a) * r] as const
  }
  for (const f of [0.33, 0.66, 1]) {
    ctx.beginPath()
    ELEMENT_KEYS.forEach((_, i) => {
      const p = pt(i, R * f)
      if (i === 0) ctx.moveTo(p[0], p[1])
      else ctx.lineTo(p[0], p[1])
    })
    ctx.closePath()
    ctx.fillStyle = f === 1 ? 'rgba(12,18,52,0.45)' : 'transparent'
    ctx.fill()
    ctx.strokeStyle = `rgba(212,175,55,${f === 1 ? 0.55 : 0.26})`
    ctx.lineWidth = f === 1 ? 2 : 1.2
    ctx.stroke()
  }
  ELEMENT_KEYS.forEach((_, i) => {
    const p = pt(i, R)
    ctx.beginPath()
    ctx.moveTo(rcx, rcy)
    ctx.lineTo(p[0], p[1])
    ctx.strokeStyle = 'rgba(212,175,55,0.3)'
    ctx.lineWidth = 1.2
    ctx.stroke()
  })
  const dataPts = ELEMENT_KEYS.map((k, i) => pt(i, (R * result.scores[k]) / 100))
  ctx.beginPath()
  dataPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])))
  ctx.closePath()
  const fillGrad = ctx.createRadialGradient(rcx, rcy, 10, rcx, rcy, R)
  fillGrad.addColorStop(0, 'rgba(251,191,36,0.5)')
  fillGrad.addColorStop(0.6, 'rgba(139,92,246,0.35)')
  fillGrad.addColorStop(1, 'rgba(76,29,149,0.28)')
  ctx.fillStyle = fillGrad
  ctx.fill()
  ctx.strokeStyle = '#fbbf24'
  ctx.lineWidth = 4
  ctx.lineJoin = 'round'
  ctx.stroke()
  dataPts.forEach((p, i) => {
    ctx.fillStyle = '#fff8dc'
    ctx.beginPath()
    ctx.arc(p[0], p[1], 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = ELEMENT_COLORS[ELEMENT_KEYS[i]]
    ctx.lineWidth = 2.5
    ctx.stroke()
  })
  ELEMENT_KEYS.forEach((k, i) => {
    const a = ((-90 + i * 72) * Math.PI) / 180
    const lr = R + 30
    const x = rcx + Math.cos(a) * lr
    const yy = rcy + Math.sin(a) * lr
    ctx.fillStyle = ELEMENT_COLORS[k]
    ctx.font = `800 23px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(copy.elements[k].short, x, yy)
  })

  // 막대 5줄 (LTR: 라벨 왼쪽·트랙 오른쪽 / RTL: 좌우 반전)
  const barW = 394
  const barLabelX = rtl ? W - 96 : 498
  const barX = rtl ? 500 : 590
  const barValX = rtl ? 96 : W - 96
  ELEMENT_KEYS.forEach((k, i) => {
    const yy = 880 + i * 50
    ctx.font = `800 24px ${FONT}`
    ctx.fillStyle = ELEMENT_COLORS[k]
    ctx.textAlign = rtl ? 'right' : 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(copy.elements[k].short, barLabelX, yy - 12)
    ctx.textAlign = rtl ? 'left' : 'right'
    ctx.fillStyle = '#fff3c4'
    ctx.font = `900 25px ${FONT}`
    ctx.fillText(String(result.scores[k]), barValX, yy - 12)
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    roundRect(ctx, barX, yy + 3, barW, 15, 7.5)
    ctx.fill()
    const fw = Math.max(8, (barW * result.scores[k]) / 100)
    const fg = ctx.createLinearGradient(barX, 0, barX + barW, 0)
    fg.addColorStop(0, ELEMENT_BAR_FROM[k])
    fg.addColorStop(1, ELEMENT_COLORS[k])
    ctx.fillStyle = fg
    roundRect(ctx, barX, yy + 3, fw, 15, 7.5)
    ctx.fill()
  })

  // ── 삼정 ──
  divider(1136)
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.fillStyle = GOLD
  ctx.font = `800 30px ${FONT}`
  ctx.fillText(copy.result.samTitle, rtl ? W - 90 : 90, 1170)
  drawBadge(
    fillTemplate(copy.result.samBadge, { score: result.sanjeong.balance }),
    rtl ? 90 : W - 90,
    1170,
    !rtl,
  )

  const segs = [
    { p: result.sanjeong.upper, nm: copy.result.upper, sub: copy.result.upperSub, col: ['#fff3c4', '#d4af37'] },
    { p: result.sanjeong.middle, nm: copy.result.middle, sub: copy.result.middleSub, col: ['#d5c2ff', '#7c3aed'] },
    { p: result.sanjeong.lower, nm: copy.result.lower, sub: copy.result.lowerSub, col: ['#ffe0c0', '#e0904a'] },
  ]
  const samLeft = 90, samRight = W - 90, samW = samRight - samLeft, gap = 12
  let sx = samLeft
  segs.forEach((s) => {
    const w = (samW - gap * 2) * (s.p / 100)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#e9d9a3'
    ctx.font = `800 24px ${FONT}`
    ctx.textBaseline = 'middle'
    ctx.fillText(s.nm, sx + w / 2, 1214)
    ctx.fillStyle = IVORY
    ctx.font = `900 29px ${FONT}`
    ctx.fillText(`${s.p.toFixed(1)}%`, sx + w / 2, 1248)
    const sg = ctx.createLinearGradient(0, 1268, 0, 1286)
    sg.addColorStop(0, s.col[0])
    sg.addColorStop(1, s.col[1])
    ctx.fillStyle = sg
    roundRect(ctx, sx, 1268, w, 18, 6)
    ctx.fill()
    ctx.fillStyle = '#a79ed3'
    const subFit = fitText(ctx, s.sub, w - 4, 2, [19, 17, 15], 600, FONT)
    ctx.font = `600 ${subFit.size}px ${FONT}`
    ctx.textBaseline = 'top'
    const slh = Math.round(subFit.size * 1.28)
    subFit.lines.forEach((line, li) => ctx.fillText(line, sx + w / 2, 1296 + li * slh))
    sx += w + gap
  })

  // ── 운세 지수 ──
  divider(1366)
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = GOLD
  ctx.font = `800 30px ${FONT}`
  ctx.fillText(copy.result.fortuneTitle, rtl ? W - 90 : 90, 1398)
  ctx.textAlign = rtl ? 'left' : 'right'
  ctx.fillStyle = LAV
  ctx.font = `700 20px ${FONT}`
  ctx.fillText(copy.result.fortuneSub, rtl ? 90 : W - 90, 1398)

  const fortunes = [
    { nm: copy.result.wealth, txt: fort.wealth, score: result.fortunes.wealth },
    { nm: copy.result.love, txt: fort.love, score: result.fortunes.love },
    { nm: copy.result.social, txt: fort.social, score: result.fortunes.social },
  ]
  fortunes.forEach((f, i) => {
    const yy = 1426 + i * 56
    const rh = 50
    ctx.fillStyle = 'rgba(8,12,38,0.62)'
    roundRect(ctx, 90, yy, W - 180, rh, 16)
    ctx.fill()
    ctx.strokeStyle = 'rgba(212,175,55,0.28)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.fillStyle = GOLD
    ctx.font = `800 22px ${FONT}`
    ctx.textAlign = rtl ? 'right' : 'left'
    ctx.textBaseline = 'middle'
    const nmX = rtl ? W - 106 : 106
    ctx.fillText(f.nm, nmX, yy + rh / 2)
    const nameW = ctx.measureText(f.nm).width
    // 점수 배지 폭을 먼저 계산해 문장이 배지와 겹치지 않게 한다.
    const unit = copy.result.pointsUnit
    const sTxt = `${f.score}${unit.length > 1 ? ' ' : ''}${unit}`
    ctx.font = `900 22px ${FONT}`
    const sw = ctx.measureText(sTxt).width + 28
    const sxp = rtl ? 106 : W - 106 - sw
    const textLeft = rtl ? 106 + sw + 14 : 106 + nameW + 16
    const textRight = rtl ? W - 106 - nameW - 16 : W - 106 - sw - 14
    const textMax = Math.abs(textRight - textLeft)
    const fit = fitText(ctx, f.txt, textMax, 2, [21, 19, 17], 500, FONT)
    ctx.font = `500 ${fit.size}px ${FONT}`
    ctx.fillStyle = '#e6dcff'
    ctx.textAlign = rtl ? 'right' : 'left'
    if (fit.lines.length === 1) {
      ctx.textBaseline = 'middle'
      ctx.fillText(fit.lines[0], rtl ? textRight : textLeft, yy + rh / 2)
    } else {
      ctx.textBaseline = 'top'
      const lh = Math.round(fit.size * 1.15)
      fit.lines.slice(0, 2).forEach((line, li) => ctx.fillText(line, rtl ? textRight : textLeft, yy + 8 + li * lh))
    }
    // 점수 배지
    ctx.fillStyle = 'rgba(251,191,36,0.16)'
    roundRect(ctx, sxp, yy + 10, sw, 30, 15)
    ctx.fill()
    ctx.strokeStyle = 'rgba(251,191,36,0.6)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.fillStyle = '#fff3c4'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(sTxt, sxp + sw / 2, yy + rh / 2 + 1)
  })

  // ── 성격 · 조언 ──
  divider(1610)
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = GOLD
  ctx.font = `800 25px ${FONT}`
  ctx.fillText(copy.result.readingTitle, rtl ? W - 90 : 90, 1636)
  let ty = drawTextBlock(
    ctx, st.reading, rtl ? W - 90 : 90, 1656, W - 180, 3, [22, 20, 18], 500, FONT, '#e6dcff', rtl, 1.3,
  )
  ty += 8
  ctx.fillStyle = GOLD
  ctx.font = `800 25px ${FONT}`
  ctx.textAlign = rtl ? 'right' : 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(copy.result.adviceTitle, rtl ? W - 90 : 90, ty + 12)
  drawTextBlock(
    ctx, st.advice, rtl ? W - 90 : 90, ty + 28, W - 180, 2, [22, 20, 18], 600, FONT, '#ffeec2', rtl, 1.3,
  )

  // ── 하단 푸터 ──
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = MUTED
  ctx.font = `600 19px ${FONT}`
  ctx.fillText(copy.share.cardFooter, cx, 1856)

  return canvas.toDataURL('image/png')
}
