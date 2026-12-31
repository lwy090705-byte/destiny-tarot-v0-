/**
 * Fixed English URL paths — never derive these from t() / translated labels.
 * Menu labels may be localized; hrefs stay constant.
 */
export const APP_ROUTES = {
  home: '/',
  community: '/community',
  support: '/support',
  share: '/share',
  userProfile: '/user-profile',
  premium: '/premium',
  pointsShop: '/points-shop',
  terms: '/terms',
  privacy: '/privacy',
  /** Pi 앱 쇼케이스 (NEXT_PUBLIC_ENABLE_PI_APPS_SHOWCASE=true 일 때만 활성) */
  piApps: '/pi-apps',
} as const

export type AppRoutePath = (typeof APP_ROUTES)[keyof typeof APP_ROUTES]
