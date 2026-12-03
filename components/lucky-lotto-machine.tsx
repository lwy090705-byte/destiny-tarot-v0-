"use client"

/**
 * 복권 추첨기(투명 유리 볼 머신) 연출.
 *
 * 실제 방송용 추첨기처럼:
 *  - 유리구 안에서 공들이 한 방향으로만 도는 게 아니라, 에어 믹서처럼
 *    위아래·대각선으로 불규칙하게 통통 튀어 오르며 섞입니다.
 *  - 드럼은 느리게 회전하고, 유리 표면 반사광이 흐르며 회전감을 더합니다.
 *  - 결과 공은 슈트(출구)에서 툭 튀어나와 두 번 살짝 튕기며 착지합니다.
 *
 * 실제 공(번호)은 결과 영역에서 채워지고, 이 컴포넌트는 분위기 연출만 담당합니다.
 */

import { LottoBall, BALL_PALETTES } from '@/components/lucky-ball'
import type { BallPalette, BallPaletteKey } from '@/components/lucky-ball'

export interface EjectedBall {
  /** 값이 바뀔 때마다 공이 다시 튀어나오도록 하는 키 */
  tick: number
  text: string
  palette: BallPalette
}

interface LuckyLottoMachineProps {
  /** 공이 섞이는 중(회전 연출)인지 */
  spinning: boolean
  /** 결과 영역에서 이미 나온 공 개수 */
  revealed: number
  /** 한 게임의 전체 공 개수 */
  total: number
  label: string
  hint: string
  ejectedBall: EjectedBall | null
}

interface MachineBallShape {
  left: number
  top: number
  size: number
  palette: BallPaletteKey
  /** 공에 인쇄된 번호(작게 보이지만 실제 방송용 공처럼) */
  value: number
  /** 에어 믹서 궤적(a/b/c) */
  mix: 'a' | 'b' | 'c'
  /** 섞이기 시작하는 시점을 서로 다르게(음수 지연으로 중간부터) */
  delay: number
  duration: number
}

/** 바깥 겹: 유리구 벽을 따라 도는 공들 */
const OUTER_BALLS: MachineBallShape[] = [
  { left: 50, top: 9, size: 22, value: 43, palette: 'yellow', mix: 'a', delay: -0.15, duration: 1.1 },
  { left: 71, top: 13, size: 18, value: 12, palette: 'blue', mix: 'c', delay: -0.62, duration: 0.95 },
  { left: 87, top: 27, size: 22, value: 27, palette: 'red', mix: 'b', delay: -0.3, duration: 1.25 },
  { left: 93, top: 50, size: 19, value: 7, palette: 'white', mix: 'a', delay: -0.85, duration: 1.18 },
  { left: 87, top: 73, size: 21, value: 41, palette: 'green', mix: 'c', delay: -0.05, duration: 1.02 },
  { left: 69, top: 88, size: 18, value: 33, palette: 'violet', mix: 'b', delay: -0.5, duration: 1.34 },
  { left: 48, top: 93, size: 20, value: 19, palette: 'orange', mix: 'a', delay: -0.95, duration: 1.08 },
  { left: 28, top: 87, size: 17, value: 24, palette: 'teal', mix: 'c', delay: -0.38, duration: 0.9 },
  { left: 12, top: 71, size: 20, value: 5, palette: 'yellow', mix: 'b', delay: -0.7, duration: 1.28 },
  { left: 6, top: 48, size: 16, value: 38, palette: 'gray', mix: 'a', delay: -0.22, duration: 1.14 },
  { left: 13, top: 26, size: 19, value: 22, palette: 'crimson', mix: 'c', delay: -0.44, duration: 1.05 },
  { left: 31, top: 12, size: 16, value: 15, palette: 'navy', mix: 'b', delay: -0.78, duration: 1.22 },
  { left: 60, top: 26, size: 17, value: 45, palette: 'green', mix: 'c', delay: -0.12, duration: 0.98 },
  { left: 36, top: 34, size: 16, value: 9, palette: 'white', mix: 'a', delay: -0.58, duration: 1.16 },
]

/** 안쪽 겹: 반대 방향으로 돌며 더 어지럽게 섞이는 공들 */
const INNER_BALLS: MachineBallShape[] = [
  { left: 50, top: 15, size: 24, value: 31, palette: 'white', mix: 'b', delay: -0.22, duration: 1.02 },
  { left: 74, top: 27, size: 19, value: 16, palette: 'crimson', mix: 'a', delay: -0.66, duration: 1.16 },
  { left: 86, top: 52, size: 17, value: 44, palette: 'teal', mix: 'c', delay: -0.12, duration: 0.94 },
  { left: 74, top: 76, size: 21, value: 3, palette: 'blue', mix: 'b', delay: -0.9, duration: 1.3 },
  { left: 50, top: 88, size: 16, value: 29, palette: 'navy', mix: 'a', delay: -0.44, duration: 1.12 },
  { left: 25, top: 77, size: 20, value: 8, palette: 'gold', mix: 'c', delay: -0.75, duration: 0.88 },
  { left: 12, top: 51, size: 17, value: 35, palette: 'green', mix: 'a', delay: -0.32, duration: 1.2 },
  { left: 25, top: 26, size: 19, value: 21, palette: 'red', mix: 'b', delay: -0.52, duration: 1.06 },
  { left: 40, top: 44, size: 22, value: 40, palette: 'yellow', mix: 'c', delay: -0.18, duration: 1.24 },
  { left: 62, top: 46, size: 18, value: 11, palette: 'gray', mix: 'a', delay: -0.84, duration: 0.92 },
  { left: 58, top: 66, size: 16, value: 26, palette: 'violet', mix: 'b', delay: -0.28, duration: 1.15 },
  { left: 36, top: 68, size: 15, value: 18, palette: 'white', mix: 'a', delay: -0.62, duration: 1.0 },
]

function MachineBall({ ball, spinning }: { ball: MachineBallShape; spinning: boolean }) {
  const palette = BALL_PALETTES[ball.palette]
  return (
    <span
      className="absolute block"
      style={{ left: `${ball.left}%`, top: `${ball.top}%`, transform: 'translate(-50%, -50%)' }}
      aria-hidden
    >
      <span
        className={`block ${spinning ? `lotto-air-mix-${ball.mix}` : ''}`}
        style={
          spinning
            ? { animationDelay: `${ball.delay}s`, animationDuration: `${ball.duration}s` }
            : undefined
        }
      >
        <LottoBall
          palette={palette}
          size={ball.size}
          text={String(ball.value)}
          labelScale={0.56}
          fontSize={ball.size >= 19 ? 7 : 6}
        />
      </span>
    </span>
  )
}

export function LuckyLottoMachine({
  spinning,
  revealed,
  total,
  label,
  hint,
  ejectedBall,
}: LuckyLottoMachineProps) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl px-4 pb-3 pt-4"
      style={{
        background:
          'radial-gradient(circle at 50% 0%, #5b21b6 0%, #3b1180 45%, #2a0a5e 100%)',
        border: '1px solid rgba(212,175,55,0.45)',
        boxShadow: '0 10px 30px rgba(76,29,149,0.35), inset 0 1px 0 rgba(255,255,255,0.12)',
      }}
    >
      {/* 별가루 배경 */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px), radial-gradient(rgba(246,211,101,0.6) 1px, transparent 1px)',
          backgroundSize: '22px 22px, 34px 34px',
          backgroundPosition: '0 0, 11px 13px',
        }}
        aria-hidden
      />

      <div className="relative">
        {/* 유리볼 머신 */}
        <div
          className="relative mx-auto flex h-[168px] w-[168px] items-center justify-center sm:h-[180px] sm:w-[180px]"
          role="img"
          aria-label={label}
        >
          <div
            className={`absolute inset-[-14px] rounded-full ${spinning ? 'animate-lotto-glow' : 'opacity-0'}`}
            style={{
              background:
                'radial-gradient(circle, rgba(246,211,101,0.5) 0%, rgba(168,85,247,0.28) 45%, rgba(124,58,237,0) 72%)',
            }}
            aria-hidden
          />

          <div className={`relative h-full w-full ${spinning ? 'animate-lotto-machine' : ''}`}>
            {/* 유리 공(공들이 갇힌 투명 구) */}
            <div
              className="absolute inset-0 overflow-hidden rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 34% 22%, rgba(255,255,255,0.4) 0%, rgba(214,190,255,0.2) 28%, rgba(86,28,138,0.4) 66%, rgba(28,6,70,0.72) 100%)',
              }}
            >
              {/* 바깥쪽 공 무리 — 느린 드럼 회전 + 공마다 다른 에어 믹서 궤적 */}
              <div className={`absolute inset-[4%] ${spinning ? 'animate-lotto-bowl' : ''}`}>
                {OUTER_BALLS.map((ball, index) => (
                  <MachineBall key={`outer-${index}`} ball={ball} spinning={spinning} />
                ))}
              </div>
              {/* 안쪽 공 무리 — 반대 방향 회전으로 더 어지럽게 섞임 */}
              <div className={`absolute inset-[12%] ${spinning ? 'animate-lotto-bowl-reverse' : ''}`}>
                {INNER_BALLS.map((ball, index) => (
                  <MachineBall key={`inner-${index}`} ball={ball} spinning={spinning} />
                ))}
              </div>

              {/* 유리 안쪽 그늘(구의 아랫면이 두껍게 보이도록) */}
              <div
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 50% 118%, rgba(24,4,58,0.55) 0%, rgba(24,4,58,0.18) 38%, rgba(24,4,58,0) 60%)',
                }}
                aria-hidden
              />
            </div>

            {/* 유리 표면 광택: 흐르는 반사광 + 테두리 */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden>
              <div
                className={`absolute inset-0 rounded-full ${spinning ? 'animate-lotto-sheen' : ''}`}
                style={{
                  background:
                    'conic-gradient(from 0deg, rgba(255,255,255,0.24) 0deg, rgba(255,255,255,0) 55deg, rgba(255,255,255,0.1) 120deg, rgba(255,255,255,0) 190deg, rgba(255,255,255,0.2) 250deg, rgba(255,255,255,0) 320deg, rgba(255,255,255,0.24) 360deg)',
                  mixBlendMode: 'screen',
                  opacity: 0.55,
                }}
              />
            </div>

            <div
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                border: '2px solid rgba(255,255,255,0.6)',
                boxShadow:
                  'inset 0 10px 22px rgba(255,255,255,0.32), inset 0 -20px 32px rgba(40,12,90,0.6), inset 0 0 0 5px rgba(255,255,255,0.05), 0 12px 26px rgba(24,6,60,0.5), 0 0 20px rgba(246,211,101,0.35)',
              }}
              aria-hidden
            >
              {/* 큰 반사광 */}
              <span
                className="absolute rounded-full"
                style={{
                  left: '14%',
                  top: '8%',
                  width: '40%',
                  height: '26%',
                  background:
                    'linear-gradient(120deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0.2) 55%, rgba(255,255,255,0) 100%)',
                  filter: 'blur(2px)',
                  transform: 'rotate(-18deg)',
                }}
              />
              {/* 작은 반사광 */}
              <span
                className="absolute rounded-full"
                style={{
                  right: '11%',
                  top: '52%',
                  width: '15%',
                  height: '7%',
                  background: 'rgba(255,255,255,0.5)',
                  filter: 'blur(3px)',
                }}
              />
              {/* 아래쪽 테두리 반사(유리 두께) */}
              <span
                className="absolute rounded-full"
                style={{
                  left: '18%',
                  bottom: '10%',
                  width: '64%',
                  height: '8%',
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,240,190,0.55) 50%, rgba(255,255,255,0) 100%)',
                  filter: 'blur(2px)',
                }}
              />
            </div>

            {/* 공이 톡! 튀어나오는 입구(슈트) */}
            <span
              className="absolute left-1/2 rounded-full"
              style={{
                top: 'calc(100% - 12px)',
                zIndex: 2,
                width: 38,
                height: 11,
                transform: 'translateX(-50%)',
                background: 'linear-gradient(180deg, rgba(24,6,60,0.9), rgba(90,34,184,0.6))',
                boxShadow:
                  'inset 0 2px 4px rgba(0,0,0,0.65), 0 0 10px rgba(246,211,101,0.35), 0 1px 0 rgba(255,255,255,0.25)',
              }}
              aria-hidden
            />

            {/* 방금 나온 공 */}
            {ejectedBall ? (
              <span
                key={ejectedBall.tick}
                className="animate-lotto-eject absolute left-1/2 block"
                style={{ top: 'calc(100% - 18px)', zIndex: 4 }}
                aria-hidden
              >
                <LottoBall palette={ejectedBall.palette} text={ejectedBall.text} size={30} fontSize={11} />
              </span>
            ) : null}
          </div>
        </div>

        {/* 골드 받침대 */}
        <div className="relative z-[1] mx-auto -mt-1 h-4 w-[74%]" aria-hidden>
          <div
            className="absolute inset-x-0 top-0 h-2.5 rounded-[5px]"
            style={{
              background: 'linear-gradient(180deg, #ffe9a3 0%, #e0b53c 45%, #a87c12 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.75), 0 6px 14px rgba(20,5,50,0.55)',
            }}
          />
          <div
            className="absolute left-1/2 top-2 h-2 w-[46%] -translate-x-1/2 rounded-b-[8px]"
            style={{ background: 'linear-gradient(180deg, #b8860b 0%, #6b4a00 100%)' }}
          />
        </div>

        {/* 진행 표시 */}
        <div className="mt-3 flex items-center justify-center gap-1.5" aria-hidden>
          {Array.from({ length: total }).map((_, index) => {
            const filled = index < revealed
            return (
              <span
                key={`dot-${index}`}
                className="rounded-full transition-all duration-300"
                style={{
                  width: filled ? 14 : 6,
                  height: 6,
                  background: filled ? '#f6d365' : 'rgba(255,255,255,0.3)',
                  boxShadow: filled ? '0 0 8px rgba(246,211,101,0.8)' : 'none',
                }}
              />
            )
          })}
        </div>

        <p
          className="mt-2 text-center text-[11px] font-semibold leading-snug text-[#f6e6a8]"
          role="status"
          aria-live="polite"
        >
          {hint}
        </p>
      </div>
    </div>
  )
}
