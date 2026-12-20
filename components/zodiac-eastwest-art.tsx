'use client'

/**
 * 별자리(Big 3) × 오행 — 천구 휠 · 겹침 링 SVG
 * 확정 시안(`mockup-zodiac-eastwest/zodiac-art.js`)의 SVG를
 * 실제 사용자 차트(Big 3)에 맞춰 동적으로 강조하도록 옮긴 것.
 */

import { useId } from 'react'
import type { WesternElement } from '@/lib/zodiac-eastwest'

const SIGNS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓']
const ACC = { sun: '#fbbf24', moon: '#c4b5e8', rise: '#7cc4ff' } as const
type Role = keyof typeof ACC

const rad = (d: number) => (d * Math.PI) / 180
const pt = (cx: number, cy: number, r: number, deg: number): [number, number] => [
  cx + r * Math.cos(rad(deg)),
  cy + r * Math.sin(rad(deg)),
]
const f = (n: number) => Math.round(n * 100) / 100

function annSector(cx: number, cy: number, r1: number, r2: number, a1: number, a2: number): string {
  const [x1, y1] = pt(cx, cy, r2, a1)
  const [x2, y2] = pt(cx, cy, r2, a2)
  const [x3, y3] = pt(cx, cy, r1, a2)
  const [x4, y4] = pt(cx, cy, r1, a1)
  const large = a2 - a1 > 180 ? 1 : 0
  return `M${f(x1)} ${f(y1)} A${r2} ${r2} 0 ${large} 1 ${f(x2)} ${f(y2)} L${f(x3)} ${f(y3)} A${r1} ${r1} 0 ${large} 0 ${f(x4)} ${f(y4)} Z`
}

function mulberry(seed: number) {
  let s = seed >>> 0
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 궁 인덱스 → 휠 위 중심 각도 (양자리=0, 사자자리=4는 꼭대기 -90°) */
const signAngle = (i: number) => -90 + (i - 4) * 30

function WheelDefs({ pfx }: { pfx: string }) {
  return (
    <defs>
      <linearGradient id={`${pfx}gold`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fff8dc" />
        <stop offset="28%" stopColor="#f7e7a8" />
        <stop offset="52%" stopColor="#e8c86a" />
        <stop offset="70%" stopColor="#d4af37" />
        <stop offset="100%" stopColor="#a9822b" />
      </linearGradient>
      <radialGradient id={`${pfx}hub`} cx="38%" cy="28%" r="82%">
        <stop offset="0%" stopColor="#4a2f9e" />
        <stop offset="46%" stopColor="#1c1456" />
        <stop offset="100%" stopColor="#070b28" />
      </radialGradient>
      <radialGradient id={`${pfx}disc`} cx="50%" cy="46%" r="58%">
        <stop offset="0%" stopColor="#1a2266" stopOpacity="0.85" />
        <stop offset="58%" stopColor="#0d1444" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#060a26" stopOpacity="0.92" />
      </radialGradient>
      <filter id={`${pfx}glow`} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3.2" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id={`${pfx}soft`} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="1.6" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id={`${pfx}bigglow`} x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
    </defs>
  )
}

// ─── 천구 휠 (Zodiac Wheel) ─────────────────────────────────────────────────

interface ConstellationShape {
  stars: number[][]
  lines: number[][]
  sizes: number[]
}

const CT_SUN: ConstellationShape = {
  stars: [[-25, 2.5], [-17, 8], [-8, 7], [-2, 1], [-6.5, -5.5], [8, -5], [19, 2], [10, 8.5]],
  lines: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [7, 3]],
  sizes: [1.6, 1.1, 1.25, 1.9, 1.0, 1.15, 1.6, 1.0],
}
const CT_RISE: ConstellationShape = {
  stars: [[-25, -6], [-19, 1], [-12, 7], [-2, 9], [8, 8], [17, 3], [23, -4], [17, -10], [12, -6]],
  lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
  sizes: [1.5, 1.1, 1.2, 1.5, 1.3, 1.1, 1.45, 1.65, 1.0],
}
const CT_MOON: ConstellationShape = {
  stars: [[-27, -5], [-22, 0], [-27, 5], [-10, 2.5], [0, -1], [10, 2.5], [22, 0], [27, -5], [27, 5]],
  lines: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8]],
  sizes: [1.1, 1.45, 1.1, 1.05, 1.3, 1.05, 1.45, 1.1, 1.1],
}

export interface Big3Signs {
  sun: number
  moon: number
  rising: number | null
}

export function ZodiacWheelSvg({ sun, moon, rising }: Big3Signs) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const pfx = `zw${uid}`
  const cx = 170
  const cy = 160
  const R_OUT = 138
  const R_BAND2 = 134
  const R_BAND1 = 110
  const R_TICK = 107
  const R_IN = 101
  const R_HUB = 70

  const roles: { role: Role; sign: number; shape: ConstellationShape }[] = [
    { role: 'sun', sign: sun, shape: CT_SUN },
    { role: 'moon', sign: moon, shape: CT_MOON },
  ]
  if (rising !== null) roles.push({ role: 'rise', sign: rising, shape: CT_RISE })

  // 같은 궁을 두 역할이 공유하면 강조는 첫 역할 색을 쓴다
  const highlight: Record<number, Role> = {}
  for (const r of roles) {
    if (highlight[r.sign] === undefined) highlight[r.sign] = r.role
  }

  const rnd = mulberry(20261220)
  const fieldStars: { x: number; y: number; r: number; c: string; o: number }[] = []
  for (let i = 0; i < 46; i += 1) {
    const a = rnd() * 360
    const rr = 74 + rnd() * 24
    const [x, y] = pt(cx, cy, rr, a)
    fieldStars.push({
      x: f(x), y: f(y), r: f(0.4 + rnd() * 0.6),
      c: rnd() > 0.5 ? '#fde9ad' : '#cfd8ff', o: f(0.22 + rnd() * 0.4),
    })
  }

  const mapC = (A: number, R: number, t: number, o: number): [number, number] =>
    pt(cx, cy, R + o, A + (t / R) * (180 / Math.PI))

  // 배지 각도(겹치면 살짝 비껴 놓는다)
  const usedAngles: number[] = []
  const badgeAngles: { role: Role; a: number }[] = []
  for (const r of roles) {
    let a = signAngle(r.sign)
    let guard = 0
    while (usedAngles.some((x) => Math.abs(((x - a + 540) % 360) - 180) < 14) && guard < 4) {
      a += 14
      guard += 1
    }
    usedAngles.push(a)
    badgeAngles.push({ role: r.role, a })
  }

  return (
    <svg
      viewBox="0 0 340 320"
      width="100%"
      aria-hidden="true"
      style={{ display: 'block', maxWidth: 340, margin: '0 auto', overflow: 'visible' }}
    >
      <WheelDefs pfx={pfx} />
      <circle cx={cx} cy={cy} r={R_OUT} fill="none" stroke="#fbbf24" strokeWidth="7" opacity="0.16" filter={`url(#${pfx}bigglow)`} />
      <circle cx={cx} cy={cy} r={128} fill={`url(#${pfx}disc)`} />

      {/* 띠 구역 */}
      {Array.from({ length: 12 }).map((_, i) => {
        const c = signAngle(i)
        const key = highlight[i]
        const fill = key ? (key === 'sun' ? 'rgba(251,191,36,0.26)' : key === 'moon' ? 'rgba(196,181,232,0.24)' : 'rgba(124,196,255,0.22)')
          : i % 2 ? 'rgba(26,36,94,0.62)' : 'rgba(13,20,60,0.62)'
        return (
          <g key={`sec-${i}`}>
            <path d={annSector(cx, cy, R_BAND1, R_BAND2, c - 14.3, c + 14.3)} fill={fill} />
            {key && (
              <path d={annSector(cx, cy, R_BAND1, R_BAND2, c - 14.3, c + 14.3)} fill={ACC[key]} opacity="0.16" filter={`url(#${pfx}soft)`} />
            )}
          </g>
        )
      })}

      {/* 링 */}
      <circle cx={cx} cy={cy} r={R_OUT} fill="none" stroke={`url(#${pfx}gold)`} strokeWidth="1.5" opacity="0.92" />
      <circle cx={cx} cy={cy} r={R_BAND2} fill="none" stroke="rgba(212,175,55,0.55)" strokeWidth="0.7" />
      <circle cx={cx} cy={cy} r={R_BAND1} fill="none" stroke={`url(#${pfx}gold)`} strokeWidth="1.1" opacity="0.85" />
      <circle cx={cx} cy={cy} r={R_TICK} fill="none" stroke="rgba(247,231,168,0.26)" strokeWidth="0.8" />
      <circle cx={cx} cy={cy} r={R_IN} fill="none" stroke="rgba(247,231,168,0.18)" strokeWidth="0.7" />

      {/* 눈금 */}
      {Array.from({ length: 72 }).map((_, k) => {
        const d = k * 5
        const isTen = d % 10 === 0
        const [x1, y1] = pt(cx, cy, isTen ? 100.6 : 102.4, d)
        const [x2, y2] = pt(cx, cy, 107, d)
        return (
          <line key={`tick-${d}`} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} stroke={`rgba(247,231,168,${isTen ? 0.55 : 0.3})`} strokeWidth={isTen ? 0.8 : 0.55} />
        )
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const b = signAngle(i) + 15
        const [x1, y1] = pt(cx, cy, R_TICK, b)
        const [x2, y2] = pt(cx, cy, R_BAND2, b)
        return <line key={`bd-${i}`} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} stroke="rgba(212,175,55,0.42)" strokeWidth="0.8" />
      })}

      {/* 안쪽 별가루 */}
      {fieldStars.map((s, i) => (
        <circle key={`fs-${i}`} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity={s.o} />
      ))}

      {/* 별자리 결선 — 태양·달·상승궁 자리에 */}
      {roles.map((r) => {
        const A = signAngle(r.sign)
        const R = 86.5
        const col = ACC[r.role]
        return (
          <g key={`ct-${r.role}`}>
            {r.shape.lines.map(([a, b], idx) => {
              const [x1, y1] = mapC(A, R, r.shape.stars[a][0], r.shape.stars[a][1])
              const [x2, y2] = mapC(A, R, r.shape.stars[b][0], r.shape.stars[b][1])
              return <line key={`cl-${idx}`} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} stroke={col} strokeWidth="0.85" opacity="0.72" strokeLinecap="round" />
            })}
            {r.shape.stars.map(([t, o], idx) => {
              const [x, y] = mapC(A, R, t, o)
              return (
                <g key={`cs-${idx}`}>
                  <circle cx={f(x)} cy={f(y)} r={f(r.shape.sizes[idx] * 1.7)} fill={col} opacity="0.28" filter={`url(#${pfx}soft)`} />
                  <circle cx={f(x)} cy={f(y)} r={r.shape.sizes[idx]} fill="#ffffff" filter={`url(#${pfx}soft)`} />
                </g>
              )
            })}
          </g>
        )
      })}

      {/* 황도 12궁 글리프 */}
      {Array.from({ length: 12 }).map((_, i) => {
        const c = signAngle(i)
        const [gx, gy] = pt(cx, cy, 122, c)
        const key = highlight[i]
        if (key) {
          return (
            <g key={`gl-${i}`}>
              <circle cx={f(gx)} cy={f(gy)} r="10.6" fill="rgba(5,9,30,0.72)" stroke={ACC[key]} strokeWidth="1.1" filter={`url(#${pfx}soft)`} />
              <text x={f(gx)} y={f(gy + 0.6)} textAnchor="middle" dominantBaseline="central" fontFamily="serif" fontWeight="700" fontSize="15" fill={ACC[key]} filter={`url(#${pfx}soft)`}>{SIGNS[i]}</text>
            </g>
          )
        }
        return (
          <text key={`gl-${i}`} x={f(gx)} y={f(gy + 0.6)} textAnchor="middle" dominantBaseline="central" fontFamily="serif" fontSize="14.5" fill="#f7e7a8" opacity="0.62">{SIGNS[i]}</text>
        )
      })}

      {/* 오행 다이아몬드 */}
      {[-54, 18, 90, 162, 234].map((a) => {
        const [x, y] = pt(cx, cy, 145, a)
        return (
          <rect key={`dm-${a}`} x={f(x - 3)} y={f(y - 3)} width="6" height="6" rx="0.8" transform={`rotate(45 ${f(x)} ${f(y)})`} fill="#fbbf24" opacity="0.7" filter={`url(#${pfx}soft)`} />
        )
      })}

      {/* Big 3 테두리 배지 */}
      {badgeAngles.map(({ role, a }) => {
        const [x, y] = pt(cx, cy, 145.5, a)
        const col = ACC[role]
        const sym = role === 'sun' ? '☉' : role === 'rise' ? '↑' : '☽'
        return (
          <g key={`bg-${role}`}>
            <circle cx={f(x)} cy={f(y)} r="9.2" fill="#0a1034" stroke={col} strokeWidth="1.5" filter={`url(#${pfx}glow)`} />
            <circle cx={f(x)} cy={f(y)} r="6.6" fill="none" stroke={col} strokeWidth="0.6" opacity="0.5" />
            <text x={f(x)} y={f(y + 0.7)} textAnchor="middle" dominantBaseline="central" fontFamily="serif" fontWeight="700" fontSize="11.5" fill={col}>{sym}</text>
          </g>
        )
      })}

      {/* 중심 허브 */}
      <circle cx={cx} cy={cy} r={R_HUB + 4} fill="none" stroke="#fbbf24" strokeWidth="5" opacity="0.22" filter={`url(#${pfx}bigglow)`} />
      <circle cx={cx} cy={cy} r={R_HUB} fill={`url(#${pfx}hub)`} stroke={`url(#${pfx}gold)`} strokeWidth="2" />
      <circle cx={cx} cy={cy} r={R_HUB - 5} fill="none" stroke="rgba(247,231,168,0.34)" strokeWidth="0.9" />
      <circle cx={cx} cy={cy} r={R_HUB - 9} fill="none" stroke="rgba(247,231,168,0.22)" strokeWidth="0.7" strokeDasharray="1.2 3.6" />
      <circle cx={cx} cy={cy} r={R_HUB - 1} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.8" />
    </svg>
  )
}

// ─── 겹침 링 (Cosmic Compatibility) ──────────────────────────────────────────

const MINI_SHAPES: Record<WesternElement, { pts: number[][]; lines: number[][] }> = {
  fire: {
    pts: [[-24, -2], [-15, 5], [-6, 3], [0, -3], [-4.5, -10], [9, -9], [20, -2], [11, 5]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [7, 3]],
  },
  earth: {
    pts: [[-15, 8], [-13, -2], [-4, -10], [0, -4], [4, -10], [13, -2], [15, 8]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
  },
  air: {
    pts: [[-18, -8], [-10, 2], [-14, 9], [-4, -2], [2, 4], [8, -6], [14, 3], [20, -5]],
    lines: [[0, 1], [1, 2], [3, 4], [4, 5], [5, 6], [6, 7], [1, 3], [4, 6]],
  },
  water: {
    pts: [[-22, 4], [-14, -4], [-5, -8], [4, -3], [12, -9], [20, -3], [15, 6], [4, 8]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 3]],
  },
}

export interface CompatRingSide {
  signs: { sun: number; moon: number; rising: number | null }
  sunElement: WesternElement
}

export function CompatRingsSvg({ you, friend }: { you: CompatRingSide; friend: CompatRingSide }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const pfx = `cr${uid}`
  const cy = 152
  const R = 90
  const RL = 100
  const RR = 240
  const colL = '#fbbf24'
  const colR = '#c4b5e8'

  const drawRing = (cxx: number, side: CompatRingSide, accent: string, ringGrad: string, discId: string) => {
    const hl: Record<number, true> = {}
    hl[side.signs.sun] = true
    hl[side.signs.moon] = true
    if (side.signs.rising !== null) hl[side.signs.rising] = true
    const nodes: React.ReactNode[] = []
    nodes.push(<circle key="disc" cx={cxx} cy={cy} r="70.5" fill={`url(#${pfx}${discId})`} />)
    for (let i = 0; i < 12; i += 1) {
      const c = signAngle(i)
      const fill = hl[i] ? (accent === colL ? 'rgba(251,191,36,0.25)' : 'rgba(196,181,232,0.25)')
        : i % 2 ? 'rgba(26,36,94,0.6)' : 'rgba(12,18,56,0.6)'
      nodes.push(<path key={`s${i}`} d={annSector(cxx, cy, 72, 87.4, c - 14.2, c + 14.2)} fill={fill} />)
    }
    for (let d = 0; d < 360; d += 10) {
      const [x1, y1] = pt(cxx, cy, 68.2, d)
      const [x2, y2] = pt(cxx, cy, 71.4, d)
      nodes.push(<line key={`t${d}`} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} stroke="rgba(247,231,168,0.34)" strokeWidth="0.6" />)
    }
    for (let i = 0; i < 12; i += 1) {
      const c = signAngle(i)
      const b = c + 15
      const [bx1, by1] = pt(cxx, cy, 71, b)
      const [bx2, by2] = pt(cxx, cy, 88, b)
      nodes.push(<line key={`b${i}`} x1={f(bx1)} y1={f(by1)} x2={f(bx2)} y2={f(by2)} stroke="rgba(212,175,55,0.4)" strokeWidth="0.7" />)
      const [gx, gy] = pt(cxx, cy, 79.7, c)
      if (hl[i]) {
        nodes.push(<circle key={`gc${i}`} cx={f(gx)} cy={f(gy)} r="7.1" fill="rgba(5,9,30,0.74)" stroke={accent} strokeWidth="1" />)
        nodes.push(<text key={`gt${i}`} x={f(gx)} y={f(gy + 0.5)} textAnchor="middle" dominantBaseline="central" fontFamily="serif" fontWeight="700" fontSize="10.2" fill={accent} filter={`url(#${pfx}soft)`}>{SIGNS[i]}</text>)
      } else {
        nodes.push(<text key={`gt${i}`} x={f(gx)} y={f(gy + 0.5)} textAnchor="middle" dominantBaseline="central" fontFamily="serif" fontSize="9.6" fill="#f7e7a8" opacity="0.58">{SIGNS[i]}</text>)
      }
    }
    nodes.push(<circle key="r1" cx={cxx} cy={cy} r={R} fill="none" stroke={`url(#${pfx}${ringGrad})`} strokeWidth="1.7" />)
    nodes.push(<circle key="r2" cx={cxx} cy={cy} r="87.4" fill="none" stroke="rgba(212,175,55,0.5)" strokeWidth="0.7" />)
    nodes.push(<circle key="r3" cx={cxx} cy={cy} r="72" fill="none" stroke={`url(#${pfx}${ringGrad})`} strokeWidth="1.05" opacity="0.9" />)
    return nodes
  }

  const drawMini = (m: { pts: number[][]; lines: number[][] }, ox: number, oy: number, col: string) => (
    <g key={`mini-${ox}`}>
      {m.lines.map(([a, b], idx) => (
        <line key={`ml${idx}`} x1={f(ox + m.pts[a][0])} y1={f(oy + m.pts[a][1])} x2={f(ox + m.pts[b][0])} y2={f(oy + m.pts[b][1])} stroke={col} strokeWidth="0.7" opacity="0.6" strokeLinecap="round" />
      ))}
      {m.pts.map(([x, y], idx) => (
        <g key={`mp${idx}`}>
          <circle cx={f(ox + x)} cy={f(oy + y)} r="2.4" fill={col} opacity="0.25" />
          <circle cx={f(ox + x)} cy={f(oy + y)} r="1.1" fill="#fff" opacity="0.95" />
        </g>
      ))}
    </g>
  )

  const sparkles: [number, number, number][] = [[30, 70, 3.2], [316, 92, 2.8], [308, 212, 2.4], [24, 196, 2.3]]

  return (
    <svg
      viewBox="0 0 340 258"
      width="100%"
      aria-hidden="true"
      style={{ display: 'block', maxWidth: 360, margin: '0 auto', overflow: 'visible' }}
    >
      <WheelDefs pfx={pfx} />
      <defs>
        <linearGradient id={`${pfx}violet`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e6dcff" />
          <stop offset="48%" stopColor="#c4b5e8" />
          <stop offset="100%" stopColor="#7c5cbf" />
        </linearGradient>
        <radialGradient id={`${pfx}discL`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#241f6e" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#0c1244" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#060a26" stopOpacity="0.95" />
        </radialGradient>
        <radialGradient id={`${pfx}discR`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#3a1f78" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#120f48" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#060a26" stopOpacity="0.95" />
        </radialGradient>
      </defs>

      <circle cx={RL} cy={cy} r={R} fill="none" stroke={colL} strokeWidth="7" opacity="0.2" filter={`url(#${pfx}bigglow)`} />
      <circle cx={RR} cy={cy} r={R} fill="none" stroke="#a78bfa" strokeWidth="7" opacity="0.2" filter={`url(#${pfx}bigglow)`} />

      {drawRing(RL, you, colL, 'gold', 'discL')}
      {drawRing(RR, friend, colR, 'violet', 'discR')}

      {drawMini(MINI_SHAPES[you.sunElement], 64, 118, colL)}
      {drawMini(MINI_SHAPES[friend.sunElement], 276, 118, colR)}

      {sparkles.map(([x, y, sz], i) => (
        <path
          key={`sp-${i}`}
          d={`M${x} ${y - sz} L${x + sz * 0.26} ${y - sz * 0.26} L${x + sz} ${y} L${x + sz * 0.26} ${y + sz * 0.26} L${x} ${y + sz} L${x - sz * 0.26} ${y + sz * 0.26} L${x - sz} ${y} L${x - sz * 0.26} ${y - sz * 0.26} Z`}
          fill="#fff3c4"
          opacity="0.85"
        />
      ))}
    </svg>
  )
}
