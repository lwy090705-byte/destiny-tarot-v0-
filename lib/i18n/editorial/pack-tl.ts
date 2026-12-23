import type {
  GuideEditorialContent,
  HomeEditorialContent,
  TarotGuideEditorialContent,
} from './types'

/** Filipino (tl) — home / guide / tarot-guide editorial text (compact). */
export const homeTl: HomeEditorialContent = {
  about: {
    heading: 'Anong uri ng serbisyo ang Destiny & Tarot?',
    paragraphs: [
      'Pinagsasama ng Destiny & Tarot ang saju (Silangang astrolohiya), swerteng pang-araw, pagbasa ng tarot, pagkakatugma ng dalawang tao at MBTI sa isang screen, batay sa petsa ng kapanganakan.',
      'Maglagay lang ng pangalan at petsa ng kapanganakan at ilalabas ng app ang apat na haligi at ang balanse ng limang elemento, at hinahati ang araw sa pangkalahatan, pera, karera, pag-ibig, pakikipag-ugnayan at kalusugan. Lahat ng resulta ay gabay na batay sa mga tradisyonal na paraan ng pagbasa.',
    ],
  },
  howTo: {
    heading: 'Paano gamitin',
    intro: 'Pumili ng kategorya, pagkatapos ilagay ang impormasyon o piliin ang hinihingi ng screen.',
    steps: [
      {
        title: 'Pumili ng kategorya',
        body: "Sa mga kategorya sa itaas ng screen, piliin ang Zodiac (Big 3) × Limang Elemento, Eastern saju, swerte ngayong araw, compatibility, tarot, MBTI o dream dictionary. Sa unang pagbisita, naka-select na ang swerte ngayong araw.",
      },
      {
        title: 'Ilagay ang batayang detalye',
        body: 'Maglagay ng pangalan at petsa ng kapanganakan. Piliin kung solar o lunar, at idagdag ang oras kung alam mo.',
      },
      {
        title: 'Suriin at basahin',
        body: 'Pindutin ang pagsusuri upang makita ang resulta. Nano-save ang mga profile para sa susunod na bisita.',
      },
      {
        title: "Bumunot ng tarot cards",
        body: "Sa tarot, pumili muna ng paksa — pag-ibig, pera, karera o kalusugan — at pagkatapos ang 1, 3 o 5 card na bunot. Maglagay ng one-line na alalahanin at i-on ang reversed cards para sa mas malalim na basa; ikaw mismo ang pumipili mula sa 78 cards.",
      },
      {
        title: "Pagkakatugma at MBTI",
        body: "Sa compatibility, pumili ng dalawang naka-save na profile o ilagay ang detalye ng dalawa. Sa MBTI, sagutin ang 12 tanong at lalabas ang tipo at paliwanag.",
      },
    ],
    note: 'Ang mga resulta ay gabay lamang at maaaring iba sa tunay na kalagayan.',
  },
  features: {
    heading: 'Ano ang ipinapakita ng bawat feature',
    intro: "Mula sa Zodiac (Big 3) × Limang Elemento, Eastern saju, swerte ngayong araw, compatibility, tarot at MBTI hanggang dream dictionary at weekly lucky numbers — tingnan nang isang sulyap ang lahat ng pangunahing feature.",
    items: [
      {
        icon: '🌙',
        title: 'Saju',
        summary: 'Binabasa ang personalidad, pera, karera at pag-ibig mula sa petsa ng kapanganakan.',
        detail: 'Ipinapakita ang apat na haligi at ang distribusyon ng limang elemento.',
        href: '/guide',
        linkLabel: 'Basahin ang gabay sa saju',
      },
      {
        icon: '☀️',
        title: 'Swerteng pang-araw',
        summary: 'Binabasa ang swerte at takbo ng araw.',
        detail: 'Hinahati sa pangkalahatan, pera, karera, pag-ibig, pakikipag-ugnayan at kalusugan, may mapalad na kulay at numero.',
        href: '/guide',
        linkLabel: 'Paano gamitin ang swerteng pang-araw',
      },
      {
        icon: '🔮',
        title: 'Tarot',
        summary: 'Pumili ng kard at basahin ang kahulugan.',
        detail: "Pumili ng paksa — pag-ibig, pera, karera o kalusugan — at pagkatapos ay pumili ng isa, tatlo o limang card mula sa 78 nang ikaw mismo. Sinusuportahan din ang one-line na alalahanin at reversed-card setting.",
        href: '/tarot-guide',
        linkLabel: 'Tingnan ang gabay sa tarot',
      },
      {
        icon: '💞',
        title: 'Pagkakatugma',
        summary: 'Inihahambing ang dalawang petsa ng kapanganakan.',
        detail: 'Tinitignan ang pag-ibig, ugnayan at tiwala nang isa-isa.',
        href: '/guide',
        linkLabel: 'Gabay sa pagkakatugma',
      },
      {
        icon: '🧩',
        title: 'MBTI',
        summary: '12 tanong para sa uri ng personalidad.',
        detail: 'May kalakasan, kahinaan, estilo sa pag-ibig at bagay na trabaho.',
        href: '/guide',
        linkLabel: 'Gabay sa MBTI',
      },
      {
        icon: "🌌",
        title: "Zodiac (Big 3) × Limang Elemento",
        summary: "Cross-reading ng Araw, Buwan at Rising kasama ang limang elemento.",
        detail: "Tingnan ang Western Big 3 at Eastern five elements sa 20 kombinasyon, i-save bilang card at ihambing ang compatibility sa kaibigan.",
        href: "/zodiac-guide",
        linkLabel: "Buksan ang gabay sa zodiac",
      },
      {
        icon: "💭",
        title: "Diksyunaryo ng panaginip",
        summary: "Simbolo at senyales ng mabuti o masamang kapalaran ayon sa hayop, pera, kalikasan, tao, sitwasyon at lugar.",
        detail: "Hanapin ang 156 entry sa keyword search at theme filter, at tingnan nang libre ang swerteng panaginip ngayong araw.",
        href: "/dreams",
        linkLabel: "Buksan ang diksyunaryo ng panaginip",
      },
      {
        icon: "🎰",
        title: "Linggong lucky numbers",
        summary: "Ang lucky numbers ngayong linggo mula sa 3D draw machine.",
        detail: "Pumili ng Lotto 6/45 ng Korea, Pension Lottery 720+, US Powerball o Mega Millions at bumunot nang libre; ang huling 10 bunot ay nasa device lang na ito. Hindi garantisado ang panalo.",
        href: "/guide#lucky-numbers",
        linkLabel: "Paano gamitin ang lucky numbers",
      },
    ],
  },
  faq: {
    heading: 'Mga madalas itanong',
    intro: 'Mga karaniwang tanong ng mga bagong gumagamit.',
    items: [
      { question: 'Kailangan ko bang mag-sign up?', answer: 'Hindi. Maaari kang magsimula agad at nano-save ang profile sa device na ito.' },
      { question: 'Kailangan ko bang malaman ang oras ng kapanganakan?', answer: 'Hindi kinakailangan. Piliin ang “Hindi alam” upang kalkulahin nang walang haligi ng oras.' },
      { question: 'May bayad ba ang tarot?', answer: 'May libreng pagbasa; ang ilang mas malalim na feature ay gumagamit ng points.' },
      { question: 'Tiyak ba ang resulta?', answer: 'Hindi. Gabay lamang ang mga ito at hindi garantiya ng pangyayari.' },
    ],
  },
  related: {
    heading: 'Mga gabay na dapat basahin',
    items: [
      { href: '/guide', title: 'Gabay sa saju at swerte', description: 'Paano basahin ang apat na haligi at limang elemento.' },
      { href: '/tarot-guide', title: 'Gabay sa tarot', description: 'Kahulugan ng 22 Major Arcana at apat na suit.' },
      { href: '/announcements', title: 'Mga abiso', description: 'Pinakabagong update ng app.' },
    ],
  },
  footer: {
    disclaimer: 'Ang lahat ng resulta ay gabay lamang para sa libangan at impormasyon.',
    copyright: '© 2026 Fortune & Tarot Services.',
  },
}

export const guideTl: GuideEditorialContent = {
  nav: { backHome: 'Balik sa home', pageTitle: 'Gabay sa saju at swerte' },
  hero: {
    title: 'Paano basahin ang saju at swerte',
    intro: 'Maikling gabay sa apat na haligi, limang elemento at paraan ng pagbasa ng resulta.',
  },
  toc: {
    heading: 'Nilalaman',
    ariaLabel: 'Nilalaman ng gabay',
    items: [
      { href: '#saju', label: 'Ano ang saju' },
      { href: '#elements', label: 'Limang elemento' },
      { href: '#result', label: 'Paano basahin ang resulta' },
    ],
  },
  pillars: [
    { name: 'Haligi ng taon', meaning: 'Mga ninuno at pagkabata', body: 'Ipinapakita ang kapaligiran ng paglaki at pamana ng pamilya.' },
    { name: 'Haligi ng buwan', meaning: 'Magulang at lipunan', body: 'Ipinapakita ang relasyon sa magulang at ang puwesto sa lipunan.' },
    { name: 'Haligi ng araw', meaning: 'Tunay na sarili', body: 'Ito ang pinakamahalagang haligi; dito nakabatay ang personalidad.' },
    { name: 'Haligi ng oras', meaning: 'Mga anak at huling bahagi', body: 'Ipinapakita ang huling bahagi ng buhay at mga anak.' },
  ],
  fiveElements: {
    caption: 'Limang elemento at ang katangian nila',
    headers: ['Elemento', 'Kalakasan', 'Kulay', 'Numero', 'Direksyon'],
    rows: [
      { name: 'Kahoy', nature: 'Paglago', color: 'Berde', numbers: '3, 8', direction: 'Silangan' },
      { name: 'Apoy', nature: 'Pagniningas', color: 'Pula', numbers: '2, 7', direction: 'Timog' },
      { name: 'Lupa', nature: 'Katatagan', color: 'Dilaw', numbers: '5, 0', direction: 'Gitna' },
      { name: 'Metal', nature: 'Pagpapasya', color: 'Puti', numbers: '4, 9', direction: 'Kanluran' },
      { name: 'Tubig', nature: 'Katalinuhan', color: 'Asul', numbers: '1, 6', direction: 'Hilaga' },
    ],
  },
  chapters: {
    whatIsSaju: {
      heading: 'Ano ang saju',
      paragraphs: [
        'Ang saju ay paraan ng pagbasa ng kapalaran gamit ang taon, buwan, araw at oras ng kapanganakan bilang apat na haligi.',
        'Hindi ito hula kundi gabay sa pagtingin sa lakas at kahinaan ng sarili.',
      ],
    },
    stemsBranches: {
      heading: 'Sampung tangkay at labindalawang sanga',
      paragraphs: [
        'Ang sampung tangkay ay naglalarawan ng kalidad ng enerhiya, at ang labindalawang sanga ay naglalarawan ng panahon at direksyon.',
        'Kapag pinagsama, nabubuo ang 60 na kombinasyon na nagbibigay ng iba’t ibang tono sa bawat taon at araw.',
      ],
    },
    fiveElements: {
      heading: 'Pagbasa ng limang elemento',
      paragraphs: [
        'Kapag marami ang isang elemento, lumalakas ang katangian nito; kapag kulang, may hinahanap na balanse.',
      ],
      note: 'Ang layunin ay balanse, hindi perpekto.',
    },
    readResult: {
      heading: 'Paano basahin ang resulta',
      intro: 'Tingnan ang resulta ayon sa pagkakasunod-sunod.',
      steps: [
        { title: 'Tingnan ang haligi ng araw', body: 'Dito nakabatay ang pangunahing personalidad.' },
        { title: 'Tingnan ang balanse ng elemento', body: 'Pansinin kung ano ang sobra at kulang.' },
        { title: 'Basahin ang kategorya', body: 'Ihambing ang pera, karera, pag-ibig at kalusugan.' },
      ],
    },
    dailyFortune: {
      heading: 'Swerteng pang-araw',
      paragraphs: [
        'Ang swerteng pang-araw ay nagpapakita ng takbo ng araw sa anim na larangan.',
        'Gamitin ito bilang paalala, hindi bilang tiyak na hula.',
      ],
    },
    compatibility: {
      heading: 'Pagkakatugma',
      paragraphs: [
        'Inihahambing ang dalawang petsa ng kapanganakan upang tingnan ang ugali at ugnayan.',
        'Mas mahalaga ang komunikasyon kaysa sa puntos.',
      ],
    },
    inputTips: {
      heading: 'Mga tip sa paglalagay ng datos',
      tips: [
        'Gamitin ang tunay na petsa ng kapanganakan.',
        'Piliin ang lunar kung iyon ang ginamit sa pamilya.',
        'Ilagay ang oras kung alam mo para sa mas tumpak na pagbasa.',
      ],
    },
    misconceptions: {
      heading: 'Mga karaniwang maling akala',
      items: [
        { question: 'Tiyak ba ang saju?', answer: 'Hindi. Gabay ito, hindi garantiya.' },
        { question: 'Mali ba kapag kulang ang isang elemento?', answer: 'Hindi. Karaniwan ito at may paraan ng pagbalanse.' },
      ],
    },
  },
  related: {
    heading: 'Kaugnay na gabay',
    items: [
      { href: '/tarot-guide', title: 'Gabay sa tarot', description: 'Kahulugan ng mga kard.' },
      { href: '/', title: 'Simulan ang pagbasa', description: 'Bumalik sa home at magsimula.' },
    ],
  },
  footerNote: 'Ang gabay na ito ay para sa pag-unawa sa tradisyonal na paraan ng pagbasa.',
}

export const tarotTl: TarotGuideEditorialContent = {
  nav: { backHome: 'Balik sa home', pageTitle: 'Gabay sa tarot' },
  hero: {
    title: 'Gabay sa 78 kard ng tarot',
    intro: 'Maikling paliwanag ng 22 Major Arcana at apat na suit.',
  },
  toc: {
    heading: 'Nilalaman',
    ariaLabel: 'Nilalaman ng gabay sa tarot',
    items: [
      { href: '#major', label: 'Major Arcana' },
      { href: '#suits', label: 'Apat na suit' },
      { href: '#three', label: 'Tatlong kard' },
    ],
  },
  majorArcana: [
    { number: 0, name: 'Ang Hangal', keyword: 'Simula' },
    { number: 1, name: 'Ang Salamangkero', keyword: 'Kakayahan' },
    { number: 2, name: 'Ang Dakilang Saserdotisa', keyword: 'Intuwisyon' },
    { number: 3, name: 'Ang Emperatris', keyword: 'Paglago' },
    { number: 4, name: 'Ang Emperador', keyword: 'Estruktura' },
    { number: 5, name: 'Ang Hieropante', keyword: 'Tradisyon' },
    { number: 6, name: 'Ang Magkasintahan', keyword: 'Pagpili' },
    { number: 7, name: 'Ang Karwahe', keyword: 'Tagumpay' },
    { number: 8, name: 'Ang Lakas', keyword: 'Tapang' },
    { number: 9, name: 'Ang Ermitanyo', keyword: 'Pagninilay' },
    { number: 10, name: 'Ang Gulong ng Kapalaran', keyword: 'Pagbabago' },
    { number: 11, name: 'Ang Katarungan', keyword: 'Balanse' },
    { number: 12, name: 'Ang Nakabitin', keyword: 'Paghihintay' },
    { number: 13, name: 'Ang Kamatayan', keyword: 'Pagtatapos' },
    { number: 14, name: 'Ang Pagtitimpi', keyword: 'Katamtaman' },
    { number: 15, name: 'Ang Diyablo', keyword: 'Pagkagapos' },
    { number: 16, name: 'Ang Tore', keyword: 'Pagguho' },
    { number: 17, name: 'Ang Bituin', keyword: 'Pag-asa' },
    { number: 18, name: 'Ang Buwan', keyword: 'Kalabuan' },
    { number: 19, name: 'Ang Araw', keyword: 'Liwanag' },
    { number: 20, name: 'Ang Paghuhukom', keyword: 'Paggising' },
    { number: 21, name: 'Ang Mundo', keyword: 'Pagkumpleto' },
  ],
  suits: [
    { name: 'Kopas', theme: 'Damdamin', body: 'Tungkol sa pag-ibig at ugnayan.' },
    { name: 'Espada', theme: 'Isipan', body: 'Tungkol sa pag-iisip at komunikasyon.' },
    { name: 'Baston', theme: 'Aksyon', body: 'Tungkol sa trabaho at enerhiya.' },
    { name: 'Barya', theme: 'Pera', body: 'Tungkol sa materyal na buhay.' },
  ],
  chapters: {
    whatIsTarot: {
      heading: 'Ano ang tarot',
      paragraphs: [
        'Ang tarot ay 78 kard na ginagamit sa pagninilay at pagtingin sa kalagayan.',
        'Hindi ito hula kundi salamin ng kasalukuyan.',
      ],
    },
    majorArcana: {
      heading: 'Major Arcana',
      intro: '22 kard na naglalarawan ng malalaking yugto ng buhay.',
      note: 'Pansinin ang damdamin mo sa kard, hindi lang ang kahulugan.',
    },
    minorArcana: {
      heading: 'Minor Arcana',
      paragraphs: ['Apat na suit na may 14 na kard bawat isa — mula As hanggang Hari.'],
      numbersParagraph: 'Ang numero ay nagpapakita ng yugto: As simula, sampu pagkumpleto.',
    },
    threeCard: {
      heading: 'Tatlong kard',
      intro: 'Nakaraan, kasalukuyan at hinaharap.',
      labels: { past: 'Nakaraan', present: 'Kasalukuyan', future: 'Hinaharap' },
      meanings: { past: 'Ano ang humubog sa iyo', present: 'Ano ang nangyayari ngayon', future: 'Saan ito patungo' },
      example: 'Halimbawa: nakaraan na Kapasidad, kasalukuyang Katarungan, hinaharap na Bituin — may pag-asa pagkatapos ng makatwirang desisyon.',
    },
    goodQuestions: {
      heading: 'Magandang tanong',
      intro: 'Mas malinaw ang tanong, mas kapaki-pakinabang ang sagot.',
      items: ['Ano ang dapat kong pansinin ngayon?', 'Ano ang makakatulong sa relasyong ito?', 'Anong hakbang ang susunod?'],
    },
    howToDraw: {
      heading: 'Paano bumunot',
      paragraphs: ['Huminahon muna, isipin ang tanong, at pumili ng kard nang walang pagmamadali.'],
    },
    attitude: {
      heading: 'Tamang saloobin',
      paragraphs: ['Gamitin ang tarot para sa pagninilay, at panatilihin ang sariling pasya.'],
    },
  },
  related: {
    heading: 'Kaugnay na gabay',
    items: [
      { href: '/guide', title: 'Gabay sa saju', description: 'Apat na haligi at limang elemento.' },
      { href: '/', title: 'Bumunot ng kard', description: 'Bumalik sa home.' },
    ],
  },
  footerNote: 'Ang gabay na ito ay para sa pag-unawa sa tarot bilang kasangkapan sa pagninilay.',
}
