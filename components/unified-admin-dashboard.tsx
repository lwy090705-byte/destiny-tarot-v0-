'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { UnifiedAdminData } from '@/lib/unified-admin-data'
import { UNIFIED_ADMIN_STYLES } from '@/components/unified-admin-styles'
import { fmt, fmtPi, kstDate, kstDateTime, kstTime } from '@/components/unified-admin-ui'
import UnifiedAdminTarotTab from '@/components/unified-admin-tarot-tab'
import UnifiedAdminRobotTab from '@/components/unified-admin-robot-tab'
import UnifiedAdminHamTab from '@/components/unified-admin-hamjjipang-tab'
import UnifiedAdminShinaerinTab from '@/components/unified-admin-shinaerin-tab'
import UnifiedAdminPiAppsTab from '@/components/unified-admin-pi-apps-tab'

type Phase = 'checking' | 'login' | 'loading' | 'ready' | 'error'
type TopTab = 'overview' | 'tarot' | 'robot' | 'hamjjipang' | 'shinaerin' | 'piapps'

const TOP_TABS: { key: TopTab; label: string }[] = [
  { key: 'overview', label: '요약' },
  { key: 'tarot', label: '타로' },
  { key: 'robot', label: '로봇' },
  { key: 'hamjjipang', label: '햄찌팡' },
  { key: 'shinaerin', label: '신내린' },
  { key: 'piapps', label: 'Pi 앱' },
]

function isTopTab(value: string | null): value is TopTab {
  return (
    value === 'overview' ||
    value === 'tarot' ||
    value === 'robot' ||
    value === 'hamjjipang' ||
    value === 'shinaerin' ||
    value === 'piapps'
  )
}

function StatusBadge({ kind }: { kind: 'ok' | 'wait' | 'warn' }) {
  const map = {
    ok: { label: '연동', bg: 'rgba(52,211,153,.14)', bd: 'rgba(52,211,153,.45)', fg: '#6ee7b7' },
    wait: { label: '집계 전', bg: 'rgba(148,163,184,.14)', bd: 'rgba(148,163,184,.4)', fg: '#cbd5e1' },
    warn: { label: '미연동', bg: 'rgba(251,191,36,.12)', bd: 'rgba(251,191,36,.4)', fg: '#fcd34d' },
  }[kind]
  return (
    <span
      className="uaBadge"
      style={{ background: map.bg, borderColor: map.bd, color: map.fg }}
    >
      {map.label}
    </span>
  )
}

function VisitTriple({
  today,
  week,
  total,
  todayLabel = '오늘',
}: {
  today: number
  week: number
  total: number
  todayLabel?: string
}) {
  return (
    <div className="uaTriple">
      <div className="uaTripleCell">
        <span>{todayLabel}</span>
        <b>{fmt(today)}</b>
      </div>
      <div className="uaTripleCell">
        <span>최근 7일</span>
        <b>{fmt(week)}</b>
      </div>
      <div className="uaTripleCell">
        <span>누적</span>
        <b>{fmt(total)}</b>
      </div>
    </div>
  )
}

export default function UnifiedAdminDashboard() {
  const [phase, setPhase] = useState<Phase>('checking')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [data, setData] = useState<UnifiedAdminData | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const phaseRef = useRef<Phase>('checking')
  phaseRef.current = phase

  const [tab, setTab] = useState<TopTab>('overview')
  const tabRef = useRef<TopTab>('overview')
  tabRef.current = tab
  const [refreshKey, setRefreshKey] = useState(0)
  const [tabBusy, setTabBusy] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setPhase('loading')
    else setRefreshing(true)
    try {
      const res = await fetch('/api/admin/all/data', { cache: 'no-store' })
      if (res.status === 401) {
        setData(null)
        setPhase('login')
        return
      }
      const json: unknown = await res.json().catch(() => null)
      const rec = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null
      if (!res.ok || !rec || rec.ok !== true) {
        setPhase('error')
        setMessage(`현황을 불러오지 못했습니다 (${res.status})`)
        return
      }
      setData(rec as unknown as UnifiedAdminData)
      setMessage('')
      setPhase('ready')
    } catch {
      setPhase('error')
      setMessage('네트워크 오류로 현황을 불러오지 못했습니다.')
    } finally {
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const res = await fetch('/api/admin/all/session', { cache: 'no-store' })
        const json: unknown = await res.json().catch(() => null)
        const rec = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null
        if (!cancelled && res.ok && rec && rec.authed === true) {
          await loadData()
          return
        }
      } catch {
        /* 아래 로그인 화면 */
      }
      if (!cancelled) setPhase('login')
    })()
    return () => {
      cancelled = true
    }
  }, [loadData])

  // URL 쿼리 ?tab=… 동기화 (새로고침 · 뒤로/앞으로 가기)
  useEffect(() => {
    const readUrl = () => {
      const q = new URLSearchParams(window.location.search).get('tab')
      const next: TopTab = isTopTab(q) ? q : 'overview'
      setTab(next)
      tabRef.current = next
    }
    readUrl()
    window.addEventListener('popstate', readUrl)
    return () => window.removeEventListener('popstate', readUrl)
  }, [])

  const goTab = useCallback((next: TopTab) => {
    setTab(next)
    tabRef.current = next
    const url = new URL(window.location.href)
    if (next === 'overview') url.searchParams.delete('tab')
    else url.searchParams.set('tab', next)
    window.history.pushState({ tab: next }, '', url.toString())
    rootRef.current?.scrollTo({ top: 0 })
  }, [])

  // 1분 자동 갱신 — 요약 탭이 보일 때만 (가볍게 유지)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (phaseRef.current === 'ready' && tabRef.current === 'overview' && document.visibilityState === 'visible') {
        void loadData(true)
      }
    }, 60_000)
    return () => window.clearInterval(id)
  }, [loadData])

  const submitLogin = async () => {
    if (!password || busy) return
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch('/api/admin/all/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const json: unknown = await res.json().catch(() => null)
      const rec = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null
      if (res.ok && rec && rec.ok === true) {
        setPassword('')
        await loadData()
      } else if (res.status === 429) {
        setMessage('시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.')
      } else {
        setMessage('비밀번호가 맞지 않습니다.')
      }
    } catch {
      setMessage('로그인 요청에 실패했습니다.')
    } finally {
      setBusy(false)
    }
  }

  const logout = async () => {
    try {
      await fetch('/api/admin/all/logout', { method: 'POST' })
    } catch {
      /* 무시 */
    }
    setData(null)
    setPhase('login')
  }

  const handleUnauthorized = useCallback(() => {
    setData(null)
    setPhase('login')
  }, [])

  const refreshActive = () => {
    if (tabRef.current === 'overview') {
      void loadData(true)
      return
    }
    setRefreshKey((k) => k + 1)
  }

  /* ---------------------------------- 로그인 ---------------------------------- */
  if (phase === 'checking' || phase === 'login' || phase === 'loading') {
    return (
      <div className="uaRoot">
        <div className="uaShell">
          <header className="uaTop">
            <span className="uaKicker">APPWORKS STUDIO</span>
            <h1>통합 현황</h1>
            <p className="uaSub">운명과 타로 · Global Robot Hub · 햄찌팡! · 신내린 AI</p>
          </header>

          {phase === 'checking' ? (
            <section className="uaCard uaCenter">
              <span className="uaSpin" aria-hidden="true" />
              <p className="uaMuted">세션 확인 중…</p>
            </section>
          ) : null}

          {phase === 'loading' ? (
            <section className="uaCard uaCenter">
              <span className="uaSpin" aria-hidden="true" />
              <p className="uaMuted">현황을 불러오는 중…</p>
            </section>
          ) : null}

          {phase === 'login' ? (
            <section className="uaCard uaLo">
              <div className="uaLock" aria-hidden="true">🔒</div>
              <h2>운영자 로그인</h2>
              <p className="uaMuted">
                기존 <b>운명과 타로 /admin</b> 과 같은 마스터 비밀번호를 넣어 주세요.
                한 번 로그인하면 7일 동안 유지됩니다.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  void submitLogin()
                }}
              >
                <input
                  className="uaInput"
                  type="password"
                  inputMode="text"
                  autoComplete="current-password"
                  placeholder="비밀번호"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-label="관리자 비밀번호"
                />
                <button className="uaBtn" type="submit" disabled={busy || !password}>
                  {busy ? '확인 중…' : '열기'}
                </button>
              </form>
              {message ? <p className="uaErr">{message}</p> : null}
            </section>
          ) : null}

          <p className="uaFoot">APPWORKS 통합 현황 · 비공개 화면</p>
        </div>
        <style jsx global>{UNIFIED_ADMIN_STYLES}</style>
      </div>
    )
  }

  if (phase === 'error') {
    return (
      <div className="uaRoot">
        <div className="uaShell">
          <section className="uaCard uaCenter">
            <p className="uaErr">{message || '현황을 불러오지 못했습니다.'}</p>
            <button className="uaBtn" type="button" onClick={() => void loadData()}>
              다시 시도
            </button>
          </section>
        </div>
        <style jsx global>{UNIFIED_ADMIN_STYLES}</style>
      </div>
    )
  }

  if (!data) return null

  const { summary, apps, recentPayments } = data
  const tarot = apps.tarot
  const robot = apps.robot
  const ham = apps.hamjjipang
  const sina = apps.shinaerin
  const completed = summary.completedPayments
  const ham7 = ham.visits.status === 'ok' ? ham.visits.last7 : []
  const ham7Max = Math.max(1, ...ham7.map((x) => x.visitors))
  const isBusy = tab === 'overview' ? refreshing : tabBusy

  const cardKeyActivate = (next: TopTab) => (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      goTab(next)
    }
  }

  return (
    <div className="uaRoot" ref={rootRef}>
      <div className="uaShell">
        <header className="uaTop">
          <div className="uaTopRow">
            <div>
              <span className="uaKicker">APPWORKS STUDIO</span>
              <h1>통합 현황</h1>
            </div>
            <div className="uaTopActs">
              <button
                className="uaRound"
                type="button"
                onClick={refreshActive}
                disabled={isBusy}
                aria-label="새로고침"
                title="새로고침"
                data-admin="refresh"
              >
                {isBusy ? '…' : '↻'}
              </button>
            </div>
          </div>
          <p className="uaSub">
            {tab === 'overview' ? (
              <>
                최종 갱신 <b>{kstTime(data.generatedAt)}</b> KST · {kstDate(data.generatedAt)} · 오늘 {data.todayKst}
              </>
            ) : (
              <>
                오늘 <b>{data.todayKst}</b> · KST · 탭별 최종 갱신은 각 탭 상단에 표시
              </>
            )}
          </p>
        </header>

        {/* 상단 탭 바: 요약 · 타로 · 로봇 · 햄찌팡 · 신내린 · Pi 앱 */}
        <nav className="uaTabBar" role="tablist" aria-label="현황 탭">
          {TOP_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`uaTabBtn${tab === t.key ? ' on' : ''}`}
              data-admin-tab-btn={t.key}
              onClick={() => goTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* ───────────────────────────── 요약 탭 ───────────────────────────── */}
        {tab === 'overview' ? (
          <>
            <section className="uaHero" aria-label="오늘 요약">
              <div className="uaHeroTop">
                <span>오늘 방문 합계</span>
                <span className="uaChipSoft">연동 {summary.todayVisitsLinkedApps}개 앱</span>
              </div>
              <div className="uaHeroNum">{fmt(summary.todayVisitsTotal)}</div>
              <div className="uaHeroNote">{summary.todayBasisNote}</div>
              <div className="uaHeroSplit">
                <div className="uaHeroCell">
                  <span>오늘 타로</span>
                  <b>{tarot.visits.status === 'ok' ? fmt(tarot.visits.daily) : '—'}</b>
                </div>
                <div className="uaHeroCell">
                  <span>오늘 로봇</span>
                  <b>{robot.visits.status === 'ok' ? fmt(robot.visits.daily) : '—'}</b>
                </div>
                <div className="uaHeroCell">
                  <span>오늘 햄찌팡</span>
                  <b>{ham.visits.status === 'ok' ? fmt(ham.visits.todayVisitors) : '—'}</b>
                </div>
                <div className="uaHeroCell" data-admin="summary-today-shinaerin">
                  <span>오늘 신내린</span>
                  <b>{sina.visits.status === 'ok' ? fmt(sina.visits.daily) : '—'}</b>
                </div>
              </div>
            </section>

            <section className="uaPayHero" aria-label="Pi 완료 결제 합계">
              <div className="uaPayHeroTop">
                <span>Pi 완료 결제 합계</span>
                <span className="uaGoldDot" aria-hidden="true" />
              </div>
              <div className="uaPayHeroRow">
                <b>{fmt(completed.count)}</b>
                <i>건</i>
                <b>{fmtPi(completed.totalPi)}</b>
                <i>π</i>
              </div>
              <div className="uaPayHeroApps">
                <span>운명과 타로 {fmt(completed.byApp.tarot.count)}건 · {fmtPi(completed.byApp.tarot.totalPi)} π</span>
                <span>로봇 {fmt(completed.byApp.robot.count)}건 · {fmtPi(completed.byApp.robot.totalPi)} π</span>
                <span data-admin="summary-ham-payments">햄찌팡 {fmt(completed.byApp.hamjjipang.count)}건 · {fmtPi(completed.byApp.hamjjipang.totalPi)} π</span>
              </div>
              <div className="uaHeroNote">{completed.note}</div>
              <div className="uaHeroNote" data-admin="summary-shinaerin-krw">
                신내린 AI(원화): 유료 구독 활성{' '}
                {sina.visits.status === 'ok' ? fmt(sina.visits.premiumActive) : '—'}건 · VIP(무료){' '}
                {sina.visits.status === 'ok' ? fmt(sina.visits.vipCount) : '—'}대 · 리포트{' '}
                {sina.visits.status === 'ok' ? fmt(sina.visits.singleReports) : '—'}건 · 구독 매출 계산은 유료 활성만 × 9,900원 (VIP 무료 제외)
              </div>
              {data.robotTestnet.count > 0 ? (
                <div className="uaHeroNote">
                  로봇 테스트넷 {fmt(data.robotTestnet.count)}건 · {fmtPi(data.robotTestnet.totalPi)} π (합계 제외)
                </div>
              ) : null}
              {data.hamTestnet && data.hamTestnet.count > 0 ? (
                <div className="uaHeroNote">
                  햄찌팡 테스트넷 {fmt(data.hamTestnet.count)}건 · {fmtPi(data.hamTestnet.totalPi)} π (합계 제외)
                </div>
              ) : null}
            </section>

            {/* 1. 운명과 타로 */}
            <section
              className="uaCard uaCardTap"
              aria-label="운명과 타로"
              data-admin-app="tarot"
              role="button"
              tabIndex={0}
              onClick={() => goTab('tarot')}
              onKeyDown={cardKeyActivate('tarot')}
            >
              <div className="uaCardHead">
                <div className="uaAppTitle">
                  <span className="uaDot" style={{ background: tarot.accent }} />
                  <div>
                    <h2>운명과 타로</h2>
                    <p>www.destiny-tarot.kr</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <StatusBadge kind={tarot.visits.status === 'ok' ? 'ok' : 'warn'} />
                  <span className="uaTapHint">탭 열기 ›</span>
                </div>
              </div>

              {tarot.visits.status === 'ok' ? (
                <>
                  <VisitTriple today={tarot.visits.daily} week={tarot.visits.weekly} total={tarot.visits.total} />
                  <p className="uaMiniNote">
                    이번 주 {fmt(tarot.visits.weekly)} · 이번 달 {fmt(tarot.visits.monthly)} · 누적 {fmt(tarot.visits.total)} (KST)
                  </p>
                </>
              ) : (
                <p className="uaErr">방문 통계를 불러오지 못했습니다.</p>
              )}

              <div className="uaPayRow">
                {tarot.payments.status === 'ok' ? (
                  <>
                    <div className="uaPayMain">
                      <span>완료 Pi 결제</span>
                      <b>{fmt(tarot.payments.count)}건 · {fmtPi(tarot.payments.totalPi)} π</b>
                    </div>
                    <div className="uaKinds">
                      {tarot.payments.byKind.map((k) => (
                        <span key={k.kind} className="uaKind">
                          {k.kind === 'donation' ? '후원' : k.kind === 'points' ? '포인트' : k.kind === 'premium' ? '프리미엄' : k.kind}{' '}
                          {fmt(k.count)}건 · {fmtPi(k.pi)}π
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="uaErr">결제 기록을 불러오지 못했습니다.</p>
                )}
              </div>

              {tarot.payments.status === 'ok' && tarot.payments.recent.length > 0 ? (
                <ul className="uaRecent">
                  {tarot.payments.recent.map((r) => (
                    <li key={r.id}>
                      <span className="uaRecentWhen">{kstDateTime(r.at)}</span>
                      <span className="uaRecentWhat">
                        {r.label} <em>· {r.detail}</em>
                      </span>
                      <span className="uaRecentAmt">{fmtPi(r.amount)} π</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>

            {/* 2. Global Robot Hub */}
            <section
              className="uaCard uaCardTap"
              aria-label="Global Robot Hub"
              data-admin-app="robot"
              role="button"
              tabIndex={0}
              onClick={() => goTab('robot')}
              onKeyDown={cardKeyActivate('robot')}
            >
              <div className="uaCardHead">
                <div className="uaAppTitle">
                  <span className="uaDot" style={{ background: robot.accent }} />
                  <div>
                    <h2>Global Robot Hub</h2>
                    <p>global-robot-hub-pi.vercel.app</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <StatusBadge kind={robot.visits.status === 'ok' ? 'ok' : 'warn'} />
                  <span className="uaTapHint">탭 열기 ›</span>
                </div>
              </div>

              {robot.visits.status === 'ok' ? (
                <>
                  <VisitTriple today={robot.visits.daily} week={robot.visits.weekly} total={robot.visits.total} />
                  <p className="uaMiniNote">
                    이번 달 {fmt(robot.visits.monthly)} · 페이지뷰 오늘 {fmt(robot.visits.pvToday)} / 누적 {fmt(robot.visits.pvTotal)} (KST)
                  </p>
                </>
              ) : (
                <p className="uaErr">방문 통계를 불러오지 못했습니다.</p>
              )}

              <div className="uaPayRow">
                {robot.payments.status === 'ok' ? (
                  <>
                    <div className="uaPayMain">
                      <span>완료 Pi 결제 (메인넷)</span>
                      <b>{fmt(robot.payments.mainnet.count)}건 · {fmtPi(robot.payments.mainnet.totalPi)} π</b>
                    </div>
                    <p className="uaMiniNote">
                      오늘 {fmt(robot.payments.today.count)}건 · {fmtPi(robot.payments.today.totalPi)} π · 테스트넷 {fmt(robot.payments.testnet.count)}건 (합계 제외)
                    </p>
                    {robot.payments.recent.length > 0 ? (
                      <ul className="uaRecent">
                        {robot.payments.recent.map((r) => (
                          <li key={r.id}>
                            <span className="uaRecentWhen">{kstDateTime(r.at)}</span>
                            <span className="uaRecentWhat">
                              {r.label}
                              {r.network === 'testnet' ? ' (테스트넷)' : ''}
                            </span>
                            <span className="uaRecentAmt">{fmtPi(r.amount)} π</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="uaMiniNote">아직 기록된 결제가 없습니다. 다음 완료 결제부터 자동으로 저장됩니다.</p>
                    )}
                  </>
                ) : robot.payments.status === 'table_missing' ? (
                  <p className="uaMiniNote">결제 기록 테이블(gr_pi_payments) 준비 중입니다.</p>
                ) : (
                  <p className="uaErr">결제 기록을 불러오지 못했습니다.</p>
                )}
              </div>

              {robot.payments.status === 'ok' && robot.payments.unrecorded.length > 0 ? (
                <div className="uaNotice" role="note">
                  <div className="uaNoticeHead">
                    <span className="uaNoticeIc" aria-hidden="true">!</span>
                    <b>미기록 결제 1건 (집계 제외)</b>
                  </div>
                  {robot.payments.unrecorded.map((u) => (
                    <p key={u.at}>
                      {u.atLabel} · +{fmtPi(u.amount)} π · {u.label} · 보낸 사람 {u.sender}
                      <br />
                      <em>{u.note}</em>
                    </p>
                  ))}
                </div>
              ) : null}
            </section>

            {/* 3. 햄찌팡! */}
            <section
              className="uaCard uaCardTap"
              aria-label="햄찌팡!"
              data-admin-app="hamjjipang"
              role="button"
              tabIndex={0}
              onClick={() => goTab('hamjjipang')}
              onKeyDown={cardKeyActivate('hamjjipang')}
            >
              <div className="uaCardHead">
                <div className="uaAppTitle">
                  <span className="uaDot" style={{ background: ham.accent }} />
                  <div>
                    <h2>햄찌팡!</h2>
                    <p>www.hamspang.com</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <StatusBadge kind={ham.visits.status === 'ok' ? 'ok' : 'warn'} />
                  <span className="uaTapHint">탭 열기 ›</span>
                </div>
              </div>

              {ham.visits.status === 'ok' ? (
                <>
                  <VisitTriple
                    today={ham.visits.todayVisitors}
                    week={ham.visits.weekVisitors}
                    total={ham.visits.totalVisitors}
                    todayLabel="오늘 (KST)"
                  />
                  <p className="uaMiniNote">
                    오늘 플레이 {fmt(ham.visits.todayPlays)} · 누적 플레이 {fmt(ham.visits.totalPlays)} · 일자 기준 {ham.visits.dayBasis} ({ham.visits.today}) · {ham.visits.kstSince ?? '2026-12-30'}부터 KST 자정, 이전 행은 UTC
                  </p>
                  <div className="uaBars" aria-hidden="true">
                    {[...ham7].reverse().map((d) => {
                      const h = Math.max(6, Math.round((d.visitors / ham7Max) * 100))
                      return <i key={d.day} style={{ height: `${h}%` }} title={`${d.day} ${d.visitors}명`} />
                    })}
                  </div>
                </>
              ) : (
                <p className="uaErr">방문 통계를 불러오지 못했습니다.</p>
              )}

              <div className="uaPayRow">
                {ham.payments.status === 'ok' ? (
                  <>
                    <div className="uaPayMain">
                      <span>완료 Pi 결제 (메인넷)</span>
                      <b>{fmt(ham.payments.mainnet.count)}건 · {fmtPi(ham.payments.mainnet.totalPi)} π</b>
                    </div>
                    <p className="uaMiniNote">
                      오늘 {fmt(ham.payments.today.count)}건 · {fmtPi(ham.payments.today.totalPi)} π · 테스트넷 {fmt(ham.payments.testnet.count)}건 (합계 제외)
                    </p>
                    {ham.payments.recent.length > 0 ? (
                      <ul className="uaRecent">
                        {ham.payments.recent.map((r) => (
                          <li key={r.id}>
                            <span className="uaRecentWhen">{kstDateTime(r.at)}</span>
                            <span className="uaRecentWhat">
                              {r.label}
                              {r.network === 'testnet' ? ' (테스트넷)' : ''}
                            </span>
                            <span className="uaRecentAmt">{fmtPi(r.amount)} π</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="uaMiniNote">아직 기록된 결제가 없습니다. 다음 완료 결제부터 자동으로 저장됩니다.</p>
                    )}
                  </>
                ) : ham.payments.status === 'table_missing' ? (
                  <p className="uaMiniNote">결제 기록 테이블(hp_pi_payments) 준비 중입니다.</p>
                ) : (
                  <p className="uaErr">결제 기록을 불러오지 못했습니다.</p>
                )}
              </div>
            </section>

            {/* 4. 신내린 AI */}
            <section
              className="uaCard uaCardTap"
              aria-label="신내린 AI"
              data-admin-app="shinaerin"
              role="button"
              tabIndex={0}
              onClick={() => goTab('shinaerin')}
              onKeyDown={cardKeyActivate('shinaerin')}
            >
              <div className="uaCardHead">
                <div className="uaAppTitle">
                  <span className="uaDot" style={{ background: sina.accent }} />
                  <div>
                    <h2>신내린 AI</h2>
                    <p>dosa-ai.com</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <StatusBadge kind={sina.visits.status === 'ok' ? 'ok' : 'warn'} />
                  <span className="uaTapHint">탭 열기 ›</span>
                </div>
              </div>

              {sina.visits.status === 'ok' ? (
                <>
                  <VisitTriple
                    today={sina.visits.daily}
                    week={sina.visits.weekly}
                    total={sina.visits.total}
                    todayLabel="오늘 (KST)"
                  />
                  <p className="uaMiniNote" data-admin="summary-shinaerin-line">
                    상담 {fmt(sina.visits.consultsToday)} · 비급 {fmt(sina.visits.bigeupToday)} (오늘) · 보상형 광고 {fmt(sina.visits.adsTotal)} (누적) ·
                    프리미엄 활성 {fmt(sina.visits.premiumActive)} · VIP 무료 {fmt(sina.visits.vipCount)}대 · 단건 리포트 {fmt(sina.visits.singleReports)}
                  </p>
                </>
              ) : (
                <p className="uaErr">방문 통계를 불러오지 못했습니다.</p>
              )}
            </section>

            {/* 최근 통합 결제 */}
            <section className="uaCard" aria-label="최근 통합 Pi 결제">
              <div className="uaCardHead">
                <div className="uaAppTitle">
                  <span className="uaDot" style={{ background: '#f0c75e' }} />
                  <div>
                    <h2>최근 통합 Pi 결제</h2>
                    <p>메인넷 완료 기준 · 최신순</p>
                  </div>
                </div>
              </div>
              {recentPayments.length === 0 ? (
                <p className="uaMiniNote">표시할 완료 결제가 없습니다.</p>
              ) : (
                <ul className="uaLedger">
                  {recentPayments.map((p, i) => (
                    <li key={`${p.app}-${p.productId}-${p.at}-${i}`}>
                      <div className="uaLedgerTop">
                        <span className={`uaAppTag ${p.app === 'tarot' ? 'tarot' : p.app === 'hamjjipang' ? 'ham' : 'robot'}`}>
                          {p.app === 'tarot' ? '타로' : p.app === 'hamjjipang' ? '햄찌팡' : '로봇'}
                        </span>
                        <b>{p.label}</b>
                        <span className="uaRecentAmt">+{fmtPi(p.amount)} π</span>
                      </div>
                      <div className="uaLedgerSub">
                        <span>{p.detail}</span>
                        <span>
                          {kstDateTime(p.at)} KST
                          {p.network === 'testnet' ? ' · 테스트넷' : ''}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {data.errors.length > 0 ? (
              <section className="uaCard" aria-label="조회 경고">
                <div className="uaNoticeHead">
                  <span className="uaNoticeIc" aria-hidden="true">!</span>
                  <b>일부 조회 실패</b>
                </div>
                <ul className="uaErrList">
                  {data.errors.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        ) : null}

        {tab === 'tarot' ? (
          <UnifiedAdminTarotTab refreshKey={refreshKey} onUnauthorized={handleUnauthorized} onBusy={setTabBusy} />
        ) : null}
        {tab === 'robot' ? (
          <UnifiedAdminRobotTab refreshKey={refreshKey} onUnauthorized={handleUnauthorized} onBusy={setTabBusy} />
        ) : null}
        {tab === 'hamjjipang' ? (
          <UnifiedAdminHamTab refreshKey={refreshKey} onUnauthorized={handleUnauthorized} onBusy={setTabBusy} />
        ) : null}
        {tab === 'shinaerin' ? (
          <UnifiedAdminShinaerinTab refreshKey={refreshKey} onUnauthorized={handleUnauthorized} onBusy={setTabBusy} />
        ) : null}
        {tab === 'piapps' ? (
          <UnifiedAdminPiAppsTab refreshKey={refreshKey} onUnauthorized={handleUnauthorized} onBusy={setTabBusy} />
        ) : null}

        <div className="uaBottomRow">
          <button className="uaGhost" type="button" onClick={() => void logout()}>
            로그아웃
          </button>
        </div>
        <p className="uaFoot">
          수치는 서버(Supabase)에서 실시간 조회 · 새로고침은 현재 탭 데이터를 다시 불러옵니다 · 비공개 화면
        </p>
      </div>
      <style jsx global>{UNIFIED_ADMIN_STYLES}</style>
    </div>
  )
}
