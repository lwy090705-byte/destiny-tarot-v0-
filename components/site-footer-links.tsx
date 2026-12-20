'use client'

import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import { getFooterCopy } from '@/lib/footer-copy'
import { BUSINESS_INFO } from '@/lib/business-info'

const DICTIONARY_LINKS = [
  {
    href: '/dreams',
    title: '꿈해몽 사전 156편',
    description: '동물·재물·자연·사람·상황·장소별 꿈의 상징과 길몽·흉몽 해석',
  },
  {
    href: '/tarot-guide',
    title: '타로 78장 카드 사전',
    description: '메이저 22장·마이너 56장의 정방향·역방향 키워드와 분야별 해석',
  },
  {
    href: '/guide',
    title: '사주·운세 기초 가이드',
    description: '사주 네 기둥, 천간지지, 음양오행과 오늘의 운세 활용법',
  },
  {
    href: '/zodiac-guide',
    title: '별자리(Big3)×오행 가이드',
    description: '태양·달·상승 별자리와 오행의 20가지 조합, 결과 읽는 법',
  },
]

const POLICY_LINKS = [
  { href: '/privacy', label: '개인정보처리방침' },
  { href: '/terms', label: '이용약관' },
  { href: '/copyright', label: '저작권 안내' },
  { href: '/business', label: '제휴 문의' },
  { href: '/support', label: '고객지원' },
  { href: '/announcements', label: '공지사항' },
]

/**
 * 사이트 하단 사전·정책 링크.
 * 앱 첫 화면의 기능은 건드리지 않고, 검색·심사에서 읽히는 읽을거리로 연결한다.
 * 문구는 현재 언어를 따라간다(17개 언어).
 */
export function SiteFooterLinks() {
  const { language } = useLanguage()
  const copy = getFooterCopy(language)
  const DICTIONARY_LINKS = [
    { href: '/dreams', ...copy.links[0] },
    { href: '/tarot-guide', ...copy.links[1] },
    { href: '/guide', ...copy.links[2] },
    { href: '/zodiac-guide', ...copy.links[3] },
  ]
  const POLICY_LINKS = [
    { href: '/privacy', label: copy.policies[0] },
    { href: '/terms', label: copy.policies[1] },
    { href: '/copyright', label: copy.policies[2] },
    { href: '/business', label: copy.policies[3] },
    { href: '/support', label: copy.policies[4] },
    { href: '/announcements', label: copy.policies[5] },
  ]
  return (
    <footer className="relative z-10 max-w-lg mx-auto px-4 pb-32 pt-2">
      <div
        className="rounded-3xl p-5"
        style={{
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(233,216,166,0.3)',
        }}
      >
        <h2 className="text-sm font-bold text-[#e9d8a6] m-0 mb-3">{copy.sectionTitle}</h2>
        <ul className="space-y-2 m-0 p-0 list-none">
          {DICTIONARY_LINKS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="block group">
                <span className="block text-sm font-semibold text-white/90 group-hover:text-[#e9d8a6] transition-colors">
                  {item.title}
                </span>
                <span className="block text-[11px] text-white/55 leading-relaxed mt-0.5">
                  {item.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <nav aria-label={copy.navAria} className="mt-4 pt-3 border-t border-white/10">
          <ul className="flex flex-wrap gap-x-3 gap-y-1.5 m-0 p-0 list-none">
            {POLICY_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[11px] text-white/60 hover:text-white/90 underline underline-offset-2"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-[11px] text-white/40 leading-relaxed mt-3 mb-0">
          {copy.disclaimer}
        </p>
        {/* 사업자 정보 — 이용약관·개인정보처리방침과 같은 단일 출처(BUSINESS_INFO).
            통신판매업 신고번호는 발급 전이라 자리 표시 문구만 둔다. */}
        <div className="mt-3 pt-3 border-t border-white/10 text-[10px] leading-relaxed text-white/45 space-y-0.5">
          {language === 'ko' ? (
            <>
              <p className="m-0">
                상호 {BUSINESS_INFO.companyKo} · 대표 {BUSINESS_INFO.ceoKo} · 사업자등록번호{' '}
                {BUSINESS_INFO.registrationNumber} · 통신판매업 신고번호: 신고 진행 중 (취득 후 기재)
              </p>
              <p className="m-0">
                {BUSINESS_INFO.addressKo} · 문의{' '}
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="underline underline-offset-2 hover:text-white/80"
                >
                  {BUSINESS_INFO.email}
                </a>
              </p>
            </>
          ) : (
            <>
              <p className="m-0">
                {BUSINESS_INFO.companyEn} · Representative {BUSINESS_INFO.ceoEn} · Business
                registration no. {BUSINESS_INFO.registrationNumber} · Mail-order sales no.:
                registration in progress (to be added once issued)
              </p>
              <p className="m-0">
                {BUSINESS_INFO.addressEn} · Contact{' '}
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="underline underline-offset-2 hover:text-white/80"
                >
                  {BUSINESS_INFO.email}
                </a>
              </p>
            </>
          )}
        </div>
      </div>
    </footer>
  )
}
