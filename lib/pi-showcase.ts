/**
 * 『Pi 앱 쇼케이스』(/pi-apps) — 공용 상수·타입·시드·입력 검증.
 *
 * ── 롤백 스위치 ───────────────────────────────────────────────
 * 이 기능 전체(하단바 `Pi 앱` 탭 · 프로필 `친구 초대 · 추천` 카드 ·
 * `/pi-apps` 라우트 · `/api/shared/pi-apps/*` · `/api/admin/pi-apps`)는
 * `NEXT_PUBLIC_ENABLE_PI_APPS_SHOWCASE=true` 일 때만 켜진다.
 * 기본값은 꺼짐(false)이며, 값을 지우거나 false 로 두고 다시 빌드하면
 * 기존 5탭(홈화면·커뮤니티·후원·추천·프로필)과 기존 프로필 화면으로 100% 돌아간다.
 *
 * 이 파일은 **클라이언트·서버 양쪽에서** import 된다(비밀값·DB 코드 없음).
 */

export const PI_APPS_SHOWCASE_FLAG =
  process.env.NEXT_PUBLIC_ENABLE_PI_APPS_SHOWCASE === 'true'

/** 빌드 시 고정된 플래그 값. 런타임 env 변경이 아니라 재빌드로 켜고 끈다. */
export function isPiAppsShowcaseEnabled(): boolean {
  return PI_APPS_SHOWCASE_FLAG
}

/** 목록은 주간 10칸, 화면은 한 페이지에 5칸씩 미리보기(2페이지). */
export const PI_SHOWCASE_SLOTS = 10
export const PI_SHOWCASE_PAGE_SIZE = 5

/** 카드 신고 접수 메일(운영팀 — lib/business-info.ts 와 같은 주소). */
export const PI_SHOWCASE_REPORT_EMAIL = 'lwy090705@gmail.com'

/** 신청 폼 글자 수 제한. */
export const PI_SHOWCASE_LIMITS = {
  nameMin: 2,
  nameMax: 40,
  taglineMax: 60,
  urlMax: 200,
  iconUrlMax: 300,
} as const

/** ── 아이콘 업로드(서버 업로드 전용) ─────────────────────────────────
 * - 공개 읽기 버킷 하나만 사용하고, 쓰기는 서버(서비스 롤)만 한다(익명 정책 없음).
 * - SVG 는 XSS 위험 때문에 절대 받지 않는다(PNG/JPEG/WebP 매직 바이트만).
 */
export const PI_SHOWCASE_ICON_BUCKET = 'pi-showcase-icons'
export const PI_SHOWCASE_ICON_MAX_BYTES = 2 * 1024 * 1024
export const PI_SHOWCASE_ICON_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const
export type PiShowcaseIconMime = (typeof PI_SHOWCASE_ICON_MIME_TYPES)[number]
export type PiShowcaseIconExt = 'png' | 'jpg' | 'webp'

/**
 * 파일 앞부분(매직 바이트)만으로 실제 이미지 종류를 판별한다.
 * PNG `89 50 4E 47 0D 0A 1A 0A` · JPEG `FF D8 FF` · WebP `RIFF....WEBP`.
 * 그 외(SVG·HTML·스크립트 등)는 전부 null.
 */
export function detectShowcaseIconType(
  bytes: Uint8Array
): { mime: PiShowcaseIconMime; ext: PiShowcaseIconExt } | null {
  if (!bytes || bytes.length < 12) return null
  // PNG
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' }
  }
  // JPEG
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' }
  }
  // WebP (RIFF....WEBP)
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' }
  }
  return null
}

export type PiShowcaseApp = {
  id: string
  appName: string
  /** 시드 앱의 앱 이름이 언어별로 다를 때(햄찌팡! → Hamjjipang!) 쓰는 17개국어 키. 신청 앱은 null. */
  nameKey: string | null
  /** 신청자가 쓴 한 줄 소개 원문(시드 앱은 한국어 기본값). */
  tagline: string
  /** 시드 앱은 17개국어 문구 키를 함께 갖는다. 신청 앱은 null. */
  taglineKey: string | null
  iconUrl: string | null
  appUrl: string
  isSeed: boolean
  clickCount: number
}

export type PiShowcaseFeatured = PiShowcaseApp & {
  /** 이번 주 FEATURED 가 끝나기까지 남은 일수(D-N). 주말(일요일) 기준. */
  daysLeft: number
  /** 유료 대표 앱이 비어 있어 자사 앱이 자동 로테이션 중인지. */
  autoRotate: boolean
}

export type PiShowcasePayload = {
  ok: true
  source: 'db' | 'seed'
  slots: number
  pageSize: number
  apps: PiShowcaseApp[]
  featured: PiShowcaseFeatured | null
  generatedAt: string
}

/**
 * DB 미적용·미연결 환경에서도 프리뷰가 깔끔하게 뜨도록 하는 시드 앱 3종(자사 앱만).
 * 2027-01-01 오픈에서는 PIWORKS STUDIO(seed-piworks)를 제외한다(Pi.authenticate 계정 팝업 원인 수정 후 재추가).
 * 주소는 모두 실제 Pi 메인넷 `.pinet.com` 주소다.
 */
export const PI_SHOWCASE_SEED_APPS: PiShowcaseApp[] = [
  {
    id: 'seed-hamjjipang',
    appName: '햄찌팡!',
    nameKey: 'piApps.seed.hamjjipangName',
    tagline: '1분 두뇌 게임 · 스포츠 7종 · 전세계 랭킹',
    taglineKey: 'piApps.seed.hamjjipang',
    iconUrl: '/pi-apps/hamjjipang.webp',
    appUrl: 'https://hamjjipang7859.pinet.com',
    isSeed: true,
    clickCount: 0,
  },
  {
    id: 'seed-robot',
    appName: 'Global Robot Hub',
    nameKey: null,
    tagline: '전세계 로봇 33종 비교 · 뉴스 · ROI 분석',
    taglineKey: 'piApps.seed.robot',
    iconUrl: '/pi-apps/icon-robot-v2.webp',
    appUrl: 'https://globalrobothub7090.pinet.com',
    isSeed: true,
    clickCount: 0,
  },
  {
    id: 'seed-travel',
    appName: 'World Travel with Pi',
    nameKey: null,
    tagline: '12개국어 AI 여행 플래너 · 항공 · 숙소',
    taglineKey: 'piApps.seed.travel',
    iconUrl: '/pi-apps/icon-travel-v2.webp',
    appUrl: 'https://worldtravelwithp8180.pinet.com',
    isSeed: true,
    clickCount: 0,
  },
]

/** 유료 대표 앱이 없는 주에 자동 로테이션되는 자사 앱. */
export const PI_SHOWCASE_SEED_FEATURED_ID = 'seed-hamjjipang'

/**
 * 쇼케이스 아트 에셋(삼돌이 시안에서 크롭한 원본 비주얼).
 * - hero: 수정구슬·타로카드 3장·확성기·월계수·보라 네온 파동 (가운데 한글은 제거 → 살아 있는 17개국어 타이틀을 올린다)
 * - hamArt / hamBg: FEATURED `햄찌팡!` 전용 — 왼쪽 체커기 레이싱 햄스터 / 오른쪽 체커기·속도선 배경
 * - travelBeach: World Travel with Pi 카드 오른쪽 야자수 해변 스트립
 */
export const PI_SHOWCASE_ART = {
  hero: '/pi-apps/hero-bg.webp',
  hamArt: '/pi-apps/ham-featured-art.webp',
  hamBg: '/pi-apps/ham-featured-bg.webp',
  travelBeach: '/pi-apps/bg-travel-beach.webp',
} as const

/** FEATURED 전용 아트(햄찌팡)를 쓰는 앱 id. */
export const PI_SHOWCASE_HAM_ART_ID = 'seed-hamjjipang'
/** 오른쪽 해변 스트립을 쓰는 앱 id. */
export const PI_SHOWCASE_TRAVEL_BEACH_ID = 'seed-travel'

/** 카드 아이콘이 없거나 로드에 실패했을 때 쓰는 금빛 π 기본 배지. */
export const PI_SHOWCASE_DEFAULT_ICON = '/pi-apps/pi-default.svg'

/** Fisher–Yates 셔플 — 요청마다 목록 순서를 무작위로 섞는다(비파괴). */
export function shufflePiShowcase<T>(list: readonly T[]): T[] {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// ── 입력 검증 (클라이언트·서버 공용) ─────────────────────────────

export type PiShowcaseErrorCode =
  | 'CHECKBOX_REQUIRED'
  | 'INVALID_NAME'
  | 'INVALID_TAGLINE'
  | 'INVALID_URL'
  | 'INVALID_ICON_URL'
  | 'BLOCKED_KEYWORD'

export type PiShowcaseSubmission = {
  appName: string
  tagline: string
  appUrl: string
  iconUrl: string | null
}

export type PiShowcaseValidationResult =
  | { ok: true; value: PiShowcaseSubmission }
  | { ok: false; code: PiShowcaseErrorCode; message: string }

/**
 * 불법·스캠·도박·성인·피싱·과장 수익 앱 차단 필터.
 * 영어 단어는 단어 경계(\b)로만 막아 `better` 같은 정상 단어를 건드리지 않는다.
 */
const BLOCKED_KEYWORD_PATTERNS: RegExp[] = [
  /\b(casino|casinos|gambl(e|es|ed|ing|er|ers)|betting|bookmaker|poker|roulette|baccarat|jackpot|slot\s*machine|online\s*bet)\b/i,
  /\b(porn|porno|xxx|nsfw|escort|erotic|adult\s*(content|site|video|app|only)|camgirl|hentai)\b/i,
  /\b(scam|phishing|ponzi|pyramid\s*scheme|keylogger|stealer|fake\s*app|counterfeit)\b/i,
  /\b(guaranteed\s*(profit|return)s?|risk[-\s]?free\s*profit|double\s*your\s*(money|pi|crypto)|100x\s*(profit|return)|get\s*rich\s*quick|free\s*money)\b/i,
  /(도박|카지노|바카라|룰렛|토토|사설\s*배팅|배팅\s*사이트|먹튀|성인물|야동|포르노|조건\s*만남|출장\s*안마|스캠|신용\s*사기|피싱|보이스\s*피싱|대출\s*사기|폰지|원금\s*보장|수익\s*보장|고수익\s*보장|리딩\s*방|급등주)/i,
  /(赌场|賭場|博彩|赌博|色情|成人视频|诈骗|钓鱼网站|カジノ|ギャンブル|博打|アダルト動画|出会い系|詐欺|フィッシング|ポルノ)/i,
]

/** 차단 키워드가 있으면 그 키워드를, 없으면 null. */
export function findBlockedShowcaseKeyword(text: string): string | null {
  for (const re of BLOCKED_KEYWORD_PATTERNS) {
    const m = re.exec(text)
    if (m) return m[0]
  }
  return null
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export function isShowcaseUuid(value: string): boolean {
  return UUID_RE.test(value)
}

function cleanText(value: unknown): string {
  if (typeof value !== 'string') return ''
  // 제어문자 제거 + 공백 정리(줄바꿈은 공백으로)
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function isPrivateHost(hostname: string): boolean {
  const h = hostname.toLowerCase()
  if (h === 'localhost' || h === '::1' || h.endsWith('.local') || h.endsWith('.internal')) return true
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h)) return true
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true
  if (h === '0.0.0.0' || /^\[?::1\]?$/.test(h)) return true
  return false
}

/**
 * `https://` 주소인지 검증한다. `javascript:`, `data:`, `http:`, 자격증명 포함
 * 주소, 내부망 호스트, 공백 포함 주소는 모두 거부한다.
 * 반환: 정규화된 URL 문자열 또는 null.
 */
export function parseHttpsUrl(value: unknown, opts: { pinetOnly?: boolean } = {}): string | null {
  if (typeof value !== 'string') return null
  const raw = value.trim()
  if (!raw || raw.length > PI_SHOWCASE_LIMITS.iconUrlMax) return null
  if (/\s/.test(raw)) return null
  // 위험 스킴은 URL 파서에 맡기기 전에 명시적으로 먼저 막는다.
  if (/^(javascript|data|vbscript|file|blob):/i.test(raw)) return null
  if (!/^https:\/\//i.test(raw)) return null

  let u: URL
  try {
    u = new URL(raw)
  } catch {
    return null
  }
  if (u.protocol !== 'https:') return null
  if (u.username || u.password) return null
  const host = u.hostname.toLowerCase()
  if (!host || host.includes('..') || isPrivateHost(host)) return null
  if (opts.pinetOnly) {
    if (!host.endsWith('.pinet.com') || host === '.pinet.com') return null
    if (host.length > 80) return null
  }
  return u.toString()
}

/**
 * 신청서(앱 이름 + 한 줄 소개 + https:// 앱 주소(*.pinet.com 권장) + 아이콘 URL 선택) 검증.
 * 필수 체크박스(`confirmed === true`)는 이 함수 밖에서 먼저 확인한다.
 */
export function validateShowcaseSubmission(raw: {
  appName?: unknown
  tagline?: unknown
  appUrl?: unknown
  iconUrl?: unknown
}): PiShowcaseValidationResult {
  const appName = cleanText(raw.appName)
  if (appName.length < PI_SHOWCASE_LIMITS.nameMin || appName.length > PI_SHOWCASE_LIMITS.nameMax) {
    return {
      ok: false,
      code: 'INVALID_NAME',
      message: `App name must be ${PI_SHOWCASE_LIMITS.nameMin}-${PI_SHOWCASE_LIMITS.nameMax} characters`,
    }
  }

  const tagline = cleanText(raw.tagline)
  if (tagline.length < 1 || tagline.length > PI_SHOWCASE_LIMITS.taglineMax) {
    return {
      ok: false,
      code: 'INVALID_TAGLINE',
      message: `Tagline must be 1-${PI_SHOWCASE_LIMITS.taglineMax} characters`,
    }
  }

  const rawUrl = typeof raw.appUrl === 'string' ? raw.appUrl.trim() : ''
  if (rawUrl.length > PI_SHOWCASE_LIMITS.urlMax) {
    return { ok: false, code: 'INVALID_URL', message: 'App URL is too long' }
  }
  // 2027-01-02: 일반 https:// 공개 주소 허용(*.pinet.com 권장). http:/javascript:/data:,
  // 자격증명·사설 IP·`..`·위험 스킴은 parseHttpsUrl 이 그대로 차단한다.
  const appUrl = parseHttpsUrl(rawUrl, { pinetOnly: false })
  if (!appUrl) {
    return {
      ok: false,
      code: 'INVALID_URL',
      message: 'App URL must be a public https:// address (*.pinet.com recommended)',
    }
  }

  let iconUrl: string | null = null
  const rawIcon = typeof raw.iconUrl === 'string' ? raw.iconUrl.trim() : ''
  if (rawIcon) {
    iconUrl = parseHttpsUrl(rawIcon)
    if (!iconUrl) {
      return {
        ok: false,
        code: 'INVALID_ICON_URL',
        message: 'Icon URL must be an https:// address',
      }
    }
  }

  const blocked = findBlockedShowcaseKeyword(`${appName}\n${tagline}\n${appUrl}\n${iconUrl ?? ''}`)
  if (blocked) {
    return {
      ok: false,
      code: 'BLOCKED_KEYWORD',
      message: `Blocked keyword: ${blocked}`,
    }
  }

  return { ok: true, value: { appName, tagline, appUrl, iconUrl } }
}
