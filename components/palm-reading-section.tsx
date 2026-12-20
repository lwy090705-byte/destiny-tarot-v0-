"use client"

/**
 * ✋ 선택형 손금 풀이 — 사진 없는 3단계 터치 손금 (테스트 브랜치 · 무료 · 비용 0원)
 * ─────────────────────────────────────────────────────────────────────────────
 *  · 생명선 → 감정선 → 두뇌선 3단계 터치 선택(각 4종 × 3 = 64가지 조합).
 *  · 외부 유료 AI API·사진 업로드·서버 저장 0 — 선택은 브라우저 안에서만 계산한다.
 *  · 결과: 종합 유형명 · 재물/연애/건강/추진력 지수 막대 · 종합 풀이 · 강점/주의 ·
 *          오늘의 실천 팁 · 다시 하기 · 결과 카드 저장/공유(기존 `/api/share-card` ?page=1 재사용).
 *  · 17개국어 문구는 `lib/i18n/palm-reading`(같은 키 집합)에서만 가져온다 — 하드코딩 한글 0건.
 *  · 엔터테인먼트 명시: 과학적 근거·의학적 진단·수명 예측 아님(AdSense 정책 준수).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '@/lib/language-context'
import { useResultScroll } from '@/hooks/use-result-scroll'
import { isPiBrowserEnvironment } from '@/lib/pi-browser'
import {
  PALM_OPTIONS_BY_LINE,
  PALM_LINE_ORDER,
  PALM_STAT_KEYS,
  PALM_ART,
  PALM_MAP_VIEWBOX,
  PALM_LINE_COLORS,
  computePalmResult,
  getPalmOption,
  palmOptionColor,
  type PalmLineId,
  type PalmOptionId,
  type PalmStatKey,
} from '@/lib/palm-reading'

type ShareCardRemote = {
  id: string
  downloadUrl: string
  viewUrl: string
  pageUrl: string
}

type PalmSelectionState = Partial<Record<PalmLineId, PalmOptionId>>

const FONT_DISPLAY =
  "var(--font-playfair, 'Playfair Display'), 'Playfair Display', var(--font-sans), 'Noto Sans KR', 'Noto Serif KR', 'Noto Serif CJK KR', 'Noto Sans CJK KR', 'Apple SD Gothic Neo', 'Malgun Gothic', serif"
const FONT_SANS =
  "var(--font-sans), 'Noto Sans KR', 'Noto Sans CJK KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"

const GOLD_TEXT_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #fff8dc 0%, #f7e7a8 30%, #e8c86a 55%, #d4af37 72%, #b8902f 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  WebkitTextFillColor: 'transparent',
  filter: 'drop-shadow(0 1px 5px rgba(212,175,55,0.4)) drop-shadow(0 2px 2px rgba(0,0,0,0.45))',
}

const GLASS_CARD_STYLE: React.CSSProperties = {
  background: 'linear-gradient(160deg, rgba(19,28,74,0.82) 0%, rgba(8,12,38,0.92) 100%)',
  border: '1.5px solid rgba(212,175,55,0.55)',
  boxShadow: '0 12px 34px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.13)',
  borderRadius: 18,
}

const STAT_VISUALS: Record<PalmStatKey, { grad: string; glow: string }> = {
  wealth: { grad: 'linear-gradient(90deg, #8d5b1c 0%, #d4af37 42%, #fff0b8 100%)', glow: 'rgba(251,191,36,0.55)' },
  love: { grad: 'linear-gradient(90deg, #8a3f66 0%, #d98fb1 46%, #ffe2ef 100%)', glow: 'rgba(236,146,190,0.55)' },
  health: { grad: 'linear-gradient(90deg, #1e6b52 0%, #34d399 48%, #d1fae5 100%)', glow: 'rgba(52,211,153,0.5)' },
  drive: { grad: 'linear-gradient(90deg, #4a2b9c 0%, #9b7ae8 46%, #efe3ff 100%)', glow: 'rgba(146,108,245,0.55)' },
}

/** 선택 전 손금 지도에 은은하게 보여 줄 기본 선(선 종류별 대표 모양) */
const BASE_LINE_PATHS: Record<PalmLineId, string> = {
  life: 'M 113 158 C 98 180 100 212 128 247',
  heart: 'M 220 127 C 200 117 178 111 158 107 C 146 104 136 100 128 96',
  head: 'M 113 157 L 214 176',
}
const BASE_LINE_WIDTH: Record<PalmLineId, number> = { life: 4.4, heart: 4.6, head: 4.4 }
const SPARK_SPOTS: Record<PalmLineId, { x: number; y: number }> = {
  life: { x: 105, y: 191 },
  heart: { x: 176, y: 108 },
  head: { x: 168, y: 170 },
}

function fillVars(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`,
  )
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.top = '-1000px'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    ta.setSelectionRange(0, text.length)
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 손금 지도 SVG (큰 지도) — 현재 단계 선은 밝게, 고른 선은 선 색으로, 나머지는 흐리게
 * ───────────────────────────────────────────────────────────────────────────── */

function PalmMapSvg({
  stage,
  sel,
  allDone = false,
}: {
  stage: PalmLineId | null
  sel: PalmSelectionState
  allDone?: boolean
}) {
  return (
    <svg
      viewBox={PALM_MAP_VIEWBOX}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-hidden="true"
      data-palm="palm-map"
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <linearGradient id="palmHandFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c3aed" stopOpacity="0.22" />
          <stop offset="0.55" stopColor="#2d1b78" stopOpacity="0.2" />
          <stop offset="1" stopColor="#0b1238" stopOpacity="0.34" />
        </linearGradient>
        {PALM_LINE_ORDER.map((line) => {
          const c = PALM_LINE_COLORS[line]
          return (
            <linearGradient key={line} id={`palmGrad-${line}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={c.from} />
              <stop offset="0.5" stopColor={c.mid} />
              <stop offset="1" stopColor={c.to} />
            </linearGradient>
          )
        })}
        {PALM_LINE_ORDER.map((line) => {
          const c = PALM_LINE_COLORS[line]
          return (
            <filter key={line} id={`palmGlow-${line}`} x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="0" stdDeviation="3.2" floodColor={c.glow} floodOpacity="0.9" />
            </filter>
          )
        })}
        <filter id="palmGlowSoft" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="rgba(212,175,55,0.6)" floodOpacity="0.55" />
        </filter>
      </defs>

      {/* 안내 원 · 눈금 장식 */}
      <g fill="none">
        <circle cx="152" cy="142" r="124" stroke="rgba(212,175,55,0.16)" strokeWidth="0.8" />
        <circle cx="152" cy="142" r="110" stroke="rgba(212,175,55,0.22)" strokeWidth="0.8" strokeDasharray="2 5" />
        <circle cx="152" cy="142" r="94" stroke="rgba(212,175,55,0.12)" strokeWidth="0.8" />
        <path
          d="M152 12 v10 M152 262 v8 M22 142 h10 M282 142 h8 M58 48 l7 7 M246 48 l-7 7 M58 236 l7 -7 M246 236 l-7 -7"
          stroke="rgba(212,175,55,0.22)"
          strokeWidth="0.8"
        />
      </g>

      {/* 손 실루엣 */}
      <g filter="url(#palmGlowSoft)">
        <path
          d={PALM_ART.handPath}
          fill="url(#palmHandFill)"
          stroke="rgba(247,231,168,0.66)"
          strokeWidth="1.55"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </g>
      <g fill="none" stroke="rgba(247,231,168,0.28)" strokeWidth="0.9" strokeLinecap="round">
        {PALM_ART.fingerCreases.map((d, i) => (
          <path key={`f-${i}`} d={d} />
        ))}
      </g>
      <g fill="none" stroke="rgba(247,231,168,0.18)" strokeWidth="0.85" strokeLinecap="round">
        {PALM_ART.palmCreases.map((d, i) => (
          <path key={`p-${i}`} d={d} />
        ))}
      </g>
      <path
        d={PALM_ART.fateLine}
        fill="none"
        stroke="rgba(247,231,168,0.2)"
        strokeWidth="2"
        strokeDasharray="3 4"
        strokeLinecap="round"
      />

      {/* 세 갈래 선 */}
      {PALM_LINE_ORDER.map((line) => {
        const chosen = sel[line]
        const isActive = !allDone && stage === line
        if (chosen) {
          const opt = getPalmOption(chosen)
          const paths = PALM_ART.lines[chosen]
          const width = PALM_ART.strokeWidth[chosen]
          const spot = SPARK_SPOTS[line]
          return (
            <g key={line} data-palm-line={line} data-palm-option={chosen}>
              {paths.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke={`url(#palmGrad-${line})`}
                  strokeWidth={width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={allDone || isActive ? 1 : 0.82}
                  filter={`url(#palmGlow-${line})`}
                />
              ))}
              {(allDone || isActive) && (
                <circle cx={spot.x} cy={spot.y} r="3.2" fill="#fff6d4" filter={`url(#palmGlow-${line})`}>
                  <animate attributeName="r" values="2.4;4.6;2.4" dur="2.2s" repeatCount="indefinite" />
                </circle>
              )}
            </g>
          )
        }
        if (isActive) {
          return (
            <g key={line} data-palm-line={line} data-palm-active="base">
              <path
                d={BASE_LINE_PATHS[line]}
                fill="none"
                stroke={`url(#palmGrad-${line})`}
                strokeWidth={BASE_LINE_WIDTH[line]}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.62"
                filter={`url(#palmGlow-${line})`}
              />
              <circle cx={SPARK_SPOTS[line].x} cy={SPARK_SPOTS[line].y} r="3" fill="#fff6d4" filter={`url(#palmGlow-${line})`}>
                <animate attributeName="r" values="2.2;4.2;2.2" dur="2.2s" repeatCount="indefinite" />
              </circle>
            </g>
          )
        }
        return (
          <path
            key={line}
            d={BASE_LINE_PATHS[line]}
            fill="none"
            stroke="rgba(247,231,168,0.26)"
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )
      })}
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 미니 손바닥 SVG (48×48) — 선택지 카드 4개에 각각 다른 선 강조
 * ───────────────────────────────────────────────────────────────────────────── */

function PalmMiniSvg({ optionId, active }: { optionId: PalmOptionId; active: boolean }) {
  const color = palmOptionColor(optionId)
  const line = getPalmOption(optionId).line
  const paths = PALM_ART.miniLines[optionId]
  const width = PALM_ART.miniStrokeWidth[optionId]
  const gradId = `palmMini-${optionId}`
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" style={{ display: 'block' }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={color.from} />
          <stop offset="0.55" stopColor={color.mid} />
          <stop offset="1" stopColor={color.to} />
        </linearGradient>
      </defs>
      <path
        d={PALM_ART.miniHand}
        fill={active ? 'rgba(124,58,237,0.22)' : 'rgba(124,58,237,0.12)'}
        stroke={active ? 'rgba(255,233,168,0.82)' : 'rgba(247,231,168,0.5)'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* 나머지 두 선은 흐리게 */}
      {PALM_LINE_ORDER.filter((l) => l !== line).map((l) => (
        <path
          key={l}
          d={l === 'life' ? 'M17 29 C15 35 17 39 22 42' : l === 'heart' ? 'M37 26 L17 25' : 'M18 29 L35 34'}
          fill="none"
          stroke="rgba(247,231,168,0.22)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      ))}
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: active ? `drop-shadow(0 0 3px ${color.glow})` : 'none' }}
        />
      ))}
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 본체
 * ───────────────────────────────────────────────────────────────────────────── */

export function PalmReadingSection() {
  const { language, t } = useLanguage()
  const isRtl = language === 'ar'
  const textDir: 'rtl' | 'ltr' = isRtl ? 'rtl' : 'ltr'
  const { targetRef: resultRef, requestScroll: requestResultScroll } = useResultScroll()
  const sectionTopRef = useRef<HTMLDivElement | null>(null)

  // ── 단계·선택 상태 ──
  const [stage, setStage] = useState<0 | 1 | 2>(0)
  const [showResult, setShowResult] = useState(false)
  const [sel, setSel] = useState<PalmSelectionState>({})

  const currentLine = PALM_LINE_ORDER[stage]
  const currentOptions = PALM_OPTIONS_BY_LINE[currentLine]
  const currentSelected = sel[currentLine]
  const allSelected = Boolean(sel.life && sel.heart && sel.head)

  const result = useMemo(() => {
    if (!sel.life || !sel.heart || !sel.head) return null
    return computePalmResult({ life: sel.life, heart: sel.heart, head: sel.head })
  }, [sel])

  const typeName = useMemo(() => {
    if (!result) return ''
    return fillVars(t('palm.type.template'), {
      life: t(`palm.arch.${result.selection.life}`),
      heart: t(`palm.arch.${result.selection.heart}`),
      head: t(`palm.arch.${result.selection.head}`),
    })
  }, [result, t])

  const scrollToSectionTop = useCallback(() => {
    const el = sectionTopRef.current
    if (!el || typeof window === 'undefined') return
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
      })
    })
  }, [])

  const handleSelect = useCallback((line: PalmLineId, id: PalmOptionId) => {
    setSel((prev) => ({ ...prev, [line]: id }))
  }, [])

  const handleNext = useCallback(() => {
    if (!currentSelected) return
    if (stage < 2) {
      setStage((stage + 1) as 1 | 2)
      scrollToSectionTop()
      return
    }
    if (sel.life && sel.heart && sel.head) {
      setShowResult(true)
      requestResultScroll()
    }
  }, [currentSelected, stage, sel, scrollToSectionTop, requestResultScroll])

  const handlePrev = useCallback(() => {
    if (stage === 0) return
    setStage((stage - 1) as 0 | 1)
    scrollToSectionTop()
  }, [stage, scrollToSectionTop])

  const handleRetry = useCallback(() => {
    setSel({})
    setStage(0)
    setShowResult(false)
    scrollToSectionTop()
  }, [scrollToSectionTop])

  const handleBackToSelect = useCallback(() => {
    setShowResult(false)
    setStage(2)
    scrollToSectionTop()
  }, [scrollToSectionTop])

  // ── 결과 카드 저장·공유 상태 (별자리×오행과 같은 /api/share-card 흐름) ──
  const [shareOpen, setShareOpen] = useState(false)
  const [shareDataUrl, setShareDataUrl] = useState<string | null>(null)
  const [shareBusy, setShareBusy] = useState(false)
  const [shareError, setShareError] = useState(false)
  const [shareNotice, setShareNotice] = useState<string | null>(null)
  const shareNoticeTimerRef = useRef<number | null>(null)
  const [shareRemote, setShareRemote] = useState<ShareCardRemote | null>(null)
  const [shareUploading, setShareUploading] = useState(false)
  const [isPiApp, setIsPiApp] = useState(false)
  const [isMobileUa, setIsMobileUa] = useState(false)
  const shareUploadPromiseRef = useRef<Promise<ShareCardRemote | null> | null>(null)
  const shareRemoteSourceRef = useRef<string | null>(null)
  const shareGenRef = useRef(0)

  useEffect(() => {
    try {
      setIsPiApp(isPiBrowserEnvironment())
      setIsMobileUa(/Android|iPhone|iPad|iPod|Mobile|wv/i.test(navigator.userAgent || ''))
    } catch {
      /* ignore */
    }
  }, [])

  const showShareNotice = useCallback((message: string) => {
    if (typeof window === 'undefined') return
    if (shareNoticeTimerRef.current) window.clearTimeout(shareNoticeTimerRef.current)
    setShareNotice(message)
    shareNoticeTimerRef.current = window.setTimeout(() => {
      setShareNotice(null)
      shareNoticeTimerRef.current = null
    }, 4200)
  }, [])

  const clearShareNotice = useCallback(() => {
    if (typeof window !== 'undefined' && shareNoticeTimerRef.current) {
      window.clearTimeout(shareNoticeTimerRef.current)
      shareNoticeTimerRef.current = null
    }
    setShareNotice(null)
  }, [])

  useEffect(
    () => () => {
      if (typeof window !== 'undefined' && shareNoticeTimerRef.current) {
        window.clearTimeout(shareNoticeTimerRef.current)
      }
    },
    [],
  )

  // ── 결과 카드 PNG (1080×1920, 비용 0원) ──
  const buildShareCard = useCallback(async (): Promise<string | null> => {
    if (!result) return null
    const W = 1080
    const H = 1920
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    try {
      if (typeof document !== 'undefined' && 'fonts' in document) {
        try {
          await (document as Document & { fonts?: FontFaceSet }).fonts?.ready
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* ignore */
    }

    if (isRtl) ctx.direction = 'rtl'
    const FONT = "'Noto Sans KR', 'Noto Sans', 'FreeSans', sans-serif"
    const SERIF = "'Playfair Display', 'Noto Serif KR', serif"

    // 배경
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#050a24')
    bg.addColorStop(0.3, '#070d2c')
    bg.addColorStop(0.66, '#0f1850')
    bg.addColorStop(1, '#060a24')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    const glow1 = ctx.createRadialGradient(W * 0.85, H * 0.04, 0, W * 0.85, H * 0.04, W * 0.9)
    glow1.addColorStop(0, 'rgba(124,58,237,0.42)')
    glow1.addColorStop(1, 'rgba(124,58,237,0)')
    ctx.fillStyle = glow1
    ctx.fillRect(0, 0, W, H)
    const glow2 = ctx.createRadialGradient(W * 0.5, H * 0.06, 0, W * 0.5, H * 0.06, W * 0.7)
    glow2.addColorStop(0, 'rgba(251,191,36,0.16)')
    glow2.addColorStop(1, 'rgba(251,191,36,0)')
    ctx.fillStyle = glow2
    ctx.fillRect(0, 0, W, H)

    // 별
    let seed = 20261220 + result.comboIndex * 137
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let i = 0; i < 140; i += 1) {
      const x = rnd() * W
      const y = rnd() * H
      const r = 1.2 + rnd() * rnd() * 4.2
      ctx.globalAlpha = 0.18 + rnd() * 0.6
      ctx.fillStyle = rnd() > 0.42 ? '#fde9ad' : '#cfd8ff'
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    const gold = ctx.createLinearGradient(0, 760, 0, 1020)
    gold.addColorStop(0, '#fff8dc')
    gold.addColorStop(0.3, '#f7e7a8')
    gold.addColorStop(0.55, '#e8c86a')
    gold.addColorStop(0.72, '#d4af37')
    gold.addColorStop(1, '#b8902f')

    const wrapLines = (text: string, maxWidth: number): string[] => {
      const lines: string[] = []
      const words = text.split(/\s+/)
      let line = ''
      for (const w of words) {
        const test = line ? `${line} ${w}` : w
        if (ctx.measureText(test).width <= maxWidth) {
          line = test
        } else {
          if (line) lines.push(line)
          if (ctx.measureText(w).width > maxWidth) {
            let chunk = ''
            for (const ch of Array.from(w)) {
              if (ctx.measureText(chunk + ch).width > maxWidth) {
                lines.push(chunk)
                chunk = ch
              } else {
                chunk += ch
              }
            }
            line = chunk
          } else {
            line = w
          }
        }
      }
      if (line) lines.push(line)
      return lines
    }

    const drawCenteredFitting = (text: string, y: number, size: number, color: string | CanvasGradient, maxWidth: number, serif = false) => {
      let s = size
      ctx.font = `800 ${s}px ${serif ? SERIF : FONT}`
      while (ctx.measureText(text).width > maxWidth && s > 20) {
        s -= 2
        ctx.font = `800 ${s}px ${serif ? SERIF : FONT}`
      }
      ctx.fillStyle = color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, W / 2, y)
    }

    const drawWrappedCentered = (
      text: string,
      yCenter: number,
      baseSize: number,
      weight: number,
      serif: boolean,
      color: string | CanvasGradient,
      maxWidth: number,
      maxLines: number,
      lineH: number,
    ) => {
      let size = baseSize
      for (let attempt = 0; attempt < 24; attempt += 1) {
        ctx.font = `${weight} ${size}px ${serif ? SERIF : FONT}`
        const lines = wrapLines(text, maxWidth)
        if (lines.length <= maxLines || size <= 20) {
          const used = lines.slice(0, maxLines)
          ctx.fillStyle = color
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          const lh = lineH * (size / baseSize)
          const start = yCenter - ((used.length - 1) * lh) / 2
          used.forEach((ln, i) => ctx.fillText(ln, W / 2, start + i * lh))
          return
        }
        size -= 2
      }
    }

    // 상단 브랜드
    drawCenteredFitting('Destiny & Tarot', 96, 44, gold, W - 120, true)
    drawCenteredFitting(`✦ ${t('palm.result.eyebrow')} ✦`, 162, 30, '#f7e7a8', W - 100)

    // 손금 메달리온
    const cx = W / 2
    const cy = 530
    const R = 225
    const ringGrad = ctx.createLinearGradient(0, cy - R, 0, cy + R)
    ringGrad.addColorStop(0, '#fff8dc')
    ringGrad.addColorStop(0.4, '#e8c86a')
    ringGrad.addColorStop(1, '#a9822b')

    const disc = ctx.createRadialGradient(cx, cy, 0, cx, cy, R)
    disc.addColorStop(0, 'rgba(74,47,158,0.9)')
    disc.addColorStop(0.55, 'rgba(13,20,68,0.9)')
    disc.addColorStop(1, 'rgba(6,10,38,0.95)')
    ctx.fillStyle = disc
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = ringGrad
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(212,175,55,0.45)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, R - 26, 0, Math.PI * 2)
    ctx.stroke()

    // 손 실루엣 + 세 갈래 선 (원래 좌표 → 메달리온 안으로 축소 이동)
    const handScale = 1.36
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(handScale, handScale)
    ctx.translate(-142, -145)
    const handPath = new Path2D(PALM_ART.handPath)
    ctx.fillStyle = 'rgba(124,58,237,0.28)'
    ctx.fill(handPath)
    ctx.strokeStyle = 'rgba(247,231,168,0.78)'
    ctx.lineWidth = 1.5
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.stroke(handPath)
    for (const line of PALM_LINE_ORDER) {
      const optId = result.selection[line]
      const c = PALM_LINE_COLORS[line]
      const grad = ctx.createLinearGradient(0, 0, 240, 260)
      grad.addColorStop(0, c.from)
      grad.addColorStop(0.55, c.mid)
      grad.addColorStop(1, c.to)
      ctx.strokeStyle = grad
      ctx.lineWidth = PALM_ART.strokeWidth[optId]
      ctx.shadowColor = c.glow
      ctx.shadowBlur = 16
      for (const d of PALM_ART.lines[optId]) {
        ctx.stroke(new Path2D(d))
      }
      ctx.shadowBlur = 0
    }
    ctx.restore()

    // 종합 유형명
    drawWrappedCentered(typeName, 838, 66, 800, true, gold, W - 110, 2, 74)
    // 한 줄 설명
    drawWrappedCentered(t(`palm.tagline.${result.topStat}`), 940, 32, 600, false, '#e6d8ff', W - 140, 2, 42)
    // 세 선 이름
    const comboText = PALM_LINE_ORDER.map((line) => t(`palm.opt.${result.selection[line]}.name`)).join(' + ')
    drawCenteredFitting(comboText, 1020, 25, '#f7e7a8', W - 130)

    // 4대 지수 카드
    const sx = 70
    const sw = W - 140
    const sy = 1066
    const rowH = 70
    const sh = 44 + rowH * 4 + 14
    ctx.fillStyle = 'rgba(9,14,44,0.86)'
    ctx.strokeStyle = 'rgba(212,175,55,0.6)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(sx, sy, sw, sh, 30)
    ctx.fill()
    ctx.stroke()

    ctx.textBaseline = 'middle'
    ctx.textAlign = isRtl ? 'right' : 'left'
    ctx.font = `800 24px ${FONT}`
    ctx.fillStyle = '#f7e7a8'
    ctx.fillText(`✦ ${t('palm.stats.title')}`, isRtl ? W - 110 : 110, sy + 38)
    ctx.textAlign = isRtl ? 'left' : 'right'
    ctx.font = `700 22px ${FONT}`
    ctx.fillStyle = '#cdbb8d'
    ctx.fillText(`${t('palm.score.label')} ${result.total}${t('palm.score.unit')}`, isRtl ? 110 : W - 110, sy + 38)

    const statGrads: Record<PalmStatKey, [string, string]> = {
      wealth: ['#8d5b1c', '#fff0b8'],
      love: ['#8a3f66', '#ffe2ef'],
      health: ['#1e6b52', '#d1fae5'],
      drive: ['#4a2b9c', '#efe3ff'],
    }
    PALM_STAT_KEYS.forEach((key, i) => {
      const ry = sy + 76 + i * rowH
      const val = result.stats[key]
      ctx.textAlign = isRtl ? 'right' : 'left'
      ctx.font = `700 27px ${FONT}`
      ctx.fillStyle = '#f0e2b6'
      ctx.fillText(t(`palm.stat.${key}`), isRtl ? W - 110 : 110, ry)
      ctx.textAlign = isRtl ? 'left' : 'right'
      ctx.font = `800 28px ${SERIF}`
      ctx.fillStyle = '#ffe9a8'
      ctx.fillText(String(val), isRtl ? 110 : W - 110, ry)

      const tx = 110
      const tw = W - 220
      const ty = ry + 30
      ctx.fillStyle = 'rgba(255,255,255,0.12)'
      ctx.beginPath()
      ctx.roundRect(tx, ty, tw, 12, 6)
      ctx.fill()
      const bar = ctx.createLinearGradient(tx, 0, tx + tw, 0)
      bar.addColorStop(0, statGrads[key][0])
      bar.addColorStop(1, statGrads[key][1])
      ctx.fillStyle = bar
      ctx.beginPath()
      ctx.roundRect(tx, ty, Math.max(18, (tw * val) / 100), 12, 6)
      ctx.fill()
    })

    // 종합 한 줄 마무리
    drawWrappedCentered(t(`palm.closing.${result.topStat}`), 1535, 30, 500, false, '#e9e1ff', W - 150, 2, 44)

    // 키워드 배지 3개
    const keywords = PALM_LINE_ORDER.map((line) => `# ${t(`palm.kw.${result.selection[line]}`)}`)
    ctx.font = `700 24px ${FONT}`
    const kwWidths = keywords.map((k) => ctx.measureText(k).width + 44)
    const kwGap = 16
    const totalKw = kwWidths.reduce((a, b) => a + b, 0) + kwGap * (keywords.length - 1)
    let kx = (W - totalKw) / 2
    keywords.forEach((k, i) => {
      const w = kwWidths[i]
      ctx.fillStyle = 'rgba(212,175,55,0.12)'
      ctx.strokeStyle = 'rgba(212,175,55,0.4)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(kx, 1646, w, 46, 23)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#ffe9a8'
      ctx.textAlign = 'center'
      ctx.fillText(k, kx + w / 2, 1670)
      kx += w + kwGap
    })

    // 고지 + 도메인
    drawWrappedCentered(t('palm.card.disclaimer'), 1770, 22, 600, false, '#b9add6', W - 150, 2, 32)
    drawCenteredFitting('✦ destiny-tarot.kr ✦', 1860, 24, '#f7e7a8', W - 160)

    return canvas.toDataURL('image/png')
  }, [result, isRtl, t, typeName])

  /**
   * 카드 PNG를 서버(POST /api/share-card)에 임시 보관하고 https 주소를 받는다.
   * 같은 카드(dataUrl)에 대해서는 한 번만 업로드한다.
   */
  const prepareShareUrl = useCallback(
    async (dataUrl: string): Promise<ShareCardRemote | null> => {
      if (shareRemoteSourceRef.current === dataUrl && shareUploadPromiseRef.current) {
        return shareUploadPromiseRef.current
      }
      const gen = shareGenRef.current
      const name = `destiny-tarot-palm-${result?.comboIndex ?? 0}`
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const trimSlash = (p: string) => p.replace(/\/$/, '')
      const promise = (async (): Promise<ShareCardRemote | null> => {
        try {
          const res = await fetch('/api/share-card', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dataUrl, name }),
          })
          if (!res.ok) {
            console.error('[palm-reading] share card upload status', res.status)
            return null
          }
          const json = (await res.json()) as {
            id?: string
            downloadUrl?: string
            viewUrl?: string
            pageUrl?: string
          }
          if (!json?.id || !json.downloadUrl || !json.viewUrl) return null
          const pageBase =
            typeof json.pageUrl === 'string' && json.pageUrl
              ? json.pageUrl
              : `${json.viewUrl}&page=1&name=${name}`
          const pageAbs = pageBase.startsWith('http') ? pageBase : `${trimSlash(origin)}${pageBase}`
          const pageUrl = `${pageAbs}${pageAbs.includes('?') ? '&' : '?'}lang=${encodeURIComponent(language)}`
          const remote: ShareCardRemote = {
            id: json.id,
            downloadUrl: json.downloadUrl.startsWith('http')
              ? json.downloadUrl
              : `${trimSlash(origin)}${json.downloadUrl}`,
            viewUrl: json.viewUrl.startsWith('http') ? json.viewUrl : `${trimSlash(origin)}${json.viewUrl}`,
            pageUrl,
          }
          if (shareGenRef.current === gen) setShareRemote(remote)
          return remote
        } catch (error) {
          console.error('[palm-reading] share card upload failed', error)
          return null
        }
      })()
      shareRemoteSourceRef.current = dataUrl
      shareUploadPromiseRef.current = promise
      setShareUploading(true)
      void promise.finally(() => {
        if (shareGenRef.current === gen) setShareUploading(false)
      })
      return promise
    },
    [result, language],
  )

  const clickDownloadAnchor = useCallback((href: string, filename: string): void => {
    try {
      const a = document.createElement('a')
      a.href = href
      a.download = filename
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (error) {
      console.error('[palm-reading] download failed', error)
    }
  }, [])

  const handleOpenShare = useCallback(async () => {
    if (!result) return
    clearShareNotice()
    shareGenRef.current += 1
    shareRemoteSourceRef.current = null
    shareUploadPromiseRef.current = null
    setShareRemote(null)
    setShareUploading(false)
    setShareOpen(true)
    setShareError(false)
    setShareBusy(true)
    setShareDataUrl(null)
    try {
      const url = await buildShareCard()
      if (!url) throw new Error('no canvas')
      setShareDataUrl(url)
      void prepareShareUrl(url)
    } catch (error) {
      console.error('[palm-reading] share card failed', error)
      setShareError(true)
    } finally {
      setShareBusy(false)
    }
  }, [result, buildShareCard, clearShareNotice, prepareShareUrl])

  const closeShareModal = useCallback(() => {
    clearShareNotice()
    shareGenRef.current += 1
    shareRemoteSourceRef.current = null
    shareUploadPromiseRef.current = null
    setShareRemote(null)
    setShareUploading(false)
    setShareOpen(false)
  }, [clearShareNotice])

  const handleDownloadCard = useCallback(async () => {
    if (!shareDataUrl) return
    const filename = `destiny-tarot-palm-${result?.comboIndex ?? 0}.png`

    let remote = shareRemote
    if (!remote && isPiApp) remote = await prepareShareUrl(shareDataUrl)

    if (isPiApp) {
      if (!remote) {
        showShareNotice(t('palm.share.urlError'))
        return
      }
      clickDownloadAnchor(remote.downloadUrl, filename)
      const copied = await copyTextToClipboard(remote.downloadUrl)
      showShareNotice(copied ? t('palm.share.urlCopied') : remote.downloadUrl)
      return
    }

    clickDownloadAnchor(remote?.downloadUrl ?? shareDataUrl, filename)
    if (isMobileUa && !remote) {
      showShareNotice(t('palm.share.hint'))
    }
  }, [
    shareDataUrl,
    shareRemote,
    isPiApp,
    isMobileUa,
    result,
    prepareShareUrl,
    clickDownloadAnchor,
    t,
    showShareNotice,
  ])

  const handleCopyShareUrl = useCallback(async () => {
    if (!shareDataUrl) return
    let remote = shareRemote
    if (!remote) remote = await prepareShareUrl(shareDataUrl)
    if (!remote) {
      showShareNotice(t('palm.share.urlError'))
      return
    }
    const copied = await copyTextToClipboard(remote.downloadUrl)
    showShareNotice(copied ? t('palm.share.urlCopied') : remote.downloadUrl)
  }, [shareDataUrl, shareRemote, prepareShareUrl, showShareNotice, t])

  const handleOpenShareUrl = useCallback(async () => {
    if (!shareDataUrl) return
    let remote = shareRemote
    if (!remote) remote = await prepareShareUrl(shareDataUrl)
    if (!remote) {
      showShareNotice(t('palm.share.urlError'))
      return
    }
    try {
      window.open(remote.pageUrl, '_blank', 'noopener,noreferrer')
    } catch (error) {
      console.error('[palm-reading] open share url failed', error)
    }
  }, [shareDataUrl, shareRemote, prepareShareUrl, showShareNotice, t])

  const handleNativeShareCard = useCallback(async () => {
    if (!shareDataUrl) return
    const shareTitle = result ? `${t('palm.title')} ✦ ${typeName}` : t('palm.title')
    const link = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : ''
    const shareText = link ? `${shareTitle}\n${link}` : shareTitle

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      let triedFileShare = false
      try {
        const blob = await (await fetch(shareDataUrl)).blob()
        const file = new File([blob], 'destiny-tarot-palm.png', { type: 'image/png' })
        const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean }
        if (nav.canShare?.({ files: [file] })) {
          triedFileShare = true
          await navigator.share({ files: [file], title: shareTitle, text: shareText })
          return
        }
      } catch {
        if (triedFileShare) {
          await copyTextToClipboard(shareText)
          showShareNotice(isPiApp ? t('palm.share.linkCopied') : t('palm.share.copiedToast'))
          return
        }
      }
      try {
        await navigator.share({ title: shareTitle, text: shareText })
        return
      } catch {
        /* 문구 공유도 거절·예외 → 클립보드 폴백 */
      }
    }
    await copyTextToClipboard(shareText)
    showShareNotice(isPiApp ? t('palm.share.linkCopied') : t('palm.share.copiedToast'))
  }, [shareDataUrl, result, typeName, isPiApp, showShareNotice, t])

  /* ── 렌더 조각 ─────────────────────────────────────────────────────────── */

  const keepAllWordBreak: React.CSSProperties['wordBreak'] =
    language === 'ko' || language === 'ja' || language === 'zh' ? 'keep-all' : 'normal'

  const renderHeader = (subtitleKey: string) => (
    <div style={{ textAlign: 'center', marginTop: 2 }}>
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
          fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', color: '#f7e7a8',
          textShadow: '0 0 12px rgba(212,175,55,0.45)',
        }}
      >
        <span style={{ width: 22, height: 1, background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.85))' }} />
        <span style={{ color: '#fbbf24', fontSize: 8 }}>✦</span>
        {t('palm.eyebrow')}
        <span style={{ color: '#fbbf24', fontSize: 8 }}>✦</span>
        <span style={{ width: 22, height: 1, background: 'linear-gradient(90deg, rgba(212,175,55,0.85), transparent)' }} />
      </div>
      <h2
        style={{
          marginTop: 4, fontSize: 26, lineHeight: 1.15, fontWeight: 800,
          fontFamily: FONT_DISPLAY,
          ...GOLD_TEXT_STYLE,
        }}
      >
        {t('palm.title')}
      </h2>
      <p dir="auto" style={{ marginTop: 5, fontSize: 11.5, lineHeight: 1.5, color: '#d9cdf7', padding: '0 6px' }}>
        {t(subtitleKey)}
      </p>
    </div>
  )

  const nextDisabled = !currentSelected || (stage === 2 && !allSelected)
  const nextLabel = stage === 0 ? t('palm.next.heart') : stage === 1 ? t('palm.next.head') : t('palm.viewResult')

  const selectView = (
    <div data-palm-step={stage + 1} style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      {renderHeader('palm.subtitle')}

      {/* 신뢰 배지 */}
      <div
        style={{
          minHeight: 30, padding: '5px 10px', borderRadius: 999,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          fontSize: 11.3, fontWeight: 700, letterSpacing: '-0.01em', color: '#f7e7a8',
          background: 'linear-gradient(180deg, rgba(21,32,82,0.74) 0%, rgba(9,14,42,0.82) 100%)',
          border: '1px solid rgba(212,175,55,0.55)',
          boxShadow: '0 6px 18px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.12)',
          textShadow: '0 0 10px rgba(212,175,55,0.35)',
          textAlign: 'center', lineHeight: 1.35,
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} aria-hidden="true">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 018 0v3" />
        </svg>
        <span>{t('palm.trust')}</span>
      </div>

      {/* 단계 헤더 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
          <span
            data-palm="step-num"
            style={{
              fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 14, letterSpacing: '0.06em',
              color: '#ffe9a8', textShadow: '0 0 12px rgba(251,191,36,0.5)', whiteSpace: 'nowrap',
            }}
          >
            {fillVars(t('palm.stepNum'), { n: stage + 1 })}
          </span>
          <span style={{ fontSize: 13.8, fontWeight: 800, color: '#f6f1e3', lineHeight: 1.25 }}>
            {t(`palm.step.${currentLine}`)}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }} aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <i
              key={i}
              style={{
                display: 'block', width: i === stage ? 24 : 16, height: 4, borderRadius: 999,
                background: i <= stage ? 'linear-gradient(90deg, #fff0b8, #d4af37)' : 'rgba(247,231,168,0.18)',
                boxShadow: i === stage ? '0 0 10px rgba(251,191,36,0.6)' : 'none',
              }}
            />
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: -4 }}>
        <span style={{ fontSize: 9.5, fontWeight: 700, color: 'rgba(247,231,168,0.6)', letterSpacing: '0.03em', lineHeight: 1.3 }}>
          {t('palm.stepFlow')}
        </span>
        {stage > 0 && (
          <button
            type="button"
            data-palm="prev"
            onClick={handlePrev}
            style={{
              borderRadius: 999, padding: '4px 10px', fontSize: 10.5, fontWeight: 700,
              background: 'rgba(28,14,58,0.85)', color: '#e9d9a3',
              border: '1px solid rgba(212,175,55,0.42)', cursor: 'pointer', flexShrink: 0,
            }}
          >
            ← {t('palm.prev')}
          </button>
        )}
      </div>

      {/* 손금 지도 */}
      <div
        style={{
          position: 'relative', borderRadius: 24, overflow: 'hidden', height: 236,
          background:
            'radial-gradient(58% 66% at 44% 54%, rgba(88,52,186,0.30) 0%, rgba(26,22,86,0.18) 46%, transparent 76%), linear-gradient(180deg, rgba(19,28,74,0.72) 0%, rgba(8,12,38,0.84) 100%)',
          border: '1px solid rgba(212,175,55,0.42)',
          boxShadow: '0 12px 32px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.11), inset 0 0 40px rgba(2,6,24,0.32)',
        }}
      >
        <div
          style={{
            position: 'absolute', top: 10, left: 14, right: 14, display: 'flex', justifyContent: 'space-between', gap: 8,
            fontFamily: FONT_DISPLAY, fontSize: 8, fontWeight: 700, letterSpacing: '0.16em',
            color: 'rgba(247,231,168,0.5)', pointerEvents: 'none',
          }}
        >
          <span>{t('palm.mapTop')}</span>
          <span>{stage + 1} / 3</span>
        </div>
        <div
          style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '22px 12px 8px',
          }}
        >
          <div style={{ width: '100%', maxWidth: 212, height: '100%' }}>
            <PalmMapSvg stage={currentLine} sel={sel} />
          </div>
        </div>
      </div>

      {/* 선 범례 칩 */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
        {PALM_LINE_ORDER.map((line) => {
          const c = PALM_LINE_COLORS[line]
          const chosen = sel[line]
          const isActive = line === currentLine
          return (
            <span
              key={line}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 9px', borderRadius: 999,
                fontSize: 10, fontWeight: 800, lineHeight: 1.2,
                color: chosen ? '#fff7dc' : isActive ? '#ffe9a8' : 'rgba(246,241,227,0.66)',
                background: chosen ? 'rgba(9,14,42,0.86)' : 'rgba(9,14,42,0.5)',
                border: `1px solid ${chosen ? c.mid : isActive ? 'rgba(247,231,168,0.55)' : 'rgba(212,175,55,0.24)'}`,
                boxShadow: isActive ? `0 0 12px ${c.glow}` : 'none',
              }}
            >
              <i
                style={{
                  display: 'block', width: 7, height: 7, borderRadius: '50%',
                  background: `linear-gradient(135deg, ${c.from}, ${c.to})`,
                  boxShadow: `0 0 6px ${c.glow}`, flexShrink: 0,
                }}
              />
              {t(`palm.line.${line}`)}
              {chosen ? ' ✓' : ''}
            </span>
          )
        })}
      </div>

      {/* 고르기 안내 */}
      <p dir="auto" style={{ margin: 0, fontSize: 11.3, lineHeight: 1.5, color: '#d9cdf7', textAlign: 'center', padding: '0 4px' }}>
        {t('palm.selectHint')}
      </p>

      {/* 선택지 4개 */}
      <div role="group" aria-label={t(`palm.step.${currentLine}`)} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
        {currentOptions.map((opt) => {
          const isSel = currentSelected === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              data-palm={`option-${opt.id}`}
              aria-pressed={isSel}
              onClick={() => handleSelect(currentLine, opt.id)}
              style={{
                position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 6,
                padding: '9px 9px 10px', minHeight: 92, borderRadius: 16,
                textAlign: isRtl ? 'right' : 'left', cursor: 'pointer', fontFamily: 'inherit',
                border: isSel ? '1.5px solid rgba(255,233,168,0.95)' : '1px solid rgba(212,175,55,0.25)',
                background: isSel
                  ? 'linear-gradient(180deg, rgba(84,54,148,0.58) 0%, rgba(29,21,82,0.82) 100%)'
                  : 'linear-gradient(180deg, rgba(19,28,74,0.64) 0%, rgba(8,12,38,0.76) 100%)',
                boxShadow: isSel
                  ? '0 0 0 3px rgba(212,175,55,0.11), 0 8px 22px rgba(2,6,24,0.45), 0 0 24px rgba(212,175,55,0.20), inset 0 1px 0 rgba(255,255,255,0.18)'
                  : '0 6px 16px rgba(2,6,24,0.34), inset 0 1px 0 rgba(255,255,255,0.08)',
                transform: isSel ? 'scale(1.015)' : 'scale(1)',
                transition: 'transform .16s ease, box-shadow .16s ease, border-color .16s ease',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                <span
                  style={{
                    width: 42, height: 42, flexShrink: 0, borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: isSel
                      ? 'radial-gradient(circle at 50% 46%, rgba(251,191,36,0.22) 0%, rgba(30,20,80,0.62) 74%)'
                      : 'radial-gradient(circle at 50% 46%, rgba(124,58,237,0.24) 0%, rgba(9,14,42,0.45) 74%)',
                    border: `1px solid ${isSel ? 'rgba(255,233,168,0.7)' : 'rgba(212,175,55,0.22)'}`,
                  }}
                >
                  <PalmMiniSvg optionId={opt.id} active={isSel} />
                </span>
                <span
                  data-palm-opt-title
                  dir="auto"
                  style={{
                    minWidth: 0, flex: 1, fontSize: 12.2, fontWeight: 800, lineHeight: 1.25,
                    color: isSel ? '#fff3c4' : '#f0e4c4',
                    textShadow: isSel ? '0 0 10px rgba(251,191,36,0.35)' : 'none',
                    overflowWrap: 'anywhere', wordBreak: 'normal',
                  }}
                >
                  {t(`palm.opt.${opt.id}.name`)}
                </span>
              </span>
              <span
                dir="auto"
                data-palm-opt-desc
                style={{
                  display: 'block', fontSize: 9.8, fontWeight: 500, lineHeight: 1.35,
                  color: isSel ? 'rgba(255,243,196,0.88)' : 'rgba(246,241,227,0.62)',
                  overflowWrap: 'anywhere',
                }}
              >
                {t(`palm.opt.${opt.id}.desc`)}
              </span>
              {isSel && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute', top: 6, ...(isRtl ? { left: 6 } : { right: 6 }),
                    width: 15, height: 15, borderRadius: '50%',
                    background: 'radial-gradient(circle at 35% 30%, #fff6d0, #e9c45c 60%, #b88822 100%)',
                    boxShadow: '0 0 8px rgba(251,191,36,0.6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#332000', fontSize: 9, fontWeight: 900, lineHeight: 1,
                  }}
                >
                  ✓
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* 다음 / 결과 보기 */}
      <button
        type="button"
        data-palm="next"
        disabled={nextDisabled}
        onClick={handleNext}
        style={{
          marginTop: 2, minHeight: 46, padding: '8px 12px', borderRadius: 15, width: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
          fontSize: 13.5, fontWeight: 800, letterSpacing: '-0.01em', lineHeight: 1.25,
          color: nextDisabled ? 'rgba(58,33,0,0.55)' : '#3a2100',
          background: nextDisabled
            ? 'linear-gradient(180deg, rgba(196,175,120,0.55) 0%, rgba(140,118,64,0.55) 100%)'
            : 'linear-gradient(180deg, #fff3c3 0%, #f6da85 32%, #e1b84b 63%, #c3972d 100%)',
          border: nextDisabled ? '1px solid rgba(255,241,191,0.3)' : '1px solid #fff1bf',
          boxShadow: nextDisabled
            ? 'none'
            : '0 8px 22px rgba(212,175,55,0.32), 0 2px 0 rgba(86,54,4,0.55), inset 0 1px 0 rgba(255,255,255,0.75)',
          textShadow: nextDisabled ? 'none' : '0 1px 0 rgba(255,247,214,0.55)',
          cursor: nextDisabled ? 'not-allowed' : 'pointer',
        }}
      >
        {stage === 2 && <span aria-hidden="true">✦</span>}
        <span>{nextLabel}</span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isRtl ? 'scaleX(-1)' : 'none' }} aria-hidden="true">
          <path d="M5 12h14m0 0l-5-5m5 5l-5 5" />
        </svg>
      </button>

      <p dir="auto" style={{ margin: '2px 0 0', fontSize: 9.4, lineHeight: 1.55, color: 'rgba(247,231,168,0.56)', textAlign: 'center', padding: '0 4px' }}>
        {t('palm.disclaimer')}
      </p>
    </div>
  )

  /* ── 결과 렌더 ─────────────────────────────────────────────────────────── */

  const listCard = (
    titleKey: string,
    kind: 'strength' | 'caution' | 'tip',
    icon: string,
    accent: string,
    iconBg: string,
  ) => {
    if (!result) return null
    return (
      <section
        data-palm={`card-${kind}`}
        style={{
          borderRadius: 20, padding: '11px 14px 8px',
          background: 'linear-gradient(180deg, rgba(18,26,70,0.72) 0%, rgba(8,12,38,0.84) 100%)',
          border: '1px solid rgba(212,175,55,0.34)',
          boxShadow: '0 10px 26px rgba(2,6,24,0.4), inset 0 1px 0 rgba(255,255,255,0.09)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 2 }}>
          <span
            aria-hidden="true"
            style={{
              width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 900, color: '#1a1206', background: iconBg,
              boxShadow: `0 0 10px ${accent}66`,
            }}
          >
            {icon}
          </span>
          <h3 style={{ margin: 0, fontSize: 12.5, fontWeight: 800, letterSpacing: '0.06em', color: '#f3d98d' }}>
            {t(titleKey)}
          </h3>
        </div>
        {PALM_LINE_ORDER.map((line, i) => {
          const optId = result.selection[line]
          const c = PALM_LINE_COLORS[line]
          return (
            <div
              key={line}
              style={{
                display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 0 9px',
                borderTop: i > 0 ? '1px solid rgba(212,175,55,0.14)' : 'none',
              }}
            >
              <span
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4, alignSelf: 'flex-start',
                  padding: '2px 7px', borderRadius: 999, fontSize: 9, fontWeight: 800, lineHeight: 1.25,
                  color: '#fff7dc', background: 'rgba(9,14,42,0.72)', border: `1px solid ${c.mid}`,
                }}
              >
                <i style={{ display: 'block', width: 6, height: 6, borderRadius: '50%', background: `linear-gradient(135deg, ${c.from}, ${c.to})`, flexShrink: 0 }} />
                {t(`palm.line.${line}`)}
              </span>
              <span dir="auto" style={{ fontSize: 11.6, lineHeight: 1.58, color: 'rgba(246,241,227,0.88)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>
                {t(`palm.${kind}.${optId}`)}
              </span>
            </div>
          )
        })}
      </section>
    )
  }

  const resultView = result ? (
    <div ref={resultRef} data-palm="result" className="scroll-mt-4" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      {/* 상단: 완료 배지 + 다시 하기 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 999,
            fontSize: 10, fontWeight: 800, color: '#3a2100',
            background: 'linear-gradient(180deg, #fff3c3, #e6c05a)',
            boxShadow: '0 0 10px rgba(251,191,36,0.35)',
          }}
        >
          ✓ {t('palm.result.badge')}
        </span>
        <button
          type="button"
          data-palm="back-to-select"
          onClick={handleBackToSelect}
          style={{
            borderRadius: 999, padding: '4px 10px', fontSize: 10.5, fontWeight: 700,
            background: 'rgba(28,14,58,0.85)', color: '#e9d9a3',
            border: '1px solid rgba(212,175,55,0.42)', cursor: 'pointer',
          }}
        >
          ← {t('palm.prev')}
        </button>
      </div>

      {/* 결과 히어로 */}
      <section
        style={{
          position: 'relative', overflow: 'hidden', borderRadius: 22, padding: '13px 14px',
          display: 'flex', alignItems: 'center', gap: 12,
          background:
            'radial-gradient(64% 100% at 12% 44%, rgba(124,58,237,0.30) 0%, transparent 70%), linear-gradient(180deg, rgba(21,32,82,0.78) 0%, rgba(9,14,42,0.86) 100%)',
          border: '1px solid rgba(212,175,55,0.48)',
          boxShadow: '0 12px 30px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.13), 0 0 28px rgba(212,175,55,0.08)',
        }}
      >
        <div
          style={{
            width: 82, height: 104, flexShrink: 0, borderRadius: 18,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 6,
            background: 'radial-gradient(circle at 50% 48%, rgba(124,58,237,0.34) 0%, rgba(7,11,38,0.68) 76%)',
            border: '1px solid rgba(212,175,55,0.45)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 0 18px rgba(212,175,55,0.14)',
          }}
        >
          <PalmMapSvg stage={null} sel={result.selection} allDone />
        </div>
        <div style={{ flex: 1, minWidth: 0, position: 'relative', zIndex: 1 }}>
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: 9.5, fontWeight: 700, letterSpacing: '0.16em', color: 'rgba(247,224,150,0.72)',
            }}
          >
            <span style={{ width: 14, height: 1, background: 'rgba(212,175,55,0.7)', flexShrink: 0 }} />
            {t('palm.result.eyebrow')}
          </div>
          <h2
            data-palm="type-name"
            dir="auto"
            style={{
              margin: '5px 0 0', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 22, lineHeight: 1.18,
              letterSpacing: '0.005em', ...GOLD_TEXT_STYLE, overflowWrap: 'anywhere',
            }}
          >
            {typeName}
          </h2>
          <div
            data-palm="tagline"
            dir="auto"
            style={{ marginTop: 6, fontSize: 10.8, fontWeight: 600, color: 'rgba(246,241,227,0.74)', lineHeight: 1.45 }}
          >
            {t(`palm.tagline.${result.topStat}`)}
          </div>
        </div>
      </section>

      {/* 조합 스트립 */}
      <section
        style={{
          position: 'relative', borderRadius: 16, padding: '9px 13px 10px',
          background: 'linear-gradient(180deg, rgba(16,23,60,0.68) 0%, rgba(7,10,32,0.8) 100%)',
          border: '1px solid rgba(212,175,55,0.28)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
        }}
      >
        <div
          style={{
            display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 6px',
            fontSize: 11.4, fontWeight: 700, color: 'rgba(246,241,227,0.9)', lineHeight: 1.45,
          }}
        >
          {PALM_LINE_ORDER.map((line, i) => (
            <span key={line} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {i > 0 && <span style={{ color: 'rgba(247,231,168,0.62)', fontWeight: 500 }}>+</span>}
              <span>{t(`palm.opt.${result.selection[line]}.name`)}</span>
            </span>
          ))}
        </div>
        <div style={{ marginTop: 5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
          <div
            dir="auto"
            style={{
              display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap',
              fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 14.5, letterSpacing: '0.02em',
              color: '#ffe9a8', textShadow: '0 0 12px rgba(251,191,36,0.35)',
            }}
          >
            <span style={{ fontFamily: FONT_SANS, fontWeight: 700, color: 'rgba(247,231,168,0.62)', fontSize: 12 }}>→</span>
            {typeName}
          </div>
          <div style={{ fontSize: 9, fontWeight: 600, color: 'rgba(246,241,227,0.45)', letterSpacing: '0.04em' }}>
            {t('palm.result.comboNote')}
          </div>
        </div>
      </section>

      {/* 4대 지수 */}
      <section
        style={{
          borderRadius: 20, padding: '11px 14px 9px',
          background: 'linear-gradient(180deg, rgba(18,26,70,0.72) 0%, rgba(8,12,38,0.84) 100%)',
          border: '1px solid rgba(212,175,55,0.34)',
          boxShadow: '0 10px 26px rgba(2,6,24,0.4), inset 0 1px 0 rgba(255,255,255,0.09)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800, letterSpacing: '0.07em', color: '#f3d98d', lineHeight: 1.3 }}>
            <span style={{ width: 4, height: 4, background: '#f3d98d', transform: 'rotate(45deg)', boxShadow: '0 0 6px rgba(251,191,36,.7)', flexShrink: 0 }} />
            {t('palm.stats.title')}
          </div>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'rgba(246,241,227,0.56)', whiteSpace: 'nowrap' }}>
            {t('palm.score.label')}{' '}
            <b data-palm="total-score" style={{ color: '#ffe9a8', fontFamily: FONT_DISPLAY, fontSize: 13 }}>{result.total}</b>
            {t('palm.score.unit')}
          </div>
        </div>
        {PALM_STAT_KEYS.map((key) => {
          const val = result.stats[key]
          const visual = STAT_VISUALS[key]
          return (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 9, minHeight: 26, marginTop: 6 }}>
              <span
                style={{
                  flex: '0 0 auto', minWidth: 48, maxWidth: 78, fontSize: 11.2, fontWeight: 700,
                  color: 'rgba(246,241,227,0.88)', lineHeight: 1.2,
                }}
              >
                {t(`palm.stat.${key}`)}
              </span>
              <div
                style={{
                  flex: 1, height: 7, borderRadius: 999, background: 'rgba(247,231,168,0.11)',
                  boxShadow: 'inset 0 1px 2px rgba(0,0,0,.55)', overflow: 'hidden',
                }}
              >
                <div
                  data-palm-bar={key}
                  style={{
                    width: `${val}%`, height: '100%', borderRadius: 999,
                    background: visual.grad, boxShadow: `0 0 10px ${visual.glow}`,
                  }}
                />
              </div>
              <span
                data-palm-stat={key}
                style={{
                  width: 27, flexShrink: 0, textAlign: 'right', fontFamily: FONT_DISPLAY, fontWeight: 700,
                  fontSize: 12, color: '#ffe9a8', fontVariantNumeric: 'tabular-nums',
                }}
              >
                {val}
              </span>
            </div>
          )
        })}
      </section>

      {/* 종합 풀이 */}
      <section
        style={{
          borderRadius: 20, padding: '11px 14px 12px',
          background:
            'radial-gradient(60% 80% at 94% 0%, rgba(212,175,55,0.14) 0%, transparent 64%), linear-gradient(180deg, rgba(25,26,76,0.72) 0%, rgba(8,11,36,0.86) 100%)',
          border: '1px solid rgba(212,175,55,0.36)',
          boxShadow: '0 10px 26px rgba(2,6,24,0.4), inset 0 1px 0 rgba(255,255,255,0.09)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            aria-hidden="true"
            style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, lineHeight: 1,
              background: 'radial-gradient(circle at 34% 28%, #fff5c8 0%, #f2d273 34%, #d4a436 70%, #9f7721 100%)',
              border: '1px solid #fff0b4',
              boxShadow: '0 0 0 2px rgba(8,11,36,0.8), 0 0 0 3px rgba(212,175,55,0.4), 0 0 12px rgba(251,191,36,0.35)',
            }}
          >
            ✋
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 13.5, letterSpacing: '0.02em', color: '#ffe9a8', lineHeight: 1.2 }}>
              {t('palm.summary.title')}
            </div>
            <div style={{ marginTop: 2, fontSize: 9.2, fontWeight: 600, letterSpacing: '0.04em', color: 'rgba(246,241,227,0.48)', lineHeight: 1.3 }}>
              {t('palm.summary.sub')}
            </div>
          </div>
        </div>
        <p
          data-palm="summary-text"
          dir="auto"
          style={{
            margin: '9px 0 0', fontSize: 12, fontWeight: 500, lineHeight: 1.74,
            color: 'rgba(246,241,227,0.88)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere',
          }}
        >
          {t(`palm.read.${result.selection.life}`)} {t(`palm.read.${result.selection.heart}`)}{' '}
          {t(`palm.read.${result.selection.head}`)} {t(`palm.closing.${result.topStat}`)}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 9 }}>
          {PALM_LINE_ORDER.map((line) => (
            <span
              key={line}
              style={{
                padding: '3px 8px', borderRadius: 999, fontSize: 9.6, fontWeight: 700, letterSpacing: '0.01em',
                color: 'rgba(255,233,168,0.92)', background: 'rgba(212,175,55,0.10)',
                border: '1px solid rgba(212,175,55,0.28)',
              }}
            >
              #{t(`palm.kw.${result.selection[line]}`)}
            </span>
          ))}
        </div>
      </section>

      {/* 강점 · 주의 · 오늘의 팁 */}
      {listCard('palm.strength.title', 'strength', '✦', '#fbbf24', 'linear-gradient(180deg, #fff3c4, #e6c05a)')}
      {listCard('palm.caution.title', 'caution', '!', '#f472b6', 'linear-gradient(180deg, #ffe2ef, #f472b6)')}
      {listCard('palm.tip.title', 'tip', '☀', '#34d399', 'linear-gradient(180deg, #d1fae5, #34d399)')}

      {/* 고지 */}
      <p dir="auto" style={{ margin: '2px 0 0', fontSize: 9.4, lineHeight: 1.55, color: 'rgba(247,231,168,0.58)', textAlign: 'center', padding: '0 4px' }}>
        {t('palm.disclaimer')}
      </p>
      <p dir="auto" style={{ margin: 0, fontSize: 9.2, fontWeight: 600, color: 'rgba(247,231,168,0.5)', textAlign: 'center', padding: '0 4px' }}>
        {t('palm.note')}
      </p>

      {/* 버튼 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 2 }}>
        <button
          type="button"
          data-palm="save-card"
          onClick={handleOpenShare}
          style={{
            minHeight: 46, padding: '8px 12px', borderRadius: 15,
            border: '1px solid rgba(255,255,255,0.55)',
            background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
            color: '#33230a', fontWeight: 900, fontSize: 14.5, lineHeight: 1.25,
            boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.65)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 15V3M12 3L7.5 7.5M12 3L16.5 7.5" stroke="#33230a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 11v7.5C5 19.9 6.1 21 7.5 21h9c1.4 0 2.5-1.1 2.5-2.5V11" stroke="#33230a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t('palm.share.cta')}
        </button>
        <button
          type="button"
          data-palm="retry"
          onClick={handleRetry}
          style={{
            minHeight: 42, padding: '8px 12px', borderRadius: 14,
            background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
            border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8',
            fontWeight: 800, fontSize: 13.5, lineHeight: 1.25,
            boxShadow: '0 8px 22px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.14)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          ↺ {t('palm.retry')}
        </button>
      </div>
    </div>
  ) : null

  return (
    <div ref={sectionTopRef} data-palm="section" className="scroll-mt-4" dir={textDir} style={{ fontFamily: FONT_SANS }}>
      {!showResult && selectView}
      {showResult && resultView}

      {/* 카드 저장 모달 — 홈 컨테이너의 backdropFilter/transform을 피해 body로 포털 렌더 */}
      {shareOpen && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('palm.share.title')}
          data-palm="share-modal"
          dir={textDir}
          style={{
            position: 'fixed', inset: 0, zIndex: 80,
            background: 'rgba(3,6,20,0.82)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '18px 14px',
            overflowY: 'auto', WebkitOverflowScrolling: 'touch',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeShareModal()
          }}
        >
          <div
            style={{
              width: '100%', maxWidth: 380, margin: 'auto 0',
              ...GLASS_CARD_STYLE, padding: '14px 14px 16px',
              display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center',
            }}
          >
            <h3 dir="auto" style={{ fontSize: 15, fontWeight: 800, color: '#ffe9a8' }}>{t('palm.share.title')}</h3>
            {shareBusy && (
              <div role="status" style={{ padding: '36px 0', fontSize: 12, color: '#d9cdf7' }}>
                {t('palm.share.generating')}
              </div>
            )}
            {shareError && !shareBusy && (
              <div role="alert" style={{ padding: '24px 0', fontSize: 12, color: '#fda4af', fontWeight: 700 }}>
                {t('palm.share.error')}
              </div>
            )}
            {shareDataUrl && !shareBusy && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={isPiApp && shareRemote ? shareRemote.viewUrl : shareDataUrl}
                  alt={t('palm.share.title')}
                  data-palm="share-preview"
                  style={{
                    maxHeight: '52dvh', width: 'auto', maxWidth: '100%', borderRadius: 14,
                    border: '1px solid rgba(212,175,55,0.55)',
                    boxShadow: '0 12px 30px rgba(2,6,24,0.6)',
                    WebkitTouchCallout: 'default',
                    userSelect: 'auto',
                  }}
                />
                {isPiApp ? (
                  <>
                    <p
                      data-palm="share-hint"
                      dir="auto"
                      style={{ fontSize: 10.5, lineHeight: 1.45, color: '#c4b5e8', textAlign: 'center', margin: 0 }}
                    >
                      {t('palm.share.webviewHint')}
                    </p>
                    {shareUploading && !shareRemote && (
                      <p
                        data-palm="share-preparing"
                        role="status"
                        aria-live="polite"
                        dir="auto"
                        style={{ fontSize: 10.5, lineHeight: 1.4, color: '#f7e7a8', textAlign: 'center', margin: 0 }}
                      >
                        {t('palm.share.preparingUrl')}
                      </p>
                    )}
                  </>
                ) : isMobileUa ? (
                  <p
                    data-palm="share-hint"
                    role={shareNotice === t('palm.share.hint') ? 'status' : undefined}
                    aria-live={shareNotice === t('palm.share.hint') ? 'polite' : undefined}
                    dir="auto"
                    style={
                      shareNotice === t('palm.share.hint')
                        ? {
                            width: '100%', borderRadius: 12, padding: '9px 11px',
                            background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 68%, #c99a24 100%)',
                            border: '1px solid rgba(255,246,208,0.9)', color: '#2a1a03',
                            fontSize: 11.5, fontWeight: 800, lineHeight: 1.4, textAlign: 'center',
                            boxShadow: '0 8px 22px rgba(251,191,36,0.34), inset 0 1px 0 rgba(255,255,255,0.7)',
                          }
                        : { fontSize: 10.5, lineHeight: 1.45, color: '#c4b5e8', textAlign: 'center', margin: 0 }
                    }
                  >
                    {t('palm.share.hint')}
                  </p>
                ) : null}
                {shareNotice && shareNotice !== t('palm.share.hint') && (
                  <div
                    role="status"
                    aria-live="polite"
                    data-palm="share-toast"
                    dir="auto"
                    style={{
                      width: '100%', borderRadius: 12, padding: '9px 11px',
                      background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 68%, #c99a24 100%)',
                      border: '1px solid rgba(255,246,208,0.9)', color: '#2a1a03',
                      fontSize: 11.5, fontWeight: 800, lineHeight: 1.4, textAlign: 'center',
                      boxShadow: '0 8px 22px rgba(251,191,36,0.34), inset 0 1px 0 rgba(255,255,255,0.7)',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {shareNotice}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 6, width: '100%' }}>
                  <button
                    type="button"
                    data-palm="share-download"
                    onClick={handleDownloadCard}
                    style={{
                      flex: 1, height: 40, borderRadius: 13, border: '1px solid rgba(255,255,255,0.5)',
                      background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
                      color: '#33230a', fontWeight: 900, fontSize: 12.5, cursor: 'pointer',
                    }}
                  >
                    ⬇ {t('palm.share.download')}
                  </button>
                  <button
                    type="button"
                    data-palm="share-native"
                    onClick={handleNativeShareCard}
                    style={{
                      flex: 1, height: 40, borderRadius: 13,
                      background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                      border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8', fontWeight: 800, fontSize: 12.5, cursor: 'pointer',
                    }}
                  >
                    ↗ {t('palm.share.share')}
                  </button>
                </div>
                {isPiApp && (
                  <div style={{ display: 'flex', gap: 6, width: '100%' }}>
                    <button
                      type="button"
                      data-palm="share-copy-url"
                      onClick={handleCopyShareUrl}
                      style={{
                        flex: 1, height: 38, borderRadius: 12,
                        background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                        border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                      }}
                    >
                      ⧉ {t('palm.share.copyUrl')}
                    </button>
                    <a
                      data-palm="share-open-url"
                      href={shareRemote ? shareRemote.pageUrl : undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (shareRemote) return
                        e.preventDefault()
                        void handleOpenShareUrl()
                      }}
                      style={{
                        flex: 1, height: 38, borderRadius: 12, boxSizing: 'border-box',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                        border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                        textDecoration: 'none', opacity: shareRemote ? 1 : 0.72,
                      }}
                    >
                      ↗ {t('palm.share.openUrl')}
                    </a>
                  </div>
                )}
              </>
            )}
            <button
              type="button"
              data-palm="share-close"
              onClick={closeShareModal}
              style={{
                width: '100%', height: 36, borderRadius: 12,
                background: 'rgba(28,14,58,0.85)', color: '#e9d9a3',
                border: '1px solid rgba(212,175,55,0.42)', fontWeight: 700, fontSize: 12, cursor: 'pointer',
              }}
            >
              {t('palm.share.close')}
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
