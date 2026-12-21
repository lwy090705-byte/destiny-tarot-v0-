import { IS_PLAYSTORE, PLAYSTORE_WEB_ORIGIN } from './platform'

/**
 * 본진(Pi 앱 v3.5) 도메인 — Pi 빌드의 canonical·og:url 기준.
 * Play 스토어 빌드에서는 이 주소를 공유 태그에 쓰지 않는다.
 */
export const SITE_ORIGIN = 'https://www.destiny-tarot.kr'

/**
 * 지금 빌드의 공개 웹 주소.
 * - Pi 빌드   : https://www.destiny-tarot.kr
 * - Play 빌드 : https://destiny-tarot-playstore.vercel.app
 * canonical·og:url·og:image(상대 경로) 가 모두 이 주소를 기준으로 절대 URL 이 된다.
 */
export const PUBLIC_SITE_ORIGIN = IS_PLAYSTORE ? PLAYSTORE_WEB_ORIGIN : SITE_ORIGIN

export const SITE_NAME = '운명과 타로 - Destiny & Tarot'

/** 링크 미리보기(카카오톡·SNS) 기본 제목·설명 */
export const SHARE_DEFAULT_TITLE = '운명과 타로 - Destiny & Tarot'
export const SHARE_DEFAULT_DESCRIPTION =
  '타로 카드, 사주팔자, 궁합, 오늘의 운세·꿈해몽·MBTI를 확인해 보세요.'

/** 공유 미리보기 이미지 — public/og-share-playstore.jpg (1200×630 OG 표준, 마법사 수정구슬 배너, JPEG q92 약 447KB)
 *  v=2: 2026-12-21 새 배너 교체 시 카톡·메신저의 이전 이미지 캐시를 피하려고 붙인 버전 쿼리 */
export const SHARE_OG_IMAGE_PATH = '/og-share-playstore.jpg?v=2'

export const SHARE_OG_IMAGE = {
  url: SHARE_OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  alt: SHARE_DEFAULT_TITLE,
} as const

export const SHARE_TWITTER_IMAGE = [SHARE_OG_IMAGE_PATH]
