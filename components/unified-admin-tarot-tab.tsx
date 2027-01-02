'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  CommunityCommentRow,
  CommunityPostRow,
  TarotAdsTab,
  TarotCommunityTab,
  TarotPaymentsTab,
  TarotPointTypeRow,
  TarotUserDetail,
  TarotUserProfile,
  TarotVisitsTab,
} from '@/lib/unified-admin-detail'
import {
  Modal,
  Toast,
  fmt,
  fmtPi,
  fmtSigned,
  kstDate,
  kstDateTime,
  kstFullDateTime,
  kstTime,
  mdLabel,
  useToast,
} from '@/components/unified-admin-ui'

type SubTab = 'visits' | 'ads' | 'community' | 'grant'

const SUB_TABS: { key: SubTab; label: string }[] = [
  { key: 'visits', label: '방문' },
  { key: 'ads', label: '광고·결제' },
  { key: 'community', label: '커뮤니티' },
  { key: 'grant', label: '포인트 지급' },
]

const SOURCE_ROWS: { key: keyof TarotVisitsTab['bySource']; label: string; sub?: boolean }[] = [
  { key: 'play', label: 'Play 앱' },
  { key: '7161', label: '7161 (8위)' },
  { key: '2286', label: '2286 (메인넷)' },
  { key: 'web', label: '일반 웹' },
  { key: '2286_popup', label: '└ 2286 팝업', sub: true },
  { key: '2286_direct', label: '└ 2286 직접', sub: true },
]

type CommunityModal =
  | {
      action: 'hide' | 'unhide'
      targetType: 'post' | 'comment'
      id: string
      postId: string
      author: string
      text: string
    }
  | null

export default function UnifiedAdminTarotTab({
  refreshKey,
  onUnauthorized,
  onBusy,
}: {
  refreshKey: number
  onUnauthorized: () => void
  onBusy?: (busy: boolean) => void
}) {
  const [sub, setSub] = useState<SubTab>('visits')
  const { toast, showToast } = useToast()

  const getJson = useCallback(
    async (url: string, fresh = false): Promise<Record<string, unknown>> => {
      const target = fresh ? (url.includes('?') ? `${url}&fresh=1` : `${url}?fresh=1`) : url
      const res = await fetch(target, { cache: 'no-store' })
      if (res.status === 401) {
        onUnauthorized()
        throw new Error('unauthorized')
      }
      const json: unknown = await res.json().catch(() => null)
      const rec = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null
      if (!res.ok || !rec || rec.ok !== true) {
        throw new Error(typeof rec?.error === 'string' ? rec.error : `HTTP ${res.status}`)
      }
      return rec
    },
    [onUnauthorized]
  )

  /* ─────────────────────────── 방문 (visits) ─────────────────────────── */
  const [visits, setVisits] = useState<TarotVisitsTab | null>(null)
  const [visitsErr, setVisitsErr] = useState<string | null>(null)
  const [visitsLoading, setVisitsLoading] = useState(false)
  const [selDay, setSelDay] = useState<string | null>(null)
  /** 새로고침 버튼(refreshKey 증가)으로 인한 로드일 때만 캐시를 건너뛴다 (fresh=1) */
  const freshRef = useRef(refreshKey)

  useEffect(() => {
    if (sub !== 'visits') return
    let cancelled = false
    const fresh = refreshKey !== freshRef.current
    if (fresh) freshRef.current = refreshKey
    setVisitsLoading(true)
    setVisitsErr(null)
    onBusy?.(true)
    void (async () => {
      try {
        const d = (await getJson('/api/admin/all/tarot/visits', fresh)) as unknown as TarotVisitsTab
        if (!cancelled) setVisits(d)
      } catch (e) {
        if (!cancelled && (e as Error).message !== 'unauthorized') {
          setVisitsErr('방문 통계를 불러오지 못했습니다.')
        }
      } finally {
        if (!cancelled) setVisitsLoading(false)
        onBusy?.(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [sub, refreshKey, getJson, onBusy])

  const maxSeries = useMemo(() => {
    if (!visits) return 1
    return Math.max(1, ...visits.series.map((d) => d.total))
  }, [visits])

  const selectedPoint = useMemo(() => {
    if (!visits || visits.series.length === 0) return null
    return visits.series.find((d) => d.date === selDay) ?? visits.series[visits.series.length - 1]
  }, [visits, selDay])

  /* ─────────────────────── 광고·결제 (ads · payments) ─────────────────────── */
  const [ads, setAds] = useState<TarotAdsTab | null>(null)
  const [pay, setPay] = useState<TarotPaymentsTab | null>(null)
  const [adsErr, setAdsErr] = useState<string | null>(null)
  const [payErr, setPayErr] = useState<string | null>(null)
  const [adsLoading, setAdsLoading] = useState(false)

  useEffect(() => {
    if (sub !== 'ads') return
    let cancelled = false
    const fresh = refreshKey !== freshRef.current
    if (fresh) freshRef.current = refreshKey
    setAdsLoading(true)
    setAdsErr(null)
    setPayErr(null)
    onBusy?.(true)
    void (async () => {
      const [adsRes, payRes] = await Promise.allSettled([
        getJson('/api/admin/all/tarot/ads', fresh),
        getJson('/api/admin/all/tarot/payments'),
      ])
      if (cancelled) return
      if (adsRes.status === 'fulfilled') {
        setAds(adsRes.value as unknown as TarotAdsTab)
      } else if ((adsRes.reason as Error).message !== 'unauthorized') {
        setAdsErr('광고·포인트 통계를 불러오지 못했습니다.')
      }
      if (payRes.status === 'fulfilled') {
        setPay(payRes.value as unknown as TarotPaymentsTab)
      } else if ((payRes.reason as Error).message !== 'unauthorized') {
        setPayErr('Pi 결제 기록을 불러오지 못했습니다.')
      }
      setAdsLoading(false)
      onBusy?.(false)
    })()
    return () => {
      cancelled = true
    }
  }, [sub, refreshKey, getJson, onBusy])

  /* ─────────────────────────── 커뮤니티 ─────────────────────────── */
  const [commFilter, setCommFilter] = useState<'all' | 'visible' | 'hidden'>('all')
  const [commQ, setCommQ] = useState('')
  const [commQApplied, setCommQApplied] = useState('')
  const [comm, setComm] = useState<TarotCommunityTab | null>(null)
  const [commErr, setCommErr] = useState<string | null>(null)
  const [commLoading, setCommLoading] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [comments, setComments] = useState<Record<string, CommunityCommentRow[]>>({})
  const [commentsLoading, setCommentsLoading] = useState<Record<string, boolean>>({})
  const [commModal, setCommModal] = useState<CommunityModal>(null)
  const [commActing, setCommActing] = useState(false)

  const fetchCommunity = useCallback(
    async (filter: 'all' | 'visible' | 'hidden', q: string): Promise<TarotCommunityTab | null> => {
      const params = new URLSearchParams()
      params.set('filter', filter)
      if (q) params.set('q', q)
      const d = (await getJson(`/api/admin/all/tarot/community?${params.toString()}`)) as unknown as TarotCommunityTab
      return d
    },
    [getJson]
  )

  useEffect(() => {
    if (sub !== 'community') return
    let cancelled = false
    setCommLoading(true)
    setCommErr(null)
    onBusy?.(true)
    void (async () => {
      try {
        const d = await fetchCommunity(commFilter, commQApplied)
        if (!cancelled && d) setComm(d)
      } catch (e) {
        if (!cancelled && (e as Error).message !== 'unauthorized') {
          setCommErr('커뮤니티 글을 불러오지 못했습니다.')
        }
      } finally {
        if (!cancelled) setCommLoading(false)
        onBusy?.(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [sub, refreshKey, commFilter, commQApplied, fetchCommunity, onBusy])

  const reloadCommunity = useCallback(async () => {
    try {
      const d = await fetchCommunity(commFilter, commQApplied)
      if (d) setComm(d)
    } catch {
      /* 목록 갱신 실패는 토스트로 알리지 않고 다음 새로고침에 맡긴다 */
    }
  }, [fetchCommunity, commFilter, commQApplied])

  const reloadComments = useCallback(
    async (postId: string) => {
      try {
        const d = (await getJson(
          `/api/admin/all/tarot/community?postId=${encodeURIComponent(postId)}`
        )) as unknown as { comments: CommunityCommentRow[] }
        setComments((prev) => ({ ...prev, [postId]: d.comments }))
      } catch {
        /* 무시 */
      }
    },
    [getJson]
  )

  const toggleComments = async (post: CommunityPostRow) => {
    const id = post.id
    const isOpen = Boolean(expanded[id])
    setExpanded((prev) => ({ ...prev, [id]: !isOpen }))
    if (!isOpen && !comments[id]) {
      setCommentsLoading((prev) => ({ ...prev, [id]: true }))
      await reloadComments(id)
      setCommentsLoading((prev) => ({ ...prev, [id]: false }))
    }
  }

  const runCommunityAction = async () => {
    if (!commModal || commActing) return
    setCommActing(true)
    try {
      const res = await fetch('/api/admin/all/tarot/community', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: commModal.action,
          targetType: commModal.targetType,
          id: commModal.id,
        }),
      })
      if (res.status === 401) {
        onUnauthorized()
        return
      }
      const json: unknown = await res.json().catch(() => null)
      const rec = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null
      if (!res.ok || !rec || rec.ok !== true) {
        showToast(commModal.action === 'hide' ? '숨김 처리에 실패했어요.' : '숨김 해제에 실패했어요.')
        return
      }
      const wasHide = commModal.action === 'hide'
      const isPost = commModal.targetType === 'post'
      showToast(
        wasHide
          ? isPost
            ? '글을 숨김 처리했어요.'
            : '댓글을 숨김 처리했어요.'
          : isPost
            ? '글 숨김을 해제했어요.'
            : '댓글 숨김을 해제했어요.'
      )
      const parentPostId = commModal.postId
      setCommModal(null)
      await reloadCommunity()
      if (parentPostId) await reloadComments(parentPostId)
    } catch {
      showToast('네트워크 오류로 처리하지 못했어요.')
    } finally {
      setCommActing(false)
    }
  }

  /* ─────────────────────────── 포인트 지급 ─────────────────────────── */
  const [gq, setGq] = useState('')
  const [gResults, setGResults] = useState<TarotUserProfile[] | null>(null)
  const [gSearching, setGSearching] = useState(false)
  const [gErr, setGErr] = useState<string | null>(null)
  const [gSelected, setGSelected] = useState<TarotUserProfile | null>(null)
  const [gDetail, setGDetail] = useState<TarotUserDetail | null>(null)
  const [gDetailLoading, setGDetailLoading] = useState(false)
  const [gAmount, setGAmount] = useState('100')
  const [gReason, setGReason] = useState('CS/테스트 포인트 지급')
  const [gConfirm, setGConfirm] = useState(false)
  const [gBusy, setGBusy] = useState(false)
  const [gResult, setGResult] = useState<{ ok: boolean; text: string } | null>(null)

  const loadUserDetail = useCallback(
    async (nickname: string) => {
      setGDetailLoading(true)
      setGErr(null)
      try {
        const d = (await getJson(
          `/api/admin/all/tarot/user?nickname=${encodeURIComponent(nickname)}`
        )) as unknown as TarotUserDetail
        setGDetail(d)
        return d
      } catch (e) {
        if ((e as Error).message !== 'unauthorized') setGErr('사용자 상세를 불러오지 못했습니다.')
        return null
      } finally {
        setGDetailLoading(false)
      }
    },
    [getJson]
  )

  const selectUser = useCallback(
    async (u: TarotUserProfile) => {
      setGSelected(u)
      setGDetail(null)
      setGResult(null)
      await loadUserDetail(u.nickname)
    },
    [loadUserDetail]
  )

  const searchUsers = async () => {
    const q = gq.trim()
    if (!q || gSearching) return
    setGSearching(true)
    setGErr(null)
    setGResults(null)
    setGSelected(null)
    setGDetail(null)
    setGResult(null)
    try {
      const d = (await getJson(`/api/admin/all/tarot/user?q=${encodeURIComponent(q)}`)) as unknown as {
        results: TarotUserProfile[]
      }
      setGResults(d.results)
      if (d.results.length === 1) await selectUser(d.results[0])
    } catch (e) {
      if ((e as Error).message !== 'unauthorized') setGErr('사용자를 조회하지 못했습니다.')
    } finally {
      setGSearching(false)
    }
  }

  const amountNum = Math.floor(Number(gAmount))
  const amountValid = Number.isFinite(amountNum) && amountNum >= 1 && amountNum <= 100000

  const submitGrant = async () => {
    if (!gDetail || gBusy) return
    const nickname = gDetail.profile.nickname
    setGBusy(true)
    try {
      const res = await fetch('/api/admin/all/tarot/grant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ nickname, amount: amountNum, reason: gReason.trim() }),
      })
      if (res.status === 401) {
        onUnauthorized()
        return
      }
      const json: unknown = await res.json().catch(() => null)
      const rec = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null
      if (!res.ok || !rec || rec.ok !== true) {
        const code = typeof rec?.error === 'string' ? rec.error : ''
        const msg =
          code === 'profile_not_found'
            ? '대상 프로필을 찾을 수 없습니다.'
            : code === 'amount_must_be_1_100000'
              ? '포인트는 1~100,000 P 사이의 양수만 가능합니다.'
              : '지급에 실패했습니다.'
        setGResult({ ok: false, text: `실패: ${msg}` })
        setGConfirm(false)
        return
      }
      const amount = Number(rec.amount) || amountNum
      const before = Number(rec.balanceBefore) || 0
      const after = Number(rec.balanceAfter) || 0
      setGConfirm(false)
      const fresh = await loadUserDetail(nickname)
      if (fresh) setGSelected(fresh.profile)
      setGResult({
        ok: true,
        text: `${String(rec.targetNickname ?? nickname)} 님에게 +${fmt(amount)}P 지급 완료 (${fmt(before)}P → ${fmt(after)}P)`,
      })
      showToast('포인트를 지급했어요.')
    } catch {
      setGResult({ ok: false, text: '네트워크 오류로 지급하지 못했어요.' })
      setGConfirm(false)
    } finally {
      setGBusy(false)
    }
  }

  /* ───────────────────────────────── 렌더 ───────────────────────────────── */

  return (
    <div className="uaTabWrap" data-admin-tab="tarot">
      <div className="uaSubTabs" role="tablist" aria-label="타로 하위 탭">
        {SUB_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={sub === t.key}
            className={`uaPill${sub === t.key ? ' on' : ''}`}
            data-admin-subtab={t.key}
            onClick={() => setSub(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ───────────── 방문 ───────────── */}
      {sub === 'visits' ? (
        visits ? (
          <>
            <p className="uaGenLine">최종 갱신 {kstTime(visits.generatedAt)} KST · 오늘 {visits.today} (KST)</p>
            <section className="uaSec" data-admin="tarot-visits-totals">
              <div className="uaSecHead">
                <h2>👥 방문자 현황</h2>
                <small>visit_logs · 고유 방문자(KST)</small>
              </div>
              <div className="uaGrid5">
                {(
                  [
                    ['오늘', visits.visitLogs.daily],
                    ['전일', visits.visitLogs.yesterday],
                    ['주간', visits.visitLogs.weekly],
                    ['월간', visits.visitLogs.monthly],
                    ['누적', visits.visitLogs.total],
                  ] as const
                ).map(([label, value]) => (
                  <div
                    key={label}
                    className="uaStat"
                    data-admin={`tarot-visit-${label}`}
                    style={
                      label === '전일'
                        ? { background: 'rgba(251,191,36,.10)', borderColor: 'rgba(251,191,36,.35)' }
                        : undefined
                    }
                  >
                    <span>{label}</span>
                    <b style={{ fontSize: 'clamp(13px, 3.9vw, 17px)', whiteSpace: 'nowrap' }}>{fmt(value)}</b>
                  </div>
                ))}
              </div>
              <p className="uaSub2">visit_logs 기준 고유 방문자(사이트 전체 합산 · Pi 본진 + Play + 웹).</p>
            </section>

            <section className="uaSec" data-admin="tarot-visits-sources">
              <div className="uaSecHead">
                <h2>📡 채널별 유입</h2>
                <small>고유 방문자 · visit_source_logs</small>
              </div>
              <div className="uaTableWrap">
              <table className="uaTable tight">
                <thead>
                  <tr>
                    <th>채널</th>
                    <th>오늘</th>
                    <th>전일</th>
                    <th>주간</th>
                    <th>월간</th>
                    <th>누적</th>
                  </tr>
                </thead>
                <tbody>
                  {SOURCE_ROWS.map((row) => {
                    const s = visits.bySource[row.key]
                    return (
                      <tr key={row.key} data-admin={`tarot-source-${row.key}`}>
                        <td style={row.sub ? { color: '#7d8aa3', paddingLeft: 8 } : { fontWeight: 800 }}>
                          {row.label}
                        </td>
                        <td className={row.key === 'play' ? 'hl' : undefined}>{fmt(s?.daily)}</td>
                        <td>{fmt(s?.yesterday)}</td>
                        <td>{fmt(s?.weekly)}</td>
                        <td>{fmt(s?.monthly)}</td>
                        <td>{fmt(s?.total)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              </div>
              {visits.firstPlayDate ? (
                <p className="uaSub2">
                  Play 채널은 <b>{visits.firstPlayDate}</b> 부터 기록됩니다. (이전 Play 방문은 visit_logs 합계에만 포함)
                </p>
              ) : null}
              {visits.sourceTableError ? (
                <p className="uaSub2" style={{ color: '#fca5a5' }}>
                  채널 로그 조회 오류: {visits.sourceTableError}
                </p>
              ) : null}
            </section>

            <section className="uaSec" data-admin="tarot-visits-series">
              <div className="uaSecHead">
                <h2>📈 최근 {visits.seriesDays}일 추이</h2>
                <small>막대 눌러 날짜 선택 · 보라=Play</small>
              </div>
              <div className="uaChart" role="group" aria-label="최근 14일 방문 추이">
                {visits.series.map((d) => {
                  const isSel = selectedPoint?.date === d.date
                  const h = Math.max(2, Math.round((d.total / maxSeries) * 96))
                  const playPct = d.total > 0 ? Math.round((d.play / d.total) * 100) : 0
                  return (
                    <button
                      key={d.date}
                      type="button"
                      className={`uaChartCol${isSel ? ' on' : ''}`}
                      data-admin-day={d.date}
                      aria-pressed={isSel}
                      aria-label={`${d.date} 전체 ${d.total} · Play ${d.play}`}
                      onClick={() => setSelDay(d.date)}
                    >
                      <span className="uaChartBars" style={{ alignItems: 'flex-end' }}>
                        <i
                          className={isSel ? 'goldSel' : 'gold'}
                          style={{ height: h, position: 'relative', overflow: 'hidden', maxWidth: '100%' }}
                        >
                          <span
                            style={{
                              position: 'absolute',
                              left: 0,
                              right: 0,
                              bottom: 0,
                              height: `${playPct}%`,
                              background: isSel ? '#b79cff' : '#8b5cf6',
                              display: 'block',
                            }}
                          />
                        </i>
                      </span>
                      <span className="uaChartLab">{d.date.slice(8)}</span>
                    </button>
                  )
                })}
              </div>
              <div className="uaLegend">
                <span>
                  <i style={{ background: '#d4af37' }} />
                  전체
                </span>
                <span>
                  <i style={{ background: '#8b5cf6' }} />
                  Play
                </span>
                {selectedPoint ? (
                  <span data-admin="tarot-visit-selected" style={{ marginLeft: 'auto', color: '#ffe9a8', fontWeight: 700 }}>
                    {mdLabel(selectedPoint.date)}
                    {selectedPoint.date === visits.today ? ' (오늘)' : ''} · 전체 {fmt(selectedPoint.total)} · Play{' '}
                    {fmt(selectedPoint.play)}
                  </span>
                ) : null}
              </div>
              <div className="uaTableWrap">
              <table className="uaTable tight" style={{ marginTop: 10 }}>
                <thead>
                  <tr>
                    <th>날짜</th>
                    <th>총합</th>
                    <th>Play</th>
                    <th>7161</th>
                    <th>2286</th>
                    <th>웹</th>
                  </tr>
                </thead>
                <tbody>
                  {[...visits.series].reverse().map((d) => (
                    <tr key={d.date}>
                      <td>{d.date.slice(5)}</td>
                      <td className="hl">{fmt(d.total)}</td>
                      <td>{fmt(d.play)}</td>
                      <td>{fmt(d['7161'])}</td>
                      <td>{fmt(d['2286'])}</td>
                      <td>{fmt(d.web)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </section>

            <section className="uaSec" data-admin="tarot-visits-countries">
              <div className="uaSecHead">
                <h2>🌍 국가별 유입</h2>
                <small>누적 {fmt(visits.countries.total)}명 · TOP {visits.countries.rows.length}</small>
              </div>
              {visits.countries.rows.length === 0 ? (
                <p className="uaSub2">집계할 국가 데이터가 아직 없습니다.</p>
              ) : (
                <ul className="uaRankList">
                  {visits.countries.rows.map((c) => {
                    const max = Math.max(1, ...visits.countries.rows.map((x) => x.count))
                    return (
                      <li key={c.key}>
                        <div className="uaRankTop">
                          <span className="uaRankName">
                            {c.flag ? `${c.flag} ` : ''}
                            {c.name}
                          </span>
                          <span className="uaRankVal">{fmt(c.count)}</span>
                          <span className="uaRankPct">{c.pct}%</span>
                        </div>
                        <div className="uaRankBar">
                          <i style={{ width: `${Math.max(2, Math.round((c.count / max) * 100))}%` }} />
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>

            <section className="uaSec" data-admin="tarot-visits-languages">
              <div className="uaSecHead">
                <h2>🗣 언어별 유입</h2>
                <small>누적 {fmt(visits.languages.total)}명 · TOP {visits.languages.rows.length}</small>
              </div>
              {visits.languages.rows.length === 0 ? (
                <p className="uaSub2">집계할 언어 데이터가 아직 없습니다.</p>
              ) : (
                <ul className="uaRankList">
                  {visits.languages.rows.map((c) => {
                    const max = Math.max(1, ...visits.languages.rows.map((x) => x.count))
                    return (
                      <li key={c.key}>
                        <div className="uaRankTop">
                          <span className="uaRankName">{c.name}</span>
                          <span className="uaRankVal">{fmt(c.count)}</span>
                          <span className="uaRankPct">{c.pct}%</span>
                        </div>
                        <div className="uaRankBar">
                          <i style={{ width: `${Math.max(2, Math.round((c.count / max) * 100))}%` }} />
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
              <p className="uaSub2">{visits.note}</p>
            </section>
          </>
        ) : visitsErr ? (
          <section className="uaSec">
            <p className="uaErr">{visitsErr}</p>
          </section>
        ) : (
          <section className="uaSec uaCenter">
            <span className="uaSpin" aria-hidden="true" />
            <p className="uaMuted">방문 통계를 불러오는 중…</p>
          </section>
        )
      ) : null}

      {/* ───────────── 광고·결제 ───────────── */}
      {sub === 'ads' ? (
        <>
          {adsErr ? (
            <section className="uaSec">
              <p className="uaErr">{adsErr}</p>
            </section>
          ) : null}
          {ads ? (
            <>
              <p className="uaGenLine">최종 갱신 {kstTime(ads.generatedAt)} KST</p>
              <section className="uaSec" data-admin="tarot-ads-points">
                <div className="uaSecHead">
                  <h2>📺 광고 시청 보상</h2>
                  <small>points · ad_reward / ad_shop</small>
                </div>
                <div className="uaGrid2">
                  {(
                    [
                      ['오늘', ads.pointsSummary.todayCount, ads.pointsSummary.todaySum],
                      ['이번 주', ads.pointsSummary.weekCount, ads.pointsSummary.weekSum],
                      ['이번 달', ads.pointsSummary.monthCount, ads.pointsSummary.monthSum],
                      ['누적', ads.pointsSummary.totalCount, ads.pointsSummary.totalSum],
                    ] as const
                  ).map(([label, count, sum]) => (
                    <div key={label} className="uaStat isz" data-admin={`tarot-ads-${label}`}>
                      <span>{label}</span>
                      <b>{fmt(count)}건</b>
                      <em>+{fmt(sum)}P</em>
                    </div>
                  ))}
                </div>
                {ads.pointsError ? (
                  <p className="uaSub2" style={{ color: '#fca5a5' }}>
                    집계 오류: {ads.pointsError}
                  </p>
                ) : null}
                <p className="uaSub2">
                  첫 기록 {kstDateTime(ads.pointsSummary.firstAt)} · 최근 기록{' '}
                  {kstDateTime(ads.pointsSummary.lastAt)}
                </p>
              </section>

              <section className="uaSec" data-admin="tarot-ads-bytype">
                <div className="uaSecHead">
                  <h2>🧾 포인트 유형별 요약</h2>
                  <small>전체 기간 누적 건수 · 합계</small>
                </div>
                {ads.byTypeError ? (
                  <p className="uaSub2" style={{ color: '#fca5a5' }}>
                    유형별 조회 오류: {ads.byTypeError}
                  </p>
                ) : ads.byType.length === 0 ? (
                  <p className="uaSub2">집계된 포인트 유형이 없습니다.</p>
                ) : (
                  <ul className="uaRankList">
                    {ads.byType.map((t: TarotPointTypeRow) => (
                      <li key={t.type} data-admin-type={t.type}>
                        <div className="uaRankTop uaRankTopWide">
                          <span className="uaRankName">{t.label}</span>
                          <span className="uaRankVal">{fmt(t.totalCount)}건</span>
                          <span className="uaRankPct">{fmtSigned(t.totalSum)}P</span>
                        </div>
                        <p className="uaSub2" style={{ marginTop: 2 }}>
                          오늘 {fmt(t.todayCount)}건 · 이번 주 {fmt(t.weekCount)}건 · 이번 달 {fmt(t.monthCount)}건
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="uaSec" data-admin="tarot-ads-events">
                <div className="uaSecHead">
                  <h2>📲 AdMob 광고 완료 이벤트</h2>
                  <small>play_ad_events</small>
                </div>
                {!ads.events.tableReady ? (
                  <p className="uaSub2">이벤트 테이블을 아직 읽지 못했습니다(준비 중).</p>
                ) : (
                  <>
                    <div className="uaGrid4">
                      {(
                        [
                          ['전체', ads.events.total],
                          ['보상형', ads.events.rewarded],
                          ['전면', ads.events.interstitial],
                          ['오늘', ads.events.today],
                        ] as const
                      ).map(([label, value]) => (
                        <div key={label} className="uaStat isz">
                          <span>{label}</span>
                          <b>{fmt(value)}</b>
                        </div>
                      ))}
                    </div>
                    <p className="uaSub2">
                      {ads.events.firstAt
                        ? `${kstFullDateTime(ads.events.firstAt)} 부터 집계됨 (그 이전 광고는 위 points 기록으로만 확인)`
                        : '아직 기록된 이벤트가 없습니다. 이 버전 배포 이후부터 쌓입니다.'}
                    </p>
                    {ads.events.byPlacement.length > 0 ? (
                      <ul className="uaRankList" style={{ marginTop: 8 }}>
                        {ads.events.byPlacement.slice(0, 8).map((p) => (
                          <li key={`${p.adType}:${p.placement}`}>
                            <div className="uaRankTop">
                              <span className="uaRankName">
                                {p.adType === 'rewarded' ? '보상형' : '전면'} · {p.placement}
                              </span>
                              <span className="uaRankVal">{fmt(p.count)}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                )}
              </section>
            </>
          ) : adsLoading ? (
            <section className="uaSec uaCenter">
              <span className="uaSpin" aria-hidden="true" />
              <p className="uaMuted">광고·포인트 통계를 불러오는 중…</p>
            </section>
          ) : null}

          {payErr ? (
            <section className="uaSec">
              <p className="uaErr">{payErr}</p>
            </section>
          ) : null}
          {pay ? (
            <section className="uaSec" data-admin="tarot-payments-pi">
              <div className="uaSecHead">
                <h2>🟡 Pi 완료 결제</h2>
                <small>메인넷 완료만 · pi_payments</small>
              </div>
              <div className="uaGrid3">
                <div className="uaStat isz" data-admin-kpi="tarot-pi-count">
                  <span>메인넷 완료 건수</span>
                  <b>{fmt(pay.pi.completed)}건</b>
                </div>
                <div className="uaStat isz" data-admin-kpi="tarot-pi-pi">
                  <span>메인넷 완료 금액</span>
                  <b>π {fmtPi(pay.pi.completedPi)}</b>
                </div>
                <div className="uaStat isz">
                  <span>참고 · 테스트넷</span>
                  <b>{fmt(pay.pi.excluded.testnet)}건</b>
                  <i>합계 제외</i>
                </div>
              </div>
              {pay.pi.byKind.length > 0 ? (
                <div className="uaKinds" data-admin="tarot-pi-bykind">
                  {pay.pi.byKind.map((k) => (
                    <span key={k.kind} className="uaKind">
                      {k.label} {fmt(k.count)}건 · {fmtPi(k.pi)}π
                    </span>
                  ))}
                </div>
              ) : null}
              {pay.pi.recent.length === 0 ? (
                <p className="uaSub2">아직 메인넷에서 완료된 Pi 결제가 없습니다.</p>
              ) : (
                <ul className="uaRecent" style={{ marginTop: 10 }}>
                  {pay.pi.recent.map((p) => (
                    <li key={p.identifier} data-pi-payment="completed">
                      <span className="uaRecentWhen">{kstDateTime(p.completedAt ?? p.createdAt)}</span>
                      <span className="uaRecentWhat">
                        {p.kindLabel} <em>· {p.nickname ?? '-'}</em>
                      </span>
                      <span className="uaRecentAmt">{fmtPi(p.amount)} π</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="uaSub2" data-admin="tarot-pi-excluded">
                미완료·취소(메인넷 approved/cancelled) {fmt(pay.pi.excluded.mainnetIncomplete)}건 · 테스트넷{' '}
                {fmt(pay.pi.excluded.testnet)}건 — 합계 및 목록에서 제외됨
                {pay.pi.excluded.other > 0 ? ` · 기타 ${fmt(pay.pi.excluded.other)}건 제외` : ''}
                {pay.pi.truncated ? ' · 너무 많아 앞 5,000건만 집계' : ''}
              </p>
              <p className="uaSub2">{pay.note}</p>
            </section>
          ) : adsLoading ? null : null}
        </>
      ) : null}

      {/* ───────────── 커뮤니티 ───────────── */}
      {sub === 'community' ? (
        <>
          <section className="uaSec" data-admin="tarot-community">
            <div className="uaSecHead">
              <h2>💬 커뮤니티 글 관리</h2>
              <small>
                전체 {fmt(comm?.counts.posts ?? 0)} · 숨김 {fmt(comm?.counts.hiddenPosts ?? 0)}
              </small>
            </div>
            <form
              className="uaSearchRow"
              onSubmit={(e) => {
                e.preventDefault()
                setCommQApplied(commQ.trim())
              }}
            >
              <input
                className="uaSearchInput"
                type="search"
                inputMode="search"
                placeholder="작성자 · 제목 · 내용 검색"
                aria-label="커뮤니티 글 검색"
                value={commQ}
                onChange={(e) => setCommQ(e.target.value)}
              />
              <button className="uaSearchBtn" type="submit" disabled={commLoading}>
                검색
              </button>
            </form>
            <div className="uaFilterRow" role="group" aria-label="게시글 필터">
              {(
                [
                  ['all', `전체 ${fmt(comm?.counts.posts ?? 0)}`],
                  ['visible', `노출중 ${fmt(comm?.counts.visiblePosts ?? 0)}`],
                  ['hidden', `숨김 ${fmt(comm?.counts.hiddenPosts ?? 0)}`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`uaFilterBtn${commFilter === key ? ' on' : ''}`}
                  data-admin-filter={key}
                  aria-pressed={commFilter === key}
                  onClick={() => setCommFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
            {commQApplied ? (
              <p className="uaSub2">
                검색어 <b>“{commQApplied}”</b> · 검색 결과 {fmt(comm?.matched ?? 0)}건
                <button
                  type="button"
                  className="uaBtnMini"
                  style={{ marginLeft: 8 }}
                  onClick={() => {
                    setCommQ('')
                    setCommQApplied('')
                  }}
                >
                  검색 지우기
                </button>
              </p>
            ) : null}
            {commErr ? <p className="uaErr">{commErr}</p> : null}
            {commLoading && !comm ? (
              <p className="uaMuted" style={{ marginTop: 10 }}>
                불러오는 중…
              </p>
            ) : null}
            {comm && comm.posts.length === 0 ? (
              <p className="uaSub2">조건에 맞는 게시글이 없습니다.</p>
            ) : null}
            {comm && comm.posts.length > 0 ? (
              <ul className="uaPostList">
                {comm.posts.map((p) => {
                  const isOpen = Boolean(expanded[p.id])
                  const cs = comments[p.id]
                  const cLoading = Boolean(commentsLoading[p.id])
                  return (
                    <li key={p.id} className={`uaPost${p.is_hidden ? ' uaPostHidden' : ''}`} data-post-id={p.id} data-post-hidden={p.is_hidden ? '1' : '0'}>
                      <div className="uaPostTop">
                        <span className="uaPostTitle">{p.title || '(제목 없음)'}</span>
                        <span className="uaPostWhen">{kstDateTime(p.created_at)}</span>
                      </div>
                      <div className="uaPostMeta">
                        <span>✍ {p.author || '-'}</span>
                        {p.category ? <span className="uaTag cat">{p.category}</span> : null}
                        <span>♥ {fmt(p.likes)}</span>
                        <span>💬 {fmt(p.comments_count)}</span>
                        {p.is_hidden ? (
                          <span className="uaTag off">숨김{p.hidden_by ? ` · ${p.hidden_by}` : ''}</span>
                        ) : (
                          <span className="uaTag on">노출중</span>
                        )}
                      </div>
                      {p.preview ? <div className="uaPostPreview">{p.preview}</div> : null}
                      <div className="uaPostActs">
                        {p.is_hidden ? (
                          <button
                            type="button"
                            className="uaBtnMini"
                            data-admin-action="unhide-post"
                            onClick={() =>
                              setCommModal({
                                action: 'unhide',
                                targetType: 'post',
                                id: p.id,
                                postId: p.id,
                                author: p.author,
                                text: p.title,
                              })
                            }
                          >
                            숨김 해제
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="uaBtnMini off"
                            data-admin-action="hide-post"
                            onClick={() =>
                              setCommModal({
                                action: 'hide',
                                targetType: 'post',
                                id: p.id,
                                postId: p.id,
                                author: p.author,
                                text: p.title,
                              })
                            }
                          >
                            글 숨기기
                          </button>
                        )}
                        <button
                          type="button"
                          className="uaBtnMini"
                          data-admin-action="toggle-comments"
                          aria-expanded={isOpen}
                          onClick={() => void toggleComments(p)}
                        >
                          {isOpen ? '댓글 접기' : `댓글 보기 (${fmt(p.comments_count)})`}
                        </button>
                      </div>
                      {isOpen ? (
                        <div className="uaComments" data-admin-comments={p.id}>
                          {cLoading && !cs ? (
                            <p className="uaSub2" style={{ margin: 0 }}>
                              댓글을 불러오는 중…
                            </p>
                          ) : null}
                          {cs && cs.length === 0 ? (
                            <p className="uaSub2" style={{ margin: 0 }}>
                              댓글이 없습니다.
                            </p>
                          ) : null}
                          {cs
                            ? cs.map((c) => (
                                <div
                                  key={c.id}
                                  className={`uaComment${c.is_hidden ? ' uaCommentHidden' : ''}`}
                                  data-comment-id={c.id}
                                >
                                  <div className="uaCommentTop">
                                    <b>{c.author || '-'}</b>
                                    <time>{kstDateTime(c.created_at)}</time>
                                    {c.is_hidden ? (
                                      <span className="uaTag off">숨김{c.hidden_by ? ` · ${c.hidden_by}` : ''}</span>
                                    ) : (
                                      <span className="uaTag on">노출중</span>
                                    )}
                                    {c.is_hidden ? (
                                      <button
                                        type="button"
                                        className="uaBtnMini"
                                        style={{ minHeight: 24, padding: '0 8px', fontSize: 10 }}
                                        data-admin-action="unhide-comment"
                                        onClick={() =>
                                          setCommModal({
                                            action: 'unhide',
                                            targetType: 'comment',
                                            id: c.id,
                                            postId: p.id,
                                            author: c.author,
                                            text: c.content,
                                          })
                                        }
                                      >
                                        해제
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        className="uaBtnMini off"
                                        style={{ minHeight: 24, padding: '0 8px', fontSize: 10 }}
                                        data-admin-action="hide-comment"
                                        onClick={() =>
                                          setCommModal({
                                            action: 'hide',
                                            targetType: 'comment',
                                            id: c.id,
                                            postId: p.id,
                                            author: c.author,
                                            text: c.content,
                                          })
                                        }
                                      >
                                        숨기기
                                      </button>
                                    )}
                                  </div>
                                  <div className="uaCommentBody">{c.content}</div>
                                </div>
                              ))
                            : null}
                        </div>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            ) : null}
            {comm && comm.matched > comm.posts.length ? (
              <p className="uaSub2">
                최신 {fmt(comm.posts.length)}건만 표시합니다 (조건에 맞는 글 {fmt(comm.matched)}건 — 검색으로 좁혀 보세요).
              </p>
            ) : null}
          </section>

          {commModal ? (
            <Modal
              title={
                commModal.action === 'hide'
                  ? commModal.targetType === 'post'
                    ? '이 글을 숨기시겠습니까?'
                    : '이 댓글을 숨기시겠습니까?'
                  : commModal.targetType === 'post'
                    ? '이 글의 숨김을 해제하시겠습니까?'
                    : '이 댓글의 숨김을 해제하시겠습니까?'
              }
              testId={commModal.action === 'hide' ? 'hide-confirm' : 'unhide-confirm'}
              onCancel={() => {
                if (!commActing) setCommModal(null)
              }}
              onConfirm={() => void runCommunityAction()}
              confirmLabel={commModal.action === 'hide' ? '숨기기' : '숨김 해제'}
              busy={commActing}
              danger={commModal.action === 'hide'}
            >
              <p className="uaModalBody">
                <b>{commModal.author || '-'}</b> 님의 {commModal.targetType === 'post' ? '글' : '댓글'}
                <br />
                <span style={{ color: '#9aa7bd' }}>“{commModal.text.slice(0, 120)}”</span>
              </p>
              <p className="uaModalBody" style={{ margin: 0, color: '#9aa7bd', fontSize: 11.5 }}>
                {commModal.action === 'hide'
                  ? '숨긴 내용은 커뮤니티 목록에서 보이지 않게 됩니다. (숨김 해제로 언제든 되돌릴 수 있음 · hidden_by = unified-admin)'
                  : '숨김을 해제하면 커뮤니티 목록에 다시 노출됩니다.'}
              </p>
            </Modal>
          ) : null}
        </>
      ) : null}

      {/* ───────────── 포인트 지급 ───────────── */}
      {sub === 'grant' ? (
        <>
          <section className="uaSec" data-admin="tarot-grant-search">
            <div className="uaSecHead">
              <h2>🔍 사용자 조회</h2>
              <small>닉네임 · Pi username · 추천 코드 · ID</small>
            </div>
            <form
              className="uaSearchRow"
              onSubmit={(e) => {
                e.preventDefault()
                void searchUsers()
              }}
            >
              <input
                className="uaSearchInput"
                type="search"
                inputMode="search"
                placeholder="예: 닉네임 / pi username / 추천 코드 / pi_uid"
                aria-label="사용자 검색"
                value={gq}
                onChange={(e) => setGq(e.target.value)}
              />
              <button className="uaSearchBtn" type="submit" disabled={gSearching || !gq.trim()}>
                {gSearching ? '조회 중…' : '조회'}
              </button>
            </form>
            <p className="uaFieldNote" style={{ marginTop: 6 }}>
              지급 전에 반드시 사용자를 조회해 가입일 · 현재 포인트 · 최근 원장을 확인하세요.
            </p>
            {gErr ? <p className="uaErr">{gErr}</p> : null}
            {gResults && gResults.length === 0 ? <p className="uaSub2">검색 결과가 없습니다.</p> : null}
            {gResults && gResults.length > 0 ? (
              <div className="uaResultList" data-admin="user-results">
                {gResults.map((u) => (
                  <button
                    key={u.nickname}
                    type="button"
                    className={`uaResultItem${gSelected?.nickname === u.nickname ? ' on' : ''}`}
                    data-admin-user={u.nickname}
                    onClick={() => void selectUser(u)}
                  >
                    <span className="uaResultMain">
                      <b>{u.nickname}</b>
                      <span>
                        {u.pi_username ? `@${u.pi_username} · ` : ''}
                        {u.referral_code ?? u.user_code ?? '-'} · 가입 {kstDate(u.created_at)}
                      </span>
                    </span>
                    <span style={{ fontSize: 11, color: '#9aa7bd', whiteSpace: 'nowrap' }}>
                      {gSelected?.nickname === u.nickname ? '선택됨' : '보기'}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          {gDetailLoading ? (
            <section className="uaSec uaCenter">
              <span className="uaSpin" aria-hidden="true" />
              <p className="uaMuted">사용자 상세를 불러오는 중…</p>
            </section>
          ) : null}

          {gDetail ? (
            <section className="uaSec" data-admin="tarot-grant-user">
              <div className="uaSecHead">
                <h2>👤 {gDetail.profile.nickname}</h2>
                <small>{gDetail.profile.is_master ? '마스터' : gDetail.profile.role ?? 'user'}</small>
              </div>
              <div className="uaUserCard">
                <div className="uaUserRow">
                  <span>가입일</span>
                  <b>
                    {gDetail.profile.created_at
                      ? `${kstFullDateTime(gDetail.profile.created_at)} KST`
                      : '기록 없음'}
                  </b>
                </div>
                {gDetail.profile.created_at == null && gDetail.firstLedgerAt ? (
                  <div className="uaUserRow">
                    <span>첫 원장 기록 (참고)</span>
                    <b>{kstFullDateTime(gDetail.firstLedgerAt)} KST</b>
                  </div>
                ) : null}
                <div className="uaUserRow">
                  <span>현재 포인트 (원장 합계)</span>
                  <b className="gold">{fmt(gDetail.balance)} P</b>
                </div>
                <div className="uaUserRow">
                  <span>원장 행 수</span>
                  <b>{fmt(gDetail.ledgerRows)}건</b>
                </div>
                <div className="uaUserRow">
                  <span>프로필 누적(total_points)</span>
                  <b>{fmt(gDetail.profile.total_points)} P</b>
                </div>
                <div className="uaUserRow">
                  <span>Pi username</span>
                  <b>{gDetail.profile.pi_username ?? '-'}</b>
                </div>
                <div className="uaUserRow">
                  <span>추천 코드 / user_code</span>
                  <b>
                    {gDetail.profile.referral_code ?? '-'} / {gDetail.profile.user_code ?? '-'}
                  </b>
                </div>
                <div className="uaUserRow">
                  <span>pi_uid</span>
                  <b style={{ fontSize: 10.5 }}>{gDetail.profile.pi_uid ?? '-'}</b>
                </div>
              </div>

              <div className="uaSecHead" style={{ marginTop: 12, marginBottom: 4 }}>
                <h2 style={{ fontSize: 12.5 }}>📜 최근 포인트 원장</h2>
                <small>최신 {gDetail.ledger.length}건 / 전체 {fmt(gDetail.ledgerRows)}건</small>
              </div>
              {gDetail.ledger.length === 0 ? (
                <p className="uaSub2">원장 기록이 없습니다.</p>
              ) : (
                <ul className="uaLedgerList" data-admin="user-ledger">
                  {gDetail.ledger.map((r) => (
                    <li key={r.id} className="uaLedgerItem">
                      <span className="uaLedgerWhen">{kstDateTime(r.created_at)}</span>
                      <span className="uaLedgerWhat">
                        {r.typeLabel}
                        {r.description ? <em> · {r.description}</em> : null}
                      </span>
                      <span className={`uaLedgerAmt ${r.amount >= 0 ? 'plus' : 'minus'}`}>
                        {fmtSigned(r.amount)}P
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          <section className="uaSec" data-admin="tarot-grant-form">
            <div className="uaSecHead">
              <h2>🎁 포인트 지급</h2>
              <small>Play /admin 과 같은 방식 · master_grant</small>
            </div>
            <div className="uaField">
              <label htmlFor="tgrant-target">대상</label>
              <input
                id="tgrant-target"
                className="uaSearchInput"
                style={{ width: '100%', height: 42 }}
                value={gDetail ? gDetail.profile.nickname : ''}
                placeholder="위에서 사용자를 먼저 조회하세요"
                readOnly
              />
            </div>
            <div className="uaField">
              <label htmlFor="tgrant-amount">포인트 수량</label>
              <input
                id="tgrant-amount"
                className="uaSearchInput"
                style={{ width: '100%', height: 42 }}
                type="number"
                inputMode="numeric"
                min={1}
                max={100000}
                step={1}
                value={gAmount}
                onChange={(e) => setGAmount(e.target.value)}
              />
              <p className="uaFieldNote">
                1 ~ 100,000 P · 양수만 가능합니다. (Play /admin 과 같이 회수·차감은 지원하지 않습니다)
              </p>
            </div>
            <div className="uaField">
              <label htmlFor="tgrant-reason">지급 사유</label>
              <input
                id="tgrant-reason"
                className="uaSearchInput"
                style={{ width: '100%', height: 42 }}
                value={gReason}
                maxLength={160}
                onChange={(e) => setGReason(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="uaBtn"
              style={{ width: '100%', marginTop: 12 }}
              data-admin="tarot-grant-open-confirm"
              disabled={!gDetail || !amountValid}
              onClick={() => setGConfirm(true)}
            >
              지급 확인 열기
            </button>
            {gResult ? (
              <p
                data-admin="tarot-grant-result"
                style={{
                  margin: '10px 0 0',
                  fontSize: 12,
                  fontWeight: 800,
                  textAlign: 'center',
                  color: gResult.ok ? '#6ee7b7' : '#fca5a5',
                  lineHeight: 1.5,
                }}
              >
                {gResult.text}
              </p>
            ) : null}
          </section>

          {gConfirm && gDetail ? (
            <Modal
              title="포인트 지급 확인"
              testId="grant-confirm"
              onCancel={() => {
                if (!gBusy) setGConfirm(false)
              }}
              onConfirm={() => void submitGrant()}
              confirmLabel="최종 지급"
              busy={gBusy}
            >
              <div className="uaModalRow">
                <span>대상</span>
                <b>{gDetail.profile.nickname}</b>
              </div>
              <div className="uaModalRow">
                <span>현재 잔액 (원장)</span>
                <b>{fmt(gDetail.balance)} P</b>
              </div>
              <div className="uaModalRow">
                <span>지급 포인트</span>
                <b className="gold">+{fmt(amountNum)} P</b>
              </div>
              <div className="uaModalRow">
                <span>변경 후 예상 잔액</span>
                <b className="gold">{fmt(gDetail.balance + amountNum)} P</b>
              </div>
              <div className="uaModalRow" style={{ borderBottom: 'none' }}>
                <span>사유</span>
                <b>{gReason.trim() || '통합 관리자 포인트 지급'}</b>
              </div>
            </Modal>
          ) : null}
        </>
      ) : null}

      <Toast text={toast} />
    </div>
  )
}
