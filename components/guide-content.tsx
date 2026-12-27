"use client"

import Link from 'next/link'
import { guideEditorial } from '@/lib/i18n/editorial'
import { guideUpdates } from '@/lib/i18n/editorial/guide-updates'
import { EDITORIAL_CARD_STYLE as CARD_STYLE, EDITORIAL_PAGE_BACKGROUND as PAGE_BACKGROUND } from '@/lib/editorial-styles'
import { useEditorialLanguage } from '@/lib/use-editorial-language'
import { IS_PLAYSTORE } from '@/lib/platform'

/**
 * /guide body. Korean is rendered on the server (and on the first client render)
 * so search engines and AdSense see the full article, then the selected language
 * replaces it once the language context is ready.
 */
export function GuideContent({ extraRelated }: { extraRelated?: React.ReactNode }) {
  const language = useEditorialLanguage()
  const content = guideEditorial[language]
  const updates = guideUpdates[language] ?? guideUpdates.en
  const { chapters } = content
  // 목차 = 기존 1~8장 + 새 기능 9~12장(타로 리딩·행운번호·별자리×오행·업데이트 투표)
  const tocItems = [
    ...content.toc.items,
    ...updates.chapters.map((chapter) => ({ href: `#${chapter.id}`, label: chapter.tocLabel })),
  ]

  return (
    <div className="min-h-screen" style={{ background: PAGE_BACKGROUND }}>
      <header className="sticky top-0 z-20 border-b border-white/15 bg-[#1a0a35]/85 backdrop-blur-md">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="text-sm font-semibold text-[#e9d8a6] hover:text-white transition-colors"
          >
            {content.nav.backHome}
          </Link>
          <p className="text-sm font-bold text-white/90 m-0">{content.nav.pageTitle}</p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 pb-24">
        <section className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <p className="text-xs font-semibold tracking-widest text-[#8a6c00] text-center mb-1">
              DESTINY &amp; TAROT GUIDE
            </p>
            <h1 className="text-2xl font-bold text-[#4c1d95] text-center leading-snug mb-3">
              {content.hero.title}
            </h1>
            <p className="text-sm text-[#3b0764] leading-[1.8] m-0">{content.hero.intro}</p>
            <p className="text-sm text-[#5b21b6] leading-[1.8] mt-3 mb-0 font-medium">
              {updates.heroNote}
            </p>
          </div>
        </section>

        <nav aria-label={content.toc.ariaLabel} className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">{content.toc.heading}</h2>
            <ol className="space-y-2 m-0 p-0 list-none">
              {tocItems.map((item, index) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="flex gap-2 text-sm text-[#4c1d95] hover:text-[#6d28d9] underline decoration-[#d4af37] decoration-2 underline-offset-2"
                  >
                    <span className="text-[#8a6c00] font-semibold">{index + 1}.</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="space-y-4">
          <section id="what-is-saju" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.whatIsSaju.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              {chapters.whatIsSaju.paragraphs.map((paragraph) => (
                <p key={paragraph} className="m-0">
                  {paragraph}
                </p>
              ))}
            </div>
            <ul className="space-y-3 mt-4 mb-0 p-0 list-none">
              {content.pillars.map((pillar) => (
                <li
                  key={pillar.name}
                  className="border-t border-[#e9dcff] pt-3 first:border-t-0 first:pt-0"
                >
                  <p className="text-sm font-bold text-[#5b21b6] m-0 leading-snug">
                    {pillar.name}
                    <span className="ml-2 text-xs font-semibold text-[#8a6c00]">{pillar.meaning}</span>
                  </p>
                  <p className="text-sm text-[#3b0764] leading-[1.7] mt-1 mb-0">{pillar.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="stems-branches" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.stemsBranches.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              {chapters.stemsBranches.paragraphs.map((paragraph) => (
                <p key={paragraph} className="m-0">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          <section id="five-elements" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.fiveElements.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              {chapters.fiveElements.paragraphs.map((paragraph) => (
                <p key={paragraph} className="m-0">
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="mt-4 overflow-x-auto rounded-2xl" style={{ border: '1px solid #e9dcff' }}>
              <table className="w-full min-w-[360px] text-left text-xs">
                <caption className="sr-only">{content.fiveElements.caption}</caption>
                <thead>
                  <tr style={{ background: '#f3ecff' }}>
                    {content.fiveElements.headers.map((header) => (
                      <th key={header} scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {content.fiveElements.rows.map((element) => (
                    <tr key={element.name} className="border-t border-[#e9dcff]">
                      <th
                        scope="row"
                        className="px-2 py-2 font-bold text-[#3b0764] whitespace-nowrap"
                      >
                        {element.name}
                      </th>
                      <td className="px-2 py-2 text-[#3b0764] leading-relaxed">{element.nature}</td>
                      <td className="px-2 py-2 text-[#3b0764] leading-relaxed">{element.color}</td>
                      <td className="px-2 py-2 text-[#3b0764] whitespace-nowrap">{element.numbers}</td>
                      <td className="px-2 py-2 text-[#3b0764] whitespace-nowrap">
                        {element.direction}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[#6b5b8a] leading-relaxed mt-3 mb-0">
              {chapters.fiveElements.note}
            </p>
          </section>

          <section id="read-result" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.readResult.heading}
            </h2>
            <p className="text-sm text-[#3b0764] leading-[1.8] mt-0 mb-3">
              {chapters.readResult.intro}
            </p>
            <ol className="space-y-3 m-0 p-0 list-none">
              {chapters.readResult.steps.map((item, index) => (
                <li key={item.title} className="flex gap-3">
                  <span
                    aria-hidden
                    className="flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold text-[#fefcf8] flex items-center justify-center mt-0.5"
                    style={{ background: 'linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%)' }}
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#5b21b6] m-0 leading-snug">{item.title}</p>
                    <p className="text-sm text-[#3b0764] leading-[1.7] mt-1 mb-0">{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="daily-fortune" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.dailyFortune.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              {chapters.dailyFortune.paragraphs.map((paragraph) => (
                <p key={paragraph} className="m-0">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          <section id="compatibility" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.compatibility.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              {chapters.compatibility.paragraphs.map((paragraph) => (
                <p key={paragraph} className="m-0">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          <section id="input-tips" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.inputTips.heading}
            </h2>
            <ul className="space-y-2.5 m-0 p-0 list-none">
              {chapters.inputTips.tips.map((tip) => (
                <li key={tip} className="flex gap-2 text-sm text-[#3b0764] leading-[1.75]">
                  <span aria-hidden className="text-[#b8860b] flex-shrink-0">
                    •
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          <section id="misconceptions" className="rounded-3xl p-5 scroll-mt-20" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.misconceptions.heading}
            </h2>
            <dl className="space-y-4 m-0">
              {chapters.misconceptions.items.map((item) => (
                <div
                  key={item.question}
                  className="border-t border-[#e9dcff] pt-3 first:border-t-0 first:pt-0"
                >
                  <dt className="text-sm font-bold text-[#5b21b6] m-0 leading-snug">
                    <span aria-hidden className="text-[#b8860b] mr-1">
                      Q.
                    </span>
                    {item.question}
                  </dt>
                  <dd className="text-sm text-[#3b0764] leading-[1.75] mt-1.5 ml-0">{item.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* 9~12장 — 새로 구현된 기능의 이용 방법 (17개국어) */}
          {updates.chapters.map((chapter) => (
            <section
              key={chapter.id}
              id={chapter.id}
              className="rounded-3xl p-5 scroll-mt-20"
              style={CARD_STYLE}
            >
              <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
                {chapter.heading}
              </h2>
              <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
                {chapter.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="m-0">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </article>

        <section className="mt-4 rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">{content.related.heading}</h2>
          <ul className="space-y-2.5 m-0 p-0 list-none">
            {(IS_PLAYSTORE ? content.related.items.filter((item) => item.href !== '/support') : content.related.items).map((item) => (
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
            {extraRelated}
          </ul>
        </section>

        <footer className="text-center px-2 mt-6">
          <p className="text-[11px] leading-relaxed text-[#c4b5e8] m-0">{content.footerNote}</p>
        </footer>
      </main>
    </div>
  )
}
