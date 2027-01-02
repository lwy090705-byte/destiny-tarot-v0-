'use client'

import { useCallback, useEffect, useState } from 'react'
import type { ShinaerinTab } from '@/lib/unified-admin-shinaerin'
import { fmt, kstDateTime, kstTime } from '@/components/unified-admin-ui'

const SUB_STATE_KO: Record<string, string> = {
  ACTIVE: '활성',
  IN_GRACE_PERIOD: '유예 기간',
  ON_HOLD: '보류',
  PAUSED: '일시정지',
  CANCELED: '해지',
  EXPIRED: '만료',
}

export default function UnifiedAdminShinaerinTab({
  refreshKey,
  onUnauthorized,
  onBusy,
}: {
  refreshKey: number
  onUnauthorized: () => void
  onBusy?: (busy: boolean) => void
}) {
  const [data, setData] = useState<ShinaerinTab | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async (): Promise<ShinaerinTab> => {
    const res = await fetch('/api/admin/all/shinaerin', { cache: 'no-store' })
    if (res.status === 401) {
      onUnauthorized()
      throw new Error('unauthorized')
    }
    const json: unknown = await res.json().catch(() => null)
    const rec = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null
    if (!res.ok || !rec || rec.ok !== true) {
      throw new Error(typeof rec?.error === 'string' ? rec.error : `HTTP ${res.status}`)
    }
    return rec as unknown as ShinaerinTab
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
          setErr('신내린 AI 현황을 불러오지 못했습니다.')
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
      <div className="uaTabWrap" data-admin-tab="shinaerin">
        {err ? (
          <section className="uaSec">
            <p className="uaErr">{err}</p>
          </section>
        ) : (
          <section className="uaSec uaCenter">
            <span className="uaSpin" aria-hidden="true" />
            <p className="uaMuted">신내린 AI 현황을 불러오는 중…</p>
          </section>
        )}
      </div>
    )
  }

  const since = data.daily.since ?? '2027-01-02'
  const daily = data.daily
  const dailyStatus = daily.status
  const ads = data.ads
  const subs = data.subscriptions
  const pur = data.purchases
  const grants = data.grants

  const visitCells: { key: string; label: string; w: { visits: number; consults: number; bigeupViews: number } }[] = [
    { key: 'today', label: '오늘 (KST)', w: daily.today },
    { key: 'week', label: '최근 7일', w: daily.week },
    { key: 'month', label: '이번 달', w: daily.month },
    { key: 'total', label: '누적', w: daily.total },
  ]

  const adCells: { key: string; label: string; value: number }[] = [
    { key: 'today', label: '오늘 (KST)', value: ads.today },
    { key: 'week', label: '최근 7일', value: ads.week },
    { key: 'month', label: '이번 달', value: ads.month },
    { key: 'total', label: '누적', value: ads.total },
  ]

  const grantCells: { key: string; label: string; g: { single: number; subCredit: number } }[] = [
    { key: 'today', label: '오늘', g: grants.today },
    { key: 'week', label: '최근 7일', g: grants.week },
    { key: 'month', label: '이번 달', g: grants.month },
    { key: 'total', label: '누적', g: grants.total },
  ]

  return (
    <div className="uaTabWrap" data-admin-tab="shinaerin">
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

      {/* 1. 날짜 기준 안내 */}
      <section className="uaSec" data-admin="sn-info">
        <div className="uaNotice uaNoticeInfo" role="note" style={{ marginTop: 0 }}>
          <div className="uaNoticeHead">
            <span className="uaNoticeIc" aria-hidden="true">
              i
            </span>
            <b>날짜 기준: 한국 시간(KST) · 익명 카운터</b>
          </div>
          <p>
            <b>{since}</b> KST부터 방문·상담·비급 집계 시작 · 보상형 광고·결제는 <b>sn_*</b> 장부 기준
            <br />
            오늘(KST) {data.today} · 최근 7일 시작 {data.weekStart} · 이번 달 시작 {data.monthStart}
            <br />
            방문 = KST 하루 고유 기기(익명 UUID) · 상담 = 1:1 상담 응답 완료 · 비급 = 도사님 비급 6종 결과 조회
          </p>
        </div>
      </section>

      {/* 2. 방문·이용 */}
      <section className="uaSec" data-admin="sn-visits">
        <div className="uaSecHead">
          <h2>🚩 신내린 AI 방문·이용</h2>
          <small>{dailyStatus === 'ok' ? 'sn_daily_stats · KST' : dailyStatus === 'table_missing' ? 'sn_daily_stats 준비 중' : '조회 실패'}</small>
        </div>
        {dailyStatus === 'ok' ? (
          <>
            <div className="uaGrid4">
              {visitCells.map((c) => (
                <div key={c.key} className="uaStat" data-admin={`sn-visit-${c.key}`}>
                  <span>{c.label}</span>
                  <b>{fmt(c.w.visits)}</b>
                  <em>상담 {fmt(c.w.consults)}</em>
                  <i>비급 {fmt(c.w.bigeupViews)}</i>
                </div>
              ))}
            </div>
            <p className="uaSub2">
              오늘(KST) {data.today} · 이번 달 시작 {data.monthStart} · 방문 <b>{fmt(daily.total.visits)}</b>는 일별 고유 기기 합(같은 기기가 다른 날 다시
              오면 그날도 1) · 상담 누적 <b>{fmt(daily.total.consults)}</b> · 비급 누적 <b>{fmt(daily.total.bigeupViews)}</b> · 어제 방문 {fmt(daily.yesterday.visits)} · 어제 상담{' '}
              {fmt(daily.yesterday.consults)} · 어제 비급 {fmt(daily.yesterday.bigeupViews)}
            </p>
          </>
        ) : dailyStatus === 'table_missing' ? (
          <p className="uaMiniNote">방문·이용 카운터 테이블(sn_daily_stats) 준비 중입니다.</p>
        ) : (
          <p className="uaErr">방문·이용 수치를 불러오지 못했습니다.</p>
        )}
      </section>

      {/* 3. 보상형 광고 완료 */}
      <section className="uaSec" data-admin="sn-ads">
        <div className="uaSecHead">
          <h2>📺 보상형 광고 완료</h2>
          <small>{ads.status === 'ok' ? 'sn_ad_events · rewarded' : ads.status === 'table_missing' ? 'sn_ad_events 준비 중' : '조회 실패'}</small>
        </div>
        {ads.status === 'ok' ? (
          <>
            <div className="uaGrid4">
              {adCells.map((c) => (
                <div key={c.key} className="uaStat" data-admin={`sn-ad-${c.key}`}>
                  <span>{c.label}</span>
                  <b>{fmt(c.value)}</b>
                  <em>완료</em>
                </div>
              ))}
            </div>
            <div className="uaTableWrap" style={{ marginTop: 10 }}>
              <table className="uaTable" data-admin="sn-ad-placement-table">
                <thead>
                  <tr>
                    <th>위치</th>
                    <th>오늘</th>
                    <th>최근 7일</th>
                    <th>누적</th>
                  </tr>
                </thead>
                <tbody>
                  {ads.byPlacement.map((p) => (
                    <tr key={p.placement}>
                      <td>
                        {p.label} <span className="uaMiniNote" style={{ margin: 0 }}>({p.placement})</span>
                      </td>
                      <td>{fmt(p.today)}</td>
                      <td>{fmt(p.week)}</td>
                      <td className="hl">{fmt(p.total)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td>
                      <b>합계</b>
                    </td>
                    <td className="hl">{fmt(ads.today)}</td>
                    <td className="hl">{fmt(ads.week)}</td>
                    <td className="hl">{fmt(ads.total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="uaSub2">
              위치: <b>추가 질문</b> = 오늘의 복채 추가 질문(daily_bokchae) · <b>비급</b> = 도사님 비급 6종 결과 보기(bigeup_reward) · 어제{' '}
              {fmt(ads.yesterday)}건
            </p>
          </>
        ) : ads.status === 'table_missing' ? (
          <p className="uaMiniNote">보상형 광고 장부(sn_ad_events) 준비 중입니다.</p>
        ) : (
          <p className="uaErr">보상형 광고 수치를 불러오지 못했습니다.</p>
        )}
      </section>

      {/* 4. 프리미엄 구독 · 단건 리포트 */}
      <section className="uaSec" data-admin="sn-revenue">
        <div className="uaSecHead">
          <h2>💎 프리미엄 구독 · 단건 리포트</h2>
          <small>sn_subscriptions · sn_purchases · sn_report_grants</small>
        </div>

        {subs.status === 'ok' ? (
          <>
            <div className="uaGrid2">
              <div className="uaStat" data-admin="sn-premium-active">
                <span>유료 활성 구독 수</span>
                <b>{fmt(subs.active)}건</b>
                <i>ACTIVE + IN_GRACE_PERIOD</i>
                <em>유료 구독 행 {fmt(subs.total)}건</em>
              </div>
              <div className="uaStat" data-admin="sn-premium-mrr">
                <span>월 예상 매출</span>
                <b>{fmt(subs.monthlyKrw)}원</b>
                <i>유료 활성 × {fmt(subs.priceKrw)}원</i>
                <em>Play 테스트 결제 포함 가능 · VIP 무료 제외</em>
              </div>
            </div>
            <div className="uaKinds" data-admin="sn-premium-states">
              {subs.states.map((s) => (
                <span key={s.state} className="uaKind">
                  {SUB_STATE_KO[s.state] ?? s.state} {s.state} <b>{fmt(s.count)}</b>
                </span>
              ))}
              <span
                className="uaKind"
                data-admin="sn-premium-vip"
                style={{ borderColor: 'rgba(125,211,252,.5)', background: 'rgba(56,189,248,.12)' }}
              >
                VIP 무료 <b>{fmt(subs.vipCount)}대</b> (매출 계산 제외)
              </span>
            </div>
            <p className="uaMiniNote">
              유료 활성은 ACTIVE + IN_GRACE_PERIOD 만 셉니다(CANCELED 라도 만료 전이면 활성 수에 넣지 않음). 무료 VIP(base_plan_id vip_admin)는 유료 활성 수·월
              매출에서 제외하고 <b>VIP 무료 {fmt(subs.vipCount)}대</b>로 따로 표시합니다. 월 예상 매출 = 유료 활성 × {fmt(subs.priceKrw)}원.
            </p>
          </>
        ) : subs.status === 'table_missing' ? (
          <p className="uaMiniNote">구독 장부(sn_subscriptions) 준비 중입니다.</p>
        ) : (
          <p className="uaErr">구독 수치를 불러오지 못했습니다.</p>
        )}

        <div className="uaPayRow">
          {pur.status === 'ok' ? (
            <>
              <div className="uaPayMain">
                <span>단건 리포트 구매 (유효 {fmt(pur.valid)} · 환불·취소 {fmt(pur.revoked)})</span>
                <b>{fmt(pur.revenueKrw)}원</b>
              </div>
              <div className="uaTableWrap" style={{ marginTop: 8 }}>
                <table className="uaTable" data-admin="sn-purchase-table">
                  <thead>
                    <tr>
                      <th>상품</th>
                      <th>가격</th>
                      <th>유효</th>
                      <th>유효 매출</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pur.byProduct.map((p) => (
                      <tr key={p.productId}>
                        <td>{p.label}</td>
                        <td>{fmt(p.priceKrw)}원</td>
                        <td className="hl">{fmt(p.valid)}건</td>
                        <td>{fmt(p.revenueKrw)}원</td>
                      </tr>
                    ))}
                    <tr>
                      <td>
                        <b>합계</b>
                      </td>
                      <td className="dim">—</td>
                      <td className="hl">{fmt(pur.valid)}건</td>
                      <td className="hl">{fmt(pur.revenueKrw)}원</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="uaMiniNote" data-admin="sn-purchase-ids">
                상품 ID: report_yearly2027_3900 (3,900원) · report_wealth_4900 (4,900원) · report_compat_2900 (2,900원)
                {pur.revoked > 0 ? ` · 환불·취소 ${fmt(pur.revoked)}건은 유효 매출에서 제외` : ''}
              </p>
              {pur.unknownValid > 0 ? (
                <p className="uaMiniNote">가격 미등록 상품 유효 구매 {fmt(pur.unknownValid)}건은 매출 합산에서 제외했습니다.</p>
              ) : null}
            </>
          ) : pur.status === 'table_missing' ? (
            <p className="uaMiniNote">단건 구매 장부(sn_purchases) 준비 중입니다.</p>
          ) : (
            <p className="uaErr">단건 리포트 수치를 불러오지 못했습니다.</p>
          )}
        </div>

        <div className="uaPayRow">
          {grants.status === 'ok' ? (
            <>
              <div className="uaPayMain">
                <span>리포트 권한</span>
                <b>
                  단건 {fmt(grants.total.single)} · 구독 무료 {fmt(grants.total.subCredit)}
                </b>
              </div>
              <p className="uaMiniNote">
                단건 구매(single) / 구독 월 1종 무료권(sub_credit) — 두 권한으로 리포트가 열린 건수
              </p>
              <div className="uaTableWrap" style={{ marginTop: 8 }}>
                <table className="uaTable tight" data-admin="sn-grant-table">
                  <thead>
                    <tr>
                      <th>기간</th>
                      <th>단건 구매 (single)</th>
                      <th>구독 월 무료 (sub_credit)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grantCells.map((c) => (
                      <tr key={c.key}>
                        <td>{c.label}</td>
                        <td>{fmt(c.g.single)}</td>
                        <td>{fmt(c.g.subCredit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : grants.status === 'table_missing' ? (
            <p className="uaMiniNote">리포트 권한 장부(sn_report_grants) 준비 중입니다.</p>
          ) : (
            <p className="uaErr">리포트 권한 수치를 불러오지 못했습니다.</p>
          )}
        </div>

        <div className="uaNotice" role="note" data-admin="sn-test-payment-note">
          <div className="uaNoticeHead">
            <span className="uaNoticeIc" aria-hidden="true">
              !
            </span>
            <b>Play 테스트 결제 포함 가능</b>
          </div>
          <p>구독·단건 리포트 금액은 Play 인앱결제 장부 기준이며 라이선스 테스터의 테스트 결제가 포함될 수 있습니다.</p>
        </div>
      </section>

      {/* 5. 최근 7일 일자별 추이 */}
      <section className="uaSec" data-admin="sn-trend">
        <div className="uaSecHead">
          <h2>📈 최근 7일 일자별 추이</h2>
          <small>KST · sn_daily_stats + sn_ad_events</small>
        </div>
        <div className="uaTableWrap">
          <table className="uaTable" data-admin="sn-trend-table">
            <thead>
              <tr>
                <th>날짜 (KST)</th>
                <th>방문</th>
                <th>상담</th>
                <th>비급</th>
                <th>광고</th>
              </tr>
            </thead>
            <tbody>
              {daily.last7.map((d) => (
                <tr key={d.day}>
                  <td>
                    {d.label} {d.day === data.today ? <span className="uaTag on">오늘</span> : null}
                  </td>
                  <td>{fmt(d.visits)}</td>
                  <td>{fmt(d.consults)}</td>
                  <td>{fmt(d.bigeupViews)}</td>
                  <td>{fmt(d.ads)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="uaMiniNote">광고 = 보상형 광고 완료(rewarded) · 방문·상담·비급은 {since} KST부터 집계</p>
      </section>

      {/* 6. 최근 보상형 광고 내역 */}
      <section className="uaSec" data-admin="sn-ad-recent">
        <div className="uaSecHead">
          <h2>📺 최근 보상형 광고 내역</h2>
          <small>최신 {ads.recent.length}건 · sn_ad_events</small>
        </div>
        {ads.status !== 'ok' ? (
          <p className="uaMiniNote">보상형 광고 장부를 불러오지 못했습니다.</p>
        ) : ads.recent.length === 0 ? (
          <p className="uaMiniNote">아직 기록된 보상형 광고 완료가 없습니다.</p>
        ) : (
          <ul className="uaRecent">
            {ads.recent.map((r) => (
              <li key={r.id} style={{ display: 'block', padding: '8px 10px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
                  <b style={{ fontSize: 12.5, color: '#f5f1e6' }}>{r.placementLabel}</b>
                  <span className="uaMiniNote" style={{ margin: 0 }}>
                    ({r.placement})
                  </span>
                  <span className="uaRecentAmt" style={{ marginLeft: 'auto' }}>
                    {r.adType}
                  </span>
                </div>
                <div className="uaMiniNote" style={{ margin: '3px 0 0' }}>
                  {kstDateTime(r.at)} KST · {r.platform} · reward_key {r.rewardKey ?? '—'}
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="uaMiniNote">개인정보 없음 — 시각(KST) · 위치 · 플랫폼 · reward_key · 광고 유형만 표시합니다.</p>
      </section>

      {loading ? <p className="uaMuted">새로고침 중…</p> : null}
    </div>
  )
}
