import Link from 'next/link'
import {
  TAROT_SUIT_META,
  allTarotGuideCards,
  getCardsBySuit,
  tarotGuidePath,
  type TarotGuideSuit,
} from '@/lib/tarot-guide'
import { EDITORIAL_CARD_STYLE as CARD_STYLE } from '@/lib/editorial-styles'

const SUIT_ORDER: TarotGuideSuit[] = ['major', 'cups', 'swords', 'wands', 'pentacles']

/**
 * /tarot-guide 의 78장 카드 사전 목차.
 * 서버 컴포넌트로 렌더링해 78개 상세 페이지 링크가 초기 HTML에 그대로 들어가게 한다.
 */
export function TarotCardDictionary() {
  return (
    <section id="card-dictionary" className="mt-4 rounded-3xl p-5" style={CARD_STYLE}>
      <h2 className="text-xl font-bold text-[#4c1d95] mb-2 leading-snug">타로 78장 카드 사전</h2>
      <p className="text-sm text-[#3b0764] leading-[1.8] mt-0 mb-3">
        메이저 아르카나 22장과 마이너 아르카나 56장(컵·소드·완드·펜타클)을 한 장씩 정리했습니다. 카드
        이름을 누르면 그림의 상징, 정방향과 역방향의 핵심 키워드, 연애·직업·금전 해석, 오늘의 조언을
        볼 수 있습니다.
      </p>
      <p className="text-xs text-[#6b5b8a] leading-relaxed mt-0 mb-4">
        전체 {allTarotGuideCards.length}장 · 카드 이름은 한국어와 영어를 함께 표기했습니다.
      </p>

      <div className="space-y-5">
        {SUIT_ORDER.map((suit) => {
          const cards = getCardsBySuit(suit)
          const meta = TAROT_SUIT_META[suit]
          return (
            <section key={suit} aria-labelledby={`suit-${suit}`}>
              <div className="flex items-baseline gap-2 mb-1">
                <h3 id={`suit-${suit}`} className="text-base font-bold text-[#5b21b6] m-0">
                  {meta.labelKo}
                </h3>
                <span className="text-xs font-semibold text-[#8a6c00]">
                  {cards.length}장 · {meta.theme}
                </span>
              </div>
              <p className="text-xs text-[#4b3a6b] leading-relaxed mt-0 mb-2">{meta.description}</p>
              <ul className="grid grid-cols-2 gap-2 m-0 p-0 list-none">
                {cards.map((card) => (
                  <li key={card.slug}>
                    <Link
                      href={tarotGuidePath(card.slug)}
                      className="block rounded-xl px-3 py-2 hover:bg-[#f3ecff] transition-colors"
                      style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
                    >
                      <span className="block text-sm font-bold text-[#4c1d95] leading-snug">
                        {card.nameKo}
                      </span>
                      <span className="block text-[11px] text-[#6b5b8a] mt-0.5">{card.nameEn}</span>
                      <span className="block text-[11px] text-[#3b0764] leading-relaxed mt-1">
                        {card.uprightKeywords.slice(0, 3).join(' · ')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </section>
  )
}
