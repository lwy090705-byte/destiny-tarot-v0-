import type { Language } from './i18n'
import type { FortuneCategory, FortuneResult } from './types'
import { dailyDetailNew } from './daily-detail-new'

/**
 * 오늘의 운세 상세 문장 풀 (12개국어).
 * - 시간대별 흐름(오전·오후·밤)
 * - 오늘의 핵심 조언 / 피해야 할 행동
 * - 행운 아이템 / 행운 방위
 * - 영역별(총운·재물·직장·애정·대인·건강) 심층 풀이
 *
 * 같은 날·같은 프로필에는 같은 문장이 나오도록 시드로 고정 선택한다.
 */

export type DailyDetailContent = {
  morning: string[]
  afternoon: string[]
  night: string[]
  advice: string[]
  avoid: string[]
  items: string[]
  directions: string[]
  deep: Record<FortuneCategory, string[]>
}

export type DailyTimeSlot = {
  id: 'morning' | 'afternoon' | 'night'
  text: string
  score: number
}

export type DailyFortuneDetail = {
  overallScore: number
  timeFlow: DailyTimeSlot[]
  advice: string
  avoid: string
  lucky: { item: string; direction: string }
  deep: Record<FortuneCategory, string>
}

const ko: DailyDetailContent = {
  morning: [
    '오전은 머리가 맑고 판단이 빠른 시간입니다. 미뤄 둔 연락과 결제, 확인해야 할 숫자를 이 시간에 정리하면 하루 전체가 가벼워집니다.',
    '오전에는 예상하지 못한 연락이 올 수 있습니다. 급하게 답하기보다 한 번 더 읽고 필요한 것만 정확히 전달하면 신뢰를 얻습니다.',
    '오전의 기운은 정리에 맞춰져 있습니다. 책상 위, 휴대폰 알림, 할 일 목록 중 하나만 정리해도 오후의 집중력이 달라집니다.',
  ],
  afternoon: [
    '오후에는 사람과 부딪히는 장면이 생길 수 있습니다. 말의 속도를 조금 늦추고 상대의 의도를 먼저 확인하면 갈등이 대화로 바뀝니다.',
    '오후에는 몸이 먼저 지칠 수 있습니다. 짧게라도 자리에서 일어나 걷고 물 한 잔을 마시면 남은 일정을 무리 없이 소화합니다.',
    '오후의 흐름은 실행에 유리합니다. 미뤄 둔 결정을 오늘 안에 하나 끝내면 밤의 마음이 한결 편안해집니다.',
  ],
  night: [
    '밤에는 감정이 진하게 올라옵니다. 오늘 있었던 일을 기록으로 남기면 잠들기 전 마음이 정리되고 내일의 판단이 맑아집니다.',
    '밤은 관계의 온도를 확인하는 시간입니다. 짧은 안부 한 줄이 오래된 서먹함을 풀어 주는 하루입니다.',
    '밤에는 내일의 첫 일 하나만 정해 두세요. 내일 아침의 당신이 오늘 밤의 결정에 고마워할 것입니다.',
  ],
  advice: [
    '오늘 가장 잘한 일 세 가지를 저녁에 적어 보세요. 작은 성취를 확인하는 습관이 운을 붙잡는 힘이 됩니다.',
    '결정이 어렵다면 돈이 되는가, 마음이 편한가 두 가지만 기준으로 삼으세요. 나머지는 대부분 뒤따라옵니다.',
    '오늘은 남의 기대보다 내 컨디션을 먼저 챙기세요. 무리하지 않은 하루가 오래 가는 성과를 만듭니다.',
  ],
  avoid: [
    '기분에 따라 즉흥적으로 지르는 지출은 피하세요. 특히 밤늦은 온라인 결제는 다음 날 후회로 돌아오기 쉽습니다.',
    '확인되지 않은 소문이나 단정적인 말을 옮기는 일은 피하세요. 말이 돌아오는 속도가 생각보다 빠른 하루입니다.',
    '피곤한 상태에서의 계약·서명·약속은 피하고, 하루만 미뤄 다시 확인하세요.',
  ],
  items: ['금빛 펜', '은색 반지', '향초', '작은 화분', '손수건', '따뜻한 차'],
  directions: ['동쪽', '서쪽', '남쪽', '북쪽', '동남쪽', '동북쪽', '서남쪽', '서북쪽'],
  deep: {
    total: [
      '오늘의 총운은 속도보다 호흡에 있습니다. 아침에 세운 기준 하나를 저녁까지 지켜 내면 작은 성취가 하루 전체의 만족으로 번집니다.',
      '전체 흐름은 무난하지만 중간에 한 번 숨을 고르는 지점이 있습니다. 그때 무리하지 않으면 남은 시간이 훨씬 편안해집니다.',
    ],
    wealth: [
      '돈의 흐름은 들어오는 것보다 새는 곳을 살필 때 선명해집니다. 구독료·교통비·간식처럼 반복되는 지출을 한 번 점검해 보세요.',
      '오늘은 큰 결정보다 작은 현금 흐름을 정리하기 좋은 날입니다. 통장과 카드 내역을 확인하면 예상보다 여유가 생깁니다.',
    ],
    business: [
      '직장에서는 눈에 띄는 성과보다 정확한 보고가 신뢰를 만듭니다. 진행 상황을 한 줄로 정리해 공유하면 평가가 달라집니다.',
      '업무 흐름은 협업에서 풀립니다. 혼자 붙들고 있던 문제를 동료에게 짧게 설명하는 것만으로 해법이 보입니다.',
    ],
    love: [
      '애정운은 솔직한 표현에서 열립니다. 좋았다고 느낀 순간을 한 문장으로 전하면 상대는 훨씬 오래 기억합니다.',
      '관계의 온도는 작은 배려로 유지됩니다. 답장이 늦은 상대를 재촉하기보다 오늘 내 마음을 먼저 정리해 보세요.',
    ],
    relationships: [
      '대인운은 경청에서 좋아집니다. 오늘 만나는 사람의 말을 끊지 않고 들어 주면 예상치 못한 정보와 호의를 얻습니다.',
      '오래된 인연에서 반가운 소식이 올 수 있습니다. 먼저 안부를 전하면 관계가 다시 이어집니다.',
    ],
    health: [
      '건강은 수면 리듬에서 갈립니다. 오늘은 잠들기 30분 전 화면을 멀리하는 것만으로 컨디션이 달라집니다.',
      '몸의 신호가 평소보다 예민한 날입니다. 어깨와 허리를 가볍게 풀고 따뜻한 물을 자주 마셔 주세요.',
    ],
  },
}

const en: DailyDetailContent = {
  morning: [
    'Morning is when your head is clearest and decisions come fast. Clear the calls, payments and numbers you have been putting off now, and the whole day feels lighter.',
    'An unexpected message may arrive in the morning. Rather than replying in a rush, read it once more and pass on only what is needed — that is how trust is built.',
    'The morning energy favours tidying. Clear just one thing — the desk, the phone notifications, the to-do list — and the afternoon holds focus better.',
  ],
  afternoon: [
    'The afternoon may bring a clash with someone. Slow your words a little and check their intention first; a conflict can turn back into a conversation.',
    'Your body may tire first in the afternoon. Stand up, walk a little and drink water, even briefly, and the rest of the schedule goes down more easily.',
    'The afternoon current favours execution. Finish one postponed decision before the day ends, and the evening mind settles.',
  ],
  night: [
    'Feelings rise strongly at night. Writing down what happened today settles your mind before sleep and clears tomorrow’s judgement.',
    'Night is when you check the warmth of a relationship. A single short message can loosen an old awkwardness today.',
    'At night, decide just one first task for tomorrow. Tomorrow morning will thank tonight’s decision.',
  ],
  advice: [
    'Write down three things you did well today this evening. Noticing small achievements is what holds luck in place.',
    'If a decision is hard, use two criteria only: does it bring money, and does it bring peace of mind? Most of the rest follows.',
    'Today, look after your own condition before others’ expectations. A day that does not overreach produces results that last.',
  ],
  avoid: [
    'Avoid impulse spending driven by mood. Late-night online payments especially tend to return as regret the next day.',
    'Avoid passing on unconfirmed rumours or absolute statements. Words travel back faster than you think today.',
    'Avoid contracts, signatures and promises while tired — postpone them by a day and check again.',
  ],
  items: ['a gold pen', 'a silver ring', 'a scented candle', 'a small plant', 'a handkerchief', 'warm tea'],
  directions: ['East', 'West', 'South', 'North', 'Southeast', 'Northeast', 'Southwest', 'Northwest'],
  deep: {
    total: [
      'Today’s overall fortune lies in breathing rather than speed. Keep the one standard you set in the morning until evening, and a small achievement spreads into satisfaction for the whole day.',
      'The overall current is fair, but there is one moment in the middle to catch your breath. If you do not overreach there, the remaining hours run far more comfortably.',
    ],
    wealth: [
      'Money becomes clearer when you look at where it leaks rather than where it comes in. Check the repeating costs — subscriptions, transport, snacks — once.',
      'Today favours tidying small cash flow rather than big decisions. Looking through your account and card history usually uncovers more room than expected.',
    ],
    business: [
      'At work, accurate reporting builds trust more than a visible result. Share your progress in one clear line and the assessment changes.',
      'Work flows open through collaboration. Just explaining a problem briefly to a colleague can reveal the solution you were holding alone.',
    ],
    love: [
      'Romance opens through honest expression. Say the moment you felt good in one sentence, and the other person remembers it far longer.',
      'The temperature of a relationship is kept by small care. Rather than pressing someone who replied late, sort out your own heart first today.',
    ],
    relationships: [
      'Relationships improve through listening. Let the person you meet today speak without interruption, and you gain unexpected information and goodwill.',
      'Pleasant news may come from an old connection. Sending a greeting first reconnects the line.',
    ],
    health: [
      'Health is decided by sleep rhythm. Today, simply keeping screens away thirty minutes before bed changes your condition.',
      'Your body’s signals are more sensitive than usual. Loosen your shoulders and lower back lightly and drink warm water often.',
    ],
  },
}

const ja: DailyDetailContent = {
  morning: [
    '午前は頭が澄んで判断が速い時間です。後回しにしていた連絡や支払い、確認したい数字をこの時間に片づけると、一日全体が軽くなります。',
    '午前には思いがけない連絡が来るかもしれません。慌てて返すより、もう一度読んで必要なことだけ正確に伝えると信頼が生まれます。',
    '午前の気は「整理」に向いています。机の上、スマホの通知、やることリストのどれか一つを整えるだけで、午後の集中力が変わります。',
  ],
  afternoon: [
    '午後は人とぶつかる場面があるかもしれません。言葉の速さを少し落とし、相手の意図を先に確かめれば、衝突は会話に変わります。',
    '午後は体が先に疲れることがあります。短くても立ち上がって歩き、水を一杯飲めば、残りの予定を無理なくこなせます。',
    '午後の流れは実行に向いています。先延ばしにした決断を一つ今日中に終えれば、夜の心がぐっと楽になります。',
  ],
  night: [
    '夜は感情が濃く上がってきます。今日あったことを書き留めると、眠る前の心が整理され、明日の判断が澄みます。',
    '夜は関係の温度を確かめる時間です。短い安否の一行が、長くこじれた気まずさをほどく日です。',
    '夜は明日の最初の一事だけを決めておきましょう。明日の朝のあなたが、今夜の決断に感謝するはずです。',
  ],
  advice: [
    '今日うまくいったことを三つ、夕方に書いてみてください。小さな達成を確かめる習慣が運をつなぎ止める力になります。',
    '決断が難しいときは「お金になるか、心が楽か」の二つだけを基準にしてください。残りはたいてい後からついてきます。',
    '今日は他人の期待より自分のコンディションを先に整えましょう。無理のない一日が長く続く成果をつくります。',
  ],
  avoid: [
    '気分で衝動的に使うお金は避けてください。とくに夜遅いネット決済は、翌日の後悔になって戻りやすいです。',
    '確認していない噂や断定的な言葉を伝えるのは避けましょう。言葉が戻ってくる速さが、思ったより速い日です。',
    '疲れているときの契約・署名・約束は避け、一日延ばしてからもう一度確認してください。',
  ],
  items: ['金色のペン', '銀の指輪', 'アロマキャンドル', '小さな鉢植え', 'ハンカチ', '温かいお茶'],
  directions: ['東', '西', '南', '北', '南東', '北東', '南西', '北西'],
  deep: {
    total: [
      '今日の総運は速さより呼吸にあります。朝に決めた基準を一つ夕方まで守り抜けば、小さな達成が一日全体の満足に広がります。',
      '全体の流れは穏やかですが、途中に一度息を整える地点があります。そこで無理をしなければ、残りの時間はずっと楽になります。',
    ],
    wealth: [
      'お金の流れは入る額より漏れる場所を見たときに鮮明になります。サブスク、交通費、間食のような繰り返す支出を一度点検してください。',
      '今日は大きな決断より小さな資金の流れを整えるのに良い日です。通帳とカードの履歴を見ると、思った以上に余裕が見つかります。',
    ],
    business: [
      '仕事では目立つ成果より正確な報告が信頼を生みます。進み具合を一行にまとめて共有すると評価が変わります。',
      '仕事の流れは協働でひらきます。一人で抱えていた問題を同僚に短く説明するだけで解決策が見えます。',
    ],
    love: [
      '恋愛運は正直な表現からひらきます。良かったと感じた瞬間を一文で伝えると、相手はずっと長く覚えています。',
      '関係の温度は小さな気遣いで保たれます。返信が遅い相手をせかすより、今日は自分の気持ちを先に整えてみてください。',
    ],
    relationships: [
      '対人運は傾聴で良くなります。今日会う人の話を遮らずに聞けば、思いがけない情報と好意を得ます。',
      '古い縁から嬉しい知らせが来るかもしれません。先に安否を伝えると関係がまたつながります。',
    ],
    health: [
      '健康は睡眠リズムで決まります。今日は眠る30分前に画面から離れるだけでコンディションが変わります。',
      '体のサインがいつもより敏感な日です。肩と腰を軽くほぐし、温かい水をこまめに飲んでください。',
    ],
  },
}

const zh: DailyDetailContent = {
  morning: [
    '上午是头脑最清醒、判断最快的时间。把拖着没做的联系、付款和要核对的数字在这时处理好，一整天都会轻快起来。',
    '上午可能会有意外的联络。不要急着回复，再读一遍，只准确传达必要的内容，信任就会建立。',
    '上午的气场适合「整理」。桌面、手机通知、待办清单，只要整理其中一项，下午的专注力就会不同。',
  ],
  afternoon: [
    '下午可能出现与人摩擦的场面。把说话的节奏放慢一点，先确认对方的意图，冲突就能变回对话。',
    '下午身体可能先累。哪怕短暂地站起来走走、喝一杯水，剩下的日程也能从容完成。',
    '下午的流向有利于执行。今天内完成一件拖延的决定，晚上的心会轻松许多。',
  ],
  night: [
    '夜晚情绪会变得更浓。把今天发生的事记录下来，睡前的心会整理好，明天的判断也会清明。',
    '夜晚是确认关系温度的时间。一句短短的问候，就能化解长久的生疏。',
    '晚上只定下明天要做的第一件事吧。明天早上的你会感谢今晚的决定。',
  ],
  advice: [
    '傍晚时写下今天做得好的三件事。确认小小成就的习惯，是抓住运势的力量。',
    '决定困难时，只以两个标准衡量：能带来收入吗，心里安稳吗。其余大多会随后而来。',
    '今天先照顾自己的状态，而不是别人的期待。不过度勉强的一天，才能带来长久的结果。',
  ],
  avoid: [
    '避免因情绪冲动消费。尤其是深夜的线上付款，很容易变成第二天的后悔。',
    '避免传播未经确认的传闻或绝对化的说法。今天话语回传的速度比你想的快。',
    '疲惫时的签约、签字和承诺先避开，往后推一天再确认。',
  ],
  items: ['金色笔', '银戒指', '香薰蜡烛', '小盆栽', '手帕', '热茶'],
  directions: ['东方', '西方', '南方', '北方', '东南', '东北', '西南', '西北'],
  deep: {
    total: [
      '今日总运在于呼吸而非速度。把早上定下的一个标准守到晚上，小小的成就会扩散成一整天的满足。',
      '整体流向平稳，但中间有一次需要换气的地方。那时不过度勉强，剩下的时间会舒服得多。',
    ],
    wealth: [
      '看钱看清的地方在于漏出的口，而不是进来的数额。请检查订阅费、交通费、零食这类重复支出。',
      '今天适合整理小额现金流，而不是做重大决定。翻一遍账户和卡账单，往往能找到比预想更多的余地。',
    ],
    business: [
      '职场上，准确的汇报比亮眼的成果更能建立信任。把进度用一行讲清楚并分享，评价就会不同。',
      '工作的流向在协作中打开。把独自抓着的问题简短地讲给同事听，解法就会出现。',
    ],
    love: [
      '爱情运在坦率的表达中打开。把觉得好的瞬间用一句话说出来，对方会记得更久。',
      '关系的温度靠小小的体贴维持。与其催促回复慢的人，不如今天先整理自己的心。',
    ],
    relationships: [
      '人际运在倾听中变好。今天见面的人说话时不打断，就能得到意外的信息与好感。',
      '旧缘可能带来好消息。先送出问候，关系就会重新连上。',
    ],
    health: [
      '健康取决于睡眠节奏。今天只要在睡前30分钟远离屏幕，状态就会不同。',
      '今天身体的信号比平时更敏感。轻轻放松肩颈和腰部，常喝温水。',
    ],
  },
}

const es: DailyDetailContent = {
  morning: [
    'La mañana es la hora en que la cabeza está más clara y las decisiones llegan rápido. Ordena ahora las llamadas, los pagos y las cifras que has ido aplazando, y el día entero pesa menos.',
    'Por la mañana puede llegar un mensaje inesperado. En lugar de responder con prisa, léelo otra vez y transmite solo lo necesario: así se construye la confianza.',
    'La energía de la mañana favorece el orden. Ordena solo una cosa —el escritorio, las notificaciones del móvil, la lista de tareas— y la tarde mantendrá mejor la concentración.',
  ],
  afternoon: [
    'La tarde puede traer un roce con alguien. Baja un poco la velocidad de tus palabras y comprueba primero su intención: el conflicto puede volver a ser conversación.',
    'El cuerpo puede cansarse primero por la tarde. Levántate, camina un poco y bebe agua, aunque sea breve, y el resto de la agenda se hace con menos esfuerzo.',
    'La corriente de la tarde favorece la ejecución. Termina hoy una decisión aplazada y la mente de la noche se asienta.',
  ],
  night: [
    'Por la noche las emociones suben con fuerza. Escribir lo que pasó hoy ordena tu mente antes de dormir y aclara el juicio de mañana.',
    'La noche es el momento de comprobar la calidez de una relación. Un mensaje corto puede aflojar hoy una incomodidad antigua.',
    'Por la noche decide solo la primera tarea de mañana. La mañana agradecerá la decisión de esta noche.',
  ],
  advice: [
    'Escribe esta tarde tres cosas que hiciste bien hoy. Notar los pequeños logros es lo que sostiene la suerte.',
    'Si una decisión es difícil, usa solo dos criterios: ¿trae dinero? ¿trae tranquilidad? Casi todo lo demás viene después.',
    'Hoy cuida tu propio estado antes que las expectativas ajenas. Un día sin excesos produce resultados que duran.',
  ],
  avoid: [
    'Evita los gastos impulsivos por estado de ánimo. Los pagos online de madrugada, sobre todo, suelen volver como arrepentimiento al día siguiente.',
    'Evita transmitir rumores sin confirmar o afirmaciones absolutas. Hoy las palabras regresan más rápido de lo que crees.',
    'Evita contratos, firmas y promesas cuando estés cansado: aplázalos un día y vuelve a comprobar.',
  ],
  items: ['un bolígrafo dorado', 'un anillo de plata', 'una vela aromática', 'una planta pequeña', 'un pañuelo', 'té caliente'],
  directions: ['Este', 'Oeste', 'Sur', 'Norte', 'Sureste', 'Noreste', 'Suroeste', 'Noroeste'],
  deep: {
    total: [
      'La fortuna general de hoy está en la respiración más que en la velocidad. Mantén hasta la noche el único criterio que fijaste por la mañana y un logro pequeño se extiende en satisfacción para todo el día.',
      'La corriente general es favorable, pero hay un momento en medio para tomar aire. Si no te excedes ahí, las horas restantes fluyen mucho más cómodas.',
    ],
    wealth: [
      'El dinero se ve con claridad cuando miras por dónde se escapa y no solo cuánto entra. Revisa una vez los gastos que se repiten: suscripciones, transporte, aperitivos.',
      'Hoy conviene ordenar el flujo pequeño de caja más que tomar grandes decisiones. Revisar la cuenta y el historial de la tarjeta suele descubrir más margen del esperado.',
    ],
    business: [
      'En el trabajo, un informe preciso genera más confianza que un resultado llamativo. Comparte el avance en una sola línea clara y la valoración cambia.',
      'El trabajo se abre por la colaboración. Explicar brevemente a un colega el problema que sostenías solo ya deja ver la solución.',
    ],
    love: [
      'El amor se abre con la expresión sincera. Di en una frase el momento en que te sentiste bien y la otra persona lo recordará mucho más tiempo.',
      'La temperatura de una relación se mantiene con pequeños cuidados. En lugar de presionar a quien respondió tarde, ordena hoy tu propio corazón.',
    ],
    relationships: [
      'Las relaciones mejoran al escuchar. Deja hablar sin interrumpir a quien veas hoy y ganarás información y afecto inesperados.',
      'Puede llegar una buena noticia de un vínculo antiguo. Enviar tú el primer saludo vuelve a conectar la relación.',
    ],
    health: [
      'La salud se decide en el ritmo del sueño. Hoy basta con alejar las pantallas treinta minutos antes de dormir para notar el cambio.',
      'Hoy las señales del cuerpo están más sensibles de lo habitual. Suelta con suavidad hombros y zona lumbar y bebe agua tibia a menudo.',
    ],
  },
}

const fr: DailyDetailContent = {
  morning: [
    'Le matin, la tête est claire et les décisions viennent vite. Rangez maintenant les appels, les paiements et les chiffres que vous reportiez : toute la journée pèsera moins.',
    'Un message inattendu peut arriver le matin. Au lieu de répondre dans la précipitation, relisez-le et ne transmettez que l’essentiel : c’est ainsi que naît la confiance.',
    'L’énergie du matin favorise le rangement. Rangez une seule chose — le bureau, les notifications du téléphone, la liste des tâches — et l’après-midi gardera mieux sa concentration.',
  ],
  afternoon: [
    'L’après-midi peut apporter un accrochage. Ralentissez un peu vos mots et vérifiez d’abord l’intention de l’autre : le conflit peut redevenir une conversation.',
    'Le corps peut se fatiguer le premier l’après-midi. Levez-vous, marchez un peu et buvez de l’eau, même brièvement, et le reste de l’agenda passera plus aisément.',
    'Le courant de l’après-midi favorise l’exécution. Terminez aujourd’hui une décision reportée et l’esprit du soir s’apaise.',
  ],
  night: [
    'Le soir, les émotions montent fort. Écrire ce qui s’est passé aujourd’hui range l’esprit avant le sommeil et éclaircit le jugement de demain.',
    'Le soir est le moment de vérifier la chaleur d’une relation. Un message court peut desserrer aujourd’hui une gêne ancienne.',
    'Le soir, décidez seulement la première tâche de demain. Le matin remerciera la décision de ce soir.',
  ],
  advice: [
    'Notez ce soir trois choses que vous avez bien faites aujourd’hui. Remarquer les petites réussites est ce qui retient la chance.',
    'Si une décision est difficile, n’utilisez que deux critères : est-ce que cela apporte de l’argent, est-ce que cela apporte la paix de l’esprit ? Le reste suit le plus souvent.',
    'Aujourd’hui, prenez soin de votre état avant les attentes des autres. Une journée sans excès produit des résultats qui durent.',
  ],
  avoid: [
    'Évitez les dépenses impulsives liées à l’humeur. Les paiements en ligne tard le soir surtout reviennent souvent en regrets le lendemain.',
    'Évitez de transmettre des rumeurs non vérifiées ou des affirmations catégoriques. Aujourd’hui, les mots reviennent plus vite qu’on ne croit.',
    'Évitez contrats, signatures et promesses quand vous êtes fatigué : décalez d’un jour et vérifiez à nouveau.',
  ],
  items: ['un stylo doré', 'une bague en argent', 'une bougie parfumée', 'une petite plante', 'un mouchoir', 'un thé chaud'],
  directions: ['Est', 'Ouest', 'Sud', 'Nord', 'Sud-est', 'Nord-est', 'Sud-ouest', 'Nord-ouest'],
  deep: {
    total: [
      'La fortune générale du jour tient à la respiration plus qu’à la vitesse. Tenez jusqu’au soir le seul repère fixé le matin : une petite réussite s’étendra en satisfaction pour toute la journée.',
      'Le courant d’ensemble est correct, mais il y a un moment au milieu pour reprendre souffle. Si vous ne forcez pas là, les heures restantes coulent bien plus facilement.',
    ],
    wealth: [
      'L’argent devient clair quand on regarde par où il fuit plutôt que combien il entre. Vérifiez une fois les dépenses répétées : abonnements, transports, en-cas.',
      'Aujourd’hui, mieux vaut ranger les petits flux de trésorerie que prendre une grande décision. Relire le compte et l’historique de la carte révèle souvent plus de marge que prévu.',
    ],
    business: [
      'Au travail, un compte rendu précis crée plus de confiance qu’un résultat spectaculaire. Partagez l’avancement en une ligne claire et l’évaluation change.',
      'Le travail s’ouvre par la coopération. Expliquer brièvement à un collègue le problème que vous portiez seul laisse déjà apparaître la solution.',
    ],
    love: [
      'L’amour s’ouvre par une expression sincère. Dites en une phrase le moment où vous vous êtes senti bien : l’autre s’en souviendra bien plus longtemps.',
      'La température d’une relation se garde par de petits soins. Plutôt que de presser celui qui a répondu tard, rangez d’abord votre propre cœur aujourd’hui.',
    ],
    relationships: [
      'Les relations s’améliorent par l’écoute. Laissez parler sans couper la personne que vous rencontrez aujourd’hui et vous gagnerez informations et sympathie inattendues.',
      'Une bonne nouvelle peut venir d’un lien ancien. Envoyer vous-même le premier bonjour renoue le fil.',
    ],
    health: [
      'La santé se joue dans le rythme du sommeil. Aujourd’hui, écarter les écrans trente minutes avant de dormir suffit à changer la forme.',
      'Les signaux du corps sont plus sensibles que d’habitude aujourd’hui. Détendez légèrement épaules et bas du dos et buvez souvent de l’eau tiède.',
    ],
  },
}

const de: DailyDetailContent = {
  morning: [
    'Am Vormittag ist der Kopf am klarsten und Entscheidungen gehen schnell. Erledige jetzt die Anrufe, Zahlungen und Zahlen, die du aufgeschoben hast – der ganze Tag wird leichter.',
    'Am Vormittag kann eine unerwartete Nachricht kommen. Antworte nicht in Eile, lies sie noch einmal und gib nur das Nötige weiter – so entsteht Vertrauen.',
    'Die Energie des Vormittags begünstigt Ordnung. Räum nur eine Sache auf – den Schreibtisch, die Benachrichtigungen, die To-do-Liste – und der Nachmittag hält den Fokus besser.',
  ],
  afternoon: [
    'Am Nachmittag kann es zu einer Reibung mit jemandem kommen. Nimm etwas Tempo aus deinen Worten und prüfe zuerst die Absicht des anderen – der Konflikt kann wieder ein Gespräch werden.',
    'Der Körper wird am Nachmittag oft zuerst müde. Steh kurz auf, geh ein paar Schritte und trink Wasser – der restliche Tag läuft dann leichter.',
    'Der Nachmittag begünstigt das Umsetzen. Bring heute eine aufgeschobene Entscheidung zu Ende, und der Abend wird ruhiger.',
  ],
  night: [
    'Am Abend steigen die Gefühle stark an. Schreib auf, was heute war – das ordnet den Kopf vor dem Schlafen und klärt das Urteil von morgen.',
    'Der Abend ist die Zeit, die Wärme einer Beziehung zu prüfen. Eine kurze Nachricht kann heute eine alte Beklemmung lösen.',
    'Am Abend entscheide nur die erste Aufgabe für morgen. Der Morgen wird die Entscheidung von heute Nacht danken.',
  ],
  advice: [
    'Schreib heute Abend drei Dinge auf, die du gut gemacht hast. Kleine Erfolge zu bemerken ist die Kraft, die Glück festhält.',
    'Wenn eine Entscheidung schwerfällt, nimm nur zwei Maßstäbe: Bringt es Geld, bringt es Ruhe? Das meiste folgt dann von selbst.',
    'Kümmere dich heute zuerst um deinen Zustand, dann um die Erwartungen anderer. Ein Tag ohne Überlast bringt Ergebnisse, die bleiben.',
  ],
  avoid: [
    'Meide Spontankäufe aus Stimmung heraus. Besonders späte Online-Zahlungen kommen am nächsten Tag oft als Reue zurück.',
    'Meide es, unbestätigte Gerüchte oder absolute Aussagen weiterzugeben. Worte kommen heute schneller zurück, als du denkst.',
    'Meide Verträge, Unterschriften und Zusagen, wenn du müde bist – verschiebe sie um einen Tag und prüfe erneut.',
  ],
  items: ['ein goldener Stift', 'ein silberner Ring', 'eine Duftkerze', 'eine kleine Pflanze', 'ein Taschentuch', 'warmer Tee'],
  directions: ['Osten', 'Westen', 'Süden', 'Norden', 'Südosten', 'Nordosten', 'Südwesten', 'Nordwesten'],
  deep: {
    total: [
      'Das Tagesglück liegt heute mehr im Atmen als im Tempo. Hältst du den einen Maßstab vom Morgen bis zum Abend, breitet sich ein kleiner Erfolg zu Zufriedenheit für den ganzen Tag aus.',
      'Der Gesamtfluss ist günstig, doch es gibt mittendrin einen Punkt zum Durchatmen. Wenn du dort nicht überziehst, laufen die restlichen Stunden viel entspannter.',
    ],
    wealth: [
      'Geld wird klar, wenn du auf die Stellen schaust, an denen es ausläuft, statt nur auf das, was hereinkommt. Prüfe einmal die wiederkehrenden Kosten – Abos, Fahrtkosten, Snacks.',
      'Heute ist es besser, kleine Geldflüsse zu ordnen als große Entscheidungen zu treffen. Ein Blick in Konto und Kartenabrechnung zeigt oft mehr Spielraum als erwartet.',
    ],
    business: [
      'Im Beruf schafft ein genauer Bericht mehr Vertrauen als ein auffälliges Ergebnis. Teile den Fortschritt in einer klaren Zeile und die Bewertung ändert sich.',
      'Die Arbeit öffnet sich durch Zusammenarbeit. Ein Problem kurz einer Kollegin oder einem Kollegen zu erklären, zeigt schon die Lösung, die du allein festhieltest.',
    ],
    love: [
      'Die Liebe öffnet sich durch ehrliche Worte. Sag den Moment, in dem es dir gut ging, in einem Satz – der andere erinnert sich viel länger daran.',
      'Die Wärme einer Beziehung hält durch kleine Aufmerksamkeit. Statt jemanden zu drängen, der spät geantwortet hat, ordne heute zuerst dein eigenes Herz.',
    ],
    relationships: [
      'Beziehungen werden durch Zuhören besser. Lass die Menschen, die dir heute begegnen, ausreden – du gewinnst unerwartete Informationen und Sympathie.',
      'Aus einer alten Verbindung kann eine gute Nachricht kommen. Wenn du zuerst grüßt, knüpft der Faden wieder.',
    ],
    health: [
      'Gesundheit entscheidet sich im Schlafrhythmus. Heute reicht es, Bildschirme dreißig Minuten vor dem Schlafen wegzulegen, um den Zustand zu verändern.',
      'Die Signale des Körpers sind heute empfindlicher als sonst. Lockere Schultern und unteren Rücken leicht und trink oft warmes Wasser.',
    ],
  },
}

const pt: DailyDetailContent = {
  morning: [
    'A manhã é quando a cabeça está mais clara e as decisões vêm rápido. Resolva agora as chamadas, os pagamentos e os números que vinha adiando, e o dia inteiro pesa menos.',
    'Pode chegar uma mensagem inesperada pela manhã. Em vez de responder com pressa, leia outra vez e transmita só o necessário: é assim que se constrói confiança.',
    'A energia da manhã favorece a organização. Arrume só uma coisa — a mesa, as notificações do telemóvel, a lista de tarefas — e a tarde mantém melhor a concentração.',
  ],
  afternoon: [
    'A tarde pode trazer um atrito com alguém. Abrande um pouco as palavras e confirme primeiro a intenção do outro: o conflito pode voltar a ser conversa.',
    'O corpo pode cansar primeiro à tarde. Levante-se, caminhe um pouco e beba água, mesmo por pouco tempo, e o resto da agenda corre com menos esforço.',
    'A corrente da tarde favorece a execução. Termine hoje uma decisão adiada e a mente da noite assenta.',
  ],
  night: [
    'À noite as emoções sobem com força. Escrever o que aconteceu hoje organiza a mente antes de dormir e clareia o julgamento de amanhã.',
    'A noite é o momento de verificar a temperatura de uma relação. Uma mensagem curta pode soltar hoje um incómodo antigo.',
    'À noite decida apenas a primeira tarefa de amanhã. A manhã vai agradecer a decisão desta noite.',
  ],
  advice: [
    'Escreva esta noite três coisas que fez bem hoje. Notar pequenas conquistas é o que segura a sorte.',
    'Se a decisão é difícil, use só dois critérios: traz dinheiro? traz paz de espírito? O resto quase sempre vem depois.',
    'Hoje cuide do seu estado antes das expectativas dos outros. Um dia sem exageros produz resultados que duram.',
  ],
  avoid: [
    'Evite gastos por impulso ligados ao humor. Os pagamentos online tarde da noite, sobretudo, costumam voltar como arrependimento no dia seguinte.',
    'Evite passar adiante rumores não confirmados ou afirmações absolutas. Hoje as palavras voltam mais rápido do que se pensa.',
    'Evite contratos, assinaturas e promessas quando estiver cansado: adie por um dia e confira de novo.',
  ],
  items: ['uma caneta dourada', 'um anel de prata', 'uma vela perfumada', 'uma planta pequena', 'um lenço', 'chá quente'],
  directions: ['Leste', 'Oeste', 'Sul', 'Norte', 'Sudeste', 'Nordeste', 'Sudoeste', 'Noroeste'],
  deep: {
    total: [
      'A sorte geral de hoje está mais na respiração do que na velocidade. Mantenha até à noite o único critério que definiu de manhã e uma pequena conquista espalha-se em satisfação para o dia inteiro.',
      'A corrente geral é favorável, mas há um momento a meio para respirar. Se não exagerar aí, as horas restantes correm muito mais à vontade.',
    ],
    wealth: [
      'O dinheiro fica claro quando olha por onde escapa e não só quanto entra. Verifique uma vez os gastos repetidos: subscrições, transportes, lanches.',
      'Hoje convém arrumar o pequeno fluxo de caixa em vez de tomar grandes decisões. Rever a conta e o histórico do cartão costuma revelar mais folga do que o esperado.',
    ],
    business: [
      'No trabalho, um relato preciso constrói mais confiança do que um resultado vistoso. Partilhe o progresso numa linha clara e a avaliação muda.',
      'O trabalho abre-se pela colaboração. Explicar brevemente a um colega o problema que segurava sozinho já deixa ver a solução.',
    ],
    love: [
      'O amor abre-se com expressão sincera. Diga numa frase o momento em que se sentiu bem e a outra pessoa lembra-se por muito mais tempo.',
      'A temperatura de uma relação mantém-se com pequenos cuidados. Em vez de pressionar quem respondeu tarde, organize hoje o seu próprio coração.',
    ],
    relationships: [
      'As relações melhoram ao ouvir. Deixe falar sem interromper quem encontrar hoje e ganha informações e simpatia inesperadas.',
      'Uma boa notícia pode vir de um vínculo antigo. Mandar você o primeiro cumprimento volta a ligar a relação.',
    ],
    health: [
      'A saúde decide-se no ritmo do sono. Hoje basta afastar os ecrãs trinta minutos antes de dormir para o estado mudar.',
      'Hoje os sinais do corpo estão mais sensíveis do que o normal. Solte com leveza ombros e lombares e beba água morna com frequência.',
    ],
  },
}

const hi: DailyDetailContent = {
  morning: [
    'सुबह का समय सबसे साफ़ दिमाग़ और तेज़ निर्णय का होता है। जो कॉल, भुगतान और आँकड़े टाल रखे थे, उन्हें इसी समय निपटा लें — पूरा दिन हल्का लगेगा।',
    'सुबह कोई अप्रत्याशित संदेश आ सकता है। जल्दबाज़ी में उत्तर देने के बजाय एक बार फिर पढ़ें और केवल ज़रूरी बात साफ़ कहें — भरोसा इसी से बनता है।',
    'सुबह की ऊर्जा व्यवस्थित करने के पक्ष में है। बस एक चीज़ सँभालें — मेज़, फ़ोन के नोटिफ़िकेशन या कार्य-सूची — और दोपहर में एकाग्रता बनी रहेगी।',
  ],
  afternoon: [
    'दोपहर में किसी से टकराव हो सकता है। शब्दों की गति थोड़ी धीमी करें और पहले सामने वाले का इरादा समझें — टकराव फिर संवाद बन सकता है।',
    'दोपहर में शरीर पहले थक सकता है। थोड़ी देर के लिए उठें, टहलें और पानी पिएँ — बाकी काम आसानी से निपटेंगे।',
    'दोपहर की धारा काम पूरा करने के पक्ष में है। टाला हुआ एक निर्णय आज पूरा कर लें, रात का मन शांत रहेगा।',
  ],
  night: [
    'रात में भावनाएँ तेज़ी से उठती हैं। आज जो हुआ उसे लिख लें — सोने से पहले मन व्यवस्थित होगा और कल का निर्णय साफ़ रहेगा।',
    'रात रिश्तों की गर्माहट जाँचने का समय है। एक छोटा संदेश पुरानी झिझक आज हल्की कर सकता है।',
    'रात में कल के पहले काम का फ़ैसला भर करें। कल की सुबह आज रात के निर्णय को सराहेगी।',
  ],
  advice: [
    'आज शाम तीन बातें लिखें जो आपने अच्छे से कीं। छोटी उपलब्धियाँ देखना ही भाग्य को थामे रखता है।',
    'निर्णय कठिन हो तो केवल दो मापदंड रखें: क्या इससे पैसा आएगा, क्या इससे मन शांत रहेगा? बाकी प्रायः पीछे-पीछे आ जाता है।',
    'आज दूसरों की अपेक्षाओं से पहले अपनी स्थिति सँभालें। बिना अति किया हुआ दिन लंबे समय तक टिकने वाले परिणाम देता है।',
  ],
  avoid: [
    'मन के झोंके में खर्च करने से बचें। खासकर देर रात के ऑनलाइन भुगतान अगले दिन पछतावा बनकर लौटते हैं।',
    'बिना पुष्टि वाली अफ़वाहें या अंतिम बातें आगे कहने से बचें। आज शब्द सोच से तेज़ लौटते हैं।',
    'थके होने पर अनुबंध, हस्ताक्षर और वादे टालें — एक दिन आगे बढ़ाकर फिर जाँचें।',
  ],
  items: ['सुनहरा पेन', 'चाँदी की अंगूठी', 'सुगंधित मोमबत्ती', 'छोटा पौधा', 'रुमाल', 'गरम चाय'],
  directions: ['पूर्व', 'पश्चिम', 'दक्षिण', 'उत्तर', 'दक्षिण-पूर्व', 'उत्तर-पूर्व', 'दक्षिण-पश्चिम', 'उत्तर-पश्चिम'],
  deep: {
    total: [
      'आज का कुल भाग्य गति से अधिक साँस पर टिका है। सुबह तय किया एक मापदंड शाम तक निभाएँ, छोटी उपलब्धि पूरे दिन की संतुष्टि में बदल जाएगी।',
      'समग्र धारा ठीक है, पर बीच में एक बार साँस लेने का अवसर है। वहाँ अति न करें तो बाकी घंटे कहीं अधिक आराम से बीतेंगे।',
    ],
    wealth: [
      'पैसा तब साफ़ दिखता है जब आप देखते हैं कि कहाँ से बह रहा है, केवल यह नहीं कि कितना आ रहा है। सदस्यता, सफ़र और नाश्ते जैसे बार-बार होने वाले खर्च एक बार जाँचें।',
      'आज बड़े निर्णय से अधिक छोटे नकदी प्रवाह को सँभालना ठीक है। खाते और कार्ड के रिकॉर्ड देखने पर उम्मीद से अधिक जगह मिलती है।',
    ],
    business: [
      'काम में चमकदार परिणाम से अधिक सटीक रिपोर्ट भरोसा बनाती है। प्रगति को एक साफ़ पंक्ति में लिखकर साझा करें, मूल्यांकन बदल जाएगा।',
      'काम सहयोग से खुलता है। जो समस्या अकेले थामे थे, उसे साथी को छोटे से बताने भर से हल दिखने लगता है।',
    ],
    love: [
      'प्रेम सच्ची अभिव्यक्ति से खुलता है। जिस पल अच्छा लगा उसे एक वाक्य में कह दें, सामने वाला उसे कहीं लंबे समय तक याद रखेगा।',
      'रिश्ते का तापमान छोटी परवाह से बना रहता है। देर से उत्तर देने वाले को दबाने के बजाय आज अपना मन पहले सँभालें।',
    ],
    relationships: [
      'संबंध सुनने से बेहतर होते हैं। आज जिससे मिलें, उसे बीच में रोके बिना सुनें — अनजानी जानकारी और सद्भाव मिलेगा।',
      'पुराने संबंध से अच्छी खबर आ सकती है। पहले हाल पूछें, रिश्ता फिर जुड़ जाएगा।',
    ],
    health: [
      'स्वास्थ्य नींद की लय से तय होता है। आज सोने से तीस मिनट पहले स्क्रीन दूर रखने भर से हालत बदल जाएगी।',
      'आज शरीर के संकेत सामान्य से अधिक संवेदनशील हैं। कंधे और कमर हल्के से ढीले करें और गरम पानी बार-बार पिएँ।',
    ],
  },
}

const vi: DailyDetailContent = {
  morning: [
    'Buổi sáng là lúc đầu óc sáng nhất và quyết định nhanh nhất. Dọn gọn những cuộc gọi, khoản thanh toán và con số đang trì hoãn ngay lúc này, cả ngày sẽ nhẹ hơn.',
    'Buổi sáng có thể có tin nhắn bất ngờ. Đừng vội trả lời, hãy đọc lại một lần và chỉ truyền đạt điều cần thiết — niềm tin được xây từ đó.',
    'Năng lượng buổi sáng thuận cho việc sắp xếp. Chỉ cần dọn một thứ — mặt bàn, thông báo điện thoại hay danh sách việc — buổi chiều sẽ tập trung hơn.',
  ],
  afternoon: [
    'Buổi chiều có thể xảy ra va chạm với ai đó. Hãy chậm lời lại một chút và xác nhận ý của họ trước, xung đột có thể quay lại thành cuộc trò chuyện.',
    'Cơ thể có thể mệt trước vào buổi chiều. Đứng dậy đi vài bước và uống nước, dù chỉ một lát, phần còn lại của lịch sẽ dễ thở hơn.',
    'Dòng chảy buổi chiều thuận cho việc thực hiện. Hoàn tất một quyết định đã trì hoãn trong hôm nay, tâm trí buổi tối sẽ tĩnh lại.',
  ],
  night: [
    'Buổi tối cảm xúc dâng cao. Viết ra những gì đã xảy ra hôm nay giúp tâm trí gọn lại trước khi ngủ và phán đoán ngày mai sáng hơn.',
    'Buổi tối là lúc kiểm tra độ ấm của một mối quan hệ. Một tin nhắn ngắn có thể làm dịu đi sự ngượng ngùng lâu năm ngay hôm nay.',
    'Buổi tối chỉ cần chọn việc đầu tiên cho ngày mai. Buổi sáng mai sẽ biết ơn quyết định tối nay.',
  ],
  advice: [
    'Chiều nay hãy viết ra ba việc bạn đã làm tốt hôm nay. Ghi nhận thành quả nhỏ là sức mạnh giữ vận may lại.',
    'Khi quyết định khó, chỉ dùng hai tiêu chí: việc này có mang lại tiền không, có làm lòng yên không? Phần còn lại thường tự đến sau.',
    'Hôm nay hãy chăm sóc tình trạng của mình trước kỳ vọng của người khác. Một ngày không quá sức tạo ra kết quả bền.',
  ],
  avoid: [
    'Tránh chi tiêu bốc đồng theo cảm xúc. Nhất là thanh toán online đêm muộn thường trở lại thành hối tiếc vào hôm sau.',
    'Tránh lan truyền tin chưa xác nhận hoặc những câu nói tuyệt đối. Hôm nay lời nói quay lại nhanh hơn bạn tưởng.',
    'Tránh ký kết, ký tên và hứa hẹn khi đang mệt — hãy lùi lại một ngày rồi kiểm tra lại.',
  ],
  items: ['một cây bút vàng', 'một chiếc nhẫn bạc', 'một nến thơm', 'một chậu cây nhỏ', 'một chiếc khăn tay', 'trà nóng'],
  directions: ['Hướng Đông', 'Hướng Tây', 'Hướng Nam', 'Hướng Bắc', 'Đông Nam', 'Đông Bắc', 'Tây Nam', 'Tây Bắc'],
  deep: {
    total: [
      'Vận tổng hôm nay nằm ở nhịp thở hơn là tốc độ. Giữ một chuẩn mực đã đặt buổi sáng đến tối, thành quả nhỏ sẽ lan thành sự hài lòng cho cả ngày.',
      'Dòng chảy tổng thể khá ổn, nhưng giữa ngày có một điểm để lấy lại hơi. Không quá sức ở đó thì những giờ còn lại dễ chịu hơn nhiều.',
    ],
    wealth: [
      'Tiền trở nên rõ khi bạn nhìn chỗ thất thoát chứ không chỉ chỗ chảy vào. Hãy kiểm tra một lần các khoản lặp lại: đăng ký, đi lại, ăn vặt.',
      'Hôm nay nên sắp xếp dòng tiền nhỏ hơn là ra quyết định lớn. Xem lại tài khoản và lịch sử thẻ thường thấy dư dả hơn mong đợi.',
    ],
    business: [
      'Ở nơi làm việc, báo cáo chính xác tạo niềm tin hơn thành tích nổi bật. Chia sẻ tiến độ bằng một dòng rõ ràng, đánh giá sẽ khác đi.',
      'Công việc mở ra qua hợp tác. Chỉ cần giải thích ngắn gọn cho đồng nghiệp vấn đề bạn đang giữ một mình, cách giải đã hiện ra.',
    ],
    love: [
      'Tình cảm mở ra qua lời nói chân thành. Nói một câu về khoảnh khắc bạn thấy dễ chịu, người kia sẽ nhớ lâu hơn nhiều.',
      'Nhiệt độ của một mối quan hệ được giữ bằng sự quan tâm nhỏ. Thay vì thúc người trả lời muộn, hôm nay hãy sắp lại lòng mình trước.',
    ],
    relationships: [
      'Quan hệ tốt lên nhờ lắng nghe. Để người bạn gặp hôm nay nói hết mà không ngắt lời, bạn sẽ nhận được thông tin và thiện cảm bất ngờ.',
      'Có thể có tin vui từ một mối duyên cũ. Gửi lời hỏi thăm trước, mối dây sẽ nối lại.',
    ],
    health: [
      'Sức khỏe được quyết định bởi nhịp ngủ. Hôm nay chỉ cần rời màn hình ba mươi phút trước khi ngủ là tình trạng đã khác.',
      'Hôm nay tín hiệu của cơ thể nhạy hơn bình thường. Hãy thả lỏng nhẹ vai và lưng dưới, uống nước ấm thường xuyên.',
    ],
  },
}

const th: DailyDetailContent = {
  morning: [
    'ช่วงเช้าคือเวลาที่หัวใสที่สุดและตัดสินใจได้เร็วที่สุด จัดการโทรศัพท์ การชำระเงิน และตัวเลขที่ผัดไว้ตอนนี้ ทั้งวันจะเบาลง',
    'ช่วงเช้าอาจมีข้อความที่ไม่คาดคิดเข้ามา อย่ารีบตอบ อ่านอีกครั้งแล้วสื่อเฉพาะสิ่งที่จำเป็น ความไว้วางใจเกิดจากตรงนี้',
    'พลังช่วงเช้าเหมาะกับการจัดระเบียบ แค่จัดของหนึ่งอย่าง — โต๊ะ การแจ้งเตือนในมือถือ หรือรายการงาน — ช่วงบ่ายจะโฟกัสได้ดีขึ้น',
  ],
  afternoon: [
    'ช่วงบ่ายอาจมีเรื่องกระทบกับใครสักคน ลดความเร็วของคำพูดลงหน่อยและเช็กเจตนาของอีกฝ่ายก่อน ความขัดแย้งจะกลับมาเป็นบทสนทนาได้',
    'ร่างกายอาจเพลียก่อนในช่วงบ่าย ลุกขึ้นเดินสักครู่และดื่มน้ำ ถึงจะแค่สั้น ๆ ตารางที่เหลือก็จะผ่านไปง่ายขึ้น',
    'กระแสช่วงบ่ายเอื้อต่อการลงมือทำ ปิดการตัดสินใจที่ผัดไว้หนึ่งเรื่องให้จบในวันนี้ จิตใจตอนค่ำจะสงบขึ้น',
  ],
  night: [
    'ช่วงค่ำอารมณ์จะขึ้นสูง เขียนสิ่งที่เกิดขึ้นวันนี้ลงไป จิตใจจะถูกจัดระเบียบก่อนนอนและการตัดสินใจพรุ่งนี้จะใสขึ้น',
    'ช่วงค่ำเป็นเวลาตรวจความอบอุ่นของความสัมพันธ์ ข้อความสั้น ๆ หนึ่งบรรทัดอาจคลายความเกรงใจที่ค้างมานานในวันนี้',
    'ตอนค่ำเลือกแค่งานแรกของพรุ่งนี้ พรุ่งเช้าจะขอบคุณการตัดสินใจคืนนี้',
  ],
  advice: [
    'ตอนเย็นเขียนสามสิ่งที่คุณทำได้ดีวันนี้ การเห็นความสำเร็จเล็ก ๆ คือพลังที่ยึดโชคไว้',
    'ถ้าตัดสินใจยาก ให้ใช้แค่สองเกณฑ์: ทำให้มีเงินไหม ทำให้ใจสงบไหม ที่เหลือมักตามมาเอง',
    'วันนี้ดูแลสภาพของตัวเองก่อนความคาดหวังของคนอื่น วันที่ไม่ฝืนเกินไปจะให้ผลลัพธ์ที่อยู่ยาว',
  ],
  avoid: [
    'หลีกเลี่ยงการใช้จ่ายตามอารมณ์ชั่ววูบ โดยเฉพาะการจ่ายเงินออนไลน์ดึก ๆ มักกลับมาเป็นความเสียใจในวันรุ่งขึ้น',
    'หลีกเลี่ยงการส่งต่อข่าวที่ยังไม่ยืนยันหรือคำพูดที่ฟันธง วันนี้คำพูดย้อนกลับมาเร็วกว่าที่คิด',
    'หลีกเลี่ยงการทำสัญญา เซ็นชื่อ และให้สัญญาตอนเหนื่อย เลื่อนออกไปหนึ่งวันแล้วตรวจอีกครั้ง',
  ],
  items: ['ปากกาสีทอง', 'แหวนเงิน', 'เทียนหอม', 'ต้นไม้เล็กในกระถาง', 'ผ้าเช็ดหน้า', 'ชาอุ่น ๆ'],
  directions: ['ทิศตะวันออก', 'ทิศตะวันตก', 'ทิศใต้', 'ทิศเหนือ', 'ทิศตะวันออกเฉียงใต้', 'ทิศตะวันออกเฉียงเหนือ', 'ทิศตะวันตกเฉียงใต้', 'ทิศตะวันตกเฉียงเหนือ'],
  deep: {
    total: [
      'โชคโดยรวมวันนี้อยู่ที่ลมหายใจมากกว่าความเร็ว รักษามาตรฐานหนึ่งข้อที่ตั้งไว้ตอนเช้าให้ถึงเย็น ความสำเร็จเล็ก ๆ จะแผ่เป็นความพอใจทั้งวัน',
      'กระแสโดยรวมพอใช้ แต่กลางวันมีจุดหนึ่งให้หยุดหายใจ ถ้าไม่ฝืนตรงนั้น ชั่วโมงที่เหลือจะสบายกว่ามาก',
    ],
    wealth: [
      'เรื่องเงินจะชัดเมื่อดูตรงที่รั่วไหล ไม่ใช่แค่จำนวนที่เข้ามา ลองตรวจค่าใช้จ่ายที่เกิดซ้ำ เช่น ค่าสมาชิก ค่าเดินทาง ขนม',
      'วันนี้เหมาะกับการจัดกระแสเงินเล็ก ๆ มากกว่าการตัดสินใจใหญ่ ลองดูบัญชีและรายการบัตร จะพบที่ว่างมากกว่าที่คิด',
    ],
    business: [
      'ในที่ทำงาน รายงานที่แม่นยำสร้างความไว้วางใจมากกว่าผลงานที่หวือหวา สรุปความคืบหน้าให้ชัดหนึ่งบรรทัดแล้วแชร์ การประเมินจะเปลี่ยน',
      'งานจะเปิดทางด้วยความร่วมมือ แค่เล่าปัญหาที่แบกอยู่ให้เพื่อนร่วมงานฟังสั้น ๆ ก็เห็นทางแก้',
    ],
    love: [
      'ความรักเปิดทางด้วยการพูดตรงใจ บอกช่วงเวลาที่รู้สึกดีออกมาหนึ่งประโยค อีกฝ่ายจะจดจำได้นานกว่ามาก',
      'อุณหภูมิของความสัมพันธ์คงอยู่ด้วยความใส่ใจเล็ก ๆ แทนที่จะเร่งคนที่ตอบช้า วันนี้จัดใจของตัวเองก่อน',
    ],
    relationships: [
      'ความสัมพันธ์ดีขึ้นด้วยการฟัง ปล่อยให้คนที่พบวันนี้พูดจนจบ คุณจะได้ข้อมูลและไมตรีที่ไม่คาดคิด',
      'อาจมีข่าวดีจากสายสัมพันธ์เก่า ส่งคำทักทายไปก่อน สายนั้นจะกลับมาเชื่อม',
    ],
    health: [
      'สุขภาพตัดสินที่จังหวะการนอน วันนี้แค่วางหน้าจอให้ห่างสามสิบนาทีก่อนนอน สภาพก็เปลี่ยน',
      'วันนี้สัญญาณของร่างกายไวกว่าปกติ คลายไหล่และหลังส่วนล่างเบา ๆ และดื่มน้ำอุ่นบ่อย ๆ',
    ],
  },
}

const id: DailyDetailContent = {
  morning: [
    'Pagi adalah saat kepala paling jernih dan keputusan datang cepat. Bereskan telepon, pembayaran, dan angka yang selama ini ditunda sekarang, dan sepanjang hari terasa lebih ringan.',
    'Pesan tak terduga bisa datang pagi ini. Daripada membalas terburu-buru, baca sekali lagi dan sampaikan hanya yang perlu — kepercayaan tumbuh dari situ.',
    'Energi pagi mendukung kerapian. Rapikan satu hal saja — meja, notifikasi ponsel, atau daftar tugas — dan fokus siang menjadi lebih baik.',
  ],
  afternoon: [
    'Siang bisa membawa benturan dengan seseorang. Perlambat sedikit kata-kata dan pastikan niat mereka lebih dulu; konflik bisa kembali menjadi percakapan.',
    'Tubuh bisa lebih dulu lelah di siang hari. Berdiri, berjalan sebentar, dan minum air, walau singkat, sisa jadwal jadi lebih ringan.',
    'Arus siang mendukung pelaksanaan. Selesaikan satu keputusan yang tertunda hari ini, dan pikiran malam lebih tenang.',
  ],
  night: [
    'Malam hari emosi naik kuat. Menuliskan apa yang terjadi hari ini merapikan pikiran sebelum tidur dan menajamkan pertimbangan besok.',
    'Malam adalah waktu memeriksa kehangatan sebuah hubungan. Satu pesan singkat bisa melunakkan kecanggungan lama hari ini.',
    'Malam ini tentukan hanya satu tugas pertama untuk besok. Pagi besok akan berterima kasih pada keputusan malam ini.',
  ],
  advice: [
    'Tulis tiga hal yang Anda lakukan dengan baik hari ini sore nanti. Menyadari pencapaian kecil adalah daya yang menahan keberuntungan.',
    'Bila keputusan sulit, pakai dua patokan saja: apakah mendatangkan uang, apakah menenangkan hati? Sisanya biasanya menyusul.',
    'Hari ini rawat kondisi diri sebelum ekspektasi orang lain. Hari yang tidak berlebihan menghasilkan hasil yang bertahan.',
  ],
  avoid: [
    'Hindari belanja impulsif karena suasana hati. Terutama pembayaran online larut malam sering kembali sebagai penyesalan besok.',
    'Hindari meneruskan kabar yang belum pasti atau pernyataan mutlak. Hari ini kata-kata kembali lebih cepat dari dugaan.',
    'Hindari kontrak, tanda tangan, dan janji saat lelah — tunda sehari lalu periksa lagi.',
  ],
  items: ['pena keemasan', 'cincin perak', 'lilin aromaterapi', 'tanaman kecil', 'saputangan', 'teh hangat'],
  directions: ['Timur', 'Barat', 'Selatan', 'Utara', 'Tenggara', 'Timur Laut', 'Barat Daya', 'Barat Laut'],
  deep: {
    total: [
      'Keberuntungan hari ini lebih pada napas daripada kecepatan. Pertahankan satu patokan yang Anda tetapkan pagi hingga malam, dan pencapaian kecil menyebar menjadi kepuasan sepanjang hari.',
      'Arus keseluruhan cukup baik, tetapi ada satu titik di tengah untuk mengambil napas. Bila tidak memaksakan diri di sana, jam-jam berikutnya jauh lebih nyaman.',
    ],
    wealth: [
      'Uang menjadi jelas saat Anda melihat ke mana ia bocor, bukan hanya berapa yang masuk. Periksa sekali pengeluaran berulang: langganan, transportasi, camilan.',
      'Hari ini cocok merapikan arus kas kecil daripada mengambil keputusan besar. Meninjau rekening dan riwayat kartu biasanya menemukan ruang lebih dari dugaan.',
    ],
    business: [
      'Di tempat kerja, laporan yang tepat membangun kepercayaan lebih dari hasil yang mencolok. Bagikan kemajuan dalam satu baris jelas dan penilaian berubah.',
      'Pekerjaan terbuka lewat kerja sama. Menjelaskan singkat masalah yang Anda pegang sendiri kepada rekan sudah memunculkan solusinya.',
    ],
    love: [
      'Cinta terbuka lewat ungkapan jujur. Katakan momen saat Anda merasa senang dalam satu kalimat, dan orang itu mengingatnya jauh lebih lama.',
      'Suhu sebuah hubungan dijaga oleh perhatian kecil. Daripada mendesak orang yang membalas terlambat, rapikan dulu hati Anda hari ini.',
    ],
    relationships: [
      'Hubungan membaik lewat mendengarkan. Biarkan orang yang Anda temui hari ini bicara sampai selesai, dan Anda mendapat informasi serta simpati tak terduga.',
      'Kabar baik bisa datang dari hubungan lama. Kirim sapaan lebih dulu dan talinya tersambung lagi.',
    ],
    health: [
      'Kesehatan ditentukan oleh ritme tidur. Hari ini cukup menjauhkan layar tiga puluh menit sebelum tidur dan kondisi berubah.',
      'Sinyal tubuh hari ini lebih sensitif dari biasanya. Longgarkan bahu dan pinggang dengan ringan serta minum air hangat sering-sering.',
    ],
  },
}

const contents: Record<Language, DailyDetailContent> = {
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
  ...dailyDetailNew,
}

function pick<T>(arr: T[], index: number): T {
  if (!arr.length) return undefined as unknown as T
  const i = ((Math.trunc(index) % arr.length) + arr.length) % arr.length
  return arr[i]
}

const DETAIL_CATEGORIES: FortuneCategory[] = [
  'total',
  'wealth',
  'business',
  'love',
  'relationships',
  'health',
]

/**
 * 오늘의 운세 상세 블록 생성.
 * `seed` 는 오늘의 운세 번들과 같은 시드 계열을 넣어 날짜·프로필마다 고정되게 한다.
 */
export function buildDailyDetail(params: {
  language: Language
  seed: number
  results: FortuneResult[]
}): DailyFortuneDetail {
  const content = contents[params.language] ?? contents.en
  const seed = params.seed
  const overall =
    params.results.find((r) => r.category === 'total')?.score ??
    Math.round(params.results.reduce((sum, r) => sum + r.score, 0) / Math.max(1, params.results.length))

  const slotScore = (offset: number) => {
    const base = Math.min(10, Math.max(4, overall + ((Math.abs(seed + offset * 17) % 5) - 2)))
    return base
  }

  const deep: Record<FortuneCategory, string> = {} as Record<FortuneCategory, string>
  DETAIL_CATEGORIES.forEach((category, index) => {
    const pool = content.deep[category] ?? content.deep.total
    deep[category] = pick(pool, seed + index * 13)
  })

  return {
    overallScore: Math.min(10, Math.max(1, overall)),
    timeFlow: [
      { id: 'morning', text: pick(content.morning, seed + 1), score: slotScore(1) },
      { id: 'afternoon', text: pick(content.afternoon, seed + 2), score: slotScore(2) },
      { id: 'night', text: pick(content.night, seed + 3), score: slotScore(3) },
    ],
    advice: pick(content.advice, seed + 4),
    avoid: pick(content.avoid, seed + 5),
    lucky: {
      item: pick(content.items, seed + 6),
      direction: pick(content.directions, seed + 7),
    },
    deep,
  }
}
