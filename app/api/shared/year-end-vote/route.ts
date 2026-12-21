import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * 연말 다음 업데이트 투표 — 실시간 서버 집계.
 *
 *   POST /api/shared/year-end-vote
 *     body: { choice: 'palm' | 'calendar' | 'gwan', voterKey: string, votedAt?: string }
 *     → 1인 1표(voter_key UNIQUE, ON CONFLICT DO NOTHING). 처음 선택이 유지된다.
 *     → { ok, duplicate, choice, stats: { total, counts, updatedAt } | null }
 *
 *   GET /api/shared/year-end-vote
 *     → { total, counts: { palm, calendar, gwan }, updatedAt }
 *     개인 식별자(voter_key 등)는 절대 내보내지 않고 집계 숫자만 돌려준다.
 *
 * 저장소는 `public.year_end_votes` (supabase/year_end_votes.sql).
 * RLS 로 anon/authenticated 직접 접근은 막고, 서버의 service_role 만 읽고 쓴다.
 */

const CHOICES = ['palm', 'calendar', 'gwan'] as const
type VoteChoice = (typeof CHOICES)[number]
type VoteCounts = Record<VoteChoice, number>

type VoteSummary = {
  total: number
  counts: VoteCounts
  updatedAt: string
}

/** 브라우저가 만든 기기 키 — UUID 또는 영문·숫자·`:`·`_`·`-` 8~128자. */
const VOTER_KEY_PATTERN = /^[A-Za-z0-9:_-]{8,128}$/
/** 기기가 보낸 votedAt 허용 범위: 2026-12-01(KST) ~ 요청 시각 +1일. 밖이면 서버 시각. */
const VOTED_AT_MIN_MS = Date.parse('2026-12-01T00:00:00+09:00')
const VOTED_AT_MAX_FUTURE_MS = 24 * 60 * 60 * 1000

type VoteBody = {
  choice?: unknown
  voterKey?: unknown
  votedAt?: unknown
}

function isVoteChoice(value: unknown): value is VoteChoice {
  return typeof value === 'string' && (CHOICES as readonly string[]).includes(value)
}

function emptyCounts(): VoteCounts {
  return { palm: 0, calendar: 0, gwan: 0 }
}

function toCount(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0
}

function normalizeVotedAt(raw: unknown, nowMs: number): string {
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = Date.parse(raw)
    if (
      Number.isFinite(parsed) &&
      parsed >= VOTED_AT_MIN_MS &&
      parsed <= nowMs + VOTED_AT_MAX_FUTURE_MS
    ) {
      return new Date(parsed).toISOString()
    }
  }
  return new Date(nowMs).toISOString()
}

async function readVoteSummary(
  admin: ReturnType<typeof createSupabaseAdmin>
): Promise<VoteSummary> {
  const [palmRes, calendarRes, gwanRes, latestRes] = await Promise.all([
    admin
      .from('year_end_votes')
      .select('id', { count: 'exact', head: true })
      .eq('choice', 'palm'),
    admin
      .from('year_end_votes')
      .select('id', { count: 'exact', head: true })
      .eq('choice', 'calendar'),
    admin
      .from('year_end_votes')
      .select('id', { count: 'exact', head: true })
      .eq('choice', 'gwan'),
    admin
      .from('year_end_votes')
      .select('voted_at')
      .order('voted_at', { ascending: false })
      .limit(1),
  ])

  const firstError =
    palmRes.error ?? calendarRes.error ?? gwanRes.error ?? latestRes.error
  if (firstError) throw new Error(firstError.message)

  const counts: VoteCounts = {
    palm: toCount(palmRes.count),
    calendar: toCount(calendarRes.count),
    gwan: toCount(gwanRes.count),
  }
  const total = counts.palm + counts.calendar + counts.gwan
  const latestRow = Array.isArray(latestRes.data)
    ? (latestRes.data[0] as { voted_at?: unknown } | undefined)
    : undefined
  const latestAt =
    latestRow && typeof latestRow.voted_at === 'string' && latestRow.voted_at
      ? latestRow.voted_at
      : null

  return {
    total,
    counts,
    updatedAt: latestAt ?? new Date().toISOString(),
  }
}

/** GET /api/shared/year-end-vote — 공개 집계(개인 식별자 0). */
export async function GET(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`year-end-vote-get:${clientIp(request)}`, 120, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  try {
    const admin = createSupabaseAdmin()
    const summary = await readVoteSummary(admin)
    return sharedJson({
      total: summary.total,
      counts: summary.counts,
      updatedAt: summary.updatedAt,
    })
  } catch (err) {
    console.error(
      '[shared/year-end-vote] GET failed',
      err instanceof Error ? err.message : 'error'
    )
    return sharedError(502, 'Failed to read vote results', 'VOTE_STATS_FAILED')
  }
}

/** POST /api/shared/year-end-vote — 투표 1회 저장(중복 투표는 처음 선택 유지). */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }
  if (!allowRequest(`year-end-vote-post:${clientIp(request)}`, 30, 60_000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  let body: VoteBody
  try {
    body = (await request.json()) as VoteBody
  } catch {
    return sharedError(400, 'Invalid JSON', 'INVALID_JSON')
  }
  if (!body || typeof body !== 'object') {
    return sharedError(400, 'Invalid body', 'INVALID_BODY')
  }

  if (!isVoteChoice(body.choice)) {
    return sharedError(400, 'choice must be palm, calendar or gwan', 'INVALID_CHOICE')
  }
  const choice: VoteChoice = body.choice

  const voterKey = typeof body.voterKey === 'string' ? body.voterKey.trim() : ''
  if (!VOTER_KEY_PATTERN.test(voterKey)) {
    return sharedError(400, 'voterKey is invalid', 'INVALID_VOTER_KEY')
  }

  const nowMs = Date.now()
  const votedAt = normalizeVotedAt(body.votedAt, nowMs)

  try {
    const admin = createSupabaseAdmin()
    const { data: inserted, error } = await admin
      .from('year_end_votes')
      .upsert(
        { voter_key: voterKey, choice, voted_at: votedAt },
        { onConflict: 'voter_key', ignoreDuplicates: true }
      )
      .select('id')

    if (error) {
      console.error('[shared/year-end-vote] insert failed', error.code ?? error.message)
      return sharedError(502, 'Failed to record vote', 'VOTE_FAILED')
    }

    const duplicate = !Array.isArray(inserted) || inserted.length === 0

    // 저장 직후 집계를 함께 돌려주면 클라이언트가 바로 최신 참여 수를 보여 줄 수 있다.
    // (집계 조회만 실패해도 저장 자체는 성공으로 응답한다.)
    let stats: VoteSummary | null = null
    try {
      stats = await readVoteSummary(admin)
    } catch (summaryErr) {
      console.warn(
        '[shared/year-end-vote] summary after insert failed',
        summaryErr instanceof Error ? summaryErr.message : 'error'
      )
    }

    return sharedJson({ ok: true, duplicate, choice, stats })
  } catch (err) {
    console.error(
      '[shared/year-end-vote] POST error',
      err instanceof Error ? err.message : 'error'
    )
    return sharedError(500, 'Failed to record vote', 'VOTE_ERROR')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
