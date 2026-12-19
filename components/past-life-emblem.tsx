'use client'

/**
 * 📜 전생 리포트 — 24종 아르카나 엠블럼 (SVG)
 * 다크 네이비 + 골드 라인 아트. 각 유형(PL01~PL24)의 전생 상징을 한 점의 메달리온에 담는다.
 * 공통 프레임(이중 원 · 눈금 · 별가루) 위에 유형별 모티프를 얹는다.
 */

import type { ReactNode } from 'react'

const GOLD = '#f7e7a8'
const GOLD_SOFT = 'rgba(247,231,168,0.55)'
const FILL = 'rgba(247,215,116,0.16)'

function Spark({ x, y, r = 1.6, o = 0.9 }: { x: number; y: number; r?: number; o?: number }) {
  return <circle cx={x} cy={y} r={r} fill={GOLD} opacity={o} />
}

function Star4({ x, y, s = 4, o = 0.95 }: { x: number; y: number; s?: number; o?: number }) {
  return (
    <path
      d={`M ${x} ${y - s} L ${x + s * 0.28} ${y - s * 0.28} L ${x + s} ${y} L ${x + s * 0.28} ${y + s * 0.28} L ${x} ${y + s} L ${x - s * 0.28} ${y + s * 0.28} L ${x - s} ${y} L ${x - s * 0.28} ${y - s * 0.28} Z`}
      fill={GOLD}
      opacity={o}
    />
  )
}

/** 유형별 모티프 — 200×200 좌표계, 중심 (100,100), 반경 58 안쪽 */
const MOTIFS: Record<string, ReactNode> = {
  // PL01 별을 읽는 실크로드 항해사 — 돛단배 · 별자리 · 초승달
  PL01: (
    <g>
      <path d="M66 112 L134 112 L122 130 L78 130 Z" fill={FILL} />
      <path d="M100 42 L100 112" />
      <path d="M100 46 L122 52 L100 62 Z" fill={GOLD} stroke="none" />
      <path d="M97 64 L72 108 L97 108 Z" fill={FILL} />
      <path d="M103 64 L128 108 L103 108 Z" fill={FILL} />
      <path d="M64 138 q9 6 18 0 t18 0 t18 0 t18 0" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <path d="M56 76 a9 9 0 1 0 9 -13 a7.5 7.5 0 1 1 -9 13 z" fill={GOLD} stroke="none" opacity={0.9} />
      <Spark x={140} y={62} r={1.4} />
      <Spark x={60} y={106} r={1.2} />
      <Star4 x={138} y={88} s={2.4} o={0.7} />
    </g>
  ),
  // PL02 대초원을 잇는 대상단 길잡이 — 나침반 별 · 길
  PL02: (
    <g>
      <circle cx={100} cy={92} r={26} fill={FILL} />
      <path d="M100 58 L108 84 L134 92 L108 100 L100 126 L92 100 L66 92 L92 84 Z" fill={FILL} />
      <path d="M100 70 L100 114 M78 92 L122 92" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <circle cx={100} cy={92} r={4} fill={GOLD} stroke="none" />
      <path d="M74 138 q14 -8 26 0 t26 0" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <path d="M66 148 q17 -8 34 0 t34 0" stroke={GOLD_SOFT} strokeWidth={1.4} opacity={0.7} />
      <Spark x={138} y={64} r={1.4} />
    </g>
  ),
  // PL03 폐허를 되살린 정원 설계자 — 아치 · 새싹
  PL03: (
    <g>
      <path d="M70 132 L70 86 a30 30 0 0 1 60 0 L130 132" fill={FILL} />
      <path d="M80 132 L80 88 a20 20 0 0 1 40 0 L120 132" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <path d="M100 128 L100 104" />
      <path d="M100 112 q-12 -4 -14 -16 q12 2 14 16 z" fill={FILL} />
      <path d="M100 118 q12 -4 14 -16 q-12 2 -14 16 z" fill={FILL} />
      <path d="M62 132 L138 132" strokeWidth={2.4} />
      <Spark x={100} y={62} r={1.4} />
      <Spark x={140} y={104} r={1.2} />
    </g>
  ),
  // PL04 도자기 가마의 도공 — 항아리 · 불꽃
  PL04: (
    <g>
      <path d="M100 66 q-8 8 -4 16 q3 6 4 10 q1 -4 4 -10 q4 -8 -4 -16 z" fill={GOLD} stroke="none" opacity={0.9} />
      <path d="M84 92 L116 92 L112 104 q2 12 -4 20 q-8 8 -8 8 q0 0 -8 -8 q-6 -8 -4 -20 z" fill={FILL} />
      <path d="M82 104 q18 4 36 0" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <path d="M86 118 q14 4 28 0" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <path d="M74 138 L126 138 M80 144 L120 144" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <Spark x={128} y={72} r={1.4} />
      <Spark x={70} y={84} r={1.2} />
    </g>
  ),
  // PL05 밤길을 달린 밀서 전령 — 두루마리 밀서 · 초승달
  PL05: (
    <g>
      <rect x={70} y={78} width={60} height={42} rx={5} fill={FILL} />
      <path d="M72 82 L100 102 L128 82" stroke={GOLD} />
      <circle cx={100} cy={106} r={7} fill="rgba(247,215,116,0.3)" />
      <path d="M100 102 L100 110" strokeWidth={1.6} />
      <path d="M66 60 a8 8 0 1 0 8 -12 a6.4 6.4 0 1 1 -8 12 z" fill={GOLD} stroke="none" opacity={0.85} />
      <path d="M62 132 q10 -6 20 0 t20 0 t20 0" stroke={GOLD_SOFT} strokeWidth={1.4} opacity={0.75} />
      <Spark x={132} y={64} r={1.4} />
      <Spark x={116} y={54} r={1} />
    </g>
  ),
  // PL06 흑철을 벼린 대장장이 — 모루 · 망치
  PL06: (
    <g>
      <path d="M66 102 L134 102 L126 112 L106 112 L106 120 L114 130 L86 130 L94 120 L94 112 L74 112 Z" fill={FILL} />
      <path d="M110 62 L134 86" strokeWidth={2.6} />
      <rect x={102} y={54} width={16} height={12} rx={2} fill={FILL} transform="rotate(45 110 60)" />
      <path d="M72 74 L92 94" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <path d="M78 68 q8 -10 18 -4" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <Star4 x={74} y={64} s={2.6} o={0.8} />
    </g>
  ),
  // PL07 사막에 우물을 판 물지기 — 우물 · 물결
  PL07: (
    <g>
      <path d="M70 92 L130 92 L124 126 L76 126 Z" fill={FILL} />
      <path d="M64 92 L100 66 L136 92" />
      <path d="M100 66 L100 52" strokeWidth={1.8} />
      <path d="M80 104 q7 4 14 0 t14 0 t14 0" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <path d="M80 114 q7 4 14 0 t14 0 t14 0" stroke={GOLD_SOFT} strokeWidth={1.6} opacity={0.75} />
      <path d="M100 44 q-4 6 0 10 q4 -4 0 -10 z" fill={GOLD} stroke="none" />
      <Spark x={138} y={76} r={1.3} />
      <Star4 x={62} y={116} s={2.2} o={0.65} />
    </g>
  ),
  // PL08 왕실 장서의 수호자 — 펼친 책 · 왕관
  PL08: (
    <g>
      <path d="M66 92 q16 -8 34 -2 q18 -6 34 2 L134 128 q-16 -6 -34 2 q-18 -8 -34 -2 Z" fill={FILL} />
      <path d="M100 90 L100 130" strokeWidth={1.8} />
      <path d="M80 72 L84 56 L92 66 L100 52 L108 66 L116 56 L120 72 Z" fill={FILL} />
      <path d="M78 76 L122 76" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <Spark x={136} y={82} r={1.3} />
      <Spark x={64} y={82} r={1.2} />
    </g>
  ),
  // PL09 열두 현을 울린 궁정 악사 — 하프 12현
  PL09: (
    <g>
      <path d="M72 126 L72 76 q10 -20 34 -20 q22 0 22 22 L128 126" fill={FILL} />
      <path d="M84 126 L84 78 M92 124 L92 66 M100 122 L100 60 M108 122 L108 62 M116 124 L116 70 M122 126 L122 82" stroke={GOLD_SOFT} strokeWidth={1.2} />
      <path d="M72 126 L128 126" strokeWidth={2.4} />
      <Star4 x={134} y={58} s={2.6} o={0.8} />
      <Spark x={62} y={72} r={1.2} />
    </g>
  ),
  // PL10 단청을 그린 사원 화공 — 연꽃 만다라 · 붓
  PL10: (
    <g>
      <path d="M100 96 q-12 -12 -6 -26 q10 8 6 26 z" fill={FILL} />
      <path d="M100 96 q12 -12 6 -26 q-10 8 -6 26 z" fill={FILL} />
      <path d="M100 98 q-20 -2 -26 -14 q16 -2 26 14 z" fill={FILL} />
      <path d="M100 98 q20 -2 26 -14 q-16 -2 -26 14 z" fill={FILL} />
      <path d="M100 98 q-16 8 -30 4 q10 -12 30 -4 z" fill={FILL} />
      <path d="M100 98 q16 8 30 4 q-10 -12 -30 -4 z" fill={FILL} />
      <circle cx={100} cy={100} r={5} fill={GOLD} stroke="none" />
      <path d="M100 108 L100 136" stroke={GOLD_SOFT} strokeWidth={1.8} />
      <path d="M100 136 q-6 2 -6 6 q6 0 6 -6 z" fill={GOLD} stroke="none" />
      <Spark x={136} y={64} r={1.3} />
      <Spark x={62} y={100} r={1.2} />
    </g>
  ),
  // PL11 역병을 막아선 방역 의사 — 방패 · 약초
  PL11: (
    <g>
      <path d="M100 58 L128 68 L128 98 q0 22 -28 34 q-28 -12 -28 -34 L72 68 Z" fill={FILL} />
      <path d="M100 76 L100 112 M86 90 L114 90" strokeWidth={3.2} />
      <path d="M100 116 q-10 -4 -12 -14 q10 2 12 14 z" fill={GOLD} stroke="none" opacity={0.8} />
      <Spark x={138} y={76} r={1.3} />
      <Star4 x={62} y={108} s={2.2} o={0.65} />
    </g>
  ),
  // PL12 구름을 읽은 기상 관측관 — 구름 · 태양 · 빗줄기
  PL12: (
    <g>
      <path d="M70 100 a12 12 0 0 1 12 -14 a16 16 0 0 1 30 2 a11 11 0 0 1 10 12 z" fill={FILL} />
      <circle cx={114} cy={70} r={10} fill="rgba(247,215,116,0.22)" />
      <path d="M114 52 L114 56 M114 84 L114 88 M96 70 L100 70 M128 70 L132 70 M101 57 L104 60 M124 80 L127 83 M127 57 L124 60 M104 80 L101 83" stroke={GOLD_SOFT} strokeWidth={1.5} />
      <path d="M82 112 L78 126 M96 112 L92 126 M110 112 L106 126 M124 112 L120 126" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <Spark x={64} y={70} r={1.2} />
    </g>
  ),
  // PL13 황궁의 비밀 기록관 — 잠긴 서고의 책 · 열쇠 구멍 · 봉인
  PL13: (
    <g>
      <rect x={68} y={64} width={64} height={52} rx={5} fill={FILL} />
      <path d="M68 78 L132 78" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <path d="M100 82 a7 7 0 1 1 0.1 0 M100 89 L100 100" />
      <path d="M92 62 L108 62 L108 68 L92 68 Z" fill={GOLD} stroke="none" opacity={0.55} />
      <path d="M78 66 L78 114 M122 66 L122 114" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <path d="M72 130 q10 -5 20 0 t20 0 t20 0" stroke={GOLD_SOFT} strokeWidth={1.4} opacity={0.7} />
      <Star4 x={140} y={70} s={2.4} o={0.75} />
      <Spark x={60} y={92} r={1.2} />
    </g>
  ),
  // PL14 전장을 누빈 의술승 — 약그릇 · 지팡이 · 연잎
  PL14: (
    <g>
      <path d="M70 100 L130 100 a30 24 0 0 1 -60 0 z" fill={FILL} />
      <path d="M84 100 q16 -12 32 0" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <path d="M100 82 q-8 -4 -8 -14 q10 2 8 14 z" fill={GOLD} stroke="none" opacity={0.85} />
      <path d="M100 82 q8 -4 8 -14 q-10 2 -8 14 z" fill={GOLD} stroke="none" opacity={0.85} />
      <path d="M96 124 L96 136 L104 136 L104 124" stroke={GOLD_SOFT} strokeWidth={1.8} />
      <Spark x={136} y={78} r={1.3} />
      <Spark x={62} y={84} r={1.2} />
    </g>
  ),
  // PL15 폭풍을 길들인 함대 지휘관 — 조타륜 · 파도
  PL15: (
    <g>
      <circle cx={100} cy={90} r={20} fill={FILL} />
      <circle cx={100} cy={90} r={5} fill={GOLD} stroke="none" />
      <path d="M100 62 L100 70 M100 110 L100 118 M72 90 L80 90 M120 90 L128 90 M80 70 L86 76 M114 76 L120 70 M80 110 L86 104 M114 104 L120 110" strokeWidth={2.4} />
      <path d="M66 132 q9 6 18 0 t18 0 t18 0 t18 0" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <path d="M72 142 q8 5 16 0 t16 0 t16 0" stroke={GOLD_SOFT} strokeWidth={1.4} opacity={0.7} />
      <Star4 x={136} y={62} s={2.4} o={0.75} />
    </g>
  ),
  // PL16 산맥을 그린 지도 제작자 — 산맥 · 길
  PL16: (
    <g>
      <path d="M64 122 L88 78 L102 100 L116 70 L140 122 Z" fill={FILL} />
      <path d="M88 78 L96 98 L88 104 L80 96 Z" fill="rgba(247,215,116,0.30)" stroke="none" />
      <path d="M116 70 L122 86 L116 90 L110 84 Z" fill="rgba(247,215,116,0.30)" stroke="none" />
      <path d="M72 132 q14 -8 28 0 t30 0" stroke={GOLD_SOFT} strokeWidth={1.4} strokeDasharray="3 4" />
      <Spark x={70} y={70} r={1.3} />
      <Star4 x={136} y={62} s={2.2} o={0.7} />
    </g>
  ),
  // PL17 세상을 떠돈 이야기꾼 — 깃펜 · 말풍선 별
  PL17: (
    <g>
      <path d="M72 122 q22 -44 54 -58 q-8 34 -36 52 q-8 6 -18 6 z" fill={FILL} />
      <path d="M72 122 L118 72" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <path d="M98 98 L92 112 M106 90 L102 104 M114 82 L110 96" stroke={GOLD_SOFT} strokeWidth={1.2} />
      <path d="M64 134 q14 6 30 0" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <Star4 x={130} y={116} s={3.2} o={0.85} />
      <Spark x={62} y={70} r={1.3} />
      <Spark x={140} y={60} r={1.1} />
    </g>
  ),
  // PL18 고대 도시의 법관 — 정의의 저울
  PL18: (
    <g>
      <path d="M100 62 L100 128" strokeWidth={2.2} />
      <path d="M68 76 L132 76" strokeWidth={2.2} />
      <path d="M78 128 L122 128" strokeWidth={2.2} />
      <path d="M68 76 L56 104 L80 104 Z" fill={FILL} />
      <path d="M132 76 L120 104 L144 104 Z" fill={FILL} />
      <path d="M56 104 q12 8 24 0 M120 104 q12 8 24 0" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <circle cx={100} cy={58} r={5} fill={GOLD} stroke="none" />
      <Star4 x={100} y={62} s={2.6} o={0.7} />
    </g>
  ),
  // PL19 잊힌 제단의 사제 — 제단 · 성화
  PL19: (
    <g>
      <path d="M72 108 L128 108 L122 132 L78 132 Z" fill={FILL} />
      <path d="M100 66 q-12 14 -6 26 q4 8 6 12 q2 -4 6 -12 q6 -12 -6 -26 z" fill="rgba(247,215,116,0.30)" />
      <path d="M100 82 q-5 6 -2 12 q2 4 2 6 q0 -2 2 -6 q3 -6 -2 -12 z" fill={GOLD} stroke="none" />
      <path d="M84 116 L116 116" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <Spark x={134} y={80} r={1.3} />
      <Spark x={66} y={92} r={1.2} />
      <Star4 x={128} y={118} s={2.2} o={0.65} />
    </g>
  ),
  // PL20 밤하늘의 점성술사 — 초승달 · 별 · 궤도
  PL20: (
    <g>
      <circle cx={100} cy={96} r={34} fill="none" stroke={GOLD_SOFT} strokeWidth={1.2} strokeDasharray="2 5" />
      <path d="M96 66 a30 30 0 1 0 28 44 a24 24 0 1 1 -28 -44 z" fill={FILL} />
      <Star4 x={112} y={84} s={5} o={0.95} />
      <Spark x={128} y={70} r={1.6} />
      <Spark x={122} y={110} r={1.3} />
      <Spark x={74} y={72} r={1.2} />
    </g>
  ),
  // PL21 성산의 은둔 현자 — 산봉우리 · 해
  PL21: (
    <g>
      <path d="M62 126 L92 68 L108 92 L120 78 L140 126 Z" fill={FILL} />
      <path d="M92 68 L98 84 L92 90 L86 82 Z" fill="rgba(247,215,116,0.30)" stroke="none" />
      <circle cx={120} cy={62} r={11} fill="rgba(247,215,116,0.22)" />
      <path d="M100 126 L100 108 M100 114 q-8 -3 -9 -10 q8 1 9 10 z" fill={GOLD} stroke="none" opacity={0.8} />
      <path d="M74 136 L128 136" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <Spark x={68} y={76} r={1.2} />
    </g>
  ),
  // PL22 왕명으로 하늘을 적은 천문 기록관 — 혼천의 고리 · 별
  PL22: (
    <g>
      <circle cx={100} cy={96} r={30} fill={FILL} />
      <ellipse cx={100} cy={96} rx={30} ry={11} stroke={GOLD_SOFT} strokeWidth={1.6} />
      <ellipse cx={100} cy={96} rx={11} ry={30} stroke={GOLD_SOFT} strokeWidth={1.6} />
      <path d="M100 60 L100 132" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <path d="M76 116 L124 96" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <Star4 x={104} y={92} s={5} o={0.95} />
      <circle cx={100} cy={96} r={4} fill={GOLD} stroke="none" />
      <Spark x={138} y={68} r={1.4} />
      <Spark x={62} y={120} r={1.2} />
    </g>
  ),
  // PL23 잃어버린 왕관을 지킨 맹세의 기사 — 왕관 · 검
  PL23: (
    <g>
      <path d="M100 54 L100 136" strokeWidth={2.6} />
      <path d="M94 128 L106 128 L100 142 Z" fill={FILL} />
      <path d="M92 62 L100 52 L108 62" />
      <path d="M76 78 L84 62 L92 72 L100 56 L108 72 L116 62 L124 78 Z" fill={FILL} />
      <path d="M78 84 L122 84" stroke={GOLD_SOFT} strokeWidth={1.4} />
      <path d="M88 100 L112 100" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <Spark x={138} y={88} r={1.3} />
      <Spark x={62} y={100} r={1.2} />
    </g>
  ),
  // PL24 불을 처음 지폈던 첫 불지기 — 횃불 · 불씨
  PL24: (
    <g>
      <path d="M100 60 q-16 18 -8 34 q5 10 8 14 q3 -4 8 -14 q8 -16 -8 -34 z" fill="rgba(247,215,116,0.28)" />
      <path d="M100 78 q-7 8 -3 16 q2 5 3 8 q1 -3 3 -8 q4 -8 -3 -16 z" fill={GOLD} stroke="none" />
      <path d="M92 112 L108 112 L104 136 L96 136 Z" fill={FILL} />
      <path d="M84 116 L116 116" stroke={GOLD_SOFT} strokeWidth={1.6} />
      <Spark x={126} y={70} r={1.5} />
      <Spark x={132} y={92} r={1.2} />
      <Spark x={72} y={84} r={1.2} />
      <Star4 x={100} y={52} s={2.2} o={0.7} />
    </g>
  ),
}

export function PastLifeEmblem({
  id,
  size = 200,
  className,
  ariaLabel,
}: {
  id: string
  size?: number
  className?: string
  ariaLabel?: string
}) {
  const motif = MOTIFS[id] ?? MOTIFS.PL01
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (i * 15 * Math.PI) / 180
    const r1 = 67
    const r2 = i % 2 === 0 ? 72 : 70
    return (
      <line
        key={i}
        x1={100 + r1 * Math.cos(a)}
        y1={100 + r1 * Math.sin(a)}
        x2={100 + r2 * Math.cos(a)}
        y2={100 + r2 * Math.sin(a)}
        stroke="rgba(247,231,168,0.65)"
        strokeWidth={1.2}
      />
    )
  })
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={`plg-${id}`} cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="rgba(74,47,158,0.85)" />
          <stop offset="58%" stopColor="rgba(16,22,72,0.85)" />
          <stop offset="100%" stopColor="rgba(6,10,38,0.92)" />
        </radialGradient>
        <linearGradient id={`plr-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8dc" />
          <stop offset="40%" stopColor="#e8c86a" />
          <stop offset="100%" stopColor="#a9822b" />
        </linearGradient>
      </defs>
      <circle cx={100} cy={100} r={64} fill={`url(#plg-${id})`} stroke={`url(#plr-${id})`} strokeWidth={2} />
      <circle cx={100} cy={100} r={57} fill="none" stroke="rgba(247,231,168,0.4)" strokeWidth={1} strokeDasharray="2 5" />
      {ticks}
      <Spark x={36} y={42} r={1.5} o={0.8} />
      <Spark x={168} y={52} r={1.2} o={0.7} />
      <Spark x={30} y={150} r={1.2} o={0.6} />
      <Spark x={166} y={148} r={1.6} o={0.8} />
      <Star4 x={46} y={92} s={2.6} o={0.6} />
      <Star4 x={154} y={112} s={2.4} o={0.6} />
      <g fill="none" stroke={GOLD} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        {motif}
      </g>
    </svg>
  )
}
