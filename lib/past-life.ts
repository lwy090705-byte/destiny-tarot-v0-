/**
 * 📜 전생 리포트 (Past Life Archive) — 결정론적 매칭 엔진
 * ─────────────────────────────────────────────────────────────────────────────
 * 입력은 생년월일 하나뿐(출생시간·성별·이름·사진 없음).
 * 기존 사주 엔진(`computeSajuChart`)의 일주(일간 10 × 일지 12 → 60갑자)와
 * 양력 출생월(1~12)을 조합한 720칸을 해시 순열로 24종에 균등 배정한다.
 *
 *   cell = day60 × 12 + (solarMonth − 1)       // 0..719
 *   hash = (cell × 137 + 53) mod 720           // 137은 720과 서로소 → 전단사
 *   type = 누적 가중치(types 배열 순서 PL01→PL24)에서 hash < cum[i] 인 첫 유형
 *
 * 같은 생일이면 언제 몇 번을 계산해도 같은 카드가 나오며 외부 API·LLM 호출은 0건이다.
 * 설계·검증: design/past-life-spec-2026-12-20 (39/39 PASS).
 */

import { computeSajuChart } from './saju-engine'
import pastLifeData from './past-life-data.ko-en.json'

export const PAST_LIFE_MOD = 720
export const PAST_LIFE_MULTIPLIER = 137
export const PAST_LIFE_OFFSET = 53
export const PAST_LIFE_COST = 10

export type PastLifeLang = 'ko' | 'en'
export type PastLifeTier = 'common' | 'uncommon' | 'rare' | 'legendary'
export type PastLifeStatKey = 'intuition' | 'wealth' | 'charisma' | 'bond'

export interface PastLifeStats {
  intuition: number
  wealth: number
  charisma: number
  bond: number
}

export interface PastLifeCopy {
  title: string
  pastJob: string
  tagline: string
  story: string[]
  advice2027: string[]
  easyMeaning: string
}

export interface PastLifeType {
  id: string
  arcana: string
  slug: string
  hanja: string
  hanjaKo: string
  hanjaEn: string
  tier: PastLifeTier
  rarity: number
  weight: number
  stats: PastLifeStats
  ko: PastLifeCopy
  en: PastLifeCopy
}

export const PAST_LIFE_TYPES = pastLifeData.types as PastLifeType[]
export const PAST_LIFE_STAT_KEYS: PastLifeStatKey[] = ['intuition', 'wealth', 'charisma', 'bond']
export const PAST_LIFE_TYPE_CODE_RE = /^PL(0[1-9]|1[0-9]|2[0-4])$/

const TYPE_BY_ID: Record<string, PastLifeType> = Object.fromEntries(
  PAST_LIFE_TYPES.map((t) => [t.id, t]),
)

/** (일간 0..9, 일지 0..11) → 60갑자 인덱스 0..59 (같은 음양 쌍만 유효) */
export function daySexagenaryIndex(stemIndex: number, branchIndex: number): number {
  const stem = ((stemIndex % 10) + 10) % 10
  const branch = ((branchIndex % 12) + 12) % 12
  for (let i = 0; i < 60; i += 1) {
    if (i % 10 === stem && i % 12 === branch) return i
  }
  throw new Error(`invalid stem/branch pair: ${stemIndex}/${branchIndex}`)
}

/** 생년월일 유효성(양력 기준 · 만세력 지원 범위 1900~2100, 폼은 1926~2026 사용) */
export function isValidPastLifeDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false
  if (year < 1900 || year > 2050) return false
  if (month < 1 || month > 12) return false
  if (day < 1 || day > 31) return false
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return day <= last
}

export interface PastLifeMatch {
  type: PastLifeType
  hash: number
  day60: number
  stemIndex: number
  branchIndex: number
  /** 양력으로 환산된 생년월일 */
  solar: { year: number; month: number; day: number }
}

/** (year, month, day[, isLunar]) → hash(0..719). 출생시간·성별은 의도적으로 받지 않는다. */
export function pastLifeHash(year: number, month: number, day: number, isLunar = false): number {
  return computePastLife(year, month, day, isLunar).hash
}

/** hash → 24종 중 하나 (반드시 types 배열 순서 PL01→PL24 로 누적) */
export function resolvePastLifeType(hash: number): PastLifeType {
  const types = PAST_LIFE_TYPES
  let acc = 0
  for (const t of types) {
    acc += t.weight
    if (hash < acc) return t
  }
  return types[types.length - 1]
}

/**
 * 생년월일 → 전생 유형.
 * hour 를 넘기지 않는다 → 항상 정오 기준·같은 날짜 = 같은 일진.
 * 음력이면 사주 엔진의 lunarToSolar 로 양력 환산 후 동일 규칙을 쓴다.
 */
export function computePastLife(
  year: number,
  month: number,
  day: number,
  isLunar = false,
): PastLifeMatch {
  const chart = computeSajuChart(year, month, day, undefined, { isLunar })
  const stemIndex = chart.dayPillar.stemIndex
  const branchIndex = chart.dayPillar.branchIndex
  const day60 = daySexagenaryIndex(stemIndex, branchIndex)
  const solar = chart.solar
  const cell = day60 * 12 + (solar.month - 1)
  const hash = (((cell * PAST_LIFE_MULTIPLIER + PAST_LIFE_OFFSET) % PAST_LIFE_MOD) + PAST_LIFE_MOD) % PAST_LIFE_MOD
  return {
    type: resolvePastLifeType(hash),
    hash,
    day60,
    stemIndex,
    branchIndex,
    solar: { year: solar.year, month: solar.month, day: solar.day },
  }
}

export function isValidPastLifeCode(raw: string | null | undefined): boolean {
  return PAST_LIFE_TYPE_CODE_RE.test(String(raw ?? '').trim().toUpperCase())
}

/** 유형 코드(PL01~PL24)로 카드 데이터를 찾는다 — 생일 계산 없이 링크 프리뷰용 */
export function getPastLifeTypeById(raw: string | null | undefined): PastLifeType | null {
  const code = String(raw ?? '').trim().toUpperCase()
  if (!PAST_LIFE_TYPE_CODE_RE.test(code)) return null
  return TYPE_BY_ID[code] ?? null
}

/**
 * 생일 미노출 초대 링크 — ref(6자리 추천인 코드) + pl(유형 코드)만 담는다.
 * 생년월일·출생시간·성별·이름·닉네임은 절대 넣지 않는다.
 */
export function buildPastLifeInviteUrl(referralCode: string | null | undefined, typeId: string): string {
  // 본진 주소가 기본. 화면의 origin+pathname 을 쓰되 PiNet 래퍼(*.pinet.com) 안에서는
  // 링크 미리보기가 Pi 로 덮이므로 본진(마법사 카드) 주소로 공유한다.
  // Play 스토어 빌드·localhost 는 그대로 둔다.
  let base = 'https://www.destiny-tarot.kr/'
  if (typeof window !== 'undefined') {
    const { hostname, origin, pathname } = window.location
    if (!/(^|\.)pinet\.com$/i.test(String(hostname ?? '').trim())) {
      base = `${origin}${pathname || '/'}`
    }
  }
  const params = new URLSearchParams()
  const ref = String(referralCode ?? '').trim().toUpperCase()
  if (/^[A-Z0-9]{6}$/.test(ref)) params.set('ref', ref)
  if (isValidPastLifeCode(typeId)) params.set('pl', typeId.toUpperCase())
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
}

/**
 * 두 전생 유형의 궁합 지수(55~99) — 능력치 4종의 차이만으로 결정론적으로 계산.
 * 같은 유형이면 99. 비용 0원, 같은 매핑 데이터만 사용한다.
 */
export function pastLifeHarmony(a: PastLifeType, b: PastLifeType): number {
  const diff =
    PAST_LIFE_STAT_KEYS.reduce((sum, k) => sum + Math.abs(a.stats[k] - b.stats[k]), 0) /
    PAST_LIFE_STAT_KEYS.length
  const score = Math.round(100 - diff * 0.85)
  return Math.max(55, Math.min(99, score))
}

/** 희귀도 배지 등급 키 — 라벨은 i18n `pl.tier.*` */
export function pastLifeTierKey(tier: PastLifeTier): string {
  return `pl.tier.${tier}`
}

/** i18n 키 헬퍼 — `pl.type.PL13.title` 등 */
export function pastLifeKey(typeId: string, field: 'title' | 'pastJob' | 'tagline' | 'easy'): string {
  return `pl.type.${typeId}.${field}`
}
export function pastLifeLineKey(
  typeId: string,
  field: 'story' | 'advice',
  index: number,
): string {
  return `pl.type.${typeId}.${field}.${index}`
}
