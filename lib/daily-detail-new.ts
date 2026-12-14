import type { DailyDetailContent } from './daily-detail'

/**
 * 새 5개 언어(tl·tr·ar·bn·ru)의 오늘의 운세 상세 문장.
 * 기존 12개 언어 파일은 그대로 두고, 이 파일만 `daily-detail.ts`에 합쳐진다.
 */
export const dailyDetailNew: Record<'tl' | 'tr' | 'ar' | 'bn' | 'ru', DailyDetailContent> = {
  tl: {
    morning: [
      'Maliwanag ang isip sa umaga. Ayusin ang mga ipinagpaliban na usapan at numero sa oras na ito at gagaan ang buong araw.',
      'Maaaring may hindi inaasahang tawag sa umaga. Basahin muli bago tumugon at ihatid lamang ang kailangan.',
    ],
    afternoon: [
      'Maaaring may banggaan ng pananaw sa hapon. Bagalan ang pagsasalita at unawain muna ang layon ng kausap.',
      'Kapaki-pakinabang ang hapon sa pagsasagawa. Tapusin ang isang ipinagpaliban na desisyon at gagaan ang gabi.',
    ],
    night: [
      'Tumitindi ang damdamin sa gabi. Isulat ang nangyari at lalabas ang isipan para sa bukas.',
      'Oras ng gabi para sa ugnayan. Ang isang maikling mensahe ay nakakapag-alis ng matagal nang lamig.',
    ],
    advice: [
      'Isulat sa gabi ang tatlong bagay na nagawa mo nang maayos. Ang ugali ng pagkilala sa maliit na tagumpay ang humahawak ng suwerte.',
      'Kapag mahirap ang desisyon, dalawa lang ang tandaan: kumikita ba at panatag ba ang loob? Susunod na ang iba.',
    ],
    avoid: [
      'Iwasang magpasya nang galit o gutom. Ang isang huling paghinga bago tumugon ay sapat.',
      'Iwasang mangako ng labis ngayon. Mas mabuting isang tapat na oo kaysa tatlong malabong oo.',
    ],
    items: ['Kulay berdeng bagay', 'Tubig na inumin', 'Maliit na notebook'],
    directions: ['Silangan', 'Timog-silangan', 'Hilaga'],
    deep: {
      total: [
        'Maayos ang daloy ngayon kapag hinati mo ang araw sa maliit na hakbang.',
        'Isang malinaw na layunin ang sapat para maging mabunga ang araw.',
      ],
      wealth: [
        'Suriin ang gastos bago bumili. Ang maliit na pagtitipid ngayon ay malaking ginhawa bukas.',
        'Maaaring may maliit na dagdag na kita; tanggapin kung malinaw ang tuntunin.',
      ],
      business: [
        'Bagay ang trabahong may malinaw na pamantayan. Iwasan ang malabong kasunduan.',
        'Makinig muna sa kasamahan bago magdesisyon at mas magaan ang takbo.',
      ],
      love: [
        'Mas malapit kayo kapag bukas ang usapan. Sabihin ang damdamin nang mahinahon.',
        'Ang maliit na pag-aalala ay mas mahalaga kaysa sa malaking regalo ngayon.',
      ],
      relationships: [
        'Gumaganda ang ugnayan sa pakikinig. Hayaang matapos magsalita ang kausap.',
        'Maaaring may magandang balita mula sa lumang kakilala; mag-greet ka muna.',
      ],
      health: [
        'Ang tulog ang magpapabuti ngayon. Bawasan ang screen bago matulog.',
        'Mas sensitibo ang katawan ngayon. Mag-inat at uminom ng maligamgam na tubig.',
      ],
    },
  },

  tr: {
    morning: [
      'Sabah zihnin açık olduğu zamandır. Ertelenen görüşmeleri ve sayıları bu saatte düzenlersen gün hafifler.',
      'Sabah beklenmedik bir arama gelebilir. Yanıt vermeden önce tekrar oku ve yalnızca gerekeni ilet.',
    ],
    afternoon: [
      'Öğleden sonra görüş ayrılığı çıkabilir. Konuşma hızını biraz düşür ve karşı tarafın niyetini önce anla.',
      'Öğleden sonra uygulama için uygundur. Ertelenen bir kararı bugün bitir, akşam rahatlar.',
    ],
    night: [
      'Gece duygular yoğunlaşır. Yaşananları yaz, zihin toparlanır ve yarının kararı netleşir.',
      'Gece ilişkinin sıcaklığını kontrol etme zamanı. Kısa bir mesaj uzun süren soğukluğu çözer.',
    ],
    advice: [
      'Akşam bugün iyi yaptığın üç şeyi yaz. Küçük başarıyı görmek şansı tutan alışkanlıktır.',
      'Karar zorsa iki ölçüt yeter: para kazandırıyor mu, içim rahat mı? Gerisi çoğunlukla gelir.',
    ],
    avoid: [
      'Öfkeli ya da açken karar verme. Yanıt öncesi tek nefes yeterli.',
      'Bugün aşırı söz verme. Üç belirsiz evet yerine bir dürüst evet daha iyidir.',
    ],
    items: ['Yeşil bir eşya', 'Bir bardak su', 'Küçük bir defter'],
    directions: ['Doğu', 'Güneydoğu', 'Kuzey'],
    deep: {
      total: [
        'Günü küçük adımlara böldüğünde akış iyi olur.',
        'Tek bir net amaç günü verimli kılmaya yeter.',
      ],
      wealth: [
        'Almadan önce harcamayı gözden geçir. Bugünkü küçük tasarruf yarın büyük rahatlık.',
        'Küçük bir ek gelir olabilir; koşullar netse kabul et.',
      ],
      business: [
        'Ölçütleri net işler uygundur. Belirsiz anlaşmalardan kaçın.',
        'Karardan önce iş arkadaşını dinle, akış hafifler.',
      ],
      love: [
        'Konuşma açık olduğunda yakınlaşırsınız. Duyguları sakince söyle.',
        'Bugün küçük bir ilgi, büyük bir hediyeden değerlidir.',
      ],
      relationships: [
        'Dinlemekle ilişki iyileşir. Karşındakinin sözünü bitirmesine izin ver.',
        'Eski bir tanıdıktan iyi haber gelebilir; önce sen selam ver.',
      ],
      health: [
        'Bugün uyku iyi gelir. Yatmadan önce ekranı azalt.',
        'Beden bugün daha hassas. Hafifçe gerin ve ılık su iç.',
      ],
    },
  },

  ar: {
    morning: [
      'الصباح وقت صفاء الذهن. رتّب المكالمات والأرقام المؤجلة في هذه الساعة ليخفّ اليوم كله.',
      'قد تأتي مكالمة غير متوقعة صباحًا. اقرأ مرة أخرى قبل الرد وأرسل المطلوب فقط.',
    ],
    afternoon: [
      'قد يحدث اختلاف في الرأي بعد الظهر. أبطئ الكلام وافهم نية الطرف الآخر أولًا.',
      'بعد الظهر مناسب للتنفيذ. أنهِ قرارًا مؤجلًا اليوم فيرتاح المساء.',
    ],
    night: [
      'تشتد المشاعر ليلًا. اكتب ما حدث فيصفو الذهن لقرار الغد.',
      'الليل وقت لتفقّد دفء العلاقة. رسالة قصيرة تُذيب جفاءً طويلًا.',
    ],
    advice: [
      'اكتب مساءً ثلاثة أشياء أحسنتها اليوم. عادة تقدير الإنجاز الصغير تحفظ الحظ.',
      'إن صعب القرار فمِعيارَان يكفيان: هل يجلب مالًا، وهل يريح القلب؟ والباقي يأتي غالبًا.',
    ],
    avoid: [
      'لا تقرّر وأنت غاضب أو جائع. نفس واحد قبل الرد يكفي.',
      'لا تُكثر الوعود اليوم. «نعم» صادقة واحدة أفضل من ثلاث غامضة.',
    ],
    items: ['شيء أخضر', 'كوب ماء', 'دفتر صغير'],
    directions: ['الشرق', 'الجنوب الشرقي', 'الشمال'],
    deep: {
      total: [
        'يسير اليوم جيدًا حين تقسمه إلى خطوات صغيرة.',
        'هدف واحد واضح يكفي ليكون اليوم مثمرًا.',
      ],
      wealth: [
        'راجع المصروف قبل الشراء. توفير صغير اليوم راحة كبيرة غدًا.',
        'قد يأتي دخل إضافي صغير؛ اقبله إن كانت الشروط واضحة.',
      ],
      business: [
        'يناسبك العمل بمعايير واضحة. تجنّب الاتفاقات الغامضة.',
        'استمع لزميلك قبل القرار فيخفّ الإيقاع.',
      ],
      love: [
        'تقتربان حين يكون الحوار صريحًا. قل مشاعرك بهدوء.',
        'الاهتمام الصغير اليوم أثمن من هدية كبيرة.',
      ],
      relationships: [
        'تتحسن العلاقة بالإنصات. اترك محدّثك يكمل كلامه.',
        'قد تأتي أخبار طيبة من معرفة قديمة؛ ابدأ أنت بالسلام.',
      ],
      health: [
        'النوم هو الأفضل اليوم. قلّل الشاشة قبل النوم.',
        'الجسد أكثر حساسية اليوم. تمدّد قليلًا واشرب ماءً فاترًا.',
      ],
    },
  },

  bn: {
    morning: [
      'সকালে মন পরিষ্কার থাকে। ফেলে রাখা কথাবার্তা ও হিসাব এই সময়ে গুছিয়ে নিলে সারা দিন হালকা লাগে।',
      'সকালে অপ্রত্যাশিত কল আসতে পারে। উত্তর দেওয়ার আগে আরেকবার পড়ুন, শুধু দরকারিটাই জানান।',
    ],
    afternoon: [
      'বিকেলে মতানৈক্য হতে পারে। কথা বলার গতি কমিয়ে আগে সামনের মানুষের ইচ্ছা বুঝুন।',
      'বিকেল কাজে লাগানোর জন্য ভালো। একটি ফেলে রাখা সিদ্ধান্ত আজ শেষ করুন, সন্ধ্যা হালকা হবে।',
    ],
    night: [
      'রাতে আবেগ প্রবল হয়। যা ঘটেছে লিখে রাখুন, মন পরিষ্কার হবে।',
      'রাত সম্পর্কের উষ্ণতা দেখার সময়। ছোট একটি বার্তা দীর্ঘ দূরত্ব ঘুচিয়ে দেয়।',
    ],
    advice: [
      'সন্ধ্যায় আজ ভালো করা তিনটি কাজ লিখুন। ছোট অর্জন দেখার অভ্যাসই ভাগ্য ধরে রাখে।',
      'সিদ্ধান্ত কঠিন হলে দুটি প্রশ্নই যথেষ্ট: অর্থ আনে কি, মন শান্ত থাকে কি?',
    ],
    avoid: [
      'রাগে বা খালি পেটে সিদ্ধান্ত নেবেন না। উত্তরের আগে এক দীর্ঘশ্বাসই যথেষ্ট।',
      'আজ বেশি প্রতিশ্রুতি দেবেন না। তিনটি অস্পষ্ট হ্যাঁ-এর চেয়ে একটি সৎ হ্যাঁ ভালো।',
    ],
    items: ['সবুজ কিছু', 'এক গ্লাস জল', 'ছোট নোটবুক'],
    directions: ['পূর্ব', 'দক্ষিণ-পূর্ব', 'উত্তর'],
    deep: {
      total: [
        'দিনকে ছোট ধাপে ভাগ করলে ধারা ভালো থাকে।',
        'একটি স্পষ্ট লক্ষ্যই দিনকে ফলপ্রসূ করতে যথেষ্ট।',
      ],
      wealth: [
        'কেনার আগে খরচ দেখে নিন। আজকের ছোট সঞ্চয় কাল বড় স্বস্তি।',
        'ছোট অতিরিক্ত আয় আসতে পারে; শর্ত স্পষ্ট হলে নিন।',
      ],
      business: [
        'স্পষ্ট মানদণ্ডের কাজ আপনার জন্য ভালো। অস্পষ্ট চুক্তি এড়ান।',
        'সিদ্ধান্তের আগে সহকর্মীর কথা শুনুন, গতি সহজ হবে।',
      ],
      love: [
        'খোলা কথায় আপনি কাছে আসেন। অনুভূতি শান্তভাবে বলুন।',
        'আজ ছোট যত্ন বড় উপহারের চেয়ে মূল্যবান।',
      ],
      relationships: [
        'শুনলে সম্পর্ক ভালো হয়। সামনের মানুষটিকে কথা শেষ করতে দিন।',
        'পুরনো পরিচিতের কাছ থেকে ভালো খবর আসতে পারে; আগে শুভেচ্ছা জানান।',
      ],
      health: [
        'আজ ঘুমই সবচেয়ে ভালো কাজ করবে। ঘুমানোর আগে স্ক্রিন কমান।',
        'আজ শরীর বেশি সংবেদনশীল। হালকা প্রসারণ করুন ও কুসুম গরম জল পান করুন।',
      ],
    },
  },

  ru: {
    morning: [
      'Утро — время ясной головы. Разберите отложенные звонки и цифры в этот час, и весь день станет легче.',
      'Утром может быть неожиданный звонок. Перечитайте прежде чем ответить и передайте только нужное.',
    ],
    afternoon: [
      'Днём возможны столкновения во взглядах. Сбавьте темп речи и сначала поймите намерение собеседника.',
      'День хорош для действий. Закройте одно отложенное решение, и вечер станет спокойнее.',
    ],
    night: [
      'Вечером чувства усиливаются. Запишите случившееся — ум прояснится для решений на завтра.',
      'Вечер — время проверить тепло отношений. Короткое сообщение снимает долгую прохладу.',
    ],
    advice: [
      'Вечером запишите три вещи, которые вы сделали хорошо. Привычка замечать малые успехи удерживает удачу.',
      'Если решение трудно, хватит двух критериев: приносит ли деньги и спокойно ли на душе?',
    ],
    avoid: [
      'Не решайте в гневе или на голодный желудок. Одного вдоха перед ответом достаточно.',
      'Не давайте сегодня лишних обещаний. Одно честное «да» лучше трёх смутных.',
    ],
    items: ['Зелёная вещь', 'Стакан воды', 'Небольшой блокнот'],
    directions: ['Восток', 'Юго-восток', 'Север'],
    deep: {
      total: [
        'День идёт хорошо, если разделить его на небольшие шаги.',
        'Одной ясной цели достаточно, чтобы день был плодотворным.',
      ],
      wealth: [
        'Проверьте расходы перед покупкой. Малая экономия сегодня — большая лёгкость завтра.',
        'Возможен небольшой дополнительный доход; принимайте, если условия ясны.',
      ],
      business: [
        'Вам подходят задачи с ясными критериями. Избегайте расплывчатых договорённостей.',
        'Сначала выслушайте коллегу, и ход станет легче.',
      ],
      love: [
        'Вы ближе, когда разговор открыт. Говорите о чувствах спокойно.',
        'Маленькая забота сегодня ценнее большого подарка.',
      ],
      relationships: [
        'Отношения улучшаются через слушание. Дайте собеседнику договорить.',
        'Может прийти хорошая новость от старого знакомого; поздоровайтесь первым.',
      ],
      health: [
        'Сегодня лучше всего помогает сон. Уменьшите экран перед сном.',
        'Тело сегодня чувствительнее. Слегка растянитесь и пейте тёплую воду.',
      ],
    },
  },
}
