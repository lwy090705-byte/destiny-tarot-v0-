"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { getTermsLegal } from "@/lib/i18n/terms-legal"

/**
 * 이용약관(/terms).
 *
 * 1~8조는 기존 `terms.*` 키(17개국어)를 그대로 쓰고, 이번 개정(2026-12-20)에서
 * 새로 쓰거나 바뀐 부분 — 시행일, 서비스 목록, 재화·결제 조항(7조), 청약철회·환불(9조),
 * 사업자 정보·고객 문의(10조) — 는 `lib/i18n/terms-legal.ts` 가
 * 플랫폼(Pi 빌드 ↔ Google Play 빌드)에 맞는 문구로 채운다.
 */
export default function TermsPage() {
  const { t, language } = useLanguage()
  const legal = getTermsLegal(language, false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 pb-8">
      {/* 상단 헤더 */}
      <header className="sticky top-0 bg-white/10 backdrop-blur-md border-b border-white/20 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/" className="text-white hover:text-purple-200 transition">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-xl font-bold text-white">{t('terms.title')}</h1>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        {/* 헤더 카드 */}
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl p-6 mb-6 text-white shadow-lg">
          <h1 className="text-2xl font-bold mb-2">{t('terms.title')}</h1>
          <p className="text-purple-100 text-sm">{legal.lastUpdated}</p>
        </div>

        {/* 목차 */}
        <div className="bg-white rounded-2xl p-5 mb-6 shadow-lg">
          <h2 className="text-lg font-bold text-gray-900 mb-4">{t('terms.toc')}</h2>
          <ul className="space-y-2 text-sm">
            <li><a href="#section1" className="text-purple-600 hover:text-purple-700">{t('terms.section1.title')}</a></li>
            <li><a href="#section2" className="text-purple-600 hover:text-purple-700">{t('terms.section2.title')}</a></li>
            <li><a href="#section3" className="text-purple-600 hover:text-purple-700">{t('terms.section3.title')}</a></li>
            <li><a href="#section4" className="text-purple-600 hover:text-purple-700">{t('terms.section4.title')}</a></li>
            <li><a href="#section5" className="text-purple-600 hover:text-purple-700">{t('terms.section5.title')}</a></li>
            <li><a href="#section6" className="text-purple-600 hover:text-purple-700">{t('terms.section6.title')}</a></li>
            <li><a href="#section7" className="text-purple-600 hover:text-purple-700">{legal.section7Title}</a></li>
            <li><a href="#section8" className="text-purple-600 hover:text-purple-700">{t('terms.section8.title')}</a></li>
            <li><a href="#section9" className="text-purple-600 hover:text-purple-700">{legal.section9Title}</a></li>
            <li><a href="#section10" className="text-purple-600 hover:text-purple-700">{legal.section10Title}</a></li>
          </ul>
        </div>

        {/* 약관 내용 */}
        <div className="space-y-4">
          {/* Section 1 */}
          <section id="section1" className="bg-white rounded-2xl p-4 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-3">{t('terms.section1.title')}</h2>
            <div className="text-gray-700 space-y-2 leading-relaxed text-sm">
              <p>{t('terms.section1.content1')}</p>
              <p>{t('terms.section1.content2')}</p>
              <p>{legal.serviceList}</p>
            </div>
          </section>

          {/* Section 2 */}
          <section id="section2" className="bg-white rounded-2xl p-4 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-3">{t('terms.section2.title')}</h2>
            <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
              {t('terms.bodySection2')}
            </div>
          </section>

          {/* Section 3 */}
          <section id="section3" className="bg-white rounded-2xl p-4 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-3">{t('terms.section3.title')}</h2>
            <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
              {t('terms.bodySection3')}
            </div>
          </section>

          {/* Section 4 */}
          <section id="section4" className="bg-white rounded-2xl p-4 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-3">{t('terms.section4.title')}</h2>
            <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
              {t('terms.bodySection4')}
            </div>
          </section>

          {/* Section 5 */}
          <section id="section5" className="bg-white rounded-2xl p-4 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-3">{t('terms.section5.title')}</h2>
            <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
              {t('terms.bodySection5')}
            </div>
          </section>

          {/* Section 6 */}
          <section id="section6" className="bg-white rounded-2xl p-4 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-3">{t('terms.section6.title')}</h2>
            <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
              {t('terms.bodySection6')}
            </div>
          </section>

          {/* Section 7 — 재화·결제 (플랫폼별 문구) */}
          <section id="section7" className="bg-white rounded-2xl p-4 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-3">{legal.section7Title}</h2>
            <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
              {legal.section7Body}
            </div>
          </section>

          {/* Section 8 — 광고 및 협력 정책 */}
          <section id="section8" className="bg-white rounded-2xl p-4 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-3">{t('terms.section8.title')}</h2>
            <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
              {t('terms.bodySection8')}
            </div>
          </section>

          {/* Section 9 — 청약철회 및 환불 */}
          <section id="section9" className="bg-white rounded-2xl p-4 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-3">{legal.section9Title}</h2>
            <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
              {legal.section9Body}
            </div>
          </section>

          {/* Section 10 — 사업자 정보 및 고객 문의 */}
          <section id="section10" className="bg-white rounded-2xl p-4 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-3">{legal.section10Title}</h2>
            <p className="text-gray-700 leading-relaxed text-sm mt-0 mb-3">{legal.section10Intro}</p>
            <dl className="space-y-2.5 m-0 mb-4">
              {[
                [legal.bizCompanyLabel, legal.company],
                [legal.bizCeoLabel, legal.ceo],
                [legal.bizRegNoLabel, legal.registrationNumber],
                [legal.bizMailOrderLabel, legal.mailOrderValue],
                [legal.bizAddressLabel, legal.address],
                [legal.bizEmailLabel, legal.email],
              ].map(([label, value]) => (
                <div key={label} className="border-t border-purple-100 pt-2.5 first:border-t-0 first:pt-0">
                  <dt className="text-xs font-semibold text-purple-700 m-0">{label}</dt>
                  <dd className="text-sm text-gray-800 leading-relaxed mt-0.5 mb-0 break-words m-0">
                    {label === legal.bizEmailLabel ? (
                      <a
                        href={`mailto:${value}`}
                        className="text-purple-700 underline underline-offset-2"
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
            <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">
              {legal.section10Body}
            </div>
          </section>
        </div>

        {/* 연락처 */}
        <div className="mt-6 p-4 bg-white rounded-2xl shadow-lg">
          <h3 className="text-base font-bold text-gray-800 mb-2">{t('terms.contact')}</h3>
          <p className="text-gray-600 text-sm">{t('terms.contactDesc')}</p>
        </div>

        <div className="text-center text-xs text-purple-200/80 space-x-3 mt-4">
          <Link href="/privacy" className="underline underline-offset-2">개인정보처리방침</Link>
          <Link href="/zodiac-guide" className="underline underline-offset-2">별자리 가이드</Link>
          <Link href="/" className="underline underline-offset-2">홈으로</Link>
        </div>
      </div>
    </div>
  )
}
