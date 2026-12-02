import type { Metadata } from 'next'
import { TarotGuideContent } from '@/components/tarot-guide-content'

const SITE_URL = 'https://www.destiny-tarot.kr'

export const metadata: Metadata = {
  title: '타로 입문 가이드 - 메이저 아르카나와 3카드 해석법 | 운명과 타로',
  description:
    '타로 78장의 구성과 메이저 아르카나 22장의 핵심 상징, 과거·현재·미래 3카드 해석법, 질문을 잘 던지는 요령을 정리했습니다. 운명과 타로에서 카드를 뽑는 방법도 함께 안내합니다.',
  alternates: {
    canonical: '/tarot-guide',
  },
  openGraph: {
    type: 'article',
    url: `${SITE_URL}/tarot-guide`,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '타로 입문 가이드 - 메이저 아르카나와 3카드 해석법',
    description:
      '타로 78장의 구성, 메이저 아르카나 22장의 상징, 과거·현재·미래 3카드 해석법을 소개합니다.',
    locale: 'ko_KR',
  },
}

export default function TarotGuidePage() {
  return <TarotGuideContent />
}
