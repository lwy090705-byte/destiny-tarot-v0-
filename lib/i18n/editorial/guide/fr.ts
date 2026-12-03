import type { GuideEditorialContent } from '../types'

export const guideEditorialFr: GuideEditorialContent = {
  nav: {
    backHome: '← Accueil',
    pageTitle: 'Guide du saju et de la fortune',
  },
  hero: {
    title: 'Guide du saju et de la fortune',
    intro:
      'Le saju oriental et la fortune du jour de Destiny & Tarot suivent la méthode traditionnelle qui lit l’année, le mois, le jour et l’heure de naissance sous forme de huit caractères. Cette page s’adresse à ceux qui trouvent les termes de l’écran de résultats peu familiers : elle parcourt pas à pas ce qu’est le saju jusqu’à la manière de bien utiliser la fortune du jour. Il n’existe pas une seule bonne façon d’interpréter un résultat, mais connaître les notions de base permet d’en lire beaucoup plus.',
  },
  toc: {
    heading: 'Sommaire',
    ariaLabel: 'Sommaire',
    items: [
      { href: '#what-is-saju', label: 'Qu’est-ce que le saju ?' },
      { href: '#stems-branches', label: 'Troncs célestes et branches terrestres : la charpente des huit caractères' },
      { href: '#five-elements', label: 'Yin-yang et cinq éléments en équilibre' },
      { href: '#read-result', label: 'L’ordre de lecture d’un résultat de saju' },
      { href: '#daily-fortune', label: 'Comment utiliser la fortune du jour' },
      { href: '#compatibility', label: 'Comment lire un résultat de compatibilité' },
      { href: '#input-tips', label: 'Conseils de saisie pour des résultats précis' },
      { href: '#misconceptions', label: 'Idées fausses courantes' },
    ],
  },
  pillars: [
    {
      name: 'Pilier de l’année',
      meaning: 'Influence des ancêtres, petite enfance',
      body: 'L’énergie de l’année de naissance ; elle symbolise l’ambiance du foyer et l’environnement des premières années.',
    },
    {
      name: 'Pilier du mois',
      meaning: 'Influence des parents, vie sociale',
      body: 'L’énergie du mois de naissance ; elle symbolise votre rôle et vos relations dans la société à partir de la jeunesse.',
    },
    {
      name: 'Pilier du jour',
      meaning: 'Votre propre destin, le plus important',
      body: 'L’énergie du jour de naissance ; dans le saju, c’est la position qui vous représente le plus directement.',
    },
    {
      name: 'Pilier de l’heure',
      meaning: 'Influence des enfants, vieillesse',
      body: 'L’énergie de l’heure de naissance ; elle symbolise le cours de la seconde moitié de la vie et vos relations avec la génération suivante, enfants et disciples.',
    },
  ],
  fiveElements: {
    caption: 'Tempérament et symboles de chacun des cinq éléments',
    headers: ['Élément', 'Tempérament', 'Couleur', 'Nombres', 'Direction'],
    rows: [
      { name: 'Bois', nature: 'Croissance, création, patience', color: 'Vert, bleu', numbers: '3, 8', direction: 'Est' },
      { name: 'Feu', nature: 'Passion, art, énergie', color: 'Rouge, violet', numbers: '2, 7', direction: 'Sud' },
      { name: 'Terre', nature: 'Stabilité, confiance, médiation', color: 'Jaune, marron', numbers: '5, 10', direction: 'Centre' },
      { name: 'Métal', nature: 'Décision, sens de la justice, dignité', color: 'Blanc, doré', numbers: '4, 9', direction: 'Ouest' },
      { name: 'Eau', nature: 'Sagesse, émotion, communication, adaptabilité', color: 'Noir, bleu', numbers: '1, 6', direction: 'Nord' },
    ],
  },
  chapters: {
    whatIsSaju: {
      heading: '1. Qu’est-ce que le saju ?',
      paragraphs: [
        'Le saju est un système d’interprétation oriental traditionnel qui note l’année, le mois, le jour et l’heure de naissance d’une personne avec deux caractères chacun, formant huit caractères. Les quatre piliers lui donnent le nom de saju (四柱), les huit caractères celui de palja (八字), et l’ensemble s’appelle saju-palja.',
        'Chaque pilier se compose d’un tronc céleste, qui représente l’énergie du ciel, et d’une branche terrestre, qui représente l’énergie de la terre. Même nées la même année, deux personnes diffèrent par le mois, le jour et l’heure, donc par leurs huit caractères : c’est pourquoi le saju se présente différemment pour chacun.',
        'Destiny & Tarot affiche ces quatre piliers tels quels sur l’écran de résultats. Si vous ne connaissez pas l’heure de naissance et choisissez « Inconnue (calcul sans le pilier de l’heure) », le pilier de l’heure est retiré et la lecture se fait sur trois piliers.',
      ],
    },
    stemsBranches: {
      heading: '2. Troncs célestes et branches terrestres, la charpente des huit caractères',
      paragraphs: [
        'Il y a dix troncs célestes : 甲 (gap), 乙 (eul), 丙 (byeong), 丁 (jeong), 戊 (mu), 己 (gi), 庚 (gyeong), 辛 (sin), 壬 (im) et 癸 (gye). Ils s’associent deux à deux et se répartissent entre les cinq énergies du bois, du feu, de la terre, du métal et de l’eau ; 甲, 丙, 戊, 庚 et 壬 sont yang, tandis que 乙, 丁, 己, 辛 et 癸 sont yin.',
        'Il y a douze branches terrestres : 子 (ja), 丑 (chuk), 寅 (in), 卯 (myo), 辰 (jin), 巳 (sa), 午 (o), 未 (mi), 申 (sin), 酉 (yu), 戌 (sul) et 亥 (hae). Ce sont les caractères que l’on connaît souvent comme les douze animaux du zodiaque, et chacun porte une saison, une plage horaire et une qualité des cinq éléments.',
        'Troncs et branches s’associent tour à tour pour former 60 combinaisons, appelées cycle sexagésimal. C’est à cause de ce cycle que, dans le saju, les années sont comptées comme revenant tous les 60 ans.',
        'L’heure de naissance se divise en périodes de deux heures appelées sizin (時辰). Il y en a douze, de l’heure du rat (23 h–1 h) et du buffle (1 h–3 h) à celle du tigre (3 h–5 h) et ainsi de suite, et la sélection d’heure de Destiny & Tarot utilise ces mêmes périodes. Si vous ne connaissez pas l’heure exacte, mieux vaut choisir « Inconnue » que deviner.',
      ],
    },
    fiveElements: {
      heading: '3. Yin-yang et cinq éléments en équilibre',
      paragraphs: [
        'Le yin et le yang sont deux qualités opposées mais toujours ensemble, comme la nuit et le jour ou la lune et le soleil. Dans le saju, un état qui ne penche d’aucun côté est considéré comme équilibré, et lorsqu’un côté est fort, on interprète que ce tempérament se montre nettement dans l’attitude face à la vie.',
        'Les cinq éléments sont le bois, le feu, la terre, le métal et l’eau. La relation qui nourrit s’appelle saeng (相生) : le bois alimente le feu, le feu la terre, la terre le métal, le métal l’eau et l’eau de nouveau le bois. La relation inverse, qui presse et maintient l’équilibre, s’appelle geuk (相剋) : le bois contrôle la terre, la terre l’eau, l’eau le feu, le feu le métal et le métal le bois.',
        'Dans le résultat de saju, Destiny & Tarot montre la répartition des cinq éléments des huit caractères sous forme de barres, désigne le plus fort comme « élément principal » et en explique les symboles. Les couleurs, nombres, directions et tempéraments traditionnellement liés à chaque élément sont les suivants.',
      ],
      note: 'Les couleurs, les nombres et les directions sont des symboles traditionnels. Il suffit de les prendre comme une référence légère dans la vie quotidienne.',
    },
    readResult: {
      heading: '4. L’ordre de lecture d’un résultat de saju',
      intro: 'Si l’écran de résultats vous paraît long, lisez-le dans l’ordre ci-dessous.',
      steps: [
        {
          title: 'Vérifiez d’abord les quatre piliers',
          body: 'Regardez quels troncs célestes et branches terrestres occupent les piliers de l’année, du mois, du jour et de l’heure. Le pilier du jour vous représente le plus directement : commencez par lui.',
        },
        {
          title: 'Observez la répartition des cinq éléments',
          body: 'Vérifiez si les cinq énergies sont équilibrées et lesquelles sont inhabituellement abondantes ou presque absentes. Le déséquilibre en soi n’est ni bon ni mauvais.',
        },
        {
          title: 'Lisez les symboles de l’élément principal',
          body: 'Regardez le tempérament, la couleur, le nombre et la direction de l’élément le plus fort. Cela aide à comprendre vos forces et vers quoi votre énergie se dirige.',
        },
        {
          title: 'Lisez lentement l’interprétation qui suit',
          body: 'Les parties sur la personnalité, l’argent, le travail et l’amour sont des lectures construites en combinant les piliers et les cinq éléments. Plutôt que de prendre les formulations catégoriques au pied de la lettre, remarquez les mots-clés qui reviennent.',
        },
        {
          title: 'Notez-le et relisez-le plus tard',
          body: 'Le lire en lien avec une préoccupation actuelle le rend bien plus concret. En relisant le même résultat plus tard, certaines parties vous paraîtront différentes.',
        },
      ],
    },
    dailyFortune: {
      heading: '5. Comment utiliser la fortune du jour',
      paragraphs: [
        'La fortune du jour divise le flux de la journée en six domaines à partir de votre date de naissance. La générale couvre l’ambiance de toute la journée, celle de l’argent les décisions liées aux dépenses, celle du travail l’emploi et les résultats, celle de l’amour les relations proches, celle des relations la communication entre les personnes et celle de la santé l’état du corps et de l’esprit.',
        'La couleur et le nombre porte-bonheur affichés en même temps sont des éléments à prendre légèrement en compte au début de la journée. Ce qui compte, c’est la phrase plus que le score lui-même. Si la fortune de l’argent est basse, par exemple, cherchez une phrase que vous pouvez mettre en pratique, comme « aujourd’hui, reportez les grosses dépenses et faites d’abord ce qu’il faut vérifier ».',
        'Si vous notez la fortune de plusieurs jours, vous verrez des schémas : quels jours et quels domaines vous pèsent. La fortune est surtout utile lorsqu’on l’utilise comme une petite habitude pour organiser sa journée plutôt que comme une prédiction.',
      ],
    },
    compatibility: {
      heading: '6. Comment lire un résultat de compatibilité',
      paragraphs: [
        'La compatibilité place côte à côte les dates de naissance de deux personnes et observe leurs tendances et le flux de la relation. Le résultat affiche un score global ainsi que la compatibilité d’affection, de lien et de confiance séparément.',
        'Le score n’est qu’un résumé. Pour qu’il soit vraiment utile, lisez aussi l’analyse du flux de la relation, la compatibilité de personnalité, les forces et les points de vigilance, puis la direction et les conseils pour l’avenir. Prenez un domaine au score bas comme une liste de ce à quoi vous deux feriez attention.',
        'La compatibilité s’utilise mieux comme matière pour comprendre les différences et engager la conversation que comme outil pour juger l’autre.',
      ],
    },
    inputTips: {
      heading: '7. Conseils de saisie pour des résultats précis',
      tips: [
        'Saisissez la date de naissance selon l’anniversaire réel et veillez à ne pas inverser solaire et lunaire. Le choix du calendrier est pris en compte dans le calcul.',
        'L’heure de naissance se choisit parmi les périodes de deux heures. Si vous ne connaissez pas l’heure exacte, sélectionnez « Inconnue (calcul sans le pilier de l’heure) ».',
        'Le nom ne sert pas directement au résultat, mais il distingue les profils. Enregistrer ensemble les profils de proches ou de votre partenaire est pratique.',
        'Vous pouvez enregistrer plusieurs profils, et les informations du profil sélectionné servent telles quelles à chaque analyse. Vérifiez le nom pour ne pas confondre avec le résultat d’une autre personne.',
        'Les profils enregistrés sont conservés dans le stockage du navigateur de cet appareil. Si vous changez d’appareil ou effacez le stockage, il faudra les saisir de nouveau.',
      ],
    },
    misconceptions: {
      heading: '8. Idées fausses courantes',
      items: [
        {
          question: 'Les personnes qui ont le même saju ont-elles la même vie ?',
          answer:
            'Non. Le saju n’est qu’un cadre qui ordonne l’énergie du moment de la naissance, et la vie réelle varie selon la famille, l’environnement, les choix et les efforts. Le mieux est de le comprendre comme le partage d’un point de départ aux tendances similaires.',
        },
        {
          question: 'Une mauvaise énergie dans le saju est-elle une mauvaise chose ?',
          answer:
            'Un déséquilibre des cinq éléments est une caractéristique, pas quelque chose de bon ou de mauvais. Une énergie forte peut servir de force, et une énergie faible peut se compléter grâce à l’aide de l’entourage et à des habitudes. Ne prenez pas les formulations d’un résultat pour un verdict.',
        },
        {
          question: 'La fortune décide-t-elle de l’avenir ?',
          answer:
            'Non. La fortune et le tarot sont des références qui aident à regarder son état actuel sous un autre angle. Pour les décisions où l’enjeu compte, comme les questions médicales, juridiques ou d’investissement, privilégiez la vérification des faits et l’avis de professionnels.',
        },
      ],
    },
  },
  related: {
    heading: 'À lire ensuite',
    items: [
      { href: '/tarot-guide', title: 'Guide d’initiation au tarot', description: 'Les 22 Arcanes majeurs et la lecture d’un tirage à trois cartes' },
      { href: '/', title: 'Retour à l’accueil', description: 'Saju, fortune, tarot, compatibilité et MBTI en un coup d’œil' },
      { href: '/announcements', title: 'Annonces', description: 'Nouvelles du service' },
      { href: '/support', title: 'Soutien et contact', description: 'Joindre l’opérateur' },
      { href: '/privacy', title: 'Politique de confidentialité', description: 'Traitement des informations saisies' },
      { href: '/terms', title: 'Conditions d’utilisation', description: 'Les engagements d’usage du service' },
    ],
  },
  footerNote:
    'Le contenu de cette page est une référence destinée à présenter les notions de base de la discipline traditionnelle du saju, et les résultats de fortune ne garantissent pas l’avenir.',
}
