import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  TAROT_SUIT_META,
  allTarotGuideCards,
  getAdjacentCards,
  getRelatedCards,
  getTarotGuideCard,
  tarotGuidePath,
} from '@/lib/tarot-guide'
import {
  EDITORIAL_CARD_STYLE as CARD_STYLE,
  EDITORIAL_PAGE_BACKGROUND as PAGE_BACKGROUND,
} from '@/lib/editorial-styles'
import { PUBLIC_SITE_ORIGIN, SHARE_OG_IMAGE } from '@/lib/seo'

type PageProps = {
  params: Promise<{ card: string }>
}

export function generateStaticParams() {
  return allTarotGuideCards.map((card) => ({ card: card.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { card: slug } = await params
  const card = getTarotGuideCard(slug)
  if (!card) {
    return { title: '타로 카드 해설 - 운명과 타로' }
  }
  const suit = TAROT_SUIT_META[card.suit]
  const title = `${card.nameKo} (${card.nameEn}) 타로 카드 해설 - 정방향·역방향·연애·직업 | 운명과 타로`
  const description = `${card.nameKo} 카드의 상징과 정방향 키워드(${card.uprightKeywords.join(
    ', '
  )}), 역방향 키워드(${card.reversedKeywords.join(
    ', '
  )}), 연애·직업·금전 해석과 오늘의 조언을 ${suit.labelKo} ${card.nameKo} 편에서 정리했습니다.`

  return {
    title,
    description,
    alternates: { canonical: tarotGuidePath(card.slug) },
    openGraph: {
      type: 'article',
      url: `${PUBLIC_SITE_ORIGIN}${tarotGuidePath(card.slug)}`,
      siteName: '운명과 타로 - Destiny & Tarot',
      title: `${card.nameKo} (${card.nameEn}) 타로 카드 해설`,
      description,
      locale: 'ko_KR',
      images: [SHARE_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${card.nameKo} (${card.nameEn}) 타로 카드 해설`,
      description,
      images: [SHARE_OG_IMAGE],
    },
  }
}

function KeywordChips({ keywords, tone }: { keywords: string[]; tone: 'up' | 'down' }) {
  const style =
    tone === 'up'
      ? { background: '#f3ecff', border: '1px solid #d9c8ff', color: '#5b21b6' }
      : { background: '#fff4ef', border: '1px solid #f3d3c4', color: '#9a3412' }
  return (
    <ul className="flex flex-wrap gap-1.5 m-0 p-0 list-none">
      {keywords.map((keyword) => (
        <li key={keyword} className="text-xs font-semibold px-2.5 py-1 rounded-full" style={style}>
          {keyword}
        </li>
      ))}
    </ul>
  )
}

export default async function TarotCardPage({ params }: PageProps) {
  const { card: slug } = await params
  const card = getTarotGuideCard(slug)
  if (!card) notFound()

  const suit = TAROT_SUIT_META[card.suit]
  const { prev, next } = getAdjacentCards(card)
  const related = getRelatedCards(card, 8)
  const numberLabel = card.number !== null ? `No. ${card.number}` : suit.labelKo

  return (
    <div className="min-h-screen" style={{ background: PAGE_BACKGROUND }}>
      <header className="sticky top-0 z-20 border-b border-white/15 bg-[#1a0a35]/85 backdrop-blur-md">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/tarot-guide"
            className="text-sm font-semibold text-[#e9d8a6] hover:text-white transition-colors"
          >
            ← 타로 78장 사전
          </Link>
          <p className="text-sm font-bold text-white/90 m-0 truncate">{card.nameKo}</p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-4">
        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <p className="text-xs font-semibold tracking-widest text-[#8a6c00] text-center mb-1">
            {suit.labelEn.toUpperCase()} · {numberLabel}
          </p>
          <h1 className="text-2xl font-bold text-[#4c1d95] text-center leading-snug mb-1">
            {card.nameKo}
          </h1>
          <p className="text-sm text-[#6b5b8a] text-center m-0 mb-3">{card.nameEn}</p>
          <p className="text-xs text-center text-[#8a6c00] font-semibold m-0">
            {suit.labelKo} · {suit.theme} · 원소 {suit.element}
          </p>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-3">카드의 상징</h2>
          <p className="text-sm text-[#3b0764] leading-[1.85] m-0">{card.symbol}</p>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-2">정방향 해석</h2>
          <KeywordChips keywords={card.uprightKeywords} tone="up" />
          <p className="text-sm text-[#3b0764] leading-[1.85] mt-3 mb-0">{card.upright}</p>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-2">역방향 해석</h2>
          <KeywordChips keywords={card.reversedKeywords} tone="down" />
          <p className="text-sm text-[#3b0764] leading-[1.85] mt-3 mb-0">{card.reversed}</p>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-3">분야별 해석</h2>
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#5b21b6] m-0 mb-1">연애·관계</h3>
              <p className="text-sm text-[#3b0764] leading-[1.75] m-0">{card.love}</p>
            </div>
            <div className="border-t border-[#e9dcff] pt-3">
              <h3 className="text-sm font-bold text-[#5b21b6] m-0 mb-1">직업·일</h3>
              <p className="text-sm text-[#3b0764] leading-[1.75] m-0">{card.career}</p>
            </div>
            <div className="border-t border-[#e9dcff] pt-3">
              <h3 className="text-sm font-bold text-[#5b21b6] m-0 mb-1">금전·재물</h3>
              <p className="text-sm text-[#3b0764] leading-[1.75] m-0">{card.money}</p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-2">오늘의 조언</h2>
          <p className="text-sm text-[#3b0764] leading-[1.85] m-0">{card.advice}</p>
        </section>

        <nav aria-label="앞뒤 카드" className="grid grid-cols-2 gap-3">
          <Link
            href={tarotGuidePath(prev.slug)}
            className="rounded-2xl px-4 py-3 block"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(233,216,166,0.35)' }}
          >
            <span className="block text-[11px] text-[#e9d8a6] mb-0.5">이전 카드</span>
            <span className="block text-sm font-bold text-white/90">{prev.nameKo}</span>
          </Link>
          <Link
            href={tarotGuidePath(next.slug)}
            className="rounded-2xl px-4 py-3 block text-right"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(233,216,166,0.35)' }}
          >
            <span className="block text-[11px] text-[#e9d8a6] mb-0.5">다음 카드</span>
            <span className="block text-sm font-bold text-white/90">{next.nameKo}</span>
          </Link>
        </nav>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-1">
            같은 {suit.labelKo}의 다른 카드
          </h2>
          <p className="text-xs text-[#6b5b8a] leading-relaxed mt-0 mb-3">{suit.description}</p>
          <ul className="grid grid-cols-2 gap-2 m-0 p-0 list-none">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={tarotGuidePath(item.slug)}
                  className="block rounded-xl px-3 py-2 text-sm font-semibold text-[#4c1d95] hover:bg-[#f3ecff]"
                  style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
                >
                  {item.nameKo}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">함께 읽으면 좋은 글</h2>
          <ul className="space-y-2.5 m-0 p-0 list-none">
            <li>
              <Link
                href="/tarot-guide"
                className="block rounded-2xl px-4 py-3 hover:bg-[#f3ecff]"
                style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
              >
                <span className="block text-sm font-bold text-[#5b21b6]">타로 78장 사전</span>
                <span className="block text-xs text-[#4b3a6b] leading-relaxed mt-0.5">
                  메이저 22장과 마이너 56장 전체 목록, 카드를 뽑는 방법
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/dreams"
                className="block rounded-2xl px-4 py-3 hover:bg-[#f3ecff]"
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
                href="/guide"
                className="block rounded-2xl px-4 py-3 hover:bg-[#f3ecff]"
                style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
              >
                <span className="block text-sm font-bold text-[#5b21b6]">사주·운세 기초 가이드</span>
                <span className="block text-xs text-[#4b3a6b] leading-relaxed mt-0.5">
                  사주 네 기둥과 음양오행, 오늘의 운세를 읽는 법
                </span>
              </Link>
            </li>
            <li>
              <Link href="/" className="block text-center text-sm font-bold text-[#e9d8a6] py-2">
                운명과 타로에서 카드 뽑기 →
              </Link>
            </li>
          </ul>
        </section>

        <footer className="text-center px-2 mt-2">
          <p className="text-[11px] leading-relaxed text-[#c4b5e8] m-0">
            카드 해설은 전통적인 타로 상징을 바탕으로 한 참고 자료입니다. 미래를 단정하기보다 지금의
            선택을 돌아보는 도구로 활용해 주세요.
          </p>
        </footer>
      </main>
    </div>
  )
}
