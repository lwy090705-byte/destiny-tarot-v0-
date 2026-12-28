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
import { PinetShellMarker } from '@/components/pinet-shell-marker'
import { AdsenseGuard } from '@/components/adsense-guard'
import { ADSENSE_HEAD_LOADER } from '@/lib/adsense-policy'
import { MainnetMigrationModal } from '@/components/mainnet-migration-modal'
import { MainnetBonusClaimer } from '@/components/mainnet-bonus-claimer'
import { PiAuthProvider } from '@/lib/pi-auth-context'
import { SHARE_OG_IMAGE, SHARE_TWITTER_IMAGES } from '@/lib/seo'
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
  metadataBase: new URL('https://www.destiny-tarot.kr'),
  title: '운명과 타로 - Destiny & Tarot',
  description: '타로 카드, 사주팔자, 오늘의 운세를 확인하세요. 당신의 운명을 알아보세요.',
  generator: 'v0.app',
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '운명과 타로 - Destiny & Tarot',
    description: '타로 카드, 사주팔자, 궁합, 오늘의 운세·꿈해몽·MBTI를 확인해 보세요.',
    images: [SHARE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: '운명과 타로 - Destiny & Tarot',
    description: '타로 카드, 사주팔자, 궁합, 오늘의 운세·꿈해몽·MBTI를 확인해 보세요.',
    images: SHARE_TWITTER_IMAGES,
  },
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
  viewportFit: 'cover',
}

/**
 * Pi SDK 조기 로더 — **Pi Browser UA 일 때만** `sdk.minepi.com/pi-sdk.js` 를
 * 문서 파싱 단계에서 바로 받는다(`햄찌팡!` 의 `app/layout.tsx` `<Script … afterInteractive>`
 * 와 같은 목적: 결제 버튼을 누른 순간 스크립트 로딩까지 기다리지 않게).
 *
 * 모든 방문자에게 `<Script>` 를 넣지 않는 이유: 일반 웹에서도 `window.Pi` 가 생기면
 * `isPiBrowserEnvironment()`(`lib/pi-browser.ts`) 의 `window.Pi` 검사가 참이 되어
 * 웹 방문자에게 Pi 결제/로그인 UI 가 열린다. 그래서 UA 로 거른다 —
 * 일반 브라우저에서는 `sdk.minepi.com` 요청 자체가 0건이다.
 */
const PI_SDK_EARLY_LOADER = `(function(){try{var u=navigator.userAgent||'';if(!/PiBrowser|PiNetwork/i.test(u))return;if(document.querySelector('script[src="https://sdk.minepi.com/pi-sdk.js"]'))return;var s=document.createElement('script');s.src='https://sdk.minepi.com/pi-sdk.js';s.async=true;s.setAttribute('data-pi-sdk','early');(document.head||document.documentElement).appendChild(s);}catch(e){}})();`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" suppressHydrationWarning className="bg-[#1e0a3c]">
      <head>
        {/*
         * 애드센스는 **일반 웹에서만** 붙는다(Pi Browser·*.pinet.com·Pi 프레임에서는 0건).
         *
         * 예전처럼 정적 `<script src=".../adsbygoogle.js">` 를 두면 Pi Browser 로 열어도
         * 그 요청이 나가 Pi Developer Ad Network 의 "sole usage on Pi Browser" 조건에 걸린다.
         * 그래서 문서 파싱 중(본문 이전)에 UA·호스트·프레임을 보고 그 자리에서 붙이거나 막는
         * 인라인 로더를 쓴다 — 판정·주입 규칙은 `lib/adsense-policy.ts` 한 곳에 있다.
         * (Googlebot·Mediapartners-Google 등 일반 크롤러는 Pi 가 아니므로 기존과 같이 로드된다.)
         */}
        <script
          dangerouslySetInnerHTML={{ __html: ADSENSE_HEAD_LOADER }}
          suppressHydrationWarning
        />
        {/* Pi SDK — Pi Browser 에서만, 문서 파싱 단계에서 바로 받는다. */}
        <script
          dangerouslySetInnerHTML={{ __html: PI_SDK_EARLY_LOADER }}
          suppressHydrationWarning
        />
      </head>
      <body className={`${notoSansKR.variable} ${playfairOnb.variable} font-sans antialiased`} suppressHydrationWarning>
        <LanguageProvider>
          <PiAuthProvider>
          <UserProvider>
            <PremiumProvider>
            <VisitLogTracker />
            <BackNavProvider />
            <PinetShellMarker />
            {/* 애드센스 1차 판정(파스 로더)을 마운트 뒤 Pi 상태로 한 번 더 확인한다. */}
            <AdsenseGuard />
            <PointsProvider>
              <AnnouncementProvider>
                <IntroGate>
                  <OnboardingGate>
                    {children}
                  </OnboardingGate>
                  {/*
                   * 8위 App Studio 셸에서만 자동으로 열리는 정식 메인넷 안내 팝업과,
                   * 정식 메인넷에서 +100P 이동 보너스를 자동 지급하는 배너.
                   * 둘 다 `isPiNetShellPage()` 로 자리를 가른다(셸 ↔ 정식 메인넷).
                   * `IntroGate` **안쪽**에 두는 이유: 배너가 인트로 영상이 끝난 뒤에 뜨도록
                   * `useIntroFinished()`(IntroGateContext)를 읽기 때문이다.
                   */}
                  <MainnetMigrationModal />
                  <MainnetBonusClaimer />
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
