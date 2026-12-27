/**
 * 2027 맞춤 행운 부적 (Fortune Talisman) — 12종 카탈로그
 *
 * 가격 정책 (오빠 확정):
 *  - Pi Browser / Pi 결제 가능 환경: Pi 직접 결제만 허용 (포인트 구매 불가)
 *      · 일반 오행 5종·글로벌 수호동물 5종·중화권 倒福 기본: 5 Pi
 *      · 한국 정통 황지 재물 부적(스페셜): 10 Pi
 *  - Play 스토어 / 일반 웹: 포인트 결제만 허용
 *      · 일반 50P / 스페셜 100P
 *
 * 모든 문구는 `lib/i18n/talisman/*.ts` 의 17개국어 키를 사용한다.
 */

export const TALISMAN_YEAR = 2027
export const TALISMAN_WIDTH = 1080
export const TALISMAN_HEIGHT = 1920

export type TalismanElement = 'wood' | 'fire' | 'earth' | 'metal' | 'water'
export type TalismanCategory = 'kr' | 'global' | 'special'
export type TalismanTab = 'all' | TalismanCategory
export type TalismanLayout = 'kr' | 'global' | 'classic' | 'daofu'

export type TalismanId =
  | 'kr-wood'
  | 'kr-fire'
  | 'kr-earth'
  | 'kr-metal'
  | 'kr-water'
  | 'global-wood'
  | 'global-fire'
  | 'global-earth'
  | 'global-metal'
  | 'global-water'
  | 'kr-classic-wealth'
  | 'cn-daofu-2027'

export interface TalismanItem {
  id: TalismanId
  category: TalismanCategory
  layout: TalismanLayout
  /** 오행(오행 10종). 스페셜 2종은 null. */
  element: TalismanElement | null
  /** 부적 중앙 대표 한자(스페셜 倒福은 캔버스에서 180° 회전해 직접 그린다). */
  mainHanja: string
  /** 원본 베이스 이미지 (1080×1920 WebP, public/talisman) — 한국어 화면용. */
  image: string
  /** 갤러리 썸네일 (270×480 WebP) — 한국어 화면용. */
  thumb: string
  /** 비한국어(영어) 화면용 베이스 이미지 — 한글 문구를 뺀 영어판. 없으면 image 를 그대로 쓴다. */
  imageEn?: string
  /** 비한국어(영어) 화면용 썸네일. 없으면 thumb 를 그대로 쓴다. */
  thumbEn?: string
  pricePi: 5 | 10
  pricePoints: 50 | 100
  /** 일련번호 접두사. 예: `DT-2027` → `DT-2027-0482` */
  serialPrefix: string
  accent: string
  accentSoft: string
  nameKey: string
  meaningKey: string
  wishKey: string
}

export const TALISMAN_PI_PRODUCT_STANDARD = 'talisman:standard'
export const TALISMAN_PI_PRODUCT_SPECIAL = 'talisman:special'
export const TALISMAN_PI_PRICE_STANDARD = 5
export const TALISMAN_PI_PRICE_SPECIAL = 10
export const TALISMAN_POINTS_STANDARD = 50
export const TALISMAN_POINTS_SPECIAL = 100

/** 포인트/오행 순서 — 사주 화면과 동일. */
export const TALISMAN_ELEMENTS: TalismanElement[] = ['wood', 'fire', 'earth', 'metal', 'water']

export const TALISMAN_ITEMS: TalismanItem[] = [
  // ── 한국형 전통 럭셔리 5종 ─────────────────────────────────────
  {
    id: 'kr-wood',
    category: 'kr',
    layout: 'kr',
    element: 'wood',
    mainHanja: '開運',
    image: '/talisman/kr-wood.webp',
    thumb: '/talisman/thumbs/kr-wood.webp',
    imageEn: '/talisman/en/kr-wood.webp',
    thumbEn: '/talisman/en/thumbs/kr-wood.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-2027',
    accent: '#3fbf8a',
    accentSoft: 'rgba(63,191,138,0.25)',
    nameKey: 'talisman.name.kr-wood',
    meaningKey: 'talisman.meaning.wood',
    wishKey: 'talisman.wish.wood',
  },
  {
    id: 'kr-fire',
    category: 'kr',
    layout: 'kr',
    element: 'fire',
    mainHanja: '鴻運',
    image: '/talisman/kr-fire.webp',
    thumb: '/talisman/thumbs/kr-fire.webp',
    imageEn: '/talisman/en/kr-fire.webp',
    thumbEn: '/talisman/en/thumbs/kr-fire.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-2027',
    accent: '#e2552f',
    accentSoft: 'rgba(226,85,47,0.25)',
    nameKey: 'talisman.name.kr-fire',
    meaningKey: 'talisman.meaning.fire',
    wishKey: 'talisman.wish.fire',
  },
  {
    id: 'kr-earth',
    category: 'kr',
    layout: 'kr',
    element: 'earth',
    mainHanja: '萬福',
    image: '/talisman/kr-earth.webp',
    thumb: '/talisman/thumbs/kr-earth.webp',
    imageEn: '/talisman/en/kr-earth.webp',
    thumbEn: '/talisman/en/thumbs/kr-earth.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-2027',
    accent: '#dba33a',
    accentSoft: 'rgba(219,163,58,0.25)',
    nameKey: 'talisman.name.kr-earth',
    meaningKey: 'talisman.meaning.earth',
    wishKey: 'talisman.wish.earth',
  },
  {
    id: 'kr-metal',
    category: 'kr',
    layout: 'kr',
    element: 'metal',
    mainHanja: '招財',
    image: '/talisman/kr-metal.webp',
    thumb: '/talisman/thumbs/kr-metal.webp',
    imageEn: '/talisman/en/kr-metal.webp',
    thumbEn: '/talisman/en/thumbs/kr-metal.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-2027',
    accent: '#d9d4c4',
    accentSoft: 'rgba(217,212,196,0.22)',
    nameKey: 'talisman.name.kr-metal',
    meaningKey: 'talisman.meaning.metal',
    wishKey: 'talisman.wish.metal',
  },
  {
    id: 'kr-water',
    category: 'kr',
    layout: 'kr',
    element: 'water',
    mainHanja: '亨通',
    image: '/talisman/kr-water.webp',
    thumb: '/talisman/thumbs/kr-water.webp',
    imageEn: '/talisman/en/kr-water.webp',
    thumbEn: '/talisman/en/thumbs/kr-water.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-2027',
    accent: '#4f9fe0',
    accentSoft: 'rgba(79,159,224,0.25)',
    nameKey: 'talisman.name.kr-water',
    meaningKey: 'talisman.meaning.water',
    wishKey: 'talisman.wish.water',
  },

  // ── 글로벌 다크골드 수호동물 5종 ───────────────────────────────
  {
    id: 'global-wood',
    category: 'global',
    layout: 'global',
    element: 'wood',
    mainHanja: '木',
    image: '/talisman/global-wood.webp',
    thumb: '/talisman/thumbs/global-wood.webp',
    imageEn: '/talisman/en/global-wood.webp',
    thumbEn: '/talisman/en/thumbs/global-wood.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-G-2027',
    accent: '#3fbf8a',
    accentSoft: 'rgba(63,191,138,0.25)',
    nameKey: 'talisman.name.global-wood',
    meaningKey: 'talisman.meaning.wood',
    wishKey: 'talisman.wish.wood',
  },
  {
    id: 'global-fire',
    category: 'global',
    layout: 'global',
    element: 'fire',
    mainHanja: '火',
    image: '/talisman/global-fire.webp',
    thumb: '/talisman/thumbs/global-fire.webp',
    imageEn: '/talisman/en/global-fire.webp',
    thumbEn: '/talisman/en/thumbs/global-fire.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-G-2027',
    accent: '#e2552f',
    accentSoft: 'rgba(226,85,47,0.25)',
    nameKey: 'talisman.name.global-fire',
    meaningKey: 'talisman.meaning.fire',
    wishKey: 'talisman.wish.fire',
  },
  {
    id: 'global-earth',
    category: 'global',
    layout: 'global',
    element: 'earth',
    mainHanja: '土',
    image: '/talisman/global-earth.webp',
    thumb: '/talisman/thumbs/global-earth.webp',
    imageEn: '/talisman/en/global-earth.webp',
    thumbEn: '/talisman/en/thumbs/global-earth.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-G-2027',
    accent: '#dba33a',
    accentSoft: 'rgba(219,163,58,0.25)',
    nameKey: 'talisman.name.global-earth',
    meaningKey: 'talisman.meaning.earth',
    wishKey: 'talisman.wish.earth',
  },
  {
    id: 'global-metal',
    category: 'global',
    layout: 'global',
    element: 'metal',
    mainHanja: '金',
    image: '/talisman/global-metal.webp',
    thumb: '/talisman/thumbs/global-metal.webp',
    imageEn: '/talisman/en/global-metal.webp',
    thumbEn: '/talisman/en/thumbs/global-metal.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-G-2027',
    accent: '#d9d4c4',
    accentSoft: 'rgba(217,212,196,0.22)',
    nameKey: 'talisman.name.global-metal',
    meaningKey: 'talisman.meaning.metal',
    wishKey: 'talisman.wish.metal',
  },
  {
    id: 'global-water',
    category: 'global',
    layout: 'global',
    element: 'water',
    mainHanja: '水',
    image: '/talisman/global-water.webp',
    thumb: '/talisman/thumbs/global-water.webp',
    imageEn: '/talisman/en/global-water.webp',
    thumbEn: '/talisman/en/thumbs/global-water.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-G-2027',
    accent: '#4f9fe0',
    accentSoft: 'rgba(79,159,224,0.25)',
    nameKey: 'talisman.name.global-water',
    meaningKey: 'talisman.meaning.water',
    wishKey: 'talisman.wish.water',
  },

  // ── 스페셜 2종 ────────────────────────────────────────────────
  {
    id: 'kr-classic-wealth',
    category: 'special',
    layout: 'classic',
    element: null,
    mainHanja: '財',
    image: '/talisman/kr-classic-wealth.webp',
    thumb: '/talisman/thumbs/kr-classic-wealth.webp',
    imageEn: '/talisman/en/kr-classic-wealth.webp',
    thumbEn: '/talisman/en/thumbs/kr-classic-wealth.webp',
    pricePi: TALISMAN_PI_PRICE_SPECIAL,
    pricePoints: TALISMAN_POINTS_SPECIAL,
    serialPrefix: 'DT-KR-2027',
    accent: '#e7bd57',
    accentSoft: 'rgba(231,189,87,0.25)',
    nameKey: 'talisman.name.kr-classic-wealth',
    meaningKey: 'talisman.meaning.wealth',
    wishKey: 'talisman.wish.wealth',
  },
  {
    id: 'cn-daofu-2027',
    category: 'special',
    layout: 'daofu',
    element: null,
    mainHanja: '福',
    image: '/talisman/cn-daofu-2027.webp',
    thumb: '/talisman/thumbs/cn-daofu-2027.webp',
    pricePi: TALISMAN_PI_PRICE_STANDARD,
    pricePoints: TALISMAN_POINTS_STANDARD,
    serialPrefix: 'DT-CN-2027',
    accent: '#f5c542',
    accentSoft: 'rgba(245,197,66,0.25)',
    nameKey: 'talisman.name.cn-daofu-2027',
    meaningKey: 'talisman.meaning.daofu',
    wishKey: 'talisman.wish.daofu',
  },
]

/**
 * 화면 언어에 맞는 부적 베이스 이미지.
 * 한국어(ko)는 기존 한글 문구판 그대로, 그 밖의 언어는 한글을 뺀 영어판(imageEn)을 쓴다.
 * (영어판이 없는 항목 — cn-daofu 처럼 한글이 없는 부적 — 은 원본을 그대로 쓴다.)
 */
export function talismanImageFor(item: TalismanItem, language: string): string {
  return language === 'ko' ? item.image : (item.imageEn ?? item.image)
}

/** 화면 언어에 맞는 부적 썸네일. 규칙은 talismanImageFor 와 같다. */
export function talismanThumbFor(item: TalismanItem, language: string): string {
  return language === 'ko' ? item.thumb : (item.thumbEn ?? item.thumb)
}

export function getTalismanById(id: string | null | undefined): TalismanItem | null {
  if (!id) return null
  return TALISMAN_ITEMS.find((item) => item.id === id) ?? null
}

export function talismansForTab(tab: TalismanTab): TalismanItem[] {
  if (tab === 'all') return TALISMAN_ITEMS
  return TALISMAN_ITEMS.filter((item) => item.category === tab)
}

export function piProductIdForTalisman(item: TalismanItem): string {
  return item.pricePi >= TALISMAN_PI_PRICE_SPECIAL
    ? TALISMAN_PI_PRODUCT_SPECIAL
    : TALISMAN_PI_PRODUCT_STANDARD
}

export function talismanPointsForItem(item: TalismanItem): number {
  return item.pricePoints
}

/**
 * 사주 오행 개수에서 부족한 오행을 고른다.
 * 없는 오행(0개)을 먼저, 없으면 가장 적은 오행을 고른다.
 * 동점이면 목→화→토→금→수 순서를 따른다.
 */
export function recommendElementFromCounts(
  counts: Partial<Record<TalismanElement, number>> | null | undefined
): TalismanElement {
  if (!counts) return 'wood'
  let best: TalismanElement = 'wood'
  let bestCount = Number.POSITIVE_INFINITY
  for (const el of TALISMAN_ELEMENTS) {
    const value = Number(counts[el] ?? 0)
    if (value < bestCount) {
      bestCount = value
      best = el
    }
  }
  return best
}

/** 결정적 4자리 번호 (같은 사람·같은 부적이면 항상 같은 번호). */
export function deterministicSerialDigits(seed: string): string {
  let hash = 0x811c9dc5
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  const value = (hash % 9999) + 1
  return String(value).padStart(4, '0')
}

/**
 * 일련번호 전체(`DT-2027-0482`)를 만든다.
 * 연도·부적·이름·생년월일을 섞어 결정적으로 만든다.
 */
export function buildTalismanSerial(
  item: TalismanItem,
  parts: { nickname?: string | null; birthKey?: string | null }
): string {
  const seed = [
    item.id,
    item.serialPrefix,
    String(TALISMAN_YEAR),
    (parts.nickname ?? '').trim().toLowerCase(),
    (parts.birthKey ?? '').trim(),
  ].join('|')
  return `${item.serialPrefix}-${deterministicSerialDigits(seed)}`
}

/** 화면 표시용 `NO. DT-2027-0482`. */
export function formatTalismanSerial(serial: string): string {
  return `NO. ${serial}`
}
