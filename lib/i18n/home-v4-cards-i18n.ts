import type { Language } from '../i18n'

/**
 * v4.0 본진 홈 — ‘✦ 프리미엄’ 박스 전용 문구 (17개국어).
 *
 * 박스 제목(`home.v4.section`)과 무료 배지(`home.v4.free`) 두 키만 담는다.
 *  - `home.v4.section`: Play 판 v4.0 `lib/i18n/play-v4-cards.ts` 의 검증된 섹션 제목을 그대로 옮겼다.
 *  - `home.v4.free`: 기존 `palm.free`(17개국어 검증)와 같은 무료 표기.
 * 카드 제목·부제는 기존 검증 키를 그대로 쓴다 (category.pastlife/calendar/palm/face ·
 * category.desc.* · talisman.title/entrySubtitle · palm.free · category.free.face).
 */

const ko: Record<string, string> = {
  'home.v4.section': '프리미엄',
  'home.v4.free': '무료',
}

const en: Record<string, string> = {
  'home.v4.section': 'Premium',
  'home.v4.free': 'Free',
}

const ja: Record<string, string> = {
  'home.v4.section': 'プレミアム',
  'home.v4.free': '無料',
}

const zh: Record<string, string> = {
  'home.v4.section': '尊享版',
  'home.v4.free': '免费',
}

const es: Record<string, string> = {
  'home.v4.section': 'Premium',
  'home.v4.free': 'Gratis',
}

const fr: Record<string, string> = {
  'home.v4.section': 'Premium',
  'home.v4.free': 'Gratuit',
}

const de: Record<string, string> = {
  'home.v4.section': 'Premium',
  'home.v4.free': 'Kostenlos',
}

const pt: Record<string, string> = {
  'home.v4.section': 'Premium',
  'home.v4.free': 'Grátis',
}

const hi: Record<string, string> = {
  'home.v4.section': 'प्रीमियम',
  'home.v4.free': 'मुफ़्त',
}

const vi: Record<string, string> = {
  'home.v4.section': 'Cao cấp',
  'home.v4.free': 'Miễn phí',
}

const th: Record<string, string> = {
  'home.v4.section': 'พรีเมียม',
  'home.v4.free': 'ฟรี',
}

const id: Record<string, string> = {
  'home.v4.section': 'Premium',
  'home.v4.free': 'Gratis',
}

const tl: Record<string, string> = {
  'home.v4.section': 'Premium',
  'home.v4.free': 'Libre',
}

const tr: Record<string, string> = {
  'home.v4.section': 'Premium',
  'home.v4.free': 'Ücretsiz',
}

const ar: Record<string, string> = {
  'home.v4.section': 'بريميوم',
  'home.v4.free': 'مجانًا',
}

const bn: Record<string, string> = {
  'home.v4.section': 'প্রিমিয়াম',
  'home.v4.free': 'বিনামূল্যে',
}

const ru: Record<string, string> = {
  'home.v4.section': 'Премиум',
  'home.v4.free': 'Бесплатно',
}

const HOME_V4_CARDS_MESSAGES: Record<Language, Record<string, string>> = {
  ko,
  en,
  ja,
  zh,
  es,
  fr,
  de,
  pt,
  hi,
  vi,
  th,
  id,
  tl,
  tr,
  ar,
  bn,
  ru,
}

export function getHomeV4CardsMessages(language: string): Record<string, string> {
  return HOME_V4_CARDS_MESSAGES[language as Language] ?? HOME_V4_CARDS_MESSAGES.en
}
