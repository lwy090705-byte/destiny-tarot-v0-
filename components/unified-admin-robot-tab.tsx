'use client'

import { useCallback, useEffect, useState } from 'react'
import type { RobotTab } from '@/lib/unified-admin-detail'
import { Toast, fmt, fmtPi, kstDateTime, kstTime, mdLabel, useToast } from '@/components/unified-admin-ui'

const ROBOT_SOURCES: { key: 'pi_mainnet' | 'pi_testnet' | 'pi_browser' | 'web'; label: string; hint: string }[] = [
  { key: 'pi_mainnet', label: '메인넷 7090', hint: 'pi_mainnet · globalrobothub7090.pinet.com' },
  { key: 'pi_testnet', label: '테스트넷 6815', hint: 'pi_testnet · globalrobothub6815.pinet.com' },
  { key: 'pi_browser', label: 'Pi Browser 기타', hint: 'pi_browser' },
  { key: 'web', label: '일반 웹', hint: 'web' },
]

export default function UnifiedAdminRobotTab({
  refreshKey,
  onUnauthorized,
  onBusy,
}: {
  refreshKey: number
  onUnauthorized: () => void
  onBusy?: (busy: boolean) => void
}) {
  const [data, setData] = useState<RobotTab | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const load = useCallback(async (): Promise<RobotTab> => {
    const res = await fetch('/api/admin/all/robot', { cache: 'no-store' })
    if (res.status === 401) {
      onUnauthorized()
      throw new Error('unauthorized')
    }
    const json: unknown = await res.json().catch(() => null)
    const rec = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null
    if (!res.ok || !rec || rec.ok !== true) {
      throw new Error(typeof rec?.error === 'string' ? rec.error : `HTTP ${res.status}`)
    }
    return rec as unknown as RobotTab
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
          setErr('로봇 현황을 불러오지 못했습니다.')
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

  if (!data) {
    return (
      <div className="uaTabWrap" data-admin-tab="robot">
        {err ? (
          <section className="uaSec">
            <p className="uaErr">{err}</p>
          </section>
        ) : (
          <section className="uaSec uaCenter">
            <span className="uaSpin" aria-hidden="true" />
            <p className="uaMuted">로봇 현황을 불러오는 중…</p>
          </section>
        )}
      </div>
    )
  }

  const v = data.visits
  const p = data.payments
  const series = v.status === 'ok' ? v.last14 : []
  const maxChart = Math.max(1, ...series.map((d) => Math.max(d.uv, d.pv)))
  const maxSource = v.status === 'ok' ? Math.max(1, ...ROBOT_SOURCES.map((s) => v.bySource[s.key]?.total ?? 0)) : 1

  return (
    <div className="uaTabWrap" data-admin-tab="robot">
      <p className="uaGenLine">
        최종 갱신 {kstTime(data.generatedAt)} KST · 오늘 {data.today} (KST)
      </p>

      {err ? (
        <section className="uaSec">
          <p className="uaErr">{err}</p>
        </section>
      ) : null}
      {data.errors.length > 0 ? (
        <section className="uaSec">
          <p className="uaSub2" style={{ color: '#fca5a5', margin: 0 }}>
            일부 조회 실패: {data.errors.join(' · ')}
          </p>
        </section>
      ) : null}

      {v.status !== 'ok' ? (
        <section className="uaSec">
          <p className="uaErr">방문 통계를 불러오지 못했습니다.</p>
        </section>
      ) : (
        <>
          <section className="uaSec" data-admin="robot-visits">
            <div className="uaSecHead">
              <h2>👥 방문자 현황 (UV/PV)</h2>
              <small>gr_get_stats · KST</small>
            </div>
            <div className="uaGrid2">
              <div className="uaStat" data-admin="robot-today-uv">
                <span>오늘 UV</span>
                <b>{fmt(v.daily)}</b>
                <em>오늘 PV {fmt(v.pvToday)}</em>
              </div>
              <div className="uaStat" data-admin="robot-total-uv">
                <span>누적 UV</span>
                <b>{fmt(v.total)}</b>
                <em>누적 PV {fmt(v.pvTotal)}</em>
              </div>
            </div>
            <div className="uaTableWrap">
            <table className="uaTable" style={{ marginTop: 10 }}>
              <thead>
                <tr>
                  <th>기간</th>
                  <th>UV (고유 방문)</th>
                  <th>PV (페이지뷰)</th>
                </tr>
              </thead>
              <tbody>
                <tr data-admin="robot-row-today">
                  <td>오늘</td>
                  <td className="hl">{fmt(v.daily)}</td>
                  <td>{fmt(v.pvToday)}</td>
                </tr>
                <tr data-admin="robot-row-week">
                  <td>최근 7일</td>
                  <td className="hl">{fmt(v.weekly)}</td>
                  <td>{p.status === 'ok' ? fmt(p.pvLast7) : '—'}</td>
                </tr>
                <tr data-admin="robot-row-month">
                  <td>이번 달</td>
                  <td className="hl">{fmt(v.monthly)}</td>
                  <td>{p.status === 'ok' && p.pvMonth != null ? fmt(p.pvMonth) : '—'}</td>
                </tr>
                <tr data-admin="robot-row-total">
                  <td>누적</td>
                  <td className="hl">{fmt(v.total)}</td>
                  <td>{fmt(v.pvTotal)}</td>
                </tr>
              </tbody>
            </table>
            </div>
            <p className="uaSub2">
              UV: 최근 7일·최근 30일·전체 고유 방문자(gr_get_stats 기준) · PV: 오늘·누적은 gr_get_stats, 최근 7일·이번 달은
              14일 추이(last14) 합산{'- 이번 달 PV가 — 이면 이번 달 시작일이 14일 범위 밖이라는 뜻입니다.'}
            </p>
          </section>

          <section className="uaSec" data-admin="robot-sources">
            <div className="uaSecHead">
              <h2>📡 유입 경로별 비중</h2>
              <small>누적 UV {fmt(v.total)}명 기준</small>
            </div>
            <ul className="uaRankList">
              {ROBOT_SOURCES.map((s) => {
                const st = v.bySource[s.key] ?? { daily: 0, weekly: 0, monthly: 0, total: 0 }
                const pct = v.total > 0 ? Math.round((st.total / v.total) * 1000) / 10 : 0
                return (
                  <li key={s.key} data-admin={`robot-source-${s.key}`}>
                    <div className="uaRankTop">
                      <span className="uaRankName" title={s.hint}>
                        {s.label}
                      </span>
                      <span className="uaRankVal">
                        {fmt(st.total)}
                        <span style={{ color: '#9aa7bd', fontWeight: 600 }}> · 오늘 {fmt(st.daily)}</span>
                      </span>
                      <span className="uaRankPct">{pct}%</span>
                    </div>
                    <div className="uaRankBar blue">
                      <i style={{ width: `${Math.max(2, Math.round((st.total / maxSource) * 100))}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="uaSub2">
              막대 길이는 4개 경로 중 가장 큰 값 대비 비중입니다. 비중(%)은 전체 누적 UV 대비 — 한 방문자가 여러 경로로
              들어오면 합계가 100%를 넘을 수 있습니다.
            </p>
          </section>

          <section className="uaSec" data-admin="robot-series">
            <div className="uaSecHead">
              <h2>📈 최근 14일 추이</h2>
              <small>UV · PV (오늘 포함)</small>
            </div>
            <div className="uaChart" role="group" aria-label="최근 14일 로봇 방문 추이">
              {series.map((d) => (
                <div key={d.date} className="uaChartCol" data-admin-day={d.date} aria-label={`${d.date} UV ${d.uv} PV ${d.pv}`}>
                  <span className="uaChartBars">
                    <i className="blue" style={{ height: Math.max(2, Math.round((d.uv / maxChart) * 96)) }} />
                    <i className="sky" style={{ height: Math.max(2, Math.round((d.pv / maxChart) * 96)) }} />
                  </span>
                  <span className="uaChartLab">{d.date.slice(8)}</span>
                </div>
              ))}
            </div>
            <div className="uaLegend">
              <span>
                <i style={{ background: '#0ea5e9' }} />
                UV
              </span>
              <span>
                <i style={{ background: 'rgba(125,211,252,.6)' }} />
                PV
              </span>
            </div>
            <div className="uaTableWrap">
            <table className="uaTable tight" style={{ marginTop: 10 }}>
              <thead>
                <tr>
                  <th>날짜</th>
                  <th>UV</th>
                  <th>PV</th>
                </tr>
              </thead>
              <tbody>
                {[...series].reverse().map((d) => (
                  <tr key={d.date}>
                    <td>{mdLabel(d.date)}</td>
                    <td className="hl">{fmt(d.uv)}</td>
                    <td>{fmt(d.pv)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </section>
        </>
      )}

      <section className="uaSec" data-admin="robot-payments">
        <div className="uaSecHead">
          <h2>🟡 Pi 완료 결제</h2>
          <small>gr_pi_payments · 최신순</small>
        </div>
        {p.status === 'error' ? (
          <p className="uaErr">결제 기록을 불러오지 못했습니다.</p>
        ) : p.status === 'table_missing' ? (
          <p className="uaSub2">결제 기록 테이블(gr_pi_payments) 준비 중입니다.</p>
        ) : (
          <>
            <div className="uaGrid3">
              <div className="uaStat isz" data-admin-kpi="robot-mainnet-count">
                <span>메인넷 완료</span>
                <b>{fmt(p.mainnet.count)}건</b>
                <em>π {fmtPi(p.mainnet.totalPi)}</em>
              </div>
              <div className="uaStat isz" data-admin-kpi="robot-today-count">
                <span>오늘 (KST)</span>
                <b>{fmt(p.today.count)}건</b>
                <em>π {fmtPi(p.today.totalPi)}</em>
              </div>
              <div className="uaStat isz" data-admin-kpi="robot-testnet-count">
                <span>테스트넷 (참고)</span>
                <b>{fmt(p.testnet.count)}건</b>
                <i>π {fmtPi(p.testnet.totalPi)} · 합계 제외</i>
              </div>
            </div>

            {p.byProduct.length > 0 ? (
              <div className="uaKinds" data-admin="robot-byproduct">
                {p.byProduct.map((x) => (
                  <span key={x.productId} className="uaKind">
                    {x.label} {fmt(x.count)}건 · {fmtPi(x.totalPi)}π
                  </span>
                ))}
              </div>
            ) : null}

            {p.recent.length === 0 ? (
              <p className="uaSub2">아직 기록된 결제가 없습니다. 다음 완료 결제부터 자동으로 저장됩니다.</p>
            ) : (
              <ul className="uaRecent" style={{ marginTop: 10 }} data-admin="robot-payments-recent">
                {p.recent.map((r) => (
                  <li key={r.id} data-payment-id={r.id}>
                    <span className="uaRecentWhen">{kstDateTime(r.at)}</span>
                    <span className="uaRecentWhat">
                      {r.label}
                      <em> · {r.network === 'testnet' ? '테스트넷' : '메인넷'}</em>
                    </span>
                    <span className="uaRecentAmt">{fmtPi(r.amount)} π</span>
                  </li>
                ))}
              </ul>
            )}

            {p.unrecorded.length > 0 ? (
              <div className="uaNotice" role="note" data-admin="robot-unrecorded">
                <div className="uaNoticeHead">
                  <span className="uaNoticeIc" aria-hidden="true">
                    !
                  </span>
                  <b>미기록 결제 {p.unrecorded.length}건 (집계 제외)</b>
                </div>
                {p.unrecorded.map((u) => (
                  <p key={u.at}>
                    {u.atLabel} · +{fmtPi(u.amount)} π · {u.label} · 보낸 사람 {u.sender}
                    <br />
                    <em>{u.note}</em>
                  </p>
                ))}
              </div>
            ) : null}
            <p className="uaSub2">
              gr_get_stats·gr_pi_payments 기준 — 같은 시각대에 실제 기록이 생기면 미기록 배지는 자동으로 숨겨집니다.
            </p>
          </>
        )}
      </section>

      <Toast text={toast} />
      {loading ? null : null}
    </div>
  )
}
