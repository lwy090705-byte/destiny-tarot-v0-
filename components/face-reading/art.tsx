'use client'

/**
 * 🔮 AI 관상 — 금빛 라인아트 얼굴 · MediaPipe 스타일 랜드마크 메시 · 별밭 · 오행 레이더
 * 확정 시안(`/workspace/mockup-face-reading/face.js`, `scanning.html`, `result.html`)의
 * SVG 아트를 React 컴포넌트로 옮긴 것. 전부 순수 SVG(외부 이미지 0).
 */

import { useMemo } from 'react'
import { ELEMENT_COLORS, ELEMENT_KEYS, type ElementKey } from '@/lib/face-reading'

const P = (n: number) => Math.round(n * 100) / 100
type Vec = [number, number]

function cubic(p0: Vec, p1: Vec, p2: Vec, p3: Vec, t: number): Vec {
  const mt = 1 - t
  const a = mt * mt * mt, b = 3 * mt * mt * t, c = 3 * mt * t * t, d = t * t * t
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
  ]
}
function sampleSeg(seg: [Vec, Vec, Vec, Vec], n: number): Vec[] {
  const pts: Vec[] = []
  for (let i = 0; i < n; i++) pts.push(cubic(seg[0], seg[1], seg[2], seg[3], i / n))
  return pts
}
function sampleSegs(segs: [Vec, Vec, Vec, Vec][], n: number): Vec[] {
  let pts: Vec[] = []
  segs.forEach((s) => { pts = pts.concat(sampleSeg(s, n)) })
  return pts
}
function poly(pts: Vec[], close?: boolean): string {
  return pts.map((p, i) => (i ? 'L' : 'M') + P(p[0]) + ' ' + P(p[1])).join(' ') + (close ? ' Z' : '')
}
function mirror(pts: Vec[]): Vec[] { return pts.map((p) => [300 - p[0], p[1]]) }
function circlePts(cx: number, cy: number, r: number, n: number, phase?: number): Vec[] {
  const pts: Vec[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (phase || 0)
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
  }
  return pts
}

const CONTOUR: [Vec, Vec, Vec, Vec][] = [
  [[150, 58], [195, 58], [218, 92], [220, 140]],
  [[220, 140], [222, 178], [216, 215], [206, 246]],
  [[206, 246], [196, 278], [176, 312], [150, 318]],
  [[150, 318], [124, 312], [104, 278], [94, 246]],
  [[94, 246], [84, 215], [78, 178], [80, 140]],
  [[80, 140], [82, 92], [105, 58], [150, 58]],
]
const FACE_PATH =
  'M150 58 C195 58 218 92 220 140 C222 178 216 215 206 246 C196 278 176 312 150 318 ' +
  'C124 312 104 278 94 246 C84 215 78 178 80 140 C82 92 105 58 150 58 Z'
const HAIR_PATH =
  'M150 14 C208 14 244 52 244 118 C244 172 235 208 229 246 C225 272 229 298 237 324 ' +
  'L63 324 C71 298 75 272 71 246 C65 208 56 172 56 118 C56 52 92 14 150 14 Z'
const SHOULDER_PATH = 'M6 382 C32 340 90 322 120 316 L180 316 C210 322 268 340 294 382 Z'
const NECK_PATH = 'M127 292 L173 292 L180 350 C168 362 132 362 120 350 Z'

function defs(id: string, opts: { mesh?: boolean }) {
  return `
    <defs>
      <linearGradient id="${id}-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fff6d0"/>
        <stop offset="35%" stop-color="#f7d774"/>
        <stop offset="70%" stop-color="#d4af37"/>
        <stop offset="100%" stop-color="#9c7a22"/>
      </linearGradient>
      <linearGradient id="${id}-goldline" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff3c4"/>
        <stop offset="45%" stop-color="#f0cf74"/>
        <stop offset="100%" stop-color="#b98f2e"/>
      </linearGradient>
      <radialGradient id="${id}-face" cx="36%" cy="28%" r="88%">
        <stop offset="0%" stop-color="#30317c"/>
        <stop offset="42%" stop-color="#181d58"/>
        <stop offset="100%" stop-color="#090d30"/>
      </radialGradient>
      <linearGradient id="${id}-hair" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#191749"/>
        <stop offset="50%" stop-color="#0e1036"/>
        <stop offset="100%" stop-color="#1e1752"/>
      </linearGradient>
      <radialGradient id="${id}-iris" cx="40%" cy="35%" r="70%">
        <stop offset="0%" stop-color="#f1e6ff"/>
        <stop offset="35%" stop-color="#a78bfa"/>
        <stop offset="72%" stop-color="#6d28d9"/>
        <stop offset="100%" stop-color="#2a1060"/>
      </radialGradient>
      <linearGradient id="${id}-lip" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#9a68f0"/>
        <stop offset="55%" stop-color="#5b21b6"/>
        <stop offset="100%" stop-color="#2d1b4e"/>
      </linearGradient>
      <radialGradient id="${id}-cheek" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.30"/>
        <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}-cheekp" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}-aura" cx="50%" cy="46%" r="52%">
        <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.42"/>
        <stop offset="55%" stop-color="#4c1d95" stop-opacity="0.20"/>
        <stop offset="100%" stop-color="#04081e" stop-opacity="0"/>
      </radialGradient>
      <filter id="${id}-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.2" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="${id}-soft" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="3.2"/>
      </filter>
      ${opts.mesh ? `
      <filter id="${id}-mg" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="1.6" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>` : ''}
    </defs>`
}

function figure(id: string) {
  return `
    <g>
      <ellipse cx="150" cy="188" rx="140" ry="168" fill="url(#${id}-aura)"/>
      <path d="${SHOULDER_PATH}" fill="url(#${id}-hair)" stroke="url(#${id}-goldline)" stroke-width="1" stroke-opacity="0.55"/>
      <path d="M96 342 C112 334 128 332 140 336 M204 342 C188 334 172 332 160 336" fill="none" stroke="#e8c86a" stroke-width="0.8" stroke-opacity="0.45"/>
      <path d="${NECK_PATH}" fill="#121647" stroke="url(#${id}-goldline)" stroke-width="0.9" stroke-opacity="0.5"/>
      <path d="M120 348 C134 341 166 341 180 348" fill="none" stroke="#e8c86a" stroke-width="0.9" stroke-opacity="0.55"/>
      <path d="M130 300 C138 318 162 318 170 300 L170 326 C160 334 140 334 130 326 Z" fill="#070b26" fill-opacity="0.55"/>
      <path d="${HAIR_PATH}" fill="url(#${id}-hair)" stroke="url(#${id}-goldline)" stroke-width="1.2" stroke-opacity="0.6"/>
      <g fill="none" stroke="#f7e7a8" stroke-width="1" stroke-linecap="round" stroke-opacity="0.34">
        <path d="M76 96 C66 142 67 202 78 258"/>
        <path d="M86 76 C75 130 77 198 88 242"/>
        <path d="M224 96 C234 142 233 202 222 258"/>
        <path d="M214 76 C225 130 223 198 212 242"/>
      </g>
      <path d="M81 156 C70 153 64 170 68 186 C71 198 79 201 85 195" fill="#14174a" stroke="url(#${id}-goldline)" stroke-width="1.2"/>
      <path d="M219 156 C230 153 236 170 232 186 C229 198 221 201 215 195" fill="#14174a" stroke="url(#${id}-goldline)" stroke-width="1.2"/>
      <path d="M75 170 C72 178 74 187 79 190 M225 170 C228 178 226 187 221 190" fill="none" stroke="#e8c86a" stroke-width="0.7" stroke-opacity="0.55"/>
      <path d="${FACE_PATH}" fill="url(#${id}-face)" stroke="url(#${id}-gold)" stroke-width="2"/>
      <path d="M150 58 C105 58 82 92 80 140 C78 178 84 215 94 246 C104 278 124 312 150 318" fill="none" stroke="#fff3c4" stroke-width="2.6" stroke-opacity="0.30" filter="url(#${id}-soft)"/>
      <ellipse cx="108" cy="198" rx="30" ry="20" fill="url(#${id}-cheek)"/>
      <ellipse cx="192" cy="198" rx="30" ry="20" fill="url(#${id}-cheekp)"/>
      <ellipse cx="150" cy="236" rx="22" ry="26" fill="url(#${id}-cheekp)" opacity="0.55"/>
      <path d="M150 54 C120 56 96 84 90 132 C99 102 119 82 150 73 Z" fill="url(#${id}-hair)" stroke="url(#${id}-goldline)" stroke-width="0.8" stroke-opacity="0.7"/>
      <path d="M150 54 C180 56 204 84 210 132 C201 102 181 82 150 73 Z" fill="url(#${id}-hair)" stroke="url(#${id}-goldline)" stroke-width="0.8" stroke-opacity="0.7"/>
      <path d="M90 130 C100 82 122 60 150 58 C178 60 200 82 210 130" fill="none" stroke="#f7e7a8" stroke-width="0.9" stroke-opacity="0.55"/>
      <path d="M104 139 C114 128 132 126 144 134 C132 131 116 133 108 141 Z" fill="#f7e7a8" fill-opacity="0.9"/>
      <path d="M196 139 C186 128 168 126 156 134 C168 131 184 133 192 141 Z" fill="#f7e7a8" fill-opacity="0.9"/>
      <path d="M105 138.5 C115 128.5 132 126.5 143.5 134" fill="none" stroke="#fff6d0" stroke-width="1" stroke-linecap="round"/>
      <path d="M195 138.5 C185 128.5 168 126.5 156.5 134" fill="none" stroke="#fff6d0" stroke-width="1" stroke-linecap="round"/>
      <path d="M107 164 C114 153 134 152 142 163 C134 172 114 172 107 164 Z" fill="#070b26" stroke="#e8c86a" stroke-width="1.4"/>
      <circle cx="124.5" cy="162.5" r="6.8" fill="url(#${id}-iris)" stroke="#c9b6ff" stroke-width="0.8"/>
      <circle cx="124.5" cy="162.5" r="2.8" fill="#0b0820"/>
      <circle cx="122.2" cy="160.2" r="1.5" fill="#fff8dc"/>
      <circle cx="126.6" cy="164.6" r="0.7" fill="#fff8dc" opacity="0.8"/>
      <path d="M106 163.5 C114 151 135 150 143 162.5" fill="none" stroke="#ffe9a8" stroke-width="2" stroke-linecap="round"/>
      <path d="M112 168 C120 173.5 130 173.5 138 168" fill="none" stroke="#e8c86a" stroke-width="0.7" stroke-opacity="0.7"/>
      <path d="M193 164 C186 153 166 152 158 163 C166 172 186 172 193 164 Z" fill="#070b26" stroke="#e8c86a" stroke-width="1.4"/>
      <circle cx="175.5" cy="162.5" r="6.8" fill="url(#${id}-iris)" stroke="#c9b6ff" stroke-width="0.8"/>
      <circle cx="175.5" cy="162.5" r="2.8" fill="#0b0820"/>
      <circle cx="173.2" cy="160.2" r="1.5" fill="#fff8dc"/>
      <circle cx="177.6" cy="164.6" r="0.7" fill="#fff8dc" opacity="0.8"/>
      <path d="M194 163.5 C186 151 165 150 157 162.5" fill="none" stroke="#ffe9a8" stroke-width="2" stroke-linecap="round"/>
      <path d="M188 168 C180 173.5 170 173.5 162 168" fill="none" stroke="#e8c86a" stroke-width="0.7" stroke-opacity="0.7"/>
      <path d="M150 148 L150 206" fill="none" stroke="#f7e7a8" stroke-width="1.1" stroke-opacity="0.42"/>
      <path d="M143 158 C140 172 139 186 140 198 M157 158 C160 172 161 186 160 198" fill="none" stroke="#f7e7a8" stroke-width="0.9" stroke-opacity="0.28"/>
      <path d="M139 218 C138 226 145 228 149 223 M161 218 C162 226 155 228 151 223" fill="none" stroke="#e8c86a" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M145 229 C148 231 152 231 155 229" fill="none" stroke="#e8c86a" stroke-width="1" stroke-linecap="round" stroke-opacity="0.8"/>
      <ellipse cx="150" cy="212" rx="3.4" ry="2.6" fill="#fff3c4" fill-opacity="0.28" filter="url(#${id}-soft)"/>
      <path d="M132 254 C139 245 146 246 150 250 C154 246 161 245 168 254 C158 257 142 257 132 254 Z" fill="url(#${id}-lip)" stroke="#e8c86a" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M134 255 C141 266 159 266 166 255 C158 261 142 261 134 255 Z" fill="url(#${id}-lip)" stroke="#e8c86a" stroke-width="1.1" stroke-linejoin="round" opacity="0.96"/>
      <ellipse cx="150" cy="259.5" rx="6" ry="1.4" fill="#e9dcff" fill-opacity="0.35"/>
      <path d="M132 254 C142 257.5 158 257.5 168 254" fill="none" stroke="#2d1b4e" stroke-width="0.9" stroke-opacity="0.8"/>
      <path d="M136 300 C144 307 156 307 164 300" fill="none" stroke="#e8c86a" stroke-width="0.8" stroke-opacity="0.45"/>
      <path d="M112 262 C118 282 130 300 146 314 M188 262 C182 282 170 300 154 314" fill="none" stroke="#f7e7a8" stroke-width="0.7" stroke-opacity="0.2"/>
      <g filter="url(#${id}-glow)">
        <polygon points="150,101 155.5,108 150,115 144.5,108" fill="#fbbf24" fill-opacity="0.55" stroke="#fff3c4" stroke-width="1"/>
        <circle cx="150" cy="108" r="1.6" fill="#fff8dc"/>
      </g>
      <g stroke="#ffe9a8" stroke-width="0.8" stroke-opacity="0.55" stroke-linecap="round">
        <path d="M150 93 L150 97"/>
        <path d="M139 108 L143 108"/>
        <path d="M157 108 L161 108"/>
      </g>
    </g>`
}

function landmarkData() {
  const contour = sampleSegs(CONTOUR, 5)
  const hairline = sampleSeg([[90, 132], [102, 82], [198, 82], [210, 132]], 8)
  const browL = sampleSeg([[104, 139], [114, 128], [132, 126], [144, 134]], 6)
  const browR = mirror(browL)
  const eyeUpL = sampleSeg([[107, 164], [114, 153], [134, 152], [142, 163]], 5)
  const eyeLoL = sampleSeg([[142, 163], [134, 172], [114, 172], [107, 164]], 5)
  const eyeL = eyeUpL.concat(eyeLoL)
  const eyeR = mirror(eyeL)
  const irisL = circlePts(124.5, 162.5, 6.8, 8, -Math.PI / 2)
  const irisR = circlePts(175.5, 162.5, 6.8, 8, -Math.PI / 2)
  const noseBridge: Vec[] = []
  for (let i = 0; i < 5; i++) noseBridge.push([150, 148 + (60 * i) / 4])
  const noseBase = sampleSeg([[139, 219], [146, 228], [154, 228], [161, 219]], 6)
  const lipsUp = sampleSeg([[132, 254], [139, 245], [146, 246], [150, 250]], 4)
    .concat(sampleSeg([[150, 250], [154, 246], [161, 245], [168, 254]], 4))
  const lipsLo = sampleSeg([[168, 254], [159, 266], [141, 266], [132, 254]], 6)
  const mouthLine: Vec[] = []
  for (let i = 0; i < 5; i++) mouthLine.push([134 + (32 * i) / 4, 255])

  const foreheadRows = [
    { y: 80, l: 108, r: 192 },
    { y: 96, l: 95, r: 205 },
    { y: 112, l: 88, r: 212 },
    { y: 128, l: 84, r: 216 },
  ]
  const cheekRows = [
    { y: 184, l: 82, r: 218, li: 112, ri: 188 },
    { y: 204, l: 83, r: 217, li: 110, ri: 190 },
    { y: 224, l: 86, r: 214, li: 112, ri: 188 },
    { y: 244, l: 90, r: 210, li: 118, ri: 182 },
    { y: 264, l: 96, r: 204, li: 124, ri: 176 },
    { y: 284, l: 106, r: 194, li: 136, ri: 164 },
  ]
  const gridRows: Vec[][] = []
  foreheadRows.forEach((r) => {
    const row: Vec[] = []
    for (let k = 0; k < 7; k++) row.push([r.l + ((r.r - r.l) * k) / 6, r.y])
    gridRows.push(row)
  })
  cheekRows.forEach((r) => {
    const left: Vec[] = []
    for (let k = 0; k < 3; k++) left.push([r.l + ((r.li - r.l) * (k + 1)) / 4, r.y])
    const right: Vec[] = []
    for (let k = 0; k < 3; k++) right.push([r.ri + ((r.r - r.ri) * (k + 1)) / 4, r.y])
    gridRows.push([left[2], left[1], left[0], right[0], right[1], right[2]])
  })

  return {
    contour, hairline, browL, browR, eyeL, eyeR, irisL, irisR,
    noseBridge, noseBase, lipsUp, lipsLo, mouthLine, gridRows,
    anchors: [
      [150, 138], [124.5, 162.5], [175.5, 162.5], [150, 224], [150, 254], [150, 314], [150, 108],
    ] as Vec[],
  }
}

function mesh(id: string) {
  const d = landmarkData()
  const out: string[] = []

  out.push(`<g fill="none" stroke="#ffd97a" stroke-width="0.85" stroke-opacity="0.72" stroke-linecap="round" filter="url(#${id}-mg)">`)
  out.push(`<path d="${poly(d.contour, true)}"/>`)
  out.push(`<path d="${poly(d.hairline)}"/>`)
  out.push(`<path d="${poly(d.browL)}"/><path d="${poly(d.browR)}"/>`)
  out.push(`<path d="${poly(d.eyeL, true)}"/><path d="${poly(d.eyeR, true)}"/>`)
  out.push(`<path d="${poly(d.noseBridge)}"/><path d="${poly(d.noseBase)}"/>`)
  out.push(`<path d="${poly(d.lipsUp)}"/><path d="${poly(d.lipsLo)}"/>`)
  out.push(`<path d="${poly(d.mouthLine)}"/>`)
  out.push(`</g>`)

  out.push(`<g fill="none" stroke="#b39bff" stroke-width="0.6" stroke-opacity="0.62" stroke-linecap="round">`)
  out.push(`<path d="${poly(d.irisL, true)}"/><path d="${poly(d.irisR, true)}"/>`)
  out.push(`</g>`)

  out.push(`<g fill="none" stroke="#9b7bff" stroke-width="0.55" stroke-opacity="0.34">`)
  d.gridRows.forEach((row) => { out.push(`<path d="${poly(row)}"/>`) })
  const topRows = d.gridRows.slice(0, 4)
  for (let c = 0; c < 7; c++) out.push(`<path d="${poly(topRows.map((r) => r[c]))}"/>`)
  const botRows = d.gridRows.slice(4)
  for (let c = 0; c < 6; c++) out.push(`<path d="${poly(botRows.map((r) => r[c]))}"/>`)
  out.push(`</g>`)

  const pt = (p: Vec, r: number, fill: string, halo: string | null) => {
    let s = ''
    if (halo) s += `<circle cx="${P(p[0])}" cy="${P(p[1])}" r="${P(r * 2.5)}" fill="${halo}" fill-opacity="0.22"/>`
    s += `<circle cx="${P(p[0])}" cy="${P(p[1])}" r="${r}" fill="${fill}"/>`
    return s
  }
  out.push(`<g>`)
  const mainSets = [d.contour, d.hairline, d.browL, d.browR, d.eyeL, d.eyeR, d.noseBridge, d.noseBase, d.lipsUp, d.lipsLo, d.mouthLine, d.irisL, d.irisR]
  mainSets.forEach((set) => set.forEach((p) => { out.push(pt(p, 1.35, '#fff1bd', '#fbbf24')) }))
  d.gridRows.forEach((row) => row.forEach((p) => out.push(pt(p, 0.95, '#cfbcff', null))))
  out.push(`</g>`)

  out.push(`<g filter="url(#${id}-glow)">`)
  d.anchors.forEach((p) => {
    out.push(`<circle cx="${P(p[0])}" cy="${P(p[1])}" r="5.4" fill="none" stroke="#fbbf24" stroke-width="1"/>`)
    out.push(`<circle cx="${P(p[0])}" cy="${P(p[1])}" r="2.3" fill="#fff8dc"/>`)
  })
  out.push(`</g>`)
  return out.join('\n')
}

/** 얼굴 일러스트 SVG 내부(defs + figure + mesh) */
export function faceInnerHtml(id: string, opts?: { mesh?: boolean; figure?: boolean }): string {
  const withFigure = opts?.figure !== false
  const withMesh = !!opts?.mesh
  return `${defs(id, { mesh: withMesh })}\n${withFigure ? figure(id) : ''}\n${withMesh ? mesh(id) : ''}`
}

export function FaceArt({
  id,
  mesh: withMesh,
  className,
  viewBox = '0 0 300 380',
}: {
  id: string
  mesh?: boolean
  className?: string
  viewBox?: string
}) {
  const html = useMemo(() => faceInnerHtml(id, { mesh: withMesh }), [id, withMesh])
  return (
    <svg
      className={className}
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

/* ── 별밭 + 황금 천궁도 링 ──────────────────────────────────── */

export function starsHtml(seed = 20261220, count = 90): string {
  let s = seed
  const next = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
  let out = ''
  for (let i = 0; i < count; i++) {
    const x = (next() * 100).toFixed(2), y = (next() * 100).toFixed(2)
    const r = (next() * 1.0 + 0.35).toFixed(2)
    const o = (next() * 0.55 + 0.25).toFixed(2)
    const gold = next() > 0.45
    out += `<span class="fr-star" style="left:${x}%;top:${y}%;width:${r}px;height:${r}px;opacity:${o};background:${gold ? '#ffe9a8' : '#cdbcff'};box-shadow:0 0 ${(Number(r) * 2.4).toFixed(1)}px ${gold ? 'rgba(251,191,36,.8)' : 'rgba(167,139,250,.8)'}"></span>`
  }
  const sparkles: [number, number, number][] = [[12, 32, 10], [86, 24, 12], [72, 58, 8], [20, 68, 7], [92, 76, 9], [8, 84, 6]]
  sparkles.forEach(([x, y, sz]) => {
    out += `<span class="fr-sparkle" style="left:${x}%;top:${y}%;width:${sz}px;height:${sz}px;opacity:.85"></span>`
  })
  return out
}

export function Stars({ seed = 20261220, count = 90 }: { seed?: number; count?: number }) {
  const html = useMemo(() => starsHtml(seed, count), [seed, count])
  return <div className="fr-stars" aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
}

export function ZodiacRing() {
  const size = 420, c = 210, rOuter = 196, rInner = 168, rDashed = 132, rGlyph = 182
  const glyphs = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓']
  let g = ''
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2
    const x1 = c + Math.cos(a) * rInner, y1 = c + Math.sin(a) * rInner
    const x2 = c + Math.cos(a) * rOuter, y2 = c + Math.sin(a) * rOuter
    const gx = c + Math.cos(a) * rGlyph, gy = c + Math.sin(a) * rGlyph
    g += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="url(#frZGold)" stroke-width="0.8"/>`
    g += `<text x="${gx.toFixed(1)}" y="${gy.toFixed(1)}" fill="#e8c86a" fill-opacity="0.9" font-size="13" text-anchor="middle" dominant-baseline="central" font-family="DejaVu Sans, FreeSerif, serif">${glyphs[i]}</text>`
  }
  let ticks = ''
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const long = i % 6 === 0
    const rr1 = rDashed - (long ? 6 : 2), rr2 = rDashed + (long ? 6 : 2)
    const x1 = c + Math.cos(a) * rr1, y1 = c + Math.sin(a) * rr1
    const x2 = c + Math.cos(a) * rr2, y2 = c + Math.sin(a) * rr2
    ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#d4af37" stroke-opacity="${long ? 0.55 : 0.28}" stroke-width="${long ? 0.9 : 0.6}"/>`
  }
  const html = `
      <defs>
        <linearGradient id="frZGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7e7a8" stop-opacity="0.95"/>
          <stop offset="45%" stop-color="#d4af37" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#8a6a22" stop-opacity="0.45"/>
        </linearGradient>
        <radialGradient id="frZGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#2a3a86" stop-opacity="0.30"/>
          <stop offset="60%" stop-color="#101a4f" stop-opacity="0.10"/>
          <stop offset="100%" stop-color="#04081e" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="${c}" cy="${c}" r="${rOuter + 12}" fill="url(#frZGlow)"/>
      <circle cx="${c}" cy="${c}" r="${rOuter}" stroke="url(#frZGold)" stroke-width="1"/>
      <circle cx="${c}" cy="${c}" r="${rInner}" stroke="url(#frZGold)" stroke-width="0.7"/>
      <circle cx="${c}" cy="${c}" r="${rDashed}" stroke="url(#frZGold)" stroke-width="0.5" stroke-dasharray="2 7"/>
      ${ticks}${g}
      <g stroke="#d4af37" stroke-opacity="0.35" stroke-width="0.6">
        <line x1="${c - 70}" y1="${c + 10}" x2="${c - 24}" y2="${c - 40}"/>
        <line x1="${c - 24}" y1="${c - 40}" x2="${c + 34}" y2="${c - 18}"/>
        <line x1="${c + 34}" y1="${c - 18}" x2="${c + 62}" y2="${c + 44}"/>
        <line x1="${c + 62}" y1="${c + 44}" x2="${c + 6}" y2="${c + 66}"/>
        <line x1="${c + 6}" y1="${c + 66}" x2="${c - 70}" y2="${c + 10}"/>
      </g>
      <g fill="#f7e7a8" fill-opacity="0.75">
        <circle cx="${c - 70}" cy="${c + 10}" r="1.8"/><circle cx="${c - 24}" cy="${c - 40}" r="2.2"/>
        <circle cx="${c + 34}" cy="${c - 18}" r="1.8"/><circle cx="${c + 62}" cy="${c + 44}" r="2.2"/>
        <circle cx="${c + 6}" cy="${c + 66}" r="1.8"/>
      </g>`
  return (
    <svg
      className="fr-zodiac"
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

/* ── 스캐너 화면 (face mesh + 측정 오버레이) ─────────────────── */

function pill(x: number, y: number, w: number, h: number, label: string): string {
  const cx = x + w / 2, cy = y + h / 2
  return `<g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="rgba(6,10,32,0.90)" stroke="rgba(212,175,55,0.72)" stroke-width="1"/>
      <rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="${(h - 2) / 2}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="0.8"/>
      <text x="${cx}" y="${cy + 0.3}" text-anchor="middle" dominant-baseline="central" fill="#ffe9a8" font-size="9.5" font-weight="800" font-family="sans-serif">${label}</text>
    </g>`
}
function dot(x: number, y: number, r = 2.2): string {
  return `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#fbbf24" fill-opacity="0.22"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff8dc" stroke="#fbbf24" stroke-width="0.8"/>`
}

function scanOverlayHtml(): string {
  const OX = 29, OY = 14
  const fx = (x: number) => x + OX
  const fy = (y: number) => y + OY
  let s = ''
  const rows = [82, 136, 228, 318]
  s += `<g stroke="#f7e7a8" stroke-opacity="0.34" stroke-width="0.8" stroke-dasharray="3 4">`
  rows.forEach((y) => { s += `<line x1="${fx(84)}" y1="${fy(y)}" x2="${fx(216)}" y2="${fy(y)}"/>` })
  s += `</g>`

  // 세로:가로 비율 자
  const rx = 72, top = fy(58), bot = fy(318)
  s += `<g stroke="#f7e7a8" stroke-opacity="0.78" stroke-width="1" fill="none">`
  s += `<line x1="${rx}" y1="${top}" x2="${rx}" y2="${bot}"/>`
  s += `<line x1="${rx - 5}" y1="${top}" x2="${rx + 5}" y2="${top}"/>`
  s += `<line x1="${rx - 5}" y1="${bot}" x2="${rx + 5}" y2="${bot}"/>`
  for (let i = 1; i < 6; i++) {
    const yy = top + ((bot - top) * i) / 6
    s += `<line x1="${rx - (i % 2 ? 2.5 : 4)}" y1="${yy}" x2="${rx + (i % 2 ? 2.5 : 4)}" y2="${yy}" stroke-opacity="0.6"/>`
  }
  s += `<path d="M${rx - 3} ${top + 7} L${rx} ${top} L${rx + 3} ${top + 7}" stroke-opacity="0.9"/>`
  s += `<path d="M${rx - 3} ${bot - 7} L${rx} ${bot} L${rx + 3} ${bot - 7}" stroke-opacity="0.9"/>`
  s += `</g>`
  s += pill(3, 190, 50, 22, '1.52')
  s += `<line x1="53" y1="201" x2="${rx}" y2="201" stroke="#f7e7a8" stroke-opacity="0.7" stroke-width="0.9"/>`
  s += dot(rx, 201, 1.8)

  // 미간
  const gl = fx(144), gr = fx(156), gy = fy(134)
  s += `<g stroke="#f7e7a8" stroke-width="1.2" stroke-opacity="0.9">`
  s += `<line x1="${gl}" y1="${gy - 4}" x2="${gl}" y2="${gy + 4}"/><line x1="${gr}" y1="${gy - 4}" x2="${gr}" y2="${gy + 4}"/>`
  s += `<line x1="${gl}" y1="${gy}" x2="${gr}" y2="${gy}"/>`
  s += `</g>`
  s += pill(300, 90, 42, 22, '1.0')
  s += `<polyline points="300,101 238,101 187,${gy}" fill="none" stroke="#f7e7a8" stroke-opacity="0.65" stroke-width="0.9" stroke-dasharray="2 3"/>`
  s += dot(gr, gy, 1.8)

  // 눈매 각도
  const ex1 = fx(158), ey1 = fy(167), ex2 = fx(193), ey2 = fy(159)
  s += `<line x1="${ex1}" y1="${ey1}" x2="${ex2}" y2="${ey2}" stroke="#ffe9a8" stroke-width="1.4" stroke-opacity="0.95"/>`
  s += dot(ex1, ey1, 1.8) + dot(ex2, ey2, 1.8)
  s += `<path d="M${ex2 - 16} ${ey2 + 1.5} A 18 18 0 0 0 ${ex2 - 15} ${ey2 - 5}" fill="none" stroke="#fbbf24" stroke-width="1.1" stroke-opacity="0.9"/>`
  s += pill(296, 164, 50, 22, '+6°')
  s += `<polyline points="296,175 238,175 ${ex2},${ey2}" fill="none" stroke="#f7e7a8" stroke-opacity="0.65" stroke-width="0.9" stroke-dasharray="2 3"/>`

  // 코 길이 자
  const nx = 258, nt = fy(146), nb = fy(228)
  s += `<g stroke="#f7e7a8" stroke-opacity="0.8" stroke-width="1" fill="none">`
  s += `<line x1="${nx}" y1="${nt}" x2="${nx}" y2="${nb}"/>`
  s += `<line x1="${nx - 4}" y1="${nt}" x2="${nx + 4}" y2="${nt}"/><line x1="${nx - 4}" y1="${nb}" x2="${nx + 4}" y2="${nb}"/>`
  s += `</g>`
  s += `<line x1="${fx(150)}" y1="${nt}" x2="${nx}" y2="${nt}" stroke="#f7e7a8" stroke-opacity="0.35" stroke-width="0.7" stroke-dasharray="2 3"/>`
  s += `<line x1="${fx(150)}" y1="${nb}" x2="${nx}" y2="${nb}" stroke="#f7e7a8" stroke-opacity="0.35" stroke-width="0.7" stroke-dasharray="2 3"/>`
  s += pill(282, 246, 50, 22, '0.33')
  s += `<polyline points="282,257 266,257 ${nx},${nb}" fill="none" stroke="#f7e7a8" stroke-opacity="0.65" stroke-width="0.9" stroke-dasharray="2 3"/>`
  s += dot(nx, nb, 1.8)

  // 턱선 각도
  s += `<path d="M${fx(92)} ${fy(262)} Q ${fx(100)} ${fy(296)} ${fx(128)} ${fy(318)}" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-opacity="0.95"/>`
  s += `<path d="M${fx(88)} ${fy(258)} L${fx(96)} ${fy(266)} M${fx(120)} ${fy(316)} L${fx(132)} ${fy(312)}" stroke="#fbbf24" stroke-width="1.2" stroke-opacity="0.9"/>`
  s += dot(fx(95), fy(289), 1.8)
  s += pill(3, 344, 46, 22, '118°')
  s += `<polyline points="49,355 104,355 ${fx(95)},${fy(289)}" fill="none" stroke="#f7e7a8" stroke-opacity="0.65" stroke-width="0.9" stroke-dasharray="2 3"/>`
  return s
}

export function ScanArt() {
  const html = useMemo(() => {
    return `<g transform="translate(29,14)">${faceInnerHtml('scan', { mesh: true })}</g>${scanOverlayHtml()}`
  }, [])
  return (
    <svg
      className="fr-scan-svg"
      viewBox="0 0 358 424"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

/* ── 오행 레이더 차트 ──────────────────────────────────────── */

export function RadarChart({
  scores,
  labels,
}: {
  scores: Record<ElementKey, number>
  labels: Record<ElementKey, string>
}) {
  const cx = 68, cy = 68, R = 40
  const pt = (i: number, r: number) => {
    const a = ((-90 + i * 72) * Math.PI) / 180
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const
  }
  const els = ELEMENT_KEYS.map((k) => ({ k, v: scores[k], c: ELEMENT_COLORS[k] }))
  return (
    <svg viewBox="-14 -12 164 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="frRadarStroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3c4" /><stop offset="50%" stopColor="#fbbf24" /><stop offset="100%" stopColor="#b794ff" />
        </linearGradient>
        <radialGradient id="frRadarFill" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.52" />
          <stop offset="55%" stopColor="#8b5cf6" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#4c1d95" stopOpacity="0.28" />
        </radialGradient>
        <filter id="frRadarGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {[0.33, 0.66, 1].map((f, idx) => (
        <polygon
          key={f}
          points={els.map((_, i) => pt(i, R * f).map((n) => n.toFixed(1)).join(',')).join(' ')}
          fill={idx === 2 ? 'rgba(12,18,52,0.45)' : 'none'}
          stroke={`rgba(212,175,55,${idx === 2 ? 0.55 : 0.26})`}
          strokeWidth={idx === 2 ? 1 : 0.7}
        />
      ))}
      {els.map((_, i) => {
        const p = pt(i, R)
        return <line key={i} x1={cx} y1={cy} x2={p[0].toFixed(1)} y2={p[1].toFixed(1)} stroke="rgba(212,175,55,0.3)" strokeWidth="0.7" />
      })}
      {(() => {
        const dpts = els.map((e, i) => pt(i, (R * e.v) / 100))
        return (
          <>
            <polygon
              points={dpts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}
              fill="url(#frRadarFill)"
              stroke="url(#frRadarStroke)"
              strokeWidth="1.9"
              strokeLinejoin="round"
              filter="url(#frRadarGlow)"
            />
            {dpts.map((p, i) => (
              <g key={i}>
                <circle cx={p[0].toFixed(1)} cy={p[1].toFixed(1)} r="4.6" fill={els[i].c} fillOpacity="0.22" />
                <circle cx={p[0].toFixed(1)} cy={p[1].toFixed(1)} r="2.2" fill="#fff8dc" stroke={els[i].c} strokeWidth="1.1" />
              </g>
            ))}
          </>
        )
      })()}
      {els.map((e, i) => {
        const a = ((-90 + i * 72) * Math.PI) / 180
        const lr = R + 12
        const x = cx + Math.cos(a) * lr
        const y = cy + Math.sin(a) * lr
        const cos = Math.cos(a)
        const anchor = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle'
        return (
          <text
            key={e.k}
            x={x.toFixed(1)}
            y={(y + 0.5).toFixed(1)}
            textAnchor={anchor}
            dominantBaseline="central"
            fill={e.c}
            fontSize="8.6"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            {labels[e.k]}
          </text>
        )
      })}
    </svg>
  )
}

/* ── 작은 선 아이콘 ─────────────────────────────────────────── */

export function IconCamera({ size = 18, color = '#33230a' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 8.2C4 7.1 4.9 6.2 6 6.2H8.1L9.3 4.4H14.7L15.9 6.2H18C19.1 6.2 20 7.1 20 8.2V17.4C20 18.5 19.1 19.4 18 19.4H6C4.9 19.4 4 18.5 4 17.4V8.2Z" stroke={color} strokeWidth="1.9" strokeLinejoin="round" />
      <circle cx="12" cy="12.6" r="3.3" stroke={color} strokeWidth="1.9" />
    </svg>
  )
}
export function IconImage({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.4" y="4.6" width="17.2" height="14.8" rx="2.6" stroke="#f7e7a8" strokeWidth="1.9" />
      <circle cx="8.6" cy="9.6" r="1.5" fill="#f7e7a8" />
      <path d="M5.2 17.2L9.8 12.6L13.2 15.8L16 13.2L19 16.2" stroke="#f7e7a8" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
export function IconLock({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 13 15" fill="none" aria-hidden="true">
      <rect x="1" y="6.3" width="11" height="8" rx="2.2" fill="rgba(251,191,36,0.22)" stroke="#f7e7a8" strokeWidth="1.2" />
      <path d="M3.4 6.3V4.4C3.4 2.6 4.8 1.2 6.5 1.2C8.2 1.2 9.6 2.6 9.6 4.4V6.3" stroke="#f7e7a8" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="6.5" cy="10" r="1.4" fill="#f7e7a8" />
      <path d="M6.5 10.6V12" stroke="#f7e7a8" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}
export function IconSpark({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.8L14.1 8L19.7 8.4L15.4 12L16.8 17.5L12 14.5L7.2 17.5L8.6 12L4.3 8.4L9.9 8L12 2.8Z" stroke="#33230a" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}
export function IconBack({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15 5L8 12L15 19" stroke="#f7e7a8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
export function IconShare({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="18" cy="5" r="2.6" stroke="#f7e7a8" strokeWidth="1.8" />
      <circle cx="6" cy="12" r="2.6" stroke="#f7e7a8" strokeWidth="1.8" />
      <circle cx="18" cy="19" r="2.6" stroke="#f7e7a8" strokeWidth="1.8" />
      <line x1="8.4" y1="10.8" x2="15.6" y2="6.2" stroke="#f7e7a8" strokeWidth="1.8" />
      <line x1="8.4" y1="13.2" x2="15.6" y2="17.8" stroke="#f7e7a8" strokeWidth="1.8" />
    </svg>
  )
}
export function IconSoftFace({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.2" stroke="#ffe9a8" strokeWidth="1.8" />
      <path d="M8.4 10.2H8.6M15.4 10.2H15.6" stroke="#ffe9a8" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M8.4 14.4C9.6 16 10.8 16.6 12 16.6C13.2 16.6 14.4 16 15.6 14.4" stroke="#ffe9a8" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}
export function IconFaceTag({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3.4C7.4 3.4 4.2 6.8 4.2 11.2C4.2 16 7.8 20.4 12 20.4C16.2 20.4 19.8 16 19.8 11.2C19.8 6.8 16.6 3.4 12 3.4Z" stroke="#ffe9a8" strokeWidth="1.8" />
      <path d="M8.6 10H8.8M15.2 10H15.4" stroke="#ffe9a8" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M8.6 14.8C9.7 15.8 10.8 16.2 12 16.2C13.2 16.2 14.3 15.8 15.4 14.8" stroke="#ffe9a8" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
export function IconElement({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="2.2" fill="#ffe9a8" />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (-90 + i * 72) * Math.PI / 180
        return <line key={i} x1="12" y1="12" x2={12 + Math.cos(a) * 8.2} y2={12 + Math.sin(a) * 8.2} stroke="#ffe9a8" strokeWidth="1.1" strokeLinecap="round" />
      })}
      <circle cx="12" cy="12" r="8.6" stroke="#ffe9a8" strokeWidth="1.5" strokeDasharray="2 2.4" />
    </svg>
  )
}
export function IconChart({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 19.4H20" stroke="#ffe9a8" strokeWidth="1.7" strokeLinecap="round" />
      <rect x="5.4" y="12" width="2.8" height="7.4" rx="1" stroke="#ffe9a8" strokeWidth="1.5" />
      <rect x="10.6" y="8" width="2.8" height="11.4" rx="1" stroke="#ffe9a8" strokeWidth="1.5" />
      <rect x="15.8" y="4.6" width="2.8" height="14.8" rx="1" stroke="#ffe9a8" strokeWidth="1.5" />
    </svg>
  )
}
export function IconWealth({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.2" stroke="#ffe9a8" strokeWidth="1.8" />
      <path d="M12 7.4V16.6M9.4 9.6H13.4C14.5 9.6 15.2 10.2 15.2 11.1C15.2 12 14.5 12.6 13.4 12.6H10.6C9.5 12.6 8.8 13.2 8.8 14.1C8.8 15 9.5 15.6 10.6 15.6H14.6" stroke="#ffe9a8" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
export function IconLove({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 20.2C9.6 18.2 4.2 14.6 4.2 9.9C4.2 7.3 6.1 5.4 8.5 5.4C10 5.4 11.3 6.2 12 7.4C12.7 6.2 14 5.4 15.5 5.4C17.9 5.4 19.8 7.3 19.8 9.9C19.8 14.6 14.4 18.2 12 20.2Z" stroke="#ffb4d2" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}
export function IconPeople({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="8.4" r="3" stroke="#ffe9a8" strokeWidth="1.8" />
      <path d="M3.6 19.4C3.6 16.3 6 14.4 9 14.4C12 14.4 14.4 16.3 14.4 19.4" stroke="#ffe9a8" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16.6" cy="9.4" r="2.4" stroke="#ffe9a8" strokeWidth="1.6" />
      <path d="M16.4 14.6C18.9 14.8 20.7 16.6 20.7 19.2" stroke="#ffe9a8" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
export function IconDownload({ size = 19 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3.6V15.2" stroke="#33230a" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M7.6 11.2L12 15.6L16.4 11.2" stroke="#33230a" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.4 19.4H19.6" stroke="#33230a" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  )
}
export function IconClose({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
export function IconHome({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3.6 11.4L12 4L20.4 11.4" stroke="#f7e7a8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10V19.4H10.2V14.6H13.8V19.4H18V10" stroke="#f7e7a8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
export function IconAgain({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M19 12A7 7 0 1 1 16.4 6.5" stroke="#f7e7a8" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M16.2 3.6V7.2H12.6" stroke="#f7e7a8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
