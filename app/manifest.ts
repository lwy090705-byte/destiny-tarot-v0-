import type { MetadataRoute } from 'next'

/**
 * 웹 앱 매니페스트 (Play 스토어 빌드 · Android 껍데기 WebView 용).
 * Android 껍데기는 이 웹을 WebView 로 띄우지만, 매니페스트·아이콘은
 * TWA/PWA 호환 및 Play 스토어 자산 점검용으로 제공한다.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '운명과 타로 - 타로·사주·궁합·운세·꿈해몽·MBTI',
    short_name: '운명과 타로',
    description:
      '타로·사주·궁합·오늘의 운세·신년운세·꿈해몽·MBTI·행운번호까지 한 곳에서 보는 운세 앱',
    lang: 'ko',
    dir: 'ltr',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#1e0a3c',
    theme_color: '#1e0a3c',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      {
        src: '/icons/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
