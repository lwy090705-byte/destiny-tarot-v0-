'use client'

/**
 * 마스터 화면 「앱별 유입 현황 (7161 vs 2286)」 안의 비중 막대 + 일별 추이 꺾은선 그래프.
 *
 * - 외부 차트 라이브러리 없이 순수 CSS(flex) + 경량 인라인 SVG 로 그린다(번들 증가 0).
 * - 상단: 앱별 비중 가로 막대(오늘|누적) + 신버전(2286) 세부 비중(팝업 경유 vs 직접 진입).
 * - 하단: 최근 7일 / 14일 / 전체 일별 추이 꺾은선 그래프(점·선·가이드선·Y축 눈금·날짜 탭 상세).
 *   데이터가 15일 이상이면 점 간격을 고정한 채 가로로 스크롤되고, 처음에는 오른쪽(오늘)에서 시작한다.
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import type { VisitDailyPoint } from '@/lib/visit-daily-series'

export type VisitSourceStatsShape = {
  daily: number
  weekly: number
  monthly: number
  total: number
}

export type VisitSourceChartsProps = {
  sourceStats: {
    '7161': VisitSourceStatsShape
    '2286': VisitSourceStatsShape
    web: VisitSourceStatsShape
    popup: VisitSourceStatsShape
    direct: VisitSourceStatsShape
  }
  dailySeries?: VisitDailyPoint[]
}

type Scope = 'today' | 'total'
type TrendRange = '7' | '14' | 'all'

const COLORS = {
  '7161': '#7c3aed',
  '2286': '#059669',
  web: '#0284c7',
  popup: '#059669',
  direct: '#34d399',
} as const

const LINE_SERIES: readonly { key: '7161' | '2286' | 'web'; label: string; color: string }[] = [
  { key: '7161', label: '8위 (7161)', color: COLORS['7161'] },
  { key: '2286', label: '신버전 (2286)', color: COLORS['2286'] },
  { key: 'web', label: '일반 웹 (www)', color: COLORS.web },
]

/** 꺾은선 그래프 좌표계(px) */
const CHART_HEIGHT = 164
const CHART_TOP = 14
const CHART_BOTTOM = 34
const PLOT_HEIGHT = CHART_HEIGHT - CHART_TOP - CHART_BOTTOM
const PLOT_BOTTOM = CHART_TOP + PLOT_HEIGHT
const PAD_X = 14
/** 전체 보기에서 점 간격(고정) — 날짜가 많아지면 이 간격으로 가로 스크롤된다. */
const SCROLL_GAP = 34
/** 7일·14일 토글은 폭에 맞춰 한 화면에 들어가고, 15일 이상(전체)부터 가로 스크롤. */
const FIT_MAX_POINTS = 14

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const

function formatSharePct(pct: number): string {
  if (!Number.isFinite(pct) || pct <= 0) return '0'
  if (pct < 0.1) return '<0.1'
  return (Math.round(pct * 10) / 10).toFixed(1)
}

function formatConversion(rate: number | null | undefined): string {
  if (rate == null || !Number.isFinite(rate)) return '—'
  return `${Math.round(rate * 10) / 10}%`
}

/** 2026-12-22 → 12/22 */
function formatMonthDay(date: string): string {
  const parts = date.split('-')
  if (parts.length < 3) return date
  return `${parts[1]}/${parts[2]}`
}

/** 2026-12-22 → 12/22 (화) */
function formatSelectedDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`)
  const weekday = Number.isNaN(d.getTime()) ? '' : ` (${WEEKDAYS[d.getUTCDay()]})`
  return `${formatMonthDay(date)}${weekday}`
}

/** Y축 최대값(위·중간·0 세 눈금) — 데이터 최대값보다 크거나 같은 보기 좋은 수. */
function computeAxisMax(maxValue: number): number {
  if (!Number.isFinite(maxValue) || maxValue <= 0) return 4
  if (maxValue <= 4) return Math.ceil(maxValue)
  const roughHalf = maxValue / 2
  const pow = Math.pow(10, Math.floor(Math.log10(roughHalf)))
  const half = Math.ceil(roughHalf / pow) * pow
  return half * 2
}

export function VisitSourceCharts({ sourceStats, dailySeries }: VisitSourceChartsProps) {
  const [scope, setScope] = useState<Scope>('today')
  const series = useMemo(() => {
    const list = Array.isArray(dailySeries) ? dailySeries : []
    return [...list].sort((a, b) => a.date.localeCompare(b.date))
  }, [dailySeries])

  // ── 상단 비중 막대 ─────────────────────────────────────────────────────────
  const pick = (stats: VisitSourceStatsShape) => (scope === 'today' ? stats.daily : stats.total)
  const shareRows = [
    { key: '7161', label: '8위 (7161)', color: COLORS['7161'], count: pick(sourceStats['7161']) },
    { key: '2286', label: '신버전 (2286)', color: COLORS['2286'], count: pick(sourceStats['2286']) },
    { key: 'web', label: '일반 웹 (www)', color: COLORS.web, count: pick(sourceStats.web) },
  ]
  const shareTotal = shareRows.reduce((sum, row) => sum + row.count, 0)

  const detailRows = [
    { key: 'popup', label: '팝업 경유', color: COLORS.popup, count: pick(sourceStats.popup) },
    { key: 'direct', label: '직접 진입', color: COLORS.direct, count: pick(sourceStats.direct) },
  ]
  const detailTotal = detailRows.reduce((sum, row) => sum + row.count, 0)

  // ── 일별 추이 (꺾은선) ─────────────────────────────────────────────────────
  const [pickedRange, setPickedRange] = useState<TrendRange | null>(null)
  // 기본: 전체가 14일 이하면 '전체', 15일 이상이면 '14일'
  const effectiveRange: TrendRange = pickedRange ?? (series.length > 14 ? '14' : 'all')
  const slice = useMemo(() => {
    if (effectiveRange === 'all') return series
    const limit = effectiveRange === '7' ? 7 : 14
    return series.length > limit ? series.slice(-limit) : series
  }, [series, effectiveRange])
  const hasData = slice.length > 0
  const scrollMode = slice.length > FIT_MAX_POINTS

  const [pickedDate, setPickedDate] = useState<string | null>(null)
  const selectedIndex = useMemo(() => {
    if (!hasData) return -1
    if (pickedDate) {
      const idx = slice.findIndex((point) => point.date === pickedDate)
      if (idx >= 0) return idx
    }
    return slice.length - 1 // 기본은 오늘(마지막 날)
  }, [slice, pickedDate, hasData])
  const selected = selectedIndex >= 0 ? slice[selectedIndex] : null

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [viewportWidth, setViewportWidth] = useState(0)

  useEffect(() => {
    if (!hasData) return
    const el = scrollRef.current
    if (!el) return
    const update = () => setViewportWidth(el.clientWidth)
    update()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update)
      return () => window.removeEventListener('resize', update)
    }
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [hasData])

  const baseWidth = Math.max(viewportWidth || 320, 260)
  const svgWidth = scrollMode
    ? Math.max(PAD_X * 2 + (slice.length - 1) * SCROLL_GAP, baseWidth)
    : baseWidth

  const xAt = (i: number): number => {
    if (scrollMode) return PAD_X + i * SCROLL_GAP
    if (slice.length <= 1) return svgWidth / 2
    return PAD_X + (i * (svgWidth - 2 * PAD_X)) / (slice.length - 1)
  }

  const dataMax = useMemo(() => {
    let max = 0
    for (const point of slice) {
      if (point['7161'] > max) max = point['7161']
      if (point['2286'] > max) max = point['2286']
      if (point.web > max) max = point.web
    }
    return max
  }, [slice])
  const axisMax = computeAxisMax(dataMax)
  const yAt = (value: number): number => {
    const v = Math.max(0, Math.min(value, axisMax))
    return CHART_TOP + PLOT_HEIGHT - (v / axisMax) * PLOT_HEIGHT
  }

  const pathFor = (key: '7161' | '2286' | 'web'): string =>
    slice
      .map((point, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(2)} ${yAt(point[key]).toFixed(2)}`)
      .join(' ')

  // 데이터가 15일 이상(전체 보기)이면 처음 열릴 때 가장 오른쪽(오늘)으로 맞춰 둔다.
  useEffect(() => {
    if (!hasData || !scrollMode) return
    const el = scrollRef.current
    if (!el) return
    const scrollToLatest = () => {
      el.scrollLeft = el.scrollWidth
    }
    scrollToLatest()
    const raf = requestAnimationFrame(scrollToLatest)
    return () => cancelAnimationFrame(raf)
  }, [hasData, scrollMode, slice.length, svgWidth])

  const showXLabel = (i: number): boolean => {
    if (scrollMode) return true
    if (slice.length <= 7) return true
    // 8~14일: 두 칸 간격으로 라벨을 놓되 마지막(오늘)이 항상 포함되게
    return i % 2 === (slice.length - 1) % 2
  }

  const halfStep = slice.length > 1
    ? (scrollMode ? SCROLL_GAP : (svgWidth - 2 * PAD_X) / (slice.length - 1)) / 2
    : svgWidth / 2

  const axisTicks = [
    { y: CHART_TOP, value: axisMax },
    { y: CHART_TOP + PLOT_HEIGHT / 2, value: Math.round(axisMax / 2) },
    { y: PLOT_BOTTOM, value: 0 },
  ]

  return (
    <div className="space-y-2" data-testid="visit-source-charts">
      {/* a. 앱별 비중 가로 막대 (오늘 | 누적) */}
      <div
        className="space-y-1.5 rounded-lg border border-gray-100 bg-gray-50/80 px-3 py-2"
        data-testid="visit-share-bars"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold text-gray-700">앱별 비중</span>
          <div
            className="inline-flex rounded-full bg-white p-0.5 ring-1 ring-gray-200"
            role="group"
            aria-label="비중 기준 (오늘/누적)"
          >
            <button
              type="button"
              data-testid="visit-share-toggle-today"
              aria-pressed={scope === 'today'}
              onClick={() => setScope('today')}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-colors ${
                scope === 'today' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500'
              }`}
            >
              오늘
            </button>
            <button
              type="button"
              data-testid="visit-share-toggle-total"
              aria-pressed={scope === 'total'}
              onClick={() => setScope('total')}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-colors ${
                scope === 'total' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500'
              }`}
            >
              누적
            </button>
          </div>
        </div>

        <div
          className="flex h-2.5 w-full overflow-hidden rounded-full bg-gray-200"
          data-testid="visit-share-stacked"
          aria-hidden="true"
        >
          {shareRows.map((row) =>
            row.count > 0 ? (
              <div
                key={row.key}
                className="h-full transition-all duration-500"
                style={{
                  width: `${shareTotal > 0 ? (row.count / shareTotal) * 100 : 0}%`,
                  backgroundColor: row.color,
                }}
              />
            ) : null
          )}
        </div>

        <div className="space-y-1">
          {shareRows.map((row) => {
            const pct = shareTotal > 0 ? (row.count / shareTotal) * 100 : 0
            return (
              <div
                key={row.key}
                data-testid={`visit-share-row-${row.key}`}
                className="flex items-center gap-2"
              >
                <span className="flex w-[84px] shrink-0 items-center gap-1 text-[10px] font-semibold text-gray-700">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: row.color }}
                  />
                  <span className="truncate">{row.label}</span>
                </span>
                <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-gray-200/80">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${row.count > 0 ? Math.max(pct, 1.5) : 0}%`,
                      backgroundColor: row.color,
                    }}
                  />
                </div>
                <span className="w-[88px] shrink-0 whitespace-nowrap text-right text-[10px] tabular-nums text-gray-500">
                  <span className="font-bold text-gray-800" suppressHydrationWarning>
                    {row.count.toLocaleString()}
                  </span>
                  명 · {formatSharePct(pct)}%
                </span>
              </div>
            )
          })}
        </div>
        <p className="text-[9.5px] leading-snug text-gray-400">
          세 경로 합계 기준 · {scope === 'today' ? '오늘' : '누적'} 고유 방문자(UV)
        </p>

        {/* b. 신버전(2286) 세부 비중 — 팝업 경유 vs 직접 진입 (같은 오늘|누적 토글) */}
        <div
          className="space-y-1 rounded-lg border border-emerald-100 bg-emerald-50/60 px-2.5 py-1.5"
          data-testid="visit-share-2286-detail"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
              <span aria-hidden="true">↳</span> 신버전 세부 비중
            </span>
            <span className="text-[9.5px] text-gray-400">
              {scope === 'today' ? '오늘' : '누적'} · 팝업 vs 직접
            </span>
          </div>
          {detailRows.map((row) => {
            const pct = detailTotal > 0 ? (row.count / detailTotal) * 100 : 0
            return (
              <div
                key={row.key}
                data-testid={`visit-share-2286-${row.key}`}
                className="flex items-center gap-2"
              >
                <span className="flex w-[56px] shrink-0 items-center gap-1 text-[10px] font-semibold text-gray-700">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: row.color }}
                  />
                  <span className="truncate">{row.label}</span>
                </span>
                <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-emerald-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${row.count > 0 ? Math.max(pct, 1.5) : 0}%`,
                      backgroundColor: row.color,
                    }}
                  />
                </div>
                <span className="w-[88px] shrink-0 whitespace-nowrap text-right text-[10px] tabular-nums text-gray-500">
                  <span className="font-bold text-gray-800" suppressHydrationWarning>
                    {row.count.toLocaleString()}
                  </span>
                  명 · {formatSharePct(pct)}%
                </span>
              </div>
            )
          })}
          <p className="text-[9.5px] leading-snug text-gray-400">
            세부 구분은 2026-12-19부터 집계
          </p>
        </div>
      </div>

      {/* c. 일별 추이 — 꺾은선 그래프 */}
      <div
        className="space-y-1.5 rounded-lg border border-gray-100 bg-white px-1.5 py-2"
        data-testid="visit-trend-section"
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <h4 className="text-[11px] font-bold text-gray-700">일별 추이</h4>
          <div
            className="inline-flex rounded-full bg-gray-100 p-0.5"
            role="group"
            aria-label="일별 추이 기간"
          >
            {(
              [
                { key: '7', label: '7일' },
                { key: '14', label: '14일' },
                { key: 'all', label: '전체' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                data-testid={`visit-trend-toggle-${opt.key}`}
                aria-pressed={effectiveRange === opt.key}
                onClick={() => setPickedRange(opt.key)}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-colors ${
                  effectiveRange === opt.key
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-gray-500'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {!hasData ? (
          <div
            className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-3 py-4 text-center text-[10.5px] text-gray-400"
            data-testid="visit-trend-empty"
          >
            일별 추이 데이터가 아직 없습니다
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 px-1 text-[10px] text-gray-500">
              {LINE_SERIES.map((s) => (
                <span key={s.key} className="inline-flex items-center gap-1">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="font-semibold text-gray-600">{s.label}</span>
                </span>
              ))}
              {scrollMode && (
                <span className="ml-auto text-[9px] font-semibold text-indigo-500" data-testid="visit-trend-scroll-hint">
                  ← 옆으로 밀어 보기 →
                </span>
              )}
            </div>

            <div className="flex items-stretch">
              {/* Y축 눈금(고정) */}
              <svg
                width={30}
                height={CHART_HEIGHT}
                className="shrink-0 overflow-visible"
                aria-hidden="true"
              >
                {axisTicks.map((tick, idx) => (
                  <text
                    key={`${tick.value}-${idx}`}
                    x={28}
                    y={tick.y + 3}
                    textAnchor="end"
                    fontSize="8.5"
                    fill="#9ca3af"
                  >
                    {tick.value.toLocaleString()}
                  </text>
                ))}
              </svg>

              {/* 그래프 본체 — 15일 이상이면 가로 스크롤 */}
              <div
                ref={scrollRef}
                data-testid="visit-trend-scroll"
                className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain"
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
                <svg
                  width={svgWidth}
                  height={CHART_HEIGHT}
                  role="img"
                  aria-label="일별 유입 추이 꺾은선 그래프"
                  data-testid="visit-trend-chart"
                  className="block select-none"
                >
                  {/* 옅은 가로 가이드선 + 세로축 기준선 */}
                  {axisTicks.map((tick, idx) => (
                    <line
                      key={`grid-${idx}`}
                      x1={0}
                      x2={svgWidth}
                      y1={tick.y}
                      y2={tick.y}
                      stroke={idx === 2 ? '#d1d5db' : '#e5e7eb'}
                      strokeWidth={1}
                      strokeDasharray={idx === 1 ? '2 3' : undefined}
                    />
                  ))}

                  {/* 오늘(마지막 날) 열 강조 */}
                  {(() => {
                    const lastX = xAt(slice.length - 1)
                    const half = Math.min(18, Math.max(8, halfStep))
                    return (
                      <rect
                        x={lastX - half}
                        y={CHART_TOP}
                        width={half * 2}
                        height={PLOT_HEIGHT}
                        rx={4}
                        fill="#6366f1"
                        fillOpacity={0.07}
                        data-testid="visit-trend-today-band"
                      />
                    )
                  })()}

                  {/* 선택한 날짜 세로 점선 */}
                  {selectedIndex >= 0 && (
                    <line
                      x1={xAt(selectedIndex)}
                      x2={xAt(selectedIndex)}
                      y1={CHART_TOP}
                      y2={PLOT_BOTTOM}
                      stroke="#64748b"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                      strokeOpacity={0.55}
                      data-testid="visit-trend-selected-line"
                    />
                  )}

                  {/* 꺾은선 3종 */}
                  {LINE_SERIES.map((s) => (
                    <path
                      key={`line-${s.key}`}
                      d={pathFor(s.key)}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}

                  {/* 데이터 점 — 선택된 날짜는 외곽 링 + 큰 점 */}
                  {slice.map((point, i) => {
                    const x = xAt(i)
                    const isSelected = i === selectedIndex
                    return (
                      <g key={`dot-${point.date}`}>
                        {isSelected &&
                          LINE_SERIES.map((s) => (
                            <circle
                              key={`ring-${s.key}`}
                              cx={x}
                              cy={yAt(point[s.key])}
                              r={8}
                              fill={s.color}
                              fillOpacity={0.16}
                              stroke={s.color}
                              strokeOpacity={0.5}
                              strokeWidth={1}
                            />
                          ))}
                        {LINE_SERIES.map((s) => (
                          <circle
                            key={`pt-${s.key}`}
                            cx={x}
                            cy={yAt(point[s.key])}
                            r={isSelected ? 4 : slice.length <= 7 ? 3 : 2.5}
                            fill={s.color}
                            stroke="#ffffff"
                            strokeWidth={isSelected ? 1.4 : 0.9}
                          />
                        ))}
                      </g>
                    )
                  })}

                  {/* X축 날짜 라벨 (+ 오늘 표시) */}
                  {slice.map((point, i) => {
                    if (!showXLabel(i)) return null
                    const x = xAt(i)
                    const isToday = i === slice.length - 1
                    return (
                      <g key={`xlabel-${point.date}`}>
                        <text
                          x={x}
                          y={PLOT_BOTTOM + 13}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight={isToday ? 700 : 400}
                          fill={isToday ? '#4f46e5' : '#9ca3af'}
                        >
                          {formatMonthDay(point.date)}
                        </text>
                        {isToday && (
                          <text
                            x={x}
                            y={PLOT_BOTTOM + 24}
                            textAnchor="middle"
                            fontSize="7.5"
                            fontWeight={700}
                            fill="#4f46e5"
                          >
                            오늘
                          </text>
                        )}
                      </g>
                    )
                  })}

                  {/* 날짜 탭 영역(열 전체를 터치해도 선택) */}
                  {slice.map((point, i) => {
                    const x = xAt(i)
                    const hitX = Math.max(0, x - halfStep)
                    const hitRight = Math.min(svgWidth, x + halfStep)
                    return (
                      <rect
                        key={`hit-${point.date}`}
                        data-testid={`visit-trend-point-${point.date}`}
                        x={hitX}
                        y={CHART_TOP}
                        width={Math.max(1, hitRight - hitX)}
                        height={CHART_HEIGHT - CHART_TOP}
                        fill="transparent"
                        style={{ cursor: 'pointer' }}
                        onClick={() => setPickedDate(point.date)}
                      />
                    )
                  })}
                </svg>
              </div>
            </div>

            {/* 선택한 날짜 한 줄 요약 */}
            {selected && (
              <div
                className="rounded-lg bg-indigo-50 px-3 py-1.5 text-[10.5px] leading-relaxed text-indigo-800 break-words"
                data-testid="visit-trend-selected"
                suppressHydrationWarning
              >
                <span className="font-bold" data-testid="visit-trend-selected-date">
                  {formatSelectedDate(selected.date)}
                </span>
                {' · '}7161 <span className="font-bold">{selected['7161'].toLocaleString()}</span>명
                {' · '}2286 <span className="font-bold">{selected['2286'].toLocaleString()}</span>명{' '}
                <span className="text-[9.5px] text-indigo-500">
                  (팝업 {selected['2286_popup'].toLocaleString()} · 직접{' '}
                  {selected['2286_direct'].toLocaleString()})
                </span>
                {' · '}www <span className="font-bold">{selected.web.toLocaleString()}</span>명
                {' · '}전환율{' '}
                <span className="font-bold" data-testid="visit-trend-selected-rate">
                  {formatConversion(selected.conversionRate)}
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
