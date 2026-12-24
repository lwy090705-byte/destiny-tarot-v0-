'use client'

/**
 * 마스터 화면 「국가별 유입」 카드 — 방문 국가(x-vercel-ip-country)와 선택 언어(lang)별
 * 고유 방문자 순위. 기간 토글은 오늘 / 7일(최근 7일) / 전체.
 *
 * - 기존 「앱별 유입 현황」 카드와 같은 흰 카드·작은 글씨 톤을 유지한다(외부 라이브러리 없음).
 * - 상위 10개 + 기타 + 알 수 없음(값 미기록)을 보여 준다.
 * - 데이터가 아직 없거나(컬럼 미적용·구버전 서버) 비어 있으면 안내 문구만 보여 준다.
 */

import { useState } from 'react'
import type { VisitGeoRow, VisitGeoStats } from '@/lib/visit-geo'

type Period = 'daily' | 'last7' | 'total'

export type VisitGeoStatsProps = {
  countries?: VisitGeoStats
  languages?: VisitGeoStats
}

const PERIOD_OPTIONS: readonly { key: Period; label: string }[] = [
  { key: 'daily', label: '오늘' },
  { key: 'last7', label: '7일' },
  { key: 'total', label: '전체' },
]

function formatPct(pct: number, count: number): string {
  if (!Number.isFinite(pct) || pct <= 0) return count > 0 ? '<0.1' : '0'
  if (pct < 0.1) return '<0.1'
  return (Math.round(pct * 10) / 10).toFixed(1)
}

function rowIcon(row: VisitGeoRow): string {
  if (row.flag) return row.flag
  if (row.key === 'UNKNOWN') return '❔'
  return '🌐'
}

function isRealCode(row: VisitGeoRow): boolean {
  return row.key !== 'OTHER' && row.key !== 'UNKNOWN'
}

export function VisitGeoStatsCard({ countries, languages }: VisitGeoStatsProps) {
  const [period, setPeriod] = useState<Period>('daily')
  const countryRows = countries?.[period] ?? []
  const langRows = languages?.[period] ?? []
  const hasAny = countryRows.length > 0 || langRows.length > 0

  return (
    <div
      className="bg-white rounded-xl p-3 shadow-lg space-y-2"
      data-testid="visit-geo-stats"
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <h3 className="min-w-0 truncate text-xs font-bold text-gray-700">
          <span aria-hidden="true">🌍</span> 국가별 유입
        </h3>
        <div
          className="inline-flex shrink-0 rounded-full bg-gray-100 p-0.5"
          role="group"
          aria-label="국가별 유입 기간"
        >
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              data-testid={`visit-geo-toggle-${opt.key}`}
              aria-pressed={period === opt.key}
              onClick={() => setPeriod(opt.key)}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-colors ${
                period === opt.key ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {!hasAny ? (
        <div
          className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-3 py-4 text-center text-[10.5px] text-gray-400"
          data-testid="visit-geo-empty"
        >
          {period === 'total'
            ? '국가별 유입 데이터가 아직 없습니다'
            : `${period === 'daily' ? '오늘' : '최근 7일'} 국가별 유입 데이터가 아직 없습니다`}
        </div>
      ) : (
        <>
          {/* 국가별 — 국기 + 한국어명 + 코드 · 비중 막대 · 인원/비중 */}
          <div className="space-y-1" data-testid="visit-geo-country-list">
            {countryRows.map((row) => (
              <div
                key={row.key}
                data-testid={`visit-geo-country-${row.key}`}
                className="flex items-center gap-1.5"
              >
                <span className="flex w-[96px] shrink-0 items-center gap-1 text-[10px] font-semibold text-gray-700">
                  <span className="w-4 shrink-0 text-center text-[12px] leading-none" aria-hidden="true">
                    {rowIcon(row)}
                  </span>
                  <span className="truncate">{row.name}</span>
                  {isRealCode(row) && (
                    <span className="shrink-0 text-[9px] font-normal text-gray-400">{row.key}</span>
                  )}
                </span>
                <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-gray-200/80">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      row.key === 'UNKNOWN' ? 'bg-gray-400' : 'bg-indigo-500'
                    }`}
                    style={{ width: `${row.count > 0 ? Math.max(row.pct, 1.5) : 0}%` }}
                  />
                </div>
                <span className="w-[84px] shrink-0 whitespace-nowrap text-right text-[10px] tabular-nums text-gray-500">
                  <span className="font-bold text-gray-800" suppressHydrationWarning>
                    {row.count.toLocaleString()}
                  </span>
                  명 · {formatPct(row.pct, row.count)}%
                </span>
              </div>
            ))}
          </div>

          <p className="px-1 text-[9.5px] leading-snug text-gray-400">
            출처 3경로 합산 · {period === 'daily' ? '오늘' : period === 'last7' ? '최근 7일' : '전체'} 고유 방문자(UV)
            · 국가는 2026-12-24부터 수집
          </p>

          {/* 언어별 — 앱에서 고른 언어(lang) 기준 */}
          <div className="space-y-1 rounded-lg border border-gray-100 bg-gray-50/80 px-2 py-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold text-gray-700">
                <span aria-hidden="true">🗣️</span> 언어별 유입
              </span>
              <span className="text-[9.5px] text-gray-400">
                {period === 'daily' ? '오늘' : period === 'last7' ? '최근 7일' : '전체'} · 고유 방문자
              </span>
            </div>
            {langRows.length === 0 ? (
              <div
                className="rounded-md border border-dashed border-gray-200 bg-white px-3 py-2 text-center text-[10px] text-gray-400"
                data-testid="visit-geo-lang-empty"
              >
                언어별 유입 데이터가 아직 없습니다
              </div>
            ) : (
              <div
                className="grid grid-cols-2 gap-x-1.5 gap-y-1"
                data-testid="visit-geo-lang-list"
              >
                {langRows.map((row) => (
                  <div
                    key={row.key}
                    data-testid={`visit-geo-lang-${row.key}`}
                    className="flex min-w-0 items-center justify-between gap-1 rounded-md bg-white px-1.5 py-0.5 text-[10px] ring-1 ring-gray-100"
                  >
                    <span className="min-w-0 truncate font-semibold text-gray-700">
                      {row.name}
                      {isRealCode(row) && (
                        <span className="ml-1 text-[9px] font-normal text-gray-400">{row.key}</span>
                      )}
                    </span>
                    <span className="shrink-0 whitespace-nowrap tabular-nums text-gray-500">
                      <span className="font-bold text-gray-800" suppressHydrationWarning>
                        {row.count.toLocaleString()}
                      </span>
                      {' · '}
                      {formatPct(row.pct, row.count)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
