'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { UnifiedAdminData } from '@/lib/unified-admin-data'

type Phase = 'checking' | 'login' | 'loading' | 'ready' | 'error'

const GOLD = '#f0c75e'
const INK = '#f5f1e6'
const MUTED = '#9aa7bd'

function fmt(n: number | null | undefined): string {
  const v = typeof n === 'number' && Number.isFinite(n) ? n : 0
  return v.toLocaleString('ko-KR')
}

function fmtPi(n: number | null | undefined): string {
  const v = typeof n === 'number' && Number.isFinite(n) ? n : 0
  return v.toLocaleString('ko-KR', { maximumFractionDigits: 4 })
}

function kstTime(iso: string | null | undefined): string {
  if (!iso) return '-'
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return '-'
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date(t))
  } catch {
    return '-'
  }
}

function kstDateTime(iso: string | null | undefined): string {
  if (!iso) return '-'
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return '-'
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(t))
  } catch {
    return '-'
  }
}

function kstDate(iso: string | null | undefined): string {
  if (!iso) return '-'
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return '-'
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(t))
  } catch {
    return '-'
  }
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

  // 1분 자동 갱신 (화면이 보일 때만)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (phaseRef.current === 'ready' && document.visibilityState === 'visible') {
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
        <style jsx global>{styles}</style>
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
        <style jsx global>{styles}</style>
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

  return (
    <div className="uaRoot">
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
                onClick={() => void loadData(true)}
                disabled={refreshing}
                aria-label="새로고침"
                title="새로고침"
              >
                {refreshing ? '…' : '↻'}
              </button>
            </div>
          </div>
          <p className="uaSub">
            최종 갱신 <b>{kstTime(data.generatedAt)}</b> KST · {kstDate(data.generatedAt)} · 오늘 {data.todayKst}
          </p>
        </header>

        {/* 요약 */}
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
          </div>
          <div className="uaHeroNote">{completed.note}</div>
          {data.robotTestnet.count > 0 ? (
            <div className="uaHeroNote">
              로봇 테스트넷 {fmt(data.robotTestnet.count)}건 · {fmtPi(data.robotTestnet.totalPi)} π (합계 제외)
            </div>
          ) : null}
        </section>

        {/* 1. 운명과 타로 */}
        <section className="uaCard" aria-label="운명과 타로">
          <div className="uaCardHead">
            <div className="uaAppTitle">
              <span className="uaDot" style={{ background: tarot.accent }} />
              <div>
                <h2>운명과 타로</h2>
                <p>www.destiny-tarot.kr</p>
              </div>
            </div>
            <StatusBadge kind={tarot.visits.status === 'ok' ? 'ok' : 'warn'} />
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
        <section className="uaCard" aria-label="Global Robot Hub">
          <div className="uaCardHead">
            <div className="uaAppTitle">
              <span className="uaDot" style={{ background: robot.accent }} />
              <div>
                <h2>Global Robot Hub</h2>
                <p>global-robot-hub-pi.vercel.app</p>
              </div>
            </div>
            <StatusBadge kind={robot.visits.status === 'ok' ? 'ok' : 'warn'} />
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
        <section className="uaCard" aria-label="햄찌팡!">
          <div className="uaCardHead">
            <div className="uaAppTitle">
              <span className="uaDot" style={{ background: ham.accent }} />
              <div>
                <h2>햄찌팡!</h2>
                <p>www.hamspang.com</p>
              </div>
            </div>
            <StatusBadge kind={ham.visits.status === 'ok' ? 'ok' : 'warn'} />
          </div>

          {ham.visits.status === 'ok' ? (
            <>
              <VisitTriple
                today={ham.visits.todayVisitors}
                week={ham.visits.weekVisitors}
                total={ham.visits.totalVisitors}
                todayLabel="오늘 (UTC)"
              />
              <p className="uaMiniNote">
                오늘 플레이 {fmt(ham.visits.todayPlays)} · 누적 플레이 {fmt(ham.visits.totalPlays)} · 일자 기준 {ham.visits.dayBasis} ({ham.visits.today})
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
            <div className="uaPayMain">
              <span>완료 Pi 결제</span>
              <b className="uaNoData">미연동</b>
            </div>
            <p className="uaMiniNote">{ham.payments.note ?? '결제 기록 테이블 없음'}</p>
          </div>
        </section>

        {/* 4. 신내린 AI */}
        <section className="uaCard" aria-label="신내린 AI">
          <div className="uaCardHead">
            <div className="uaAppTitle">
              <span className="uaDot" style={{ background: sina.accent }} />
              <div>
                <h2>신내린 AI</h2>
                <p>dosa-ai.com</p>
              </div>
            </div>
            <StatusBadge kind="wait" />
          </div>
          <div className="uaPayRow">
            <div className="uaPayMain">
              <span>방문 · 결제</span>
              <b className="uaNoData">집계 전</b>
            </div>
            <p className="uaMiniNote">{sina.visits.note ?? '방문·결제 DB 없음 — 집계 전'}</p>
          </div>
        </section>

        {/* 최근 통합 결제 */}
        <section className="uaCard" aria-label="최근 통합 Pi 결제">
          <div className="uaCardHead">
            <div className="uaAppTitle">
              <span className="uaDot" style={{ background: GOLD }} />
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
                    <span className={`uaAppTag ${p.app === 'tarot' ? 'tarot' : 'robot'}`}>
                      {p.app === 'tarot' ? '타로' : '로봇'}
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

        <div className="uaBottomRow">
          <button className="uaGhost" type="button" onClick={() => void logout()}>
            로그아웃
          </button>
        </div>
        <p className="uaFoot">
          수치는 서버(Supabase)에서 실시간 조회 · 화면이 열려 있으면 1분마다 자동 갱신 · 비공개 화면
        </p>
      </div>
      <style jsx global>{styles}</style>
    </div>
  )
}

const styles = `
.uaRoot {
  position: fixed;
  inset: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  background:
    radial-gradient(120% 60% at 50% -10%, rgba(212,175,55,.16), transparent 60%),
    radial-gradient(90% 50% at 100% 100%, rgba(56,189,248,.08), transparent 60%),
    #0b1220;
  color: ${INK};
  font-family: var(--font-sans), 'Noto Sans KR', system-ui, -apple-system, sans-serif;
  padding: calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 24px);
  z-index: 9999;
}
.uaShell { max-width: 430px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
.uaTopRow { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.uaKicker { font-size: 11px; letter-spacing: .18em; color: ${GOLD}; font-weight: 700; }
.uaTop h1 { font-size: 26px; font-weight: 800; margin: 2px 0 0; letter-spacing: -.02em; color: #fff; }
.uaSub { margin: 4px 0 0; font-size: 12px; color: ${MUTED}; }
.uaSub b { color: ${INK}; font-weight: 700; }
.uaTopActs { display: flex; gap: 6px; }
.uaRound {
  width: 38px; height: 38px; border-radius: 50%;
  border: 1px solid rgba(212,175,55,.5);
  background: rgba(212,175,55,.12); color: ${GOLD};
  font-size: 18px; font-weight: 700; line-height: 1;
}
.uaRound:disabled { opacity: .5; }

.uaHero, .uaPayHero, .uaCard {
  border-radius: 18px;
  border: 1px solid rgba(212,175,55,.22);
  background: linear-gradient(165deg, rgba(22,32,54,.96) 0%, rgba(10,16,30,.96) 100%);
  box-shadow: 0 10px 30px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.04);
  padding: 16px;
}
.uaHero {
  border-color: rgba(212,175,55,.55);
  background:
    radial-gradient(90% 120% at 0% 0%, rgba(212,175,55,.22), transparent 55%),
    linear-gradient(165deg, #17223a 0%, #0b1220 100%);
}
.uaHeroTop, .uaPayHeroTop { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: ${GOLD}; font-weight: 700; letter-spacing: .04em; }
.uaChipSoft {
  font-size: 11px; font-weight: 600; color: ${INK};
  background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.12);
  border-radius: 999px; padding: 2px 8px;
}
.uaHeroNum { font-size: 44px; font-weight: 800; letter-spacing: -.03em; color: #fff; line-height: 1.15; margin-top: 4px; }
.uaHeroNote { font-size: 11px; color: ${MUTED}; margin-top: 4px; line-height: 1.45; }
.uaHeroSplit { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 12px; }
.uaHeroCell {
  background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08);
  border-radius: 12px; padding: 8px 9px; display: flex; flex-direction: column; gap: 2px;
}
.uaHeroCell span { font-size: 10.5px; color: ${MUTED}; }
.uaHeroCell b { font-size: 18px; color: ${INK}; font-weight: 800; }

.uaPayHero { border-color: rgba(212,175,55,.4); }
.uaGoldDot { width: 8px; height: 8px; border-radius: 50%; background: ${GOLD}; box-shadow: 0 0 12px rgba(240,199,94,.8); }
.uaPayHeroRow { display: flex; align-items: baseline; gap: 5px; margin-top: 6px; }
.uaPayHeroRow b { font-size: 32px; font-weight: 800; color: ${GOLD}; letter-spacing: -.02em; }
.uaPayHeroRow i { font-style: normal; font-size: 14px; color: ${MUTED}; margin-right: 8px; }
.uaPayHeroApps { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: 6px; font-size: 12px; color: ${INK}; }

.uaCardHead { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 12px; }
.uaAppTitle { display: flex; align-items: center; gap: 10px; min-width: 0; }
.uaDot { width: 10px; height: 10px; border-radius: 50%; flex: 0 0 auto; box-shadow: 0 0 10px currentColor; }
.uaAppTitle h2 { font-size: 16px; font-weight: 800; margin: 0; color: #fff; }
.uaAppTitle p { margin: 1px 0 0; font-size: 11px; color: ${MUTED}; }
.uaBadge { font-size: 11px; font-weight: 700; border: 1px solid; border-radius: 999px; padding: 3px 9px; white-space: nowrap; }

.uaTriple { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.uaTripleCell {
  background: rgba(255,255,255,.045); border: 1px solid rgba(255,255,255,.08);
  border-radius: 12px; padding: 9px 10px; display: flex; flex-direction: column; gap: 3px;
}
.uaTripleCell span { font-size: 10.5px; color: ${MUTED}; }
.uaTripleCell b { font-size: 20px; font-weight: 800; color: ${INK}; letter-spacing: -.02em; }

.uaMiniNote { font-size: 11px; color: ${MUTED}; margin: 8px 0 0; line-height: 1.5; }
.uaPayRow { margin-top: 12px; padding-top: 12px; border-top: 1px dashed rgba(212,175,55,.25); }
.uaPayMain { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.uaPayMain span { font-size: 12px; color: ${MUTED}; }
.uaPayMain b { font-size: 17px; font-weight: 800; color: ${GOLD}; }
.uaNoData { color: ${MUTED} !important; font-size: 15px !important; }
.uaKinds { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
.uaKind { font-size: 10.5px; color: ${INK}; background: rgba(212,175,55,.1); border: 1px solid rgba(212,175,55,.25); border-radius: 999px; padding: 2px 8px; }

.uaRecent, .uaLedger { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.uaRecent li {
  display: grid; grid-template-columns: 66px 1fr auto; gap: 6px; align-items: center;
  font-size: 12px; padding: 6px 8px; border-radius: 10px; background: rgba(255,255,255,.035);
}
.uaRecentWhen { color: ${MUTED}; font-size: 11px; }
.uaRecentWhat { color: ${INK}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uaRecentWhat em { font-style: normal; color: ${MUTED}; }
.uaRecentAmt { color: ${GOLD}; font-weight: 800; font-size: 12px; white-space: nowrap; }

.uaNotice {
  margin-top: 12px; border-radius: 12px; padding: 10px 11px;
  border: 1px solid rgba(251,191,36,.4); background: rgba(251,191,36,.08);
}
.uaNoticeHead { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #fcd34d; }
.uaNoticeIc {
  width: 16px; height: 16px; border-radius: 50%; background: #fbbf24; color: #1b1300;
  font-size: 11px; font-weight: 900; display: inline-flex; align-items: center; justify-content: center;
}
.uaNotice p { margin: 6px 0 0; font-size: 11.5px; line-height: 1.5; color: #fde68a; }
.uaNotice em { font-style: normal; color: ${MUTED}; font-size: 11px; }

.uaBars { display: flex; align-items: flex-end; gap: 5px; height: 44px; margin-top: 10px; }
.uaBars i { flex: 1; background: linear-gradient(180deg, rgba(251,146,60,.95), rgba(251,146,60,.35)); border-radius: 4px 4px 2px 2px; min-height: 4px; }

.uaLedger li { padding: 9px 10px; border-radius: 12px; background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.06); }
.uaLedgerTop { display: flex; align-items: center; gap: 7px; }
.uaLedgerTop b { font-size: 13px; color: ${INK}; flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uaAppTag { font-size: 10px; font-weight: 800; border-radius: 6px; padding: 2px 6px; }
.uaAppTag.tarot { background: rgba(192,132,252,.18); color: #d8b4fe; border: 1px solid rgba(192,132,252,.4); }
.uaAppTag.robot { background: rgba(56,189,248,.16); color: #7dd3fc; border: 1px solid rgba(56,189,248,.4); }
.uaLedgerSub { display: flex; justify-content: space-between; gap: 8px; margin-top: 4px; font-size: 11px; color: ${MUTED}; }
.uaLedgerSub span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.uaCard.uaCenter { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 30px 16px; }
.uaMuted { color: ${MUTED}; font-size: 12px; margin: 0; text-align: center; line-height: 1.55; }
.uaLo { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; padding: 22px 16px; }
.uaLo h2 { font-size: 17px; margin: 0; color: #fff; font-weight: 800; }
.uaLo form { display: flex; flex-direction: column; gap: 8px; width: 100%; margin-top: 8px; }
.uaLock { font-size: 26px; }
.uaInput {
  width: 100%; height: 46px; border-radius: 12px; border: 1px solid rgba(212,175,55,.4);
  background: rgba(255,255,255,.06); color: #fff; padding: 0 14px; font-size: 16px; outline: none;
}
.uaInput:focus { border-color: ${GOLD}; box-shadow: 0 0 0 3px rgba(240,199,94,.18); }
.uaBtn {
  height: 46px; border-radius: 12px; border: none; cursor: pointer;
  background: linear-gradient(180deg, #f6d16b, #d4af37); color: #1a1300; font-weight: 800; font-size: 15px;
}
.uaBtn:disabled { opacity: .5; }
.uaErr { color: #fca5a5; font-size: 12px; margin: 6px 0 0; text-align: center; }
.uaErrList { margin: 6px 0 0; padding-left: 18px; font-size: 11px; color: ${MUTED}; }
.uaSpin {
  width: 22px; height: 22px; border-radius: 50%;
  border: 2px solid rgba(212,175,55,.25); border-top-color: ${GOLD}; animation: uaSpin 0.8s linear infinite;
}
@keyframes uaSpin { to { transform: rotate(360deg); } }
.uaBottomRow { display: flex; justify-content: center; margin-top: 2px; }
.uaGhost {
  background: none; border: 1px solid rgba(255,255,255,.16); color: ${MUTED};
  border-radius: 999px; padding: 7px 14px; font-size: 12px; cursor: pointer;
}
.uaFoot { text-align: center; font-size: 10.5px; color: #6b7a93; margin: 4px 0 0; line-height: 1.5; }
`
