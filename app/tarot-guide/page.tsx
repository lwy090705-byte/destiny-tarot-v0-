import type { Metadata } from 'next'
import { TarotGuideContent } from '@/components/tarot-guide-content'
import { TarotCardDictionary } from '@/components/tarot-card-dictionary'
import { PUBLIC_SITE_ORIGIN, SHARE_OG_IMAGE } from '@/lib/seo'

export const metadata: Metadata = {
  title: '타로 78장 카드 사전 - 메이저·마이너 아르카나 해설 | 운명과 타로',
  description:
    '타로 78장 전체를 한 장씩 정리한 카드 사전입니다. 메이저 아르카나 22장과 컵·소드·완드·펜타클 56장의 상징, 정방향·역방향 키워드, 연애·직업·금전 해석, 과거·현재·미래 3카드 해석법과 질문하는 요령을 확인하세요.',
  alternates: {
    canonical: '/tarot-guide',
  },
  openGraph: {
    type: 'article',
    url: `${PUBLIC_SITE_ORIGIN}/tarot-guide`,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '타로 78장 카드 사전 - 메이저·마이너 아르카나 해설',
    description:
      '타로 78장의 구성과 카드별 상징, 정방향·역방향 해석, 3카드 해석법을 소개합니다.',
    locale: 'ko_KR',
    images: [SHARE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: '타로 78장 카드 사전 - 메이저·마이너 아르카나 해설',
    description:
      '타로 78장의 구성과 카드별 상징, 정방향·역방향 해석, 3카드 해석법을 소개합니다.',
    images: [SHARE_OG_IMAGE],
  },
}

export default function TarotGuidePage() {
  return <TarotGuideContent cardDictionary={<TarotCardDictionary />} />
}
