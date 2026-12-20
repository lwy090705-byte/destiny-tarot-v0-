import type { HomeEditorialContent } from '../types'

export const homeEditorialEn: HomeEditorialContent = {
  about: {
    heading: 'What kind of service is Destiny & Tarot?',
    paragraphs: [
      'Destiny & Tarot is a fortune-telling service that brings Eastern saju reading, today’s fortune, tarot card readings, compatibility between two people and MBTI personality analysis together on one screen, all based on your date of birth.',
      'You do not have to read a complicated calendar chart yourself. Enter a name and date of birth, and the app lays out the four pillars of your saju and the balance of the five elements, then divides the day’s flow into overall, money, career, love, social and health fortunes. For tarot, you pick one, three or five cards yourself from a 78-card deck; for compatibility, the app places two birth dates side by side and looks at affection, connection and trust one by one.',
      'You can start straight away without signing up, and the profiles you enter are stored on this device for your next visit. All results are reference content based on traditional reading methods.',
    ],
  },
  howTo: {
    heading: 'How to use',
    intro: 'Choose the category you want, then enter your information or pick the items the screen asks for.',
    steps: [
      {
        title: 'Choose a category',
        body: "Use the categories at the top of the screen to choose Zodiac (Big 3) × Five Elements, Eastern saju, today’s fortune, compatibility, tarot, MBTI or the dream dictionary. On a first visit, today’s fortune is already selected.",
      },
      {
        title: 'Enter your basic details',
        body: 'Enter a name and date of birth. For the birth date, choose solar or lunar calendar based on the real birthday, and add the birth time if you know it. If you do not know the time, select “Unknown (calculated without the hour pillar)”.',
      },
      {
        title: 'Analyse and read the result',
        body: 'Press Analyse to see the result. Saved profiles stay for your next visit, so you can reopen the same person’s reading or change the date and category for a new one.',
      },
      {
        title: 'Draw tarot cards',
        body: "For tarot, first choose a topic among love, money, career and health, then pick a one-card, three-card or five-card reading. Add a one-line concern and turn on reversed cards for a deeper reading, and choose the cards yourself from the 78-card deck.",
      },
      {
        title: 'Compatibility and MBTI',
        body: 'For compatibility, choose two saved profiles or enter both people’s details directly. For MBTI, answer 12 questions and the type and its interpretation follow.',
      },
    ],
    note: 'Results are provided for reference and may differ from your actual situation.',
  },
  features: {
    heading: 'What each feature shows',
    intro: "From Zodiac (Big 3) × Five Elements, Eastern saju, today’s fortune, compatibility and tarot to MBTI, the dream dictionary and weekly lucky numbers — see all the main features at a glance.",
    items: [
      {
        icon: '🌙',
        title: 'Eastern saju',
        summary: 'Reads personality, money, career and love fortunes from your date of birth.',
        detail:
          'It shows the four pillars — year, month, day and hour — together with the distribution of the five elements, so you can see at a glance which energy is acting most strongly.',
        href: '/guide',
        linkLabel: 'Read the saju and fortune guide',
      },
      {
        icon: '☀️',
        title: 'Today’s fortune',
        summary: 'Reads today’s fortune and the flow of the day from your date of birth.',
        detail:
          'It separates overall, money, career, love, social and health fortunes, and also gives the lucky colour and number for the day.',
        href: '/guide',
        linkLabel: 'How to use today’s fortune',
      },
      {
        icon: '🔮',
        title: 'Tarot',
        summary: 'Interprets the current situation and future possibilities through tarot cards.',
        detail:
          "Choose a topic among love, money, career and health, then pick a one-card, three-card or five-card reading yourself from the 78-card deck. A one-line concern and reversed-card settings are also supported.",
        href: '/tarot-guide',
        linkLabel: 'Read the tarot beginner’s guide',
      },
      {
        icon: '💕',
        title: 'Compatibility',
        summary: 'Reads two people’s tendencies and compatibility from their dates of birth.',
        detail:
          'Alongside the overall score, it looks separately at affection, connection and trust, and sums up the flow of the relationship, its strengths and cautions, and advice for what comes next.',
        href: '/guide',
        linkLabel: 'How compatibility is read',
      },
      {
        icon: '🧩',
        title: 'MBTI',
        summary: 'Reads your personality type and traits through a set of questions.',
        detail:
          'Answer 12 questions to see your personality type along with its traits, strengths and weaknesses, love style, work tendencies and MBTI compatibility with others.',
        href: '/guide',
        linkLabel: 'How to use the MBTI results',
      },
      {
        icon: "🌌",
        title: "Zodiac (Big 3) × Five Elements",
        summary: "A cross-reading of your Sun, Moon and Rising signs with the five elements.",
        detail: "See your Western Big 3 signs and Eastern five elements in 20 combinations, save the result as a card and compare compatibility with a friend.",
        href: "/zodiac-guide",
        linkLabel: "Open the zodiac guide",
      },
      {
        icon: "💭",
        title: "Dream dictionary",
        summary: "Symbols and good or ill omens by animal, money, nature, people, situation and place.",
        detail: "Search 156 dream entries by keyword and theme filter, and check today’s dream fortune for free.",
        href: "/dreams",
        linkLabel: "Open the dream dictionary",
      },
      {
        icon: "🎰",
        title: "Weekly lucky numbers",
        summary: "This week’s lucky numbers drawn in a 3D draw machine.",
        detail: "Pick Korea Lotto 6/45, Pension 720+, US Powerball or Mega Millions and draw numbers for free; the last 10 draws stay on this device only. No prize is guaranteed.",
        href: "/guide#lucky-numbers",
        linkLabel: "See how lucky numbers work",
      },
    ],
  },
  faq: {
    heading: 'Frequently asked questions',
    intro: 'These are the questions people ask most often when they first use the service.',
    items: [
      {
        question: 'Should I choose the solar or the lunar calendar?',
        answer:
          'Choose the calendar of the day you were actually born. On the input screen you can pick solar or lunar, and the choice is saved with the birth date and reflected when the saju and fortune results are built. Each family profile can use a different calendar.',
      },
      {
        question: 'What if I do not know my birth time?',
        answer:
          'Select “Unknown (calculated without the hour pillar)” in the time field. The analysis then leaves out the hour pillar and works from the year, month and day pillars. If you do know the time, including the hour pillar gives a more detailed four-pillar reading.',
      },
      {
        question: 'Do I need to sign up or log in?',
        answer:
          'You can use the service immediately without signing up. The profiles you enter are kept in this device’s browser storage and continue on your next visit. If you change devices or clear the browser storage, you will need to enter the profiles again.',
      },
      {
        question: 'Do analyses cost points?',
        answer:
          'A saju, fortune, tarot, compatibility or MBTI analysis uses 10 points each. Points can be collected with the daily attendance check on the profile screen (20 points a day), by watching ads, and by topping up with Pi in the points shop. While a premium subscription is active, tarot, compatibility and fortune readings are available without spending points.',
      },
      {
        question: 'Can I read saju for several people?',
        answer:
          'Yes. Save several profiles under basic details and choose the person you want from the list. You can switch between family members’ or a partner’s saju, or pick two saved profiles to read compatibility.',
      },
      {
        question: 'How do I draw tarot cards?',
        answer:
          'Choose a topic, then select a one-card, three-card or five-card reading and pick the cards yourself from the spread. In a three-card reading, the first card is placed as the past, the second as the present and the third as the future.',
      },
      {
        question: 'The result does not match my actual situation.',
        answer:
          'Fortune and tarot results are reference content built from traditional saju calculations and the symbols of the tarot cards. They do not fix the future and are not suitable as the basis for important decisions such as medical, legal or investment matters. Please use them as one perspective for looking back on where you are now.',
      },
      {
        question: 'Can I use it on my phone?',
        answer:
          'The service is a website designed for mobile screens, so it works directly in a phone browser. It can also be opened in Pi Browser, and the browser’s “Add to Home screen” feature lets you open it like an app.',
      },
    ],
  },
  related: {
    heading: 'Guides worth reading next',
    items: [
      {
        href: '/guide',
        title: 'Saju and fortune guide',
        description: 'Yin-yang and the five elements, the ten stems and twelve branches, the four pillars and how to use today’s fortune.',
      },
      {
        href: '/tarot-guide',
        title: 'Tarot beginner’s guide',
        description: 'The symbols of the 22 Major Arcana and how to read a past–present–future three-card spread.',
      },
      {
        href: '/announcements',
        title: 'Announcements',
        description: 'Check news about new features and service updates.',
      },
      {
        href: '/support',
        title: 'Support and contact',
        description: 'How to support the service and how to reach the operator.',
      },
      {
        href: '/privacy',
        title: 'Privacy policy',
        description: 'See how the information you enter is handled.',
      },
      {
        href: '/terms',
        title: 'Terms of service',
        description: 'The basic promises that apply to using the service.',
      },
    ],
  },
  footer: {
    disclaimer: 'Fortune, saju and tarot results are reference content based on traditional interpretation and do not guarantee the future.',
    copyright: '© 2026 Destiny & Tarot',
  },
}
