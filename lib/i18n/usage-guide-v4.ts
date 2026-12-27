/**
 * 이용방법 모달 — v4.0 프리미엄 5종 개별 안내 (17개국어).
 *
 * 손금 분석 · AI 관상 · 길일 캘린더 · 전생 리포트 · 2027 맞춤 행운 부적.
 * Pi 본진 v4.0 기준의 실제 동작(손금: 사진을 고르면 기기 안에서 바로 분석해 풀이,
 * 0원 온디바이스 ONNX · 손금·AI 관상·길일 캘린더 무료 · 전생 리포트 10P ·
 * 2027 맞춤 행운 부적은 Pi Browser Pi 결제(5·10 Pi) 또는 웹 포인트 50P·100P)과 일치하게 적는다.
 */

export type UsageGuideV4Key = 'palm' | 'face' | 'calendar' | 'pastlife' | 'talisman'

export interface UsageGuideV4Item {
  icon: string
  label: string
  desc: string
}

type LangCopy = Record<UsageGuideV4Key, { label: string; desc: string }>

export const V4_GUIDE_ICONS: Record<UsageGuideV4Key, string> = {
  palm: '✋',
  face: '👤',
  calendar: '📅',
  pastlife: '🌠',
  talisman: '🧧',
}

export const V4_GUIDE_ORDER: UsageGuideV4Key[] = ['palm', 'face', 'calendar', 'pastlife', 'talisman']

const COPY: Record<string, LangCopy> = {
  ko: {
    palm: {
      label: '손금 분석',
      desc: '사진을 찍거나 앨범에서 고르면 기기 안에서 바로 분석해 손형·손가락 비율·엄지 각도와 생명선·감정선·두뇌선을 풀이해 보여 드립니다. 사진은 서버로 보내지 않고 원본을 저장하지 않습니다(무료).',
    },
    face: {
      label: 'AI 관상',
      desc: '카메라 가이드에 맞춰 얼굴을 촬영하거나 얼굴형·눈매·코·입·턱선을 직접 골라 얼굴형과 오행상(목·화·토·금·수)을 봅니다. 사진은 기기 안에서만 분석합니다(무료).',
    },
    calendar: {
      label: '길일 캘린더',
      desc: '내 사주를 반영해 계약·이사·개업·결혼·여행에 좋은 날을 점수와 이유로 알려 줍니다(무료).',
    },
    pastlife: {
      label: '전생 리포트',
      desc: '생년월일로 24종 전생 아르카나 중 나의 전생 유형을 찾아 이야기와 2027 조언을 보여 줍니다(10P).',
    },
    talisman: {
      label: '2027 맞춤 행운 부적',
      desc: '내 사주에 맞는 2027 행운 부적 12종 중 하나를 골라 1080×1920 원본 이미지로 받습니다(Pi Browser Pi 결제 5·10 Pi · 웹 50P·100P).',
    },
  },
  en: {
    palm: {
      label: 'Palm Reading',
      desc: 'Take a photo or choose one from your album, and it is analysed right on your device to read your hand shape, finger ratio, thumb angle and the life, heart and head lines. Photos are never sent to a server and the original is not stored (free).',
    },
    face: {
      label: 'AI Face Reading',
      desc: 'Follow the camera guide to take a photo, or choose face shape, eyes, nose, mouth and jaw yourself to see your face type and five elements (wood, fire, earth, metal, water). Photos are analysed on your device only (free).',
    },
    calendar: {
      label: 'Auspicious Day Calendar',
      desc: 'Based on your saju, see the best days for contracts, moving, opening a business, weddings and travel, with scores and reasons (free).',
    },
    pastlife: {
      label: 'Past Life Report',
      desc: 'Find your past-life type among 24 arcana from your birth date, with its story and 2027 advice (10P).',
    },
    talisman: {
      label: '2027 Personalized Lucky Talisman',
      desc: 'Pick one of 12 2027 lucky talismans matched to your saju and get the 1080×1920 original image (Pi payment in Pi Browser 5·10 Pi · 50P / 100P on the web).',
    },
  },
  ja: {
    palm: {
      label: '手相占い',
      desc: '写真を撮るかアルバムから選ぶと、端末内ですぐに分析し、手の形・指の比率・親指の角度と生命線・感情線・頭脳線を占って表示します。写真はサーバーに送らず、元の写真も保存しません（無料）。',
    },
    face: {
      label: 'AI観相',
      desc: 'カメラのガイドに合わせて顔を撮影するか、顔型・目つき・鼻・口・あごの線を自分で選んで、顔型と五行相（木・火・土・金・水）を読みます。写真は端末内だけで分析します（無料）。',
    },
    calendar: {
      label: '吉日カレンダー',
      desc: '自分の命式を反映して、契約・引っ越し・開業・結婚・旅行に良い日を点数と理由で教えます（無料）。',
    },
    pastlife: {
      label: '前世レポート',
      desc: '生年月日から24種の前世アルカナの中からあなたの前世タイプを見つけ、物語と2027年の助言を表示します（10P）。',
    },
    talisman: {
      label: '2027年専用開運お守り',
      desc: '自分の命式に合う2027年開運お守り12種から選び、1080×1920の原本画像で受け取れます（Pi BrowserはPi決済 5・10 Pi · Webは50P・100P）。',
    },
  },
  zh: {
    palm: {
      label: '手相解读',
      desc: '用相机拍照或从相册选择照片后，会在本机立即分析手型、手指比例、拇指角度与生命线、感情线、智慧线并给出解读。照片不会发送到服务器，也不保存原图（免费）。',
    },
    face: {
      label: 'AI面相',
      desc: '按相机引导拍摄脸部，或自行选择脸型、眼神、鼻、口、下颌线，查看脸型与五行相（木·火·土·金·水）。照片只在本机分析（免费）。',
    },
    calendar: {
      label: '吉日日历',
      desc: '结合你的八字，以分数和理由推荐适合合同、搬家、开业、结婚、旅行的吉日（免费）。',
    },
    pastlife: {
      label: '前世报告',
      desc: '按出生日期在24种前世原型中找出你的前世类型，并展示故事与2027年建议（10P）。',
    },
    talisman: {
      label: '2027专属开运符',
      desc: '从适合你八字的2027开运符12款中选一款，领取1080×1920原图（Pi Browser Pi 支付 5·10 Pi · 网页 50P / 100P）。',
    },
  },
  es: {
    palm: {
      label: 'Lectura de la mano',
      desc: 'Haz una foto o elígela del álbum y se analiza al instante en tu dispositivo para leer la forma de la mano, la proporción de los dedos, el ángulo del pulgar y las líneas de la vida, el corazón y la cabeza. Las fotos no se envían a ningún servidor ni se guarda el original (gratis).',
    },
    face: {
      label: 'Lectura de rostro con IA',
      desc: 'Sigue la guía de la cámara para fotografiar tu rostro o elige forma del rostro, mirada, nariz, boca y mandíbula para ver tu tipo de rostro y tu elemento (madera, fuego, tierra, metal, agua). Las fotos se analizan solo en tu dispositivo (gratis).',
    },
    calendar: {
      label: 'Calendario de días auspiciosos',
      desc: 'Con tu saju, muestra los mejores días para contratos, mudanzas, apertura de negocio, bodas y viajes, con puntuación y motivo (gratis).',
    },
    pastlife: {
      label: 'Informe de vidas pasadas',
      desc: 'Encuentra tu tipo de vida pasada entre 24 arcanos según tu fecha de nacimiento, con su historia y consejo para 2027 (10P).',
    },
    talisman: {
      label: 'Talismán de suerte 2027',
      desc: 'Elige uno de los 12 talismanes de suerte 2027 adaptados a tu saju y recibe la imagen original de 1080×1920 (pago con Pi en Pi Browser 5·10 Pi · 50P / 100P en la web).',
    },
  },
  fr: {
    palm: {
      label: 'Lecture de la main',
      desc: 'Prenez une photo ou choisissez-en une dans l’album : elle est analysée immédiatement sur votre appareil pour lire la forme de la main, la proportion des doigts, l’angle du pouce et les lignes de vie, de cœur et de tête. Les photos ne sont jamais envoyées à un serveur et l’original n’est pas conservé (gratuit).',
    },
    face: {
      label: 'Lecture du visage par IA',
      desc: 'Suivez le guide de la caméra pour photographier votre visage ou choisissez la forme du visage, le regard, le nez, la bouche et la mâchoire pour découvrir votre type et votre élément (bois, feu, terre, métal, eau). Les photos sont analysées uniquement sur l’appareil (gratuit).',
    },
    calendar: {
      label: 'Calendrier des jours fastes',
      desc: 'Selon votre saju, découvrez les meilleurs jours pour un contrat, un déménagement, une ouverture, un mariage ou un voyage, avec note et raison (gratuit).',
    },
    pastlife: {
      label: 'Rapport de vie antérieure',
      desc: 'Trouvez votre type de vie antérieure parmi 24 arcanes d’après votre date de naissance, avec son récit et un conseil 2027 (10P).',
    },
    talisman: {
      label: 'Talisman de chance 2027',
      desc: 'Choisissez l’un des 12 talismans de chance 2027 adaptés à votre saju et recevez l’image originale en 1080×1920 (paiement Pi dans Pi Browser 5·10 Pi · 50P / 100P sur le web).',
    },
  },
  de: {
    palm: {
      label: 'Handlesen',
      desc: 'Nimm ein Foto auf oder wähle eines aus der Galerie: Es wird sofort auf dem Gerät ausgewertet und zeigt Handform, Fingerverhältnis, Daumenwinkel sowie Lebens-, Herz- und Kopflinie. Fotos werden nie an einen Server gesendet und das Original nicht gespeichert (kostenlos).',
    },
    face: {
      label: 'KI-Gesichtslesen',
      desc: 'Folge der Kamera-Maske oder wähle Gesichtsform, Augen, Nase, Mund und Kinnlinie selbst, um Gesichtstyp und Element (Holz, Feuer, Erde, Metall, Wasser) zu sehen. Fotos werden nur auf dem Gerät ausgewertet (kostenlos).',
    },
    calendar: {
      label: 'Kalender der günstigen Tage',
      desc: 'Bewertet nach deinem Saju die besten Tage für Verträge, Umzüge, Geschäftseröffnung, Hochzeit und Reisen mit Punkten und Begründung (kostenlos).',
    },
    pastlife: {
      label: 'Bericht aus dem früheren Leben',
      desc: 'Finde aus deinem Geburtsdatum deinen Typ unter 24 Arkanen des früheren Lebens mit Geschichte und Ratschlag für 2027 (10P).',
    },
    talisman: {
      label: 'Glücks-Talisman 2027',
      desc: 'Wähle eines von 12 Glücks-Talismanen 2027 passend zu deinem Saju und erhalte das Originalbild in 1080×1920 (Pi-Zahlung im Pi Browser 5·10 Pi · 50P / 100P im Web).',
    },
  },
  pt: {
    palm: {
      label: 'Leitura da mão',
      desc: 'Tire uma foto ou escolha uma do álbum e ela é analisada na hora no seu aparelho para ler o formato da mão, a proporção dos dedos, o ângulo do polegar e as linhas da vida, do coração e da cabeça. As fotos nunca são enviadas a um servidor e o original não é guardado (grátis).',
    },
    face: {
      label: 'Leitura facial com IA',
      desc: 'Siga a guia da câmera para fotografar o rosto ou escolha o formato do rosto, o olhar, o nariz, a boca e o maxilar para ver seu tipo de rosto e elemento (madeira, fogo, terra, metal, água). As fotos são analisadas apenas no aparelho (grátis).',
    },
    calendar: {
      label: 'Calendário de dias auspiciosos',
      desc: 'Com base no seu saju, veja os melhores dias para contratos, mudança, abertura de negócio, casamento e viagem, com nota e motivo (grátis).',
    },
    pastlife: {
      label: 'Relatório de vida passada',
      desc: 'Encontre seu tipo de vida passada entre 24 arcanos pela data de nascimento, com a história e o conselho para 2027 (10P).',
    },
    talisman: {
      label: 'Talismã da sorte 2027',
      desc: 'Escolha um dos 12 talismãs da sorte 2027 conforme seu saju e receba a imagem original em 1080×1920 (pagamento em Pi no Pi Browser 5·10 Pi · 50P / 100P na web).',
    },
  },
  hi: {
    palm: {
      label: 'हस्तरेखा पाठ',
      desc: 'फोटो खींचें या एल्बम से चुनें, और वह डिवाइस में ही तुरंत विश्लेषित होकर हाथ का आकार, उंगलियों का अनुपात, अंगूठे का कोण और जीवन रेखा, हृदय रेखा व मस्तिष्क रेखा का पाठ दिखाती है। फोटो सर्वर पर नहीं भेजी जाती और मूल फोटो सहेजी नहीं जाती (मुफ़्त)।',
    },
    face: {
      label: 'AI फेस रीडिंग',
      desc: 'कैमरा गाइड के साथ चेहरा खींचें या चेहरे की बनावट, नेत्र, नाक, मुँह और जबड़ा खुद चुनें और चेहरा व पंच तत्व (काष्ठ, अग्नि, पृथ्वी, धातु, जल) देखें। फोटो केवल डिवाइस में ही विश्लेषित होती है (मुफ़्त)।',
    },
    calendar: {
      label: 'शुभ दिन कैलेंडर',
      desc: 'आपके साजू के अनुसार अनुबंध, घर बदलने, व्यवसाय शुरू करने, विवाह और यात्रा के लिए अच्छे दिनों को अंक और कारण के साथ दिखाता है (मुफ़्त)।',
    },
    pastlife: {
      label: 'पिछले जन्म की रिपोर्ट',
      desc: 'जन्मतिथि से 24 पिछले जन्म आर्काना में आपका प्रकार ढूँढ़कर कहानी और 2027 की सलाह दिखाता है (10P)।',
    },
    talisman: {
      label: '2027 भाग्य ताबीज़',
      desc: 'अपने साजू के अनुसार 2027 भाग्य ताबीज़ 12 में से एक चुनें और 1080×1920 मूल चित्र पाएँ (Pi Browser में Pi भुगतान 5·10 Pi · वेब पर 50P / 100P)।',
    },
  },
  vi: {
    palm: {
      label: 'Xem chỉ tay',
      desc: 'Chụp ảnh hoặc chọn ảnh từ thư viện, ảnh được phân tích ngay trên thiết bị để xem dáng tay, tỉ lệ ngón, góc ngón cái và ba đường sinh mệnh, tình cảm, trí tuệ. Ảnh không gửi lên máy chủ và không lưu ảnh gốc (miễn phí).',
    },
    face: {
      label: 'AI Tướng Số',
      desc: 'Chụp mặt theo khung hướng dẫn hoặc tự chọn dáng mặt, ánh mắt, mũi, miệng, đường hàm để xem dáng mặt và ngũ hành (mộc, hỏa, thổ, kim, thủy). Ảnh chỉ phân tích trên thiết bị (miễn phí).',
    },
    calendar: {
      label: 'Lịch ngày tốt',
      desc: 'Dựa trên saju của bạn, xem ngày tốt cho hợp đồng, chuyển nhà, khai trương, kết hôn và du lịch kèm điểm số và lý do (miễn phí).',
    },
    pastlife: {
      label: 'Báo cáo tiền kiếp',
      desc: 'Tìm kiểu tiền kiếp của bạn trong 24 ẩn chính theo ngày sinh, kèm câu chuyện và lời khuyên 2027 (10P).',
    },
    talisman: {
      label: 'Bùa may mắn 2027',
      desc: 'Chọn 1 trong 12 bùa may mắn 2027 hợp saju của bạn và nhận ảnh gốc 1080×1920 (thanh toán Pi trên Pi Browser 5·10 Pi · 50P / 100P trên web).',
    },
  },
  th: {
    palm: {
      label: 'ดูลายมือ',
      desc: 'ถ่ายรูปหรือเลือกรูปจากอัลบั้ม ระบบจะวิเคราะห์ทันทีในเครื่องเพื่อดูรูปมือ สัดส่วนนิ้ว มุมนิ้วโป้ง และเส้นชีวิต เส้นหัวใจ เส้นศีรษะ รูปไม่ถูกส่งไปเซิร์ฟเวอร์และไม่บันทึกรูปต้นฉบับ (ฟรี)',
    },
    face: {
      label: 'AI ดูโหงวเฮ้ง',
      desc: 'ถ่ายหน้าตามกรอบนำ หรือเลือกโครงหน้า ดวงตา จมูก ปาก แนวกรามเอง เพื่อดูโครงหน้าและห้าธาตุ (ไม้ ไฟ ดิน ทอง น้ำ) รูปวิเคราะห์ในเครื่องเท่านั้น (ฟรี)',
    },
    calendar: {
      label: 'ปฏิทินวันมงคล',
      desc: 'อ้างอิงซาจูของคุณ แสดงวันดีสำหรับทำสัญญา ย้ายบ้าน เปิดกิจการ แต่งงาน และเดินทาง พร้อมคะแนนและเหตุผล (ฟรี)',
    },
    pastlife: {
      label: 'รายงานชาติก่อน',
      desc: 'ค้นหาชาติก่อนของคุณจาก 24 อาร์คานาตามวันเกิด พร้อมเรื่องราวและคำแนะนำปี 2027 (10P)',
    },
    talisman: {
      label: 'เครื่องรางนำโชค 2027',
      desc: 'เลือกเครื่องรางนำโชค 2027 12 แบบที่เหมาะกับซาจูของคุณ แล้วรับภาพต้นฉบับ 1080×1920 (ชำระด้วย Pi ใน Pi Browser 5·10 Pi · 50P / 100P บนเว็บ)',
    },
  },
  id: {
    palm: {
      label: 'Baca Garis Tangan',
      desc: 'Ambil foto atau pilih dari album, lalu langsung dianalisis di perangkat untuk membaca bentuk tangan, rasio jari, sudut ibu jari, serta garis kehidupan, hati, dan kepala. Foto tidak dikirim ke server dan foto asli tidak disimpan (gratis).',
    },
    face: {
      label: 'Baca Wajah AI',
      desc: 'Ikuti panduan kamera untuk memotret wajah atau pilih sendiri bentuk wajah, mata, hidung, mulut, dan garis rahang untuk melihat bentuk wajah dan elemen (kayu, api, tanah, logam, air). Foto hanya dianalisis di perangkat (gratis).',
    },
    calendar: {
      label: 'Kalender Hari Baik',
      desc: 'Berdasarkan saju Anda, lihat hari terbaik untuk kontrak, pindah rumah, buka usaha, pernikahan, dan perjalanan lengkap dengan skor dan alasannya (gratis).',
    },
    pastlife: {
      label: 'Laporan Kehidupan Lampau',
      desc: 'Temukan tipe kehidupan lampau Anda di antara 24 arkana berdasarkan tanggal lahir, beserta kisah dan saran 2027 (10P).',
    },
    talisman: {
      label: 'Jimat Keberuntungan 2027',
      desc: 'Pilih 1 dari 12 jimat keberuntungan 2027 sesuai saju Anda dan dapatkan gambar asli 1080×1920 (pembayaran Pi di Pi Browser 5·10 Pi · 50P / 100P di web).',
    },
  },
  ar: {
    palm: {
      label: 'قراءة الكف',
      desc: 'التقط صورة أو اخترها من الألبوم، فتُحلَّل فورًا على جهازك لقراءة شكل اليد ونسبة الأصابع وزاوية الإبهام وخطوط الحياة والقلب والرأس. الصور لا تُرسَل إلى أي خادم ولا تُحفَظ الصورة الأصلية (مجانًا).',
    },
    face: {
      label: 'قراءة الوجه بالذكاء الاصطناعي',
      desc: 'اتبع إطار الكاميرا لتصوير وجهك أو اختر شكل الوجه والنظرة والأنف والفم وخط الفك بنفسك لترى شكل الوجه والعنصر (الخشب، النار، التراب، المعدن، الماء). تُحلَّل الصورة على الجهاز فقط (مجانًا).',
    },
    calendar: {
      label: 'تقويم الأيام المباركة',
      desc: 'حسب ساجوك، اعرض أفضل الأيام للعقود والانتقال وافتتاح العمل والزواج والسفر مع الدرجات والسبب (مجانًا).',
    },
    pastlife: {
      label: 'تقرير الحياة السابقة',
      desc: 'اعرف نوع حياتك السابقة من بين 24 أركانا حسب تاريخ الميلاد مع قصتها ونصيحة 2027 (10P).',
    },
    talisman: {
      label: 'تميمة الحظ الشخصية 2027',
      desc: 'اختر واحدة من 12 تميمة حظ لعام 2027 تناسب ساجوك واستلم الصورة الأصلية بدقة 1080×1920 (الدفع بـ Pi في Pi Browser 5·10 Pi · 50P / 100P على الويب).',
    },
  },
  bn: {
    palm: {
      label: 'হস্তরেখা পাঠ',
      desc: 'ছবি তুলুন বা অ্যালবাম থেকে বাছুন, ডিভাইসেই সঙ্গে সঙ্গে বিশ্লেষণ করে হাতের গঠন, আঙুলের অনুপাত, বুড়ো আঙুলের কোণ এবং জীবনরেখা, হৃদয়রেখা ও মস্তিষ্করেখার পাঠ দেখায়। ছবি সার্ভারে পাঠানো হয় না এবং মূল ছবি সংরক্ষিত হয় না (বিনামূল্যে)।',
    },
    face: {
      label: 'AI মুখাকৃতি পাঠ',
      desc: 'ক্যামেরা গাইডে মুখ ধরুন বা মুখের গঠন, চোখ, নাক, মুখ ও চোয়ালের রেখা নিজে বেছে মুখের ধরন ও পঞ্চতত্ত্ব (কাঠ, আগুন, মাটি, ধাতু, জল) দেখুন। ছবি কেবল ডিভাইসেই বিশ্লেষণ হয় (বিনামূল্যে)।',
    },
    calendar: {
      label: 'শুভ দিনের ক্যালেন্ডার',
      desc: 'আপনার সাজু অনুযায়ী চুক্তি, বাসা বদল, ব্যবসা শুরু, বিবাহ ও ভ্রমণের ভালো দিনের স্কোর ও কারণ দেখায় (বিনামূল্যে)।',
    },
    pastlife: {
      label: 'পূর্বজন্ম রিপোর্ট',
      desc: 'জন্মতারিখ থেকে ২৪ প্রকার পূর্বজন্ম আর্কানার মধ্যে আপনার ধরন খুঁজে গল্প ও ২০২৭-এর পরামর্শ দেখায় (10P)।',
    },
    talisman: {
      label: '২০২৭ ভাগ্য-তাবিজ',
      desc: 'আপনার সাজু অনুযায়ী ২০২৭ ভাগ্য-তাবিজ ১২টির একটি বেছে ১০৮০×১৯২০ মূল ছবি নিন (Pi Browser-এ Pi পেমেন্ট 5·10 Pi · ওয়েবে 50P / 100P)।',
    },
  },
  ru: {
    palm: {
      label: 'Чтение по руке',
      desc: 'Сделайте фото или выберите из галереи: оно сразу анализируется на устройстве и показывает форму руки, пропорцию пальцев, угол большого пальца, а также линии жизни, сердца и головы. Фото не отправляется на сервер, оригинал не сохраняется (бесплатно).',
    },
    face: {
      label: 'ИИ-чтение лица',
      desc: 'Снимайте лицо по рамке на камере или сами выберите форму лица, взгляд, нос, рот и линию челюсти, чтобы увидеть тип лица и стихию (дерево, огонь, земля, металл, вода). Фото обрабатывается только на устройстве (бесплатно).',
    },
    calendar: {
      label: 'Календарь благоприятных дней',
      desc: 'С учётом вашего саджу показывает лучшие дни для договоров, переезда, открытия бизнеса, свадьбы и поездок — с оценкой и объяснением (бесплатно).',
    },
    pastlife: {
      label: 'Отчёт о прошлой жизни',
      desc: 'Находит тип прошлой жизни среди 24 арканов по дате рождения с историей и советом на 2027 год (10P).',
    },
    talisman: {
      label: 'Талисман удачи 2027',
      desc: 'Выберите один из 12 талисманов удачи 2027 под ваш саджу и получите оригинал 1080×1920 за баллы (оплата Pi в Pi Browser 5·10 Pi · 50P / 100P в вебе).',
    },
  },
  tl: {
    palm: {
      label: 'Hula sa Palad',
      desc: 'Kumuha ng litrato o pumili mula sa album, at agad itong sinusuri sa device para sa hugis ng palad, proporsyon ng daliri, anggulo ng hinlalaki at mga linya ng buhay, puso at ulo. Hindi ipinapadala ang litrato sa server at hindi itinatago ang orihinal (libre).',
    },
    face: {
      label: 'AI Face Reading',
      desc: 'Sundan ang gabay ng camera para kunan ang mukha o piliin mismo ang hugis ng mukha, mata, ilong, bibig at panga para makita ang uri ng mukha at elemento (kahoy, apoy, lupa, metal, tubig). Sinusuri ang litrato sa device lamang (libre).',
    },
    calendar: {
      label: 'Kalendaryo ng Masuwerteng Araw',
      desc: 'Batay sa iyong saju, tingnan ang pinakamagagandang araw para sa kontrata, paglipat, pagbubukas ng negosyo, kasal at paglalakbay, kasama ang score at dahilan (libre).',
    },
    pastlife: {
      label: 'Ulat ng Nakaraang Buhay',
      desc: 'Hanapin ang uri ng iyong nakaraang buhay sa 24 arkana mula sa petsa ng kapanganakan, kasama ang kuwento at payo sa 2027 (10P).',
    },
    talisman: {
      label: 'Lucky Talisman 2027',
      desc: 'Piliin ang isa sa 12 lucky talisman 2027 na bagay sa iyong saju at makuha ang orihinal na larawang 1080×1920 (bayad na Pi sa Pi Browser 5·10 Pi · 50P / 100P sa web).',
    },
  },
  tr: {
    palm: {
      label: 'El Falı',
      desc: 'Fotoğraf çekin ya da galeriden seçin; cihazda hemen analiz edilip el şekli, parmak oranı, başparmak açısı ve yaşam, kalp, baş çizgileri okunur. Fotoğraf sunucuya gönderilmez ve orijinal saklanmaz (ücretsiz).',
    },
    face: {
      label: 'Yapay Zekâ Yüz Okuma',
      desc: 'Kamera rehberine göre yüz çekin ya da yüz şekli, bakış, burun, ağız ve çene çizgisini kendiniz seçin; yüz tipinizi ve beş elementi (odun, ateş, toprak, metal, su) görün. Fotoğraflar yalnızca cihazda analiz edilir (ücretsiz).',
    },
    calendar: {
      label: 'Uğurlu Gün Takvimi',
      desc: 'Sajuna göre sözleşme, taşınma, iş açılışı, düğün ve seyahat için en iyi günlere puan ve gerekçe verir (ücretsiz).',
    },
    pastlife: {
      label: 'Geçmiş Yaşam Raporu',
      desc: 'Doğum tarihinden 24 geçmiş yaşam arkanası arasında tipinizi bulur; hikâyesi ve 2027 tavsiyesiyle gösterir (10P).',
    },
    talisman: {
      label: '2027 Şans Tılsımı',
      desc: 'Sajuna göre 12 özel 2027 şans tılsımından birini seçin ve 1080×1920 orijinal görseli alın (Pi Browser\'da Pi ödemesi 5·10 Pi · web\'de 50P / 100P).',
    },
  },
}

export function getUsageGuideV4(language: string): UsageGuideV4Item[] {
  const copy = COPY[language] ?? COPY.en
  return V4_GUIDE_ORDER.map((key) => ({
    icon: V4_GUIDE_ICONS[key],
    label: copy[key].label,
    desc: copy[key].desc,
  }))
}
