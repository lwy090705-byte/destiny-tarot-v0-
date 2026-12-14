import type { Language } from './i18n'

/**
 * 이번 주 행운번호 — 내 번호 기록 (최근 10회)
 *
 * 추첨이 끝나면 뽑힌 번호를 이 기기의 localStorage에만 저장합니다.
 * 서버·DB로는 아무것도 보내지 않으며, 기록은 브라우저를 지우면 함께 사라집니다.
 * 저장된 값은 읽을 때 다시 검사하기 때문에, 손상되었거나 예전 형식의 값이
 * 들어 있어도 화면이 깨지지 않고 해당 항목만 조용히 건너뜁니다.
 */

export const LUCKY_HISTORY_STORAGE_KEY = 'dt_lucky_history_v1'
export const LUCKY_HISTORY_LIMIT = 10

export type LuckyGameKind = 'lotto645' | 'pension720' | 'powerball' | 'megamillions'

const GAME_KINDS: LuckyGameKind[] = ['lotto645', 'pension720', 'powerball', 'megamillions']

export interface LuckyHistoryGame {
  kind: LuckyGameKind
  main: number[]
  special?: number
  group?: number
}

export interface LuckyHistoryEntry {
  id: string
  /** ISO 8601 날짜·시각 (예: 2026-12-07T03:55:12.000Z) */
  createdAt: string
  gameType: LuckyGameKind
  games: LuckyHistoryGame[]
}

export interface LuckyHistoryDraft {
  gameType: LuckyGameKind
  games: LuckyHistoryGame[]
}

export function isLuckyGameKind(value: unknown): value is LuckyGameKind {
  return typeof value === 'string' && (GAME_KINDS as string[]).includes(value)
}

function asInteger(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) return null
  return value
}

/** 복권 종류별로 나올 수 있는 번호 범위 */
function normalizeGame(value: unknown): LuckyHistoryGame | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  if (!isLuckyGameKind(raw.kind)) return null
  if (!Array.isArray(raw.main)) return null

  const kind = raw.kind
  const mainMax = kind === 'lotto645' ? 45 : kind === 'powerball' ? 69 : kind === 'megamillions' ? 70 : 9
  const mainMin = kind === 'pension720' ? 0 : 1
  const mainLength = kind === 'powerball' || kind === 'megamillions' ? 5 : 6

  if (raw.main.length !== mainLength) return null
  const main: number[] = []
  for (const item of raw.main) {
    const number = asInteger(item, mainMin, mainMax)
    if (number === null) return null
    main.push(number)
  }

  const game: LuckyHistoryGame = { kind, main }

  if (kind === 'pension720') {
    const group = asInteger(raw.group, 1, 5)
    if (group === null) return null
    game.group = group
    return game
  }

  const specialMax = kind === 'powerball' ? 26 : kind === 'megamillions' ? 25 : 45
  const special = asInteger(raw.special, 1, specialMax)
  if (special === null) return null
  game.special = special
  return game
}

function normalizeEntry(value: unknown): LuckyHistoryEntry | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  if (typeof raw.id !== 'string' || raw.id.length === 0 || raw.id.length > 80) return null
  if (typeof raw.createdAt !== 'string') return null
  const time = Date.parse(raw.createdAt)
  if (!Number.isFinite(time)) return null
  if (!Array.isArray(raw.games) || raw.games.length < 1 || raw.games.length > 5) return null

  const games: LuckyHistoryGame[] = []
  for (const item of raw.games) {
    const game = normalizeGame(item)
    if (!game) return null
    games.push(game)
  }

  return {
    id: raw.id,
    createdAt: new Date(time).toISOString(),
    gameType: isLuckyGameKind(raw.gameType) ? raw.gameType : games[0].kind,
    games,
  }
}

function createHistoryId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID()
    }
  } catch {
    /* randomUUID를 막은 브라우저는 아래 폴백을 쓴다 */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

/** 저장된 기록을 최신순으로 읽는다. 저장소가 없거나 값이 깨졌으면 빈 배열. */
export function readLuckyHistory(): LuckyHistoryEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(LUCKY_HISTORY_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    const seen = new Set<string>()
    const entries: LuckyHistoryEntry[] = []
    for (const item of parsed) {
      const entry = normalizeEntry(item)
      if (!entry || seen.has(entry.id)) continue
      seen.add(entry.id)
      entries.push(entry)
      if (entries.length >= LUCKY_HISTORY_LIMIT) break
    }
    return entries
  } catch {
    return []
  }
}

function writeLuckyHistory(entries: LuckyHistoryEntry[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LUCKY_HISTORY_STORAGE_KEY, JSON.stringify(entries))
  } catch {
    /* 저장 공간이 꽉 찼거나 저장소를 막은 브라우저는 조용히 넘어간다 */
  }
}

/** 새 기록을 맨 앞에 넣고 최대 10건만 남긴 뒤, 갱신된 목록을 돌려준다. */
export function appendLuckyHistory(draft: LuckyHistoryDraft): LuckyHistoryEntry[] {
  const entry: LuckyHistoryEntry = {
    id: createHistoryId(),
    createdAt: new Date().toISOString(),
    gameType: draft.gameType,
    games: draft.games.map((game) => ({ ...game, main: [...game.main] })),
  }
  const next = [entry, ...readLuckyHistory()].slice(0, LUCKY_HISTORY_LIMIT)
  writeLuckyHistory(next)
  return next
}

export function removeLuckyHistoryEntry(id: string): LuckyHistoryEntry[] {
  const next = readLuckyHistory().filter((entry) => entry.id !== id)
  writeLuckyHistory(next)
  return next
}

export function clearLuckyHistory(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(LUCKY_HISTORY_STORAGE_KEY)
  } catch {
    /* 저장소를 막은 브라우저는 조용히 넘어간다 */
  }
}

/** 앱 언어 → 날짜 표기 로케일 */
const HISTORY_LOCALES: Record<Language, string> = {
  ko: 'ko-KR',
  en: 'en-US',
  ja: 'ja-JP',
  zh: 'zh-CN',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  pt: 'pt-BR',
  hi: 'hi-IN',
  vi: 'vi-VN',
  th: 'th-TH',
  id: 'id-ID',
  tl: 'fil-PH',
  tr: 'tr-TR',
  ar: 'ar-SA',
  bn: 'bn-BD',
  ru: 'ru-RU',
}

/**
 * "며칠에 뽑았는지"가 한눈에 보이도록 날짜·요일·시각을 그 언어의 표기법으로 만든다.
 * 예) ko → "12월 7일 (월) 03:55", en → "Mon, December 7 at 03:55"
 * 해가 바뀐 기록은 연도까지 붙인다.
 */
export function formatLuckyHistoryStamp(
  iso: string,
  language: Language,
  now: Date = new Date()
): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''

  const options: Intl.DateTimeFormatOptions = {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }
  if (date.getFullYear() !== now.getFullYear()) options.year = 'numeric'

  const locale = HISTORY_LOCALES[language] ?? 'en-US'
  try {
    return new Intl.DateTimeFormat(locale, options).format(date)
  } catch {
    try {
      return date.toLocaleString()
    } catch {
      return ''
    }
  }
}
