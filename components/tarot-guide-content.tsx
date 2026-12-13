"use client"

import Link from 'next/link'
import { tarotGuideEditorial } from '@/lib/i18n/editorial'
import { withPlaystoreTarotEditorial } from '@/lib/i18n/editorial/playstore'
import { EDITORIAL_CARD_STYLE as CARD_STYLE, EDITORIAL_PAGE_BACKGROUND as PAGE_BACKGROUND } from '@/lib/editorial-styles'
import { useEditorialLanguage } from '@/lib/use-editorial-language'

/**
 * /tarot-guide body. Korean is rendered on the server (and on the first client
 * render), then replaced by the selected language once it is ready.
 */
export function TarotGuideContent({ cardDictionary }: { cardDictionary?: React.ReactNode }) {
  const language = useEditorialLanguage()
  const content = withPlaystoreTarotEditorial(language, tarotGuideEditorial[language])
  const { chapters } = content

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
              TAROT 78 CARD DICTIONARY
            </p>
            <h1 className="text-2xl font-bold text-[#4c1d95] text-center leading-snug mb-3">
              {content.hero.title}
            </h1>
            <p className="text-sm text-[#3b0764] leading-[1.8] m-0">{content.hero.intro}</p>
          </div>
        </section>

        <nav aria-label={content.toc.ariaLabel} className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">{content.toc.heading}</h2>
            <ol className="space-y-2 m-0 p-0 list-none">
              {content.toc.items.map((item, index) => (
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

        {cardDictionary}

        <article className="space-y-4">
          <section id="what-is-tarot" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.whatIsTarot.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              {chapters.whatIsTarot.paragraphs.map((paragraph) => (
                <p key={paragraph} className="m-0">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          <section id="major-arcana" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.majorArcana.heading}
            </h2>
            <p className="text-sm text-[#3b0764] leading-[1.8] mt-0 mb-3">
              {chapters.majorArcana.intro}
            </p>
            <ul
              className="m-0 p-0 list-none rounded-2xl overflow-hidden"
              style={{ border: '1px solid #e9dcff' }}
            >
              {content.majorArcana.map((card) => (
                <li
                  key={card.number}
                  className="flex items-start gap-3 px-3 py-2 border-t border-[#e9dcff] first:border-t-0"
                >
                  <span className="flex-shrink-0 w-7 text-xs font-bold text-[#8a6c00] tabular-nums">
                    {card.number}
                  </span>
                  <span className="flex-shrink-0 w-24 text-sm font-bold text-[#5b21b6]">
                    {card.name}
                  </span>
                  <span className="text-xs text-[#3b0764] leading-relaxed pt-0.5">{card.keyword}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#6b5b8a] leading-relaxed mt-3 mb-0">
              {chapters.majorArcana.note}
            </p>
          </section>

          <section id="minor-arcana" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.minorArcana.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              {chapters.minorArcana.paragraphs.map((paragraph) => (
                <p key={paragraph} className="m-0">
                  {paragraph}
                </p>
              ))}
            </div>
            <ul className="space-y-3 mt-4 mb-0 p-0 list-none">
              {content.suits.map((suit) => (
                <li
                  key={suit.name}
                  className="border-t border-[#e9dcff] pt-3 first:border-t-0 first:pt-0"
                >
                  <p className="text-sm font-bold text-[#5b21b6] m-0 leading-snug">
                    {suit.name}
                    <span className="ml-2 text-xs font-semibold text-[#8a6c00]">{suit.theme}</span>
                  </p>
                  <p className="text-sm text-[#3b0764] leading-[1.7] mt-1 mb-0">{suit.body}</p>
                </li>
              ))}
            </ul>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3 mt-4">
              <p className="m-0">{chapters.minorArcana.numbersParagraph}</p>
            </div>
          </section>

          <section id="three-card" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.threeCard.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">{chapters.threeCard.intro}</p>
              <ul className="space-y-2.5 m-0 p-0 list-none">
                <li className="text-sm leading-[1.75]">
                  <strong className="text-[#5b21b6]">{chapters.threeCard.labels.past}</strong> —{' '}
                  {chapters.threeCard.meanings.past}
                </li>
                <li className="text-sm leading-[1.75]">
                  <strong className="text-[#5b21b6]">{chapters.threeCard.labels.present}</strong> —{' '}
                  {chapters.threeCard.meanings.present}
                </li>
                <li className="text-sm leading-[1.75]">
                  <strong className="text-[#5b21b6]">{chapters.threeCard.labels.future}</strong> —{' '}
                  {chapters.threeCard.meanings.future}
                </li>
              </ul>
              <p className="m-0">{chapters.threeCard.example}</p>
            </div>
          </section>

          <section id="good-questions" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.goodQuestions.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">{chapters.goodQuestions.intro}</p>
              <ol className="space-y-2.5 m-0 p-0 list-none">
                {chapters.goodQuestions.items.map((item, index) => (
                  <li key={item} className="flex gap-3">
                    <span
                      aria-hidden
                      className="flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold text-[#fefcf8] flex items-center justify-center mt-0.5"
                      style={{ background: 'linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%)' }}
                    >
                      {index + 1}
                    </span>
                    <span className="text-sm leading-[1.75]">{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section id="how-to-draw" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.howToDraw.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              {chapters.howToDraw.paragraphs.map((paragraph) => (
                <p key={paragraph} className="m-0">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          <section id="attitude" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              {chapters.attitude.heading}
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              {chapters.attitude.paragraphs.map((paragraph) => (
                <p key={paragraph} className="m-0">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        </article>

        <section className="mt-4 rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">{content.related.heading}</h2>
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
        </section>

        <footer className="text-center px-2 mt-6">
          <p className="text-[11px] leading-relaxed text-[#c4b5e8] m-0">{content.footerNote}</p>
        </footer>
      </main>
    </div>
  )
}
