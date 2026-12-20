/**
 * 홈 '이용 방법'(how-to-use) 섹션 9~12단계 — 실제 구현된 신규 기능 4종, 17개국어.
 *  · 타로 심화 리딩(스프레드·고민 한 줄)  → /guide#tarot-reading
 *  · 이번 주 행운번호 3D                    → /guide#lucky-numbers
 *  · 별자리(Big3)×오행                      → /zodiac-guide
 *  · 다음 업데이트 투표                     → /guide#update-vote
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
      body: "연애·재물·진로·건강 중 주제를 고르고 원카드·쓰리카드·파이브카드 중 배열을 선택합니다. 고민을 한 줄 적거나 주제 칩을 누르면 질문에 맞춘 조언이 함께 나오고, 역방향 카드 포함 여부도 고를 수 있습니다.",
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
      title: "다음 업데이트 투표",
      body: "홈의 ‘연말 3연타 업데이트’에서 다음에 먼저 열릴 기능(선택형 손금·길일(택일) 캘린더·AI 관상)에 투표합니다. 1인 1회, 선택은 이 기기에만 저장됩니다.",
      href: "/guide#update-vote",
      linkLabel: "업데이트 투표 안내 보기",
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
      title: "Next-update vote",
      body: "In the “Year-End Triple Update” card on the home screen, vote for the feature to open first: Pick-based Palm Reading, Auspicious Day Calendar or AI Face Reading. One vote per person, stored on this device only.",
      href: "/guide#update-vote",
      linkLabel: "How the update vote works",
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
      title: "次のアップデート投票",
      body: "ホームの「年末3連打アップデート」で、次に先に公開してほしい機能（選択式手相・吉日カレンダー・AI人相）に投票します。1人1回で、選択はこの端末にのみ保存されます。",
      href: "/guide#update-vote",
      linkLabel: "アップデート投票の案内を見る",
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
      title: "下次更新投票",
      body: "在首页的“年末三连击更新”中，为下一个优先开放的功能（选择式手相、吉日日历、AI 面相）投票。每人一次，选择仅保存在本机。",
      href: "/guide#update-vote",
      linkLabel: "查看更新投票说明",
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
      title: "Votación de la próxima actualización",
      body: "En la tarjeta «Actualización triple de fin de año» del inicio vota por la función que quieres que se abra primero: Quiromancia por selección, Calendario de días auspiciosos o Lectura de rostro con IA. Un voto por persona, guardado solo en este dispositivo.",
      href: "/guide#update-vote",
      linkLabel: "Ver cómo funciona la votación",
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
      title: "Vote pour la prochaine mise à jour",
      body: "Dans la carte « Triple mise à jour de fin d’année » de l’accueil, votez pour la fonction à ouvrir en premier : Chiromancie par choix, Calendrier des jours fastes ou Lecture du visage par IA. Un vote par personne, enregistré uniquement sur cet appareil.",
      href: "/guide#update-vote",
      linkLabel: "Voir comment fonctionne le vote",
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
      title: "Abstimmung zum nächsten Update",
      body: "In der Karte „Jahresend-Dreifach-Update“ auf dem Startbildschirm stimmst du ab, welche Funktion zuerst öffnet: Wahl-Handlesekunst, Kalender der günstigen Tage oder KI-Gesichtsdeutung. Eine Stimme pro Person, nur auf diesem Gerät gespeichert.",
      href: "/guide#update-vote",
      linkLabel: "So funktioniert die Abstimmung",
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
      title: "Votação da próxima atualização",
      body: "No cartão “Atualização tripla de fim de ano” da tela inicial, vote no recurso que deve abrir primeiro: Quiromancia por escolhas, Calendário de dias auspiciosos ou Leitura de rosto com IA. Um voto por pessoa, salvo apenas neste aparelho.",
      href: "/guide#update-vote",
      linkLabel: "Ver como funciona a votação",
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
      title: "अगले अपडेट के लिए वोट",
      body: "होम के “साल के अंत का त्रिगुण अपडेट” में चुनें कि कौन-सी सुविधा पहले खुले: विकल्प-आधारित हस्तरेखा, शुभ दिन कैलेंडर या AI मुख-दर्शन। प्रति व्यक्ति एक वोट, केवल इसी डिवाइस में सहेजा जाता है।",
      href: "/guide#update-vote",
      linkLabel: "अपडेट वोट के बारे में देखें",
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
      title: "Bình chọn cập nhật tiếp theo",
      body: "Trong thẻ “Cập nhật ba đòn cuối năm” trên trang chủ, bình chọn tính năng mở trước: Xem chỉ tay theo lựa chọn, Lịch ngày lành hoặc Đọc tướng mặt bằng AI. Mỗi người một phiếu, chỉ lưu trên thiết bị này.",
      href: "/guide#update-vote",
      linkLabel: "Xem cách bình chọn cập nhật",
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
      title: "โหวตอัปเดตถัดไป",
      body: "ในการ์ด “อัปเดตสามจังหวะสิ้นปี” บนหน้าแรก โหวตฟีเจอร์ที่จะเปิดก่อน: ดูมือแบบเลือกตอบ ปฏิทินวันมงคล หรือดูหน้าด้วย AI คนละหนึ่งครั้ง เก็บในอุปกรณ์นี้เท่านั้น",
      href: "/guide#update-vote",
      linkLabel: "ดูวิธีโหวตอัปเดต",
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
      title: "Voting pembaruan berikutnya",
      body: "Di kartu “Pembaruan Tiga Serangkai Akhir Tahun” pada layar utama, pilih fitur yang dibuka lebih dulu: Ramalan Telapak Tangan pilihan, Kalender Hari Baik, atau Baca Wajah AI. Satu suara per orang, disimpan di perangkat ini saja.",
      href: "/guide#update-vote",
      linkLabel: "Lihat cara voting pembaruan",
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
      title: "Botohan sa susunod na update",
      body: "Sa card na “Year-End Triple Update” sa home, bomoto kung anong feature ang buksan muna: Pick-based Palm Reading, Auspicious Day Calendar o AI Face Reading. Isang boto bawat tao, nakaimbak lang sa device na ito.",
      href: "/guide#update-vote",
      linkLabel: "Tingnan ang botohan sa update",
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
      title: "Sonraki güncelleme oylaması",
      body: "Ana ekrandaki “Yıl Sonu Üçlü Güncelleme” kartında hangi özelliğin önce açılacağına oy verin: Seçmeli el falı, Uğurlu gün takvimi veya Yapay zekâ yüz okuma. Kişi başı bir oy, yalnızca bu cihazda saklanır.",
      href: "/guide#update-vote",
      linkLabel: "Güncelleme oylaması nasıl işler",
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
      title: "التصويت على التحديث التالي",
      body: "في بطاقة «التحديث الثلاثي لنهاية السنة» بالصفحة الرئيسية صوّت لأي ميزة تُفتح أولًا: قراءة الكف الاختيارية أو تقويم الأيام الميمونة أو قراءة الوجه بالذكاء الاصطناعي. صوت واحد لكل شخص يُحفظ على هذا الجهاز فقط.",
      href: "/guide#update-vote",
      linkLabel: "طريقة التصويت على التحديث",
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
      title: "পরবর্তী আপডেট ভোট",
      body: "হোমের “বছরশেষের তিন ধাপ আপডেট”-এ কোন বৈশিষ্ট্য আগে খুলবে ভোট দিন: বাছাইভিত্তিক হস্তরেখা, শুভ দিনের পঞ্জিকা বা AI মুখদর্শন। জনপ্রতি এক ভোট, কেবল এই ডিভাইসে থাকে।",
      href: "/guide#update-vote",
      linkLabel: "আপডেট ভোটের নিয়ম দেখুন",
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
      title: "Голосование за следующее обновление",
      body: "В карточке «Тройное обновление конца года» на главном экране проголосуйте, какую функцию открыть первой: Хиромантия по выбору, Календарь благоприятных дней или ИИ-чтение лица. Один голос на человека, хранится только на этом устройстве.",
      href: "/guide#update-vote",
      linkLabel: "Как работает голосование",
    },
  ],
}
