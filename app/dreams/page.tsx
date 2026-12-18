import type { Metadata } from 'next'
import Link from 'next/link'
import { dreamEntries } from '@/lib/dreams/data'
import { DREAM_THEME_META, dreamPath } from '@/lib/dreams/guide'
import { DREAM_THEMES, type DreamTheme } from '@/lib/dreams/dream-types'
import {
  EDITORIAL_CARD_STYLE as CARD_STYLE,
  EDITORIAL_PAGE_BACKGROUND as PAGE_BACKGROUND,
} from '@/lib/editorial-styles'
import { PUBLIC_SITE_ORIGIN, SHARE_OG_IMAGE } from '@/lib/seo'

export const metadata: Metadata = {
  title: '꿈해몽 사전 156편 - 동물·재물·자연·사람·상황·장소별 꿈 풀이 | 운명과 타로',
  description:
    '동물, 재물, 자연, 사람, 상황, 장소 6개 주제로 정리한 꿈해몽 156편입니다. 꿈의 상징과 길몽·흉몽 포인트, 현실에서의 조언과 행운 팁, 관련 키워드를 한 편씩 확인하세요.',
  alternates: { canonical: '/dreams' },
  openGraph: {
    type: 'article',
    url: `${PUBLIC_SITE_ORIGIN}/dreams`,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '꿈해몽 사전 156편 - 주제별 꿈 풀이',
    description:
      '동물·재물·자연·사람·상황·장소별 꿈 156편의 상징과 길몽·흉몽 해석을 정리했습니다.',
    locale: 'ko_KR',
    images: [SHARE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: '꿈해몽 사전 156편 - 주제별 꿈 풀이',
    description:
      '동물·재물·자연·사람·상황·장소별 꿈 156편의 상징과 길몽·흉몽 해석을 정리했습니다.',
    images: [SHARE_OG_IMAGE],
  },
}

const THEME_ORDER: DreamTheme[] = DREAM_THEMES

export default function DreamsIndexPage() {
  const featured = dreamEntries.filter((entry) => entry.featured).slice(0, 8)
  const total = dreamEntries.length

  return (
    <div className="min-h-screen" style={{ background: PAGE_BACKGROUND }}>
      <header className="sticky top-0 z-20 border-b border-white/15 bg-[#1a0a35]/85 backdrop-blur-md">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" className="text-sm font-semibold text-[#e9d8a6] hover:text-white transition-colors">
            ← 운명과 타로
          </Link>
          <p className="text-sm font-bold text-white/90 m-0">꿈해몽 사전</p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-4">
        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <p className="text-xs font-semibold tracking-widest text-[#8a6c00] text-center mb-1">
            DREAM DICTIONARY
          </p>
          <h1 className="text-2xl font-bold text-[#4c1d95] text-center leading-snug mb-3">
            꿈해몽 사전 {total}편
          </h1>
          <p className="text-sm text-[#3b0764] leading-[1.85] m-0 mb-3">
            꿈은 낮에 미처 정리하지 못한 감정과 기억이 밤에 다시 그려지는 장면입니다. 같은 꿈이라도
            누가, 언제, 어떤 기분으로 꿨는지에 따라 해석이 달라지기 때문에 정답 하나로 단정하기보다
            지금의 상황을 비추는 거울로 읽는 편이 좋습니다.
          </p>
          <p className="text-sm text-[#3b0764] leading-[1.85] m-0">
            이 사전은 동물·재물·자연·사람·상황·장소 여섯 주제로 {total}편의 꿈을 정리했습니다. 각
            편에는 꿈의 상징, 길몽과 흉몽 포인트, 현실에서의 조언, 행운 팁과 관련 키워드가 들어
            있습니다. 궁금한 꿈을 찾아 읽고, 마음에 남는 장면을 함께 떠올려 보세요.
          </p>
        </section>

        <nav aria-label="주제별 꿈해몽" className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">주제로 찾기</h2>
          <ul className="grid grid-cols-2 gap-2 m-0 p-0 list-none">
            {THEME_ORDER.map((theme) => {
              const meta = DREAM_THEME_META[theme]
              const count = dreamEntries.filter((entry) => entry.theme === theme).length
              return (
                <li key={theme}>
                  <a
                    href={`#theme-${meta.slug}`}
                    className="block rounded-xl px-3 py-2 hover:bg-[#f3ecff] transition-colors"
                    style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
                  >
                    <span className="block text-sm font-bold text-[#4c1d95]">{meta.label}</span>
                    <span className="block text-[11px] text-[#6b5b8a] mt-0.5">{count}편</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        {featured.length > 0 && (
          <section className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-1">많이 찾는 꿈</h2>
            <p className="text-xs text-[#6b5b8a] m-0 mb-3">가장 자주 검색되는 대표 꿈 8편입니다.</p>
            <ul className="space-y-2 m-0 p-0 list-none">
              {featured.map((entry) => (
                <li key={entry.id}>
                  <Link
                    href={dreamPath(entry.id)}
                    className="flex items-start gap-2 rounded-xl px-3 py-2 hover:bg-[#f3ecff]"
                    style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
                  >
                    <span className="text-sm font-bold text-[#4c1d95] leading-snug">{entry.title}</span>
                    <span className="text-[11px] text-[#6b5b8a] leading-relaxed pt-0.5 ml-auto text-right shrink-0">
                      {DREAM_THEME_META[entry.theme].label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {THEME_ORDER.map((theme) => {
          const meta = DREAM_THEME_META[theme]
          const entries = dreamEntries.filter((entry) => entry.theme === theme)
          return (
            <section
              key={theme}
              id={`theme-${meta.slug}`}
              className="rounded-3xl p-5 scroll-mt-16"
              style={CARD_STYLE}
            >
              <h2 className="text-xl font-bold text-[#4c1d95] mb-2 leading-snug">
                {meta.label} 꿈해몽 {entries.length}편
              </h2>
              <p className="text-sm text-[#3b0764] leading-[1.8] mt-0 mb-3">{meta.guide}</p>
              <ul className="space-y-2 m-0 p-0 list-none">
                {entries.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      href={dreamPath(entry.id)}
                      className="block rounded-xl px-3 py-2.5 hover:bg-[#f3ecff] transition-colors"
                      style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
                    >
                      <span className="block text-sm font-bold text-[#4c1d95] leading-snug">
                        {entry.title}
                      </span>
                      <span className="block text-xs text-[#4b3a6b] leading-relaxed mt-0.5">
                        {entry.summary}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">꿈해몽을 읽는 방법</h2>
          <ol className="space-y-2.5 m-0 p-0 list-none text-sm text-[#3b0764] leading-[1.8]">
            <li>
              <strong className="text-[#5b21b6]">1. 장면보다 감정을 먼저 보세요.</strong> 같은 동물이
              나와도 무서웠는지 반가웠는지에 따라 뜻이 달라집니다.
            </li>
            <li>
              <strong className="text-[#5b21b6]">2. 최근 일과 연결해 보세요.</strong> 며칠 안에 있었던
              대화, 결정, 걱정이 꿈의 소재가 되는 경우가 많습니다.
            </li>
            <li>
              <strong className="text-[#5b21b6]">3. 결말보다 방향을 보세요.</strong> 꿈은 미래를
              확정하지 않습니다. 지금 어디로 움직이고 있는지 알려 주는 신호로 읽으면 좋습니다.
            </li>
            <li>
              <strong className="text-[#5b21b6]">4. 반복되는 꿈은 기록해 두세요.</strong> 같은 꿈이
              되풀이되면 해결되지 않은 감정이 남아 있다는 뜻일 수 있습니다.
            </li>
          </ol>
        </section>

        <section className="rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">함께 보면 좋은 사전</h2>
          <ul className="space-y-2.5 m-0 p-0 list-none">
            <li>
              <Link
                href="/tarot-guide"
                className="block rounded-2xl px-4 py-3 hover:bg-[#f3ecff]"
                style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
              >
                <span className="block text-sm font-bold text-[#5b21b6]">타로 78장 카드 사전</span>
                <span className="block text-xs text-[#4b3a6b] leading-relaxed mt-0.5">
                  메이저 22장과 마이너 56장의 상징·정방향·역방향 해석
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
                운명과 타로에서 오늘의 운세 보기 →
              </Link>
            </li>
          </ul>
        </section>

        <footer className="text-center px-2 mt-2">
          <p className="text-[11px] leading-relaxed text-[#c4b5e8] m-0">
            꿈해몽은 전통적인 상징 해석을 바탕으로 한 참고 자료입니다. 건강이나 중요한 결정은 전문가와
            상의해 주세요.
          </p>
        </footer>
      </main>
    </div>
  )
}
