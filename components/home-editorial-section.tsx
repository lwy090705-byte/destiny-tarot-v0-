"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { homeEditorial, loadHomeEditorial } from '@/lib/i18n/editorial/home'
import { EDITORIAL_CARD_STYLE as CARD_STYLE } from '@/lib/editorial-styles'
import { useEditorialLanguage } from '@/lib/use-editorial-language'
import { withPlaystoreEditorial } from '@/lib/i18n/editorial/playstore'
import { homeHowToExtras } from '@/lib/i18n/editorial/home-howto-extras'

/**
 * Home bottom editorial section (about, how-to, features, FAQ, related links).
 * Renders Korean on the server and on first client render, then switches to the
 * selected language once the language context is ready.
 */
export function HomeEditorialSection() {
  const language = useEditorialLanguage()
  const [, bumpContent] = useState(0)

  // 한국어는 첫 HTML에 그대로 실려 있고, 다른 언어는 그 언어를 고른 뒤
  // 동적 import로 받아 온다. 받고 나면 다시 그려 그 언어 본문으로 바뀐다.
  useEffect(() => {
    if (language === 'ko') return
    let cancelled = false
    void loadHomeEditorial(language).then(() => {
      if (!cancelled) bumpContent((n) => n + 1)
    })
    return () => {
      cancelled = true
    }
  }, [language])

  // Play 스토어 빌드: FAQ의 Pi 언급만 해당 언어의 Google Play 문구로 바꾼다.
  const content = withPlaystoreEditorial(language, homeEditorial[language])
  // 기존 1~5단계 뒤에 신규 기능 4단계(타로 심화 리딩·행운번호·별자리×오행·업데이트 투표)를 잇는다.
  const howToExtras = homeHowToExtras[language] ?? homeHowToExtras.en
  const baseStepCount = content.howTo.steps.length

  return (
    <div className="relative z-10 max-w-lg mx-auto px-4 pb-24">
      <section aria-labelledby="about-destiny-tarot" className="mb-4">
        <div className="rounded-3xl p-5" style={CARD_STYLE}>
          <p className="text-xs font-semibold tracking-widest text-[#8a6c00] text-center mb-1">
            DESTINY &amp; TAROT
          </p>
          <h2 id="about-destiny-tarot" className="text-xl font-bold text-[#5b21b6] text-center mb-3">
            {content.about.heading}
          </h2>
          <div className="text-sm text-[#3b0764] leading-[1.75] space-y-3">
            {content.about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="how-to-use" className="mb-4">
        <div className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 id="how-to-use" className="text-xl font-bold text-[#5b21b6] text-center mb-1">
            {content.howTo.heading}
          </h2>
          <p className="text-sm text-[#3b0764] leading-relaxed text-center mb-4">
            {content.howTo.intro}
          </p>
          <ol className="space-y-3.5 m-0 p-0 list-none">
            {content.howTo.steps.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span
                  aria-hidden
                  className="flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold text-[#fefcf8] flex items-center justify-center mt-0.5"
                  style={{ background: 'linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%)' }}
                >
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#5b21b6] leading-snug m-0">{step.title}</p>
                  <p className="text-sm text-[#3b0764] leading-[1.7] mt-1 mb-0">{step.body}</p>
                </div>
              </li>
            ))}
            {howToExtras.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span
                  aria-hidden
                  className="flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold text-[#fefcf8] flex items-center justify-center mt-0.5"
                  style={{ background: 'linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%)' }}
                >
                  {baseStepCount + index + 1}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#5b21b6] leading-snug m-0">{step.title}</p>
                  <p className="text-sm text-[#3b0764] leading-[1.7] mt-1 mb-0">{step.body}</p>
                  <p className="mt-1.5 mb-0">
                    <Link
                      href={step.href}
                      className="text-xs font-semibold text-[#6d28d9] underline decoration-[#d4af37] decoration-2 underline-offset-2 hover:text-[#4c1d95]"
                    >
                      {step.linkLabel}
                    </Link>
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="text-xs text-[#6b5b8a] leading-relaxed mt-4 mb-0">{content.howTo.note}</p>
        </div>
      </section>

      <section aria-labelledby="main-features" className="mb-4">
        <div className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 id="main-features" className="text-xl font-bold text-[#5b21b6] text-center mb-1">
            {content.features.heading}
          </h2>
          <p className="text-sm text-[#3b0764] leading-relaxed text-center mb-4">
            {content.features.intro}
          </p>
          <ul className="space-y-4 m-0 p-0 list-none">
            {content.features.items.map((feature) => (
              <li
                key={feature.href + feature.title}
                className="border-t border-[#e9dcff] pt-4 first:border-t-0 first:pt-0"
              >
                <h3 className="text-base font-bold text-[#4c1d95] m-0 leading-snug">
                  <span className="mr-1.5" aria-hidden>
                    {feature.icon}
                  </span>
                  {feature.title}
                </h3>
                <p className="text-sm text-[#3b0764] leading-[1.7] mt-1.5 mb-0">
                  {feature.summary} {feature.detail}
                </p>
                <p className="mt-1.5 mb-0">
                  <Link
                    href={feature.href}
                    className="text-xs font-semibold text-[#6d28d9] underline decoration-[#d4af37] decoration-2 underline-offset-2 hover:text-[#4c1d95]"
                  >
                    {feature.linkLabel}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq" className="mb-4">
        <div className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 id="faq" className="text-xl font-bold text-[#5b21b6] text-center mb-1">
            {content.faq.heading}
          </h2>
          <p className="text-sm text-[#3b0764] leading-relaxed text-center mb-4">
            {content.faq.intro}
          </p>
          <dl className="space-y-4 m-0">
            {content.faq.items.map((item) => (
              <div
                key={item.question}
                className="border-t border-[#e9dcff] pt-4 first:border-t-0 first:pt-0"
              >
                <dt className="text-sm font-bold text-[#5b21b6] leading-snug m-0">
                  <span aria-hidden className="text-[#b8860b] mr-1">
                    Q.
                  </span>
                  {item.question}
                </dt>
                <dd className="text-sm text-[#3b0764] leading-[1.75] mt-1.5 ml-0">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="more-guides" className="mb-4">
        <div className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 id="more-guides" className="text-xl font-bold text-[#5b21b6] text-center mb-4">
            {content.related.heading}
          </h2>
          <ul className="space-y-2.5 m-0 p-0 list-none">
            {content.related.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-2xl px-4 py-3 transition-colors hover:bg-[#f3ecff]"
                  style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
                >
                  <span className="block text-sm font-bold text-[#5b21b6]">{item.title}</span>
                  <span className="block text-xs text-[#4b3a6b] leading-relaxed mt-0.5">
                    {item.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="text-center px-2">
        <p className="text-[11px] leading-relaxed text-[#c4b5e8] m-0">{content.footer.disclaimer}</p>
        <p className="text-[11px] leading-relaxed text-[#a994d1] mt-2 mb-0">
          {content.footer.copyright}
        </p>
      </footer>
    </div>
  )
}
