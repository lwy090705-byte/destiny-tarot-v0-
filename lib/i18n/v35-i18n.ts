import type { Language } from '../i18n'
import { NEW_LANG_EMPTY_MAP } from './lazy-new-lang'

/**
 * 새 기능 이용 안내 문구 (17개국어).
 * - 카테고리 카드용 MBTI 한 줄 소개
 * - 이용방법 모달 상단의 새 기능 안내
 */

const ko: Record<string, string> = {
  'category.desc.mbti': '성격 유형 분석',
  'usageGuide.v35Title': "새 기능 이용 방법 (2026. 12. 20. 기준)",
  'usageGuide.v35Body':
    "• 별자리(Big3)×오행: 서양의 태양·달·상승 별자리와 동양의 오행을 함께 보는 교차 분석입니다. 홈의 별자리 카드에서 시작하고, 카드 저장·친구 궁합 비교도 해 보세요.\n• 타로 심화: 원카드·쓰리카드·5카드에 고민 한 줄 입력, 역방향 설정까지 더했습니다. 78장 카드에서 직접 골라 봅니다.\n• 이번 주 행운번호: 3D 추첨기로 로또 6/45·연금복권 720+·파워볼·메가밀리언스를 무료로 뽑아 봅니다.\n• 꿈해몽 156편: 키워드 검색과 주제 필터, 오늘의 꿈 운세를 무료로 이용합니다.\n• 다음 업데이트 투표: 홈의 ‘연말 3연타 업데이트’에서 다음에 열릴 기능(선택형 손금·길일(택일) 캘린더·AI 관상)에 투표합니다(1인 1회).\n• 동양사주·오늘의 운세·궁합·타로·MBTI·별자리까지 앱이 17개국어를 지원합니다.",
}

const en: Record<string, string> = {
  'category.desc.mbti': 'Personality type analysis',
  'usageGuide.v35Title': "How to use the new features (as of 20 December 2026)",
  'usageGuide.v35Body':
    "• Zodiac (Big 3) × Five Elements: a cross-reading of your Western Sun, Moon and Rising signs with the Eastern five elements. Start from the zodiac card on the home screen, save it as a card and compare with a friend.\n• Deeper tarot: One, Three and Five-card spreads now include a one-line concern and reversed-card settings. Pick your own cards from the 78-card deck.\n• Weekly lucky numbers: draw Lotto 6/45, Pension 720+, Powerball or Mega Millions for free in the 3D draw machine.\n• Dream dictionary (156 entries): free keyword search, theme filters and today’s dream fortune.\n• Next-update vote: in the home “Year-End Triple Update” card, vote for the feature to open next (Pick-based Palm Reading, Auspicious Day Calendar or AI Face Reading) — once per person.\n• From saju and today’s fortune to compatibility, tarot, MBTI and zodiac, the app supports 17 languages.",
}

const ja: Record<string, string> = {
  'category.desc.mbti': '性格タイプ分析',
  'usageGuide.v35Title': "新機能の使い方（2026年12月20日時点）",
  'usageGuide.v35Body':
    "• 星座（ビッグスリー）×五行：西洋の太陽・月・上昇星座と東洋の五行をあわせて読むクロス鑑定です。ホームの星座カードから始めて、カード保存や友だちとの相性比較もお試しください。\n• タロット深化：ワンカード・スリーカード・5枚カードに、悩みの一行入力と逆位置設定を加えました。78枚のカードから自分で選んで引けます。\n• 今週のラッキーナンバー：3D抽選機でロト6/45・年金くじ720+・パワーボール・メガミリオンズを無料で引けます。\n• 夢占い156編：キーワード検索・テーマフィルター・今日の夢占いを無料で利用できます。\n• 次のアップデート投票：ホームの「年末3連打アップデート」で、次に公開する機能（選択式手相・吉日カレンダー・AI人相）に投票します（1人1回）。\n• 東洋四柱推命・今日の運勢・相性・タロット・MBTI・星座まで、アプリは17言語に対応しています。",
}

const zh: Record<string, string> = {
  'category.desc.mbti': '性格类型分析',
  'usageGuide.v35Title': "新功能使用方法（2026年12月20日）",
  'usageGuide.v35Body':
    "• 星座（Big3）×五行：将西方的太阳、月亮、上升星座与东方的五行结合解读。从首页的星座卡片开始，还可保存卡片、与好友比较相性。\n• 塔罗进阶：单张、三张、五张牌阵新增加一行烦恼输入与逆位设置，可从78张牌中亲自挑选。\n• 本周幸运号码：用3D抽号机免费抽取韩国乐透6/45、年金彩票720+、强力球、超级百万。\n• 解梦156篇：免费使用关键词搜索、主题筛选和今日梦境运势。\n• 下次更新投票：在首页的“年末三连击更新”中为下一个优先开放的功能（选择式手相、吉日日历、AI 面相）投票（每人一次）。\n• 从八字、今日运势到配对、塔罗、MBTI、星座，应用支持17种语言。",
}

const es: Record<string, string> = {
  'category.desc.mbti': 'Análisis de tipo de personalidad',
  'usageGuide.v35Title': "Cómo usar las funciones nuevas (20 de diciembre de 2026)",
  'usageGuide.v35Body':
    "• Zodiaco (Big 3) × Cinco Elementos: lectura cruzada del Sol, la Luna y el Ascendente con los cinco elementos orientales. Empieza desde la tarjeta de zodíaco del inicio, guárdala como tarjeta y compara con un amigo.\n• Tarot avanzado: las tiradas de una, tres y cinco cartas añaden una pregunta en una línea y ajuste de cartas invertidas. Elige tus propias cartas entre las 78.\n• Números de la suerte semanales: saca gratis Lotto 6/45, Lotería de Pensiones 720+, Powerball o Mega Millions en la máquina 3D.\n• Diccionario de sueños (156 entradas): búsqueda por palabra clave, filtros por tema y fortuna onírica del día gratis.\n• Votación de la próxima actualización: en la tarjeta «Actualización triple de fin de año» del inicio, vota por la función que se abrirá primero (quiromancia selectiva, calendario de días auspiciosos o fisiognomía con IA); una vez por persona.\n• Desde saju y la fortuna de hoy hasta compatibilidad, tarot, MBTI y zodíaco, la app admite 17 idiomas.",
}

const fr: Record<string, string> = {
  'category.desc.mbti': 'Analyse du type de personnalité',
  'usageGuide.v35Title': "Utiliser les nouvelles fonctions (au 20 décembre 2026)",
  'usageGuide.v35Body':
    "• Zodiaque (Big 3) × cinq éléments : lecture croisée du Soleil, de la Lune et de l’Ascendant avec les cinq éléments orientaux. Commencez depuis la carte zodiaque de l’accueil, enregistrez-la en carte et comparez avec un ami.\n• Tarot approfondi : les tirages d’une, trois et cinq cartes ajoutent une question en une ligne et le réglage des cartes renversées. Choisissez vos cartes parmi les 78.\n• Numéros porte-bonheur de la semaine : tirez gratuitement Lotto 6/45, Loterie Retraite 720+, Powerball ou Mega Millions dans la machine 3D.\n• Dictionnaire des rêves (156 entrées) : recherche par mot-clé, filtres par thème et fortune onirique du jour gratuits.\n• Vote pour la prochaine mise à jour : dans la carte « Triple mise à jour de fin d’année » de l’accueil, votez pour la fonction à ouvrir en premier (chiromancie sélective, calendrier des jours fastes ou physionomie IA) — une fois par personne.\n• Du saju et de la fortune du jour à la compatibilité, au tarot, au MBTI et au zodiaque, l’application prend en charge 17 langues.",
}

const de: Record<string, string> = {
  'category.desc.mbti': 'Persönlichkeitstyp-Analyse',
  'usageGuide.v35Title': "So nutzt du die neuen Funktionen (Stand 20. Dezember 2026)",
  'usageGuide.v35Body':
    "• Sternzeichen (Big 3) × fünf Elemente: Kreuzdeutung von Sonne, Mond und Aszendent mit den fünf Elementen des Ostens. Starte über die Sternzeichen-Karte auf dem Startbildschirm, speichere sie als Karte und vergleiche mit Freunden.\n• Vertieftes Tarot: Ein-, Drei- und Fünf-Karten-Legungen mit Anliegen in einer Zeile und Einstellung für umgekehrte Karten. Wähle deine Karten selbst aus 78.\n• Wöchentliche Glückszahlen: Ziehe Lotto 6/45, Rentenlotterie 720+, Powerball oder Mega Millions gratis am 3D-Ziehautomaten.\n• Traumdeutung (156 Einträge): Stichwortsuche, Themenfilter und das heutige Traumglück kostenlos.\n• Abstimmung zum nächsten Update: In der Karte „Jahresend-Dreifach-Update“ auf dem Startbildschirm stimmst du ab, welche Funktion zuerst öffnet (auswählbare Handlesekunst, Kalender der guten Tage oder KI-Gesichtslesen) — einmal pro Person.\n• Von Saju und Tageshoroskop bis Partnerschaft, Tarot, MBTI und Sternzeichen unterstützt die App 17 Sprachen.",
}

const pt: Record<string, string> = {
  'category.desc.mbti': 'Análise de tipo de personalidade',
  'usageGuide.v35Title': "Como usar as novas funções (em 20 de dezembro de 2026)",
  'usageGuide.v35Body':
    "• Signo (Big 3) × cinco elementos: leitura cruzada do Sol, da Lua e do Ascendente com os cinco elementos orientais. Comece pelo card do signo no início, salve como card e compare com um amigo.\n• Tarô avançado: as tiragens de uma, três e cinco cartas ganharam dúvida em uma linha e ajuste de cartas invertidas. Escolha suas próprias cartas entre as 78.\n• Números da sorte semanais: tire grátis Lotto 6/45, Loteria de Previdência 720+, Powerball ou Mega Millions na máquina 3D.\n• Dicionário de sonhos (156 verbetes): busca por palavra-chave, filtros por tema e sorte onírica do dia grátis.\n• Votação da próxima atualização: no card «Atualização tripla de fim de ano» do início, vote na função que abrirá primeiro (quiromancia seletiva, calendário de dias auspiciosos ou fisiognomonia com IA) — uma vez por pessoa.\n• De saju e fortuna de hoje a compatibilidade, tarô, MBTI e signo, o app suporta 17 idiomas.",
}

const hi: Record<string, string> = {
  'category.desc.mbti': 'व्यक्तित्व प्रकार विश्लेषण',
  'usageGuide.v35Title': "नई सुविधाएँ कैसे उपयोग करें (20 दिसंबर 2026)",
  'usageGuide.v35Body':
    "• राशि (बिग 3) × पंच तत्व: पश्चिमी सूर्य, चंद्र और उदय राशि का पूर्वी पंच तत्वों के साथ क्रॉस विश्लेषण। होम की राशि कार्ड से शुरू करें, कार्ड सेव करें और मित्र से अनुकूलता तुलना करें।\n• गहन टैरो: एक, तीन और पाँच कार्ड स्प्रेड में अब एक पंक्ति की चिंता और उल्टे कार्ड की सेटिंग भी है। 78 कार्डों में से स्वयं चुनें।\n• साप्ताहिक भाग्यशाली नंबर: 3D ड्रॉ मशीन से लोट्टो 6/45, पेंशन लॉटरी 720+, पावरबॉल या मेगा मिलियंस मुफ़्त निकालें।\n• स्वप्न कोश (156 प्रविष्टियाँ): कीवर्ड खोज, विषय फ़िल्टर और आज का स्वप्न-भाग्य मुफ़्त।\n• अगला अपडेट वोट: होम के ‘साल के अंत का ट्रिपल अपडेट’ कार्ड में पहले खुलने वाली सुविधा (चयनात्मक हस्तरेखा, शुभ दिन कैलेंडर या AI मुखाकृति) के लिए वोट करें — प्रति व्यक्ति एक बार।\n• साजू और आज के भाग्य से लेकर अनुकूलता, टैरो, MBTI और राशि तक ऐप 17 भाषाओं का समर्थन करता है।",
}

const vi: Record<string, string> = {
  'category.desc.mbti': 'Phân tích kiểu tính cách',
  'usageGuide.v35Title': "Cách dùng tính năng mới (tính đến 20/12/2026)",
  'usageGuide.v35Body':
    "• Cung hoàng đạo (Big 3) × Ngũ hành: luận giải giao thoa Mặt Trời, Mặt Trăng, Cung mọc phương Tây với Ngũ hành phương Đông. Bắt đầu từ thẻ cung hoàng đạo ở trang chủ, lưu thẻ và so sánh độ hợp với bạn bè.\n• Tarot nâng cao: trải 1, 3 và 5 lá đã có thêm ô trăn trở một dòng và tùy chọn lá ngược. Tự chọn từ 78 lá.\n• Số may mắn hằng tuần: rút miễn phí Lotto 6/45, Xổ số Hưu trí 720+, Powerball hoặc Mega Millions bằng máy quay 3D.\n• Giải mộng 156 mục: tìm theo từ khóa, lọc theo chủ đề và vận mộng hôm nay miễn phí.\n• Bình chọn cập nhật tiếp theo: ở thẻ ‘Cập nhật ba đòn cuối năm’ trên trang chủ, bình chọn tính năng mở trước (Xem tướng tay chọn lọc, Lịch ngày tốt hoặc Tướng mặt AI) — mỗi người một lần.\n• Từ Saju, vận mệnh hôm nay đến hợp tuổi, tarot, MBTI và cung hoàng đạo, ứng dụng hỗ trợ 17 ngôn ngữ.",
}

const th: Record<string, string> = {
  'category.desc.mbti': 'วิเคราะห์บุคลิกภาพ',
  'usageGuide.v35Title': "วิธีใช้ฟีเจอร์ใหม่ (ณ 20 ธันวาคม 2026)",
  'usageGuide.v35Body':
    "• ราศี (Big 3) × ห้าธาตุ: วิเคราะห์ข้ามอาทิตย์ จันทร์ ราศีขึ้นแบบตะวันตกกับห้าธาตุแบบตะวันออก เริ่มจากบัตรราศีที่หน้าแรก บันทึกการ์ดและเทียบความเข้ากันกับเพื่อนได้\n• ทาโรต์เชิงลึก: ไพ่ 1, 3 และ 5 ใบ เพิ่มช่องความกังวลหนึ่งบรรทัดและการตั้งค่าไพ่กลับด้าน เลือกเองจาก 78 ใบ\n• เลขนำโชกประจำสัปดาห์: หมุนเครื่อง 3D ออกรางวัลแบบฟรีสำหรับ Lotto 6/45, สลากบำนาญ 720+, Powerball หรือ Mega Millions\n• พจนานุกรมความฝัน 156 รายการ: ค้นหาคำสำคัญ กรองตามหัวข้อ และดวงความฝันประจำวันฟรี\n• โหวตอัปเดตถัดไป: ในบัตร ‘อัปเดตสามจังหวะสิ้นปี’ ที่หน้าแรก โหวตฟีเจอร์ที่จะเปิดก่อน (ดูเส้นมือแบบเลือกได้, ปฏิทินวันมงคล หรือดูลักษณะใบหน้าด้วย AI) — หนึ่งคนหนึ่งครั้ง\n• ตั้งแต่ซาจู ดวงวันนี้ ไปจนถึงความเข้ากัน ไพ่ทาโรต์ MBTI และราศี แอปรองรับ 17 ภาษา",
}

const id: Record<string, string> = {
  'category.desc.mbti': 'Analisis tipe kepribadian',
  'usageGuide.v35Title': "Cara memakai fitur baru (per 20 Desember 2026)",
  'usageGuide.v35Body':
    "• Zodiak (Big 3) × Lima Elemen: bacaan silang Matahari, Bulan, dan Ascendant Barat dengan lima elemen Timur. Mulai dari kartu zodiak di beranda, simpan kartu, dan bandingkan kecocokan dengan teman.\n• Tarot lanjutan: spread 1, 3, dan 5 kartu kini punya kolom keluhan satu baris dan pengaturan kartu terbalik. Pilih sendiri dari 78 kartu.\n• Angka keberuntungan mingguan: undi gratis Lotto 6/45, Lotere Pensiun 720+, Powerball, atau Mega Millions di mesin undi 3D.\n• Kamus mimpi 156 entri: pencarian kata kunci, filter tema, dan keberuntungan mimpi hari ini gratis.\n• Voting pembaruan berikutnya: di kartu ‘Pembaruan Tiga Kali Akhir Tahun’ di beranda, pilih fitur yang dibuka lebih dulu (Palmistri pilihan, Kalender hari baik, atau Face reading AI) — sekali per orang.\n• Dari saju dan keberuntungan hari ini hingga kecocokan, tarot, MBTI, dan zodiak, aplikasi mendukung 17 bahasa.",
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
