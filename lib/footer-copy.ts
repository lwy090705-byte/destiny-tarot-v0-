/** 사이트 하단 사전·정책 링크 문구 (17개 언어). */

export type FooterCopy = {
  sectionTitle: string
  navAria: string
  disclaimer: string
  links: { title: string; description: string }[] // /dreams, /tarot-guide, /guide, /zodiac-guide
  policies: string[] // /privacy, /terms, /copyright, /business, /support, /announcements
}

export const FOOTER_COPY: Record<string, FooterCopy> = {
  ko: {
    sectionTitle: '사전·가이드',
    navAria: '정책 및 안내',
    disclaimer: '운명과 타로 · 타로와 사주, 꿈해몽 콘텐츠는 참고 자료이며 미래를 단정하지 않습니다.',
    links: [
      { title: '꿈해몽 사전 156편', description: '동물·재물·자연·사람·상황·장소별 꿈의 상징과 길몽·흉몽 해석' },
      { title: '타로 78장 카드 사전', description: '메이저 22장·마이너 56장의 정방향·역방향 키워드와 분야별 해석' },
      { title: '사주·운세 기초 가이드', description: '사주 네 기둥, 천간지지, 음양오행과 오늘의 운세 활용법' },
      { title: "별자리(Big3)×오행 가이드", description: "태양·달·상승 별자리와 오행의 20가지 조합, 결과 읽는 법" },
    ],
    policies: ['개인정보처리방침', '이용약관', '저작권 안내', '제휴 문의', '고객지원', '공지사항'],
  },
  en: {
    sectionTitle: 'Dictionaries & guides',
    navAria: 'Policies and information',
    disclaimer: 'Destiny & Tarot · Tarot, saju and dream content are reference material and do not settle the future.',
    links: [
      { title: 'Dream dictionary (156 entries)', description: 'Symbols and good or ill omens by animal, money, nature, people, situation and place' },
      { title: 'Tarot deck dictionary (78 cards)', description: 'Upright and reversed keywords for 22 Major and 56 Minor Arcana, by topic' },
      { title: 'Saju and fortune basics', description: 'The four pillars, stems and branches, five elements and how to use today’s fortune' },
      { title: "Zodiac (Big 3) × Five Elements guide", description: "Sun, Moon and Rising signs with the five elements, 20 combinations and how to read them" },
    ],
    policies: ['Privacy Policy', 'Terms of Service', 'Copyright', 'Partnership', 'Support', 'Announcements'],
  },
  ja: {
    sectionTitle: '辞典・ガイド',
    navAria: 'ポリシーとご案内',
    disclaimer: '運命とタロット · タロット・四柱推命・夢占いの内容は参考資料であり、未来を断定するものではありません。',
    links: [
      { title: '夢占い辞典 156編', description: '動物・財・自然・人・状況・場所別の夢の象徴と吉夢・凶夢の解釈' },
      { title: 'タロット78枚カード辞典', description: '大アルカナ22枚・小アルカナ56枚の正位置・逆位置キーワードと分野別解釈' },
      { title: '四柱推命・運勢の基礎ガイド', description: '四柱・干支・陰陽五行と今日の運勢の使い方' },
      { title: "星座（ビッグスリー）×五行ガイド", description: "太陽・月・上昇星座と五行の20通りの組み合わせ、結果の読み方" },
    ],
    policies: ['プライバシーポリシー', '利用規約', '著作権', '提携のお問い合わせ', 'サポート', 'お知らせ'],
  },
  zh: {
    sectionTitle: '词典与指南',
    navAria: '政策与说明',
    disclaimer: '命运与塔罗 · 塔罗、八字与解梦内容仅供参考，并不断定未来。',
    links: [
      { title: '解梦词典 156 篇', description: '按动物、财物、自然、人物、情境、场所分类的梦境象征与吉凶解读' },
      { title: '塔罗 78 张牌词典', description: '大阿卡纳 22 张、小阿卡纳 56 张的正位与逆位关键词及各领域解读' },
      { title: '八字·运势基础指南', description: '四柱、天干地支、阴阳五行与今日运势的使用方法' },
      { title: "星座（Big3）×五行指南", description: "太阳、月亮与上升星座和五行的20种组合及结果解读" },
    ],
    policies: ['隐私政策', '使用条款', '版权说明', '合作咨询', '客户支持', '公告'],
  },
  es: {
    sectionTitle: 'Diccionarios y guías',
    navAria: 'Políticas e información',
    disclaimer: 'Destiny & Tarot · El contenido de tarot, saju y sueños es material de referencia y no determina el futuro.',
    links: [
      { title: 'Diccionario de sueños (156)', description: 'Símbolos y presagios por animal, dinero, naturaleza, personas, situación y lugar' },
      { title: 'Diccionario de tarot (78 cartas)', description: 'Palabras clave al derecho e invertidas de los 22 Arcanos Mayores y 56 Menores' },
      { title: 'Bases de saju y fortuna', description: 'Los cuatro pilares, tallos y ramas, cinco elementos y cómo usar la fortuna de hoy' },
      { title: "Guía de zodíaco (Big 3) × cinco elementos", description: "Sol, Luna y Ascendente con los cinco elementos, 20 combinaciones y cómo leerlas" },
    ],
    policies: ['Privacidad', 'Términos', 'Derechos de autor', 'Alianzas', 'Soporte', 'Avisos'],
  },
  fr: {
    sectionTitle: 'Dictionnaires et guides',
    navAria: 'Politiques et informations',
    disclaimer: 'Destiny & Tarot · Les contenus tarot, saju et rêves sont des références et ne fixent pas l’avenir.',
    links: [
      { title: 'Dictionnaire des rêves (156)', description: 'Symboles et présages par animal, argent, nature, personnes, situation et lieu' },
      { title: 'Dictionnaire du tarot (78 cartes)', description: 'Mots-clés à l’endroit et renversés des 22 Arcanes majeurs et 56 mineurs' },
      { title: 'Bases du saju et de la fortune', description: 'Les quatre piliers, les tiges et branches, les cinq éléments et la fortune du jour' },
      { title: "Guide zodiaque (Big 3) × cinq éléments", description: "Soleil, Lune et Ascendant avec les cinq éléments, 20 combinaisons et comment les lire" },
    ],
    policies: ['Confidentialité', 'Conditions', 'Droits d’auteur', 'Partenariats', 'Assistance', 'Annonces'],
  },
  de: {
    sectionTitle: 'Lexika und Leitfäden',
    navAria: 'Richtlinien und Hinweise',
    disclaimer: 'Destiny & Tarot · Tarot-, Saju- und Trauminhalte sind Referenzmaterial und legen die Zukunft nicht fest.',
    links: [
      { title: 'Traumlexikon (156 Einträge)', description: 'Symbole und Vorzeichen nach Tier, Geld, Natur, Menschen, Situation und Ort' },
      { title: 'Tarot-Lexikon (78 Karten)', description: 'Stichworte aufrecht und umgekehrt für 22 Große und 56 Kleine Arkana' },
      { title: 'Grundlagen zu Saju und Glück', description: 'Die vier Säulen, Stämme und Zweige, fünf Elemente und das Tagesglück' },
      { title: "Sternzeichen (Big 3) × Fünf Elemente Ratgeber", description: "Sonne, Mond und Aszendent mit den fünf Elementen, 20 Kombinationen und wie man sie liest" },
    ],
    policies: ['Datenschutz', 'Nutzungsbedingungen', 'Urheberrecht', 'Partnerschaft', 'Support', 'Ankündigungen'],
  },
  pt: {
    sectionTitle: 'Dicionários e guias',
    navAria: 'Políticas e informações',
    disclaimer: 'Destiny & Tarot · Conteúdos de tarot, saju e sonhos são referência e não determinam o futuro.',
    links: [
      { title: 'Dicionário de sonhos (156)', description: 'Símbolos e presságios por animal, dinheiro, natureza, pessoas, situação e lugar' },
      { title: 'Dicionário de tarot (78 cartas)', description: 'Palavras-chave em posição reta e invertida dos 22 Arcanos Maiores e 56 Menores' },
      { title: 'Noções de saju e fortuna', description: 'Os quatro pilares, troncos e ramos, cinco elementos e a fortuna do dia' },
      { title: "Guia de signo (Big 3) × cinco elementos", description: "Sol, Lua e Ascendente com os cinco elementos, 20 combinações e como ler" },
    ],
    policies: ['Privacidade', 'Termos', 'Direitos autorais', 'Parcerias', 'Suporte', 'Avisos'],
  },
  hi: {
    sectionTitle: 'शब्दकोश और मार्गदर्शिका',
    navAria: 'नीतियाँ और सूचना',
    disclaimer: 'डेस्टिनी एंड टैरो · टैरो, साजू और सपनों की सामग्री केवल संदर्भ है, भविष्य तय नहीं करती।',
    links: [
      { title: 'सपना शब्दकोश (156 प्रविष्टियाँ)', description: 'पशु, धन, प्रकृति, लोग, स्थिति और स्थान के अनुसार सपनों के प्रतीक और शुभ-अशुभ फल' },
      { title: 'टैरो 78 कार्ड शब्दकोश', description: '22 मेजर और 56 माइनर अर्काना के सीधे और उलटे कीवर्ड तथा क्षेत्रवार व्याख्या' },
      { title: 'साजू और भाग्य की बुनियाद', description: 'चार स्तंभ, तना-शाखा, पाँच तत्व और आज का भाग्य कैसे देखें' },
      { title: "राशि (बिग 3) × पंच तत्व गाइड", description: "सूर्य, चंद्र और उदय राशि के पंच तत्वों के साथ 20 संयोजन और उन्हें कैसे पढ़ें" },
    ],
    policies: ['गोपनीयता नीति', 'उपयोग की शर्तें', 'कॉपीराइट', 'साझेदारी', 'सहायता', 'घोषणाएँ'],
  },
  vi: {
    sectionTitle: 'Từ điển và hướng dẫn',
    navAria: 'Chính sách và thông tin',
    disclaimer: 'Destiny & Tarot · Nội dung tarot, saju và giấc mơ chỉ để tham khảo, không khẳng định tương lai.',
    links: [
      { title: 'Từ điển giấc mơ (156 bài)', description: 'Biểu tượng và điềm lành dữ theo con vật, tiền bạc, thiên nhiên, con người, tình huống, địa điểm' },
      { title: 'Từ điển 78 lá tarot', description: 'Từ khóa xuôi và ngược của 22 Ẩn chính và 56 Ẩn phụ, giải theo từng lĩnh vực' },
      { title: 'Cơ bản về saju và vận may', description: 'Tứ trụ, can chi, ngũ hành và cách dùng vận may hôm nay' },
      { title: "Hướng dẫn cung hoàng đạo (Big 3) × ngũ hành", description: "Mặt Trời, Mặt Trăng, Cung mọc với ngũ hành, 20 tổ hợp và cách đọc" },
    ],
    policies: ['Quyền riêng tư', 'Điều khoản', 'Bản quyền', 'Hợp tác', 'Hỗ trợ', 'Thông báo'],
  },
  th: {
    sectionTitle: 'พจนานุกรมและคู่มือ',
    navAria: 'นโยบายและข้อมูล',
    disclaimer: 'Destiny & Tarot · เนื้อหาไพ่ทาโรต์ ซาจู และความฝันเป็นข้อมูลอ้างอิง ไม่ได้ชี้ขาดอนาคต',
    links: [
      { title: 'พจนานุกรมความฝัน 156 บท', description: 'สัญลักษณ์ความฝันและคำทำนายดี-ร้าย แยกตามสัตว์ เงินทอง ธรรมชาติ ผู้คน สถานการณ์ สถานที่' },
      { title: 'พจนานุกรมไพ่ทาโรต์ 78 ใบ', description: 'คีย์เวิร์ดไพ่ตั้งและกลับของ Arcana ใหญ่ 22 ใบและเล็ก 56 ใบ พร้อมคำอ่านแยกด้าน' },
      { title: 'พื้นฐานซาจูและโชคชะตา', description: 'เสาสี่ต้น ฟ้าไม้ดินทองน้ำ และวิธีใช้ดวงวันนี้' },
      { title: "คู่มือราศี (Big 3) × ห้าธาตุ", description: "ดวงอาทิตย์ ดวงจันทร์ และราศีขึ้นกับห้าธาตุ 20 คู่ และวิธีอ่านผล" },
    ],
    policies: ['ความเป็นส่วนตัว', 'ข้อกำหนด', 'ลิขสิทธิ์', 'ความร่วมมือ', 'ช่วยเหลือ', 'ประกาศ'],
  },
  id: {
    sectionTitle: 'Kamus dan panduan',
    navAria: 'Kebijakan dan informasi',
    disclaimer: 'Destiny & Tarot · Konten tarot, saju dan mimpi hanya rujukan dan tidak memastikan masa depan.',
    links: [
      { title: 'Kamus mimpi (156 entri)', description: 'Simbol dan pertanda baik-buruk menurut hewan, uang, alam, orang, situasi dan tempat' },
      { title: 'Kamus tarot 78 kartu', description: 'Kata kunci tegak dan terbalik untuk 22 Arcana Mayor dan 56 Minor per bidang' },
      { title: 'Dasar saju dan keberuntungan', description: 'Empat pilar, batang dan cabang, lima elemen dan cara memakai keberuntungan hari ini' },
      { title: "Panduan zodiak (Big 3) × lima elemen", description: "Matahari, Bulan dan Ascendant dengan lima elemen, 20 kombinasi dan cara membacanya" },
    ],
    policies: ['Privasi', 'Ketentuan', 'Hak Cipta', 'Kemitraan', 'Bantuan', 'Pengumuman'],
  },
  tl: {
    sectionTitle: 'Mga diksyunaryo at gabay',
    navAria: 'Mga patakaran at impormasyon',
    disclaimer: 'Destiny & Tarot · Ang nilalaman ng tarot, saju at panaginip ay sanggunian lamang at hindi nagtatakda ng hinaharap.',
    links: [
      { title: 'Diksyunaryo ng panaginip (156)', description: 'Simbolo at senyales ng mabuti o masamang kapalaran ayon sa hayop, pera, kalikasan, tao, sitwasyon at lugar' },
      { title: 'Diksyunaryo ng 78 tarot card', description: 'Keyword na patayo at baligtad ng 22 Major at 56 Minor Arcana, ayon sa larangan' },
      { title: 'Batayan ng saju at swerte', description: 'Apat na haligi, tangkay at sanga, limang elemento at paano gamitin ang swerte ngayong araw' },
      { title: "Gabay sa zodiac (Big 3) × limang elemento", description: "Araw, Buwan at Rising kasama ang limang elemento, 20 kombinasi at paano basahin" },
    ],
    policies: ['Privacy', 'Mga Tuntunin', 'Karapatang-ari', 'Pakikipagtulungan', 'Suporta', 'Mga Abiso'],
  },
  tr: {
    sectionTitle: 'Sözlükler ve rehberler',
    navAria: 'Politikalar ve bilgiler',
    disclaimer: 'Destiny & Tarot · Tarot, saju ve rüya içerikleri yalnızca referanstır ve geleceği kesinleştirmez.',
    links: [
      { title: 'Rüya sözlüğü (156 kayıt)', description: 'Hayvana, paraya, doğaya, kişiye, duruma ve yere göre semboller ile iyi ve kötü işaretler' },
      { title: '78 kartlı tarot sözlüğü', description: '22 Büyük ve 56 Küçük Arkana için düz ve ters anahtar kelimeler, alanlara göre yorum' },
      { title: 'Saju ve fal temelleri', description: 'Dört sütun, gövde ve dal, beş element ve günün falını kullanma yolu' },
      { title: "Burç (Big 3) × beş element rehberi", description: "Güneş, Ay ve Yükselen’in beş elementle 20 kombinasyonu ve nasıl okunacağı" },
    ],
    policies: ['Gizlilik', 'Kullanım Koşulları', 'Telif Hakkı', 'İş Ortaklığı', 'Destek', 'Duyurular'],
  },
  ar: {
    sectionTitle: 'المعاجم والأدلة',
    navAria: 'السياسات والمعلومات',
    disclaimer: 'Destiny & Tarot · محتوى التاروت وساجو والأحلام مرجعي ولا يحدد المستقبل.',
    links: [
      { title: 'قاموس الأحلام (156 مدخلًا)', description: 'رموز الأحلام وعلامات الخير والشر حسب الحيوان والمال والطبيعة والناس والحال والمكان' },
      { title: 'قاموس التاروت (78 بطاقة)', description: 'كلمات مفتاحية معتدلة ومقلوبة لـ22 أركانا كبرى و56 صغرى، بتحليل حسب المجال' },
      { title: 'أساسيات ساجو والحظ', description: 'الأعمدة الأربعة والجذوع والفروع والعناصر الخمسة وكيف تُقرأ حظوظ اليوم' },
      { title: "دليل الأبراج (Big 3) × العناصر الخمسة", description: "الشمس والقمر والطالع مع العناصر الخمسة، 20 تركيبًا وكيفية قراءتها" },
    ],
    policies: ['الخصوصية', 'الشروط', 'حقوق النشر', 'الشراكات', 'الدعم', 'الإعلانات'],
  },
  bn: {
    sectionTitle: 'অভিধান ও নির্দেশিকা',
    navAria: 'নীতি ও তথ্য',
    disclaimer: 'Destiny & Tarot · ট্যারো, সাজু ও স্বপ্নের বিষয়বস্তু কেবল তথ্যসূত্র, ভবিষ্যৎ নির্ধারণ করে না।',
    links: [
      { title: 'স্বপ্ন অভিধান (১৫৬টি)', description: 'জীব, অর্থ, প্রকৃতি, মানুষ, পরিস্থিতি ও স্থান অনুযায়ী স্বপ্নের প্রতীক এবং শুভ-অশুভ ফল' },
      { title: '৭৮ কার্ডের ট্যারো অভিধান', description: '২২ মেজর ও ৫৬ মাইনর আর্কানার সোজা ও উল্টো কীওয়ার্ড, ক্ষেত্রভিত্তিক ব্যাখ্যা' },
      { title: 'সাজু ও ভাগ্যের মূল কথা', description: 'চার স্তম্ভ, দণ্ড ও শাখা, পাঁচ উপাদান এবং আজকের ভাগ্য কীভাবে পড়বেন' },
      { title: "রাশিচক্র (বিগ ৩) × পঞ্চ উপাদান নির্দেশিকা", description: "সূর্য, চন্দ্র ও লগ্নের সঙ্গে পঞ্চ উপাদানের ২০ সংযোগ ও কীভাবে পড়বেন" },
    ],
    policies: ['গোপনীয়তা', 'শর্তাবলি', 'কপিরাইট', 'অংশীদারি', 'সহায়তা', 'ঘোষণা'],
  },
  ru: {
    sectionTitle: 'Словари и руководства',
    navAria: 'Политики и информация',
    disclaimer: 'Destiny & Tarot · Материалы таро, саджу и снов — справочные и не определяют будущее.',
    links: [
      { title: 'Словарь снов (156 статей)', description: 'Символы и приметы добра и зла по животным, деньгам, природе, людям, ситуации и месту' },
      { title: 'Словарь таро (78 карт)', description: 'Ключевые слова прямых и перевёрнутых значений 22 Старших и 56 Младших арканов' },
      { title: 'Основы саджу и прогнозов', description: 'Четыре столпа, стволы и ветви, пять элементов и как читать гороскоп дня' },
      { title: "Гид по знакам (Big 3) × пяти элементам", description: "Солнце, Луна и Асцендент с пятью элементами, 20 сочетаний и как их читать" },
    ],
    policies: ['Конфиденциальность', 'Условия', 'Авторские права', 'Партнёрство', 'Поддержка', 'Объявления'],
  },
}

export function getFooterCopy(language: string): FooterCopy {
  return FOOTER_COPY[language] ?? FOOTER_COPY.en
}
