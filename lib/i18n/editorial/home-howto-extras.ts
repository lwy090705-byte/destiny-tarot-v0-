/**
 * 홈 '이용 방법'(how-to-use) 섹션 9~12단계 — 실제 구현된 신규 기능 4종(v4.0 프리미엄 포함), 17개국어.
 *  · 타로 심화 리딩(스프레드·고민 한 줄)  → /guide#tarot-reading
 *  · 이번 주 행운번호 3D                    → /guide#lucky-numbers
 *  · 별자리(Big3)×오행                      → /zodiac-guide
 *  · v4.0 프리미엄(전생·부적·손금·길일·관상) → /guide#v4-features
 *
 * 기존 home/ko·en·… 의 howTo.steps(5단계)는 그대로 두고 이 모듈이 뒤에 이어 붙인다.
 */

import type { Language } from '@/lib/i18n'

export interface HomeHowToExtraStep {
  title: string
  body: string
  href: string
  linkLabel: string
}

export const homeHowToExtras: Record<Language, HomeHowToExtraStep[]> = {
  ko: [
    {
      title: "타로 심화 리딩 (스프레드·고민 한 줄)",
      body: "연애·재물·진로·건강 중 주제를 고르고 원카드·쓰리카드·5카드 중 배열을 선택합니다. 고민을 한 줄 적거나 주제 칩을 누르면 질문에 맞춘 조언이 함께 나오고, 역방향 카드 포함 여부도 고를 수 있습니다.",
      href: "/guide#tarot-reading",
      linkLabel: "타로 리딩 이용 방법 보기",
    },
    {
      title: "이번 주 행운번호 3D",
      body: "홈의 ‘이번 주 행운번호 3D’에서 한국 로또 6/45·연금복권 720+·미국 파워볼·메가밀리언스 중 하나를 골라 번호를 뽑습니다. 무료이며 최근 10회 기록은 이 기기에만 저장됩니다.",
      href: "/guide#lucky-numbers",
      linkLabel: "행운번호 이용 방법 보기",
    },
    {
      title: "별자리(Big3)×오행",
      body: "생년월일을 넣으면 서양의 태양·달·상승 별자리와 동양의 오행을 교차 분석합니다. 20가지 조합의 희귀도·4대 밸런스·2027 파워 윈도우를 확인하고, 카드로 저장하거나 친구와 궁합을 비교해 보세요.",
      href: "/zodiac-guide",
      linkLabel: "별자리 가이드 보기",
    },
    {
      title: "v4.0 프리미엄 (전생·부적·손금·길일·관상)",
      body: "홈의 ‘프리미엄’ 카드에서 전생 리포트(20P), 2027 맞춤 행운 부적 12종(50P·100P), 손금 분석(30P), 길일 캘린더(20P), AI 관상(30P)을 바로 열 수 있습니다. 신규 가입 시 +30P 보너스를 한 번 지급합니다.",
      href: "/guide#v4-features",
      linkLabel: "v4.0 새 기능 안내 보기",
    },
  ],
  en: [
    {
      title: "Deeper tarot readings (spreads & one-line question)",
      body: "Choose a topic — love, wealth, career or health — and a spread: One, Three or Five cards. Add a one-line concern or tap a topic chip for matched advice, and switch reversed cards on or off.",
      href: "/guide#tarot-reading",
      linkLabel: "Read the tarot reading guide",
    },
    {
      title: "This week’s lucky numbers 3D",
      body: "Pick Korea Lotto 6/45, Pension Lottery 720+, US Powerball or US Mega Millions and draw the balls. It is free, and the last 10 draws stay on this device only.",
      href: "/guide#lucky-numbers",
      linkLabel: "See how lucky numbers work",
    },
    {
      title: "Zodiac (Big 3) × Five Elements",
      body: "Enter your birth date to cross-read the Western Sun, Moon and Rising signs with the Eastern five elements — 20 combinations with rarity, four balances and a 2027 Power Window. Save it as a card or compare with a friend.",
      href: "/zodiac-guide",
      linkLabel: "Open the zodiac guide",
    },
    {
      title: "Try the v4.0 features (Past Life · Talisman · Palm · Calendar · Face)",
      body: "From the “Premium” card on the home screen, open the Past Life Report (20P), 12 personalized 2027 Lucky Talismans (50P / 100P), Palm Reading (30P), the Auspicious Day Calendar (20P) and AI Face Reading (30P). New members get a one-time +30P sign-up bonus.",
      href: "/guide#v4-features",
      linkLabel: "See how the v4.0 features work",
    },
  ],
  ja: [
    {
      title: "タロット深化リーディング（スプレッド・悩み一行）",
      body: "恋愛・金運・進路・健康からテーマを選び、ワンカード・スリーカード・ファイブカードから並べ方を選びます。悩みを一行で書いたりテーマチップを押したりすると、質問に合わせた助言も表示され、逆位置カードの有無も選べます。",
      href: "/guide#tarot-reading",
      linkLabel: "タロットリーディングの使い方を見る",
    },
    {
      title: "今週のラッキーナンバー 3D",
      body: "ホームの「今週のラッキーナンバー 3D」で韓国ロト6/45・年金宝くじ720+・米国パワーボール・メガミリオンズから選んで番号を引きます。無料で、直近10回の記録はこの端末にのみ保存されます。",
      href: "/guide#lucky-numbers",
      linkLabel: "ラッキーナンバーの使い方を見る",
    },
    {
      title: "星座（ビッグスリー）×五行",
      body: "生年月日を入れると、西洋の太陽・月・上昇星座と東洋の五行をクロス分析します。20通りの組み合わせの希少度・4大バランス・2027パワーウィンドウを確認し、カードとして保存したり友だちと相性を比べたりできます。",
      href: "/zodiac-guide",
      linkLabel: "星座ガイドを見る",
    },
    {
      title: "v4.0のプレミアム（前世・お守り・手相・吉日・人相）",
      body: "ホームの「プレミアム」カードから、前世レポート（20P）、2027年専用開運お守り12種（50P・100P）、手相占い（30P）、吉日カレンダー（20P）、AI観相（30P）をすぐに開けます。新規登録時には+30Pのボーナスを1回付与します。",
      href: "/guide#v4-features",
      linkLabel: "v4.0の新機能ガイドを見る",
    },
  ],
  zh: [
    {
      title: "塔罗进阶解读（牌阵·一行烦恼）",
      body: "选择爱情、财富、事业或健康主题，再从单张、三张、五张牌阵中挑选。写下一行烦恼或点击主题标签，即可获得贴合问题的建议，也可以选择是否包含逆位牌。",
      href: "/guide#tarot-reading",
      linkLabel: "查看塔罗解读用法",
    },
    {
      title: "本周幸运号码 3D",
      body: "在首页的“本周幸运号码 3D”中选择韩国乐透6/45、年金彩票720+、美国强力球或超级百万，摇出号码。免费，最近10次记录仅保存在本机。",
      href: "/guide#lucky-numbers",
      linkLabel: "查看幸运号码用法",
    },
    {
      title: "星座（Big3）×五行",
      body: "输入出生日期，交叉解读西方的太阳、月亮、上升星座与东方的五行。查看20种组合的稀有度、四大平衡与2027能量窗口，可保存为卡片或与好友比较相性。",
      href: "/zodiac-guide",
      linkLabel: "查看星座指南",
    },
    {
      title: "体验 v4.0 新功能（前世·开运符·手相·吉日·面相）",
      body: "在首页的“尊享版”卡片中可直接打开前世报告（20P）、12款2027专属开运符（50P / 100P）、手相解读（30P）、吉日日历（20P）和AI面相（30P）。新注册用户可获得一次+30P奖励。",
      href: "/guide#v4-features",
      linkLabel: "查看 v4.0 新功能说明",
    },
  ],
  es: [
    {
      title: "Lecturas de tarot avanzadas (tiradas y pregunta en una línea)",
      body: "Elige un tema — amor, dinero, carrera o salud — y una tirada: una, tres o cinco cartas. Añade tu preocupación en una línea o toca un chip de tema para recibir un consejo ajustado, y activa o desactiva las cartas invertidas.",
      href: "/guide#tarot-reading",
      linkLabel: "Ver cómo usar las lecturas de tarot",
    },
    {
      title: "Números de la suerte de la semana 3D",
      body: "En «Números de la suerte de esta semana 3D» del inicio elige Lotto 6/45 de Corea, Lotería de Pensiones 720+, Powerball de EE. UU. o Mega Millions y saca los números. Es gratis y las últimas 10 tiradas se guardan solo en este dispositivo.",
      href: "/guide#lucky-numbers",
      linkLabel: "Ver cómo funcionan los números de la suerte",
    },
    {
      title: "Zodíaco (Big 3) × Cinco Elementos",
      body: "Introduce tu fecha de nacimiento para cruzar el Sol, la Luna y el Ascendente occidentales con los cinco elementos orientales: 20 combinaciones con rareza, cuatro equilibrios y una Ventana de Poder 2027. Guárdala como tarjeta o compárala con un amigo.",
      href: "/zodiac-guide",
      linkLabel: "Abrir la guía de zodíaco",
    },
    {
      title: "Prueba las novedades de la v4.0 (vidas pasadas · talismán · mano · días fastos · rostro)",
      body: "Desde la tarjeta «Premium» del inicio abre el Informe de vidas pasadas (20P), 12 talismanes de suerte 2027 (50P / 100P), la lectura de la mano (30P), el calendario de días auspiciosos (20P) y la lectura de rostro con IA (30P). Los nuevos miembros reciben un bono único de +30P al registrarse.",
      href: "/guide#v4-features",
      linkLabel: "Ver cómo funcionan las novedades de la v4.0",
    },
  ],
  fr: [
    {
      title: "Lectures de tarot avancées (tirages et question en une ligne)",
      body: "Choisissez un thème — amour, argent, carrière ou santé — puis un tirage : une, trois ou cinq cartes. Ajoutez votre souci en une ligne ou touchez une puce de thème pour un conseil adapté, et activez ou non les cartes renversées.",
      href: "/guide#tarot-reading",
      linkLabel: "Voir comment lire un tirage de tarot",
    },
    {
      title: "Numéros porte-bonheur de la semaine 3D",
      body: "Dans « Numéros porte-bonheur 3D de la semaine » sur l’accueil, choisissez Loto 6/45 coréen, Loterie de retraite 720+, Powerball américain ou Mega Millions et tirez les boules. C’est gratuit et les 10 derniers tirages restent uniquement sur cet appareil.",
      href: "/guide#lucky-numbers",
      linkLabel: "Voir comment utiliser les numéros porte-bonheur",
    },
    {
      title: "Zodiaque (Big 3) × Cinq Éléments",
      body: "Saisissez votre date de naissance pour croiser le Soleil, la Lune et l’Ascendant occidentaux avec les cinq éléments orientaux : 20 combinaisons, rareté, quatre équilibres et Fenêtre de puissance 2027. Enregistrez-la en carte ou comparez avec un ami.",
      href: "/zodiac-guide",
      linkLabel: "Ouvrir le guide du zodiaque",
    },
    {
      title: "Premium de la v4.0 (vie antérieure · talisman · main · jours fastes · visage)",
      body: "Depuis la carte « Premium » de l’accueil, ouvrez le rapport de vie antérieure (20P), les 12 talismans de chance 2027 (50P / 100P), la lecture de la main (30P), le calendrier des jours fastes (20P) et la lecture du visage par IA (30P). Les nouveaux membres reçoivent un bonus d’inscription unique de +30P.",
      href: "/guide#v4-features",
      linkLabel: "Voir le guide des nouveautés v4.0",
    },
  ],
  de: [
    {
      title: "Vertiefte Tarot-Legungen (Spreads & einzeilige Frage)",
      body: "Wähle ein Thema — Liebe, Geld, Beruf oder Gesundheit — und eine Legung: eine, drei oder fünf Karten. Notiere dein Anliegen in einer Zeile oder tippe einen Themen-Chip an für passenden Rat, und schalte umgekehrte Karten ein oder aus.",
      href: "/guide#tarot-reading",
      linkLabel: "Tarot-Legung erklärt",
    },
    {
      title: "Glückszahlen der Woche 3D",
      body: "Unter „Glückszahlen dieser Woche 3D“ auf dem Startbildschirm wählst du Korea Lotto 6/45, Rentenlotterie 720+, US Powerball oder US Mega Millions und ziehst die Kugeln. Kostenlos — die letzten 10 Ziehungen bleiben nur auf diesem Gerät.",
      href: "/guide#lucky-numbers",
      linkLabel: "So funktionieren die Glückszahlen",
    },
    {
      title: "Sternzeichen (Big 3) × Fünf Elemente",
      body: "Gib dein Geburtsdatum ein und lies westliche Sonne, Mond und Aszendent im Kreuzvergleich mit den östlichen fünf Elementen: 20 Kombinationen mit Seltenheit, vier Balancen und Power-Fenster 2027. Speichere es als Karte oder vergleiche mit einem Freund.",
      href: "/zodiac-guide",
      linkLabel: "Sternzeichen-Ratgeber öffnen",
    },
    {
      title: "Die v4.0-Funktionen testen (früheres Leben · Talisman · Hand · günstige Tage · Gesicht)",
      body: "Über die Karte „Premium“ auf dem Startbildschirm öffnest du den Bericht aus dem früheren Leben (20P), 12 persönliche Glücks-Talismane 2027 (50P / 100P), Handlesen (30P), den Kalender der günstigen Tage (20P) und KI-Gesichtslesen (30P). Neue Mitglieder erhalten einmalig +30P Willkommensbonus.",
      href: "/guide#v4-features",
      linkLabel: "So funktionieren die v4.0-Funktionen",
    },
  ],
  pt: [
    {
      title: "Leituras de tarô avançadas (tiragens e pergunta em uma linha)",
      body: "Escolha um tema — amor, dinheiro, carreira ou saúde — e a tiragem: uma, três ou cinco cartas. Escreva sua preocupação em uma linha ou toque num chip de tema para receber um conselho adequado, e ligue ou desligue as cartas invertidas.",
      href: "/guide#tarot-reading",
      linkLabel: "Ver como ler uma tiragem de tarô",
    },
    {
      title: "Números da sorte da semana 3D",
      body: "Em “Números da sorte desta semana 3D” na tela inicial, escolha Lotto 6/45 da Coreia, Loteria de Previdência 720+, Powerball dos EUA ou Mega Millions e sorteie as bolas. É grátis e os últimos 10 sorteios ficam apenas neste aparelho.",
      href: "/guide#lucky-numbers",
      linkLabel: "Ver como funcionam os números da sorte",
    },
    {
      title: "Signo (Big 3) × Cinco Elementos",
      body: "Informe sua data de nascimento para cruzar Sol, Lua e Ascendente ocidentais com os cinco elementos orientais: 20 combinações com raridade, quatro equilíbrios e Janela de Poder 2027. Salve como cartão ou compare com um amigo.",
      href: "/zodiac-guide",
      linkLabel: "Abrir o guia do signo",
    },
    {
      title: "Experimente as novidades da v4.0 (vida passada · talismã · mão · dias auspiciosos · rosto)",
      body: "No card «Premium» do início, abra o Relatório de vida passada (20P), 12 talismãs da sorte 2027 (50P / 100P), a leitura da mão (30P), o calendário de dias auspiciosos (20P) e a leitura facial com IA (30P). Novos membros recebem um bônus único de +30P no cadastro.",
      href: "/guide#v4-features",
      linkLabel: "Ver como funcionam as novidades da v4.0",
    },
  ],
  hi: [
    {
      title: "उन्नत टैरो रीडिंग (स्प्रेड और एक-पंक्ति प्रश्न)",
      body: "प्रेम, धन, करियर या स्वास्थ्य में से विषय चुनें और एक, तीन या पाँच कार्ड का स्प्रेड चुनें। अपनी चिंता एक पंक्ति में लिखें या विषय चिप दबाएँ ताकि प्रश्नानुग सलाह मिले, और उल्टे कार्ड शामिल करना चुनें।",
      href: "/guide#tarot-reading",
      linkLabel: "टैरो रीडिंग का उपयोग देखें",
    },
    {
      title: "इस सप्ताह के भाग्यशाली नंबर 3D",
      body: "होम के “इस सप्ताह के भाग्यशाली नंबर 3D” में कोरिया लोटो 6/45, पेंशन लॉटरी 720+, यूएस पावरबॉल या मेगा मिलियंस चुनकर नंबर निकालें। निःशुल्क है और अंतिम 10 ड्रॉ केवल इसी डिवाइस में सहेजे जाते हैं।",
      href: "/guide#lucky-numbers",
      linkLabel: "भाग्यशाली नंबर का उपयोग देखें",
    },
    {
      title: "राशि (बिग 3) × पंच तत्व",
      body: "जन्म तिथि डालें और पश्चिमी सूर्य, चंद्र व उदय राशि का पूर्वी पंच तत्वों से क्रॉस विश्लेषण देखें — 20 संयोजन, दुर्लभता, चार संतुलन और 2027 पावर विंडो। कार्ड के रूप में सहेजें या मित्र से तुलना करें।",
      href: "/zodiac-guide",
      linkLabel: "राशि गाइड खोलें",
    },
    {
      title: "v4.0 की प्रीमियम (पिछला जन्म · ताबीज़ · हस्तरेखा · शुभ दिन · फेस)",
      body: "होम के “प्रीमियम” कार्ड से पिछले जन्म की रिपोर्ट (20P), 2027 के 12 व्यक्तिगत भाग्य ताबीज़ (50P / 100P), हस्तरेखा पाठ (30P), शुभ दिन कैलेंडर (20P) और AI फेस रीडिंग (30P) सीधे खोलें। नए सदस्यों को एक बार +30P सदस्यता बोनस मिलता है।",
      href: "/guide#v4-features",
      linkLabel: "v4.0 नई सुविधाओं की गाइड देखें",
    },
  ],
  vi: [
    {
      title: "Xem tarot nâng cao (trải bài & câu hỏi một dòng)",
      body: "Chọn chủ đề — tình yêu, tài lộc, sự nghiệp hay sức khỏe — rồi chọn trải bài một, ba hoặc năm lá. Ghi điều băn khoăn trong một dòng hoặc chạm nhãn chủ đề để nhận lời khuyên phù hợp, và bật/tắt lá ngược.",
      href: "/guide#tarot-reading",
      linkLabel: "Xem cách xem tarot",
    },
    {
      title: "Số may mắn tuần này 3D",
      body: "Trong “Số may mắn tuần này 3D” trên trang chủ, chọn Lotto Hàn Quốc 6/45, Xổ số hưu trí 720+, Powerball Mỹ hoặc Mega Millions để quay số. Miễn phí và 10 lần quay gần nhất chỉ lưu trên thiết bị này.",
      href: "/guide#lucky-numbers",
      linkLabel: "Xem cách dùng số may mắn",
    },
    {
      title: "Cung hoàng đạo (Big 3) × ngũ hành",
      body: "Nhập ngày sinh để phân tích giao thoa Mặt Trời, Mặt Trăng, Cung mọc phương Tây với ngũ hành phương Đông — 20 tổ hợp kèm độ hiếm, bốn cân bằng và Cửa sổ năng lượng 2027. Lưu thành thẻ hoặc so sánh với bạn bè.",
      href: "/zodiac-guide",
      linkLabel: "Mở hướng dẫn cung hoàng đạo",
    },
    {
      title: "Cao cấp v4.0 (tiền kiếp · bùa · chỉ tay · ngày tốt · tướng số)",
      body: "Từ thẻ “Cao cấp” trên trang chủ, mở ngay Báo cáo tiền kiếp (20P), 12 bùa may mắn 2027 cá nhân hóa (50P / 100P), xem chỉ tay (30P), lịch ngày tốt (20P) và AI Tướng Số (30P). Thành viên mới được tặng một lần +30P khi đăng ký.",
      href: "/guide#v4-features",
      linkLabel: "Xem hướng dẫn tính năng mới v4.0",
    },
  ],
  th: [
    {
      title: "ไพ่ทาโรต์แบบละเอียด (การวางไพ่ · คำถามหนึ่งบรรทัด)",
      body: "เลือกหัวข้อ ความรัก การเงิน การงาน หรือสุขภาพ แล้วเลือกการวางแบบหนึ่ง สาม หรือห้าใบ จะเขียนความกังวลหนึ่งบรรทัดหรือแตะป้ายหัวข้อเพื่อรับคำแนะนำที่ตรงกับคำถาม และเปิด-ปิดการใช้ไพ่กลับหัวได้",
      href: "/guide#tarot-reading",
      linkLabel: "ดูวิธีอ่านไพ่ทาโรต์",
    },
    {
      title: "เลขนำโชกประจำสัปดาห์ 3D",
      body: "ในหน้าแรก “เลขนำโชกประจำสัปดาห์ 3D” เลือกลอตเตอรี่เกาหลี 6/45 สลากบำนาญ 720+ Powerball สหรัฐ หรือ Mega Millions แล้วจับฉลาก ฟรี และประวัติ 10 ครั้งล่าสุดเก็บในอุปกรณ์นี้เท่านั้น",
      href: "/guide#lucky-numbers",
      linkLabel: "ดูวิธีใช้เลขนำโชก",
    },
    {
      title: "ราศี (Big 3) × ห้าธาตุ",
      body: "ใส่วันเกิดเพื่อวิเคราะห์ไขว้ราศีดวงอาทิตย์ ดวงจันทร์ และราศีขึ้นแบบตะวันตกกับห้าธาตุตะวันออก — 20 คู่ พร้อมความหายาก สมดุลสี่ด้าน และหน้าต่างพลัง 2027 บันทึกเป็นการ์ดหรือเปรียบเทียบกับเพื่อนได้",
      href: "/zodiac-guide",
      linkLabel: "เปิดคู่มือราศี",
    },
    {
      title: "พรีเมียม v4.0 (ชาติก่อน · เครื่องราง · ลายมือ · วันมงคล · โหงวเฮ้ง)",
      body: "จากบัตร “พรีเมียม” ที่หน้าแรก เปิดรายงานชาติก่อน (20P), เครื่องรางนำโชค 2027 แบบเฉพาะตัว 12 แบบ (50P / 100P), ดูลายมือ (30P), ปฏิทินวันมงคล (20P) และ AI ดูโหงวเฮ้ง (30P) ได้ทันที สมาชิกใหม่รับโบนัสสมัคร +30P หนึ่งครั้ง",
      href: "/guide#v4-features",
      linkLabel: "ดูวิธีใช้ฟีเจอร์ใหม่ v4.0",
    },
  ],
  id: [
    {
      title: "Bacaan tarot lanjutan (spread & pertanyaan satu baris)",
      body: "Pilih topik — cinta, keuangan, karier, atau kesehatan — lalu spread satu, tiga, atau lima kartu. Tulis kekhawatiran dalam satu baris atau ketuk chip topik untuk saran yang sesuai, dan aktifkan atau matikan kartu terbalik.",
      href: "/guide#tarot-reading",
      linkLabel: "Lihat cara membaca tarot",
    },
    {
      title: "Angka keberuntungan minggu ini 3D",
      body: "Di “Angka keberuntungan minggu ini 3D” pada layar utama, pilih Lotto Korea 6/45, Lotere Pensiun 720+, Powerball AS, atau Mega Millions lalu undi bola. Gratis, dan 10 undian terakhir hanya disimpan di perangkat ini.",
      href: "/guide#lucky-numbers",
      linkLabel: "Lihat cara memakai angka keberuntungan",
    },
    {
      title: "Zodiak (Big 3) × lima elemen",
      body: "Masukkan tanggal lahir untuk membaca silang Matahari, Bulan, dan Ascendant Barat dengan lima elemen Timur — 20 kombinasi dengan kelangkaan, empat keseimbangan, dan Jendela Kekuatan 2027. Simpan sebagai kartu atau bandingkan dengan teman.",
      href: "/zodiac-guide",
      linkLabel: "Buka panduan zodiak",
    },
    {
      title: "Premium v4.0 (kehidupan lampau · jimat · garis tangan · hari baik · wajah)",
      body: "Dari kartu “Premium” di beranda, buka Laporan Kehidupan Lampau (20P), 12 Jimat Keberuntungan 2027 personal (50P / 100P), baca garis tangan (30P), Kalender Hari Baik (20P), dan Baca Wajah AI (30P). Anggota baru mendapat bonus pendaftaran +30P satu kali.",
      href: "/guide#v4-features",
      linkLabel: "Lihat panduan fitur baru v4.0",
    },
  ],
  tl: [
    {
      title: "Mas malalim na tarot reading (spread at isang linyang tanong)",
      body: "Pumili ng paksa — pag-ibig, pera, karera o kalusugan — at ng spread: isa, tatlo o limang card. Magsulat ng alalahanin sa isang linya o pindutin ang chip ng paksa para sa payong bagay, at i-on o i-off ang nakabaligtad na card.",
      href: "/guide#tarot-reading",
      linkLabel: "Tingnan ang paggamit ng tarot reading",
    },
    {
      title: "Linggong lucky numbers 3D",
      body: "Sa “Linggong lucky numbers 3D” sa home, pumili ng Korea Lotto 6/45, Pension Lottery 720+, US Powerball o US Mega Millions at bunutin ang bola. Libre, at ang huling 10 draw ay nasa device na ito lang.",
      href: "/guide#lucky-numbers",
      linkLabel: "Tingnan ang paggamit ng lucky numbers",
    },
    {
      title: "Zodiac (Big 3) × limang elemento",
      body: "Ilagay ang petsa ng kapanganakan para sa cross-read ng Western Sun, Moon at Rising kasama ang Eastern na limang elemento — 20 kombinasyon, rarity, apat na balanse at 2027 Power Window. I-save bilang card o ikumpara sa kaibigan.",
      href: "/zodiac-guide",
      linkLabel: "Buksan ang gabay sa zodiac",
    },
    {
      title: "Premium ng v4.0 (nakaraang buhay · talisman · palad · masuwerteng araw · mukha)",
      body: "Mula sa “Premium” card sa home, buksan ang Ulat ng Nakaraang Buhay (20P), 12 personal na Lucky Talisman 2027 (50P / 100P), hula sa palad (30P), Kalendaryo ng Masuwerteng Araw (20P) at AI Face Reading (30P). Ang mga bagong miyembro ay may isang beses na +30P bonus sa pag-sign up.",
      href: "/guide#v4-features",
      linkLabel: "Tingnan ang gabay sa mga bagong feature ng v4.0",
    },
  ],
  tr: [
    {
      title: "Gelişmiş tarot okumaları (dizilim ve tek satır soru)",
      body: "Bir konu — aşk, para, kariyer veya sağlık — ve bir dizilim seçin: tek, üç veya beş kart. Endişenizi tek satırda yazın ya da konu çipine dokunun; uygun tavsiye gelir ve ters kartları açıp kapatabilirsiniz.",
      href: "/guide#tarot-reading",
      linkLabel: "Tarot okumaları nasıl kullanılır",
    },
    {
      title: "Bu haftanın şanslı sayıları 3D",
      body: "Ana ekranda “Bu haftanın şanslı sayıları 3D”den Kore Lotto 6/45, Emeklilik Piyangosu 720+, ABD Powerball veya Mega Millions seçip topları çekin. Ücretsizdir ve son 10 çekiliş yalnızca bu cihazda saklanır.",
      href: "/guide#lucky-numbers",
      linkLabel: "Şanslı sayılar nasıl kullanılır",
    },
    {
      title: "Burç (Big 3) × beş element",
      body: "Doğum tarihinizi girin; Batı’nın Güneş, Ay ve Yükselen burçlarını Doğu’nun beş elementiyle çapraz okuyun — 20 kombinasyon, nadirlik, dört denge ve 2027 Güç Penceresi. Kart olarak kaydedin veya bir arkadaşla karşılaştırın.",
      href: "/zodiac-guide",
      linkLabel: "Burç rehberini aç",
    },
    {
      title: "v4.0 yeni özelliklerini deneyin (geçmiş yaşam · tılsım · el falı · uğurlu gün · yüz)",
      body: "Ana sayfadaki “Premium” kartından Geçmiş Yaşam Raporu (20P), 12 kişisel 2027 Şans Tılsımı (50P / 100P), el falı (30P), Uğurlu Gün Takvimi (20P) ve Yapay Zekâ Yüz Okuma'yı (30P) hemen açın. Yeni üyelere bir kez +30P üyelik bonusu verilir.",
      href: "/guide#v4-features",
      linkLabel: "v4.0 yeni özellikleri rehberini görün",
    },
  ],
  ar: [
    {
      title: "قراءات تاروت متقدمة (توزيعات وسؤال في سطر)",
      body: "اختر موضوعًا — الحب أو المال أو المسار المهني أو الصحة — وتوزيعة: بطاقة أو ثلاث أو خمس بطاقات. اكتب همّك في سطر واحد أو اضغط شريحة موضوع لتحصل على نصيحة تناسب سؤالك، وشغّل البطاقات المقلوبة أو أوقفها.",
      href: "/guide#tarot-reading",
      linkLabel: "طريقة استخدام قراءات التاروت",
    },
    {
      title: "أرقام الحظ لهذا الأسبوع 3D",
      body: "في «أرقام الحظ لهذا الأسبوع 3D» بالصفحة الرئيسية اختر لوتو كوريا 6/45 أو سحب التقاعد 720+ أو باوربول الأمريكية أو ميغا ميليونز واسحب الكرات. مجاني وتُحفظ آخر 10 سحبات على هذا الجهاز فقط.",
      href: "/guide#lucky-numbers",
      linkLabel: "طريقة استخدام أرقام الحظ",
    },
    {
      title: "الأبراج (Big 3) × العناصر الخمسة",
      body: "أدخل تاريخ الميلاد لتحليل متقاطع بين الشمس والقمر والطالع الغربية والعناصر الخمسة الشرقية — 20 تركيبًا مع الندرة وأربع موازنات ونافذة طاقة 2027. احفظها بطاقة أو قارنها بصديق.",
      href: "/zodiac-guide",
      linkLabel: "فتح دليل الأبراج",
    },
    {
      title: "جرّب ميزات v4.0 الجديدة (الحياة السابقة · التميمة · الكف · الأيام المباركة · الوجه)",
      body: "من بطاقة «بريميوم» في الصفحة الرئيسية افتح تقرير الحياة السابقة (20P)، و12 تميمة حظ شخصية لعام 2027 (50P / 100P)، وقراءة الكف (30P)، وتقويم الأيام المباركة (20P)، وقراءة الوجه بالذكاء الاصطناعي (30P). يحصل الأعضاء الجدد على مكافأة تسجيل +30P لمرة واحدة.",
      href: "/guide#v4-features",
      linkLabel: "دليل ميزات v4.0 الجديدة",
    },
  ],
  bn: [
    {
      title: "উন্নত ট্যারো রিডিং (স্প্রেড ও এক লাইনের প্রশ্ন)",
      body: "প্রেম, অর্থ, কর্ম বা স্বাস্থ্য থেকে বিষয় বেছে নিন এবং এক, তিন বা পাঁচ কার্ডের স্প্রেড বাছুন। এক লাইনে দুশ্চিন্তা লিখুন বা বিষয়ের চিপ চাপুন — প্রশ্নানুগ পরামর্শও আসে, উল্টো কার্ড চালু বা বন্ধ করা যায়।",
      href: "/guide#tarot-reading",
      linkLabel: "ট্যারো রিডিংয়ের ব্যবহার দেখুন",
    },
    {
      title: "এ সপ্তাহের ভাগ্যবান সংখ্যা 3D",
      body: "হোমের “এ সপ্তাহের ভাগ্যবান সংখ্যা 3D”-তে কোরিয়া লটো 6/45, পেনশন লটারি 720+, ইউএস পাওয়ারবল বা মেগা মিলিয়ন বেছে সংখ্যা তুলুন। বিনামূল্যে, শেষ ১০টি ড্র কেবল এই ডিভাইসে থাকে।",
      href: "/guide#lucky-numbers",
      linkLabel: "ভাগ্যবান সংখ্যার ব্যবহার দেখুন",
    },
    {
      title: "রাশি (বিগ ৩) × পঞ্চ উপাদান",
      body: "জন্ম তারিখ দিয়ে পশ্চিমা সূর্য, চন্দ্র ও লগ্নের সঙ্গে পূর্বীয় পঞ্চ উপাদানের ক্রস বিশ্লেষণ দেখুন — ২০ সংযোগ, দুর্লভতা, চার ভারসাম্য ও ২০২৭ পাওয়ার উইন্ডো। কার্ড হিসেবে সেভ করুন বা বন্ধুর সঙ্গে তুলনা করুন।",
      href: "/zodiac-guide",
      linkLabel: "রাশি নির্দেশিকা খুলুন",
    },
    {
      title: "v4.0-এর প্রিমিয়াম (পূর্বজন্ম · তাবিজ · হস্তরেখা · শুভ দিন · মুখ)",
      body: "হোমের “প্রিমিয়াম” কার্ড থেকে পূর্বজন্ম রিপোর্ট (20P), ২০২৭-এর ১২টি ব্যক্তিগত ভাগ্য-তাবিজ (50P / 100P), হস্তরেখা পাঠ (30P), শুভ দিনের ক্যালেন্ডার (20P) ও AI মুখাকৃতি পাঠ (30P) সরাসরি খুলুন। নতুন সদস্যরা একবার +30P বোনাস পান।",
      href: "/guide#v4-features",
      linkLabel: "v4.0-এর নতুন ফিচারের গাইড দেখুন",
    },
  ],
  ru: [
    {
      title: "Расширенные чтения таро (расклады и вопрос одной строкой)",
      body: "Выберите тему — любовь, деньги, карьера или здоровье — и расклад: одна, три или пять карт. Запишите волнующий вопрос одной строкой или нажмите чип темы для подходящего совета; перевёрнутые карты можно включить или выключить.",
      href: "/guide#tarot-reading",
      linkLabel: "Как пользоваться чтениями таро",
    },
    {
      title: "Счастливые числа недели 3D",
      body: "В «Счастливых числах недели 3D» на главном экране выберите корейское лото 6/45, пенсионную лотерею 720+, американский Powerball или Mega Millions и вытяните шары. Бесплатно, последние 10 розыгрышей хранятся только на этом устройстве.",
      href: "/guide#lucky-numbers",
      linkLabel: "Как пользоваться счастливыми числами",
    },
    {
      title: "Знаки (Big 3) × пять элементов",
      body: "Введите дату рождения, чтобы увидеть перекрёстный разбор западных Солнца, Луны и Асцендента с восточными пятью элементами — 20 сочетаний, редкость, четыре баланса и Окно силы 2027. Сохраните картой или сравните с другом.",
      href: "/zodiac-guide",
      linkLabel: "Открыть гид по знакам",
    },
    {
      title: "Премиум v4.0 (прошлая жизнь · талисман · рука · удачные дни · лицо)",
      body: "С карточки «Премиум» на главной откройте Отчёт о прошлой жизни (20P), 12 персональных талисманов удачи 2027 (50P / 100P), чтение по руке (30P), Календарь благоприятных дней (20P) и ИИ-чтение лица (30P). Новые участники получают однократный бонус +30P за регистрацию.",
      href: "/guide#v4-features",
      linkLabel: "Руководство по новым функциям v4.0",
    },
  ],
}
