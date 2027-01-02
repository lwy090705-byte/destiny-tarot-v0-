'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { HamTab } from '@/lib/unified-admin-detail'
import { Toast, fmt, fmtPi, kstDateTime, kstTime, mdLabel, useToast } from '@/components/unified-admin-ui'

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
      {data.errors && data.errors.length > 0 ? (
        <section className="uaSec">
          <p className="uaSub2" style={{ color: '#fca5a5', margin: 0 }}>
            일부 조회 실패: {data.errors.join(' · ')}
          </p>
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
            {data.kstSince ?? '2026-12-30'}부터 KST 자정 기준으로 집계됩니다. (2026-12-29 이전 행은 기존 UTC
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

      <section className="uaSec" data-admin="ham-channels">
        <div className="uaSecHead">
          <h2>📡 채널별 유입</h2>
          <small>{data.dayBasis} · hp_daily_channel_stats</small>
        </div>
        {data.channels.status === 'ok' ? (
          <>
            <div className="uaTableWrap">
            <table className="uaTable tight" data-admin="ham-channels-table">
              <thead>
                <tr>
                  <th>채널</th>
                  <th>오늘</th>
                  <th>전일</th>
                  <th>7일</th>
                  <th>이번 달</th>
                  <th>누적</th>
                </tr>
              </thead>
              <tbody>
                {data.channels.rows.map((row) => (
                  <tr key={row.key} data-admin={`ham-channel-${row.key}`}>
                    <td style={{ fontWeight: 800 }}>{row.label}</td>
                    {(
                      [
                        ['today', row.today],
                        ['yesterday', row.yesterday],
                        ['last7', row.last7],
                        ['month', row.month],
                        ['total', row.total],
                      ] as const
                    ).map(([win, w]) => (
                      <td key={win} className={win === 'today' ? 'hl' : undefined} data-admin-win={win}>
                        {fmt(w.visitors)}
                        <span
                          style={{
                            display: 'block',
                            fontSize: 9,
                            fontWeight: 600,
                            color: '#7d8aa3',
                            lineHeight: 1.25,
                            marginTop: 1,
                          }}
                        >
                          플레이 {fmt(w.plays)}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            <p className="uaSub2">
              채널별 집계는 <b>{data.channels.firstDate ?? '2026-12-31'} 반영 이후</b> 방문·플레이부터 기록됩니다.
              (이전 기록은 상단 통합 합계에만 포함)
            </p>
          </>
        ) : data.channels.status === 'table_missing' ? (
          <p className="uaSub2">채널별 집계 테이블(hp_daily_channel_stats) 준비 중입니다.</p>
        ) : (
          <p className="uaSub2" style={{ color: '#fca5a5' }}>
            채널별 집계를 불러오지 못했습니다.
          </p>
        )}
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
          <small>hp_pi_payments · 최신순</small>
        </div>
        {data.payments.status === 'error' ? (
          <p className="uaErr">결제 기록을 불러오지 못했습니다.</p>
        ) : data.payments.status === 'table_missing' ? (
          <p className="uaSub2">결제 기록 테이블(hp_pi_payments) 준비 중입니다.</p>
        ) : (
          <>
            <div className="uaGrid3">
              <div className="uaStat isz" data-admin-kpi="ham-mainnet-count">
                <span>메인넷 완료</span>
                <b>{fmt(data.payments.mainnet.count)}건</b>
                <em>π {fmtPi(data.payments.mainnet.totalPi)}</em>
              </div>
              <div className="uaStat isz" data-admin-kpi="ham-today-count">
                <span>오늘 (KST)</span>
                <b>{fmt(data.payments.today.count)}건</b>
                <em>π {fmtPi(data.payments.today.totalPi)}</em>
              </div>
              <div className="uaStat isz" data-admin-kpi="ham-testnet-count">
                <span>테스트넷 (참고)</span>
                <b>{fmt(data.payments.testnet.count)}건</b>
                <i>π {fmtPi(data.payments.testnet.totalPi)} · 합계 제외</i>
              </div>
            </div>

            {data.payments.byProduct.length > 0 ? (
              <div className="uaKinds" data-admin="ham-byproduct">
                {data.payments.byProduct.map((x) => (
                  <span key={x.productId} className="uaKind">
                    {x.label} {fmt(x.count)}건 · {fmtPi(x.totalPi)}π
                  </span>
                ))}
              </div>
            ) : null}

            {data.payments.recent.length === 0 ? (
              <p className="uaSub2">
                아직 기록된 결제가 없습니다. 다음 Pi 완료 결제부터 자동으로 저장됩니다. (메인넷 0건 · 0 π)
              </p>
            ) : (
              <ul className="uaRecent" style={{ marginTop: 10 }} data-admin="ham-payments-recent">
                {data.payments.recent.map((r) => (
                  <li key={r.id} data-payment-id={r.id}>
                    <span className="uaRecentWhen">{kstDateTime(r.at)}</span>
                    <span className="uaRecentWhat">
                      {r.label}
                      <em> · {r.network === 'testnet' ? '테스트넷' : '메인넷'}</em>
                    </span>
                    <span className="uaRecentAmt">{fmtPi(r.amount)} π</span>
                    <span
                      style={{
                        gridColumn: '1 / -1',
                        fontSize: 10.5,
                        color: '#9aa7bd',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {[
                        r.memo ? r.memo : null,
                        r.username ? `@${r.username}` : r.piUid ? `uid ${String(r.piUid).slice(0, 8)}…` : null,
                        r.txid ? `tx ${String(r.txid).slice(0, 10)}…` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="uaSub2">
              완료 Pi 결제만 기록합니다(진행 중·취소 제외). 합계에는 메인넷만 넣고 테스트넷은 참고로 따로 보여 줍니다. 시간은 KST.
            </p>
          </>
        )}
      </section>

      <section className="uaSec" data-admin="ham-play-payments">
        <div className="uaSecHead">
          <h2>🟢 Play 인앱결제</h2>
          <small>hp_play_purchases · 최신순</small>
        </div>
        {data.playPayments.status === 'error' ? (
          <p className="uaErr">Play 인앱결제 기록을 불러오지 못했습니다.</p>
        ) : data.playPayments.status === 'table_missing' ? (
          <p className="uaSub2">Play 인앱결제 기록 테이블(hp_play_purchases) 준비 중입니다.</p>
        ) : (
          <>
            <div className="uaGrid3">
              <div className="uaStat isz" data-admin-kpi="ham-play-total-count">
                <span>총 결제</span>
                <b>{fmt(data.playPayments.totalCount)}건</b>
                <em>누적</em>
              </div>
              <div className="uaStat isz" data-admin-kpi="ham-play-today-count">
                <span>오늘 ({data.today.slice(5)} KST)</span>
                <b>{fmt(data.playPayments.todayCount)}건</b>
                <em>Google Play 도토리 충전</em>
              </div>
              <div className="uaStat isz" data-admin-kpi="ham-play-total-acorns">
                <span>총 지급 도토리</span>
                <b>{fmt(data.playPayments.totalAcorns)}개</b>
                <em>상품 4종 합계</em>
              </div>
            </div>

            {data.playPayments.byProduct.length > 0 ? (
              <div className="uaKinds" data-admin="ham-play-byproduct">
                {data.playPayments.byProduct.map((x) => (
                  <span key={x.productId} className="uaKind">
                    {x.label} {fmt(x.count)}건 · 도토리 {fmt(x.totalAcorns)}개
                  </span>
                ))}
              </div>
            ) : null}

            {data.playPayments.recent.length === 0 ? (
              <p className="uaSub2">
                아직 기록된 Play 인앱결제가 없습니다. Google Play에서 도토리를 충전하면 영수증 확인 후 자동으로
                저장됩니다. (0건 · 0 도토리)
              </p>
            ) : (
              <ul className="uaRecent" style={{ marginTop: 10 }} data-admin="ham-play-payments-recent">
                {data.playPayments.recent.map((r, i) => (
                  <li key={`${r.tokenMasked}-${r.createdAt}-${i}`} data-play-purchase="masked">
                    <span className="uaRecentWhen">{kstDateTime(r.createdAt)}</span>
                    <span className="uaRecentWhat">
                      {r.label}
                      <em> · {r.productId}</em>
                    </span>
                    <span className="uaRecentAmt">+{fmt(r.acorns)} 도토리</span>
                    <span
                      style={{
                        gridColumn: '1 / -1',
                        fontSize: 10.5,
                        color: '#9aa7bd',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {[`토큰 ${r.tokenMasked}`, r.orderIdMasked ? `주문 ${r.orderIdMasked}` : null]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="uaSub2">
              Google Play 도토리 충전 영수증(purchase_token) 1건 = 1회 지급. 상품 ID별 지급 도토리는 acorns_300=100 ·
              acorns_1000=300 · acorns_2000=600 · acorns_5000=1,500개입니다. 토큰·주문번호는 앞뒤 일부만 표시합니다. 시간은
              KST.
            </p>
          </>
        )}
      </section>

      <section className="uaSec" data-admin="ham-play-ad-events">
        <div className="uaSecHead">
          <h2>📺 Play 보상형 광고 완료</h2>
          <small>hp_play_ad_events · 최신순</small>
        </div>
        {data.playAdEvents.status === 'error' ? (
          <p className="uaErr">Play 보상형 광고 기록을 불러오지 못했습니다.</p>
        ) : data.playAdEvents.status === 'table_missing' ? (
          <p className="uaSub2">Play 보상형 광고 기록 테이블(hp_play_ad_events) 준비 중입니다.</p>
        ) : (
          <>
            <div className="uaGrid3">
              <div className="uaStat isz" data-admin-kpi="ham-ad-today-count">
                <span>오늘 ({data.today.slice(5)} KST)</span>
                <b>{fmt(data.playAdEvents.todayCount)}건</b>
                <em>AdMob 보상형 완료</em>
              </div>
              <div className="uaStat isz" data-admin-kpi="ham-ad-total-count">
                <span>누적 건수</span>
                <b>{fmt(data.playAdEvents.totalCount)}건</b>
                <em>서버 장부 1건 = 1행</em>
              </div>
              <div className="uaStat isz" data-admin-kpi="ham-ad-total-acorns">
                <span>보상 도토리 합계</span>
                <b>{fmt(data.playAdEvents.totalAcorns)}개</b>
                <em>도토리 보상형(+20) 누적</em>
              </div>
            </div>

            {data.playAdEvents.byPlacement.length > 0 ? (
              <div className="uaKinds" data-admin="ham-ad-byplacement">
                {data.playAdEvents.byPlacement.map((x) => (
                  <span key={x.placement} className="uaKind" data-ad-placement={x.placement}>
                    {x.label} {fmt(x.count)}건
                  </span>
                ))}
              </div>
            ) : null}

            {data.playAdEvents.recent.length === 0 ? (
              <p className="uaSub2">
                아직 기록된 Play 보상형 광고가 없습니다. Play 앱에서 보상형 광고를 끝까지 보면 1건씩 자동으로
                저장됩니다. (0건 · 0 도토리)
              </p>
            ) : (
              <ul className="uaRecent" style={{ marginTop: 10 }} data-admin="ham-play-ad-events-recent">
                {data.playAdEvents.recent.map((r, i) => (
                  <li key={`${r.id}-${r.at}-${i}`} data-play-ad-event={r.placement}>
                    <span className="uaRecentWhen">{kstDateTime(r.at)}</span>
                    <span className="uaRecentWhat">
                      {r.label}
                      <em> · {r.adType}</em>
                    </span>
                    <span className="uaRecentAmt">
                      {r.rewardAcorns === null ? '—' : `+${fmt(r.rewardAcorns)} 도토리`}
                    </span>
                    <span
                      style={{
                        gridColumn: '1 / -1',
                        fontSize: 10.5,
                        color: '#9aa7bd',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {[r.nickname ?? '닉네임 없음', r.userCode].filter(Boolean).join(' · ')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="uaSub2">
              Play 앱에서 AdMob 보상형 광고를 끝까지 본 순간에만 1건 = 1행으로 기록합니다. 보상 도토리 합계는 도토리
              보상형(+20)만 더한 값이고, 룰렛은 회전 결과에 따라 지급이 갈려 표시하지 않습니다(—). 실제 수익 금액(원화)은
              Google AdMob 콘솔 기준입니다. 시간은 KST.
            </p>
          </>
        )}
      </section>

      <Toast text={toast} />
      {loading ? null : null}
    </div>
  )
}
