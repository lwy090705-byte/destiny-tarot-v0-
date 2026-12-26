import type { FaceRichCopy } from './types'

/** 🌟 Yüz okuma raporu — genişletilmiş rich metinler (Türkçe) */
export const richTr: FaceRichCopy = {
  result: {
    samReadTitle: 'Gençlik · orta yaş · ileri yaş akışı',
    fortuneTipLabel: 'Kullanım noktası',
    strengthLabel: 'Güçlü yön',
    growthLabel: 'Tamamlanacak yön',
    workStyleLabel: 'Uygun roller · çalışma tarzı',
    adviceTitle: 'Tavsiye ve 3 pratik ipucu',
  },
  samjeongRead: {
    upper:
      'Üst bölgen — alından kaşlara — yüzünün en geniş kısmı. Erken yaş şansının simgesi olarak hızlı bir zihin ve canlı bir merak gösterir: yeni şeyleri başkalarından önce öğrenir, sahiplenirsin. Büyüklerin desteği kolay gelir ve yolunu genç yaşta çizersin. Ancak önden koşan zihin bedeni ve ruhu yorar; orta yaşta biraz yavaşlayıp deneyimi sabırla biriktirmek iyi gelir.',
    middle:
      'Orta bölgen — kaşlardan burun ucuna — en uzun ve en sağlam yerdir. Orta yaş şansının özü olarak planları gerçeğe dönüştüren güçlü bir itiş ve uygulama verir. Büyük sonuçlar, insanların ve işin en hareketli olduğu yıllarda daha kolay toplanır. Bu yüz erken yaşta öğrendiğini orta yaşta öder; bu yüzden fazla açılmak yerine iyi olduğun tek yolu derinleştirmek sonrasını daha sağlam kılar.',
    lower:
      'Alt bölgen — burun ucundan çeneye — en gelişmiş kısım. İleri yaş şansının işareti olarak yaş aldıkça deneyim ve güven sağlamlaşır, geç de olsa bir hedefi gerçekleştirme ya da yerini koruma gücün kalır. Gençlikte bir adım yavaş görünürsün ama azim ve çalışkanlık sonunda kendi yerini kurar. Sağlam alt çene aileyi ve gençleri kucaklama bereketini de getirir: acele etmeden uzun yolu seç.',
    balanced:
      'Üst, orta ve alt bölgelerin altın orana yakın ve dengeli. Gençlikteki öğrenme, orta yaştaki eylem ve ileri yaştaki meyve tek bir akışta birleşir, hiçbir döneme yaslanmaz. Şansın ani bir parlamadan çok yaşla derinleşen bir şeydir. Her dönemin sana verdiğini özenle yaparsan tüm hayatının dengesi daha da sağlamlaşır.',
  },
  subtypes: {
    wood_strong: {
      reading:
        'Yüzünde çam ağacı gibi düz ve sağlam bir enerji durur. Bir kez niyet edince yavaş olsa da sonuna kadar iter, çevre sallansa da merkezi bırakmayan bir sütun olarak okunursun. Güveni sözden çok işle kurarsın ve sorumluluk duygun insanları sana toplar. Ama inatçılık fazla görünürse birlikte yürünen yol daralır — bir kaşık esneklik ekle, gelişimin hızlanır.',
      strength: 'Sarsılmayan sorumluluk ve tek yolu derin kazma azmi',
      growth: 'Farklı bir görüş geldiğinde sonuna kadar dinleyip öyle cevap vermek seni çok daha ileri taşır.',
      workStyle: 'Uzun projelerin omurgasında ya da ilkelerin belirlendiği yerde güçlüsün. Alanında uzmanlık inşa eden roller sana yakışır.',
      advice: 'Bugün sürüklediğin bir işi görünür bir sonuca ulaştır.',
      tips: [
        'Bugünün en önemli işini seç ve bitiş ölçütünü tek satıra yaz',
        'Görüşler ayrışınca cevap vermeden önce karşı tarafın gerekçesini sonuna kadar dinle',
        'Sert inatçılığı 30 dakikalık yürüyüşle bir kez gevşet',
      ],
    },
    wood_soft: {
      reading:
        'İçinde söğüt gibi eğilip bükülen yumuşak bir enerji büyür. Yeni ortama hızla karışır ve başkasının yüreğindeki damarı özellikle ince okursun. Karşı karşıya gelmek yerine akışa uyup kendi rengini koruma bilgeliğin var. Ama rüzgâr sert esince hangi yana eğileceğini bilemezsin — kalbin bir köşesine sarsılmaz bir ölçü koy, ayakta kalırsın.',
      strength: 'Değişimden korkmayan uyum ve ince empati',
      growth: 'Eğilmek de kök ister. Reddetmek istediğini yumuşak ama net söyle.',
      workStyle: 'İnsanları birbirine bağladığın yerlerde parlarsın: planlama, iletişim, koordinasyon. Değişen ortamlar seni hatta eğlendirir.',
      advice: 'Bugün reddetmek istediğin bir şeyi yumuşak ama net söyle.',
      tips: [
        'Bugün reddedeceğin bir şeyi seç, kısa ve net söyle',
        'Yeni başladığın iş için bir hafta sonraya gözden geçirme günü koy',
        '“İyiyim” rolü yapmak yerine bir kez açıkça “şu an biraz zor” de',
      ],
    },
    fire_strong: {
      reading:
        'Yüzünde güneş gibi parlak bir enerji ışır. Duygu ve düşünceler yüzünden okunur, toplulukta doğal olarak merkez olursun. Başlama gücün olağanüstüdür: yeni olanı önce açar, insanları itişinle çekersin. Ama alev taşınca yanındakileri yorar, bu yüzden konuşmadan önce bir an durma alışkanlığı büyük silahın olur.',
      strength: 'İnsanları harekete geçiren tutku ve önde parlayan ifade gücü',
      growth: 'Taşan alev başkalarını yorar. Konuşmadan önce bir an dur ve dinleme süreni biraz uzat.',
      workStyle: 'Sahneyi açan roller — sunum, satış, liderlik — sana yakışır. Birkaç kişiyi yönetirken yeteneğin katlanır.',
      advice: 'Bugün dinleme süreni konuşma süren kadar yap.',
      tips: [
        'Konuşmadan önce üç say ve karşındakini sonuna kadar dinle',
        'Bugün bir teşekkür ya da övgü sözünü esirgeme',
        'Hararetli işi sabah yap, büyük kararı bir gece uyuduktan sonra ver',
      ],
    },
    fire_soft: {
      reading:
        'Mum gibi hafif bir enerji çevreni ısıtır. Çabuk sezer, havayı okur — zor durumdaki birinin yanına geçsen hava değişir. Sezgin aydınlıktır, başkalarının atladığı küçük duyguları yakalarsın. Ama başkasının kandilini yakmak önce kendi yağını tüketir, bu yüzden kendine bilerek dinlenme zamanı yarat.',
      strength: 'Havayı eriten sıcaklık ve ince sezgi',
      growth: 'Başkalarını aydınlatırken yağını kurutma: günde bir kez tümüyle kendin için dinlen.',
      workStyle: 'Kalple ilgilenen işlerde parlarsın: danışmanlık, eğitim, bakım, duyarlı planlama. Küçük bir ekibin havasını canlandırmak da yakışır.',
      advice: 'Bugün yarım saat tümüyle kendin için dinlen.',
      tips: [
        'Bugün 30 dakika bildirimleri kapat ve tümüyle dinlen',
        'Bir kişiye teşekkür ya da küçük bir pişmanlığı kısaca da olsa dile getir',
        'Gece geç saatteki düşünceleri not al, yarının sana bırak',
      ],
    },
    earth_strong: {
      reading:
        'Büyük bir dağ gibi ağır ve köklü bir enerji yerini korur. Kolay sarsılmaz, aldığın işi sonuna kadar götürür ve insanları genişçe kucaklarsın. Yanında olan nedensiz güven duyar — kelimeden çok güvenle hatırlanırsın. Ama herkesi kucaklamak kendi payını boş bırakır; önce kendi istediğine bak.',
      strength: 'Derin güven kuran kucaklayış ve sonuna kadar taşınan sorumluluk',
      growth: 'Herkesi kucaklamak kendi payını boşaltır. Bugün önce ne istediğini tek satıra yaz.',
      workStyle: 'Yönetim, işletme, müşteri güveni — temeli sağlamlaştırmak — sana yakışır. Uzun süre korunması gereken yerlerin başrolüsün.',
      advice: 'Bugün önce ne istediğini tek satıra yaz.',
      tips: [
        'Bugün istediğin bir şeyi not kâğıdına yaz',
        'Hiç değilse bir kez önce sen “yardım et” de',
        'Sorumluluk sınırını belirle ve “buraya kadar” diye açıkça söyle',
      ],
    },
    earth_soft: {
      reading:
        'İyi işlenmiş tarla gibi yumuşak bir enerji çevreni büyütür. Sessizce kurdukların zamanı gelince mutlaka meyve olup döner. İnsanlar yanında acele ettirilmeden kendi hızında büyüyebilir. Yalnız hep vermekten yorulmamak için almayı da çalış — böylece güzel akış uzun sürer.',
      strength: 'İnsanı ve işi büyüten çalışkanlık ve istikrarlı meyve verme',
      growth: 'Verdiğin kadar almayı da çalış. Bugün yardım edebilecek birini seç ve elini uzat.',
      workStyle: 'Eğitim, yetiştirme, tarım, gıda, zanaat — zamanla büyüyen işler — sana yakışır. Özellikle gençleri yetiştirirken parlarsın.',
      advice: 'Bugün yardım edebilecek birini seç ve elini uzat.',
      tips: [
        'Bugün birinden kibarca yardım iste',
        'İstikrarla yaptığın işin ilerlemesini tek satıra yaz',
        'Seni gerçekten besleyen bir öğün yemek ye',
      ],
    },
    metal_strong: {
      reading:
        'Sert çelik gibi sağlam bir enerji: düz çizgiler ve hızlı kararlar. Doğru yanlış sende nettir ve zor anda merkezi tutarsın. Karar gereken yerde ertelemezsin — kılıç gibi çizgi çekersin, çevre sana yaslanır. Ama kılıç yönüyle önemli olduğu gibi, bilemeden önce karşındakinin durumunu bir kez daha tartmak seni tamamlar.',
      strength: 'Sarsılmayan ilkeler ve hızlı karar gücü',
      growth: 'Kılıç yönüyle önemlidir. Sonuca varmadan önce karşındakinin durumunu bir kez daha tart.',
      workStyle: 'Hukuk, muhasebe, kalite, teknik — doğruluğun hayat olduğu alanlar — sana yakışır. İlkelere uyan yönetici olarak güven kazanırsın.',
      advice: 'Bugün kesilecek yalnız bir şey seç ve kılıcı sadece orada kullan.',
      tips: [
        'Karar vermeden önce karşı tarafın gözünden bir satır yaz',
        'Düzeltilemeyecek olanı pişmanlık duymadan bırak ve ilerle',
        'Sert bir sözü bir kez daha yumuşak bir sözle söyle',
      ],
    },
    metal_soft: {
      reading:
        'Mücevher gibi sağlam ve aynı zamanda ince parlayan bir enerji. Gözün yüksek, estetik duyun üstün; aceleyle kımıldamak yerine anı gözetirsin. İnce zevk ve düzgün tavır insanlarda soylu bir iz bırakır. Ama kusursuz anı beklerken kaçırabilirsin: yaklaşık %80 hazır olduğunda cesaretle dünyaya göster.',
      strength: 'Yüksek estetik duyu ve onurlu temkinlilik',
      growth: 'Kusursuz anı beklemek onu kaçırabilir. Yaklaşık %80 hazırken bir kez göster.',
      workStyle: 'Tasarım, marka, editörlük, kalite kontrol — hem his hem ölçüt isteyen işler — sana yakışır. Eseri inceltirken özellikle parlarsın.',
      advice: 'Yaklaşık %80 hazırken bir kez göster.',
      tips: [
        'Ertelediğin bir işi bugün %80 tamamlıkla bitir',
        'Bugün seçim yaparken “kusursuz” değil “yeterince iyi” ölçütünü kullan',
        'Ölçütlerini bir kez gözle değil kalple denetle',
      ],
    },
    water_strong: {
      reading:
        'Okyanus gibi geniş ve derin bir enerji. Çok şey alırsın ve dışarıda az görünse bile içeride bilgelik derinden birikir. Zor durumda bile duygulara kapılmazsın — büyük akışı görürsün. Ama düşünce su gibi derinleştikçe dışarı çıkmak zorlaşır, bu yüzden yükselen iyi düşünceyi sesli söyle, mutlaka.',
      strength: 'Genişçe kucaklayan bilgelik ve derin görüş',
      growth: 'Düşüncenin parlaması için söze ihtiyacı var. Bugün bir iyi düşünceyi birine sesli söyle.',
      workStyle: 'Araştırma, planlama, danışmanlık, strateji — derin düşünüp yön belirleyen işler — sana yakışır. Büyük resmin çizildiği yerin merkezisin.',
      advice: 'Bugün bir iyi düşünceyi sesli söyle.',
      tips: [
        'Bugün bir fikri bir kişiye sözlü ya da yazılı aktar',
        'Zor bir sorunu bir gece soğumaya bırak sonra yeniden bak',
        '10 dakika da olsa hiçbir şey yapmadan sessizce düşüncelerini düzenle',
      ],
    },
    water_soft: {
      reading:
        'Berrak bir pınar gibi esnek ve derinden duyarlı bir enerji. Havayı ve insanların yüreğindeki damarı iyi okur, bir kez kalbe aldığını uzun saklarsın. Bellek ve empatin iyidir, insanlar içini sana döker. Ama geçmişi uzun taşımak kalbi ağırlaştırır; akan su gibi bugün bir şeyi bırak.',
      strength: 'Derin duyarlılık ve uzun saklayan kalp belleği',
      growth: 'Akan su gibi, geçmişten bir şeyi bugün akıt gitsin.',
      workStyle: 'Yazarlık, kayıt, bakım, sanat, danışmanlık — kalp ve bellek işleri — sana yakışır. İnce gözlem gereken yerlerde parlarsın.',
      advice: 'Bugün geçmişten bir şeyi akıt gitsin.',
      tips: [
        'Gece aklına gelen eski bir düşünceyi kâğıda yaz ve bırak',
        'Bugün yaşanan iyi bir şeyi sesli söyle',
        'Bir bardak suyu yavaşça iç ve kalbini yatıştıracak zaman ayır',
      ],
    },
  },
  fortunes: {
    wood: {
      wealth: 'Bir kez ekilen tohumun adım adım büyümesi gibi, istikrarlı emek bu yıl görünür gelire döner. Hızlı bir vurgundan çok uzun soluklu öğrenme, belge ve saha deneyimi ambarı doldurur.',
      wealthTip: 'Az da olsa her ay düzenli biriktir, öğrenmeye harcanan paradan kısma.',
      love: 'Adım adım yaklaşan istikrar bağı büyütür. Sözde kaba olsan da yerinde duran sadakatin karşındakine en büyük huzurdur.',
      loveTip: 'Sevgini sözden çok küçük bir sözle ara ara göster.',
      social: 'Düz duruş ve sözden önce iş güveni toplar, zamanla sağlam dostlar gelir. Uzun zamandır tanıdığın biri bu yıl değerli bir fırsatı sana devredebilir.',
      socialTip: 'Sözü tutmak tek başına bu yıl çevreni derinleştirir.',
    },
    fire: {
      wealth: 'Fırsat görünce cesur adım attığında hasat büyür bu yıl. Ama ateş gibi yükseldikçe harcama da zıplar; kazandığının bir kısmını hemen bağlama bilgeliği gerekir.',
      wealthTip: 'Büyük harcamayı bir gece düşün, gelirin %20’sini önce biriktir.',
      love: 'Ne kadar ifade edersen kalpler o kadar yaklaşır. Açıkça görünen duygu çekiciliktir; ama öfkeyle söylenen söz bir an gecikirse derinleşir.',
      loveTip: 'Bugün bir kez sesli “teşekkür ederim” de.',
      social: 'Aydınlık enerji insanı toplar, doğal olarak merkez olursun. Ama hep önde durup yorulma — bazen sessizce dinleyen yere otur.',
      socialTip: 'İnsanların toplandığı yerde bir kişinin hikâyesini sonuna kadar dinle.',
    },
    earth: {
      wealth: 'Düzenli birikim ve çalışkanlık bu yılın temelidir. Uzun süre elde tutulan varlıklar — gayrimenkul, emeklilik, sağlam iş — gücünü gösterir, acele etmekten çok istikrara yönel.',
      wealthTip: 'Dürtüsel harcamayı azalt, az da olsa uzun vadeli varlığa düzenli koy.',
      love: 'Rahat ve sıcak tutum uzun süren bağ kurar. Gösterişli olaylardan çok sessizce yanında duran şefkat kalbi eritir.',
      loveTip: 'Bugün “yanındayım”ı sözle ya da işle göster.',
      social: 'Çevrenin dayandığı güvenilir bekçisin. İnsanlar seninle güvende hisseder ama her isteği sırtlanmak zorunda değilsin.',
      socialTip: 'Her şeyi kabul etmek yerine yalnız gerçekten yapabileceğini net söz ver.',
    },
    metal: {
      wealth: 'Sağlam kararla sızan parayı durdurup ambarı doldurduğun yıl. Harcamayı yokla, sözleşmeleri düzenle, gereksiz abonelikleri kes — boşuna çıkanı kesince hasat büyür.',
      wealthTip: 'Bu hafta sabit giderleri bir kez yokla ve azaltacağın bir kalem seç.',
      love: 'Tek dürüst söz iki kalbi de netleştirir. Belirsiz bırakmak yerine net söyle, ilişki temiz biçimde derinleşir.',
      loveTip: 'Aklına takılanı dolandırmadan bugün açıkça söyle.',
      social: 'İlke ve kararlılık saygı kazandırır. Ama çizgi fazla keskinse insan uzaklaşır — bir övgü sözü ekle, kusursuz olur.',
      socialTip: 'Bugün bir kişiye teşekkür sözünü esirgeme.',
    },
    water: {
      wealth: 'Akan su gibi esnek fikirler yeni gelir yolu açar. Akıp giden bilgi içinden işe yararı çekip alma yeteneğin var; küçük bir yan iş büyütmeye değer.',
      wealthTip: 'Bugün aklına gelen bir fikri not al ve birine doğrulat.',
      love: 'Derin empati ve dinleme kalbi açar. Çok konuşmadan da karşındakinin kalbini anlarsın, bu yüzden güven zamanla birikir.',
      loveTip: 'Karşındakini sonuna kadar dinle ve bir kez “öyle mi” de.',
      social: 'Geniş kucaklayış çok çeşitli insanlarla iyi geçinir. Ama içini fazla saklamak yanlış anlaşılmaya yol açar; bir şeyi dürüstçe aç.',
      socialTip: 'Bugün güvendiğin birine içinden bir şeyi açıkça anlat.',
    },
  },
  measureRead: {
    faceRatio: [
      'Geniş yuvarlak yüze yakın. Su ve Toprak enerjisi canlı: sıcakkanlı ve her yerde çabuk kaynaşan.',
      'Eni boyu dengeli oval. Unsurlar tek yana eğilmez, her ortama yumuşakça uyum sağlarsın.',
      'Uzun yüze yakın. Ağaç enerjisi canlı: derin düşünce ve bir şeyi uzun kazma gücü.',
    ],
    eyeGap: [
      'Kaş arası dar: odak yüksek. İstediğini hızla ileri iten bir yüz.',
      'Kaş arası dengeli: düşünce ve eylem dengesi iyi. İlişkilerde de kolayca güven kazanırsın.',
      'Kaş arası geniş: gönül ferah, kucaklayış geniş. Yalnız başlamada biraz ağırdansın.',
    ],
    eyeTilt: [
      'Gözler yumuşakça aşağı iner: sakin ve derin anlayışlı. Yanında insanlar huzur bulur.',
      'Gözler neredeyse yatay: dingin ve dengeli izlenim. Duygu dalgalanması az olduğu için her yerde güven verir.',
      'Gözler yukarı kalkar: çevik ve hızlı kararlı. Hedef doğunca enerji güçle canlanır.',
    ],
    nose: [
      'Burun kısa sayılır: hafif ve esnek enerji. Ateş enerjisiyle çabuk tepki ve sıcakkanlılık.',
      'Burun boyu dengeli: irade ve gerçeklik duygusu dengesi. Aldığı işi rahatça bitiren istikrarlı yüz.',
      'Burun uzun sayılır: Ağaç enerjisi canlı, derin düşünce ve bir alanda güçlü azim.',
    ],
    jaw: [
      'Çene açısı keskin: kararlılık ve itiş iyi. Metal enerjisiyle ilkeler net.',
      'Çene çizgisi dengeli: irade ve yumuşaklık dengesi. Her ortama sorunsuz uyum.',
      'Çene yuvarlak ve geniş: Toprak enerjisi güçlü. Geniş kucaklayış ve sabır — çevrenin dayandığı yüz.',
    ],
  },
}
