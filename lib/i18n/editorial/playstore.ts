import type { HomeEditorialContent } from './types'
import type { Language } from '@/lib/i18n'
import { IS_PLAYSTORE } from '@/lib/platform'
import { getPlaystoreMessages } from '@/lib/i18n/playstore-i18n'

/**
 * 홈 읽을거리(FAQ)의 Pi 언급을 Play 스토어 빌드용 문구로 바꾼다.
 *
 * 12개 언어 본문을 따로 복제하지 않고, Pi를 말하는 답변만 골라 해당 언어의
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
