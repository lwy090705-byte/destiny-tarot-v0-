/**
 * Play v4.0 홈 — 새 기능 체험 카드 5종 문구 (17개국어).
 * 카드 제목·한 줄 설명·'열기' 라벨만 담는다. 각 기능 화면의 상세 문구는
 * 기능별 i18n 모듈(past-life · talisman · palm-reading · auspicious-calendar · face-reading)에 있다.
 */

export type PlayV4CardId = 'pastlife' | 'talisman' | 'palm' | 'calendar' | 'face'

export interface PlayV4CardCopy {
  title: string
  desc: string
}

export interface PlayV4CardsCopy {
  section: string
  open: string
  items: Record<PlayV4CardId, PlayV4CardCopy>
}

const CARDS: Record<string, PlayV4CardsCopy> = {
  ko: {
    section: '새 기능 체험',
    open: '열기',
    items: {
      pastlife: { title: '전생 리포트', desc: '24가지 전생 유형 카드' },
      talisman: { title: '2027 맞춤 행운 부적', desc: '내 사주로 맞춘 2027 부적 12종' },
      palm: { title: '손금 분석', desc: '사진 분석 + 3번 터치로 보는 손금' },
      calendar: { title: '길일 캘린더', desc: '행사·계약·이사에 좋은 날' },
      face: { title: 'AI 관상', desc: '얼굴형 · 오행상으로 읽는 타고난 기운' },
    },
  },
  en: {
    section: 'Try New Features',
    open: 'Open',
    items: {
      pastlife: { title: 'Past Life Report', desc: '24 past-life type cards' },
      talisman: { title: '2027 Personalized Lucky Talisman', desc: '12 talismans tailored to your saju' },
      palm: { title: 'Palm Reading', desc: 'Photo analysis + 3 taps to read your palm' },
      calendar: { title: 'Auspicious Day Calendar', desc: 'Good days for events, contracts & moving' },
      face: { title: 'AI Face Reading', desc: 'Your innate energy read from face shape and the five elements' },
    },
  },
  ja: {
    section: '新機能を試す',
    open: '開く',
    items: {
      pastlife: { title: '前世レポート', desc: '24種の前世タイプカード' },
      talisman: { title: '2027 オーダーメイド開運お守り', desc: '自分の命式で選ぶ 2027 お守り 12種' },
      palm: { title: '手相占い', desc: '写真分析＋3回タップの手相' },
      calendar: { title: '吉日カレンダー', desc: '行事・契約・引っ越しに良い日' },
      face: { title: 'AI 観相', desc: '顔型・五行相で読む生まれ持った気' },
    },
  },
  zh: {
    section: '体验新功能',
    open: '打开',
    items: {
      pastlife: { title: '前世报告', desc: '24种前世类型卡' },
      talisman: { title: '2027 专属开运符', desc: '按你的八字定制的 2027 十二款符' },
      palm: { title: '手相解读', desc: '照片分析＋点3次看手相' },
      calendar: { title: '吉日日历', desc: '活动、合同、搬家的好日子' },
      face: { title: 'AI 面相', desc: '从脸型·五行相读懂天生之气' },
    },
  },
  es: {
    section: 'Prueba las nuevas funciones',
    open: 'Abrir',
    items: {
      pastlife: { title: 'Informe de Vidas Pasadas', desc: '24 cartas de tipo de vida pasada' },
      talisman: { title: 'Talismán de suerte 2027', desc: '12 talismanes hechos para tu saju' },
      palm: { title: 'Lectura de la mano', desc: 'Análisis con foto + 3 toques para leer tu mano' },
      calendar: { title: 'Calendario de días auspiciosos', desc: 'Buenos días para eventos, contratos y mudanzas' },
      face: { title: 'Lectura de rostro con IA', desc: 'La energía innata leída en la forma del rostro y los cinco elementos' },
    },
  },
  fr: {
    section: 'Essayez les nouveautés',
    open: 'Ouvrir',
    items: {
      pastlife: { title: 'Rapport de vie antérieure', desc: '24 cartes de type de vie antérieure' },
      talisman: { title: 'Talisman de chance 2027', desc: '12 talismans façonnés pour votre saju' },
      palm: { title: 'Lecture de la main', desc: 'Analyse photo + 3 touches pour voir ta main' },
      calendar: { title: 'Calendrier des jours fastes', desc: 'Bons jours pour événements, contrats et déménagement' },
      face: { title: 'Lecture du visage par IA', desc: 'L’énergie innée lue dans la forme du visage et les cinq éléments' },
    },
  },
  de: {
    section: 'Neue Funktionen testen',
    open: 'Öffnen',
    items: {
      pastlife: { title: 'Bericht aus dem früheren Leben', desc: '24 Karten deines Seelentyps' },
      talisman: { title: 'Persönlicher Glücks-Talisman 2027', desc: '12 Talismane, auf dein Saju abgestimmt' },
      palm: { title: 'Handlesen', desc: 'Foto-Analyse + 3 Tipps für deine Hand' },
      calendar: { title: 'Kalender der günstigen Tage', desc: 'Gute Tage für Events, Verträge & Umzug' },
      face: { title: 'KI-Gesichtslesen', desc: 'Deine angeborene Energie aus Gesichtsform und den fünf Elementen' },
    },
  },
  pt: {
    section: 'Experimente os novos recursos',
    open: 'Abrir',
    items: {
      pastlife: { title: 'Relatório de Vida Passada', desc: '24 cartas de tipo de vida passada' },
      talisman: { title: 'Talismã da sorte 2027', desc: '12 talismãs ajustados ao seu saju' },
      palm: { title: 'Leitura da mão', desc: 'Análise com foto + 3 toques para ver sua mão' },
      calendar: { title: 'Calendário de dias auspiciosos', desc: 'Bons dias para eventos, contratos e mudanças' },
      face: { title: 'Leitura facial com IA', desc: 'A energia inata lida na forma do rosto e nos cinco elementos' },
    },
  },
  hi: {
    section: 'नई सुविधाएँ आज़माएँ',
    open: 'खोलें',
    items: {
      pastlife: { title: 'पिछले जन्म की रिपोर्ट', desc: '24 पिछले जन्म टाइप कार्ड' },
      talisman: { title: '2027 व्यक्तिगत भाग्य ताबीज़', desc: 'आपके साजू के अनुसार 12 ताबीज़' },
      palm: { title: 'हस्तरेखा पाठ', desc: 'फोटो विश्लेषण + 3 टैप में हस्तरेखा' },
      calendar: { title: 'शुभ दिन कैलेंडर', desc: 'कार्यक्रम, अनुबंध और घर बदलने के लिए अच्छे दिन' },
      face: { title: 'AI फेस रीडिंग', desc: 'चेहरे की बनावट और पंच तत्वों से पढ़ी गई जन्मजात ऊर्जा' },
    },
  },
  vi: {
    section: 'Trải nghiệm tính năng mới',
    open: 'Mở',
    items: {
      pastlife: { title: 'Báo cáo tiền kiếp', desc: '24 thẻ kiểu tiền kiếp' },
      talisman: { title: 'Bùa may mắn 2027 cá nhân hóa', desc: '12 lá bùa dành riêng cho saju của bạn' },
      palm: { title: 'Xem chỉ tay', desc: 'Phân tích ảnh + 3 lần chạm xem chỉ tay' },
      calendar: { title: 'Lịch ngày tốt', desc: 'Ngày đẹp cho sự kiện, hợp đồng và chuyển nhà' },
      face: { title: 'AI Tướng Số', desc: 'Khí chất bẩm sinh đọc từ dáng mặt và ngũ hành' },
    },
  },
  th: {
    section: 'ลองใช้ฟีเจอร์ใหม่',
    open: 'เปิด',
    items: {
      pastlife: { title: 'รายงานชาติก่อน', desc: 'การ์ดชาติก่อน 24 แบบ' },
      talisman: { title: 'เครื่องรางนำโชค 2027 แบบเฉพาะตัว', desc: 'เครื่องราง 12 แบบปรับตามซาจูของคุณ' },
      palm: { title: 'ดูลายมือ', desc: 'วิเคราะห์รูป + แตะ 3 ครั้งดูลายมือ' },
      calendar: { title: 'ปฏิทินวันมงคล', desc: 'วันดีสำหรับงานสำคัญ สัญญา และย้ายบ้าน' },
      face: { title: 'AI ดูโหงวเฮ้ง', desc: 'ธาตุทั้งห้าที่อ่านได้จากรูปหน้าและธาตุประจำตัว' },
    },
  },
  id: {
    section: 'Coba fitur baru',
    open: 'Buka',
    items: {
      pastlife: { title: 'Laporan Kehidupan Lampau', desc: '24 kartu tipe kehidupan lampau' },
      talisman: { title: 'Jimat Keberuntungan 2027 Personal', desc: '12 jimat sesuai saju Anda' },
      palm: { title: 'Baca garis tangan', desc: 'Analisis foto + 3 ketukan lihat garis tangan' },
      calendar: { title: 'Kalender Hari Baik', desc: 'Hari baik untuk acara, kontrak & pindah rumah' },
      face: { title: 'Baca Wajah AI', desc: 'Energi bawaan dari bentuk wajah dan lima elemen' },
    },
  },
  tl: {
    section: 'Subukan ang mga bagong feature',
    open: 'Buksan',
    items: {
      pastlife: { title: 'Ulat ng Nakaraang Buhay', desc: '24 karteng uri ng nakaraang buhay' },
      talisman: { title: 'Personal na Lucky Talisman 2027', desc: '12 talisman na akma sa iyong saju' },
      palm: { title: 'Hula sa palad', desc: 'Pagsusuri ng litrato + 3 tap para sa palad' },
      calendar: { title: 'Kalendaryo ng Masuwerteng Araw', desc: 'Magagandang araw para sa okasyon, kontrata at paglipat' },
      face: { title: 'AI Face Reading', desc: 'Ang likas na enerhiya mula sa hugis ng mukha at limang elemento' },
    },
  },
  tr: {
    section: 'Yeni özellikleri deneyin',
    open: 'Aç',
    items: {
      pastlife: { title: 'Geçmiş Yaşam Raporu', desc: '24 geçmiş yaşam tip kartı' },
      talisman: { title: '2027 Kişisel Şans Tılsımı', desc: 'Sajuna göre 12 tılsım' },
      palm: { title: 'El falı', desc: 'Fotoğraf analizi + 3 dokunuşla el falı' },
      calendar: { title: 'Uğurlu Gün Takvimi', desc: 'Etkinlik, sözleşme ve taşınma için iyi günler' },
      face: { title: 'Yapay Zekâ Yüz Okuma', desc: 'Yüz şekli ve beş elementten okunan doğuştan enerji' },
    },
  },
  ar: {
    section: 'جرّب الميزات الجديدة',
    open: 'افتح',
    items: {
      pastlife: { title: 'تقرير الحياة السابقة', desc: '24 بطاقة لنوع الحياة السابقة' },
      talisman: { title: 'تميمة الحظ الشخصية 2027', desc: '12 تميمة مخصصة لساجوك' },
      palm: { title: 'قراءة الكف', desc: 'تحليل صورة + 3 لمسات لقراءة الكف' },
      calendar: { title: 'تقويم الأيام المباركة', desc: 'أيام طيبة للمناسبات والعقود والانتقال' },
      face: { title: 'قراءة الوجه بالذكاء الاصطناعي', desc: 'طاقتك الفطرية تُقرأ من شكل الوجه والعناصر الخمسة' },
    },
  },
  bn: {
    section: 'নতুন ফিচার ব্যবহার করুন',
    open: 'খুলুন',
    items: {
      pastlife: { title: 'পূর্বজন্ম রিপোর্ট', desc: '24টি পূর্বজন্মের ধরন কার্ড' },
      talisman: { title: '২০২৭ ব্যক্তিগত ভাগ্য-তাবিজ', desc: 'আপনার সাজু অনুযায়ী ১২টি তাবিজ' },
      palm: { title: 'হস্তরেখা পাঠ', desc: 'ছবি বিশ্লেষণ + ৩ ছোঁয়ায় হস্তরেখা' },
      calendar: { title: 'শুভ দিনের ক্যালেন্ডার', desc: 'অনুষ্ঠান, চুক্তি ও বাসা বদলের জন্য ভালো দিন' },
      face: { title: 'AI মুখাকৃতি পাঠ', desc: 'মুখের গড়ন ও পঞ্চতত্ত্ব থেকে পড়া জন্মগত শক্তি' },
    },
  },
  ru: {
    section: 'Попробуйте новые функции',
    open: 'Открыть',
    items: {
      pastlife: { title: 'Отчёт о прошлой жизни', desc: '24 карты типа прошлой жизни' },
      talisman: { title: 'Персональный талисман удачи 2027', desc: '12 талисманов под ваш саджу' },
      palm: { title: 'Чтение по руке', desc: 'Анализ фото + 3 касания — хиромантия' },
      calendar: { title: 'Календарь благоприятных дней', desc: 'Хорошие дни для событий, договоров и переезда' },
      face: { title: 'ИИ-чтение лица', desc: 'Врождённая энергия, прочитанная по форме лица и пяти стихиям' },
    },
  },
}

export const PLAY_V4_CARD_LANGUAGES = Object.keys(CARDS)

export function getPlayV4Cards(language: string): PlayV4CardsCopy {
  return CARDS[language] ?? CARDS.en
}
