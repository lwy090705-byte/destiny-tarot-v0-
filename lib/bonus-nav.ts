import { navigateApp } from './back-nav'

/**
 * `일일 포인트 받기` → 내 프로필의 보너스 카드(#bonus-card)로 이동.
 *
 * 왜 따로 두나:
 * - 예전에는 모달이 닫히자마자 `window.location.href = '/user-profile#bonus'` 를 불렀는데,
 *   모달을 닫는 순간 `useBackLayer` 가 `history.go(-1)` 로 쌓인 겹을 되돌리면서
 *   그 이동이 취소돼 **아무 일도 일어나지 않았다**(실화면에서 재현·확인).
 * - 여기서는 `navigateApp` 으로 열려 있는 겹(모달·카테고리 등)을 먼저 한 번에 접고
 *   히스토리가 정리된 뒤에 `/user-profile#bonus` 로 라우트 이동한다.
 * - `#bonus` 해시가 유지되지 않는 환경(해시 스크롤 누락·클라이언트 이동)에서도
 *   보너스 카드로 스크롤되도록 `sessionStorage` 표시를 함께 남긴다(이중 보장).
 *   `/user-profile` 이 읽고 나면 바로 지운다.
 */
export const SCROLL_TO_BONUS_KEY = 'scrollToBonusCard'

export function goToDailyBonusProfile(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(SCROLL_TO_BONUS_KEY, '1')
  } catch {
    /* 저장소를 쓸 수 없으면 해시(#bonus)만으로 스크롤한다 */
  }
  navigateApp('/user-profile#bonus')
}
