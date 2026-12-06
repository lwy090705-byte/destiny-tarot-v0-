/**
 * 『이번 주 행운번호』 방송 스튜디오 장식 — 황금 왕관, 월계관, 리본 배너.
 * 모두 CSS/SVG라 이미지 로딩 없이 가볍게 쓸 수 있습니다.
 */

interface OrnamentProps {
  className?: string
}

/** 황금 왕관 (보석 3개 + 진주 테두리) */
export function GoldCrown({ className }: OrnamentProps) {
  return (
    <svg
      viewBox="0 0 140 92"
      className={className}
      role="img"
      aria-label="crown"
      style={{ filter: 'drop-shadow(0 6px 14px rgba(251,191,36,0.45))' }}
    >
      <defs>
        <linearGradient id="luckyCrownBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffbe0" />
          <stop offset="26%" stopColor="#fbe08a" />
          <stop offset="58%" stopColor="#e3b23c" />
          <stop offset="100%" stopColor="#a97c12" />
        </linearGradient>
        <linearGradient id="luckyCrownBand" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a97c12" />
          <stop offset="30%" stopColor="#f7dd8b" />
          <stop offset="52%" stopColor="#fff6cf" />
          <stop offset="78%" stopColor="#e0b53c" />
          <stop offset="100%" stopColor="#8d6408" />
        </linearGradient>
        <radialGradient id="luckyGemRed" cx="36%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffb3c1" />
          <stop offset="45%" stopColor="#ef2f5b" />
          <stop offset="100%" stopColor="#7c0a24" />
        </radialGradient>
        <radialGradient id="luckyGemBlue" cx="36%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#d8f0ff" />
          <stop offset="45%" stopColor="#3f8cff" />
          <stop offset="100%" stopColor="#0c2a72" />
        </radialGradient>
        <radialGradient id="luckyPearl" cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f4ead1" />
          <stop offset="100%" stopColor="#c9b894" />
        </radialGradient>
      </defs>

      {/* 왕관 몸체 — 뾰족한 세 봉우리 */}
      <path
        d="M14 74 L8 22 L40 48 L70 10 L100 48 L132 22 L126 74 Z"
        fill="url(#luckyCrownBody)"
        stroke="#8a5f00"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* 봉우리 하이라이트 */}
      <path d="M70 14 L96 50 L44 50 Z" fill="rgba(255,255,255,0.22)" />
      {/* 하단 밴드 */}
      <rect x="12" y="66" width="116" height="15" rx="6" fill="url(#luckyCrownBand)" stroke="#8a5f00" strokeWidth="1.4" />
      <rect x="14" y="68" width="112" height="4" rx="2" fill="rgba(255,255,255,0.45)" />
      {/* 보석 */}
      <circle cx="70" cy="72" r="5.6" fill="url(#luckyGemRed)" stroke="#7c0a24" strokeWidth="0.8" />
      <circle cx="40" cy="73" r="3.4" fill="url(#luckyGemBlue)" stroke="#0c2a72" strokeWidth="0.6" />
      <circle cx="100" cy="73" r="3.4" fill="url(#luckyGemBlue)" stroke="#0c2a72" strokeWidth="0.6" />
      {/* 봉우리 끝 진주 */}
      <circle cx="70" cy="10" r="4.4" fill="url(#luckyPearl)" stroke="#b0a48b" strokeWidth="0.6" />
      <circle cx="8" cy="22" r="3.4" fill="url(#luckyPearl)" stroke="#b0a48b" strokeWidth="0.6" />
      <circle cx="132" cy="22" r="3.4" fill="url(#luckyPearl)" stroke="#b0a48b" strokeWidth="0.6" />
    </svg>
  )
}

/** 잎 하나 — 뾰족한 월계수 잎 (로컬 좌표: 밑동 0,0 → 끝 26,0) */
const LEAF_PATH = 'M0 0 C 7 -8.5, 18 -7.5, 26 0 C 18 7.5, 7 8.5, 0 0 Z'

/**
 * 줄기를 따라 번갈아 달리는 잎들.
 * 한 마디에 양쪽 잎을 다 붙이면 이삭처럼 보여서, 바깥/안쪽 잎을 번갈아 배치한다.
 */
const BRANCH_LEAVES: { x: number; y: number; angle: number; scale: number }[] = [
  { x: 60, y: 143, angle: -66, scale: 1.0 },
  { x: 70, y: 131, angle: -34, scale: 1.05 },
  { x: 79, y: 117, angle: -60, scale: 1.12 },
  { x: 87, y: 102, angle: -28, scale: 1.16 },
  { x: 93, y: 86, angle: -54, scale: 1.2 },
  { x: 97, y: 69, angle: -22, scale: 1.18 },
  { x: 99, y: 52, angle: -46, scale: 1.12 },
  { x: 99, y: 35, angle: -16, scale: 1.02 },
  { x: 96, y: 20, angle: -38, scale: 0.9 },
]

/** 한쪽 월계관 가지 (왼쪽/오른쪽). 오른쪽은 scaleX(-1)로 뒤집어 대칭으로 쓴다. */
export function LaurelBranch({ className, side = 'left' }: OrnamentProps & { side?: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 120 152"
      className={className}
      aria-hidden
      style={{
        transform: side === 'right' ? 'scaleX(-1)' : undefined,
        filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.35))',
      }}
    >
      <defs>
        <linearGradient id={`luckyLaurel-${side}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#8d6408" />
          <stop offset="34%" stopColor="#dcae35" />
          <stop offset="68%" stopColor="#f7dd8b" />
          <stop offset="100%" stopColor="#fff6cf" />
        </linearGradient>
      </defs>
      {/* 줄기 */}
      <path
        d="M58 148 C 96 126, 110 82, 97 12"
        fill="none"
        stroke={`url(#luckyLaurel-${side})`}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.9"
      />
      {BRANCH_LEAVES.map((leaf, index) => (
        <g key={index} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle}) scale(${leaf.scale})`}>
          <path d={LEAF_PATH} fill={`url(#luckyLaurel-${side})`} opacity={0.95} />
          <path d="M4 0 L22 0" stroke="rgba(255,255,255,0.45)" strokeWidth="0.7" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  )
}

/** 황금 리본 배너 — 가운데 천 + 양쪽 꼬리 */
export function RibbonBanner({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto mt-1 flex w-full items-center justify-center">
      {/* 왼쪽 꼬리 */}
      <span
        aria-hidden
        className="absolute left-0 top-1/2 h-[26px] w-[34px] -translate-y-1/2"
        style={{
          background: 'linear-gradient(180deg, #d9b04a 0%, #a97c12 55%, #7d5806 100%)',
          clipPath: 'polygon(0 0, 100% 14%, 100% 86%, 0 100%, 22% 50%)',
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.45))',
        }}
      />
      {/* 오른쪽 꼬리 */}
      <span
        aria-hidden
        className="absolute right-0 top-1/2 h-[26px] w-[34px] -translate-y-1/2"
        style={{
          background: 'linear-gradient(180deg, #d9b04a 0%, #a97c12 55%, #7d5806 100%)',
          clipPath: 'polygon(100% 0, 0 14%, 0 86%, 100% 100%, 78% 50%)',
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.45))',
        }}
      />
      {/* 리본 천 */}
      <div
        className="relative z-10 mx-6 flex-1 px-3 py-[7px]"
        style={{
          background:
            'linear-gradient(180deg, #fff3c0 0%, #f6d365 26%, #dcae35 58%, #b98a16 82%, #8f670a 100%)',
          clipPath: 'polygon(0 16%, 4% 0, 96% 0, 100% 16%, 97% 50%, 100% 84%, 96% 100%, 4% 100%, 0 84%, 3% 50%)',
          boxShadow: '0 6px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.8)',
        }}
      >
        <p
          className="truncate text-center text-[11px] font-extrabold tracking-[0.02em]"
          style={{ color: '#3a2402', textShadow: '0 1px 0 rgba(255,255,255,0.55)' }}
        >
          {children}
        </p>
      </div>
    </div>
  )
}
