"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { Volume2, VolumeX } from "lucide-react"

/**
 * 보너스 룰렛 휠 — 『운명과 타로』 럭셔리 테마 (딥 퍼플 + 로열 골드 + 보석광)
 *
 * 이 컴포넌트는 "보여주기"만 담당한다.
 * - 당첨 결과/포인트 적립/일일 횟수 제한/쿨다운은 전부 `app/user-profile/page.tsx`가 그대로 소유한다.
 * - 부모는 `rotationDeg`(회전 각도)와 `spinning`(회전 중 여부), `revealed`(당첨 공개 여부)만 넘긴다.
 *
 * 구조: 뒤판(케이스) → 회전 레이어(HTML div를 CSS로 회전) → 앞판(베젤·LED·허브·포인터)
 * 회전을 SVG <g> 대신 HTML div에 걸어 transform-origin 문제 없이 모든 모바일 브라우저에서 중심축이 정확하다.
 */

export interface BonusRouletteSegment {
  label: string
  points: number
}

type GlyphKind = "sparkle" | "gem" | "crown" | "star"

interface TierPalette {
  light: string
  mid: string
  deep: string
  text: string
  glyph: GlyphKind
}

/** 점수대별 보석 팔레트 (아메시스트 · 사파이어 · 루비 · 로열 골드) */
const TIER_PALETTE: Record<number, TierPalette> = {
  10: { light: "#9a7bff", mid: "#5b32c9", deep: "#2a115c", text: "#f7f2ff", glyph: "sparkle" },
  20: { light: "#78b6ff", mid: "#2f5fc0", deep: "#0d1f4d", text: "#eff6ff", glyph: "gem" },
  40: { light: "#ff9ab7", mid: "#c2185b", deep: "#3f0619", text: "#fff1f6", glyph: "crown" },
  50: { light: "#fff2b8", mid: "#e0a92c", deep: "#7a4a06", text: "#3a2300", glyph: "star" },
}

const FALLBACK_PALETTE = TIER_PALETTE[10]

const VIEW = 360
const C = VIEW / 2
const WHEEL_R = 118
const RIM_R = 121.5
const LED_R = 135
const LED_COUNT = 32
const HUB_R = 46
const TEXT_R = 90
const GLYPH_R = 63
const MUTE_KEY = "destiny-bonus-roulette-muted"

interface BonusRouletteWheelProps {
  segments: BonusRouletteSegment[]
  /** 누적 회전 각도(deg). 값이 바뀌면 CSS transition으로 부드럽게 돈다. */
  rotationDeg: number
  spinning: boolean
  /** 당첨 공개 시점 — 스파클/컨페티/당첨 효과음 트리거 */
  revealed: boolean
  spinDurationMs?: number
  spinEasing?: string
  className?: string
  soundLabels?: { mute: string; unmute: string }
}

/** CSS matrix(...) 문자열에서 회전 각도(deg)만 뽑아낸다. */
function readRotationDeg(matrix: string): number | null {
  if (!matrix || matrix === "none") return null
  const nums = matrix.slice(matrix.indexOf("(") + 1, matrix.lastIndexOf(")")).split(",")
  if (nums.length < 2) return null
  const a = Number(nums[0])
  const b = Number(nums[1])
  if (Number.isNaN(a) || Number.isNaN(b)) return null
  return (Math.atan2(b, a) * 180) / Math.PI
}

function TierGlyph({ kind, color }: { kind: GlyphKind; color: string }) {
  switch (kind) {
    case "gem":
      return <path d="M0 -8 L7 -2.6 L0 8 L-7 -2.6 Z" fill={color} />
    case "crown":
      return (
        <path
          d="M-8.5 4.4 L-8.5 -3.4 L-3.8 0.4 L0 -5.4 L3.8 0.4 L8.5 -3.4 L8.5 4.4 Z"
          fill={color}
        />
      )
    case "star":
      return (
        <path
          d="M0 -8.4 L2.3 -2.6 L8.4 -2.3 L3.6 1.5 L5.2 7.6 L0 4.2 L-5.2 7.6 L-3.6 1.5 L-8.4 -2.3 L-2.3 -2.6 Z"
          fill={color}
        />
      )
    case "sparkle":
    default:
      return (
        <path d="M0 -8.4 L2.1 -2.1 L8.4 0 L2.1 2.1 L0 8.4 L-2.1 2.1 L-8.4 0 L-2.1 -2.1 Z" fill={color} />
      )
  }
}

const CONFETTI_COLORS = ["#f9d976", "#ffeab0", "#c084fc", "#f472b6", "#60a5fa", "#fbbf24", "#ffffff"]

export function BonusRouletteWheel({
  segments,
  rotationDeg,
  spinning,
  revealed,
  spinDurationMs = 4000,
  spinEasing = "cubic-bezier(0.17,0.67,0.12,0.99)",
  className = "",
  soundLabels = { mute: "효과음 끄기", unmute: "효과음 켜기" },
}: BonusRouletteWheelProps) {
  const rotorRef = useRef<HTMLDivElement | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const mutedRef = useRef(false)
  const [muted, setMuted] = useState(false)

  // 저장된 음소거 설정 복원 (SSR 하이드레이션 불일치 방지를 위해 마운트 후)
  useEffect(() => {
    try {
      if (window.localStorage.getItem(MUTE_KEY) === "1") {
        setMuted(true)
        mutedRef.current = true
      }
    } catch {
      /* localStorage 미지원 환경 무시 */
    }
  }, [])

  useEffect(() => {
    mutedRef.current = muted
  }, [muted])

  /**
   * 모바일 오디오 정책 대응: AudioContext는 "사용자 제스처" 안에서 만들어야 소리가 난다.
   * 사용자가 화면을 처음 한 번 터치/클릭하는 순간 조용히 컨텍스트를 깨워둔다.
   */
  const ensureAudio = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null
    if (!audioCtxRef.current) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      try {
        audioCtxRef.current = new Ctor()
      } catch {
        return null
      }
    }
    const ctx = audioCtxRef.current
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch(() => undefined)
    }
    return ctx
  }, [])

  useEffect(() => {
    const unlock = () => {
      ensureAudio()
    }
    window.addEventListener("pointerdown", unlock, { once: true, passive: true })
    window.addEventListener("touchstart", unlock, { once: true, passive: true })
    window.addEventListener("keydown", unlock, { once: true })
    return () => {
      window.removeEventListener("pointerdown", unlock)
      window.removeEventListener("touchstart", unlock)
      window.removeEventListener("keydown", unlock)
    }
  }, [ensureAudio])

  useEffect(() => {
    return () => {
      const ctx = audioCtxRef.current
      if (ctx) {
        void ctx.close().catch(() => undefined)
        audioCtxRef.current = null
      }
    }
  }, [])

  /** 짧은 "틱" — 금속 핀이 황동판을 스치는 느낌 (osc + bandpass, envelope 50ms) */
  const playTick = useCallback(
    (strength = 1) => {
      if (mutedRef.current) return
      const ctx = ensureAudio()
      if (!ctx || ctx.state !== "running") return
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const filter = ctx.createBiquadFilter()
      const gain = ctx.createGain()
      osc.type = "square"
      osc.frequency.setValueAtTime(1080 + strength * 320, now)
      filter.type = "bandpass"
      filter.frequency.setValueAtTime(2200, now)
      filter.Q.setValueAtTime(1.1, now)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.045 * strength, now + 0.003)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05)
      osc.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.07)
    },
    [ensureAudio]
  )

  /** 당첨 화음 — C-E-G-C 아르페지오 + 반짝임 */
  const playWin = useCallback(() => {
    if (mutedRef.current) return
    const ctx = ensureAudio()
    if (!ctx || ctx.state !== "running") return
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, i) => {
      const at = now + i * 0.085
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(freq, at)
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.exponentialRampToValueAtTime(0.075, at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.6)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(at)
      osc.stop(at + 0.65)
    })
    const shimmer = ctx.createOscillator()
    const shimmerGain = ctx.createGain()
    shimmer.type = "sine"
    shimmer.frequency.setValueAtTime(2093, now + 0.34)
    shimmerGain.gain.setValueAtTime(0.0001, now + 0.34)
    shimmerGain.gain.exponentialRampToValueAtTime(0.03, now + 0.38)
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05)
    shimmer.connect(shimmerGain)
    shimmerGain.connect(ctx.destination)
    shimmer.start(now + 0.34)
    shimmer.stop(now + 1.1)
  }, [ensureAudio])

  // 회전 중: 실제 회전각(계산된 transform)을 읽어 칸이 지나갈 때마다 틱 사운드
  useEffect(() => {
    if (!spinning) return
    ensureAudio()
    const segDeg = 360 / Math.max(1, segments.length)
    let raf = 0
    let lastIndex = -1
    let lastTickAt = 0

    const loop = (t: number) => {
      const el = rotorRef.current
      if (el) {
        const deg = readRotationDeg(window.getComputedStyle(el).transform)
        if (deg !== null) {
          const normalized = ((deg % 360) + 360) % 360
          const index = Math.floor(normalized / segDeg)
          if (lastIndex !== -1 && index !== lastIndex && t - lastTickAt > 34) {
            playTick(0.75 + Math.random() * 0.35)
            lastTickAt = t
          }
          lastIndex = index
        }
      }
      raf = window.requestAnimationFrame(loop)
    }
    raf = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(raf)
  }, [spinning, segments.length, ensureAudio, playTick])

  // 당첨 공개: 마지막 "딸깍" + 팡파레
  useEffect(() => {
    if (!revealed) return
    playTick(1.15)
    playWin()
  }, [revealed, playTick, playWin])

  const toggleMuted = () => {
    const next = !muted
    setMuted(next)
    mutedRef.current = next
    try {
      window.localStorage.setItem(MUTE_KEY, next ? "1" : "0")
    } catch {
      /* 저장 실패는 무시 */
    }
    if (!next) {
      ensureAudio()
      playTick(1)
    }
  }

  const segDeg = 360 / Math.max(1, segments.length)

  const geometry = useMemo(() => {
    return segments.map((seg, i) => {
      const startDeg = i * segDeg - 90
      const endDeg = (i + 1) * segDeg - 90
      const a0 = (startDeg * Math.PI) / 180
      const a1 = (endDeg * Math.PI) / 180
      const x1 = C + WHEEL_R * Math.cos(a0)
      const y1 = C + WHEEL_R * Math.sin(a0)
      const x2 = C + WHEEL_R * Math.cos(a1)
      const y2 = C + WHEEL_R * Math.sin(a1)
      const midDeg = (i + 0.5) * segDeg
      const midRad = ((midDeg - 90) * Math.PI) / 180
      const palette = TIER_PALETTE[seg.points] ?? FALLBACK_PALETTE
      const lx = C + TEXT_R * Math.cos(midRad)
      const ly = C + TEXT_R * Math.sin(midRad)
      const gx = C + GLYPH_R * Math.cos(midRad)
      const gy = C + GLYPH_R * Math.sin(midRad)
      // 12시 방향에서 시계방향으로 잰 각도(midDeg)만큼 접선 방향으로 글자를 돌린다.
      // 아래쪽(90~270) 칸은 180도 뒤집어 거꾸로 읽히지 않게 한다.
      const textRot = midDeg > 90 && midDeg < 270 ? midDeg + 180 : midDeg
      return {
        seg,
        index: i,
        path: `M ${C} ${C} L ${x1} ${y1} A ${WHEEL_R} ${WHEEL_R} 0 0 1 ${x2} ${y2} Z`,
        gradientFrom: { x: C + Math.cos(midRad) * 26, y: C + Math.sin(midRad) * 26 },
        gradientTo: { x: C + Math.cos(midRad) * WHEEL_R, y: C + Math.sin(midRad) * WHEEL_R },
        dividerFrom: {
          x: C + Math.cos(a0) * (HUB_R - 4),
          y: C + Math.sin(a0) * (HUB_R - 4),
        },
        dividerTo: { x: x1, y: y1 },
        lx,
        ly,
        gx,
        gy,
        textRot,
        palette,
      }
    })
  }, [segments, segDeg])

  const leds = useMemo(
    () =>
      Array.from({ length: LED_COUNT }, (_, i) => {
        const angle = ((i * 360) / LED_COUNT - 90) * (Math.PI / 180)
        return {
          i,
          x: C + LED_R * Math.cos(angle),
          y: C + LED_R * Math.sin(angle),
        }
      }),
    []
  )

  const sparks = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const angle = ((i * 60 + 30 - 90) * Math.PI) / 180
        return {
          i,
          x: C + 148 * Math.cos(angle),
          y: C + 148 * Math.sin(angle),
        }
      }),
    []
  )

  /** 중앙 보석 — 8각 브릴리언트 컷(면마다 명암을 달리해 유리처럼 보이게) */
  const gem = useMemo(() => {
    const octagon = (radius: number, offsetDeg: number) =>
      Array.from({ length: 8 }, (_, i) => {
        const a = ((i * 45 + offsetDeg - 90) * Math.PI) / 180
        return { x: C + radius * Math.cos(a), y: C + radius * Math.sin(a) }
      })
    const outer = octagon(19, 0)
    const inner = octagon(10, 22.5)
    const facets: { d: string; opacity: number }[] = []
    for (let k = 0; k < 8; k += 1) {
      const a = outer[k]
      const b = outer[(k + 1) % 8]
      const m = inner[k]
      facets.push({ d: `M ${C} ${C} L ${a.x} ${a.y} L ${m.x} ${m.y} Z`, opacity: k % 2 === 0 ? 0.2 : 0.07 })
      facets.push({ d: `M ${C} ${C} L ${m.x} ${m.y} L ${b.x} ${b.y} Z`, opacity: k % 2 === 1 ? 0.18 : 0.05 })
    }
    return { points: outer.map((p) => `${p.x},${p.y}`).join(" "), facets }
  }, [])

  const confetti = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const style = {
          left: `${14 + ((i * 41) % 72)}%`,
          background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          animationDelay: `${(i % 9) * 55}ms`,
          animationDuration: `${1000 + (i % 6) * 190}ms`,
          "--dx": `${((i * 53) % 150) - 75}px`,
          "--rot": `${((i * 97) % 900) - 450}deg`,
        } as CSSProperties
        return { key: i, style }
      }),
    []
  )

  return (
    <div
      className={`bonus-roulette-root${spinning ? " is-spinning" : ""}${revealed ? " is-revealed" : ""} ${className}`.trim()}
    >
      <div className="roulette-aura" aria-hidden="true" />

      {/* ① 뒤판: 보석 광채 + 케이스 */}
      <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className="roulette-layer roulette-layer-back" aria-hidden="true">
        <defs>
          <radialGradient id="rb-aura" cx="50%" cy="46%" r="52%">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.5" />
            <stop offset="58%" stopColor="#6d28d9" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2e1065" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="rb-win-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#f5c451" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f5c451" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="rb-case" cx="50%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#432878" />
            <stop offset="46%" stopColor="#1e1039" />
            <stop offset="100%" stopColor="#080312" />
          </radialGradient>
        </defs>
        <circle cx={C} cy={C} r={174} fill="url(#rb-aura)" />
        <circle cx={C} cy={C} r={152} fill="url(#rb-win-glow)" className="roulette-win-glow" />
        <circle cx={C} cy={C} r={150} fill="url(#rb-case)" />
        <circle cx={C} cy={C} r={149} fill="none" stroke="#7a5420" strokeWidth={1.4} opacity={0.55} />
        <circle cx={C} cy={C} r={130} fill="none" stroke="#05010e" strokeWidth={6} opacity={0.6} />
      </svg>

      {/* ② 회전 레이어: 칸·구분선·라벨 */}
      <div
        ref={rotorRef}
        className="roulette-rotor"
        style={{
          transform: `rotate(${rotationDeg}deg)`,
          transition: spinning ? `transform ${spinDurationMs}ms ${spinEasing}` : "none",
        }}
      >
        <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className="roulette-layer" aria-hidden="true">
          <defs>
            <linearGradient id="rr-sheen" x1="8%" y1="0%" x2="82%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
              <stop offset="34%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="58%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="82%" stopColor="#120a24" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#05020c" stopOpacity="0.45" />
            </linearGradient>
            <radialGradient id="rr-vignette" cx="50%" cy="46%" r="52%">
              <stop offset="58%" stopColor="#0b0518" stopOpacity="0" />
              <stop offset="100%" stopColor="#0b0518" stopOpacity="0.5" />
            </radialGradient>
            <linearGradient id="rr-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff6d0" />
              <stop offset="22%" stopColor="#f2cd6a" />
              <stop offset="46%" stopColor="#a97b1c" />
              <stop offset="66%" stopColor="#e8bf5b" />
              <stop offset="86%" stopColor="#fff0bc" />
              <stop offset="100%" stopColor="#96660f" />
            </linearGradient>
            {geometry.map((g) => (
              <linearGradient
                key={`rr-seg-grad-${g.index}`}
                id={`rr-seg-grad-${g.index}`}
                gradientUnits="userSpaceOnUse"
                x1={g.gradientFrom.x}
                y1={g.gradientFrom.y}
                x2={g.gradientTo.x}
                y2={g.gradientTo.y}
              >
                <stop offset="0%" stopColor={g.palette.light} />
                <stop offset="56%" stopColor={g.palette.mid} />
                <stop offset="100%" stopColor={g.palette.deep} />
              </linearGradient>
            ))}
            <clipPath id="rr-disc">
              <circle cx={C} cy={C} r={WHEEL_R} />
            </clipPath>
          </defs>

          <g clipPath="url(#rr-disc)">
            {geometry.map((g) => (
              <g key={`seg-${g.index}`}>
                <path
                  d={g.path}
                  fill={`url(#rr-seg-grad-${g.index})`}
                  stroke={g.palette.light}
                  strokeOpacity={0.28}
                  strokeWidth={0.6}
                />
                {/* 칸마다 미세한 명암 차이 — 회전할 때 결이 살아난다 */}
                <path d={g.path} fill="#ffffff" opacity={g.index % 2 === 0 ? 0.035 : 0} />
              </g>
            ))}

            {/* 전체를 덮는 금속 광택 + 안쪽 비네트 */}
            <rect
              x={C - WHEEL_R}
              y={C - WHEEL_R}
              width={WHEEL_R * 2}
              height={WHEEL_R * 2}
              fill="url(#rr-sheen)"
            />
            <circle cx={C} cy={C} r={WHEEL_R} fill="url(#rr-vignette)" />

            {/* 골드 구분선 (트리밍) */}
            {geometry.map((g) => (
              <g key={`div-${g.index}`}>
                <line
                  x1={g.dividerFrom.x}
                  y1={g.dividerFrom.y}
                  x2={g.dividerTo.x}
                  y2={g.dividerTo.y}
                  stroke="#05010e"
                  strokeWidth={3.2}
                  strokeOpacity={0.42}
                  strokeLinecap="round"
                />
                <line
                  x1={g.dividerFrom.x}
                  y1={g.dividerFrom.y}
                  x2={g.dividerTo.x}
                  y2={g.dividerTo.y}
                  stroke="url(#rr-gold)"
                  strokeWidth={1.7}
                  strokeLinecap="round"
                />
              </g>
            ))}
          </g>

          {/* 칸 라벨 + 아이콘 */}
          {geometry.map((g) => (
            <g key={`label-${g.index}`}>
              <g transform={`translate(${g.gx} ${g.gy})`} opacity={0.92}>
                <TierGlyph kind={g.palette.glyph} color={g.palette.text} />
              </g>
              <text
                x={g.lx}
                y={g.ly}
                transform={`rotate(${g.textRot} ${g.lx} ${g.ly})`}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={23}
                fontWeight={900}
                fill={g.palette.text}
                letterSpacing="0.4"
                style={{ paintOrder: "stroke" }}
                stroke={g.palette.deep}
                strokeOpacity={0.55}
                strokeWidth={2.4}
              >
                {g.seg.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* ③ 앞판: 베젤·LED·허브·포인터 */}
      <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className="roulette-layer roulette-layer-front" aria-hidden="true">
        <defs>
          <linearGradient id="rf-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff8dc" />
            <stop offset="16%" stopColor="#f2cd6a" />
            <stop offset="32%" stopColor="#c9962e" />
            <stop offset="50%" stopColor="#8d5f14" />
            <stop offset="66%" stopColor="#ecc464" />
            <stop offset="82%" stopColor="#fff3c9" />
            <stop offset="100%" stopColor="#a06f1c" />
          </linearGradient>
          <linearGradient id="rf-gold-soft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe9a8" />
            <stop offset="50%" stopColor="#c99a3c" />
            <stop offset="100%" stopColor="#7d5311" />
          </linearGradient>
          <radialGradient id="rf-hub" cx="38%" cy="28%" r="78%">
            <stop offset="0%" stopColor="#5b3a9e" />
            <stop offset="48%" stopColor="#251458" />
            <stop offset="100%" stopColor="#0b0419" />
          </radialGradient>
          <radialGradient id="rf-jewel" cx="34%" cy="26%" r="82%">
            <stop offset="0%" stopColor="#f5e9ff" />
            <stop offset="34%" stopColor="#c4a2f7" />
            <stop offset="68%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#3b1d78" />
          </radialGradient>
          <radialGradient id="rf-ruby" cx="35%" cy="28%" r="80%">
            <stop offset="0%" stopColor="#ffe6ec" />
            <stop offset="42%" stopColor="#f43f5e" />
            <stop offset="100%" stopColor="#7a0f26" />
          </radialGradient>
          <linearGradient id="rf-pointer" x1="18%" y1="0%" x2="82%" y2="100%">
            <stop offset="0%" stopColor="#fffbe4" />
            <stop offset="26%" stopColor="#f7db8d" />
            <stop offset="56%" stopColor="#cb9a36" />
            <stop offset="100%" stopColor="#8a5b10" />
          </linearGradient>
          <radialGradient id="rf-led-core" cx="50%" cy="40%" r="62%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="46%" stopColor="#fff6cf" />
            <stop offset="100%" stopColor="#f2c14e" />
          </radialGradient>
          <radialGradient id="rf-led-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde6a0" stopOpacity="0.95" />
            <stop offset="52%" stopColor="#f7cd60" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#f7cd60" stopOpacity="0" />
          </radialGradient>
          <filter id="rf-shadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.2" floodColor="#05010e" floodOpacity="0.6" />
          </filter>
        </defs>

        {/* 내부 골드 링 (휠 가장자리 마감) */}
        <circle cx={C} cy={C} r={WHEEL_R} fill="none" stroke="#05010e" strokeWidth={3.4} strokeOpacity={0.68} />
        <circle cx={C} cy={C} r={WHEEL_R + 1.1} fill="none" stroke="url(#rf-gold)" strokeWidth={1.5} />

        {/* 3D 메탈릭 골드 베젤 */}
        <circle cx={C} cy={C} r={RIM_R} fill="none" stroke="url(#rf-gold)" strokeWidth={7.2} filter="url(#rf-shadow)" />
        <circle cx={C} cy={C} r={RIM_R} fill="none" stroke="#fff3c8" strokeWidth={0.9} opacity={0.5} />
        <circle cx={C} cy={C} r={RIM_R - 3.7} fill="none" stroke="#fff4cd" strokeWidth={1.2} opacity={0.8} />
        <circle cx={C} cy={C} r={RIM_R + 3.7} fill="none" stroke="#3b2405" strokeWidth={1.5} opacity={0.85} />
        <circle cx={C} cy={C} r={RIM_R + 5.4} fill="none" stroke="url(#rf-gold-soft)" strokeWidth={0.9} opacity={0.5} />

        {/* 테두리 LED 전구 (marquee dots) */}
        <g className="roulette-leds">
          {leds.map((led) => (
            <g key={`led-${led.i}`} className="roulette-led" style={{ "--i": led.i } as CSSProperties}>
              <circle cx={led.x} cy={led.y} r={9} fill="url(#rf-led-glow)" />
              <circle cx={led.x} cy={led.y} r={3} fill="url(#rf-led-core)" />
              <circle cx={led.x} cy={led.y} r={1.1} fill="#ffffff" opacity={0.95} />
            </g>
          ))}
        </g>

        {/* 당첨 스파클 */}
        {sparks.map((s) => (
          <g key={`spark-${s.i}`} className="roulette-spark" style={{ "--i": s.i } as CSSProperties}>
            <g transform={`translate(${s.x} ${s.y})`}>
              <path
                d="M0 -7 L1.9 -1.9 L7 0 L1.9 1.9 L0 7 L-1.9 1.9 L-7 0 L-1.9 -1.9 Z"
                fill="#fff3c8"
              />
            </g>
          </g>
        ))}

        {/* 중앙 보석 스핀 허브 */}
        <g filter="url(#rf-shadow)">
          <circle cx={C} cy={C} r={HUB_R + 3} fill="#05010e" opacity={0.5} />
          <circle cx={C} cy={C} r={HUB_R} fill="none" stroke="url(#rf-gold)" strokeWidth={5} />
          <circle cx={C} cy={C} r={HUB_R - 2.6} fill="none" stroke="#fff2c4" strokeWidth={0.9} opacity={0.7} />
          <circle cx={C} cy={C} r={HUB_R - 4.6} fill="url(#rf-hub)" />
          <circle cx={C} cy={C} r={HUB_R - 4.6} fill="none" stroke="#a78bfa" strokeWidth={0.7} opacity={0.3} />
          <circle cx={C} cy={C} r={34} fill="none" stroke="url(#rf-gold-soft)" strokeWidth={0.8} opacity={0.55} />
          <circle cx={C} cy={C} r={28} fill="none" stroke="url(#rf-gold-soft)" strokeWidth={0.6} opacity={0.4} />
          {/* 보석 */}
          <polygon points={gem.points} fill="url(#rf-jewel)" stroke="#fff6dd" strokeWidth={0.8} strokeOpacity={0.7} />
          {gem.facets.map((facet, i) => (
            <path key={`facet-${i}`} d={facet.d} fill="#ffffff" opacity={facet.opacity} />
          ))}
          <path d="M0 0 L-6 -14 L2 -18 Z" fill="#ffffff" opacity={0.55} transform={`translate(${C} ${C})`} />
          <circle cx={C + 1} cy={C - 5} r={1.7} fill="#ffffff" opacity={0.95} />
        </g>

        {/* 상단 골드 포인터(핀) */}
        <g filter="url(#rf-shadow)">
          {/* 블레이드 */}
          <path
            d="M180 80 L171 50 L189 50 Z"
            fill="url(#rf-pointer)"
            stroke="#4a2c05"
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
          <path d="M180 74 L178 55 L182 55 Z" fill="#fff8db" opacity={0.45} />
          {/* 헤드 */}
          <path
            d="M166 50 Q165 32 180 27 Q195 32 194 50 Z"
            fill="url(#rf-gold)"
            stroke="#4a2c05"
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
          <path d="M171 35 Q180 31 189 35" fill="none" stroke="#fff8db" strokeWidth={1.8} strokeLinecap="round" opacity={0.45} />
          {/* 루비 인레이 */}
          <circle cx={180} cy={41} r={5.6} fill="url(#rf-ruby)" stroke="#5c0a1c" strokeWidth={0.7} />
          <circle cx={178.4} cy={39.4} r={1.6} fill="#ffe4ea" opacity={0.95} />
        </g>
      </svg>

      {/* 컨페티 */}
      {revealed && (
        <div className="roulette-confetti" aria-hidden="true">
          {confetti.map((p) => (
            <span key={p.key} className="roulette-confetti-piece" style={p.style} />
          ))}
        </div>
      )}

      {/* 효과음 토글 */}
      <button
        type="button"
        onClick={toggleMuted}
        aria-label={muted ? soundLabels.unmute : soundLabels.mute}
        aria-pressed={muted}
        title={muted ? soundLabels.unmute : soundLabels.mute}
        className="roulette-sound-toggle"
      >
        {muted ? <VolumeX size={16} strokeWidth={2.2} /> : <Volume2 size={16} strokeWidth={2.2} />}
      </button>

      <style jsx>{`
        .bonus-roulette-root {
          position: relative;
          width: 100%;
          max-width: 340px;
          margin: 0 auto;
          aspect-ratio: 1 / 1;
          isolation: isolate;
        }

        .roulette-aura {
          position: absolute;
          inset: 6%;
          border-radius: 50%;
          background: radial-gradient(circle at 50% 45%, rgba(168, 85, 247, 0.3), rgba(76, 29, 149, 0.1) 58%, transparent 72%);
          filter: blur(10px);
          z-index: 0;
        }

        .roulette-layer {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          overflow: visible;
        }

        .roulette-layer-back {
          z-index: 1;
          filter: drop-shadow(0 18px 26px rgba(5, 1, 14, 0.55));
        }

        .roulette-layer-front {
          z-index: 3;
          pointer-events: none;
        }

        .roulette-rotor {
          position: absolute;
          inset: 0;
          z-index: 2;
          will-change: transform;
          transform-origin: 50% 50%;
          backface-visibility: hidden;
        }

        .roulette-led {
          animation: ledChase 2.1s linear infinite;
          animation-delay: calc(var(--i) * -62ms);
          opacity: 0.55;
          transform-box: fill-box;
          transform-origin: center;
        }

        .is-spinning .roulette-led {
          animation-duration: 0.75s;
          opacity: 0.9;
        }

        .roulette-win-glow {
          opacity: 0;
          transition: opacity 0.4s ease-out;
        }

        .is-revealed .roulette-win-glow {
          animation: winPulse 1.8s ease-out 2;
        }

        .roulette-spark {
          opacity: 0;
          transform-box: fill-box;
          transform-origin: center;
        }

        .is-revealed .roulette-spark {
          animation: sparkPop 1.1s ease-out 2;
          animation-delay: calc(var(--i) * 90ms);
        }

        .roulette-confetti {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          z-index: 4;
        }

        .roulette-confetti-piece {
          position: absolute;
          top: 38%;
          width: 7px;
          height: 11px;
          border-radius: 2px;
          opacity: 0;
          animation-name: confettiFly;
          animation-timing-function: cubic-bezier(0.15, 0.75, 0.35, 1);
          animation-fill-mode: forwards;
          box-shadow: 0 0 6px rgba(255, 236, 179, 0.45);
        }

        .roulette-sound-toggle {
          position: absolute;
          right: 4px;
          bottom: 4px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #ffe9a8;
          background: linear-gradient(160deg, rgba(58, 32, 100, 0.95), rgba(17, 8, 34, 0.95));
          border: 1px solid rgba(212, 175, 55, 0.55);
          box-shadow: 0 4px 12px rgba(5, 1, 14, 0.5), inset 0 1px 0 rgba(255, 236, 179, 0.25);
          z-index: 5;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }

        .roulette-sound-toggle:active {
          transform: scale(0.92);
        }

        @keyframes ledChase {
          0%,
          100% {
            opacity: 0.22;
            transform: scale(0.82);
          }
          50% {
            opacity: 1;
            transform: scale(1.12);
          }
        }

        @keyframes winPulse {
          0% {
            opacity: 0;
          }
          22% {
            opacity: 1;
          }
          100% {
            opacity: 0;
          }
        }

        @keyframes sparkPop {
          0% {
            opacity: 0;
            transform: scale(0.2) rotate(0deg);
          }
          35% {
            opacity: 1;
            transform: scale(1.15) rotate(45deg);
          }
          100% {
            opacity: 0;
            transform: scale(0.4) rotate(90deg);
          }
        }

        @keyframes confettiFly {
          0% {
            opacity: 0;
            transform: translate3d(0, 0, 0) rotate(0deg) scale(0.7);
          }
          12% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--dx), 210px, 0) rotate(var(--rot)) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .roulette-led {
            animation: none;
            opacity: 0.85;
          }
          .is-revealed .roulette-spark,
          .is-revealed .roulette-win-glow,
          .roulette-confetti-piece {
            animation: none;
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
