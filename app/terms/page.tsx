"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { getTermsLegal } from "@/lib/i18n/terms-legal"

/**
 * 이용약관(/terms).
 *
 * 1~8조는 기존 `terms.*` 키(17개국어)를 그대로 쓰고, 이번 개정(2027-01-01, v4.0)에서
 * 새로 쓰거나 바뀐 부분 — 시행일, 서비스 목록, 재화·결제 조항(7조), 청약철회·환불(9조),
 * 운영 및 고객 문의(10조) — 는 `lib/i18n/terms-legal.ts` 가
 * 플랫폼(Pi 빌드 ↔ Google Play 빌드)에 맞는 문구로 채운다.
 *
 * 화면은 1/1 대기본 A안 — 딥네이비 × 샴페인 골드.
 */
const SECTION_CLASS = 'lg-glass rounded-2xl p-5 scroll-mt-24'
const SECTION_TITLE_CLASS = 'text-[17px] font-extrabold text-[#f7e7a8] mb-3 leading-snug'
const SECTION_BODY_CLASS = 'text-[#dbe1f7] leading-relaxed text-sm'
const TOC_LINK_CLASS = 'text-[#f3d98b] hover:text-white underline underline-offset-2'

export default function TermsPage() {
  const { t, language } = useLanguage()
  const legal = getTermsLegal(language, false)

  const toc: { href: string; label: string }[] = [
    { href: '#section1', label: t('terms.section1.title') },
    { href: '#section2', label: t('terms.section2.title') },
    { href: '#section3', label: t('terms.section3.title') },
    { href: '#section4', label: t('terms.section4.title') },
    { href: '#section5', label: t('terms.section5.title') },
    { href: '#section6', label: t('terms.section6.title') },
    { href: '#section7', label: legal.section7Title },
    { href: '#section8', label: t('terms.section8.title') },
    { href: '#section9', label: legal.section9Title },
    { href: '#section10', label: legal.section10Title },
  ]

  return (
    <div className="lg-page min-h-screen pb-8">
      {/* 상단 헤더 */}
      <header className="lg-header sticky top-0 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/" className="text-[#f6d879] hover:text-white transition" aria-label="back">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-xl font-extrabold lg-gold-text">{t('terms.title')}</h1>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        {/* 헤더 카드 */}
        <div
          className="rounded-2xl p-6 mb-6 text-white"
          style={{
            background:
              'linear-gradient(135deg, rgba(36,52,107,0.96) 0%, rgba(14,23,52,0.98) 55%, rgba(66,48,14,0.94) 100%)',
            border: '1px solid rgba(232,199,115,0.5)',
            boxShadow: '0 12px 30px rgba(2,5,22,0.5), inset 0 1px 0 rgba(255,236,180,0.14)',
          }}
        >
          <p aria-hidden className="mb-2 text-[11px] font-black tracking-[0.3em] text-[#f3d98b]">✦ ✦ ✦</p>
          <h1 className="text-2xl font-extrabold mb-2 text-[#fff3cf]">{t('terms.title')}</h1>
          <p className="text-[#c6cdf0] text-sm">{legal.lastUpdated}</p>
        </div>

        {/* 목차 */}
        <div className={`${SECTION_CLASS} mb-6`}>
          <h2 className={`${SECTION_TITLE_CLASS} mb-4`}>{t('terms.toc')}</h2>
          <ul className="space-y-2 text-sm">
            {toc.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={TOC_LINK_CLASS}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* 약관 내용 */}
        <div className="space-y-4">
          <section id="section1" className={SECTION_CLASS}>
            <h2 className={SECTION_TITLE_CLASS}>{t('terms.section1.title')}</h2>
            <div className={`${SECTION_BODY_CLASS} space-y-2`}>
              <p>{t('terms.section1.content1')}</p>
              <p>{t('terms.section1.content2')}</p>
              <p>{legal.serviceList}</p>
            </div>
          </section>

          <section id="section2" className={SECTION_CLASS}>
            <h2 className={SECTION_TITLE_CLASS}>{t('terms.section2.title')}</h2>
            <div className={`${SECTION_BODY_CLASS} whitespace-pre-line`}>
              {t('terms.bodySection2')}
            </div>
          </section>

          <section id="section3" className={SECTION_CLASS}>
            <h2 className={SECTION_TITLE_CLASS}>{t('terms.section3.title')}</h2>
            <div className={`${SECTION_BODY_CLASS} whitespace-pre-line`}>
              {t('terms.bodySection3')}
            </div>
          </section>

          <section id="section4" className={SECTION_CLASS}>
            <h2 className={SECTION_TITLE_CLASS}>{t('terms.section4.title')}</h2>
            <div className={`${SECTION_BODY_CLASS} whitespace-pre-line`}>
              {t('terms.bodySection4')}
            </div>
          </section>

          <section id="section5" className={SECTION_CLASS}>
            <h2 className={SECTION_TITLE_CLASS}>{t('terms.section5.title')}</h2>
            <div className={`${SECTION_BODY_CLASS} whitespace-pre-line`}>
              {t('terms.bodySection5')}
            </div>
          </section>

          <section id="section6" className={SECTION_CLASS}>
            <h2 className={SECTION_TITLE_CLASS}>{t('terms.section6.title')}</h2>
            <div className={`${SECTION_BODY_CLASS} whitespace-pre-line`}>
              {t('terms.bodySection6')}
            </div>
          </section>

          {/* Section 7 — 재화·결제 (플랫폼별 문구) */}
          <section id="section7" className={SECTION_CLASS}>
            <h2 className={SECTION_TITLE_CLASS}>{legal.section7Title}</h2>
            <div className={`${SECTION_BODY_CLASS} whitespace-pre-line`}>
              {legal.section7Body}
            </div>
          </section>

          {/* Section 8 — 광고 및 협력 정책 */}
          <section id="section8" className={SECTION_CLASS}>
            <h2 className={SECTION_TITLE_CLASS}>{t('terms.section8.title')}</h2>
            <div className={`${SECTION_BODY_CLASS} whitespace-pre-line`}>
              {t('terms.bodySection8')}
            </div>
          </section>

          {/* Section 9 — 청약철회 및 환불 */}
          <section id="section9" className={SECTION_CLASS}>
            <h2 className={SECTION_TITLE_CLASS}>{legal.section9Title}</h2>
            <div className={`${SECTION_BODY_CLASS} whitespace-pre-line`}>
              {legal.section9Body}
            </div>
          </section>

          {/* Section 10 — 운영 및 고객 문의 */}
          <section id="section10" className={SECTION_CLASS}>
            <h2 className={SECTION_TITLE_CLASS}>{legal.section10Title}</h2>
            <p className={`${SECTION_BODY_CLASS} mt-0 mb-3`}>{legal.section10Intro}</p>
            <dl className="space-y-2.5 m-0 mb-4">
              {[
                [legal.operatorLabel, legal.operatorName],
                [legal.emailLabel, legal.email],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="pt-2.5 first:border-t-0 first:pt-0"
                  style={{ borderTop: '1px solid rgba(232,199,115,0.22)' }}
                >
                  <dt className="text-xs font-semibold text-[#f3d98b] m-0">{label}</dt>
                  <dd className="text-sm text-[#f3f5ff] leading-relaxed mt-0.5 mb-0 break-words m-0">
                    {label === legal.emailLabel ? (
                      <a
                        href={`mailto:${value}`}
                        className="text-[#f3d98b] underline underline-offset-2"
                      >
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <div className={`${SECTION_BODY_CLASS} whitespace-pre-line`}>
              {legal.section10Body}
            </div>
          </section>
        </div>

        {/* 연락처 */}
        <div className="mt-6 lg-glass rounded-2xl p-5">
          <h3 className="text-base font-bold text-[#f7e7a8] mb-2">{t('terms.contact')}</h3>
          <p className="text-[#c6cdf0] text-sm leading-relaxed">{t('terms.contactDesc')}</p>
        </div>

        <div className="text-center text-xs text-[#98a0cb] space-x-3 mt-5">
          <Link href="/privacy" className="text-[#c6cdf0] hover:text-white underline underline-offset-2">개인정보처리방침</Link>
          <Link href="/zodiac-guide" className="text-[#c6cdf0] hover:text-white underline underline-offset-2">별자리 가이드</Link>
          <Link href="/" className="text-[#c6cdf0] hover:text-white underline underline-offset-2">홈으로</Link>
        </div>
      </div>
    </div>
  )
}
