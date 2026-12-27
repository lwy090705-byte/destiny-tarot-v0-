'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

/* ──────────────────────────────────────────────────────────────────────────
 * /admin — 『운명과 타로』 Play 판 마스터 대시보드
 *  · 비밀번호(= vault DESTINY_TAROT_MASTER_SECRET) 로그인 → HttpOnly 서명 쿠키(7일)
 *  · 방문자·광고·결제·커뮤니티/신고·포인트 지급을 한 화면에서.
 *  · 미인증 상태에서는 비밀번호 입력 폼만 보이고 민감 데이터는 0바이트.
 * ────────────────────────────────────────────────────────────────────────── */

type TabKey = 'overview' | 'ads' | 'community' | 'grant'

type WindowStats = { daily: number; yesterday?: number; weekly: number; monthly: number; total: number }

type OverviewData = {
  generatedAt: string
  today: string
  yesterday?: string
  weekStart: string
  monthStart: string
  visitLogs: WindowStats
  bySource: Record<'play' | '7161' | '2286' | 'web' | '2286_popup' | '2286_direct', WindowStats>
  series: { date: string; total: number; play: number; '7161': number; '2286': number; web: number }[]
  seriesDays: number
  countries: { total: number; rows: { key: string; name: string; flag: string; count: number; pct: number }[] }
  languages: { total: number; rows: { key: string; name: string; flag: string; count: number; pct: number }[] }
  firstPlayDate: string | null
  note: string
  error?: string
}

type AdsData = {
  generatedAt: string
  pointTypes: string[]
  pointsSummary: {
    todayCount: number; todaySum: number
    weekCount: number; weekSum: number
    monthCount: number; monthSum: number
    totalCount: number; totalSum: number
    firstAt: string | null; lastAt: string | null
  }
  pointsError: string | null
  events: {
    total: number; rewarded: number; interstitial: number; today: number
    firstAt: string | null
    byPlacement: { placement: string; adType: string; count: number }[]
    tableReady: boolean
  }
  note: string
  error?: string
}

type PaymentsData = {
  generatedAt: string
  play: {
    tableReady: boolean
    total: number
    totalKrw: number
    recent: {
      id: string; created_at: string; nickname: string | null; product_id: string
      product_kind: string | null; order_key: string | null; points_added: number | null
      premium_type: string | null; status: string | null; priceKrw: number | null
    }[]
  }
  pi: {
    tableReady: boolean; total: number; completed: number; completedPi: number
    byKind: { kind: string; count: number; pi: number }[]
    recent: { identifier: string; nickname: string | null; product_id: string | null; kind: string | null; amount: number | null; status: string | null; network: string | null; created_at: string | null; completed_at: string | null; txid: string | null }[]
    excluded: { mainnetIncomplete: number; testnet: number; other: number }
    truncated: boolean
  }
  note: string
  error?: string
}

type CommunityData = {
  generatedAt: string
  posts: {
    id: string; created_at: string; title: string; content: string; category: string; author: string
    likes: number; comments_count: number; is_hidden: boolean | null; hidden_by: string | null; hidden_at: string | null
  }[]
  reports: {
    id: string; created_at: string; target_type: string; target_id: string; author: string
    reason: string; content_preview: string; reporter: string; resolved: boolean | null; resolved_at: string | null
  }[]
  counts: { posts: number; hiddenPosts: number; reports: number; openReports: number }
  error?: string
}

const REASON_LABEL: Record<string, string> = {
  spam: '스팸·광고',
  inappropriate: '부적절한 내용',
  abuse: '욕설·괴롭힘',
  privacy: '개인정보 침해',
}

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '-'
  try {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return String(iso)
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(d)
  } catch {
    return String(iso)
  }
}

function fmtNum(n: number | null | undefined): string {
  const v = Number(n) || 0
  return v.toLocaleString('ko-KR')
}

const GOLD = '#f7e7a8'
const GOLD_SOFT = 'rgba(212,175,55,0.62)'

const S = {
  wrap: {
    minHeight: '100dvh',
    width: '100%',
    maxWidth: 430,
    margin: '0 auto',
    padding: '14px 12px 40px',
    color: '#f3ecff',
    background:
      'radial-gradient(120% 70% at 50% 0%, rgba(74,44,148,.72) 0%, rgba(30,10,60,0) 62%), linear-gradient(180deg, #12082f 0%, #0b1030 100%)',
    boxSizing: 'border-box' as const,
    overflowX: 'hidden' as const,
  },
  card: {
    width: '100%',
    boxSizing: 'border-box' as const,
    borderRadius: 16,
    padding: '12px 12px',
    background: 'linear-gradient(180deg, rgba(24,20,62,0.92) 0%, rgba(8,10,30,0.96) 100%)',
    border: '1px solid rgba(212,175,55,0.38)',
    boxShadow: '0 10px 26px rgba(2,6,24,0.45)',
    marginBottom: 10,
  },
  h2: { margin: '0 0 8px', fontSize: 13.5, fontWeight: 900, color: GOLD, letterSpacing: '0.01em' } as const,
  label: { fontSize: 10.5, color: '#b9add6', fontWeight: 700 } as const,
  big: { fontSize: 21, fontWeight: 900, color: GOLD, lineHeight: 1.1 } as const,
  row: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 } as const,
  small: { fontSize: 10.5, color: '#a99cd0', lineHeight: 1.5 } as const,
}

function TabBtn({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        flex: 1,
        height: 36,
        borderRadius: 11,
        fontSize: 12,
        fontWeight: 800,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        background: active
          ? 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)'
          : 'rgba(255,255,255,0.06)',
        color: active ? '#33230a' : GOLD,
        border: active ? '1px solid rgba(255,255,255,0.55)' : `1px solid ${GOLD_SOFT}`,
      }}
    >
      {children}
    </button>
  )
}

export default function PlayAdminPage() {
  const [authState, setAuthState] = useState<'loading' | 'login' | 'ok'>('loading')
  const [password, setPassword] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)

  const [tab, setTab] = useState<TabKey>('overview')
  const [overview, setOverview] = useState<OverviewData | null>(null)
  /** 최근 14일 추이에서 눌러서 고른 날짜 — null 이면 오늘(마지막 막대). */
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [ads, setAds] = useState<AdsData | null>(null)
  const [payments, setPayments] = useState<PaymentsData | null>(null)
  const [community, setCommunity] = useState<CommunityData | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // 포인트 지급
  const [grantNick, setGrantNick] = useState('')
  const [grantAmount, setGrantAmount] = useState('100')
  const [grantReason, setGrantReason] = useState('CS/테스트 포인트 지급')
  const [grantConfirm, setGrantConfirm] = useState(false)
  const [grantBusy, setGrantBusy] = useState(false)
  const [grantResult, setGrantResult] = useState<string | null>(null)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3600)
  }, [])

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch('/api/play/admin/session', { cache: 'no-store' })
      const json = (await res.json()) as { authenticated?: boolean }
      setAuthState(json.authenticated ? 'ok' : 'login')
    } catch {
      setAuthState('login')
    }
  }, [])

  useEffect(() => {
    void checkSession()
  }, [checkSession])

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch('/api/play/admin/overview', { cache: 'no-store' })
      if (res.status === 401) {
        setAuthState('login')
        return
      }
      const json = (await res.json()) as OverviewData
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`)
      setOverview(json)
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : '불러오기 실패')
    }
  }, [])

  const loadAds = useCallback(async () => {
    try {
      const [adsRes, payRes] = await Promise.all([
        fetch('/api/play/admin/ads', { cache: 'no-store' }),
        fetch('/api/play/admin/payments', { cache: 'no-store' }),
      ])
      if (adsRes.status === 401 || payRes.status === 401) {
        setAuthState('login')
        return
      }
      const adsJson = (await adsRes.json()) as AdsData
      const payJson = (await payRes.json()) as PaymentsData
      if (!adsRes.ok) throw new Error(adsJson.error ?? `HTTP ${adsRes.status}`)
      if (!payRes.ok) throw new Error(payJson.error ?? `HTTP ${payRes.status}`)
      setAds(adsJson)
      setPayments(payJson)
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : '불러오기 실패')
    }
  }, [])

  const loadCommunity = useCallback(async () => {
    try {
      const res = await fetch('/api/play/admin/community', { cache: 'no-store' })
      if (res.status === 401) {
        setAuthState('login')
        return
      }
      const json = (await res.json()) as CommunityData
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`)
      setCommunity(json)
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : '불러오기 실패')
    }
  }, [])

  const loadTab = useCallback(
    async (key: TabKey) => {
      setLoadError(null)
      setLoading(true)
      try {
        if (key === 'overview') await loadOverview()
        else if (key === 'ads') await loadAds()
        else if (key === 'community') await loadCommunity()
      } finally {
        setLoading(false)
      }
    },
    [loadOverview, loadAds, loadCommunity]
  )

  useEffect(() => {
    if (authState === 'ok') void loadTab(tab)
  }, [authState, tab, loadTab])

  const handleLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (loginBusy) return
      setLoginError(null)
      setLoginBusy(true)
      try {
        const res = await fetch('/api/play/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        })
        const json = (await res.json()) as { ok?: boolean; error?: string }
        if (!res.ok || !json.ok) {
          setLoginError(json.error ?? '로그인에 실패했어요.')
          return
        }
        setPassword('')
        setAuthState('ok')
      } catch {
        setLoginError('네트워크 오류가 발생했어요.')
      } finally {
        setLoginBusy(false)
      }
    },
    [loginBusy, password]
  )

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/play/admin/logout', { method: 'POST' })
    } catch {
      /* ignore */
    }
    setOverview(null)
    setAds(null)
    setPayments(null)
    setCommunity(null)
    setAuthState('login')
  }, [])

  const communityAction = useCallback(
    async (payload: { action: string; targetType?: string; id: string }, confirmText?: string) => {
      if (confirmText && !window.confirm(confirmText)) return
      try {
        const res = await fetch('/api/play/admin/community', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        const json = (await res.json()) as { ok?: boolean; error?: string }
        if (res.status === 401) {
          setAuthState('login')
          return
        }
        if (!res.ok || !json.ok) {
          showToast(json.error ?? '처리에 실패했어요.')
          return
        }
        showToast('처리 완료했어요.')
        await loadCommunity()
      } catch {
        showToast('네트워크 오류로 처리하지 못했어요.')
      }
    },
    [loadCommunity, showToast]
  )

  const submitGrant = useCallback(async () => {
    if (grantBusy) return
    setGrantBusy(true)
    setGrantResult(null)
    try {
      const res = await fetch('/api/play/admin/grant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: grantNick.trim(),
          amount: Number(grantAmount),
          reason: grantReason.trim(),
        }),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string; targetNickname?: string; amount?: number; before?: number; after?: number }
      if (res.status === 401) {
        setAuthState('login')
        return
      }
      if (!res.ok || !json.ok) {
        setGrantResult(`실패: ${json.error ?? '알 수 없는 오류'}`)
        return
      }
      setGrantResult(`${json.targetNickname} 님에게 +${fmtNum(json.amount)}P 지급 완료 (${fmtNum(json.before)}P → ${fmtNum(json.after)}P)`)
    } catch {
      setGrantResult('네트워크 오류로 지급하지 못했어요.')
    } finally {
      setGrantBusy(false)
      setGrantConfirm(false)
    }
  }, [grantBusy, grantNick, grantAmount, grantReason])

  const maxSeries = useMemo(() => {
    if (!overview) return 1
    return Math.max(1, ...overview.series.map((d) => d.total))
  }, [overview])

  /** 추이 그래프에서 지금 고른 날(기본 = 마지막 막대 = 오늘). */
  const selectedPoint = useMemo(() => {
    if (!overview || overview.series.length === 0) return null
    return overview.series.find((d) => d.date === selectedDay) ?? overview.series[overview.series.length - 1]
  }, [overview, selectedDay])

  /* ── 로그인 화면 ─────────────────────────────────────────────── */
  if (authState === 'loading') {
    return (
      <main style={S.wrap}>
        <div style={{ ...S.card, textAlign: 'center', marginTop: 80 }}>
          <p style={{ ...S.small, margin: 0 }}>불러오는 중…</p>
        </div>
      </main>
    )
  }

  if (authState === 'login') {
    return (
      <main style={S.wrap}>
        <div style={{ ...S.card, marginTop: 70, padding: '22px 16px' }}>
          <p style={{ margin: '0 0 4px', fontSize: 12, fontWeight: 800, color: GOLD, letterSpacing: '0.12em', textAlign: 'center' }}>
            ✦ DESTINY &amp; TAROT · PLAY
          </p>
          <h1 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 900, textAlign: 'center', color: '#fff6dc' }}>
            🛡️ Play 관리자
          </h1>
          <p style={{ ...S.small, textAlign: 'center', margin: '0 0 16px' }}>
            운영자 비밀번호를 입력해 주세요.
          </p>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              data-admin="password"
              type="password"
              inputMode="text"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="관리자 비밀번호"
              style={{
                width: '100%',
                height: 46,
                boxSizing: 'border-box',
                borderRadius: 13,
                padding: '0 12px',
                fontSize: 14,
                color: '#fff6dc',
                background: 'rgba(10,14,40,0.85)',
                border: `1.3px solid ${GOLD_SOFT}`,
                outline: 'none',
              }}
            />
            {loginError && (
              <p data-admin="login-error" role="alert" style={{ margin: 0, fontSize: 12, fontWeight: 800, color: '#ff9b9b', textAlign: 'center' }}>
                {loginError}
              </p>
            )}
            <button
              data-admin="login-submit"
              type="submit"
              disabled={loginBusy || password.length === 0}
              style={{
                height: 48,
                borderRadius: 14,
                border: '1px solid rgba(255,255,255,0.55)',
                background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
                color: '#33230a',
                fontSize: 15,
                fontWeight: 900,
                cursor: loginBusy ? 'default' : 'pointer',
                opacity: loginBusy || password.length === 0 ? 0.6 : 1,
              }}
            >
              {loginBusy ? '확인 중…' : '로그인'}
            </button>
          </form>
        </div>
        <p style={{ ...S.small, textAlign: 'center', marginTop: 4 }}>
          🔒 이 화면은 운영자 전용입니다. 일반 사용자에게는 표시되지 않습니다.
        </p>
      </main>
    )
  }

  /* ── 대시보드 ────────────────────────────────────────────────── */
  return (
    <main style={S.wrap} data-admin="dashboard">
      <div style={{ ...S.row, marginBottom: 8 }}>
        <div>
          <p style={{ margin: 0, fontSize: 10.5, fontWeight: 800, color: GOLD, letterSpacing: '0.12em' }}>✦ DESTINY &amp; TAROT · PLAY</p>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: '#fff6dc' }}>🛡️ Play 관리자</h1>
        </div>
        <button
          type="button"
          data-admin="logout"
          onClick={() => void handleLogout()}
          style={{
            height: 32,
            padding: '0 11px',
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 800,
            color: GOLD,
            background: 'rgba(28,14,58,0.85)',
            border: `1px solid ${GOLD_SOFT}`,
            cursor: 'pointer',
          }}
        >
          로그아웃
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
        <TabBtn active={tab === 'overview'} onClick={() => setTab('overview')}>방문자</TabBtn>
        <TabBtn active={tab === 'ads'} onClick={() => setTab('ads')}>광고·결제</TabBtn>
        <TabBtn active={tab === 'community'} onClick={() => setTab('community')}>커뮤니티</TabBtn>
        <TabBtn active={tab === 'grant'} onClick={() => setTab('grant')}>포인트</TabBtn>
      </div>

      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 22,
            transform: 'translateX(-50%)',
            zIndex: 90,
            maxWidth: 'calc(100vw - 32px)',
            padding: '10px 15px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 68%, #c99a24 100%)',
            color: '#2a1a03',
            fontSize: 12.5,
            fontWeight: 800,
            textAlign: 'center',
            boxShadow: '0 10px 26px rgba(251,191,36,.38)',
          }}
        >
          {toast}
        </div>
      )}

      {loading && <p style={{ ...S.small, textAlign: 'center' }}>불러오는 중…</p>}
      {loadError && (
        <div style={{ ...S.card, borderColor: 'rgba(255,120,120,0.6)' }}>
          <p style={{ margin: 0, fontSize: 12, color: '#ffb3b3', fontWeight: 700 }}>⚠️ {loadError}</p>
        </div>
      )}

      {/* ── 방문자 탭 ─────────────────────────────────────────── */}
      {tab === 'overview' && overview && (
        <>
          <section style={S.card} data-admin="visit-totals">
            <h2 style={S.h2}>👥 방문자 현황 <span style={{ ...S.small, fontWeight: 600 }}>({overview.today} KST)</span></h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 4 }} data-admin="visit-totals-grid">
              {([
                ['오늘', overview.visitLogs.daily],
                ['전일', overview.visitLogs.yesterday ?? 0],
                ['주간', overview.visitLogs.weekly],
                ['월간', overview.visitLogs.monthly],
                ['누적', overview.visitLogs.total],
              ] as const).map(([label, value]) => (
                <div key={label} data-admin={`visit-total-${label}`} style={{ textAlign: 'center', padding: '8px 1px', borderRadius: 12, background: label === '전일' ? 'rgba(251,191,36,0.10)' : 'rgba(255,255,255,0.05)', minWidth: 0 }}>
                  <div style={{ fontSize: 9.5, color: label === '전일' ? '#ffe9a8' : '#b9add6', fontWeight: 700 }}>{label}</div>
                  <div style={{ ...S.big, fontSize: 'clamp(11.5px, 3.3vw, 16px)', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fmtNum(value)}</div>
                </div>
              ))}
            </div>
            <p style={{ ...S.small, margin: '6px 0 0' }}>visit_logs 기준 고유 방문자(사이트 전체 합산).</p>
          </section>

          <section style={S.card} data-admin="visit-sources">
            <h2 style={S.h2}>📡 채널별 유입 (고유 방문자)</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5 }}>
              <thead>
                <tr style={{ color: '#b9add6', fontSize: 10 }}>
                  <th style={{ textAlign: 'left', padding: '4px 1px', fontWeight: 700 }}>채널</th>
                  <th style={{ textAlign: 'right', padding: '4px 1px', fontWeight: 700 }}>오늘</th>
                  <th style={{ textAlign: 'right', padding: '4px 1px', fontWeight: 700, color: '#ffe9a8' }}>전일</th>
                  <th style={{ textAlign: 'right', padding: '4px 1px', fontWeight: 700 }}>주간</th>
                  <th style={{ textAlign: 'right', padding: '4px 1px', fontWeight: 700 }}>월간</th>
                  <th style={{ textAlign: 'right', padding: '4px 1px', fontWeight: 700 }}>누적</th>
                </tr>
              </thead>
              <tbody>
                {([
                  ['play', '🟣 Play 앱'],
                  ['7161', '· 7161 (8위)'],
                  ['2286', '· 2286 (메인넷)'],
                  ['web', '· 일반 웹'],
                ] as const).map(([key, label]) => (
                  <tr key={key} style={{ borderTop: '1px solid rgba(212,175,55,0.16)' }}>
                    <td style={{ padding: '5px 1px', fontWeight: 800, color: key === 'play' ? '#ffe9a8' : '#e6dcff', whiteSpace: 'nowrap' }}>{label}</td>
                    <td style={{ textAlign: 'right', padding: '5px 1px', fontVariantNumeric: 'tabular-nums' }}>{fmtNum(overview.bySource[key]?.daily)}</td>
                    <td style={{ textAlign: 'right', padding: '5px 1px', fontVariantNumeric: 'tabular-nums', color: '#ffe9a8', fontWeight: 800 }}>{fmtNum(overview.bySource[key]?.yesterday ?? 0)}</td>
                    <td style={{ textAlign: 'right', padding: '5px 1px', fontVariantNumeric: 'tabular-nums' }}>{fmtNum(overview.bySource[key]?.weekly)}</td>
                    <td style={{ textAlign: 'right', padding: '5px 1px', fontVariantNumeric: 'tabular-nums' }}>{fmtNum(overview.bySource[key]?.monthly)}</td>
                    <td style={{ textAlign: 'right', padding: '5px 1px', fontVariantNumeric: 'tabular-nums' }}>{fmtNum(overview.bySource[key]?.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {overview.firstPlayDate && (
              <p style={{ ...S.small, margin: '6px 0 0' }}>
                Play 채널은 {overview.firstPlayDate} 부터 기록되고 있어요. (이전 Play 방문은 합계에만 포함)
              </p>
            )}
          </section>

          <section style={S.card} data-admin="visit-series">
            <h2 style={S.h2}>📈 최근 {overview.seriesDays}일 추이 <span style={{ ...S.small, fontWeight: 600 }}>(전체·Play · 막대를 눌러 날짜 선택)</span></h2>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, padding: '4px 0' }} data-admin="visit-series-bars">
              {overview.series.map((d) => {
                const isSel = selectedPoint?.date === d.date
                return (
                  <button
                    key={d.date}
                    type="button"
                    data-admin-day={d.date}
                    aria-pressed={isSel}
                    aria-label={`${d.date} 전체 ${d.total} · Play ${d.play}`}
                    onClick={() => setSelectedDay(d.date)}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      height: 108,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                      gap: 2,
                      margin: 0,
                      padding: 0,
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'inherit',
                      font: 'inherit',
                      WebkitTapHighlightColor: 'transparent',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: Math.max(2, Math.round((d.total / maxSeries) * 90)),
                        borderRadius: '4px 4px 0 0',
                        background: isSel
                          ? 'linear-gradient(180deg, #fff9e3 0%, #f7d774 60%, #e2b73a 100%)'
                          : 'linear-gradient(180deg, #ffe9a8 0%, #d4af37 100%)',
                        position: 'relative',
                        overflow: 'hidden',
                        boxSizing: 'border-box',
                        outline: isSel ? '1.5px solid #fff3c4' : 'none',
                        outlineOffset: isSel ? -1.5 : 0,
                        boxShadow: isSel ? '0 0 10px rgba(251,191,36,0.55)' : 'none',
                        opacity: isSel ? 1 : 0.78,
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          height: d.total > 0 ? `${Math.round((d.play / d.total) * 100)}%` : 0,
                          background: isSel ? '#b79cff' : '#8b5cf6',
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 8.5, lineHeight: 1.2, fontWeight: isSel ? 900 : 600, color: isSel ? '#ffe9a8' : '#a99cd0' }}>
                      {d.date.slice(8)}
                    </span>
                  </button>
                )
              })}
            </div>
            <div style={{ ...S.row, fontSize: 10.5, color: '#b9add6' }} data-admin="visit-series-selected">
              <span>
                {selectedPoint ? (
                  <>
                    {selectedPoint.date === overview.today
                      ? `오늘 (${Number(selectedPoint.date.slice(5, 7))}/${Number(selectedPoint.date.slice(8, 10))})`
                      : `${Number(selectedPoint.date.slice(5, 7))}/${Number(selectedPoint.date.slice(8, 10))}`}{' '}
                    전체 <b style={{ color: GOLD }}>{fmtNum(selectedPoint.total)}</b> · Play <b style={{ color: '#c4b5fd' }}>{fmtNum(selectedPoint.play)}</b>
                  </>
                ) : (
                  '—'
                )}
              </span>
              <span>■ 보라 = Play 비중</span>
            </div>
          </section>

          <section style={S.card} data-admin="visit-geo">
            <h2 style={S.h2}>🌍 국가별 유입 <span style={{ ...S.small, fontWeight: 600 }}>(누적 {fmtNum(overview.countries.total)}명)</span></h2>
            {overview.countries.rows.length === 0 ? (
              <p style={{ ...S.small, margin: 0 }}>집계할 국가 데이터가 아직 없어요.</p>
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {overview.countries.rows.map((c) => (
                  <li key={c.key} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5 }}>
                    <span style={{ width: 16 }}>{c.flag}</span>
                    <span style={{ flex: 1, fontWeight: 700 }}>{c.name}</span>
                    <span style={{ color: GOLD, fontWeight: 800 }}>{fmtNum(c.count)}</span>
                    <span style={{ width: 42, textAlign: 'right', color: '#a99cd0' }}>{c.pct}%</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section style={S.card} data-admin="visit-langs">
            <h2 style={S.h2}>🗣 언어별 유입 <span style={{ ...S.small, fontWeight: 600 }}>(누적 {fmtNum(overview.languages.total)}명)</span></h2>
            {overview.languages.rows.length === 0 ? (
              <p style={{ ...S.small, margin: 0 }}>집계할 언어 데이터가 아직 없어요.</p>
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {overview.languages.rows.map((c) => (
                  <li key={c.key} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5 }}>
                    <span style={{ flex: 1, fontWeight: 700 }}>{c.name}</span>
                    <span style={{ color: GOLD, fontWeight: 800 }}>{fmtNum(c.count)}</span>
                    <span style={{ width: 42, textAlign: 'right', color: '#a99cd0' }}>{c.pct}%</span>
                  </li>
                ))}
              </ul>
            )}
            <p style={{ ...S.small, margin: '8px 0 0' }}>{overview.note}</p>
          </section>
        </>
      )}

      {/* ── 광고·결제 탭 ──────────────────────────────────────── */}
      {tab === 'ads' && ads && payments && (
        <>
          <section style={S.card} data-admin="ads-points">
            <h2 style={S.h2}>📺 광고 시청 보상 <span style={{ ...S.small, fontWeight: 600 }}>(points · ad_reward / ad_shop)</span></h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
              {([
                ['오늘', ads.pointsSummary.todayCount, ads.pointsSummary.todaySum],
                ['이번 주', ads.pointsSummary.weekCount, ads.pointsSummary.weekSum],
                ['이번 달', ads.pointsSummary.monthCount, ads.pointsSummary.monthSum],
                ['전체', ads.pointsSummary.totalCount, ads.pointsSummary.totalSum],
              ] as const).map(([label, count, sum]) => (
                <div key={label} style={{ padding: '8px 10px', borderRadius: 12, background: 'rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: 10, color: '#b9add6', fontWeight: 700 }}>{label}</div>
                  <div style={{ ...S.big, fontSize: 17 }}>{fmtNum(count)}건</div>
                  <div style={{ fontSize: 10.5, color: '#c4b5fd', fontWeight: 700 }}>+{fmtNum(sum)}P</div>
                </div>
              ))}
            </div>
            {ads.pointsError && (
              <p style={{ ...S.small, color: '#ffb3b3', margin: '6px 0 0' }}>집계 오류: {ads.pointsError}</p>
            )}
          </section>

          <section style={S.card} data-admin="ads-events">
            <h2 style={S.h2}>📲 AdMob 광고 완료 이벤트 로그</h2>
            {!ads.events.tableReady ? (
              <p style={{ ...S.small, margin: 0 }}>이벤트 테이블을 아직 읽지 못했어요(준비 중).</p>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                  {([
                    ['전체', ads.events.total],
                    ['보상형', ads.events.rewarded],
                    ['전면', ads.events.interstitial],
                    ['오늘', ads.events.today],
                  ] as const).map(([label, value]) => (
                    <div key={label} style={{ textAlign: 'center', padding: '7px 2px', borderRadius: 12, background: 'rgba(255,255,255,0.05)' }}>
                      <div style={{ fontSize: 10, color: '#b9add6', fontWeight: 700 }}>{label}</div>
                      <div style={{ ...S.big, fontSize: 15 }}>{fmtNum(value)}</div>
                    </div>
                  ))}
                </div>
                <p style={{ ...S.small, margin: '6px 0 0' }}>
                  {ads.events.firstAt
                    ? `${fmtDate(ads.events.firstAt)} 부터 집계됨 (그 이전 광고는 위 points 기록으로만 확인)`
                    : '아직 기록된 이벤트가 없어요. 이 버전 배포 이후부터 쌓입니다.'}
                </p>
                {ads.events.byPlacement.length > 0 && (
                  <ul style={{ listStyle: 'none', margin: '6px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {ads.events.byPlacement.slice(0, 8).map((p) => (
                      <li key={`${p.adType}:${p.placement}`} style={{ ...S.row, fontSize: 11 }}>
                        <span>{p.adType === 'rewarded' ? '보상형' : '전면'} · {p.placement}</span>
                        <b style={{ color: GOLD }}>{fmtNum(p.count)}</b>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </section>

          <section style={S.card} data-admin="payments-play">
            <h2 style={S.h2}>💳 Google Play 인앱 결제 (play_purchases)</h2>
            {!payments.play.tableReady ? (
              <p style={{ ...S.small, margin: 0 }}>아직 결제 기록 테이블을 읽지 못했어요(테이블 준비 중).</p>
            ) : payments.play.total === 0 ? (
              <p style={{ ...S.small, margin: 0 }}>아직 Play 인앱 결제 지급 기록이 없어요.</p>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                  <div style={{ flex: 1, padding: '8px 10px', borderRadius: 12, background: 'rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: 10, color: '#b9add6', fontWeight: 700 }}>총 건수</div>
                    <div style={{ ...S.big, fontSize: 17 }}>{fmtNum(payments.play.total)}건</div>
                  </div>
                  <div style={{ flex: 1, padding: '8px 10px', borderRadius: 12, background: 'rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: 10, color: '#b9add6', fontWeight: 700 }}>금액(참고가)</div>
                    <div style={{ ...S.big, fontSize: 17 }}>₩{fmtNum(payments.play.totalKrw)}</div>
                  </div>
                </div>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {payments.play.recent.slice(0, 12).map((p) => (
                    <li key={p.id} style={{ fontSize: 11, padding: '6px 8px', borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
                      <div style={S.row}>
                        <b style={{ color: '#ffe9a8' }}>{p.product_id}</b>
                        <span style={{ color: '#a99cd0' }}>{fmtDate(p.created_at)}</span>
                      </div>
                      <div style={{ color: '#cfc4ea' }}>
                        {p.nickname ?? '-'} · {p.points_added ? `+${fmtNum(p.points_added)}P` : p.premium_type ?? '-'}
                        {p.priceKrw ? ` · ₩${fmtNum(p.priceKrw)}` : ''}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section style={S.card} data-admin="payments-pi">
            <h2 style={S.h2}>🟡 Pi 결제 <span style={{ ...S.small, fontWeight: 600 }}>(메인넷 완료만 · pi_payments)</span></h2>
            {!payments.pi.tableReady ? (
              <p style={{ ...S.small, margin: 0 }}>아직 Pi 결제 기록을 읽지 못했어요(테이블 준비 중).</p>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                  <div style={{ flex: 1, padding: '8px 10px', borderRadius: 12, background: 'rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: 10, color: '#b9add6', fontWeight: 700 }}>완료 건수 (메인넷)</div>
                    <div data-admin-kpi="pi-completed-count" style={{ ...S.big, fontSize: 17 }}>{fmtNum(payments.pi.completed)}건</div>
                  </div>
                  <div style={{ flex: 1, padding: '8px 10px', borderRadius: 12, background: 'rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: 10, color: '#b9add6', fontWeight: 700 }}>완료 금액 (메인넷)</div>
                    <div data-admin-kpi="pi-completed-pi" style={{ ...S.big, fontSize: 17 }}>π {payments.pi.completedPi}</div>
                  </div>
                </div>
                {payments.pi.byKind.length > 0 && (
                  <p style={{ ...S.small, margin: '0 0 6px' }} data-admin="pi-bykind">
                    {payments.pi.byKind.map((k) => `${k.kind} ${fmtNum(k.count)}건(π ${k.pi})`).join(' · ')}
                  </p>
                )}
                {payments.pi.recent.length === 0 ? (
                  <p style={{ ...S.small, margin: 0 }}>아직 메인넷에서 완료된 Pi 결제가 없어요.</p>
                ) : (
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {payments.pi.recent.slice(0, 20).map((p) => (
                      <li key={p.identifier} data-pi-payment="completed" style={{ ...S.row, fontSize: 11, color: '#cfc4ea' }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.nickname ?? '-'} · {p.product_id ?? '-'}
                          <span style={{ marginLeft: 5, fontSize: 9, fontWeight: 800, color: '#9fe3b0' }}>완료</span>
                        </span>
                        <span style={{ color: '#a99cd0', whiteSpace: 'nowrap' }}>
                          {p.amount ?? 0}π · {fmtDate(p.completed_at ?? p.created_at)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <p style={{ ...S.small, margin: '8px 0 0' }} data-admin="pi-excluded">
                  미완료·취소(메인넷 approved/cancelled) {fmtNum(payments.pi.excluded.mainnetIncomplete)}건 · 테스트넷 {fmtNum(payments.pi.excluded.testnet)}건 — 합계 및 목록에서 제외됨
                  {payments.pi.excluded.other > 0 ? ` · 기타 ${fmtNum(payments.pi.excluded.other)}건 제외` : ''}
                  {payments.pi.truncated ? ' · 너무 많아 앞 5,000건만 집계' : ''}
                </p>
              </>
            )}
            <p style={{ ...S.small, margin: '8px 0 0' }}>{payments.note}</p>
          </section>
        </>
      )}

      {/* ── 커뮤니티·신고 탭 ──────────────────────────────────── */}
      {tab === 'community' && community && (
        <>
          <section style={S.card} data-admin="community-counts">
            <h2 style={S.h2}>💬 Play 커뮤니티 &amp; 신고 관리</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
              {([
                ['게시글', community.counts.posts],
                ['숨김', community.counts.hiddenPosts],
                ['신고', community.counts.reports],
                ['미처리', community.counts.openReports],
              ] as const).map(([label, value]) => (
                <div key={label} style={{ textAlign: 'center', padding: '7px 2px', borderRadius: 12, background: 'rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: 10, color: '#b9add6', fontWeight: 700 }}>{label}</div>
                  <div style={{ ...S.big, fontSize: 15 }}>{fmtNum(value)}</div>
                </div>
              ))}
            </div>
            <p style={{ ...S.small, margin: '6px 0 0' }}>Play 전용 커뮤니티(play_community_*)만 다룹니다 — Pi 본진 글은 0건.</p>
          </section>

          <section style={S.card} data-admin="community-reports">
            <h2 style={S.h2}>🚨 신고 내역 ({community.reports.length})</h2>
            {community.reports.length === 0 ? (
              <p style={{ ...S.small, margin: 0 }}>아직 접수된 신고가 없어요.</p>
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {community.reports.map((r) => (
                  <li key={r.id} data-report-id={r.id} style={{ fontSize: 11, padding: '7px 9px', borderRadius: 11, background: 'rgba(255,255,255,0.04)', border: r.resolved ? '1px solid rgba(120,220,150,0.35)' : '1px solid rgba(255,150,120,0.35)' }}>
                    <div style={S.row}>
                      <b style={{ color: r.resolved ? '#9fe3b0' : '#ffb9a3' }}>
                        {REASON_LABEL[r.reason] ?? r.reason} · {r.target_type === 'post' ? '게시글' : '댓글'}
                      </b>
                      <span style={{ color: '#a99cd0' }}>{fmtDate(r.created_at)}</span>
                    </div>
                    <div style={{ color: '#cfc4ea', fontWeight: 700 }}>작성자: {r.author || '-'}</div>
                    <div style={{ color: '#b9add6', overflowWrap: 'anywhere' }}>{r.content_preview || '(내용 없음)'}</div>
                    <div style={{ ...S.row, marginTop: 4 }}>
                      <span style={{ color: '#8f83b8', fontSize: 10 }}>{r.resolved ? '처리됨' : '미처리'} · {r.id.slice(0, 8)}</span>
                      <button
                        type="button"
                        data-admin-action={r.resolved ? 'unresolve-report' : 'resolve-report'}
                        onClick={() => void communityAction({ action: r.resolved ? 'unresolve-report' : 'resolve-report', id: r.id })}
                        style={btnMini}
                      >
                        {r.resolved ? '되돌리기' : '처리 완료'}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section style={S.card} data-admin="community-posts">
            <h2 style={S.h2}>📝 Play 게시글 ({community.posts.length})</h2>
            {community.posts.length === 0 ? (
              <p style={{ ...S.small, margin: 0 }}>아직 Play 커뮤니티에 올라온 글이 없어요.</p>
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {community.posts.map((p) => (
                  <li key={p.id} data-post-id={p.id} style={{ fontSize: 11, padding: '7px 9px', borderRadius: 11, background: 'rgba(255,255,255,0.04)', border: p.is_hidden ? '1px solid rgba(255,150,120,0.4)' : '1px solid rgba(212,175,55,0.2)' }}>
                    <div style={S.row}>
                      <b style={{ color: '#ffe9a8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</b>
                      <span style={{ color: '#a99cd0', whiteSpace: 'nowrap' }}>{fmtDate(p.created_at)}</span>
                    </div>
                    <div style={{ color: '#cfc4ea' }}>{p.author} · ♥ {p.likes} · 💬 {p.comments_count} {p.is_hidden ? '· 🙈 숨김' : ''}</div>
                    <div style={{ color: '#b9add6', overflowWrap: 'anywhere', maxHeight: 46, overflow: 'hidden' }}>{p.content}</div>
                    <div style={{ display: 'flex', gap: 5, marginTop: 5, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        data-admin-action="toggle-hide"
                        onClick={() =>
                          void communityAction(
                            { action: p.is_hidden ? 'unhide' : 'hide', targetType: 'post', id: p.id },
                            p.is_hidden ? '이 글의 숨김을 해제할까요?' : '이 글을 숨김 처리할까요?'
                          )
                        }
                        style={btnMini}
                      >
                        {p.is_hidden ? '복원' : '숨김'}
                      </button>
                      <button
                        type="button"
                        data-admin-action="delete-post"
                        onClick={() =>
                          void communityAction({ action: 'delete', targetType: 'post', id: p.id }, '이 글을 완전히 삭제할까요? 되돌릴 수 없어요.')
                        }
                        style={{ ...btnMini, color: '#ffb3b3', borderColor: 'rgba(255,120,120,0.6)' }}
                      >
                        삭제
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {/* ── 포인트 지급 탭 ────────────────────────────────────── */}
      {tab === 'grant' && (
        <section style={S.card} data-admin="grant">
          <h2 style={S.h2}>🎁 테스트/CS 포인트 지급</h2>
          <p style={{ ...S.small, margin: '0 0 10px' }}>
            Play 닉네임에 소량 포인트를 지급합니다. 지급 전 닉네임·금액을 꼭 확인하고, 확인 모달에서 최종 승인해 주세요.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={S.label}>닉네임</label>
            <input
              data-admin="grant-nickname"
              value={grantNick}
              onChange={(e) => setGrantNick(e.target.value)}
              placeholder="예: 대질주1"
              style={inputStyle}
            />
            <label style={S.label}>포인트</label>
            <input
              data-admin="grant-amount"
              type="number"
              inputMode="numeric"
              value={grantAmount}
              onChange={(e) => setGrantAmount(e.target.value)}
              style={inputStyle}
            />
            <label style={S.label}>사유</label>
            <input
              data-admin="grant-reason"
              value={grantReason}
              onChange={(e) => setGrantReason(e.target.value)}
              style={inputStyle}
            />
            <button
              type="button"
              data-admin="grant-open-confirm"
              disabled={!grantNick.trim() || !(Number(grantAmount) > 0)}
              onClick={() => setGrantConfirm(true)}
              style={{
                marginTop: 4,
                height: 46,
                borderRadius: 14,
                border: '1px solid rgba(255,255,255,0.55)',
                background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
                color: '#33230a',
                fontSize: 14.5,
                fontWeight: 900,
                cursor: 'pointer',
                opacity: !grantNick.trim() || !(Number(grantAmount) > 0) ? 0.55 : 1,
              }}
            >
              지급 확인 열기
            </button>
            {grantResult && (
              <p data-admin="grant-result" style={{ margin: 0, fontSize: 12, fontWeight: 800, color: '#9fe3b0', textAlign: 'center' }}>
                {grantResult}
              </p>
            )}
          </div>
        </section>
      )}

      {grantConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(2,4,16,0.78)',
            padding: 16,
          }}
        >
          <div style={{ maxWidth: 330, ...S.card, marginBottom: 0, padding: 16 }}>
            <h3 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 900, color: GOLD }}>포인트 지급 확인</h3>
            <p style={{ margin: '0 0 12px', fontSize: 13, lineHeight: 1.55, color: '#f3ecff' }}>
              <b style={{ color: '#ffe9a8' }}>{grantNick.trim()}</b> 님에게{' '}
              <b style={{ color: '#ffe9a8' }}>+{fmtNum(Number(grantAmount))}P</b> 를 지급할까요?
              <br />
              <span style={{ ...S.small }}>사유: {grantReason.trim() || '테스트/CS 포인트 지급'}</span>
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" data-admin="grant-cancel" onClick={() => setGrantConfirm(false)} style={{ ...btnMini, flex: 1, height: 42 }}>
                취소
              </button>
              <button
                type="button"
                data-admin="grant-confirm"
                disabled={grantBusy}
                onClick={() => void submitGrant()}
                style={{
                  flex: 1,
                  height: 42,
                  borderRadius: 12,
                  border: '1px solid rgba(255,255,255,0.55)',
                  background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
                  color: '#33230a',
                  fontSize: 13.5,
                  fontWeight: 900,
                  cursor: 'pointer',
                }}
              >
                {grantBusy ? '지급 중…' : '지급하기'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

const btnMini: React.CSSProperties = {
  height: 28,
  padding: '0 10px',
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 800,
  color: GOLD,
  background: 'rgba(28,14,58,0.85)',
  border: `1px solid ${GOLD_SOFT}`,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 44,
  boxSizing: 'border-box',
  borderRadius: 12,
  padding: '0 12px',
  fontSize: 14,
  color: '#fff6dc',
  background: 'rgba(10,14,40,0.85)',
  border: `1.3px solid ${GOLD_SOFT}`,
  outline: 'none',
}
