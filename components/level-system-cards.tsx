'use client'

import { LEVEL_TIERS, type LevelTierDefinition } from '@/lib/level-system'
import { getLevelCardTheme, type LevelCardTheme } from '@/lib/level-card-theme'
import { LaurelWreath, LevelTierEmblem, PointCrown } from '@/components/level-tier-emblem'

type LevelSystemCardsProps = {
  currentLevel: number
  guideOnly?: boolean
  t: (key: string) => string
}

/** Circular LV medal nested inside the gold laurel wreath. */
function LevelMedal({ level, theme }: { level: number; theme: LevelCardTheme }) {
  return (
    <div className="relative shrink-0 w-[4.7rem] h-[4.7rem] sm:w-[5.1rem] sm:h-[5.1rem] flex items-center justify-center">
      <LaurelWreath className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_2px_5px_rgba(0,0,0,0.55)]" />
      <div
        className="relative z-10 w-[3.05rem] h-[3.05rem] sm:w-[3.3rem] sm:h-[3.3rem] rounded-full flex flex-col items-center justify-center"
        style={{
          background: `radial-gradient(circle at 34% 26%, ${theme.medalHi} 0%, ${theme.medalMid} 48%, ${theme.medalLo} 100%)`,
          border: `1px solid ${theme.medalBorder}`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -3px 6px rgba(0,0,0,0.38), 0 0 14px rgba(${theme.glowRgb},0.5)`,
        }}
      >
        <span
          className="text-[8px] font-black tracking-[0.16em] leading-none mb-[1px] pl-[0.16em]"
          style={{ color: theme.medalText, opacity: 0.85 }}
        >
          LV.
        </span>
        <span
          className="text-[1.6rem] sm:text-[1.75rem] font-black leading-none tabular-nums"
          style={{ color: theme.medalText, textShadow: '0 1px 2px rgba(255,255,255,0.25)' }}
        >
          {level}
        </span>
      </div>
    </div>
  )
}

function LevelCard({
  tier,
  title,
  pointsLabel,
  isActive,
  isLocked,
}: {
  tier: LevelTierDefinition
  title: string
  pointsLabel: string
  isActive: boolean
  isLocked: boolean
}) {
  const theme = getLevelCardTheme(tier.key)

  return (
    <div
      className="group relative"
      data-level={tier.level}
      data-active={isActive ? 'true' : 'false'}
      data-locked={isLocked ? 'true' : 'false'}
    >
      {/* outer aura */}
      <div
        className={`pointer-events-none absolute -inset-[5px] rounded-[1.6rem] blur-2xl transition-all duration-500 ${
          isActive ? 'opacity-95' : 'opacity-55 group-hover:opacity-85'
        }`}
        aria-hidden
        style={{
          background: `radial-gradient(62% 82% at 50% 50%, rgba(${theme.glowRgb},${isActive ? 0.5 : 0.24}) 0%, transparent 72%)`,
        }}
      />

      <div
        className="relative overflow-hidden rounded-[1.35rem] transition-all duration-500 ease-out group-hover:-translate-y-0.5"
        style={{
          background: theme.cardBg,
          border: `1px solid ${isActive ? theme.borderActive : theme.border}`,
          boxShadow: isActive
            ? `0 14px 36px rgba(4,1,16,0.62), 0 0 0 1px rgba(${theme.glowRgb},0.62), 0 0 26px rgba(${theme.glowRgb},0.5), inset 0 1px 0 rgba(255,240,200,0.24), inset 0 -20px 36px rgba(6,2,20,0.44)`
            : `0 10px 26px rgba(4,1,16,0.5), inset 0 1px 0 rgba(255,240,200,0.15), inset 0 -18px 32px rgba(6,2,20,0.38)`,
          filter: isLocked ? 'saturate(0.62) brightness(0.8)' : undefined,
        }}
      >
        {/* glass layers */}
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden
          style={{
            background: `radial-gradient(92% 74% at 16% 0%, rgba(${theme.glowRgb},0.20) 0%, transparent 60%)`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden
          style={{
            background:
              'linear-gradient(180deg, rgba(255,238,190,0.10) 0%, rgba(255,238,190,0.02) 26%, transparent 46%)',
          }}
        />
        <div
          className="pointer-events-none absolute -right-12 -top-14 w-40 h-40 rounded-full"
          aria-hidden
          style={{
            background: `radial-gradient(circle, rgba(${theme.glowRgb},0.18) 0%, transparent 68%)`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-4 top-0 h-px"
          aria-hidden
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,240,196,0.65) 50%, transparent 100%)',
          }}
        />

        <div className="relative flex items-center gap-2 sm:gap-3 pl-2 pr-3 py-2.5 sm:pl-2.5 sm:pr-4 sm:py-3.5 min-w-0">
          <LevelMedal level={tier.level} theme={theme} />

          <div className="relative shrink-0 w-[5.5rem] h-[5.5rem] sm:w-[6.2rem] sm:h-[6.2rem] flex items-center justify-center">
            <LevelTierEmblem variant={tier.key} className="transition-transform duration-500 group-hover:scale-[1.04]" />
          </div>

          <p
            className="flex-1 min-w-0 truncate text-[1.16rem] sm:text-2xl font-extrabold leading-tight"
            style={{
              color: theme.titleColor,
              letterSpacing: '0.015em',
              textShadow: `0 1px 0 rgba(0,0,0,0.5), 0 0 16px rgba(${theme.glowRgb},0.38)`,
            }}
          >
            {title}
          </p>

          <div
            className="shrink-0 flex flex-col items-end gap-1.5 pl-2 sm:pl-3 border-l"
            style={{ borderColor: theme.divider }}
          >
            <p
              className="text-[1rem] sm:text-xl font-black tabular-nums whitespace-nowrap leading-none text-right"
              style={{
                color: theme.pointColor,
                textShadow: `0 0 14px rgba(${theme.glowRgb},0.45), 0 1px 2px rgba(0,0,0,0.6)`,
              }}
            >
              {pointsLabel}
            </p>
            <span
              className="inline-flex items-center gap-1 rounded-full pl-1.5 pr-2 py-[3px] leading-none"
              style={{
                background: theme.chipBg,
                border: `1px solid ${theme.chipBorder}`,
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.22), 0 0 10px rgba(${theme.glowRgb},0.25)`,
              }}
            >
              <PointCrown className="w-[13px] h-[10px] shrink-0" style={{ color: theme.crownColor }} />
              {isActive ? (
                <span className="text-[8px] font-black tracking-[0.1em]" style={{ color: theme.chipText }}>
                  NOW
                </span>
              ) : (
                <span className="text-[8px] leading-none" style={{ color: theme.chipText }} aria-hidden>
                  ✦
                </span>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function LevelSystemCards({ currentLevel, guideOnly, t }: LevelSystemCardsProps) {
  return (
    <div className="space-y-3 sm:space-y-3.5">
      {LEVEL_TIERS.map((tier) => {
        const isActive = !guideOnly && tier.level === currentLevel
        const isLocked = !guideOnly && tier.level > currentLevel
        return (
          <LevelCard
            key={tier.level}
            tier={tier}
            title={t(tier.titleKey)}
            pointsLabel={`${tier.minPoints.toLocaleString()}P`}
            isActive={isActive}
            isLocked={isLocked}
          />
        )
      })}
    </div>
  )
}
