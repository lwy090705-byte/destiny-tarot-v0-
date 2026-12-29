import type { NewLanguageCode } from './lazy-new-lang'

/**
 * Play 스토어(Pi 없는) 빌드 문구 — 새로 추가된 5개 언어(tl·tr·ar·bn·ru).
 *
 * `playstore-i18n.ts` 의 핵심 언어 팩과 같은 키를 채운다. 이 파일이 없으면
 * 새 5개 언어에서 Play 결제 안내가 영어로 떨어지고, Pi 문구가 그대로 남는다.
 */
type Pack = Record<string, string>

const TL: Pack = {
  'playstore.badge': 'Bersyon ng Google Play',
  'playstore.headerProfile': 'Aking profile',
  'home.attendanceChip': 'Mag-check in +20P',
  'playstore.premiumPriceLabel': 'Bayad sa Google Play',
  'playstore.subscribeCta': 'Mag-subscribe gamit ang Google Play',
  'playstore.buyCta': 'Mag-top up gamit ang Google Play',
  'playstore.billingTitle': 'Bayad sa Google Play',
  'playstore.billingBody':
    'Isinasagawa ang bayad sa in-app na pagbabayad ng Google Play. Maaari mong pamahalaan o kanselahin ang subscription sa iyong Google Play account.',
  'playstore.billingUnavailableTitle': 'Bubukas ang bayad sa Google Play app',
  'playstore.billingUnavailableBody':
    'Hindi bumubukas ang in-app na pagbabayad sa preview ng browser. Bubukas ito sa Android app sa pamamagitan ng Google Play.',
  'playstore.loadingProducts': 'Nilo-load ang mga presyo…',
  'playstore.purchaseSuccess': 'Tapos na ang bayad.',
  'playstore.purchasePending': 'Kinukumpirma pa ang bayad mo. Kusang maidaragdag ito mamaya.',
  'playstore.purchaseCancelled': 'Kinansela ang bayad.',
  'playstore.purchaseFailed': 'Nabigo ang bayad. Subukan muli mamaya.',
  'playstore.pointsBonus': 'Bonus +{n}P',
  'playstore.pointsPacks': 'Mag-top up ng points',
  'playstore.adsRewards': 'Kumita ng points sa ads',
  'playstore.adsNote': 'Panoorin hanggang dulo ang ad para makakuha ng points.',
  'playstore.adPreviewNote': 'Preview: sa Android app, bubukas ang totoong AdMob rewarded ad.',
  'playstore.adPlaceholder': 'Lugar ng ad',
  'playstore.supportUnavailable':
    'Wala ang donasyon sa bersyon ng Google Play. Makipag-ugnayan sa amin sa email.',
  'playstore.pointsShopNote':
    'Bubukas ang top-up ng points sa in-app na pagbabayad ng Google Play. Sa ngayon, makakakuha ka ng points sa panonood ng ads.',
  'playstore.premiumNote':
    '• Isinasagawa ang bayad sa in-app na pagbabayad ng Google Play.\n• Maaari mong pamahalaan o kanselahin ang subscription sa iyong Google Play account.',
  'points.buyPi': 'Mag-top up gamit ang Google Play',
  'support.disclaimer1': '* Wala ang donasyon sa bersyon ng Google Play.',
  'terms.section7.title': '7. Points at in-app na pagbili',
  'terms.bodySection7':
    '• Nagbibigay ang serbisyo ng points (P) na ginagamit sa loob ng app. Nakukuha ang points nang libre sa araw-araw na check-in, panonood ng ads, mga event at roulette, at pag-refer ng kaibigan.\n• Ang bayad na points at premium pass ay binibili sa in-app na pagbabayad ng Google Play, at sumusunod ang bayad at refund sa patakaran ng Google Play.\n• Maaaring kanselahin anumang oras ang subscription sa settings ng Google Play account, at kusang magre-renew sa dulo ng panahon kung hindi kanselahin.\n• Hindi ibinibigay ang mga pagbiling hindi makumpirma, at maaaring bawiin ang points na nakuha sa hindi tamang paraan.\n• Isang taon ang bisa ng points mula nang makuha at nawawala kapag binura ang profile.\n• Presyo ng premium features: Ulat ng Nakaraang Buhay 20P · Kalendaryo ng Masuwerteng Araw 20P · hula sa palad 30P · AI Face Reading 30P · Personal na Lucky Talisman 2027 50P / 100P. Kapag unang gumawa ng bagong palayaw, may isang beses na +30P bonus sa pag-sign up.',
  'playstore.faqPoints':
    'Gumagamit ng 10 points ang bawat pagsusuri ng saju, fortune, tarot, compatibility o MBTI. Makakakuha ng points sa araw-araw na check-in sa profile screen (20 points kada araw), panonood ng ads, pag-refer ng kaibigan at in-app na pagbili sa Google Play. Habang aktibo ang premium subscription, mababasa ang tarot, compatibility at fortune nang walang bawas na points. Ang premium features: Ulat ng Nakaraang Buhay 20P, Kalendaryo ng Masuwerteng Araw 20P, hula sa palad 30P, AI Face Reading 30P, at Personal na Lucky Talisman 2027 50P / 100P. Ang mga bagong miyembro ay may isang beses na +30P bonus sa pag-sign up.',
  'playstore.faqDevice':
    'Ginawa ang app para sa mobile screen at direktang gumagana sa Android phone. Maaari mong ilagay sa home screen at buksan na parang app, at kusang nag-a-update ang mga app na naka-install mula sa Google Play.',
}

const TR: Pack = {
  'playstore.badge': 'Google Play sürümü',
  'playstore.headerProfile': 'Profilim',
  'home.attendanceChip': 'Giriş yap +20P',
  'playstore.premiumPriceLabel': 'Google Play ödemesi',
  'playstore.subscribeCta': 'Google Play ile abone ol',
  'playstore.buyCta': 'Google Play ile yükle',
  'playstore.billingTitle': 'Google Play ödemesi',
  'playstore.billingBody':
    'Ödeme, Google Play uygulama içi ödeme ile yapılır. Aboneliğinizi Google Play hesabınızdan yönetebilir veya iptal edebilirsiniz.',
  'playstore.billingUnavailableTitle': 'Ödeme Google Play uygulamasında açılır',
  'playstore.billingUnavailableBody':
    'Uygulama içi ödeme tarayıcı önizlemesinde açılmaz. Android uygulamasında Google Play üzerinden açılır.',
  'playstore.loadingProducts': 'Fiyatlar yükleniyor…',
  'playstore.purchaseSuccess': 'Ödeme tamamlandı.',
  'playstore.purchasePending': 'Ödemeniz doğrulanıyor. Kısa süre içinde otomatik olarak yansıyacak.',
  'playstore.purchaseCancelled': 'Ödeme iptal edildi.',
  'playstore.purchaseFailed': 'Ödeme başarısız oldu. Lütfen biraz sonra tekrar deneyin.',
  'playstore.pointsBonus': 'Bonus +{n}P',
  'playstore.pointsPacks': 'Puan yükle',
  'playstore.adsRewards': 'Reklamla puan kazan',
  'playstore.adsNote': 'Reklamı sonuna kadar izleyin ve puan kazanın.',
  'playstore.adPreviewNote': 'Önizleme: Android uygulamasında gerçek AdMob ödüllü reklamı açılır.',
  'playstore.adPlaceholder': 'Reklam alanı',
  'playstore.supportUnavailable':
    'Bağış özelliği Google Play sürümünde sunulmuyor. Lütfen e-posta ile iletişime geçin.',
  'playstore.pointsShopNote':
    'Puan yükleme Google Play uygulama içi ödeme ile açılır. Şimdilik reklam izleyerek puan toplayabilirsiniz.',
  'playstore.premiumNote':
    '• Ödeme, Google Play uygulama içi ödeme ile yapılır.\n• Aboneliği Google Play hesabınızdan yönetebilir veya iptal edebilirsiniz.',
  'points.buyPi': 'Google Play ile yükle',
  'support.disclaimer1': '* Bağış, Google Play sürümünde sunulmaz.',
  'terms.section7.title': '7. Puanlar ve uygulama içi satın alımlar',
  'terms.bodySection7':
    '• Hizmet, uygulama içinde kullanılan puanlar (P) sunar. Puanlar günlük giriş, reklam izleme, etkinlik ve çark ile arkadaş davetiyle ücretsiz toplanabilir.\n• Ücretli puanlar ve premium erişimler Google Play uygulama içi ödeme ile satın alınır; ödeme ve iadeler Google Play politikasına tabidir.\n• Abonelik ürünleri Google Play hesap ayarlarından her zaman iptal edilebilir; iptal edilmezse dönem sonunda otomatik yenilenir.\n• Doğrulanamayan satın alımlar için puan verilmez ve usulsüz elde edilen puanlar geri alınabilir.\n• Puanlar kazanıldığı tarihten itibaren bir yıl geçerlidir ve profil silindiğinde kaybolur.\n• Premium özellik fiyatları: Geçmiş Yaşam Raporu 20P · Uğurlu Gün Takvimi 20P · el falı 30P · Yapay Zekâ Yüz Okuma 30P · 2027 Şans Tılsımı 50P / 100P. Yeni bir takma ad ilk kez oluşturulduğunda bir kez +30P üyelik bonusu verilir.',
  'playstore.faqPoints':
    'Bir saju, fal, tarot, uyum veya MBTI analizi 10 puan kullanır. Puanlar profil ekranındaki günlük girişle (günde 20 puan), reklam izleyerek, arkadaş davet ederek ve Google Play uygulama içi satın alımlarla toplanır. Premium abonelik aktifken tarot, uyum ve fal okumaları puan harcamadan görüntülenir. Premium özellikler: Geçmiş Yaşam Raporu 20P, Uğurlu Gün Takvimi 20P, el falı 30P, Yapay Zekâ Yüz Okuma 30P ve 2027 Şans Tılsımı 50P / 100P. Yeni üyelere bir kez +30P üyelik bonusu verilir.',
  'playstore.faqDevice':
    'Uygulama mobil ekranlar için tasarlandı ve Android telefonlarda doğrudan çalışır. Ana ekranınıza ekleyip bir uygulama gibi açabilirsiniz; Google Play’den kurulan uygulamalar yeni sürüm çıktığında otomatik güncellenir.',
}

const AR: Pack = {
  'playstore.badge': 'إصدار Google Play',
  'playstore.headerProfile': 'ملفي الشخصي',
  'home.attendanceChip': 'سجّل الحضور \u2066+20P\u2069',
  'playstore.premiumPriceLabel': 'الدفع عبر Google Play',
  'playstore.subscribeCta': 'اشترك عبر Google Play',
  'playstore.buyCta': 'اشحن عبر Google Play',
  'playstore.billingTitle': 'الدفع عبر Google Play',
  'playstore.billingBody':
    'تتم عملية الدفع عبر الدفع داخل التطبيق من Google Play. يمكنك إدارة الاشتراك أو إلغاؤه من حسابك في Google Play.',
  'playstore.billingUnavailableTitle': 'تُفتح عملية الدفع في تطبيق Google Play',
  'playstore.billingUnavailableBody':
    'لا يُفتح الدفع داخل التطبيق في معاينة المتصفح. يُفتح في تطبيق Android عبر Google Play.',
  'playstore.loadingProducts': 'جارٍ تحميل الأسعار…',
  'playstore.purchaseSuccess': 'تم الدفع بنجاح.',
  'playstore.purchasePending': 'جارٍ تأكيد الدفع. سيُضاف تلقائيًا بعد قليل.',
  'playstore.purchaseCancelled': 'تم إلغاء الدفع.',
  'playstore.purchaseFailed': 'فشل الدفع. يرجى المحاولة مرة أخرى بعد قليل.',
  'playstore.pointsBonus': 'مكافأة +{n}P',
  'playstore.pointsPacks': 'شحن النقاط',
  'playstore.adsRewards': 'اكسب نقاطًا عبر الإعلانات',
  'playstore.adsNote': 'شاهد الإعلان حتى النهاية لتحصل على النقاط.',
  'playstore.adPreviewNote': 'معاينة: يعرض تطبيق Android إعلان AdMob المكافئ الحقيقي.',
  'playstore.adPlaceholder': 'مساحة إعلانية',
  'playstore.supportUnavailable':
    'التبرعات غير متاحة في إصدار Google Play. يرجى التواصل معنا عبر البريد الإلكتروني.',
  'playstore.pointsShopNote':
    'يُفتح شحن النقاط عبر الدفع داخل التطبيق من Google Play. حاليًا يمكنك جمع النقاط بمشاهدة الإعلانات.',
  'playstore.premiumNote':
    '• يتم الدفع عبر الدفع داخل التطبيق من Google Play.\n• يمكنك إدارة الاشتراك أو إلغاؤه من حسابك في Google Play.',
  'points.buyPi': 'اشحن عبر Google Play',
  'support.disclaimer1': '* التبرعات غير متاحة في إصدار Google Play.',
  'terms.section7.title': '7. النقاط والشراء داخل التطبيق',
  'terms.bodySection7':
    '• تقدّم الخدمة نقاطًا (P) تُستخدم داخل التطبيق. يمكن جمع النقاط مجانًا عبر الحضور اليومي ومشاهدة الإعلانات والفعاليات والعجلة ودعوة الأصدقاء.\n• تُشترى النقاط المدفوعة وبطاقات الاشتراك المميّز عبر الدفع داخل التطبيق من Google Play، وتخضع المدفوعات والمبالغ المستردة لسياسة Google Play.\n• يمكن إلغاء منتجات الاشتراك في أي وقت من إعدادات حساب Google Play، وتُجدَّد تلقائيًا عند انتهاء المدة ما لم تُلغَ.\n• لا تُمنح المشتريات التي لا يمكن التحقق منها، وقد تُسحب النقاط المكتسبة بطرق غير مشروعة.\n• تنتهي صلاحية النقاط بعد سنة من اكتسابها وتُفقد عند حذف الملف الشخصي.\n• أسعار الميزات المميزة: تقرير الحياة السابقة 20P · تقويم الأيام المباركة 20P · قراءة الكف 30P · قراءة الوجه بالذكاء الاصطناعي 30P · تميمة الحظ 2027 بـ50P / 100P. عند إنشاء لقب جديد لأول مرة تُمنح مكافأة تسجيل +30P لمرة واحدة.',
  'playstore.faqPoints':
    'يستخدم كل تحليل ساجو أو حظ أو تاروت أو توافق أو MBTI عشر نقاط. تُجمع النقاط بالحضور اليومي في شاشة الملف الشخصي (20 نقطة يوميًا)، وبمشاهدة الإعلانات، ودعوة الأصدقاء، والشراء داخل التطبيق من Google Play. وأثناء الاشتراك المميّز يمكن الاطلاع على التاروت والتوافق والحظ دون خصم نقاط. الميزات المميزة: تقرير الحياة السابقة 20P، تقويم الأيام المباركة 20P، قراءة الكف 30P، قراءة الوجه بالذكاء الاصطناعي 30P، وتميمة الحظ 2027 بـ50P / 100P. يحصل الأعضاء الجدد على مكافأة تسجيل +30P لمرة واحدة.',
  'playstore.faqDevice':
    'صُمم التطبيق لشاشات الهواتف ويعمل مباشرة على هواتف Android. يمكنك إضافته إلى الشاشة الرئيسية وفتحه كتطبيق، وتتحدّث التطبيقات المثبّتة من Google Play تلقائيًا عند صدور إصدار جديد.',
}

const BN: Pack = {
  'playstore.badge': 'Google Play সংস্করণ',
  'playstore.headerProfile': 'আমার প্রোফাইল',
  'home.attendanceChip': 'চেক-ইন +20P',
  'playstore.premiumPriceLabel': 'Google Play পেমেন্ট',
  'playstore.subscribeCta': 'Google Play দিয়ে সাবস্ক্রাইব করুন',
  'playstore.buyCta': 'Google Play দিয়ে রিচার্জ করুন',
  'playstore.billingTitle': 'Google Play পেমেন্ট',
  'playstore.billingBody':
    'পেমেন্ট Google Play ইন-অ্যাপ বিলিংয়ের মাধ্যমে হয়। Google Play অ্যাকাউন্ট থেকে সাবস্ক্রিপশন পরিচালনা বা বাতিল করতে পারবেন।',
  'playstore.billingUnavailableTitle': 'পেমেন্ট Google Play অ্যাপে খুলবে',
  'playstore.billingUnavailableBody':
    'ব্রাউজার প্রিভিউতে ইন-অ্যাপ বিলিং খোলে না। Android অ্যাপে Google Play-এর মাধ্যমে খোলে।',
  'playstore.loadingProducts': 'দাম লোড হচ্ছে…',
  'playstore.purchaseSuccess': 'পেমেন্ট সম্পন্ন হয়েছে।',
  'playstore.purchasePending': 'পেমেন্ট যাচাই হচ্ছে। কিছুক্ষণ পরে স্বয়ংক্রিয়ভাবে যোগ হবে।',
  'playstore.purchaseCancelled': 'পেমেন্ট বাতিল হয়েছে।',
  'playstore.purchaseFailed': 'পেমেন্ট ব্যর্থ হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।',
  'playstore.pointsBonus': 'বোনাস +{n}P',
  'playstore.pointsPacks': 'পয়েন্ট রিচার্জ',
  'playstore.adsRewards': 'বিজ্ঞাপন দেখে পয়েন্ট নিন',
  'playstore.adsNote': 'বিজ্ঞাপন শেষ পর্যন্ত দেখলে পয়েন্ট পাবেন।',
  'playstore.adPreviewNote': 'প্রিভিউ: Android অ্যাপে আসল AdMob রিওয়ার্ডেড বিজ্ঞাপন খুলবে।',
  'playstore.adPlaceholder': 'বিজ্ঞাপনের স্থান',
  'playstore.supportUnavailable':
    'Google Play সংস্করণে অনুদান সুবিধা নেই। অনুগ্রহ করে ইমেলে যোগাযোগ করুন।',
  'playstore.pointsShopNote':
    'পয়েন্ট রিচার্জ Google Play ইন-অ্যাপ বিলিংয়ে খুলবে। এখন বিজ্ঞাপন দেখে পয়েন্ট জমাতে পারবেন।',
  'playstore.premiumNote':
    '• পেমেন্ট Google Play ইন-অ্যাপ বিলিংয়ের মাধ্যমে হয়।\n• Google Play অ্যাকাউন্ট থেকে সাবস্ক্রিপশন পরিচালনা বা বাতিল করতে পারবেন।',
  'points.buyPi': 'Google Play দিয়ে রিচার্জ করুন',
  'support.disclaimer1': '* Google Play সংস্করণে অনুদান নেই।',
  'terms.section7.title': '৭. পয়েন্ট ও ইন-অ্যাপ কেনাকাটা',
  'terms.bodySection7':
    '• অ্যাপের ভেতরে ব্যবহৃত পয়েন্ট (P) প্রদান করে এই পরিষেবা। দৈনিক চেক-ইন, বিজ্ঞাপন দেখা, ইভেন্ট ও রুলেট এবং বন্ধু রেফার করে বিনামূল্যে পয়েন্ট জমানো যায়।\n• পেইড পয়েন্ট ও প্রিমিয়াম পাস Google Play ইন-অ্যাপ বিলিংয়ের মাধ্যমে কেনা হয়, এবং পেমেন্ট ও রিফান্ড Google Play নীতিমালা অনুসরণ করে।\n• Google Play অ্যাকাউন্ট সেটিংস থেকে যেকোনো সময় সাবস্ক্রিপশন বাতিল করা যায়, বাতিল না করলে মেয়াদ শেষে স্বয়ংক্রিয়ভাবে নবায়ন হয়।\n• যাচাই করা যায় না এমন কেনাকাটায় পয়েন্ট দেওয়া হয় না, এবং অসদুপায়ে অর্জিত পয়েন্ট প্রত্যাহার হতে পারে।\n• পয়েন্ট অর্জনের এক বছর পর মেয়াদ শেষ হয় এবং প্রোফাইল মুছে ফেললে হারিয়ে যায়।\n• প্রিমিয়াম ফিচারের দাম: পূর্বজন্ম রিপোর্ট 20P · শুভ দিনের ক্যালেন্ডার 20P · হস্তরেখা পাঠ 30P · AI মুখাকৃতি পাঠ 30P · ২০২৭ ভাগ্য-তাবিজ 50P / 100P। নতুন ডাকনাম প্রথমবার তৈরি করলে একবার +30P সদস্যতা বোনাস দেওয়া হয়।',
  'playstore.faqPoints':
    'সাজু, ভাগ্য, ট্যারট, মিল বা MBTI বিশ্লেষণে প্রতি বার ১০ পয়েন্ট লাগে। প্রোফাইল স্ক্রিনে দৈনিক চেক-ইন (দিনে ২০ পয়েন্ট), বিজ্ঞাপন দেখা, বন্ধু রেফার এবং Google Play ইন-অ্যাপ কেনাকাটার মাধ্যমে পয়েন্ট জমানো যায়। প্রিমিয়াম সাবস্ক্রিপশন চালু থাকলে পয়েন্ট খরচ ছাড়াই ট্যারট, মিল ও ভাগ্য দেখা যায়। প্রিমিয়াম ফিচার: পূর্বজন্ম রিপোর্ট 20P, শুভ দিনের ক্যালেন্ডার 20P, হস্তরেখা পাঠ 30P, AI মুখাকৃতি পাঠ 30P এবং ২০২৭ ভাগ্য-তাবিজ 50P / 100P। নতুন সদস্যরা একবার +30P সদস্যতা বোনাস পান।',
  'playstore.faqDevice':
    'মোবাইল স্ক্রিনের জন্য তৈরি এই অ্যাপ Android ফোনে সরাসরি চলে। হোম স্ক্রিনে রাখা যায় এবং অ্যাপের মতো খোলা যায়, আর Google Play থেকে ইনস্টল করা অ্যাপ নতুন সংস্করণ এলে স্বয়ংক্রিয়ভাবে আপডেট হয়।',
}

const RU: Pack = {
  'playstore.badge': 'Версия Google Play',
  'playstore.headerProfile': 'Мой профиль',
  'home.attendanceChip': 'Отметиться +20P',
  'playstore.premiumPriceLabel': 'Оплата через Google Play',
  'playstore.subscribeCta': 'Подписаться через Google Play',
  'playstore.buyCta': 'Пополнить через Google Play',
  'playstore.billingTitle': 'Оплата через Google Play',
  'playstore.billingBody':
    'Оплата проходит через встроенные покупки Google Play. Подписку можно изменить или отменить в аккаунте Google Play.',
  'playstore.billingUnavailableTitle': 'Оплата открывается в приложении Google Play',
  'playstore.billingUnavailableBody':
    'Встроенные покупки не открываются в предпросмотре браузера. Они открываются в приложении Android через Google Play.',
  'playstore.loadingProducts': 'Загрузка цен…',
  'playstore.purchaseSuccess': 'Оплата выполнена.',
  'playstore.purchasePending': 'Платёж подтверждается. Он будет зачтён автоматически чуть позже.',
  'playstore.purchaseCancelled': 'Оплата отменена.',
  'playstore.purchaseFailed': 'Не удалось выполнить оплату. Попробуйте ещё раз чуть позже.',
  'playstore.pointsBonus': 'Бонус +{n}P',
  'playstore.pointsPacks': 'Пополнить баллы',
  'playstore.adsRewards': 'Получайте баллы за рекламу',
  'playstore.adsNote': 'Досмотрите рекламу до конца и получите баллы.',
  'playstore.adPreviewNote':
    'Предпросмотр: в приложении Android открывается настоящая реклама AdMob с вознаграждением.',
  'playstore.adPlaceholder': 'Рекламное место',
  'playstore.supportUnavailable':
    'Донаты не предусмотрены в версии для Google Play. Пожалуйста, напишите нам по электронной почте.',
  'playstore.pointsShopNote':
    'Пополнение баллов открывается через встроенные покупки Google Play. Пока баллы можно собирать, просматривая рекламу.',
  'playstore.premiumNote':
    '• Оплата проходит через встроенные покупки Google Play.\n• Подписку можно изменить или отменить в аккаунте Google Play.',
  'points.buyPi': 'Пополнить через Google Play',
  'support.disclaimer1': '* Донаты не предусмотрены в версии для Google Play.',
  'terms.section7.title': '7. Баллы и встроенные покупки',
  'terms.bodySection7':
    '• Сервис предоставляет баллы (P) для использования в приложении. Баллы можно собирать бесплатно за ежедневную отметку, просмотр рекламы, события и рулетку, а также за приглашение друзей.\n• Платные баллы и премиум-доступы покупаются через встроенные покупки Google Play; оплата и возврат средств подчиняются правилам Google Play.\n• Подписку можно отменить в любой момент в настройках аккаунта Google Play; без отмены она продлевается автоматически по окончании периода.\n• Покупки, которые не удаётся подтвердить, не зачисляются, а баллы, полученные нечестным путём, могут быть аннулированы.\n• Баллы действуют один год с момента начисления и сгорают при удалении профиля.\n• Стоимость премиум-функций: Отчёт о прошлой жизни 20P · Календарь благоприятных дней 20P · чтение по руке 30P · ИИ-чтение лица 30P · Талисман удачи 2027 50P / 100P. При первом создании нового никнейма однократно начисляется бонус за регистрацию +30P.',
  'playstore.faqPoints':
    'Один разбор саджу, судьбы, таро, совместимости или MBTI использует 10 баллов. Баллы собираются за ежедневную отметку на экране профиля (20 баллов в день), просмотр рекламы, приглашение друзей и встроенные покупки Google Play. При активной премиум-подписке таро, совместимость и предсказания доступны без списания баллов. Премиум-функции: Отчёт о прошлой жизни 20P, Календарь благоприятных дней 20P, чтение по руке 30P, ИИ-чтение лица 30P и Талисман удачи 2027 50P / 100P. Новые участники получают однократный бонус +30P за регистрацию.',
  'playstore.faqDevice':
    'Приложение создано для мобильных экранов и работает прямо на телефонах Android. Его можно добавить на главный экран и открывать как приложение, а установленные из Google Play приложения обновляются автоматически.',
}

export const PLAYSTORE_PACKS_NEW: Record<NewLanguageCode, Pack> = {
  tl: TL,
  tr: TR,
  ar: AR,
  bn: BN,
  ru: RU,
}

/** /tarot-guide '6. 카드 뽑는 방법' — Pi 충전 문장을 Google Play 결제 문장으로. */
export const TAROT_GUIDE_POINTS_NEW: Record<NewLanguageCode, string> = {
  tl: 'Gumagamit ng 10 points ang bawat tarot reading, at habang aktibo ang premium, mababasa ito nang walang bawas na points. Nakukuha ang points sa check-in, panonood ng ads, pag-refer ng kaibigan at in-app na pagbabayad ng Google Play.',
  tr: 'Bir tarot okuması 10 puan kullanır; premium abonelik aktifken puan harcamadan görüntülenebilir. Puanlar günlük giriş, reklam izleme, arkadaş daveti ve Google Play uygulama içi ödeme ile toplanır.',
  ar: 'تستخدم قراءة التاروت 10 نقاط لكل مرة، ويمكن الاطلاع عليها دون خصم نقاط أثناء الاشتراك المميّز. تُجمع النقاط عبر الحضور اليومي ومشاهدة الإعلانات ودعوة الأصدقاء والدفع داخل التطبيق من Google Play.',
  bn: 'প্রতি বার ট্যারট রিডিংয়ে ১০ পয়েন্ট লাগে, আর প্রিমিয়াম চালু থাকলে পয়েন্ট খরচ ছাড়াই দেখা যায়। চেক-ইন, বিজ্ঞাপন দেখা, বন্ধু রেফার ও Google Play ইন-অ্যাপ পেমেন্টে পয়েন্ট জমানো যায়।',
  ru: 'Одно чтение таро использует 10 баллов, а при активной премиум-подписке его можно смотреть без списания баллов. Баллы собираются за отметку, просмотр рекламы, приглашение друзей и встроенные покупки Google Play.',
}

/** 화면에 그대로 노출되면서 Pi를 말하던 문구 — Play 빌드용으로 바꾼다. */
export const PI_TEXT_OVERRIDES_NEW: Record<NewLanguageCode, Pack> = {
  tl: {
    'adSponsor.guideBody':
      'Ito ay lugar para sa promotional na ad.\n\nMaaaring magrehistro ng ad ang mga katuwang sa takdang panahon (hal. 7 araw, 1 buwan).\n\nLibre muna ngayon hanggang sa susunod na abiso.\n\nIpinagbabawal ang ilegal na sugal, scam sa pananalapi, nilalamang adult, panloloko, o ad na may poot at maaalis agad.',
  },
  tr: {
    'adSponsor.guideBody':
      'Burası tanıtım amaçlı reklam alanıdır.\n\nOrtaklar, belirli bir süre (örn. 7 gün, 1 ay) için reklam kaydedebilir.\n\nŞimdilik ücretsizdir; aksi duyurulana kadar serbestçe kullanılabilir.\n\nYasa dışı kumar, finans dolandırıcılığı, yetişkin içerik, sahtekârlık veya nefret içeren reklamlar kabul edilmez ve kaldırılır.',
  },
  ar: {
    'adSponsor.guideBody':
      'هذه مساحة إعلانية ترويجية.\n\nيمكن للشركاء تسجيل إعلان لمدة محددة (مثل 7 أيام أو شهر).\n\nوهي مجانية حاليًا حتى إشعار آخر.\n\nيُمنع التسويق للقمار غير القانوني أو الاحتيال المالي أو محتوى البالغين أو النصب أو خطاب الكراهية، ويُحذف عند المخالفة.',
  },
  bn: {
    'adSponsor.guideBody':
      'এটি প্রচারমূলক বিজ্ঞাপনের জায়গা।\n\nঅংশীদাররা নির্দিষ্ট সময়ের জন্য (যেমন ৭ দিন, ১ মাস) বিজ্ঞাপন নিবন্ধন করতে পারেন।\n\nএখন এটি বিনামূল্যে; পরবর্তী ঘোষণা পর্যন্ত অবাধে ব্যবহার করা যাবে।\n\nঅবৈধ জুয়া, আর্থিক প্রতারণা, প্রাপ্তবয়স্ক কনটেন্ট, স্ক্যাম বা ঘৃণামূলক বিজ্ঞাপন নিষিদ্ধ এবং পাওয়া গেলে সরিয়ে ফেলা হবে।',
  },
  ru: {
    'adSponsor.guideBody':
      'Это площадка для промо-рекламы.\n\nПартнёры могут разместить рекламу на определённый срок (например, 7 дней или месяц).\n\nСейчас она бесплатна до особого уведомления.\n\nРеклама незаконных азартных игр, финансовых мошенничеств, для взрослых, обмана или вражды запрещена и удаляется.',
  },
}

export const SUPPORT_TITLES_NEW: Record<NewLanguageCode, Pack> = {
  tl: { 'support.title': 'Makipag-ugnayan', 'support.thankYou': 'Makipag-ugnayan sa amin sa email' },
  tr: { 'support.title': 'İletişim', 'support.thankYou': 'Lütfen bize e-posta ile ulaşın' },
  ar: { 'support.title': 'التواصل معنا', 'support.thankYou': 'يرجى التواصل معنا عبر البريد الإلكتروني' },
  bn: { 'support.title': 'যোগাযোগ', 'support.thankYou': 'অনুগ্রহ করে ইমেলে যোগাযোগ করুন' },
  ru: { 'support.title': 'Связаться', 'support.thankYou': 'Пожалуйста, напишите нам по электронной почте' },
}

export const ONE_TIME_BODY_NEW: Record<NewLanguageCode, Pack> = {
  tl: {
    'playstore.billingBodyOneTime':
      'Isinasagawa ang bayad sa in-app na pagbabayad ng Google Play. Idaragdag agad ang points kapag nakumpirma ang bayad.',
  },
  tr: {
    'playstore.billingBodyOneTime':
      'Ödeme, Google Play uygulama içi ödeme ile yapılır. Ödeme doğrulandığında puanlar hemen eklenir.',
  },
  ar: {
    'playstore.billingBodyOneTime':
      'يتم الدفع عبر الدفع داخل التطبيق من Google Play. وتُضاف النقاط فور تأكيد العملية.',
  },
  bn: {
    'playstore.billingBodyOneTime':
      'পেমেন্ট Google Play ইন-অ্যাপ বিলিংয়ের মাধ্যমে হয়। পেমেন্ট যাচাই হলে পয়েন্ট সাথে সাথে যোগ হবে।',
  },
  ru: {
    'playstore.billingBodyOneTime':
      'Оплата проходит через встроенные покупки Google Play. Баллы начисляются сразу после подтверждения платежа.',
  },
}
