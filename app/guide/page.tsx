import type { Metadata } from 'next'
import { GuideContent } from '@/components/guide-content'

const SITE_URL = 'https://www.destiny-tarot.kr'

export const metadata: Metadata = {
  title: '사주·운세 이용 가이드 - 음양오행과 사주 기초 | 운명과 타로',
  description:
    '사주 네 기둥과 천간·지지, 음양오행의 상생과 상극을 쉽게 정리했습니다. 오늘의 운세 활용법, 궁합 결과 읽는 법, 정확한 결과를 위한 입력 요령까지 한 페이지에서 확인하세요.',
  alternates: {
    canonical: '/guide',
  },
  openGraph: {
    type: 'article',
    url: `${SITE_URL}/guide`,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '사주·운세 이용 가이드 - 음양오행과 사주 기초',
    description:
      '사주 네 기둥, 천간과 지지, 음양오행의 상생·상극, 오늘의 운세 활용법을 정리한 안내 페이지입니다.',
    locale: 'ko_KR',
  },
}

export default function GuidePage() {
  return <GuideContent />
}
