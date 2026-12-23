import type { HomeEditorialContent } from '../types'

export const homeEditorialFr: HomeEditorialContent = {
  about: {
    heading: 'Quel type de service est Destiny & Tarot ?',
    paragraphs: [
      'Destiny & Tarot est un service de divination qui réunit sur un même écran la lecture du saju oriental, la fortune du jour, les tirages de tarot, la compatibilité entre deux personnes et l’analyse de personnalité MBTI, le tout à partir de votre date de naissance.',
      'Vous n’avez pas besoin de déchiffrer vous-même un tableau calendaire compliqué. Il suffit d’entrer un nom et une date de naissance pour que l’application présente les quatre piliers du saju et l’équilibre des cinq éléments, puis divise le flux de la journée en fortune générale, argent, travail, amour, relations et santé. Pour le tarot, vous choisissez vous-même une, trois ou cinq cartes parmi un jeu de 78 ; pour la compatibilité, l’application place deux dates de naissance côte à côte et examine séparément l’affection, le lien et la confiance.',
      'Vous pouvez commencer immédiatement, sans inscription, et les profils saisis restent sur cet appareil pour votre prochaine visite. Tous les résultats sont des contenus de référence fondés sur des méthodes d’interprétation traditionnelles.',
    ],
  },
  howTo: {
    heading: 'Comment l’utiliser',
    intro: 'Choisissez la catégorie souhaitée, puis saisissez vos informations ou sélectionnez les éléments demandés à l’écran.',
    steps: [
      {
        title: 'Choisir une catégorie',
        body: "Dans les catégories en haut de l’écran, choisissez Zodiaque (Big 3) × cinq éléments, Saju oriental, fortune du jour, compatibilité, tarot, MBTI ou dictionnaire des rêves. Lors de la première visite, la fortune du jour est déjà sélectionnée.",
      },
      {
        title: 'Saisir les informations de base',
        body: 'Entrez un nom et une date de naissance. Pour la date, choisissez le calendrier solaire ou lunaire selon votre anniversaire réel et ajoutez l’heure de naissance si vous la connaissez. Si vous ne la connaissez pas, sélectionnez « Inconnue (calcul sans le pilier de l’heure) ».',
      },
      {
        title: 'Analyser et lire le résultat',
        body: 'Appuyez sur Analyser pour afficher le résultat. Les profils enregistrés restent pour la prochaine visite : vous pouvez rouvrir le tirage de la même personne ou changer la date et la catégorie pour en obtenir un nouveau.',
      },
      {
        title: 'Tirer les cartes de tarot',
        body: "Pour le tarot, choisissez d’abord un thème parmi amour, argent, carrière et santé, puis un tirage d’une, trois ou cinq cartes. Ajoutez votre question en une ligne et activez les cartes renversées pour une lecture plus profonde ; choisissez vos cartes parmi les 78.",
      },
      {
        title: 'Compatibilité et MBTI',
        body: 'Pour la compatibilité, choisissez deux profils enregistrés ou saisissez directement les informations des deux personnes. Pour le MBTI, répondez à 12 questions et le type ainsi que son interprétation s’affichent.',
      },
    ],
    note: 'Les résultats sont fournis à titre de référence et peuvent différer de votre situation réelle.',
  },
  features: {
    heading: 'Ce que montre chaque fonction',
    intro: "Du zodiaque (Big 3) × cinq éléments au saju oriental, à la fortune du jour, à la compatibilité, au tarot, au MBTI, au dictionnaire des rêves et aux numéros porte-bonheur de la semaine : voyez les fonctions principales en un coup d’œil.",
    items: [
      {
        icon: '🌙',
        title: 'Saju oriental',
        summary: 'Analyse la personnalité et les fortunes d’argent, de travail et d’amour à partir de votre date de naissance.',
        detail:
          'Il affiche les quatre piliers — année, mois, jour et heure — ainsi que la répartition des cinq éléments, pour voir en un coup d’œil quelle énergie agit le plus fortement.',
        href: '/guide',
        linkLabel: 'Lire le guide du saju et de la fortune',
      },
      {
        icon: '☀️',
        title: 'Fortune du jour',
        summary: 'Analyse la fortune du jour et le flux de la journée à partir de votre date de naissance.',
        detail:
          'Il sépare la fortune générale, celle de l’argent, du travail, de l’amour, des relations et de la santé, et indique aussi la couleur et le nombre porte-bonheur du jour.',
        href: '/guide',
        linkLabel: 'Comment utiliser la fortune du jour',
      },
      {
        icon: '🔮',
        title: 'Tarot',
        summary: 'Interprète la situation actuelle et les possibilités futures à travers les cartes de tarot.',
        detail:
          "Choisissez un thème parmi amour, argent, carrière et santé, puis un tirage d’une, trois ou cinq cartes parmi les 78. La question en une ligne et les cartes renversées sont aussi prises en charge.",
        href: '/tarot-guide',
        linkLabel: 'Lire le guide d’initiation au tarot',
      },
      {
        icon: '💕',
        title: 'Compatibilité',
        summary: 'Analyse les tendances et la compatibilité de deux personnes à partir de leurs dates de naissance.',
        detail:
          'En plus du score global, il examine séparément la compatibilité d’affection, de lien et de confiance, et résume le flux de la relation, ses points forts et ses points de vigilance, ainsi que des conseils pour la suite.',
        href: '/guide',
        linkLabel: 'Comment se lit la compatibilité',
      },
      {
        icon: '🧩',
        title: 'MBTI',
        summary: 'Analyse votre type de personnalité et ses traits au moyen de questions.',
        detail:
          'Répondez à 12 questions pour voir votre type de personnalité avec ses traits, ses forces et ses faiblesses, son style amoureux, ses tendances professionnelles et sa compatibilité MBTI.',
        href: '/guide',
        linkLabel: 'Comment exploiter le MBTI',
      },
      {
        icon: "🌌",
        title: "Zodiaque (Big 3) × cinq éléments",
        summary: "Lecture croisée du Soleil, de la Lune et de l’Ascendant avec les cinq éléments.",
        detail: "Découvrez vos Big 3 occidentaux et les cinq éléments orientaux en 20 combinaisons, enregistrez le résultat en carte et comparez la compatibilité avec un ami.",
        href: "/zodiac-guide",
        linkLabel: "Ouvrir le guide du zodiaque",
      },
      {
        icon: "💭",
        title: "Dictionnaire des rêves",
        summary: "Symboles et présages selon l’animal, l’argent, la nature, les personnes, la situation et le lieu.",
        detail: "Cherchez parmi 156 entrées par mot-clé et filtre de thème, et consultez gratuitement la fortune onirique du jour.",
        href: "/dreams",
        linkLabel: "Ouvrir le dictionnaire des rêves",
      },
      {
        icon: "🎰",
        title: "Numéros porte-bonheur de la semaine",
        summary: "Les numéros porte-bonheur de la semaine tirés dans la machine 3D.",
        detail: "Choisissez Lotto 6/45 de Corée, Loterie Retraite 720+, Powerball américain ou Mega Millions et tirez des numéros gratuitement ; les 10 derniers tirages restent sur cet appareil uniquement. Aucun gain n’est garanti.",
        href: "/guide#lucky-numbers",
        linkLabel: "Voir comment fonctionnent les numéros porte-bonheur",
      },
    ],
  },
  faq: {
    heading: 'Questions fréquentes',
    intro: 'Voici les questions les plus souvent posées par les nouveaux utilisateurs.',
    items: [
      {
        question: 'Faut-il choisir le calendrier solaire ou lunaire ?',
        answer:
          'Choisissez le calendrier du jour de votre naissance réelle. Sur l’écran de saisie, vous pouvez opter pour le solaire ou le lunaire ; ce choix est enregistré avec la date de naissance et pris en compte dans le calcul des résultats de saju et de fortune. Chaque profil familial peut utiliser un calendrier différent.',
      },
      {
        question: 'Que faire si je ne connais pas mon heure de naissance ?',
        answer:
          'Sélectionnez « Inconnue (calcul sans le pilier de l’heure) » dans le champ de l’heure. L’analyse omet alors le pilier de l’heure et travaille avec les piliers de l’année, du mois et du jour. Si vous connaissez l’heure, inclure le pilier de l’heure donne une lecture à quatre piliers plus détaillée.',
      },
      {
        question: 'Faut-il s’inscrire ou se connecter ?',
        answer:
          'Vous pouvez utiliser le service immédiatement, sans inscription. Les profils saisis sont conservés dans le stockage du navigateur de cet appareil et restent disponibles lors de votre prochaine visite. Si vous changez d’appareil ou effacez le stockage du navigateur, il faudra les saisir à nouveau.',
      },
      {
        question: 'Les analyses coûtent-elles des points ?',
        answer:
          'Une analyse de saju, de fortune, de tarot, de compatibilité ou de MBTI utilise 10 points. Les points s’obtiennent avec le pointage quotidien de l’écran de profil (20 points par jour), en regardant des publicités et en rechargeant avec du Pi dans la boutique de points. Tant qu’un abonnement premium est actif, le tarot, la compatibilité et la fortune sont accessibles sans dépenser de points.',
      },
      {
        question: 'Puis-je consulter le saju de plusieurs personnes ?',
        answer:
          'Oui. Enregistrez plusieurs profils dans les informations de base et choisissez la personne voulue dans la liste. Vous pouvez alterner entre le saju de proches ou de votre partenaire, ou choisir deux profils enregistrés pour lire la compatibilité.',
      },
      {
        question: 'Comment tire-t-on les cartes de tarot ?',
        answer:
          'Choisissez un thème, sélectionnez un tirage à une, trois ou cinq cartes, puis choisissez vous-même les cartes parmi celles étalées. Pour un tirage à trois, la première carte est placée comme passé, la deuxième comme présent et la troisième comme avenir.',
      },
      {
        question: 'Le résultat ne correspond pas à ma situation réelle.',
        answer:
          'Les résultats de fortune et de tarot sont des contenus de référence élaborés à partir de calculs traditionnels de saju et des symboles des cartes. Ils ne fixent pas l’avenir et ne conviennent pas comme base de décisions importantes, notamment médicales, juridiques ou financières. Utilisez-les comme un regard parmi d’autres pour réfléchir à où vous en êtes.',
      },
      {
        question: 'Puis-je l’utiliser sur mon téléphone ?',
        answer:
          'Le service est un site web conçu pour les écrans mobiles : il fonctionne directement dans le navigateur du téléphone. Il est aussi accessible depuis Pi Browser, et la fonction « Ajouter à l’écran d’accueil » du navigateur permet de l’ouvrir comme une application.',
      },
    ],
  },
  related: {
    heading: 'Guides à lire ensuite',
    items: [
      {
        href: '/guide',
        title: 'Guide du saju et de la fortune',
        description: 'Yin-yang et cinq éléments, les dix troncs et douze branches, les quatre piliers et l’usage de la fortune du jour.',
      },
      {
        href: '/tarot-guide',
        title: 'Guide d’initiation au tarot',
        description: 'Les symboles des 22 Arcanes majeurs et la lecture d’un tirage passé–présent–avenir à trois cartes.',
      },
      {
        href: '/announcements',
        title: 'Annonces',
        description: 'Consultez les nouvelles fonctionnalités et les mises à jour du service.',
      },
      {
        href: '/support',
        title: 'Soutien et contact',
        description: 'Comment soutenir le service et comment joindre l’opérateur.',
      },
      {
        href: '/privacy',
        title: 'Politique de confidentialité',
        description: 'Voyez comment les informations saisies sont traitées.',
      },
      {
        href: '/terms',
        title: 'Conditions d’utilisation',
        description: 'Les engagements de base qui s’appliquent à l’usage du service.',
      },
    ],
  },
  footer: {
    disclaimer: 'Les résultats de fortune, de saju et de tarot sont des contenus de référence fondés sur l’interprétation traditionnelle et ne garantissent pas l’avenir.',
    copyright: '© 2026 Destiny & Tarot',
  },
}
