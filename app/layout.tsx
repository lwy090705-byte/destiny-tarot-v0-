import type { Metadata, Viewport } from 'next'
import { Noto_Sans_KR, Playfair_Display } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { OnboardingGate } from '@/components/onboarding-gate'
import { IntroGate } from '@/components/intro-gate'
import { LanguageProvider } from '@/lib/language-context'
import { PointsProvider } from '@/lib/points-context'
import { AnnouncementProvider } from '@/lib/announcement-context'
import { UserProvider } from '@/lib/user-context'
import { PremiumProvider } from '@/lib/premium-context'
import { VisitLogTracker } from '@/components/visit-log-tracker'
import { BackNavProvider } from '@/components/back-nav-provider'
import { PiAuthProvider } from '@/lib/pi-auth-context'
import { IS_PLAYSTORE, PLAYSTORE_WEB_ORIGIN } from '@/lib/platform'
import {
  SHARE_DEFAULT_DESCRIPTION,
  SHARE_DEFAULT_TITLE,
  SHARE_OG_IMAGE,
  SHARE_TWITTER_IMAGE,
} from '@/lib/seo'
import './globals.css'

const notoSansKR = Noto_Sans_KR({ 
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
});

// 럭셔리 입장 화면(언어 선택 · 닉네임)의 금빛 타이틀 전용 세리프.
// 기존 화면의 --font-playfair 폴백은 건드리지 않도록 별도 변수명을 쓴다.
const playfairOnb = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-onb-display",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  // Play 스토어 빌드는 Play 전용 도메인을, Pi 빌드는 본진 도메인을 공유 태그·canonical 의 기준으로 삼는다.
  metadataBase: IS_PLAYSTORE
    ? new URL(PLAYSTORE_WEB_ORIGIN)
    : new URL('https://www.destiny-tarot.kr'),
  title: SHARE_DEFAULT_TITLE,
  description: SHARE_DEFAULT_DESCRIPTION,
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    title: SHARE_DEFAULT_TITLE,
    description: SHARE_DEFAULT_DESCRIPTION,
    images: [SHARE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SHARE_DEFAULT_TITLE,
    description: SHARE_DEFAULT_DESCRIPTION,
    images: SHARE_TWITTER_IMAGE,
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any', type: 'image/x-icon' },
    ],
    apple: '/icons/icon-192.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#1e0a3c',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" suppressHydrationWarning className="bg-[#1e0a3c]">
      <head>
        {/*
         * AdSense is injected here and ONLY here. The build-time injector
         * (scripts/inject-adsense-head.mjs) was removed so the tag is never
         * duplicated in served HTML. Keep this the single source of truth.
         *
         * Play 스토어 빌드에서는 웹 애드센스를 넣지 않는다 — 앱 안 광고는 AdMob
         * (lib/admob.ts 브리지)이 맡고, 두 광고망을 한 화면에서 섞으면 정책 위반이다.
         */}
        {!IS_PLAYSTORE && (
          <script
            async
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3800755907918334"
            crossOrigin="anonymous"
            suppressHydrationWarning
          ></script>
        )}
      </head>
      <body className={`${notoSansKR.variable} ${playfairOnb.variable} font-sans antialiased`} suppressHydrationWarning>
        <LanguageProvider>
          <PiAuthProvider>
          <UserProvider>
            <PremiumProvider>
            <VisitLogTracker />
            <BackNavProvider />
            <PointsProvider>
              <AnnouncementProvider>
                <IntroGate>
                  <OnboardingGate>
                    {children}
                  </OnboardingGate>
                </IntroGate>
                <Analytics />
              </AnnouncementProvider>
            </PointsProvider>
            </PremiumProvider>
          </UserProvider>
          </PiAuthProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
