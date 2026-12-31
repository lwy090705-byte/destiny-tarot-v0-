import type { FaceRichCopy } from './types'

/** 🌟 Relatório de leitura facial — textos ampliados rich (Português) */
export const richPt: FaceRichCopy = {
  result: {
    samReadTitle: 'Fluxo de juventude · maturidade · anos tardios',
    fortuneTipLabel: 'Ponto de aproveitamento',
    strengthLabel: 'Força',
    growthLabel: 'A refinar',
    workStyleLabel: 'Papéis · estilo de trabalho afins',
    adviceTitle: 'Conselho e 3 dicas práticas',
  },
  samjeongRead: {
    upper:
      'Sua zona superior — testa às sobrancelhas — é a parte mais larga do rosto. Símbolo da sorte precoce, revela mente ágil e curiosidade viva: você aprende e assume o novo antes dos outros. O apoio dos mais velhos chega fácil e você traça seu caminho cedo. Mas uma mente que corre à frente cansa corpo e alma: na meia-idade, vale reduzir o ritmo e acumular experiência com calma.',
    middle:
      'Sua zona média — sobrancelhas à ponta do nariz — é a mais longa e firme. Núcleo da sorte da maturidade, dá impulso e execução que transformam planos em realidade. Os grandes resultados nascem nos anos em que gente e trabalho mais circulam. Este rosto devolve na maturidade o que aprendeu cedo, por isso aprofundar um só caminho firma mais os anos seguintes do que expandir demais.',
    lower:
      'Sua zona inferior — ponta do nariz ao queixo — é a mais desenvolvida. Sinal da sorte tardia, faz experiência e confiança endurecerem com a idade, e você mantém força para segurar seu lugar ou cumprir um propósito mesmo tarde. Jovem, parece um passo mais lento, mas persistência e dedicação acabam construindo seu lugar. Um queixo firme traz também a ventura de acolher família e mais jovens: escolha a estrada longa sem pressa.',
    balanced:
      'Suas zonas superior, média e inferior ficam perto da proporção áurea. O aprendizado inicial, a ação madura e os frutos tardios ligam-se num só fluxo, sem pender para uma fase. Sua sorte não é brilho súbito, mas profundidade crescente com os anos. Faça com empenho o que cada fase oferece e o equilíbrio de toda a sua vida fica mais sólido.',
  },
  subtypes: {
    wood_strong: {
      reading:
        'Uma energia reta e firme como a de um pinheiro repousa em seu rosto. Uma vez fixado o propósito, você o leva até o fim mesmo devagar, e é lido como um pilar que segura o centro quando tudo balança ao redor. Constrói confiança com atos mais que palavras, e o senso de responsabilidade reúne pessoas. Mas se a teimosia parecer forte demais o caminho comum estreita — acrescente uma colher de flexibilidade e o crescimento acelera.',
      strength: 'Responsabilidade inabalável e persistência para aprofundar um só caminho',
      growth: 'Diante de outra opinião, ouvir até o fim antes de responder leva você muito mais longe.',
      workStyle: 'Você é forte no eixo de projetos longos ou onde se definem princípios. Papéis que constroem especialidade no seu campo combinam bem.',
      advice: 'Hoje, leve uma coisa que está empurrando até um resultado visível.',
      tips: [
        'Escolha a tarefa mais importante do dia e escreva a meta de conclusão numa linha',
        'Quando as opiniões divergirem, ouça a razão do outro até o fim antes de responder',
        'Solte a teimosia rígida com 30 minutos de caminhada',
      ],
    },
    wood_soft: {
      reading:
        'Em você cresce uma energia suave que se dobra como um salgueiro. Você se adapta rápido ao novo e lê com finura especial a fibra do coração alheio. Mais que bater de frente, tem a sabedoria de manter sua cor seguindo o fluxo. Mas com vento forte você não sabe para onde inclinar — fixe um critério firme em algum canto do coração e ficará de pé.',
      strength: 'Adaptabilidade sem medo da mudança e empatia delicada',
      growth: 'Dobrar-se também pede raízes. O que quiser recusar, diga suave mas claro.',
      workStyle: 'Você brilha onde conecta pessoas: planejamento, comunicação, coordenação. Ambientes que mudam muito até divertem você.',
      advice: 'Hoje, diga suave mas claramente uma coisa que quer recusar.',
      tips: [
        'Escolha uma coisa para recusar hoje e diga-a curta e clara',
        'Para o que começar, marque um dia de revisão daqui a uma semana',
        'Em vez de fingir que está bem, diga uma vez com sinceridade “agora está um pouco difícil”',
      ],
    },
    fire_strong: {
      reading:
        'Uma energia luminosa como o sol brilha no seu rosto. Emoções e pensamentos aparecem tal qual, e num grupo você vira o centro naturalmente. Sua força de começar é fora do comum: abre primeiro o novo e atrai gente com o impulso. Mas quando a chama transborda cansa quem está ao lado, então o hábito de pausar um instante antes de falar vira sua grande arma.',
      strength: 'Paixão que move pessoas e expressão que brilha à frente',
      growth: 'Chama transbordando cansa os outros. Pause um instante antes de falar e alongue um pouco a escuta.',
      workStyle: 'Papéis que abrem o palco — apresentar, vender, liderar — combinam bem. À frente de vários, sua capacidade se multiplica.',
      advice: 'Hoje, deixe seu tempo de escuta igual ao de fala.',
      tips: [
        'Conte três tempos antes de falar e ouça até o fim',
        'Dê hoje uma palavra de agradecimento ou elogio sem economizar',
        'Trabalho quente pela manhã; grandes decisões depois de dormir uma noite',
      ],
    },
    fire_soft: {
      reading:
        'Uma energia tênue como uma vela aquece quem está perto. Você percebe rápido e lê o clima: ao lado de alguém sofrendo, o ar muda. Sua intuição é clara e você capta pequenos sentimentos que outros deixam passar. Mas acender a lâmpada dos outros costuma queimar primeiro o seu próprio óleo, então faça tempo de propósito para descansar.',
      strength: 'Calor que derrete o clima e intuição delicada',
      growth: 'Não deixe seu óleo secar iluminando os outros: descanse plenamente para si uma vez ao dia.',
      workStyle: 'Você brilha em trabalhos que lidam com corações: aconselhamento, educação, cuidado, planejamento sensível. Também combina animar uma equipe pequena.',
      advice: 'Hoje, descanse plenamente só meia hora para você.',
      tips: [
        'Passe hoje 30 minutos com as notificações desligadas, em descanso total',
        'Expresse gratidão ou um pequeno pesar a uma pessoa, mesmo breve',
        'Escreva os pensamentos da noite e deixe para o você de amanhã',
      ],
    },
    earth_strong: {
      reading:
        'Uma energia pesada e enraizada como uma grande montanha segura seu lugar. Você não vacila fácil, leva até o fim o que assume e acolhe pessoas com amplitude. Ao seu lado a gente se sente segura sem saber por quê: lembram de você pela confiança mais que pelas palavras. Mas querer acolher todos costuma esvaziar a sua parte, então cuide primeiro do que você quer.',
      strength: 'Acolhimento que cria confiança funda e responsabilidade mantida até o fim',
      growth: 'Acolher todos deixa sua parte vazia. Hoje, escreva primeiro o que você quer.',
      workStyle: 'Gestão, operação e ganhar a confiança do cliente — firmar a base — combinam bem. Você é o protagonista dos lugares que precisam ser mantidos por muito tempo.',
      advice: 'Hoje, escreva primeiro uma linha sobre o que você quer.',
      tips: [
        'Anote hoje num recado uma coisa que você quer',
        'Diga primeiro “me ajude, por favor” pelo menos uma vez',
        'Defina o alcance do que assume e diga claramente “até aqui”',
      ],
    },
    earth_soft: {
      reading:
        'Uma energia suave como um campo bem cuidado faz crescer quem está perto. O que você acumula em silêncio volta como fruto com o tempo. Perto de você as pessoas crescem no próprio ritmo sem pressa. Só não deixe de praticar também o receber, para não cansar de tanto dar: assim o bom fluxo dura muito.',
      strength: 'Dedicação que cria pessoas e trabalho, e constância para dar fruto',
      growth: 'Tanto quanto dá, pratique também receber. Escolha hoje uma pessoa que possa ajudar e estenda a mão.',
      workStyle: 'Educação, formação, agricultura, alimentação, ofícios — o que cresce com tempo combina bem. Você brilha sobretudo ao formar os mais jovens.',
      advice: 'Escolha hoje uma pessoa que possa ajudar e estenda a mão.',
      tips: [
        'Faça hoje um pedido de ajuda com cortesia a uma pessoa',
        'Anote numa linha o avanço do que vem fazendo com constância',
        'Faça uma refeição que nutra você com carinho',
      ],
    },
    metal_strong: {
      reading:
        'Uma energia firme como o aço: linhas retas e decisões rápidas. Certo e errado ficam claros para você, e você segura o centro nos momentos difíceis. Onde é preciso decidir você não adia: traça a linha como uma lâmina, e os outros se apoiam em você. Mas assim como a lâmina importa pela direção, pesar mais uma vez a situação do outro antes de afiá-la completa você.',
      strength: 'Princípios inabaláveis e decisão rápida',
      growth: 'A lâmina importa pela direção. Antes de concluir, pese mais uma vez a situação do outro.',
      workStyle: 'Direito, contabilidade, qualidade, técnica — campos onde a precisão é vida. Como gestor que guarda princípios, você ganha confiança.',
      advice: 'Hoje, escolha só uma coisa a cortar e use a lâmina nela.',
      tips: [
        'Antes de decidir, escreva uma linha do ponto de vista do outro',
        'O que não tem conserto, solte sem saudade e siga',
        'Uma frase afiada, diga-a uma vez de forma mais suave',
      ],
    },
    metal_soft: {
      reading:
        'Uma energia firme e de fino brilho como uma joia. Seu olho é exigente e seu senso estético notável; mais que agir com pressa, você espera o momento. Gosto refinado e maneiras cuidadas deixam impressão de dignidade. Mas esperar o momento perfeito pode deixá-lo passar: quando estiver cerca de 80% pronto, mostre ao mundo com coragem.',
      strength: 'Alto senso estético e prudência digna',
      growth: 'Esperar o momento perfeito pode deixá-lo passar. Mostre uma vez quando estiver uns 80% pronto.',
      workStyle: 'Design, marca, edição, controle de qualidade — o que precisa de senso e critério ao mesmo tempo. Você brilha sobretudo ao polir uma obra.',
      advice: 'Mostre uma vez quando estiver uns 80% pronto.',
      tips: [
        'Termine hoje em 80% uma coisa que vinha adiando',
        'Ao escolher hoje, use o critério “bom o bastante” em vez de “perfeito”',
        'Revise seus critérios uma vez com o coração, não só com o olho',
      ],
    },
    water_strong: {
      reading:
        'Uma energia ampla e profunda como o oceano. Você recebe muito e, mesmo que pouco apareça fora, a sabedoria se acumula fundo dentro. Nem em situações difíceis se deixa levar pela emoção: você vê a corrente grande. Mas quando o pensamento afunda tanto quanto a água fica duro sair, então as boas ideias que surgirem, diga-as em voz alta, sem falta.',
      strength: 'Sabedoria que recebe com amplitude e visão profunda',
      growth: 'O pensamento precisa de palavra para brilhar. Hoje, diga em voz alta uma boa ideia a alguém.',
      workStyle: 'Pesquisa, planejamento, aconselhamento, estratégia — trabalho que pensa fundo e define rumo. Você é o centro onde se desenha o quadro geral.',
      advice: 'Hoje, diga em voz alta uma boa ideia.',
      tips: [
        'Passe hoje uma ideia a uma pessoa, falada ou escrita',
        'Deixe um problema difícil esfriar a noite toda e olhe de novo',
        'Tenha mesmo 10 minutos de calma sem nada a fazer, organizando pensamentos',
      ],
    },
    water_soft: {
      reading:
        'Uma energia flexível e de sensibilidade funda como uma fonte clara. Você lê bem o clima e a fibra do coração alheio, e o que guarda no coração conserva por muito tempo. Com boa memória e empatia, as pessoas se abrem com você. Mas segurar muito o passado pesa o coração: como água que corre, solte uma coisa hoje.',
      strength: 'Sensibilidade profunda e memória do coração que conserva por muito tempo',
      growth: 'Como água que corre, deixe hoje fluir uma coisa do passado.',
      workStyle: 'Escrita, registro, cuidado, arte, aconselhamento — trabalhos com coração e memória. Você brilha onde a observação fina é necessária.',
      advice: 'Hoje, deixe fluir uma coisa do passado.',
      tips: [
        'À noite, escreva um pensamento antigo no papel e pouse-o',
        'Diga em voz alta uma coisa boa que aconteceu hoje',
        'Beba devagar um copo de água e deixe o coração assentar',
      ],
    },
  },
  fortunes: {
    wood: {
      wealth: 'Como sementes que crescem passo a passo, o esforço constante volta este ano como renda visível. Mais que um golpe rápido, estudo, certificação e experiência prática de longo prazo enchem a despensa.',
      wealthTip: 'Mesmo pouco, poupe com regularidade todo mês e não economize no dinheiro para aprender.',
      love: 'A constância de se aproximar passo a passo cultiva o vínculo. Ainda que trapalhão com palavras, sua fidelidade de ficar no lugar é a maior segurança do outro.',
      loveTip: 'Mostre o carinho de vez em quando com uma pequena promessa mais que com palavras.',
      social: 'Atitude reta e atos antes das palavras reúnem confiança, e colegas firmes aparecem com o tempo. Alguém conhecido há muito tempo pode passar uma oportunidade preciosa este ano.',
      socialTip: 'Só cumprir o prometido já aprofunda sozinho seus laços este ano.',
    },
    fire: {
      wealth: 'Quando vê uma oportunidade e age com ousadia, a colheita cresce este ano. Mas como o fogo sobe, o gasto também salta, então é preciso a sabedoria de amarrar logo uma parte do que ganha.',
      wealthTip: 'Gasto grande, deixe repousar uma noite; e poupe primeiro 20% da renda.',
      love: 'Quanto mais expressa, mais os corações se aproximam este ano. Emoções sinceras são seu charme, mas a palavra dita com raiva ganha profundidade se adiada um instante.',
      loveTip: 'Diga hoje uma vez em voz alta “obrigado”.',
      social: 'Energia radiante reúne gente e faz você centro natural. Só não se canse de estar sempre à frente: às vezes sente-se no lugar calmo e escute.',
      socialTip: 'Onde as pessoas se reúnem, escute até o fim a história de uma pessoa.',
    },
    earth: {
      wealth: 'Poupança constante e dedicação são sua base este ano. Ativos guardados por muito tempo — imóveis, previdência, trabalho sólido — mostram sua força, então incline-se à estabilidade antes de apressar.',
      wealthTip: 'Reduza gastos por impulso e coloque, mesmo pouco, com constância em ativos duradouros.',
      love: 'Atitude confortável e calorosa cria vínculos que duram. Mais que eventos vistosos, a ternura que fica em silêncio ao lado derrete o coração.',
      loveTip: 'Hoje mostre com palavras ou atos “estou do seu lado”.',
      social: 'Você é o guardião confiável em quem o entorno se apoia. As pessoas se sentem seguras com você, mas não precisa carregar todos os pedidos.',
      socialTip: 'Em vez de aceitar tudo, prometa com clareza só o que de fato pode.',
    },
    metal: {
      wealth: 'Com decisão firme você tapa o dinheiro que vaza e enche a despensa este ano. Revisar gastos, organizar contratos, cortar assinaturas desnecessárias — corte o que sai sem razão e a colheita cresce.',
      wealthTip: 'Revise esta semana uma vez os gastos fixos e escolha um item para cortar.',
      love: 'Uma palavra sincera esclarece os dois corações. Expresse com clareza em vez de deixar vago: a relação se aprofunda de forma limpa.',
      loveTip: 'O que te incomoda, não fale por rodeios: diga hoje com sinceridade.',
      social: 'Princípios e decisão ganham respeito. Mas se a linha é cortante demais as pessoas se afastam: acrescente um elogio e fica perfeito.',
      socialTip: 'Hoje, dê a uma pessoa uma palavra de agradecimento sem economizar.',
    },
    water: {
      wealth: 'Como água que corre, ideias flexíveis abrem novas fontes de renda. Você tem o dom de pescar o útil em informação que flui, então um pequeno extra vale a pena cultivar.',
      wealthTip: 'Anote hoje uma ideia e faça uma pessoa validá-la com você.',
      love: 'Empatia profunda e escuta abrem corações. Sem falar muito você entende o coração alheio, então a confiança cresce com o tempo.',
      loveTip: 'Ouça até o fim e diga uma vez “entendi”.',
      social: 'Ampla capacidade de acolher se dá bem com gente muito diferente. Mas esconder demais o que sente traz mal-entendidos: abra-se sincero sobre uma coisa.',
      socialTip: 'Hoje, conte com sinceridade uma coisa do coração a uma pessoa de confiança.',
    },
  },
  measureRead: {
    faceRatio: [
      'Perto de um rosto redondo e largo. A energia de Água e Terra está viva: caloroso e rápido para se entrosar em qualquer lugar.',
      'Um oval equilibrado, de largura e comprimento parejos. Os elementos não pendem para um lado, então você se adapta suave a qualquer ambiente.',
      'Perto de um rosto comprido. A energia de Madeira está viva: pensamento profundo e força para aprofundar muito tempo uma coisa.',
    ],
    eyeGap: [
      'O espaço entre as sobrancelhas é estreito: alta concentração. Um rosto impulsor que empurra rápido o que quer.',
      'O espaço entre as sobrancelhas é parelho: bom equilíbrio entre pensar e agir. Também ganha confiança com facilidade.',
      'O espaço entre as sobrancelhas é amplo: mente folgada e grande acolhimento. Só demora um pouco para começar.',
    ],
    eyeTilt: [
      'Os olhos caem com suavidade: brando e de consideração profunda. As pessoas sentem conforto ao seu lado.',
      'Os olhos são quase horizontais: impressão serena e equilibrada. Poucas oscilações de humor inspiram confiança em qualquer lugar.',
      'Os olhos se inclinam para cima: resoluto e rápido na decisão. Quando surge um objetivo, a energia desperta forte.',
    ],
    nose: [
      'Nariz mais curto: energia leve e flexível. Nascido do elemento Fogo, tem reflexos rápidos e boa sociabilidade.',
      'Comprimento de nariz parelho: equilíbrio entre vontade e senso prático. Um rosto estável que dá conta do que assume.',
      'Nariz mais longo: a energia de Madeira está viva, com pensamento profundo e forte empenho num campo.',
    ],
    jaw: [
      'O ângulo da mandíbula é esguio: boa decisão e impulso. Nascido do elemento Metal, seus princípios são claros.',
      'A mandíbula é bem assentada: equilíbrio entre firmeza e suavidade. Adapta-se sem problema a qualquer ambiente.',
      'A mandíbula é redonda e larga: forte energia de Terra. Grande acolhimento e paciência: um rosto em que os outros se apoiam.',
    ],
  },
}
