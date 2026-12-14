/**
 * Google Play 배포용 커뮤니티 정화 필터.
 *
 * Play 심사 화면에는 Pi 언급·포인트 소실 항의·스팸 글이 한 줄도 보이면 안 된다.
 * 그래서 **읽기 경로**(API GET, 화면 렌더링)에서 아래 세 가지를 모두 걸러 낸다.
 *
 *  1) Pi 관련 언급 (pi / π / 兀 / 丌 / 派 / 파이 / pinet / appstudio / pioneer …)
 *  2) 포인트 소실·환불·사기 항의 (积分 / 还我 / 垃圾 / 骗 /不见了 /환불 / 없어졌 / wiped …)
 *  3) 스팸 패턴 (한 글자·같은 글자 반복·이메일·초대코드·지갑 시드 문구·URL만)
 *
 * 쓰기(POST)는 막지 않는다. 사용자가 쓴 글은 그대로 저장되고,
 * Pi 빌드(www.destiny-tarot.kr)에서는 이 필터를 아예 쓰지 않는다
 * (`IS_PLAYSTORE` 로만 호출한다).
 */

/** Pi 관련 — 대소문자 무시. */
const PI_PATTERNS: RegExp[] = [
  // 단독 낱말 pi (Pi, pi, pi팅, pi网络 …). 영어 단어 내부(spirit, opinion)는 통과.
  /(^|[^a-z0-9])pi([^a-z0-9]|$)/i,
  /π/,
  // 중국어권에서 Pi 를 뜻하는 자형
  /兀|丌/,
  // '派' = Pi (有派有爱, 为派赋能 …)
  /派/,
  /pinet|minepi|appstudio|app[\s-]?studio/i,
  /pi[\s-]?network|pi[\s-]?coin|pi[\s-]?browser|pi币|π币/i,
  // '파이' 는 Pi. 단 '파이팅'(응원)은 남긴다.
  /파이(?!팅)/,
  // Pi 커뮤니티 호칭
  /pioneer|pionnier|pionero|pionier|先锋/i,
  // Pi 창시자 호칭(尼博士·范博士·博士)
  /尼博士|范博士|博士/,
]

/** 포인트 소실·환불·사기 항의 — 부분 문자열. */
const COMPLAINT_TOKENS: string[] = [
  // 중국어
  '积分',
  '还我',
  '垃圾',
  '骗',
  '不见了',
  '哪里去了',
  '查积分',
  '生态',
  '随便改名',
  '清零',
  '耍赖',
  '投诉',
  // 한국어
  '환불',
  '없어졌',
  '사라졌',
  '사라진',
  '포인트',
  '사기',
  '먹튀',
  '불만',
  // 영어·기타
  'wiped',
  'scam',
  'refund',
  'disappear',
  'lost my',
  'complain',
  'garbage',
  'stolen',
  'ripoff',
  'rip-off',
  'fraud',
  'estafa',
  'betrug',
  'arnaqu',
  'penipu',
  'lừa đảo',
  'धोखा',
  'ถอนตัว',
]

function normalizeText(value: unknown): string {
  if (value == null) return ''
  return String(value)
}

function stripIgnorable(text: string): string {
  // 문장부호·기호(이모지 포함)·공백을 모두 제거한 '알맹이'
  return text.replace(/[\p{P}\p{S}\s]/gu, '')
}

/** Pi 언급이 있는가. */
export function hasPiMention(text: string): boolean {
  const raw = normalizeText(text)
  if (!raw) return false
  for (const pattern of PI_PATTERNS) {
    if (pattern.test(raw)) return true
  }
  return false
}

/** 포인트 소실·사기 항의가 있는가. */
export function hasComplaintText(text: string): boolean {
  const raw = normalizeText(text)
  if (!raw) return false
  const lower = raw.toLowerCase()
  for (const token of COMPLAINT_TOKENS) {
    if (lower.includes(token.toLowerCase())) return true
  }
  return false
}

/** 한 글자·반복·이메일·초대코드·지갑 시드·URL만 있는 스팸인가. */
export function isSpammyCommunityText(title: string, content: string): boolean {
  const combined = `${normalizeText(title)} ${normalizeText(content)}`.trim()
  if (!combined) return true

  const core = stripIgnorable(combined)
  // "G", "ㅋ", "?" 처럼 알맹이가 거의 없는 글
  if (core.length < 3) return true

  // 같은 글자 5번 이상 연속 ("ㅋㅋㅋㅋㅋㅋ", "!!!!!", "aaaaaa")
  if (/(.)\1{4,}/u.test(combined)) return true

  // 같은 낱말만 반복 ("hi hi hi hi")
  const words = combined.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length >= 4 && new Set(words).size === 1) return true

  // 이메일 주소 노출 (개인정보)
  if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(combined)) return true

  const contentOnly = normalizeText(content).trim()

  // 초대코드만 있는 글 ("BHY7WJ", "97A4A8")
  if (/^[A-Za-z0-9]{5,12}$/.test(contentOnly)) return true

  // 지갑 복구 문구(시드)처럼 보이는 영문 낱말 나열
  if (/^(?:[a-z]{3,8}\s+){7,}[a-z]{3,8}$/i.test(contentOnly)) return true

  // 링크만 있는 글
  if (/^https?:\/\/\S+$/i.test(contentOnly)) return true

  return false
}

export type CommunityTextRow = {
  title?: string | null
  content?: string | null
  author?: string | null
}

/** 이 글/댓글이 Play 심사 화면에 나오면 안 되는가. */
export function isBlockedCommunityText(row: CommunityTextRow): boolean {
  const title = normalizeText(row.title)
  const content = normalizeText(row.content)
  const author = normalizeText(row.author)

  if (hasPiMention(title) || hasPiMention(content) || hasPiMention(author)) return true
  if (hasComplaintText(title) || hasComplaintText(content)) return true
  return isSpammyCommunityText(title, content)
}

/** 목록에서 걸러 낸 새 배열. */
export function filterAllowedCommunityRows<T extends CommunityTextRow>(rows: T[]): T[] {
  return rows.filter((row) => !isBlockedCommunityText(row))
}
