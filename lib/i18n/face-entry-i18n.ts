import type { Language } from '../i18n'

/**
 * 🔮 AI 관상 — 홈 진입 카드 문구(17개국어).
 *
 * 관상 본문(`lib/i18n/face-reading/*`, 17개 언어 rich 전체)은 무겁기 때문에
 * 홈 카드에는 이 작은 모듈의 문구만 쓴다. `category.face` / `category.desc.face` /
 * `category.free.face` 세 키만 담는다. 본문 문구와 같은 표현을 그대로 옮겼다.
 */

const ko: Record<string, string> = {
  'category.face': 'AI 관상',
  'category.desc.face': '얼굴형 · 오행상으로 읽는 타고난 기운',
  'category.free.face': '무료',
  'face.card.badge': 'NEW',
}

const en: Record<string, string> = {
  'category.face': 'AI Face Reading',
  'category.desc.face': 'Your innate energy read from face shape and the five elements',
  'category.free.face': 'Free',
  'face.card.badge': 'NEW',
}

const ja: Record<string, string> = {
  'category.face': 'AI 観相',
  'category.desc.face': '顔型・五行相で読む生まれ持った気',
  'category.free.face': '無料',
  'face.card.badge': 'NEW',
}

const zh: Record<string, string> = {
  'category.face': 'AI 面相',
  'category.desc.face': '从脸型·五行相读懂天生之气',
  'category.free.face': '免费',
  'face.card.badge': 'NEW',
}

const es: Record<string, string> = {
  'category.face': 'Lectura de rostro con IA',
  'category.desc.face': 'La energía innata leída en la forma del rostro y los cinco elementos',
  'category.free.face': 'Gratis',
  'face.card.badge': 'NUEVO',
}

const fr: Record<string, string> = {
  'category.face': 'Lecture du visage par IA',
  'category.desc.face': 'L’énergie innée lue dans la forme du visage et les cinq éléments',
  'category.free.face': 'Gratuit',
  'face.card.badge': 'NOUVEAU',
}

const de: Record<string, string> = {
  'category.face': 'KI-Gesichtslesen',
  'category.desc.face': 'Deine angeborene Energie aus Gesichtsform und den fünf Elementen',
  'category.free.face': 'Kostenlos',
  'face.card.badge': 'NEU',
}

const pt: Record<string, string> = {
  'category.face': 'Leitura facial com IA',
  'category.desc.face': 'A energia inata lida na forma do rosto e nos cinco elementos',
  'category.free.face': 'Grátis',
  'face.card.badge': 'NOVO',
}

const hi: Record<string, string> = {
  'category.face': 'AI फेस रीडिंग',
  'category.desc.face': 'चेहरे की बनावट और पंच तत्वों से पढ़ी गई जन्मजात ऊर्जा',
  'category.free.face': 'मुफ़्त',
  'face.card.badge': 'नया',
}

const vi: Record<string, string> = {
  'category.face': 'AI Tướng Số',
  'category.desc.face': 'Khí chất bẩm sinh đọc từ dáng mặt và ngũ hành',
  'category.free.face': 'Miễn phí',
  'face.card.badge': 'MỚI',
}

const th: Record<string, string> = {
  'category.face': 'AI ดูโหงวเฮ้ง',
  'category.desc.face': 'ธาตุทั้งห้าที่อ่านได้จากรูปหน้าและธาตุประจำตัว',
  'category.free.face': 'ฟรี',
  'face.card.badge': 'ใหม่',
}

const id: Record<string, string> = {
  'category.face': 'Baca Wajah AI',
  'category.desc.face': 'Energi bawaan dari bentuk wajah dan lima elemen',
  'category.free.face': 'Gratis',
  'face.card.badge': 'BARU',
}

const tl: Record<string, string> = {
  'category.face': 'AI Face Reading',
  'category.desc.face': 'Ang likas na enerhiya mula sa hugis ng mukha at limang elemento',
  'category.free.face': 'Libre',
  'face.card.badge': 'BAGO',
}

const tr: Record<string, string> = {
  'category.face': 'Yapay Zekâ Yüz Okuma',
  'category.desc.face': 'Yüz şekli ve beş elementten okunan doğuştan enerji',
  'category.free.face': 'Ücretsiz',
  'face.card.badge': 'YENİ',
}

const ar: Record<string, string> = {
  'category.face': 'قراءة الوجه بالذكاء الاصطناعي',
  'category.desc.face': 'طاقتك الفطرية تُقرأ من شكل الوجه والعناصر الخمسة',
  'category.free.face': 'مجانًا',
  'face.card.badge': 'جديد',
}

const bn: Record<string, string> = {
  'category.face': 'AI মুখাকৃতি পাঠ',
  'category.desc.face': 'মুখের গড়ন ও পঞ্চতত্ত্ব থেকে পড়া জন্মগত শক্তি',
  'category.free.face': 'বিনামূল্যে',
  'face.card.badge': 'নতুন',
}

const ru: Record<string, string> = {
  'category.face': 'ИИ-чтение лица',
  'category.desc.face': 'Врождённая энергия, прочитанная по форме лица и пяти стихиям',
  'category.free.face': 'Бесплатно',
  'face.card.badge': 'НОВОЕ',
}

const FACE_ENTRY_MESSAGES: Record<Language, Record<string, string>> = {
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

export function getFaceEntryMessages(language: string): Record<string, string> {
  return FACE_ENTRY_MESSAGES[language as Language] ?? FACE_ENTRY_MESSAGES.en
}
