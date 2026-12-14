/**
 * 새 5개 언어(tl·tr·ar·bn·ru)의 타로 심층 리딩 문장 풀.
 * `{card}`·`{past}`·`{present}`·`{future}` 자리표시자는 기존과 동일하게 치환된다.
 */
export const tarotDeepNew: Record<
  'tl' | 'tr' | 'ar' | 'bn' | 'ru',
  {
    core: string[]
    advice: string[]
    caution: string[]
    keywords: string[][]
    synthesis: string[]
    flow: string
  }
> = {
  tl: {
    core: [
      'Nakatayo ang {card} sa sentro ng araw mo. Basahin ang kahulugan sa loob ng sitwasyon, hindi lang ang ibabaw—nasa intuwisyon mo na ang sagot.',
      'Sinasabi ng {card} na kahit tila huminto ang takbo, naghahanda ito ng susunod na eksena. Huwag madaliin ang resulta at isa-isahin ang handa na.',
      'Ang enerhiya ng {card} ay nagpapahiwatig na malapit na ang pagpili. Kung ano ang bibitawan muna ang pagdesisyunan, liliwanag ang daan.',
    ],
    advice: [
      'Sa halip na ipagpaliban ang desisyon, simulan ang pinakamaliit na hakbang—isang maikling mensahe, isang sulok na inayos, sampung minutong lakad.',
      'Humingi muna ng tulong sa paligid. Kalahati ang bigat kapag may kausap.',
      'Isulat ang gastos at mga pangako nang isa-isa. Bumababa ang problema kapag nakasulat.',
    ],
    caution: [
      'Ang mensaheng ipinadala habang mataas ang damdamin ay matagal na nagugulo ang araw. Maghintay ng sampung minuto bago ipadala.',
      'Huwag hayaang maging pasanin ang desisyong ginawa habang masaya. Paghiwalayin ang sigla ngayon at ang plano bukas.',
      'Ang paghahambing sa takbo ng iba ang simula ng pagkabalisa. Sarili mong takbo ang tama sa iyo.',
    ],
    keywords: [
      ['Intuwisyon', 'Balanse', 'Isang hakbang'],
      ['Pag-aayos', 'Tiwala', 'Pagbangon'],
      ['Tapang', 'Pagkakataon', 'Pagpapahayag'],
    ],
    synthesis: [
      'Pinag-uugnay ng tatlong kard ang panahong lumipas, ang kinatatayuan mo ngayon at ang darating na pagbabago. Ang pagpiling ginawa noon ang naging pamantayan ngayon, at ang pag-aayos ngayon ang magiging ginhawa bukas. Ang sinasabi nila nang sama-sama: direksyon bago bilis.',
      'Ang iniwan ng nakaraang kard ay karanasan, hindi pagsisisi. Ang kasalukuyang kard ang nagtatanong kung paano ito gagamitin, at ang hinaharap na kard ang nagpapakita ng takbong nasimulan na. Isang maliit na desisyon ngayon ang mag-uugnay sa tatlo.',
    ],
    flow:
      'Nakatayo ang ‘{present}’ sa karanasang iniwan ng ‘{past}’, at bukas ang takbo patungo sa ‘{future}’.',
  },
  tr: {
    core: [
      '{card} gününüzün merkezinde. Durumun görünen yüzü değil, içindeki anlamı okuyun — cevap zaten sezginizde.',
      '{card} diyor ki akış durmuş görünse de aslında sonraki sahneyi hazırlıyor. Sonucu zorlamayın, hazır olanı tek tek kontrol edin.',
      '{card} enerjisi seçim anının yaklaştığını söylüyor. Ne kazanacağınızdan çok neyi bırakacağınıza karar verirseniz yol netleşir.',
    ],
    advice: [
      'Kararı ertelemek yerine en küçük adımı şimdi başlatın — kısa bir mesaj, bir raf düzeni, on dakikalık yürüyüş.',
      'Önce çevrenizden yardım isteyin. Yalnız taşımaya çalıştığınız yük bir cümleyle yarıya iner.',
      'Harcamaları ve sözleri tek tek yazın. Kâğıt üzerinde sorun küçülür.',
    ],
    caution: [
      'Duygu yüksekken gönderilen mesaj günü uzun süre sarsar. Göndermeden önce on dakika bekleyip tekrar okuyun.',
      'Neşeliyken verilen harcama ve söz kararları sonra yük olur. Bugünün özgüvenini yarının planından ayırın.',
      'Başkalarının hızıyla kıyas kendinizi huzursuz eder. Sizin hazırlığınız kendi sırasında ilerliyor.',
    ],
    keywords: [
      ['Sezgi', 'Denge', 'Bir adım'],
      ['Düzen', 'Güven', 'Toparlanma'],
      ['Cesaret', 'Fırsat', 'İfade'],
    ],
    synthesis: [
      'Üç kart geçmişi, şimdiki konumunuzu ve yaklaşan değişimi tek bir hikâyeye örüyor. Geçmiş seçim bugünün ölçütü oldu; bugünkü düzen yarının rahatlığına dönüşecek. Birlikte söyledikleri: hızdan önce yön.',
      'Geçmiş kartın bıraktığı pişmanlık değil, deneyimdir. Şimdiki kart onu nasıl kullanacağınızı soruyor; gelecek kart ise başlamış akışı gösteriyor. Bugünkü küçük karar üçünü birleştiriyor.',
    ],
    flow:
      '‘{future}’ya açılan akışın üzerinde ‘{present}’ duruyor; ‘{past}’ın bıraktığı deneyim bu zeminin altında.',
  },
  ar: {
    core: [
      'يقف {card} في مركز يومك. اقرأ المعنى داخل الموقف لا سطحه — الجواب موجود في حدسك.',
      'يقول {card} إن التدفق يبدو متوقفًا لكنه يهيئ المشهد التالي. لا تستعجل النتيجة وافحص ما هو جاهز واحدًا واحدًا.',
      'طاقة {card} تشير إلى اقتراب لحظة الاختيار. حين تقرر ما ستتركه أولًا يصبح الطريق أوضح.',
    ],
    advice: [
      'بدلًا من تأجيل القرار ابدأ أصغر خطوة الآن — رسالة قصيرة، ركن مرتب، عشر دقائق مشي.',
      'اطلب المساعدة من حولك أولًا. الحمل الذي تحمله وحدك ينخفض إلى النصف بجملة واحدة.',
      'اكتب المصاريف والوعود واحدًا واحدًا. المشكلة على الورق تصغر.',
    ],
    caution: [
      'الرسالة المرسلة في ذروة الانفعال تزعزع اليوم طويلًا. انتظر عشر دقائق وأعد قراءتها قبل الإرسال.',
      'قرارات الصرف والوعود في لحظة السعادة تصبح عبئًا لاحقًا. افصل ثقة اليوم عن خطة الغد.',
      'المقارنة بسرعة الآخرين بداية القلق. استعدادك يسير بترتيبك.',
    ],
    keywords: [
      ['حدس', 'توازن', 'خطوة'],
      ['ترتيب', 'ثقة', 'إعادة بناء'],
      ['شجاعة', 'فرصة', 'تعبير'],
    ],
    synthesis: [
      'تنسج البطاقات الثلاث الماضي وموقعك الآن والتغيّر القادم في حكاية واحدة. صار اختيار الأمس معيار اليوم، وترتيب اليوم يعود غدًا سعةً. ما تقوله معًا: الاتجاه قبل السرعة.',
      'ما تركه ماضي البطاقات خبرة لا ندمًا. تسأل بطاقة الحاضر كيف تستخدمها، وترى بطاقة المستقبل تيارًا بدأ يتحرك. قرار صغير اليوم يصل الثلاثة.',
    ],
    flow: 'يقف ‘{present}’ على خبرة ‘{past}’، والتدفق مفتوح نحو ‘{future}’.',
  },
  bn: {
    core: [
      '{card} আপনার দিনের কেন্দ্রে। পরিস্থিতির বাইরের রূপ নয়, ভেতরের অর্থ পড়ুন — উত্তর আপনার অন্তর্দৃষ্টিতেই আছে।',
      '{card} বলছে প্রবাহ থেমে থাকলেও আসলে পরের দৃশ্য প্রস্তুত হচ্ছে। ফলাফলে তাড়াহুড়ো না করে প্রস্তুত বিষয়গুলো একে একে দেখুন।',
      '{card}-এর শক্তি বলে পছন্দের মুহূর্ত কাছে। কী পাবেন তার চেয়ে কী ছাড়বেন আগে ঠিক করলে পথ পরিষ্কার হয়।',
    ],
    advice: [
      'সিদ্ধান্ত পিছিয়ে না দিয়ে এখনই সবচেয়ে ছোট পদক্ষেপ শুরু করুন — ছোট একটি বার্তা, একটি জায়গা গুছানো, দশ মিনিটের হাঁটা।',
      'আগে আশপাশের মানুষের কাছে সাহায্য চান। একা বহন করা ভার এক বাক্যে অর্ধেক হয়ে যায়।',
      'খরচ ও প্রতিশ্রুতি একে একে লিখুন। কাগজে সমস্যা ছোট হয়ে যায়।',
    ],
    caution: [
      'আবেগ প্রবল থাকা অবস্থায় পাঠানো বার্তা দিনটাকে দীর্ঘ সময় নাড়া দেয়। পাঠানোর আগে দশ মিনিট থেমে আবার পড়ুন।',
      'আনন্দে নেওয়া খরচ ও প্রতিশ্রুতির সিদ্ধান্ত পরে ভার হয়। আজকের আত্মবিশ্বাস আর কালকের পরিকল্পনা আলাদা রাখুন।',
      'অন্যের গতির সঙ্গে তুলনা করলেই অস্থিরতা শুরু। আপনার প্রস্তুতি নিজের ক্রমে এগোচ্ছে।',
    ],
    keywords: [
      ['অন্তর্দৃষ্টি', 'ভারসাম্য', 'এক পদক্ষেপ'],
      ['গোছানো', 'বিশ্বাস', 'পুনর্গঠন'],
      ['সাহস', 'সুযোগ', 'প্রকাশ'],
    ],
    synthesis: [
      'তিনটি কার্ড অতীত, বর্তমান অবস্থান ও আগামী পরিবর্তনকে এক কাহিনিতে বাঁধে। গতকালের পছন্দ আজকের মানদণ্ড হয়েছে, আর আজকের গোছানো কাল সুবিধা হয়ে ফিরবে। একসঙ্গে তারা বলে: গতির আগে দিক।',
      'অতীত কার্ডের রেখে যাওয়া অনুশোচনা নয়, অভিজ্ঞতা। বর্তমান কার্ড জিজ্ঞেস করে তা কীভাবে ব্যবহার করবেন, ভবিষ্যৎ কার্ড দেখায় চলতে শুরু করা প্রবাহ। আজকের ছোট সিদ্ধান্ত তিনটিকে জোড়ে।',
    ],
    flow: '‘{past}’-এর অভিজ্ঞতার উপর ‘{present}’ দাঁড়িয়ে আছে, আর প্রবাহ ‘{future}’-এর দিকে খোলা।',
  },
  ru: {
    core: [
      '{card} стоит в центре вашего дня. Читайте смысл внутри ситуации, а не её поверхность — ответ уже в вашей интуиции.',
      '{card} говорит: поток кажется остановившимся, но на деле готовит следующую сцену. Не торопите результат, проверьте готовое по одному.',
      'Энергия {card} подсказывает, что момент выбора близок. Решите сначала, что отпустить, и путь станет яснее.',
    ],
    advice: [
      'Вместо отсрочки решения начните самый маленький шаг — короткое сообщение, разобранный угол, десять минут ходьбы.',
      'Сначала попросите помощи у окружения. То, что вы несёте один, одной фразой уменьшается вдвое.',
      'Выпишите расходы и обещания по одному. На бумаге проблема становится меньше.',
    ],
    caution: [
      'Сообщение, отправленное на пике чувств, долго качает день. Подождите десять минут и перечитайте.',
      'Расходы и обещания, решённые в радости, потом становятся грузом. Отделите сегодняшнюю уверенность от плана на завтра.',
      'Сравнение с чужой скоростью рождает тревогу. Ваша подготовка идёт своим порядком.',
    ],
    keywords: [
      ['Интуиция', 'Баланс', 'Один шаг'],
      ['Порядок', 'Доверие', 'Перестройка'],
      ['Смелость', 'Шанс', 'Выражение'],
    ],
    synthesis: [
      'Три карты сплетают пройденное время, вашу нынешнюю позицию и грядущую перемену в одну историю. Вчерашний выбор стал сегодняшним мерилом, а сегодняшний порядок вернётся завтра свободой. Вместе они говорят: направление важнее скорости.',
      'Прошлая карта оставила не сожаление, а опыт. Настоящая спрашивает, как его использовать, а будущая показывает уже начавшееся течение. Маленькое решение сегодня связывает все три.',
    ],
    flow:
      '‘{present}’ стоит на опыте ‘{past}’, и поток открыт в сторону ‘{future}’.',
  },
}
