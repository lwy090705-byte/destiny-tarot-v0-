/**
 * 빌드 대상 플랫폼.
 *
 * - `pi`        : 지금 서비스 중인 본진(v3.5, www.destiny-tarot.kr) — Pi 로그인·Pi 결제.
 * - `playstore` : Google Play 배포용 빌드 — Pi SDK/로그인/결제를 모두 끄고
 *                 AdMob 광고 + Google Play 인앱 결제(Billing)를 쓴다.
 *
 * 빌드할 때 `NEXT_PUBLIC_PLATFORM=playstore npm run build` 로 켠다.
 * `NEXT_PUBLIC_` 접두사라 클라이언트 번들에도 값이 그대로 인라인된다
 * (그래서 `process.env.NEXT_PUBLIC_PLATFORM` 비교는 번들에서 상수 폴딩된다).
 */

export type AppPlatform = 'pi' | 'playstore'

export const APP_PLATFORM: AppPlatform =
  process.env.NEXT_PUBLIC_PLATFORM === 'playstore' ? 'playstore' : 'pi'

/** Play 스토어 빌드인가. Pi 관련 UI·SDK·결제를 모두 숨기는 기준값. */
export const IS_PLAYSTORE = APP_PLATFORM === 'playstore'

/** Play 스토어 빌드에서 쓰는 서비스 주소(딥링크·공유 링크의 기본값). */
export const PLAYSTORE_WEB_ORIGIN =
  process.env.NEXT_PUBLIC_PLAYSTORE_WEB_ORIGIN?.trim().replace(/\/$/, '') ||
  'https://destiny-tarot-playstore.vercel.app'

/** Android 앱 패키지 이름 — Google Play 결제 검증과 딥링크에 쓴다. */
export const ANDROID_PACKAGE_NAME =
  process.env.NEXT_PUBLIC_ANDROID_PACKAGE_NAME?.trim() || 'com.appworksstudio.destinytarot'
