/**
 * 새 5개 언어(tl·tr·ar·bn·ru)의 월별 운세 문단 재료.
 * `monthly-fortune-content.ts`의 buildMonthlyPool / buildCategoryAccents에 그대로 들어간다.
 */
type Base = {
  flow: [string, string, string]
  monthLead: string[]
  opportunity: string[]
  caution: [string, string, string]
  advice: [string, string, string]
  accent: Record<string, [string, string, string]>
}

export const MONTHLY_TL: Base = {
  flow: [
    'Mas maayos ang buwang ito kapag dahan-dahan ang ritmo at sinadyang pagpili ang ginagawa kaysa tumugon sa bawat senyales.',
    'Unti-unting tumataas ang takbo at lumiwanag ang desisyon kapag bumabalik ka sa praktikal na routine araw-araw.',
    'Kahit maraming gumagalaw, nagiging kaya pa rin ito kapag pinoprotektahan mo ang pokus at hindi hinahati ang priority.',
  ],
  monthLead: [
    'Ang Enero ay para sa bagong simula; mas malinaw ang taon kapag muling isinulat ang priority.',
    'Pebrero ay tungkol sa ugnayan at pakikipagtulungan; mas mahalaga ang tiwala at timing kaysa bilis ng isa.',
    'Marso ay pabor sa pag-aaral; nagiging kumpiyansa ang disiplinadong pag-aaral.',
    'Abril ay may pagbabago at hamon; nagiging bentahe ang flexibility.',
    'Mayo ay tungkol sa pera at pagkakataon; kailangan ang maingat na paghahambing.',
    'Hunyo ay naglalagay sa harap ng relasyon; ang tono at hangganan ang humuhubog ng resulta.',
    'Hulyo ay malakas sa pagsasagawa; gumagalaw nang mabilis ang ipinagpaliban na plano.',
    'Agosto ay panahon ng ani; kailangang maging makatotohanan sa pagkuha ng resulta.',
    'Setyembre ay pabor sa paglilinis; bumabalik ang pokus kapag naayos ang iskedyul at espasyo.',
    'Oktubre ay may sensitibong damdamin; malaki ang nababago ng tapat na usapan.',
    'Nobyembre ay may malinaw na paghuhusga sa trabaho; lumalakas ang desisyon sa datos.',
    'Disyembre ay pagtatapos ng taon; sabay na paghahanda sa susunod na taon ang nagdadala ng kapanatagan.',
  ],
  opportunity: [
    'Ang maliit na routine na sinimulan ay mabilis na kumakapit at nagpapataas ng takbo ng taon.',
    'Maaaring may mas malaking alok sa pagtulungan; bentahe ang bukas na saloobin.',
    'Ang maikling aral o tala sa binasa ay nagbubukas ng hindi inaasahang ugnayan.',
    'Ang bagong papel o kakaibang proyekto ay nagpapalawak ng karera.',
    'Ang dagdag na kita, diskuwento o espasyo sa tawaran ay nagpapalaki ng aktwal na tubo.',
    'Ang maayos na pakikipag-usap ay nagbubukas ng bagong kasunduan.',
    'Ang bilis ng pagsasagawa ay nagpapalakas ng kumpiyansa ng nakapaligid.',
    'Ang pagbabalik ng pagsisikap ay makikita sa kongkretong resulta.',
    'Ang paglilinis ng isang lugar o iskedyul ay nagbibigay ng bagong enerhiya.',
    'Ang tapat na pagpapahayag ay nagpapalalim ng relasyon.',
    'Ang mahusay na datos ang magpapalakas ng presentasyon sa trabaho.',
    'Ang pagsasara ng taon nang maayos ay naghahanda ng mas magandang simula.',
  ],
  caution: [
    'Mag-ingat sa pagkuha ng maraming gawain nang sabay; maaaring kumalat ang enerhiya.',
    'Ang malabong kasunduan ay nagiging alitan mamaya; isulat ang tuntunin.',
    'Ang bugso ng damdamin ay nagpapabagal ng desisyon; maghintay ng isang araw.',
  ],
  advice: [
    'Pumili ng isang bagay lang kada linggo at tapusin ito.',
    'Itanong nang tuwiran sa halip na ipalagay.',
    'Magtabi ng oras para sa pahinga sa kalendaryo.',
  ],
  accent: {
    total: ['Pataas ang takbo ng buwan kung hindi ka magmamadali.', 'Malaki ang epekto ng maliit na pagbabago.', 'Mas mahalaga ang ritmo kaysa bilis.'],
    wealth: ['Pabor ang pananalapi sa malinaw na pamantayan.', 'Suriin ang tuntunin bago sumang-ayon.', 'Ang regular na maliit na tipid ay nagpapalawak ng pagpipilian.'],
    business: ['Lumalakas ang panukala kapag may ebidensya.', 'Ang maayos na iskedyul ay nagpapanatili ng kalidad.', 'Ang timing ang nagtatakda ng resulta ng negosasyon.'],
    love: ['Pinapaikli ng katapatan ang distansya.', 'Ang mainit na pananalita ay nagbabago ng hangin.', 'Unawain muna bago humatol.'],
    relationships: ['Nagsisimula ang ugnayan sa paraan ng pagsasalita.', 'Ang taos na pakikinig ay nagpapababa ng alitan.', 'Ang mabilis na tugon ay nagpapanumbalik ng tiwala.'],
    health: ['Panatilihing regular ang tulog.', 'Ang magaan na galaw ay nagpapatalas ng pokus.', 'Isama ang oras ng pahinga sa araw.'],
  },
}

export const MONTHLY_TR: Base = {
  flow: [
    'Bu ay istikrarlı bir tempoyla ve her sinyale tepki vermek yerine bilinçli seçimlerle daha iyi ilerler.',
    'Momentum yavaşça artar; her gün pratik bir rutine döndüğünde kararlar netleşir.',
    'Pek çok şey hareket etse de odağını koruyup öncelikleri dağıtmazsan dönem yönetilebilir kalır.',
  ],
  monthLead: [
    'Ocak yeni başlangıçları vurgular; öncelikleri yeniden yazmak yıla temiz bir çıkış sağlar.',
    'Şubat ilişki ve iş birliğine odaklanır; güven ve zamanlama tek başına hızdan değerlidir.',
    'Mart öğrenme ve gelişimi destekler; disiplinli öğrenme hızla güvene dönüşür.',
    'Nisan değişim ve meydan okuma getirir; esneklik belirsizliği avantaja çevirir.',
    'Mayıs para ve fırsatı öne çıkarır; dikkatli karşılaştırma ödüllendirilir.',
    'Haziran ilişkileri öne alır; ton ve sınırlar sonucu belirler.',
    'Temmuz uygulamayı güçlendirir; ertelenen plan harekete geçer.',
    'Ağustos hasat zamanıdır; sonuçları gerçekçi biçimde toplamak gerekir.',
    'Eylül düzenlemeye uygundur; takvim ve alan boşaldıkça odak geri gelir.',
    'Ekim duyguları inceltir; dürüst konuşma ilişkinin derinliğini değiştirir.',
    'Kasım işte muhakemeyi parlatır; veriye dayanan karar güçlenir.',
    'Aralık yılı kapatır; gelecek yılın hazırlığı huzur getirir.',
  ],
  opportunity: [
    'Küçük başlayan rutin hızla yerleşir ve yılın temposunu yükseltir.',
    'Yardımlaşma sırasında beklenenden büyük bir teklif gelebilir; açık olmak kazançtır.',
    'Kısa bir ders ya da okuma notu beklenmedik bir bağ kurar.',
    'Yeni bir rol ya da farklı proje kariyer alanını genişletir.',
    'Ek gelir, indirim ya da pazarlık payı gerçek kazancı büyütür.',
    'İyi kurulmuş bir konuşma yeni bir anlaşma açar.',
    'Hızlı uygulama çevrenin güvenini artırır.',
    'Emek somut sonuç olarak geri döner.',
    'Bir alanı ya da takvimi düzenlemek yeni enerji verir.',
    'Dürüst ifade ilişkiyi derinleştirir.',
    'İyi veri iş sunumunu güçlendirir.',
    'Yılı düzgün kapatmak daha iyi bir başlangıç hazırlar.',
  ],
  caution: [
    'Aynı anda çok iş almaktan kaçın; enerji dağılabilir.',
    'Belirsiz anlaşma sonra tartışmaya döner; koşulları yazın.',
    'Duygu patlaması kararı geciktirir; bir gün bekleyin.',
  ],
  advice: [
    'Haftada tek bir şey seç ve bitir.',
    'Varsaymak yerine doğrudan sor.',
    'Takvimde dinlenmeye yer aç.',
  ],
  accent: {
    total: ['Ayın yönü, acele etmezsen yukarı.', 'Küçük ayar büyük fark yaratır.', 'Hızdan çok ritim önemli.'],
    wealth: ['Finans net ölçütlerden yana.', 'Onaylamadan önce koşulları kontrol et.', 'Düzenli küçük tasarruf seçenekleri büyütür.'],
    business: ['Kanıt teklifi güçlendirir.', 'Düzenli takvim kaliteyi korur.', 'Zamanlama müzakere sonucunu belirler.'],
    love: ['Dürüstlük mesafeyi kısaltır.', 'Sıcak dil havayı değiştirir.', 'Yargılamadan önce anla.'],
    relationships: ['İlişki konuşma biçimiyle başlar.', 'Gerçek dinleme çatışmayı azaltır.', 'Zamanında yanıt güveni onarır.'],
    health: ['Uykuyu düzenli tut.', 'Hafif hareket odağı keskinleştirir.', 'Güne dinlenme zamanı ekle.'],
  },
}

export const MONTHLY_AR: Base = {
  flow: [
    'يسير هذا الشهر أفضل بوتيرة ثابتة وخيارات مدروسة بدلًا من الرد على كل إشارة.',
    'تتصاعد الحركة تدريجيًا وتتضح القرارات حين تعود إلى روتين عملي كل يوم.',
    'حتى مع كثرة الحركة يبقى الشهر قابلاً للإدارة إن حميت تركيزك ولم تفرّق الأولويات.',
  ],
  monthLead: [
    'يناير يبرز البدايات الجديدة؛ إعادة كتابة الأولويات تمنح السنة انطلاقة أنظف.',
    'فبراير يركّز على العلاقات والتعاون؛ الثقة والتوقيت أثمن من السرعة الفردية.',
    'مارس يفضّل التعلم والتطوير؛ التعلم المنظم يتحول بسرعة إلى ثقة.',
    'أبريل يجلب تغيرًا وتحديًا؛ المرونة تحوّل الغموض إلى ميزة.',
    'مايو يبرز المال والفرص؛ المقارنة الدقيقة تُثمر.',
    'يونيو يقدّم العلاقات؛ النبرة والحدود تحدد النتيجة.',
    'يوليو يقوّي التنفيذ؛ الخطة المؤجلة تتحرك.',
    'أغسطس موسم الحصاد؛ يلزم جمع النتائج بواقعية.',
    'سبتمبر مناسب للترتيب؛ يعود التركيز مع تفريغ الجدول والمساحة.',
    'أكتوبر مشاعر أدق؛ الحوار الصادق يغيّر عمق العلاقة.',
    'نوفمبر يلمّع الحكم في العمل؛ القرار المبني على الأرقام يقوى.',
    'ديسمبر يغلق السنة؛ الاستعداد للعام القادم يجلب الطمأنينة.',
  ],
  opportunity: [
    'الروتين الصغير يثبت بسرعة ويرفع إيقاع السنة.',
    'قد يأتي عرض أكبر من المتوقع أثناء التعاون؛ الانفتاح مكسب.',
    'درس قصير أو ملاحظة قراءة تصنع صلة غير متوقعة.',
    'دور جديد أو مشروع مختلف يوسّع المسار المهني.',
    'دخل إضافي أو خصم أو مساحة تفاوض يكبر الربح الفعلي.',
    'حوار جيد يفتح اتفاقًا جديدًا.',
    'سرعة التنفيذ تزيد ثقة المحيط.',
    'الجهد يعود نتيجة ملموسة.',
    'ترتيب مساحة أو جدول يمنح طاقة جديدة.',
    'التعبير الصادق يعمّق العلاقة.',
    'البيانات الجيدة تقوّي عرض العمل.',
    'إغلاق السنة بترتيب يهيّئ بداية أفضل.',
  ],
  caution: [
    'احذر أخذ مهام كثيرة معًا؛ قد تتشتت الطاقة.',
    'الاتفاق الغامض يصبح خلافًا لاحقًا؛ اكتب الشروط.',
    'اندفاع المشاعر يؤخر القرار؛ انتظر يومًا.',
  ],
  advice: [
    'اختر شيئًا واحدًا كل أسبوع وأتمّه.',
    'اسأل مباشرة بدلًا من الافتراض.',
    'خصّص وقتًا للراحة في الجدول.',
  ],
  accent: {
    total: ['اتجاه الشهر صاعد إن لم تستعجل.', 'التعديل الصغير يصنع فرقًا كبيرًا.', 'الإيقاع أهم من السرعة.'],
    wealth: ['المال يميل إلى المعايير الواضحة.', 'راجع الشروط قبل الموافقة.', 'التوفير الصغير المنتظم يوسّع الخيارات.'],
    business: ['الدليل يقوّي العرض.', 'الجدول المنظم يحفظ الجودة.', 'التوقيت يحدد نتيجة التفاوض.'],
    love: ['الصدق يقصّر المسافة.', 'اللغة الدافئة تغيّر الجو.', 'افهم قبل أن تحكم.'],
    relationships: ['العلاقة تبدأ من طريقة الكلام.', 'الإنصات الصادق يخفف الخلاف.', 'الرد في الوقت المناسب يعيد الثقة.'],
    health: ['حافظ على انتظام النوم.', 'الحركة الخفيفة تشحذ التركيز.', 'أضف وقتًا للراحة إلى يومك.'],
  },
}

export const MONTHLY_BN: Base = {
  flow: [
    'এই মাস স্থির গতিতে ও প্রতিটি সংকেতে প্রতিক্রিয়া না দিয়ে সচেতন পছন্দে ভালো এগোয়।',
    'ধীরে ধীরে গতি বাড়ে; প্রতিদিন ব্যবহারিক রুটিনে ফিরলে সিদ্ধান্ত স্পষ্ট হয়।',
    'অনেক কিছু চললেও মনোযোগ ধরে রাখলে ও অগ্রাধিকার ছড়িয়ে না দিলে সময়টা সামলানো যায়।',
  ],
  monthLead: [
    'জানুয়ারি নতুন শুরু তুলে ধরে; অগ্রাধিকার আবার লিখলে বছরের সূচনা পরিষ্কার হয়।',
    'ফেব্রুয়ারি সম্পর্ক ও সহযোগিতায়; বিশ্বাস ও সময় একার গতির চেয়ে মূল্যবান।',
    'মার্চ শেখা ও বিকাশে সহায়ক; নিয়মিত শেখা দ্রুত আত্মবিশ্বাসে বদলায়।',
    'এপ্রিল পরিবর্তন ও চ্যালেঞ্জ আনে; নমনীয়তা অনিশ্চয়তাকে সুবিধায় বদলায়।',
    'মে অর্থ ও সুযোগে; সতর্ক তুলনা ফল দেয়।',
    'জুন সম্পর্ক সামনে আনে; সুর ও সীমাই ফল ঠিক করে।',
    'জুলাই কাজে গতি বাড়ায়; ফেলে রাখা পরিকল্পনা এগোয়।',
    'আগস্ট ফসলের সময়; ফলাফল বাস্তবভাবে গুছিয়ে নিতে হয়।',
    'সেপ্টেম্বর গোছানোর জন্য ভালো; সময়সূচি ও জায়গা ফাঁকা হলে মনোযোগ ফেরে।',
    'অক্টোবরে অনুভূতি সূক্ষ্ম; সৎ কথায় সম্পর্কের গভীরতা বদলায়।',
    'নভেম্বরে কাজে বিচারশক্তি উজ্জ্বল; সংখ্যাভিত্তিক সিদ্ধান্ত দৃঢ় হয়।',
    'ডিসেম্বর বছর শেষ করে; পরের বছরের প্রস্তুতি শান্তি দেয়।',
  ],
  opportunity: [
    'ছোট রুটিন দ্রুত জমে বছরের গতি বাড়ায়।',
    'সহযোগিতার মধ্যে প্রত্যাশার চেয়ে বড় প্রস্তাব আসতে পারে; খোলা মন লাভজনক।',
    'ছোট ক্লাস বা পড়ার নোট অপ্রত্যাশিত যোগাযোগ তৈরি করে।',
    'নতুন ভূমিকা বা ভিন্ন প্রকল্প কর্মক্ষেত্র প্রশস্ত করে।',
    'অতিরিক্ত আয়, ছাড় বা দর-কষাকষির সুযোগে প্রকৃত লাভ বাড়ে।',
    'ভালো কথা-বার্তা নতুন চুক্তি খোলে।',
    'দ্রুত কাজে চারপাশের আস্থা বাড়ে।',
    'পরিশ্রম মূর্ত ফল হয়ে ফেরে।',
    'একটি জায়গা বা সময়সূচি গুছালে নতুন শক্তি আসে।',
    'সৎ প্রকাশ সম্পর্ক গভীর করে।',
    'ভালো তথ্য কাজের উপস্থাপনা শক্ত করে।',
    'বছর গুছিয়ে শেষ করলে ভালো সূচনা তৈরি হয়।',
  ],
  caution: [
    'একসঙ্গে অনেক কাজ নেওয়া এড়ান; শক্তি ছড়িয়ে যেতে পারে।',
    'অস্পষ্ট চুক্তি পরে ঝগড়া হয়; শর্ত লিখুন।',
    'আবেগের ঝাপটায় সিদ্ধান্ত দেরি হয়; এক দিন অপেক্ষা করুন।',
  ],
  advice: [
    'সপ্তাহে একটি বিষয় বেছে শেষ করুন।',
    'অনুমান না করে সরাসরি জিজ্ঞেস করুন।',
    'সময়সূচিতে বিশ্রামের সময় রাখুন।',
  ],
  accent: {
    total: ['তাড়াহুড়ো না করলে মাসের ধারা ঊর্ধ্বমুখী।', 'ছোট সমন্বয় বড় পার্থক্য তৈরি করে।', 'গতির চেয়ে ছন্দ গুরুত্বপূর্ণ।'],
    wealth: ['অর্থ স্পষ্ট মানদণ্ডের পক্ষে।', 'সম্মতির আগে শর্ত দেখুন।', 'নিয়মিত ছোট সঞ্চয় সুযোগ বাড়ায়।'],
    business: ['প্রমাণ প্রস্তাব শক্ত করে।', 'গোছানো সময়সূচি গুণ রক্ষা করে।', 'সময়ই দর-কষাকষির ফল ঠিক করে।'],
    love: ['সততা দূরত্ব কমায়।', 'উষ্ণ ভাষা পরিবেশ বদলায়।', 'বিচারের আগে বুঝুন।'],
    relationships: ['সম্পর্ক কথা বলার ধরন থেকে শুরু।', 'সত্যিকারের শোনা সংঘাত কমায়।', 'সময়ে সাড়া দিলে বিশ্বাস ফেরে।'],
    health: ['ঘুম নিয়মিত রাখুন।', 'হালকা ব্যায়াম মনোযোগ বাড়ায়।', 'দিনের মধ্যে বিশ্রামের সময় রাখুন।'],
  },
}

export const MONTHLY_RU: Base = {
  flow: [
    'Этот месяц идёт лучше при ровном темпе и осознанных выборах, а не при реакции на каждый сигнал.',
    'Импульс нарастает постепенно, а решения проясняются, когда вы каждый день возвращаетесь к практичному распорядку.',
    'Даже при множестве движущихся частей период остаётся управляемым, если беречь фокус и не дробить приоритеты.',
  ],
  monthLead: [
    'Январь подчёркивает новые начинания; переписанные приоритеты дают году чистый старт.',
    'Февраль посвящён отношениям и сотрудничеству; доверие и timing ценнее одиночной скорости.',
    'Март благоприятен для учёбы; дисциплинированное обучение быстро превращается в уверенность.',
    'Апрель приносит перемены и вызов; гибкость превращает неопределённость в преимущество.',
    'Май выдвигает деньги и возможности; внимательное сравнение вознаграждается.',
    'Июнь ставит вперёд отношения; тон и границы формируют результат.',
    'Июль усиливает действие; отложенный план приходит в движение.',
    'Август — время урожая; результаты нужно собирать реалистично.',
    'Сентябрь удобен для порядка; фокус возвращается, когда освобождаются календарь и пространство.',
    'Октябрь делает чувства тонкими; честный разговор меняет глубину отношений.',
    'Ноябрь оттачивает суждение в работе; решение на данных становится прочнее.',
    'Декабрь закрывает год; подготовка к следующему приносит спокойствие.',
  ],
  opportunity: [
    'Маленькая привычка быстро закрепляется и поднимает темп года.',
    'Во взаимопомощи может прийти предложение больше ожидаемого; открытость выгодна.',
    'Короткий урок или заметка с чтения создают неожиданную связь.',
    'Новая роль или незнакомый проект расширяют карьеру.',
    'Дополнительный доход, скидка или пространство для торга увеличивают фактическую прибыль.',
    'Хорошо построенный разговор открывает новое соглашение.',
    'Быстрота действия повышает доверие окружения.',
    'Усилия возвращаются конкретным результатом.',
    'Разобранное место или календарь дают новую энергию.',
    'Честное выражение углубляет отношения.',
    'Хорошие данные усиливают рабочую презентацию.',
    'Аккуратное закрытие года готовит лучший старт.',
  ],
  caution: [
    'Не берите много задач сразу; энергия может расползтись.',
    'Расплывчатая договорённость позже станет спором; пишите условия.',
    'Всплеск чувств задерживает решение; подождите день.',
  ],
  advice: [
    'Выбирайте одну вещь в неделю и доводите её до конца.',
    'Спрашивайте прямо вместо предположений.',
    'Оставляйте в календаре время на отдых.',
  ],
  accent: {
    total: ['Направление месяца вверх, если не спешить.', 'Маленькая настройка даёт большой эффект.', 'Ритм важнее скорости.'],
    wealth: ['Финансы на стороне ясных критериев.', 'Проверяйте условия до согласия.', 'Регулярная малая экономия расширяет выбор.'],
    business: ['Доказательства усиливают предложение.', 'Аккуратный календарь сохраняет качество.', 'Время определяет итог переговоров.'],
    love: ['Честность сокращает дистанцию.', 'Тёплый язык меняет атмосферу.', 'Понимайте прежде чем судить.'],
    relationships: ['Отношения начинаются с манеры говорить.', 'Настоящее слушание снижает конфликт.', 'Своевременный ответ возвращает доверие.'],
    health: ['Держите сон регулярным.', 'Лёгкое движение обостряет фокус.', 'Внесите время отдыха в день.'],
  },
}
