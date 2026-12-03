/**
 * Types for the Stage 2 editorial content (home bottom section, /guide, /tarot-guide)
 * translated into every language supported by lib/i18n.ts.
 *
 * The shapes are fixed so that each language pack carries exactly the same number of
 * items as the Korean source; the pages render from these objects instead of hard-coded
 * Korean JSX.
 */

export interface TocItem {
  href: string
  label: string
}

export interface QaItem {
  question: string
  answer: string
}

export interface EditorialLink {
  href: string
  title: string
  description: string
}

export interface StepItem {
  title: string
  body: string
}

export interface SectionParagraphs {
  heading: string
  paragraphs: string[]
}

export interface HomeEditorialContent {
  about: {
    heading: string
    paragraphs: string[]
  }
  howTo: {
    heading: string
    intro: string
    steps: StepItem[]
    note: string
  }
  features: {
    heading: string
    intro: string
    /** icon/href are language-neutral; only the wording changes */
    items: {
      icon: string
      title: string
      summary: string
      detail: string
      href: string
      linkLabel: string
    }[]
  }
  faq: {
    heading: string
    intro: string
    items: QaItem[]
  }
  related: {
    heading: string
    items: EditorialLink[]
  }
  footer: {
    disclaimer: string
    copyright: string
  }
}

export interface GuideEditorialContent {
  nav: {
    backHome: string
    pageTitle: string
  }
  hero: {
    title: string
    intro: string
  }
  toc: {
    heading: string
    ariaLabel: string
    items: TocItem[]
  }
  pillars: {
    name: string
    meaning: string
    body: string
  }[]
  fiveElements: {
    caption: string
    headers: [string, string, string, string, string]
    rows: {
      name: string
      nature: string
      color: string
      numbers: string
      direction: string
    }[]
  }
  chapters: {
    whatIsSaju: SectionParagraphs
    stemsBranches: SectionParagraphs
    fiveElements: {
      heading: string
      paragraphs: string[]
      note: string
    }
    readResult: {
      heading: string
      intro: string
      steps: StepItem[]
    }
    dailyFortune: SectionParagraphs
    compatibility: SectionParagraphs
    inputTips: {
      heading: string
      tips: string[]
    }
    misconceptions: {
      heading: string
      items: QaItem[]
    }
  }
  related: {
    heading: string
    items: EditorialLink[]
  }
  footerNote: string
}

export interface TarotGuideEditorialContent {
  nav: {
    backHome: string
    pageTitle: string
  }
  hero: {
    title: string
    intro: string
  }
  toc: {
    heading: string
    ariaLabel: string
    items: TocItem[]
  }
  majorArcana: {
    number: number
    name: string
    keyword: string
  }[]
  suits: {
    name: string
    theme: string
    body: string
  }[]
  chapters: {
    whatIsTarot: SectionParagraphs
    majorArcana: {
      heading: string
      intro: string
      note: string
    }
    minorArcana: {
      heading: string
      paragraphs: string[]
      numbersParagraph: string
    }
    threeCard: {
      heading: string
      intro: string
      labels: { past: string; present: string; future: string }
      meanings: { past: string; present: string; future: string }
      example: string
    }
    goodQuestions: {
      heading: string
      intro: string
      items: string[]
    }
    howToDraw: SectionParagraphs
    attitude: SectionParagraphs
  }
  related: {
    heading: string
    items: EditorialLink[]
  }
  footerNote: string
}
