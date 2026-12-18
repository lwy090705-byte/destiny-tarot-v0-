import type { Metadata } from 'next'
import Link from 'next/link'
import { GuideContent } from '@/components/guide-content'
import { PUBLIC_SITE_ORIGIN, SHARE_OG_IMAGE } from '@/lib/seo'

export const metadata: Metadata = {
  title: '사주·운세 이용 가이드 - 음양오행과 사주 기초 | 운명과 타로',
  description:
    '사주 네 기둥과 천간·지지, 음양오행의 상생과 상극을 쉽게 정리했습니다. 오늘의 운세 활용법, 궁합 결과 읽는 법, 정확한 결과를 위한 입력 요령까지 한 페이지에서 확인하세요.',
  alternates: {
    canonical: '/guide',
  },
  openGraph: {
    type: 'article',
    url: `${PUBLIC_SITE_ORIGIN}/guide`,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '사주·운세 이용 가이드 - 음양오행과 사주 기초',
    description:
      '사주 네 기둥, 천간과 지지, 음양오행의 상생·상극, 오늘의 운세 활용법을 정리한 안내 페이지입니다.',
    locale: 'ko_KR',
    images: [SHARE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: '사주·운세 이용 가이드 - 음양오행과 사주 기초',
    description:
      '사주 네 기둥, 천간과 지지, 음양오행의 상생·상극, 오늘의 운세 활용법을 정리한 안내 페이지입니다.',
    images: [SHARE_OG_IMAGE],
  },
}

export default function GuidePage() {
  return (
    <GuideContent
      extraRelated={
        <>
          <li>
            <Link
              href="/dreams"
              className="block rounded-2xl px-4 py-3 transition-colors hover:bg-[#f3ecff]"
              style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
            >
              <span className="block text-sm font-bold text-[#5b21b6]">꿈해몽 사전 156편</span>
              <span className="block text-xs text-[#4b3a6b] leading-relaxed mt-0.5">
                동물·재물·자연·사람·상황·장소별 꿈의 상징과 길몽·흉몽 해석
              </span>
            </Link>
          </li>
          <li>
            <Link
              href="/tarot-guide"
              className="block rounded-2xl px-4 py-3 transition-colors hover:bg-[#f3ecff]"
              style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
            >
              <span className="block text-sm font-bold text-[#5b21b6]">타로 78장 카드 사전</span>
              <span className="block text-xs text-[#4b3a6b] leading-relaxed mt-0.5">
                메이저 22장·마이너 56장의 정방향·역방향 키워드와 분야별 해석
              </span>
            </Link>
          </li>
        </>
      }
    />
  )
}
