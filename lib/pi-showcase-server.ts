/**
 * 『Pi 앱 쇼케이스』 서버 전용 로더 — DB(서비스 롤)에서 승인 앱을 읽고,
 * DB 미연결·미마이그레이션 환경에서는 시드 4종으로 안전하게 폴백한다.
 *
 * ⚠️ 이 파일은 서버(서버 컴포넌트 · 라우트 핸들러)에서만 import 한다.
 *    서비스 롤 키를 쓰므로 클라이언트 컴포넌트에서 import 하면 빌드 오류가 난다.
 */
import { randomUUID } from 'node:crypto'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import {
  PI_SHOWCASE_ICON_BUCKET,
  PI_SHOWCASE_SEED_APPS,
  PI_SHOWCASE_SEED_FEATURED_ID,
  PI_SHOWCASE_SLOTS,
  PI_SHOWCASE_PAGE_SIZE,
  shufflePiShowcase,
  type PiShowcaseApp,
  type PiShowcaseIconExt,
  type PiShowcaseIconMime,
  type PiShowcaseFeatured,
  type PiShowcasePayload,
} from '@/lib/pi-showcase'

/** Supabase 응답 대기 상한 — DB가 죽어 있으면 이 시간 뒤 시드로 폴백한다. */
const DB_TIMEOUT_MS = 2500
/** 목록에 한해 읽는 승인 앱 상한(10칸을 채우고 남을 만큼만). */
const APPROVED_SCAN_LIMIT = 60

export type PiShowcaseRow = {
  id: string
  created_at: string | null
  app_name: string
  tagline: string
  icon_url: string | null
  app_url: string
  status: 'pending' | 'approved' | 'rejected' | 'hidden'
  is_featured: boolean | null
  featured_until: string | null
  click_count: number | null
  submitter_nickname?: string | null
  reviewed_at?: string | null
  reviewed_by?: string | null
  review_note?: string | null
}

const ROW_SELECT =
  'id, created_at, app_name, tagline, icon_url, app_url, status, is_featured, featured_until, click_count, submitter_nickname, reviewed_at, reviewed_by, review_note'
const PUBLIC_SELECT =
  'id, created_at, app_name, tagline, icon_url, app_url, is_featured, featured_until, click_count'

/**
 * 서비스 롤 클라이언트(타임아웃 fetch 포함).
 * - `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` 가 설정돼 있으면 비밀키 유출이므로 거부한다.
 * - env 가 없으면 null.
 */
export function createShowcaseAdmin(timeoutMs: number = DB_TIMEOUT_MS): SupabaseClient | null {
  if (process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
    console.error('[pi-showcase] NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY must not be set')
    return null
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  if (!url || !key) return null
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const signal =
          typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
            ? AbortSignal.timeout(timeoutMs)
            : undefined
        return fetch(input as RequestInfo, { ...(init ?? {}), ...(signal ? { signal } : {}) })
      },
    },
  })
}

// ── KST 날짜 도우미 ──────────────────────────────────────────────

function kstDate(now: Date = new Date()): { ymd: string; isoDow: number } {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  const ymd = kst.toISOString().slice(0, 10)
  const day = kst.getUTCDay() // 0=Sun
  const isoDow = day === 0 ? 7 : day
  return { ymd, isoDow }
}

/** 이번 주가 끝나는 일요일까지 남은 일수 (일요일이면 0). 12-29(화) → 5. */
export function daysLeftThisWeekKst(now: Date = new Date()): number {
  const { isoDow } = kstDate(now)
  return Math.max(0, 7 - isoDow)
}

/** 이번 주 일요일(주간 대표 슬롯 종료일) YYYY-MM-DD (KST). */
export function endOfThisWeekKst(now: Date = new Date()): string {
  const { ymd, isoDow } = kstDate(now)
  const left = 7 - isoDow
  const d = new Date(`${ymd}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + left)
  return d.toISOString().slice(0, 10)
}

function daysUntilDateKst(targetYmd: string, now: Date = new Date()): number {
  const { ymd } = kstDate(now)
  const a = new Date(`${ymd}T00:00:00Z`).getTime()
  const b = new Date(`${targetYmd.slice(0, 10)}T00:00:00Z`).getTime()
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0
  return Math.max(0, Math.round((b - a) / 86400000))
}

// ── 행 → 공개 타입 ───────────────────────────────────────────────

function toPublicApp(row: Pick<PiShowcaseRow, 'id' | 'app_name' | 'tagline' | 'icon_url' | 'app_url' | 'click_count'>): PiShowcaseApp {
  return {
    id: String(row.id),
    appName: String(row.app_name ?? ''),
    nameKey: null,
    tagline: String(row.tagline ?? ''),
    taglineKey: null,
    iconUrl: row.icon_url ? String(row.icon_url) : null,
    appUrl: String(row.app_url ?? ''),
    isSeed: false,
    clickCount: Number.isFinite(Number(row.click_count)) ? Number(row.click_count) : 0,
  }
}

function seedFeatured(): PiShowcaseFeatured {
  const seed = PI_SHOWCASE_SEED_APPS.find((a) => a.id === PI_SHOWCASE_SEED_FEATURED_ID) ?? PI_SHOWCASE_SEED_APPS[0]
  return {
    ...seed,
    daysLeft: daysLeftThisWeekKst(),
    autoRotate: true,
  }
}

function seedPayload(): PiShowcasePayload {
  const featured = seedFeatured()
  // FEATURED 에 나온 앱은 아래 목록(10칸)에 중복으로 다시 나오지 않게 제외한다.
  const apps = shufflePiShowcase(PI_SHOWCASE_SEED_APPS.filter((a) => a.id !== featured.id)).slice(
    0,
    PI_SHOWCASE_SLOTS
  )
  return {
    ok: true,
    source: 'seed',
    slots: PI_SHOWCASE_SLOTS,
    pageSize: PI_SHOWCASE_PAGE_SIZE,
    apps,
    featured,
    generatedAt: new Date().toISOString(),
  }
}

type ApprovedRow = Pick<
  PiShowcaseRow,
  'id' | 'app_name' | 'tagline' | 'icon_url' | 'app_url' | 'is_featured' | 'featured_until' | 'click_count' | 'created_at'
>

/** 승인 앱 행 읽기. DB 미연결·미마이그레이션이면 null. */
async function fetchApprovedRows(): Promise<ApprovedRow[] | null> {
  const admin = createShowcaseAdmin()
  if (!admin) return null
  try {
    const { data, error } = await admin
      .from('pi_showcase_apps')
      .select(PUBLIC_SELECT)
      .eq('status', 'approved')
      .order('created_at', { ascending: true })
      .limit(APPROVED_SCAN_LIMIT)
    if (error) {
      console.warn('[pi-showcase] approved query failed — using seed fallback:', error.message)
      return null
    }
    return (data ?? []) as ApprovedRow[]
  } catch (err) {
    console.warn(
      '[pi-showcase] db unreachable — using seed fallback:',
      err instanceof Error ? err.message : 'error'
    )
    return null
  }
}

/**
 * 쇼케이스 공개 데이터 조립.
 * - DB 승인 앱이 1개 이상 있으면 DB 목록을, 없거나 DB 미연결이면 시드 4종을 쓴다.
 * - `shuffle=true` 면 방문(요청)마다 순서를 무작위로 섞는다.
 * - FEATURED: 이번 주 유료 대표 앱(승인 + is_featured + featured_until >= 오늘)이
 *   있으면 그 앱, 없으면 자사 앱 `햄찌팡!` 자동 로테이션.
 */
export async function loadPiAppsShowcase(opts: { shuffle?: boolean } = {}): Promise<PiShowcasePayload> {
  const doShuffle = opts.shuffle !== false
  const rows = await fetchApprovedRows()

  if (!rows || rows.length === 0) {
    const payload = seedPayload()
    if (!doShuffle) {
      payload.apps = PI_SHOWCASE_SEED_APPS.filter((a) => a.id !== payload.featured?.id)
    }
    return payload
  }

  const today = kstDate().ymd
  const publicApps = rows.map(toPublicApp)

  const featuredRow =
    rows.find(
      (r) =>
        r.is_featured === true &&
        (!r.featured_until || String(r.featured_until).slice(0, 10) >= today)
    ) ?? null

  let featured: PiShowcaseFeatured
  if (featuredRow) {
    const until = featuredRow.featured_until ? String(featuredRow.featured_until).slice(0, 10) : endOfThisWeekKst()
    featured = {
      ...toPublicApp(featuredRow),
      daysLeft: daysUntilDateKst(until),
      autoRotate: false,
    }
  } else {
    featured = seedFeatured()
  }

  // FEATURED 에 나온 앱은 아래 목록에서 제외(중복 노출 0건).
  const pool = (doShuffle ? shufflePiShowcase(publicApps) : publicApps).filter((a) => a.id !== featured.id)
  const apps = pool.slice(0, PI_SHOWCASE_SLOTS)

  return {
    ok: true,
    source: 'db',
    slots: PI_SHOWCASE_SLOTS,
    pageSize: PI_SHOWCASE_PAGE_SIZE,
    apps,
    featured,
    generatedAt: new Date().toISOString(),
  }
}

// ── 관리자용 ─────────────────────────────────────────────────────

/** 관리자 목록: 승인·대기·거절·숨김 전부(대기 우선, 최신순). DB 미연결이면 null. */
export async function fetchAllShowcaseRowsForAdmin(): Promise<PiShowcaseRow[] | null> {
  const admin = createShowcaseAdmin(4000)
  if (!admin) return null
  try {
    const { data, error } = await admin
      .from('pi_showcase_apps')
      .select(ROW_SELECT)
      .order('created_at', { ascending: false })
      .limit(200)
    if (error) {
      console.warn('[pi-showcase] admin list failed:', error.message)
      return null
    }
    const rows = (data ?? []) as PiShowcaseRow[]
    const rank: Record<string, number> = { pending: 0, approved: 1, hidden: 2, rejected: 3 }
    return rows.sort((a, b) => {
      const ra = rank[a.status] ?? 9
      const rb = rank[b.status] ?? 9
      if (ra !== rb) return ra - rb
      return String(b.created_at ?? '').localeCompare(String(a.created_at ?? ''))
    })
  } catch (err) {
    console.warn('[pi-showcase] admin list db unreachable:', err instanceof Error ? err.message : 'error')
    return null
  }
}

export type ShowcaseAdminAction = 'approve' | 'reject' | 'hide' | 'restore' | 'feature' | 'unfeature'

export type ShowcaseAdminResult =
  | { ok: true; row: PiShowcaseRow }
  | { ok: false; status: number; code: string; error: string }

/**
 * 관리자 승인/거절/숨김/Featured 토글.
 * - approve → status='approved'
 * - reject → status='rejected'
 * - hide → status='hidden'
 * - restore → status='approved'
 * - feature → 승인된 앱만, 이번 주(일요일)까지 대표 슬롯 1칸을 독점(다른 대표 해제)
 * - unfeature → 대표 해제
 */
export async function applyShowcaseAdminAction(
  id: string,
  action: ShowcaseAdminAction,
  opts: { reviewedBy?: string; note?: string | null; featuredUntil?: string | null } = {}
): Promise<ShowcaseAdminResult> {
  const admin = createShowcaseAdmin(4000)
  if (!admin) {
    return { ok: false, status: 503, code: 'DB_UNAVAILABLE', error: 'Database is not configured' }
  }

  try {
    const { data: current, error: readErr } = await admin
      .from('pi_showcase_apps')
      .select(ROW_SELECT)
      .eq('id', id)
      .maybeSingle()
    if (readErr) {
      return { ok: false, status: 503, code: 'DB_UNAVAILABLE', error: readErr.message }
    }
    if (!current) {
      return { ok: false, status: 404, code: 'NOT_FOUND', error: 'App not found' }
    }
    const row = current as PiShowcaseRow
    const now = new Date().toISOString()
    const reviewedBy = opts.reviewedBy ?? 'admin'
    const note = opts.note != null ? String(opts.note).slice(0, 300) : null

    if (action === 'feature') {
      if (row.status !== 'approved') {
        return { ok: false, status: 409, code: 'NOT_APPROVED', error: 'Only approved apps can be featured' }
      }
      const until =
        opts.featuredUntil && /^\d{4}-\d{2}-\d{2}$/.test(opts.featuredUntil)
          ? opts.featuredUntil
          : endOfThisWeekKst()
      // 대표 슬롯은 주간 1칸 — 다른 앱의 대표를 먼저 내린다.
      const { error: clearErr } = await admin
        .from('pi_showcase_apps')
        .update({ is_featured: false, featured_until: null })
        .eq('is_featured', true)
        .neq('id', id)
      if (clearErr) {
        return { ok: false, status: 503, code: 'DB_UNAVAILABLE', error: clearErr.message }
      }
      const { data: updated, error: upErr } = await admin
        .from('pi_showcase_apps')
        .update({ is_featured: true, featured_until: until })
        .eq('id', id)
        .select(ROW_SELECT)
        .maybeSingle()
      if (upErr) return { ok: false, status: 503, code: 'DB_UNAVAILABLE', error: upErr.message }
      return { ok: true, row: updated as PiShowcaseRow }
    }

    const patch: Record<string, unknown> = {}
    if (action === 'approve' || action === 'restore') {
      patch.status = 'approved'
      patch.reviewed_at = now
      patch.reviewed_by = reviewedBy
      patch.review_note = note
    } else if (action === 'reject') {
      patch.status = 'rejected'
      patch.is_featured = false
      patch.featured_until = null
      patch.reviewed_at = now
      patch.reviewed_by = reviewedBy
      patch.review_note = note
    } else if (action === 'hide') {
      patch.status = 'hidden'
      patch.is_featured = false
      patch.featured_until = null
      patch.reviewed_at = now
      patch.reviewed_by = reviewedBy
      patch.review_note = note
    } else if (action === 'unfeature') {
      patch.is_featured = false
      patch.featured_until = null
    }

    const { data: updated, error: upErr } = await admin
      .from('pi_showcase_apps')
      .update(patch)
      .eq('id', id)
      .select(ROW_SELECT)
      .maybeSingle()
    if (upErr) return { ok: false, status: 503, code: 'DB_UNAVAILABLE', error: upErr.message }
    return { ok: true, row: updated as PiShowcaseRow }
  } catch (err) {
    return {
      ok: false,
      status: 503,
      code: 'DB_UNAVAILABLE',
      error: err instanceof Error ? err.message : 'Database unavailable',
    }
  }
}

// ── DB 미연결 환경 전용: 메모리 대기열(서버리스에서는 최선 노력) ────

export type PendingFallbackEntry = {
  id: string
  appName: string
  tagline: string
  iconUrl: string | null
  appUrl: string
  status: 'pending'
  createdAt: string
}

const MAX_PENDING_FALLBACK = 50
const pendingFallback: PendingFallbackEntry[] = []

/** DB에 저장하지 못한 신청을 같은 인스턴스 메모리에만 보관(로컬 검증·장애 대비). */
export function pushPendingFallback(entry: PendingFallbackEntry): void {
  pendingFallback.unshift(entry)
  if (pendingFallback.length > MAX_PENDING_FALLBACK) pendingFallback.length = MAX_PENDING_FALLBACK
}

export function listPendingFallback(): PendingFallbackEntry[] {
  return [...pendingFallback]
}

// ── 클릭 수 증가 ─────────────────────────────────────────────────

/** 승인된 앱의 클릭 수만 +1. 성공했으면 true. */
export async function incrementShowcaseClick(id: string): Promise<boolean> {
  const admin = createShowcaseAdmin()
  if (!admin) return false
  try {
    const { error } = await admin.rpc('pi_showcase_app_increment_click', { p_id: id })
    if (!error) return true
    // RPC(마이그레이션) 전 환경: 승인 행에 한해 읽고 +1 쓰기
    const { data } = await admin
      .from('pi_showcase_apps')
      .select('id, click_count')
      .eq('id', id)
      .eq('status', 'approved')
      .maybeSingle()
    if (!data) return false
    const next = Number(data.click_count ?? 0) + 1
    const { error: upErr } = await admin
      .from('pi_showcase_apps')
      .update({ click_count: next })
      .eq('id', id)
      .eq('status', 'approved')
    return !upErr
  } catch {
    return false
  }
}

/** 신청 접수 한 건을 DB에 `pending`으로 저장. 저장 성공 시 행 id, 실패 시 null. */
export async function insertPendingShowcaseApp(input: {
  appName: string
  tagline: string
  iconUrl: string | null
  appUrl: string
  submitterIpHash?: string | null
}): Promise<string | null> {
  const admin = createShowcaseAdmin(3500)
  if (!admin) return null
  try {
    const { data, error } = await admin
      .from('pi_showcase_apps')
      .insert({
        app_name: input.appName,
        tagline: input.tagline,
        icon_url: input.iconUrl,
        app_url: input.appUrl,
        status: 'pending',
        is_featured: false,
        submitter_ip_hash: input.submitterIpHash ?? null,
      })
      .select('id')
      .maybeSingle()
    if (error) {
      console.warn('[pi-showcase] pending insert failed:', error.message)
      return null
    }
    return data?.id ? String(data.id) : null
  } catch (err) {
    console.warn('[pi-showcase] pending insert db unreachable:', err instanceof Error ? err.message : 'error')
    return null
  }
}

// ── 아이콘 업로드 (서버 서비스 롤 전용) ────────────────────────────

export type ShowcaseIconUploadResult =
  | { ok: true; iconUrl: string; path: string }
  | { ok: false; status: number; code: 'DB_UNAVAILABLE' | 'ICON_UPLOAD_FAILED'; error: string }

/**
 * 아이콘 이미지를 공개 버킷 `pi-showcase-icons` 의 `icons/<YYYY-MM>/<uuid>.<ext>` 로 업로드.
 * - 브라우저에서 곧바로 올리지 않고 반드시 이 서버 함수(서비스 롤)만 쓴다.
 * - 업로드 실패·env 미설정은 명확한 코드로 돌려준다.
 */
export async function uploadShowcaseIcon(input: {
  data: Uint8Array
  mime: PiShowcaseIconMime
  ext: PiShowcaseIconExt
}): Promise<ShowcaseIconUploadResult> {
  const admin = createShowcaseAdmin(8000)
  if (!admin) {
    return {
      ok: false,
      status: 503,
      code: 'DB_UNAVAILABLE',
      error: 'Supabase storage is not configured on the server',
    }
  }
  const yyyymm = new Date().toISOString().slice(0, 7)
  const path = `icons/${yyyymm}/${randomUUID()}.${input.ext}`
  try {
    const { error: upErr } = await admin.storage
      .from(PI_SHOWCASE_ICON_BUCKET)
      .upload(path, input.data, {
        contentType: input.mime,
        cacheControl: '31536000',
        upsert: false,
      })
    if (upErr) {
      console.warn('[pi-showcase] icon upload failed:', upErr.message)
      return {
        ok: false,
        status: 502,
        code: 'ICON_UPLOAD_FAILED',
        error: 'Icon upload failed',
      }
    }
    const { data: pub } = admin.storage.from(PI_SHOWCASE_ICON_BUCKET).getPublicUrl(path)
    const iconUrl = pub?.publicUrl ? String(pub.publicUrl) : ''
    if (!/^https:\/\//i.test(iconUrl)) {
      return {
        ok: false,
        status: 502,
        code: 'ICON_UPLOAD_FAILED',
        error: 'Icon public URL could not be built',
      }
    }
    return { ok: true, iconUrl, path }
  } catch (err) {
    console.warn('[pi-showcase] icon upload threw:', err instanceof Error ? err.message : 'error')
    return {
      ok: false,
      status: 502,
      code: 'ICON_UPLOAD_FAILED',
      error: 'Icon upload failed',
    }
  }
}
