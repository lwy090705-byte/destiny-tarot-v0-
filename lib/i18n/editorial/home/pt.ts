import type { HomeEditorialContent } from '../types'

export const homeEditorialPt: HomeEditorialContent = {
  about: {
    heading: 'Que tipo de serviço é o Destiny & Tarot?',
    paragraphs: [
      'O Destiny & Tarot é um serviço de adivinhação que reúne em uma única tela a leitura do saju oriental, a fortuna de hoje, as leituras de tarô, a compatibilidade entre duas pessoas e a análise de personalidade MBTI, tudo a partir da sua data de nascimento.',
      'Você não precisa ler sozinho uma tabela complicada de calendário. Basta informar um nome e uma data de nascimento para o app organizar os quatro pilares do saju e o equilíbrio dos cinco elementos e dividir o fluxo do dia em sorte geral, dinheiro, carreira, amor, relações sociais e saúde. No tarô, você mesmo escolhe uma, três ou cinco cartas de um baralho de 78; na compatibilidade, o app coloca duas datas de nascimento lado a lado e examina afeto, vínculo e confiança separadamente.',
      'Você pode começar na hora, sem cadastro, e os perfis informados ficam salvos neste dispositivo para a próxima visita. Todos os resultados são conteúdos de referência baseados em métodos tradicionais de interpretação.',
    ],
  },
  howTo: {
    heading: 'Como usar',
    intro: 'Escolha a categoria desejada e depois informe os dados ou selecione os itens que a tela pede.',
    steps: [
      {
        title: 'Escolha uma categoria',
        body: "Nas categorias no topo da tela, escolha Signo (Big 3) × cinco elementos, Saju oriental, fortuna de hoje, compatibilidade, tarô, MBTI ou dicionário de sonhos. Na primeira visita, a fortuna de hoje já vem selecionada.",
      },
      {
        title: 'Informe os dados básicos',
        body: 'Digite um nome e uma data de nascimento. Para a data, escolha calendário solar ou lunar conforme o seu aniversário real e acrescente a hora de nascimento se souber. Se não souber, selecione “Desconhecida (cálculo sem o pilar da hora)”.',
      },
      {
        title: 'Analise e leia o resultado',
        body: 'Toque em Analisar para ver o resultado. Os perfis salvos permanecem para a próxima visita, então você pode reabrir a leitura da mesma pessoa ou mudar a data e a categoria para uma nova.',
      },
      {
        title: 'Tire cartas de tarô',
        body: "No tarô, primeiro escolha um tema entre amor, dinheiro, carreira e saúde, e depois uma tiragem de uma, três ou cinco cartas. Adicione sua dúvida em uma linha e ative as cartas invertidas para uma leitura mais profunda; escolha as cartas entre as 78.",
      },
      {
        title: 'Compatibilidade e MBTI',
        body: 'Na compatibilidade, escolha dois perfis salvos ou informe os dados das duas pessoas. No MBTI, responda a 12 perguntas e o tipo e sua interpretação aparecem em seguida.',
      },
    ],
    note: 'Os resultados são oferecidos como referência e podem diferir da sua situação real.',
  },
  features: {
    heading: 'O que cada função mostra',
    intro: "De Signo (Big 3) × cinco elementos, Saju oriental, fortuna de hoje, compatibilidade e tarô a MBTI, dicionário de sonhos e números da sorte semanais — veja as principais funções de uma só vez.",
    items: [
      {
        icon: '🌙',
        title: 'Saju oriental',
        summary: 'Analisa personalidade e sorte no dinheiro, na carreira e no amor a partir da sua data de nascimento.',
        detail:
          'Mostra os quatro pilares — ano, mês, dia e hora — junto com a distribuição dos cinco elementos, para você ver de imediato qual energia age com mais força.',
        href: '/guide',
        linkLabel: 'Ler o guia de saju e fortuna',
      },
      {
        icon: '☀️',
        title: 'Fortuna de hoje',
        summary: 'Analisa a fortuna de hoje e o fluxo do dia a partir da sua data de nascimento.',
        detail:
          'Separa as sortes geral, do dinheiro, da carreira, do amor, social e da saúde, e ainda informa a cor e o número da sorte do dia.',
        href: '/guide',
        linkLabel: 'Como usar a fortuna de hoje',
      },
      {
        icon: '🔮',
        title: 'Tarô',
        summary: 'Interpreta a situação atual e as possibilidades futuras por meio das cartas de tarô.',
        detail:
          "Escolha um tema entre amor, dinheiro, carreira e saúde e depois uma tiragem de uma, três ou cinco cartas entre as 78. Também aceita dúvida em uma linha e cartas invertidas.",
        href: '/tarot-guide',
        linkLabel: 'Ler o guia de iniciação ao tarô',
      },
      {
        icon: '💕',
        title: 'Compatibilidade',
        summary: 'Analisa as tendências e a compatibilidade de duas pessoas a partir das datas de nascimento.',
        detail:
          'Além da pontuação geral, examina separadamente a compatibilidade de afeto, vínculo e confiança, e resume o fluxo da relação, seus pontos fortes e cuidados e os conselhos para o futuro.',
        href: '/guide',
        linkLabel: 'Como a compatibilidade é lida',
      },
      {
        icon: '🧩',
        title: 'MBTI',
        summary: 'Analisa seu tipo de personalidade e suas características por meio de perguntas.',
        detail:
          'Responda a 12 perguntas para ver seu tipo de personalidade junto com características, forças e fraquezas, estilo amoroso, tendências profissionais e compatibilidade MBTI.',
        href: '/guide',
        linkLabel: 'Como aproveitar o MBTI',
      },
      {
        icon: "🌌",
        title: "Signo (Big 3) × cinco elementos",
        summary: "Leitura cruzada do Sol, da Lua e do Ascendente com os cinco elementos.",
        detail: "Veja seus signos Big 3 ocidentais e os cinco elementos orientais em 20 combinações, salve como card e compare a compatibilidade com um amigo.",
        href: "/zodiac-guide",
        linkLabel: "Abrir o guia do signo",
      },
      {
        icon: "💭",
        title: "Dicionário de sonhos",
        summary: "Símbolos e presságios por animal, dinheiro, natureza, pessoas, situação e lugar.",
        detail: "Pesquise 156 verbetes por palavra-chave e filtro de tema, e veja a sorte onírica do dia grátis.",
        href: "/dreams",
        linkLabel: "Abrir o dicionário de sonhos",
      },
      {
        icon: "🎰",
        title: "Números da sorte semanais",
        summary: "Os números da sorte desta semana tirados na máquina 3D.",
        detail: "Escolha Lotto 6/45 da Coreia, Loteria de Previdência 720+, Powerball dos EUA ou Mega Millions e tire números grátis; as últimas 10 tiragens ficam só neste dispositivo. Não garante prêmios.",
        href: "/guide#lucky-numbers",
        linkLabel: "Ver como funcionam os números da sorte",
      },
    ],
  },
  faq: {
    heading: 'Perguntas frequentes',
    intro: 'Reunimos as dúvidas mais comuns de quem começa a usar o serviço.',
    items: [
      {
        question: 'Devo escolher o calendário solar ou o lunar?',
        answer:
          'Escolha o calendário do dia em que você realmente nasceu. Na tela de entrada é possível escolher solar ou lunar, e a escolha fica salva com a data de nascimento e é considerada no cálculo dos resultados de saju e fortuna. Cada perfil da família pode usar um calendário diferente.',
      },
      {
        question: 'E se eu não souber minha hora de nascimento?',
        answer:
          'Selecione “Desconhecida (cálculo sem o pilar da hora)” no campo de hora. A análise então deixa de lado o pilar da hora e trabalha com os pilares de ano, mês e dia. Se você souber a hora, incluir o pilar da hora dá uma leitura de quatro pilares mais detalhada.',
      },
      {
        question: 'Preciso me cadastrar ou fazer login?',
        answer:
          'Você pode usar o serviço imediatamente sem cadastro. Os perfis informados ficam no armazenamento do navegador deste dispositivo e continuam na próxima visita. Se trocar de dispositivo ou apagar o armazenamento do navegador, será preciso informá-los de novo.',
      },
      {
        question: 'As análises custam pontos?',
        answer:
          'Cada análise de saju, fortuna, tarô, compatibilidade ou MBTI usa 10 pontos. Os pontos podem ser obtidos com o check-in diário da tela de perfil (20 pontos por dia), assistindo a anúncios e recarregando com Pi na loja de pontos. Enquanto uma assinatura premium estiver ativa, tarô, compatibilidade e fortuna podem ser vistos sem gastar pontos.',
      },
      {
        question: 'Posso ver o saju de várias pessoas?',
        answer:
          'Sim. Salve vários perfis nos dados básicos e escolha a pessoa desejada na lista. Você pode alternar entre o saju de familiares ou do seu par, ou escolher dois perfis salvos para ver a compatibilidade.',
      },
      {
        question: 'Como se tiram as cartas de tarô?',
        answer:
          'Escolha um tema, selecione uma tiragem de uma, três ou cinco cartas e escolha você mesmo as cartas entre as espalhadas. Numa tiragem de três, a primeira carta é colocada como passado, a segunda como presente e a terceira como futuro.',
      },
      {
        question: 'O resultado não corresponde à minha situação real.',
        answer:
          'Os resultados de fortuna e tarô são conteúdos de referência feitos a partir de cálculos tradicionais de saju e dos símbolos das cartas. Eles não determinam o futuro e não são adequados como base para decisões importantes, como questões médicas, jurídicas ou de investimento. Use-os como mais uma perspectiva para olhar para onde você está agora.',
      },
      {
        question: 'Posso usar no celular?',
        answer:
          'O serviço é um site feito para telas de celular, então funciona direto no navegador do telefone. Também pode ser aberto no Pi Browser, e a função “Adicionar à tela inicial” do navegador permite abri-lo como um app.',
      },
    ],
  },
  related: {
    heading: 'Guias que vale a pena ler',
    items: [
      {
        href: '/guide',
        title: 'Guia de saju e fortuna',
        description: 'Yin-yang e os cinco elementos, os dez troncos e doze ramos, os quatro pilares e como usar a fortuna de hoje.',
      },
      {
        href: '/tarot-guide',
        title: 'Guia de iniciação ao tarô',
        description: 'Os símbolos dos 22 Arcanos Maiores e como ler uma tiragem de três cartas passado–presente–futuro.',
      },
      {
        href: '/announcements',
        title: 'Avisos',
        description: 'Confira novidades sobre recursos novos e atualizações do serviço.',
      },
      {
        href: '/support',
        title: 'Apoio e contato',
        description: 'Como apoiar o serviço e como falar com o operador.',
      },
      {
        href: '/privacy',
        title: 'Política de privacidade',
        description: 'Veja como as informações que você informa são tratadas.',
      },
      {
        href: '/terms',
        title: 'Termos de uso',
        description: 'Os compromissos básicos que valem para o uso do serviço.',
      },
    ],
  },
  footer: {
    disclaimer: 'Os resultados de fortuna, saju e tarô são conteúdos de referência baseados na interpretação tradicional e não garantem o futuro.',
    copyright: '© 2026 Destiny & Tarot',
  },
}
