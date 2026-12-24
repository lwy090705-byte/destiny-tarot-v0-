/** localStorage key for invite Deep-Link Prefill (must stay stable across refreshes). */
export const PENDING_REFERRAL_CODE_KEY = 'pendingReferralCode'

/**
 * 정식 공개 사이트(본진) 주소.
 * 카카오톡 링크 미리보기가 마법사 카드(`og-share-wizard.jpg`)로 뜨는 주소는 이 본진뿐이다.
 * PiNet 래퍼(`*.pinet.com`) 안에서 만든 링크는 Pi 가 미리보기를 덮어쓴다.
 */
export const SHARE_CANONICAL_ORIGIN = 'https://www.destiny-tarot.kr'

const SHARE_INVITE_DEFAULT_BASE = `${SHARE_CANONICAL_ORIGIN}/share`

/** Same validation rule as applyReferralCode in user-context. */
const REFERRAL_CODE_RE = /^[A-Z0-9]{6}$/

export function normalizeShareReferralCode(raw: string | null | undefined): string | null {
  if (raw == null || raw === '') return null
  const u = String(raw).trim().toUpperCase()
  return REFERRAL_CODE_RE.test(u) ? u : null
}

/** PiNet 래퍼 호스트(`*.pinet.com`)인가 — 이 안에서 만든 링크는 본진 주소로 바꿔 공유해야 한다. */
export function isPinetShareHost(hostname: string): boolean {
  return /(^|\.)pinet\.com$/i.test(String(hostname ?? '').trim())
}

/**
 * 공유 링크의 페이지 기준(끝 슬래시 포함, 쿼리 없음).
 * 지금 화면의 origin+pathname 을 그대로 쓰되, PiNet 래퍼(`*.pinet.com`) 안에서만
 * 본진 `https://www.destiny-tarot.kr/` 로 바꾼다.
 * Play 스토어 빌드(`destiny-tarot-playstore.vercel.app`)·localhost 는 그대로 둔다.
 */
export function getSharePageBaseUrl(): string {
  const canonical = `${SHARE_CANONICAL_ORIGIN}/`
  if (typeof window === 'undefined') return canonical
  const { hostname, origin, pathname } = window.location
  if (isPinetShareHost(hostname)) return canonical
  return `${origin}${pathname || '/'}`
}

/**
 * Base URL for invite links (no trailing slash). Example: https://www.destiny-tarot.kr/share
 * (2026-12-24 본진 주소로 통일 — 카카오톡 미리보기 마법사 카드·PiNet 래퍼 주소 폐기)
 * Override with NEXT_PUBLIC_SHARE_INVITE_BASE if needed.
 */
export function getShareInviteBaseUrl(): string {
  const raw =
    typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SHARE_INVITE_BASE
      ? process.env.NEXT_PUBLIC_SHARE_INVITE_BASE.trim()
      : SHARE_INVITE_DEFAULT_BASE
  return raw.replace(/\/$/, '')
}

/** Published invite URL shown/shared by referrer — `{base}/{CODE}`. */
export function buildInviteShareUrl(referralCode: string): string {
  const code = referralCode.trim().toUpperCase()
  const base = getShareInviteBaseUrl()
  return `${base}/${code}`
}
