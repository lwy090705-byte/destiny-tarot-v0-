import type { HomeEditorialContent } from '../types'

export const homeEditorialDe: HomeEditorialContent = {
  about: {
    heading: 'Was ist Destiny & Tarot für ein Dienst?',
    paragraphs: [
      'Destiny & Tarot ist ein Wahrsagedienst, der die östliche Saju-Deutung, die heutige Tagesprognose, Tarotkartenlegungen, die Partnerschaftsanalyse zweier Menschen und die MBTI-Persönlichkeitsanalyse auf einem Bildschirm zusammenführt – alles auf Grundlage des Geburtsdatums.',
      'Sie müssen keine komplizierte Kalendertabelle selbst lesen. Name und Geburtsdatum genügen, und die App stellt die vier Säulen des Saju und die Verteilung der fünf Elemente zusammen und teilt den Tagesverlauf in Gesamt-, Geld-, Berufs-, Liebes-, Sozial- und Gesundheitsglück. Beim Tarot wählen Sie selbst eine, drei oder fünf Karten aus 78; bei der Partnerschaft legt die App zwei Geburtsdaten nebeneinander und betrachtet Zuneigung, Verbindung und Vertrauen getrennt.',
      'Sie können ohne Anmeldung sofort beginnen, und die eingegebenen Profile bleiben für den nächsten Besuch auf diesem Gerät gespeichert. Alle Ergebnisse sind Referenzinhalte auf Grundlage traditioneller Deutungsmethoden.',
    ],
  },
  howTo: {
    heading: 'So funktioniert es',
    intro: 'Wählen Sie die gewünschte Kategorie und geben Sie dann die Informationen ein oder wählen Sie die angefragten Punkte aus.',
    steps: [
      {
        title: 'Kategorie wählen',
        body: "Wählen Sie in den Kategorien oben am Bildschirm Sternzeichen (Big 3) × fünf Elemente, Östliches Saju, Tageshoroskop, Partnerschaft, Tarot, MBTI oder Traumdeutung. Beim ersten Besuch ist das Tageshoroskop bereits ausgewählt.",
      },
      {
        title: 'Grunddaten eingeben',
        body: 'Geben Sie Namen und Geburtsdatum ein. Wählen Sie für das Geburtsdatum Sonnen- oder Mondkalender nach dem tatsächlichen Geburtstag und ergänzen Sie die Geburtszeit, wenn Sie sie kennen. Wenn nicht, wählen Sie „Unbekannt (Berechnung ohne Stundensäule)“.',
      },
      {
        title: 'Analysieren und Ergebnis lesen',
        body: 'Mit „Analysieren“ erscheint das Ergebnis. Gespeicherte Profile bleiben für den nächsten Besuch erhalten, sodass Sie die Deutung derselben Person erneut öffnen oder Datum und Kategorie für eine neue ändern können.',
      },
      {
        title: 'Tarotkarten ziehen',
        body: "Wählen Sie beim Tarot zuerst ein Thema aus Liebe, Geld, Beruf und Gesundheit und dann eine Legung mit einer, drei oder fünf Karten. Ergänzen Sie ein Anliegen in einer Zeile und aktivieren Sie umgekehrte Karten für eine tiefere Deutung; wählen Sie die Karten selbst aus 78.",
      },
      {
        title: 'Partnerschaft und MBTI',
        body: 'Bei der Partnerschaft wählen Sie zwei gespeicherte Profile oder geben die Daten beider Personen direkt ein. Beim MBTI beantworten Sie 12 Fragen, und Typ sowie Deutung folgen.',
      },
    ],
    note: 'Die Ergebnisse dienen als Referenz und können von Ihrer tatsächlichen Situation abweichen.',
  },
  features: {
    heading: 'Was die einzelnen Funktionen zeigen',
    intro: "Von Sternzeichen (Big 3) × fünf Elementen über östliches Saju, Tageshoroskop, Partnerschaft, Tarot und MBTI bis zu Traumdeutung und wöchentlichen Glückszahlen — alle Hauptfunktionen auf einen Blick.",
    items: [
      {
        icon: '🌙',
        title: 'Östliches Saju',
        summary: 'Analysiert Persönlichkeit sowie Geld-, Berufs- und Liebesglück anhand Ihres Geburtsdatums.',
        detail:
          'Es zeigt die vier Säulen – Jahr, Monat, Tag und Stunde – zusammen mit der Verteilung der fünf Elemente, sodass Sie sofort sehen, welche Energie am stärksten wirkt.',
        href: '/guide',
        linkLabel: 'Den Saju- und Glücksleitfaden lesen',
      },
      {
        icon: '☀️',
        title: 'Heutiges Glück',
        summary: 'Analysiert das heutige Glück und den Verlauf des Tages anhand Ihres Geburtsdatums.',
        detail:
          'Es trennt Gesamt-, Geld-, Berufs-, Liebes-, Sozial- und Gesundheitsglück und nennt außerdem Glücksfarbe und Glückszahl des Tages.',
        href: '/guide',
        linkLabel: 'So nutzen Sie das heutige Glück',
      },
      {
        icon: '🔮',
        title: 'Tarot',
        summary: 'Deutet die aktuelle Situation und künftige Möglichkeiten durch Tarotkarten.',
        detail:
          "Wählen Sie ein Thema aus Liebe, Geld, Beruf und Gesundheit und dann eine Legung mit einer, drei oder fünf Karten aus den 78. Auch Anliegen in einer Zeile und umgekehrte Karten werden unterstützt.",
        href: '/tarot-guide',
        linkLabel: 'Den Tarot-Einsteigerleitfaden lesen',
      },
      {
        icon: '💕',
        title: 'Partnerschaft',
        summary: 'Analysiert Neigungen und Partnerschaft zweier Menschen anhand ihrer Geburtsdaten.',
        detail:
          'Neben dem Gesamtwert betrachtet es Zuneigung, Verbindung und Vertrauen getrennt und fasst den Verlauf der Beziehung, ihre Stärken und Warnpunkte sowie Ratschläge für die Zukunft zusammen.',
        href: '/guide',
        linkLabel: 'Wie Partnerschaft gelesen wird',
      },
      {
        icon: '🧩',
        title: 'MBTI',
        summary: 'Analysiert Persönlichkeitstyp und Eigenschaften durch Fragen.',
        detail:
          'Beantworten Sie 12 Fragen, um Ihren Persönlichkeitstyp mit Eigenschaften, Stärken und Schwächen, Liebesstil, beruflichen Neigungen und MBTI-Partnerschaft zu sehen.',
        href: '/guide',
        linkLabel: 'So nutzen Sie die MBTI-Ergebnisse',
      },
      {
        icon: "🌌",
        title: "Sternzeichen (Big 3) × fünf Elemente",
        summary: "Kreuzdeutung von Sonne, Mond und Aszendent mit den fünf Elementen.",
        detail: "Erkunde deine westlichen Big-3-Zeichen und die fünf östlichen Elemente in 20 Kombinationen, speichere das Ergebnis als Karte und vergleiche die Partnerschaft mit einem Freund.",
        href: "/zodiac-guide",
        linkLabel: "Sternzeichen-Leitfaden öffnen",
      },
      {
        icon: "💭",
        title: "Traumdeutung",
        summary: "Symbole und Vorzeichen nach Tier, Geld, Natur, Menschen, Situation und Ort.",
        detail: "Durchsuche 156 Traumeinträge per Stichwortsuche und Themenfilter und sieh dir das heutige Traumglück kostenlos an.",
        href: "/dreams",
        linkLabel: "Traumlexikon öffnen",
      },
      {
        icon: "🎰",
        title: "Wöchentliche Glückszahlen",
        summary: "Die Glückszahlen der Woche aus dem 3D-Ziehautomaten.",
        detail: "Wähle koreanisches Lotto 6/45, Rentenlotterie 720+, US-Powerball oder Mega Millions und ziehe Zahlen gratis; die letzten 10 Ziehungen bleiben nur auf diesem Gerät. Gewinne werden nicht garantiert.",
        href: "/guide#lucky-numbers",
        linkLabel: "So funktionieren die Glückszahlen",
      },
    ],
  },
  faq: {
    heading: 'Häufige Fragen',
    intro: 'Hier sind die Fragen, die beim ersten Gebrauch am häufigsten gestellt werden.',
    items: [
      {
        question: 'Soll ich den Sonnen- oder den Mondkalender wählen?',
        answer:
          'Wählen Sie den Kalender des Tages, an dem Sie tatsächlich geboren wurden. Auf dem Eingabebildschirm können Sie Sonnen- oder Mondkalender wählen; die Wahl wird mit dem Geburtsdatum gespeichert und bei der Berechnung der Saju- und Glücksergebnisse berücksichtigt. Jedes Familienprofil kann einen anderen Kalender verwenden.',
      },
      {
        question: 'Was, wenn ich meine Geburtszeit nicht kenne?',
        answer:
          'Wählen Sie im Zeitfeld „Unbekannt (Berechnung ohne Stundensäule)“. Die Analyse lässt dann die Stundensäule weg und arbeitet mit den Säulen von Jahr, Monat und Tag. Wenn Sie die Zeit kennen, ergibt die Einbeziehung der Stundensäule eine ausführlichere Vier-Säulen-Deutung.',
      },
      {
        question: 'Brauche ich eine Registrierung oder Anmeldung?',
        answer:
          'Sie können den Dienst sofort ohne Registrierung nutzen. Die eingegebenen Profile werden im Browserspeicher dieses Geräts aufbewahrt und beim nächsten Besuch fortgeführt. Wenn Sie das Gerät wechseln oder den Browserspeicher löschen, müssen Sie die Profile erneut eingeben.',
      },
      {
        question: 'Kosten die Analysen Punkte?',
        answer:
          'Eine Saju-, Glücks-, Tarot-, Partnerschafts- oder MBTI-Analyse verbraucht jeweils 10 Punkte. Punkte sammeln Sie mit dem täglichen Anwesenheitscheck im Profilbildschirm (20 Punkte pro Tag), durch das Ansehen von Werbung und durch Pi-Aufladung im Punkteshop. Bei aktiver Premium-Mitgliedschaft sind Tarot, Partnerschaft und Glück ohne Punktabzug verfügbar.',
      },
      {
        question: 'Kann ich das Saju mehrerer Personen sehen?',
        answer:
          'Ja. Speichern Sie mehrere Profile unter den Grunddaten und wählen Sie die gewünschte Person aus der Liste. Sie können zwischen dem Saju von Familienmitgliedern oder Ihrem Partner wechseln oder zwei gespeicherte Profile für die Partnerschaft wählen.',
      },
      {
        question: 'Wie ziehe ich Tarotkarten?',
        answer:
          'Wählen Sie ein Thema, dann eine Legung mit einer oder drei Karten, und wählen Sie die Karten selbst aus den ausgelegten. Bei drei Karten wird die erste als Vergangenheit, die zweite als Gegenwart und die dritte als Zukunft gelegt.',
      },
      {
        question: 'Das Ergebnis passt nicht zu meiner tatsächlichen Situation.',
        answer:
          'Glücks- und Tarotergebnisse sind Referenzinhalte aus traditionellen Saju-Berechnungen und den Symbolen der Tarotkarten. Sie legen die Zukunft nicht fest und eignen sich nicht als Grundlage für wichtige Entscheidungen etwa in Medizin, Recht oder Geldanlage. Bitte nutzen Sie sie als eine Perspektive, um auf Ihre jetzige Lage zu schauen.',
      },
      {
        question: 'Kann ich es auf dem Handy nutzen?',
        answer:
          'Der Dienst ist eine für mobile Bildschirme gestaltete Website und funktioniert direkt im Handy-Browser. Er lässt sich auch im Pi Browser öffnen, und mit der Funktion „Zum Startbildschirm hinzufügen“ öffnen Sie ihn wie eine App.',
      },
    ],
  },
  related: {
    heading: 'Leitfäden zum Weiterlesen',
    items: [
      {
        href: '/guide',
        title: 'Saju- und Glücksleitfaden',
        description: 'Yin und Yang, die fünf Elemente, die zehn Himmelsstämme und zwölf Erdzweige, die vier Säulen und die Nutzung des heutigen Glücks.',
      },
      {
        href: '/tarot-guide',
        title: 'Tarot-Einsteigerleitfaden',
        description: 'Die Symbole der 22 Großen Arkana und das Lesen einer Drei-Karten-Legung Vergangenheit–Gegenwart–Zukunft.',
      },
      {
        href: '/announcements',
        title: 'Ankündigungen',
        description: 'Neuigkeiten zu neuen Funktionen und Aktualisierungen des Dienstes.',
      },
      {
        href: '/support',
        title: 'Unterstützung und Kontakt',
        description: 'Wie Sie den Dienst unterstützen und den Betreiber erreichen.',
      },
      {
        href: '/privacy',
        title: 'Datenschutzerklärung',
        description: 'Sehen Sie, wie die eingegebenen Informationen behandelt werden.',
      },
      {
        href: '/terms',
        title: 'Nutzungsbedingungen',
        description: 'Die grundlegenden Vereinbarungen für die Nutzung des Dienstes.',
      },
    ],
  },
  footer: {
    disclaimer: 'Glücks-, Saju- und Tarotergebnisse sind Referenzinhalte auf Grundlage traditioneller Deutung und garantieren die Zukunft nicht.',
    copyright: '© 2026 Destiny & Tarot',
  },
}
