/**
 * 링크 미리보기(카카오톡·SNS) 공유 이미지 — public/og-share-wizard.jpg
 * Play 스토어 빌드(destiny-tarot-playstore)와 같은 '마법사 Destiny & Tarot' 카드(1200×630, JPEG).
 * 경로는 상대 경로로 두어 루트 layout 의 `metadataBase('https://www.destiny-tarot.kr')` 기준
 * 절대 URL(`https://www.destiny-tarot.kr/og-share-wizard.jpg`)로 출력되게 한다.
 */
export const SHARE_OG_IMAGE_PATH = '/og-share-wizard.jpg'

export const SHARE_OG_IMAGE = {
  url: SHARE_OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  alt: '운명과 타로 - Destiny & Tarot',
} as const

export const SHARE_TWITTER_IMAGES = [SHARE_OG_IMAGE_PATH]
