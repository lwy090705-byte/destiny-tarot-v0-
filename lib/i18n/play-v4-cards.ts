/**
 * Play v4.0 홈 — ‘프리미엄’ 카드 5종 문구 (17개국어).
 * 정사각 카드 4장(전생 리포트 · 길일 캘린더 · 손금 분석 · AI 관상)과
 * 하단 가로 배너 1장(2027 맞춤 행운 부적)의 제목·1줄 부제만 담는다.
 * 카드 폭(360~390px)에서 제목 16px·부제 10.5px가 1줄 안에 들어가도록 짧게 적는다.
 * 각 기능 화면의 상세 문구는 기능별 i18n 모듈(past-life · talisman · palm-reading ·
 * auspicious-calendar · face-reading)에 있다.
 */

export type PlayV4CardId = 'pastlife' | 'talisman' | 'palm' | 'calendar' | 'face'

export interface PlayV4CardCopy {
  title: string
  desc: string
}

export interface PlayV4CardsCopy {
  section: string
  items: Record<PlayV4CardId, PlayV4CardCopy>
}

const CARDS: Record<string, PlayV4CardsCopy> = {
  ko: {
    section: '프리미엄',
    items: {
      pastlife: { title: '전생 리포트', desc: '24가지 전생 유형 카드' },
      calendar: { title: '길일 캘린더', desc: '행사·계약·이사 좋은 날' },
      palm: { title: '손금 분석', desc: '사진 분석 + 손금 풀이' },
      face: { title: 'AI 관상', desc: '얼굴형·오행상 읽는 기운' },
      talisman: { title: '2027 맞춤 행운 부적', desc: '내 사주로 맞춘 부적 12종' },
    },
  },
  en: {
    section: 'Premium',
    items: {
      pastlife: { title: 'Past Life Report', desc: '24 past-life type cards' },
      calendar: { title: 'Auspicious Days', desc: 'Events, contracts, moving' },
      palm: { title: 'Palm Reading', desc: 'Photo or 3-tap reading' },
      face: { title: 'AI Face Reading', desc: 'Face shape & five elements' },
      talisman: { title: '2027 Lucky Talisman', desc: '12 talismans for your saju' },
    },
  },
  ja: {
    section: 'プレミアム',
    items: {
      pastlife: { title: '前世レポート', desc: '24種の前世タイプカード' },
      calendar: { title: '吉日カレンダー', desc: '行事・契約・引っ越しに吉' },
      palm: { title: '手相占い', desc: '写真分析＋3回タップ' },
      face: { title: 'AI 観相', desc: '顔型・五行で読む気' },
      talisman: { title: '2027 開運お守り', desc: '命式で選ぶお守り 12種' },
    },
  },
  zh: {
    section: '尊享版',
    items: {
      pastlife: { title: '前世报告', desc: '24种前世类型卡' },
      calendar: { title: '吉日日历', desc: '活动·合同·搬家吉日' },
      palm: { title: '手相解读', desc: '照片分析＋点3次' },
      face: { title: 'AI 面相', desc: '脸型·五行读懂气场' },
      talisman: { title: '2027 专属开运符', desc: '按八字定制 12款符' },
    },
  },
  es: {
    section: 'Premium',
    items: {
      pastlife: { title: 'Vidas Pasadas', desc: '24 tipos de vida pasada' },
      calendar: { title: 'Días auspiciosos', desc: 'Eventos, contratos, mudar' },
      palm: { title: 'Lectura de mano', desc: 'Foto + 3 toques' },
      face: { title: 'Lectura facial', desc: 'Forma y cinco elementos' },
      talisman: { title: 'Talismán 2027', desc: '12 talismanes para tu saju' },
    },
  },
  fr: {
    section: 'Premium',
    items: {
      pastlife: { title: 'Vie antérieure', desc: '24 vies antérieures' },
      calendar: { title: 'Jours fastes', desc: 'Bons jours pour vos projets' },
      palm: { title: 'Lecture de main', desc: 'Photo + 3 touches' },
      face: { title: 'Visage par IA', desc: 'Visage & cinq éléments' },
      talisman: { title: 'Talisman 2027', desc: '12 talismans pour votre saju' },
    },
  },
  de: {
    section: 'Premium',
    items: {
      pastlife: { title: 'Früheres Leben', desc: '24 Seelentyp-Karten' },
      calendar: { title: 'Günstige Tage', desc: 'Events, Verträge, Umzug' },
      palm: { title: 'Handlesen', desc: 'Fotoanalyse + 3 Taps' },
      face: { title: 'Gesichtslesen', desc: 'Gesichtsform & 5 Elemente' },
      talisman: { title: 'Glücks-Talisman 2027', desc: '12 Talismane für dein Saju' },
    },
  },
  pt: {
    section: 'Premium',
    items: {
      pastlife: { title: 'Vida Passada', desc: '24 tipos de vida passada' },
      calendar: { title: 'Dias auspiciosos', desc: 'Eventos, contratos, mudar' },
      palm: { title: 'Leitura da mão', desc: 'Foto + 3 toques' },
      face: { title: 'Leitura facial', desc: 'Rosto e cinco elementos' },
      talisman: { title: 'Talismã 2027', desc: '12 talismãs para o seu saju' },
    },
  },
  hi: {
    section: 'प्रीमियम',
    items: {
      pastlife: { title: 'पिछला जन्म', desc: '24 पिछले जन्म टाइप' },
      calendar: { title: 'शुभ दिन', desc: 'कार्य, अनुबंध, गृह-प्रवेश' },
      palm: { title: 'हस्तरेखा', desc: 'फोटो + 3 टैप' },
      face: { title: 'AI फेस रीडिंग', desc: 'चेहरा व पंच तत्व' },
      talisman: { title: 'भाग्य ताबीज़ 2027', desc: 'आपके साजू अनुसार 12 ताबीज़' },
    },
  },
  vi: {
    section: 'Cao cấp',
    items: {
      pastlife: { title: 'Tiền kiếp', desc: '24 thẻ tiền kiếp' },
      calendar: { title: 'Lịch ngày tốt', desc: 'Ngày đẹp cho việc lớn' },
      palm: { title: 'Xem chỉ tay', desc: 'Ảnh + 3 lần chạm' },
      face: { title: 'AI Tướng số', desc: 'Dáng mặt & ngũ hành' },
      talisman: { title: 'Bùa may mắn 2027', desc: '12 bùa hợp saju của bạn' },
    },
  },
  th: {
    section: 'พรีเมียม',
    items: {
      pastlife: { title: 'รายงานชาติก่อน', desc: 'การ์ดชาติก่อน 24 แบบ' },
      calendar: { title: 'ปฏิทินวันมงคล', desc: 'งานดี สัญญา ย้ายบ้าน' },
      palm: { title: 'ดูลายมือ', desc: 'วิเคราะห์รูป + แตะ 3 ครั้ง' },
      face: { title: 'AI โหงวเฮ้ง', desc: 'รูปหน้าและธาตุทั้งห้า' },
      talisman: { title: 'เครื่องรางนำโชค 2027', desc: 'เครื่องราง 12 แบบตามซาจู' },
    },
  },
  id: {
    section: 'Premium',
    items: {
      pastlife: { title: 'Kehidupan Lalu', desc: '24 kartu kehidupan lampau' },
      calendar: { title: 'Hari Baik', desc: 'Hari baik acara & pindahan' },
      palm: { title: 'Garis Tangan', desc: 'Foto + 3 ketukan' },
      face: { title: 'Baca Wajah AI', desc: 'Bentuk wajah & 5 elemen' },
      talisman: { title: 'Jimat 2027', desc: '12 jimat sesuai saju Anda' },
    },
  },
  tl: {
    section: 'Premium',
    items: {
      pastlife: { title: 'Nakaraang Buhay', desc: '24 uri ng nakaraang buhay' },
      calendar: { title: 'Swerteng Araw', desc: 'Mabuting araw para sa plano' },
      palm: { title: 'Hula sa Palad', desc: 'Litrato + 3 tap' },
      face: { title: 'AI Face Reading', desc: 'Hugis mukha & 5 elemento' },
      talisman: { title: 'Talisman 2027', desc: '12 talisman ayon sa saju mo' },
    },
  },
  tr: {
    section: 'Premium',
    items: {
      pastlife: { title: 'Geçmiş Yaşam', desc: '24 geçmiş yaşam kartı' },
      calendar: { title: 'Uğurlu Günler', desc: 'Etkinlik, sözleşme, taşınma' },
      palm: { title: 'El Falı', desc: 'Fotoğraf + 3 dokunuş' },
      face: { title: 'AI Yüz Okuma', desc: 'Yüz şekli ve beş unsur' },
      talisman: { title: '2027 Şans Tılsımı', desc: 'Sajuna göre 12 tılsım' },
    },
  },
  ar: {
    section: 'بريميوم',
    items: {
      pastlife: { title: 'تقرير الحياة السابقة', desc: '24 بطاقة للحياة السابقة' },
      calendar: { title: 'الأيام المباركة', desc: 'للأحداث والعقود والانتقال' },
      palm: { title: 'قراءة الكف', desc: 'صورة + 3 لمسات' },
      face: { title: 'قراءة الوجه', desc: 'شكل الوجه والعناصر الخمسة' },
      talisman: { title: 'تميمة الحظ 2027', desc: '12 تميمة حسب ساجوك' },
    },
  },
  bn: {
    section: 'প্রিমিয়াম',
    items: {
      pastlife: { title: 'পূর্বজন্ম রিপোর্ট', desc: '২৪টি পূর্বজন্মের কার্ড' },
      calendar: { title: 'শুভ দিন', desc: 'অনুষ্ঠান, চুক্তি, বাসা বদল' },
      palm: { title: 'হস্তরেখা', desc: 'ছবি + ৩ ছোঁয়া' },
      face: { title: 'AI মুখাকৃতি পাঠ', desc: 'মুখের গড়ন ও পঞ্চতত্ত্ব' },
      talisman: { title: '২০২৭ ভাগ্য-তাবিজ', desc: 'আপনার সাজু অনুযায়ী ১২টি তাবিজ' },
    },
  },
  ru: {
    section: 'Премиум',
    items: {
      pastlife: { title: 'Прошлая жизнь', desc: '24 карты прошлой жизни' },
      calendar: { title: 'Удачные дни', desc: 'Сделки, события, переезд' },
      palm: { title: 'Чтение по руке', desc: 'Фото + 3 касания' },
      face: { title: 'Чтение лица', desc: 'Форма лица и пять стихий' },
      talisman: { title: 'Талисман 2027', desc: '12 талисманов под ваш саджу' },
    },
  },
}

export const PLAY_V4_CARD_LANGUAGES = Object.keys(CARDS)

export function getPlayV4Cards(language: string): PlayV4CardsCopy {
  return CARDS[language] ?? CARDS.en
}
