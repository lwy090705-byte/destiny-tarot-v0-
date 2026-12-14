import type { LocaleCopy } from './locale-types'

/**
 * 새로 추가된 5개 언어(tl·tr·ar·bn·ru)의 꿈해몽 문장 틀.
 * 기존 파일(locale-copy-a/b/c)은 그대로 두고 여기서만 5개 언어를 더한다.
 */
export const copyNew: Record<'tl' | 'tr' | 'ar' | 'bn' | 'ru', LocaleCopy> = {
  tl: {
    title: 'Panaginip ng {c}',
    summary: {
      lucky: 'Isang mapalad na panaginip tungkol sa {c} — may magandang balita nang nabubuo sa paligid mo.',
      ominous: 'Isang mabigat na panaginip tungkol sa {c} — isang alalahaning humihingi ng pansin, hindi hatol.',
      warning: 'Isang babalang panaginip tungkol sa {c} — may dapat suriin bago pa ito lumaki.',
      psych: 'Isang panaginip na salamin tungkol sa {c} — ipinapakita ang damdaming hindi mo pa nasasabi.',
    },
    themeLabel: {
      animal: 'Mga hayop',
      wealth: 'Pera',
      nature: 'Kalikasan',
      people: 'Tao',
      situation: 'Kalagayan',
      place: 'Lugar',
    },
    polarityLabel: {
      lucky: 'Mapalad na panaginip',
      ominous: 'Mabigat na panaginip',
      warning: 'Babala',
      psych: 'Kalooban',
    },
    color: {
      gold: 'ginto',
      red: 'pula',
      blue: 'asul',
      green: 'berde',
      white: 'puti',
      purple: 'lila',
      pink: 'rosas',
      orange: 'kahel',
      silver: 'pilak',
      black: 'itim',
      brown: 'kayumanggi',
      turquoise: 'turkesa',
    },
    whyTheme: {
      animal:
        'Ang panaginip ng {c} ay karaniwang lumalabas kapag may bagay na pinagtatrabahuhan na ng instinct mo na hindi mo pa napapangalanan.',
      wealth:
        'Ang panaginip ng {c} ay lumalabas kapag tinutimbang ang pangangailangan sa seguridad at ang paggastos.',
      nature:
        'Ang panaginip ng {c} ay salamin ng emosyonal na panahon mo, madalas bago mo pa ito mapansin sa araw.',
      people:
        'Ang panaginip ng {c} ay naglalagay sa harap ng isipan mo ng isang relasyon—malapit man o hindi pa tapos.',
      situation:
        'Ang panaginip ng {c} ay pag-eensayo ng isip mo sa isang kalagayang gusto nitong maging handa.',
      place:
        'Ang panaginip ng {c} ay sumasalamin sa pagbabago ng puwesto—kung nasaan ka ngayon at saan mo gustong pumunta.',
    },
    whyPolarity: {
      lucky: 'Ang maliwanag na tono nito ay senyales na may pinapahalagahan mong bagay na papabor na sa iyo.',
      ominous:
        'Ang mabigat na tono ay karaniwang alalahaning tahimik na nakaupo sa likod, hindi isang masamang pangyayaring naghihintay.',
      warning: 'Tingnan ito bilang pahiwatig: may isang bagay sa rutina mo na dapat tingnan muli bago lumaki.',
      psych: 'Hindi ito hula kundi salamin—ang eksena ay gawa sa damdaming wala kang puwang sabihin.',
    },
    adviceTheme: {
      animal:
        'Pansinin kung anong instinct ang gisingin ng hayop, at bigyan ang damdaming iyon ng isang konkretong aksyon ngayong linggo.',
      wealth:
        'Tingnan ang totoong numero bago kumilos sa damdamin: isang maliit at malinaw na desisyon ang mas mabuti kaysa malaking malabong pag-asa.',
      nature:
        'Sumunod sa direksyon ng panahon—malinaw na tubig ang nag-aanyaya sa simula, magaspang na panahon ang humihingi ng pahinga.',
      people:
        'Sabihin ang matagal mo nang daladala sa taong iyon; isang maikling tapat na pangungusap ang mas nagpapanatag kaysa mahabang katahimikan.',
      situation:
        'I-eensayo ang pinakamaliit na bersyon ng eksena sa totoong buhay upang may mapuntahan ang takot.',
      place: 'Ituring na mapa ang lugar: pangalanan kung nasaan ka ngayon at ang isang hakbang na maglalapit sa iyo.',
    },
    advicePolarity: {
      lucky: 'Kunin ang pagkakataon habang mainit pa; bihirang maghintay ang tamang panahon sa perpektong kondisyon.',
      ominous: 'Huwag kumilos dahil sa takot—suriin muna ang katotohanan, at karamiha’y gagaan ang bigat.',
      warning: 'Ayusin ang isang maliit na bagay ngayon kaysa ayusin ang buong buhay nang sabay.',
      psych: 'Bigyan ng dalawampung tahimik na minuto ang damdamin, pagkatapos pumili ng isang praktikal na hakbang.',
    },
    tip: {
      lucky: 'Ang mapalad mong kulay ay {color} at ang mapalad mong numero ay {number}; ilapit ang mga ito sa mahahalagang araw.',
      ominous: 'Isuot o dalhin ang {color} ngayon, at ituring ang {number} na paalala upang huminto bago tumugon.',
      warning: 'Magtabi ng bagay na {color} malapit sa iyo at alalahanin ang {number} — maliit na paghinto ang tunay mong proteksyon.',
      psych: 'Bagay sa iyo ngayon ang malambot na {color} at ang numerong {number}; gamitin ang mga ito bilang hudyat na huminga at bumagal.',
    },
    variety: [
      'Mas mahalaga ang detalyeng natatandaan mo kaysa sa kuwento—ipinapakita nito kung saan bumabalik ang isipan mo.',
      'Walang nakapirmi rito; inilalarawan ng panaginip ang damdamin at direksyon, hindi hatol.',
      'Pansinin ang naramdaman mo sa loob ng panaginip, dahil iyon ang mensaheng bitbit ng katawan mo ngayon.',
      'Kung bumalik ang parehong eksena, isulat ang nangyari bago ka matulog at ihambing ang dalawa.',
      'Sumulat ng isang pangungusap tungkol dito kinaumagahan at kadalasa’y tumitigil ang panaginip sa sarili nito.',
    ],
  },

  tr: {
    title: '{c} rüyası',
    summary: {
      lucky: '{c} hakkında şanslı bir rüya — etrafında güzel bir haber oluşuyor.',
      ominous: '{c} hakkında ağır bir rüya — dikkat isteyen bir kaygı, bir hüküm değil.',
      warning: '{c} hakkında uyarıcı bir rüya — büyümeden bakılması gereken bir şey var.',
      psych: '{c} hakkında bir ayna rüyası — yüksek sesle söylemediğin bir duyguyu gösteriyor.',
    },
    themeLabel: {
      animal: 'Hayvanlar',
      wealth: 'Para',
      nature: 'Doğa',
      people: 'İnsanlar',
      situation: 'Durumlar',
      place: 'Yerler',
    },
    polarityLabel: {
      lucky: 'Şanslı rüya',
      ominous: 'Ağır rüya',
      warning: 'Uyarı',
      psych: 'İç dünya',
    },
    color: {
      gold: 'altın',
      red: 'kırmızı',
      blue: 'mavi',
      green: 'yeşil',
      white: 'beyaz',
      purple: 'mor',
      pink: 'pembe',
      orange: 'turuncu',
      silver: 'gümüş',
      black: 'siyah',
      brown: 'kahverengi',
      turquoise: 'turkuaz',
    },
    whyTheme: {
      animal:
        '{c} rüyası genellikle henüz adını koymadığın bir şeyi içgüdülerinin çoktan işlediği zaman yüzeye çıkar.',
      wealth: '{c} rüyası, güvenlik ihtiyacın ile harcamaların tartılırken ortaya çıkar.',
      nature: '{c} rüyası taşıdığın duygusal havayı yansıtır; çoğu zaman gündüz fark etmeden önce.',
      people: '{c} rüyası bir ilişkiyi aklının önüne getirir — ister yakın ister yarım kalmış olsun.',
      situation: '{c} rüyası, zihninin hazır olmak istediği bir durumu prova etmesidir.',
      place: '{c} rüyası bir konum değişikliğini yansıtır — şimdi nerede durduğunu ve nereye gitmek istediğini.',
    },
    whyPolarity: {
      lucky: 'Aydınlık tonu, özenle büyüttüğün bir şeyin nihayet lehine döndüğünü gösterir.',
      ominous: 'Ağır tonu genellikle bekleyen kötü bir olay değil, arka planda sessizce duran bir kaygıdır.',
      warning: 'Bunu bir dürtme olarak oku: mevcut düzeninde büyümeden ikinci kez bakılmayı hak eden bir şey var.',
      psych: 'Bu bir tahmin değil ayna — sahne, yüksek sesle söylemeye yer bulamadığın duygulardan kurulu.',
    },
    adviceTheme: {
      animal: 'Hayvanın içinde hangi içgüdüyü uyandırdığına dikkat et ve o duyguya bu hafta somut bir eylem ver.',
      wealth:
        'Duyguyla hareket etmeden önce gerçek sayılara bak: küçük ve net bir karar, büyük ve belirsiz bir umuttan iyidir.',
      nature: 'Havanın gittiği yönü izle — berrak su bir başlangıcı çağırır, sert hava dinlenme ister.',
      people: 'O kişiye taşıdığın şeyi söyle; kısa ve dürüst bir cümle, uzun bir sessizlikten çok daha fazlasını çözer.',
      situation: 'Sahnenin en küçük hâlini gerçek hayatta prova et ki korkunun gidecek bir yeri olsun.',
      place: 'Yeri bir harita gibi gör: şimdi nerede olduğunu ve seni yaklaştıracak tek adımı adlandır.',
    },
    advicePolarity: {
      lucky: 'Fırsat sıcakken değerlendir; iyi zamanlama mükemmel ruh hâlini pek beklemez.',
      ominous: 'Korkuyla hareket etme — önce gerçekleri kontrol et, ağırlığın çoğu kendiliğinden kalkar.',
      warning: 'Tüm hayatını bir anda düzenlemek yerine bugün küçük bir şeyi düzelt.',
      psych: 'Duyguya yirmi sessiz dakika ver, sonra tek bir pratik adım seç ve gerisini bırak.',
    },
    tip: {
      lucky: 'Şanslı rengin {color}, şanslı sayın {number}; önemli günlerde onları yanında tut.',
      ominous: 'Bugün {color} giy ya da taşı; {number} sayısını tepki vermeden önce durmak için hatırlatıcı say.',
      warning: 'Yanında {color} bir şey bulundur ve {number} sayısını hatırla — küçük bir duraklama senin gerçek koruman.',
      psych: 'Bugün sana yumuşak {color} ve {number} sayısı uygun; onları nefes alıp yavaşlamak için işaret say.',
    },
    variety: [
      'Hatırladığın ayrıntılar olay örgüsünden daha önemli — zihninin neye geri döndüğünü gösterir.',
      'Burada hiçbir şey sabit değil; rüya bir hüküm değil, bir duygu ve yön anlatır.',
      'Rüyanın içinde nasıl hissettiğine dikkat et; bedeninin bugün taşıdığı mesaj o duygudur.',
      'Aynı sahne geri gelirse uyumadan hemen önce ne olduğunu yaz ve ikisini karşılaştır.',
      'Sabah hakkında bir cümle yaz; rüya genellikle kendi kendine yatışır.',
    ],
  },

  ar: {
    title: 'حلم {c}',
    summary: {
      lucky: 'حلم محظوظ عن {c} — خبر سار يتشكل من حولك بالفعل.',
      ominous: 'حلم ثقيل عن {c} — هَمّ يطلب الانتباه، لا حكم نهائي.',
      warning: 'حلم تحذيري عن {c} — شيء يستحق المراجعة قبل أن يكبر.',
      psych: 'حلم مرآة عن {c} — يُظهر شعورًا لم تقله بصوت عالٍ.',
    },
    themeLabel: {
      animal: 'الحيوانات',
      wealth: 'المال',
      nature: 'الطبيعة',
      people: 'الناس',
      situation: 'المواقف',
      place: 'الأماكن',
    },
    polarityLabel: {
      lucky: 'حلم محظوظ',
      ominous: 'حلم ثقيل',
      warning: 'تحذير',
      psych: 'النفس',
    },
    color: {
      gold: 'ذهبي',
      red: 'أحمر',
      blue: 'أزرق',
      green: 'أخضر',
      white: 'أبيض',
      purple: 'بنفسجي',
      pink: 'وردي',
      orange: 'برتقالي',
      silver: 'فضي',
      black: 'أسود',
      brown: 'بني',
      turquoise: 'فيروزي',
    },
    whyTheme: {
      animal: 'حلم {c} يظهر عادةً حين تكون غرائزك تعمل بالفعل على شيء لم تسمه بعد.',
      wealth: 'حلم {c} يظهر حين تُوزن حاجتك إلى الأمان مقابل إنفاقك.',
      nature: 'حلم {c} يعكس طقسك العاطفي، وغالبًا قبل أن تلاحظه في النهار.',
      people: 'حلم {c} يضع علاقة في مقدمة ذهنك، سواء كانت قريبة أو لم تكتمل.',
      situation: 'حلم {c} هو تدريب عقلك على موقف يريد أن يكون مستعدًا له.',
      place: 'حلم {c} يعكس تغيّر موقع — أين تقف الآن وأين تريد أن تذهب.',
    },
    whyPolarity: {
      lucky: 'نبرته المشرقة تشير إلى أن شيئًا كنت ترعاه بدأ يميل لصالحك أخيرًا.',
      ominous: 'نبرته الثقيلة تعني عادةً هَمًّا يسكن الخلفية بهدوء، لا حدثًا سيئًا ينتظرك.',
      warning: 'اقرأه كتنبيه: شيء في روتينك يستحق نظرة ثانية قبل أن يكبر.',
      psych: 'ليس تنبؤًا بل مرآة — المشهد مبني من مشاعر لم تجد مساحة لقولها.',
    },
    adviceTheme: {
      animal: 'انظر أي غريزة أيقظها الحيوان، وأعطِ ذلك الشعور فعلًا واحدًا ملموسًا هذا الأسبوع.',
      wealth:
        'انظر إلى أرقامك الحقيقية قبل أن تتصرف بالشعور: قرار صغير واضح أفضل من أمل كبير غامض.',
      nature: 'اتبع اتجاه الطقس — الماء الصافي يدعو إلى بداية، والطقس العاصف يطلب الراحة.',
      people: 'قل ما تحمله نحو ذلك الشخص؛ جملة قصيرة صادقة تحل أكثر من صمت طويل.',
      situation: 'تدرّب على أصغر نسخة من المشهد في الواقع ليجد الخوف مكانًا ينزل فيه.',
      place: 'اعتبر المكان خريطة: سمِّ أين أنت الآن والخطوة الواحدة التي تقرّبك.',
    },
    advicePolarity: {
      lucky: 'اغتنم الفرصة وهي دافئة؛ التوقيت الجيد نادرًا ما ينتظر مزاجًا مثاليًا.',
      ominous: 'لا تتصرف من الخوف — تحقق من الحقائق أولًا وسيزول معظم الثقل.',
      warning: 'أصلح شيئًا صغيرًا اليوم بدل إعادة ترتيب حياتك كلها مرة واحدة.',
      psych: 'امنح الشعور عشرين دقيقة هادئة، ثم اختر خطوة عملية واحدة ودع الباقي.',
    },
    tip: {
      lucky: 'لونك المحظوظ {color} ورقمك المحظوظ {number}؛ اجعلهما قريبين في الأيام المهمة.',
      ominous: 'ارتدِ أو احمل {color} اليوم، واعتبر {number} تذكيرًا بالتوقف قبل الرد.',
      warning: 'أبقِ شيئًا بلون {color} قريبًا وتذكّر {number} — الوقفة الصغيرة هي حمايتك الحقيقية.',
      psych: 'يناسبك اليوم {color} الهادئ والرقم {number}؛ استخدمهما إشارة للتنفس والتمهّل.',
    },
    variety: [
      'التفاصيل التي تتذكرها أهم من الحبكة — تُظهر ما يعود إليه عقلك.',
      'لا شيء هنا ثابت؛ الحلم يصف شعورًا واتجاهًا لا حكمًا.',
      'لاحظ كيف شعرت داخل الحلم، فذلك الشعور هو رسالة جسدك اليوم.',
      'إن عاد المشهد نفسه فاكتب ما حدث قبل النوم وقارن بينهما.',
      'اكتب جملة واحدة عنه في الصباح، فالحلم عادةً يهدأ من نفسه.',
    ],
  },

  bn: {
    title: '{c}-এর স্বপ্ন',
    summary: {
      lucky: '{c} নিয়ে শুভ স্বপ্ন — ভালো খবর ইতিমধ্যে আপনার চারপাশে তৈরি হচ্ছে।',
      ominous: '{c} নিয়ে ভারী স্বপ্ন — মনোযোগ চাওয়া একটি দুশ্চিন্তা, কোনো রায় নয়।',
      warning: '{c} নিয়ে সতর্কতামূলক স্বপ্ন — বড় হওয়ার আগে দেখে নেওয়ার মতো কিছু আছে।',
      psych: '{c} নিয়ে আয়নার মতো স্বপ্ন — যে অনুভূতি আপনি উচ্চস্বরে বলেননি তা দেখায়।',
    },
    themeLabel: {
      animal: 'প্রাণী',
      wealth: 'অর্থ',
      nature: 'প্রকৃতি',
      people: 'মানুষ',
      situation: 'পরিস্থিতি',
      place: 'স্থান',
    },
    polarityLabel: {
      lucky: 'শুভ স্বপ্ন',
      ominous: 'ভারী স্বপ্ন',
      warning: 'সতর্কতা',
      psych: 'অন্তর্জগৎ',
    },
    color: {
      gold: 'সোনালি',
      red: 'লাল',
      blue: 'নীল',
      green: 'সবুজ',
      white: 'সাদা',
      purple: 'বেগুনি',
      pink: 'গোলাপি',
      orange: 'কমলা',
      silver: 'রুপালি',
      black: 'কালো',
      brown: 'বাদামি',
      turquoise: 'ফিরোজা',
    },
    whyTheme: {
      animal:
        '{c}-এর স্বপ্ন সাধারণত তখন ওঠে যখন আপনি যে বিষয়ের নাম এখনও দেননি, আপনার প্রবৃত্তি তা নিয়ে কাজ করছে।',
      wealth: '{c}-এর স্বপ্ন তখন আসে যখন নিরাপত্তার প্রয়োজন ও খরচ পরস্পরের সঙ্গে মাপা হয়।',
      nature: '{c}-এর স্বপ্ন আপনার আবেগের আবহাওয়া প্রতিফলিত করে, প্রায়ই দিনে লক্ষ্য করার আগেই।',
      people: '{c}-এর স্বপ্ন একটি সম্পর্ককে মনের সামনে আনে — কাছেরই হোক বা অসম্পূর্ণ।',
      situation: '{c}-এর স্বপ্ন হলো মন এমন পরিস্থিতির মহড়া দিচ্ছে যার জন্য প্রস্তুত হতে চায়।',
      place: '{c}-এর স্বপ্ন অবস্থান বদল প্রতিফলিত করে — এখন আপনি কোথায় আর কোথায় যেতে চান।',
    },
    whyPolarity: {
      lucky: 'এর উজ্জ্বল ভাব বলে, আপনি যেটি যত্নে বড় করছিলেন তা অবশেষে আপনার পক্ষে যাচ্ছে।',
      ominous: 'এর ভারী ভাব সাধারণত বোঝায় পেছনে চুপচাপ বসে থাকা দুশ্চিন্তা, আপনার জন্য অপেক্ষা করা খারাপ ঘটনা নয়।',
      warning: 'এটি এক ধাক্কা হিসেবে পড়ুন: আপনার রুটিনে এমন কিছু আছে যা বড় হওয়ার আগে আবার দেখা দরকার।',
      psych: 'এটি ভবিষ্যদ্বাণী নয়, আয়না — দৃশ্যটি সেই অনুভূতিতে গড়া যা বলার জায়গা পাননি।',
    },
    adviceTheme: {
      animal: 'প্রাণীটি আপনার মধ্যে কোন প্রবৃত্তি জাগায় তা লক্ষ্য করুন, এবং সেই অনুভূতিকে এই সপ্তাহে একটি নির্দিষ্ট কাজ দিন।',
      wealth:
        'অনুভূতি অনুযায়ী কাজ করার আগে আসল সংখ্যা দেখুন: ছোট ও স্পষ্ট সিদ্ধান্ত বড় অস্পষ্ট আশার চেয়ে ভালো।',
      nature: 'আবহাওয়া যে দিকে যাচ্ছে সেই দিকে যান — স্বচ্ছ জল শুরুতে ডাকে, রুক্ষ আবহাওয়া বিশ্রাম চায়।',
      people: 'সেই মানুষের প্রতি যা বহন করছেন তা বলুন; একটি ছোট সৎ বাক্য দীর্ঘ নীরবতার চেয়ে বেশি মেটায়।',
      situation: 'বাস্তবে দৃশ্যের সবচেয়ে ছোট সংস্করণের মহড়া দিন, যাতে ভয়ের নেমে যাওয়ার জায়গা থাকে।',
      place: 'স্থানটিকে মানচিত্র ভাবুন: এখন আপনি কোথায় আর যে এক ধাপ আপনাকে কাছে নেবে তা নাম দিন।',
    },
    advicePolarity: {
      lucky: 'সুযোগ উষ্ণ থাকতেই নিন; ভালো সময় উপযুক্ত মেজাজের জন্য অপেক্ষা করে না।',
      ominous: 'ভয়ে কাজ করবেন না — আগে তথ্য যাচাই করুন, বেশিরভাগ ভার নিজেই কমে যাবে।',
      warning: 'পুরো জীবন একসঙ্গে সাজানোর বদলে আজ একটি ছোট জিনিস ঠিক করুন।',
      psych: 'অনুভূতিকে বিশটি শান্ত মিনিট দিন, তারপর একটি ব্যবহারিক পদক্ষেপ বেছে নিন আর বাকিটা ছেড়ে দিন।',
    },
    tip: {
      lucky: 'আপনার শুভ রং {color} আর শুভ সংখ্যা {number}; গুরুত্বপূর্ণ দিনে এগুলো কাছে রাখুন।',
      ominous: 'আজ {color} পরুন বা সাথে রাখুন, এবং {number}-কে প্রতিক্রিয়ার আগে থামার স্মারক ভাবুন।',
      warning: 'কাছে {color} কিছু রাখুন এবং {number} মনে রাখুন — ছোট বিরতিই আপনার আসল সুরক্ষা।',
      psych: 'আজ আপনার জন্য নরম {color} ও {number} সংখ্যা ভালো; এগুলোকে শ্বাস নেওয়া ও ধীর হওয়ার সংকেত করুন।',
    },
    variety: [
      'আপনার মনে থাকা বিস্তারিত কাহিনির চেয়ে বেশি গুরুত্বপূর্ণ — মন কোথায় ফিরে আসে তা দেখায়।',
      'এখানে কিছুই স্থির নয়; স্বপ্ন একটি অনুভূতি ও দিক বোঝায়, রায় নয়।',
      'স্বপ্নের ভেতরে কেমন লেগেছিল তা লক্ষ্য করুন, কারণ সেই অনুভূতিই আজ আপনার শরীরের বার্তা।',
      'একই দৃশ্য ফিরে এলে ঘুমানোর আগে কী হয়েছিল লিখে রাখুন এবং দুটো মিলিয়ে দেখুন।',
      'সকালে এটি নিয়ে একটি বাক্য লিখুন, স্বপ্ন সাধারণত নিজেই শান্ত হয়ে যায়।',
    ],
  },

  ru: {
    title: 'Сон о {c}',
    summary: {
      lucky: 'Счастливый сон о {c} — хорошая новость уже складывается вокруг вас.',
      ominous: 'Тяжёлый сон о {c} — забота, просящая внимания, а не приговор.',
      warning: 'Предупреждающий сон о {c} — есть то, что стоит проверить, пока оно не выросло.',
      psych: 'Сон-зеркало о {c} — он показывает чувство, которое вы не сказали вслух.',
    },
    themeLabel: {
      animal: 'Животные',
      wealth: 'Деньги',
      nature: 'Природа',
      people: 'Люди',
      situation: 'Ситуации',
      place: 'Места',
    },
    polarityLabel: {
      lucky: 'Счастливый сон',
      ominous: 'Тяжёлый сон',
      warning: 'Предупреждение',
      psych: 'Внутренний мир',
    },
    color: {
      gold: 'золотой',
      red: 'красный',
      blue: 'синий',
      green: 'зелёный',
      white: 'белый',
      purple: 'фиолетовый',
      pink: 'розовый',
      orange: 'оранжевый',
      silver: 'серебряный',
      black: 'чёрный',
      brown: 'коричневый',
      turquoise: 'бирюзовый',
    },
    whyTheme: {
      animal:
        'Сон о {c} обычно поднимается тогда, когда инстинкты уже работают над тем, чему вы ещё не дали названия.',
      wealth: 'Сон о {c} приходит, когда потребность в безопасности взвешивается с расходами.',
      nature: 'Сон о {c} отражает вашу эмоциональную погоду, часто раньше, чем вы замечаете её днём.',
      people: 'Сон о {c} выводит на передний план отношения — близкие или ещё не завершённые.',
      situation: 'Сон о {c} — это репетиция умом ситуации, к которой он хочет быть готов.',
      place: 'Сон о {c} отражает смену позиции — где вы сейчас и куда хотите идти.',
    },
    whyPolarity: {
      lucky: 'Светлый тон подсказывает, что то, что вы бережно растили, наконец повернулось в вашу пользу.',
      ominous: 'Тяжёлый тон обычно означает тихую заботу на фоне, а не плохое событие, ждущее вас.',
      warning: 'Прочитайте это как толчок: что-то в привычном распорядке стоит пересмотреть, пока оно не выросло.',
      psych: 'Это не предсказание, а зеркало — сцена собрана из чувств, которым не нашлось места вслух.',
    },
    adviceTheme: {
      animal:
        'Заметьте, какой инстинкт будит в вас животное, и дайте этому чувству одно конкретное действие на этой неделе.',
      wealth:
        'Прежде чем действовать по чувству, посмотрите на реальные цифры: одно небольшое ясное решение лучше большой смутной надежды.',
      nature: 'Следуйте направлению погоды — чистая вода приглашает к началу, суровая просит отдыха.',
      people: 'Скажите тому человеку то, что носите в себе; одно короткое честное предложение решает больше, чем долгое молчание.',
      situation: 'Отрепетируйте самую малую версию сцены в реальности, чтобы страху было куда приземлиться.',
      place: 'Считайте место картой: назовите, где вы сейчас, и тот единственный шаг, что приближает вас.',
    },
    advicePolarity: {
      lucky: 'Используйте шанс, пока он тёплый; хорошее время редко ждёт идеального настроения.',
      ominous: 'Не действуйте из страха — сначала проверьте факты, и большая часть тяжести спадёт.',
      warning: 'Исправьте сегодня одну мелочь, а не перестраивайте всю жизнь сразу.',
      psych: 'Дайте чувству двадцать тихих минут, затем выберите один практичный шаг, а остальное оставьте.',
    },
    tip: {
      lucky: 'Ваш счастливый цвет — {color}, счастливое число — {number}; держите их рядом в важные дни.',
      ominous: 'Наденьте или возьмите сегодня {color}, а {number} пусть напоминает вам остановиться перед реакцией.',
      warning: 'Держите рядом что-то цвета {color} и помните {number} — маленькая пауза и есть ваша настоящая защита.',
      psych: 'Мягкий {color} и число {number} подходят вам сегодня; используйте их как сигнал дышать и замедлиться.',
    },
    variety: [
      'Детали, которые вы помните, важнее сюжета — они показывают, к чему возвращается ваш ум.',
      'Здесь ничто не закреплено; сон описывает чувство и направление, а не приговор.',
      'Заметьте, как вы себя чувствовали внутри сна: это чувство и есть послание вашего тела сегодня.',
      'Если та же сцена вернётся, запишите, что было перед сном, и сравните.',
      'Напишите об этом одно предложение утром, и сон обычно утихает сам.',
    ],
  },
}
