import type { FaceRichCopy } from './types'

/** 🌟 Rapport de lecture du visage — textes enrichis rich (Français) */
export const richFr: FaceRichCopy = {
  result: {
    samReadTitle: 'Flux jeunesse · âge mûr · maturité',
    fortuneTipLabel: 'Point à exploiter',
    strengthLabel: 'Atout',
    growthLabel: 'À affiner',
    workStyleLabel: 'Rôles · style de travail faits pour vous',
    adviceTitle: 'Conseil & 3 astuces pratiques',
  },
  samjeongRead: {
    upper:
      'Votre zone haute — front aux sourcils — est la plus large du visage. Symbole de la chance précoce, elle révèle un esprit vif et une curiosité ardente : vous apprenez et adoptez le neuf avant les autres. L’aide des aînés vous arrive facilement et vous tracez tôt votre propre voie. Pourtant, un esprit qui prend les devants épuise corps et âme : à l’âge mûr, ralentissez un peu et accumulez patiemment l’expérience.',
    middle:
      'Votre zone médiane — sourcils à la pointe du nez — est la plus longue et la plus ferme. Cœur de la chance de l’âge mûr, elle vous donne une impulsion et une exécution remarquables qui transforment les projets en réalité. Les grands acquis naissent aux années où gens et travail circulent le plus. Ce visage rend à l’âge mûr ce qu’il a appris jeune : creuser un seul chemin vous rendra plus solide que de vous étendre à l’excès.',
    lower:
      'Votre zone basse — pointe du nez au menton — est la plus développée. Signe de la chance tardive, elle veut que l’expérience et la confiance se durcissent avec l’âge, et que vous gardiez la force de tenir votre place ou d’accomplir un dessein, même tard. Jeune, vous semblez un pas plus lent, mais ténacité et constance finissent par bâtir votre place. Une mâchoire ferme attire aussi la fortune d’accueillir famille et cadets : choisissez la longue route sans vous presser.',
    balanced:
      'Vos zones haute, médiane et basse frôlent le nombre d’or. L’apprentissage initial, l’action mûre et les fruits tardifs forment un seul courant, sans pencher vers une étape. Votre chance n’est pas un éclat soudain mais une profondeur qui grandit avec l’âge. Accomplissez fidèlement ce que chaque période vous donne et l’équilibre de toute votre vie s’affermira.',
  },
  subtypes: {
    wood_strong: {
      reading:
        'Une énergie droite et solide comme le pin repose sur votre visage. Une fois le cap fixé, vous le poussez jusqu’au bout, même lentement, et l’on vous lit comme un pilier qui tient le centre quand tout vacille. Vous bâtissez la confiance par les actes plus que par les mots, et votre sens des responsabilités rassemble les gens. Toutefois, si l’entêtement paraît trop fort, le chemin commun se rétrécit : ajoutez une cuillerée de souplesse et votre croissance s’accélère.',
      strength: 'Une responsabilité inébranlable et une ténacité qui creuse une seule voie',
      growth: 'Face à un autre avis, l’écouter jusqu’au bout avant de répondre vous mène bien plus loin.',
      workStyle: 'Vous êtes fort au pivot des projets longs ou là où l’on fixe les principes. Les rôles qui bâtissent une expertise vous vont bien.',
      advice: 'Aujourd’hui, menez une chose en cours jusqu’à un résultat visible.',
      tips: [
        'Choisissez la tâche la plus importante du jour et écrivez son critère de fin en une ligne',
        'Quand les avis s’opposent, écoutez la raison de l’autre jusqu’au bout avant de répondre',
        'Assouplissez l’entêtement par 30 minutes de marche',
      ],
    },
    wood_soft: {
      reading:
        'En vous grandit une énergie souple qui se plie comme le saule. Vous vous fondez vite dans un nouvel environnement et lisez finement le grain du cœur d’autrui. Plutôt que d’affronter de front, vous avez la sagesse de garder votre couleur en suivant le flux. Mais si le vent souffle fort, vous ne saurez où pencher : posez un repère inébranlable quelque part au cœur et vous tiendrez bon.',
      strength: 'Une adaptabilité sans peur du changement et une empathie délicate',
      growth: 'Se plier demande aussi des racines. Ce que vous voulez refuser, dites-le doucement mais clairement.',
      workStyle: 'Vous brillez là où vous reliez les gens : planification, communication, coordination. Les environnements changeants vous amusent même.',
      advice: 'Aujourd’hui, dites doucement mais clairement une chose que vous voulez refuser.',
      tips: [
        'Choisissez une chose à refuser aujourd’hui et dites-la brièvement, clairement',
        'Pour ce que vous commencez, fixez un jour de bilan dans une semaine',
        'Au lieu de faire semblant d’aller bien, dites une fois « c’est un peu dur là »',
      ],
    },
    fire_strong: {
      reading:
        'Une énergie rayonnante comme le soleil brille sur votre visage. Émotions et pensées se lisent sur vous, et au milieu d’un groupe vous devenez naturellement le centre. Votre force de commencement sort de l’ordinaire : vous ouvrez d’abord le neuf et attirez les gens par votre élan. Mais quand la flamme déborde elle fatigue ceux qui vous entourent, alors l’habitude de marquer une pause avant de parler devient votre grande arme.',
      strength: 'Une passion qui met les gens en mouvement et une expression qui brille au premier rang',
      growth: 'Quand la flamme déborde, elle fatigue les autres. Marquez une pause avant de parler et allongez un peu votre écoute.',
      workStyle: 'Les rôles qui ouvrent la scène — parler en public, vendre, diriger — vous vont bien. À la tête de plusieurs, votre talent se multiplie.',
      advice: 'Aujourd’hui, faites que votre temps d’écoute égale votre temps de parole.',
      tips: [
        'Comptez trois temps avant de parler et écoutez jusqu’au bout',
        'Offrez aujourd’hui un merci ou un compliment sans compter',
        'Le travail ardent le matin ; les grandes décisions après une nuit de sommeil',
      ],
    },
    fire_soft: {
      reading:
        'Une énergie douce comme une bougie réchauffe vos proches. Vous repérez vite et lisez l’ambiance : près de quelqu’un qui souffre, l’air change. Votre intuition est claire et vous saisissez les petits sentiments que les autres laissent passer. Mais allumer la lampe d’autrui brûle d’abord votre huile, alors ménagez exprès du temps pour vous reposer.',
      strength: 'Une chaleur qui fait fondre l’ambiance et une intuition délicate',
      growth: 'Ne laissez pas votre huile sécher à éclairer les autres : reposez-vous pleinement pour vous, une fois par jour.',
      workStyle: 'Vous brillez dans les métiers du cœur : accompagnement, éducation, soin, planification sensible. Égayer une petite équipe vous va aussi.',
      advice: 'Aujourd’hui, reposez-vous pleinement pour vous, juste une demi-heure.',
      tips: [
        'Passez aujourd’hui 30 minutes notifications coupées, en repos total',
        'Exprimez gratitude ou petit regret à une personne, même brièvement',
        'Notez les pensées du soir et confiez-les au vous de demain',
      ],
    },
    earth_strong: {
      reading:
        'Une énergie pesante et enracinée comme une grande montagne tient votre place. Vous ne vacillez pas facilement, menez à son terme ce que vous assumez et accueillez largement les gens. Près de vous on se sent rassuré sans savoir pourquoi : on vous retient pour la confiance plus que pour les mots. Mais vouloir porter tout le monde vide souvent votre propre part : prenez soin d’abord de ce que vous, vous voulez.',
      strength: 'Une capacité d’accueil qui crée une confiance profonde et une responsabilité tenue jusqu’au bout',
      growth: 'Porter tout le monde vide votre part. Aujourd’hui, écrivez d’abord ce que vous voulez.',
      workStyle: 'Gestion, exploitation, confiance client — poser les fondations — vous vont bien. Vous êtes l’âme des lieux qu’il faut tenir longtemps.',
      advice: 'Aujourd’hui, écrivez d’abord une ligne sur ce que vous voulez.',
      tips: [
        'Notez aujourd’hui sur un mémo une chose que vous voulez',
        'Dites d’abord « aide-moi, s’il te plaît » au moins une fois',
        'Fixez la limite de ce que vous assumez et dites clairement « jusqu’ici »',
      ],
    },
    earth_soft: {
      reading:
        'Une énergie douce comme un champ bien soigné fait pousser ceux qui vous entourent. Ce que vous bâtissez en silence revient en fruits avec le temps. Près de vous, les gens grandissent à leur rythme sans être pressés. Simplement, n’oubliez pas de pratiquer aussi le recevoir pour ne pas vous épuiser à trop donner : le bon flux durera longtemps.',
      strength: 'Une diligence qui nourrit les personnes et le travail, et une constance à porter ses fruits',
      growth: 'Autant que vous donnez, pratiquez aussi le recevoir. Choisissez aujourd’hui une personne qui pourrait vous aider et tendez la main.',
      workStyle: 'Éducation, formation, agriculture, alimentation, artisanat : ce qui pousse avec le temps vous va bien. Vous brillez surtout à former les plus jeunes.',
      advice: 'Choisissez aujourd’hui une personne qui pourrait vous aider et tendez la main.',
      tips: [
        'Adressez aujourd’hui poliment une demande d’aide à une personne',
        'Notez en une ligne l’avancement de ce que vous faites avec constance',
        'Prenez un repas qui vous nourrit avec soin',
      ],
    },
    metal_strong: {
      reading:
        'Une énergie ferme comme l’acier : lignes droites, décisions rapides. Le bien et le mal vous sont clairs, et vous tenez le centre dans les moments difficiles. Là où il faut trancher vous ne différez pas : vous tracez la ligne comme une lame, et les autres s’appuient sur vous. Mais de même que la lame compte par sa direction, peser encore une fois la situation de l’autre avant de l’aiguiser vous rend parfait.',
      strength: 'Des principes inébranlables et une décision rapide',
      growth: 'La lame compte par sa direction. Avant de conclure, pesez encore une fois la situation de l’autre.',
      workStyle: 'Droit, comptabilité, qualité, technique : les domaines où la précision est vitale. Vous gagnez la confiance comme responsable qui garde les principes.',
      advice: 'Aujourd’hui, choisissez une seule chose à trancher et n’usez la lame que là.',
      tips: [
        'Avant de décider, écrivez une ligne du point de vue de l’autre',
        'Ce qui ne se répare pas, lâchez-le sans regret et avancez',
        'Une phrase tranchante, redites-la une fois plus doucement',
      ],
    },
    metal_soft: {
      reading:
        'Une énergie ferme et finement brillante comme un joyau. Votre œil est exigeant et votre sens esthétique remarquable ; plutôt que d’agir vite, vous guettez le moment. Le goût raffiné et les manières soignées laissent une impression de dignité. Mais attendre le moment parfait peut le laisser passer : quand vous êtes prêt à environ 80 %, montrez-le au monde avec courage.',
      strength: 'Un grand sens esthétique et une prudence digne',
      growth: 'Attendre le moment parfait peut le laisser passer. Montrez-le une fois quand il est prêt à 80 %.',
      workStyle: 'Design, marque, édition, contrôle qualité : ce qui demande à la fois sens et exigence. Vous brillez surtout à peaufiner une œuvre.',
      advice: 'Montrez-le une fois quand il est prêt à 80 %.',
      tips: [
        'Terminez aujourd’hui à 80 % une chose remise à plus tard',
        'Quand vous choisissez aujourd’hui, choisissez « assez bon » plutôt que « parfait »',
        'Vérifiez vos critères une fois avec le cœur, pas seulement avec l’œil',
      ],
    },
    water_strong: {
      reading:
        'Une énergie large et profonde comme l’océan. Vous accueillez beaucoup, et même si peu paraît au-dehors, la sagesse s’accumule loin dedans. Même dans les situations difficiles vous n’êtes pas emporté par l’émotion : vous voyez le grand courant. Mais quand la pensée s’enfonce aussi profond que l’eau, il est dur d’en ressortir, alors les bonnes idées qui montent, dites-les à voix haute, sans faute.',
      strength: 'Une sagesse qui accueille largement et une intuition profonde',
      growth: 'La pensée a besoin de parole pour briller. Aujourd’hui, dites à voix haute une bonne idée à quelqu’un.',
      workStyle: 'Recherche, planification, accompagnement, stratégie : le travail qui pense loin et fixe le cap. Vous êtes le centre où se dessine la vue d’ensemble.',
      advice: 'Aujourd’hui, dites à voix haute une bonne idée.',
      tips: [
        'Transmettez aujourd’hui une idée à une personne, parlée ou écrite',
        'Laissez refroidir un problème difficile toute une nuit et regardez-le encore',
        'Prenez ne serait-ce que 10 minutes de calme à ne rien faire, à trier vos pensées',
      ],
    },
    water_soft: {
      reading:
        'Une énergie souple et d’une grande sensibilité comme une source claire. Vous lisez l’ambiance et le grain du cœur d’autrui, et ce que vous gardez au cœur vous le conservez longtemps. Mémoire et empathie fines, on se confie volontiers à vous. Mais garder longtemps le passé alourdit le cœur : comme l’eau qui coule, lâchez une chose aujourd’hui.',
      strength: 'Une sensibilité profonde et une mémoire du cœur qui conserve longtemps',
      growth: 'Comme l’eau qui coule, laissez aujourd’hui s’écouler une chose du passé.',
      workStyle: 'Écriture, archives, soin, art, accompagnement : les métiers du cœur et de la mémoire. Vous brillez là où l’observation fine est nécessaire.',
      advice: 'Aujourd’hui, laissez s’écouler une chose du passé.',
      tips: [
        'Le soir, écrivez une vieille pensée sur papier et posez-la',
        'Dites à voix haute une bonne chose qui est arrivée aujourd’hui',
        'Buvez lentement un verre d’eau et laissez le cœur s’apaiser',
      ],
    },
  },
  fortunes: {
    wood: {
      wealth: 'Comme des graines qui poussent pas à pas, l’effort constant revient cette année en revenus visibles. Plus qu’un coup rapide, l’étude, les certificats et l’expérience pratique au long cours remplissent le grenier.',
      wealthTip: 'Même peu, épargnez régulièrement chaque mois, et ne lésinez pas sur l’argent de l’apprentissage.',
      love: 'La constance de s’approcher pas à pas cultive le lien. Maladroit avec les mots, votre fidélité à rester à votre place est la plus grande sécurité de l’autre.',
      loveTip: 'Montrez de temps en temps votre affection par une petite promesse plutôt que par des mots.',
      social: 'Une attitude droite et des actes avant les mots réunissent la confiance, et des collègues solides arrivent avec le temps. Une personne connue depuis longtemps peut vous relayer une précieuse occasion cette année.',
      socialTip: 'Tenir parole suffit à approfondir tout seul vos liens cette année.',
    },
    fire: {
      wealth: 'Quand une occasion apparaît et que vous bougez avec audace, la récolte grossit cette année. Mais comme le feu monte, la dépense saute aussi : il faut la sagesse de lier aussitôt une partie de ce que vous gagnez.',
      wealthTip: 'Une grosse dépense, laissez-la reposer une nuit ; et épargnez d’abord 20 % de vos revenus.',
      love: 'Plus vous exprimez, plus les cœurs se rapprochent cette année. Les émotions sincères sont votre charme, mais une parole prononcée sous la colère gagne en profondeur si on la retarde d’un instant.',
      loveTip: 'Dites aujourd’hui « merci » à voix haute, une fois.',
      social: 'Une énergie lumineuse attire les gens et vous rend naturellement le centre. Simplement, ne vous épuisez pas à rester devant : asseyez-vous parfois au calme pour écouter.',
      socialTip: 'Là où les gens se réunissent, écoutez jusqu’au bout l’histoire d’une personne.',
    },
    earth: {
      wealth: 'L’épargne régulière et la diligence sont votre socle cette année. Les actifs que l’on garde longtemps — immobilier, pensions, un travail solide — montrent leur force : penchez vers la stabilité plutôt que de vous presser.',
      wealthTip: 'Réduisez les dépenses impulsives et alimentez régulièrement, même d’un petit montant, des actifs durables.',
      love: 'Une attitude confortable et chaleureuse crée des liens qui durent. Plus qu’une fête éclatante, la tendresse qui reste en silence près de l’autre fait fondre le cœur.',
      loveTip: 'Aujourd’hui, montrez par des mots ou des actes « je reste à tes côtés ».',
      social: 'Vous êtes le gardien fiable sur lequel l’entourage s’appuie. On se sent rassuré avec vous, mais nul besoin de porter toutes les demandes.',
      socialTip: 'Plutôt que d’accepter tout, promettez clairement ce que vous pouvez vraiment.',
    },
    metal: {
      wealth: 'Une décision ferme bouche les fuites et remplit le grenier cette année. Vérifier les dépenses, ranger les contrats, couper les abonnements inutiles : coupez ce qui sort sans raison et la récolte grandit.',
      wealthTip: 'Vérifiez cette semaine vos charges fixes et choisissez une ligne à réduire.',
      love: 'Un mot sincère éclaircit les deux cœurs. Exprimez clairement au lieu de laisser dans le flou : la relation s’approfondit nettement.',
      loveTip: 'Ce qui vous pèse, ne tournez pas autour : dites-le aujourd’hui sincèrement.',
      social: 'Principes et décision vous gagnent le respect. Mais si la ligne est trop tranchante, les gens s’éloignent : ajoutez un compliment et c’est parfait.',
      socialTip: 'Offrez aujourd’hui un merci sans compter à une personne.',
    },
    water: {
      wealth: 'Comme l’eau qui coule, des idées souples ouvrent de nouvelles sources de revenus. Vous avez le don de pêcher l’utile dans l’information qui file : un petit extra vaut la peine d’être cultivé.',
      wealthTip: 'Notez aujourd’hui une idée et faites-la valider par une personne.',
      love: 'L’empathie profonde et l’écoute ouvrent les cœurs. Sans beaucoup parler vous comprenez le cœur de l’autre, aussi la confiance s’accumule-t-elle.',
      loveTip: 'Écoutez jusqu’au bout et dites une fois « je vois ».',
      social: 'Votre large capacité d’accueil s’entend avec des gens très différents. Mais cacher trop ce que vous pensez attire des malentendus : ouvrez-vous sincèrement sur une chose.',
      socialTip: 'Aujourd’hui, confiez sincèrement une pensée du cœur à une personne de confiance.',
    },
  },
  measureRead: {
    faceRatio: [
      'Proche d’un visage rond et large. L’énergie Eau et Terre est vive : chaleureux et prompt à s’intégrer partout.',
      'Un ovale équilibré, de largeur et de longueur égales. Les éléments ne penchent pas d’un côté : vous vous adaptez en douceur à tout cadre.',
      'Proche d’un visage allongé. L’énergie Bois est vive : pensée profonde et force de creuser longtemps une seule chose.',
    ],
    eyeGap: [
      'L’espace entre les sourcils est étroit : forte concentration. Un visage d’élan qui pousse vite ce qu’il veut.',
      'L’espace entre les sourcils est égal : bel équilibre entre penser et agir. Vous gagnez aussi facilement la confiance.',
      'L’espace entre les sourcils est large : esprit détendu et grande capacité d’accueil. Vous tardez juste un peu à commencer.',
    ],
    eyeTilt: [
      'Les yeux retombent doucement : doux et profondément attentionné. On se sent à l’aise près de vous.',
      'Les yeux sont quasi horizontaux : impression sereine et équilibrée. Peu de sautes d’humeur : on vous fait confiance partout.',
      'Les yeux remontent : net et rapide à décider. Quand un but apparaît, votre énergie s’éveille fortement.',
    ],
    nose: [
      'Nez plutôt court : énergie légère et souple. Né de l’élément Feu, vous avez des réflexes vifs et un bon contact.',
      'Longueur de nez égale : équilibre entre volonté et sens du réel. Un visage stable qui mène à bien ce qu’il assume.',
      'Nez plutôt long : l’énergie Bois est vive, pensée profonde et forte ténacité dans un domaine.',
    ],
    jaw: [
      'L’angle de la mâchoire est fin : bonne décision et élan. Né de l’élément Métal, vos principes sont clairs.',
      'La mâchoire est bien posée : équilibre entre fermeté et douceur. Vous vous adaptez sans peine à tout environnement.',
      'La mâchoire est ronde et large : énergie Terre forte. Grande capacité d’accueil et patience : un visage sur lequel on s’appuie.',
    ],
  },
}
