import type { TarotGuideEditorialContent } from '../types'

export const tarotGuideEditorialPt: TarotGuideEditorialContent = {
  nav: {
    backHome: '← Início',
    pageTitle: 'Guia de iniciação ao tarô',
  },
  hero: {
    title: 'Guia de iniciação ao tarô',
    intro:
      'O tarô é uma ferramenta que permite olhar para a sua situação atual de outro ângulo por meio dos símbolos carregados pelas 78 cartas. Esta página explica como o baralho é composto, o que cada um dos 22 Arcanos Maiores diz e como ler melhor uma tiragem de três cartas no Destiny & Tarot. Se é a primeira vez que você espalha as cartas, ler na ordem tornará suas leituras muito mais fáceis.',
  },
  toc: {
    heading: 'Índice',
    ariaLabel: 'Índice',
    items: [
      { href: '#what-is-tarot', label: 'Como um baralho de tarô é composto?' },
      { href: '#major-arcana', label: 'Os símbolos dos 22 Arcanos Maiores' },
      { href: '#minor-arcana', label: 'Como ler os Arcanos Menores' },
      { href: '#three-card', label: 'A tiragem de três cartas passado–presente–futuro' },
      { href: '#good-questions', label: 'Como fazer uma boa pergunta' },
      { href: '#how-to-draw', label: 'Como tirar cartas no Destiny & Tarot' },
      { href: '#attitude', label: 'A atitude diante do tarô' },
    ],
  },
  majorArcana: [
    { number: 0, name: 'O Louco', keyword: 'Começos, liberdade, novas possibilidades' },
    { number: 1, name: 'O Mago', keyword: 'Vontade, criação, o poder de fazer' },
    { number: 2, name: 'A Sacerdotisa', keyword: 'Intuição, segredos, a voz interior' },
    { number: 3, name: 'A Imperatriz', keyword: 'Abundância, cuidado, fruto criativo' },
    { number: 4, name: 'O Imperador', keyword: 'Ordem, responsabilidade, uma base estável' },
    { number: 5, name: 'O Hierofante', keyword: 'Tradição, aprendizado, um conselheiro' },
    { number: 6, name: 'Os Enamorados', keyword: 'Escolha, relação, valores em comum' },
    { number: 7, name: 'O Carro', keyword: 'Avanço, vontade, controle rumo a uma meta' },
    { number: 8, name: 'A Força', keyword: 'Coragem, paciência, uma vitória suave' },
    { number: 9, name: 'O Eremita', keyword: 'Reflexão, distância, tempo a sós' },
    { number: 10, name: 'A Roda da Fortuna', keyword: 'Uma virada, fluxo, uma fase que se repete' },
    { number: 11, name: 'A Justiça', keyword: 'Equilíbrio, julgamento, responsabilidade e consequência' },
    { number: 12, name: 'O Enforcado', keyword: 'Pausa, outro ponto de vista, espera' },
    { number: 13, name: 'A Morte', keyword: 'Fim e começo, mudança, limpeza' },
    { number: 14, name: 'A Temperança', keyword: 'Ajuste, equilíbrio, recuperação que leva tempo' },
    { number: 15, name: 'O Diabo', keyword: 'Apego, tentação, hábitos dos quais se libertar' },
    { number: 16, name: 'A Torre', keyword: 'Mudança repentina, desmoronamento, reconstrução' },
    { number: 17, name: 'A Estrela', keyword: 'Esperança, recuperação, luz de um futuro distante' },
    { number: 18, name: 'A Lua', keyword: 'Ansiedade, confusão, o que não se vê' },
    { number: 19, name: 'O Sol', keyword: 'Alegria, realização, uma resposta que se esclarece' },
    { number: 20, name: 'O Julgamento', keyword: 'Despertar, um chamado, resolver o passado' },
    { number: 21, name: 'O Mundo', keyword: 'Conclusão, integração, o fecho de um ciclo' },
  ],
  suits: [
    {
      name: 'Copas',
      theme: 'Emoção e relações',
      body: 'Tratam do que move o coração: carinho, amizade e amor, consolo e perda. Uma taça cheia é lida como sentimento rico; uma vazia, como um momento em que o coração precisa de espaço.',
    },
    {
      name: 'Ouros',
      theme: 'Dinheiro e vida diária',
      body: 'Tratam do visível: entradas e gastos, trabalho e resultados, saúde e a base da vida cotidiana. Muitas de suas mensagens falam de preparação prática e constância.',
    },
    {
      name: 'Espadas',
      theme: 'Pensamento e julgamento',
      body: 'Tratam do que a cabeça faz: ideias, conversas, conflitos e decisões. Tão afiadas quanto são, também carregam tensão e mal-entendidos.',
    },
    {
      name: 'Paus',
      theme: 'Paixão e ação',
      body: 'Tratam da força que impulsiona corpo e mente adiante: motivação, desafio, criação e crescimento. Muitas de suas cartas falam de começo e de impulso.',
    },
  ],
  chapters: {
    whatIsTarot: {
      heading: '1. Como um baralho de tarô é composto?',
      paragraphs: [
        'Um baralho de tarô tem 78 cartas. Divide-se nos 22 Arcanos Maiores, que tratam das grandes correntes da vida, e nos 56 Arcanos Menores, que tratam de situações concretas do dia a dia. O Destiny & Tarot usa exatamente essas 78 cartas.',
        'Os Arcanos Maiores são numerados de 0, O Louco, a 21, O Mundo. Como simbolizam as grandes fases da vida e os estágios do crescimento, quando uma carta Maior aparece numa leitura considera-se que o tema é tanto mais importante e duradouro.',
        'Os Arcanos Menores dividem-se em quatro naipes — Copas, Ouros, Espadas e Paus — e cada naipe tem cartas numéricas do Ás ao 10 mais quatro cartas da corte (Valete, Cavaleiro, Rainha e Rei), num total de 14 cartas por naipe e 56 no todo.',
      ],
    },
    majorArcana: {
      heading: '2. Os símbolos dos 22 Arcanos Maiores',
      intro:
        'A palavra ou duas ao lado do nome de cada carta é o tema central que ela transmite com mais frequência. Numa leitura, expanda essa palavra-chave conforme a sua pergunta.',
      note: 'Os nomes seguem os nomes em português exibidos no Destiny & Tarot. A carta 12 é tradicionalmente chamada O Enforcado (The Hanged Man).',
    },
    minorArcana: {
      heading: '3. Como ler os Arcanos Menores',
      paragraphs: [
        'Nos Arcanos Menores, o naipe dá o tema e o número dá a etapa desse tema. Aprender primeiro o caráter dos quatro naipes torna as 56 cartas bem mais simples de ler.',
      ],
      numbersParagraph:
        'Os números são lidos como um fluxo do começo à conclusão. O Ás é uma semente nova; o 2 e o 3 são equilíbrio e expansão; o 4 e o 5, estabilidade e abalo; o 6 e o 7, recuperação e escolha; o 8 e o 9, foco e maturidade; o 10 é a conclusão de um ciclo. O Valete, o Cavaleiro, a Rainha e o Rei mostram não uma situação, mas a atitude da pessoa nela colocada.',
    },
    threeCard: {
      heading: '4. A tiragem de três cartas passado–presente–futuro',
      intro:
        'A tiragem de três cartas é a disposição mais usada. Também no Destiny & Tarot, ao tirar três cartas, a primeira é lida como passado, a segunda como presente e a terceira como futuro. O essencial é interpretar as três separadamente e depois ligá-las numa única história.',
      labels: { past: 'Passado', present: 'Presente', future: 'Futuro' },
      meanings: {
        past: 'O contexto que gerou a situação atual. Observe o que já passou mas ainda influencia, e as escolhas que você vem repetindo.',
        present: 'Onde você está agora. Mostra seus sentimentos e sua situação, e a natureza da decisão que você acabou de tomar.',
        future:
          'A possibilidade que surge se o fluxo atual continuar. Não um resultado fixo, mas uma direção que pode mudar se você mudar suas escolhas agora.',
      },
      example:
        'Se sair O Eremita no passado, O Carro no presente e A Estrela no futuro, por exemplo, pode-se ler assim: você passou um tempo pensando a sós e organizando o coração (passado), agora definiu uma direção e começou a se mover (presente), e esse movimento pode levar à recuperação e à esperança (futuro). Perguntar a si mesmo, neste ponto, “para onde estou conduzindo o carro?” torna a leitura muito mais concreta.',
    },
    goodQuestions: {
      heading: '5. Como fazer uma boa pergunta',
      intro:
        'A resposta do tarô se parece com a forma da pergunta. A mesma carta conta uma história completamente diferente quando a pergunta muda. Respeitar apenas os cinco pontos abaixo muda a qualidade de uma leitura.',
      items: [
        'Pergunte sobre um único tema por vez. Se juntar amor e mudança de emprego numa só pergunta, as cartas não conseguem dizer de qual estão falando.',
        'Pergunte sobre o processo em vez do sim ou não. “O que posso fazer por esta relação?” é uma pergunta muito mais útil do que “Essa pessoa gosta de mim?”.',
        'Defina um prazo. Acrescentar um período como “nos próximos três meses” torna a interpretação concreta.',
        'Concentre-se nas suas próprias escolhas mais do que nos sentimentos de outra pessoa. Uma pergunta que decide pelas intenções de alguém dificilmente ajuda, mesmo com resposta.',
        'Pergunte sobre o que você pode controlar agora. É melhor perguntar sobre a sua atitude futura do que sobre mudar algo já passado.',
      ],
    },
    howToDraw: {
      heading: '6. Como tirar cartas no Destiny & Tarot',
      paragraphs: [
        'No app, selecione a categoria de tarô e depois escolha um tema entre amor, dinheiro, carreira e saúde. Em seguida, escolha uma tiragem de uma ou de três cartas e selecione você mesmo a carta que o atrai entre as espalhadas.',
        'Uma tiragem de uma carta serve para a mensagem central sobre o que mais lhe interessa agora, enquanto a de três serve para ver o fluxo de passado, presente e futuro. Escrever sua pergunta em uma frase antes de escolher as cartas deixa o resultado muito mais claro de ler.',
        'Uma leitura de tarô usa 10 pontos a cada vez, e enquanto uma assinatura premium estiver ativa ela pode ser vista sem gastar pontos. Os pontos podem ser obtidos com o check-in diário, assistindo a anúncios e recarregando com Pi na loja de pontos.',
      ],
    },
    attitude: {
      heading: '7. A atitude diante do tarô',
      paragraphs: [
        'O tarô não fixa o futuro. O que as cartas mostram é o fluxo atual e as possibilidades que se abrem se ele continuar. Mesmo com a mesma carta, o resultado muda conforme as escolhas que vêm depois.',
        'Se você repetir a mesma pergunta por ansiedade, a ansiedade decide a resposta antes das cartas. Depois de uma leitura, decida uma coisa: “então o que vou tentar hoje?”. O tarô não é uma ferramenta que decide por você, mas uma que ajuda a se preparar para decidir.',
        'Em questões em que o resultado importa, como assuntos médicos, jurídicos ou de investimento, coloque sempre em primeiro lugar o conselho de profissionais e a verificação dos fatos.',
      ],
    },
  },
  related: {
    heading: 'Para ler depois',
    items: [
      { href: '/guide', title: 'Guia de saju e fortuna', description: 'Yin-yang e os cinco elementos, os quatro pilares e como usar a fortuna de hoje' },
      { href: '/', title: 'Voltar ao início', description: 'Tarô, saju, fortuna, compatibilidade e MBTI em um só olhar' },
      { href: '/announcements', title: 'Avisos', description: 'Novidades do serviço' },
      { href: '/support', title: 'Apoio e contato', description: 'Falar com o operador' },
      { href: '/privacy', title: 'Política de privacidade', description: 'Como as informações informadas são tratadas' },
      { href: '/terms', title: 'Termos de uso', description: 'Os compromissos de uso do serviço' },
    ],
  },
  footerNote:
    'O conteúdo desta página é material de referência para apresentar os símbolos básicos do tarô e seu método de interpretação, e os resultados das leituras não garantem o futuro.',
}
