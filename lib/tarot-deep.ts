import type { Language } from './i18n'
import { tarotDeepNew } from './tarot-deep-new'

/**
 * 타로 심층 리딩 문장 풀 (12개국어).
 * 기존 2~3줄 리딩 위에 핵심 메시지 · 현실 조언 · 주의 포인트 · 오늘의 키워드를 얹어
 * 리딩의 깊이를 더한다. 모든 문장은 시드로 고정 선택되어 같은 리딩은 같은 문장을 쓴다.
 *
 * `{card}` 는 카드 이름으로 치환되고, `{past}`·`{present}`·`{future}` 는 3장 리딩의
 * 위치 이름으로 치환된다.
 */

export type TarotDetailBlock = {
  core: string
  advice: string
  caution: string
  keywords: string[]
}

export type TarotSpreadDetail = TarotDetailBlock & {
  /** 과거 → 현재 → 미래를 잇는 한 문장 */
  flow: string
}

export type TarotDeepContent = {
  core: string[]
  advice: string[]
  caution: string[]
  keywords: string[][]
  synthesis: string[]
  flow: string
}

const koContent: TarotDeepContent = {
  core: [
    '{card} 카드가 오늘 당신의 중심에 섰습니다. 눈에 보이는 상황보다 그 안에 담긴 의미를 먼저 읽어 보세요. 답은 이미 당신의 직관 안에 있습니다.',
    '{card} 카드가 말합니다. 흐름이 멈춘 듯 보여도 실제로는 다음 장면을 준비하는 중입니다. 결과를 재촉하지 말고 준비된 것을 하나씩 확인해 보세요.',
    '{card} 카드의 기운은 선택의 순간이 가까웠다고 알립니다. 무엇을 얻을지보다 무엇을 놓아줄지를 먼저 정하면 길이 한결 선명해집니다.',
    '{card} 카드가 가리키는 오늘의 주제는 균형입니다. 치우친 마음을 바로 세우면 막혀 있던 일이 예상보다 부드럽게 풀립니다.',
  ],
  advice: [
    '결정을 미루는 대신 가장 작은 행동 하나를 지금 시작해 보세요. 짧은 메시지, 정리 한 칸, 10분의 산책처럼 손에 닿는 일이 운을 움직입니다.',
    '주변에 먼저 도움을 청해 보세요. 혼자 감당하려던 일이 한마디로 절반이 되는 하루입니다.',
    '지출과 약속을 하나씩 적어 보세요. 머릿속에서만 커지던 문제가 종이 위에서는 대부분 정리됩니다.',
    '오늘 만나는 사람의 말을 끝까지 들어 주세요. 답을 찾으려 애쓰지 않아도 관계의 온도가 달라집니다.',
  ],
  caution: [
    '감정이 올라온 상태에서 보낸 메시지는 하루를 오래 흔듭니다. 보내기 전에 10분만 미뤄 두고 다시 읽어 보세요.',
    '기분이 좋을 때 정한 지출과 약속은 나중에 부담이 됩니다. 오늘의 확신을 내일의 계획과 분리해 두세요.',
    '남의 속도와 비교하는 순간 초조가 시작됩니다. 당신의 준비는 당신의 순서대로 진행되고 있습니다.',
    '몸이 보내는 피로 신호를 무시하지 마세요. 오늘의 무리는 내일의 판단력을 깎아 먹습니다.',
  ],
  keywords: [
    ['직관', '균형', '한 걸음'],
    ['정리', '신뢰', '재정비'],
    ['용기', '기회', '표현'],
    ['휴식', '경계', '집중'],
    ['연결', '대화', '설렘'],
    ['수확', '감사', '나눔'],
  ],
  synthesis: [
    '세 장의 카드는 지나온 시간과 지금 서 있는 자리, 곧 다가올 변화를 하나의 이야기로 엮어 줍니다. 과거의 선택이 지금의 기준이 되었고, 지금의 정리가 곧 미래의 여유로 돌아옵니다. 세 카드가 함께 말하는 것은 속도보다 방향입니다.',
    '과거 카드가 남긴 것은 후회가 아니라 경험입니다. 현재 카드는 그 경험을 어떻게 쓸지 묻고, 미래 카드는 이미 움직이기 시작한 흐름을 보여 줍니다. 오늘의 작은 결심이 세 장을 하나로 잇습니다.',
    '세 장을 나란히 놓으면 막힌 곳과 열린 곳이 분명해집니다. 잃은 것이 아니라 자리를 옮긴 것이며, 지금 손에 쥔 것을 정리하면 다음 문이 열립니다. 흐름은 이미 당신 편입니다.',
  ],
  flow: '‘{past}’ 카드가 남긴 경험 위에 ‘{present}’ 카드가 서 있고, 그 흐름은 ‘{future}’ 카드 쪽으로 열려 있습니다.',
}

const enContent: TarotDeepContent = {
  core: [
    '{card} stands at the centre of your day. Read the meaning inside the situation rather than its surface — the answer is already in your intuition.',
    '{card} says the current may look stalled, but it is preparing the next scene. Do not rush the result; check what is already prepared, one piece at a time.',
    '{card} signals that a choice is close. Decide what to release before what to gain, and the path becomes noticeably clearer.',
    'Today’s theme with {card} is balance. Straighten the side of you that has tipped over, and blocked matters loosen more gently than you expect.',
  ],
  advice: [
    'Instead of postponing the decision, start the smallest action now — a short message, one cleared drawer, a ten-minute walk. What your hands can reach moves your luck.',
    'Ask for help first. Work you were carrying alone can shrink by half today with a single sentence from someone else.',
    'Write down your spending and your promises one by one. Problems that grow only in your head usually settle on paper.',
    'Listen to the people you meet today until they finish. You do not have to find an answer for the warmth between you to change.',
  ],
  caution: [
    'A message sent while emotions are high echoes through the whole day. Save it, wait ten minutes, then read it again before sending.',
    'Spending and promises made in a good mood become a burden later. Keep today’s certainty apart from tomorrow’s plan.',
    'Comparison starts the moment you measure yourself against someone else’s pace. Your preparation is moving in your own order.',
    'Do not ignore the fatigue your body is signalling. Today’s overreach takes the edge off tomorrow’s judgement.',
  ],
  keywords: [
    ['Intuition', 'Balance', 'One step'],
    ['Clarity', 'Trust', 'Reset'],
    ['Courage', 'Opportunity', 'Expression'],
    ['Rest', 'Boundaries', 'Focus'],
    ['Connection', 'Conversation', 'Anticipation'],
    ['Harvest', 'Gratitude', 'Sharing'],
  ],
  synthesis: [
    'The three cards weave the time you have passed, the place you stand now, and the change that is coming into one story. Past choices set today’s standard, and today’s tidying returns as tomorrow’s room to breathe. What the three cards say together is: direction before speed.',
    'What the past card left behind is experience, not regret. The present card asks how you will use it, and the future card shows a current that has already begun to move. A small decision today links all three.',
    'Side by side, the three cards make the blocked and the open plain. Nothing was lost; it changed places. Tidy what is in your hands and the next door opens — the current is already on your side.',
  ],
  flow: '‘{past}’ left its experience behind; ‘{present}’ stands on it now, and the current opens toward ‘{future}’.',
}

const jaContent: TarotDeepContent = {
  core: [
    '{card} が今日のあなたの中心に立っています。表面の出来事よりも、その内側にある意味を読んでください。答えはすでにあなたの直感の中にあります。',
    '{card} は告げています。流れが止まって見えても、実際は次の場面を準備しているところです。結果を急がず、整っているものを一つずつ確認しましょう。',
    '{card} の気配は、選択の時が近いと知らせています。何を得るかより先に、何を手放すかを決めると道がはっきりします。',
    '{card} が示す今日のテーマは「均衡」です。傾いた心をまっすぐに戻せば、詰まっていたことが驚くほど滑らかにほどけます。',
  ],
  advice: [
    '決断を先延ばしにする代わりに、いちばん小さな行動を今すぐ始めてください。短いメッセージ、引き出し一段の整理、10分の散歩。手の届くことが運を動かします。',
    'まず周りに助けを求めてみましょう。一人で抱えていたことが、ひと言で半分になる日です。',
    '支出と約束を一つずつ書き出してください。頭の中だけで膨らんだ問題は、紙の上ではたいてい片づきます。',
    '今日会う人の話を最後まで聞いてください。答えを探さなくても、関係の温度は変わります。',
  ],
  caution: [
    '感情が高ぶったときに送ったメッセージは、一日を長く揺らします。送る前に10分だけ置いて、もう一度読み返してください。',
    '気分が良いときに決めた支出と約束は、あとで負担になります。今日の確信と明日の計画は分けておきましょう。',
    '他人の速さと比べた瞬間に焦りが始まります。あなたの準備はあなたの順番で進んでいます。',
    '体が出す疲れの合図を無視しないでください。今日の無理は明日の判断力を削ります。',
  ],
  keywords: [
    ['直感', '均衡', '一歩'],
    ['整理', '信頼', '立て直し'],
    ['勇気', '好機', '表現'],
    ['休息', '境界', '集中'],
    ['つながり', '対話', 'ときめき'],
    ['実り', '感謝', '分かち合い'],
  ],
  synthesis: [
    '三枚のカードは、過ぎた時間と今立つ場所、これから訪れる変化を一つの物語に織り上げます。過去の選択が今の基準をつくり、今の整理が未来の余裕に変わります。三枚がそろって語るのは、速さより方向です。',
    '過去のカードが残したのは後悔ではなく経験です。現在のカードはその経験をどう使うかを問い、未来のカードはすでに動き出した流れを示しています。今日の小さな決意が三枚をつなぎます。',
    '三枚を並べると、詰まった場所と開いた場所がはっきりします。失ったのではなく場所が変わっただけです。手元にあるものを整えれば次の扉が開きます。流れはすでにあなたの味方です。',
  ],
  flow: '「{past}」が残した経験の上に「{present}」が立ち、その流れは「{future}」へと開いています。',
}

const zhContent: TarotDeepContent = {
  core: [
    '{card} 今天站在你生命的中心。不要只看表面的情境，先读懂其中的含义——答案早已在你的直觉里。',
    '{card} 在说：看似停滞的流向，其实正在准备下一幕。别催促结果，把已准备好的东西一件件确认清楚。',
    '{card} 的气息提醒你，选择的时候快到了。先决定要放下什么，再想得到什么，路会清晰许多。',
    '{card} 指出的今日主题是「平衡」。把倾斜的心摆正，卡住的事会比预想中更柔和地松开。',
  ],
  advice: [
    '与其拖延决定，不如现在开始最小的行动：一条短消息、清一格抽屉、十分钟散步。手能触到的事会推动运势。',
    '先向身边的人求助。今天，一句别人的话就能让你独自承担的事减少一半。',
    '把支出和承诺一项项写下来。只在脑海里放大的问题，落到纸上大多能被理顺。',
    '今天遇到的人，请让对方把话说完。不必急着找答案，关系的温度也会改变。',
  ],
  caution: [
    '情绪高涨时发出的消息会摇晃一整天。发送前先放十分钟，再读一遍。',
    '心情好时定下的支出和承诺，之后会成为负担。把今天的笃定和明天的计划分开。',
    '和别人比速度的那一刻，焦虑就开始了。你的准备正按你的顺序前进。',
    '不要忽视身体发出的疲惫信号。今天的勉强会削去明天的判断力。',
  ],
  keywords: [
    ['直觉', '平衡', '一步'],
    ['整理', '信任', '重整'],
    ['勇气', '机会', '表达'],
    ['休息', '界限', '专注'],
    ['连结', '对话', '心动'],
    ['收获', '感谢', '分享'],
  ],
  synthesis: [
    '三张牌把你走过的时光、此刻所站的位置和即将到来的变化织成一个故事。过去的选择成了今天的标准，今天的整理会变成明天的从容。三张牌共同说的是：方向重于速度。',
    '过去那张牌留下的是经验，不是后悔。现在那张牌问你要如何使用它，未来那张牌显示已经动起来的流向。今天的一个小决定，会把三张牌连在一起。',
    '把三张并排看，堵住的地方和敞开的地方都很清楚。并没有失去，只是换了位置。整理好手中的东西，下一扇门就会打开——流向已经站在你这边。',
  ],
  flow: '「{past}」留下的经验托着此刻的「{present}」，而这股流向正朝「{future}」敞开。',
}

const esContent: TarotDeepContent = {
  core: [
    '{card} ocupa hoy el centro de tu día. Lee el significado que hay dentro de la situación y no solo su superficie: la respuesta ya está en tu intuición.',
    '{card} dice que la corriente parece detenida, pero en realidad prepara la siguiente escena. No apresures el resultado; revisa una por una las piezas que ya están listas.',
    '{card} avisa de que la elección está cerca. Decide primero qué soltar y después qué ganar: el camino se vuelve mucho más claro.',
    'El tema de hoy con {card} es el equilibrio. Endereza la parte de ti que se ha inclinado y lo atascado se afloja con más suavidad de la que esperas.',
  ],
  advice: [
    'En lugar de aplazar la decisión, empieza ahora la acción más pequeña: un mensaje breve, un cajón ordenado, diez minutos de paseo. Lo que tus manos alcanzan mueve tu suerte.',
    'Pide ayuda primero. Hoy, una sola frase de otra persona puede reducir a la mitad lo que cargabas solo.',
    'Apunta uno por uno tus gastos y tus compromisos. Los problemas que crecen solo en tu cabeza suelen ordenarse sobre el papel.',
    'Escucha hoy hasta el final a quien tengas delante. No hace falta encontrar una respuesta para que cambie la calidez entre vosotros.',
  ],
  caution: [
    'Un mensaje enviado con la emoción alta sacude todo el día. Guárdalo, espera diez minutos y vuelve a leerlo antes de enviar.',
    'Los gastos y promesas hechos de buen humor se convierten luego en carga. Separa la certeza de hoy del plan de mañana.',
    'La inquietud empieza en el momento en que te comparas con el ritmo de otro. Tu preparación avanza en tu propio orden.',
    'No ignores la fatiga que tu cuerpo avisa. El exceso de hoy le quita filo al juicio de mañana.',
  ],
  keywords: [
    ['Intuición', 'Equilibrio', 'Un paso'],
    ['Orden', 'Confianza', 'Reajuste'],
    ['Valor', 'Oportunidad', 'Expresión'],
    ['Descanso', 'Límites', 'Concentración'],
    ['Conexión', 'Conversación', 'Ilusión'],
    ['Cosecha', 'Gratitud', 'Compartir'],
  ],
  synthesis: [
    'Las tres cartas entrelazan el tiempo que has recorrido, el lugar donde estás ahora y el cambio que llega en una sola historia. Las elecciones del pasado fijaron el estándar de hoy, y el orden de hoy vuelve mañana como espacio para respirar. Lo que dicen juntas es: dirección antes que velocidad.',
    'Lo que dejó la carta del pasado es experiencia, no arrepentimiento. La del presente pregunta cómo la vas a usar y la del futuro muestra una corriente que ya se ha puesto en marcha. Una pequeña decisión de hoy une las tres.',
    'Puestas en fila, las tres cartas muestran con claridad lo bloqueado y lo abierto. Nada se perdió: cambió de lugar. Ordena lo que tienes en las manos y la siguiente puerta se abre; la corriente ya está de tu lado.',
  ],
  flow: '«{past}» dejó su experiencia atrás; «{present}» se apoya en ella ahora y la corriente se abre hacia «{future}».',
}

const frContent: TarotDeepContent = {
  core: [
    '{card} occupe aujourd’hui le centre de votre journée. Lisez le sens à l’intérieur de la situation plutôt que sa surface : la réponse est déjà dans votre intuition.',
    '{card} dit que le courant semble arrêté, mais il prépare la scène suivante. Ne précipitez pas le résultat ; vérifiez une à une les pièces déjà prêtes.',
    '{card} annonce qu’un choix approche. Décidez d’abord ce que vous lâchez, ensuite ce que vous gagnez : le chemin devient nettement plus clair.',
    'Le thème du jour avec {card} est l’équilibre. Redressez le côté de vous qui a basculé et ce qui était bloqué se desserre plus doucement que prévu.',
  ],
  advice: [
    'Plutôt que de reporter la décision, commencez maintenant la plus petite action : un message court, un tiroir rangé, dix minutes de marche. Ce que vos mains atteignent met la chance en mouvement.',
    'Demandez de l’aide d’abord. Aujourd’hui, une seule phrase d’autrui peut réduire de moitié ce que vous portiez seul.',
    'Notez un par un vos dépenses et vos engagements. Les problèmes qui ne grossissent que dans votre tête se rangent le plus souvent sur le papier.',
    'Écoutez jusqu’au bout la personne que vous rencontrez aujourd’hui. Pas besoin de trouver une réponse pour que la chaleur entre vous change.',
  ],
  caution: [
    'Un message envoyé sous une émotion forte fait trembler toute la journée. Enregistrez-le, attendez dix minutes et relisez-le avant de l’envoyer.',
    'Les dépenses et les promesses faites de bonne humeur pèsent ensuite. Séparez la certitude d’aujourd’hui du plan de demain.',
    'L’inquiétude commence à l’instant où vous vous comparez au rythme d’un autre. Votre préparation avance dans votre propre ordre.',
    'N’ignorez pas la fatigue que votre corps signale. L’excès d’aujourd’hui émousse le jugement de demain.',
  ],
  keywords: [
    ['Intuition', 'Équilibre', 'Un pas'],
    ['Clarté', 'Confiance', 'Réajustement'],
    ['Courage', 'Opportunité', 'Expression'],
    ['Repos', 'Limites', 'Concentration'],
    ['Lien', 'Dialogue', 'Élan'],
    ['Récolte', 'Gratitude', 'Partage'],
  ],
  synthesis: [
    'Les trois cartes tissent en une seule histoire le temps parcouru, le lieu où vous êtes et le changement qui vient. Les choix passés ont fixé la norme du présent, et le rangement d’aujourd’hui revient demain comme de l’air à respirer. Ce qu’elles disent ensemble : la direction avant la vitesse.',
    'Ce que la carte du passé laisse derrière elle est une expérience, non un regret. Celle du présent demande comment l’utiliser, celle du futur montre un courant déjà en mouvement. Une petite décision aujourd’hui relie les trois.',
    'Côte à côte, les trois cartes rendent nets le bloqué et l’ouvert. Rien n’est perdu : quelque chose a changé de place. Rangez ce que vous tenez et la porte suivante s’ouvre ; le courant est déjà de votre côté.',
  ],
  flow: '« {past} » a laissé son expérience ; « {present} » s’appuie dessus et le courant s’ouvre vers « {future} ».',
}

const deContent: TarotDeepContent = {
  core: [
    '{card} steht heute im Zentrum deines Tages. Lies die Bedeutung im Inneren der Lage, nicht nur ihre Oberfläche – die Antwort liegt schon in deiner Intuition.',
    '{card} sagt: Der Fluss wirkt angehalten, doch er bereitet die nächste Szene vor. Treib das Ergebnis nicht voran; prüfe Stück für Stück, was schon bereitliegt.',
    '{card} zeigt, dass eine Entscheidung nahe ist. Bestimme zuerst, was du loslässt, dann, was du gewinnst – der Weg wird deutlich klarer.',
    'Das Thema des Tages mit {card} ist Balance. Richte die Seite in dir auf, die gekippt ist, und Blockiertes löst sich sanfter als erwartet.',
  ],
  advice: [
    'Statt die Entscheidung zu verschieben, beginne jetzt mit der kleinsten Handlung: eine kurze Nachricht, ein aufgeräumtes Fach, zehn Minuten Gehen. Was deine Hände erreichen, bewegt dein Glück.',
    'Bitte zuerst um Hilfe. Was du allein getragen hast, kann heute durch einen Satz eines anderen halb so schwer werden.',
    'Schreib Ausgaben und Zusagen einzeln auf. Probleme, die nur im Kopf wachsen, ordnen sich auf Papier meist von selbst.',
    'Hör den Menschen, die dir heute begegnen, bis zum Ende zu. Du musst keine Antwort finden, damit sich die Wärme zwischen euch ändert.',
  ],
  caution: [
    'Eine Nachricht, die unter hoher Emotion rausgeht, hallt den ganzen Tag nach. Speichere sie, warte zehn Minuten und lies sie vor dem Senden noch einmal.',
    'Ausgaben und Versprechen in guter Stimmung werden später zur Last. Trenne die Gewissheit von heute vom Plan für morgen.',
    'Der Vergleich beginnt in dem Moment, in dem du dich am Tempo eines anderen misst. Deine Vorbereitung läuft in deiner eigenen Reihenfolge.',
    'Ignoriere nicht das Müdigkeitssignal deines Körpers. Die Überlast von heute nimmt dem Urteil von morgen die Schärfe.',
  ],
  keywords: [
    ['Intuition', 'Balance', 'Ein Schritt'],
    ['Klarheit', 'Vertrauen', 'Neuordnung'],
    ['Mut', 'Chance', 'Ausdruck'],
    ['Ruhe', 'Grenzen', 'Fokus'],
    ['Verbindung', 'Gespräch', 'Vorfreude'],
    ['Ernte', 'Dankbarkeit', 'Teilen'],
  ],
  synthesis: [
    'Die drei Karten verweben die vergangene Zeit, den jetzigen Standort und die kommende Veränderung zu einer Geschichte. Frühere Entscheidungen setzten den Maßstab von heute, und das heutige Aufräumen kommt morgen als Luft zum Atmen zurück. Gemeinsam sagen sie: Richtung vor Tempo.',
    'Was die Karte der Vergangenheit hinterlässt, ist Erfahrung, kein Bedauern. Die Karte der Gegenwart fragt, wie du sie nutzt, die der Zukunft zeigt einen Fluss, der schon in Bewegung ist. Eine kleine Entscheidung heute verbindet alle drei.',
    'Nebeneinander zeigen die drei Karten klar, was blockiert und was offen ist. Nichts ist verloren, es hat den Platz gewechselt. Ordne, was in deinen Händen liegt, und die nächste Tür öffnet sich – der Fluss ist längst auf deiner Seite.',
  ],
  flow: '„{past}“ hat seine Erfahrung hinterlassen; „{present}“ steht heute darauf, und der Fluss öffnet sich in Richtung „{future}“.',
}

const ptContent: TarotDeepContent = {
  core: [
    '{card} está hoje no centro do seu dia. Leia o significado dentro da situação, não apenas a superfície: a resposta já está na sua intuição.',
    '{card} diz que a corrente parece parada, mas está a preparar a próxima cena. Não apresse o resultado; confira um a um os elementos que já estão prontos.',
    '{card} avisa que a escolha está próxima. Decida primeiro o que soltar e depois o que ganhar: o caminho fica bem mais claro.',
    'O tema de hoje com {card} é equilíbrio. Endireite a parte de si que se inclinou e o que estava travado cede com mais suavidade do que espera.',
  ],
  advice: [
    'Em vez de adiar a decisão, comece agora a menor ação: uma mensagem curta, uma gaveta arrumada, dez minutos de caminhada. O que as suas mãos alcançam move a sorte.',
    'Peça ajuda primeiro. Hoje, uma única frase de outra pessoa pode reduzir a metade o que carregava sozinho.',
    'Anote um por um os gastos e os compromissos. Problemas que crescem só na cabeça costumam organizar-se no papel.',
    'Ouça até o fim quem encontrar hoje. Não precisa de encontrar uma resposta para o calor entre vocês mudar.',
  ],
  caution: [
    'Uma mensagem enviada com a emoção alta abala o dia inteiro. Guarde-a, espere dez minutos e releia antes de enviar.',
    'Gastos e promessas feitos de bom humor tornam-se peso depois. Separe a certeza de hoje do plano de amanhã.',
    'A inquietação começa no instante em que se compara ao ritmo de outra pessoa. A sua preparação avança no seu próprio tempo.',
    'Não ignore o cansaço que o corpo sinaliza. O excesso de hoje tira o fio ao julgamento de amanhã.',
  ],
  keywords: [
    ['Intuição', 'Equilíbrio', 'Um passo'],
    ['Organização', 'Confiança', 'Reajuste'],
    ['Coragem', 'Oportunidade', 'Expressão'],
    ['Descanso', 'Limites', 'Foco'],
    ['Conexão', 'Conversa', 'Entusiasmo'],
    ['Colheita', 'Gratidão', 'Partilha'],
  ],
  synthesis: [
    'As três cartas tecem numa só história o tempo percorrido, o lugar onde está agora e a mudança que chega. As escolhas do passado fixaram o padrão de hoje, e a arrumação de hoje volta amanhã como espaço para respirar. O que dizem juntas é: direção antes de velocidade.',
    'O que a carta do passado deixa é experiência, não arrependimento. A do presente pergunta como vai usá-la e a do futuro mostra uma corrente que já se pôs em marcha. Uma pequena decisão hoje liga as três.',
    'Lado a lado, as três cartas mostram com clareza o que está travado e o que está aberto. Nada se perdeu: mudou de lugar. Organize o que tem nas mãos e a próxima porta abre; a corrente já está do seu lado.',
  ],
  flow: '«{past}» deixou a sua experiência; «{present}» apoia-se nela agora e a corrente abre-se para «{future}».',
}

const hiContent: TarotDeepContent = {
  core: [
    '{card} आज आपके दिन के केंद्र में है। स्थिति की सतह नहीं, उसके भीतर का अर्थ पढ़ें — उत्तर पहले से आपके अंतर्ज्ञान में मौजूद है।',
    '{card} कहता है कि धारा रुकी दिखती है, पर वह अगले दृश्य की तैयारी कर रही है। परिणाम की जल्दी न करें; जो तैयार है उसे एक-एक कर जाँचें।',
    '{card} बताता है कि निर्णय का समय नज़दीक है। पहले तय करें कि क्या छोड़ना है, फिर क्या पाना है — रास्ता कहीं अधिक साफ हो जाएगा।',
    '{card} के साथ आज का विषय है संतुलन। जो पक्ष झुक गया है उसे सीधा करें, और अटकी हुई बातें अपेक्षा से अधिक नरमी से खुल जाएँगी।',
  ],
  advice: [
    'निर्णय टालने के बजाय अभी सबसे छोटा कदम उठाएँ: एक छोटा संदेश, एक दराज़ की सफाई, दस मिनट की सैर। जो हाथ तक पहुँचता है वही भाग्य को हिलाता है।',
    'पहले आसपास से मदद माँगें। जो अकेले उठाया था, वह आज किसी के एक वाक्य से आधा हो सकता है।',
    'खर्च और वादों को एक-एक कर लिखें। जो समस्याएँ केवल मन में बड़ी होती हैं, वे कागज़ पर प्रायः सँभल जाती हैं।',
    'आज जिससे मिलें, उसकी बात पूरी सुनें। उत्तर खोजे बिना भी आपसी माहौल बदल जाता है।',
  ],
  caution: [
    'भावना में बहकर भेजा संदेश पूरा दिन हिलाता है। भेजने से पहले उसे सहेजें, दस मिनट रुकें और फिर पढ़ें।',
    'अच्छे मन से किए खर्च और वादे बाद में बोझ बनते हैं। आज के भरोसे को कल की योजना से अलग रखें।',
    'दूसरों की गति से तुलना करते ही बेचैनी शुरू होती है। आपकी तैयारी अपने ही क्रम में आगे बढ़ रही है।',
    'शरीर की थकान के संकेत नज़रअंदाज़ न करें। आज की अति कल की निर्णय-क्षमता की धार घटा देती है।',
  ],
  keywords: [
    ['अंतर्ज्ञान', 'संतुलन', 'एक कदम'],
    ['सफ़ाई', 'भरोसा', 'पुनर्गठन'],
    ['साहस', 'अवसर', 'अभिव्यक्ति'],
    ['विश्राम', 'सीमाएँ', 'एकाग्रता'],
    ['जुड़ाव', 'संवाद', 'उत्साह'],
    ['उपलब्धि', 'कृतज्ञता', 'साझा'],
  ],
  synthesis: [
    'तीनों कार्ड बीते समय, आज की स्थिति और आने वाले बदलाव को एक कहानी में पिरोते हैं। पुराने चुनावों ने आज का मापदंड बनाया, और आज की सफ़ाई कल की सुविधा बनकर लौटेगी। तीनों मिलकर कहते हैं: गति से पहले दिशा।',
    'अतीत का कार्ड पछतावा नहीं, अनुभव छोड़ता है। वर्तमान कार्ड पूछता है कि उसका उपयोग कैसे करेंगे, और भविष्य का कार्ड वह धारा दिखाता है जो चल पड़ी है। आज का छोटा निर्णय तीनों को जोड़ता है।',
    'तीनों को साथ रखने पर साफ दिखता है कि कहाँ रुकावट है और कहाँ रास्ता। कुछ खोया नहीं, जगह बदली है। हाथ में जो है उसे सँभालें और अगला द्वार खुल जाएगा — धारा पहले से आपके पक्ष में है।',
  ],
  flow: '‘{past}’ ने जो अनुभव छोड़ा, उस पर आज ‘{present}’ खड़ा है और यह धारा ‘{future}’ की ओर खुलती है।',
}

const viContent: TarotDeepContent = {
  core: [
    '{card} đang đứng ở trung tâm ngày hôm nay của bạn. Hãy đọc ý nghĩa bên trong tình huống thay vì bề mặt của nó — câu trả lời đã nằm trong trực giác của bạn.',
    '{card} cho biết dòng chảy trông như đứng yên nhưng thực ra đang chuẩn bị cho cảnh tiếp theo. Đừng thúc ép kết quả; hãy kiểm tra từng thứ đã sẵn sàng.',
    '{card} báo rằng thời điểm lựa chọn đã gần. Hãy quyết định buông điều gì trước, rồi mới đến điều muốn nhận — con đường sẽ rõ hơn nhiều.',
    'Chủ đề hôm nay của {card} là cân bằng. Chỉnh lại phần đang nghiêng trong bạn, và những việc bị kẹt sẽ mở ra nhẹ nhàng hơn bạn tưởng.',
  ],
  advice: [
    'Thay vì trì hoãn quyết định, hãy bắt đầu ngay hành động nhỏ nhất: một tin nhắn ngắn, một ngăn kéo được dọn, mười phút đi bộ. Điều tay bạn chạm tới sẽ làm vận may chuyển động.',
    'Hãy nhờ giúp đỡ trước. Việc bạn đang gánh một mình hôm nay có thể giảm đi một nửa chỉ bằng một câu nói của người khác.',
    'Hãy ghi ra từng khoản chi và từng lời hứa. Những vấn đề chỉ phình ra trong đầu thường được sắp xếp gọn trên giấy.',
    'Hãy nghe người bạn gặp hôm nay đến hết câu. Không cần tìm ra câu trả lời thì sự ấm áp giữa hai người vẫn thay đổi.',
  ],
  caution: [
    'Một tin nhắn gửi lúc cảm xúc dâng cao sẽ làm rung chuyển cả ngày. Hãy lưu lại, chờ mười phút rồi đọc lại trước khi gửi.',
    'Những khoản chi và lời hứa tạo ra lúc vui vẻ sẽ thành gánh nặng về sau. Tách sự chắc chắn hôm nay khỏi kế hoạch ngày mai.',
    'Sự sốt ruột bắt đầu ngay khi bạn so mình với tốc độ của người khác. Sự chuẩn bị của bạn đang đi theo thứ tự của chính bạn.',
    'Đừng bỏ qua tín hiệu mệt mỏi của cơ thể. Sự quá sức hôm nay sẽ bào mòn khả năng phán đoán ngày mai.',
  ],
  keywords: [
    ['Trực giác', 'Cân bằng', 'Một bước'],
    ['Ngăn nắp', 'Tin cậy', 'Sắp xếp lại'],
    ['Can đảm', 'Cơ hội', 'Thể hiện'],
    ['Nghỉ ngơi', 'Ranh giới', 'Tập trung'],
    ['Kết nối', 'Trò chuyện', 'Rung động'],
    ['Thu hoạch', 'Biết ơn', 'Chia sẻ'],
  ],
  synthesis: [
    'Ba lá bài dệt thời gian đã qua, vị trí bạn đang đứng và thay đổi sắp tới thành một câu chuyện. Lựa chọn cũ đã đặt ra chuẩn mực hôm nay, và sự dọn dẹp hôm nay sẽ trở lại thành khoảng thở ngày mai. Cả ba cùng nói: hướng đi trước tốc độ.',
    'Lá bài quá khứ để lại kinh nghiệm, không phải hối tiếc. Lá hiện tại hỏi bạn sẽ dùng nó thế nào, còn lá tương lai cho thấy dòng chảy đã bắt đầu chuyển động. Một quyết định nhỏ hôm nay nối cả ba.',
    'Đặt cạnh nhau, ba lá cho thấy rõ chỗ tắc và chỗ mở. Không mất đi, chỉ đổi chỗ. Hãy sắp xếp điều đang trong tay và cánh cửa tiếp theo sẽ mở — dòng chảy đã đứng về phía bạn.',
  ],
  flow: '‘{past}’ để lại kinh nghiệm phía sau; ‘{present}’ đang đứng trên đó và dòng chảy mở về phía ‘{future}’.',
}

const thContent: TarotDeepContent = {
  core: [
    '{card} ยืนอยู่กลางวันของคุณในวันนี้ อ่านความหมายที่อยู่ข้างในสถานการณ์ ไม่ใช่แค่ผิวหน้า — คำตอบอยู่ในสัญชาตญาณของคุณแล้ว',
    '{card} บอกว่ากระแสดูเหมือนหยุดนิ่ง แต่จริง ๆ กำลังเตรียมฉากต่อไป อย่าเร่งผลลัพธ์ ค่อย ๆ ตรวจสิ่งที่พร้อมอยู่แล้วทีละอย่าง',
    '{card} เตือนว่าช่วงเวลาเลือกใกล้เข้ามาแล้ว ตัดสินใจก่อนว่าจะปล่อยอะไร แล้วจึงคิดว่าจะได้อะไร เส้นทางจะชัดขึ้นมาก',
    'ธีมของวันนี้กับ {card} คือความสมดุล ปรับด้านที่เอียงในใจให้ตรง สิ่งที่ติดขัดจะคลายออกอย่างนุ่มนวลกว่าที่คิด',
  ],
  advice: [
    'แทนที่จะเลื่อนการตัดสินใจ เริ่มลงมือสิ่งที่เล็กที่สุดตอนนี้เลย ข้อความสั้น ๆ ลิ้นชักหนึ่งช่อง การเดินสิบนาที สิ่งที่มือเอื้อมถึงจะขับเคลื่อนโชค',
    'ลองขอความช่วยเหลือก่อน สิ่งที่คุณแบกคนเดียวอาจลดลงครึ่งหนึ่งด้วยประโยคเดียวจากใครสักคนในวันนี้',
    'จดรายจ่ายและคำสัญญาทีละข้อ ปัญหาที่โตขึ้นแค่ในหัวมักจัดเรียงได้บนกระดาษ',
    'ฟังคนที่คุณพบวันนี้ให้จบประโยค ไม่ต้องรีบหาคำตอบ ความอบอุ่นระหว่างกันก็เปลี่ยนได้',
  ],
  caution: [
    'ข้อความที่ส่งตอนอารมณ์พุ่งจะสั่นสะเทือนทั้งวัน เก็บไว้ก่อน รอสิบนาทีแล้วอ่านอีกครั้งก่อนส่ง',
    'รายจ่ายและสัญญาที่ให้ไว้ตอนอารมณ์ดีจะกลายเป็นภาระภายหลัง แยกความมั่นใจของวันนี้ออกจากแผนของพรุ่งนี้',
    'ความกระวนกระวายเริ่มตอนที่คุณเปรียบเทียบกับจังหวะของคนอื่น การเตรียมพร้อมของคุณกำลังไปตามลำดับของตัวเอง',
    'อย่ามองข้ามสัญญาณความเหนื่อยของร่างกาย การฝืนเกินกำลังวันนี้จะกัดกร่อนวิจารณญาณของพรุ่งนี้',
  ],
  keywords: [
    ['สัญชาตญาณ', 'สมดุล', 'ก้าวหนึ่ง'],
    ['จัดระเบียบ', 'ความไว้ใจ', 'ตั้งหลักใหม่'],
    ['ความกล้า', 'โอกาส', 'การแสดงออก'],
    ['พักผ่อน', 'ขอบเขต', 'สมาธิ'],
    ['ความเชื่อมโยง', 'บทสนทนา', 'ความตื่นเต้น'],
    ['ผลเก็บเกี่ยว', 'ความกตัญญู', 'การแบ่งปัน'],
  ],
  synthesis: [
    'ไพ่ทั้งสามใบถักทอเวลาที่ผ่านมา ตำแหน่งที่คุณยืนอยู่ และการเปลี่ยนแปลงที่กำลังมาถึงให้เป็นเรื่องเดียวกัน ทางเลือกในอดีตกลายเป็นมาตรฐานของวันนี้ และการจัดระเบียบวันนี้จะกลับมาเป็นที่หายใจของพรุ่งนี้ ทั้งสามใบพูดตรงกันว่า ทิศทางมาก่อนความเร็ว',
    'สิ่งที่ไพ่ใบอดีตทิ้งไว้คือประสบการณ์ ไม่ใช่ความเสียใจ ไพ่ใบปัจจุบันถามว่าจะใช้มันอย่างไร และไพ่ใบอนาคตแสดงกระแสที่เริ่มเคลื่อนแล้ว การตัดสินใจเล็ก ๆ วันนี้จะเชื่อมทั้งสามใบ',
    'เมื่อวางเรียงกัน ทั้งสามใบทำให้เห็นชัดว่าตรงไหนติดและตรงไหนเปิด ไม่มีอะไรหายไป แค่ย้ายที่ จัดสิ่งที่อยู่ในมือให้ลงตัว ประตูบานถัดไปจะเปิด และกระแสก็อยู่ข้างคุณแล้ว',
  ],
  flow: 'ไพ่ ‘{past}’ ทิ้งประสบการณ์ไว้ และ ‘{present}’ ยืนอยู่บนนั้น กระแสจึงเปิดไปสู่ ‘{future}’',
}

const idContent: TarotDeepContent = {
  core: [
    '{card} berdiri di pusat hari Anda hari ini. Bacalah makna di dalam situasinya, bukan hanya permukaannya — jawabannya sudah ada di intuisi Anda.',
    '{card} mengatakan arusnya tampak berhenti, tetapi sebenarnya sedang menyiapkan babak berikutnya. Jangan memaksa hasil; periksa satu per satu hal yang sudah siap.',
    '{card} menandakan pilihan sudah dekat. Putuskan dulu apa yang dilepas, baru apa yang ingin diraih — jalannya menjadi jauh lebih jelas.',
    'Tema hari ini bersama {card} adalah keseimbangan. Luruskan sisi diri yang miring, dan hal yang tersendat akan mengendur lebih lembut dari dugaan Anda.',
  ],
  advice: [
    'Daripada menunda keputusan, mulailah tindakan terkecil sekarang: satu pesan singkat, satu laci dibereskan, sepuluh menit berjalan. Yang bisa dijangkau tangan Anda menggerakkan keberuntungan.',
    'Mintalah bantuan lebih dulu. Yang tadinya Anda pikul sendiri hari ini bisa berkurang separuh hanya karena satu kalimat orang lain.',
    'Tuliskan pengeluaran dan janji satu per satu. Masalah yang membesar hanya di kepala biasanya rapi di atas kertas.',
    'Dengarkan orang yang Anda temui hari ini sampai selesai. Tidak perlu mencari jawaban untuk mengubah kehangatan di antara kalian.',
  ],
  caution: [
    'Pesan yang dikirim saat emosi tinggi mengguncang sepanjang hari. Simpan dulu, tunggu sepuluh menit, lalu baca lagi sebelum mengirim.',
    'Pengeluaran dan janji yang dibuat saat senang hati menjadi beban kemudian. Pisahkan keyakinan hari ini dari rencana besok.',
    'Kegelisahan mulai saat Anda membandingkan diri dengan kecepatan orang lain. Persiapan Anda berjalan menurut urutannya sendiri.',
    'Jangan mengabaikan sinyal lelah dari tubuh. Memaksakan diri hari ini menumpulkan pertimbangan besok.',
  ],
  keywords: [
    ['Intuisi', 'Keseimbangan', 'Satu langkah'],
    ['Kerapian', 'Kepercayaan', 'Penataan ulang'],
    ['Keberanian', 'Peluang', 'Ekspresi'],
    ['Istirahat', 'Batas', 'Fokus'],
    ['Koneksi', 'Percakapan', 'Antusiasme'],
    ['Panen', 'Syukur', 'Berbagi'],
  ],
  synthesis: [
    'Ketiga kartu menenun waktu yang telah dilalui, tempat Anda berdiri sekarang, dan perubahan yang akan datang menjadi satu cerita. Pilihan masa lalu menjadi patokan hari ini, dan kerapian hari ini kembali besok sebagai ruang bernapas. Yang mereka katakan bersama: arah sebelum kecepatan.',
    'Yang ditinggalkan kartu masa lalu adalah pengalaman, bukan penyesalan. Kartu masa kini bertanya bagaimana Anda memakainya, dan kartu masa depan menunjukkan arus yang sudah mulai bergerak. Satu keputusan kecil hari ini menyatukan ketiganya.',
    'Bila diletakkan berdampingan, ketiga kartu membuat jelas mana yang tersendat dan mana yang terbuka. Tidak ada yang hilang, hanya berpindah tempat. Rapikan yang ada di tangan dan pintu berikutnya terbuka — arusnya sudah di pihak Anda.',
  ],
  flow: '‘{past}’ meninggalkan pengalamannya; ‘{present}’ berdiri di atasnya sekarang, dan arus itu terbuka menuju ‘{future}’.',
}

export const TAROT_DEEP_CONTENTS: Record<Language, TarotDeepContent> = {
  ko: koContent,
  en: enContent,
  ja: jaContent,
  zh: zhContent,
  es: esContent,
  fr: frContent,
  de: deContent,
  pt: ptContent,
  hi: hiContent,
  vi: viContent,
  th: thContent,
  id: idContent,
  ...tarotDeepNew,
}

/** 공용 심층 풀(정방향 core·advice·caution·keywords·synthesis·flow)을 언어별로 돌려준다. */
export function getTarotDeepContent(language: Language): TarotDeepContent {
  return TAROT_DEEP_CONTENTS[language] ?? TAROT_DEEP_CONTENTS.en
}

export function pick<T>(arr: T[], index: number): T {
  if (!arr.length) return undefined as unknown as T
  const i = ((Math.trunc(index) % arr.length) + arr.length) % arr.length
  return arr[i]
}

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(values, key) ? values[key] : match
  )
}

/** 카드 한 장의 심층 리딩 블록을 시드로 고정 생성한다. */
export function buildCardDetail(params: {
  language: Language
  cardName: string
  seed: number
  offset: number
}): TarotDetailBlock {
  const content = getTarotDeepContent(params.language)
  const base = params.seed + params.offset * 41
  return {
    core: fill(pick(content.core, base), { card: params.cardName }),
    advice: pick(content.advice, base + 1),
    caution: pick(content.caution, base + 2),
    keywords: pick(content.keywords, base),
  }
}

/** 3장 리딩의 종합 심층 리딩(과거→현재→미래 흐름 포함)을 시드로 고정 생성한다. */
export function buildSpreadDetail(params: {
  language: Language
  seed: number
  cardNames: [string, string, string]
  /** 위치 이름은 화면에서 따로 보여 주므로 흐름 문장에는 카드 이름만 넣는다. */
  positionLabels?: [string, string, string]
}): TarotSpreadDetail {
  const content = getTarotDeepContent(params.language)
  const base = params.seed
  return {
    core: pick(content.synthesis, base),
    advice: pick(content.advice, base + 3),
    caution: pick(content.caution, base + 4),
    keywords: pick(content.keywords, base + 5),
    flow: fill(content.flow, {
      past: params.cardNames[0],
      present: params.cardNames[1],
      future: params.cardNames[2],
    }),
  }
}
