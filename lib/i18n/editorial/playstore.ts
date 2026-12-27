import type { HomeEditorialContent, TarotGuideEditorialContent } from './types'
import type { Language } from '@/lib/i18n'
import { IS_PLAYSTORE } from '@/lib/platform'
import { getPlaystoreMessages } from '@/lib/i18n/playstore-i18n'

/**
 * 홈 읽을거리(FAQ)의 Pi 언급을 Play 스토어 빌드용 문구로 바꾼다.
 *
 * 핵심 언어 본문을 따로 복제하지 않고, Pi를 말하는 답변만 골라 해당 언어의
 * Play 스토어 문구(playstore.faqPoints / playstore.faqDevice)로 교체한다.
 * Pi 빌드에서는 원문을 그대로 돌려준다.
 */
export function withPlaystoreEditorial(
  language: Language,
  content: HomeEditorialContent
): HomeEditorialContent {
  if (!IS_PLAYSTORE) return content

  const pack = getPlaystoreMessages(language)
  const faqPoints = pack['playstore.faqPoints']
  const faqDevice = pack['playstore.faqDevice']
  if (!faqPoints || !faqDevice) return content

  const mentionsPi = /\bPi\b|파이/
  const mentionsBrowser =
    /browser|브라우저|ブラウザ|浏览器|navegador|navigateur|peramban|trình duyệt|เบราว์เซอร์|ब्राउज़र/i

  return {
    ...content,
    // Play 스토어 빌드에는 후원(결제)이 없다 — '함께 보면 좋은 안내'의 '후원 및 문의'
    // 카드를 숨겨 Play 정책에 어긋나는 문구가 홈에 남지 않게 한다(문의는 푸터 고객지원에서).
    related: {
      ...content.related,
      items: content.related.items.filter((item) => item.href !== '/support'),
    },
    faq: {
      ...content.faq,
      items: content.faq.items.map((item) => {
        if (!mentionsPi.test(item.answer)) return item
        return {
          ...item,
          answer: mentionsBrowser.test(item.answer) ? faqDevice : faqPoints,
        }
      }),
    },
  }
}

/**
 * /tarot-guide 의 '카드 뽑는 방법' 문단에 남은 Pi 충전 언급을
 * Play 스토어 빌드에서만 Google Play 인앱 결제 문장으로 바꾼다.
 * (Pi 빌드에서는 원문 그대로 돌려준다.)
 */
export function withPlaystoreTarotEditorial(
  language: Language,
  content: TarotGuideEditorialContent
): TarotGuideEditorialContent {
  if (!IS_PLAYSTORE) return content

  const replacement = getPlaystoreMessages(language)['playstore.howToDrawPoints']
  if (!replacement) return content

  const mentionsPi = /\bPi\b|Test-?Pi|pinet|파이/i
  const { howToDraw } = content.chapters
  if (!howToDraw || !Array.isArray(howToDraw.paragraphs)) return content
  if (!howToDraw.paragraphs.some((p) => mentionsPi.test(p))) return content

  return {
    ...content,
    chapters: {
      ...content.chapters,
      howToDraw: {
        ...howToDraw,
        paragraphs: howToDraw.paragraphs.map((p) => (mentionsPi.test(p) ? replacement : p)),
      },
    },
  }
}
