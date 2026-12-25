'use client'

import { useId, type CSSProperties, type ReactNode } from 'react'
import type { LevelTierKey } from '@/lib/level-system'

export type LevelEmblemVariant = LevelTierKey | 'operator'

type EmblemSpec = {
  /** Cropped original artwork (transparent WebP, 512px) */
  src: string
  /** aura glow rgb triple */
  aura: string
  /** secondary aura rgb triple */
  aura2: string
}

const EMBLEM_SPECS: Record<LevelEmblemVariant, EmblemSpec> = {
  operator: { src: '/levels/emblems/master.webp', aura: '251,191,36', aura2: '212,175,55' },
  master: { src: '/levels/emblems/master.webp', aura: '251,191,36', aura2: '255,146,64' },
  sage: { src: '/levels/emblems/sage.webp', aura: '191,219,254', aura2: '129,140,248' },
  reader: { src: '/levels/emblems/reader.webp', aura: '216,160,255', aura2: '139,92,246' },
  explorer: { src: '/levels/emblems/explorer.webp', aura: '251,191,36', aura2: '245,158,11' },
  trainee: { src: '/levels/emblems/trainee.webp', aura: '125,180,255', aura2: '129,140,248' },
  beginner: { src: '/levels/emblems/beginner.webp', aura: '206,150,255', aura2: '167,139,250' },
}

const EMBLEM_SIZES = {
  sm: 'w-[1.15rem] h-[1.15rem]',
  md: 'w-[1.5rem] h-[1.5rem]',
  avatar: 'w-[4.5rem] h-[4.5rem]',
  lg: 'w-[5.9rem] h-[5.9rem] sm:w-[6.5rem] sm:h-[6.5rem]',
} as const

type EmblemSize = keyof typeof EMBLEM_SIZES

/** Premium RPG tier emblem — cropped original artwork with aura glow */
export function LevelTierEmblem({
  variant,
  className = '',
}: {
  variant: LevelEmblemVariant
  className?: string
}) {
  return <LevelTierEmblemInner variant={variant} className={className} size="lg" />
}

/** Inline badge for community author lines (18–24px). */
export function LevelTierEmblemBadge({
  variant,
  size = 'md',
  className = '',
}: {
  variant: LevelEmblemVariant
  size?: 'sm' | 'md'
  className?: string
}) {
  return <LevelTierEmblemInner variant={variant} className={className} size={size} />
}

/** Profile avatar slot (~80px circle) — full aura glow. */
export function LevelTierEmblemAvatar({
  variant,
  className = '',
}: {
  variant: LevelEmblemVariant
  className?: string
}) {
  return <LevelTierEmblemInner variant={variant} className={className} size="avatar" />
}

function LevelTierEmblemInner({
  variant,
  className = '',
  size,
}: {
  variant: LevelEmblemVariant
  className?: string
  size: EmblemSize
}) {
  const spec = EMBLEM_SPECS[variant]
  const isBadge = size === 'sm' || size === 'md'

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      <span
        className={`pointer-events-none absolute rounded-full ${
          isBadge ? 'inset-[-18%] blur-[5px] opacity-55' : size === 'avatar' ? 'inset-[-10%] blur-xl opacity-80' : 'inset-[-16%] blur-2xl opacity-75'
        }`}
        style={{
          background: `radial-gradient(circle, rgba(${spec.aura},${isBadge ? 0.5 : 0.55}) 0%, rgba(${spec.aura2},${isBadge ? 0.2 : 0.24}) 44%, transparent 72%)`,
        }}
      />
      <img
        src={spec.src}
        alt=""
        draggable={false}
        loading="lazy"
        decoding="async"
        className={`relative z-10 object-contain select-none ${EMBLEM_SIZES[size]}`}
        style={{
          filter: isBadge
            ? `drop-shadow(0 1px 2px rgba(8,2,24,0.65)) drop-shadow(0 0 4px rgba(${spec.aura},0.6))`
            : size === 'avatar'
              ? `drop-shadow(0 5px 8px rgba(6,2,20,0.55)) drop-shadow(0 0 12px rgba(${spec.aura},0.55))`
              : `drop-shadow(0 6px 10px rgba(6,2,20,0.55)) drop-shadow(0 0 14px rgba(${spec.aura},0.5))`,
        }}
      />
      {variant === 'operator' && !isBadge && (
        <PointCrown
          className={`absolute z-20 ${size === 'avatar' ? '-top-1 -right-0.5 w-[1.45rem] h-[1.15rem]' : '-top-1.5 right-0 w-[1.9rem] h-[1.5rem]'} text-[#ffe9a8] drop-shadow-[0_0_7px_rgba(251,191,36,0.95)]`}
        />
      )}
    </span>
  )
}

/** Small gold crown used for point chips and the operator badge. */
function PointCrown({
  className = '',
  style,
}: {
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg
      viewBox="0 0 40 30"
      className={className}
      style={style}
      aria-hidden="true"
      shapeRendering="geometricPrecision"
    >
      <path
        d="M4 24h32L34 8 20 17 6 8 4 24z"
        fill="currentColor"
        opacity="0.28"
      />
      <path
        d="M7 22h26L30 10 20 16 10 10 7 22z"
        fill="currentColor"
        opacity="0.92"
      />
      <path
        d="M7 22h26L30 10 20 16 10 10 7 22z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
        opacity="0.9"
      />
      <circle cx="10" cy="9.5" r="2.6" fill="currentColor" />
      <circle cx="20" cy="6" r="3" fill="currentColor" />
      <circle cx="30" cy="9.5" r="2.6" fill="currentColor" />
      <rect x="7" y="21.5" width="26" height="2.6" rx="1.3" fill="currentColor" opacity="0.9" />
    </svg>
  )
}

type LeafNode = { x: number; y: number; angle: number }

/** Laurel leaf nodes for the left branch (right branch is mirrored). */
const LAUREL_NODES: LeafNode[] = (() => {
  const nodes: LeafNode[] = []
  const count = 9
  const startDeg = 104
  const endDeg = 256
  for (let i = 0; i < count; i++) {
    const deg = startDeg + ((endDeg - startDeg) * i) / (count - 1)
    const rad = (deg * Math.PI) / 180
    const r = 45.5
    nodes.push({
      x: 60 + r * Math.cos(rad),
      y: 60 + r * Math.sin(rad),
      // tangent (clockwise) + slight outward tilt so the leaves point up along the branch
      angle: deg + 90 + 16,
    })
  }
  return nodes
})()

/**
 * Gold laurel wreath (SVG). Renders the two branches, the stem arc and the
 * bottom tie; children sit in the centre (the circular LV medal).
 */
function LaurelWreath({
  className = '',
  children,
}: {
  className?: string
  children?: ReactNode
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const leafGrad = `lg-leaf-${uid}`
  const stemGrad = `lg-stem-${uid}`

  return (
    <span className={className} aria-hidden="true">
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 w-full h-full"
        shapeRendering="geometricPrecision"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={leafGrad} x1="20%" y1="100%" x2="80%" y2="0%">
            <stop offset="0%" stopColor="#9c6f1f" />
            <stop offset="42%" stopColor="#e6b94f" />
            <stop offset="74%" stopColor="#fbe49c" />
            <stop offset="100%" stopColor="#fff6d2" />
          </linearGradient>
          <linearGradient id={stemGrad} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8a6018" />
            <stop offset="60%" stopColor="#dcae44" />
            <stop offset="100%" stopColor="#f8dd90" />
          </linearGradient>
        </defs>

        {/* stem arcs */}
        <path
          d="M48.6 104.4 A45.5 45.5 0 0 1 48.6 15.6"
          fill="none"
          stroke={`url(#${stemGrad})`}
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M71.4 104.4 A45.5 45.5 0 0 0 71.4 15.6"
          fill="none"
          stroke={`url(#${stemGrad})`}
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.9"
        />

        {/* leaves — left branch then mirrored right branch */}
        {LAUREL_NODES.map((n, i) => (
          <g key={`l-${i}`}>
            <ellipse
              cx="0"
              cy="0"
              rx="7.4"
              ry="2.75"
              transform={`translate(${n.x.toFixed(2)} ${n.y.toFixed(2)}) rotate(${n.angle.toFixed(1)})`}
              fill={`url(#${leafGrad})`}
              opacity="0.97"
            />
            <ellipse
              cx="0"
              cy="0"
              rx="4.4"
              ry="1.9"
              transform={`translate(${(n.x + 1.4).toFixed(2)} ${(n.y + 5.6).toFixed(2)}) rotate(${(n.angle - 38).toFixed(1)})`}
              fill={`url(#${leafGrad})`}
              opacity="0.72"
            />
          </g>
        ))}
        {LAUREL_NODES.map((n, i) => (
          <g key={`r-${i}`}>
            <ellipse
              cx="0"
              cy="0"
              rx="7.4"
              ry="2.75"
              transform={`translate(${(120 - n.x).toFixed(2)} ${n.y.toFixed(2)}) rotate(${(180 - n.angle).toFixed(1)})`}
              fill={`url(#${leafGrad})`}
              opacity="0.97"
            />
            <ellipse
              cx="0"
              cy="0"
              rx="4.4"
              ry="1.9"
              transform={`translate(${(120 - n.x - 1.4).toFixed(2)} ${(n.y + 5.6).toFixed(2)}) rotate(${(180 - n.angle + 38).toFixed(1)})`}
              fill={`url(#${leafGrad})`}
              opacity="0.72"
            />
          </g>
        ))}

        {/* top diamond finial + bottom tie */}
        <path d="M60 3.5 L64.5 9 L60 14.5 L55.5 9 Z" fill={`url(#${leafGrad})`} />
        <path d="M60 105.5 L65.6 112 L60 118.5 L54.4 112 Z" fill={`url(#${stemGrad})`} />
        <circle cx="60" cy="112" r="1.6" fill="#fff3c4" opacity="0.85" />
      </svg>
      {children}
    </span>
  )
}

export { PointCrown, LaurelWreath }
