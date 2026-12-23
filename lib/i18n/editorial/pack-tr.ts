import type {
  GuideEditorialContent,
  HomeEditorialContent,
  TarotGuideEditorialContent,
} from './types'

/** Turkish (tr) — home / guide / tarot-guide editorial text (compact). */
export const homeTr: HomeEditorialContent = {
  about: {
    heading: 'Destiny & Tarot nasıl bir hizmettir?',
    paragraphs: [
      'Destiny & Tarot; doğu saju yorumunu, günün falını, tarot okumalarını, iki kişinin uyumunu ve MBTI analizini doğum tarihinize dayanarak tek ekranda birleştirir.',
      'Sadece ad ve doğum tarihi girin; uygulama dört sütunu ve beş elementin dengesini gösterir, günü genel, para, kariyer, aşk, ilişkiler ve sağlık olarak ayırır. Tüm sonuçlar geleneksel yöntemlere dayanan rehber içeriktir.',
    ],
  },
  howTo: {
    heading: 'Nasıl kullanılır',
    intro: 'Kategoriyi seçin, ardından bilgileri girin veya ekranın istediği öğeleri seçin.',
    steps: [
      { title: 'Kategori seçin', body: "Ekranın üstündeki kategorilerden Burç (Big 3) × Beş Element, Doğu saju, günün falı, uyum, tarot, MBTI veya rüya sözlüğünü seçin. İlk ziyarette günün falı seçili gelir." },
      { title: 'Temel bilgileri girin', body: 'Ad ve doğum tarihini girin. Miladi ya da hicri seçin, saat biliniyorsa ekleyin.' },
      { title: 'Analiz edin ve okuyun', body: 'Analiz düğmesine basın. Kaydedilen profiller bir sonraki ziyaret için kalır.' },
      {
        title: "Tarot kartı çekin",
        body: "Tarotta önce aşk, para, kariyer veya sağlık konusunu, ardından bir, üç veya beş kartlık seçimi belirleyin. Tek satırlık derdinizi yazın ve ters kart ayarını açın; kartları 78 kart arasından kendiniz seçin.",
      },
      {
        title: "Uyum ve MBTI",
        body: "Uyum için iki kayıtlı profili seçin ya da iki kişinin bilgilerini girin. MBTI’da 12 soruyu yanıtlayınca tip ve yorum gelir.",
      },
    ],
    note: 'Sonuçlar rehber niteliğindedir ve gerçek durumdan farklı olabilir.',
  },
  features: {
    heading: 'Her özellik ne gösterir',
    intro: "Burç (Big 3) × Beş Element, Doğu saju, günün falı, uyum ve tarottan MBTI, rüya sözlüğü ve haftalık şanslı sayılara kadar tüm ana özellikleri bir bakışta görün.",
    items: [
      { icon: '🌙', title: 'Saju', summary: 'Doğum tarihinden kişilik, para, kariyer ve aşk okur.', detail: 'Dört sütunu ve beş elementin dağılımını gösterir.', href: '/guide', linkLabel: 'Saju rehberini oku' },
      { icon: '☀️', title: 'Günün falı', summary: 'Günün falını ve günün akışını okur.', detail: 'Genel, para, kariyer, aşk, ilişkiler ve sağlık olarak ayırır; şanslı renk ve sayı verir.', href: '/guide', linkLabel: 'Günün falı nasıl kullanılır' },
      { icon: '🔮', title: 'Tarot', summary: 'Kart seçip anlamını okuyun.', detail: "Aşk, para, kariyer veya sağlık konusunu seçin, ardından 78 kart arasından bir, üç veya beş kartı kendiniz seçerek okumayı görün. Tek satırlık dert ve ters kart ayarı da desteklenir.", href: '/tarot-guide', linkLabel: 'Tarot rehberine bak' },
      { icon: '💞', title: 'Uyum', summary: 'İki doğum tarihini karşılaştırır.', detail: 'Aşk, bağ ve güveni tek tek inceler.', href: '/guide', linkLabel: 'Uyum rehberi' },
      { icon: '🧩', title: 'MBTI', summary: '12 soruda kişilik tipi.', detail: 'Güçlü yönler, zayıf yönler, aşk tarzı ve kariyer uyumu içerir.', href: '/guide', linkLabel: 'MBTI rehberi' },
      {
        icon: "🌌",
        title: "Burç (Big 3) × Beş Element",
        summary: "Güneş, Ay ve Yükselen’in beş elementle çapraz okuması.",
        detail: "Batı’nın Big 3 burcunu ve Doğu’nun beş elementini 20 kombinasyonda görün, kart olarak kaydedin ve bir arkadaşla uyumu karşılaştırın.",
        href: "/zodiac-guide",
        linkLabel: "Burç rehberini aç",
      },
      {
        icon: "💭",
        title: "Rüya sözlüğü",
        summary: "Hayvana, paraya, doğaya, kişiye, duruma ve yere göre semboller ile iyi/kötü işaretler.",
        detail: "156 rüya girişini anahtar kelime arama ve tema filtresiyle bulun, günün rüya falına ücretsiz bakın.",
        href: "/dreams",
        linkLabel: "Rüya sözlüğünü aç",
      },
      {
        icon: "🎰",
        title: "Haftanın şanslı numaraları",
        summary: "3D çekiliş makinesinden çıkan bu haftanın şanslı numaraları.",
        detail: "Kore Lotto 6/45, Emeklilik Piyangosu 720+, ABD Powerball veya Mega Millions’tan birini seçip ücretsiz numara çekin; son 10 çekiliş yalnızca bu cihazda saklanır. İkramiye garanti edilmez.",
        href: "/guide#lucky-numbers",
        linkLabel: "Şanslı sayılar nasıl kullanılır",
      },
    ],
  },
  faq: {
    heading: 'Sık sorulan sorular',
    intro: 'Yeni kullanıcıların sık sorduğu sorular.',
    items: [
      { question: 'Kayıt olmam gerekiyor mu?', answer: 'Hayır. Hemen başlayabilirsiniz; profil bu cihazda saklanır.' },
      { question: 'Doğum saatimi bilmem gerekiyor mu?', answer: 'Gerekmez. Saat sütunu olmadan hesaplamak için “Bilinmiyor” seçin.' },
      { question: 'Tarot ücretli mi?', answer: 'Ücretsiz okuma vardır; bazı derin özellikler puan kullanır.' },
      { question: 'Sonuçlar kesin mi?', answer: 'Hayır. Yalnızca rehberdir; olayların garantisi değildir.' },
    ],
  },
  related: {
    heading: 'Okunması iyi olan rehberler',
    items: [
      { href: '/guide', title: 'Saju ve fal rehberi', description: 'Dört sütun ve beş element nasıl okunur.' },
      { href: '/tarot-guide', title: 'Tarot rehberi', description: '22 Büyük Arkana ve dört takımın anlamı.' },
      { href: '/announcements', title: 'Duyurular', description: 'Uygulamanın son güncellemeleri.' },
    ],
  },
  footer: {
    disclaimer: 'Tüm sonuçlar eğlence ve bilgi amaçlı rehberdir.',
    copyright: '© 2026 Fortune & Tarot Services.',
  },
}

export const guideTr: GuideEditorialContent = {
  nav: { backHome: 'Ana sayfaya dön', pageTitle: 'Saju ve fal rehberi' },
  hero: { title: 'Saju ve fal nasıl okunur', intro: 'Dört sütun, beş element ve sonuç okuma üzerine kısa rehber.' },
  toc: {
    heading: 'İçindekiler',
    ariaLabel: 'Rehber içindekiler',
    items: [
      { href: '#saju', label: 'Saju nedir' },
      { href: '#elements', label: 'Beş element' },
      { href: '#result', label: 'Sonuç nasıl okunur' },
    ],
  },
  pillars: [
    { name: 'Yıl sütunu', meaning: 'Atalar ve çocukluk', body: 'Büyüdüğünüz çevreyi ve aile mirasını gösterir.' },
    { name: 'Ay sütunu', meaning: 'Ebeveyn ve toplum', body: 'Ebeveynle ilişkiyi ve toplumdaki konumu gösterir.' },
    { name: 'Gün sütunu', meaning: 'Gerçek benlik', body: 'En önemli sütundur; kişiliğin temeli buradadır.' },
    { name: 'Saat sütunu', meaning: 'Çocuklar ve ileri yaş', body: 'Hayatın son dönemini ve çocukları gösterir.' },
  ],
  fiveElements: {
    caption: 'Beş element ve doğaları',
    headers: ['Element', 'Doğa', 'Renk', 'Sayı', 'Yön'],
    rows: [
      { name: 'Ahşap', nature: 'Büyüme', color: 'Yeşil', numbers: '3, 8', direction: 'Doğu' },
      { name: 'Ateş', nature: 'Tutuşma', color: 'Kırmızı', numbers: '2, 7', direction: 'Güney' },
      { name: 'Toprak', nature: 'İstikrar', color: 'Sarı', numbers: '5, 0', direction: 'Merkez' },
      { name: 'Metal', nature: 'Karar', color: 'Beyaz', numbers: '4, 9', direction: 'Batı' },
      { name: 'Su', nature: 'Bilgelik', color: 'Mavi', numbers: '1, 6', direction: 'Kuzey' },
    ],
  },
  chapters: {
    whatIsSaju: {
      heading: 'Saju nedir',
      paragraphs: [
        'Saju, doğum yılı, ayı, günü ve saatini dört sütun olarak kullanarak kaderi okuma yöntemidir.',
        'Bir kehanet değil, kendi güçlü ve zayıf yönlerinize bakma rehberidir.',
      ],
    },
    stemsBranches: {
      heading: 'On gövde ve on iki dal',
      paragraphs: [
        'On gövde enerjinin niteliğini, on iki dal mevsim ve yönü anlatır.',
        'Birlikte 60 kombinasyon oluşturur ve her yıl ile güne farklı bir ton verir.',
      ],
    },
    fiveElements: {
      heading: 'Beş element okuması',
      paragraphs: ['Bir element fazlaysa o özellik güçlenir; eksikse denge aranır.'],
      note: 'Amaç denge, mükemmellik değil.',
    },
    readResult: {
      heading: 'Sonuç nasıl okunur',
      intro: 'Sonucu sırayla inceleyin.',
      steps: [
        { title: 'Gün sütununa bakın', body: 'Temel kişilik buradadır.' },
        { title: 'Element dengesine bakın', body: 'Fazla ve eksik olanı fark edin.' },
        { title: 'Kategoriyi okuyun', body: 'Para, kariyer, aşk ve sağlığı karşılaştırın.' },
      ],
    },
    dailyFortune: {
      heading: 'Günün falı',
      paragraphs: ['Günün falı günün akışını altı alanda gösterir.', 'Kesin kehanet değil, hatırlatma olarak kullanın.'],
    },
    compatibility: {
      heading: 'Uyum',
      paragraphs: ['İki doğum tarihini karşılaştırarak mizaç ve bağı inceler.', 'Puanlardan çok iletişim önemlidir.'],
    },
    inputTips: {
      heading: 'Veri girişi ipuçları',
      tips: ['Gerçek doğum tarihini kullanın.', 'Ailede kullanılan takvimi seçin.', 'Saati biliyorsanız girin.'],
    },
    misconceptions: {
      heading: 'Yaygın yanlış anlamalar',
      items: [
        { question: 'Saju kesin mi?', answer: 'Hayır. Rehberdir, garanti değildir.' },
        { question: 'Bir element eksikse kötü mü?', answer: 'Hayır. Yaygındır ve dengelenebilir.' },
      ],
    },
  },
  related: {
    heading: 'İlgili rehberler',
    items: [
      { href: '/tarot-guide', title: 'Tarot rehberi', description: 'Kartların anlamları.' },
      { href: '/', title: 'Okumaya başla', description: 'Ana sayfaya dön ve başla.' },
    ],
  },
  footerNote: 'Bu rehber geleneksel okuma yöntemini anlamak içindir.',
}

export const tarotTr: TarotGuideEditorialContent = {
  nav: { backHome: 'Ana sayfaya dön', pageTitle: 'Tarot rehberi' },
  hero: { title: '78 tarot kartı rehberi', intro: '22 Büyük Arkana ve dört takımın kısa açıklaması.' },
  toc: {
    heading: 'İçindekiler',
    ariaLabel: 'Tarot rehberi içindekiler',
    items: [
      { href: '#major', label: 'Büyük Arkana' },
      { href: '#suits', label: 'Dört takım' },
      { href: '#three', label: 'Üç kart' },
    ],
  },
  majorArcana: [
    { number: 0, name: 'Deli', keyword: 'Başlangıç' },
    { number: 1, name: 'Büyücü', keyword: 'Yetenek' },
    { number: 2, name: 'Baş Rahibe', keyword: 'Sezgi' },
    { number: 3, name: 'İmparatoriçe', keyword: 'Bereket' },
    { number: 4, name: 'İmparator', keyword: 'Düzen' },
    { number: 5, name: 'Baş Rahip', keyword: 'Gelenek' },
    { number: 6, name: 'Aşıklar', keyword: 'Seçim' },
    { number: 7, name: 'Savaş Arabası', keyword: 'İlerleme' },
    { number: 8, name: 'Güç', keyword: 'Cesaret' },
    { number: 9, name: 'Ermiş', keyword: 'İçe dönüş' },
    { number: 10, name: 'Kader Çarkı', keyword: 'Değişim' },
    { number: 11, name: 'Adalet', keyword: 'Denge' },
    { number: 12, name: 'Asılmış Adam', keyword: 'Bekleme' },
    { number: 13, name: 'Ölüm', keyword: 'Kapanış' },
    { number: 14, name: 'Denge', keyword: 'Ölçü' },
    { number: 15, name: 'Şeytan', keyword: 'Bağlılık' },
    { number: 16, name: 'Kule', keyword: 'Yıkım' },
    { number: 17, name: 'Yıldız', keyword: 'Umut' },
    { number: 18, name: 'Ay', keyword: 'Belirsizlik' },
    { number: 19, name: 'Güneş', keyword: 'Aydınlık' },
    { number: 20, name: 'Mahkeme', keyword: 'Uyanış' },
    { number: 21, name: 'Dünya', keyword: 'Tamamlanma' },
  ],
  suits: [
    { name: 'Kupa', theme: 'Duygular', body: 'Aşk ve ilişkiler hakkında.' },
    { name: 'Kılıç', theme: 'Zihin', body: 'Düşünce ve iletişim hakkında.' },
    { name: 'Değnek', theme: 'Eylem', body: 'İş ve enerji hakkında.' },
    { name: 'Sikke', theme: 'Para', body: 'Maddi yaşam hakkında.' },
  ],
  chapters: {
    whatIsTarot: {
      heading: 'Tarot nedir',
      paragraphs: ['Tarot, duruma bakmak için kullanılan 78 kartlık bir settir.', 'Kehanet değil, bugünün aynasıdır.'],
    },
    majorArcana: {
      heading: 'Büyük Arkana',
      intro: 'Hayatın büyük dönemlerini anlatan 22 kart.',
      note: 'Kartın anlamı kadar hissettiğinize de dikkat edin.',
    },
    minorArcana: {
      heading: 'Küçük Arkana',
      paragraphs: ['Her biri 14 kartlık dört takım — As’tan Kral’a.'],
      numbersParagraph: 'Sayı aşamayı gösterir: As başlangıç, on tamamlanma.',
    },
    threeCard: {
      heading: 'Üç kart',
      intro: 'Geçmiş, şimdi ve gelecek.',
      labels: { past: 'Geçmiş', present: 'Şimdi', future: 'Gelecek' },
      meanings: { past: 'Sizi şekillendiren', present: 'Şu an olan', future: 'Nereye gittiği' },
      example: 'Örnek: geçmişte Yetenek, şimdi Adalet, gelecekte Yıldız — adil bir karardan sonra umut var.',
    },
    goodQuestions: {
      heading: 'İyi sorular',
      intro: 'Soru netse cevap daha yararlı olur.',
      items: ['Şu an neye dikkat etmeliyim?', 'Bu ilişkiye ne yardımcı olur?', 'Sıradaki adım ne?'],
    },
    howToDraw: {
      heading: 'Nasıl çekilir',
      paragraphs: ['Önce sakinleşin, soruyu düşünün ve acele etmeden kart seçin.'],
    },
    attitude: {
      heading: 'Doğru tutum',
      paragraphs: ['Tarotu içe bakış için kullanın ve kararı kendiniz verin.'],
    },
  },
  related: {
    heading: 'İlgili rehberler',
    items: [
      { href: '/guide', title: 'Saju rehberi', description: 'Dört sütun ve beş element.' },
      { href: '/', title: 'Kart çek', description: 'Ana sayfaya dön.' },
    ],
  },
  footerNote: 'Bu rehber tarotu bir içe bakış aracı olarak anlamak içindir.',
}
