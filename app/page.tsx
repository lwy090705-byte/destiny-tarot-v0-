import type { Metadata } from 'next'
import { HomeClient } from '@/components/home-client'
import { HomeEditorialSection } from '@/components/home-editorial-section'
import { SiteFooterLinks } from '@/components/site-footer-links'
import { AdSlot } from '@/components/ad-slot'
import { IS_PLAYSTORE } from '@/lib/platform'
import { PUBLIC_SITE_ORIGIN, SHARE_OG_IMAGE } from '@/lib/seo'
import { homeEditorialKo } from '@/lib/i18n/editorial/home/ko'

export const metadata: Metadata = {
  title: '운명과 타로 - 사주·오늘의 운세·타로·궁합·MBTI·꿈해몽',
  description:
    '생년월일로 보는 동양사주와 오늘의 운세, 78장 타로 리딩, 두 사람의 궁합, MBTI 성격 분석, 150여 가지 꿈해몽을 한 곳에서. 이용 방법과 자주 묻는 질문을 함께 안내합니다.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: PUBLIC_SITE_ORIGIN,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '운명과 타로 - 사주·오늘의 운세·타로·궁합·MBTI·꿈해몽',
    description:
      '생년월일로 보는 동양사주와 오늘의 운세, 타로 리딩, 궁합, MBTI 분석, 150여 가지 꿈해몽을 한 곳에서 확인하세요.',
    locale: 'ko_KR',
    images: [SHARE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: '운명과 타로 - 사주·오늘의 운세·타로·궁합·MBTI·꿈해몽',
    description:
      '생년월일로 보는 동양사주와 오늘의 운세, 타로 리딩, 궁합, MBTI 분석, 150여 가지 꿈해몽을 한 곳에서 확인하세요.',
    images: [SHARE_OG_IMAGE],
  },
}

/**
 * FAQ structured data is emitted from the Korean source content so that search
 * engines always see the same text that is server-rendered in the HTML.
 */
const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: homeEditorialKo.faq.items.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
}

export default function HomePage() {
  return (
    <div
      className="min-h-screen relative"
      style={{
        background:
          'radial-gradient(125% 85% at 50% -18%, #1b2a6b 0%, #121c55 26%, #0b1244 48%, #070d2c 74%, #04081e 100%)',
      }}
    >
      <HomeClient>
        {/* Server-rendered content: readable without opening any modal or running JS.
            It renders in Korean on the server, is present in the initial HTML, and only
            hides on the client after the user taps a category card (AdSense review safe).
            Play 스토어 빌드(앱)에서는 애드센스·SEO용 읽을거리 상자를 그리지 않는다.
            하단 법적 고지 링크와 '사전·가이드'는 SiteFooterLinks 로 그대로 남는다. */}
        {!IS_PLAYSTORE && <HomeEditorialSection />}
      </HomeClient>

      {/* Play 스토어 빌드: 홈 하단 AdMob 배너 자리 (Pi 빌드는 렌더하지 않음) */}
      <AdSlot placement="home_bottom" className="pb-4" />

      <SiteFooterLinks />

      {/* FAQ 구조화 데이터는 애드센스·검색용이라 Play 스토어 빌드에서는 넣지 않는다. */}
      {!IS_PLAYSTORE && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
        />
      )}
    </div>
  )
}
