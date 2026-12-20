import type { Language } from './i18n'
import type { TarotConcernTopic, TarotPositionKind } from './tarot-advanced'

/**
 * 타로 심화 업그레이드(고민 주제 × 스프레드 위치 × 정/역방향) 문장 풀 — 17개국어.
 *
 * - 한 카드의 리딩은 `[주제 렌즈] + [위치 렌즈] + [카드 핵심 문장]` 순서로 조합된다.
 *   · 주제 렌즈(topicLens)는 고민 주제 × 정/역방향 조합마다 따로 있다.
 *   · 위치 렌즈(position)는 스프레드의 자리마다 따로 있다.
 *   · 카드 핵심 문장은 한국어면 78장 공개 사전의 카드별 문장을, 그 외 언어면
 *     기존 심층 풀(정방향 core) 또는 이 파일의 역방향 전용 문장(reversedCore)을 쓴다.
 * - `{card}` 는 카드 이름으로, `{p1}`~`{p5}`·`{c1}`~`{c5}` 는 파이브카드의 위치 이름과
 *   카드 이름으로 치환된다. 모든 언어가 같은 자리표시자를 같은 개수로 가져야 한다
 *   (scripts/check-tarot-deep-i18n.mjs 가 17개국어 자리표시자 일치를 검사한다).
 */
export type TarotUpgradeContent = {
  /** 역방향 카드의 핵심 문장 ({card}) — 기계적 '반대'가 아닌 그림자 의미 */
  reversedCore: string[]
  /** 역방향 카드에 붙는 현실 조언 */
  reversedAdvice: string[]
  /** 역방향 카드에 붙는 주의 포인트 */
  reversedCaution: string[]
  /** 역방향 카드 키워드 세트 */
  reversedKeywords: string[][]
  /** 스프레드 위치 렌즈 */
  position: Record<TarotPositionKind, string>
  /** 고민 주제 × 정/역방향 렌즈 ({card}) */
  topicLens: Record<TarotConcernTopic, { upright: string; reversed: string }>
  /** 고민 주제별 한 줄 조언 */
  topicAdvice: Record<TarotConcernTopic, string>
  /** 파이브카드 종합 리딩 */
  fiveSynthesis: string[]
  /** 파이브카드 흐름 ({p1}~{p5}, {c1}~{c5}) */
  fiveFlow: string
}

const ko: TarotUpgradeContent = {
  reversedCore: [
    '역방향으로 선 {card}는 카드의 밝은 기운이 안쪽으로 접혀 있음을 알립니다. 겉으로는 멈춘 듯 보여도, 지금은 그림자 속에서 원인을 먼저 살펴볼 때입니다.',
    '{card}가 거꾸로 놓였습니다. 카드가 가리키는 힘이 지치거나 엇나간 자리이니, 서두르기보다 지금 어긋난 지점 하나를 정확히 짚어 보세요.',
  ],
  reversedAdvice: [
    '지금은 밀어붙이기보다 한 걸음 물러나 점검하는 편이 이롭습니다. 멈춘 이유를 적어 보면 다시 움직일 방향이 보입니다.',
    '역방향이 가리키는 약점을 숨기지 말고 가장 가까운 사람에게 솔직히 털어놓아 보세요. 도움을 받는 것이 곧 풀어 내는 첫걸음입니다.',
  ],
  reversedCaution: [
    '조급한 결심이나 감정에 휩쓸린 행동이 꼬임을 키웁니다. 오늘의 결정은 하루만 묵혀 두고 다시 보세요.',
    '같은 실수를 반복하고 있지는 않은지 돌아보세요. 익숙한 핑계일수록 조용히 반복됩니다.',
  ],
  reversedKeywords: [
    ['그림자', '점검', '멈춤'],
    ['지연', '엇박', '풀어 냄'],
    ['내면', '경계', '재정비'],
    ['집착', '불균형', '내려놓기'],
  ],
  position: {
    card: '오늘 가장 먼저 새겨 들을 메시지로 읽습니다.',
    past: '‘과거’ 자리에서는 지나온 선택이 남긴 흔적을 읽습니다.',
    present: '‘현재’ 자리에서는 지금 서 있는 위치와 마음가짐을 읽습니다.',
    future: '‘미래’ 자리에서는 곧 다가올 흐름을 읽습니다.',
    current: '‘현재’ 자리에서는 지금 상황의 중심을 읽습니다.',
    hidden: '‘숨겨진 변수’ 자리에서는 겉으로 드러나지 않은 결정적 요인을 읽습니다.',
    advice: '‘조언’ 자리에서는 지금 가장 필요한 행동을 읽습니다.',
    influence: '‘주변 영향’ 자리에서는 주변 사람과 환경이 미치는 힘을 읽습니다.',
    outcome: '‘결과’ 자리에서는 이 흐름이 향하는 결말을 읽습니다.',
  },
  topicLens: {
    love: {
      upright:
        '사랑과 관계의 눈으로 보면, {card}는 두 사람 사이의 속도와 마음의 경계를 비춥니다.',
      reversed:
        '관계의 눈으로 역방향 {card}를 보면, 표현하지 못한 감정이나 서로 다른 기대가 그림자로 드리워져 있습니다.',
    },
    work: {
      upright:
        '일과 성장의 눈으로 보면, {card}는 지금의 역할과 다음 기회를 가르는 기준을 보여 줍니다.',
      reversed:
        '일의 눈으로 역방향 {card}를 보면, 성과보다 소진과 방향 상실이 먼저 드러나니 속도를 낮추고 기준을 다시 세워야 합니다.',
    },
    money: {
      upright:
        '금전과 투자의 눈으로 보면, {card}는 수입과 지출의 흐름, 위험을 감수할 만한 시점을 비춥니다.',
      reversed:
        '금전의 눈으로 역방향 {card}를 보면, 새는 지출이나 성급한 투자 결정이 보이지 않는 부담으로 쌓이고 있습니다.',
    },
    today: {
      upright:
        '오늘 하루의 방향으로 보면, {card}는 지금 가장 먼저 손대야 할 일과 마음가짐을 알려 줍니다.',
      reversed:
        '오늘의 눈으로 역방향 {card}를 보면, 미뤄 둔 일과 흐트러진 생활 리듬이 오늘의 걸림돌로 드러납니다.',
    },
  },
  topicAdvice: {
    love: '관계에서는 상대의 말을 끝까지 듣고, 추측 대신 짧게라도 확인하는 질문을 건네 보세요.',
    work: '일에서는 큰 결정을 미루고, 지금 끝낼 수 있는 작은 일 하나를 확실히 마무리하세요.',
    money: '금전은 충동 지출을 멈추고 고정비와 들어오는 돈을 종이에 적어 눈으로 확인하세요.',
    today: '오늘은 가장 작은 일 하나를 먼저 끝내고, 남는 시간으로 몸과 마음을 쉬게 해 주세요.',
  },
  fiveSynthesis: [
    '다섯 장은 지금의 상황에서 숨겨진 원인, 조언, 주변의 힘을 거쳐 결과까지 이어지는 하나의 지도를 보여 줍니다. 겉으로 보이는 문제와 실제 원인이 다를 수 있으니 ‘숨겨진 변수’ 카드를 먼저 눈여겨보세요.',
    '다섯 카드는 지금 서 있는 자리에서 무엇이 숨겨져 있고, 무엇을 택하며, 주변의 영향이 어느 방향으로 결말을 밀어 주는지 차례로 짚어 줍니다. 결과 카드는 정해진 운명이 아니라 지금의 태도에 따라 열리는 방향입니다.',
  ],
  fiveFlow:
    '‘{p1}’의 {c1}에서 출발해 ‘{p2}’의 {c2}가 숨은 원인을 밝히고, ‘{p3}’의 {c3}가 방향을 제시합니다. 그 흐름은 ‘{p4}’의 {c4}를 지나 ‘{p5}’의 {c5}로 이어집니다.',
}

const en: TarotUpgradeContent = {
  reversedCore: [
    '{card} stands reversed: the card’s bright energy has turned inward. Things may look stalled on the surface, but now is the moment to look at the root inside the shadow.',
    '{card} is upside down. The power it points to is tired or off course, so instead of pushing harder, name the one point that has slipped out of line.',
  ],
  reversedAdvice: [
    'Stepping back to review is more useful than forcing ahead. Write down why things stopped and the direction to move again will appear.',
    'Do not hide the weakness this reversed card points to. Tell someone close to you honestly — receiving help is the first step to unwinding it.',
  ],
  reversedCaution: [
    'A rushed decision or an emotion-driven move will tighten the knot. Let today’s choice sit for a day and look at it again.',
    'Check whether you are repeating the same mistake. The most familiar excuses return most quietly.',
  ],
  reversedKeywords: [
    ['Shadow', 'Review', 'Pause'],
    ['Delay', 'Misstep', 'Release'],
    ['Inner', 'Boundary', 'Reset'],
    ['Attachment', 'Imbalance', 'Letting go'],
  ],
  position: {
    card: 'Read it as the message to take in first today.',
    past: 'In the ‘Past’ position, read the trace left by choices already made.',
    present: 'In the ‘Present’ position, read where you stand now and your state of mind.',
    future: 'In the ‘Future’ position, read the current that is about to arrive.',
    current: 'In the ‘Situation’ position, read the centre of what is happening now.',
    hidden: 'In the ‘Hidden factor’ position, read a decisive influence not yet visible.',
    advice: 'In the ‘Advice’ position, read the action most needed right now.',
    influence: 'In the ‘Influence’ position, read the pull of the people and environment around you.',
    outcome: 'In the ‘Outcome’ position, read where this current is heading.',
  },
  topicLens: {
    love: {
      upright:
        'Through the lens of love and relationships, {card} reflects the pace between two people and the boundaries of the heart.',
      reversed:
        'Through the lens of relationship, reversed {card} shows feelings left unspoken or expectations that do not match, casting a shadow between you.',
    },
    work: {
      upright:
        'Through the lens of work and growth, {card} shows the standard that separates today’s role from the next opportunity.',
      reversed:
        'Through the lens of work, reversed {card} reveals exhaustion and lost direction before results do — slow down and set your standard again.',
    },
    money: {
      upright:
        'Through the lens of money and investing, {card} reflects the flow of income and spending, and when risk is worth taking.',
      reversed:
        'Through the lens of money, reversed {card} shows leaky spending or a hasty investment piling up as a burden you cannot see.',
    },
    today: {
      upright:
        'As a direction for today, {card} tells you the first thing to touch and the mindset to carry.',
      reversed:
        'Through today’s lens, reversed {card} reveals postponed tasks and a scattered daily rhythm as today’s obstacle.',
    },
  },
  topicAdvice: {
    love: 'In relationships, hear the other person out to the end, and ask a short question instead of guessing.',
    work: 'At work, hold the big decision and finish one small thing cleanly today.',
    money: 'With money, stop impulse spending and write down fixed costs and inflow so you can see them.',
    today: 'Finish the smallest task first today, and let your body and mind rest with the time left.',
  },
  fiveSynthesis: [
    'The five cards draw one map: the situation now, its hidden cause, the advice, the surrounding pull, and the outcome. What shows on the surface may differ from the real cause — look closely at the ‘Hidden factor’ card first.',
    'Five cards show, in order, where you stand, what is hidden, what to choose, and which way the people around you push the ending. The outcome card is not a fixed fate but a direction that opens with your attitude now.',
  ],
  fiveFlow:
    'Starting from {c1} at ‘{p1}’, {c2} at ‘{p2}’ uncovers the hidden cause, and {c3} at ‘{p3}’ offers the way. The current then passes through {c4} at ‘{p4}’ and leads to {c5} at ‘{p5}’.',
}

const ja: TarotUpgradeContent = {
  reversedCore: [
    '逆位置の {card} は、カードの明るい力が内側に折れていることを示します。表面は止まって見えても、今は影の奥の原因を先に見る時です。',
    '{card} が逆さまになっています。指し示す力が疲れていたり的を外していたりするので、押し進めるより、ずれた一点を正確に見つけましょう。',
  ],
  reversedAdvice: [
    '今は押し切るより一歩下がって点検する方が得です。止まった理由を書き出すと、再び進む方向が見えます。',
    '逆位置が示す弱さを隠さず、近い人に正直に話してみてください。助けを受けることが解く第一歩です。',
  ],
  reversedCaution: [
    '焦った決断や感情に流された行動は、絡まりを強めます。今日の決断は一日置いてから見直しましょう。',
    '同じ失敗を繰り返していないか振り返ってください。慣れた言い訳ほど静かに繰り返されます。',
  ],
  reversedKeywords: [
    ['影', '点検', '停止'],
    ['遅れ', '行き違い', 'ほどく'],
    ['内面', '境界', '立て直し'],
    ['執着', '不均衡', '解放'],
  ],
  position: {
    card: '今日いちばん先に心に刻むメッセージとして読みます。',
    past: '「過去」の位置では、過ぎた選択が残した痕跡を読みます。',
    present: '「現在」の位置では、今立つ場所と心のあり方を読みます。',
    future: '「未来」の位置では、これから訪れる流れを読みます。',
    current: '「現在」の位置では、今の状況の中心を読みます。',
    hidden: '「隠れた要因」の位置では、表には出ていない決定的な要因を読みます。',
    advice: '「助言」の位置では、今いちばん必要な行動を読みます。',
    influence: '「周囲の影響」の位置では、周りの人や環境が及ぼす力を読みます。',
    outcome: '「結果」の位置では、この流れが向かう結末を読みます。',
  },
  topicLens: {
    love: {
      upright: '恋愛と関係の目で見ると、{card} は二人の間の速度と心の境界を映します。',
      reversed:
        '関係の目で逆位置の {card} を見ると、言えなかった気持ちやすれ違う期待が影を落としています。',
    },
    work: {
      upright: '仕事と成長の目で見ると、{card} は今の役割と次の機会を分ける基準を示します。',
      reversed:
        '仕事の目で逆位置の {card} を見ると、成果より先に疲弊と方向喪失が現れています。速度を落とし、基準を立て直しましょう。',
    },
    money: {
      upright: 'お金と投資の目で見ると、{card} は収入と支出の流れ、リスクを取るべき時を見せます。',
      reversed:
        'お金の目で逆位置の {card} を見ると、漏れる出費や焦った投資が目に見えない負担として積み重なっています。',
    },
    today: {
      upright: '今日の方向として見ると、{card} は今いちばん先に手をつけることと心構えを教えます。',
      reversed:
        '今日の目で逆位置の {card} を見ると、先延ばしの用事や乱れた生活リズムが今日のつまずきとして現れます。',
    },
  },
  topicAdvice: {
    love: '関係では相手の話を最後まで聞き、推測の代わりに短くても確かめる質問をしてみてください。',
    work: '仕事では大きな決断を先延ばしにし、今日終えられる小さな一つを確実に終わらせましょう。',
    money: 'お金は衝動買いを止め、固定費と入ってくるお金を紙に書いて目で確認しましょう。',
    today: '今日はいちばん小さな用事を先に終え、残りの時間で体と心を休めてください。',
  },
  fiveSynthesis: [
    '五枚は、今の状況から隠れた原因、助言、周囲の力を通って結果へと続く一枚の地図を示します。表面の問題と本当の原因は違うことがあるので、「隠れた要因」のカードをまず見てください。',
    '五枚のカードは、今立つ場所、隠されているもの、選ぶべきこと、周囲の影響が結末をどちらへ押すのかを順に示します。結果カードは決まった運命ではなく、今の姿勢によって開く方向です。',
  ],
  fiveFlow:
    '「{p1}」の {c1} から始まり、「{p2}」の {c2} が隠れた原因を明かし、「{p3}」の {c3} が道を示します。流れは「{p4}」の {c4} を通り、「{p5}」の {c5} へと続きます。',
}

const zh: TarotUpgradeContent = {
  reversedCore: [
    '逆位的 {card} 表示牌面的明亮力量向内收折。表面看似停滞，现在正是先看清阴影深处原因的时候。',
    '{card} 倒过来了。它所指的力量已经疲惫或偏离方向，别急着推进，先准确找出失准的那一点。',
  ],
  reversedAdvice: [
    '现在后退一步检查比硬推更有利。写下停下来的原因，重新前进的方向就会出现。',
    '不要把逆位指出的弱点藏起来，向亲近的人坦诚说出吧。接受帮助就是解开它的第一步。',
  ],
  reversedCaution: [
    '急躁的决定或被情绪带动的行动会让缠绕更深。今天的决定先放一天再回看。',
    '回头看看是否在重复同样的错误。越熟悉的借口，越会悄悄重演。',
  ],
  reversedKeywords: [
    ['阴影', '检查', '停滞'],
    ['延迟', '错位', '松绑'],
    ['内在', '界限', '重整'],
    ['执着', '失衡', '放下'],
  ],
  position: {
    card: '作为今天最先要听进心里的信息来读。',
    past: '在「过去」位置，读出已做选择留下的痕迹。',
    present: '在「现在」位置，读出此刻立足之处与心态。',
    future: '在「未来」位置，读出即将到来的流向。',
    current: '在「现状」位置，读出眼下局面的中心。',
    hidden: '在「隐藏变量」位置，读出尚未显露的关键因素。',
    advice: '在「建议」位置，读出现在最需要的行动。',
    influence: '在「周围影响」位置，读出身边人与环境带来的力量。',
    outcome: '在「结果」位置，读出这股流向将去的结局。',
  },
  topicLens: {
    love: {
      upright: '从爱情与关系的角度看，{card} 映出两人之间的节奏与心的界限。',
      reversed:
        '从关系的角度看逆位 {card}，未说出口的情绪或错开的期待正在投下阴影。',
    },
    work: {
      upright: '从工作与成长的角度看，{card} 显示划分当下角色与下一次机会的标准。',
      reversed:
        '从工作的角度看逆位 {card}，成果之前先露出的是疲惫与迷失方向；放慢速度，重新立起标准。',
    },
    money: {
      upright: '从金钱与投资的角度看，{card} 映出收支的流向以及值得承担风险的时机。',
      reversed:
        '从金钱的角度看逆位 {card}，漏掉的支出或仓促的投资正累积成看不见的负担。',
    },
    today: {
      upright: '作为今天的方向，{card} 告诉你最先该动手的事与应有的心态。',
      reversed:
        '从今天的角度看逆位 {card}，拖延的事项与散乱的生活节奏正成为今天的阻碍。',
    },
  },
  topicAdvice: {
    love: '在关系里把对方的话听完，用一句短短的问话代替猜测。',
    work: '工作上先搁置重大决定，把今天能完成的一件小事踏踏实实做完。',
    money: '金钱上先停住冲动消费，把固定支出与进账写在纸上亲眼确认。',
    today: '今天先完成最小的一件事，再用剩下的时间让身心好好休息。',
  },
  fiveSynthesis: [
    '五张牌连成一张地图：从当下处境，经过隐藏原因、建议、周围的力量，直到结果。表面看到的问题可能与真正原因不同，请先留意「隐藏变量」那张牌。',
    '五张牌依次指出：你所站的位置、被隐藏的因素、该做的选择，以及周围影响把结局推向何方。结果牌不是注定的命运，而是随你此刻态度打开的方向。',
  ],
  fiveFlow:
    '从「{p1}」的 {c1} 出发，「{p2}」的 {c2} 揭开隐藏原因，「{p3}」的 {c3} 给出方向。流向再经过「{p4}」的 {c4}，通向「{p5}」的 {c5}。',
}

const es: TarotUpgradeContent = {
  reversedCore: [
    '{card} aparece invertida: la energía luminosa de la carta se ha vuelto hacia dentro. Aunque todo parezca detenido, es el momento de mirar la raíz en la sombra.',
    '{card} está al revés. La fuerza que señala está cansada o desviada; en vez de empujar más, nombra con precisión el punto que se ha salido de línea.',
  ],
  reversedAdvice: [
    'Hoy conviene dar un paso atrás y revisar antes que forzar. Escribe por qué se detuvo y aparecerá la dirección para volver a avanzar.',
    'No escondas la debilidad que señala esta carta invertida. Cuéntaselo con sinceridad a alguien cercano: recibir ayuda es el primer paso para desenredarlo.',
  ],
  reversedCaution: [
    'Una decisión apresurada o un acto movido por la emoción apretará el nudo. Deja reposar la decisión de hoy un día y vuelve a mirarla.',
    'Revisa si repites el mismo error. Las excusas más familiares regresan en silencio.',
  ],
  reversedKeywords: [
    ['Sombra', 'Revisión', 'Pausa'],
    ['Retraso', 'Desvío', 'Soltar'],
    ['Interior', 'Límite', 'Reajuste'],
    ['Apego', 'Desequilibrio', 'Desapego'],
  ],
  position: {
    card: 'Léela como el mensaje que conviene escuchar primero hoy.',
    past: 'En la posición «Pasado», lee la huella de las elecciones ya hechas.',
    present: 'En la posición «Presente», lee dónde estás ahora y tu estado de ánimo.',
    future: 'En la posición «Futuro», lee la corriente que está por llegar.',
    current: 'En la posición «Situación», lee el centro de lo que ocurre ahora.',
    hidden: 'En la posición «Factor oculto», lee una influencia decisiva que aún no se ve.',
    advice: 'En la posición «Consejo», lee la acción más necesaria ahora.',
    influence: 'En la posición «Influencia», lee el empuje de las personas y del entorno.',
    outcome: 'En la posición «Resultado», lee hacia dónde va esta corriente.',
  },
  topicLens: {
    love: {
      upright:
        'Desde el amor y las relaciones, {card} refleja el ritmo entre dos personas y los límites del corazón.',
      reversed:
        'Desde la relación, {card} invertida muestra sentimientos no dichos o expectativas que no coinciden, proyectando sombra entre ambos.',
    },
    work: {
      upright:
        'Desde el trabajo y el crecimiento, {card} muestra el criterio que separa el papel actual de la próxima oportunidad.',
      reversed:
        'Desde el trabajo, {card} invertida revela agotamiento y pérdida de rumbo antes que resultados: baja el ritmo y fija de nuevo tu criterio.',
    },
    money: {
      upright:
        'Desde el dinero y la inversión, {card} refleja el flujo de ingresos y gastos y cuándo merece la pena asumir riesgo.',
      reversed:
        'Desde el dinero, {card} invertida muestra gastos que se escapan o una inversión apresurada acumulándose como una carga invisible.',
    },
    today: {
      upright:
        'Como dirección para hoy, {card} dice qué tocar primero y con qué actitud.',
      reversed:
        'Desde el día de hoy, {card} invertida revela tareas pospuestas y un ritmo de vida disperso como obstáculo.',
    },
  },
  topicAdvice: {
    love: 'En la relación, escucha hasta el final y haz una pregunta breve en vez de suponer.',
    work: 'En el trabajo, aplaza la gran decisión y termina bien una cosa pequeña hoy.',
    money: 'Con el dinero, frena el gasto impulsivo y anota en papel los gastos fijos y los ingresos.',
    today: 'Hoy termina primero la tarea más pequeña y deja que cuerpo y mente descansen con el tiempo restante.',
  },
  fiveSynthesis: [
    'Las cinco cartas dibujan un mapa: la situación actual, su causa oculta, el consejo, la fuerza del entorno y el resultado. Lo que se ve en la superficie puede diferir de la causa real: mira primero la carta «Factor oculto».',
    'Las cinco cartas muestran, en orden, dónde estás, qué está oculto, qué elegir y hacia dónde empuja el entorno el desenlace. La carta de resultado no es un destino fijo, sino una dirección que se abre con tu actitud de ahora.',
  ],
  fiveFlow:
    'Desde {c1} en «{p1}», {c2} en «{p2}» descubre la causa oculta y {c3} en «{p3}» ofrece el camino. La corriente pasa por {c4} en «{p4}» y lleva a {c5} en «{p5}».',
}

const fr: TarotUpgradeContent = {
  reversedCore: [
    '{card} apparaît renversée : l’énergie lumineuse de la carte s’est tournée vers l’intérieur. Même si tout paraît bloqué, c’est le moment de regarder la racine dans l’ombre.',
    '{card} est à l’envers. La force qu’elle désigne est fatiguée ou déviée : au lieu de pousser plus fort, nommez précisément le point qui a dérapé.',
  ],
  reversedAdvice: [
    'Reculer d’un pas pour examiner vaut mieux que forcer. Notez pourquoi cela s’est arrêté et la direction pour repartir apparaîtra.',
    'Ne cachez pas la faiblesse que montre cette carte renversée. Dites-le honnêtement à quelqu’un de proche : recevoir de l’aide est le premier pas pour dénouer.',
  ],
  reversedCaution: [
    'Une décision pressée ou un geste guidé par l’émotion resserrera le nœud. Laissez reposer la décision d’aujourd’hui un jour avant de la revoir.',
    'Vérifiez si vous répétez la même erreur. Les excuses les plus familières reviennent en silence.',
  ],
  reversedKeywords: [
    ['Ombre', 'Examen', 'Pause'],
    ['Retard', 'Décalage', 'Relâcher'],
    ['Intérieur', 'Limite', 'Réajustement'],
    ['Attachement', 'Déséquilibre', 'Lâcher-prise'],
  ],
  position: {
    card: 'Lis-la comme le message à écouter en premier aujourd’hui.',
    past: 'Dans la position « Passé », lis la trace des choix déjà faits.',
    present: 'Dans la position « Présent », lis où tu te tiens maintenant et ton état d’esprit.',
    future: 'Dans la position « Futur », lis le courant qui va arriver.',
    current: 'Dans la position « Situation », lis le centre de ce qui se passe.',
    hidden: 'Dans la position « Facteur caché », lis une influence décisive encore invisible.',
    advice: 'Dans la position « Conseil », lis l’action la plus nécessaire maintenant.',
    influence: 'Dans la position « Influence », lis la force des personnes et du cadre autour de toi.',
    outcome: 'Dans la position « Résultat », lis vers quel terme va ce courant.',
  },
  topicLens: {
    love: {
      upright:
        'Du point de vue de l’amour et des relations, {card} reflète le rythme entre deux personnes et les limites du cœur.',
      reversed:
        'Du point de vue de la relation, {card} renversée montre des sentiments tus ou des attentes décalées qui projettent une ombre entre vous.',
    },
    work: {
      upright:
        'Du point de vue du travail et de la croissance, {card} montre le critère qui sépare le rôle actuel de la prochaine occasion.',
      reversed:
        'Du point de vue du travail, {card} renversée révèle l’épuisement et la perte de cap avant les résultats : ralentissez et reposez votre critère.',
    },
    money: {
      upright:
        'Du point de vue de l’argent et de l’investissement, {card} reflète le flux des revenus et des dépenses et le moment où le risque vaut la peine.',
      reversed:
        'Du point de vue de l’argent, {card} renversée montre des dépenses qui fuient ou un investissement hâtif qui s’accumule en charge invisible.',
    },
    today: {
      upright:
        'Comme direction du jour, {card} dit ce qu’il faut toucher en premier et l’état d’esprit à garder.',
      reversed:
        'Du point de vue du jour, {card} renversée révèle des tâches remises et un rythme de vie dispersé comme obstacle d’aujourd’hui.',
    },
  },
  topicAdvice: {
    love: 'Dans la relation, écoutez l’autre jusqu’au bout et posez une courte question plutôt que de supposer.',
    work: 'Au travail, différez la grande décision et terminez proprement une petite chose aujourd’hui.',
    money: 'Côté argent, arrêtez les achats impulsifs et notez sur papier les charges fixes et les entrées.',
    today: 'Aujourd’hui, terminez d’abord la plus petite tâche et laissez corps et esprit se reposer sur le temps restant.',
  },
  fiveSynthesis: [
    'Les cinq cartes dessinent une carte : la situation présente, sa cause cachée, le conseil, la force de l’entourage et le résultat. Ce qui se voit en surface peut différer de la cause réelle : regardez d’abord la carte « Facteur caché ».',
    'Les cinq cartes montrent, dans l’ordre, où vous êtes, ce qui est caché, ce qu’il faut choisir et vers où l’entourage pousse le dénouement. La carte du résultat n’est pas un destin figé mais une direction qui s’ouvre avec votre attitude d’aujourd’hui.',
  ],
  fiveFlow:
    'En partant de {c1} en « {p1} », {c2} en « {p2} » dévoile la cause cachée et {c3} en « {p3} » propose la voie. Le courant passe ensuite par {c4} en « {p4} » et mène à {c5} en « {p5} ».',
}

const de: TarotUpgradeContent = {
  reversedCore: [
    '{card} steht umgekehrt: Die helle Kraft der Karte hat sich nach innen gewandt. An der Oberfläche wirkt alles stockend, doch jetzt gilt es, die Wurzel im Schatten zu betrachten.',
    '{card} liegt kopfüber. Die Kraft, auf die sie zeigt, ist müde oder vom Kurs abgekommen. Statt stärker zu drücken, benenne genau den einen Punkt, der ins Rutschen geraten ist.',
  ],
  reversedAdvice: [
    'Einen Schritt zurückzutreten und zu prüfen bringt jetzt mehr als Vorwärtsdrängen. Schreib auf, warum es stockt, und die Richtung zum Weitergehen zeigt sich.',
    'Verbirg die Schwäche, auf die diese umgekehrte Karte zeigt, nicht. Sag es einem nahestehenden Menschen ehrlich – Hilfe anzunehmen ist der erste Schritt zum Lösen.',
  ],
  reversedCaution: [
    'Eine hastige Entscheidung oder eine von Gefühlen getriebene Handlung zieht den Knoten fester. Lass die heutige Entscheidung einen Tag liegen und sieh sie dann erneut an.',
    'Prüfe, ob du denselben Fehler wiederholst. Die vertrautesten Ausreden kehren am leisesten zurück.',
  ],
  reversedKeywords: [
    ['Schatten', 'Prüfung', 'Pause'],
    ['Verzögerung', 'Fehltritt', 'Lösen'],
    ['Inneres', 'Grenze', 'Neuordnung'],
    ['Anhaftung', 'Ungleichgewicht', 'Loslassen'],
  ],
  position: {
    card: 'Lies sie als die Botschaft, die du heute zuerst aufnehmen solltest.',
    past: 'In der Position „Vergangenheit“ lies die Spur bereits getroffener Entscheidungen.',
    present: 'In der Position „Gegenwart“ lies, wo du jetzt stehst und wie du innerlich gestimmt bist.',
    future: 'In der Position „Zukunft“ lies den Fluss, der bald kommt.',
    current: 'In der Position „Situation“ lies die Mitte dessen, was gerade geschieht.',
    hidden: 'In der Position „Verborgener Faktor“ lies einen entscheidenden, noch unsichtbaren Einfluss.',
    advice: 'In der Position „Rat“ lies die jetzt wichtigste Handlung.',
    influence: 'In der Position „Einfluss“ lies die Kraft der Menschen und des Umfelds um dich.',
    outcome: 'In der Position „Ergebnis“ lies, wohin dieser Fluss führt.',
  },
  topicLens: {
    love: {
      upright:
        'Aus Sicht von Liebe und Beziehung spiegelt {card} das Tempo zwischen zwei Menschen und die Grenzen des Herzens.',
      reversed:
        'Aus Sicht der Beziehung zeigt {card} umgekehrt unausgesprochene Gefühle oder auseinanderlaufende Erwartungen, die einen Schatten zwischen euch werfen.',
    },
    work: {
      upright:
        'Aus Sicht von Arbeit und Wachstum zeigt {card} den Maßstab, der die heutige Rolle von der nächsten Chance trennt.',
      reversed:
        'Aus Sicht der Arbeit offenbart {card} umgekehrt Erschöpfung und Richtungsverlust noch vor den Ergebnissen – geh langsamer und setze deinen Maßstab neu.',
    },
    money: {
      upright:
        'Aus Sicht von Geld und Investition spiegelt {card} den Fluss von Einnahmen und Ausgaben und den Zeitpunkt, an dem Risiko sich lohnt.',
      reversed:
        'Aus Sicht des Geldes zeigt {card} umgekehrt undichte Ausgaben oder eine übereilte Investition, die sich als unsichtbare Last anhäuft.',
    },
    today: {
      upright:
        'Als Richtung für heute sagt {card}, was du zuerst anfassen solltest und mit welcher Haltung.',
      reversed:
        'Aus Sicht des heutigen Tages zeigt {card} umgekehrt aufgeschobene Aufgaben und einen zerstreuten Tagesrhythmus als heutiges Hindernis.',
    },
  },
  topicAdvice: {
    love: 'Hör in der Beziehung bis zum Ende zu und stelle lieber eine kurze Frage, als zu vermuten.',
    work: 'Verschiebe bei der Arbeit die große Entscheidung und bring heute eine kleine Sache sauber zu Ende.',
    money: 'Stoppe beim Geld Impulskäufe und schreib Fixkosten und Eingänge auf Papier, um sie zu sehen.',
    today: 'Erledige heute zuerst die kleinste Aufgabe und lass Körper und Geist in der übrigen Zeit ruhen.',
  },
  fiveSynthesis: [
    'Die fünf Karten zeichnen eine Karte: die jetzige Lage, ihre verborgene Ursache, den Rat, die Kraft des Umfelds und das Ergebnis. Was an der Oberfläche erscheint, kann sich von der wahren Ursache unterscheiden – sieh dir zuerst die Karte „Verborgener Faktor“ an.',
    'Fünf Karten zeigen der Reihe nach, wo du stehst, was verborgen ist, was zu wählen ist und wohin das Umfeld das Ende drückt. Die Ergebniskarte ist kein festes Schicksal, sondern eine Richtung, die sich mit deiner heutigen Haltung öffnet.',
  ],
  fiveFlow:
    'Ausgehend von {c1} bei „{p1}“ deckt {c2} bei „{p2}“ die verborgene Ursache auf, und {c3} bei „{p3}“ weist den Weg. Der Fluss führt über {c4} bei „{p4}“ hin zu {c5} bei „{p5}“.',
}

const pt: TarotUpgradeContent = {
  reversedCore: [
    '{card} está invertida: a energia luminosa da carta voltou-se para dentro. Mesmo que tudo pareça parado, agora é o momento de olhar a raiz na sombra.',
    '{card} está de cabeça para baixo. A força que ela aponta está cansada ou fora de rumo; em vez de empurrar mais, nomeie com precisão o ponto que escapou da linha.',
  ],
  reversedAdvice: [
    'Recuar um passo e revisar vale mais do que forçar. Escreva por que parou e a direção para voltar a andar aparece.',
    'Não esconda a fraqueza que esta carta invertida aponta. Conte com sinceridade a alguém próximo: receber ajuda é o primeiro passo para desatar.',
  ],
  reversedCaution: [
    'Uma decisão apressada ou um ato movido pela emoção aperta o nó. Deixe a decisão de hoje descansar um dia e olhe de novo.',
    'Veja se está repetindo o mesmo erro. As desculpas mais familiares voltam em silêncio.',
  ],
  reversedKeywords: [
    ['Sombra', 'Revisão', 'Pausa'],
    ['Atraso', 'Desvio', 'Soltar'],
    ['Interior', 'Limite', 'Reajuste'],
    ['Apego', 'Desequilíbrio', 'Desapego'],
  ],
  position: {
    card: 'Leia-a como a mensagem a escutar primeiro hoje.',
    past: 'Na posição «Passado», leia o rastro das escolhas já feitas.',
    present: 'Na posição «Presente», leia onde você está agora e seu estado de espírito.',
    future: 'Na posição «Futuro», leia a corrente que está para chegar.',
    current: 'Na posição «Situação», leia o centro do que acontece agora.',
    hidden: 'Na posição «Fator oculto», leia uma influência decisiva ainda invisível.',
    advice: 'Na posição «Conselho», leia a ação mais necessária agora.',
    influence: 'Na posição «Influência», leia a força das pessoas e do ambiente ao seu redor.',
    outcome: 'Na posição «Resultado», leia para onde esta corrente vai.',
  },
  topicLens: {
    love: {
      upright:
        'Pelo olhar do amor e das relações, {card} reflete o ritmo entre duas pessoas e os limites do coração.',
      reversed:
        'Pelo olhar da relação, {card} invertida mostra sentimentos não ditos ou expectativas desencontradas, lançando sombra entre vocês.',
    },
    work: {
      upright:
        'Pelo olhar do trabalho e do crescimento, {card} mostra o critério que separa o papel atual da próxima oportunidade.',
      reversed:
        'Pelo olhar do trabalho, {card} invertida revela cansaço e perda de rumo antes dos resultados: desacelere e refaça seu critério.',
    },
    money: {
      upright:
        'Pelo olhar do dinheiro e do investimento, {card} reflete o fluxo de entradas e gastos e quando vale correr o risco.',
      reversed:
        'Pelo olhar do dinheiro, {card} invertida mostra gastos que vazam ou um investimento apressado acumulando-se como carga invisível.',
    },
    today: {
      upright:
        'Como direção para hoje, {card} diz o que tocar primeiro e com que postura.',
      reversed:
        'Pelo olhar do dia de hoje, {card} invertida revela tarefas adiadas e um ritmo de vida disperso como obstáculo.',
    },
  },
  topicAdvice: {
    love: 'Na relação, ouça até o fim e faça uma pergunta curta em vez de supor.',
    work: 'No trabalho, adie a grande decisão e termine bem uma coisa pequena hoje.',
    money: 'Com o dinheiro, pare os gastos por impulso e anote no papel os gastos fixos e as entradas.',
    today: 'Hoje, termine primeiro a tarefa menor e deixe corpo e mente descansarem no tempo que sobrar.',
  },
  fiveSynthesis: [
    'As cinco cartas desenham um mapa: a situação atual, a causa oculta, o conselho, a força do entorno e o resultado. O que aparece na superfície pode diferir da causa real — olhe primeiro a carta «Fator oculto».',
    'As cinco cartas mostram, em ordem, onde você está, o que está oculto, o que escolher e para onde o entorno empurra o desfecho. A carta de resultado não é um destino fixo, mas uma direção que se abre com sua atitude de agora.',
  ],
  fiveFlow:
    'Partindo de {c1} em «{p1}», {c2} em «{p2}» revela a causa oculta e {c3} em «{p3}» oferece o caminho. A corrente passa por {c4} em «{p4}» e leva a {c5} em «{p5}».',
}

const hi: TarotUpgradeContent = {
  reversedCore: [
    '{card} उलटा है: कार्ड की उजली ऊर्जा भीतर की ओर मुड़ गई है। ऊपर से सब ठहरा दिखे तो भी अब परछाईं के भीतर जड़ को देखने का समय है।',
    '{card} उलटा पड़ा है। जिस शक्ति की ओर यह संकेत करता है वह थकी या भटकी हुई है; ज़ोर लगाने के बजाय उस एक बिंदु को ठीक से पहचानें जो लाइन से हट गया है।',
  ],
  reversedAdvice: [
    'आगे धकेलने से अच्छा है एक कदम पीछे हटकर जाँचें। क्यों रुका, यह लिखें और फिर आगे बढ़ने की दिशा दिखने लगेगी।',
    'उलटे कार्ड की ओर इशारा की गई कमज़ोरी छिपाएँ नहीं। किसी निकट व्यक्ति को ईमानदारी से बताएँ — सहायता लेना ही खोलने का पहला कदम है।',
  ],
  reversedCaution: [
    'जल्दबाज़ी का निर्णय या भावना में बहा कदम गाँठ को और कस देगा। आज के निर्णय को एक दिन रखकर फिर देखें।',
    'देखें कि कहीं वही गलती दोहराई नहीं जा रही। सबसे परिचित बहाने सबसे चुपचाप लौटते हैं।',
  ],
  reversedKeywords: [
    ['छाया', 'समीक्षा', 'ठहराव'],
    ['देरी', 'भटकाव', 'खोलना'],
    ['भीतर', 'सीमा', 'पुनर्गठन'],
    ['आसक्ति', 'असंतुलन', 'विराग'],
  ],
  position: {
    card: 'इसे आज सबसे पहले मन में उतारने वाले संदेश के रूप में पढ़ें।',
    past: '‘अतीत’ स्थान में बीते चुनावों की छोड़ी छाप पढ़ें।',
    present: '‘वर्तमान’ स्थान में आपका आज का ठिकाना और मनोदशा पढ़ें।',
    future: '‘भविष्य’ स्थान में आने वाली धारा पढ़ें।',
    current: '‘स्थिति’ स्थान में अभी चल रही बात का केंद्र पढ़ें।',
    hidden: '‘छिपा कारक’ स्थान में अभी दिखाई न देने वाला निर्णायक प्रभाव पढ़ें।',
    advice: '‘सलाह’ स्थान में अभी सबसे ज़रूरी कदम पढ़ें।',
    influence: '‘आसपास का प्रभाव’ स्थान में आसपास के लोगों और वातावरण की शक्ति पढ़ें।',
    outcome: '‘परिणाम’ स्थान में इस धारा का गंतव्य पढ़ें।',
  },
  topicLens: {
    love: {
      upright:
        'प्रेम और संबंधों की दृष्टि से {card} दो लोगों के बीच की गति और दिल की सीमाओं को दर्शाता है।',
      reversed:
        'संबंधों की दृष्टि से उलटा {card} अनकही भावनाएँ या अलग-अलग अपेक्षाएँ दिखाता है, जो बीच में परछाईं डालती हैं।',
    },
    work: {
      upright:
        'काम और विकास की दृष्टि से {card} वह मानदंड दिखाता है जो आज की भूमिका को अगले अवसर से अलग करता है।',
      reversed:
        'काम की दृष्टि से उलटा {card} परिणामों से पहले थकान और दिशा की हानि दिखाता है — गति घटाएँ और मानदंड फिर से तय करें।',
    },
    money: {
      upright:
        'धन और निवेश की दृष्टि से {card} आय-खर्च की धारा और जोखिम लेने योग्य समय दर्शाता है।',
      reversed:
        'धन की दृष्टि से उलटा {card} चुपके से निकलते खर्च या जल्दबाज़ी के निवेश को अनदेखा बोझ बनते दिखाता है।',
    },
    today: {
      upright:
        'आज की दिशा के रूप में {card} बताता है कि सबसे पहले किसे हाथ लगाना है और कैसा मन रखना है।',
      reversed:
        'आज की दृष्टि से उलटा {card} टाले हुए काम और बिखरी दिनचर्या को आज की बाधा बताता है।',
    },
  },
  topicAdvice: {
    love: 'संबंध में सामने वाले की बात पूरी सुनें और अनुमान के बजाय एक छोटा प्रश्न पूछें।',
    work: 'काम में बड़ा निर्णय टालें और आज पूरा हो सकने वाला एक छोटा काम ठीक से निपटाएँ।',
    money: 'धन में आवेगपूर्ण खर्च रोकें और तय खर्च तथा आय कागज़ पर लिखकर देखें।',
    today: 'आज सबसे छोटा काम पहले पूरा करें और बचे समय में तन-मन को आराम दें।',
  },
  fiveSynthesis: [
    'पाँच कार्ड एक नक्शा बनाते हैं: अभी की स्थिति, उसका छिपा कारण, सलाह, आसपास की शक्ति और परिणाम। ऊपर दिखने वाली समस्या असली कारण से अलग हो सकती है — पहले ‘छिपा कारक’ कार्ड देखें।',
    'पाँच कार्ड क्रम से बताते हैं कि आप कहाँ खड़े हैं, क्या छिपा है, क्या चुनना है और आसपास का प्रभाव अंत को किस ओर धकेलता है। परिणाम कार्ड तय नियति नहीं, बल्कि आज के रवैये से खुलने वाली दिशा है।',
  ],
  fiveFlow:
    '‘{p1}’ के {c1} से शुरू होकर ‘{p2}’ का {c2} छिपा कारण खोलता है और ‘{p3}’ का {c3} मार्ग बताता है। धारा ‘{p4}’ के {c4} से होकर ‘{p5}’ के {c5} तक पहुँचती है।',
}

const vi: TarotUpgradeContent = {
  reversedCore: [
    '{card} lật ngược: năng lượng sáng của lá bài hướng vào bên trong. Bề ngoài có vẻ đứng yên, nhưng đây là lúc nhìn vào gốc rễ trong bóng tối.',
    '{card} bị đặt ngược. Sức mạnh lá bài chỉ tới đang mệt hoặc lệch hướng, nên thay vì cố đẩy tới, hãy chỉ ra thật đúng một điểm đã trượt khỏi hàng.',
  ],
  reversedAdvice: [
    'Lùi một bước để rà soát lúc này lợi hơn là cố tiến. Viết ra vì sao bị dừng, hướng đi tiếp sẽ hiện ra.',
    'Đừng giấu điểm yếu mà lá ngược này chỉ ra. Hãy thành thật kể với một người thân — nhận được giúp đỡ là bước đầu để gỡ nút.',
  ],
  reversedCaution: [
    'Một quyết định vội hay hành động theo cảm xúc sẽ thắt nút chặt hơn. Hãy để quyết định hôm nay qua một ngày rồi xem lại.',
    'Xem lại xem bạn có đang lặp lại cùng một lỗi không. Những lý do quen thuộc nhất thường quay lại lặng lẽ nhất.',
  ],
  reversedKeywords: [
    ['Bóng tối', 'Rà soát', 'Dừng lại'],
    ['Chậm trễ', 'Lệch bước', 'Tháo gỡ'],
    ['Nội tâm', 'Ranh giới', 'Sắp xếp lại'],
    ['Bám chấp', 'Mất cân bằng', 'Buông bỏ'],
  ],
  position: {
    card: 'Hãy đọc như thông điệp cần khắc vào lòng đầu tiên hôm nay.',
    past: 'Ở vị trí ‘Quá khứ’, hãy đọc dấu vết những lựa chọn đã qua.',
    present: 'Ở vị trí ‘Hiện tại’, hãy đọc nơi bạn đang đứng và tâm thế hiện giờ.',
    future: 'Ở vị trí ‘Tương lai’, hãy đọc dòng chảy sắp tới.',
    current: 'Ở vị trí ‘Tình hình’, hãy đọc trung tâm của điều đang diễn ra.',
    hidden: 'Ở vị trí ‘Yếu tố ẩn’, hãy đọc một tác động quyết định còn chưa lộ diện.',
    advice: 'Ở vị trí ‘Lời khuyên’, hãy đọc hành động cần nhất lúc này.',
    influence: 'Ở vị trí ‘Ảnh hưởng xung quanh’, hãy đọc sức tác động của người và môi trường quanh bạn.',
    outcome: 'Ở vị trí ‘Kết quả’, hãy đọc nơi dòng chảy này đang hướng tới.',
  },
  topicLens: {
    love: {
      upright:
        'Qua lăng kính tình yêu và quan hệ, {card} phản chiếu nhịp độ giữa hai người và ranh giới của trái tim.',
      reversed:
        'Qua lăng kính quan hệ, {card} ngược cho thấy cảm xúc chưa nói hoặc kỳ vọng lệch nhau đang phủ bóng giữa hai người.',
    },
    work: {
      upright:
        'Qua lăng kính công việc và phát triển, {card} cho thấy chuẩn mực phân định vai trò hôm nay với cơ hội tiếp theo.',
      reversed:
        'Qua lăng kính công việc, {card} ngược lộ ra sự kiệt sức và mất hướng trước cả thành quả — hãy chậm lại và đặt lại chuẩn mực.',
    },
    money: {
      upright:
        'Qua lăng kính tiền bạc và đầu tư, {card} phản chiếu dòng thu chi và thời điểm đáng để nhận rủi ro.',
      reversed:
        'Qua lăng kính tiền bạc, {card} ngược cho thấy chi tiêu rò rỉ hay khoản đầu tư vội đang chồng thành gánh nặng vô hình.',
    },
    today: {
      upright:
        'Là phương hướng cho hôm nay, {card} cho biết việc cần chạm tới trước và tâm thế nên giữ.',
      reversed:
        'Qua lăng kính hôm nay, {card} ngược lộ ra việc trì hoãn và nhịp sống rối loạn như chướng ngại của ngày.',
    },
  },
  topicAdvice: {
    love: 'Trong quan hệ, hãy nghe người kia đến hết và hỏi một câu ngắn thay vì phỏng đoán.',
    work: 'Trong công việc, hãy hoãn quyết định lớn và hoàn thành gọn một việc nhỏ hôm nay.',
    money: 'Về tiền bạc, dừng chi tiêu bốc đồng và viết ra giấy khoản cố định cùng tiền vào.',
    today: 'Hôm nay hãy xong việc nhỏ nhất trước và để thân tâm nghỉ ngơi trong thời gian còn lại.',
  },
  fiveSynthesis: [
    'Năm lá bài vẽ nên một bản đồ: tình hình hiện tại, nguyên nhân ẩn, lời khuyên, sức ảnh hưởng xung quanh và kết quả. Điều thấy bề ngoài có thể khác nguyên nhân thật — hãy để ý lá ‘Yếu tố ẩn’ trước tiên.',
    'Năm lá lần lượt cho thấy bạn đang đứng đâu, điều gì còn ẩn, nên chọn gì và ảnh hưởng xung quanh đẩy kết cục về phía nào. Lá kết quả không phải số phận cố định mà là hướng mở ra theo thái độ hôm nay.',
  ],
  fiveFlow:
    'Từ {c1} ở ‘{p1}’, {c2} ở ‘{p2}’ mở ra nguyên nhân ẩn và {c3} ở ‘{p3}’ chỉ ra lối đi. Dòng chảy đi qua {c4} ở ‘{p4}’ rồi dẫn tới {c5} ở ‘{p5}’.',
}

const th: TarotUpgradeContent = {
  reversedCore: [
    '{card} อยู่ในท่ากลับด้าน: พลังสว่างของไพ่หันเข้าด้านใน ถึงภายนอกจะดูหยุดนิ่ง แต่นี่คือเวลาที่ควรมองรากในเงามืดก่อน',
    '{card} ถูกคว่ำลง พลังที่ไพ่ชี้ไปนั้นเหนื่อยหรือเบี่ยงทางไปแล้ว อย่าเพิ่งฝืนดัน แต่ระบุจุดหนึ่งที่หลุดออกจากแนวให้ชัด',
  ],
  reversedAdvice: [
    'ตอนนี้ถอยหนึ่งก้าวมาตรวจสอบจะได้ผลกว่าการฝืนไปข้างหน้า จดว่าเพราะอะไรถึงหยุด แล้วทิศทางที่จะไปต่อจะปรากฏ',
    'อย่าซ่อนจุดอ่อนที่ไพ่กลับด้านชี้อยู่ ลองบอกคนใกล้ตัวอย่างตรงไปตรงมา การรับความช่วยเหลือคือก้าวแรกของการคลายปม',
  ],
  reversedCaution: [
    'การตัดสินใจรีบร้อนหรือการทำตามอารมณ์จะทำให้ปมแน่นขึ้น พักการตัดสินใจวันนี้ไว้หนึ่งวันแล้วค่อยกลับมาดูใหม่',
    'ลองทบทวนว่ากำลังทำผิดซ้ำเดิมหรือไม่ ข้ออ้างที่คุ้นเคยที่สุดจะกลับมาอย่างเงียบที่สุด',
  ],
  reversedKeywords: [
    ['เงามืด', 'ทบทวน', 'หยุดพัก'],
    ['ล่าช้า', 'หลุดแนว', 'คลายปม'],
    ['ภายใน', 'ขอบเขต', 'จัดระเบียบ'],
    ['ยึดติด', 'ไม่สมดุล', 'ปล่อยวาง'],
  ],
  position: {
    card: 'อ่านเป็นข้อความแรกที่ควรน้อมรับวันนี้',
    past: 'ในตำแหน่ง ‘อดีต’ อ่านร่องรอยของทางเลือกที่ผ่านมา',
    present: 'ในตำแหน่ง ‘ปัจจุบัน’ อ่านจุดที่คุณยืนอยู่และสภาพใจตอนนี้',
    future: 'ในตำแหน่ง ‘อนาคต’ อ่านกระแสที่กำลังจะมาถึง',
    current: 'ในตำแหน่ง ‘สถานการณ์’ อ่านศูนย์กลางของสิ่งที่กำลังเกิดขึ้น',
    hidden: 'ในตำแหน่ง ‘ปัจจัยซ่อนเร้น’ อ่านอิทธิพลสำคัญที่ยังไม่ปรากฏ',
    advice: 'ในตำแหน่ง ‘คำแนะนำ’ อ่านการกระทำที่จำเป็นที่สุดตอนนี้',
    influence: 'ในตำแหน่ง ‘อิทธิพลรอบตัว’ อ่านพลังของคนและสภาพแวดล้อมรอบคุณ',
    outcome: 'ในตำแหน่ง ‘ผลลัพธ์’ อ่านปลายทางที่กระแสนี้มุ่งไป',
  },
  topicLens: {
    love: {
      upright:
        'เมื่อมองผ่านความรักและความสัมพันธ์ {card} สะท้อนจังหวะระหว่างสองคนและขอบเขตของหัวใจ',
      reversed:
        'เมื่อมองผ่านความสัมพันธ์ {card} กลับด้านเผยความรู้สึกที่ไม่ได้พูดหรือความคาดหวังที่คลาดกัน ซึ่งทอดเงาระหว่างกัน',
    },
    work: {
      upright:
        'เมื่อมองผ่านงานและการเติบโต {card} แสดงเกณฑ์ที่แบ่งบทบาทวันนี้กับโอกาสถัดไป',
      reversed:
        'เมื่อมองผ่านงาน {card} กลับด้านเผยความเหนื่อยล้าและการหลงทิศก่อนผลลัพธ์ — ลดความเร็วและตั้งเกณฑ์ใหม่',
    },
    money: {
      upright:
        'เมื่อมองผ่านเงินและการลงทุน {card} สะท้อนกระแสรายรับรายจ่ายและจังหวะที่ควรรับความเสี่ยง',
      reversed:
        'เมื่อมองผ่านเงิน {card} กลับด้านเผยรายจ่ายที่รั่วไหลหรือการลงทุนรีบร้อนที่ทับถมเป็นภาระมองไม่เห็น',
    },
    today: {
      upright:
        'ในฐานะทิศทางของวันนี้ {card} บอกสิ่งที่ควรลงมือก่อนและกรอบใจที่ควรถือ',
      reversed:
        'เมื่อมองผ่านวันนี้ {card} กลับด้านเผยงานที่ผัดไว้และจังหวะชีวิตที่กระจัดกระจายเป็นอุปสรรคของวัน',
    },
  },
  topicAdvice: {
    love: 'ในความสัมพันธ์ ฟังอีกฝ่ายจนจบและถามสั้น ๆ แทนการเดา',
    work: 'ในงาน เลื่อนการตัดสินใจใหญ่ไว้ก่อนและทำสิ่งเล็ก ๆ หนึ่งอย่างให้เสร็จเรียบร้อยวันนี้',
    money: 'เรื่องเงิน หยุดใช้จ่ายตามอารมณ์ แล้วจดค่าใช้จ่ายประจำและรายรับลงกระดาษให้เห็นชัด',
    today: 'วันนี้ทำสิ่งที่เล็กที่สุดให้เสร็จก่อน แล้วใช้เวลาที่เหลือให้กายและใจได้พัก',
  },
  fiveSynthesis: [
    'ไพ่ห้าใบวาดแผนที่หนึ่งผืน: สถานการณ์ตอนนี้ สาเหตุที่ซ่อนอยู่ คำแนะนำ พลังรอบตัว และผลลัพธ์ สิ่งที่เห็นผิวเผินอาจต่างจากสาเหตุจริง — ควรดูไพ่ ‘ปัจจัยซ่อนเร้น’ ก่อน',
    'ไพ่ห้าใบแสดงตามลำดับว่าคุณยืนตรงไหน มีอะไรซ่อนอยู่ ควรเลือกอะไร และอิทธิพลรอบตัวดันจุดจบไปทางใด ไพ่ผลลัพธ์ไม่ใช่ชะตาที่ตายตัว แต่เป็นทิศทางที่เปิดตามท่าทีของวันนี้',
  ],
  fiveFlow:
    'เริ่มจาก {c1} ที่ ‘{p1}’ แล้ว {c2} ที่ ‘{p2}’ เผยสาเหตุที่ซ่อนอยู่ และ {c3} ที่ ‘{p3}’ ชี้ทางให้ กระแสนี้ผ่าน {c4} ที่ ‘{p4}’ ไปสู่ {c5} ที่ ‘{p5}’',
}

const id: TarotUpgradeContent = {
  reversedCore: [
    '{card} muncul terbalik: energi terang kartu ini menghadap ke dalam. Meski di permukaan tampak berhenti, sekarang saatnya melihat akar di dalam bayangan.',
    '{card} berada dalam posisi terbalik. Kekuatan yang ditunjuknya sedang lelah atau melenceng, jadi daripada mendorong lebih keras, sebut dengan tepat satu titik yang tergelincir.',
  ],
  reversedAdvice: [
    'Mundur selangkah untuk memeriksa lebih berguna daripada memaksa maju. Tuliskan mengapa berhenti, dan arah untuk melanjutkan akan tampak.',
    'Jangan menyembunyikan kelemahan yang ditunjuk kartu terbalik ini. Ceritakan jujur kepada orang terdekat: menerima bantuan adalah langkah pertama untuk menguraikannya.',
  ],
  reversedCaution: [
    'Keputusan yang tergesa atau tindakan yang terbawa emosi akan mengencangkan simpul. Biarkan keputusan hari ini mengendap sehari lalu tinjau lagi.',
    'Periksa apakah Anda mengulangi kesalahan yang sama. Alasan yang paling akrab kembali paling diam-diam.',
  ],
  reversedKeywords: [
    ['Bayangan', 'Pemeriksaan', 'Jeda'],
    ['Tertunda', 'Melenceng', 'Melepas'],
    ['Batin', 'Batas', 'Penataan ulang'],
    ['Keterikatan', 'Ketidakseimbangan', 'Melepaskan'],
  ],
  position: {
    card: 'Bacalah sebagai pesan yang perlu diresapi pertama hari ini.',
    past: 'Di posisi ‘Masa lalu’, bacalah jejak pilihan yang sudah dibuat.',
    present: 'Di posisi ‘Saat ini’, bacalah tempat Anda berdiri dan suasana hati sekarang.',
    future: 'Di posisi ‘Masa depan’, bacalah arus yang akan segera datang.',
    current: 'Di posisi ‘Situasi’, bacalah pusat dari apa yang sedang terjadi.',
    hidden: 'Di posisi ‘Faktor tersembunyi’, bacalah pengaruh penting yang belum terlihat.',
    advice: 'Di posisi ‘Saran’, bacalah tindakan yang paling dibutuhkan sekarang.',
    influence: 'Di posisi ‘Pengaruh sekitar’, bacalah kekuatan orang dan lingkungan di sekitar Anda.',
    outcome: 'Di posisi ‘Hasil’, bacalah ke mana arus ini menuju.',
  },
  topicLens: {
    love: {
      upright:
        'Lewat kacamata cinta dan hubungan, {card} memantulkan irama antara dua orang serta batas hati.',
      reversed:
        'Lewat kacamata hubungan, {card} terbalik menunjukkan perasaan yang tak terucap atau harapan yang tidak sejalan dan membayangi di antara kalian.',
    },
    work: {
      upright:
        'Lewat kacamata kerja dan pertumbuhan, {card} menunjukkan ukuran yang memisahkan peran hari ini dari peluang berikutnya.',
      reversed:
        'Lewat kacamata kerja, {card} terbalik menyingkap kelelahan dan hilang arah sebelum hasil — perlambat dan pasang lagi ukuran Anda.',
    },
    money: {
      upright:
        'Lewat kacamata uang dan investasi, {card} memantulkan arus pemasukan dan pengeluaran serta kapan risiko layak diambil.',
      reversed:
        'Lewat kacamata uang, {card} terbalik menunjukkan pengeluaran bocor atau investasi tergesa yang menumpuk menjadi beban tak terlihat.',
    },
    today: {
      upright:
        'Sebagai arah hari ini, {card} memberi tahu hal yang pertama disentuh dan sikap yang dibawa.',
      reversed:
        'Lewat kacamata hari ini, {card} terbalik menyingkap tugas tertunda dan irama hidup yang berserakan sebagai penghalang.',
    },
  },
  topicAdvice: {
    love: 'Dalam hubungan, dengarkan sampai selesai dan ajukan pertanyaan singkat daripada menduga.',
    work: 'Di pekerjaan, tunda keputusan besar dan tuntaskan satu hal kecil dengan rapi hari ini.',
    money: 'Soal uang, hentikan belanja impulsif dan tulis biaya tetap serta pemasukan di kertas.',
    today: 'Hari ini selesaikan tugas terkecil lebih dulu, lalu biarkan tubuh dan pikiran beristirahat.',
  },
  fiveSynthesis: [
    'Lima kartu menggambar satu peta: situasi sekarang, penyebab tersembunyi, saran, kekuatan sekitar, dan hasil. Yang tampak di permukaan bisa berbeda dari penyebab sebenarnya — perhatikan dulu kartu ‘Faktor tersembunyi’.',
    'Lima kartu menunjukkan berurutan: di mana Anda berdiri, apa yang tersembunyi, apa yang dipilih, dan ke arah mana lingkungan mendorong akhirnya. Kartu hasil bukan takdir tetap, melainkan arah yang terbuka sesuai sikap Anda sekarang.',
  ],
  fiveFlow:
    'Berawal dari {c1} di ‘{p1}’, {c2} di ‘{p2}’ membuka penyebab tersembunyi, dan {c3} di ‘{p3}’ menunjukkan jalan. Arus berlanjut melalui {c4} di ‘{p4}’ menuju {c5} di ‘{p5}’.',
}

const tl: TarotUpgradeContent = {
  reversedCore: [
    'Nakatayo nang baligtad ang {card}: ang maliwanag na lakas nito ay pumaloob. Kahit mukhang nakatigil sa labas, ngayon ang sandali para tingnan ang ugat sa loob ng anino.',
    'Nakabaliktad ang {card}. Ang lakas na itinuturo nito ay pagod o lumihis na, kaya sa halip na itulak pa nang masigla, tukuyin nang eksakto ang isang puntong nadulas sa linya.',
  ],
  reversedAdvice: [
    'Mas mabuti ngayong umatras muna at suriin kaysa pilitin. Isulat kung bakit tumigil, at lilitaw ang direksyong dapat tahakin.',
    'Huwag itago ang kahinaang itinuturo ng baligtad na kard. Sabihin nang tapat sa malapit sa iyo — ang pagtanggap ng tulong ang unang hakbang para makalag.',
  ],
  reversedCaution: [
    'Ang madalian o emosyonal na desisyon ay lalo lang maghihigpit sa buhol. Iwan muna nang isang araw ang desisyon ngayon at tingnan muli.',
    'Balikan kung inuulit mo ang parehong pagkakamali. Ang pinakakilalang dahilan ang pinakatahimik na bumabalik.',
  ],
  reversedKeywords: [
    ['Anino', 'Pagsusuri', 'Paghinto'],
    ['Antala', 'Lihis', 'Pagkalag'],
    ['Kalooban', 'Hangganan', 'Pag-aayos'],
    ['Kapit', 'Kawalan ng balanse', 'Pagbitaw'],
  ],
  position: {
    card: 'Basahin ito bilang mensaheng dapat unang pakinggan ngayon.',
    past: 'Sa puwestong ‘Nakaraan’, basahin ang bakas ng mga nagawang pagpili.',
    present: 'Sa puwestong ‘Kasalukuyan’, basahin ang kinatatayuan mo at kalagayan ng loob ngayon.',
    future: 'Sa puwestong ‘Hinaharap’, basahin ang takbong malapit nang dumating.',
    current: 'Sa puwestong ‘Sitwasyon’, basahin ang sentro ng nangyayari ngayon.',
    hidden: 'Sa puwestong ‘Nakatagong salik’, basahin ang mahalagang impluwensyang hindi pa nakikita.',
    advice: 'Sa puwestong ‘Payo’, basahin ang pinakamailangan na aksyon ngayon.',
    influence: 'Sa puwestong ‘Impluwensya sa paligid’, basahin ang lakas ng mga tao at kapaligiran sa paligid mo.',
    outcome: 'Sa puwestong ‘Resulta’, basahin kung saan patungo ang takbong ito.',
  },
  topicLens: {
    love: {
      upright:
        'Sa lente ng pag-ibig at relasyon, sinasalamin ng {card} ang bilis sa pagitan ng dalawang tao at ang hangganan ng puso.',
      reversed:
        'Sa lente ng relasyon, ipinapakita ng baligtad na {card} ang hindi nasabing damdamin o magkaibang inaasahan na nagdadag ng anino sa inyong dalawa.',
    },
    work: {
      upright:
        'Sa lente ng trabaho at paglago, ipinapakita ng {card} ang pamantayang naghihiwalay sa tungkulin ngayon at sa susunod na pagkakataon.',
      reversed:
        'Sa lente ng trabaho, inilalantad ng baligtad na {card} ang pagod at pagkawala ng direksyon bago pa man ang resulta — bagalan at itakda muli ang pamantayan.',
    },
    money: {
      upright:
        'Sa lente ng pera at pamumuhunan, sinasalamin ng {card} ang agos ng kita at gastos at kung kailan sulit ang panganib.',
      reversed:
        'Sa lente ng pera, ipinapakita ng baligtad na {card} ang tumutulong gastos o nagmamadaling pamumuhunan na nagiging hindi nakikitang pasanin.',
    },
    today: {
      upright:
        'Bilang direksyon ngayong araw, sinasabi ng {card} ang unang dapat hawakan at ang ugali na dapat dalhin.',
      reversed:
        'Sa lente ng araw ngayon, inilalantad ng baligtad na {card} ang mga ipinagpalibang gawain at magulong ritmo ng buhay bilang sagabal.',
    },
  },
  topicAdvice: {
    love: 'Sa relasyon, pakinggan hanggang dulo ang kausap at magtanong nang maikli sa halip na maghula.',
    work: 'Sa trabaho, ipagpaliban ang malaking desisyon at tapusin nang maayos ang isang maliit na bagay ngayon.',
    money: 'Sa pera, pigilan ang impulsive na gastos at isulat sa papel ang mga fixed na bayarin at pumapasok.',
    today: 'Ngayon, tapusin muna ang pinakamaliit na gawain at hayaang magpahinga ang katawan at isip sa natitirang oras.',
  },
  fiveSynthesis: [
    'Ang limang kard ay gumuguhit ng isang mapa: ang sitwasyon ngayon, ang nakatagong sanhi, ang payo, ang lakas sa paligid, at ang resulta. Maaaring iba ang nakikita sa ibabaw sa tunay na sanhi — tingnan muna ang kard na ‘Nakatagong salik’.',
    'Ang limang kard ay nagpapakita nang sunud-sunod: kung saan ka nakatayo, ano ang nakatago, ano ang pipiliin, at saan itinutulak ng paligid ang wakas. Ang kard ng resulta ay hindi takdang kapalaran kundi direksyong bumubukas ayon sa ugali mo ngayon.',
  ],
  fiveFlow:
    'Mula sa {c1} sa ‘{p1}’, inilalantad ng {c2} sa ‘{p2}’ ang nakatagong sanhi, at nagbibigay ng daan ang {c3} sa ‘{p3}’. Dumadaan ang takbo sa {c4} sa ‘{p4}’ at patungo sa {c5} sa ‘{p5}’.',
}

const tr: TarotUpgradeContent = {
  reversedCore: [
    '{card} ters duruyor: kartın aydınlık enerjisi içe dönmüş. Yüzeyde her şey durmuş görünse de şimdi gölgenin içindeki köke bakma zamanı.',
    '{card} baş aşağı gelmiş. İşaret ettiği güç yorgun ya da rotasından sapmış; daha çok zorlamak yerine çizgiden kayan o tek noktayı tam olarak adlandır.',
  ],
  reversedAdvice: [
    'Şimdi bir adım geri çekilip gözden geçirmek, ileri itmekten daha faydalı. Neden durduğunu yaz, yeniden yürüyeceğin yön belirir.',
    'Bu ters kartın gösterdiği zayıflığı saklama. Yakınındaki birine dürüstçe anlat — yardım almak çözmeye giden ilk adımdır.',
  ],
  reversedCaution: [
    'Acele bir karar ya da duyguyla atılan adım düğümü daha da sıkar. Bugünün kararını bir gün bekletip yeniden bak.',
    'Aynı hatayı tekrarlıyor musun diye kontrol et. En tanıdık bahaneler en sessizce geri döner.',
  ],
  reversedKeywords: [
    ['Gölge', 'Gözden geçirme', 'Duraklama'],
    ['Gecikme', 'Sapma', 'Çözme'],
    ['İç dünya', 'Sınır', 'Yeniden düzen'],
    ['Bağlılık', 'Dengesizlik', 'Bırakma'],
  ],
  position: {
    card: 'Onu bugün ilk olarak içine sindireceğin mesaj gibi oku.',
    past: '‘Geçmiş’ konumunda yapılmış seçimlerin bıraktığı izi oku.',
    present: '‘Şimdi’ konumunda bugün nerede durduğunu ve iç hâlini oku.',
    future: '‘Gelecek’ konumunda yakında gelecek akışı oku.',
    current: '‘Durum’ konumunda şu anda olanın merkezini oku.',
    hidden: '‘Gizli etken’ konumunda henüz görünmeyen belirleyici bir etkiyi oku.',
    advice: '‘Tavsiye’ konumunda şu an en çok gereken eylemi oku.',
    influence: '‘Çevre etkisi’ konumunda çevrendeki insanların ve ortamın gücünü oku.',
    outcome: '‘Sonuç’ konumunda bu akışın nereye gittiğini oku.',
  },
  topicLens: {
    love: {
      upright:
        'Aşk ve ilişki gözüyle bakınca {card}, iki kişi arasındaki hızı ve kalbin sınırlarını yansıtır.',
      reversed:
        'İlişki gözüyle ters {card}, söylenmemiş duyguları ya da birbirine uymayan beklentileri gösterir ve aranıza gölge düşürür.',
    },
    work: {
      upright:
        'İş ve gelişim gözüyle bakınca {card}, bugünkü rolü bir sonraki fırsattan ayıran ölçütü gösterir.',
      reversed:
        'İş gözüyle ters {card}, sonuçlardan önce tükenmişliği ve yön kaybını açığa çıkarır — yavaşla ve ölçütünü yeniden kur.',
    },
    money: {
      upright:
        'Para ve yatırım gözüyle bakınca {card}, gelir gider akışını ve risk almaya değer anı yansıtır.',
      reversed:
        'Para gözüyle ters {card}, sızan harcamaları ya da acele bir yatırımın görünmeyen yük olarak birikmesini gösterir.',
    },
    today: {
      upright:
        'Bugünün yönü olarak {card}, ilk dokunulacak işi ve taşınacak tutumu söyler.',
      reversed:
        'Bugünün gözüyle ters {card}, ertelenen işleri ve dağılmış yaşam ritmini bugünün engeli olarak gösterir.',
    },
  },
  topicAdvice: {
    love: 'İlişkide karşındakini sonuna kadar dinle ve tahmin etmek yerine kısa bir soru sor.',
    work: 'İşte büyük kararı ertele ve bugün bitirebileceğin küçük bir işi düzgünce bitir.',
    money: 'Parada dürtüsel harcamayı durdur; sabit giderleri ve geleni kâğıda yazıp gözünle gör.',
    today: 'Bugün önce en küçük işi bitir, kalan zamanda bedenine ve zihnine dinlenme ver.',
  },
  fiveSynthesis: [
    'Beş kart tek bir harita çizer: şimdiki durum, gizli nedeni, tavsiye, çevrenin gücü ve sonuç. Yüzeyde görünen, gerçek nedenden farklı olabilir — önce ‘Gizli etken’ kartına dikkat et.',
    'Beş kart sırayla nerede durduğunu, neyin gizli olduğunu, neyi seçeceğini ve çevrenin sonu hangi yöne ittiğini gösterir. Sonuç kartı sabit bir kader değil, bugünkü tutumunla açılan bir yöndür.',
  ],
  fiveFlow:
    '‘{p1}’ konumundaki {c1} ile başlar; ‘{p2}’ konumundaki {c2} gizli nedeni açar ve ‘{p3}’ konumundaki {c3} yolu gösterir. Akış ‘{p4}’ konumundaki {c4} üzerinden ‘{p5}’ konumundaki {c5}’e ulaşır.',
}

const ar: TarotUpgradeContent = {
  reversedCore: [
    'تقف {card} مقلوبة: طاقتها المضيئة انطوت إلى الداخل. قد يبدو الظاهر متوقفًا، لكن الآن وقت النظر إلى الجذر داخل الظل.',
    '{card} مقلوبة رأسًا على عقب. القوة التي تشير إليها متعبة أو منحرفة، فبدلًا من الدفع أكثر، سمِّ بدقة النقطة الواحدة التي انزلقت عن مسارها.',
  ],
  reversedAdvice: [
    'التراجع خطوة للمراجعة أنفع الآن من الإصرار على التقدم. اكتب سبب التوقف وستظهر لك وجهة الحركة من جديد.',
    'لا تخفِ الضعف الذي تشير إليه البطاقة المقلوبة. أخبر شخصًا قريبًا بصدق — قبول المساعدة هو أول خطوة لفك العقدة.',
  ],
  reversedCaution: [
    'القرار المتسرع أو التصرف المدفوع بالعاطفة يشدد العقدة. اترك قرار اليوم يومًا كاملًا ثم انظر إليه من جديد.',
    'راجع إن كنت تكرر الخطأ نفسه. الأعذار الأكثر ألفة هي التي تعود بأهدأ صوت.',
  ],
  reversedKeywords: [
    ['ظل', 'مراجعة', 'توقف'],
    ['تأخير', 'انحراف', 'حل'],
    ['باطن', 'حدود', 'إعادة ترتيب'],
    ['تعلق', 'اختلال', 'تخلٍّ'],
  ],
  position: {
    card: 'اقرأها كرسالة أولى ينبغي أن تستقر في القلب اليوم.',
    past: 'في موضع «الماضي»، اقرأ أثر الخيارات التي مضت.',
    present: 'في موضع «الحاضر»، اقرأ أين تقف الآن وحال قلبك.',
    future: 'في موضع «المستقبل»، اقرأ التيار القادم قريبًا.',
    current: 'في موضع «الوضع»، اقرأ مركز ما يجري الآن.',
    hidden: 'في موضع «العامل الخفي»، اقرأ تأثيرًا حاسمًا لم يظهر بعد.',
    advice: 'في موضع «النصيحة»، اقرأ الخطوة الأكثر حاجة الآن.',
    influence: 'في موضع «تأثير المحيط»، اقرأ قوة الناس والبيئة من حولك.',
    outcome: 'في موضع «النتيجة»، اقرأ إلى أين يتجه هذا التيار.',
  },
  topicLens: {
    love: {
      upright:
        'من منظور الحب والعلاقات، تعكس {card} إيقاع الخطوة بين شخصين وحدود القلب.',
      reversed:
        'من منظور العلاقة، تُظهر {card} المقلوبة مشاعر لم تُقل أو توقعات متباعدة تُلقي ظلًا بينكما.',
    },
    work: {
      upright:
        'من منظور العمل والنمو، تُظهر {card} المعيار الذي يفصل دور اليوم عن الفرصة القادمة.',
      reversed:
        'من منظور العمل، تكشف {card} المقلوبة الإنهاك وفقدان الاتجاه قبل النتائج — أبطئ وأعد ضبط معيارك.',
    },
    money: {
      upright:
        'من منظور المال والاستثمار، تعكس {card} تدفق الدخل والإنفاق ومتى يستحق الخطر أن يُؤخذ.',
      reversed:
        'من منظور المال، تُظهر {card} المقلوبة إنفاقًا يتسرب أو استثمارًا متعجلًا يتراكم كعبء لا يُرى.',
    },
    today: {
      upright:
        'باتجاه اليوم، تخبرك {card} بما ينبغي أن تلمسه أولًا وبالحالة التي تحملها.',
      reversed:
        'من منظور اليوم، تكشف {card} المقلوبة الأعمال المؤجلة وإيقاع الحياة المشتت كعائق اليوم.',
    },
  },
  topicAdvice: {
    love: 'في العلاقة، استمع للآخر حتى النهاية واسأل سؤالًا قصيرًا بدلًا من التخمين.',
    work: 'في العمل، أجّل القرار الكبير وأنجز اليوم أمرًا صغيرًا واحدًا بإتقان.',
    money: 'في المال، أوقف الإنفاق الاندفاعي واكتب على الورق المصاريف الثابتة والدخل.',
    today: 'اليوم أنجز أصغر مهمة أولًا، واترك للجسد والذهن راحة في الوقت المتبقي.',
  },
  fiveSynthesis: [
    'البطاقات الخمس ترسم خريطة واحدة: الوضع الآن، سببه الخفي، النصيحة، قوة المحيط، ثم النتيجة. ما يظهر على السطح قد يختلف عن السبب الحقيقي — انظر أولًا إلى بطاقة «العامل الخفي».',
    'تُظهر البطاقات الخمس بالترتيب: أين تقف، وما هو مخفي، وماذا تختار، وإلى أي جهة يدفع المحيط الخاتمة. بطاقة النتيجة ليست قدرًا ثابتًا بل اتجاهًا يُفتح بحسب موقفك الآن.',
  ],
  fiveFlow:
    'بدءًا من {c1} في «{p1}»، يكشف {c2} في «{p2}» السبب الخفي ويرشد {c3} في «{p3}» إلى الطريق. ثم يمر التيار عبر {c4} في «{p4}» ليصل إلى {c5} في «{p5}».',
}

const bn: TarotUpgradeContent = {
  reversedCore: [
    '{card} উল্টো অবস্থায় আছে: কার্ডের আলোকিত শক্তি ভেতরের দিকে মোড় নিয়েছে। বাইরে সব থেমে থাকা মনে হলেও এখন ছায়ার ভেতর মূল কারণটি দেখার সময়।',
    '{card} মাথা নিচু করে পড়ে আছে। এটি যে শক্তির দিকে ইশারা করে তা ক্লান্ত বা পথভ্রষ্ট, তাই আরও জোরে ঠেলার বদলে রেখা থেকে সরে যাওয়া সেই একটি বিন্দুকে ঠিকভাবে চিহ্নিত করুন।',
  ],
  reversedAdvice: [
    'এগিয়ে ঠেলার চেয়ে এক পা সরে গিয়ে পরীক্ষা করা এখন বেশি ফলদায়ক। কেন থেমেছে তা লিখুন, আবার চলার দিক ফুটে উঠবে।',
    'উল্টো কার্ড যে দুর্বলতার দিকে ইশারা করে তা লুকাবেন না। কাছের কাউকে সৎভাবে বলুন — সাহায্য নেওয়াই খুলে দেওয়ার প্রথম পদক্ষেপ।',
  ],
  reversedCaution: [
    'তাড়াহুড়োর সিদ্ধান্ত বা আবেগে নেওয়া পদক্ষেপ গিঁট আরও শক্ত করবে। আজকের সিদ্ধান্ত একদিন রেখে আবার দেখুন।',
    'একই ভুল ফেরত করছেন কি না দেখে নিন। সবচেয়ে চেনা অজুহাতগুলোই সবচেয়ে নীরবে ফিরে আসে।',
  ],
  reversedKeywords: [
    ['ছায়া', 'পর্যালোচনা', 'থামা'],
    ['বিলম্ব', 'বিচ্যুতি', 'খোলা'],
    ['ভেতর', 'সীমা', 'পুনর্গঠন'],
    ['আসক্তি', 'অসামঞ্জস্য', 'বিসর্জন'],
  ],
  position: {
    card: 'এটি আজ সবার আগে হৃদয়ে নেওয়ার বার্তা হিসেবে পড়ুন।',
    past: '‘অতীত’ অবস্থানে আগের সিদ্ধান্তের রেখে যাওয়া ছাপ পড়ুন।',
    present: '‘বর্তমান’ অবস্থানে আজ আপনি কোথায় দাঁড়িয়ে আছেন ও মনের ভাব পড়ুন।',
    future: '‘ভবিষ্যৎ’ অবস্থানে আসন্ন ধারা পড়ুন।',
    current: '‘পরিস্থিতি’ অবস্থানে এখন যা ঘটছে তার কেন্দ্র পড়ুন।',
    hidden: '‘লুকানো উপাদান’ অবস্থানে এখনও অদৃশ্য নির্ণায়ক প্রভাব পড়ুন।',
    advice: '‘পরামর্শ’ অবস্থানে এখন সবচেয়ে দরকারি কাজটি পড়ুন।',
    influence: '‘চারপাশের প্রভাব’ অবস্থানে আশপাশের মানুষ ও পরিবেশের শক্তি পড়ুন।',
    outcome: '‘ফলাফল’ অবস্থানে এই ধারা কোন দিকে যাচ্ছে তা পড়ুন।',
  },
  topicLens: {
    love: {
      upright:
        'প্রেম ও সম্পর্কের চোখে {card} দুইজনের গতি ও হৃদয়ের সীমারেখার প্রতিফলন ঘটায়।',
      reversed:
        'সম্পর্কের চোখে উল্টো {card} না-বলা অনুভূতি বা মিলছে না এমন প্রত্যাশা দেখায়, যা দুজনের মধ্যে ছায়া ফেলে।',
    },
    work: {
      upright:
        'কাজ ও বিকাশের চোখে {card} আজকের ভূমিকা ও পরের সুযোগকে আলাদা করা মাপকাঠি দেখায়।',
      reversed:
        'কাজের চোখে উল্টো {card} ফলাফলের আগেই ক্লান্তি ও দিকহারা অবস্থা প্রকাশ করে — গতি কমান ও মাপকাঠি নতুন করে ঠিক করুন।',
    },
    money: {
      upright:
        'টাকা ও বিনিয়োগের চোখে {card} আয়-ব্যয়ের ধারা আর ঝুঁকি নেওয়ার উপযুক্ত সময়ের প্রতিফলন ঘটায়।',
      reversed:
        'টাকার চোখে উল্টো {card} চোরা খরচ বা তাড়াহুড়োর বিনিয়োগ অদৃশ্য বোঝা হয়ে জমতে থাকা দেখায়।',
    },
    today: {
      upright:
        'আজকের দিক হিসেবে {card} প্রথমে কোথায় হাত দিতে হবে ও কী মনোভাব নিতে হবে তা বলে।',
      reversed:
        'আজকের চোখে উল্টো {card} পিছিয়ে দেওয়া কাজ ও এলোমেলো জীবনের ছন্দকে আজকের বাধা হিসেবে দেখায়।',
    },
  },
  topicAdvice: {
    love: 'সম্পর্কে অন্যজনের কথা শেষ পর্যন্ত শুনুন এবং অনুমানের বদলে ছোট একটা প্রশ্ন করুন।',
    work: 'কাজে বড় সিদ্ধান্ত পিছিয়ে দিন এবং আজ শেষ করা যায় এমন ছোট একটি কাজ ভালোভাবে শেষ করুন।',
    money: 'টাকায় আবেগের বশে খরচ থামান এবং স্থায়ী খরচ ও আয় কাগজে লিখে চোখে দেখুন।',
    today: 'আজ সবচেয়ে ছোট কাজটি আগে শেষ করুন, বাকি সময়ে শরীর ও মনকে বিশ্রাম দিন।',
  },
  fiveSynthesis: [
    'পাঁচটি কার্ড একটি মানচিত্র আঁকে: বর্তমান পরিস্থিতি, তার লুকানো কারণ, পরামর্শ, চারপাশের শক্তি এবং ফলাফল। বাইরে যা দেখা যায় তা আসল কারণ থেকে আলাদা হতে পারে — আগে ‘লুকানো উপাদান’ কার্ডটি দেখুন।',
    'পাঁচটি কার্ড ক্রমে দেখায় আপনি কোথায় দাঁড়িয়ে আছেন, কী লুকানো, কী বাছবেন এবং চারপাশের প্রভাব পরিণতিকে কোন দিকে ঠেলছে। ফলাফলের কার্ড নির্দিষ্ট নিয়তি নয়, বরং আজকের মনোভাবে খুলে যাওয়া দিক।',
  ],
  fiveFlow:
    '‘{p1}’-এর {c1} থেকে শুরু করে ‘{p2}’-এর {c2} লুকানো কারণ প্রকাশ করে এবং ‘{p3}’-এর {c3} পথ দেখায়। ধারা ‘{p4}’-এর {c4} হয়ে ‘{p5}’-এর {c5}-এ পৌঁছায়।',
}

const ru: TarotUpgradeContent = {
  reversedCore: [
    '{card} стоит перевёрнутой: светлая сила карты обращена внутрь. На поверхности всё может выглядеть застывшим, но сейчас время заглянуть в корень внутри тени.',
    '{card} перевёрнута. Сила, на которую она указывает, устала или сбилась с курса, поэтому вместо того чтобы давить сильнее, точно назовите одну точку, которая сошла с линии.',
  ],
  reversedAdvice: [
    'Шагнуть назад и проверить сейчас полезнее, чем продавливать. Запишите, почему всё остановилось, и направление снова проявится.',
    'Не прячьте слабость, на которую указывает эта перевёрнутая карта. Честно расскажите близкому человеку — принять помощь и есть первый шаг к развязке.',
  ],
  reversedCaution: [
    'Поспешное решение или поступок под властью эмоций затянут узел крепче. Дайте сегодняшнему решению отлежаться день и посмотрите снова.',
    'Проверьте, не повторяете ли вы ту же ошибку. Самые привычные оправдания возвращаются тише всего.',
  ],
  reversedKeywords: [
    ['Тень', 'Проверка', 'Пауза'],
    ['Задержка', 'Сбой', 'Развязка'],
    ['Внутреннее', 'Граница', 'Перестройка'],
    ['Привязанность', 'Дисбаланс', 'Отпускание'],
  ],
  position: {
    card: 'Читайте её как послание, которое стоит принять первым сегодня.',
    past: 'В позиции «Прошлое» читайте след уже сделанных выборов.',
    present: 'В позиции «Настоящее» читайте, где вы стоите сейчас и каково ваше состояние.',
    future: 'В позиции «Будущее» читайте течение, которое вот-вот придёт.',
    current: 'В позиции «Ситуация» читайте центр происходящего сейчас.',
    hidden: 'В позиции «Скрытый фактор» читайте решающее влияние, которое ещё не видно.',
    advice: 'В позиции «Совет» читайте самое нужное действие сейчас.',
    influence: 'В позиции «Влияние окружения» читайте силу людей и среды вокруг вас.',
    outcome: 'В позиции «Итог» читайте, куда ведёт это течение.',
  },
  topicLens: {
    love: {
      upright:
        'В свете любви и отношений {card} отражает темп между двумя людьми и границы сердца.',
      reversed:
        'В свете отношений перевёрнутая {card} показывает невысказанные чувства или несовпадающие ожидания, бросающие тень между вами.',
    },
    work: {
      upright:
        'В свете работы и роста {card} показывает меру, отделяющую сегодняшнюю роль от следующего шанса.',
      reversed:
        'В свете работы перевёрнутая {card} раскрывает истощение и потерю направления прежде результатов — замедлитесь и заново задайте меру.',
    },
    money: {
      upright:
        'В свете денег и инвестиций {card} отражает поток доходов и расходов и момент, когда риск оправдан.',
      reversed:
        'В свете денег перевёрнутая {card} показывает утекающие расходы или поспешное вложение, копящееся невидимым грузом.',
    },
    today: {
      upright:
        'Как направление на сегодня {card} говорит, за что взяться первым и с каким настроем.',
      reversed:
        'В свете сегодняшнего дня перевёрнутая {card} показывает отложенные дела и сбитый ритм жизни как препятствие дня.',
    },
  },
  topicAdvice: {
    love: 'В отношениях дослушайте собеседника до конца и задайте короткий вопрос вместо догадок.',
    work: 'В работе отложите большое решение и сегодня аккуратно завершите одно маленькое дело.',
    money: 'В деньгах остановите импульсные траты и выпишите на бумагу постоянные расходы и поступления.',
    today: 'Сегодня сначала завершите самое маленькое дело, а в оставшееся время дайте телу и уму отдохнуть.',
  },
  fiveSynthesis: [
    'Пять карт рисуют одну карту: нынешнюю ситуацию, её скрытую причину, совет, силу окружения и итог. Видимое на поверхности может отличаться от настоящей причины — сначала взгляните на карту «Скрытый фактор».',
    'Пять карт по порядку показывают, где вы стоите, что скрыто, что выбрать и куда окружение толкает развязку. Карта итога — не застывшая судьба, а направление, которое открывается вашей сегодняшней позицией.',
  ],
  fiveFlow:
    'Начиная с {c1} в «{p1}», {c2} в «{p2}» раскрывает скрытую причину, а {c3} в «{p3}» указывает путь. Затем поток проходит через {c4} в «{p4}» и ведёт к {c5} в «{p5}».',
}

export const TAROT_UPGRADE_CONTENT: Record<Language, TarotUpgradeContent> = {
  ko,
  en,
  ja,
  zh,
  es,
  fr,
  de,
  pt,
  hi,
  vi,
  th,
  id,
  tl,
  tr,
  ar,
  bn,
  ru,
}

export function getTarotUpgradeContent(language: Language): TarotUpgradeContent {
  return TAROT_UPGRADE_CONTENT[language] ?? TAROT_UPGRADE_CONTENT.en
}
