/**
 * 연말 3연타 티저 — 다음 업데이트 투표 저장소.
 *
 * ── 백엔드 실측 (2026-12-20) ─────────────────────────────────────────────
 * 저장소의 `supabase/*.sql`과 `app/api/shared/*` 어디에도 투표(vote/poll)
 * 테이블·라우트는 없다. 그래서 이 기능은 **DB 마이그레이션 없이**
 * 이 기기의 localStorage에만 내 선택을 저장한다.
 * 전체 누적 득표수처럼 서버에 없는 수치를 화면에 꾸며내지 않는다.
 *
 * ── 확장 지점 ────────────────────────────────────────────────────────────
 * 1) 서버 투표 API가 생기면 `NEXT_PUBLIC_YEAR_END_TEASER_VOTE_ENDPOINT`에
 *    URL을 지정하기만 하면 `submitYearEndVoteRemote()`가
 *    `POST { choice, votedAt }` JSON을 보내도록 되어 있다. (지금은 env가
 *    비어 있으므로 아무 요청도 보내지 않는다.)
 * 2) 포인트(+P) 지급은 실제 투표 API와 지급 원장이 연동되고 서버가 지급을
 *    확인해 줄 때 활성화한다. 그 전까지 화면에 +P 문구는 넣지 않는다.
 */
import { safeStorage } from '@/lib/safe-storage'
import { toKstCalendarDate } from '@/lib/kst-date'

export const YEAR_END_VOTE_STORAGE_KEY = 'year-end-teaser-vote-v1'

/** 후보 3개 — 선택형 손금 / 길일(택일) 캘린더 / AI 관상(선택형). */
export const TEASER_VOTE_CHOICES = ['palm', 'calendar', 'gwan'] as const
export type TeaserVoteChoice = (typeof TEASER_VOTE_CHOICES)[number]

export interface YearEndVoteRecord {
  choice: TeaserVoteChoice
  /** ISO 시각. 서버 연동 시에도 같은 필드를 그대로 보낸다. */
  votedAt: string
}

/** localStorage 한 곳에 저장된 내 투표만으로 계산한 결과. */
export interface YearEndVoteStats {
  counts: Record<TeaserVoteChoice, number>
  total: number
  pct: Record<TeaserVoteChoice, number>
  source: 'local'
}

export function isTeaserVoteChoice(value: unknown): value is TeaserVoteChoice {
  return typeof value === 'string' && (TEASER_VOTE_CHOICES as readonly string[]).includes(value)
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
}

/**
 * 이 기기에 저장된 투표만으로 득표·%를 계산한다(내부 참고용).
 * 화면에는 전체 집계가 서버 연동 전이므로 이 로컬 %를 표시하지 않는다.
 * 아직 투표하지 않았으면 total 0, 모든 pct 0 이다(가짜 기본값 없음).
 */
export function computeYearEndVoteStats(record: YearEndVoteRecord | null): YearEndVoteStats {
  const counts: Record<TeaserVoteChoice, number> = { palm: 0, calendar: 0, gwan: 0 }
  if (record && isTeaserVoteChoice(record.choice)) counts[record.choice] = 1
  const total = counts.palm + counts.calendar + counts.gwan
  const pct: Record<TeaserVoteChoice, number> = {
    palm: total ? Math.round((counts.palm / total) * 100) : 0,
    calendar: total ? Math.round((counts.calendar / total) * 100) : 0,
    gwan: total ? Math.round((counts.gwan / total) * 100) : 0,
  }
  return { counts, total, pct, source: 'local' }
}

/**
 * 서버 투표 API 확장 지점. `NEXT_PUBLIC_YEAR_END_TEASER_VOTE_ENDPOINT`가
 * 설정돼 있을 때만 전송하고, 실패해도 로컬 저장·화면 반영은 그대로 유지한다.
 */
export function submitYearEndVoteRemote(choice: TeaserVoteChoice, votedAt: string): void {
  if (typeof window === 'undefined') return
  const endpoint = process.env.NEXT_PUBLIC_YEAR_END_TEASER_VOTE_ENDPOINT
  if (!endpoint) return
  try {
    void fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ choice, votedAt }),
    }).catch(() => {
      /* 서버 연동 전·오프라인에서도 화면은 로컬 저장 기준으로 동작한다. */
    })
  } catch {
    /* ignore */
  }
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
