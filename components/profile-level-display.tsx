'use client'

import { LevelTierEmblemAvatar } from '@/components/level-tier-emblem'
import { OPERATOR_LEVEL } from '@/lib/level-system'
import type { LevelEmblemVariant } from '@/lib/resolve-level-tier-key'

type ProfileLevelDisplayProps = {
  level: number
  levelName: string
  isOperator: boolean
  /** Nickname pill badge (LV only) vs progress-bar label (LV + title) */
  mode: 'badge' | 'label'
}

type ProfileLevelAvatarProps = {
  variant: LevelEmblemVariant
  levelName: string
}

/** Circular profile slot — cropped tier emblem inside a gold ring. */
export function ProfileLevelAvatar({ variant, levelName }: ProfileLevelAvatarProps) {
  return (
    <div
      className="relative w-20 h-20 rounded-full flex items-center justify-center shrink-0"
      role="img"
      aria-label={levelName}
      style={{
        background: 'radial-gradient(circle at 32% 26%, #442878 0%, #271347 52%, #150929 100%)',
        border: '2px solid rgba(245,208,111,0.78)',
        boxShadow:
          '0 0 0 3px rgba(212,175,55,0.14), 0 0 24px rgba(212,175,55,0.42), inset 0 2px 10px rgba(0,0,0,0.58), inset 0 0 0 1px rgba(255,240,190,0.18)',
      }}
    >
      <LevelTierEmblemAvatar variant={variant} />
    </div>
  )
}

/**
 * Profile LV text — icons live in {@link ProfileLevelAvatar} only.
 * Operator badge: 👑 LV.0
 */
export function ProfileLevelDisplay({
  level,
  levelName,
  isOperator,
  mode,
}: ProfileLevelDisplayProps) {
  if (isOperator) {
    if (mode === 'badge') {
      return (
        <span
          className="px-2 py-[3px] text-[11px] font-black rounded-full inline-flex items-center gap-1 leading-none"
          style={{
            color: '#2a1a04',
            background: 'linear-gradient(180deg, #fff3c2 0%, #f4d074 42%, #d5a43c 100%)',
            border: '1px solid rgba(255,240,190,0.85)',
            boxShadow: '0 0 12px rgba(212,175,55,0.5), inset 0 1px 0 rgba(255,255,255,0.7)',
          }}
        >
          <span className="leading-none" aria-hidden="true">
            👑
          </span>
          <span>LV.{OPERATOR_LEVEL}</span>
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 font-bold" style={{ color: '#f9dc8a' }}>
        <span className="leading-none" aria-hidden="true">
          👑
        </span>
        <span>
          LV.{OPERATOR_LEVEL} {levelName}
        </span>
      </span>
    )
  }

  if (mode === 'badge') {
    return (
      <span
        className="px-2 py-[3px] text-[11px] font-black rounded-full leading-none tabular-nums"
        style={{
          color: '#fbe3a0',
          background: 'linear-gradient(180deg, rgba(96,60,178,0.75) 0%, rgba(48,24,98,0.85) 100%)',
          border: '1px solid rgba(245,208,111,0.6)',
          boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.25), 0 0 10px rgba(212,175,55,0.28)',
        }}
      >
        LV.{level}
      </span>
    )
  }

  return (
    <span className="font-semibold" style={{ color: '#f7e2a0' }}>
      LV.{level} {levelName}
    </span>
  )
}
