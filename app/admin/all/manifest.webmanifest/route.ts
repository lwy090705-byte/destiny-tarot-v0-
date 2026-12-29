export const dynamic = 'force-static'

/**
 * /admin/all/manifest.webmanifest — 통합 현황 전용 PWA manifest.
 * 앱 본진의 루트 manifest/아이콘은 건드리지 않고 이 경로 전용으로만 제공한다.
 */
const MANIFEST = {
  name: 'APPWORKS 통합 현황',
  short_name: '앱현황',
  description: '운명과 타로 · Global Robot Hub · 햄찌팡! · 신내린 AI 방문·결제 통합 현황',
  id: '/admin/all',
  start_url: '/admin/all',
  scope: '/admin/all',
  display: 'standalone',
  orientation: 'portrait',
  lang: 'ko',
  theme_color: '#0b1220',
  background_color: '#0b1220',
  icons: [
    { src: '/admin-all/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/admin-all/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/admin-all/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}

export function GET() {
  return new Response(JSON.stringify(MANIFEST), {
    status: 200,
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
