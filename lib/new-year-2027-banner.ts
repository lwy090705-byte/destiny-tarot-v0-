/**
 * 2027 신년운세 — 홈 상단 배너 노출 기간 설정
 * ─────────────────────────────────────────────────────────────
 * 날짜를 바꾸려면 아래 상수 한 줄만 고치면 된다.
 *
 * 값은 **KST(Asia/Seoul) 기준 날짜**이고, 그 날 00:00(KST)부터
 * 홈 화면의 신년운세 배너가 렌더링되지 않는다(자동 숨김·자동 삭제).
 *
 *   '2027-01-01' → 2026년 12월 31일 23:59(KST)까지 노출 (Play 판: 2027-01-01 00:00 KST 자동 삭제)
 *   '2028-01-01' → 2027년 12월 31일 23:59(KST)까지 노출
 */
export const NEW_YEAR_2027_BANNER_END_KST = '2027-01-01'

/** 지금 시각의 KST 날짜를 'YYYY-MM-DD'로 돌려준다. (서버·클라이언트 동일 규칙) */
export function getKstDateKey(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)

  const pick = (type: 'year' | 'month' | 'day') =>
    parts.find((part) => part.type === type)?.value ?? ''

  return `${pick('year')}-${pick('month')}-${pick('day')}`
}

/**
 * 신년운세 배너를 지금 보여 줄지 여부.
 * 종료일(KST) 당일 00:00부터는 false — 즉 종료일 전날까지 노출된다.
 */
export function isNewYear2027BannerVisible(
  now: Date = new Date(),
  endKst: string = NEW_YEAR_2027_BANNER_END_KST
): boolean {
  if (!endKst) return true
  return getKstDateKey(now) < endKst
}
