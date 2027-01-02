/**
 * 자매 앱 크로스 프로모션 배너 — `운명과 타로`(Play 판) 홈 → `갓 신내린 AI`(로봇 도사 1:1 점집).
 *
 * 2026-12-28 확정 시안(`downloads/cross-promo-mock-2026-12-28`, 왼쪽 화면)의 문구를
 * 그대로 옮기고, 17개국어 UI를 쓰는 해외 이용자에게는 같은 뜻의 짧은 번역을 보여 준다.
 * 배너 폭 360~390px의 1줄 카드라서 번역문은 다른 언어보다 글자 폭이 넓은 점을 감안해
 * 짧게 적었다(360px에서 넘침 0 — 실브라우저 측정으로 확인).
 */

export interface SisterAppBannerCopy {
  /** 앱 이름(금빛 세리프) */
  brand: string
  /** 한 줄 소개 (`·` 뒤) */
  tag: string
  /** 설명 한 줄 */
  sub: string
  /** 오른쪽 위 작은 글씨 */
  free: string
  /** 오른쪽 아래 링크 문구 */
  cta: string
}

/** `갓 신내린 AI` Google Play 스토어 주소 */
export const SISTER_APP_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.appworksstudio.dosaai'

const COPY: Record<string, SisterAppBannerCopy> = {
  ko: {
    brand: '갓 신내린 AI',
    tag: '1:1 팩폭 AI 점집',
    sub: '같은 제작진 · 갓 쓴 로봇 도사에게 고민 털어놓기',
    free: '자매 앱 · 무료',
    cta: '열어보기 ›',
  },
  en: {
    brand: 'Shinaerin AI',
    tag: '1:1 AI Fortune Chat',
    sub: 'Same makers · Chat with the robot dosa',
    free: 'Free',
    cta: 'Open ›',
  },
  ja: {
    brand: 'Shinaerin AI',
    tag: '1:1 本音AI占い',
    sub: '同じ制作 · 笠のロボ道者に悩み相談',
    free: '無料',
    cta: '開く ›',
  },
  zh: {
    brand: 'Shinaerin AI',
    tag: '1:1 毒舌AI占卜',
    sub: '同一团队 · 向机器人道士倾诉烦恼',
    free: '免费',
    cta: '打开 ›',
  },
  es: {
    brand: 'Shinaerin AI',
    tag: '1:1 IA adivina',
    sub: 'Mismos creadores · Habla con el dosa robot',
    free: 'Gratis',
    cta: 'Abrir ›',
  },
  fr: {
    brand: 'Shinaerin AI',
    tag: '1:1 IA devineresse',
    sub: 'Mêmes créateurs · Parlez au dosa robot',
    free: 'Gratuit',
    cta: 'Ouvrir ›',
  },
  de: {
    brand: 'Shinaerin AI',
    tag: '1:1 KI-Orakel',
    sub: 'Gleiche Macher · Frag den Roboter-Dosa',
    free: 'Gratis',
    cta: 'Öffnen ›',
  },
  pt: {
    brand: 'Shinaerin AI',
    tag: '1:1 IA adivinha',
    sub: 'Mesmos criadores · Fale com o dosa robô',
    free: 'Grátis',
    cta: 'Abrir ›',
  },
  hi: {
    brand: 'Shinaerin AI',
    tag: '1:1 AI ज्योतिषी',
    sub: 'वही निर्माता · रोबोट दोसा से बात करें',
    free: 'मुफ़्त',
    cta: 'खोलें ›',
  },
  vi: {
    brand: 'Shinaerin AI',
    tag: '1:1 AI bói toán',
    sub: 'Cùng nhà phát triển · Hỏi robot dosa',
    free: 'Miễn phí',
    cta: 'Mở ›',
  },
  th: {
    brand: 'Shinaerin AI',
    tag: '1:1 AI หมอดู',
    sub: 'ทีมเดียวกัน · ถามโรบอทโดซา',
    free: 'ฟรี',
    cta: 'เปิด ›',
  },
  id: {
    brand: 'Shinaerin AI',
    tag: '1:1 AI peramal',
    sub: 'Pembuat sama · Tanya dosa robot',
    free: 'Gratis',
    cta: 'Buka ›',
  },
  tl: {
    brand: 'Shinaerin AI',
    tag: '1:1 AI manghuhula',
    sub: 'Parehong gumawa · Kausapin ang robot dosa',
    free: 'Libre',
    cta: 'Buksan ›',
  },
  tr: {
    brand: 'Shinaerin AI',
    tag: '1:1 AI falcı',
    sub: 'Aynı ekip · Robot dosaya danış',
    free: 'Ücretsiz',
    cta: 'Aç ›',
  },
  ar: {
    brand: 'Shinaerin AI',
    tag: '1:1 عرّاف AI',
    sub: 'نفس الفريق · تحدّث مع دوسا الروبوت',
    free: 'مجاني',
    cta: 'افتح ›',
  },
  bn: {
    brand: 'Shinaerin AI',
    tag: '1:1 AI জ্যোতিষী',
    sub: 'একই নির্মাতা · রোবট দোসার সাথে কথা বলুন',
    free: 'ফ্রি',
    cta: 'খুলুন ›',
  },
  ru: {
    brand: 'Shinaerin AI',
    tag: '1:1 ИИ-гадалка',
    sub: 'Те же авторы · Спроси робота-досу',
    free: 'Бесплатно',
    cta: 'Открыть ›',
  },
}

export function getSisterAppBanner(language: string): SisterAppBannerCopy {
  return COPY[language] ?? COPY.en
}
