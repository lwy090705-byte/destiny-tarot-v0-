/**
 * 커뮤니티 신고·차단 클라이언트 도우미.
 *
 * - 신고: `/api/shared/community/report` 로 사유와 대상을 보낸다.
 * - 차단: 이 기기의 localStorage 에만 저장하고, 그 작성자의 글·댓글을 숨긴다.
 *   (서버 DB 에는 아무것도 쓰지 않는다.)
 */

export type CommunityReportReason = 'spam' | 'inappropriate' | 'abuse' | 'privacy'

export const COMMUNITY_REPORT_REASONS: CommunityReportReason[] = [
  'spam',
  'inappropriate',
  'abuse',
  'privacy',
]

export type CommunityReportInput = {
  targetType: 'post' | 'comment'
  targetId: string
  author: string
  reason: CommunityReportReason
  contentPreview?: string
}

/** 신고 접수. 성공하면 true. */
export async function reportCommunityContent(input: CommunityReportInput): Promise<boolean> {
  try {
    const res = await fetch('/api/shared/community/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetType: input.targetType,
        targetId: input.targetId,
        author: input.author,
        reason: input.reason,
        contentPreview: (input.contentPreview ?? '').slice(0, 200),
      }),
    })
    return res.ok
  } catch (err) {
    console.error('[community] report failed', err)
    return false
  }
}

const BLOCKED_STORAGE_KEY = 'destiny.community.blockedAuthors.v1'

/** 닉네임 비교용 키 — 앞의 @ 와 앞뒤 공백, 대소문자를 무시한다. */
export function authorKey(name: string | null | undefined): string {
  const raw = (name ?? '').trim().toLowerCase()
  return raw.startsWith('@') ? raw.slice(1) : raw
}

/** 이 기기에서 차단한 작성자 목록. */
export function loadBlockedAuthors(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(BLOCKED_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter((item) => item.length > 0)
  } catch {
    return []
  }
}

function persistBlockedAuthors(list: string[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(BLOCKED_STORAGE_KEY, JSON.stringify(list.slice(0, 200)))
  } catch {
    /* localStorage 를 못 쓰는 브라우저는 이번 화면에서만 차단한다 */
  }
}

/** 작성자를 차단하고 갱신된 목록을 돌려준다. */
export function addBlockedAuthor(name: string): string[] {
  const key = authorKey(name)
  const current = loadBlockedAuthors()
  if (!key || current.some((item) => authorKey(item) === key)) return current
  const next = [...current, (name ?? '').trim()]
  persistBlockedAuthors(next)
  return next
}

/** 차단을 해제하고 갱신된 목록을 돌려준다. */
export function removeBlockedAuthor(name: string): string[] {
  const key = authorKey(name)
  const next = loadBlockedAuthors().filter((item) => authorKey(item) !== key)
  persistBlockedAuthors(next)
  return next
}

/** 차단 목록에 이 작성자가 있는가. */
export function isAuthorBlocked(name: string, blockedAuthors: string[]): boolean {
  const key = authorKey(name)
  if (!key) return false
  return blockedAuthors.some((item) => authorKey(item) === key)
}
