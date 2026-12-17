/**
 * 정식 메인넷 이동 보너스(+100P) — **서버와 클라이언트가 함께 쓰는 상수**.
 *
 * `lib/mainnet-bonus.ts` 는 `"use client"` 모듈이라, 서버(API 라우트)에서 그 모듈의
 * 값을 import 하면 값이 아니라 클라이언트 참조 프록시가 와서 `undefined` 가 된다
 * (2026-12-17 실측: `point_type`/`amount` 가 빠진 원장 행이 만들어져 1회 제한이 풀렸다).
 * 그래서 값만 이 파일에 따로 둔다 — 이 파일에는 `"use client"` 를 붙이지 않는다.
 */

/** 8위 앱 → 정식 메인넷 이동 주소(최상위 창). */
export const MAINNET_MIGRATION_URL = 'https://destinytarot2286.pinet.com/?promo=mainnet100'
/** 정식 메인넷 최상위 주소(셸이 최상위 이동을 막을 때의 대체 경로). */
export const MAINNET_SITE_ORIGIN = 'https://destinytarot2286.pinet.com'

export const MAINNET_PROMO_PARAM = 'promo'
export const MAINNET_PROMO_VALUE = 'mainnet100'

/** 1회 지급 포인트. */
export const MAINNET_BONUS_POINTS = 100
/** 원장에 남는 point_type — 이 값으로 1회 여부를 판정한다. */
export const MAINNET_BONUS_POINT_TYPE = 'mainnet_migration_100p'
