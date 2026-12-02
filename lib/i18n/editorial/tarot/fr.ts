import type { TarotGuideEditorialContent } from '../types'

export const tarotGuideEditorialFr: TarotGuideEditorialContent = {
  nav: {
    backHome: '← Accueil',
    pageTitle: 'Guide d’initiation au tarot',
  },
  hero: {
    title: 'Guide d’initiation au tarot',
    intro:
      'Le tarot est un outil qui permet de regarder sa situation actuelle sous un autre angle grâce aux symboles portés par ses 78 cartes. Cette page explique comment le jeu est composé, ce que dit chacun des 22 Arcanes majeurs et comment lire au mieux un tirage à trois cartes dans Destiny & Tarot. Si c’est la première fois que vous étalez les cartes, une lecture dans l’ordre rendra vos tirages bien plus faciles.',
  },
  toc: {
    heading: 'Sommaire',
    ariaLabel: 'Sommaire',
    items: [
      { href: '#what-is-tarot', label: 'Comment se compose un jeu de tarot ?' },
      { href: '#major-arcana', label: 'Les symboles des 22 Arcanes majeurs' },
      { href: '#minor-arcana', label: 'Comment lire les Arcanes mineurs' },
      { href: '#three-card', label: 'Le tirage à trois cartes passé–présent–avenir' },
      { href: '#good-questions', label: 'Comment poser une bonne question' },
      { href: '#how-to-draw', label: 'Comment tirer les cartes dans Destiny & Tarot' },
      { href: '#attitude', label: 'L’attitude face au tarot' },
    ],
  },
  majorArcana: [
    { number: 0, name: 'Le Mat', keyword: 'Commencements, liberté, nouvelles possibilités' },
    { number: 1, name: 'Le Bateleur', keyword: 'Volonté, création, le pouvoir de faire' },
    { number: 2, name: 'La Papesse', keyword: 'Intuition, secrets, la voix intérieure' },
    { number: 3, name: 'L’Impératrice', keyword: 'Abondance, soin, fruit créatif' },
    { number: 4, name: 'L’Empereur', keyword: 'Ordre, responsabilité, une base stable' },
    { number: 5, name: 'Le Pape', keyword: 'Tradition, apprentissage, un conseiller' },
    { number: 6, name: 'L’Amoureux', keyword: 'Choix, relation, valeurs partagées' },
    { number: 7, name: 'Le Chariot', keyword: 'Avancée, volonté, maîtrise vers un but' },
    { number: 8, name: 'La Force', keyword: 'Courage, patience, une victoire douce' },
    { number: 9, name: 'L’Ermite', keyword: 'Réflexion, distance, temps seul' },
    { number: 10, name: 'La Roue de Fortune', keyword: 'Un tournant, le flux, une phase qui se répète' },
    { number: 11, name: 'La Justice', keyword: 'Équilibre, jugement, responsabilité et conséquence' },
    { number: 12, name: 'Le Pendu', keyword: 'Pause, autre point de vue, attente' },
    { number: 13, name: 'L’Arcane sans nom', keyword: 'Fin et commencement, changement, faire place nette' },
    { number: 14, name: 'Tempérance', keyword: 'Harmonisation, équilibre, guérison qui prend du temps' },
    { number: 15, name: 'Le Diable', keyword: 'Attachement, tentation, habitudes dont se libérer' },
    { number: 16, name: 'La Maison Dieu', keyword: 'Changement soudain, effondrement, reconstruction' },
    { number: 17, name: 'L’Étoile', keyword: 'Espoir, guérison, lumière d’un avenir lointain' },
    { number: 18, name: 'La Lune', keyword: 'Anxiété, confusion, ce qui ne se voit pas' },
    { number: 19, name: 'Le Soleil', keyword: 'Joie, accomplissement, une réponse clarifiée' },
    { number: 20, name: 'Le Jugement', keyword: 'Éveil, un appel, régler le passé' },
    { number: 21, name: 'Le Monde', keyword: 'Achèvement, intégration, la fin d’un cycle' },
  ],
  suits: [
    {
      name: 'Coupes',
      theme: 'Émotion et relations',
      body: 'Elles traitent de ce qui fait vibrer le cœur : l’affection, l’amitié et l’amour, le réconfort et la perte. Une coupe pleine se lit comme un sentiment riche ; une coupe vide comme un moment où le cœur a besoin d’espace.',
    },
    {
      name: 'Deniers',
      theme: 'Argent et vie quotidienne',
      body: 'Ils traitent du visible : revenus et dépenses, travail et résultats, santé et base de la vie quotidienne. Beaucoup de leurs messages parlent de préparation concrète et de constance.',
    },
    {
      name: 'Épées',
      theme: 'Pensée et jugement',
      body: 'Elles traitent de ce que fait la tête : idées, conversations, conflits et décisions. Aussi tranchantes soient-elles, elles portent aussi tension et malentendus.',
    },
    {
      name: 'Bâtons',
      theme: 'Passion et action',
      body: 'Ils traitent de la force qui pousse corps et esprit en avant : motivation, défi, création et croissance. Beaucoup de leurs cartes parlent de commencement et d’élan.',
    },
  ],
  chapters: {
    whatIsTarot: {
      heading: '1. Comment se compose un jeu de tarot ?',
      paragraphs: [
        'Un jeu de tarot compte 78 cartes. Il se divise en 22 Arcanes majeurs, qui traitent des grands courants de la vie, et 56 Arcanes mineurs, qui traitent des situations concrètes du quotidien. Destiny & Tarot utilise ces mêmes 78 cartes.',
        'Les Arcanes majeurs sont numérotés de 0, Le Mat, à 21, Le Monde. Comme ils symbolisent les grandes phases de la vie et les étapes de la croissance, lorsqu’une carte majeure apparaît dans un tirage, on considère que le sujet est d’autant plus important et durable.',
        'Les Arcanes mineurs se divisent en quatre couleurs — Coupes, Deniers, Épées et Bâtons — et chaque couleur comporte des cartes numériques de l’As à 10 ainsi que quatre figures (Valet, Cavalier, Reine et Roi), soit 14 cartes par couleur et 56 en tout.',
      ],
    },
    majorArcana: {
      heading: '2. Les symboles des 22 Arcanes majeurs',
      intro:
        'Le mot ou les deux mots qui accompagnent le nom de chaque carte sont le thème central qu’elle transmet le plus souvent. Dans un tirage, développez ce mot-clé en fonction de votre question.',
      note: 'Les noms suivent les noms français affichés dans Destiny & Tarot. La carte 12 est traditionnellement appelée Le Pendu (The Hanged Man).',
    },
    minorArcana: {
      heading: '3. Comment lire les Arcanes mineurs',
      paragraphs: [
        'Dans les Arcanes mineurs, la couleur donne le thème et le nombre donne l’étape de ce thème. Apprendre d’abord le caractère des quatre couleurs rend les 56 cartes bien plus simples à lire.',
      ],
      numbersParagraph:
        'Les nombres se lisent comme un flux du commencement à l’achèvement. L’As est une nouvelle graine ; le 2 et le 3 sont équilibre et expansion ; le 4 et le 5, stabilité et agitation ; le 6 et le 7, guérison et choix ; le 8 et le 9, concentration et maturité ; le 10 est l’accomplissement d’un cycle. Le Valet, le Cavalier, la Reine et le Roi montrent non pas une situation mais l’attitude de la personne qui s’y trouve.',
    },
    threeCard: {
      heading: '4. Le tirage à trois cartes passé–présent–avenir',
      intro:
        'Le tirage à trois cartes est la disposition la plus utilisée. Dans Destiny & Tarot aussi, lorsque vous tirez trois cartes, la première se lit comme le passé, la deuxième comme le présent et la troisième comme l’avenir. L’essentiel est de les interpréter séparément puis de les relier en une seule histoire.',
      labels: { past: 'Passé', present: 'Présent', future: 'Avenir' },
      meanings: {
        past: 'Le contexte qui a produit la situation actuelle. Regardez ce qui est déjà passé mais influence encore, et les choix que vous avez répétés.',
        present: 'Là où vous vous tenez maintenant. Cela montre vos sentiments et votre situation, ainsi que la nature de la décision que vous venez de prendre.',
        future:
          'La possibilité qui apparaît si le flux actuel se poursuit. Non pas un résultat fixé, mais une direction qui peut changer si vous changez vos choix maintenant.',
      },
      example:
        'Si L’Ermite sort au passé, Le Chariot au présent et L’Étoile à l’avenir, par exemple, on peut lire ainsi : vous avez passé un moment à réfléchir seul et à apaiser votre cœur (passé), vous avez maintenant fixé une direction et commencé à avancer (présent), et ce mouvement peut mener à la guérison et à l’espoir (avenir). Se demander à ce moment « vers quoi est-ce que je conduis le chariot ? » rend le tirage bien plus concret.',
    },
    goodQuestions: {
      heading: '5. Comment poser une bonne question',
      intro:
        'La réponse du tarot ressemble à la forme de la question. La même carte raconte une histoire totalement différente selon la question. Respecter seulement les cinq points suivants change la qualité d’un tirage.',
      items: [
        'Ne posez qu’un seul sujet à la fois. Si vous mettez l’amour et un changement de travail dans une même question, les cartes ne peuvent pas dire duquel elles parlent.',
        'Interrogez le processus plutôt que le oui ou non. « Que puis-je faire pour cette relation ? » est une question bien plus utile que « Est-ce que cette personne m’aime ? ».',
        'Fixez une échéance. Ajouter une période comme « dans les trois prochains mois » rend l’interprétation concrète.',
        'Concentrez-vous sur vos propres choix plutôt que sur les sentiments d’un autre. Une question qui décide à la place d’autrui de ses intentions aide difficilement, même lorsqu’on obtient une réponse.',
        'Interrogez ce que vous pouvez maîtriser maintenant. Mieux vaut demander votre attitude future que de vouloir changer ce qui est déjà passé.',
      ],
    },
    howToDraw: {
      heading: '6. Comment tirer les cartes dans Destiny & Tarot',
      paragraphs: [
        'Dans l’application, sélectionnez la catégorie tarot puis choisissez un thème parmi amour, argent, carrière et santé. Choisissez ensuite un tirage à une ou trois cartes, et sélectionnez vous-même la carte qui vous attire parmi celles étalées.',
        'Un tirage à une carte convient au message central sur ce qui vous intéresse le plus maintenant, tandis qu’un tirage à trois convient pour voir le flux passé, présent et avenir. Formuler votre question en une phrase avant de choisir les cartes rend le résultat bien plus clair à lire.',
        'Un tirage de tarot utilise 10 points à chaque fois, et tant qu’un abonnement premium est actif, il est accessible sans dépenser de points. Les points s’obtiennent avec le pointage quotidien, en regardant des publicités et en rechargeant avec du Pi dans la boutique de points.',
      ],
    },
    attitude: {
      heading: '7. L’attitude face au tarot',
      paragraphs: [
        'Le tarot ne fixe pas l’avenir. Ce que montrent les cartes, c’est le flux actuel et les possibilités qui s’ouvrent si ce flux se poursuit. Même avec la même carte, le résultat change selon les choix qui suivent.',
        'Si vous reposez la même question sans cesse par anxiété, l’anxiété décide de la réponse avant les cartes. Après un tirage, décidez une chose : « alors, qu’est-ce que j’essaie aujourd’hui ? ». Le tarot n’est pas un outil qui décide à votre place, mais un outil qui vous aide à vous préparer à décider.',
        'Pour les sujets où l’enjeu compte, comme les questions médicales, juridiques ou d’investissement, privilégiez toujours l’avis de professionnels et la vérification des faits.',
      ],
    },
  },
  related: {
    heading: 'À lire ensuite',
    items: [
      { href: '/guide', title: 'Guide du saju et de la fortune', description: 'Yin-yang et cinq éléments, les quatre piliers et l’usage de la fortune du jour' },
      { href: '/', title: 'Retour à l’accueil', description: 'Tarot, saju, fortune, compatibilité et MBTI en un coup d’œil' },
      { href: '/announcements', title: 'Annonces', description: 'Nouvelles du service' },
      { href: '/support', title: 'Soutien et contact', description: 'Joindre l’opérateur' },
      { href: '/privacy', title: 'Politique de confidentialité', description: 'Traitement des informations saisies' },
      { href: '/terms', title: 'Conditions d’utilisation', description: 'Les engagements d’usage du service' },
    ],
  },
  footerNote:
    'Le contenu de cette page est une référence destinée à présenter les symboles de base du tarot et sa méthode d’interprétation, et les résultats des tirages ne garantissent pas l’avenir.',
}
