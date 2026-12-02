import type { TarotGuideEditorialContent } from '../types'

export const tarotGuideEditorialDe: TarotGuideEditorialContent = {
  nav: {
    backHome: '← Startseite',
    pageTitle: 'Tarot-Einsteigerleitfaden',
  },
  hero: {
    title: 'Tarot-Einsteigerleitfaden',
    intro:
      'Tarot ist ein Werkzeug, das Ihnen durch die Symbole seiner 78 Karten einen anderen Blick auf Ihre aktuelle Situation ermöglicht. Diese Seite erklärt, wie das Deck aufgebaut ist, was jede der 22 Großen Arkana sagt und wie Sie in Destiny & Tarot eine Drei-Karten-Legung am besten lesen. Wenn Sie die Karten zum ersten Mal auslegen, wird eine Lektüre der Reihe nach Ihre Legungen viel leichter machen.',
  },
  toc: {
    heading: 'Inhalt',
    ariaLabel: 'Inhalt',
    items: [
      { href: '#what-is-tarot', label: 'Wie ist ein Tarotdeck aufgebaut?' },
      { href: '#major-arcana', label: 'Die Symbole der 22 Großen Arkana' },
      { href: '#minor-arcana', label: 'So liest man die Kleinen Arkana' },
      { href: '#three-card', label: 'Die Drei-Karten-Legung Vergangenheit–Gegenwart–Zukunft' },
      { href: '#good-questions', label: 'So stellt man eine gute Frage' },
      { href: '#how-to-draw', label: 'So zieht man Karten in Destiny & Tarot' },
      { href: '#attitude', label: 'Die Haltung gegenüber dem Tarot' },
    ],
  },
  majorArcana: [
    { number: 0, name: 'Der Narr', keyword: 'Anfänge, Freiheit, neue Möglichkeiten' },
    { number: 1, name: 'Der Magier', keyword: 'Wille, Schöpfung, die Kraft zu handeln' },
    { number: 2, name: 'Die Hohepriesterin', keyword: 'Intuition, Geheimnisse, die innere Stimme' },
    { number: 3, name: 'Die Herrscherin', keyword: 'Fülle, Fürsorge, schöpferische Frucht' },
    { number: 4, name: 'Der Herrscher', keyword: 'Ordnung, Verantwortung, ein stabiles Fundament' },
    { number: 5, name: 'Der Hierophant', keyword: 'Tradition, Lernen, ein Ratgeber' },
    { number: 6, name: 'Die Liebenden', keyword: 'Wahl, Beziehung, gemeinsame Werte' },
    { number: 7, name: 'Der Wagen', keyword: 'Vorwärtskommen, Wille, Kontrolle auf ein Ziel hin' },
    { number: 8, name: 'Die Kraft', keyword: 'Mut, Geduld, ein sanfter Sieg' },
    { number: 9, name: 'Der Eremit', keyword: 'Besinnung, Abstand, Zeit für sich' },
    { number: 10, name: 'Das Rad des Schicksals', keyword: 'Ein Wendepunkt, Fluss, eine wiederkehrende Phase' },
    { number: 11, name: 'Die Gerechtigkeit', keyword: 'Gleichgewicht, Urteil, Verantwortung und Folge' },
    { number: 12, name: 'Der Gehängte', keyword: 'Innehalten, ein anderer Blickwinkel, Warten' },
    { number: 13, name: 'Der Tod', keyword: 'Ende und Anfang, Wandel, Aufräumen' },
    { number: 14, name: 'Die Mäßigkeit', keyword: 'Einstimmung, Gleichgewicht, Genesung mit Zeit' },
    { number: 15, name: 'Der Teufel', keyword: 'Anhaftung, Versuchung, Gewohnheiten, von denen man sich lösen sollte' },
    { number: 16, name: 'Der Turm', keyword: 'Plötzlicher Wandel, Zusammenbruch, Wiederaufbau' },
    { number: 17, name: 'Der Stern', keyword: 'Hoffnung, Genesung, Licht aus ferner Zukunft' },
    { number: 18, name: 'Der Mond', keyword: 'Unruhe, Verwirrung, das Unsichtbare' },
    { number: 19, name: 'Die Sonne', keyword: 'Freude, Erfolg, eine geklärte Antwort' },
    { number: 20, name: 'Das Gericht', keyword: 'Erwachen, ein Ruf, die Vergangenheit ordnen' },
    { number: 21, name: 'Die Welt', keyword: 'Vollendung, Integration, der Abschluss eines Zyklus' },
  ],
  suits: [
    {
      name: 'Kelche',
      theme: 'Gefühl und Beziehungen',
      body: 'Sie behandeln, was das Herz bewegt: Zuneigung, Freundschaft und Liebe, Trost und Verlust. Ein voller Kelch wird als reiches Gefühl gelesen, ein leerer als Zeit, in der das Herz Raum braucht.',
    },
    {
      name: 'Münzen',
      theme: 'Geld und Alltag',
      body: 'Sie behandeln das Sichtbare: Einnahmen und Ausgaben, Arbeit und Ergebnisse, Gesundheit und die Grundlage des Alltags. Viele ihrer Botschaften handeln von praktischer Vorbereitung und Beständigkeit.',
    },
    {
      name: 'Schwerter',
      theme: 'Denken und Urteil',
      body: 'Sie behandeln, was der Kopf tut: Ideen, Gespräche, Konflikte und Entscheidungen. So scharf sie sind, tragen sie auch Spannung und Missverständnisse in sich.',
    },
    {
      name: 'Stäbe',
      theme: 'Leidenschaft und Handeln',
      body: 'Sie behandeln die Kraft, die Körper und Geist vorwärts bringt: Motivation, Herausforderung, Schöpfung und Wachstum. Viele ihrer Karten handeln vom Anfang und vom Antrieb.',
    },
  ],
  chapters: {
    whatIsTarot: {
      heading: '1. Wie ist ein Tarotdeck aufgebaut?',
      paragraphs: [
        'Ein Tarotdeck hat 78 Karten. Es teilt sich in die 22 Großen Arkana, die die großen Strömungen des Lebens behandeln, und die 56 Kleinen Arkana, die konkrete Situationen des Alltags behandeln. Destiny & Tarot verwendet genau diese 78 Karten.',
        'Die Großen Arkana sind von 0, Der Narr, bis 21, Die Welt, nummeriert. Weil sie die großen Phasen des Lebens und die Stufen des Wachsens symbolisieren, gilt: Erscheint in einer Legung eine Große Karte, ist das Thema umso wichtiger und länger andauernd.',
        'Die Kleinen Arkana teilen sich in vier Farben – Kelche, Münzen, Schwerter und Stäbe – und jede Farbe hat Zahlenkarten vom Ass bis 10 sowie vier Hofkarten (Bube, Ritter, Königin und König), also 14 Karten je Farbe und 56 insgesamt.',
      ],
    },
    majorArcana: {
      heading: '2. Die Symbole der 22 Großen Arkana',
      intro:
        'Das eine oder andere Wort neben dem Kartennamen ist das Kernthema, das diese Karte am häufigsten vermittelt. In einer Legung entfalten Sie dieses Stichwort passend zu Ihrer Frage.',
      note: 'Die Namen folgen den deutschen Namen, die in Destiny & Tarot angezeigt werden. Karte 12 heißt traditionell Der Gehängte (The Hanged Man).',
    },
    minorArcana: {
      heading: '3. So liest man die Kleinen Arkana',
      paragraphs: [
        'In den Kleinen Arkana gibt die Farbe das Thema und die Zahl die Stufe dieses Themas an. Wer zuerst den Charakter der vier Farben lernt, liest die 56 Karten deutlich einfacher.',
      ],
      numbersParagraph:
        'Zahlen werden als Fluss vom Anfang zur Vollendung gelesen. Das Ass ist ein neuer Samen; 2 und 3 sind Gleichgewicht und Ausdehnung; 4 und 5 sind Stabilität und Erschütterung; 6 und 7 sind Genesung und Wahl; 8 und 9 sind Fokus und Reife; 10 ist die Vollendung eines Zyklus. Bube, Ritter, Königin und König zeigen nicht eine Situation, sondern die Haltung eines Menschen in ihr.',
    },
    threeCard: {
      heading: '4. Die Drei-Karten-Legung Vergangenheit–Gegenwart–Zukunft',
      intro:
        'Die Drei-Karten-Legung ist die am weitesten verbreitete Anordnung. Auch in Destiny & Tarot wird bei drei Karten die erste als Vergangenheit, die zweite als Gegenwart und die dritte als Zukunft gelesen. Der Schlüssel ist, die drei getrennt zu deuten und dann zu einer Geschichte zu verbinden.',
      labels: { past: 'Vergangenheit', present: 'Gegenwart', future: 'Zukunft' },
      meanings: {
        past: 'Der Hintergrund, aus dem die aktuelle Situation entstanden ist. Betrachten Sie, was schon vorbei ist, aber noch wirkt, und die Entscheidungen, die Sie wiederholt getroffen haben.',
        present: 'Wo Sie jetzt stehen. Es zeigt Ihre Gefühle und Ihre Lage sowie die Art der Entscheidung, die Sie gerade getroffen haben.',
        future:
          'Die Möglichkeit, die sich zeigt, wenn der aktuelle Fluss weitergeht. Kein festes Ergebnis, sondern eine Richtung, die sich ändern kann, wenn Sie Ihre Wahl jetzt ändern.',
      },
      example:
        'Erscheinen zum Beispiel Der Eremit in der Vergangenheit, Der Wagen in der Gegenwart und Der Stern in der Zukunft, ließe sich das so lesen: Sie haben eine Zeit lang allein nachgedacht und Ihr Herz geordnet (Vergangenheit), nun haben Sie eine Richtung bestimmt und begonnen, sich zu bewegen (Gegenwart), und diese Bewegung kann zu Genesung und Hoffnung führen (Zukunft). Fragen Sie sich an diesem Punkt „Worauf lenke ich den Wagen?“, wird die Legung viel konkreter.',
    },
    goodQuestions: {
      heading: '5. So stellt man eine gute Frage',
      intro:
        'Die Antwort des Tarot ähnelt der Form der Frage. Dieselbe Karte erzählt bei einer anderen Frage eine völlig andere Geschichte. Schon diese fünf Punkte verändern die Qualität einer Legung.',
      items: [
        'Fragen Sie nach jeweils nur einem Thema. Packen Sie Liebe und einen Jobwechsel in eine Frage, können die Karten nicht sagen, wovon sie sprechen.',
        'Fragen Sie nach dem Prozess statt nach Ja oder Nein. „Was kann ich für diese Beziehung tun?“ ist eine viel nützlichere Frage als „Mag diese Person mich?“',
        'Setzen Sie einen Zeitrahmen. Eine Angabe wie „innerhalb der nächsten drei Monate“ macht die Deutung konkret.',
        'Richten Sie den Fokus auf Ihre eigenen Entscheidungen statt auf die Gefühle eines anderen. Eine Frage, die für jemand anderen über dessen Absichten entscheidet, hilft auch mit Antwort schwer.',
        'Fragen Sie nach dem, was Sie jetzt beeinflussen können. Besser nach Ihrer künftigen Haltung fragen als nach der Veränderung von etwas Vergangenem.',
      ],
    },
    howToDraw: {
      heading: '6. So zieht man Karten in Destiny & Tarot',
      paragraphs: [
        'Wählen Sie in der App die Tarot-Kategorie und dann ein Thema aus Liebe, Geld, Beruf und Gesundheit. Wählen Sie anschließend eine Legung mit einer oder drei Karten und suchen Sie selbst die Karte aus, die Sie anzieht.',
        'Eine Ein-Karten-Legung eignet sich für die Kernbotschaft zu dem, was Sie gerade am meisten beschäftigt, eine Drei-Karten-Legung für den Fluss von Vergangenheit, Gegenwart und Zukunft. Wenn Sie Ihre Frage vor der Kartenwahl in einem Satz formulieren, lässt sich das Ergebnis viel klarer lesen.',
        'Eine Tarotlegung verbraucht jeweils 10 Punkte, und bei aktiver Premium-Mitgliedschaft ist sie ohne Punktabzug einsehbar. Punkte sammeln Sie mit dem Anwesenheitscheck, durch Werbung und durch Pi-Aufladung im Punkteshop.',
      ],
    },
    attitude: {
      heading: '7. Die Haltung gegenüber dem Tarot',
      paragraphs: [
        'Tarot legt die Zukunft nicht fest. Was die Karten zeigen, ist der aktuelle Fluss und die Möglichkeiten, die sich öffnen, wenn er weitergeht. Auch bei derselben Karte unterscheidet sich das Ergebnis je nach den folgenden Entscheidungen.',
        'Wenn Sie aus Unruhe dieselbe Frage immer wieder stellen, entscheidet die Unruhe die Antwort eher als die Karten. Legen Sie nach einer Legung eine Sache fest: „Was probiere ich heute aus?“ Tarot ist kein Werkzeug, das für Sie entscheidet, sondern eines, das Sie auf das Entscheiden vorbereitet.',
        'Bei Themen, deren Ausgang zählt, etwa medizinischen, rechtlichen oder Geldanlage-Fragen, stellen Sie bitte immer den Rat von Fachleuten und die Faktenprüfung voran.',
      ],
    },
  },
  related: {
    heading: 'Als Nächstes lesen',
    items: [
      { href: '/guide', title: 'Saju- und Glücksleitfaden', description: 'Yin und Yang, die fünf Elemente, die vier Säulen und die Nutzung des heutigen Glücks' },
      { href: '/', title: 'Zurück zur Startseite', description: 'Tarot, Saju, Glück, Partnerschaft und MBTI auf einen Blick' },
      { href: '/announcements', title: 'Ankündigungen', description: 'Neuigkeiten zum Dienst' },
      { href: '/support', title: 'Unterstützung und Kontakt', description: 'Den Betreiber erreichen' },
      { href: '/privacy', title: 'Datenschutzerklärung', description: 'Umgang mit eingegebenen Informationen' },
      { href: '/terms', title: 'Nutzungsbedingungen', description: 'Die Vereinbarungen zur Nutzung des Dienstes' },
    ],
  },
  footerNote:
    'Der Inhalt dieser Seite ist Referenzmaterial zur Vorstellung der grundlegenden Symbole des Tarot und seiner Deutungsmethode, und Legungsergebnisse garantieren die Zukunft nicht.',
}
