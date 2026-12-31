import type { Language } from '../i18n'
import { NEW_LANG_EMPTY_MAP } from './lazy-new-lang'

/**
 * 새 기능 이용 안내 문구 (17개국어).
 * - 카테고리 카드용 MBTI 한 줄 소개
 * - 이용방법 모달 상단의 새 기능 안내
 */

const ko: Record<string, string> = {
  'category.desc.mbti': '성격 유형 분석',
  'usageGuide.v35Title': "새 기능 이용 방법 (v4.0 · 2027. 1. 1. 기준)",
  'usageGuide.v35Body':
    "• 별자리(Big3)×오행: 서양의 태양·달·상승 별자리와 동양의 오행을 함께 보는 교차 분석입니다. 홈의 별자리 카드에서 시작하고, 카드 저장·친구 궁합 비교도 해 보세요.\n• 타로 심화: 원카드·쓰리카드·5카드에 고민 한 줄 입력, 역방향 설정까지 더했습니다. 78장 카드에서 직접 골라 봅니다.\n• 이번 주 행운번호: 3D 추첨기로 로또 6/45·연금복권 720+·파워볼·메가밀리언스를 무료로 뽑아 봅니다.\n• 꿈해몽 156편: 키워드 검색과 주제 필터, 오늘의 꿈 운세를 무료로 이용합니다.\n• v4.0 새 기능: 전생 리포트(24종 아르카나), 2027 맞춤 행운 부적 12종, 사진 판독 손금, 길일 캘린더, AI 관상 — 홈의 각 기능 카드에서 바로 열 수 있습니다.\n• 동양사주·오늘의 운세·궁합·타로·MBTI·별자리까지 앱이 17개국어를 지원합니다.\n• v4.0 이용 가격: 전생 리포트 20P · 길일 캘린더 30P · 손금 분석 30P · AI 관상 30P · 2027 맞춤 행운 부적은 Pi Browser에서 Pi 결제(일반 5 Pi·스페셜 10 Pi), 일반 웹에서 포인트(일반 50P·스페셜 100P). 손금·관상 사진은 기기 안에서만 분석하며 서버로 보내지 않습니다.",
}

const en: Record<string, string> = {
  'category.desc.mbti': 'Personality type analysis',
  'usageGuide.v35Title': "How to use the new features (v4.0 · as of 1 January 2027)",
  'usageGuide.v35Body':
    "• Zodiac (Big 3) × Five Elements: a cross-reading of your Western Sun, Moon and Rising signs with the Eastern five elements. Start from the zodiac card on the home screen, save it as a card and compare with a friend.\n• Deeper tarot: One, Three and Five-card spreads now include a one-line concern and reversed-card settings. Pick your own cards from the 78-card deck.\n• Weekly lucky numbers: draw Lotto 6/45, Pension 720+, Powerball or Mega Millions for free in the 3D draw machine.\n• Dream dictionary (156 entries): free keyword search, theme filters and today’s dream fortune.\n• v4.0 new features: Past Life Report (24 arcana), 12 personalized 2027 Lucky Talismans, photo-based Palm Reading, Auspicious Day Calendar and AI Face Reading — open them right from their cards on the home screen.\n• From saju and today’s fortune to compatibility, tarot, MBTI and zodiac, the app supports 17 languages.\n• v4.0 prices: Past Life Report 20P · Auspicious Day Calendar 30P · Palm Reading 30P · AI Face Reading 30P · 2027 Lucky Talisman 5 Pi / 10 Pi in Pi Browser (50P / 100P on the web). Palm and face photos are analysed on your device only and never sent to a server.",
}

const ja: Record<string, string> = {
  'category.desc.mbti': '性格タイプ分析',
  'usageGuide.v35Title': "新機能の使い方（v4.0・2027年1月1日時点）",
  'usageGuide.v35Body':
    "• 星座（ビッグスリー）×五行：西洋の太陽・月・上昇星座と東洋の五行をあわせて読むクロス鑑定です。ホームの星座カードから始めて、カード保存や友だちとの相性比較もお試しください。\n• タロット深化：ワンカード・スリーカード・5枚カードに、悩みの一行入力と逆位置設定を加えました。78枚のカードから自分で選んで引けます。\n• 今週のラッキーナンバー：3D抽選機でロト6/45・年金くじ720+・パワーボール・メガミリオンズを無料で引けます。\n• 夢占い156編：キーワード検索・テーマフィルター・今日の夢占いを無料で利用できます。\n• v4.0の新機能：前世レポート（24種のアルカナ）、2027年専用開運お守り12種、写真分析の手相、吉日カレンダー、AI観相 —— ホームの各機能カードからすぐに開けます。\n• 東洋四柱推命・今日の運勢・相性・タロット・MBTI・星座まで、アプリは17言語に対応しています。\n• v4.0の利用価格：前世レポート20P・吉日カレンダー30P・手相占い30P・AI観相30P・2027年専用開運お守りはPi BrowserでPi決済（通常5 Pi・スペシャル10 Pi）、通常ウェブではポイント（通常50P・スペシャル100P）。手相・観相の写真は端末内だけで分析し、サーバーには送りません。",
}

const zh: Record<string, string> = {
  'category.desc.mbti': '性格类型分析',
  'usageGuide.v35Title': "新功能使用方法（v4.0 · 2027年1月1日）",
  'usageGuide.v35Body':
    "• 星座（Big3）×五行：将西方的太阳、月亮、上升星座与东方的五行结合解读。从首页的星座卡片开始，还可保存卡片、与好友比较相性。\n• 塔罗进阶：单张、三张、五张牌阵新增加一行烦恼输入与逆位设置，可从78张牌中亲自挑选。\n• 本周幸运号码：用3D抽号机免费抽取韩国乐透6/45、年金彩票720+、强力球、超级百万。\n• 解梦156篇：免费使用关键词搜索、主题筛选和今日梦境运势。\n• v4.0 新功能：前世报告（24种塔罗原型）、2027专属开运符12款、照片分析手相、吉日日历、AI面相 —— 直接点击首页各功能卡片即可打开。\n• 从八字、今日运势到配对、塔罗、MBTI、星座，应用支持17种语言。\n• v4.0 价格：前世报告 20P · 吉日日历 30P · 手相解读 30P · AI面相 30P · 2027专属开运符在 Pi Browser 以 Pi 支付（普通 5 Pi·特别 10 Pi），普通网页为积分（普通 50P·特别 100P）。手相与面相照片只在本机分析，不会发送到服务器。",
}

const es: Record<string, string> = {
  'category.desc.mbti': 'Análisis de tipo de personalidad',
  'usageGuide.v35Title': "Cómo usar las funciones nuevas (v4.0 · 1 de enero de 2027)",
  'usageGuide.v35Body':
    "• Zodiaco (Big 3) × Cinco Elementos: lectura cruzada del Sol, la Luna y el Ascendente con los cinco elementos orientales. Empieza desde la tarjeta de zodíaco del inicio, guárdala como tarjeta y compara con un amigo.\n• Tarot avanzado: las tiradas de una, tres y cinco cartas añaden una pregunta en una línea y ajuste de cartas invertidas. Elige tus propias cartas entre las 78.\n• Números de la suerte semanales: saca gratis Lotto 6/45, Lotería de Pensiones 720+, Powerball o Mega Millions en la máquina 3D.\n• Diccionario de sueños (156 entradas): búsqueda por palabra clave, filtros por tema y fortuna onírica del día gratis.\n• Novedades de la v4.0: Informe de vidas pasadas (24 arcanos), 12 talismanes de suerte 2027, lectura de la mano con foto, calendario de días auspiciosos y lectura de rostro con IA — ábrelos desde sus tarjetas del inicio.\n• Desde saju y la fortuna de hoy hasta compatibilidad, tarot, MBTI y zodíaco, la app admite 17 idiomas.\n• Precios v4.0: Informe de vidas pasadas 20P · calendario de días auspiciosos 30P · lectura de la mano 30P · lectura de rostro con IA 30P · talismán de suerte 2027 5 Pi / 10 Pi en Pi Browser (50P / 100P en la web). Las fotos de mano y rostro se analizan solo en tu dispositivo y no se envían a ningún servidor.",
}

const fr: Record<string, string> = {
  'category.desc.mbti': 'Analyse du type de personnalité',
  'usageGuide.v35Title': "Utiliser les nouvelles fonctions (v4.0 · au 1er janvier 2027)",
  'usageGuide.v35Body':
    "• Zodiaque (Big 3) × cinq éléments : lecture croisée du Soleil, de la Lune et de l’Ascendant avec les cinq éléments orientaux. Commencez depuis la carte zodiaque de l’accueil, enregistrez-la en carte et comparez avec un ami.\n• Tarot approfondi : les tirages d’une, trois et cinq cartes ajoutent une question en une ligne et le réglage des cartes renversées. Choisissez vos cartes parmi les 78.\n• Numéros porte-bonheur de la semaine : tirez gratuitement Lotto 6/45, Loterie Retraite 720+, Powerball ou Mega Millions dans la machine 3D.\n• Dictionnaire des rêves (156 entrées) : recherche par mot-clé, filtres par thème et fortune onirique du jour gratuits.\n• Nouveautés de la v4.0 : rapport de vie antérieure (24 arcanes), 12 talismans de chance 2027, lecture de la main par photo, calendrier des jours fastes et lecture du visage par IA — ouvrez-les depuis leurs cartes de l’accueil.\n• Du saju et de la fortune du jour à la compatibilité, au tarot, au MBTI et au zodiaque, l’application prend en charge 17 langues.\n• Tarifs v4.0 : rapport de vie antérieure 20P · calendrier des jours fastes 30P · lecture de la main 30P · lecture du visage par IA 30P · talisman de chance 2027 5 Pi / 10 Pi dans Pi Browser (50P / 100P sur le web). Les photos de main et de visage sont analysées uniquement sur l’appareil et jamais envoyées à un serveur.",
}

const de: Record<string, string> = {
  'category.desc.mbti': 'Persönlichkeitstyp-Analyse',
  'usageGuide.v35Title': "So nutzt du die neuen Funktionen (v4.0 · Stand 1. Januar 2027)",
  'usageGuide.v35Body':
    "• Sternzeichen (Big 3) × fünf Elemente: Kreuzdeutung von Sonne, Mond und Aszendent mit den fünf Elementen des Ostens. Starte über die Sternzeichen-Karte auf dem Startbildschirm, speichere sie als Karte und vergleiche mit Freunden.\n• Vertieftes Tarot: Ein-, Drei- und Fünf-Karten-Legungen mit Anliegen in einer Zeile und Einstellung für umgekehrte Karten. Wähle deine Karten selbst aus 78.\n• Wöchentliche Glückszahlen: Ziehe Lotto 6/45, Rentenlotterie 720+, Powerball oder Mega Millions gratis am 3D-Ziehautomaten.\n• Traumdeutung (156 Einträge): Stichwortsuche, Themenfilter und das heutige Traumglück kostenlos.\n• Neu in v4.0: Bericht aus dem früheren Leben (24 Arkana), 12 persönliche Glücks-Talismane 2027, Handlesen per Foto, Kalender der günstigen Tage und KI-Gesichtslesen — direkt über ihre Karten auf dem Startbildschirm.\n• Von Saju und Tageshoroskop bis Partnerschaft, Tarot, MBTI und Sternzeichen unterstützt die App 17 Sprachen.\n• v4.0-Preise: Bericht aus dem früheren Leben 20P · Kalender der günstigen Tage 30P · Handlesen 30P · KI-Gesichtslesen 30P · Glücks-Talisman 2027 5 Pi / 10 Pi in Pi Browser (50P / 100P im Web). Hand- und Gesichtsfotos werden nur auf dem Gerät ausgewertet und nie an einen Server gesendet.",
}

const pt: Record<string, string> = {
  'category.desc.mbti': 'Análise de tipo de personalidade',
  'usageGuide.v35Title': "Como usar as novas funções (v4.0 · em 1 de janeiro de 2027)",
  'usageGuide.v35Body':
    "• Signo (Big 3) × cinco elementos: leitura cruzada do Sol, da Lua e do Ascendente com os cinco elementos orientais. Comece pelo card do signo no início, salve como card e compare com um amigo.\n• Tarô avançado: as tiragens de uma, três e cinco cartas ganharam dúvida em uma linha e ajuste de cartas invertidas. Escolha suas próprias cartas entre as 78.\n• Números da sorte semanais: tire grátis Lotto 6/45, Loteria de Previdência 720+, Powerball ou Mega Millions na máquina 3D.\n• Dicionário de sonhos (156 verbetes): busca por palavra-chave, filtros por tema e sorte onírica do dia grátis.\n• Novidades da v4.0: Relatório de vida passada (24 arcanos), 12 talismãs da sorte 2027, leitura da mão por foto, calendário de dias auspiciosos e leitura facial com IA — abra tudo pelos cards de funções do início.\n• De saju e fortuna de hoje a compatibilidade, tarô, MBTI e signo, o app suporta 17 idiomas.\n• Preços v4.0: Relatório de vida passada 20P · calendário de dias auspiciosos 30P · leitura da mão 30P · leitura facial com IA 30P · talismã da sorte 2027 5 Pi / 10 Pi no Pi Browser (50P / 100P na web). Fotos de mão e rosto são analisadas apenas no aparelho e nunca enviadas a um servidor.",
}

const hi: Record<string, string> = {
  'category.desc.mbti': 'व्यक्तित्व प्रकार विश्लेषण',
  'usageGuide.v35Title': "नई सुविधाएँ कैसे उपयोग करें (v4.0 · 1 जनवरी 2027 तक)",
  'usageGuide.v35Body':
    "• राशि (बिग 3) × पंच तत्व: पश्चिमी सूर्य, चंद्र और उदय राशि का पूर्वी पंच तत्वों के साथ क्रॉस विश्लेषण। होम की राशि कार्ड से शुरू करें, कार्ड सेव करें और मित्र से अनुकूलता तुलना करें।\n• गहन टैरो: एक, तीन और पाँच कार्ड स्प्रेड में अब एक पंक्ति की चिंता और उल्टे कार्ड की सेटिंग भी है। 78 कार्डों में से स्वयं चुनें।\n• साप्ताहिक भाग्यशाली नंबर: 3D ड्रॉ मशीन से लोट्टो 6/45, पेंशन लॉटरी 720+, पावरबॉल या मेगा मिलियंस मुफ़्त निकालें।\n• स्वप्न कोश (156 प्रविष्टियाँ): कीवर्ड खोज, विषय फ़िल्टर और आज का स्वप्न-भाग्य मुफ़्त।\n• v4.0 की नई सुविधाएँ: पिछले जन्म की रिपोर्ट (24 आर्काना), 2027 के 12 व्यक्तिगत भाग्य ताबीज़, फोटो से हस्तरेखा पाठ, शुभ दिन कैलेंडर और AI फेस रीडिंग — होम के फ़ीचर कार्ड से तुरंत खोलें।\n• साजू और आज के भाग्य से लेकर अनुकूलता, टैरो, MBTI और राशि तक ऐप 17 भाषाओं का समर्थन करता है।\n• v4.0 कीमतें: पिछले जन्म की रिपोर्ट 20P · शुभ दिन कैलेंडर 30P · हस्तरेखा पाठ 30P · AI फेस रीडिंग 30P · 2027 भाग्य ताबीज़ Pi Browser में 5 Pi / 10 Pi (सामान्य वेब पर 50P / 100P)। हस्तरेखा और चेहरे की फोटो केवल डिवाइस में विश्लेषित होती हैं, सर्वर पर नहीं भेजी जातीं।",
}

const vi: Record<string, string> = {
  'category.desc.mbti': 'Phân tích kiểu tính cách',
  'usageGuide.v35Title': "Cách dùng tính năng mới (v4.0 · tính đến 1/1/2027)",
  'usageGuide.v35Body':
    "• Cung hoàng đạo (Big 3) × Ngũ hành: luận giải giao thoa Mặt Trời, Mặt Trăng, Cung mọc phương Tây với Ngũ hành phương Đông. Bắt đầu từ thẻ cung hoàng đạo ở trang chủ, lưu thẻ và so sánh độ hợp với bạn bè.\n• Tarot nâng cao: trải 1, 3 và 5 lá đã có thêm ô trăn trở một dòng và tùy chọn lá ngược. Tự chọn từ 78 lá.\n• Số may mắn hằng tuần: rút miễn phí Lotto 6/45, Xổ số Hưu trí 720+, Powerball hoặc Mega Millions bằng máy quay 3D.\n• Giải mộng 156 mục: tìm theo từ khóa, lọc theo chủ đề và vận mộng hôm nay miễn phí.\n• Tính năng mới v4.0: Báo cáo tiền kiếp (24 ẩn chính), 12 bùa may mắn 2027 cá nhân hóa, xem chỉ tay bằng ảnh, lịch ngày tốt và AI Tướng Số — mở ngay từ các thẻ tính năng ở trang chủ.\n• Từ Saju, vận mệnh hôm nay đến hợp tuổi, tarot, MBTI và cung hoàng đạo, ứng dụng hỗ trợ 17 ngôn ngữ.\n• Giá v4.0: Báo cáo tiền kiếp 20P · Lịch ngày tốt 30P · Xem chỉ tay 30P · AI Tướng Số 30P · Bùa may mắn 2027 5 Pi / 10 Pi trên Pi Browser (50P / 100P trên web). Ảnh bàn tay và khuôn mặt chỉ được phân tích trên thiết bị, không gửi lên máy chủ.",
}

const th: Record<string, string> = {
  'category.desc.mbti': 'วิเคราะห์บุคลิกภาพ',
  'usageGuide.v35Title': "วิธีใช้ฟีเจอร์ใหม่ (v4.0 · ณ 1 มกราคม 2027)",
  'usageGuide.v35Body':
    "• ราศี (Big 3) × ห้าธาตุ: วิเคราะห์ข้ามอาทิตย์ จันทร์ ราศีขึ้นแบบตะวันตกกับห้าธาตุแบบตะวันออก เริ่มจากบัตรราศีที่หน้าแรก บันทึกการ์ดและเทียบความเข้ากันกับเพื่อนได้\n• ทาโรต์เชิงลึก: ไพ่ 1, 3 และ 5 ใบ เพิ่มช่องความกังวลหนึ่งบรรทัดและการตั้งค่าไพ่กลับด้าน เลือกเองจาก 78 ใบ\n• เลขนำโชกประจำสัปดาห์: หมุนเครื่อง 3D ออกรางวัลแบบฟรีสำหรับ Lotto 6/45, สลากบำนาญ 720+, Powerball หรือ Mega Millions\n• พจนานุกรมความฝัน 156 รายการ: ค้นหาคำสำคัญ กรองตามหัวข้อ และดวงความฝันประจำวันฟรี\n• ฟีเจอร์ใหม่ v4.0: รายงานชาติก่อน (24 อาร์คานา), เครื่องรางนำโชค 2027 แบบเฉพาะตัว 12 แบบ, ดูลายมือจากรูป, ปฏิทินวันมงคล และ AI ดูโหงวเฮ้ง — เปิดได้ทันทีจากบัตรฟีเจอร์ที่หน้าแรก\n• ตั้งแต่ซาจู ดวงวันนี้ ไปจนถึงความเข้ากัน ไพ่ทาโรต์ MBTI และราศี แอปรองรับ 17 ภาษา\n• ราคา v4.0: รายงานชาติก่อน 20P · ปฏิทินวันมงคล 30P · ดูลายมือ 30P · AI ดูโหงวเฮ้ง 30P · เครื่องรางนำโชค 2027 5 Pi / 10 Pi บน Pi Browser (50P / 100P บนเว็บ) รูปมือและใบหน้าวิเคราะห์ในเครื่องเท่านั้น ไม่ส่งไปเซิร์ฟเวอร์",
}

const id: Record<string, string> = {
  'category.desc.mbti': 'Analisis tipe kepribadian',
  'usageGuide.v35Title': "Cara memakai fitur baru (v4.0 · per 1 Januari 2027)",
  'usageGuide.v35Body':
    "• Zodiak (Big 3) × Lima Elemen: bacaan silang Matahari, Bulan, dan Ascendant Barat dengan lima elemen Timur. Mulai dari kartu zodiak di beranda, simpan kartu, dan bandingkan kecocokan dengan teman.\n• Tarot lanjutan: spread 1, 3, dan 5 kartu kini punya kolom keluhan satu baris dan pengaturan kartu terbalik. Pilih sendiri dari 78 kartu.\n• Angka keberuntungan mingguan: undi gratis Lotto 6/45, Lotere Pensiun 720+, Powerball, atau Mega Millions di mesin undi 3D.\n• Kamus mimpi 156 entri: pencarian kata kunci, filter tema, dan keberuntungan mimpi hari ini gratis.\n• Fitur baru v4.0: Laporan Kehidupan Lampau (24 arkana), 12 Jimat Keberuntungan 2027 personal, baca garis tangan dari foto, Kalender Hari Baik, dan Baca Wajah AI — buka langsung dari kartu fitur di beranda.\n• Dari saju dan keberuntungan hari ini hingga kecocokan, tarot, MBTI, dan zodiak, aplikasi mendukung 17 bahasa.\n• Harga v4.0: Laporan Kehidupan Lampau 20P · Kalender Hari Baik 30P · Baca Garis Tangan 30P · Baca Wajah AI 30P · Jimat Keberuntungan 2027 5 Pi / 10 Pi di Pi Browser (50P / 100P di web). Foto tangan dan wajah hanya dianalisis di perangkat dan tidak dikirim ke server.",
}

const V35: Record<Language, Record<string, string>> = {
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
  ...NEW_LANG_EMPTY_MAP,
}

export function getV35Messages(language: string): Record<string, string> {
  return V35[language as Language] ?? V35.en
}
