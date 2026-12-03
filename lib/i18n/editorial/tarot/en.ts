import type { TarotGuideEditorialContent } from '../types'

export const tarotGuideEditorialEn: TarotGuideEditorialContent = {
  nav: {
    backHome: '← Home',
    pageTitle: 'Tarot beginner’s guide',
  },
  hero: {
    title: 'Tarot beginner’s guide',
    intro:
      'Tarot is a tool that lets you look at your current situation from another angle through the symbols carried by 78 cards. This page explains how the deck is put together, what each of the 22 Major Arcana says, and how best to read a three-card spread in Destiny & Tarot. If you are spreading the cards for the first time, reading through in order will make your readings much easier.',
  },
  toc: {
    heading: 'Contents',
    ariaLabel: 'Contents',
    items: [
      { href: '#what-is-tarot', label: 'How is a tarot deck put together?' },
      { href: '#major-arcana', label: 'The symbols of the 22 Major Arcana' },
      { href: '#minor-arcana', label: 'How to read the Minor Arcana' },
      { href: '#three-card', label: 'The past–present–future three-card spread' },
      { href: '#good-questions', label: 'How to ask a good question' },
      { href: '#how-to-draw', label: 'How to draw cards in Destiny & Tarot' },
      { href: '#attitude', label: 'The attitude to bring to tarot' },
    ],
  },
  majorArcana: [
    { number: 0, name: 'The Fool', keyword: 'Beginnings, freedom, new possibilities' },
    { number: 1, name: 'The Magician', keyword: 'Will, creation, the power to do' },
    { number: 2, name: 'The High Priestess', keyword: 'Intuition, secrets, the inner voice' },
    { number: 3, name: 'The Empress', keyword: 'Abundance, care, creative fruition' },
    { number: 4, name: 'The Emperor', keyword: 'Order, responsibility, a stable foundation' },
    { number: 5, name: 'The Hierophant', keyword: 'Tradition, learning, an adviser' },
    { number: 6, name: 'The Lovers', keyword: 'Choice, relationship, shared values' },
    { number: 7, name: 'The Chariot', keyword: 'Advance, will, control toward a goal' },
    { number: 8, name: 'Strength', keyword: 'Courage, patience, a gentle victory' },
    { number: 9, name: 'The Hermit', keyword: 'Reflection, distance, time alone' },
    { number: 10, name: 'Wheel of Fortune', keyword: 'A turning point, flow, a repeating phase' },
    { number: 11, name: 'Justice', keyword: 'Balance, judgement, responsibility and consequence' },
    { number: 12, name: 'The Hanged Man', keyword: 'Pause, another viewpoint, waiting' },
    { number: 13, name: 'Death', keyword: 'End and beginning, change, clearing away' },
    { number: 14, name: 'Temperance', keyword: 'Tuning, balance, recovery that takes time' },
    { number: 15, name: 'The Devil', keyword: 'Attachment, temptation, habits to break free from' },
    { number: 16, name: 'The Tower', keyword: 'Sudden change, collapse, rebuilding' },
    { number: 17, name: 'The Star', keyword: 'Hope, recovery, light from a distant future' },
    { number: 18, name: 'The Moon', keyword: 'Anxiety, confusion, what cannot be seen' },
    { number: 19, name: 'The Sun', keyword: 'Joy, achievement, an answer made clear' },
    { number: 20, name: 'Judgement', keyword: 'Awakening, a call, settling the past' },
    { number: 21, name: 'The World', keyword: 'Completion, integration, the close of a cycle' },
  ],
  suits: [
    {
      name: 'Cups',
      theme: 'Emotion and relationships',
      body: 'They deal with matters that move the heart: affection, friendship and love, comfort and loss. A full cup is read as rich feeling; an empty one as a time when your heart needs room.',
    },
    {
      name: 'Pentacles',
      theme: 'Money and daily life',
      body: 'They deal with what is visible: income and spending, work and results, health and the foundation of daily life. Many of their messages are about practical preparation and steady effort.',
    },
    {
      name: 'Swords',
      theme: 'Thought and judgement',
      body: 'They deal with what the head does: ideas, conversation, conflict and decisions. As sharp as they are, they also carry tension and misunderstanding.',
    },
    {
      name: 'Wands',
      theme: 'Passion and action',
      body: 'They deal with the force that moves body and mind forward: motivation, challenge, creation and growth. Many of their cards are about starting and driving things forward.',
    },
  ],
  chapters: {
    whatIsTarot: {
      heading: '1. How is a tarot deck put together?',
      paragraphs: [
        'A tarot deck has 78 cards. It is divided into the 22 Major Arcana, which deal with the large currents of life, and the 56 Minor Arcana, which deal with concrete situations of daily life. Destiny & Tarot uses these same 78 cards.',
        'The Major Arcana are numbered from 0, The Fool, to 21, The World. Because they symbolise the great phases of life and the stages of growth, when a Major card appears in a reading the topic is taken to be that much more important and long-lasting.',
        'The Minor Arcana are divided into four suits — Cups, Pentacles, Swords and Wands — and each suit has number cards from Ace to 10 plus four court cards (Page, Knight, Queen and King), making 14 cards per suit and 56 in all.',
      ],
    },
    majorArcana: {
      heading: '2. The symbols of the 22 Major Arcana',
      intro:
        'The word or two beside each card name is the core theme that card most often conveys. In a reading, expand that keyword to fit your question.',
      note: 'Card names follow the English names shown in Destiny & Tarot. Card 12 is traditionally called The Hanged Man.',
    },
    minorArcana: {
      heading: '3. How to read the Minor Arcana',
      paragraphs: [
        'In the Minor Arcana the suit gives the topic and the number gives the stage of that topic. Learning the character of the four suits first makes the 56 cards much simpler to read.',
      ],
      numbersParagraph:
        'Numbers are read as a flow from beginning to completion. The Ace is a new seed; 2 and 3 are balance and expansion; 4 and 5 are stability and disturbance; 6 and 7 are recovery and choice; 8 and 9 are focus and maturity; 10 is the completion of a cycle. The Page, Knight, Queen and King show not a situation but the attitude of a person placed in it.',
    },
    threeCard: {
      heading: '4. The past–present–future three-card spread',
      intro:
        'The three-card spread is the most widely used layout. In Destiny & Tarot too, when you draw three cards the first is read as the past, the second as the present and the third as the future. The key is to interpret the three separately and then link them into a single story.',
      labels: { past: 'Past', present: 'Present', future: 'Future' },
      meanings: {
        past: 'The background that produced the current situation. Look at what has already passed but still has an influence, and at the choices you have kept repeating.',
        present: 'Where you stand now. It shows your feelings and situation, and the nature of the decision you have just made.',
        future:
          'The possibility that appears if the current flow continues. Not a fixed result, but a direction that can change if you change your choices now.',
      },
      example:
        'If The Hermit came up for the past, The Chariot for the present and The Star for the future, for example, it could be read like this: you spent a while thinking alone and settling your heart (past), you have now set a direction and started moving (present), and that movement may lead to recovery and hope (future). Asking yourself “what am I driving the chariot toward?” at this point makes the reading far more concrete.',
    },
    goodQuestions: {
      heading: '5. How to ask a good question',
      intro:
        'A tarot answer resembles the shape of the question. The same card tells a completely different story when the question differs. Keeping just the five points below changes the quality of a reading.',
      items: [
        'Ask about one topic at a time. If love and a job change are packed into one question, the cards cannot tell you which one they are speaking about.',
        'Ask about the process rather than yes or no. “What can I do for this relationship?” is a far more useful question than “Does that person like me?”',
        'Set a time frame. Adding a period such as “within the next three months” makes the interpretation concrete.',
        'Focus on your own choices rather than another person’s feelings. A question that decides someone else’s intentions for them is hard to benefit from even when you get an answer.',
        'Ask about what you can control now. It is better to ask about your future attitude than about changing something already past.',
      ],
    },
    howToDraw: {
      heading: '6. How to draw cards in Destiny & Tarot',
      paragraphs: [
        'In the app, select the tarot category and then choose a topic among love, money, career and health. Next choose a one-card or a three-card reading, and pick the card that draws you from the spread yourself.',
        'A one-card draw suits the core message about what you are most curious about now, while a three-card draw suits seeing the flow of past, present and future. Writing your question in one sentence before choosing the cards makes the result much clearer to read.',
        'A tarot reading uses 10 points each time, and while a premium subscription is active it can be viewed without spending points. Points can be collected through the attendance check, watching ads and topping up with Pi in the points shop.',
      ],
    },
    attitude: {
      heading: '7. The attitude to bring to tarot',
      paragraphs: [
        'Tarot does not fix the future. What the cards show is the current flow and the possibilities that open if that flow continues. Even with the same card, the outcome differs with the choices that follow.',
        'If you ask the same question over and over out of anxiety, the anxiety decides the answer before the cards do. After a reading, decide one thing: “so what will I try today?” Tarot is not a tool that makes decisions for you but one that helps you get ready to decide.',
        'For matters where the outcome matters, such as medical, legal or investment questions, please put expert advice and fact-checking first.',
      ],
    },
  },
  related: {
    heading: 'Read next',
    items: [
      { href: '/guide', title: 'Saju and fortune guide', description: 'Yin-yang and the five elements, the four pillars and how to use today’s fortune' },
      { href: '/', title: 'Back to home', description: 'Tarot, saju, fortune, compatibility and MBTI at a glance' },
      { href: '/announcements', title: 'Announcements', description: 'Service update news' },
      { href: '/support', title: 'Support and contact', description: 'Reach the operator' },
      { href: '/privacy', title: 'Privacy policy', description: 'How the information you enter is handled' },
      { href: '/terms', title: 'Terms of service', description: 'The promises for using the service' },
    ],
  },
  footerNote:
    'The content on this page is reference material introducing the basic symbols of tarot and how to interpret them, and reading results do not guarantee the future.',
}
