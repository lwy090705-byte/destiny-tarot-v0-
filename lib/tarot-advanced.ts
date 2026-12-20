import { formatMonthPeriodKey, formatTodayKey, formatYearPeriodKey } from './fortune-seed'

/**
 * 타로 심화 업그레이드 — 스프레드 · 고민 주제 · 정/역방향의 공용 타입과 규칙.
 *
 * 외부 유료 AI API 없이 앱 내부의 구조화 로직(고민 주제 × 스프레드 위치 × 정/역방향)만으로
 * 리딩을 조합하기 위한 기준값을 모아 둔다. UI(components/tarot-section.tsx),
 * 리딩 생성(lib/fortune-tarot-bundle.ts), 문장 풀(lib/tarot-upgrade-content.ts)이
 * 같은 값을 공유한다.
 */

/** 배열법(스프레드) 3종 — 원카드 · 쓰리카드 · 파이브카드 */
export type TarotSpreadType = 'one' | 'three' | 'five'

/** 카드 방향 */
export type TarotOrientation = 'upright' | 'reversed'

/** 고민 주제 프리셋 4종 */
export type TarotConcernTopic = 'love' | 'work' | 'money' | 'today'

/** 스프레드 자리 종류 — 문장 풀의 position 렌즈 키와 1:1 대응 */
export type TarotPositionKind =
  | 'card'
  | 'past'
  | 'present'
  | 'future'
  | 'current'
  | 'hidden'
  | 'advice'
  | 'influence'
  | 'outcome'

/** 고민 입력 최대 글자 수(한 줄) */
export const CONCERN_MAX_LENGTH = 90

/** 역방향이 나올 확률(백분율) — 기간 키와 카드·자리로 결정되는 고정 난수 */
export const REVERSED_CHANCE_PERCENT = 35

export const SPREAD_CARD_COUNT: Record<TarotSpreadType, number> = {
  one: 1,
  three: 3,
  five: 5,
}

/** 스프레드별 위치 종류(카드 뽑는 순서와 같다) */
export const SPREAD_POSITION_KINDS: Record<TarotSpreadType, TarotPositionKind[]> = {
  one: ['card'],
  three: ['past', 'present', 'future'],
  five: ['current', 'hidden', 'advice', 'influence', 'outcome'],
}

/** 스프레드별 위치 라벨 i18n 키 */
export const SPREAD_POSITION_LABEL_KEYS: Record<TarotSpreadType, string[]> = {
  one: ['tarot.card'],
  three: ['tarot.past', 'tarot.present', 'tarot.future'],
  five: [
    'tarot.position.current',
    'tarot.position.hidden',
    'tarot.position.advice',
    'tarot.position.influence',
    'tarot.position.outcome',
  ],
}

export const SPREAD_ORDER: TarotSpreadType[] = ['one', 'three', 'five']

/** 스프레드 버튼의 이름·설명 i18n 키 */
export const SPREAD_META: Record<TarotSpreadType, { nameKey: string; descKey: string }> = {
  one: { nameKey: 'tarot.spread.one.name', descKey: 'tarot.spread.one.desc' },
  three: { nameKey: 'tarot.spread.three.name', descKey: 'tarot.spread.three.desc' },
  five: { nameKey: 'tarot.spread.five.name', descKey: 'tarot.spread.five.desc' },
}

/** 고민 프리셋 칩 4종 — 칩 라벨 키와 클릭 시 채워지는 문장 키 */
export const CONCERN_PRESETS: {
  id: TarotConcernTopic
  chipKey: string
  textKey: string
}[] = [
  { id: 'love', chipKey: 'tarot.concern.preset.love', textKey: 'tarot.concern.presetText.love' },
  { id: 'work', chipKey: 'tarot.concern.preset.work', textKey: 'tarot.concern.presetText.work' },
  { id: 'money', chipKey: 'tarot.concern.preset.money', textKey: 'tarot.concern.presetText.money' },
  { id: 'today', chipKey: 'tarot.concern.preset.today', textKey: 'tarot.concern.presetText.today' },
]

/** 주제 라벨 i18n 키(결과 화면 배지) */
export const CONCERN_TOPIC_LABEL_KEYS: Record<TarotConcernTopic, string> = {
  love: 'tarot.concern.preset.love',
  work: 'tarot.concern.preset.work',
  money: 'tarot.concern.preset.money',
  today: 'tarot.concern.preset.today',
}

/** 카테고리(연애·재물·진로·건강)를 골랐을 때 고민 주제를 따로 고르지 않으면 쓰는 기본 주제 */
export const DEFAULT_TOPIC_BY_TAROT_TYPE: Record<string, TarotConcernTopic> = {
  love: 'love',
  wealth: 'money',
  career: 'work',
  health: 'today',
}

/** 고민 입력을 한 줄·최대 글자 수로 정리한다(제어문자 제거, 줄바꿈 → 공백). */
export function sanitizeConcernText(raw: string): string {
  return raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .slice(0, CONCERN_MAX_LENGTH)
}

/** 카드가 뒤집힐 확률을 결정하는 고정 해시(문자열 → 32bit) */
function fnv1a(str: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/**
 * 이 카드가 이 자리에서 역방향으로 나오는지 결정한다.
 * 같은 기간·같은 카드·같은 자리면 언제나 같은 방향이 나오므로(기간별 리딩 캐시와도 일치),
 * 화면을 다시 열어도 리딩이 흔들리지 않는다.
 */
export function isReversedDraw(cardId: number, slotIndex: number, periodKey: string): boolean {
  let x =
    (fnv1a(periodKey) ^
      Math.imul(cardId + 1, 0x9e3779b1) ^
      Math.imul(slotIndex + 1, 0x85ebca6b)) >>>
    0
  x ^= x >>> 16
  x = Math.imul(x, 0x7feb352d)
  x ^= x >>> 15
  x = Math.imul(x, 0x846ca68b)
  x ^= x >>> 16
  return (x >>> 0) % 100 < REVERSED_CHANCE_PERCENT
}

/** 기간(오늘/이번 달/올해)에 맞는 방향 결정용 기간 키 */
export function getOrientationPeriodKey(
  period: 'daily' | 'monthly' | 'yearly',
  now: Date = new Date()
): string {
  if (period === 'monthly') return formatMonthPeriodKey(now)
  if (period === 'yearly') return formatYearPeriodKey(now)
  return formatTodayKey(now)
}

/** 방향 배열을 캐시 키에 넣을 짧은 문자열로 바꾼다(예: 'uruur') */
export function encodeOrientations(flags: boolean[]): string {
  return flags.map((reversed) => (reversed ? 'r' : 'u')).join('')
}

/** 고민 주제 라벨을 현재 언어의 t()로 얻는다 */
export function concernTopicLabel(topic: TarotConcernTopic, t: (key: string) => string): string {
  return t(CONCERN_TOPIC_LABEL_KEYS[topic])
}
