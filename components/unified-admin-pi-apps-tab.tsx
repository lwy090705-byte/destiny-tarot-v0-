'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Modal, Toast, fmt, kstFullDateTime, kstTime, useToast } from '@/components/unified-admin-ui'
import { PiAppIcon } from '@/components/pi-apps/pi-app-icon'
import { isShowcaseUuid, parseHttpsUrl } from '@/lib/pi-showcase'

type AppStatus = 'pending' | 'approved' | 'rejected' | 'hidden'

type PiAppRow = {
  id: string
  created_at: string | null
  app_name: string
  tagline: string
  icon_url: string | null
  app_url: string
  status: AppStatus
  is_featured: boolean | null
  featured_until: string | null
  click_count: number | null
  submitter_nickname?: string | null
  reviewed_at?: string | null
  reviewed_by?: string | null
  review_note?: string | null
  persisted?: boolean
}

type FilterKey = 'all' | 'pending' | 'approved' | 'closed'
type ActionKey = 'approve' | 'reject' | 'hide' | 'restore' | 'feature' | 'unfeature' | 'delete'
type LoadState = 'loading' | 'ready' | 'disabled' | 'error'

const STATUS_LABEL: Record<AppStatus, string> = {
  pending: '대기',
  approved: '승인',
  rejected: '거절',
  hidden: '숨김',
}

const STATUS_ORDER: Record<AppStatus, number> = { pending: 0, approved: 1, hidden: 2, rejected: 3 }

const ACTION_DONE: Record<ActionKey, string> = {
  approve: '승인',
  reject: '거절',
  hide: '숨김',
  restore: '복원',
  feature: '대표 지정',
  unfeature: '대표 해제',
  delete: '삭제',
}

/** 아이콘 주소: https:// 절대주소 또는 이 사이트의 `/...` 상대경로만 허용. 그 외(javascript:/data: 등)는 null. */
function safeIconSrc(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null
  const raw = value.trim()
  if (!raw) return null
  if (raw.startsWith('/') && !raw.startsWith('//') && !/[\s"'<>\\]/.test(raw)) return raw
  return parseHttpsUrl(raw)
}

/** 앱 주소: https:// 만 허용(내부망·자격증명·위험 스킴 차단). 그 외는 null → 링크 비활성화. */
function safeAppUrl(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null
  return parseHttpsUrl(value.trim())
}

function actionErrorText(status: number, code: string): string {
  if (code === 'FEATURE_DISABLED') {
    return 'Pi 앱 쇼케이스 스위치(NEXT_PUBLIC_ENABLE_PI_APPS_SHOWCASE)가 꺼져 있습니다'
  }
  if (code === 'DB_UNAVAILABLE') {
    return 'DB 연결이 안 돼 처리하지 못했어요 (DB 테이블 적용 전에는 처리 불가)'
  }
  if (code === 'NOT_FOUND') return '신청을 찾을 수 없어요 (이미 삭제됨)'
  if (code === 'NOT_APPROVED') return '승인된 앱만 대표 지정할 수 있어요'
  if (code === 'INVALID_STATUS') return '거절·숨김 상태일 때만 완전 삭제할 수 있어요 (대기·승인 상태는 먼저 숨김·거절 처리)'
  if (code === 'INVALID_ID') return 'DB에 저장되지 않은 메모리 대기열 항목은 처리할 수 없어요'
  if (code === 'INVALID_ACTION') return '지원하지 않는 작업이에요'
  if (code === 'INVALID_JSON') return '요청 형식이 잘못됐어요'
  return `요청 실패 (HTTP ${status}${code ? ` · ${code}` : ''})`
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

export default function UnifiedAdminPiAppsTab({
  refreshKey,
  onUnauthorized,
  onBusy,
}: {
  refreshKey: number
  onUnauthorized: () => void
  onBusy?: (busy: boolean) => void
}) {
  const [state, setState] = useState<LoadState>('loading')
  const [apps, setApps] = useState<PiAppRow[]>([])
  const [dbAvailable, setDbAvailable] = useState(true)
  const [total, setTotal] = useState(0)
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [loadErr, setLoadErr] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterKey>('all')
  const [acting, setActing] = useState<string | null>(null)
  const [actErr, setActErr] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<PiAppRow | null>(null)
  const [retryTick, setRetryTick] = useState(0)
  const { toast, showToast } = useToast()

  const applyResponse = useCallback((rec: Record<string, unknown>) => {
    const rawApps = Array.isArray(rec.apps) ? rec.apps : []
    const list: PiAppRow[] = rawApps.filter(isRecord).map((r) => ({
      id: String(r.id ?? ''),
      created_at: typeof r.created_at === 'string' ? r.created_at : null,
      app_name: String(r.app_name ?? ''),
      tagline: String(r.tagline ?? ''),
      icon_url: typeof r.icon_url === 'string' ? r.icon_url : null,
      app_url: String(r.app_url ?? ''),
      status:
        r.status === 'approved' || r.status === 'rejected' || r.status === 'hidden' ? r.status : 'pending',
      is_featured: r.is_featured === true,
      featured_until: typeof r.featured_until === 'string' ? r.featured_until : null,
      click_count: typeof r.click_count === 'number' ? r.click_count : 0,
      submitter_nickname: typeof r.submitter_nickname === 'string' ? r.submitter_nickname : null,
      reviewed_at: typeof r.reviewed_at === 'string' ? r.reviewed_at : null,
      reviewed_by: typeof r.reviewed_by === 'string' ? r.reviewed_by : null,
      review_note: typeof r.review_note === 'string' ? r.review_note : null,
      persisted: r.persisted !== false,
    }))
    list.sort((a, b) => {
      const ra = STATUS_ORDER[a.status] ?? 9
      const rb = STATUS_ORDER[b.status] ?? 9
      if (ra !== rb) return ra - rb
      return String(b.created_at ?? '').localeCompare(String(a.created_at ?? ''))
    })
    setApps(list)
    setDbAvailable(rec.dbAvailable !== false)
    setTotal(typeof rec.total === 'number' && Number.isFinite(rec.total) ? rec.total : list.length)
    setUpdatedAt(new Date().toISOString())
    setLoadErr(null)
    setActErr(null)
    setState('ready')
  }, [])

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/pi-apps', { cache: 'no-store' })
      if (res.status === 401 || res.status === 403) {
        onUnauthorized()
        return
      }
      const json: unknown = await res.json().catch(() => null)
      const rec = isRecord(json) ? json : null
      if (res.status === 404 && rec?.code === 'FEATURE_DISABLED') {
        setState('disabled')
        return
      }
      if (!res.ok || !rec || rec.ok !== true) {
        throw new Error(typeof rec?.code === 'string' ? rec.code : `HTTP ${res.status}`)
      }
      applyResponse(rec)
    } catch (e) {
      setState((prev) => (prev === 'ready' ? prev : 'error'))
      setLoadErr(
        e instanceof Error && e.message.startsWith('HTTP')
          ? `Pi 앱 목록을 불러오지 못했어요 (${e.message})`
          : 'Pi 앱 목록을 불러오지 못했어요. 네트워크 오류일 수 있어요.'
      )
    }
  }, [applyResponse, onUnauthorized])

  useEffect(() => {
    let cancelled = false
    onBusy?.(true)
    void (async () => {
      await load()
      if (!cancelled) onBusy?.(false)
    })()
    return () => {
      cancelled = true
      onBusy?.(false)
    }
  }, [load, refreshKey, retryTick, onBusy])

  const runAction = useCallback(
    async (row: PiAppRow, action: ActionKey) => {
      if (acting) return
      if (!row.persisted || !isShowcaseUuid(row.id)) {
        showToast('DB에 저장되지 않은 메모리 대기열 항목은 처리할 수 없어요')
        return
      }
      const key = `${row.id}:${action}`
      setActing(key)
      setActErr(null)
      try {
        const res = await fetch('/api/admin/pi-apps', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ id: row.id, action }),
        })
        if (res.status === 401 || res.status === 403) {
          onUnauthorized()
          return
        }
        const json: unknown = await res.json().catch(() => null)
        const rec = isRecord(json) ? json : null
        if (!res.ok || !rec || rec.ok !== true) {
          const code = typeof rec?.code === 'string' ? rec.code : ''
          const msg = actionErrorText(res.status, code)
          showToast(`${ACTION_DONE[action]} 실패 — ${msg}`)
          // 오류 뒤에도 목록을 다시 읽어 실제 상태(이미 삭제·변경된 행 등)를 맞춘다.
          // (applyResponse 가 이전 오류를 지우므로, 이번 오류 메시지는 다시 표시한다.)
          await load()
          setActErr(`${row.app_name || '(이름 없음)'} — ${msg}`)
          return
        }
        if (action === 'delete') {
          showToast(
            rec.iconDeleted === true
              ? `${row.app_name || '앱'} · 완전 삭제 완료`
              : `${row.app_name || '앱'} · 삭제 완료 (아이콘 파일은 남아 있음)`
          )
        } else {
          showToast(`${row.app_name || '앱'} · ${ACTION_DONE[action]} 완료`)
        }
        await load()
      } catch {
        setActErr(`${row.app_name || '(이름 없음)'} — 네트워크 오류로 처리하지 못했어요.`)
        showToast('네트워크 오류로 처리하지 못했어요.')
      } finally {
        setActing(null)
      }
    },
    [acting, load, onUnauthorized, showToast]
  )

  /** 확인 모달의 [완전 삭제] — 모달을 닫기 전에 삭제 요청을 끝낸다(처리 중 중복 클릭은 acting 로 막힘). */
  const confirmDelete = useCallback(async () => {
    const target = deleteTarget
    if (!target || acting) return
    await runAction(target, 'delete')
    setDeleteTarget(null)
  }, [acting, deleteTarget, runAction])

  const counts = useMemo(() => {
    let pending = 0
    let approved = 0
    let closed = 0
    for (const a of apps) {
      if (a.status === 'pending') pending += 1
      else if (a.status === 'approved') approved += 1
      else closed += 1
    }
    return { all: apps.length, pending, approved, closed }
  }, [apps])

  const filtered = useMemo(() => {
    if (filter === 'all') return apps
    if (filter === 'pending') return apps.filter((a) => a.status === 'pending')
    if (filter === 'approved') return apps.filter((a) => a.status === 'approved')
    return apps.filter((a) => a.status === 'rejected' || a.status === 'hidden')
  }, [apps, filter])

  const filters: { key: FilterKey; label: string }[] = [
    { key: 'all', label: `전체 ${fmt(counts.all)}` },
    { key: 'pending', label: `대기 ${fmt(counts.pending)}` },
    { key: 'approved', label: `승인 ${fmt(counts.approved)}` },
    { key: 'closed', label: `거절·숨김 ${fmt(counts.closed)}` },
  ]

  /* ── 스위치 OFF (404 FEATURE_DISABLED) ── */
  if (state === 'disabled') {
    return (
      <div className="uaTabWrap" data-admin-tab="pi-apps" data-pi-state="disabled">
        <section className="uaSec uaCenter" data-admin="pi-apps-disabled">
          <p className="uaMuted" style={{ maxWidth: 340 }}>
            Pi 앱 쇼케이스 스위치(NEXT_PUBLIC_ENABLE_PI_APPS_SHOWCASE)가 꺼져 있습니다.
            <br />
            스위치를 켜고 다시 배포하면 이 탭에서 신청 목록을 승인·거절할 수 있습니다.
          </p>
        </section>
      </div>
    )
  }

  if (state === 'loading' || (state === 'ready' && !updatedAt)) {
    return (
      <div className="uaTabWrap" data-admin-tab="pi-apps" data-pi-state="loading">
        <section className="uaSec uaCenter">
          <span className="uaSpin" aria-hidden="true" />
          <p className="uaMuted">Pi 앱 신청 목록을 불러오는 중…</p>
        </section>
      </div>
    )
  }

  if (state === 'error') {
    return (
      <div className="uaTabWrap" data-admin-tab="pi-apps" data-pi-state="error">
        <section className="uaSec uaCenter">
          <p className="uaErr">{loadErr || 'Pi 앱 목록을 불러오지 못했어요.'}</p>
          <button
            type="button"
            className="uaBtnMini"
            data-admin-action="pi-apps-retry"
            onClick={() => {
              setState('loading')
              setRetryTick((t) => t + 1)
            }}
          >
            다시 시도
          </button>
        </section>
      </div>
    )
  }

  const renderActions = (row: PiAppRow) => {
    const persisted = row.persisted !== false && isShowcaseUuid(row.id)
    const busyAny = acting !== null
    const btn = (action: ActionKey, label: string, cls = '') => {
      const key = `${row.id}:${action}`
      const busy = acting === key
      return (
        <button
          key={action}
          type="button"
          className={`uaBtnMini${cls ? ` ${cls}` : ''}`}
          data-pi-action={action}
          disabled={!persisted || busyAny}
          aria-busy={busy ? 'true' : undefined}
          onClick={() => void runAction(row, action)}
        >
          {busy ? '처리 중…' : label}
        </button>
      )
    }
    // 완전 삭제는 rejected·hidden 카드에만 노출. 누르면 바로 지우지 않고 인앱 확인 모달을 띄운다.
    const delBtn = (
      <button
        key="delete"
        type="button"
        className="uaBtnMini off"
        data-pi-action="delete"
        disabled={!persisted || busyAny}
        onClick={() => setDeleteTarget(row)}
      >
        삭제
      </button>
    )
    if (row.status === 'pending') {
      return (
        <>
          {btn('approve', '승인', 'primary')}
          {btn('reject', '거절', 'off')}
          {btn('hide', '숨김')}
        </>
      )
    }
    if (row.status === 'approved') {
      return (
        <>
          {row.is_featured ? btn('unfeature', '대표 해제') : btn('feature', '대표 지정')}
          {btn('hide', '숨김')}
          {btn('reject', '거절', 'off')}
        </>
      )
    }
    if (row.status === 'hidden') {
      return (
        <>
          {btn('restore', '복원', 'primary')}
          {btn('reject', '거절', 'off')}
          {delBtn}
        </>
      )
    }
    return (
      <>
        {btn('approve', '다시 승인', 'primary')}
        {btn('hide', '숨김')}
        {delBtn}
      </>
    )
  }

  return (
    <div className="uaTabWrap" data-admin-tab="pi-apps">
      <p className="uaGenLine">
        최종 갱신 {kstTime(updatedAt)} KST · GET/POST /api/admin/pi-apps
      </p>

      {!dbAvailable ? (
        <div className="uaNotice" role="note" data-admin="pi-apps-db-banner">
          <div className="uaNoticeHead">
            <span className="uaNoticeIc" aria-hidden="true">
              !
            </span>
            <b>DB 테이블 적용 전 — 현재 메모리 대기열만 표시됩니다</b>
          </div>
          <p>
            pi_showcase_apps 테이블에 접근할 수 없어, 이 서버 인스턴스가 메모리에만 들고 있는 임시 신청만 보입니다.
            <br />
            메모리 대기열 항목은 승인·거절 같은 처리가 저장되지 않습니다.
          </p>
        </div>
      ) : null}

      <section className="uaSec" data-admin="pi-apps-summary">
        <div className="uaSecHead">
          <h2>📱 Pi 앱 신청 관리</h2>
          <small>
            전체 {fmt(total)}건 · 서버 응답 {fmt(apps.length)}건
          </small>
        </div>
        <div className="uaGrid4">
          <div className="uaStat" data-admin="pi-apps-count-all">
            <span>전체</span>
            <b>{fmt(counts.all)}</b>
          </div>
          <div className="uaStat" data-admin="pi-apps-count-pending">
            <span>대기</span>
            <b>{fmt(counts.pending)}</b>
          </div>
          <div className="uaStat" data-admin="pi-apps-count-approved">
            <span>승인</span>
            <b>{fmt(counts.approved)}</b>
          </div>
          <div className="uaStat" data-admin="pi-apps-count-closed">
            <span>거절·숨김</span>
            <b>{fmt(counts.closed)}</b>
          </div>
        </div>
        <div className="uaFilterRow" role="group" aria-label="Pi 앱 상태 필터">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`uaFilterBtn${filter === f.key ? ' on' : ''}`}
              data-admin-piapps-filter={f.key}
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        {actErr ? (
          <p className="uaErr" style={{ textAlign: 'left' }} role="alert" data-admin="pi-apps-action-error">
            {actErr}
          </p>
        ) : null}
      </section>

      <section className="uaSec" data-admin="pi-apps-list">
        <div className="uaSecHead">
          <h2>신청 목록</h2>
          <small>
            {filter === 'all'
              ? '전체'
              : filter === 'pending'
                ? '대기'
                : filter === 'approved'
                  ? '승인'
                  : '거절·숨김'}{' '}
            {fmt(filtered.length)}건
          </small>
        </div>
        {filtered.length === 0 ? (
          <p className="uaSub2" data-admin="pi-apps-empty">
            {apps.length === 0
              ? '아직 들어온 신청이 없습니다.'
              : '이 상태에 해당하는 신청이 없습니다.'}
          </p>
        ) : (
          <ul className="uaPiList">
            {filtered.map((row) => {
              const iconSrc = safeIconSrc(row.icon_url)
              const iconBlocked = Boolean(row.icon_url && !iconSrc)
              const appUrl = safeAppUrl(row.app_url)
              const appUrlBlocked = !appUrl
              const persisted = row.persisted !== false && isShowcaseUuid(row.id)
              const status = STATUS_LABEL[row.status] ?? row.status
              const featuredUntil = row.featured_until ? row.featured_until.slice(5, 10).replace('-', '/') : null
              return (
                <li
                  key={row.id}
                  className="uaPiCard"
                  data-pi-app-id={row.id}
                  data-pi-status={row.status}
                  data-pi-featured={row.is_featured ? '1' : '0'}
                  data-pi-persisted={persisted ? '1' : '0'}
                >
                  <div className="uaPiCardHead">
                    <PiAppIcon src={iconSrc} alt={`${row.app_name} 아이콘`} size={46} radius={12} />
                    <div className="uaPiMain">
                      <div className="uaPiTitleRow">
                        <b className="uaPiName">{row.app_name || '(이름 없음)'}</b>
                        {row.is_featured ? (
                          <span className="uaTag featured" data-pi-badge="featured">
                            FEATURED{featuredUntil ? ` · ${featuredUntil}까지` : ''}
                          </span>
                        ) : null}
                      </div>
                      <p className="uaPiTagline">{row.tagline || '(한 줄 소개 없음)'}</p>
                    </div>
                  </div>

                  <div className="uaPiBadges">
                    <span className={`uaTag pi-${row.status}`} data-pi-badge="status">
                      {status}
                    </span>
                    {!persisted ? (
                      <span className="uaTag auto" data-pi-badge="fallback">
                        메모리 대기열 · DB 적용 전
                      </span>
                    ) : null}
                    {iconBlocked ? (
                      <span className="uaTag off" data-pi-badge="icon-blocked">
                        아이콘 주소 차단
                      </span>
                    ) : null}
                    {appUrlBlocked ? (
                      <span className="uaTag off" data-pi-badge="url-blocked">
                        주소 차단
                      </span>
                    ) : null}
                  </div>

                  <div className="uaPiUrlRow">
                    {appUrl ? (
                      <a
                        className="uaPiUrl"
                        href={appUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-pi-url
                      >
                        {appUrl}
                      </a>
                    ) : (
                      <span className="uaPiUrlBad" data-pi-url-blocked>
                        ⛔ https가 아닌 주소는 링크를 막았습니다 ·{' '}
                        {String(row.app_url ?? '').slice(0, 80) || '(주소 없음)'}
                      </span>
                    )}
                  </div>

                  <div className="uaPiMeta">
                    <span data-pi-clicks>클릭 {fmt(row.click_count ?? 0)}</span>
                    <span data-pi-created>신청 {kstFullDateTime(row.created_at)} KST</span>
                    {row.reviewed_at ? <span>검토 {kstFullDateTime(row.reviewed_at)}</span> : null}
                    {row.submitter_nickname ? <span>신청자 {row.submitter_nickname}</span> : null}
                  </div>
                  {row.review_note ? <p className="uaPiNote">메모: {row.review_note}</p> : null}

                  <div className="uaPiActs">{renderActions(row)}</div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {deleteTarget ? (
        <Modal
          title="앱 완전 삭제"
          onCancel={() => {
            if (acting === null) setDeleteTarget(null)
          }}
          onConfirm={() => void confirmDelete()}
          confirmLabel="완전 삭제"
          busy={acting !== null}
          danger
          testId="pi-apps-delete-confirm"
        >
          <div className="uaModalRow">
            <span>앱 이름</span>
            <b data-admin="pi-apps-delete-name">{deleteTarget.app_name || '(이름 없음)'}</b>
          </div>
          <div className="uaModalRow">
            <span>상태</span>
            <b>
              <span className={`uaTag pi-${deleteTarget.status}`} data-admin="pi-apps-delete-status">
                {STATUS_LABEL[deleteTarget.status] ?? deleteTarget.status}
              </span>
            </b>
          </div>
          <p className="uaModalWarn" data-admin="pi-apps-delete-notice">
            DB 신청 내역과 업로드된 아이콘 파일이 영구 삭제되며 되돌릴 수 없습니다.
          </p>
        </Modal>
      ) : null}

      <Toast text={toast} />
    </div>
  )
}
