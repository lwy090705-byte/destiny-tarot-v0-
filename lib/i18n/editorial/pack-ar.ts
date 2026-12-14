import type {
  GuideEditorialContent,
  HomeEditorialContent,
  TarotGuideEditorialContent,
} from './types'

/** Arabic (ar) — home / guide / tarot-guide editorial text (compact). */
export const homeAr: HomeEditorialContent = {
  about: {
    heading: 'ما نوع خدمة Destiny & Tarot؟',
    paragraphs: [
      'يجمع Destiny & Tarot قراءة ساجو الشرقية وحظ اليوم وقراءات التاروت وتوافق شخصين وتحليل MBTI في شاشة واحدة، بناءً على تاريخ ميلادك.',
      'أدخل الاسم وتاريخ الميلاد فقط، فيعرض التطبيق الأعمدة الأربعة وتوازن العناصر الخمسة، ويقسّم اليوم إلى حظ عام ومال ومهنة وحب وعلاقات وصحة. كل النتائج محتوى استرشادي مبني على طرق القراءة التقليدية.',
    ],
  },
  howTo: {
    heading: 'كيفية الاستخدام',
    intro: 'اختر الفئة ثم أدخل المعلومات أو اختر ما تطلبه الشاشة.',
    steps: [
      { title: 'اختر الفئة', body: 'استخدم الفئات أعلى الشاشة لاختيار ساجو أو حظ اليوم أو التاروت أو التوافق أو MBTI.' },
      { title: 'أدخل بياناتك', body: 'أدخل الاسم وتاريخ الميلاد، واختر التقويم الشمسي أو القمري، وأضف وقت الميلاد إن كنت تعرفه.' },
      { title: 'حلّل واقرأ', body: 'اضغط التحليل لترى النتيجة. تبقى الملفات المحفوظة لزيارتك القادمة.' },
    ],
    note: 'النتائج للاسترشاد وقد تختلف عن الواقع.',
  },
  features: {
    heading: 'ماذا يعرض كل قسم',
    intro: 'نظرة سريعة على الفئات الخمس.',
    items: [
      { icon: '🌙', title: 'ساجو', summary: 'يقرأ الشخصية والمال والمهنة والحب من تاريخ الميلاد.', detail: 'يعرض الأعمدة الأربعة وتوزيع العناصر الخمسة.', href: '/guide', linkLabel: 'اقرأ دليل ساجو' },
      { icon: '☀️', title: 'حظ اليوم', summary: 'يقرأ حظ اليوم ومسار اليوم.', detail: 'يقسّمه إلى عام ومال ومهنة وحب وعلاقات وصحة، مع لون ورقم محظوظين.', href: '/guide', linkLabel: 'كيف تستخدم حظ اليوم' },
      { icon: '🔮', title: 'التاروت', summary: 'اختر بطاقة واقرأ معناها.', detail: 'يمكنك اختيار بطاقة أو ثلاث من مجموعة 78 بطاقة.', href: '/tarot-guide', linkLabel: 'دليل التاروت' },
      { icon: '💞', title: 'التوافق', summary: 'يقارن تاريخي ميلاد.', detail: 'ينظر إلى الحب والرابطة والثقة واحدًا واحدًا.', href: '/guide', linkLabel: 'دليل التوافق' },
      { icon: '🧩', title: 'MBTI', summary: '12 سؤالًا لنوع الشخصية.', detail: 'يشمل القوة والضعف وأسلوب الحب والتوافق المهني.', href: '/guide', linkLabel: 'دليل MBTI' },
    ],
  },
  faq: {
    heading: 'الأسئلة الشائعة',
    intro: 'أسئلة يطرحها المستخدمون الجدد كثيرًا.',
    items: [
      { question: 'هل أحتاج إلى تسجيل؟', answer: 'لا. يمكنك البدء فورًا ويُحفظ الملف على هذا الجهاز.' },
      { question: 'هل يجب أن أعرف ساعة الميلاد؟', answer: 'لا. اختر «غير معروف» للحساب دون عمود الساعة.' },
      { question: 'هل التاروت مدفوع؟', answer: 'توجد قراءات مجانية، وبعض الميزات الأعمق تستخدم النقاط.' },
      { question: 'هل النتائج مؤكدة؟', answer: 'لا. هي إرشاد فقط وليست ضمانًا للأحداث.' },
    ],
  },
  related: {
    heading: 'أدلة تستحق القراءة',
    items: [
      { href: '/guide', title: 'دليل ساجو والحظ', description: 'كيف تقرأ الأعمدة الأربعة والعناصر الخمسة.' },
      { href: '/tarot-guide', title: 'دليل التاروت', description: 'معاني 22 أركانا كبرى والمجموعات الأربع.' },
      { href: '/announcements', title: 'الإعلانات', description: 'آخر تحديثات التطبيق.' },
    ],
  },
  footer: {
    disclaimer: 'كل النتائج محتوى استرشادي للترفيه والمعلومات.',
    copyright: '© 2026 Fortune & Tarot Services.',
  },
}

export const guideAr: GuideEditorialContent = {
  nav: { backHome: 'العودة إلى الرئيسية', pageTitle: 'دليل ساجو والحظ' },
  hero: { title: 'كيف تقرأ ساجو والحظ', intro: 'دليل مختصر للأعمدة الأربعة والعناصر الخمسة وطريقة قراءة النتائج.' },
  toc: {
    heading: 'المحتويات',
    ariaLabel: 'محتويات الدليل',
    items: [
      { href: '#saju', label: 'ما هو ساجو' },
      { href: '#elements', label: 'العناصر الخمسة' },
      { href: '#result', label: 'قراءة النتيجة' },
    ],
  },
  pillars: [
    { name: 'عمود السنة', meaning: 'الأجداد والطفولة', body: 'يُظهر بيئة النشأة وإرث الأسرة.' },
    { name: 'عمود الشهر', meaning: 'الوالدان والمجتمع', body: 'يُظهر العلاقة بالوالدين والموقع في المجتمع.' },
    { name: 'عمود اليوم', meaning: 'الذات الحقيقية', body: 'أهم عمود؛ الشخصية تقوم عليه.' },
    { name: 'عمود الساعة', meaning: 'الأبناء وآخر العمر', body: 'يُظهر آخر العمر والأبناء.' },
  ],
  fiveElements: {
    caption: 'العناصر الخمسة وطبائعها',
    headers: ['العنصر', 'الطبيعة', 'اللون', 'الأرقام', 'الاتجاه'],
    rows: [
      { name: 'الخشب', nature: 'النمو', color: 'أخضر', numbers: '3، 8', direction: 'الشرق' },
      { name: 'النار', nature: 'الاشتعال', color: 'أحمر', numbers: '2، 7', direction: 'الجنوب' },
      { name: 'التراب', nature: 'الثبات', color: 'أصفر', numbers: '5، 0', direction: 'الوسط' },
      { name: 'المعدن', nature: 'الحسم', color: 'أبيض', numbers: '4، 9', direction: 'الغرب' },
      { name: 'الماء', nature: 'الحكمة', color: 'أزرق', numbers: '1، 6', direction: 'الشمال' },
    ],
  },
  chapters: {
    whatIsSaju: {
      heading: 'ما هو ساجو',
      paragraphs: [
        'ساجو طريقة لقراءة القدر باستخدام سنة الميلاد وشهره ويومه وساعته كأربعة أعمدة.',
        'ليس تنبؤًا بل دليل للنظر في قوتك وضعفك.',
      ],
    },
    stemsBranches: {
      heading: 'العشرة جذوع والاثنتا عشرة فرعًا',
      paragraphs: [
        'تصف الجذوع العشرة نوع الطاقة، وتصف الفروع الاثنتا عشرة الموسم والاتجاه.',
        'معًا تصنع 60 تركيبًا يعطي كل سنة ويوم نبرة مختلفة.',
      ],
    },
    fiveElements: {
      heading: 'قراءة العناصر الخمسة',
      paragraphs: ['إن زاد عنصر قويت صفته، وإن نقص بحثنا عن التوازن.'],
      note: 'الهدف التوازن، لا الكمال.',
    },
    readResult: {
      heading: 'كيف تقرأ النتيجة',
      intro: 'راجع النتيجة بالترتيب.',
      steps: [
        { title: 'انظر عمود اليوم', body: 'الشخصية الأساسية هنا.' },
        { title: 'انظر توازن العناصر', body: 'لاحظ الزائد والناقص.' },
        { title: 'اقرأ الفئة', body: 'قارن المال والمهنة والحب والصحة.' },
      ],
    },
    dailyFortune: {
      heading: 'حظ اليوم',
      paragraphs: ['يعرض حظ اليوم في ستة مجالات.', 'استخدمه تذكيرًا لا تنبؤًا مؤكدًا.'],
    },
    compatibility: {
      heading: 'التوافق',
      paragraphs: ['يقارن تاريخي الميلاد للنظر في الطبع والرابطة.', 'التواصل أهم من الدرجات.'],
    },
    inputTips: {
      heading: 'نصائح إدخال البيانات',
      tips: ['استخدم تاريخ الميلاد الحقيقي.', 'اختر التقويم المستخدم في عائلتك.', 'أدخل الوقت إن كنت تعرفه.'],
    },
    misconceptions: {
      heading: 'أخطاء شائعة',
      items: [
        { question: 'هل ساجو مؤكد؟', answer: 'لا. هو دليل لا ضمان.' },
        { question: 'هل نقص عنصر سيئ؟', answer: 'لا. شائع ويمكن موازنته.' },
      ],
    },
  },
  related: {
    heading: 'أدلة ذات صلة',
    items: [
      { href: '/tarot-guide', title: 'دليل التاروت', description: 'معاني البطاقات.' },
      { href: '/', title: 'ابدأ القراءة', description: 'عد إلى الرئيسية وابدأ.' },
    ],
  },
  footerNote: 'هذا الدليل لفهم طرق القراءة التقليدية.',
}

export const tarotAr: TarotGuideEditorialContent = {
  nav: { backHome: 'العودة إلى الرئيسية', pageTitle: 'دليل التاروت' },
  hero: { title: 'دليل بطاقات التاروت الـ78', intro: 'شرح مختصر للـ22 أركانا كبرى والمجموعات الأربع.' },
  toc: {
    heading: 'المحتويات',
    ariaLabel: 'محتويات دليل التاروت',
    items: [
      { href: '#major', label: 'أركانا كبرى' },
      { href: '#suits', label: 'المجموعات الأربع' },
      { href: '#three', label: 'ثلاث بطاقات' },
    ],
  },
  majorArcana: [
    { number: 0, name: 'الأحمق', keyword: 'البداية' },
    { number: 1, name: 'الساحر', keyword: 'القدرة' },
    { number: 2, name: 'الكاهنة العليا', keyword: 'الحدس' },
    { number: 3, name: 'الإمبراطورة', keyword: 'النماء' },
    { number: 4, name: 'الإمبراطور', keyword: 'النظام' },
    { number: 5, name: 'الحبر الأعظم', keyword: 'التقليد' },
    { number: 6, name: 'العاشقان', keyword: 'الاختيار' },
    { number: 7, name: 'العربة', keyword: 'التقدم' },
    { number: 8, name: 'القوة', keyword: 'الشجاعة' },
    { number: 9, name: 'الناسك', keyword: 'التأمل' },
    { number: 10, name: 'عجلة الحظ', keyword: 'التغير' },
    { number: 11, name: 'العدالة', keyword: 'التوازن' },
    { number: 12, name: 'المشنوق', keyword: 'الانتظار' },
    { number: 13, name: 'الموت', keyword: 'الختام' },
    { number: 14, name: 'الاعتدال', keyword: 'الوسط' },
    { number: 15, name: 'الشيطان', keyword: 'القيد' },
    { number: 16, name: 'البرج', keyword: 'الانهيار' },
    { number: 17, name: 'النجمة', keyword: 'الأمل' },
    { number: 18, name: 'القمر', keyword: 'الغموض' },
    { number: 19, name: 'الشمس', keyword: 'الإشراق' },
    { number: 20, name: 'الحساب', keyword: 'الصحوة' },
    { number: 21, name: 'العالم', keyword: 'الاكتمال' },
  ],
  suits: [
    { name: 'الكؤوس', theme: 'المشاعر', body: 'عن الحب والعلاقات.' },
    { name: 'السيوف', theme: 'العقل', body: 'عن التفكير والتواصل.' },
    { name: 'العصي', theme: 'الفعل', body: 'عن العمل والطاقة.' },
    { name: 'الدراهم', theme: 'المال', body: 'عن الحياة المادية.' },
  ],
  chapters: {
    whatIsTarot: {
      heading: 'ما هو التاروت',
      paragraphs: ['التاروت 78 بطاقة تُستخدم للتأمل والنظر في الحال.', 'ليس تنبؤًا بل مرآة للحاضر.'],
    },
    majorArcana: {
      heading: 'أركانا كبرى',
      intro: '22 بطاقة تصف مراحل كبيرة في الحياة.',
      note: 'انتبه إلى شعورك أمام البطاقة لا المعنى وحده.',
    },
    minorArcana: {
      heading: 'أركانا صغرى',
      paragraphs: ['أربع مجموعات من 14 بطاقة — من الآس إلى الملك.'],
      numbersParagraph: 'الرقم يدل على المرحلة: الآس بداية والعشرة اكتمال.',
    },
    threeCard: {
      heading: 'ثلاث بطاقات',
      intro: 'الماضي والحاضر والمستقبل.',
      labels: { past: 'الماضي', present: 'الحاضر', future: 'المستقبل' },
      meanings: { past: 'ما شكّلك', present: 'ما يحدث الآن', future: 'إلى أين يتجه' },
      example: 'مثال: الماضي القدرة، الحاضر العدالة، المستقبل النجمة — أمل بعد قرار عادل.',
    },
    goodQuestions: {
      heading: 'أسئلة جيدة',
      intro: 'كلما كان السؤال أوضح كان الجواب أنفع.',
      items: ['ما الذي يجب أن أنتبه له الآن؟', 'ما الذي يساعد هذه العلاقة؟', 'ما الخطوة التالية؟'],
    },
    howToDraw: {
      heading: 'كيف تسحب',
      paragraphs: ['اهدأ أولًا، فكّر في السؤال، واختر البطاقة دون عجلة.'],
    },
    attitude: {
      heading: 'الموقف الصحيح',
      paragraphs: ['استخدم التاروت للتأمل واحتفظ بقرارك لنفسك.'],
    },
  },
  related: {
    heading: 'أدلة ذات صلة',
    items: [
      { href: '/guide', title: 'دليل ساجو', description: 'الأعمدة الأربعة والعناصر الخمسة.' },
      { href: '/', title: 'اسحب بطاقة', description: 'عد إلى الرئيسية.' },
    ],
  },
  footerNote: 'هذا الدليل لفهم التاروت كأداة تأمل.',
}
