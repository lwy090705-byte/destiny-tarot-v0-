"use client"

/**
 * ✋ 손금 풀이 — 하이브리드(사진 손형 분석 + 3단계 터치 손금) (테스트 브랜치 · 무료 · 비용 0원)
 * ─────────────────────────────────────────────────────────────────────────────
 *  · 사진 모드(기기 안 MediaPipe Hand Landmarker · 사진 서버 전송 0):
 *      손 관절 21개로 손형(불·땅·공기·물) · 검지/약지 비율(2D:4D) · 엄지 벌어짐 각도를 측정하고,
 *      0원 온디바이스 ONNX 모델(student_fp16.onnx · 11MB)이 감정선·두뇌선·생명선 3개를 자동 분류한다.
 *      → 자동 분류 성공 시 사진 분석이 끝나는 즉시 손금 풀이 결과로 바로 진입(요약·3단계 선택 생략).
 *      0원 브라우저 Canvas 흑백 자동 보정(보정 전/후 전환 · 기본 보정 후) + 4대선 참고 그림 카드.
 *      사진 위 색깔 3대선 오버레이는 그리지 않는다(선 3개는 결과 화면 배지·「직접 보정하기」에서 확인·수정).
 *  · 선택형 모드: 생명선 → 감정선 → 두뇌선 3단계 터치 선택(각 4종 × 3 = 64가지 조합).
 *  · 외부 유료 AI API·사진 서버 전송·서버 저장 0 — 측정·선택은 브라우저 안에서만 계산한다.
 *  · 결과: 종합 유형명 · (사진 모드) 손형 분석 카드 · 재물/연애/건강/추진력 지수 막대 ·
 *          종합 풀이 · 강점/주의 · 오늘의 실천 팁 · 다시 하기 · 결과 카드 저장/공유
 *          (기존 `/api/share-card` ?page=1 재사용, 카드에 손형·2D:4D·엄지 각도 표시).
 *  · 17개국어 문구는 `lib/i18n/palm-reading`(같은 키 집합)에서만 가져온다 — 하드코딩 한글 0건.
 *  · 엔터테인먼트 명시: 과학적 근거·의학적 진단·수명 예측 아님(AdSense 정책 준수).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '@/lib/language-context'
import { usePoints } from '@/lib/points-context'
import { usePointsExemption } from '@/lib/use-points-exemption'
import { usePremium } from '@/lib/use-premium'
import { shouldSkipFortunePointCharge } from '@/lib/premium-access'
import { PointsInsufficientModal } from './points-insufficient-modal'
import { useResultScroll } from '@/hooks/use-result-scroll'
import { isInAppBrowserEnvironment } from '@/lib/in-app-browser'
import { saveOrSharePngFile, shareSaveHint } from '@/lib/share-save'
import { IS_PLAYSTORE } from '@/lib/platform'
import {
  PALM_OPTIONS_BY_LINE,
  PALM_READING_COST,
  PALM_LINE_ORDER,
  PALM_STAT_KEYS,
  PALM_ART,
  PALM_MAP_VIEWBOX,
  PALM_LINE_COLORS,
  computePalmResult,
  getPalmOption,
  getPalmStatTier,
  getPalmRatioTier,
  palmOptionColor,
  type PalmLineId,
  type PalmOptionId,
  type PalmStatKey,
} from '@/lib/palm-reading'
import {
  analyzeHandLandmarks,
  formatRatio,
  PALM_HAND_EMOJI,
  type PalmPhotoAnalysis,
} from '@/lib/palm-reading-photo'
import {
  HAND_CONNECTIONS,
  canvasToPreviewDataUrl,
  detectHandWithRetries,
  fileToScaledCanvas,
  getHandLandmarker,
  type RawLandmark,
} from '@/lib/palm-reading-mediapipe'
import { measurePhotoQuality } from '@/lib/vision-photo-utils'
import { useBackLayer } from '@/lib/back-nav'
import { enhancePalmPhoto } from '@/lib/palm-enhance'
import {
  analyzePalmLines,
  getPalmLineSession,
  PALM_LINE_KEYS,
  type PalmLineDetection,
  type PalmLineKey,
  type PalmLinesAnalysis,
} from '@/lib/palm-reading-lines'

/** 4대선 참고 그림(신내린 AI v24.1 검증본) — 결과 사진 바로 아래 기본 노출 */
const PALM_GUIDE_REF_SRC = '/images/palm-guide-ref.png'
/** 4대선 참고 그림 4색 범례 — 분홍 감정선 · 하늘 두뇌선 · 초록 생명선 · 금색 운명선(일·재물) */
const PALM_GUIDE_REF_LEGEND: ReadonlyArray<{ key: string; color: string }> = [
  { key: 'palm.guideRef.legendHeart', color: '#fb7185' },
  { key: 'palm.guideRef.legendHead', color: '#38bdf8' },
  { key: 'palm.guideRef.legendLife', color: '#34d399' },
  { key: 'palm.guideRef.legendFate', color: '#f1d999' },
]

/** 자동 분류 3대선 배지 점 색 — 4대선 참고 그림 범례와 같은 색 */
const PALM_LINE_CHIP_COLOR: Record<PalmLineKey, string> = {
  heart: '#fb7185',
  head: '#38bdf8',
  life: '#34d399',
}

type ShareCardRemote = {
  id: string
  downloadUrl: string
  viewUrl: string
  pageUrl: string
}

type PalmSelectionState = Partial<Record<PalmLineId, PalmOptionId>>

/** 화면 흐름: 진입 → (사진) 스캔 → 결과(자동 분류 성공) / 사진 요약 → 3단계 선택 → 결과(자동 분류 실패 시 폴백) */
type PalmView = 'entry' | 'scanning' | 'photo-summary' | 'select' | 'result'
type PalmScanError = 'engine' | 'nohand' | 'image' | null
type PalmScanHint = 'dark' | 'blur' | 'close' | null
type PalmScanStage = 'load' | 'find' | 'lines' | 'measure'

function releaseCanvas(canvas: HTMLCanvasElement | null) {
  if (!canvas) return
  try {
    canvas.width = 1
    canvas.height = 1
  } catch {
    /* ignore */
  }
}

/**
 * <video> 에 첫 프레임이 실제로 그려질 때까지 기다린다.
 * 상태만 live 로 바꾸고 바로 촬영하면 아직 안 그려진 검은 프레임이 저장돼
 * “손바닥을 찾지 못했어요”로 이어지는 경우가 있어서, 첫 프레임 확인 뒤에 셔터를 연다.
 */
function waitForPalmVideoFrame(video: HTMLVideoElement): Promise<void> {
  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (!done) {
        done = true
        resolve()
      }
    }
    const timer = window.setTimeout(finish, 1200)
    const end = () => {
      window.clearTimeout(timer)
      finish()
    }
    try {
      const v = video as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number }
      if (typeof v.requestVideoFrameCallback === 'function') {
        v.requestVideoFrameCallback(() => end())
        return
      }
      if (video.readyState >= 2 && video.videoWidth > 0) {
        window.clearTimeout(timer)
        finish()
        return
      }
      video.addEventListener('loadeddata', end, { once: true })
      video.addEventListener('playing', end, { once: true })
    } catch {
      end()
    }
  })
}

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
 * 앱 안 손바닥 촬영 카메라 — 화면 중앙 얇고 반투명한 금빛 둥근 네모 틀 가이드
 *  · 손 모양 윤곽선·손금 점선 없이 간단한 네모 틀만 둔다 — 어떤 손 크기·비율에서도
 *    손바닥을 네모 안에 맞추기만 하면 된다.
 *  · 상단 안내문과 하단 촬영 버튼 사이의 빈 공간 중앙에 놓이도록 위·아래 여백을 둔다.
 *  · 왼손/오른손 선택은 촬영 결과 배지·손형 분석에 쓰이고, 틀은 좌우 대칭이다.
 * ───────────────────────────────────────────────────────────────────────────── */
function PalmCameraGuideSvg({ hand = 'left' }: { hand?: 'left' | 'right' }) {
  return (
    <div
      data-palm="camera-guide"
      data-palm-guide-hand={hand}
      aria-hidden="true"
      style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 'clamp(104px, 15vh, 140px) 0 clamp(150px, 22vh, 200px)',
        boxSizing: 'border-box',
      }}
    >
      <div
        data-palm="camera-guide-frame"
        style={{ width: 'min(74vw, 300px)', aspectRatio: '1 / 1' }}
      >
        <svg
          viewBox="0 0 300 300"
          focusable="false"
          aria-hidden="true"
          style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}
        >
          <defs>
            <filter id="palmCamFrameGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.2" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* 얇고 반투명한 둥근 사각 점선 테두리 */}
          <rect
            data-palm="camera-guide-outline"
            x="8" y="8" width="284" height="284" rx="34"
            fill="rgba(246,217,138,0.05)"
            stroke="#f6d98a" strokeOpacity="0.55" strokeWidth="1.6"
            strokeDasharray="7 9" strokeLinecap="round"
          />
          {/* 네 모서리 금빛 브래킷 */}
          <g
            data-palm="camera-guide-corners"
            fill="none" stroke="#f6d98a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
            opacity="0.95" filter="url(#palmCamFrameGlow)"
          >
            <path d="M 8 62 L 8 42 Q 8 8 42 8 L 62 8" />
            <path d="M 238 8 L 258 8 Q 292 8 292 42 L 292 62" />
            <path d="M 292 238 L 292 258 Q 292 292 258 292 L 238 292" />
            <path d="M 62 292 L 42 292 Q 8 292 8 258 L 8 238" />
          </g>
        </svg>
      </div>
    </div>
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
  const { deductPoints, hasEnoughPoints, points } = usePoints()
  const { premium } = usePremium()
  const isPointsExempt = usePointsExemption()
  const skipPointCharge = isPointsExempt || shouldSkipFortunePointCharge(premium, 'myungli')
  const sectionTopRef = useRef<HTMLDivElement | null>(null)

  // ── 화면 흐름·단계·선택 상태 ──
  const [view, setView] = useState<PalmView>('entry')
  const [stage, setStage] = useState<0 | 1 | 2>(0)
  const [sel, setSel] = useState<PalmSelectionState>({})
  /** ONNX 자동 분류 결과(감정선·두뇌선·생명선) — 실패·미검출 시 null → 직접 선택 폴백 */
  const [lineAnalysis, setLineAnalysis] = useState<PalmLinesAnalysis | null>(null)
  /** 자동 분류 엔진 호출 자체가 실패했을 때(폴백 안내 문구용) */
  const [lineError, setLineError] = useState(false)
  /** 같은 분석에서 결과를 다시 열거나 직접 보정한 뒤 돌아올 때 30P를 두 번 차감하지 않기 위한 1회 차감 기록 */
  const chargedRef = useRef(false)

  // ── 사진 분석(기기 안 MediaPipe Hand Landmarker 21관절 + 0원 브라우저 흑백 자동 보정) 상태 ──
  const [photo, setPhoto] = useState<PalmPhotoAnalysis | null>(null)
  const [scanError, setScanError] = useState<PalmScanError>(null)
  const [scanHint, setScanHint] = useState<PalmScanHint>(null)
  const [scanStage, setScanStage] = useState<PalmScanStage>('load')
  const [scanProgress, setScanProgress] = useState(0)
  const [scanPreview, setScanPreview] = useState<{ url: string; width: number; height: number } | null>(null)
  /** 0원 Canvas 자동 보정(그레이스케일·국부 대비·언샤프) 결과. 실패 시 null → 원본 그대로 진행 */
  const [enhancedPreview, setEnhancedPreview] = useState<string | null>(null)
  /** 보정 전/후 전환 — 기본은 'after'(보정 후 · 선명) */
  const [photoView, setPhotoView] = useState<'orig' | 'after'>('after')
  /** 4대선 참고 그림 접기/펼치기 — 기본은 작은 썸네일 + 4색 범례 노출 */
  const [guideOpen, setGuideOpen] = useState(false)
  const [scanLandmarks, setScanLandmarks] = useState<RawLandmark[] | null>(null)
  const [scanLandmarkCount, setScanLandmarkCount] = useState(0)
  const scanRunIdRef = useRef(0)
  const lastPhotoFileRef = useRef<File | null>(null)
  const cameraInputRef = useRef<HTMLInputElement | null>(null)
  const galleryInputRef = useRef<HTMLInputElement | null>(null)

  // ── 앱 안 손바닥 촬영 카메라 모달(getUserMedia + 금빛 네모 틀 가이드) 상태 ──
  const [camOpen, setCamOpen] = useState(false)
  const [camFacing, setCamFacing] = useState<'user' | 'environment'>('environment')
  const [camStatus, setCamStatus] = useState<'starting' | 'live' | 'error'>('starting')
  const [camError, setCamError] = useState<'denied' | 'nodevice' | 'busy' | 'unsupported' | null>(null)
  /** 카메라 왼손/오른손 선택 — 촬영 결과 배지·손형 분석에 사용(네모 틀은 좌우 대칭) */
  const [camHand, setCamHand] = useState<'left' | 'right'>('left')
  /** 촬영에 쓴 손 — 결과 화면 상단 배지(왼손 · 타고난 기질 / 오른손 · 만들어 가는 흐름) */
  const [palmHand, setPalmHand] = useState<'left' | 'right'>('left')
  const camVideoRef = useRef<HTMLVideoElement | null>(null)
  const camStreamRef = useRef<MediaStream | null>(null)
  const camReqIdRef = useRef(0)
  const camMountedRef = useRef(false)

  const currentLine = PALM_LINE_ORDER[stage]
  const currentOptions = PALM_OPTIONS_BY_LINE[currentLine]
  const currentSelected = sel[currentLine]
  const allSelected = Boolean(sel.life && sel.heart && sel.head)

  // ── 포인트 잠금(Play 판): 결과 열람 시 30P 차감 ────────────────────────────
  const [showPointsModal, setShowPointsModal] = useState(false)

  /** 사진 스캔 전 잔액 확인(부족하면 스캔 시작 전에 모달) */
  const ensurePalmPointsReady = useCallback((): boolean => {
    if (skipPointCharge) return true
    if (!hasEnoughPoints(PALM_READING_COST)) {
      setShowPointsModal(true)
      return false
    }
    return true
  }, [skipPointCharge, hasEnoughPoints])

  /** 결과 보기 시점 — 충분하면 30P 차감 후 true(같은 분석에서는 1회만 차감) */
  const chargePalmResult = useCallback((): boolean => {
    if (skipPointCharge) return true
    if (chargedRef.current) return true
    if (!hasEnoughPoints(PALM_READING_COST)) {
      setShowPointsModal(true)
      return false
    }
    if (
      !deductPoints(PALM_READING_COST, {
        point_type: 'fortune_palm',
        description: 'Palm reading result',
      })
    ) {
      setShowPointsModal(true)
      return false
    }
    chargedRef.current = true
    return true
  }, [skipPointCharge, hasEnoughPoints, deductPoints])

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
      if (!chargePalmResult()) return
      setView('result')
      requestResultScroll()
    }
  }, [currentSelected, stage, sel, scrollToSectionTop, requestResultScroll, chargePalmResult])

  const handlePrev = useCallback(() => {
    if (stage === 0) return
    setStage((stage - 1) as 0 | 1)
    scrollToSectionTop()
  }, [stage, scrollToSectionTop])

  const resetPhotoRuntime = useCallback(() => {
    setScanError(null)
    setScanHint(null)
    setScanStage('load')
    setScanProgress(0)
    setScanPreview(null)
    setEnhancedPreview(null)
    setPhotoView('after')
    setGuideOpen(false)
    setScanLandmarks(null)
    setScanLandmarkCount(0)
    setLineAnalysis(null)
    setLineError(false)
  }, [])

  // 4대선 참고 그림은 사진 결과가 뜨는 순간 바로 보여야 한다 — 화면 진입 시 미리 받아 디코딩까지 끝내 둔다.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const img = new window.Image()
    img.decoding = 'sync'
    img.src = PALM_GUIDE_REF_SRC
    void img.decode?.().catch(() => undefined)
  }, [])

  const handleRetry = useCallback(() => {
    scanRunIdRef.current += 1
    lastPhotoFileRef.current = null
    resetPhotoRuntime()
    setPhoto(null)
    setSel({})
    setStage(0)
    setPalmHand('left')
    setView('entry')
    scrollToSectionTop()
  }, [resetPhotoRuntime, scrollToSectionTop])

  const handleBackToSelect = useCallback(() => {
    setView('select')
    setStage(2)
    scrollToSectionTop()
  }, [scrollToSectionTop])

  /* ── 사진 분석 흐름 ─────────────────────────────────────────────────────── */

  // 스캔 중 진행률을 단계 상한까지 부드럽게 올린다.
  useEffect(() => {
    if (view !== 'scanning' || scanError) return
    const id = window.setInterval(() => {
      setScanProgress((p) => {
        const cap = scanStage === 'load' ? 30 : scanStage === 'find' ? 55 : scanStage === 'lines' ? 86 : 95
        if (p >= cap) return p
        return Math.min(cap, p + Math.max(0.4, (cap - p) * 0.07))
      })
    }, 130)
    return () => window.clearInterval(id)
  }, [view, scanError, scanStage])

  // 손 관절 21개 점이 순서대로 나타나도록 카운트를 올린다.
  useEffect(() => {
    if (!scanLandmarks) {
      setScanLandmarkCount(0)
      return
    }
    setScanLandmarkCount(0)
    let n = 0
    const id = window.setInterval(() => {
      n += 1
      if (n >= scanLandmarks.length) {
        n = scanLandmarks.length
        window.clearInterval(id)
      }
      setScanLandmarkCount(n)
    }, 32)
    return () => window.clearInterval(id)
  }, [scanLandmarks])

  const startPhotoAnalysis = useCallback((file: File) => {
    // 스캔 전에 30P 잔액부터 확인 — 부족하면 스캔을 시작하지 않고 모달을 연다.
    if (!ensurePalmPointsReady()) return
    const runId = ++scanRunIdRef.current
    lastPhotoFileRef.current = file
    chargedRef.current = false
    setPhoto(null)
    setSel({})
    setLineAnalysis(null)
    setLineError(false)
    setStage(0)
    setScanError(null)
    setScanHint(null)
    setScanStage('load')
    setScanProgress(6)
    setScanPreview(null)
    setEnhancedPreview(null)
    setPhotoView('after')
    setGuideOpen(false)
    setScanLandmarks(null)
    setScanLandmarkCount(0)
    setView('scanning')
    scrollToSectionTop()

    void (async () => {
      let canvas: HTMLCanvasElement | null = null
      try {
        // 1) 기기 안 MediaPipe(손 관절 21개) · 0원 온디바이스 ONNX 손금 선 모델(student_fp16.onnx) ·
        //    0원 브라우저 흑백 자동 보정을 동시에 준비한다(전부 기기 안 — 서버 전송 0).
        const landmarkerPromise = getHandLandmarker()
        landmarkerPromise.catch(() => {})
        const lineEnginePromise = getPalmLineSession()
        lineEnginePromise.catch(() => {})
        const enhancePromise = enhancePalmPhoto(file)
        enhancePromise.catch(() => {})

        // 2) 사진을 기기 안 캔버스로만 올린다(최대 720px) — 서버 전송 없음
        let preview: { url: string; width: number; height: number }
        try {
          canvas = await fileToScaledCanvas(file, 720)
          preview = canvasToPreviewDataUrl(canvas, 460)
        } catch (err) {
          console.error('[palm-reading] image decode failed', err)
          if (scanRunIdRef.current === runId) {
            setScanError('image')
            setScanProgress(100)
          }
          return
        }
        if (scanRunIdRef.current !== runId) {
          releaseCanvas(canvas)
          canvas = null
          return
        }
        setScanPreview(preview)
        setScanProgress((p) => Math.max(p, 14))

        // 0원 흑백 자동 보정(그레이스케일·국부 대비·언샤프) — 실패하면 조용히 원본 사진으로 진행한다.
        let enhanced: string | null = null
        try {
          enhanced = await enhancePromise
        } catch {
          enhanced = null
        }
        if (scanRunIdRef.current !== runId) {
          releaseCanvas(canvas)
          canvas = null
          return
        }
        if (enhanced) setEnhancedPreview(enhanced)

        // 3) 손 관절 21개 추론(MediaPipe Hand Landmarker · 기기 안)
        try {
          await landmarkerPromise
        } catch (err) {
          console.error('[palm-reading] hand engine load failed', err)
          releaseCanvas(canvas)
          canvas = null
          if (scanRunIdRef.current === runId) {
            setScanError('engine')
            setScanProgress(100)
          }
          return
        }
        if (scanRunIdRef.current !== runId) {
          releaseCanvas(canvas)
          canvas = null
          return
        }
        setScanStage('find')
        setScanProgress((p) => Math.max(p, 36))
        await new Promise((r) => window.setTimeout(r, 30))

        const cw = canvas.width
        const ch = canvas.height
        // 손 관절 21개 — 원본(GPU→CPU) → 명암 보정 → 중앙 줌 → 회전 재시도 포함
        let hit: Awaited<ReturnType<typeof detectHandWithRetries>> = null
        try {
          hit = await detectHandWithRetries(canvas)
        } catch (err) {
          console.error('[palm-reading] hand detect failed', err)
          releaseCanvas(canvas)
          canvas = null
          if (scanRunIdRef.current === runId) {
            setScanError('engine')
            setScanProgress(100)
          }
          return
        }
        if (scanRunIdRef.current !== runId) {
          releaseCanvas(canvas)
          canvas = null
          return
        }
        const landmarks: RawLandmark[] | null = hit?.landmarks ?? null
        if (!landmarks) {
          // 실패 원인을 진단해 한 번에 다시 찍을 수 있게 안내한다.
          const quality = measurePhotoQuality(canvas)
          releaseCanvas(canvas)
          canvas = null
          setScanProgress(100)
          setScanHint(quality.tooDark ? 'dark' : quality.tooBlurry ? 'blur' : 'close')
          setScanError('nohand')
          return
        }

        // 4) 손형·손가락 비율·엄지 각도(관절 21개)
        const handAnalysis = analyzeHandLandmarks(landmarks, cw, ch)
        if (!handAnalysis) {
          releaseCanvas(canvas)
          canvas = null
          setScanProgress(100)
          setScanHint('close')
          setScanError('nohand')
          return
        }

        // 5) 손금 선 3개(감정선·두뇌선·생명선) — 0원 온디바이스 ONNX 세그멘테이션(기기 안 · 서버 전송 0).
        //    실패해도 손형 측정은 살리고, 선 3개는 직접 고르도록 안내한다(정직한 폴백).
        let linesResult: { analysis: PalmLinesAnalysis; overlayCanvas: HTMLCanvasElement } | null = null
        let lineFailed = false
        setScanStage('lines')
        setScanLandmarks(landmarks)
        setScanProgress((p) => Math.max(p, 58))
        try {
          await lineEnginePromise
          if (scanRunIdRef.current !== runId) {
            releaseCanvas(canvas)
            canvas = null
            return
          }
          linesResult = await analyzePalmLines(canvas, landmarks)
        } catch (err) {
          console.error('[palm-reading] palm line segmentation failed', err)
          lineFailed = true
        }
        if (scanRunIdRef.current !== runId) {
          releaseCanvas(canvas)
          canvas = null
          return
        }

        // 분석용 캔버스와 색깔 오버레이 캔버스는 쓰지 않으므로(사진 위 색깔 3대선 오버레이 0줄) 바로 해제한다.
        releaseCanvas(canvas)
        canvas = null
        if (linesResult) releaseCanvas(linesResult.overlayCanvas)

        const analysis = linesResult?.analysis ?? null
        if (analysis) {
          setLineAnalysis(analysis)
          // 자동 매칭된 선택지를 미리 채워 둔다 — 결과 화면「직접 보정하기」에서 사용자가 직접 바꿀 수 있다.
          const prefilled: PalmSelectionState = {}
          for (const key of PALM_LINE_KEYS) {
            const det = analysis.lines[key]
            if (det?.optionId) prefilled[key] = det.optionId
          }
          setSel(prefilled)
          try {
            console.info(
              '[palm-reading] auto lines ' +
                JSON.stringify({
                  allDetected: analysis.allDetected,
                  detectedCount: analysis.detectedCount,
                  lines: PALM_LINE_KEYS.map((key) => {
                    const oid = analysis.lines[key].optionId
                    return {
                      key,
                      lineLabel: t(`palm.line.${key}`),
                      optionId: oid,
                      optionLabel: oid ? t(`palm.opt.${oid}.name`) : null,
                      detected: analysis.lines[key].detected,
                      strength: analysis.lines[key].strength,
                    }
                  }),
                }),
            )
          } catch {
            /* ignore */
          }
        }
        setLineError(lineFailed)

        setScanStage('measure')
        setScanProgress((p) => Math.max(p, 88))
        // 관절 21개가 32ms 간격으로 찍히는 연출(약 0.7초)을 끝까지 보여 준 뒤 결과로 넘어간다.
        await new Promise((r) => window.setTimeout(r, 900))
        if (scanRunIdRef.current !== runId) return
        setScanProgress(100)
        await new Promise((r) => window.setTimeout(r, 220))
        if (scanRunIdRef.current !== runId) return
        lastPhotoFileRef.current = null
        setPhoto(handAnalysis)
        setScanLandmarks(null)
        if (analysis?.allDetected) {
          // ONNX 자동 분류 성공 → 사진 요약·1/3~3/3 선택 단계를 건너뛰고 바로 손금 풀이 결과!
          // Play 판: 결과가 열리는 순간에 30P 차감(기존 로직과 같은 시점 · 같은 분석에서 1회만).
          if (!chargePalmResult()) {
            setView('photo-summary')
            scrollToSectionTop()
            return
          }
          setView('result')
          requestResultScroll()
          return
        }
        // 자동 분류 실패·일부 미검출 → 사진 요약 → 3단계 직접 선택 폴백
        setView('photo-summary')
        scrollToSectionTop()
      } catch (err) {
        console.error('[palm-reading] analysis failed', err)
        releaseCanvas(canvas)
        if (scanRunIdRef.current === runId) {
          setScanError('engine')
          setScanProgress(100)
        }
      }
    })()
  }, [scrollToSectionTop, ensurePalmPointsReady, chargePalmResult, requestResultScroll])

  const handlePhotoFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.currentTarget
      const file = input.files?.[0]
      input.value = ''
      if (!file) return
      if (!file.type || !file.type.startsWith('image/')) {
        scanRunIdRef.current += 1
        lastPhotoFileRef.current = null
        setPhoto(null)
        setLineAnalysis(null)
        setLineError(false)
        setScanError('image')
        setScanProgress(100)
        setScanPreview(null)
        setEnhancedPreview(null)
        setScanLandmarks(null)
        setView('scanning')
        return
      }
      startPhotoAnalysis(file)
    },
    [startPhotoAnalysis],
  )

  /* ── 앱 안 손바닥 촬영 카메라 모달 ─────────────────────────────────────── */

  const stopPalmCamStream = useCallback(() => {
    const stream = camStreamRef.current
    camStreamRef.current = null
    if (stream) {
      stream.getTracks().forEach((tr) => {
        try {
          tr.stop()
        } catch {
          /* ignore */
        }
      })
    }
    const video = camVideoRef.current
    if (video) {
      try {
        video.pause()
      } catch {
        /* ignore */
      }
      try {
        video.srcObject = null
      } catch {
        /* ignore */
      }
    }
  }, [])

  const startPalmCamera = useCallback(
    async (nextFacing: 'user' | 'environment') => {
      const reqId = ++camReqIdRef.current
      stopPalmCamStream()
      setCamError(null)
      setCamStatus('starting')

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia ||
        (typeof window !== 'undefined' && window.isSecureContext === false)
      ) {
        setCamError('unsupported')
        setCamStatus('error')
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: nextFacing },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
        })
        if (!camMountedRef.current || camReqIdRef.current !== reqId) {
          stream.getTracks().forEach((tr) => {
            try {
              tr.stop()
            } catch {
              /* ignore */
            }
          })
          return
        }
        camStreamRef.current = stream
        const video = camVideoRef.current
        if (video) {
          video.muted = true
          video.srcObject = stream
          try {
            await video.play()
          } catch {
            /* 자동재생이 잠시 막히면 다음 프레임에서 재생된다 */
          }
          // 첫 프레임이 그려질 때까지 기다린 뒤 촬영 버튼을 연다(검은 프레임 저장 방지).
          await waitForPalmVideoFrame(video)
        }
        const track = stream.getVideoTracks()[0]
        if (track) {
          track.addEventListener('ended', () => {
            if (camReqIdRef.current !== reqId || camStreamRef.current !== stream) return
            setCamError('busy')
            setCamStatus('error')
          })
        }
        if (!camMountedRef.current || camReqIdRef.current !== reqId) return
        setCamStatus('live')
      } catch (err) {
        if (!camMountedRef.current || camReqIdRef.current !== reqId) return
        const name =
          err && typeof err === 'object' && 'name' in err ? String((err as { name?: string }).name || '') : ''
        let kind: 'denied' | 'nodevice' | 'busy' | 'unsupported' = 'busy'
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
          kind = 'denied'
        } else if (
          name === 'NotFoundError' ||
          name === 'DevicesNotFoundError' ||
          name === 'OverconstrainedError' ||
          name === 'ConstraintNotSatisfiedError'
        ) {
          kind = 'nodevice'
        } else if (name === 'TypeError' || name === 'NotSupportedError') {
          kind = 'unsupported'
        }
        setCamError(kind)
        setCamStatus('error')
      }
    },
    [stopPalmCamStream],
  )

  const openPalmCamera = useCallback(() => {
    if (!ensurePalmPointsReady()) return
    let supported = false
    try {
      supported =
        typeof navigator !== 'undefined' &&
        !!navigator.mediaDevices?.getUserMedia &&
        window.isSecureContext !== false
    } catch {
      supported = false
    }
    if (!supported) {
      // getUserMedia 미지원 → 기존 기본 카메라(<input capture>)로 폴백
      cameraInputRef.current?.click()
      return
    }
    setCamFacing('environment')
    setCamError(null)
    setCamStatus('starting')
    setCamOpen(true)
  }, [ensurePalmPointsReady])

  const closePalmCamera = useCallback(() => {
    camReqIdRef.current += 1
    stopPalmCamStream()
    setCamOpen(false)
  }, [stopPalmCamStream])

  const switchPalmCamera = useCallback(() => {
    if (camStatus === 'starting') return
    const next: 'user' | 'environment' = camFacing === 'user' ? 'environment' : 'user'
    setCamFacing(next)
    void startPalmCamera(next)
  }, [camFacing, camStatus, startPalmCamera])

  const capturePalmPhoto = useCallback(() => {
    const video = camVideoRef.current
    if (camStatus !== 'live' || !video || video.videoWidth === 0 || video.videoHeight === 0) return
    // 아직 첫 프레임이 준비되지 않았으면 촬영하지 않는다(검은 사진 방지).
    if (video.readyState < 2) return
    const w = video.videoWidth
    const h = video.videoHeight
    if (w < 2 || h < 2) return
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (camFacing === 'user') {
      // 미리보기(좌우 반전)와 같은 거울 방향으로 저장한다.
      ctx.translate(w, 0)
      ctx.scale(-1, 1)
    }
    // <video> 미리보기(object-fit: cover)와 별개로 원본 영상 비율 그대로(w×h) 캔버스에 그린다 → 찌그러짐 0
    ctx.drawImage(video, 0, 0, w, h)
    camReqIdRef.current += 1
    stopPalmCamStream()
    setCamOpen(false)
    setPalmHand(camHand)
    canvas.toBlob(
      (blob) => {
        try {
          canvas.width = 1
          canvas.height = 1
        } catch {
          /* ignore */
        }
        if (!blob) return
        const file = new File([blob], `palm-capture-${Date.now()}.jpg`, { type: 'image/jpeg' })
        startPhotoAnalysis(file)
      },
      'image/jpeg',
      0.92,
    )
  }, [camStatus, camFacing, camHand, stopPalmCamStream, startPhotoAnalysis])

  const handleCameraNativeFallback = useCallback(() => {
    setPalmHand(camHand)
    closePalmCamera()
    window.setTimeout(() => cameraInputRef.current?.click(), 60)
  }, [camHand, closePalmCamera])

  const handleCameraAlbumFallback = useCallback(() => {
    setPalmHand(camHand)
    closePalmCamera()
    window.setTimeout(() => galleryInputRef.current?.click(), 60)
  }, [camHand, closePalmCamera])

  // 모달이 열려 있는 동안만 카메라를 켜고, 닫히면(언마운트) 스트림을 반드시 해제한다.
  useEffect(() => {
    if (!camOpen) return
    camMountedRef.current = true
    void startPalmCamera('environment')
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePalmCamera()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      camMountedRef.current = false
      camReqIdRef.current += 1
      stopPalmCamStream()
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [camOpen, startPalmCamera, stopPalmCamStream, closePalmCamera])

  const retryPhoto = useCallback(() => {
    const file = lastPhotoFileRef.current
    if (file) startPhotoAnalysis(file)
    else galleryInputRef.current?.click()
  }, [startPhotoAnalysis])

  const cancelScan = useCallback(() => {
    scanRunIdRef.current += 1
    lastPhotoFileRef.current = null
    resetPhotoRuntime()
    setPhoto(null)
    setView('entry')
    scrollToSectionTop()
  }, [resetPhotoRuntime, scrollToSectionTop])

  const goManualSelect = useCallback(() => {
    scanRunIdRef.current += 1
    lastPhotoFileRef.current = null
    resetPhotoRuntime()
    setPhoto(null)
    setSel({})
    setStage(0)
    setView('select')
    scrollToSectionTop()
  }, [resetPhotoRuntime, scrollToSectionTop])

  const handleChangePhoto = useCallback(() => {
    scanRunIdRef.current += 1
    lastPhotoFileRef.current = null
    resetPhotoRuntime()
    setPhoto(null)
    setSel({})
    setStage(0)
    setView('entry')
    scrollToSectionTop()
  }, [resetPhotoRuntime, scrollToSectionTop])

  // 자동 분류 결과(또는 폴백 요약) → 3개 선 직접 보정(첫 단계인 생명선부터).
  // 자동으로 찾은 선이 있으면 그 선택지가 미리 선택된 채로 시작하고, 못 찾은 선부터 보여 준다.
  const handlePhotoAdjust = useCallback(() => {
    const firstMissing = PALM_LINE_ORDER.findIndex((l) => !sel[l])
    setStage((firstMissing < 0 ? 0 : firstMissing) as 0 | 1 | 2)
    setView('select')
    scrollToSectionTop()
  }, [sel, scrollToSectionTop])

  // ── 결과 카드 저장·공유 상태 (별자리×오행과 같은 /api/share-card 흐름) ──
  const [shareOpen, setShareOpen] = useState(false)
  const [shareDataUrl, setShareDataUrl] = useState<string | null>(null)
  const [shareBusy, setShareBusy] = useState(false)
  const [shareError, setShareError] = useState(false)
  const [shareNotice, setShareNotice] = useState<string | null>(null)
  const shareNoticeTimerRef = useRef<number | null>(null)
  const [shareRemote, setShareRemote] = useState<ShareCardRemote | null>(null)
  const [shareUploading, setShareUploading] = useState(false)
  const [isWebViewApp, setIsWebViewApp] = useState(false)
  const [isMobileUa, setIsMobileUa] = useState(false)
  const shareUploadPromiseRef = useRef<Promise<ShareCardRemote | null> | null>(null)
  const shareRemoteSourceRef = useRef<string | null>(null)
  const shareGenRef = useRef(0)

  useEffect(() => {
    try {
      setIsWebViewApp(isInAppBrowserEnvironment())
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

    const hasPhoto = Boolean(photo)
    // 종합 유형명
    drawWrappedCentered(typeName, 838, 66, 800, true, gold, W - 110, 2, 74)
    // 한 줄 설명
    drawWrappedCentered(t(`palm.tagline.${result.topStat}`), hasPhoto ? 932 : 940, 32, 600, false, '#e6d8ff', W - 140, 2, 42)
    // 세 선 이름
    const comboText = PALM_LINE_ORDER.map((line) => t(`palm.opt.${result.selection[line]}.name`)).join(' + ')
    drawCenteredFitting(comboText, hasPhoto ? 1000 : 1020, 25, '#f7e7a8', W - 130)

    // 사진 모드: 사진에서 측정한 손형 + 검지·약지 비율(2D:4D) + 엄지 각도 스트립
    if (photo) {
      const py = 1026
      const ph = 76
      ctx.fillStyle = 'rgba(9,14,44,0.86)'
      ctx.strokeStyle = 'rgba(212,175,55,0.6)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.roundRect(70, py, W - 140, ph, 26)
      ctx.fill()
      ctx.stroke()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const line1 = `✦ ${t('palm.photo.handTypeLabel')} · ${t(`palm.photo.hand.${photo.handType}`)}`
      let s1 = 27
      ctx.font = `800 ${s1}px ${FONT}`
      while (ctx.measureText(line1).width > W - 190 && s1 > 15) {
        s1 -= 1
        ctx.font = `800 ${s1}px ${FONT}`
      }
      ctx.fillStyle = '#ffe9a8'
      ctx.fillText(line1, W / 2, py + 24)
      const line2 = `${t('palm.photo.ratio2d4dLabel')} ${formatRatio(photo.indexRingRatio, language)}  ·  ${t('palm.photo.thumbLabel')} ${photo.thumbAngle}°`
      let s2 = 21
      ctx.font = `700 ${s2}px ${FONT}`
      while (ctx.measureText(line2).width > W - 190 && s2 > 13) {
        s2 -= 1
        ctx.font = `700 ${s2}px ${FONT}`
      }
      ctx.fillStyle = '#e6dcff'
      ctx.fillText(line2, W / 2, py + 54)
    }

    // 4대 지수 카드
    const sx = 70
    const sw = W - 140
    const sy = hasPhoto ? 1124 : 1066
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
    drawWrappedCentered(t(`palm.closing.${result.topStat}`), hasPhoto ? 1578 : 1535, 30, 500, false, '#e9e1ff', W - 150, 2, 44)

    // 키워드 배지 3개
    const kwY = hasPhoto ? 1676 : 1646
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
      ctx.roundRect(kx, kwY, w, 46, 23)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#ffe9a8'
      ctx.textAlign = 'center'
      ctx.fillText(k, kx + w / 2, kwY + 24)
      kx += w + kwGap
    })

    // 고지 + 도메인 — Play 빌드는 Pi 본진 주소를 쓰지 않는다.
    drawWrappedCentered(t('palm.card.disclaimer'), hasPhoto ? 1786 : 1770, 22, 600, false, '#b9add6', W - 150, 2, 32)
    drawCenteredFitting(IS_PLAYSTORE ? '✦ Destiny & Tarot ✦' : '✦ destiny-tarot.kr ✦', hasPhoto ? 1868 : 1860, 24, '#f7e7a8', W - 160)

    return canvas.toDataURL('image/png')
  }, [result, isRtl, t, typeName, photo, language])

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
      const name = `destiny-tarot-palm-${photo ? `${photo.handType}-` : ''}${result?.comboIndex ?? 0}`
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
    [result, language, photo],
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

  // ── 폰 뒤로가기: 손금 흐름(촬영 카메라 → 분석 → 요약 → 고르기 → 결과)을
  //    한 겹으로 묶어 한 단계씩만 되돌린다. 카메라가 열려 있으면 카메라만 닫힌다. ──
  const handlePalmFlowBack = useCallback(() => {
    if (camOpen) {
      closePalmCamera()
      return
    }
    if (view === 'result') {
      handleBackToSelect()
      return
    }
    if (view === 'select') {
      if (stage > 0) {
        handlePrev()
        return
      }
      if (photo) {
        setView('photo-summary')
      } else {
        setView('entry')
      }
      scrollToSectionTop()
      return
    }
    if (view === 'photo-summary') {
      handleChangePhoto()
      return
    }
    if (view === 'scanning') {
      cancelScan()
      return
    }
    setView('entry')
  }, [
    camOpen, view, stage, photo,
    closePalmCamera, handleBackToSelect, handlePrev, handleChangePhoto, cancelScan, scrollToSectionTop,
  ])
  useBackLayer(camOpen || view !== 'entry', handlePalmFlowBack)
  useBackLayer(shareOpen, () => closeShareModal())

  const handleDownloadCard = useCallback(async () => {
    if (!shareDataUrl) return
    const filename = `destiny-tarot-palm-${result?.comboIndex ?? 0}.png`

    let remote = shareRemote
    if (!remote) {
      remote = await Promise.race([
        prepareShareUrl(shareDataUrl),
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4000)),
      ])
    }

    // Android WebView(Play 앱)는 <a download> 가 씹힌다 → navigator.share(파일) 우선,
    // 실패 시 ?dl=1 시도 + 길게 누르기/주소 복사 안내 토스트.
    const outcome = await saveOrSharePngFile({
      dataUrl: shareDataUrl,
      downloadUrl: remote?.downloadUrl ?? null,
      fileName: filename,
    })
    if (outcome === 'shared') {
      showShareNotice(t('palm.share.copiedToast'))
      return
    }
    if (outcome === 'cancelled' || outcome === 'saved') return
    showShareNotice(isWebViewApp || isMobileUa ? shareSaveHint(language) : t('palm.share.copiedToast'))
  }, [
    shareDataUrl,
    shareRemote,
    isWebViewApp,
    isMobileUa,
    result,
    prepareShareUrl,
    t,
    showShareNotice,
    language,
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
      // Android WebView(Play 앱)는 새 창 대신 같은 창으로 이동해야 히스토리가 남는다.
      window.location.href = remote.pageUrl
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
          showShareNotice(isWebViewApp ? t('palm.share.linkCopied') : t('palm.share.copiedToast'))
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
    showShareNotice(isWebViewApp ? t('palm.share.linkCopied') : t('palm.share.copiedToast'))
  }, [shareDataUrl, result, typeName, isWebViewApp, showShareNotice, t])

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

  /* ── 사진 모드 공용 스타일 ── */

  const goldBtnStyle: React.CSSProperties = {
    width: '100%', minHeight: 48, padding: '10px 12px', borderRadius: 15,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    fontSize: 14, fontWeight: 800, lineHeight: 1.25, letterSpacing: '-0.01em',
    color: '#3a2100',
    background: 'linear-gradient(180deg, #fff3c3 0%, #f6da85 32%, #e1b84b 63%, #c3972d 100%)',
    border: '1px solid #fff1bf',
    boxShadow: '0 8px 22px rgba(212,175,55,0.32), 0 2px 0 rgba(86,54,4,0.55), inset 0 1px 0 rgba(255,255,255,0.75)',
    textShadow: '0 1px 0 rgba(255,247,214,0.55)',
    cursor: 'pointer', fontFamily: 'inherit',
  }
  const glassBtnStyle: React.CSSProperties = {
    width: '100%', minHeight: 46, padding: '9px 12px', borderRadius: 15,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    fontSize: 13.3, fontWeight: 800, lineHeight: 1.25,
    color: '#f7e7a8',
    background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
    border: '1.3px solid rgba(212,175,55,0.6)',
    boxShadow: '0 8px 22px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.14)',
    cursor: 'pointer', fontFamily: 'inherit',
  }
  const smallNoteStyle: React.CSSProperties = {
    margin: 0, fontSize: 9.8, lineHeight: 1.5, color: 'rgba(247,231,168,0.6)', textAlign: 'center', padding: '0 4px',
  }
  const trustBadgeStyle: React.CSSProperties = {
    minHeight: 30, padding: '5px 10px', borderRadius: 999,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    fontSize: 11, fontWeight: 700, letterSpacing: '-0.01em', color: '#f7e7a8',
    background: 'linear-gradient(180deg, rgba(21,32,82,0.74) 0%, rgba(9,14,42,0.82) 100%)',
    border: '1px solid rgba(212,175,55,0.55)',
    boxShadow: '0 6px 18px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.12)',
    textShadow: '0 0 10px rgba(212,175,55,0.35)',
    textAlign: 'center', lineHeight: 1.35,
  }
  const lockIcon = (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </svg>
  )

  /* ── 진입 화면: 사진 찍기 / 사진 선택 / 사진 없이 고르기 ─────────────────── */

  const entryView = (
    <div data-palm="entry" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {renderHeader('palm.photo.subtitle')}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <button type="button" data-palm="photo-camera" onClick={openPalmCamera} style={goldBtnStyle}>
          <span aria-hidden="true" style={{ fontSize: 18 }}>📷</span>
          <span>{t('palm.photo.camBtn')}</span>
          {!skipPointCharge && <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.72 }}>· {PALM_READING_COST}P</span>}
        </button>
        <button type="button" data-palm="photo-gallery" onClick={() => galleryInputRef.current?.click()} style={glassBtnStyle}>
          <span aria-hidden="true" style={{ fontSize: 17 }}>🖼</span>
          <span>{t('palm.photo.pickBtn')}</span>
          {!skipPointCharge && <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.72 }}>· {PALM_READING_COST}P</span>}
        </button>
        <p dir="auto" style={smallNoteStyle}>{t('palm.photo.actionNote')}</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 2 }}>
        <button type="button" data-palm="photo-manual" onClick={goManualSelect} style={glassBtnStyle}>
          <span aria-hidden="true">✋</span>
          <span>{t('palm.photo.manualBtn')}</span>
          {!skipPointCharge && <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.72 }}>· {PALM_READING_COST}P</span>}
        </button>
        <p dir="auto" style={smallNoteStyle}>{t('palm.photo.manualNote')}</p>
      </div>

      {/* 무엇을 분석하는지 정직한 안내 */}
      <section data-palm="photo-honest" style={{ ...GLASS_CARD_STYLE, padding: '11px 13px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 800, letterSpacing: '0.02em', color: '#f3d98d' }}>
          <span aria-hidden="true">✦</span>
          {t('palm.photo.honestTitle')}
        </h3>
        <p dir="auto" style={{ margin: 0, fontSize: 11.2, lineHeight: 1.6, color: 'rgba(246,241,227,0.86)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>
          {t('palm.photo.honest1')}
        </p>
        <p dir="auto" style={{ margin: 0, fontSize: 11.2, lineHeight: 1.6, color: 'rgba(246,241,227,0.86)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>
          {t('palm.photo.honest2')}
        </p>
      </section>

      <div data-palm="photo-privacy" style={trustBadgeStyle}>
        {lockIcon}
        <span dir="auto">{t('palm.photo.privacy1')} · {t('palm.photo.privacy2')} · {t('palm.photo.privacy3')}</span>
      </div>

      <p dir="auto" style={{ margin: '2px 0 0', fontSize: 9.4, lineHeight: 1.55, color: 'rgba(247,231,168,0.56)', textAlign: 'center', padding: '0 4px' }}>
        {t('palm.disclaimer')}
      </p>
    </div>
  )

  /* ── 스캔 화면: 손 관절 21개 스캔 연출(색깔 3대선 오버레이 없음) ──────── */

  const scanPct = Math.max(0, Math.min(100, Math.round(scanProgress)))
  const scanStageText =
    scanStage === 'load'
      ? t('palm.photo.stageLoad')
      : scanStage === 'find'
        ? t('palm.photo.stageFind')
        : scanStage === 'lines'
          ? t('palm.photo.stageLines')
          : t('palm.photo.stageMeasure')
  const scanErrTitle =
    scanError === 'engine'
      ? t('palm.photo.errEngineTitle')
      : scanError === 'nohand'
        ? t('palm.photo.errNoHandTitle')
        : scanError === 'image'
          ? t('palm.photo.errImageTitle')
          : ''
  const scanErrBody =
    scanError === 'engine'
      ? t('palm.photo.errEngineBody')
      : scanError === 'nohand'
        ? t('palm.photo.errNoHandBody')
        : scanError === 'image'
          ? t('palm.photo.errImageBody')
          : ''
  const scanErrHint =
    scanError === 'nohand'
      ? scanHint === 'dark'
        ? t('palm.photo.tipDark')
        : scanHint === 'blur'
          ? t('palm.photo.tipBlur')
          : t('palm.photo.tipClose')
      : ''
  const scanErrEmoji = scanError === 'engine' ? '📡' : scanError === 'nohand' ? '🖐️' : '🖼️'

  const fitBox = (dim: { width: number; height: number } | null, maxW: number, maxH: number) => {
    if (!dim) return null
    const s = Math.min(maxW / dim.width, maxH / dim.height)
    return { w: Math.round(dim.width * s), h: Math.round(dim.height * s) }
  }
  const scanBox = fitBox(scanPreview, 250, 290)

  const scanningView = (
    <div data-palm="scanning" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {renderHeader('palm.photo.scanTitle')}

      {scanError ? (
        <section data-palm="scan-error" role="alert" style={{ ...GLASS_CARD_STYLE, padding: '16px 14px 14px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 36, lineHeight: 1 }} aria-hidden="true">{scanErrEmoji}</div>
          <div data-palm="scan-error-title" style={{ fontSize: 15, fontWeight: 800, color: '#f3d98d', lineHeight: 1.3 }}>{scanErrTitle}</div>
          <p dir="auto" style={{ margin: 0, fontSize: 11.5, lineHeight: 1.6, color: 'rgba(246,241,227,0.82)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>{scanErrBody}</p>
          {scanErrHint && (
            <div
              data-palm="scan-error-hint"
              dir="auto"
              role="note"
              style={{
                alignSelf: 'center', padding: '5px 11px', borderRadius: 999,
                background: 'rgba(251,191,36,0.14)', border: '1px solid rgba(251,191,36,0.45)',
                fontSize: 10.8, fontWeight: 700, lineHeight: 1.45, color: '#ffe9a8',
                wordBreak: keepAllWordBreak, overflowWrap: 'anywhere',
              }}
            >
              {scanErrHint}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 4 }}>
            {scanError === 'nohand' ? (
              <button type="button" data-palm="scan-retake" onClick={openPalmCamera} style={goldBtnStyle}>📷 {t('palm.photo.retake')}</button>
            ) : (
              scanError === 'engine' &&
              lastPhotoFileRef.current && (
                <button type="button" data-palm="scan-retry" onClick={retryPhoto} style={goldBtnStyle}>↺ {t('palm.photo.retry')}</button>
              )
            )}
            {scanError !== 'engine' && scanError !== 'nohand' && lastPhotoFileRef.current && (
              <button type="button" data-palm="scan-retry" onClick={retryPhoto} style={glassBtnStyle}>↺ {t('palm.photo.retry')}</button>
            )}
            <button type="button" data-palm="scan-other" onClick={() => galleryInputRef.current?.click()} style={glassBtnStyle}>🖼 {t('palm.photo.otherPhoto')}</button>
            <button type="button" data-palm="scan-to-manual" onClick={goManualSelect} style={scanError === 'nohand' || scanError === 'engine' ? glassBtnStyle : goldBtnStyle}>✋ {t('palm.photo.toManual')}</button>
          </div>
        </section>
      ) : (
        <>
          {/* 사진 위에 손 관절 21개 연결선/점 스캔 연출 */}
          <div
            data-palm="scan-frame"
            style={{
              position: 'relative', borderRadius: 22, padding: 10, minHeight: 210,
              background: 'linear-gradient(180deg, rgba(19,28,74,0.72) 0%, rgba(8,12,38,0.84) 100%)',
              border: '1px solid rgba(212,175,55,0.42)',
              boxShadow: '0 12px 32px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.11)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {scanPreview && scanBox ? (
              <div style={{ position: 'relative', width: scanBox.w, height: scanBox.h, borderRadius: 14, overflow: 'hidden', background: '#050a24' }}>
                <img src={enhancedPreview ?? scanPreview.url} alt="" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'fill' }} />
                <div className="palm-scan-grid" aria-hidden="true" />
                <div className="palm-scan-beam" aria-hidden="true" />
                {scanLandmarks && (
                  <>
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-palm="scan-landmarks" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                      {HAND_CONNECTIONS.map(([a, b], i) => (
                        <line
                          key={i}
                          x1={scanLandmarks[a].x * 100}
                          y1={scanLandmarks[a].y * 100}
                          x2={scanLandmarks[b].x * 100}
                          y2={scanLandmarks[b].y * 100}
                          stroke="rgba(253,230,138,0.9)"
                          strokeWidth={1.4}
                          vectorEffect="non-scaling-stroke"
                          strokeLinecap="round"
                        />
                      ))}
                    </svg>
                    {scanLandmarks.map((p, i) =>
                      i < scanLandmarkCount ? (
                        <span key={i} className="palm-scan-dot" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} aria-hidden="true" />
                      ) : null,
                    )}
                  </>
                )}
                <div data-palm="scan-chip" dir="auto" style={{ position: 'absolute', top: 8, left: 8, right: 8, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
                  <span style={{ padding: '3px 9px', borderRadius: 999, fontSize: 9.6, fontWeight: 800, color: '#ffe9a8', background: 'rgba(5,10,36,0.72)', border: '1px solid rgba(212,175,55,0.5)', whiteSpace: 'nowrap' }}>
                    {scanLandmarks ? `✦ ${fillVars(t('palm.photo.landmarkCount'), { n: scanLandmarkCount })}` : t('palm.photo.scanChip')}
                  </span>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '18px 0' }}>
                <span style={{ fontSize: 56, lineHeight: 1 }} aria-hidden="true">✋</span>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: 'rgba(247,231,168,0.7)', textAlign: 'center', padding: '0 8px' }}>{t('palm.photo.scanChip')}</span>
              </div>
            )}
          </div>

          <div data-palm="scan-progress" style={{ ...GLASS_CARD_STYLE, padding: '11px 13px 12px', display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
              <span data-palm="scan-stage" dir="auto" style={{ fontSize: 12, fontWeight: 800, color: '#f6f1e3', lineHeight: 1.3 }}>{scanStageText}</span>
              <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 17, color: '#ffe9a8', fontVariantNumeric: 'tabular-nums' }}>{scanPct}%</span>
            </div>
            <div style={{ height: 7, borderRadius: 999, background: 'rgba(247,231,168,0.12)', boxShadow: 'inset 0 1px 2px rgba(0,0,0,.55)', overflow: 'hidden' }}>
              <div style={{ width: `${scanPct}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #8d5b1c 0%, #d4af37 42%, #fff0b8 100%)', boxShadow: '0 0 10px rgba(251,191,36,0.55)', transition: 'width .2s ease' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, textAlign: 'center' }}>
              <span style={{ color: '#f7e7a8', display: 'inline-flex', flexShrink: 0 }}>{lockIcon}</span>
              <span dir="auto" style={{ fontSize: 10.2, fontWeight: 700, lineHeight: 1.45, color: '#f7e7a8' }}>{t('palm.photo.ticker')}</span>
            </div>
          </div>

          <button type="button" data-palm="scan-cancel" onClick={cancelScan} style={{ ...glassBtnStyle, minHeight: 38, fontSize: 12 }}>
            ✕ {t('palm.photo.cancel')}
          </button>
        </>
      )}
    </div>
  )

  /* ── 사진 분석 요약: 손형·비율·엄지 + 보정 전/후 사진 + 4대선 참고 그림 ─── */

  const thumbLabelKey =
    photo?.thumbLevel === 'wide'
      ? 'palm.photo.thumbWide'
      : photo?.thumbLevel === 'close'
        ? 'palm.photo.thumbClose'
        : 'palm.photo.thumbMid'

  /**
   * 사진 + 보정 전/후 전환(기본: 보정 후 · 선명) + 4대선 참고 그림 카드.
   * 신내린 AI v24.1(4bd03e8) 검증 구성 이식 — 사진 위 색깔 3대선 오버레이는 없다.
   */
  const renderPhotoBlock = (maxWidth: number | string, photoAttr: string) => {
    if (!scanPreview) return null
    const showToggle = Boolean(enhancedPreview)
    const isAfter = showToggle && photoView === 'after'
    const src = isAfter ? (enhancedPreview as string) : scanPreview.url
    return (
      <div style={{ width: '100%', maxWidth, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {showToggle && (
          <div
            data-palm="photo-view-toggle"
            role="tablist"
            style={{
              display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6, padding: 5,
              borderRadius: 14, background: 'rgba(7,13,28,0.7)', border: '1px solid rgba(212,175,55,0.3)',
            }}
          >
            {(['orig', 'after'] as const).map((v) => {
              const active = photoView === v
              return (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-palm={v === 'orig' ? 'view-orig' : 'view-after'}
                  onClick={() => setPhotoView(v)}
                  style={{
                    height: 32, borderRadius: 10, border: 'none', cursor: 'pointer', fontFamily: FONT_SANS,
                    fontSize: 11.5, fontWeight: active ? 800 : 700, lineHeight: 1, whiteSpace: 'nowrap',
                    background: active
                      ? 'linear-gradient(180deg, #fff3c3 0%, #f6da85 32%, #e1b84b 63%, #c3972d 100%)'
                      : 'transparent',
                    color: active ? '#3a2100' : 'rgba(247,231,168,0.75)',
                    boxShadow: active ? '0 4px 12px rgba(212,175,55,0.28)' : 'none',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  {t(v === 'orig' ? 'palm.photo.viewOrig' : 'palm.photo.viewAfter')}
                </button>
              )
            })}
          </div>
        )}

        <div
          data-palm={photoAttr}
          style={{
            position: 'relative', width: '100%', borderRadius: 14, overflow: 'hidden',
            border: '1px solid rgba(212,175,55,0.45)', background: '#050a24',
            boxShadow: '0 10px 26px rgba(2,6,24,0.45)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-palm="photo-view"
            src={src}
            alt=""
            style={{ display: 'block', width: '100%', height: 'auto' }}
          />
          {showToggle && (
            <span
              data-palm="photo-view-badge"
              dir="auto"
              style={{
                position: 'absolute', top: 8, ...(isRtl ? { right: 8 } : { left: 8 }),
                padding: '3px 9px', borderRadius: 999, fontSize: 10, fontWeight: 800, color: '#ffe9a8',
                background: 'rgba(5,10,36,0.82)', border: '1px solid rgba(212,175,55,0.5)',
                whiteSpace: 'nowrap',
              }}
            >
              {photoView === 'orig' ? t('palm.photo.viewOrig') : t('palm.photo.enhancedBadge')}
            </span>
          )}
        </div>

        {/* 4대선 참고 그림 — 결과 사진 바로 아래, 기본부터 작은 일러스트 + 4색 범례 노출 */}
        <div
          data-palm="guide-ref"
          style={{
            borderRadius: 16, border: '1px solid rgba(212,175,55,0.35)',
            background: 'rgba(12,23,48,0.85)', padding: '10px 11px',
          }}
        >
          <button
            type="button"
            aria-expanded={guideOpen}
            data-palm="guide-ref-toggle"
            onClick={() => setGuideOpen((v) => !v)}
            style={{
              display: 'flex', width: '100%', alignItems: 'center', gap: 10,
              textAlign: isRtl ? 'right' : 'left', background: 'none', border: 'none',
              padding: 0, cursor: 'pointer', fontFamily: 'inherit', color: 'inherit',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={PALM_GUIDE_REF_SRC}
              alt={t('palm.guideRef.alt')}
              loading="eager"
              decoding="sync"
              data-palm="guide-ref-thumb"
              style={{
                height: 100, width: 75, flexShrink: 0, objectFit: 'cover', borderRadius: 9,
                border: '1px solid rgba(212,175,55,0.4)', background: '#070d1c',
              }}
            />
            <span style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column' }}>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.03em', color: '#f3d98d' }}>
                  ✦ {t('palm.guideRef.title')}
                </span>
                <span
                  data-palm="guide-ref-state"
                  style={{ flexShrink: 0, fontSize: 10, fontWeight: 700, color: '#ffe9a8', whiteSpace: 'nowrap' }}
                >
                  {t(guideOpen ? 'palm.guideRef.close' : 'palm.guideRef.open')} {guideOpen ? '▲' : '▼'}
                </span>
              </span>
              <span style={{ marginTop: 3, display: 'block', fontSize: 10.5, lineHeight: 1.45, color: 'rgba(247,231,168,0.85)' }}>
                {t('palm.guideRef.sub1')}
              </span>
              <span style={{ marginTop: 2, display: 'block', fontSize: 10, lineHeight: 1.45, color: 'rgba(247,231,168,0.7)' }}>
                {t('palm.guideRef.sub2')}
              </span>
            </span>
          </button>
          <div
            data-palm="guide-ref-legend"
            style={{
              marginTop: 8, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              columnGap: 8, rowGap: 4,
            }}
          >
            {PALM_GUIDE_REF_LEGEND.map((g) => (
              <span
                key={g.key}
                style={{
                  display: 'inline-flex', alignItems: 'flex-start', gap: 4, minWidth: 0,
                  fontSize: 10, fontWeight: 700, lineHeight: 1.35, color: '#f6f1e3',
                }}
              >
                <i
                  aria-hidden="true"
                  style={{
                    display: 'inline-block', width: 8, height: 8, flexShrink: 0, marginTop: 2,
                    borderRadius: '50%', background: g.color, boxShadow: `0 0 5px ${g.color}`,
                  }}
                />
                <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{t(g.key)}</span>
              </span>
            ))}
          </div>
          {guideOpen && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={PALM_GUIDE_REF_SRC}
              alt={t('palm.guideRef.alt')}
              loading="eager"
              decoding="sync"
              data-palm="guide-ref-full"
              style={{
                display: 'block', marginTop: 8, width: '100%', height: 'auto',
                borderRadius: 12, border: '1px solid rgba(212,175,55,0.3)',
              }}
            />
          )}
        </div>

        {showToggle && (
          <p dir="auto" style={{ margin: 0, textAlign: 'center', fontSize: 10.5, lineHeight: 1.5, color: 'rgba(247,231,168,0.85)' }}>
            {t('palm.photo.enhancedNote')}
          </p>
        )}
      </div>
    )
  }

  /** 자동 분류된 손금 선 배지 — 생명선·감정선·두뇌선 → 자동 매칭된 선택지 이름 */
  const lineMatchChip = (key: PalmLineKey, det: PalmLineDetection | undefined, fallbackOption: PalmOptionId | undefined) => {
    const color = PALM_LINE_CHIP_COLOR[key]
    const optionId = det?.optionId ?? fallbackOption ?? null
    return (
      <span
        key={key}
        data-palm={`line-chip-${key}`}
        data-palm-option={optionId ?? ''}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 8px', borderRadius: 999, fontSize: 9.8, fontWeight: 800, color: '#fff7dc', background: 'rgba(9,14,42,0.72)', border: '1px solid rgba(212,175,55,0.35)' }}
      >
        <i style={{ display: 'block', width: 7, height: 7, borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}`, flexShrink: 0 }} />
        <span>{t(`palm.line.${key}`)}</span>
        <span style={{ opacity: 0.55 }}>→</span>
        <span dir="auto" style={{ color: optionId ? '#ffe9a8' : '#f0a9a9' }}>{optionId ? t(`palm.opt.${optionId}.name`) : t('palm.photo.lineMissed')}</span>
      </span>
    )
  }

  const photoSummaryView = photo ? (
    <div data-palm="photo-summary" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {renderHeader('palm.photo.summarySub')}

      {/* 사진(보정 후 기본) + 보정 전/후 전환 + 4대선 참고 그림 */}
      {renderPhotoBlock('100%', 'photo-summary-thumb')}

      {/* 자동 분류 결과(폴백: 일부 미검출·엔진 실패 안내) — 찾은 선은 미리 선택된 채로 이어진다 */}
      <section data-palm="photo-lines-card" style={{ ...GLASS_CARD_STYLE, padding: '11px 13px 11px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 800, letterSpacing: '0.05em', color: '#f3d98d', lineHeight: 1.3 }}>
          <span style={{ width: 4, height: 4, background: '#f3d98d', transform: 'rotate(45deg)', flexShrink: 0 }} />
          {t('palm.photo.linesTitle')}
        </h3>
        {lineError ? (
          <p data-palm="photo-line-error" dir="auto" style={{ margin: 0, fontSize: 11.2, lineHeight: 1.55, color: '#f6d6b0', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>{t('palm.photo.lineErrNotice')}</p>
        ) : (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {PALM_LINE_KEYS.map((key) => lineMatchChip(key, lineAnalysis?.lines[key], sel[key]))}
            </div>
            {lineAnalysis && !lineAnalysis.allDetected && (
              <p data-palm="photo-line-missed" dir="auto" style={{ margin: 0, fontSize: 10.4, lineHeight: 1.5, color: '#f6d6b0', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>{t('palm.photo.lineMissedNote')}</p>
            )}
          </>
        )}
      </section>

      <p dir="auto" style={{ margin: 0, fontSize: 9.8, lineHeight: 1.55, color: 'rgba(247,231,168,0.62)', textAlign: 'center', padding: '0 4px', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>
        {t('palm.photo.summaryNote')}
      </p>

      {/* 손형 · 2D:4D · 엄지 각도 */}
      <section data-palm="photo-metrics-card" style={{ ...GLASS_CARD_STYLE, padding: '11px 13px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 21, background: 'radial-gradient(circle at 50% 46%, rgba(251,191,36,0.22) 0%, rgba(30,20,80,0.62) 74%)', border: '1px solid rgba(255,233,168,0.55)', flexShrink: 0 }}>{PALM_HAND_EMOJI[photo.handType]}</span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 9.4, fontWeight: 700, letterSpacing: '0.12em', color: 'rgba(247,231,168,0.68)' }}>{t('palm.photo.handTypeLabel')}</div>
            <div data-palm="photo-hand" dir="auto" style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 19, lineHeight: 1.2, ...GOLD_TEXT_STYLE }}>{t(`palm.photo.hand.${photo.handType}`)}</div>
          </div>
        </div>
        <p data-palm="photo-hand-desc" dir="auto" style={{ margin: 0, fontSize: 11.2, lineHeight: 1.55, color: 'rgba(246,241,227,0.86)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>{t(`palm.photo.hand.${photo.handType}.desc`)}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
          {[
            { key: 'ratio', label: t('palm.photo.ratio2d4dLabel'), value: formatRatio(photo.indexRingRatio, language), sub: t('palm.photo.ratioNote') },
            { key: 'thumb', label: t('palm.photo.thumbLabel'), value: `${photo.thumbAngle}°`, sub: t(thumbLabelKey) },
            { key: 'palm-ratio', label: t('palm.photo.palmRatioLabel'), value: formatRatio(photo.palmRatio, language), sub: '' },
            { key: 'finger-ratio', label: t('palm.photo.fingerRatioLabel'), value: formatRatio(photo.fingerRatio, language), sub: '' },
          ].map((m) => (
            <div key={m.key} data-palm={`photo-metric-${m.key}`} style={{ borderRadius: 12, padding: '7px 9px', background: 'rgba(9,14,44,0.6)', border: '1px solid rgba(212,175,55,0.24)', display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={{ fontSize: 9.2, fontWeight: 700, color: 'rgba(247,231,168,0.68)', lineHeight: 1.3, overflowWrap: 'anywhere' }}>{m.label}</span>
              <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 15, color: '#ffe9a8', lineHeight: 1.2 }}>{m.value}</span>
              {m.sub && <span dir="auto" style={{ fontSize: 8.8, fontWeight: 600, color: 'rgba(246,241,227,0.56)', lineHeight: 1.35, overflowWrap: 'anywhere' }}>{m.sub}</span>}
            </div>
          ))}
        </div>
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 2 }}>
        <button type="button" data-palm="photo-continue" onClick={handlePhotoAdjust} style={goldBtnStyle}>
          ✦ {t('palm.photo.continue')}
        </button>
        <button type="button" data-palm="photo-retake" onClick={openPalmCamera} style={glassBtnStyle}>
          📷 {t('palm.photo.retake')}
        </button>
        <button type="button" data-palm="photo-change" onClick={handleChangePhoto} style={glassBtnStyle}>
          🖼 {t('palm.photo.changePhoto')}
        </button>
      </div>

      <p dir="auto" style={{ margin: '2px 0 0', fontSize: 9.4, lineHeight: 1.55, color: 'rgba(247,231,168,0.56)', textAlign: 'center', padding: '0 4px' }}>
        {t('palm.disclaimer')}
      </p>
    </div>
  ) : null

  const nextDisabled = !currentSelected || (stage === 2 && !allSelected)
  const nextLabel = stage === 0 ? t('palm.next.heart') : stage === 1 ? t('palm.next.head') : t('palm.viewResult')

  const selectView = (
    <div data-palm-step={stage + 1} style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      {renderHeader('palm.subtitle')}

      {/* 사진 분석 요약 스트립(사진 모드일 때) — 손형 측정값을 보여 주고 다른 사진으로 바꿀 수 있다 */}
      {photo && (
        <div
          data-palm="photo-strip"
          style={{
            display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '4px 7px',
            padding: '7px 10px', borderRadius: 14,
            background: 'linear-gradient(180deg, rgba(21,32,82,0.74) 0%, rgba(9,14,42,0.82) 100%)',
            border: '1px solid rgba(212,175,55,0.42)', fontSize: 10.4, fontWeight: 700, color: '#f7e7a8',
            textAlign: 'center', lineHeight: 1.35,
          }}
        >
          <span dir="auto">{PALM_HAND_EMOJI[photo.handType]} {t(`palm.photo.hand.${photo.handType}`)}</span>
          <span style={{ opacity: 0.55 }}>·</span>
          <span dir="auto">{t('palm.photo.ratio2d4dLabel')} {formatRatio(photo.indexRingRatio, language)}</span>
          <span style={{ opacity: 0.55 }}>·</span>
          <span dir="auto">{t('palm.photo.thumbLabel')} {photo.thumbAngle}°</span>
          <button
            type="button"
            data-palm="photo-change-inline"
            onClick={handleChangePhoto}
            style={{
              borderRadius: 999, padding: '3px 9px', fontSize: 9.6, fontWeight: 800,
              background: 'rgba(28,14,58,0.85)', color: '#e9d9a3',
              border: '1px solid rgba(212,175,55,0.42)', cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            ↺ {t('palm.photo.changePhoto')}
          </button>
        </div>
      )}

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
        {stage === 2 && !skipPointCharge && (
          <span data-palm="price-badge" style={{ fontSize: 11.5, fontWeight: 800, opacity: 0.72 }}>· {PALM_READING_COST}P</span>
        )}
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
              fontSize: 12, fontWeight: 900, color: '#1a1206', background: iconBg,
              boxShadow: `0 0 10px ${accent}66`,
            }}
          >
            {icon}
          </span>
          <h3 style={{ margin: 0, fontSize: 13.8, fontWeight: 800, letterSpacing: '0.06em', color: '#f3d98d' }}>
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
                  padding: '2px 7px', borderRadius: 999, fontSize: 10.2, fontWeight: 800, lineHeight: 1.25,
                  color: '#fff7dc', background: 'rgba(9,14,42,0.72)', border: `1px solid ${c.mid}`,
                }}
              >
                <i style={{ display: 'block', width: 6, height: 6, borderRadius: '50%', background: `linear-gradient(135deg, ${c.from}, ${c.to})`, flexShrink: 0 }} />
                {t(`palm.line.${line}`)}
              </span>
              <span dir="auto" style={{ fontSize: 12.9, lineHeight: 1.66, color: 'rgba(246,241,227,0.88)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', minWidth: 0 }}>
          <span
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 999,
              fontSize: 11.2, fontWeight: 800, color: '#3a2100',
              background: 'linear-gradient(180deg, #fff3c3, #e6c05a)',
              boxShadow: '0 0 10px rgba(251,191,36,0.35)', whiteSpace: 'nowrap',
            }}
          >
            ✓ {t('palm.result.badge')}
          </span>
          {/* 촬영한 손 — 카메라 가이드에서 고른 손(기본 왼손) 표시 */}
          <span
            data-palm="hand-badge"
            data-palm-hand-badge={palmHand}
            dir="auto"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 9px', borderRadius: 999,
              fontSize: 10.8, fontWeight: 800, color: '#fff3c9',
              background: 'rgba(52,30,10,0.82)', border: '1px solid rgba(212,175,55,0.6)', whiteSpace: 'nowrap',
            }}
          >
            <span aria-hidden="true">✋</span> {t(palmHand === 'right' ? 'palm.hand.right' : 'palm.hand.left')}
          </span>
          {photo && (
            <span
              data-palm="photo-badge"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 9px', borderRadius: 999,
                fontSize: 10.8, fontWeight: 800, color: '#ffe9a8',
                background: 'rgba(28,14,58,0.85)', border: '1px solid rgba(212,175,55,0.55)', whiteSpace: 'nowrap',
              }}
            >
              📷 {t('palm.photo.badge')}
            </span>
          )}
        </div>
        <button
          type="button"
          data-palm="back-to-select"
          onClick={handleBackToSelect}
          style={{
            borderRadius: 999, padding: '4px 10px', fontSize: 11.6, fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0,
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
              fontSize: 10.7, fontWeight: 700, letterSpacing: '0.16em', color: 'rgba(247,224,150,0.72)',
            }}
          >
            <span style={{ width: 14, height: 1, background: 'rgba(212,175,55,0.7)', flexShrink: 0 }} />
            {t('palm.result.eyebrow')}
          </div>
          <h2
            data-palm="type-name"
            dir="auto"
            style={{
              margin: '5px 0 0', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 23, lineHeight: 1.2,
              letterSpacing: '0.005em', ...GOLD_TEXT_STYLE, overflowWrap: 'anywhere',
            }}
          >
            {typeName}
          </h2>
          <div
            data-palm="tagline"
            dir="auto"
            style={{ marginTop: 6, fontSize: 12, fontWeight: 600, color: 'rgba(246,241,227,0.78)', lineHeight: 1.5 }}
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
            fontSize: 12.6, fontWeight: 700, color: 'rgba(246,241,227,0.9)', lineHeight: 1.5,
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
              fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 15.5, letterSpacing: '0.02em',
              color: '#ffe9a8', textShadow: '0 0 12px rgba(251,191,36,0.35)',
            }}
          >
            <span style={{ fontFamily: FONT_SANS, fontWeight: 700, color: 'rgba(247,231,168,0.62)', fontSize: 13 }}>→</span>
            {typeName}
          </div>
          <div style={{ fontSize: 10.2, fontWeight: 600, color: 'rgba(246,241,227,0.5)', letterSpacing: '0.04em' }}>
            {t('palm.result.comboNote')}
          </div>
        </div>
      </section>

      {/* 사진 손형 분석 + 보정 전/후 사진 + 4대선 참고 그림 (사진 모드일 때) */}
      {photo && (
        <section
          data-palm="photo-result-card"
          style={{
            borderRadius: 20, padding: '11px 14px 11px',
            background: 'linear-gradient(180deg, rgba(18,26,70,0.72) 0%, rgba(8,12,38,0.84) 100%)',
            border: '1px solid rgba(212,175,55,0.34)',
            boxShadow: '0 10px 26px rgba(2,6,24,0.4), inset 0 1px 0 rgba(255,255,255,0.09)',
            display: 'flex', flexDirection: 'column', gap: 8,
          }}
        >
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.2, fontWeight: 800, letterSpacing: '0.07em', color: '#f3d98d', lineHeight: 1.3 }}>
            <span style={{ width: 4, height: 4, background: '#f3d98d', transform: 'rotate(45deg)', boxShadow: '0 0 6px rgba(251,191,36,.7)', flexShrink: 0 }} />
            {t('palm.photo.resultTitle')}
          </h3>
          {renderPhotoBlock(290, 'photo-result-thumb')}
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span aria-hidden="true" style={{ width: 36, height: 36, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, background: 'radial-gradient(circle at 50% 46%, rgba(251,191,36,0.22) 0%, rgba(30,20,80,0.62) 74%)', border: '1px solid rgba(255,233,168,0.55)', flexShrink: 0 }}>{PALM_HAND_EMOJI[photo.handType]}</span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div data-palm="photo-result-hand" dir="auto" style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 17.5, color: '#ffe9a8', lineHeight: 1.2 }}>{t(`palm.photo.hand.${photo.handType}`)}</div>
              <div style={{ marginTop: 2, fontSize: 10.8, fontWeight: 600, color: 'rgba(246,241,227,0.6)', lineHeight: 1.3 }}>{t('palm.photo.resultSub')}</div>
            </div>
          </div>
          <p dir="auto" style={{ margin: 0, fontSize: 12.5, lineHeight: 1.62, color: 'rgba(246,241,227,0.88)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>{t(`palm.photo.hand.${photo.handType}.desc`)}</p>
          {lineAnalysis && (
            <div data-palm="result-line-chips" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {PALM_LINE_KEYS.map((key) => (
                <span key={key} data-palm={`photo-result-line-${key}`}>
                  {lineMatchChip(key, lineAnalysis.lines[key], result.selection[key])}
                </span>
              ))}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
            <div data-palm="photo-result-ratio" style={{ borderRadius: 12, padding: '7px 9px', background: 'rgba(9,14,44,0.6)', border: '1px solid rgba(212,175,55,0.24)', display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={{ fontSize: 10.4, fontWeight: 700, color: 'rgba(247,231,168,0.72)', lineHeight: 1.3, overflowWrap: 'anywhere' }}>{t('palm.photo.ratio2d4dLabel')}</span>
              <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 16, color: '#ffe9a8', lineHeight: 1.2 }}>{formatRatio(photo.indexRingRatio, language)}</span>
              <span dir="auto" style={{ fontSize: 10, fontWeight: 600, color: 'rgba(246,241,227,0.6)', lineHeight: 1.45, overflowWrap: 'anywhere' }}>{t('palm.photo.ratioNote')}</span>
            </div>
            <div data-palm="photo-result-thumb-angle" style={{ borderRadius: 12, padding: '7px 9px', background: 'rgba(9,14,44,0.6)', border: '1px solid rgba(212,175,55,0.24)', display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={{ fontSize: 10.4, fontWeight: 700, color: 'rgba(247,231,168,0.72)', lineHeight: 1.3, overflowWrap: 'anywhere' }}>{t('palm.photo.thumbLabel')}</span>
              <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 16, color: '#ffe9a8', lineHeight: 1.2 }}>{photo.thumbAngle}°</span>
              <span dir="auto" style={{ fontSize: 10, fontWeight: 600, color: 'rgba(246,241,227,0.6)', lineHeight: 1.45, overflowWrap: 'anywhere' }}>{t(thumbLabelKey)}</span>
            </div>
          </div>
          <p dir="auto" style={{ margin: 0, fontSize: 10.6, lineHeight: 1.58, color: 'rgba(247,231,168,0.62)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}>{t('palm.photo.resultNote')}</p>
        </section>
      )}

      {/* 손형·손가락·엄지 심화 해석 (사진 분석 모드 전용 — photoAnalysis 있을 때만) */}
      {photo && (() => {
        const ratioTier = getPalmRatioTier(photo.indexRingRatio)
        return (
          <section
            data-palm="photo-detail-card"
            style={{
              borderRadius: 20, padding: '11px 14px 12px',
              background: 'linear-gradient(180deg, rgba(18,26,70,0.72) 0%, rgba(8,12,38,0.86) 100%)',
              border: '1px solid rgba(212,175,55,0.34)',
              boxShadow: '0 10px 26px rgba(2,6,24,0.4), inset 0 1px 0 rgba(255,255,255,0.09)',
              display: 'flex', flexDirection: 'column', gap: 9,
            }}
          >
            <div>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.7, fontWeight: 800, letterSpacing: '0.05em', color: '#f3d98d', lineHeight: 1.3 }}>
                <span aria-hidden="true" style={{ width: 4, height: 4, background: '#f3d98d', transform: 'rotate(45deg)', boxShadow: '0 0 6px rgba(251,191,36,.7)', flexShrink: 0 }} />
                {t('palm.detail.photo.title')}
              </h3>
              <p dir="auto" style={{ margin: '4px 0 0', fontSize: 11.4, lineHeight: 1.5, color: 'rgba(246,241,227,0.62)' }}>{t('palm.detail.photo.sub')}</p>
            </div>

            <div data-palm="photo-deep-hand">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.2, fontWeight: 800, color: '#ffe9a8', lineHeight: 1.3 }}>
                <span aria-hidden="true">{PALM_HAND_EMOJI[photo.handType]}</span>
                <span dir="auto">{t(`palm.photo.hand.${photo.handType}`)}</span>
              </div>
              <p
                dir="auto"
                style={{ margin: '5px 0 0', fontSize: 12.9, lineHeight: 1.74, color: 'rgba(246,241,227,0.9)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}
              >
                {t(`palm.detail.hand.${photo.handType}`)}
              </p>
            </div>

            <div data-palm="photo-deep-ratio" style={{ borderTop: '1px solid rgba(212,175,55,0.16)', paddingTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <span style={{ fontSize: 12.2, fontWeight: 800, color: '#f3d98d' }}>{t('palm.photo.ratio2d4dLabel')}</span>
                <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 13.5, color: '#ffe9a8' }}>{formatRatio(photo.indexRingRatio, language)}</span>
                <span
                  style={{
                    padding: '2px 7px', borderRadius: 999, fontSize: 10.2, fontWeight: 800, lineHeight: 1.3,
                    color: '#fff7dc', background: 'rgba(212,175,55,0.14)', border: '1px solid rgba(212,175,55,0.36)',
                  }}
                >
                  {t(`palm.photo.ratioTier.${ratioTier}`)}
                </span>
              </div>
              <p
                dir="auto"
                style={{ margin: '5px 0 0', fontSize: 12.7, lineHeight: 1.72, color: 'rgba(246,241,227,0.88)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}
              >
                {t(`palm.photo.ratioDeep.${ratioTier}`)}
              </p>
            </div>

            <div data-palm="photo-deep-thumb" style={{ borderTop: '1px solid rgba(212,175,55,0.16)', paddingTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <span style={{ fontSize: 12.2, fontWeight: 800, color: '#f3d98d' }}>{t('palm.photo.thumbLabel')}</span>
                <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 13.5, color: '#ffe9a8' }}>{photo.thumbAngle}°</span>
                <span
                  dir="auto"
                  style={{
                    padding: '2px 7px', borderRadius: 999, fontSize: 10.2, fontWeight: 800, lineHeight: 1.3,
                    color: '#fff7dc', background: 'rgba(212,175,55,0.14)', border: '1px solid rgba(212,175,55,0.36)',
                  }}
                >
                  {t(thumbLabelKey)}
                </span>
              </div>
              <p
                dir="auto"
                style={{ margin: '5px 0 0', fontSize: 12.7, lineHeight: 1.72, color: 'rgba(246,241,227,0.88)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere' }}
              >
                {t(`palm.photo.thumbDeep.${photo.thumbLevel}`)}
              </p>
            </div>
          </section>
        )
      })()}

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
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.2, fontWeight: 800, letterSpacing: '0.07em', color: '#f3d98d', lineHeight: 1.3 }}>
            <span style={{ width: 4, height: 4, background: '#f3d98d', transform: 'rotate(45deg)', boxShadow: '0 0 6px rgba(251,191,36,.7)', flexShrink: 0 }} />
            {t('palm.stats.title')}
          </div>
          <div style={{ fontSize: 11.2, fontWeight: 600, color: 'rgba(246,241,227,0.62)', whiteSpace: 'nowrap' }}>
            {t('palm.score.label')}{' '}
            <b data-palm="total-score" style={{ color: '#ffe9a8', fontFamily: FONT_DISPLAY, fontSize: 14.2 }}>{result.total}</b>
            {t('palm.score.unit')}
          </div>
        </div>
        <p dir="auto" style={{ margin: '0 0 2px', fontSize: 10.8, lineHeight: 1.5, color: 'rgba(247,231,168,0.62)' }}>
          {t('palm.statread.sub')}
        </p>
        {PALM_STAT_KEYS.map((key) => {
          const val = result.stats[key]
          const visual = STAT_VISUALS[key]
          const tier = getPalmStatTier(val)
          return (
            <div key={key} data-palm-statblock={key} style={{ marginTop: 7 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, minHeight: 26 }}>
                <span
                  style={{
                    flex: '0 0 auto', minWidth: 48, maxWidth: 84, fontSize: 12.4, fontWeight: 700,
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
                    fontSize: 13.2, color: '#ffe9a8', fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {val}
                </span>
              </div>
              {/* 항목별 맞춤 해석 — 점수 구간 × 주 연관 선 */}
              <div
                data-palm={`statread-${key}`}
                data-palm-tier={tier}
                style={{
                  marginTop: 5, display: 'flex', alignItems: 'flex-start', gap: 7,
                  borderRadius: 12, padding: '6px 9px 7px',
                  background: 'rgba(9,14,44,0.5)', border: '1px solid rgba(212,175,55,0.2)',
                }}
              >
                <span
                  style={{
                    flexShrink: 0, marginTop: 1, padding: '2px 7px', borderRadius: 999,
                    fontSize: 10.2, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap',
                    color: tier === 'high' ? '#3a2100' : tier === 'mid' ? '#fff7dc' : '#d9cdf7',
                    background:
                      tier === 'high'
                        ? 'linear-gradient(180deg, #fff3c3, #e6c05a)'
                        : tier === 'mid'
                          ? 'rgba(212,175,55,0.22)'
                          : 'rgba(124,58,237,0.3)',
                    border: tier === 'high' ? '1px solid #fff1bf' : '1px solid rgba(212,175,55,0.36)',
                  }}
                >
                  {t(`palm.tier.${tier}`)}
                </span>
                <p
                  dir="auto"
                  style={{
                    margin: 0, fontSize: 12.2, lineHeight: 1.7, color: 'rgba(246,241,227,0.9)',
                    wordBreak: keepAllWordBreak, overflowWrap: 'anywhere',
                  }}
                >
                  {t(`palm.statread.${key}.${tier}`)}
                </p>
              </div>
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
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 14.5, letterSpacing: '0.02em', color: '#ffe9a8', lineHeight: 1.2 }}>
              {t('palm.summary.title')}
            </div>
            <div style={{ marginTop: 2, fontSize: 10.4, fontWeight: 600, letterSpacing: '0.04em', color: 'rgba(246,241,227,0.56)', lineHeight: 1.3 }}>
              {t('palm.summary.sub')}
            </div>
          </div>
        </div>
        <p
          data-palm="summary-text"
          dir="auto"
          style={{
            margin: '9px 0 0', fontSize: 13.5, fontWeight: 500, lineHeight: 1.8,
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
                padding: '3px 9px', borderRadius: 999, fontSize: 10.8, fontWeight: 700, letterSpacing: '0.01em',
                color: 'rgba(255,233,168,0.92)', background: 'rgba(212,175,55,0.10)',
                border: '1px solid rgba(212,175,55,0.28)',
              }}
            >
              #{t(`palm.kw.${result.selection[line]}`)}
            </span>
          ))}
        </div>
      </section>

      {/* 선별 상세 풀이 카드 3장 (생명선 · 감정선 · 두뇌선) */}
      <section data-palm="detail-section" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '0 2px' }}>
          <span aria-hidden="true" style={{ width: 4, height: 4, background: '#f3d98d', transform: 'rotate(45deg)', boxShadow: '0 0 6px rgba(251,191,36,.7)', flexShrink: 0 }} />
          <h3 style={{ margin: 0, fontSize: 13.8, fontWeight: 800, letterSpacing: '0.05em', color: '#f3d98d', lineHeight: 1.3 }}>
            {t('palm.detail.title')}
          </h3>
        </div>
        <p dir="auto" style={{ margin: '-3px 0 0', fontSize: 11.5, lineHeight: 1.5, color: 'rgba(246,241,227,0.64)', padding: '0 2px' }}>
          {t('palm.detail.sub')}
        </p>
        {PALM_LINE_ORDER.map((line) => {
          const optId = result.selection[line]
          const c = PALM_LINE_COLORS[line]
          return (
            <article
              key={line}
              data-palm={`detail-card-${line}`}
              style={{
                borderRadius: 20, padding: '11px 14px 12px',
                background: `radial-gradient(70% 90% at 100% 0%, ${c.glow} 0%, transparent 34%), linear-gradient(180deg, rgba(18,26,70,0.72) 0%, rgba(8,12,38,0.86) 100%)`,
                border: `1px solid ${c.mid}`,
                boxShadow: `0 10px 26px rgba(2,6,24,0.4), inset 0 1px 0 rgba(255,255,255,0.09)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                <span
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 999,
                    fontSize: 11.2, fontWeight: 800, color: '#fff7dc',
                    background: 'rgba(9,14,42,0.82)', border: `1px solid ${c.mid}`,
                  }}
                >
                  <i style={{ display: 'block', width: 7, height: 7, borderRadius: '50%', background: `linear-gradient(135deg, ${c.from}, ${c.to})`, boxShadow: `0 0 6px ${c.glow}`, flexShrink: 0 }} />
                  {t(`palm.line.${line}`)}
                </span>
                <span dir="auto" style={{ fontSize: 12.8, fontWeight: 800, color: c.from, lineHeight: 1.3, textShadow: '0 1px 2px rgba(2,6,24,0.7)', overflowWrap: 'anywhere' }}>
                  {t(`palm.opt.${optId}.name`)}
                </span>
              </div>
              <p
                dir="auto"
                data-palm={`detail-text-${line}`}
                style={{
                  margin: '8px 0 0', fontSize: 13.5, fontWeight: 500, lineHeight: 1.8,
                  color: 'rgba(246,241,227,0.9)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere',
                }}
              >
                {t(`palm.detail.${optId}`)}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 9 }}>
                <span style={{ fontSize: 10.4, fontWeight: 700, letterSpacing: '0.04em', color: 'rgba(247,231,168,0.6)' }}>
                  {t('palm.detail.kwLabel')}
                </span>
                {[t(`palm.kw.${optId}`), t(`palm.kw2.${optId}`)].map((kw, i) => (
                  <span
                    key={i}
                    dir="auto"
                    style={{
                      padding: '3px 9px', borderRadius: 999, fontSize: 11.2, fontWeight: 800, lineHeight: 1.3,
                      color: i === 0 ? c.from : '#fff7dc',
                      background: i === 0 ? 'rgba(9,14,42,0.72)' : 'rgba(212,175,55,0.1)',
                      border: `1px solid ${i === 0 ? c.mid : 'rgba(212,175,55,0.32)'}`,
                    }}
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            </article>
          )
        })}
      </section>

      {/* 강점 · 주의 · 오늘의 팁 */}
      {listCard('palm.strength.title', 'strength', '✦', '#fbbf24', 'linear-gradient(180deg, #fff3c4, #e6c05a)')}
      {listCard('palm.caution.title', 'caution', '!', '#f472b6', 'linear-gradient(180deg, #ffe2ef, #f472b6)')}
      {listCard('palm.tip.title', 'tip', '☀', '#34d399', 'linear-gradient(180deg, #d1fae5, #34d399)')}

      {/* 대인·직업 성향 + 주의할 습관 + 오늘의 실천 팁 3가지 */}
      <section
        data-palm="work-card"
        style={{
          borderRadius: 20, padding: '12px 14px 13px',
          background:
            'radial-gradient(70% 90% at 0% 0%, rgba(124,58,237,0.16) 0%, transparent 62%), linear-gradient(180deg, rgba(25,26,76,0.72) 0%, rgba(8,11,36,0.86) 100%)',
          border: '1px solid rgba(212,175,55,0.36)',
          boxShadow: '0 10px 26px rgba(2,6,24,0.4), inset 0 1px 0 rgba(255,255,255,0.09)',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}
      >
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6, fontSize: 14.2, fontWeight: 800, letterSpacing: '0.03em', color: '#ffe9a8', lineHeight: 1.3 }}>
            <span aria-hidden="true">✦</span>
            {t('palm.work.title')}
          </h3>
          <p dir="auto" style={{ margin: '4px 0 0', fontSize: 11.4, lineHeight: 1.5, color: 'rgba(246,241,227,0.6)' }}>
            {t('palm.work.sub')}
          </p>
        </div>
        <p
          dir="auto"
          data-palm="work-text"
          style={{
            margin: 0, fontSize: 13.5, fontWeight: 500, lineHeight: 1.8,
            color: 'rgba(246,241,227,0.9)', wordBreak: keepAllWordBreak, overflowWrap: 'anywhere',
          }}
        >
          {t(`palm.role.${result.selection.life}`)} {t(`palm.role.${result.selection.heart}`)}{' '}
          {t(`palm.role.${result.selection.head}`)} {t(`palm.workstyle.${result.topStat}`)}
        </p>
        <div
          data-palm="habit-block"
          style={{
            borderRadius: 14, padding: '9px 11px 10px',
            background: 'rgba(9,14,44,0.56)', border: '1px solid rgba(244,114,182,0.32)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.4, fontWeight: 800, color: '#f9a8d4' }}>
            <span
              aria-hidden="true"
              style={{
                width: 17, height: 17, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 900, color: '#3a1026', background: 'linear-gradient(180deg, #ffe2ef, #f472b6)', flexShrink: 0,
              }}
            >
              !
            </span>
            {t('palm.habit.title')}
          </div>
          <p
            dir="auto"
            data-palm="habit-text"
            style={{
              margin: '5px 0 0', fontSize: 12.7, lineHeight: 1.7, color: 'rgba(246,241,227,0.9)',
              wordBreak: keepAllWordBreak, overflowWrap: 'anywhere',
            }}
          >
            {t(`palm.habit.${result.lowStat}`)}
          </p>
        </div>
        <div data-palm="tips3-block" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.8, fontWeight: 800, color: '#f3d98d' }}>
            <span aria-hidden="true">☀</span>
            {t('palm.tips3.title')}
          </div>
          <p dir="auto" style={{ margin: '-2px 0 0', fontSize: 11.2, lineHeight: 1.45, color: 'rgba(246,241,227,0.6)' }}>
            {t('palm.tips3.sub')}
          </p>
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              data-palm={`tips3-item-${n}`}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 8, borderRadius: 13, padding: '8px 10px',
                background: 'rgba(9,14,44,0.5)', border: '1px solid rgba(212,175,55,0.26)',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  flexShrink: 0, width: 20, height: 20, borderRadius: 6,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11.5, fontWeight: 900, color: '#1a1206',
                  background: 'linear-gradient(180deg, #fff3c4, #e6c05a)', boxShadow: '0 0 8px rgba(251,191,36,0.35)',
                }}
              >
                {n}
              </span>
              <p
                dir="auto"
                style={{
                  margin: 0, fontSize: 12.7, lineHeight: 1.68, color: 'rgba(246,241,227,0.92)',
                  wordBreak: keepAllWordBreak, overflowWrap: 'anywhere',
                }}
              >
                {t(`palm.tips3.${result.topStat}.t${n}`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 고지 */}
      <p dir="auto" style={{ margin: '2px 0 0', fontSize: 10.6, lineHeight: 1.62, color: 'rgba(247,231,168,0.62)', textAlign: 'center', padding: '0 4px' }}>
        {t('palm.disclaimer')}
      </p>
      <p dir="auto" style={{ margin: 0, fontSize: 10.4, fontWeight: 600, color: 'rgba(247,231,168,0.56)', textAlign: 'center', padding: '0 4px' }}>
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
            color: '#33230a', fontWeight: 900, fontSize: 15.2, lineHeight: 1.25,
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
        {photo && (
          <button
            type="button"
            data-palm="photo-adjust"
            onClick={handlePhotoAdjust}
            style={{
              minHeight: 42, padding: '8px 12px', borderRadius: 14,
              background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
              border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8',
              fontWeight: 800, fontSize: 14.2, lineHeight: 1.25,
              boxShadow: '0 8px 22px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.14)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            ✎ {t('palm.photo.adjustBtn')}
          </button>
        )}
        {photo && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
            <button
              type="button"
              data-palm="photo-retake"
              onClick={openPalmCamera}
              style={{
                minHeight: 38, padding: '6px 8px', borderRadius: 13,
                background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                border: '1.3px solid rgba(212,175,55,0.42)', color: '#f7e7a8',
                fontWeight: 800, fontSize: 12.6, lineHeight: 1.25,
                boxShadow: '0 8px 22px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.14)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}
            >
              📷 {t('palm.photo.retake')}
            </button>
            <button
              type="button"
              data-palm="photo-change"
              onClick={handleChangePhoto}
              style={{
                minHeight: 38, padding: '6px 8px', borderRadius: 13,
                background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                border: '1.3px solid rgba(212,175,55,0.42)', color: '#f7e7a8',
                fontWeight: 800, fontSize: 12.6, lineHeight: 1.25,
                boxShadow: '0 8px 22px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.14)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}
            >
              🖼 {t('palm.photo.changePhoto')}
            </button>
          </div>
        )}
        <button
          type="button"
          data-palm="retry"
          onClick={handleRetry}
          style={{
            minHeight: 42, padding: '8px 12px', borderRadius: 14,
            background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
            border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8',
            fontWeight: 800, fontSize: 14.2, lineHeight: 1.25,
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
      {/* 숨은 파일 입력: 사진 찍기(capture=environment) / 사진 선택 */}
      <input
        ref={cameraInputRef}
        data-palm-input="camera"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoFileChange}
        style={{ display: 'none' }}
        tabIndex={-1}
        aria-hidden="true"
      />
      <input
        ref={galleryInputRef}
        data-palm-input="gallery"
        type="file"
        accept="image/*"
        onChange={handlePhotoFileChange}
        style={{ display: 'none' }}
        tabIndex={-1}
        aria-hidden="true"
      />
      <style>{`
        @keyframes palmScanBeam { 0% { top: 3%; opacity: 0 } 10% { opacity: .95 } 88% { opacity: .95 } 100% { top: 95%; opacity: 0 } }
        @keyframes palmScanDot { 0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 1 } 50% { transform: translate(-50%, -50%) scale(1.55); opacity: .55 } }
        .palm-scan-beam { position: absolute; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, transparent, #fde68a 20%, #fbbf24 50%, #fde68a 80%, transparent); box-shadow: 0 0 14px 3px rgba(251,191,36,0.6); animation: palmScanBeam 1.9s linear infinite; pointer-events: none; z-index: 2; }
        .palm-scan-dot { position: absolute; width: 7px; height: 7px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fffbe6, #fbbf24 60%, #d97706 100%); box-shadow: 0 0 8px rgba(251,191,36,0.85); transform: translate(-50%, -50%); animation: palmScanDot 1.5s ease-in-out infinite; pointer-events: none; z-index: 3; }
        .palm-scan-grid { position: absolute; inset: 0; border-radius: 14px; background-image: linear-gradient(rgba(253,230,138,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(253,230,138,0.22) 1px, transparent 1px); background-size: 24px 24px; mix-blend-mode: screen; opacity: .55; pointer-events: none; z-index: 1; }
        @keyframes palmCamSpin { to { transform: rotate(360deg) } }
        @media (prefers-reduced-motion: reduce) { .palm-scan-beam { animation: none; top: 50%; } .palm-scan-dot { animation: none; } }
      `}</style>
      {view === 'entry' && entryView}
      {view === 'scanning' && scanningView}
      {view === 'photo-summary' && photoSummaryView}
      {view === 'select' && selectView}
      {view === 'result' && resultView}

      {/* 앱 안 손바닥 촬영 카메라 모달 — 금빛 네모 틀 가이드 + getUserMedia(기본 후면 카메라) */}
      {camOpen && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('palm.camera.title')}
          data-palm="camera-modal"
          data-palm-camera-status={camStatus}
          data-palm-camera-hand={camHand}
          dir={textDir}
          style={{
            // 호스트 앱의 맨 위로/접기 플로팅 버튼(^)보다 항상 위 — 촬영·앨범·전·후면 전환 버튼을 가리지 않게
            position: 'fixed', inset: 0, zIndex: 1000, background: '#04081e', overflow: 'hidden',
            fontFamily: FONT_SANS,
          }}
        >
          <video
            ref={camVideoRef}
            data-palm="camera-video"
            playsInline
            autoPlay
            muted
            aria-hidden="true"
            style={{
              position: 'absolute', inset: 0, width: '100%', height: '100%',
              objectFit: 'cover', backgroundColor: '#04081e',
              transform: camFacing === 'user' ? 'scaleX(-1)' : 'none',
            }}
          />

          {camStatus !== 'error' && (
            <>
              <PalmCameraGuideSvg hand={camHand} />

              {/* 왼손 / 오른손 선택 — 촬영 결과 배지·손형 분석에 반영(틀은 좌우 대칭) */}
              <div
                data-palm="camera-hand-toggle"
                role="group"
                dir={textDir}
                style={{
                  position: 'absolute', top: 12, ...(isRtl ? { right: 12 } : { left: 12 }), zIndex: 2,
                  display: 'flex', alignItems: 'center', gap: 2, padding: 3, borderRadius: 999,
                  background: 'rgba(4,8,30,0.72)', border: '1px solid rgba(212,175,55,0.5)',
                  boxShadow: '0 4px 14px rgba(2,6,24,0.45)',
                }}
              >
                {(['left', 'right'] as const).map((h) => {
                  const active = camHand === h
                  return (
                    <button
                      key={h}
                      type="button"
                      data-palm={`camera-hand-${h}`}
                      aria-pressed={active}
                      onClick={() => setCamHand(h)}
                      style={{
                        height: 30, padding: '0 12px', borderRadius: 999, border: 'none', cursor: 'pointer',
                        fontFamily: FONT_SANS, fontSize: 12, fontWeight: active ? 800 : 700, lineHeight: 1,
                        whiteSpace: 'nowrap',
                        background: active ? 'linear-gradient(180deg, #fff3c3, #e6c05a)' : 'transparent',
                        color: active ? '#3a2100' : '#ffe9a8',
                        boxShadow: active ? '0 0 10px rgba(251,191,36,0.35)' : 'none',
                        WebkitTapHighlightColor: 'transparent',
                      }}
                    >
                      {t(h === 'left' ? 'palm.camera.handLeft' : 'palm.camera.handRight')}
                    </button>
                  )
                })}
              </div>

              <div
                data-palm="camera-head"
                style={{
                  position: 'absolute', top: 54, left: 0, right: 0, padding: '0 44px',
                  textAlign: 'center', pointerEvents: 'none',
                  display: 'flex', flexDirection: 'column', gap: 4,
                }}
              >
                <div
                  dir="auto"
                  style={{
                    fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 17, lineHeight: 1.32,
                    // "주세요"만 외톨이로 떨어지지 않게 두 줄을 균형 있게 나눈다
                    textWrap: 'balance', wordBreak: 'keep-all', overflowWrap: 'break-word',
                    ...GOLD_TEXT_STYLE,
                  }}
                >
                  {t('palm.camera.title')}
                </div>
                <div
                  dir="auto"
                  style={{
                    fontSize: 11.5, fontWeight: 600, lineHeight: 1.45,
                    color: 'rgba(246,241,227,0.88)', textShadow: '0 1px 6px rgba(2,6,24,0.9)',
                  }}
                >
                  {t('palm.camera.subtitle')}
                </div>
              </div>

              {camStatus === 'starting' && (
                <div
                  role="status"
                  aria-live="polite"
                  data-palm="camera-starting"
                  style={{
                    position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
                    display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 999,
                    background: 'rgba(4,8,30,0.84)', border: '1px solid rgba(212,175,55,0.5)',
                    fontSize: 11.5, fontWeight: 700, color: '#ffe9a8', whiteSpace: 'nowrap',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 13, height: 13, borderRadius: '50%', display: 'inline-block',
                      border: '2px solid rgba(255,233,168,0.35)', borderTopColor: '#ffe9a8',
                      animation: 'palmCamSpin .9s linear infinite',
                    }}
                  />
                  {t('palm.camera.starting')}
                </div>
              )}

              <div
                style={{
                  position: 'absolute', left: 0, right: 0, bottom: 0, padding: '44px 16px 20px',
                  background: 'linear-gradient(180deg, transparent 0%, rgba(4,8,30,0.72) 44%, rgba(4,8,30,0.94) 100%)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
                }}
              >
                <div
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999,
                    fontSize: 9.8, fontWeight: 700, color: '#f7e7a8', background: 'rgba(9,14,44,0.72)',
                    border: '1px solid rgba(212,175,55,0.42)', maxWidth: '100%',
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} aria-hidden="true">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V8a4 4 0 018 0v3" />
                  </svg>
                  <span dir="auto">{t('palm.camera.privacy')}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', width: '100%', maxWidth: 330, gap: 10 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, width: 78 }}>
                    <button
                      type="button"
                      data-palm="camera-album"
                      onClick={handleCameraAlbumFallback}
                      aria-label={t('palm.camera.album')}
                      style={{
                        width: 46, height: 46, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'rgba(18,26,70,0.82)', border: '1px solid rgba(212,175,55,0.5)', color: '#f7e7a8', cursor: 'pointer',
                      }}
                    >
                      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
                        <circle cx="8.5" cy="10" r="1.6" />
                        <path d="M4 17l5-4.5 3.5 3 3-2.5L20 17" />
                      </svg>
                    </button>
                    <span style={{ fontSize: 9.5, fontWeight: 700, color: 'rgba(247,231,168,0.82)', textAlign: 'center', lineHeight: 1.25 }}>
                      {t('palm.camera.album')}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                    <button
                      type="button"
                      data-palm="camera-shutter"
                      onClick={capturePalmPhoto}
                      disabled={camStatus !== 'live'}
                      aria-label={t('palm.camera.shutter')}
                      style={{
                        width: 76, height: 76, borderRadius: '50%', padding: 5,
                        background: 'conic-gradient(from 210deg, #fff3c4, #d4af37, #8a6515, #f7d774, #fff3c4)',
                        border: '1px solid rgba(255,241,191,0.9)', boxShadow: '0 0 24px rgba(212,175,55,0.42)',
                        cursor: camStatus === 'live' ? 'pointer' : 'not-allowed', opacity: camStatus === 'live' ? 1 : 0.55,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <span
                        style={{
                          display: 'block', width: '100%', height: '100%', borderRadius: '50%',
                          background: 'radial-gradient(circle at 38% 32%, #fffdf2 0%, #fdf0bf 42%, #e6c05a 100%)',
                          border: '2px solid rgba(86,54,4,0.35)',
                        }}
                      />
                    </button>
                    <span style={{ fontSize: 10, fontWeight: 800, color: '#ffe9a8', textAlign: 'center', lineHeight: 1.25 }}>
                      {t('palm.camera.shutter')}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, width: 78 }}>
                    <button
                      type="button"
                      data-palm="camera-switch"
                      onClick={switchPalmCamera}
                      disabled={camStatus === 'starting'}
                      aria-label={t('palm.camera.switchCam')}
                      style={{
                        width: 46, height: 46, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'rgba(18,26,70,0.82)', border: '1px solid rgba(212,175,55,0.5)', color: '#f7e7a8',
                        cursor: camStatus === 'starting' ? 'wait' : 'pointer', opacity: camStatus === 'starting' ? 0.6 : 1,
                      }}
                    >
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4.5 9A2.5 2.5 0 0 1 7 6.5h1.6l1.1-1.7h4.6l1.1 1.7H17A2.5 2.5 0 0 1 19.5 9v7A2.5 2.5 0 0 1 17 18.5H7A2.5 2.5 0 0 1 4.5 16V9Z" />
                        <path d="M9.1 12.7a3 3 0 0 1 5.2-1.9l1.1 1" />
                        <path d="M15.4 9.8v2.1h-2.1" />
                        <path d="M14.9 13.3a3 3 0 0 1-5.2 1.9l-1.1-1" />
                        <path d="M8.6 16.2V14h2.1" />
                      </svg>
                    </button>
                    <span style={{ fontSize: 9.5, fontWeight: 700, color: 'rgba(247,231,168,0.82)', textAlign: 'center', lineHeight: 1.25 }}>
                      {t('palm.camera.switchCam')}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {camStatus === 'error' && (
            <div
              role="alert"
              data-palm="camera-error"
              style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '22px 18px', background: 'rgba(4,8,30,0.92)',
              }}
            >
              <div
                style={{
                  width: '100%', maxWidth: 340, ...GLASS_CARD_STYLE, padding: '18px 15px 15px',
                  display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'center',
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    width: 52, height: 52, margin: '0 auto', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'radial-gradient(circle at 50% 44%, rgba(251,191,36,0.22) 0%, rgba(30,20,80,0.66) 74%)',
                    border: '1px solid rgba(255,233,168,0.55)',
                  }}
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffe9a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4.5 9A2.5 2.5 0 0 1 7 6.5h1.6l1.1-1.7h4.6l1.1 1.7H17A2.5 2.5 0 0 1 19.5 9v7A2.5 2.5 0 0 1 17 18.5H7A2.5 2.5 0 0 1 4.5 16V9Z" />
                    <circle cx="12" cy="12.5" r="3.1" />
                    <path d="M4 4l16 16" strokeWidth="1.7" />
                  </svg>
                </div>
                <div dir="auto" style={{ fontSize: 15, fontWeight: 800, color: '#ffe9a8', lineHeight: 1.35 }}>
                  {t(
                    camError === 'denied'
                      ? 'palm.camera.errDeniedTitle'
                      : camError === 'nodevice'
                        ? 'palm.camera.errNoDeviceTitle'
                        : camError === 'unsupported'
                          ? 'palm.camera.errUnsupportedTitle'
                          : 'palm.camera.errBusyTitle',
                  )}
                </div>
                <p
                  dir="auto"
                  style={{
                    margin: 0, fontSize: 11.5, lineHeight: 1.6, color: 'rgba(246,241,227,0.84)',
                    wordBreak: keepAllWordBreak, overflowWrap: 'anywhere',
                  }}
                >
                  {t(
                    camError === 'denied'
                      ? 'palm.camera.errDeniedBody'
                      : camError === 'nodevice'
                        ? 'palm.camera.errNoDeviceBody'
                        : camError === 'unsupported'
                          ? 'palm.camera.errUnsupportedBody'
                          : 'palm.camera.errBusyBody',
                  )}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 2 }}>
                  <button
                    type="button"
                    data-palm="camera-manual"
                    onClick={() => { closePalmCamera(); goManualSelect() }}
                    style={goldBtnStyle}
                  >
                    <span aria-hidden="true">✋</span>
                    <span>{t('palm.camera.manual')}</span>
                  </button>
                  <button type="button" data-palm="camera-native" onClick={handleCameraNativeFallback} style={glassBtnStyle}>
                    <span aria-hidden="true">📷</span>
                    <span>{t('palm.camera.nativeCam')}</span>
                  </button>
                  <button type="button" data-palm="camera-error-album" onClick={handleCameraAlbumFallback} style={glassBtnStyle}>
                    <span aria-hidden="true">🖼</span>
                    <span>{t('palm.camera.album')}</span>
                  </button>
                  {(camError === 'denied' || camError === 'busy') && (
                    <button type="button" data-palm="camera-retry" onClick={() => void startPalmCamera(camFacing)} style={glassBtnStyle}>
                      <span aria-hidden="true">↺</span>
                      <span>{t('palm.camera.retry')}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            data-palm="camera-close"
            onClick={closePalmCamera}
            aria-label={t('palm.camera.close')}
            style={{
              position: 'absolute', top: 12, ...(isRtl ? { left: 12 } : { right: 12 }),
              width: 40, height: 40, borderRadius: '50%', zIndex: 3,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(4,8,30,0.7)', border: '1px solid rgba(212,175,55,0.5)', color: '#ffe9a8', cursor: 'pointer',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>,
        document.body,
      )}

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
                  src={isWebViewApp && shareRemote ? shareRemote.viewUrl : shareDataUrl}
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
                {isWebViewApp ? (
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
                {isWebViewApp && (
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
                      onClick={(e) => {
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

      {/* 포인트 부족 모달 — 결과 열람 30P 확인 */}
      <PointsInsufficientModal
        isOpen={showPointsModal}
        onClose={() => setShowPointsModal(false)}
        currentPoints={points ?? 0}
        requiredPoints={PALM_READING_COST}
        hideAdOptions={skipPointCharge || premium.benefits.hideAds}
        onWatchAd={() => {
          setShowPointsModal(false)
          window.location.href = '/user-profile#bonus'
        }}
        onBuyPi={() => {
          setShowPointsModal(false)
          window.location.href = '/points-shop'
        }}
      />
    </div>
  )
}
