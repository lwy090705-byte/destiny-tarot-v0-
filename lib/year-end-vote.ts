/**
 * 연말 3연타 티저 — 다음 업데이트 투표 저장소 + 실시간 서버 집계 연동.
 *
 * ── 구조 (2026-12-21 서버 집계 연결) ─────────────────────────────────────
 * 1) 이 기기의 선택은 예전처럼 localStorage(`year-end-teaser-vote-v1`)에 남는다.
 *    1인 1회 고정(변경 불가).
 * 2) 선택은 서버 `POST /api/shared/year-end-vote` (`{ choice, voterKey, votedAt }`)
 *    로도 보내져 `public.year_end_votes` 에 1인 1표로 쌓인다.
 *    - voterKey: 이 브라우저에만 저장되는 임의의 기기 키(개인정보 아님).
 *    - 이미 저장된 투표가 있는 기기가 홈을 다시 열면 **1회만** 조용히 동기화하고
 *      성공하면 `year-end-teaser-vote-synced-v1` 플래그를 남겨 재전송하지 않는다.
 * 3) 전체 집계는 `GET /api/shared/year-end-vote` → `{ total, counts, updatedAt }`.
 *    개인 식별자는 서버가 내보내지 않는다. 응답이 없으면 화면은 로컬 저장만으로
 *    동작하고, 서버에 없는 숫자를 꾸며내지 않는다.
 */
import { safeStorage } from '@/lib/safe-storage'
import { toKstCalendarDate } from '@/lib/kst-date'

export const YEAR_END_VOTE_STORAGE_KEY = 'year-end-teaser-vote-v1'
export const YEAR_END_VOTE_VOTER_KEY_STORAGE_KEY = 'year-end-teaser-voter-key-v1'
export const YEAR_END_VOTE_SYNCED_STORAGE_KEY = 'year-end-teaser-vote-synced-v1'
/** 서버 투표 API 기본 경로(같은 사이트). env로 덮어쓸 수 있다. */
export const YEAR_END_VOTE_API_PATH = '/api/shared/year-end-vote'

/** 후보 3개 — 선택형 손금 / 길일(택일) 캘린더 / AI 관상(선택형). */
export const TEASER_VOTE_CHOICES = ['palm', 'calendar', 'gwan'] as const
export type TeaserVoteChoice = (typeof TEASER_VOTE_CHOICES)[number]

/** 결과(득표수)를 간략히 여는 날 — 2027-01-01 (KST) · 1/1 통합(대형) 업데이트 공개일. */
export const YEAR_END_VOTE_REVEAL_DATE = { year: 2027, month: 1, day: 1 }

export interface YearEndVoteRecord {
  choice: TeaserVoteChoice
  /** ISO 시각. 서버 연동 시에도 같은 필드를 그대로 보낸다. */
  votedAt: string
}

/** 득표 집계 — 로컬(내 표 1개) 또는 서버(실제 전체 집계). */
export interface YearEndVoteStats {
  counts: Record<TeaserVoteChoice, number>
  total: number
  pct: Record<TeaserVoteChoice, number>
  source: 'local' | 'server'
  updatedAt?: string | null
}

export interface YearEndVoteSubmitResult {
  ok: boolean
  duplicate: boolean
  stats: YearEndVoteStats | null
}

/** 서버 voterKey 검증 규칙과 동일: 영문·숫자·`:`·`_`·`-` 8~128자. */
const VOTER_KEY_PATTERN = /^[A-Za-z0-9:_-]{8,128}$/
const REQUEST_TIMEOUT_MS = 8000

export function isTeaserVoteChoice(value: unknown): value is TeaserVoteChoice {
  return typeof value === 'string' && (TEASER_VOTE_CHOICES as readonly string[]).includes(value)
}

function toCount(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0
}

function toPct(counts: Record<TeaserVoteChoice, number>, total: number) {
  return {
    palm: total ? Math.round((counts.palm / total) * 100) : 0,
    calendar: total ? Math.round((counts.calendar / total) * 100) : 0,
    gwan: total ? Math.round((counts.gwan / total) * 100) : 0,
  } satisfies Record<TeaserVoteChoice, number>
}

function getVoteEndpoint(): string {
  return process.env.NEXT_PUBLIC_YEAR_END_TEASER_VOTE_ENDPOINT || YEAR_END_VOTE_API_PATH
}

export function readYearEndVote(): YearEndVoteRecord | null {
  const raw = safeStorage.getItem<Partial<YearEndVoteRecord> | null>(YEAR_END_VOTE_STORAGE_KEY, null)
  if (!raw || typeof raw !== 'object') return null
  if (!isTeaserVoteChoice(raw.choice)) return null
  return {
    choice: raw.choice,
    votedAt: typeof raw.votedAt === 'string' && raw.votedAt ? raw.votedAt : new Date().toISOString(),
  }
}

/**
 * 내 선택을 저장한다. 1인 1회 고정(변경 불가) — 이미 이 기기에 저장된 투표가 있으면
 * 새 선택으로 덮어쓰지 않고 처음 저장된 선택을 그대로 돌려준다.
 */
export function saveYearEndVote(choice: TeaserVoteChoice): YearEndVoteRecord {
  const existing = readYearEndVote()
  if (existing) return existing
  const record: YearEndVoteRecord = { choice, votedAt: new Date().toISOString() }
  safeStorage.setItem(YEAR_END_VOTE_STORAGE_KEY, record)
  return record
}

export function clearYearEndVote(): void {
  safeStorage.removeItem(YEAR_END_VOTE_STORAGE_KEY)
  safeStorage.removeItem(YEAR_END_VOTE_SYNCED_STORAGE_KEY)
}

/** 이 브라우저의 임의 기기 키(개인정보 아님). 없으면 만들어 저장한다. */
export function getYearEndVoterKey(): string {
  if (typeof window === 'undefined') return ''
  const saved = safeStorage.getItem<string | null>(YEAR_END_VOTE_VOTER_KEY_STORAGE_KEY, null)
  if (typeof saved === 'string' && VOTER_KEY_PATTERN.test(saved)) return saved

  let key = ''
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      key = `v1:${crypto.randomUUID()}`
    }
  } catch {
    key = ''
  }
  if (!VOTER_KEY_PATTERN.test(key)) {
    const rand = Math.random().toString(36).slice(2, 12)
    const rand2 = Math.random().toString(36).slice(2, 10)
    key = `v1:${Date.now().toString(36)}-${rand}-${rand2}`
  }
  safeStorage.setItem(YEAR_END_VOTE_VOTER_KEY_STORAGE_KEY, key)
  return key
}

/** 이 기기의 투표가 이미 서버에 반영됐는지(같은 선택·같은 기기 키로). */
export function isYearEndVoteSynced(record: YearEndVoteRecord): boolean {
  const flag = safeStorage.getItem<Partial<{ choice: string; voterKey: string }> | null>(
    YEAR_END_VOTE_SYNCED_STORAGE_KEY,
    null
  )
  if (!flag || typeof flag !== 'object') return false
  if (flag.choice !== record.choice) return false
  const voterKey = getYearEndVoterKey()
  return !flag.voterKey || flag.voterKey === voterKey
}

function markYearEndVoteSynced(record: YearEndVoteRecord): void {
  safeStorage.setItem(YEAR_END_VOTE_SYNCED_STORAGE_KEY, {
    choice: record.choice,
    voterKey: getYearEndVoterKey(),
    syncedAt: new Date().toISOString(),
  })
}

/** 서버 GET/POST 응답의 집계 부분을 검증해 통계로 바꾼다. 잘못되면 null. */
function parseServerStats(raw: unknown): YearEndVoteStats | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const c = o.counts
  if (!c || typeof c !== 'object') return null
  const co = c as Record<string, unknown>
  const counts: Record<TeaserVoteChoice, number> = {
    palm: toCount(co.palm),
    calendar: toCount(co.calendar),
    gwan: toCount(co.gwan),
  }
  const total = counts.palm + counts.calendar + counts.gwan
  return {
    counts,
    total,
    pct: toPct(counts, total),
    source: 'server',
    updatedAt: typeof o.updatedAt === 'string' ? o.updatedAt : null,
  }
}

function timeoutSignal(): AbortSignal | undefined {
  try {
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      return AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    }
  } catch {
    /* ignore */
  }
  return undefined
}

/**
 * 이 기기에 저장된 투표만으로 득표·%를 계산한다(내부 참고용).
 * 화면에는 전체 집계가 서버에서 오기 전까지 이 로컬 %를 표시하지 않는다.
 */
export function computeYearEndVoteStats(record: YearEndVoteRecord | null): YearEndVoteStats {
  const counts: Record<TeaserVoteChoice, number> = { palm: 0, calendar: 0, gwan: 0 }
  if (record && isTeaserVoteChoice(record.choice)) counts[record.choice] = 1
  const total = counts.palm + counts.calendar + counts.gwan
  return { counts, total, pct: toPct(counts, total), source: 'local' }
}

/**
 * 같은 투표(voterKey·choice·votedAt)를 동시에 두 번 보내지 않도록 진행 중인 요청을 공유한다.
 * (컴포넌트가 연달아 두 번 마운트돼도 조용한 동기화 POST 는 정확히 1회만 나간다.)
 */
const inFlightSubmits = new Map<string, Promise<YearEndVoteSubmitResult | null>>()

/**
 * 서버로 투표 1표를 보낸다. 성공하면 synced 플래그를 남겨 재전송을 막는다.
 * 실패해도 로컬 저장·화면 반영은 그대로 유지된다(다음 홈 방문에 재시도).
 */
export function submitYearEndVoteRemote(
  choice: TeaserVoteChoice,
  votedAt: string
): Promise<YearEndVoteSubmitResult | null> {
  if (typeof window === 'undefined') return Promise.resolve(null)
  const voterKey = getYearEndVoterKey()
  if (!voterKey) return Promise.resolve(null)

  const key = `${voterKey}|${choice}|${votedAt}`
  const pending = inFlightSubmits.get(key)
  if (pending) return pending

  const task = (async (): Promise<YearEndVoteSubmitResult | null> => {
    try {
      const res = await fetch(getVoteEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        signal: timeoutSignal(),
        body: JSON.stringify({ choice, votedAt, voterKey }),
      })
      if (!res.ok) return null
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; duplicate?: boolean; stats?: unknown }
        | null
      if (!data || data.ok !== true) return null
      markYearEndVoteSynced({ choice, votedAt })
      return {
        ok: true,
        duplicate: data.duplicate === true,
        stats: parseServerStats(data.stats),
      }
    } catch {
      /* 오프라인·타임아웃 — 로컬 저장 기준으로 계속 동작한다. */
      return null
    }
  })()
  inFlightSubmits.set(key, task)
  void task.finally(() => {
    inFlightSubmits.delete(key)
  })
  return task
}

/**
 * 이미 이 기기에 저장된 투표가 아직 서버에 없으면 조용히 1회 동기화한다.
 * (synced 플래그가 있으면 아무 요청도 보내지 않는다.)
 */
export async function syncYearEndVoteIfNeeded(
  record: YearEndVoteRecord
): Promise<YearEndVoteSubmitResult | null> {
  if (isYearEndVoteSynced(record)) return null
  return submitYearEndVoteRemote(record.choice, record.votedAt)
}

/** 서버의 전체 집계를 읽는다. 실패하면 null(화면은 로컬 안내로 대체). */
export async function fetchYearEndVoteStats(): Promise<YearEndVoteStats | null> {
  if (typeof window === 'undefined') return null
  try {
    const res = await fetch(getVoteEndpoint(), {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: timeoutSignal(),
    })
    if (!res.ok) return null
    const data = await res.json().catch(() => null)
    return parseServerStats(data)
  } catch {
    return null
  }
}

/** 2027-01-01(KST)부터 득표수를 간략히 공개할지. */
export function isYearEndVoteResultOpen(now: Date = new Date()): boolean {
  return daysUntilKst(YEAR_END_VOTE_REVEAL_DATE, now) <= 0
}

/**
 * KST 기준으로 target 날짜까지 남은 일수. 당일·지난 날짜는 0 이하.
 */
export function daysUntilKst(
  target: { year: number; month: number; day: number },
  now: Date = new Date(),
): number {
  const today = toKstCalendarDate(now)
  const todayUtc = Date.UTC(today.year, today.month - 1, today.day)
  const targetUtc = Date.UTC(target.year, target.month - 1, target.day)
  return Math.round((targetUtc - todayUtc) / 86400000)
}
