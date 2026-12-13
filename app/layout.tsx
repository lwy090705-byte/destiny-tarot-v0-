import type { Metadata, Viewport } from 'next'
import { Noto_Sans_KR } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { OnboardingGate } from '@/components/onboarding-gate'
import { IntroGate } from '@/components/intro-gate'
import { LanguageProvider } from '@/lib/language-context'
import { PointsProvider } from '@/lib/points-context'
import { AnnouncementProvider } from '@/lib/announcement-context'
import { UserProvider } from '@/lib/user-context'
import { PremiumProvider } from '@/lib/premium-context'
import { VisitLogTracker } from '@/components/visit-log-tracker'
import { PiAuthProvider } from '@/lib/pi-auth-context'
import { IS_PLAYSTORE } from '@/lib/platform'
import './globals.css'

const notoSansKR = Noto_Sans_KR({ 
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.destiny-tarot.kr'),
  title: '운명과 타로 - Destiny & Tarot',
  description: '타로 카드, 사주팔자, 오늘의 운세를 확인하세요. 당신의 운명을 알아보세요.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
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
      <body className={`${notoSansKR.variable} font-sans antialiased`} suppressHydrationWarning>
        <LanguageProvider>
          <PiAuthProvider>
          <UserProvider>
            <PremiumProvider>
            <VisitLogTracker />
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
