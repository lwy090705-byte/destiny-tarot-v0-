import type { GuideEditorialContent } from '../types'

export const guideEditorialDe: GuideEditorialContent = {
  nav: {
    backHome: '← Startseite',
    pageTitle: 'Saju- und Glücksleitfaden',
  },
  hero: {
    title: 'Saju- und Glücksleitfaden',
    intro:
      'Das östliche Saju und das heutige Glück in Destiny & Tarot folgen der traditionellen Methode, Geburtsjahr, -monat, -tag und -stunde als acht Zeichen zu lesen. Diese Seite richtet sich an alle, denen die Begriffe auf dem Ergebnisbildschirm fremd erscheinen: Sie führt Schritt für Schritt davon, was Saju ist, bis dazu, wie Sie das heutige Glück gut nutzen. Es gibt keine einzige richtige Art, ein Ergebnis zu deuten, aber wer die Grundbegriffe kennt, liest viel mehr daraus.',
  },
  toc: {
    heading: 'Inhalt',
    ariaLabel: 'Inhalt',
    items: [
      { href: '#what-is-saju', label: 'Was ist Saju?' },
      { href: '#stems-branches', label: 'Himmelsstämme und Erdzweige: das Gerüst der acht Zeichen' },
      { href: '#five-elements', label: 'Yin und Yang und die fünf Elemente im Gleichgewicht' },
      { href: '#read-result', label: 'Die Reihenfolge beim Lesen eines Saju-Ergebnisses' },
      { href: '#daily-fortune', label: 'So nutzen Sie das heutige Glück' },
      { href: '#compatibility', label: 'So lesen Sie ein Partnerschaftsergebnis' },
      { href: '#input-tips', label: 'Eingabetipps für genaue Ergebnisse' },
      { href: '#misconceptions', label: 'Häufige Missverständnisse' },
    ],
  },
  pillars: [
    {
      name: 'Jahressäule',
      meaning: 'Einfluss der Vorfahren, frühe Kindheit',
      body: 'Die Energie des Geburtsjahres; sie steht für die Atmosphäre des Elternhauses und die Umgebung der ersten Lebensjahre.',
    },
    {
      name: 'Monatssäule',
      meaning: 'Einfluss der Eltern, gesellschaftliches Leben',
      body: 'Die Energie des Geburtsmonats; sie steht für Ihre Rolle und Ihre Beziehungen in der Gesellschaft ab dem jungen Erwachsenenalter.',
    },
    {
      name: 'Tagessäule',
      meaning: 'Ihr eigenes Schicksal, die wichtigste',
      body: 'Die Energie des Geburtstages; im Saju ist dies die Stelle, die Sie selbst am direktesten darstellt.',
    },
    {
      name: 'Stundensäule',
      meaning: 'Einfluss der Kinder, späteres Leben',
      body: 'Die Energie der Geburtsstunde; sie steht für den Verlauf der zweiten Lebenshälfte und Ihre Beziehung zur nächsten Generation, etwa Kindern und Schülern.',
    },
  ],
  fiveElements: {
    caption: 'Wesensart und Symbole der fünf Elemente',
    headers: ['Element', 'Wesensart', 'Farbe', 'Zahlen', 'Richtung'],
    rows: [
      { name: 'Holz', nature: 'Wachstum, Schöpfung, Geduld', color: 'Grün, Blau', numbers: '3, 8', direction: 'Osten' },
      { name: 'Feuer', nature: 'Leidenschaft, Kunst, Energie', color: 'Rot, Violett', numbers: '2, 7', direction: 'Süden' },
      { name: 'Erde', nature: 'Stabilität, Vertrauen, Vermittlung', color: 'Gelb, Braun', numbers: '5, 10', direction: 'Mitte' },
      { name: 'Metall', nature: 'Entschlossenheit, Gerechtigkeitssinn, Würde', color: 'Weiß, Gold', numbers: '4, 9', direction: 'Westen' },
      { name: 'Wasser', nature: 'Weisheit, Gefühl, Kommunikation, Anpassungsfähigkeit', color: 'Schwarz, Blau', numbers: '1, 6', direction: 'Norden' },
    ],
  },
  chapters: {
    whatIsSaju: {
      heading: '1. Was ist Saju?',
      paragraphs: [
        'Saju ist ein traditionelles östliches Deutungssystem, das Geburtsjahr, -monat, -tag und -stunde eines Menschen mit je zwei Zeichen notiert und so acht Zeichen bildet. Die vier Säulen geben ihm den Namen Saju (四柱), die acht Zeichen den Namen Palja (八字), und beide zusammen heißen Saju-Palja.',
        'Jede Säule besteht aus einem Himmelsstamm, der die Energie des Himmels darstellt, und einem Erdzweig, der die Energie der Erde darstellt. Auch wenn zwei Menschen im selben Jahr geboren sind, unterscheiden sie sich in Monat, Tag und Stunde und damit in ihren acht Zeichen – deshalb zeigt sich Saju bei jedem Menschen anders.',
        'Destiny & Tarot zeigt diese vier Säulen unverändert auf dem Ergebnisbildschirm. Wenn Sie die Geburtszeit nicht kennen und „Unbekannt (Berechnung ohne Stundensäule)“ wählen, entfällt die Stundensäule und die Deutung stützt sich auf drei Säulen.',
      ],
    },
    stemsBranches: {
      heading: '2. Himmelsstämme und Erdzweige, das Gerüst der acht Zeichen',
      paragraphs: [
        'Es gibt zehn Himmelsstämme: 甲 (Gap), 乙 (Eul), 丙 (Byeong), 丁 (Jeong), 戊 (Mu), 己 (Gi), 庚 (Gyeong), 辛 (Sin), 壬 (Im) und 癸 (Gye). Sie werden paarweise verbunden und den fünf Energien Holz, Feuer, Erde, Metall und Wasser zugeordnet; 甲, 丙, 戊, 庚 und 壬 sind Yang, während 乙, 丁, 己, 辛 und 癸 Yin sind.',
        'Es gibt zwölf Erdzweige: 子 (Ja), 丑 (Chuk), 寅 (In), 卯 (Myo), 辰 (Jin), 巳 (Sa), 午 (O), 未 (Mi), 申 (Sin), 酉 (Yu), 戌 (Sul) und 亥 (Hae). Es sind die Zeichen, die man meist als die zwölf Tierkreiszeichen kennt, und jedes trägt eine Jahreszeit, eine Tageszeit und eine Eigenschaft der fünf Elemente in sich.',
        'Stämme und Zweige verbinden sich der Reihe nach zu 60 Kombinationen, dem sogenannten Sechzigerzyklus. Diesem Zyklus verdankt sich auch, dass im Saju die Jahre so gezählt werden, als kehrten sie alle 60 Jahre wieder.',
        'Die Geburtszeit wird in Zweistundenabschnitte namens Sizin (時辰) geteilt. Es gibt zwölf, von der Rattenstunde (23–1 Uhr) und der Ochsenstunde (1–3 Uhr) bis zur Tigerstunde (3–5 Uhr) und weiter, und die Zeitauswahl in Destiny & Tarot nutzt dieselben Abschnitte. Wenn Sie die genaue Zeit nicht kennen, wählen Sie besser „Unbekannt“ als zu raten.',
      ],
    },
    fiveElements: {
      heading: '3. Yin und Yang und die fünf Elemente im Gleichgewicht',
      paragraphs: [
        'Yin und Yang sind zwei Eigenschaften, die einander entgegengesetzt und doch immer zusammen sind, wie Nacht und Tag oder Mond und Sonne. Im Saju gilt ein Zustand, der zu keiner Seite neigt, als Gleichgewicht; ist eine Seite stark, so wird gedeutet, dass sich dieses Wesen deutlich in der Haltung zum Leben zeigt.',
        'Die fünf Elemente sind Holz, Feuer, Erde, Metall und Wasser. Die nährende Beziehung heißt Saeng (相生): Holz nährt Feuer, Feuer nährt Erde, Erde nährt Metall, Metall nährt Wasser und Wasser wiederum Holz. Die umgekehrte Beziehung, die drückt und das Gleichgewicht hält, heißt Geuk (相剋): Holz kontrolliert Erde, Erde Wasser, Wasser Feuer, Feuer Metall und Metall Holz.',
        'Im Saju-Ergebnis zeigt Destiny & Tarot die Verteilung der fünf Elemente in den acht Zeichen als Balken, benennt das stärkste als „Hauptelement“ und erklärt seine Symbole. Die traditionell mit jedem Element verbundenen Farben, Zahlen, Richtungen und Wesensarten sind folgende.',
      ],
      note: 'Farben, Zahlen und Richtungen sind traditionelle Symbole. Es genügt, sie als leichte Orientierung im Alltag zu nehmen.',
    },
    readResult: {
      heading: '4. Die Reihenfolge beim Lesen eines Saju-Ergebnisses',
      intro: 'Wenn Ihnen der Ergebnisbildschirm lang erscheint, lesen Sie ihn in der folgenden Reihenfolge.',
      steps: [
        {
          title: 'Zuerst die vier Säulen prüfen',
          body: 'Sehen Sie, welche Himmelsstämme und Erdzweige in den Säulen von Jahr, Monat, Tag und Stunde stehen. Die Tagessäule stellt Sie am direktesten dar, schauen Sie sie zuerst an.',
        },
        {
          title: 'Die Verteilung der fünf Elemente ansehen',
          body: 'Prüfen Sie, ob die fünf Energien gleichmäßig sind und welche ungewöhnlich häufig oder fast gar nicht vorkommen. Eine Neigung an sich ist weder gut noch schlecht.',
        },
        {
          title: 'Die Symbole des Hauptelements lesen',
          body: 'Sehen Sie Wesensart, Farbe, Zahl und Richtung des stärksten Elements an. Das hilft zu verstehen, wo Ihre Stärken liegen und wohin Ihre Energie strebt.',
        },
        {
          title: 'Die folgende Deutung langsam lesen',
          body: 'Die Abschnitte zu Persönlichkeit, Geld, Beruf und Liebe sind Deutungen aus der Kombination von Säulen und fünf Elementen. Nehmen Sie kategorische Formulierungen nicht als Urteil, sondern achten Sie auf die wiederkehrenden Schlüsselwörter.',
        },
        {
          title: 'Notieren und später erneut lesen',
          body: 'Im Zusammenhang mit einer aktuellen Sorge gelesen, wirkt es viel konkreter. Wenn Sie dasselbe Ergebnis später erneut lesen, werden manche Teile anders erscheinen.',
        },
      ],
    },
    dailyFortune: {
      heading: '5. So nutzen Sie das heutige Glück',
      paragraphs: [
        'Das heutige Glück teilt den Verlauf des Tages anhand Ihres Geburtsdatums in sechs Bereiche. Das Gesamtglück betrifft die Stimmung des ganzen Tages, das Geldglück Entscheidungen rund ums Geld, das Berufsglück Arbeit und Ergebnisse, das Liebesglück nahe Beziehungen, das Sozialglück die Kommunikation zwischen Menschen und das Gesundheitsglück den Zustand von Körper und Geist.',
        'Die daneben angezeigte Glücksfarbe und Glückszahl sind Elemente, die Sie beim Start in den Tag leicht beachten können. Wichtiger als der Punktwert selbst ist der Satz. Wenn das Geldglück niedrig ausfällt, suchen Sie zum Beispiel nach einem Satz, den Sie umsetzen können, etwa „Heute große Ausgaben aufschieben und zuerst erledigen, was geprüft werden muss“.',
        'Wenn Sie das Glück einiger Tage notieren, erkennen Sie Muster: an welchen Tagen und in welchen Bereichen es Ihnen schwerfällt. Am nützlichsten ist das Glück als kleine Gewohnheit, mit der man den Tag ordnet, nicht als Vorhersage.',
      ],
    },
    compatibility: {
      heading: '6. So lesen Sie ein Partnerschaftsergebnis',
      paragraphs: [
        'Die Partnerschaft legt die Geburtsdaten zweier Menschen nebeneinander und betrachtet ihre Neigungen und den Verlauf der Beziehung. Das Ergebnis zeigt einen Gesamtwert sowie Zuneigung, Verbindung und Vertrauen getrennt.',
        'Der Wert ist nur eine Zusammenfassung. Wirklich hilfreich wird es, wenn Sie auch die Analyse des Beziehungsverlaufs, die Persönlichkeitspassung, Stärken und Warnpunkte sowie Richtung und Ratschläge für die Zukunft lesen. Nehmen Sie einen Bereich mit niedrigem Wert als Checkliste dafür, worauf Sie beide achten könnten.',
        'Die Partnerschaftsanalyse nutzt man besser als Material, um Unterschiede zu verstehen und ins Gespräch zu kommen, denn als Werkzeug, um den anderen zu beurteilen.',
      ],
    },
    inputTips: {
      heading: '7. Eingabetipps für genaue Ergebnisse',
      tips: [
        'Geben Sie das Geburtsdatum nach dem tatsächlichen Geburtstag ein und achten Sie darauf, Sonnen- und Mondkalender nicht zu vertauschen. Die Kalenderwahl fließt in die Berechnung ein.',
        'Die Geburtszeit wird aus den Zweistundenabschnitten gewählt. Wenn Sie die genaue Zeit nicht kennen, wählen Sie „Unbekannt (Berechnung ohne Stundensäule)“ aus.',
        'Der Name wird nicht direkt im Ergebnis verwendet, unterscheidet aber die Profile. Profile von Familienmitgliedern oder Ihrem Partner gemeinsam zu speichern ist praktisch.',
        'Sie können mehrere Profile speichern, und die Angaben des gewählten Profils werden unverändert für jede Analyse verwendet. Prüfen Sie den Namen, damit Sie es nicht mit dem Ergebnis einer anderen Person verwechseln.',
        'Gespeicherte Profile liegen im Browserspeicher dieses Geräts. Wenn Sie das Gerät wechseln oder den Speicher löschen, müssen Sie sie erneut eingeben.',
      ],
    },
    misconceptions: {
      heading: '8. Häufige Missverständnisse',
      items: [
        {
          question: 'Haben Menschen mit demselben Saju auch dasselbe Leben?',
          answer:
            'Nein. Saju ist nur ein Rahmen, der die Energie des Geburtsmoments ordnet, und das tatsächliche Leben variiert mit Familie, Umgebung, Entscheidungen und Anstrengung. Am besten versteht man es als gemeinsamen Ausgangspunkt ähnlicher Neigungen.',
        },
        {
          question: 'Bedeutet eine schlechte Energie im Saju etwas Schlechtes?',
          answer:
            'Eine Neigung der fünf Elemente ist ein Merkmal, kein Gut oder Schlecht. Eine starke Energie lässt sich als Stärke nutzen, eine schwache durch Unterstützung aus dem Umfeld und durch Gewohnheiten ausgleichen. Nehmen Sie Formulierungen im Ergebnis nicht als Urteil.',
        },
        {
          question: 'Entscheidet das Glück über die Zukunft?',
          answer:
            'Nein. Glück und Tarot sind Referenzmaterial, das hilft, den eigenen Zustand aus einem anderen Blickwinkel zu betrachten. Bei Entscheidungen, deren Ausgang zählt, etwa in Medizin, Recht oder Geldanlage, stehen Faktenprüfung und der Rat von Fachleuten an erster Stelle.',
        },
      ],
    },
  },
  related: {
    heading: 'Als Nächstes lesen',
    items: [
      { href: '/tarot-guide', title: 'Tarot-Einsteigerleitfaden', description: 'Die 22 Großen Arkana und das Lesen einer Drei-Karten-Legung' },
      { href: '/', title: 'Zurück zur Startseite', description: 'Saju, Glück, Tarot, Partnerschaft und MBTI auf einen Blick' },
      { href: '/announcements', title: 'Ankündigungen', description: 'Neuigkeiten zum Dienst' },
      { href: '/support', title: 'Unterstützung und Kontakt', description: 'Den Betreiber erreichen' },
      { href: '/privacy', title: 'Datenschutzerklärung', description: 'Umgang mit eingegebenen Informationen' },
      { href: '/terms', title: 'Nutzungsbedingungen', description: 'Die Vereinbarungen zur Nutzung des Dienstes' },
    ],
  },
  footerNote:
    'Der Inhalt dieser Seite ist Referenzmaterial zur Vorstellung der Grundbegriffe der traditionellen Saju-Lehre, und Glücksergebnisse garantieren die Zukunft nicht.',
}
