import type { GuideEditorialContent } from '../types'

export const guideEditorialPt: GuideEditorialContent = {
  nav: {
    backHome: '← Início',
    pageTitle: 'Guia de saju e fortuna',
  },
  hero: {
    title: 'Guia de saju e fortuna',
    intro:
      'O saju oriental e a fortuna de hoje do Destiny & Tarot seguem o método tradicional de ler o ano, o mês, o dia e a hora de nascimento como oito caracteres. Esta página é para quem acha estranhos os termos da tela de resultados: ela percorre passo a passo desde o que é o saju até como aproveitar a fortuna de hoje. Não existe uma única forma correta de interpretar um resultado, mas conhecer os conceitos básicos permite ler muito mais nele.',
  },
  toc: {
    heading: 'Índice',
    ariaLabel: 'Índice',
    items: [
      { href: '#what-is-saju', label: 'O que é o saju?' },
      { href: '#stems-branches', label: 'Troncos celestes e ramos terrestres: a estrutura dos oito caracteres' },
      { href: '#five-elements', label: 'Yin-yang e os cinco elementos em equilíbrio' },
      { href: '#read-result', label: 'A ordem para ler um resultado de saju' },
      { href: '#daily-fortune', label: 'Como usar a fortuna de hoje' },
      { href: '#compatibility', label: 'Como ler um resultado de compatibilidade' },
      { href: '#input-tips', label: 'Dicas de preenchimento para resultados precisos' },
      { href: '#misconceptions', label: 'Mal-entendidos comuns' },
    ],
  },
  pillars: [
    {
      name: 'Pilar do ano',
      meaning: 'Influência dos antepassados, primeira infância',
      body: 'A energia do ano em que você nasceu; simboliza o ambiente da sua casa e o entorno dos primeiros anos.',
    },
    {
      name: 'Pilar do mês',
      meaning: 'Influência dos pais, vida social',
      body: 'A energia do mês em que você nasceu; simboliza seu papel e suas relações na sociedade a partir da juventude.',
    },
    {
      name: 'Pilar do dia',
      meaning: 'Seu próprio destino, o mais importante',
      body: 'A energia do dia em que você nasceu; no saju, é a posição que representa você de forma mais direta.',
    },
    {
      name: 'Pilar da hora',
      meaning: 'Influência dos filhos, velhice',
      body: 'A energia da hora em que você nasceu; simboliza o curso da segunda metade da vida e sua relação com a geração seguinte, como filhos e discípulos.',
    },
  ],
  fiveElements: {
    caption: 'Temperamento e símbolos de cada um dos cinco elementos',
    headers: ['Elemento', 'Temperamento', 'Cor', 'Números', 'Direção'],
    rows: [
      { name: 'Madeira', nature: 'Crescimento, criação, paciência', color: 'Verde, azul', numbers: '3, 8', direction: 'Leste' },
      { name: 'Fogo', nature: 'Paixão, arte, energia', color: 'Vermelho, roxo', numbers: '2, 7', direction: 'Sul' },
      { name: 'Terra', nature: 'Estabilidade, confiança, mediação', color: 'Amarelo, marrom', numbers: '5, 10', direction: 'Centro' },
      { name: 'Metal', nature: 'Decisão, senso de justiça, dignidade', color: 'Branco, dourado', numbers: '4, 9', direction: 'Oeste' },
      { name: 'Água', nature: 'Sabedoria, emoção, comunicação, adaptabilidade', color: 'Preto, azul', numbers: '1, 6', direction: 'Norte' },
    ],
  },
  chapters: {
    whatIsSaju: {
      heading: '1. O que é o saju?',
      paragraphs: [
        'O saju é um sistema tradicional oriental de interpretação que escreve o ano, o mês, o dia e a hora do nascimento de uma pessoa com dois caracteres cada, formando oito caracteres. Os quatro pilares dão o nome saju (四柱), os oito caracteres dão o nome palja (八字), e os dois juntos são chamados saju-palja.',
        'Cada pilar é formado por um tronco celeste, que representa a energia do céu, e um ramo terrestre, que representa a energia da terra. Mesmo pessoas nascidas no mesmo ano diferem no mês, no dia e na hora, então seus oito caracteres mudam — por isso o saju se apresenta de forma diferente em cada pessoa.',
        'O Destiny & Tarot mostra esses quatro pilares como estão na tela de resultados. Se você não sabe a hora de nascimento e seleciona “Desconhecida (cálculo sem o pilar da hora)”, o pilar da hora é retirado e a leitura usa três pilares.',
      ],
    },
    stemsBranches: {
      heading: '2. Troncos celestes e ramos terrestres, a estrutura dos oito caracteres',
      paragraphs: [
        'Há dez troncos celestes: 甲 (gap), 乙 (eul), 丙 (byeong), 丁 (jeong), 戊 (mu), 己 (gi), 庚 (gyeong), 辛 (sin), 壬 (im) e 癸 (gye). Eles se emparelham dois a dois e são distribuídos entre as cinco energias de madeira, fogo, terra, metal e água; 甲, 丙, 戊, 庚 e 壬 são yang, enquanto 乙, 丁, 己, 辛 e 癸 são yin.',
        'Há doze ramos terrestres: 子 (ja), 丑 (chuk), 寅 (in), 卯 (myo), 辰 (jin), 巳 (sa), 午 (o), 未 (mi), 申 (sin), 酉 (yu), 戌 (sul) e 亥 (hae). São os caracteres que quase todos conhecem como os doze animais do zodíaco, e cada um carrega uma estação, um horário e uma qualidade dos cinco elementos.',
        'Troncos e ramos se emparelham em turnos e formam 60 combinações, conhecidas como ciclo sexagenário. É por causa desse ciclo que, no saju, os anos são contados como se voltassem a cada 60 anos.',
        'A hora de nascimento é dividida em períodos de duas horas chamados sizin (時辰). São doze, da hora do rato (23h–1h) e do boi (1h–3h) à hora do tigre (3h–5h) e assim por diante, e a seleção de hora do Destiny & Tarot usa esses mesmos períodos. Se você não sabe a hora exata, é melhor escolher “Desconhecida” do que adivinhar.',
      ],
    },
    fiveElements: {
      heading: '3. Yin-yang e os cinco elementos em equilíbrio',
      paragraphs: [
        'Yin e yang são duas qualidades opostas mas sempre juntas, como a noite e o dia ou a lua e o sol. No saju, um estado que não pende para nenhum lado é considerado equilíbrio; quando um lado é forte, interpreta-se que esse temperamento aparece com clareza na atitude diante da vida.',
        'Os cinco elementos são madeira, fogo, terra, metal e água. A relação que nutre chama-se saeng (相生): a madeira alimenta o fogo, o fogo a terra, a terra o metal, o metal a água e a água de novo a madeira. A relação oposta, que pressiona e mantém o equilíbrio, chama-se geuk (相剋): a madeira controla a terra, a terra a água, a água o fogo, o fogo o metal e o metal a madeira.',
        'No resultado de saju, o Destiny & Tarot mostra a distribuição dos cinco elementos dos oito caracteres em barras, aponta o mais forte como “elemento principal” e explica seus símbolos. As cores, números, direções e temperamentos tradicionalmente ligados a cada elemento são os seguintes.',
      ],
      note: 'Cores, números e direções são símbolos tradicionais. Basta tomá-los como uma referência leve no dia a dia.',
    },
    readResult: {
      heading: '4. A ordem para ler um resultado de saju',
      intro: 'Se a tela de resultados parecer longa, leia na ordem abaixo.',
      steps: [
        {
          title: 'Confira primeiro os quatro pilares',
          body: 'Veja quais troncos celestes e ramos terrestres ocupam os pilares de ano, mês, dia e hora. O pilar do dia representa você de forma mais direta, então comece por ele.',
        },
        {
          title: 'Observe a distribuição dos cinco elementos',
          body: 'Verifique se as cinco energias estão equilibradas e quais são incomumente abundantes ou quase ausentes. A inclinação em si não é boa nem ruim.',
        },
        {
          title: 'Leia os símbolos do elemento principal',
          body: 'Confira o temperamento, a cor, o número e a direção do elemento mais forte. Isso ajuda a entender seus pontos fortes e para onde sua energia se dirige.',
        },
        {
          title: 'Leia com calma a interpretação que segue',
          body: 'As seções de personalidade, dinheiro, carreira e amor são leituras construídas combinando os pilares e os cinco elementos. Em vez de tomar as expressões categóricas ao pé da letra, repare nas palavras-chave que se repetem.',
        },
        {
          title: 'Anote e volte a ler depois',
          body: 'Ler em ligação com uma preocupação atual torna tudo muito mais concreto. Ao reler o mesmo resultado mais tarde, algumas partes parecerão diferentes.',
        },
      ],
    },
    dailyFortune: {
      heading: '5. Como usar a fortuna de hoje',
      paragraphs: [
        'A fortuna de hoje divide o fluxo do dia em seis áreas a partir da sua data de nascimento. A geral cobre o clima do dia inteiro, a do dinheiro as decisões sobre gastos, a da carreira o trabalho e os resultados, a do amor as relações próximas, a social a comunicação entre as pessoas e a da saúde o estado do corpo e da mente.',
        'A cor e o número da sorte exibidos ao lado são elementos para observar levemente ao começar o dia. O importante é a frase mais do que a pontuação em si. Se a fortuna do dinheiro vier baixa, por exemplo, procure uma frase que você possa colocar em prática, como “hoje, adie os gastos grandes e faça primeiro o que precisa ser verificado”.',
        'Se você anotar a fortuna de alguns dias, verá padrões sobre quais dias e em quais áreas você sente mais dificuldade. A fortuna é mais útil quando usada como um pequeno hábito para organizar o dia do que como previsão.',
      ],
    },
    compatibility: {
      heading: '6. Como ler um resultado de compatibilidade',
      paragraphs: [
        'A compatibilidade coloca juntas as datas de nascimento de duas pessoas e observa suas tendências e o fluxo da relação. O resultado mostra uma pontuação geral junto com a compatibilidade de afeto, vínculo e confiança separadamente.',
        'A pontuação é apenas um resumo. Para ajudar de verdade, leia também a análise do fluxo da relação, a compatibilidade de personalidade, os pontos fortes e cuidados e a direção e os conselhos para o futuro. Tome uma área com pontuação baixa como uma lista do que vocês dois podem observar.',
        'A compatibilidade é melhor usada como material para entender as diferenças e iniciar uma conversa do que como ferramenta para julgar a outra pessoa.',
      ],
    },
    inputTips: {
      heading: '7. Dicas de preenchimento para resultados precisos',
      tips: [
        'Informe a data de nascimento conforme o aniversário real e cuidado para não trocar solar e lunar. A escolha do calendário é considerada no cálculo.',
        'A hora de nascimento é escolhida entre os períodos de duas horas. Se não souber a hora exata, selecione “Desconhecida (cálculo sem o pilar da hora)”.',
        'O nome não é usado diretamente no resultado, mas serve para distinguir os perfis. Salvar juntos os perfis de familiares ou do seu par é prático.',
        'Você pode salvar vários perfis, e as informações do perfil selecionado são usadas como estão em cada análise. Confira o nome para não confundir com o resultado de outra pessoa.',
        'Os perfis salvos ficam no armazenamento do navegador deste dispositivo. Se trocar de dispositivo ou apagar o armazenamento, será preciso informá-los de novo.',
      ],
    },
    misconceptions: {
      heading: '8. Mal-entendidos comuns',
      items: [
        {
          question: 'Pessoas com o mesmo saju têm a mesma vida?',
          answer:
            'Não. O saju é apenas uma estrutura que organiza a energia do momento do nascimento, e a vida real varia com a família, o ambiente, as escolhas e o esforço. O melhor é entendê-lo como compartilhar um ponto de partida de tendências parecidas.',
        },
        {
          question: 'Ter uma energia ruim no saju significa algo ruim?',
          answer:
            'A inclinação dos cinco elementos é uma característica, não algo bom ou ruim. Uma energia forte pode ser usada como força, e uma fraca pode ser completada com apoio de quem está por perto e com hábitos. Não tome as expressões de um resultado como veredito.',
        },
        {
          question: 'A fortuna decide o futuro?',
          answer:
            'Não. A fortuna e o tarô são materiais de referência que ajudam a olhar o estado atual de outro ângulo. Para decisões em que o resultado importa, como questões médicas, jurídicas ou de investimento, coloque primeiro a verificação dos fatos e o conselho de profissionais.',
        },
      ],
    },
  },
  related: {
    heading: 'Para ler depois',
    items: [
      { href: '/tarot-guide', title: 'Guia de iniciação ao tarô', description: 'Os 22 Arcanos Maiores e como ler uma tiragem de três cartas' },
      { href: '/', title: 'Voltar ao início', description: 'Saju, fortuna, tarô, compatibilidade e MBTI em um só olhar' },
      { href: '/announcements', title: 'Avisos', description: 'Novidades do serviço' },
      { href: '/support', title: 'Apoio e contato', description: 'Falar com o operador' },
      { href: '/privacy', title: 'Política de privacidade', description: 'Como as informações informadas são tratadas' },
      { href: '/terms', title: 'Termos de uso', description: 'Os compromissos de uso do serviço' },
    ],
  },
  footerNote:
    'O conteúdo desta página é material de referência para apresentar os conceitos básicos da disciplina tradicional do saju, e os resultados de fortuna não garantem o futuro.',
}
