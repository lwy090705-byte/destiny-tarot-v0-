import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { dreamEntries } from '@/lib/dreams/data'
import { DREAM_THEME_META, DREAM_POLARITY_META, DREAM_POLARITY_BADGE, buildDreamFaq, dreamPath } from '@/lib/dreams/guide'
import { DREAM_THEMES, type DreamColor, type DreamTheme } from '@/lib/dreams/dream-types'
import {
  EDITORIAL_CARD_STYLE as CARD_STYLE,
  EDITORIAL_PAGE_BACKGROUND as PAGE_BACKGROUND,
} from '@/lib/editorial-styles'
import { PUBLIC_SITE_ORIGIN, SHARE_OG_IMAGE } from '@/lib/seo'

const COLOR_KO: Record<DreamColor, string> = {
  gold: '금색',
  red: '빨간색',
  blue: '파란색',
  green: '초록색',
  white: '흰색',
  purple: '보라색',
  pink: '분홍색',
  orange: '주황색',
  silver: '은색',
  black: '검은색',
  brown: '갈색',
  turquoise: '청록색',
}

type PageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return dreamEntries.map((entry) => ({ slug: entry.id }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const entry = dreamEntries.find((item) => item.id === slug)
  if (!entry) return { title: '꿈해몽 - 운명과 타로' }

  const theme = DREAM_THEME_META[entry.theme]
  const polarity = DREAM_POLARITY_META[entry.polarity]
  const title = `${entry.title} - ${polarity.label} 해석과 조언 | 꿈해몽 사전`
  const description = `${entry.summary}. ${theme.label} 꿈으로 분류되는 ‘${entry.title}’의 상징, ${polarity.label} 포인트, 현실 조언, 행운 팁과 관련 키워드(${entry.keywords
    .slice(0, 4)
    .join(', ')})를 정리했습니다.`

  return {
    title,
    description,
    alternates: { canonical: dreamPath(entry.id) },
    openGraph: {
      type: 'article',
      url: `${PUBLIC_SITE_ORIGIN}${dreamPath(entry.id)}`,
      siteName: '운명과 타로 - Destiny & Tarot',
      title: `${entry.title} - ${polarity.label} 꿈해몽`,
      description,
      locale: 'ko_KR',
      images: [SHARE_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${entry.title} - ${polarity.label} 꿈해몽`,
      description,
      images: [SHARE_OG_IMAGE],
    },
  }
}

export default async function DreamDetailPage({ params }: PageProps) {
  const { slug } = await params
  const entry = dreamEntries.find((item) => item.id === slug)
  if (!entry) notFound()

  const theme = DREAM_THEME_META[entry.theme]
  const polarity = DREAM_POLARITY_META[entry.polarity]
  const badge = DREAM_POLARITY_BADGE[entry.polarity]
  const faq = buildDreamFaq(entry)

  const sameTheme = dreamEntries
    .filter((item) => item.theme === entry.theme && item.id !== entry.id)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 10)

  const otherThemes = DREAM_THEMES.filter((item) => item !== entry.theme) as DreamTheme[]

  return (
    <div className="min-h-screen" style={{ background: PAGE_BACKGROUND }}>
      <header className="sticky top-0 z-20 border-b border-white/15 bg-[#1a0a35]/85 backdrop-blur-md">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/dreams" className="text-sm font-semibold text-[#e9d8a6] hover:text-white transition-colors">
            ← 꿈해몽 사전
          </Link>
          <p className="text-sm font-bold text-white/90 m-0 truncate">{theme.label} 꿈</p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-4">
        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2">
            <span
              className="text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: '#f3ecff', color: '#5b21b6', border: '1px solid #d9c8ff' }}
            >
              {theme.label} 꿈
            </span>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={badge}>
              {polarity.label}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#4c1d95] text-center leading-snug mb-2">
            {entry.title}
          </h1>
          <p className="text-sm text-[#3b0764] leading-[1.8] text-center m-0">{entry.summary}</p>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-3">이 꿈의 상징</h2>
          <p className="text-sm text-[#3b0764] leading-[1.85] m-0">{entry.why}</p>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-3">{polarity.heading}</h2>
          <p className="text-sm text-[#3b0764] leading-[1.85] mt-0 mb-3">{polarity.read}</p>
          <div
            className="rounded-2xl p-3"
            style={{ background: '#fdf9f0', border: '1px solid #ecd9a3' }}
          >
            <p className="text-xs font-bold text-[#8a6c00] m-0 mb-1">주의할 점</p>
            <p className="text-xs text-[#4b3a6b] leading-[1.75] m-0">{polarity.caution}</p>
          </div>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-3">현실에서의 조언</h2>
          <p className="text-sm text-[#3b0764] leading-[1.85] m-0">{entry.advice}</p>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-3">행운 팁</h2>
          <p className="text-sm text-[#3b0764] leading-[1.85] mt-0 mb-3">{entry.tip}</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl px-3 py-2" style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}>
              <span className="block text-[11px] font-semibold text-[#8a6c00]">행운의 색</span>
              <span className="block text-sm font-bold text-[#4c1d95] mt-0.5">
                {COLOR_KO[entry.color]}
              </span>
            </div>
            <div className="rounded-xl px-3 py-2" style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}>
              <span className="block text-[11px] font-semibold text-[#8a6c00]">행운의 숫자</span>
              <span className="block text-sm font-bold text-[#4c1d95] mt-0.5">{entry.number}</span>
            </div>
          </div>
          <p className="text-[11px] text-[#6b5b8a] leading-relaxed mt-2 mb-0">
            행운 팁은 꿈의 기운을 일상에서 한 번 더 떠올리기 위한 참고 사항입니다.
          </p>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-3">관련 키워드</h2>
          <ul className="flex flex-wrap gap-1.5 m-0 p-0 list-none">
            {entry.keywords.map((keyword) => (
              <li
                key={keyword}
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: '#f3ecff', border: '1px solid #d9c8ff', color: '#5b21b6' }}
              >
                {keyword}
              </li>
            ))}
            <li
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ background: '#f3ecff', border: '1px solid #d9c8ff', color: '#5b21b6' }}
            >
              {theme.label}
            </li>
            <li
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ background: '#f3ecff', border: '1px solid #d9c8ff', color: '#5b21b6' }}
            >
              {polarity.label}
            </li>
          </ul>
          <p className="text-xs text-[#4b3a6b] leading-[1.75] mt-3 mb-0">{theme.guide}</p>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-lg font-bold text-[#4c1d95] mb-3">자주 묻는 질문</h2>
          <div className="space-y-3">
            {faq.map((item) => (
              <div key={item.question}>
                <h3 className="text-sm font-bold text-[#5b21b6] m-0 mb-1">Q. {item.question}</h3>
                <p className="text-sm text-[#3b0764] leading-[1.8] m-0">A. {item.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">
            같은 {theme.label} 꿈 더 보기
          </h2>
          <ul className="space-y-2 m-0 p-0 list-none">
            {sameTheme.map((item) => (
              <li key={item.id}>
                <Link
                  href={dreamPath(item.id)}
                  className="block rounded-xl px-3 py-2 hover:bg-[#f3ecff] transition-colors"
                  style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
                >
                  <span className="block text-sm font-bold text-[#4c1d95] leading-snug">{item.title}</span>
                  <span className="block text-[11px] text-[#4b3a6b] leading-relaxed mt-0.5">
                    {item.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 pt-3 border-t border-[#e9dcff]">
            <p className="text-xs font-semibold text-[#8a6c00] m-0 mb-2">다른 주제의 꿈</p>
            <ul className="flex flex-wrap gap-1.5 m-0 p-0 list-none">
              {otherThemes.map((item) => (
                <li key={item}>
                  <Link
                    href={`/dreams#theme-${DREAM_THEME_META[item].slug}`}
                    className="block text-xs font-semibold px-2.5 py-1 rounded-full text-[#4c1d95]"
                    style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
                  >
                    {DREAM_THEME_META[item].label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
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
                <span className="block text-sm font-bold text-[#5b21b6]">타로 78장 카드 사전</span>
                <span className="block text-xs text-[#4b3a6b] leading-relaxed mt-0.5">
                  카드별 상징과 정방향·역방향 해석, 3카드 읽는 법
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
                  사주 네 기둥, 천간과 지지, 음양오행의 상생과 상극
                </span>
              </Link>
            </li>
            <li>
              <Link href="/" className="block text-center text-sm font-bold text-[#e9d8a6] py-2">
                운명과 타로에서 오늘의 운세 보기 →
              </Link>
            </li>
          </ul>
        </section>

        <footer className="text-center px-2 mt-2">
          <p className="text-[11px] leading-relaxed text-[#c4b5e8] m-0">
            꿈해몽은 전통적인 상징 해석을 바탕으로 한 참고 자료이며, 미래를 단정하지 않습니다.
          </p>
        </footer>
      </main>
    </div>
  )
}
