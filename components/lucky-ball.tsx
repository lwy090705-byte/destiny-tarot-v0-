/**
 * 실제 방송용 로또 공처럼 보이는 3D 입체 공.
 *
 * 색색의 구(球) 안에 동그란 흰 원 라벨이 있고, 그 안에 진한 숫자가 들어간
 * 공식 로또 공 디자인을 CSS만으로 구현합니다.
 *  - 왼쪽 위 광택(하이라이트)과 오른쪽 아래 그늘로 둥근 입체감
 *  - 구 아래 바닥에 닿는 타원형 접지 그림자
 *  - 살짝 눌린 느낌의 안쪽 흰 원과 진한 번호
 *
 * 결과 슬롯(32px 안팎)과 유리볼 추첨기 안의 작은 공(11~22px)에 함께 씁니다.
 */

import type { CSSProperties, ReactNode } from 'react'

export interface BallPalette {
  /** 구의 왼쪽 위 하이라이트 */
  highlight: string
  /** 구의 기본 색 */
  base: string
  /** 구의 아래쪽·가장자리 그늘 */
  shade: string
  /** 구의 가장 진한 테두리 */
  deep: string
  /** 번호 글자색 */
  ink: string
  /** 실제 파워볼·연금복권처럼 흰 공 위에 번호를 직접 인쇄하는 공 */
  printed?: boolean
}

/**
 * 로또 6/45 공식 볼 색 구간을 그대로 따르고(1~10 노랑, 11~20 파랑,
 * 21~30 빨강, 31~40 회색, 41~45 초록), 파워볼·메가밀리언스·연금복권용
 * 색은 각 복권의 실제 테마에 맞췄습니다.
 */
export const BALL_PALETTES = {
  yellow: { highlight: '#fff7c2', base: '#fbc400', shade: '#d19a00', deep: '#8a5f00', ink: '#4a3200' },
  blue: { highlight: '#dcf4ff', base: '#69c8f2', shade: '#2a8fc4', deep: '#0f5c86', ink: '#0d3e5c' },
  red: { highlight: '#ffcaca', base: '#ff7272', shade: '#cf2b2b', deep: '#7f0d0d', ink: '#5c0a0a' },
  gray: { highlight: '#f6f8fa', base: '#aaaaaa', shade: '#797979', deep: '#484848', ink: '#333333' },
  green: { highlight: '#edffc2', base: '#b0d840', shade: '#7ba416', deep: '#47610a', ink: '#2f4306' },
  white: { highlight: '#ffffff', base: '#f7f3e8', shade: '#dcd2bd', deep: '#b0a48b', ink: '#3d3427', printed: true },
  ivory: { highlight: '#fffdf4', base: '#f7f0dd', shade: '#dbcfb2', deep: '#b09f7a', ink: '#4a3d22', printed: true },
  gold: { highlight: '#fff3c4', base: '#f0b429', shade: '#b97a06', deep: '#6d4500', ink: '#422a00' },
  crimson: { highlight: '#ffc0c8', base: '#e0233f', shade: '#9c0d22', deep: '#52000c', ink: '#5c0310' },
  violet: { highlight: '#e5caff', base: '#a855f7', shade: '#6d1fc0', deep: '#3a0770', ink: '#38075f' },
  orange: { highlight: '#ffd9b0', base: '#fb923c', shade: '#c2560c', deep: '#7a3002', ink: '#5c2300' },
  teal: { highlight: '#c8fff4', base: '#2dd4bf', shade: '#0d9488', deep: '#0a5650', ink: '#06403c' },
  navy: { highlight: '#c3d2ff', base: '#4f6ef7', shade: '#243bb8', deep: '#0d1a66', ink: '#0f1c63' },
} as const satisfies Record<string, BallPalette>

export type BallPaletteKey = keyof typeof BALL_PALETTES

export const KOREA_BALL_RANGES: { upTo: number; palette: BallPalette }[] = [
  { upTo: 10, palette: BALL_PALETTES.yellow },
  { upTo: 20, palette: BALL_PALETTES.blue },
  { upTo: 30, palette: BALL_PALETTES.red },
  { upTo: 40, palette: BALL_PALETTES.gray },
  { upTo: 45, palette: BALL_PALETTES.green },
]

/** 번호에 맞는 로또 6/45 공식 색 */
export function koreaBallPalette(value: number): BallPalette {
  return KOREA_BALL_RANGES.find((range) => value <= range.upTo)?.palette ?? BALL_PALETTES.yellow
}

interface LottoBallProps {
  palette: BallPalette
  /** 흰 원 안에 들어갈 번호/문구 */
  text?: string
  /** 공의 지름(px) */
  size?: number
  /** true면 조(그룹) 표시처럼 가로로 긴 캡슐 공 */
  pill?: boolean
  /** 캡슐 공의 가로 길이(px). 생략하면 글자 길이에 맞춰 늘어납니다. */
  width?: number
  /** 번호 글자 크기(px) */
  fontSize?: number
  /** 흰 원 라벨의 지름 비율(0~1) */
  labelScale?: number
  /** "흰 원 라벨" 대신 구 위에 번호를 직접 인쇄할지 (기본: palette.printed) */
  innerLabel?: boolean
  /** 공 위에 겹쳐 그릴 장식(반짝임 등) */
  overlay?: ReactNode
  className?: string
  style?: CSSProperties
}

export function LottoBall({
  palette,
  text,
  size = 34,
  pill = false,
  width,
  fontSize,
  labelScale,
  innerLabel,
  overlay,
  className,
  style,
}: LottoBallProps) {
  const ballWidth = pill ? Math.max(size, width ?? (text ? text.length * 5.6 + 15 : size)) : size
  const textSize = fontSize ?? (pill ? Math.max(8, Math.round(size * 0.26)) : Math.max(7, Math.round(size * 0.36)))
  // 번호가 없는 추첨기 공은 흰 원만 그려 실제 빙고공처럼 보이게 한다.
  const showCircle = innerLabel ?? (text ? !palette.printed : true)
  // 흰 원 지름: 작은 공은 조금 작게, 추첨기 공은 더 작게(labelScale) 그려 색면을 남긴다.
  const circleScale = labelScale ?? (size <= 17 ? 0.58 : 0.64)

  return (
    <span
      className={`relative inline-flex shrink-0 align-middle ${className ?? ''}`}
      style={{ width: ballWidth, height: size, ...style }}
    >
      {/* 구 아래 바닥 접지 그림자 */}
      <span
        className="pointer-events-none absolute rounded-full"
        style={{
          left: pill ? '16%' : '14%',
          right: pill ? '16%' : '14%',
          bottom: -Math.max(1, size * 0.055),
          height: Math.max(2, size * 0.16),
          background:
            'radial-gradient(ellipse at center, rgba(48,18,4,0.4) 0%, rgba(48,18,4,0.17) 55%, rgba(48,18,4,0) 78%)',
          filter: 'blur(0.7px)',
        }}
        aria-hidden
      />

      {/* 3D 구 */}
      <span
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{
          borderRadius: pill ? 9999 : '50%',
          background: `radial-gradient(circle at 32% 24%, ${palette.highlight} 0%, ${palette.base} 26%, ${palette.base} 58%, ${palette.shade} 82%, ${palette.deep} 100%)`,
          boxShadow:
            'inset -2px -3px 6px rgba(0,0,0,0.34), inset 2px 3px 5px rgba(255,255,255,0.42), 0 1px 2px rgba(0,0,0,0.3)',
        }}
      >
        {/* 안쪽 흰 원형 번호 라벨 (실제 로또 6/45 공처럼) */}
        {showCircle ? (
          <span
            className="relative flex items-center justify-center rounded-full"
            style={{
              width: pill ? 'auto' : `${circleScale * 100}%`,
              height: pill ? '64%' : `${circleScale * 100}%`,
              maxWidth: pill ? '78%' : undefined,
              padding: pill ? '0 5px' : 0,
              background: 'radial-gradient(circle at 38% 26%, #ffffff 0%, #fdfbf4 55%, #e4dbc8 100%)',
              boxShadow:
                'inset 0 1px 2px rgba(0,0,0,0.3), inset 0 -1px 1px rgba(255,255,255,0.95), 0 0 0 0.5px rgba(0,0,0,0.14)',
              color: palette.ink,
              fontSize: textSize,
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            {text}
          </span>
        ) : text ? (
          /* 흰 공은 번호를 구 위에 직접 인쇄 */
          <span
            className="relative"
            style={{
              color: palette.ink,
              fontSize: textSize,
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: '-0.02em',
              textShadow: '0 1px 0 rgba(255,255,255,0.85), 0 -1px 0 rgba(0,0,0,0.08)',
            }}
          >
            {text}
          </span>
        ) : null}

        {/* 유리 광택 */}
        <span
          className="pointer-events-none absolute rounded-full"
          style={{
            left: '14%',
            top: '7%',
            width: size <= 17 ? '26%' : '30%',
            height: size <= 17 ? '18%' : '22%',
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.28) 55%, rgba(255,255,255,0) 78%)',
            filter: 'blur(0.4px)',
            opacity: size <= 17 ? 0.55 : 1,
            transform: 'rotate(-22deg)',
          }}
          aria-hidden
        />
        {/* 아래쪽 반사광 */}
        <span
          className="pointer-events-none absolute rounded-full"
          style={{
            left: '24%',
            bottom: '7%',
            width: '52%',
            height: '14%',
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 72%)',
            filter: 'blur(0.6px)',
          }}
          aria-hidden
        />
        {overlay}
      </span>
    </span>
  )
}
