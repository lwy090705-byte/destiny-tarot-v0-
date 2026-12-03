"use client"

/**
 * 복권 추첨기(투명 유리 볼 머신) 연출.
 *
 * 추첨이 시작되면 유리 공 안에서 색색의 공이 뱅글뱅글 섞이고,
 * 결과 공이 하나씩 튀어나오는(톡!) 모습을 보여줍니다.
 * 실제 공은 결과 영역에서 채워지고, 이 컴포넌트는 분위기 연출만 담당합니다.
 */

export interface EjectedBall {
  /** 값이 바뀔 때마다 공이 다시 튀어나오도록 하는 키 */
  tick: number
  text: string
  background: string
  color: string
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

const BALL_COLORS = [
  'radial-gradient(circle at 32% 26%, #fff6c9 0%, #f2b300 60%, #bd8b12 100%)',
  'radial-gradient(circle at 32% 26%, #cfe0ff 0%, #2f6fe0 60%, #1b48b8 100%)',
  'radial-gradient(circle at 32% 26%, #ffb8b8 0%, #e02b2b 60%, #ad1414 100%)',
  'radial-gradient(circle at 32% 26%, #eef2f7 0%, #97a3b2 60%, #68737f 100%)',
  'radial-gradient(circle at 32% 26%, #c7f5cd 0%, #22a34a 60%, #137a34 100%)',
  'radial-gradient(circle at 32% 26%, #ecd9ff 0%, #a855f7 60%, #7122c4 100%)',
]

const OUTER_BALLS = [
  { left: 50, top: 13, size: 16, color: 0 },
  { left: 74, top: 23, size: 13, color: 1 },
  { left: 86, top: 49, size: 18, color: 2 },
  { left: 72, top: 76, size: 14, color: 3 },
  { left: 50, top: 86, size: 17, color: 4 },
  { left: 28, top: 76, size: 13, color: 1 },
  { left: 14, top: 49, size: 16, color: 0 },
  { left: 28, top: 23, size: 12, color: 5 },
]

const INNER_BALLS = [
  { left: 62, top: 37, size: 22, color: 0 },
  { left: 40, top: 55, size: 15, color: 5 },
  { left: 58, top: 66, size: 13, color: 4 },
  { left: 43, top: 34, size: 12, color: 2 },
  { left: 70, top: 57, size: 11, color: 1 },
]

function ballSurface(size: number, color: string) {
  return {
    width: size,
    height: size,
    background: color,
    boxShadow:
      'inset 0 1px 2px rgba(255,255,255,0.75), inset 0 -2px 4px rgba(0,0,0,0.28), 0 2px 5px rgba(0,0,0,0.35)',
  }
}

function MachineBall({
  left,
  top,
  size,
  color,
}: {
  left: number
  top: number
  size: number
  color: number
}) {
  return (
    <span
      className="absolute rounded-full"
      style={{
        ...ballSurface(size, BALL_COLORS[color % BALL_COLORS.length]),
        left: `${left}%`,
        top: `${top}%`,
        transform: 'translate(-50%, -50%)',
      }}
      aria-hidden
    >
      <span
        className="absolute rounded-full bg-white/80"
        style={{ left: '18%', top: '14%', width: '28%', height: '28%', filter: 'blur(0.6px)' }}
      />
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
          className="relative mx-auto flex h-[164px] w-[164px] items-center justify-center sm:h-[176px] sm:w-[176px]"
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
                  'radial-gradient(circle at 35% 25%, rgba(255,255,255,0.5) 0%, rgba(214,188,255,0.22) 30%, rgba(88,28,135,0.32) 70%, rgba(40,12,90,0.55) 100%)',
              }}
            >
              {/* 바깥쪽 공 무리 — 시계 방향 회전 */}
              <div className={`absolute inset-[5%] ${spinning ? 'animate-lotto-bowl' : ''}`}>
                {OUTER_BALLS.map((ball, index) => (
                  <MachineBall key={`outer-${index}`} {...ball} />
                ))}
              </div>
              {/* 안쪽 공 무리 — 반대 방향 회전으로 더 어지럽게 섞임 */}
              <div className={`absolute inset-[14%] ${spinning ? 'animate-lotto-bowl-reverse' : ''}`}>
                {INNER_BALLS.map((ball, index) => (
                  <MachineBall key={`inner-${index}`} {...ball} />
                ))}
              </div>
            </div>

            {/* 유리 표면(하이라이트 + 테두리) */}
            <div
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                border: '2px solid rgba(255,255,255,0.62)',
                boxShadow:
                  'inset 0 10px 22px rgba(255,255,255,0.3), inset 0 -18px 30px rgba(40,12,90,0.55), 0 12px 26px rgba(24,6,60,0.5), 0 0 20px rgba(246,211,101,0.35)',
              }}
              aria-hidden
            >
              <span
                className="absolute rounded-full"
                style={{
                  left: '15%',
                  top: '9%',
                  width: '40%',
                  height: '27%',
                  background: 'linear-gradient(120deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 100%)',
                  filter: 'blur(2px)',
                  transform: 'rotate(-18deg)',
                }}
              />
              <span
                className="absolute rounded-full"
                style={{
                  right: '13%',
                  top: '54%',
                  width: '16%',
                  height: '9%',
                  background: 'rgba(255,255,255,0.6)',
                  filter: 'blur(2px)',
                }}
              />
            </div>

            {/* 공이 톡! 튀어나오는 입구 */}
            <span
              className="absolute left-1/2 rounded-full"
              style={{
                top: 'calc(100% - 12px)',
                width: 34,
                height: 10,
                transform: 'translateX(-50%)',
                background: 'linear-gradient(180deg, rgba(24,6,60,0.85), rgba(90,34,184,0.6))',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.6), 0 0 10px rgba(246,211,101,0.3)',
              }}
              aria-hidden
            />

            {/* 방금 나온 공 */}
            {ejectedBall ? (
              <span
                key={ejectedBall.tick}
                className="animate-lotto-eject absolute left-1/2 flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-extrabold"
                style={{
                  top: 'calc(100% - 18px)',
                  zIndex: 3,
                  background: ejectedBall.background,
                  color: ejectedBall.color,
                  boxShadow:
                    '0 3px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.65)',
                }}
                aria-hidden
              >
                {ejectedBall.text}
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
