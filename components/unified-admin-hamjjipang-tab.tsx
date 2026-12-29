'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { HamTab } from '@/lib/unified-admin-detail'
import { Toast, fmt, kstTime, mdLabel, useToast } from '@/components/unified-admin-ui'

export default function UnifiedAdminHamTab({
  refreshKey,
  onUnauthorized,
  onBusy,
}: {
  refreshKey: number
  onUnauthorized: () => void
  onBusy?: (busy: boolean) => void
}) {
  const [data, setData] = useState<HamTab | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [selDay, setSelDay] = useState<string | null>(null)
  const { toast } = useToast()

  const load = useCallback(async (): Promise<HamTab> => {
    const res = await fetch('/api/admin/all/hamjjipang', { cache: 'no-store' })
    if (res.status === 401) {
      onUnauthorized()
      throw new Error('unauthorized')
    }
    const json: unknown = await res.json().catch(() => null)
    const rec = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null
    if (!res.ok || !rec || rec.ok !== true) {
      throw new Error(typeof rec?.error === 'string' ? rec.error : `HTTP ${res.status}`)
    }
    return rec as unknown as HamTab
  }, [onUnauthorized])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setErr(null)
    onBusy?.(true)
    void (async () => {
      try {
        const d = await load()
        if (!cancelled) setData(d)
      } catch (e) {
        if (!cancelled && (e as Error).message !== 'unauthorized') {
          setErr('햄찌팡 현황을 불러오지 못했습니다.')
        }
      } finally {
        if (!cancelled) setLoading(false)
        onBusy?.(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [refreshKey, load, onBusy])

  const maxChart = useMemo(() => {
    if (!data) return 1
    return Math.max(1, ...data.last31.map((d) => Math.max(d.visitors, d.plays)))
  }, [data])

  if (!data) {
    return (
      <div className="uaTabWrap" data-admin-tab="hamjjipang">
        {err ? (
          <section className="uaSec">
            <p className="uaErr">{err}</p>
          </section>
        ) : (
          <section className="uaSec uaCenter">
            <span className="uaSpin" aria-hidden="true" />
            <p className="uaMuted">햄찌팡 현황을 불러오는 중…</p>
          </section>
        )}
      </div>
    )
  }

  const selected = data.last31.find((d) => d.day === selDay) ?? data.last31[0]
  const chartDays = [...data.last31].reverse() // 오래된 날 → 오른쪽이 오늘

  return (
    <div className="uaTabWrap" data-admin-tab="hamjjipang">
      <p className="uaGenLine">
        최종 갱신 {kstTime(data.generatedAt)} KST · 오늘 {data.today} (KST)
      </p>
      {err ? (
        <section className="uaSec">
          <p className="uaErr">{err}</p>
        </section>
      ) : null}

      <section className="uaSec" data-admin="ham-info">
        <div className="uaNotice uaNoticeInfo" role="note" style={{ marginTop: 0 }}>
          <div className="uaNoticeHead">
            <span className="uaNoticeIc" aria-hidden="true">
              i
            </span>
            <b>날짜 기준: 한국 시간(KST)</b>
          </div>
          <p>
            {data.kstSince ?? '2026-12-30'}부터 KST 자정 기준으로 집계됩니다. ({data.kstSince ?? '2026-12-30'} 이전 행은 기존 UTC
            집계분 그대로 유지)
            <br />
            오늘(KST) {data.today} · 이번 달 시작 {data.monthStart} (KST)
          </p>
        </div>
      </section>

      <section className="uaSec" data-admin="ham-totals">
        <div className="uaSecHead">
          <h2>🐹 햄찌팡! 방문·플레이</h2>
          <small>{data.dayBasis} · hp_daily_stats / hp_totals</small>
        </div>
        <div className="uaGrid2">
          <div className="uaStat" data-admin="ham-today">
            <span>오늘 ({data.today.slice(5)} {data.dayBasis})</span>
            <b>{fmt(data.todayVisitors)}</b>
            <em>방문 · 플레이 {fmt(data.todayPlays)}</em>
          </div>
          <div className="uaStat" data-admin="ham-week">
            <span>최근 7일</span>
            <b>{fmt(data.weekVisitors)}</b>
            <em>방문 · 플레이 {fmt(data.weekPlays)}</em>
          </div>
          <div className="uaStat" data-admin="ham-month">
            <span>이번 달 ({data.monthStart.slice(0, 7)} {data.dayBasis})</span>
            <b>{fmt(data.monthVisitors)}</b>
            <em>방문 · 플레이 {fmt(data.monthPlays)}</em>
          </div>
          <div className="uaStat" data-admin="ham-total">
            <span>누적 (hp_totals)</span>
            <b>{fmt(data.totalVisitors)}</b>
            <em>방문 · 플레이 {fmt(data.totalPlays)}</em>
          </div>
        </div>
        <p className="uaSub2">
          방문 = 그 날 방문자 수(visitors), 플레이 = 그 날 완료된 플레이 수(plays). 모든 숫자는 {data.dayBasis} 날짜 기준입니다.
        </p>
      </section>

      <section className="uaSec" data-admin="ham-series">
        <div className="uaSecHead">
          <h2>📈 최근 31일 추이</h2>
          <small>막대를 눌러 날짜 선택 · 방문 / 플레이</small>
        </div>
        <div className="uaChart" role="group" aria-label="최근 31일 햄찌팡 방문·플레이 추이">
          {chartDays.map((d) => {
            const isSel = selected?.day === d.day
            return (
              <button
                key={d.day}
                type="button"
                className={`uaChartCol${isSel ? ' on' : ''}`}
                data-admin-day={d.day}
                aria-pressed={isSel}
                aria-label={`${d.day} 방문 ${d.visitors} 플레이 ${d.plays}`}
                onClick={() => setSelDay(d.day)}
              >
                <span className="uaChartBars">
                  <i className="orange" style={{ height: Math.max(2, Math.round((d.visitors / maxChart) * 96)) }} />
                  <i className="orangeSoft" style={{ height: Math.max(2, Math.round((d.plays / maxChart) * 96)) }} />
                </span>
                <span className="uaChartLab">{Number(d.day.slice(8))}</span>
              </button>
            )
          })}
        </div>
        <div className="uaLegend">
          <span>
            <i style={{ background: '#fb923c' }} />
            방문
          </span>
          <span>
            <i style={{ background: 'rgba(253,186,116,.55)' }} />
            플레이
          </span>
          {selected ? (
            <span data-admin="ham-selected" style={{ marginLeft: 'auto', color: '#ffe9a8', fontWeight: 700 }}>
              {mdLabel(selected.day)} ({data.dayBasis}) · 방문 {fmt(selected.visitors)} · 플레이 {fmt(selected.plays)}
            </span>
          ) : null}
        </div>
      </section>

      <section className="uaSec" data-admin="ham-table">
        <div className="uaSecHead">
          <h2>📋 날짜별 표</h2>
          <small>최근 31일 · 최신순 ({data.dayBasis})</small>
        </div>
        <div className="uaScrollBox">
          <table className="uaTable tight">
            <thead>
              <tr>
                <th>날짜 ({data.dayBasis})</th>
                <th>방문자</th>
                <th>플레이</th>
              </tr>
            </thead>
            <tbody>
              {data.last31.map((d) => (
                <tr key={d.day} data-ham-day={d.day}>
                  <td>{d.day}</td>
                  <td className="hl">{fmt(d.visitors)}</td>
                  <td>{fmt(d.plays)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="uaSec" data-admin="ham-payments">
        <div className="uaSecHead">
          <h2>🟡 Pi 완료 결제</h2>
          <small>미연동</small>
        </div>
        <div className="uaPayMain">
          <span>완료 Pi 결제</span>
          <b className="uaNoData">미연동</b>
        </div>
        <p className="uaSub2">
          햄찌팡은 Pi 결제 기록을 DB에 남기지 않습니다(결제 기록 테이블 없음). 실제 기록이 생기기 전까지 숫자를 지어
          넣지 않고 미연동으로 표시합니다.
        </p>
      </section>

      <Toast text={toast} />
      {loading ? null : null}
    </div>
  )
}
