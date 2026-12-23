/**
 * CosmicBackground — 럭셔리 다크 글래스 테마 배경.
 *
 * 딥 사파이어·미드나잇 인디고 밤하늘 + 은은한 별빛 + 상단 중앙의 황금 천궁도(Zodiac) 링
 * + 우상단의 빛나는 보름달 + 하단 산 실루엣과 황금 달빛이 비치는 호수.
 *
 * 외부 이미지 API 없이 순수 CSS 그라데이션과 SVG만 사용한다.
 * 별 위치는 고정 시드로 생성해 서버/클라이언트 렌더 결과가 동일하다(하이드레이션 안전).
 * 장식 요소이므로 aria-hidden + pointer-events-none.
 */

import type { CSSProperties } from 'react'

type Star = {
  x: number
  y: number
  r: number
  o: number
  dur: number
  delay: number
}

/**
 * 고정 시드 LCG — 렌더마다 같은 별자리를 만든다(하이드레이션 안전).
 * 180개를 가로 3구간(좌 여백 0~28% · 가운데 28~72% · 우 여백 72~100%) × 6열 × 10행
 * 격자에 한 칸에 하나씩 지터(±)와 함께 배치해 뭉침 없이 고르게 퍼지고,
 * 넓은 화면의 좌우 여백에도 별이 넉넉히 보인다.
 */
function makeStars(seed: number): Star[] {
  let s = seed
  const next = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
  const BANDS: ReadonlyArray<readonly [number, number]> = [
    [0, 28],
    [28, 72],
    [72, 100],
  ]
  const COLS = 6
  const ROWS = 10
  const stars: Star[] = []
  for (const [x0, x1] of BANDS) {
    const colW = (x1 - x0) / COLS
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const x = x0 + (col + 0.12 + next() * 0.76) * colW
        const y = (row + 0.12 + next() * 0.76) * (100 / ROWS)
        stars.push({
          x: Number(x.toFixed(3)),
          y: Number(y.toFixed(3)),
          // 크기·투명도 대비를 살짝 올려 반짝임이 자연스럽게 눈에 들어오게
          r: Number((next() * 1.35 + 0.4).toFixed(2)), // 0.40~1.75px
          o: Number((next() * 0.55 + 0.42).toFixed(2)), // 0.42~0.97
          // 주기를 고르게 흩어(2.6~7.4초) 별들이 한꺼번에 반짝이지 않게
          dur: Number((next() * 4.8 + 2.6).toFixed(2)),
          delay: Number((next() * 8).toFixed(2)),
        })
      }
    }
  }
  return stars
}

const STARS = makeStars(20261204) // 180개 (3구간 × 6열 × 10행)

/**
 * 밝은 별 16개에만 십자 광채를 붙인다(고정 인덱스 → 하이드레이션 안전).
 * 좌우 여백(0~28%·72~100%)에 12개(왼쪽 6·오른쪽 6), 가운데 4개.
 * 팔 길이는 별 크기에 따라 13~22px, pulse 주기는 3.8~6.6초로 고르게 흩는다.
 */
const SPARKLE_STAR_INDICES = [2, 17, 19, 33, 43, 47, 77, 78, 103, 107, 132, 136, 145, 154, 156, 165]
const SPARKLE_PULSE_DURS = [4.2, 5.6, 3.8, 6.4, 4.9, 5.9, 4.4, 6.6, 5.1, 3.9, 6.1, 4.6, 5.4, 4.0, 6.3, 4.8]
const SPARKLE_STARS = SPARKLE_STAR_INDICES.map((idx, order) => {
  const star = STARS[idx]
  return {
    ...star,
    arm: Number((13 + ((star.r - 0.4) / 1.35) * 9).toFixed(1)),
    sparkleDur: SPARKLE_PULSE_DURS[order],
    sparkleDelay: Number((order * 0.42).toFixed(2)),
  }
})

type ShootingStar = {
  left: number
  top: number
  dx: string
  dy: string
  angle: string
  cycle: string
  delay: string
  length: string
  thickness: string
  peak: number
}

/** 잔잔한 별똥별 6개 — 순수 CSS transform/opacity, 대부분 대기하고 짧게 스친다. */
const SHOOTING_STARS: ShootingStar[] = [
  // 왼쪽 위 → 오른쪽 아래 (완만한 각도)
  { left: 4, top: 7, dx: '30vw', dy: '12vw', angle: '21.8deg', cycle: '8.4s', delay: '2.2s', length: 'clamp(84px, 13vw, 150px)', thickness: '1.5px', peak: 0.82 },
  // 오른쪽 위 → 왼쪽 아래
  { left: 88, top: 5, dx: '-30vw', dy: '12vw', angle: '158.2deg', cycle: '9.6s', delay: '3.3s', length: 'clamp(78px, 12vw, 138px)', thickness: '1.4px', peak: 0.78 },
  // 오른쪽 상단 안쪽 → 왼쪽 아래
  { left: 79, top: 15, dx: '-26vw', dy: '12vw', angle: '155.2deg', cycle: '6.8s', delay: '4.8s', length: 'clamp(68px, 10vw, 116px)', thickness: '1.3px', peak: 0.72 },
  // 왼쪽 상단 안쪽 → 오른쪽 아래
  { left: 17, top: 12, dx: '24vw', dy: '13vw', angle: '28.4deg', cycle: '7.6s', delay: '1.3s', length: 'clamp(72px, 11vw, 122px)', thickness: '1.3px', peak: 0.74 },
  // 오른쪽 중상단 → 왼쪽 아래
  { left: 86, top: 22, dx: '-22vw', dy: '11vw', angle: '153.4deg', cycle: '10.4s', delay: '9.5s', length: 'clamp(64px, 9vw, 104px)', thickness: '1.2px', peak: 0.68 },
  // 왼쪽 중상단 → 오른쪽 아래
  { left: 8, top: 20, dx: '27vw', dy: '12vw', angle: '24deg', cycle: '9.2s', delay: '7.9s', length: 'clamp(70px, 10vw, 114px)', thickness: '1.2px', peak: 0.7 },
]

const ZODIAC_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓']

function ZodiacRing() {
  const size = 420
  const c = size / 2
  const rOuter = 196
  const rInner = 168
  const rDashed = 132
  const rGlyph = 182

  return (
    <div
      className="absolute left-1/2 -translate-x-1/2"
      style={{ top: 54, width: size, height: size, opacity: 0.34 }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} width="100%" height="100%" fill="none">
        <defs>
          <linearGradient id="luxZodiacGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f7e7a8" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#d4af37" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#8a6a22" stopOpacity="0.5" />
          </linearGradient>
          <radialGradient id="luxZodiacGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2a3a86" stopOpacity="0.35" />
            <stop offset="60%" stopColor="#101a4f" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#04081e" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={c} cy={c} r={rOuter + 12} fill="url(#luxZodiacGlow)" />
        <circle cx={c} cy={c} r={rOuter} stroke="url(#luxZodiacGold)" strokeWidth="1" />
        <circle cx={c} cy={c} r={rInner} stroke="url(#luxZodiacGold)" strokeWidth="0.7" />
        <circle
          cx={c}
          cy={c}
          r={rDashed}
          stroke="url(#luxZodiacGold)"
          strokeWidth="0.6"
          strokeDasharray="2 7"
        />

        {/* 12궁 눈금 + 기호 */}
        {ZODIAC_GLYPHS.map((glyph, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2
          const x1 = c + Math.cos(a) * rInner
          const y1 = c + Math.sin(a) * rInner
          const x2 = c + Math.cos(a) * rOuter
          const y2 = c + Math.sin(a) * rOuter
          const gx = c + Math.cos(a) * rGlyph
          const gy = c + Math.sin(a) * rGlyph
          return (
            <g key={glyph}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="url(#luxZodiacGold)" strokeWidth="0.7" />
              <text
                x={gx}
                y={gy}
                fill="#e8c86a"
                fillOpacity="0.85"
                fontSize="13"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {glyph}
              </text>
            </g>
          )
        })}

        {/* 내부 별자리 결선 (은은한 황금 실선) */}
        <g stroke="#d4af37" strokeOpacity="0.4" strokeWidth="0.6">
          <line x1={c - 70} y1={c + 10} x2={c - 24} y2={c - 40} />
          <line x1={c - 24} y1={c - 40} x2={c + 34} y2={c - 18} />
          <line x1={c + 34} y1={c - 18} x2={c + 62} y2={c + 44} />
          <line x1={c + 62} y1={c + 44} x2={c + 6} y2={c + 66} />
          <line x1={c + 6} y1={c + 66} x2={c - 70} y2={c + 10} />
        </g>
        <g fill="#f7e7a8" fillOpacity="0.75">
          <circle cx={c - 70} cy={c + 10} r="1.8" />
          <circle cx={c - 24} cy={c - 40} r="2.2" />
          <circle cx={c + 34} cy={c - 18} r="1.6" />
          <circle cx={c + 62} cy={c + 44} r="1.9" />
          <circle cx={c + 6} cy={c + 66} r="1.5" />
        </g>
      </svg>
    </div>
  )
}

function FullMoon() {
  return (
    <div
      className="absolute"
      style={{
        top: 52,
        right: 'max(0px, calc(50% - 262px))',
        width: 'clamp(70px, 20vw, 104px)',
        height: 'clamp(70px, 20vw, 104px)',
      }}
    >
      {/* 달무리 */}
      <div
        className="lux-halo absolute -inset-[55%] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(247,231,168,0.30) 0%, rgba(212,175,55,0.14) 34%, rgba(212,175,55,0.04) 58%, transparent 74%)',
        }}
      />
      {/* 달 표면 */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            'radial-gradient(circle at 34% 28%, #fffdf4 0%, #fbf3cf 30%, #efdca0 58%, #d9c07a 82%, #bfa25c 100%)',
          boxShadow:
            '0 0 26px rgba(247,231,168,0.45), 0 0 60px rgba(212,175,55,0.25), inset -5px -7px 14px rgba(140,110,45,0.35)',
          opacity: 0.85,
        }}
      />
      {/* 크레이터 */}
      <div className="absolute inset-0 overflow-hidden rounded-full" style={{ opacity: 0.35 }}>
        <span
          className="absolute rounded-full"
          style={{ width: '22%', height: '22%', left: '22%', top: '30%', background: 'rgba(158,128,58,0.5)', filter: 'blur(1.5px)' }}
        />
        <span
          className="absolute rounded-full"
          style={{ width: '15%', height: '15%', left: '54%', top: '52%', background: 'rgba(158,128,58,0.45)', filter: 'blur(1.5px)' }}
        />
        <span
          className="absolute rounded-full"
          style={{ width: '10%', height: '10%', left: '40%', top: '70%', background: 'rgba(158,128,58,0.4)', filter: 'blur(1.5px)' }}
        />
      </div>
    </div>
  )
}

export function CosmicBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ isolation: 'isolate', transform: 'translateZ(0)' }}
    >
      {/* 밤하늘 기본 그라데이션 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(125% 85% at 50% -18%, #1b2a6b 0%, #121c55 26%, #0b1244 48%, #070d2c 74%, #04081e 100%)',
        }}
      />

      {/* 은은한 성운 */}
      <div
        className="absolute"
        style={{
          top: '-10%',
          left: '-20%',
          width: '80%',
          height: '55%',
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(90,60,180,0.20) 0%, rgba(60,40,140,0.08) 45%, transparent 72%)',
          filter: 'blur(6px)',
        }}
      />
      <div
        className="absolute"
        style={{
          top: '18%',
          right: '-25%',
          width: '75%',
          height: '50%',
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(40,80,190,0.18) 0%, rgba(20,50,140,0.07) 48%, transparent 75%)',
          filter: 'blur(8px)',
        }}
      />

      {/* 별빛 (고정 시드 → 하이드레이션 안전) */}
      {STARS.map((s, i) => (
        <span
          key={i}
          className="lux-star absolute rounded-full"
          style={
            {
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.r * 2,
              height: s.r * 2,
              background:
                s.r > 1.25
                  ? 'radial-gradient(circle, #ffffff 0%, rgba(255,250,236,0.6) 55%, transparent 100%)'
                  : '#ffffff',
              boxShadow: s.r > 1.0 ? `0 0 ${s.r * 3}px rgba(255,255,255,${Math.min(0.72, s.o * 0.68)})` : 'none',
              animationName: i % 3 === 1 ? 'luxTwinkleB' : undefined,
              animationDuration: `${s.dur}s`,
              animationDelay: `${s.delay}s`,
              '--lux-star-min': String(Math.max(0.1, s.o * 0.26)),
              '--lux-star-max': String(Math.min(1, s.o * 1.12)),
            } as CSSProperties
          }
        />
      ))}

      {/* 밝은 별 16개: 십자 광채 — 은은하게 깜빡임 */}
      {SPARKLE_STARS.map((s) => (
        <span
          key={`sparkle-${s.x}-${s.y}`}
          className="lux-sparkle"
          style={
            {
              left: `calc(${s.x}% + ${s.r}px)`,
              top: `calc(${s.y}% + ${s.r}px)`,
              width: s.arm,
              height: s.arm,
              '--lux-sparkle-arm': `${s.arm}px`,
              animationDuration: `${s.sparkleDur}s`,
              animationDelay: `${s.sparkleDelay}s`,
            } as CSSProperties
          }
        />
      ))}

      {/* 잔잔한 별똥별 6개 — 순수 CSS 애니메이션 */}
      {SHOOTING_STARS.map((m, i) => (
        <span
          key={`shoot-${i}`}
          className="lux-shoot"
          style={
            {
              left: `${m.left}%`,
              top: `${m.top}%`,
              width: m.length,
              height: m.thickness,
              '--lux-shoot-dx': m.dx,
              '--lux-shoot-dy': m.dy,
              '--lux-shoot-angle': m.angle,
              '--lux-shoot-peak': String(m.peak),
              animationDuration: m.cycle,
              animationDelay: m.delay,
            } as CSSProperties
          }
        />
      ))}

      {/* 천궁도 링 + 보름달 */}
      <ZodiacRing />
      <FullMoon />

      {/* 별자리 결선 (배경 아주 옅게) */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ opacity: 0.14 }}
      >
        <g stroke="#d4af37" strokeWidth="0.08">
          <line x1="8" y1="16" x2="16" y2="24" />
          <line x1="16" y1="24" x2="13" y2="34" />
          <line x1="16" y1="24" x2="27" y2="21" />
          <line x1="78" y1="62" x2="85" y2="70" />
          <line x1="85" y1="70" x2="81" y2="80" />
          <line x1="85" y1="70" x2="94" y2="67" />
          <line x1="88" y1="34" x2="93" y2="41" />
          <line x1="93" y1="41" x2="97" y2="37" />
        </g>
      </svg>

      {/* 하단: 산 실루엣 + 달빛 호수 */}
      <div className="absolute inset-x-0 bottom-0" style={{ height: 210 }}>
        {/* 달빛 번짐 */}
        <div
          className="absolute inset-x-0 bottom-0"
          style={{
            height: 150,
            background:
              'radial-gradient(60% 70% at 72% 100%, rgba(247,231,168,0.16) 0%, rgba(212,175,55,0.06) 42%, transparent 72%)',
          }}
        />

        {/* 먼 산맥 */}
        <svg
          className="absolute inset-x-0 w-full"
          style={{ bottom: 74, height: 116 }}
          viewBox="0 0 400 120"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="luxFarRange" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1a2559" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#0a1136" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path
            d="M0 96 L28 70 L46 84 L74 50 L96 74 L118 62 L146 86 L176 54 L204 78 L232 46 L258 72 L286 58 L314 84 L344 62 L372 82 L400 66 L400 120 L0 120 Z"
            fill="url(#luxFarRange)"
          />
          <path
            d="M0 96 L28 70 L46 84 L74 50 L96 74 L118 62 L146 86 L176 54 L204 78 L232 46 L258 72 L286 58 L314 84 L344 62 L372 82 L400 66"
            fill="none"
            stroke="#d4af37"
            strokeOpacity="0.22"
            strokeWidth="0.6"
          />
        </svg>

        {/* 가까운 산맥 */}
        <svg
          className="absolute inset-x-0 w-full"
          style={{ bottom: 62, height: 96 }}
          viewBox="0 0 400 96"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="luxNearRange" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0a1237" stopOpacity="1" />
              <stop offset="100%" stopColor="#04081e" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path
            d="M0 78 L22 62 L40 72 L64 44 L88 66 L112 56 L140 74 L164 42 L196 68 L222 52 L250 70 L278 50 L306 72 L334 60 L362 74 L400 56 L400 96 L0 96 Z"
            fill="url(#luxNearRange)"
          />
        </svg>

        {/* 호수 */}
        <div
          className="absolute inset-x-0 bottom-0"
          style={{
            height: 78,
            background:
              'linear-gradient(180deg, rgba(14,24,68,0.55) 0%, rgba(10,18,54,0.82) 42%, rgba(4,8,30,0.95) 100%)',
            borderTop: '1px solid rgba(212,175,55,0.16)',
          }}
        >
          {/* 달빛이 비치는 물길 */}
          <div
            className="absolute left-1/2 top-0 -translate-x-1/2"
            style={{
              width: '38%',
              height: '100%',
              background:
                'linear-gradient(180deg, rgba(247,231,168,0.30) 0%, rgba(212,175,55,0.12) 38%, rgba(212,175,55,0.03) 70%, transparent 100%)',
              filter: 'blur(3px)',
            }}
          />
          {/* 잔물결 */}
          {[0.22, 0.42, 0.6, 0.78].map((top, i) => (
            <span
              key={top}
              className="absolute left-1/2 -translate-x-1/2 rounded-full"
              style={{
                top: `${top * 100}%`,
                width: `${54 - i * 8}%`,
                height: 1.5,
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(247,231,168,0.55) 50%, transparent 100%)',
                animation: `luxWaterShimmer ${6 + i * 1.6}s ease-in-out infinite`,
                animationDelay: `${i * 0.8}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
