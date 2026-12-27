/**
 * 방문 유입 국가·언어 정규화 (Play 판 /api/shared/visit 전용 최소 버전).
 * Pi 본진(origin/main)의 lib/visit-geo.ts 와 같은 규칙만 옮겨 왔다.
 */

/** Vercel 이 주는 대문자 2글자 ISO 3166-1 alpha-2 코드만 허용. XX(미상) 는 null. */
export function normalizeCountry(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (!/^[A-Z]{2}$/.test(value)) return null
  if (value === 'XX' || value === 'ZZ') return null
  return value
}

/** 선택 언어 — 최대 10자, 영문·하이픈만. (예: ko, en, zh-CN) */
export function normalizeLang(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (!value || value.length > 10) return null
  if (!/^[A-Za-z][A-Za-z-]*$/.test(value)) return null
  if (value.endsWith('-') || value.includes('--')) return null
  return value
}

/** `accept-language` 첫 태그(예: `ko-KR,ko;q=0.9` → `ko-KR`). 쓸 수 있는 태그가 없으면 null. */
export function langFromAcceptLanguage(header: string | null | undefined): string | null {
  if (!header) return null
  for (const part of header.split(',')) {
    const tag = part.split(';')[0]?.trim()
    if (!tag || tag === '*') continue
    const normalized = normalizeLang(tag)
    if (normalized) return normalized
  }
  return null
}
