import type { MBTIType, MbtiTypeProfile } from './mbti-types'

/** Turkish (tr) MBTI type profiles — 16 types. */
export const mbtiProfilesTr: Record<MBTIType, MbtiTypeProfile> = {
  INTJ: {
    title: 'Mimar',
    description:
      'Yüksek standartları olan, bağımsız ve analitik bir stratejist; verimliliğe ve mantığa değer verir. Uzun vadeli vizyon kurar ve hedefine istikrarla yürür.',
    strengths: ['Stratejik düşünme', 'Bağımsızlık', 'Kararlılık', 'Yüksek standartlar'],
    weaknesses: ['Mükemmeliyetçilik', 'Duyguları ifade etmekte zorluk', 'Aşırı eleştirel'],
    loveStyle:
      'Derin ve anlamlı ilişkiler arar, entelektüel sohbetten keyif alırsın. Sadıksın ama duygularını göstermek her zaman kolay gelmez.',
    career: ['Bilim insanı', 'Strateji danışmanı', 'Yatırım analisti', 'Yazılım geliştirici'],
  },
  INTP: {
    title: 'Mantıkçı',
    description:
      'Mantığı ve analizi seven, karmaşık problemleri çözmekten hoşlanan düşünceli bir yenilikçi.',
    strengths: ['Analitik beceri', 'Yaratıcılık', 'Nesnellik', 'Merak'],
    weaknesses: ['Kararsızlık', 'Düşük sosyallik', 'Yarım bırakma eğilimi'],
    loveStyle:
      'Entelektüel bağ senin için önemlidir; ilişkide özgürlük ister, derin tartışmayı seven partnerlerden hoşlanırsın.',
    career: ['Araştırmacı', 'Programcı', 'Filozof', 'Matematikçi'],
  },
  ENTJ: {
    title: 'Komutan',
    description:
      'Doğal bir lider; verimliliğin peşinden gider ve kurumları hedeflerine doğru yönlendirir.',
    strengths: ['Liderlik', 'Özgüven', 'Kararlılık', 'Verimlilik'],
    weaknesses: ['Baskınlık', 'Sabırsızlık', 'Duyguları göz ardı etme'],
    loveStyle:
      'İlişkide gelişim arar, hırslı partnerleri tercih edersin. Dürüst ve doğrudan iletişimi seversin.',
    career: ['CEO', 'Avukat', 'Yönetim danışmanı', 'Girişimci'],
  },
  ENTP: {
    title: 'Tartışmacı',
    description:
      'Tartışmayı ve yeni fikirleri keşfetmeyi seven yaratıcı bir meydan okuyucu.',
    strengths: ['Yaratıcılık', 'Uyum yeteneği', 'Tutku', 'Espri anlayışı'],
    weaknesses: ['Tartışmaya yatkınlık', 'Odak sorunu', 'Kurallara kayıtsızlık'],
    loveStyle:
      'Kendi görüşü olan ve canlı sohbet edebilen bir partner istersin; ilişkide alan ve yenilik sana gerekli.',
    career: ['Girişimci', 'Ürün yöneticisi', 'Pazarlama stratejisti', 'Gazeteci'],
  },
  INFJ: {
    title: 'Savunucu',
    description:
      'İnsanlara dair derin sezgisi olan, anlam arayan ve sessizce yardım eden düşünceli biri.',
    strengths: ['Empati', 'Derin kavrayış', 'İlkelerine bağlılık', 'Yazma'],
    weaknesses: ['Mükemmeliyetçilik', 'Duygusal tükenme', 'Sınır koymakta zorluk'],
    loveStyle:
      'Ruhsal bir bağ ararsın. Sevgiye sabırla bağlanırsın ama senin de şefkat görmen gerekir.',
    career: ['Danışman', 'Öğretmen', 'Yazar', 'İK uzmanı'],
  },
  INFP: {
    title: 'Arabulucu',
    description:
      'İç değerleri güçlü, idealist biri; kendinde ve dünyada anlam arar.',
    strengths: ['Yaratıcılık', 'Empati', 'Açık görüşlülük', 'Değerlere bağlılık'],
    weaknesses: ['Kararsızlık', 'Aşırı hassasiyet', 'Pratik planda zorlanma'],
    loveStyle:
      'Uzun vadeli ve sadık bir ilişki düşünürsün. Sevgiyi küçük jestler ve sözlerle gösterirsin.',
    career: ['Yazar', 'Tasarımcı', 'Psikolog', 'Kamu görevlisi'],
  },
  ENFJ: {
    title: 'Kahraman',
    description:
      'Başkalarının potansiyelini gören ve insanları bir araya getiren ilham verici bir lider.',
    strengths: ['İletişim', 'İlham verme', 'Empati', 'Yönlendirme'],
    weaknesses: ['Başkalarının ne düşündüğüne aşırı odaklanma', 'Kendini ihmal', 'Duygusal yorgunluk'],
    loveStyle:
      'Sevgiyi ilgi ve özenle gösterirsin. Duygularına karşılık veren bir partner ister.',
    career: ['Ekip lideri', 'Öğretmen', 'Eğitmen', 'İK uzmanı'],
  },
  ENFP: {
    title: 'Kampanyacı',
    description:
      'Enerjik ve hayal gücü geniş; yeni fikirler ve insan bağlantılarıyla tutuşur.',
    strengths: ['Coşku', 'Yaratıcılık', 'Uyum yeteneği', 'Sıcak iletişim'],
    weaknesses: ['Odak sorunu', 'Çabuk sıkılma', 'Kendini ihmal etme'],
    loveStyle:
      'Tüm coşkunla sever, senin neşene ve merakına eşlik edecek bir partner ararsın.',
    career: ['Pazarlama', 'İçerik üreticisi', 'Etkinlik planlamacısı', 'Danışman'],
  },
  ISTJ: {
    title: 'Lojistikçi',
    description:
      'Titiz, güvenilir, düzen ve gerçeklere değer veren biri; verdiği sözü yerine getirir.',
    strengths: ['Güvenilirlik', 'Düzen', 'Sadakat', 'Detaycılık'],
    weaknesses: ['Değişime katılık', 'Aşırı ciddiyet', 'Yeni yöntemlere zorluk'],
    loveStyle:
      'Sevgiyi istikrar ve eylemle gösterirsin. Duygularını açman zaman alır.',
    career: ['Muhasebeci', 'Kamu görevlisi', 'Operasyon yöneticisi', 'Sistem yöneticisi'],
  },
  ISFJ: {
    title: 'Koruyucu',
    description:
      'Şefkatli ve sabırlı biçimde başkalarını kollar; sessiz ama sağlam duruşludur.',
    strengths: ['Şefkat', 'Sadakat', 'Detaycılık', 'Sabır'],
    weaknesses: ['Hayır demekte zorluk', 'Aşırı alçakgönüllülük', 'Duygusal yorgunluk'],
    loveStyle:
      'Sevgiyi hizmet ve küçük ayrıntıları hatırlayarak gösterirsin. Senin de değer görmen gerekir.',
    career: ['Hemşire', 'Öğretmen', 'İdari görevli', 'Sosyal hizmet uzmanı'],
  },
  ESTJ: {
    title: 'Yönetici',
    description:
      'Pratik ve düzenli; işin doğru bitmesi için başkalarını yönlendirir.',
    strengths: ['Yönetim', 'Düzen', 'Kararlılık', 'Sorumluluk'],
    weaknesses: ['Aşırı eleştirel', 'Sabırsızlık', 'Değişime katılık'],
    loveStyle:
      'İlişkide sadık ve sorumlusun. Sevgiyi plan ve destekle gösterirsin.',
    career: ['Yönetici', 'Satış lideri', 'Operasyon sorumlusu', 'Girişimci'],
  },
  ESFJ: {
    title: 'Elçi',
    description:
      'Sıcakkanlı ve cömert; uyum ve başkalarının hâlini önemser.',
    strengths: ['Dostluk', 'İş birliği', 'Şefkat', 'Düzen'],
    weaknesses: ['Onaya bağımlılık', 'Başkalarının görüşünden çabuk etkilenme', 'Hayır demekte zorluk'],
    loveStyle:
      'Sevgiyi sıcak ve özenli biçimde gösterirsin. Duygularına karşılık veren bir partner istersin.',
    career: ['Öğretmen', 'Etkinlik planlamacısı', 'Hemşire', 'Müşteri başarı uzmanı'],
  },
  ISTP: {
    title: 'Zanaatkâr',
    description:
      'Sakin ve pratik, el becerisi güçlü; yaparak öğrenir, fazla kuraldan hoşlanmaz.',
    strengths: ['Pratik beceri', 'Soğukkanlı karar', 'Problem çözme', 'Dayanıklılık'],
    weaknesses: ['Çabuk sıkılma', 'Duyguları ifade etmekte zorluk', 'Bağlanmaktan kaçınma'],
    loveStyle:
      'Sevgiyi sessizce gösterirsin; yardım ederek ve alan bırakarak anlatırsın.',
    career: ['Teknisyen', 'Mühendis', 'Pilot', 'Tamirci'],
  },
  ISFP: {
    title: 'Kâşif',
    description:
      'Yumuşak başlı, güzelliğe düşkün ve kendi duygularına göre yaşayan biri.',
    strengths: ['Yaratıcılık', 'Empati', 'Uyum yeteneği', 'Estetik duygu'],
    weaknesses: ['Uzun vadeli planlamada zorluk', 'Aşırı hassasiyet', 'Çatışmadan kaçınma'],
    loveStyle:
      'Sessiz ve şefkatli biçimde seversin. Özgürlüğüne saygı duyan bir partner ister.',
    career: ['Tasarımcı', 'Sanatçı', 'Şef', 'Fotoğrafçı'],
  },
  ESTP: {
    title: 'Girişimci ruh',
    description:
      'Hızlı ve cesur; aksiyondan ve hemen sonuç almaktan keyif alır.',
    strengths: ['Aksiyon', 'Gerçekçi bakış', 'İkna kabiliyeti', 'Hızlı karar'],
    weaknesses: ['Sabırsızlık', 'Ani karar', 'Plan yüzeyselliği'],
    loveStyle:
      'Duyguların güçlü ve sevgiyi çabuk gösterirsin. Hareketli tempoya eşlik edecek bir partner ararsın.',
    career: ['Satış', 'Girişimci', 'Sporcu', 'Acil sağlık görevlisi'],
  },
  ESFP: {
    title: 'Eğlendirici',
    description:
      'Enerjik ve insanı seven; çevresine ışık taşır ve anı yaşar.',
    strengths: ['Enerji', 'Sosyallik', 'Dayanıklılık', 'Yaratıcılık'],
    weaknesses: ['Zayıf planlama', 'Çabuk sıkılma', 'Akıntıya kapılma'],
    loveStyle:
      'Sıcak ve neşeli bir şekilde seversin. Neşene eşlik eden, bazen planı hatırlatan bir partner ister.',
    career: ['Eğlence sunucusu', 'Satış', 'Rehber', 'Etkinlik sunucusu'],
  },
}
