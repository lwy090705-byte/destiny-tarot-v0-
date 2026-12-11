"use client"

/**
 * 복권 추첨기 — 황금 방송 스튜디오의 유리 드럼.
 *
 *  - 딥 퍼플/인디고 밤하늘 스포트라이트 + 황금 원형 스테이지 링
 *  - 좌우 황금 기둥과 축에 매달린 투명 유리 드럼 안에서 번호 공들이 에어 믹서처럼 섞입니다.
 *  - 추첨 중에는 보라·황금 유리 프로그레스 바와 카운트다운 뱃지가 함께 움직입니다.
 *  - 결과 공은 슈트(출구)에서 툭 튀어나와 두 번 살짝 튕기며 착지합니다.
 *
 * 실제 공(번호)은 결과 트레이에서 채워지고, 이 컴포넌트는 분위기 연출만 담당합니다.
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
  /** 프로그레스 바 위에 표시할 문구 (예: 추첨 진행 중…) */
  progressLabel: string
  /** 남은 시간(초). null이면 카운트다운 뱃지를 숨긴다. */
  secondsLeft: number | null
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
  { left: 50, top: 9, size: 24, value: 43, palette: 'yellow', mix: 'a', delay: -0.15, duration: 1.1 },
  { left: 71, top: 13, size: 20, value: 12, palette: 'blue', mix: 'c', delay: -0.62, duration: 0.95 },
  { left: 87, top: 27, size: 24, value: 27, palette: 'red', mix: 'b', delay: -0.3, duration: 1.25 },
  { left: 93, top: 50, size: 21, value: 7, palette: 'white', mix: 'a', delay: -0.85, duration: 1.18 },
  { left: 87, top: 73, size: 23, value: 41, palette: 'green', mix: 'c', delay: -0.05, duration: 1.02 },
  { left: 69, top: 88, size: 20, value: 33, palette: 'violet', mix: 'b', delay: -0.5, duration: 1.34 },
  { left: 48, top: 93, size: 22, value: 19, palette: 'orange', mix: 'a', delay: -0.95, duration: 1.08 },
  { left: 28, top: 87, size: 19, value: 24, palette: 'teal', mix: 'c', delay: -0.38, duration: 0.9 },
  { left: 12, top: 71, size: 22, value: 5, palette: 'yellow', mix: 'b', delay: -0.7, duration: 1.28 },
  { left: 6, top: 48, size: 18, value: 38, palette: 'gray', mix: 'a', delay: -0.22, duration: 1.14 },
  { left: 13, top: 26, size: 21, value: 22, palette: 'crimson', mix: 'c', delay: -0.44, duration: 1.05 },
  { left: 31, top: 12, size: 18, value: 15, palette: 'navy', mix: 'b', delay: -0.78, duration: 1.22 },
  { left: 60, top: 26, size: 19, value: 45, palette: 'green', mix: 'c', delay: -0.12, duration: 0.98 },
  { left: 36, top: 34, size: 18, value: 9, palette: 'white', mix: 'a', delay: -0.58, duration: 1.16 },
]

/** 안쪽 겹: 반대 방향으로 돌며 더 어지럽게 섞이는 공들 */
const INNER_BALLS: MachineBallShape[] = [
  { left: 50, top: 15, size: 26, value: 31, palette: 'white', mix: 'b', delay: -0.22, duration: 1.02 },
  { left: 74, top: 27, size: 21, value: 16, palette: 'crimson', mix: 'a', delay: -0.66, duration: 1.16 },
  { left: 86, top: 52, size: 19, value: 44, palette: 'teal', mix: 'c', delay: -0.12, duration: 0.94 },
  { left: 74, top: 76, size: 23, value: 3, palette: 'blue', mix: 'b', delay: -0.9, duration: 1.3 },
  { left: 50, top: 88, size: 18, value: 29, palette: 'navy', mix: 'a', delay: -0.44, duration: 1.12 },
  { left: 25, top: 77, size: 22, value: 8, palette: 'gold', mix: 'c', delay: -0.75, duration: 0.88 },
  { left: 12, top: 51, size: 19, value: 35, palette: 'green', mix: 'a', delay: -0.32, duration: 1.2 },
  { left: 25, top: 26, size: 21, value: 21, palette: 'red', mix: 'b', delay: -0.52, duration: 1.06 },
  { left: 40, top: 44, size: 24, value: 40, palette: 'yellow', mix: 'c', delay: -0.18, duration: 1.24 },
  { left: 62, top: 46, size: 20, value: 11, palette: 'gray', mix: 'a', delay: -0.84, duration: 0.92 },
  { left: 58, top: 66, size: 18, value: 26, palette: 'violet', mix: 'b', delay: -0.28, duration: 1.15 },
  { left: 36, top: 68, size: 17, value: 18, palette: 'white', mix: 'a', delay: -0.62, duration: 1.0 },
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

/** 좌우 황금 기둥 + 유리 드럼 축 */
function GoldPillar({ side }: { side: 'left' | 'right' }) {
  return (
    <div className="relative z-[3] flex shrink-0 flex-col items-center" aria-hidden>
      {/* 상단 장식 */}
      <span
        className="block h-2.5 w-[26px]"
        style={{
          background: 'linear-gradient(180deg, #fff3c0 0%, #e0b53c 55%, #8d6408 100%)',
          clipPath: 'polygon(18% 0, 82% 0, 100% 100%, 0 100%)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.5)',
        }}
      />
      {/* 기둥 */}
      <span
        className="relative block w-[18px] flex-1"
        style={{
          background:
            'linear-gradient(90deg, #7d5806 0%, #c9971f 18%, #fbe08a 42%, #fff8dc 50%, #e0b53c 62%, #a97c12 84%, #6b4a00 100%)',
          boxShadow: 'inset 0 0 4px rgba(0,0,0,0.35), 0 0 12px rgba(251,191,36,0.35)',
        }}
      >
        {/* 기둥 홈 장식 */}
        <span
          className="absolute inset-y-2 left-1/2 w-[3px] -translate-x-1/2 rounded-full"
          style={{ background: 'rgba(255,255,255,0.45)' }}
        />
      </span>
      {/* 하단 받침 */}
      <span
        className="block h-3 w-[28px] rounded-b-[4px]"
        style={{
          background: 'linear-gradient(180deg, #f7dd8b 0%, #c9971f 45%, #7d5806 100%)',
          boxShadow: '0 3px 8px rgba(0,0,0,0.5)',
        }}
      />
      {/* 드럼 축 (기둥 안쪽으로 뻗는 금색 원통) */}
      <span
        className={`absolute top-1/2 h-[14px] w-[14px] -translate-y-1/2 rounded-full ${
          side === 'left' ? '-right-[7px]' : '-left-[7px]'
        }`}
        style={{
          background: 'radial-gradient(circle at 34% 28%, #fffbe0 0%, #e0b53c 45%, #8d6408 100%)',
          border: '1px solid rgba(90,60,0,0.7)',
          boxShadow: '0 0 10px rgba(251,191,36,0.6)',
        }}
      />
    </div>
  )
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.min(99 * 60 + 59, Math.round(totalSeconds)))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function LuckyLottoMachine({
  spinning,
  revealed,
  total,
  label,
  hint,
  ejectedBall,
  progressLabel,
  secondsLeft,
}: LuckyLottoMachineProps) {
  const ratio = total > 0 ? Math.min(1, revealed / total) : 0

  return (
    <div
      className="lucky-studio relative overflow-hidden rounded-[26px] px-3 pb-3.5 pt-5"
      style={{
        background:
          'radial-gradient(ellipse at 50% 8%, #3b1d78 0%, #241057 38%, #150a3c 66%, #0a0620 100%)',
        border: '1.5px solid rgba(212,175,55,0.55)',
        boxShadow:
          '0 18px 46px rgba(6,2,24,0.7), inset 0 1px 0 rgba(255,255,255,0.14), 0 0 34px rgba(124,58,237,0.25)',
      }}
    >
      {/* 스포트라이트 무대 조명 */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <span className="lucky-spotlight left-[2%]" style={{ animationDelay: '-1.2s' }} />
        <span className="lucky-spotlight left-[26%]" style={{ animationDelay: '-3.4s' }} />
        <span className="lucky-spotlight right-[26%]" style={{ animationDelay: '-2.1s' }} />
        <span className="lucky-spotlight right-[2%]" style={{ animationDelay: '-4.6s' }} />
      </div>

      {/* 별가루 */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), radial-gradient(rgba(246,211,101,0.7) 1px, transparent 1px)',
          backgroundSize: '22px 22px, 34px 34px',
          backgroundPosition: '0 0, 11px 13px',
        }}
        aria-hidden
      />

      <div className="relative">
        {/* 드럼 + 좌우 황금 기둥 */}
        <div className="relative mx-auto flex h-[212px] w-full max-w-[286px] items-stretch justify-center">
          <GoldPillar side="left" />

          <div
            className="relative flex flex-1 items-center justify-center px-2"
            role="img"
            aria-label={label}
          >
            <div
              className={`absolute inset-y-3 inset-x-1 rounded-full ${spinning ? 'animate-lotto-glow' : 'opacity-0'}`}
              style={{
                background:
                  'radial-gradient(circle, rgba(246,211,101,0.5) 0%, rgba(168,85,247,0.3) 45%, rgba(124,58,237,0) 72%)',
              }}
              aria-hidden
            />

            <div
              className={`relative h-[188px] w-[188px] sm:h-[196px] sm:w-[196px] ${
                spinning ? 'animate-lotto-machine' : ''
              }`}
            >
              {/* 유리 드럼(공들이 갇힌 투명 구) */}
              <div
                className="absolute inset-0 overflow-hidden rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 34% 22%, rgba(255,255,255,0.42) 0%, rgba(214,190,255,0.22) 28%, rgba(86,28,138,0.42) 66%, rgba(20,4,56,0.8) 100%)',
                  boxShadow: 'inset 0 0 26px rgba(124,58,237,0.5)',
                }}
              >
                <div className={`absolute inset-[4%] ${spinning ? 'animate-lotto-bowl' : ''}`}>
                  {OUTER_BALLS.map((ball, index) => (
                    <MachineBall key={`outer-${index}`} ball={ball} spinning={spinning} />
                  ))}
                </div>
                <div className={`absolute inset-[12%] ${spinning ? 'animate-lotto-bowl-reverse' : ''}`}>
                  {INNER_BALLS.map((ball, index) => (
                    <MachineBall key={`inner-${index}`} ball={ball} spinning={spinning} />
                  ))}
                </div>

                <div
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 118%, rgba(18,2,44,0.6) 0%, rgba(18,2,44,0.2) 38%, rgba(18,2,44,0) 60%)',
                  }}
                  aria-hidden
                />
              </div>

              {/* 유리 표면 광택 */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden>
                <div
                  className={`absolute inset-0 rounded-full ${spinning ? 'animate-lotto-sheen' : ''}`}
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(255,255,255,0.26) 0deg, rgba(255,255,255,0) 55deg, rgba(255,255,255,0.12) 120deg, rgba(255,255,255,0) 190deg, rgba(255,255,255,0.22) 250deg, rgba(255,255,255,0) 320deg, rgba(255,255,255,0.26) 360deg)',
                    mixBlendMode: 'screen',
                    opacity: 0.55,
                  }}
                />
              </div>

              {/* 황금 테두리 링 */}
              <div
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  border: '2.5px solid rgba(251,211,101,0.85)',
                  boxShadow:
                    'inset 0 10px 22px rgba(255,255,255,0.3), inset 0 -20px 32px rgba(30,8,70,0.62), inset 0 0 0 5px rgba(255,255,255,0.06), 0 12px 26px rgba(10,2,30,0.6), 0 0 26px rgba(246,211,101,0.5)',
                }}
                aria-hidden
              >
                <span
                  className="absolute rounded-full"
                  style={{
                    left: '14%',
                    top: '8%',
                    width: '40%',
                    height: '26%',
                    background:
                      'linear-gradient(120deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.2) 55%, rgba(255,255,255,0) 100%)',
                    filter: 'blur(2px)',
                    transform: 'rotate(-18deg)',
                  }}
                />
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
                <span
                  className="absolute rounded-full"
                  style={{
                    left: '18%',
                    bottom: '10%',
                    width: '64%',
                    height: '8%',
                    background:
                      'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,240,190,0.6) 50%, rgba(255,255,255,0) 100%)',
                    filter: 'blur(2px)',
                  }}
                />
              </div>

              {/* 공 출구(슈트) */}
              <span
                className="absolute left-1/2 rounded-full"
                style={{
                  top: 'calc(100% - 12px)',
                  zIndex: 2,
                  width: 40,
                  height: 12,
                  transform: 'translateX(-50%)',
                  background: 'linear-gradient(180deg, rgba(18,4,48,0.95), rgba(120,53,215,0.65))',
                  boxShadow:
                    'inset 0 2px 4px rgba(0,0,0,0.7), 0 0 12px rgba(246,211,101,0.45), 0 1px 0 rgba(255,255,255,0.3)',
                }}
                aria-hidden
              />

              {/* 방금 나온 공 */}
              {ejectedBall ? (
                <span
                  key={ejectedBall.tick}
                  className="animate-lotto-eject absolute left-1/2 block"
                  style={{ top: 'calc(100% - 20px)', zIndex: 4 }}
                  aria-hidden
                >
                  <LottoBall palette={ejectedBall.palette} text={ejectedBall.text} size={34} fontSize={12.5} />
                </span>
              ) : null}
            </div>
          </div>

          <GoldPillar side="right" />
        </div>

        {/* 황금 스테이지 링 */}
        <div className="relative mx-auto -mt-2 h-[46px] w-[94%]" aria-hidden>
          <span
            className="absolute left-1/2 top-0 h-[40px] w-full -translate-x-1/2 rounded-[50%]"
            style={{
              border: '3px solid rgba(251,191,36,0.75)',
              boxShadow:
                '0 0 22px rgba(251,191,36,0.55), inset 0 0 26px rgba(251,191,36,0.28), 0 8px 26px rgba(0,0,0,0.55)',
              background:
                'radial-gradient(ellipse at 50% 30%, rgba(120,53,215,0.35) 0%, rgba(20,8,52,0.85) 62%, rgba(10,4,28,0.95) 100%)',
            }}
          />
          <span
            className="absolute left-1/2 top-[9px] h-[22px] w-[86%] -translate-x-1/2 rounded-[50%]"
            style={{ border: '1.5px solid rgba(255,236,170,0.45)' }}
          />
          {/* 무대 바닥 반사 */}
          <span
            className="absolute left-1/2 top-[30px] h-[16px] w-[78%] -translate-x-1/2 rounded-[50%]"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(251,191,36,0.35) 0%, rgba(168,85,247,0.18) 45%, rgba(0,0,0,0) 75%)',
              filter: 'blur(4px)',
            }}
          />
        </div>

        {/* 카운트다운 뱃지 */}
        {secondsLeft !== null ? (
          <div
            className="absolute right-0 top-0 z-20 flex h-[62px] w-[62px] flex-col items-center justify-center rounded-full"
            style={{
              background: 'radial-gradient(circle at 50% 26%, rgba(58,24,110,0.98) 0%, rgba(12,5,32,0.98) 78%)',
              border: '2px solid rgba(251,191,36,0.8)',
              boxShadow:
                '0 0 18px rgba(251,191,36,0.5), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -8px 18px rgba(0,0,0,0.6)',
            }}
            role="timer"
            aria-live="off"
          >
            <span className="text-[8px] font-bold tracking-[0.06em] text-[#ffe9a8]">
              {progressLabel.replace(/[…\.]+$/, '')}
            </span>
            <span
              className="text-[15px] font-black leading-none tabular-nums"
              style={{ color: '#ffe07a', textShadow: '0 0 10px rgba(251,191,36,0.85)' }}
            >
              {formatClock(secondsLeft)}
            </span>
          </div>
        ) : null}

        {/* 보라·황금 유리 프로그레스 바 */}
        <div
          className="relative mt-1 rounded-2xl px-3 py-2"
          style={{
            background:
              'linear-gradient(100deg, rgba(52,20,104,0.92) 0%, rgba(78,29,140,0.9) 46%, rgba(120,53,15,0.55) 100%)',
            border: '1px solid rgba(212,175,55,0.6)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16), 0 6px 18px rgba(6,2,24,0.55)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[10.5px] font-bold tracking-wide text-[#ffe9a8]">{progressLabel}</span>
            <span className="text-[9.5px] font-semibold tabular-nums text-[#d9c6ff]">
              {String(revealed).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>
          <div
            className="mt-1.5 h-[9px] w-full overflow-hidden rounded-full"
            style={{
              background: 'rgba(10,4,28,0.7)',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.8)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={revealed}
          >
            <div
              className="lucky-progress-fill h-full rounded-full transition-[width] duration-300 ease-out"
              style={{ width: `${Math.max(ratio * 100, 4)}%` }}
            />
          </div>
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
