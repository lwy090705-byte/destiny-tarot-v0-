import type { Metadata, Viewport } from 'next'
import UnifiedAdminDashboard from '@/components/unified-admin-dashboard'

/**
 * /admin/all — APPWORKS 통합 현황 (운명과 타로 · Global Robot Hub · 햄찌팡! · 신내린 AI).
 *
 * - 비공개 화면: 비로그인 시 로그인 폼만 보이고, 데이터는 /api/admin/all/data 가
 *   서명 쿠키(dt_unified_admin) 없이는 401 로 막는다(HTML 에는 수치가 없다).
 * - 폰 크롬 '홈 화면에 추가'용 전용 manifest·아이콘을 이 경로에만 붙인다
 *   (본진 루트 manifest·아이콘은 건드리지 않는다).
 */
export const metadata: Metadata = {
  title: 'APPWORKS 통합 현황',
  description: 'APPWORKS 비공개 운영 현황 화면',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
  manifest: '/admin/all/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/admin-all/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/admin-all/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/admin-all/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    title: '앱현황',
    statusBarStyle: 'black-translucent',
  },
}

export const viewport: Viewport = {
  themeColor: '#0b1220',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default function UnifiedAdminPage() {
  return <UnifiedAdminDashboard />
}
