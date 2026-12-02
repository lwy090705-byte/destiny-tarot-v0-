import type { GuideEditorialContent } from '../types'

export const guideEditorialEn: GuideEditorialContent = {
  nav: {
    backHome: '← Home',
    pageTitle: 'Saju and fortune guide',
  },
  hero: {
    title: 'Saju and fortune guide',
    intro:
      'The Eastern saju and today’s fortune in Destiny & Tarot follow the traditional method of reading the year, month, day and hour of birth as eight characters. This page is for anyone who finds the terms on the result screen unfamiliar: it walks step by step from what saju is to how to make good use of today’s fortune. There is no single correct way to interpret a result, but knowing the basic concepts lets you read far more from it.',
  },
  toc: {
    heading: 'Contents',
    ariaLabel: 'Contents',
    items: [
      { href: '#what-is-saju', label: 'What is saju (四柱)?' },
      { href: '#stems-branches', label: 'Heavenly stems and earthly branches: the frame of the eight characters' },
      { href: '#five-elements', label: 'Yin-yang and the five elements in balance' },
      { href: '#read-result', label: 'The order for reading a saju result' },
      { href: '#daily-fortune', label: 'How to use today’s fortune' },
      { href: '#compatibility', label: 'How to read a compatibility result' },
      { href: '#input-tips', label: 'Input tips for accurate results' },
      { href: '#misconceptions', label: 'Common misconceptions' },
    ],
  },
  pillars: [
    {
      name: 'Year pillar (年柱)',
      meaning: 'Ancestors and early childhood',
      body: 'The energy of the year you were born, symbolising the atmosphere of your household and the environment of your early growth.',
    },
    {
      name: 'Month pillar (月柱)',
      meaning: 'Parents and social life',
      body: 'The energy of the month you were born, symbolising your role and relationships in society from young adulthood onward.',
    },
    {
      name: 'Day pillar (日柱)',
      meaning: 'Your own destiny, the most important',
      body: 'The energy of the day you were born; in saju this is the position that most directly represents you yourself.',
    },
    {
      name: 'Hour pillar (時柱)',
      meaning: 'Children and later years',
      body: 'The energy of the hour you were born, symbolising the later flow of life and your relationships with the next generation, such as children and students.',
    },
  ],
  fiveElements: {
    caption: 'Temperament and symbols of each of the five elements',
    headers: ['Element', 'Temperament', 'Colour', 'Numbers', 'Direction'],
    rows: [
      { name: 'Wood (木)', nature: 'Growth, creation, patience', color: 'Green, blue', numbers: '3, 8', direction: 'East' },
      { name: 'Fire (火)', nature: 'Passion, artistry, energy', color: 'Red, purple', numbers: '2, 7', direction: 'South' },
      { name: 'Earth (土)', nature: 'Stability, trust, mediation', color: 'Yellow, brown', numbers: '5, 10', direction: 'Centre' },
      { name: 'Metal (金)', nature: 'Decisiveness, justice, dignity', color: 'White, gold', numbers: '4, 9', direction: 'West' },
      { name: 'Water (水)', nature: 'Wisdom, feeling, communication, adaptability', color: 'Black, blue', numbers: '1, 6', direction: 'North' },
    ],
  },
  chapters: {
    whatIsSaju: {
      heading: '1. What is saju (四柱)?',
      paragraphs: [
        'Saju is a traditional Eastern system of interpretation that writes the year, month, day and hour of a person’s birth as two characters each, making eight characters. The four pillars give it the name saju (四柱), the eight characters give it the name palja (八字), and the two together are called saju-palja.',
        'Each pillar consists of one heavenly stem, representing the energy of heaven, and one earthly branch, representing the energy of earth. Even people born in the same year differ in month, day and hour, so their eight characters differ, and that is why saju comes out differently for each person.',
        'Destiny & Tarot shows these four pillars as they are on the result screen. If you do not know your birth time and select “Unknown (calculated without the hour pillar)”, the hour pillar is left out and the reading uses three pillars.',
      ],
    },
    stemsBranches: {
      heading: '2. Heavenly stems and earthly branches, the frame of the eight characters',
      paragraphs: [
        'There are ten heavenly stems: 甲 (gap), 乙 (eul), 丙 (byeong), 丁 (jeong), 戊 (mu), 己 (gi), 庚 (gyeong), 辛 (sin), 壬 (im) and 癸 (gye). They are paired two by two and assigned to the five energies of wood, fire, earth, metal and water; 甲, 丙, 戊, 庚 and 壬 are yang, while 乙, 丁, 己, 辛 and 癸 are yin.',
        'There are twelve earthly branches: 子 (ja), 丑 (chuk), 寅 (in), 卯 (myo), 辰 (jin), 巳 (sa), 午 (o), 未 (mi), 申 (sin), 酉 (yu), 戌 (sul) and 亥 (hae). They are the characters most people know as the twelve zodiac animals, and each carries a season, a time of day and a quality of one of the five elements.',
        'Stems and branches pair up in turn to make 60 combinations, known as the sixty sexagenary cycle. It is because of this cycle that years are counted in saju as returning every 60 years.',
        'The time of birth is divided into two-hour periods called sizin (時辰). There are twelve, from the rat hour (23:00–01:00) and the ox hour (01:00–03:00) to the tiger hour (03:00–05:00) and onward, and the time selection in Destiny & Tarot uses the same periods. If you do not know the exact time, it is better to choose “Unknown” than to guess.',
      ],
    },
    fiveElements: {
      heading: '3. Yin-yang and the five elements in balance',
      paragraphs: [
        'Yin and yang are two qualities that are opposite yet always together, like night and day or the moon and the sun. In saju, a state that leans to neither side is regarded as balance, and when one side is strong, that temperament is read as showing clearly in a person’s attitude to life.',
        'The five elements are wood (木), fire (火), earth (土), metal (金) and water (水). The relationship that nurtures is called saeng (相生): wood feeds fire, fire feeds earth, earth feeds metal, metal feeds water, and water feeds wood again. The opposite relationship, which presses and keeps balance, is called geuk (相剋): wood controls earth, earth controls water, water controls fire, fire controls metal, and metal controls wood.',
        'In the saju result, Destiny & Tarot shows the distribution of the five elements in the eight characters as bars, points out the strongest as the “main element” and explains its symbols. The colours, numbers, directions and temperaments traditionally linked to each element are as follows.',
      ],
      note: 'Colours, numbers and directions are traditional symbols. They are enough to take as a light reference in daily life.',
    },
    readResult: {
      heading: '4. The order for reading a saju result',
      intro: 'If the result screen feels long, read it in the order below.',
      steps: [
        {
          title: 'Check the four pillars first',
          body: 'Look at which heavenly stems and earthly branches sit in the year, month, day and hour pillars. The day pillar most directly represents you, so look at it first.',
        },
        {
          title: 'Look at the distribution of the five elements',
          body: 'Check whether the five energies are even and which are unusually abundant or almost absent. A lean in itself is neither good nor bad.',
        },
        {
          title: 'Read the symbols of the main element',
          body: 'Check the temperament, colour, number and direction of the strongest element. This helps you understand your strengths and where your energy is directed.',
        },
        {
          title: 'Read the following interpretation slowly',
          body: 'The sections on personality, money, career and love are readings built by combining the pillars and the five elements. Rather than taking categorical wording at face value, notice the keywords that repeat.',
        },
        {
          title: 'Write it down and come back to it',
          body: 'Reading it in connection with a current worry makes it far more concrete. When you read the same result again later, some parts will look different.',
        },
      ],
    },
    dailyFortune: {
      heading: '5. How to use today’s fortune',
      paragraphs: [
        'Today’s fortune divides the flow of the day into six areas based on your date of birth. Overall covers the mood of the whole day, money covers decisions about spending, career covers work and results, love covers close relationships, social covers communication between people, and health covers the state of body and mind.',
        'The lucky colour and number shown alongside are things to note lightly as you start the day. What matters is the sentence more than the score itself. If the money fortune comes out low, for example, look for a sentence you can act on, such as “today, put off big spending and do the things you need to check first”.',
        'If you keep a record of a few days’ fortunes, you will see patterns in which days and which areas are hard for you. Fortune is most useful when it is used as a small habit for organising the day rather than as a prediction.',
      ],
    },
    compatibility: {
      heading: '6. How to read a compatibility result',
      paragraphs: [
        'Compatibility places two people’s dates of birth together and looks at their tendencies and the flow of the relationship. The result shows an overall score together with affection, connection and trust compatibility separately.',
        'The score is only a summary. To be of real help, read down through the analysis of the relationship’s flow, personality compatibility, strengths and cautions, and the direction and advice for the future. Take an area with a low score as a checklist of what the two of you might watch out for.',
        'Compatibility is better used as material for understanding each other’s differences and starting a conversation than as a tool for judging the other person.',
      ],
    },
    inputTips: {
      heading: '7. Input tips for accurate results',
      tips: [
        'Enter the birth date as the real birthday, and be careful not to swap solar and lunar. The calendar choice is reflected in the calculation.',
        'The birth time is chosen from the two-hour periods. If you do not know the exact time, select “Unknown (calculated without the hour pillar)”.',
        'The name is not used directly in the result, but it is needed to tell profiles apart. Saving family members’ or a partner’s profiles together is convenient.',
        'You can save several profiles, and the selected profile’s information is used as it is for each analysis. Check the name so you do not confuse it with someone else’s result.',
        'Saved profiles are kept in this device’s browser storage. If you change devices or clear the storage, you will need to enter them again.',
      ],
    },
    misconceptions: {
      heading: '8. Common misconceptions',
      items: [
        {
          question: 'Do people with the same saju have the same life?',
          answer:
            'No. Saju is only a framework that arranges the energy of the moment of birth, and actual life varies with family, environment, choices and effort. It is best understood as sharing a starting point of similar tendencies.',
        },
        {
          question: 'Does a bad energy in my saju mean something bad?',
          answer:
            'A lean in the five elements is a characteristic, not a good or bad thing. A strong energy can be used as a strength, and a weak one can be filled in with support from those around you and with habits. Do not take the wording of a result as a verdict.',
        },
        {
          question: 'Does fortune decide the future?',
          answer:
            'No. Fortune and tarot are reference material that helps you look at your current state from another angle. For decisions where the outcome matters, such as medical, legal or investment matters, put fact-checking and expert advice first.',
        },
      ],
    },
  },
  related: {
    heading: 'Read next',
    items: [
      { href: '/tarot-guide', title: 'Tarot beginner’s guide', description: 'The 22 Major Arcana and how to read a three-card spread' },
      { href: '/', title: 'Back to home', description: 'Saju, fortune, tarot, compatibility and MBTI at a glance' },
      { href: '/announcements', title: 'Announcements', description: 'Service update news' },
      { href: '/support', title: 'Support and contact', description: 'Reach the operator' },
      { href: '/privacy', title: 'Privacy policy', description: 'How the information you enter is handled' },
      { href: '/terms', title: 'Terms of service', description: 'The promises for using the service' },
    ],
  },
  footerNote:
    'The content on this page is reference material introducing the basic concepts of traditional saju study, and fortune results do not guarantee the future.',
}
