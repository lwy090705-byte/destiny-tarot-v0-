/**
 * /guide 추가 장(9~12장) — 타로 리딩 · 이번 주 행운번호 · 별자리(Big3)×오행 · 다음 업데이트 투표.
 *
 * 기존 1~8장(사주·오늘의 운세·궁합)은 각 언어팩(`editorial/guide/*`)을 그대로 두고,
 * 새로 구현된 기능의 이용 방법만 이 모듈이 17개국어로 맡는다.
 */

import type { Language } from '@/lib/i18n'

export interface GuideUpdateChapter {
  /** 페이지 안 anchor id (언어 공통) */
  id: string
  tocLabel: string
  heading: string
  paragraphs: string[]
}

export interface GuideUpdatesContent {
  heroNote: string
  chapters: GuideUpdateChapter[]
}

export const guideUpdates: Record<Language, GuideUpdatesContent> = {
  ko: {
    heroNote: "이 페이지 아래에는 타로 리딩, 이번 주 행운번호, 별자리(Big3)×오행, 다음 업데이트 투표의 이용 방법도 이어서 정리했습니다.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "타로 리딩 읽는 법",
        heading: "9. 타로 리딩 읽는 법",
        paragraphs: [
          "타로 카테고리에서는 연애·재물·진로·건강 중 주제를 먼저 고르고, 스프레드(배열법)를 원카드·쓰리카드·파이브카드 중에서 선택합니다. 원카드는 오늘의 짧은 메시지, 쓰리카드는 과거·현재·미래, 파이브카드는 현재·숨겨진 변수·조언·주변 영향·결과를 순서대로 읽습니다.",
          "원하는 경우 고민을 한 줄(최대 90자) 적고 연애·관계, 직장·이직, 금전·투자, 오늘의 방향 중 주제 칩을 누르면 질문에 맞춘 조언이 함께 나옵니다. ‘역방향 카드 포함’을 켜면 거꾸로 나온 카드를 그림자 의미로 읽습니다.",
          "카드는 78장(메이저 22장·마이너 56장) 중 펼쳐진 것에서 직접 고릅니다. 한 번 리딩은 포인트 10P이며 프리미엄 이용 중에는 차감되지 않습니다. 카드 한 장의 상징과 분야별 뜻은 타로 78장 카드 사전(/tarot-guide)에서 더 자세히 볼 수 있습니다.",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "이번 주 행운번호 활용법",
        heading: "10. 이번 주 행운번호 활용법",
        paragraphs: [
          "홈의 ‘이번 주 행운번호 3D’를 누르면 금빛 추첨기가 열립니다. 한국 로또 6/45, 연금복권 720+, 미국 파워볼, 미국 메가밀리언스 네 가지 형식 중 하나를 고르고 공을 뽑으면 번호가 하나씩 결과 트레이에 정리됩니다.",
          "번호 추첨은 무료이며 포인트가 차감되지 않습니다. 최근 추첨 기록 10회는 이 기기에만 저장되고 서버로 보내지 않습니다. 화면에는 당첨을 보장하지 않는 재미용 추천 번호라는 안내가 표시됩니다.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "별자리(Big3)×오행 읽는 법",
        heading: "11. 별자리(Big3)×오행 읽는 법",
        paragraphs: [
          "별자리×오행은 서양의 태양·달·상승 별자리(Big 3)와 동양의 오행을 한 화면에서 함께 보는 교차 분석입니다. 생년월일을 입력하면 태양궁은 태양의 겉보기 황경으로 정밀하게 계산하고, 달궁은 달의 주기와 주요 천문 보정식으로 계산한 근사치이며, 출생시간을 입력하면 상승궁까지 함께 계산합니다(모르면 상승궁은 미상).",
          "동양 오행은 사주와 같은 만세력 엔진으로 연주·일주와 오행 분포를 뽑아 연주 천간의 오행과 띠를 사용합니다. 서양 원소(불·흙·공기·물)와 동양 오행이 만나 20가지 조합이 만들어지고, 각 조합에는 희귀도, 열정·직관·재물·운명의 4대 밸런스, 2027 파워 윈도우가 함께 표시됩니다.",
          "한 번 해석은 포인트 10P이며 프리미엄 이용 중에는 차감되지 않습니다. 결과는 카드(1080×1920 PNG)로 저장·공유할 수 있고, ‘친구와 궁합 비교’의 초대 링크에는 Big 3와 오행 코드만 담기며 생년월일은 들어가지 않습니다. 입력 요령과 계산 기준은 별자리 가이드(/zodiac-guide)에 정리해 두었습니다.",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "다음 업데이트 투표 참여 방법",
        heading: "12. 다음 업데이트 투표 참여 방법",
        paragraphs: [
          "홈의 ‘연말 3연타 업데이트’ 카드에서 다음에 먼저 열릴 기능을 직접 투표할 수 있습니다. 후보는 선택형 손금, 길일(택일) 캘린더, AI 관상 세 가지입니다.",
          "투표는 1인 1회로, 한 번 선택하면 바꿀 수 없습니다. 투표 결과는 이 기기에만 저장되며 전체 누적 집계는 추후 별도로 반영됩니다. 같은 카드에 있는 전생 리포트·2027 맞춤 행운 부적은 공개 예정일이 표시된 자물쇠 카드로 미리 볼 수 있습니다.",
        ],
      },
    ],
  },
  en: {
    heroNote: "The sections below also cover how to use tarot readings, weekly lucky numbers, zodiac (Big 3) × five elements and the next-update vote.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "How to read a tarot spread",
        heading: "9. How to read a tarot spread",
        paragraphs: [
          "In the Tarot category, choose a topic — love, wealth, career or health — and then a spread: One card, Three cards or Five cards. One card gives a quick message for today; Three cards read Past · Present · Future; Five cards read Situation · Hidden factor · Advice · Influence · Outcome in order.",
          "You can also write your concern in one line (up to 90 characters) and tap a topic chip — Love & relationships, Work & career, Money & investing, Today’s direction — for advice matched to your question. Switch on “Include reversed cards” to read upside-down cards by their shadow meaning.",
          "Pick your cards yourself from the 78-card deck (22 Major and 56 Minor Arcana). Each reading costs 10P, and nothing is deducted while a premium pass is active. Each card’s symbolism and field-by-field meanings are in the 78-card tarot dictionary (/tarot-guide).",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "Using weekly lucky numbers",
        heading: "10. How to use this week’s lucky numbers",
        paragraphs: [
          "Tap “This week’s lucky numbers 3D” on the home screen to open the golden drawing machine. Choose one of four formats — Korea Lotto 6/45, Pension Lottery 720+, US Powerball or US Mega Millions — and the balls come out one by one into the result tray.",
          "The draw is free and spends no points. Your last 10 draws are kept only on this device and never sent to the server. The screen notes that these numbers are for fun and do not guarantee a win.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "Reading zodiac (Big 3) × five elements",
        heading: "11. How to read the zodiac (Big 3) × five elements chart",
        paragraphs: [
          "Zodiac × Five Elements is a cross chart that shows the Western Sun, Moon and Rising signs (Big 3) together with the Eastern five elements on one screen. Enter your birth date: the Sun sign is calculated precisely from the Sun’s apparent ecliptic longitude, the Moon sign is an astronomical approximation from the Moon’s cycle and main periodic terms, and the Rising sign is calculated too when you enter a birth time (unknown without it).",
          "The Eastern element comes from the same lunar-calendar engine as saju — the year and day pillars and the element balance — and uses the year pillar’s stem element and zodiac animal. The Western element (fire, earth, air, water) meets the Eastern element to form 20 combinations, each with a rarity, four balances (Passion · Intuition · Wealth · Destiny) and a 2027 Power Window.",
          "One chart costs 10P and nothing is deducted while a premium pass is active. You can save it as a 1080×1920 PNG card and share it; the “Compare with a friend” invite link carries only the Big 3 and element code, never your birth date. Input tips and the calculation basis are in the Zodiac guide (/zodiac-guide).",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "Next update vote",
        heading: "12. How to join the next-update vote",
        paragraphs: [
          "In the “Year-End Triple Update” card on the home screen you can vote for the feature you want opened first. The candidates are Pick-based Palm Reading, Auspicious Day Calendar and AI Face Reading.",
          "Each person votes once and the pick cannot be changed. Your vote is stored only on this device, and overall results will be reflected separately later. The Past Life Report and 2027 Personal Lucky Talisman on the same card are locked cards showing their opening date.",
        ],
      },
    ],
  },
  ja: {
    heroNote: "このページの下には、タロットリーディング、今週のラッキーナンバー、星座（ビッグスリー）×五行、次のアップデート投票の使い方もまとめています。",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "タロットリーディングの読み方",
        heading: "9. タロットリーディングの読み方",
        paragraphs: [
          "タロットでは、恋愛・金運・進路・健康からテーマを選び、スプレッド（並べ方）をワンカード・スリーカード・ファイブカードから選びます。ワンカードは今日の短いメッセージ、スリーカードは過去・現在・未来、ファイブカードは現在・隠れた要因・助言・周囲の影響・結果の順に読みます。",
          "悩みを一行（最大90文字）で書いたり、恋愛・関係、仕事・転職、お金・投資、今日の方向のテーマチップを押したりすると、質問に合わせた助言も表示されます。「逆位置のカードを含める」をオンにすると、逆さまに出たカードを影の意味で読みます。",
          "カードは78枚（大アルカナ22枚・小アルカナ56枚）の中から自分で選びます。1回のリーディングは10Pで、プレミアム利用中は消費されません。各カードの象徴や分野別の意味はタロット78枚カード辞典（/tarot-guide）で詳しく見られます。",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "今週のラッキーナンバーの使い方",
        heading: "10. 今週のラッキーナンバーの使い方",
        paragraphs: [
          "ホームの「今週のラッキーナンバー 3D」を押すと金色の抽選機が開きます。韓国ロト6/45、年金宝くじ720+、米国パワーボール、米国メガミリオンズの4形式から選んで玉を引くと、番号が1つずつ結果トレイに並びます。",
          "抽選は無料でポイントは消費されません。直近10回の記録はこの端末にのみ保存され、サーバーには送信されません。当選を保証しない娯楽用の番号である旨が画面に表示されます。",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "星座（ビッグスリー）×五行の読み方",
        heading: "11. 星座（ビッグスリー）×五行の読み方",
        paragraphs: [
          "星座×五行は、西洋の太陽・月・上昇星座（ビッグスリー）と東洋の五行を1画面で併せて見るクロス分析です。生年月日を入力すると、太陽は太陽の視黄経から精密に、月は月の周期と主要な天文補正から求めた近似値で、出生時刻を入力すれば上昇星座も計算します（不明なら未詳）。",
          "東洋の五行は四柱推命と同じ万年暦エンジンで年柱・日柱と五行の分布を出し、年柱の天干の五行と十二支を使います。西洋の元素（火・地・風・水）と東洋の五行が出会う20通りの組み合わせには、希少度、情熱・直観・財運・運命の4大バランス、2027パワーウィンドウが表示されます。",
          "1回の鑑定は10Pで、プレミアム利用中は消費されません。結果はカード（1080×1920 PNG）として保存・共有でき、「友だちと相性比較」の招待リンクにはビッグスリーと五行のコードだけが含まれ、生年月日は入りません。入力のコツと計算基準は星座ガイド（/zodiac-guide）にまとめています。",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "次のアップデート投票の参加方法",
        heading: "12. 次のアップデート投票の参加方法",
        paragraphs: [
          "ホームの「年末3連打アップデート」カードで、次に先に公開してほしい機能に投票できます。候補は選択式手相、吉日（択日）カレンダー、AI人相の3つです。",
          "投票は1人1回で、一度選ぶと変更できません。投票結果はこの端末にのみ保存され、全体の累計は後日あらためて反映されます。同じカードの前世レポート・2027年専用開運お守りは、公開予定日が表示されたロックカードで予告されています。",
        ],
      },
    ],
  },
  zh: {
    heroNote: "本页下方还整理了塔罗解读、本周幸运号码、星座（Big3）×五行、下次更新投票的使用方法。",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "塔罗解读怎么看",
        heading: "9. 塔罗解读怎么看",
        paragraphs: [
          "在塔罗分类中，先选择爱情、财富、事业或健康主题，再选择牌阵：单张、三张或五张。单张给出今日简短讯息；三张依次为过去·现在·未来；五张依次为现状·隐藏因素·建议·周围影响·结果。",
          "也可以写下一行烦恼（最多90字），或点击爱情·关系、职场·跳槽、金钱·投资、今日方向等主题标签，系统会给出贴合问题的建议。开启“包含逆位牌”后，倒置的牌按阴影含义解读。",
          "牌由你从78张（大阿卡纳22张·小阿卡纳56张）中亲自挑选。每次解读消耗10P，会员期间不扣积分。每张牌的象征与各领域含义可在塔罗78张牌词典（/tarot-guide）查看。",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "本周幸运号码用法",
        heading: "10. 本周幸运号码用法",
        paragraphs: [
          "点击首页的“本周幸运号码 3D”即可打开金色摇奖机。选择韩国乐透6/45、年金彩票720+、美国强力球或美国超级百万四种形式之一，摇出的号码会依次落入结果托盘。",
          "摇号免费，不扣积分。最近10次记录仅保存在本机，不会发送到服务器。屏幕会提示这是不保证中奖的娱乐推荐号码。",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "星座（Big3）×五行怎么看",
        heading: "11. 星座（Big3）×五行怎么看",
        paragraphs: [
          "星座×五行是把西方的太阳、月亮、上升星座（Big3）与东方五行放在一屏对照的交叉分析。输入出生日期后，太阳依太阳视黄经精确计算，月亮依月亮周期与主要天文修正近似计算；输入出生时间时还会计算上升星座（不知道则显示未知）。",
          "东方五行沿用与八字相同的万年历引擎推算年柱、日柱与五行分布，取年柱天干的五行与生肖。西方元素（火·土·风·水）与东方五行组合成20种搭配，每种搭配会显示稀有度、热情·直觉·财富·命运的四大平衡以及2027能量窗口。",
          "每次解读消耗10P，会员期间不扣积分。结果可保存为1080×1920 PNG卡片并分享；“与好友比较相性”的邀请链接只包含Big3与五行代码，绝不包含出生日期。输入要点与计算基准整理在星座指南（/zodiac-guide）中。",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "下次更新投票参与方法",
        heading: "12. 下次更新投票参与方法",
        paragraphs: [
          "在首页的“年末三连击更新”卡片中，可以直接投票选择下一个优先开放的功能。候选为选择式手相、吉日（择日）日历、AI 面相三种。",
          "每人限投一次，选定后不可更改。投票结果仅保存在本机，整体累计结果将在之后另行公布。同一张卡片上的前世报告·2027专属幸运符以带公开日期的锁定卡片预告。",
        ],
      },
    ],
  },
  es: {
    heroNote: "Más abajo también se explica cómo usar las lecturas de tarot, los números de la suerte semanales, el zodíaco (Big 3) × cinco elementos y la votación de la próxima actualización.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "Cómo leer una tirada de tarot",
        heading: "9. Cómo leer una tirada de tarot",
        paragraphs: [
          "En la categoría Tarot elige primero el tema — amor, dinero, carrera o salud — y luego la tirada: una carta, tres cartas o cinco cartas. Una carta da un mensaje breve para hoy; tres cartas leen Pasado · Presente · Futuro; cinco cartas leen Situación · Factor oculto · Consejo · Influencia · Resultado en ese orden.",
          "También puedes escribir tu preocupación en una línea (máx. 90 caracteres) y tocar un chip de tema — Amor y relaciones, Trabajo y carrera, Dinero e inversión, Dirección de hoy — para recibir un consejo ajustado a tu pregunta. Activa «Incluir cartas invertidas» para leer las cartas al revés por su significado de sombra.",
          "Elige tú mismo las cartas entre las 78 (22 Arcanos Mayores y 56 Menores). Cada lectura cuesta 10P y no se descuenta nada con el pase premium activo. El simbolismo y los significados por área de cada carta están en el diccionario de 78 cartas de tarot (/tarot-guide).",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "Cómo usar los números de la suerte semanales",
        heading: "10. Cómo usar los números de la suerte de esta semana",
        paragraphs: [
          "Toca «Números de la suerte de esta semana 3D» en la pantalla de inicio para abrir la máquina dorada. Elige uno de cuatro formatos — Lotto 6/45 de Corea, Lotería de Pensiones 720+, Powerball de EE. UU. o Mega Millions — y las bolas salen una a una a la bandeja de resultados.",
          "El sorteo es gratis y no gasta puntos. Tus últimas 10 tiradas se guardan solo en este dispositivo y no se envían al servidor. La pantalla indica que son números de entretenimiento y no garantizan premio.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "Cómo leer zodíaco (Big 3) × cinco elementos",
        heading: "11. Cómo leer la carta de zodíaco (Big 3) × cinco elementos",
        paragraphs: [
          "Zodíaco × Cinco Elementos es una carta cruzada que muestra en una sola pantalla el Sol, la Luna y el Ascendente occidentales (Big 3) junto con los cinco elementos orientales. Al introducir tu fecha de nacimiento, el signo solar se calcula con precisión por la longitud eclíptica aparente del Sol, el signo lunar es una aproximación astronómica por el ciclo de la Luna y sus principales términos periódicos, y el Ascendente también se calcula si indicas la hora (desconocido si no).",
          "El elemento oriental procede del mismo motor de calendario lunar que el saju —pilares de año y día y equilibrio de elementos— y usa el elemento del tallo del año y el animal. El elemento occidental (fuego, tierra, aire, agua) se une al oriental para formar 20 combinaciones, cada una con rareza, cuatro equilibrios (Pasión · Intuición · Riqueza · Destino) y una Ventana de Poder 2027.",
          "Cada carta cuesta 10P y no se descuenta nada con el pase premium activo. Puedes guardarla como tarjeta PNG de 1080×1920 y compartirla; el enlace de invitación de «Comparar con un amigo» solo lleva el código del Big 3 y del elemento, nunca tu fecha de nacimiento. Los consejos de entrada y la base del cálculo están en la Guía de zodíaco (/zodiac-guide).",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "Cómo participar en la votación de la próxima actualización",
        heading: "12. Cómo participar en la votación de la próxima actualización",
        paragraphs: [
          "En la tarjeta «Actualización triple de fin de año» de la pantalla de inicio puedes votar qué función quieres que se abra primero. Los candidatos son Quiromancia por selección, Calendario de días auspiciosos y Lectura de rostro con IA.",
          "Cada persona vota una vez y la elección no se puede cambiar. El voto se guarda solo en este dispositivo y los resultados totales se reflejarán más adelante. El Informe de vidas pasadas y el Amuleto de la suerte 2027 de la misma tarjeta son tarjetas bloqueadas con su fecha de apertura.",
        ],
      },
    ],
  },
  fr: {
    heroNote: "Plus bas, cette page présente aussi l’utilisation des lectures de tarot, des numéros porte-bonheur de la semaine, du zodiaque (Big 3) × cinq éléments et du vote pour la prochaine mise à jour.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "Lire un tirage de tarot",
        heading: "9. Comment lire un tirage de tarot",
        paragraphs: [
          "Dans la catégorie Tarot, choisissez d’abord un thème — amour, argent, carrière ou santé — puis un tirage : une carte, trois cartes ou cinq cartes. Une carte donne un message court du jour ; trois cartes lisent Passé · Présent · Avenir ; cinq cartes lisent Situation · Facteur caché · Conseil · Influence · Résultat dans l’ordre.",
          "Vous pouvez aussi écrire votre souci en une ligne (90 caractères max.) et toucher une puce de thème — Amour et relations, Travail et carrière, Argent et investissement, Direction du jour — pour un conseil adapté à votre question. Activez « Inclure les cartes renversées » pour lire à l’envers les cartes retournées par leur sens d’ombre.",
          "Choisissez vous-même vos cartes parmi les 78 (22 Arcanes majeurs et 56 mineurs). Une lecture coûte 10P et rien n’est déduit avec un pass premium actif. Le symbolisme et les sens par domaine de chaque carte figurent dans le dictionnaire des 78 cartes de tarot (/tarot-guide).",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "Utiliser les numéros porte-bonheur de la semaine",
        heading: "10. Comment utiliser les numéros porte-bonheur de la semaine",
        paragraphs: [
          "Touchez « Numéros porte-bonheur 3D de la semaine » sur l’accueil pour ouvrir la machine dorée. Choisissez l’un des quatre formats — Loto 6/45 coréen, Loterie de retraite 720+, Powerball américain ou Mega Millions — et les boules sortent une à une dans le plateau de résultats.",
          "Le tirage est gratuit et ne consomme aucun point. Vos 10 derniers tirages sont conservés uniquement sur cet appareil et ne sont jamais envoyés au serveur. L’écran rappelle que ces numéros sont pour le plaisir et ne garantissent pas un gain.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "Lire le zodiaque (Big 3) × cinq éléments",
        heading: "11. Comment lire la carte zodiaque (Big 3) × cinq éléments",
        paragraphs: [
          "Zodiaque × Cinq Éléments est une carte croisée qui réunit sur un même écran le Soleil, la Lune et l’Ascendant occidentaux (Big 3) et les cinq éléments orientaux. Saisissez votre date de naissance : le signe solaire est calculé précisément par la longitude écliptique apparente du Soleil, le signe lunaire est une approximation astronomique issue du cycle de la Lune et de ses principaux termes périodiques, et l’Ascendant est calculé aussi si vous indiquez l’heure (inconnu sinon).",
          "L’élément oriental vient du même moteur de calendrier lunaire que le saju — piliers de l’année et du jour, équilibre des éléments — et utilise l’élément de la tige de l’année et l’animal. L’élément occidental (feu, terre, air, eau) rencontre l’élément oriental pour former 20 combinaisons, chacune avec une rareté, quatre équilibres (Passion · Intuition · Richesse · Destin) et une Fenêtre de puissance 2027.",
          "Une carte coûte 10P et rien n’est déduit avec un pass premium actif. Vous pouvez l’enregistrer en carte PNG 1080×1920 et la partager ; le lien d’invitation « Comparer avec un ami » ne contient que le code Big 3 et élément, jamais votre date de naissance. Les conseils de saisie et la base de calcul sont dans le Guide du zodiaque (/zodiac-guide).",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "Participer au vote de la prochaine mise à jour",
        heading: "12. Comment participer au vote de la prochaine mise à jour",
        paragraphs: [
          "Dans la carte « Triple mise à jour de fin d’année » de l’accueil, votez pour la fonction que vous voulez voir ouverte en premier. Les candidats sont la Chiromancie par choix, le Calendrier des jours fastes et la Lecture du visage par IA.",
          "Chaque personne vote une fois et le choix est définitif. Le vote est enregistré uniquement sur cet appareil et les résultats globaux seront reflétés séparément plus tard. Le Rapport de vies antérieures et le Talisman porte-bonheur 2027 de la même carte sont des cartes verrouillées affichant leur date d’ouverture.",
        ],
      },
    ],
  },
  de: {
    heroNote: "Weiter unten erklärt diese Seite auch Tarotdeutungen, wöchentliche Glückszahlen, Sternzeichen (Big 3) × fünf Elemente und die Abstimmung zum nächsten Update.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "Tarot-Legung lesen",
        heading: "9. Tarot-Legung lesen",
        paragraphs: [
          "Wähle in der Tarot-Kategorie zuerst ein Thema — Liebe, Geld, Beruf oder Gesundheit — und dann eine Legung: eine Karte, drei Karten oder fünf Karten. Eine Karte gibt eine kurze Botschaft für heute; drei Karten lesen Vergangenheit · Gegenwart · Zukunft; fünf Karten lesen Situation · Verborgener Faktor · Rat · Einfluss · Ergebnis der Reihe nach.",
          "Du kannst auch dein Anliegen in einer Zeile (max. 90 Zeichen) notieren und einen Themen-Chip antippen — Liebe & Beziehung, Arbeit & Beruf, Geld & Investieren, Richtung für heute — um einen Rat passend zu deiner Frage zu erhalten. Mit „Umgekehrte Karten einbeziehen“ werden kopfüber gezogene Karten über ihre Schattenbedeutung gelesen.",
          "Ziehe deine Karten selbst aus den 78 Karten (22 Große und 56 Kleine Arkana). Eine Deutung kostet 10P, mit aktivem Premium-Pass wird nichts abgezogen. Symbolik und Bedeutungen je Bereich jeder Karte stehen im 78-Karten-Tarotlexikon (/tarot-guide).",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "Wöchentliche Glückszahlen nutzen",
        heading: "10. So nutzt du die Glückszahlen dieser Woche",
        paragraphs: [
          "Tippe auf dem Startbildschirm auf „Glückszahlen dieser Woche 3D“, um die goldene Ziehungsmaschine zu öffnen. Wähle eines von vier Formaten — Korea Lotto 6/45, Rentenlotterie 720+, US Powerball oder US Mega Millions — und die Kugeln fallen eine nach der anderen in die Ergebnisschale.",
          "Die Ziehung ist kostenlos und verbraucht keine Punkte. Deine letzten 10 Ziehungen werden nur auf diesem Gerät gespeichert und nie an den Server gesendet. Der Bildschirm weist darauf hin, dass die Zahlen der Unterhaltung dienen und keinen Gewinn garantieren.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "Sternzeichen (Big 3) × fünf Elemente lesen",
        heading: "11. So liest du die Karte Sternzeichen (Big 3) × fünf Elemente",
        paragraphs: [
          "Sternzeichen × Fünf Elemente ist eine Kreuzkarte, die westliche Sonne, Mond und Aszendent (Big 3) zusammen mit den östlichen fünf Elementen auf einem Bildschirm zeigt. Gib dein Geburtsdatum ein: Das Sonnenzeichen wird präzise aus der scheinbaren ekliptikalen Länge der Sonne berechnet, das Mondzeichen ist eine astronomische Näherung aus dem Mondzyklus und seinen Haupttermen, und der Aszendent wird ebenfalls berechnet, wenn du die Geburtszeit angibst (sonst unbekannt).",
          "Das östliche Element stammt aus derselben Mondkalender-Engine wie Saju — Jahres- und Tagessäule, Elementverteilung — und nutzt das Stamm-Element der Jahressäule und das Tierkreiszeichen. Das westliche Element (Feuer, Erde, Luft, Wasser) trifft auf das östliche Element und bildet 20 Kombinationen, jede mit Seltenheit, vier Balancen (Leidenschaft · Intuition · Reichtum · Schicksal) und einem Power-Fenster 2027.",
          "Eine Karte kostet 10P, mit aktivem Premium-Pass wird nichts abgezogen. Du kannst sie als 1080×1920-PNG-Karte speichern und teilen; der Einladungslink von „Mit Freund vergleichen“ enthält nur den Big-3- und Elementcode, nie dein Geburtsdatum. Eingabetipps und Berechnungsgrundlage stehen im Sternzeichen-Ratgeber (/zodiac-guide).",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "Abstimmung zum nächsten Update",
        heading: "12. So nimmst du an der Abstimmung zum nächsten Update teil",
        paragraphs: [
          "In der Karte „Jahresend-Dreifach-Update“ auf dem Startbildschirm kannst du abstimmen, welche Funktion zuerst freigeschaltet werden soll. Die Kandidaten sind Wahl-Handlesekunst, Kalender der günstigen Tage und KI-Gesichtsdeutung.",
          "Jede Person stimmt einmal ab, die Wahl kann nicht geändert werden. Deine Stimme wird nur auf diesem Gerät gespeichert, Gesamtergebnisse werden später separat ausgewiesen. Der Lebensbericht aus früheren Leben und das persönliche Glücksamulett 2027 auf derselben Karte sind gesperrte Karten mit Öffnungsdatum.",
        ],
      },
    ],
  },
  pt: {
    heroNote: "Mais abaixo, esta página também explica como usar as leituras de tarô, os números da sorte semanais, o signo (Big 3) × cinco elementos e a votação da próxima atualização.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "Como ler uma tiragem de tarô",
        heading: "9. Como ler uma tiragem de tarô",
        paragraphs: [
          "Na categoria Tarô, escolha primeiro o tema — amor, dinheiro, carreira ou saúde — e depois a tiragem: uma carta, três cartas ou cinco cartas. Uma carta traz uma mensagem curta para hoje; três cartas leem Passado · Presente · Futuro; cinco cartas leem Situação · Fator oculto · Conselho · Influência · Resultado, nessa ordem.",
          "Você também pode escrever sua preocupação em uma linha (até 90 caracteres) e tocar num chip de tema — Amor e relações, Trabalho e carreira, Dinheiro e investimento, Direção de hoje — para receber um conselho adequado à sua pergunta. Ative “Incluir cartas invertidas” para ler as cartas de cabeça para baixo pelo seu significado de sombra.",
          "Escolha você mesmo as cartas entre as 78 (22 Arcanos Maiores e 56 Menores). Cada leitura custa 10P e nada é descontado com o passe premium ativo. O simbolismo e os significados por área de cada carta estão no dicionário de 78 cartas de tarô (/tarot-guide).",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "Como usar os números da sorte semanais",
        heading: "10. Como usar os números da sorte desta semana",
        paragraphs: [
          "Toque em “Números da sorte desta semana 3D” na tela inicial para abrir a máquina dourada. Escolha um dos quatro formatos — Lotto 6/45 da Coreia, Loteria de Previdência 720+, Powerball dos EUA ou Mega Millions — e as bolas saem uma a uma para a bandeja de resultados.",
          "O sorteio é gratuito e não gasta pontos. Seus últimos 10 sorteios ficam salvos apenas neste aparelho e nunca são enviados ao servidor. A tela avisa que são números de entretenimento e não garantem prêmio.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "Como ler signo (Big 3) × cinco elementos",
        heading: "11. Como ler o mapa de signo (Big 3) × cinco elementos",
        paragraphs: [
          "Signo × Cinco Elementos é um mapa cruzado que mostra na mesma tela o Sol, a Lua e o Ascendente ocidentais (Big 3) junto com os cinco elementos orientais. Informe sua data de nascimento: o signo solar é calculado com precisão pela longitude eclíptica aparente do Sol, o signo lunar é uma aproximação astronômica pelo ciclo da Lua e seus principais termos periódicos, e o Ascendente também é calculado se você informar a hora (desconhecido se não).",
          "O elemento oriental vem do mesmo motor de calendário lunar do saju — pilares do ano e do dia e distribuição dos elementos — e usa o elemento do tronco do ano e o animal. O elemento ocidental (fogo, terra, ar, água) encontra o oriental e forma 20 combinações, cada uma com raridade, quatro equilíbrios (Paixão · Intuição · Riqueza · Destino) e uma Janela de Poder 2027.",
          "Cada mapa custa 10P e nada é descontado com o passe premium ativo. Você pode salvá-lo como cartão PNG 1080×1920 e compartilhar; o link de convite de “Comparar com um amigo” leva apenas o código do Big 3 e do elemento, nunca sua data de nascimento. Dicas de entrada e a base do cálculo estão no Guia do signo (/zodiac-guide).",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "Como participar da votação da próxima atualização",
        heading: "12. Como participar da votação da próxima atualização",
        paragraphs: [
          "No cartão “Atualização tripla de fim de ano” da tela inicial, vote no recurso que você quer que abra primeiro. Os candidatos são Quiromancia por escolhas, Calendário de dias auspiciosos e Leitura de rosto com IA.",
          "Cada pessoa vota uma vez e a escolha não pode ser alterada. O voto fica salvo apenas neste aparelho, e os resultados totais serão refletidos separadamente mais tarde. O Relatório de vidas passadas e o Amuleto da sorte 2027 no mesmo cartão são cartões bloqueados com a data de abertura.",
        ],
      },
    ],
  },
  hi: {
    heroNote: "नीचे इस पृष्ठ पर टैरो रीडिंग, साप्ताहिक भाग्यशाली नंबर, राशि (बिग 3) × पंच तत्व और अगले अपडेट के वोट का उपयोग भी समझाया गया है।",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "टैरो स्प्रेड कैसे पढ़ें",
        heading: "9. टैरो स्प्रेड कैसे पढ़ें",
        paragraphs: [
          "टैरो श्रेणी में पहले विषय चुनें — प्रेम, धन, करियर या स्वास्थ्य — और फिर स्प्रेड: एक कार्ड, तीन कार्ड या पाँच कार्ड। एक कार्ड आज का छोटा संदेश देता है; तीन कार्ड अतीत · वर्तमान · भविष्य पढ़ते हैं; पाँच कार्ड क्रम से स्थिति · छिपा कारक · सलाह · प्रभाव · परिणाम पढ़ते हैं।",
          "चाहें तो अपनी चिंता एक पंक्ति में (अधिकतम 90 अक्षर) लिखें और प्रेम व संबंध, काम व करियर, धन व निवेश, आज की दिशा में से कोई विषय चिप दबाएँ — प्रश्न के अनुरूप सलाह भी मिलेगी। “उल्टे कार्ड शामिल करें” चालू करने पर उल्टे निकले कार्ड को छाया अर्थ में पढ़ा जाता है।",
          "कार्ड 78 (22 मेजर और 56 माइनर आर्काना) में से आप स्वयं चुनते हैं। हर रीडिंग की कीमत 10P है और सक्रिय प्रीमियम पास के साथ कुछ नहीं कटता। हर कार्ड का प्रतीक और क्षेत्रवार अर्थ टैरो 78 कार्ड शब्दकोश (/tarot-guide) में है।",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "साप्ताहिक भाग्यशाली नंबर का उपयोग",
        heading: "10. इस सप्ताह के भाग्यशाली नंबर का उपयोग कैसे करें",
        paragraphs: [
          "होम स्क्रीन पर “इस सप्ताह के भाग्यशाली नंबर 3D” दबाएँ तो सुनहरी ड्रॉ मशीन खुलती है। चार रूपों में से एक चुनें — कोरिया लोटो 6/45, पेंशन लॉटरी 720+, यूएस पावरबॉल या यूएस मेगा मिलियंस — और गेंदें एक-एक कर परिणाम ट्रे में आती हैं।",
          "ड्रॉ मुफ़्त है और कोई पॉइंट नहीं कटता। आपके अंतिम 10 ड्रॉ केवल इसी डिवाइस में सहेजे जाते हैं और सर्वर पर नहीं भेजे जाते। स्क्रीन पर बताया जाता है कि ये मनोरंजन के लिए हैं और जीत की गारंटी नहीं देते।",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "राशि (बिग 3) × पंच तत्व कैसे पढ़ें",
        heading: "11. राशि (बिग 3) × पंच तत्व चार्ट कैसे पढ़ें",
        paragraphs: [
          "राशि × पंच तत्व एक क्रॉस चार्ट है जो पश्चिमी सूर्य, चंद्र और उदय राशि (बिग 3) को पूर्वी पंच तत्वों के साथ एक ही स्क्रीन पर दिखाता है। जन्म तिथि डालें: सूर्य राशि सूर्य के आभासी क्रांतिवृत्तीय देशांतर से सटीक निकाली जाती है, चंद्र राशि चंद्रमा के चक्र और मुख्य खगोलीय सुधारों से अनुमानित होती है, और जन्म समय डालने पर उदय राशि भी निकाली जाती है (न डालने पर अज्ञात)।",
          "पूर्वी तत्व साजू के उसी चंद्र-पंचांग इंजन से आता है — वर्ष और दिन स्तंभ तथा तत्व संतुलन — और वर्ष स्तंभ का तत्व व पशु चिह्न लेता है। पश्चिमी तत्व (अग्नि, पृथ्वी, वायु, जल) पूर्वी तत्व से मिलकर 20 संयोजन बनाते हैं, जिनमें दुर्लभता, चार संतुलन (जुनून · अंतर्ज्ञान · धन · नियति) और 2027 पावर विंडो दिखाई जाती है।",
          "एक चार्ट की कीमत 10P है और सक्रिय प्रीमियम पास के साथ कुछ नहीं कटता। इसे 1080×1920 PNG कार्ड के रूप में सहेजकर साझा किया जा सकता है; “मित्र से तुलना” का आमंत्रण लिंक केवल बिग 3 और तत्व कोड रखता है, जन्म तिथि कभी नहीं। इनपुट सुझाव और गणना का आधार राशि गाइड (/zodiac-guide) में है।",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "अगले अपडेट के वोट में भाग लेना",
        heading: "12. अगले अपडेट के वोट में कैसे भाग लें",
        paragraphs: [
          "होम स्क्रीन के “साल के अंत का त्रिगुण अपडेट” कार्ड में आप वोट कर सकते हैं कि कौन-सी सुविधा पहले खुले। उम्मीदवार हैं विकल्प-आधारित हस्तरेखा, शुभ दिन (तिथि चयन) कैलेंडर और AI मुख-दर्शन।",
          "हर व्यक्ति एक बार वोट करता है और चुनाव बदला नहीं जा सकता। वोट केवल इसी डिवाइस में सहेजा जाता है और कुल परिणाम बाद में अलग से दिखाए जाएँगे। उसी कार्ड पर पूर्वजन्म रिपोर्ट और 2027 व्यक्तिगत भाग्य ताबीज़ खुलने की तारीख वाले ताला-कार्ड हैं।",
        ],
      },
    ],
  },
  vi: {
    heroNote: "Phía dưới trang này còn hướng dẫn cách dùng xem tarot, số may mắn hằng tuần, cung hoàng đạo (Big 3) × ngũ hành và bình chọn cập nhật tiếp theo.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "Cách đọc một trải bài tarot",
        heading: "9. Cách đọc một trải bài tarot",
        paragraphs: [
          "Trong mục Tarot, hãy chọn chủ đề trước — tình yêu, tài lộc, sự nghiệp hoặc sức khỏe — rồi chọn kiểu trải: một lá, ba lá hoặc năm lá. Một lá cho thông điệp nhanh hôm nay; ba lá đọc Quá khứ · Hiện tại · Tương lai; năm lá đọc Tình huống · Yếu tố ẩn · Lời khuyên · Ảnh hưởng · Kết quả theo thứ tự.",
          "Bạn cũng có thể ghi điều băn khoăn trong một dòng (tối đa 90 ký tự) và chạm nhãn chủ đề — Tình yêu & quan hệ, Công việc & sự nghiệp, Tiền bạc & đầu tư, Hướng đi hôm nay — để nhận lời khuyên hợp với câu hỏi. Bật “Bao gồm lá ngược” để đọc lá bị lật ngược theo nghĩa bóng tối của nó.",
          "Bạn tự chọn bài từ bộ 78 lá (22 Ẩn chính và 56 Ẩn phụ). Mỗi lần xem giá 10P và không bị trừ khi đang dùng gói premium. Biểu tượng và ý nghĩa theo từng lĩnh vực của mỗi lá có trong Từ điển 78 lá tarot (/tarot-guide).",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "Cách dùng số may mắn hằng tuần",
        heading: "10. Cách dùng số may mắn tuần này",
        paragraphs: [
          "Chạm “Số may mắn tuần này 3D” trên màn hình chính để mở máy quay số vàng. Chọn một trong bốn hình thức — Lotto Hàn Quốc 6/45, Xổ số hưu trí 720+, Powerball Mỹ hoặc Mega Millions — và các bóng sẽ lần lượt ra khay kết quả.",
          "Quay số miễn phí và không trừ điểm. 10 lần quay gần nhất chỉ lưu trên thiết bị này, không gửi lên máy chủ. Màn hình ghi rõ đây là số giải trí, không bảo đảm trúng thưởng.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "Cách đọc cung hoàng đạo (Big 3) × ngũ hành",
        heading: "11. Cách đọc biểu đồ cung hoàng đạo (Big 3) × ngũ hành",
        paragraphs: [
          "Cung hoàng đạo × Ngũ hành là biểu đồ giao thoa hiển thị cùng lúc Mặt Trời, Mặt Trăng, Cung mọc phương Tây (Big 3) và ngũ hành phương Đông trên một màn hình. Nhập ngày sinh: cung Mặt Trời tính chính xác theo hoàng kinh biểu kiến của Mặt Trời, cung Mặt Trăng là xấp xỉ thiên văn từ chu kỳ Mặt Trăng và các số hạng điều hòa chính, còn Cung mọc cũng được tính khi có giờ sinh (không có thì để trống).",
          "Ngũ hành phương Đông lấy từ cùng bộ máy lịch vạn niên với saju — trụ năm, trụ ngày và phân bố ngũ hành — dùng hành của thiên can năm và con giáp. Nguyên tố phương Tây (lửa, đất, khí, nước) gặp ngũ hành phương Đông tạo thành 20 tổ hợp, mỗi tổ hợp có độ hiếm, bốn cân bằng (Đam mê · Trực giác · Tài lộc · Vận mệnh) và Cửa sổ năng lượng 2027.",
          "Mỗi biểu đồ giá 10P và không bị trừ khi đang dùng gói premium. Bạn có thể lưu thành thẻ PNG 1080×1920 và chia sẻ; liên kết mời “So sánh với bạn bè” chỉ chứa mã Big 3 và ngũ hành, tuyệt đối không có ngày sinh. Mẹo nhập liệu và cơ sở tính toán nằm trong Hướng dẫn cung hoàng đạo (/zodiac-guide).",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "Cách tham gia bình chọn cập nhật tiếp theo",
        heading: "12. Cách tham gia bình chọn cập nhật tiếp theo",
        paragraphs: [
          "Trong thẻ “Cập nhật ba đòn cuối năm” trên màn hình chính, bạn có thể bình chọn tính năng muốn mở trước. Ba ứng viên là Xem chỉ tay theo lựa chọn, Lịch ngày lành (chọn ngày) và Đọc tướng mặt bằng AI.",
          "Mỗi người bình chọn một lần và không thể thay đổi. Phiếu chỉ lưu trên thiết bị này, kết quả tổng hợp sẽ được phản ánh riêng sau. Báo cáo tiền kiếp và Bùa may mắn 2027 cá nhân trong cùng thẻ là thẻ khóa có ghi ngày mở.",
        ],
      },
    ],
  },
  th: {
    heroNote: "ด้านล่างของหน้านี้ยังอธิบายวิธีใช้ไพ่ทาโรต์ เลขนำโชกประจำสัปดาห์ ราศี (Big 3) × ห้าธาตุ และการโหวตอัปเดตถัดไปด้วย",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "วิธีอ่านไพ่ทาโรต์",
        heading: "9. วิธีอ่านไพ่ทาโรต์",
        paragraphs: [
          "ในหมวดทาโรต์ ให้เลือกหัวข้อก่อน — ความรัก การเงิน การงาน หรือสุขภาพ — แล้วเลือกการวางไพ่: ใบเดียว สามใบ หรือห้าใบ ใบเดียวให้ข้อความสั้น ๆ ของวันนี้ สามใบอ่าน อดีต · ปัจจุบัน · อนาคต ห้าใบอ่าน สถานการณ์ · ปัจจัยซ่อนเร้น · คำแนะนำ · อิทธิพลรอบข้าง · ผลลัพธ์ ตามลำดับ",
          "จะเขียนความกังวลหนึ่งบรรทัด (ไม่เกิน 90 ตัวอักษร) และแตะป้ายหัวข้อ — ความรักและความสัมพันธ์ งานและการย้ายงาน เงินและการลงทุน ทิศทางวันนี้ — ก็ได้คำแนะนำที่ตรงกับคำถาม เปิด “รวมไพ่กลับหัว” เพื่ออ่านไพ่หัวกลับด้วยความหมายด้านมืด",
          "คุณเลือกไพ่เองจากสำรับ 78 ใบ (Major 22 ใบ · Minor 56 ใบ) การดูหนึ่งครั้งใช้ 10P และไม่หักระหว่างใช้สมาชิกพรีเมียม ความหมายและสัญลักษณ์รายด้านของแต่ละใบดูได้ในพจนานุกรมไพ่ทาโรต์ 78 ใบ (/tarot-guide)",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "วิธีใช้เลขนำโชกประจำสัปดาห์",
        heading: "10. วิธีใช้เลขนำโชกประจำสัปดาห์",
        paragraphs: [
          "แตะ “เลขนำโชกประจำสัปดาห์ 3D” บนหน้าแรกเพื่อเปิดเครื่องจับฉลากสีทอง เลือกรูปแบบหนึ่งจากสี่แบบ — ลอตเตอรี่เกาหลี 6/45, สลากบำนาญ 720+, Powerball สหรัฐ หรือ Mega Millions แล้วลูกบอลจะออกทีละลูกไปยังถาดผลลัพธ์",
          "การจับฉลากฟรีและไม่หักพอยต์ ประวัติ 10 ครั้งล่าสุดเก็บไว้ในอุปกรณ์นี้เท่านั้น ไม่ส่งไปเซิร์ฟเวอร์ หน้าจอระบุว่าเป็นเลขเพื่อความบันเทิง ไม่รับประกันการถูกรางวัล",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "วิธีอ่านราศี (Big 3) × ห้าธาตุ",
        heading: "11. วิธีอ่านแผนภูมิราศี (Big 3) × ห้าธาตุ",
        paragraphs: [
          "ราศี × ห้าธาตุ คือแผนภูมิไขว้ที่แสดงราศีดวงอาทิตย์ ดวงจันทร์ และราศีขึ้นแบบตะวันตก (Big 3) คู่กับห้าธาตุตะวันออกในหน้าจอเดียว ใส่วันเกิด: ราศีดวงอาทิตย์คำนวณแม่นยำจากลองจิจูดสุริยวิถีปรากฏของดวงอาทิตย์ ราศีดวงจันทร์เป็นค่าประมาณทางดาราศาสตร์จากคาบดวงจันทร์และการแก้ไขคาบหลัก และหากใส่เวลเกิดจะคำนวณราศีขึ้นด้วย (ไม่ใส่คือไม่ทราบ)",
          "ธาตุตะวันออกมาจากเครื่องปฏิทินจันทรคติเดียวกับซาจู — เสาปี เสาวัน และสัดส่วนธาตุ — ใช้ธาตุของก้านฟ้าปีและปีนักษัตร ธาตุตะวันตก (ไฟ ดิน ลม น้ำ) ผสานกับธาตุตะวันออกเป็น 20 คู่ แต่ละคู่แสดงความหายาก สมดุลสี่ด้าน ( Passion · Intuition · Wealth · Destiny ) และหน้าต่างพลัง 2027",
          "แต่ละแผนภูมิใช้ 10P และไม่หักระหว่างใช้สมาชิกพรีเมียม บันทึกเป็นการ์ด PNG 1080×1920 และแชร์ได้ ลิงก์เชิญ “เปรียบเทียบกับเพื่อน” มีเพียงรหัส Big 3 และธาตุ ไม่มีวันเกิด คู่มือการกรอกและหลักการคำนวณอยู่ในคู่มือราศี (/zodiac-guide)",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "วิธีร่วมโหวตอัปเดตถัดไป",
        heading: "12. วิธีร่วมโหวตอัปเดตถัดไป",
        paragraphs: [
          "ในการ์ด “อัปเดตสามจังหวะสิ้นปี” บนหน้าแรก คุณโหวตฟีเจอร์ที่อยากให้เปิดก่อนได้ ผู้สมัครคือ ดูมือแบบเลือกตอบ ปฏิทินวันมงคล (擇日) และดูหน้าด้วย AI",
          "แต่ละคนโหวตได้หนึ่งครั้งและเปลี่ยนไม่ได้ ผลโหวตเก็บในอุปกรณ์นี้เท่านั้น ยอดรวมจะแสดงแยกในภายหลัง รายงานชาติก่อนและเครื่องรางนำโชก 2027 ในการ์ดเดียวกันเป็นการ์ดล็อกที่บอกวันเปิด",
        ],
      },
    ],
  },
  id: {
    heroNote: "Di bagian bawah halaman ini juga dijelaskan cara memakai bacaan tarot, angka keberuntungan mingguan, zodiak (Big 3) × lima elemen, dan voting pembaruan berikutnya.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "Cara membaca spread tarot",
        heading: "9. Cara membaca spread tarot",
        paragraphs: [
          "Di kategori Tarot, pilih dulu topik — cinta, keuangan, karier, atau kesehatan — lalu pilih spread: satu kartu, tiga kartu, atau lima kartu. Satu kartu memberi pesan singkat hari ini; tiga kartu membaca Masa Lalu · Sekarang · Masa Depan; lima kartu membaca Situasi · Faktor tersembunyi · Saran · Pengaruh · Hasil secara berurutan.",
          "Anda juga bisa menulis kekhawatiran dalam satu baris (maks. 90 karakter) dan mengetuk chip topik — Cinta & hubungan, Pekerjaan & karier, Uang & investasi, Arah hari ini — untuk saran yang sesuai pertanyaan. Aktifkan “Sertakan kartu terbalik” untuk membaca kartu terbalik dengan makna bayangannya.",
          "Pilih kartu sendiri dari 78 kartu (22 Arcana Mayor dan 56 Minor). Satu bacaan berbiaya 10P dan tidak dipotong saat pas premium aktif. Simbol dan arti per bidang setiap kartu ada di kamus tarot 78 kartu (/tarot-guide).",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "Cara memakai angka keberuntungan mingguan",
        heading: "10. Cara memakai angka keberuntungan minggu ini",
        paragraphs: [
          "Ketuk “Angka keberuntungan minggu ini 3D” di layar utama untuk membuka mesin undian emas. Pilih salah satu dari empat format — Lotto Korea 6/45, Lotere Pensiun 720+, Powerball AS, atau Mega Millions AS — dan bola keluar satu per satu ke baki hasil.",
          "Undian gratis dan tidak memakai poin. 10 undian terakhir hanya disimpan di perangkat ini dan tidak pernah dikirim ke server. Layar menyatakan angka ini untuk hiburan dan tidak menjamin menang.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "Cara membaca zodiak (Big 3) × lima elemen",
        heading: "11. Cara membaca peta zodiak (Big 3) × lima elemen",
        paragraphs: [
          "Zodiak × Lima Elemen adalah peta silang yang menampilkan Matahari, Bulan, dan Ascendant Barat (Big 3) bersama lima elemen Timur dalam satu layar. Masukkan tanggal lahir: zodiak Matahari dihitung presisi dari bujur ekliptika semu Matahari, zodiak Bulan adalah perkiraan astronomis dari siklus Bulan dan suku periodik utamanya, dan Ascendant juga dihitung bila jam lahir diisi (tidak diketahui bila kosong).",
          "Elemen Timur berasal dari mesin kalender lunar yang sama dengan saju — pilar tahun dan hari serta sebaran elemen — memakai elemen batang tahun dan shio. Elemen Barat (api, tanah, udara, air) bertemu elemen Timur membentuk 20 kombinasi, masing-masing dengan kelangkaan, empat keseimbangan (Gairah · Intuisi · Kekayaan · Takdir), dan Jendela Kekuatan 2027.",
          "Satu peta berbiaya 10P dan tidak dipotong saat pas premium aktif. Anda dapat menyimpannya sebagai kartu PNG 1080×1920 dan membagikannya; tautan undangan “Bandingkan dengan teman” hanya memuat kode Big 3 dan elemen, tidak pernah tanggal lahir. Tips input dan dasar perhitungan ada di Panduan zodiak (/zodiac-guide).",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "Cara ikut voting pembaruan berikutnya",
        heading: "12. Cara ikut voting pembaruan berikutnya",
        paragraphs: [
          "Di kartu “Pembaruan Tiga Serangkai Akhir Tahun” di layar utama, Anda bisa memilih fitur yang ingin dibuka lebih dulu. Kandidatnya adalah Ramalan Telapak Tangan pilihan, Kalender Hari Baik, dan Baca Wajah AI.",
          "Setiap orang memilih satu kali dan pilihan tidak dapat diubah. Pilihan hanya disimpan di perangkat ini, dan hasil keseluruhan akan ditampilkan terpisah nanti. Laporan Kehidupan Lampau dan Jimat Keberuntungan 2027 di kartu yang sama adalah kartu terkunci dengan tanggal pembukaan.",
        ],
      },
    ],
  },
  tl: {
    heroNote: "Sa ibaba ng page na ito, nakasaad din ang paggamit ng tarot readings, linggong lucky numbers, zodiac (Big 3) × limang elemento, at botohan para sa susunod na update.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "Paano basahin ang tarot spread",
        heading: "9. Paano basahin ang tarot spread",
        paragraphs: [
          "Sa kategoryang Tarot, pumili muna ng paksa — pag-ibig, pera, karera o kalusugan — at pagkatapos ang spread: isang card, tatlong card, o limang card. Ang isang card ay maikling mensahe ngayong araw; ang tatlong card ay Nakaraan · Kasalukuyan · Hinaharap; ang limang card ay Sitwasyon · Nakatagong salik · Payo · Impluwensya · Resulta sa pagkakasunod-sunod.",
          "Maaari ka ring magsulat ng alalahanin sa isang linya (hanggang 90 character) at pindutin ang chip ng paksa — Pag-ibig at relasyon, Trabaho at karera, Pera at pamumuhunan, Direksyon ngayon — para sa payong bagay sa tanong. I-on ang “Isama ang nakabaligtad na card” para basahin ang nakabaligtad na card sa shadow meaning nito.",
          "Ikaw mismo ang pipili ng card mula sa 78 (22 Major at 56 Minor Arcana). Ang bawat reading ay 10P at walang bawas kapag may aktibong premium pass. Nasa 78-card tarot dictionary (/tarot-guide) ang simbolo at kahulugan ng bawat card sa bawat larangan.",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "Paggamit ng linggong lucky numbers",
        heading: "10. Paano gamitin ang linggong lucky numbers",
        paragraphs: [
          "Pindutin ang “Linggong lucky numbers 3D” sa home screen para buksan ang gintong draw machine. Pumili sa apat na format — Korea Lotto 6/45, Pension Lottery 720+, US Powerball o US Mega Millions — at lalabas ang bola nang isa-isa sa result tray.",
          "Libre ang pag-draw at walang bawas na puntos. Ang huling 10 draw ay nakaimbak lamang sa device na ito at hindi ipinapadala sa server. Nakasaad sa screen na para sa libangan ang mga numero at hindi nagbibigay-katiyakan ng panalo.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "Paano basahin ang zodiac (Big 3) × limang elemento",
        heading: "11. Paano basahin ang zodiac (Big 3) × limang elemento chart",
        paragraphs: [
          "Ang Zodiac × Limang Elemento ay cross chart na nagpapakita ng Western Sun, Moon at Rising (Big 3) kasama ng Eastern na limang elemento sa isang screen. Ilagay ang petsa ng kapanganakan: ang Sun sign ay tumpak na kinakalkula mula sa apparent ecliptic longitude ng Araw, ang Moon sign ay astronomical approximation mula sa cycle ng Buwan at mga pangunahing termino, at ang Rising ay kinakalkula rin kapag may oras ng kapanganakan (hindi alam kapag wala).",
          "Ang Eastern element ay mula sa parehong lunar-calendar engine ng saju — year at day pillars at balanse ng elemento — gamit ang stem element ng taon at ang hayop. Ang Western element (apoy, lupa, hangin, tubig) ay sumasalubong sa Eastern element at bumubuo ng 20 kombinasyon, bawat isa may rarity, apat na balanse (Pasyon · Intuwisyon · Kayamanan · Tadhana) at 2027 Power Window.",
          "Ang isang chart ay 10P at walang bawas kapag may aktibong premium pass. Maaari itong i-save bilang 1080×1920 PNG card at i-share; ang invite link ng “Ikumpara sa kaibigan” ay may code lang ng Big 3 at elemento, hindi kailanman ang petsa ng kapanganakan. Nasa gabay sa zodiac (/zodiac-guide) ang tips sa paglalagay at batayan ng pagkalkula.",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "Pagsali sa botohan ng susunod na update",
        heading: "12. Paano sumali sa botohan ng susunod na update",
        paragraphs: [
          "Sa card na “Year-End Triple Update” sa home screen, maaari kang bomoto kung anong feature ang gustong buksan muna. Ang mga kandidato ay Pick-based Palm Reading, Auspicious Day Calendar, at AI Face Reading.",
          "Isang beses lang bumoboto ang bawat tao at hindi na mababago ang napili. Ang boto ay nakaimbak lamang sa device na ito, at ang kabuuang resulta ay ipapakita nang hiwalay sa ibang pagkakataon. Ang Past Life Report at 2027 Personal Lucky Talisman sa parehong card ay locked cards na may petsa ng pagbubukas.",
        ],
      },
    ],
  },
  tr: {
    heroNote: "Bu sayfanın altında tarot okumaları, haftalık şanslı sayılar, burç (Big 3) × beş element ve sonraki güncelleme oylamasının kullanımı da anlatılır.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "Tarot dizilimi nasıl okunur",
        heading: "9. Tarot dizilimi nasıl okunur",
        paragraphs: [
          "Tarot kategorisinde önce konuyu — aşk, para, kariyer veya sağlık — sonra dizilimi seçin: tek kart, üç kart veya beş kart. Tek kart bugün için kısa bir mesaj verir; üç kart Geçmiş · Şimdi · Gelecek, beş kart ise Durum · Gizli etken · Tavsiye · Etki · Sonuç sırasıyla okunur.",
          "İsterseniz endişenizi tek satırda (en fazla 90 karakter) yazıp bir konu çipine dokunun — Aşk ve ilişkiler, İş ve kariyer, Para ve yatırım, Bugünün yönü — sorunuza uygun tavsiye de gelir. “Ters kartları dahil et” açıkken ters gelen kart gölge anlamıyla okunur.",
          "Kartları 78 (22 Büyük ve 56 Küçük Arkana) içinden kendiniz seçersiniz. Bir okuma 10P’dir ve premium pas etkinken puan düşülmez. Her kartın sembolü ve alanlara göre anlamı 78 kartlı tarot sözlüğünde (/tarot-guide) yer alır.",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "Haftalık şanslı sayıları kullanma",
        heading: "10. Bu haftanın şanslı sayıları nasıl kullanılır",
        paragraphs: [
          "Ana ekranda “Bu haftanın şanslı sayıları 3D”ye dokununca altın çekiliş makinesi açılır. Dört biçimden birini seçin — Kore Lotto 6/45, Emeklilik Piyangosu 720+, ABD Powerball veya ABD Mega Millions — toplar sonuç tepsisine birer birer düşer.",
          "Çekiliş ücretsizdir ve puan harcanmaz. Son 10 çekiliş yalnızca bu cihazda saklanır ve sunucuya gönderilmez. Ekranda sayıların eğlence amaçlı olduğu ve kazanç garantisi vermediği belirtilir.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "Burç (Big 3) × beş element nasıl okunur",
        heading: "11. Burç (Big 3) × beş element haritası nasıl okunur",
        paragraphs: [
          "Burç × Beş Element, Batı’nın Güneş, Ay ve Yükselen burçlarını (Big 3) Doğu’nun beş elementiyle aynı ekranda gösteren çapraz bir haritadır. Doğum tarihinizi girin: Güneş burcu Güneş’in görünür ekliptik boylamından kesin hesaplanır, Ay burcu Ay’ın döngüsü ve başlıca düzeltme terimlerinden astronomik yaklaşımdır, doğum saati girilirse Yükselen de hesaplanır (girilmezse bilinmiyor).",
          "Doğu elementi saju ile aynı ay takvimi motorundan — yıl ve gün sütunları ve element dağılımı — gelir; yıl sütununun gövde elementini ve hayvanını kullanır. Batı elementi (ateş, toprak, hava, su) Doğu elementiyle birleşip 20 kombinasyon oluşturur; her birinde nadirlik, dört denge (Tutku · Sezgi · Servet · Kader) ve 2027 Güç Penceresi gösterilir.",
          "Bir harita 10P’dir ve premium pas etkinken puan düşülmez. 1080×1920 PNG kart olarak kaydedilip paylaşılabilir; “Arkadaşla karşılaştır” davet bağlantısı yalnızca Big 3 ve element kodunu taşır, doğum tarihi asla girmez. Giriş ipuçları ve hesaplama temeli Burç rehberinde (/zodiac-guide) yer alır.",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "Sonraki güncelleme oylamasına katılma",
        heading: "12. Sonraki güncelleme oylamasına nasıl katılınır",
        paragraphs: [
          "Ana ekrandaki “Yıl Sonu Üçlü Güncelleme” kartında önce açılmasını istediğiniz özelliğe oy verebilirsiniz. Adaylar Seçmeli el falı, Uğurlu gün (tarih seçimi) takvimi ve Yapay zekâ yüz okuma.",
          "Her kişi bir kez oy verir ve seçim değiştirilemez. Oyunuz yalnızca bu cihazda saklanır, toplam sonuçlar daha sonra ayrıca yansıtılır. Aynı karttaki Geçmiş Yaşam Raporu ve 2027 Kişisel Şans Tılsımı açılış tarihi yazan kilitli kartlardır.",
        ],
      },
    ],
  },
  ar: {
    heroNote: "يشرح أسفل هذه الصفحة أيضًا استخدام قراءات التاروت وأرقام الحظ الأسبوعية والأبراج (Big 3) × العناصر الخمسة والتصويت على التحديث التالي.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "كيف تقرأ توزيعة التاروت",
        heading: "9. كيف تقرأ توزيعة التاروت",
        paragraphs: [
          "في فئة التاروت اختر الموضوع أولًا — الحب أو المال أو المسار المهني أو الصحة — ثم اختر التوزيعة: بطاقة واحدة أو ثلاث بطاقات أو خمس بطاقات. البطاقة الواحدة تعطي رسالة سريعة لليوم؛ والثلاث تقرأ الماضي · الحاضر · المستقبل؛ والخمس تقرأ الحال · العامل الخفي · النصيحة · التأثير · النتيجة بالترتيب.",
          "يمكنك أيضًا كتابة همّك في سطر واحد (حتى 90 حرفًا) والضغط على شريحة موضوع — الحب والعلاقات، العمل والمسار المهني، المال والاستثمار، اتجاه اليوم — لتحصل على نصيحة تناسب سؤالك. عند تشغيل «تضمين البطاقات المقلوبة» تُقرأ البطاقة المقلوبة بمعناها الظلّي.",
          "تختار أنت البطاقات من 78 بطاقة (22 أركانا كبرى و56 صغرى). كل قراءة بـ10P ولا يُخصم شيء مع اشتراك بريميوم ساري. رموز كل بطاقة ومعانيها حسب المجال في قاموس التاروت ذي 78 بطاقة (/tarot-guide).",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "استخدام أرقام الحظ الأسبوعية",
        heading: "10. كيف تستخدم أرقام الحظ لهذا الأسبوع",
        paragraphs: [
          "اضغط «أرقام الحظ لهذا الأسبوع 3D» في الصفحة الرئيسية لفتح آلة السحب الذهبية. اختر أحد الأشكال الأربعة — لوتو كوريا 6/45، سحب التقاعد 720+، باوربول الأمريكية أو ميغا ميليونز — فتخرج الكرات واحدة تلو الأخرى إلى صينية النتائج.",
          "السحب مجاني ولا يخصم نقاطًا. تُحفظ آخر 10 سحبات على هذا الجهاز فقط ولا تُرسل إلى الخادم. توضّح الشاشة أن هذه الأرقام للتسلية ولا تضمن الفوز.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "كيف تقرأ الأبراج (Big 3) × العناصر الخمسة",
        heading: "11. كيف تقرأ خريطة الأبراج (Big 3) × العناصر الخمسة",
        paragraphs: [
          "الأبراج × العناصر الخمسة خريطة تقاطع تعرض في شاشة واحدة برج الشمس والقمر والطالع الغربية (Big 3) مع العناصر الخمسة الشرقية. أدخل تاريخ الميلاد: يُحسب البرج الشمسي بدقة من الطول الظاهر للشمس على مسار البروج، والبرج القمري تقريب فلكي من دورة القمر وأهم حدودها الدورية، ويُحسب الطالع أيضًا عند إدخال وقت الميلاد (غير معروف بدونه).",
          "يأتي العنصر الشرقي من محرك التقويم القمري نفسه في ساجو — عمودا السنة واليوم وتوزيع العناصر — ويستخدم عنصر جذع السنة وحيوانها. يتقابل العنصر الغربي (نار، تراب، هواء، ماء) مع العنصر الشرقي فيتكوّن 20 تركيبًا، لكل منها درجة ندرة وأربع موازنات (العاطفة · الحدس · الثروة · القدر) ونافذة طاقة 2027.",
          "الخريطة الواحدة بـ10P ولا يُخصم شيء مع اشتراك بريميوم ساري. يمكن حفظها كبطاقة PNG بدقة 1080×1920 ومشاركتها؛ رابط دعوة «المقارنة مع صديق» يحمل رمز Big 3 والعنصر فقط ولا يحتوي تاريخ الميلاد أبدًا. إرشادات الإدخال وأساس الحساب في دليل الأبراج (/zodiac-guide).",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "المشاركة في التصويت على التحديث التالي",
        heading: "12. كيف تشارك في التصويت على التحديث التالي",
        paragraphs: [
          "في بطاقة «التحديث الثلاثي لنهاية السنة» على الصفحة الرئيسية يمكنك التصويت على الميزة التي تريد فتحها أولًا. المرشحون: قراءة الكف الاختيارية، وتقويم الأيام الميمونة (اختيار التاريخ)، وقراءة الوجه بالذكاء الاصطناعي.",
          "يصوّت كل شخص مرة واحدة ولا يمكن تغيير الاختيار. يُحفظ تصويتك على هذا الجهاز فقط، وستُعرض النتائج الإجمالية لاحقًا بشكل منفصل. تقرير الحياة السابقة والتميمة الشخصية لعام 2027 في البطاقة نفسها بطاقتان مقفلتان يظهر تاريخ افتتاحهما.",
        ],
      },
    ],
  },
  bn: {
    heroNote: "নিচে এই পাতায় ট্যারো রিডিং, সাপ্তাহিক ভাগ্যবান সংখ্যা, রাশি (বিগ ৩) × পঞ্চ উপাদান এবং পরবর্তী আপডেট ভোটের ব্যবহারও দেওয়া আছে।",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "ট্যারো স্প্রেড কীভাবে পড়বেন",
        heading: "9. ট্যারো স্প্রেড কীভাবে পড়বেন",
        paragraphs: [
          "ট্যারো বিভাগে আগে বিষয় বেছে নিন — প্রেম, অর্থ, কর্ম বা স্বাস্থ্য — তারপর স্প্রেড: এক কার্ড, তিন কার্ড বা পাঁচ কার্ড। এক কার্ড আজকের সংক্ষিপ্ত বার্তা; তিন কার্ড অতীত · বর্তমান · ভবিষ্যৎ; পাঁচ কার্ড অবস্থা · গোপন উপাদান · পরামর্শ · প্রভাব · ফলাফল এই ক্রমে পড়ে।",
          "চাইলে এক লাইনে（সর্বোচ্চ ৯০ অক্ষর）আপনার দুশ্চিন্তা লিখে প্রেম ও সম্পর্ক, কাজ ও কর্মজীবন, অর্থ ও বিনিয়োগ, আজকের দিক — যেকোনো বিষয়ের চিপ চাপলে প্রশ্নানুগ পরামর্শও আসে। “উল্টো কার্ড অন্তর্ভুক্ত” চালু করলে উল্টো কার্ড ছায়া অর্থে পড়া হয়।",
          "৭৮টি কার্ড（২২ মেজর ও ৫৬ মাইনর আর্কানা）থেকে আপনি নিজে কার্ড বাছেন। এক রিডিং ১০P এবং প্রিমিয়াম চালু থাকলে কাটা হয় না। প্রতিটি কার্ডের প্রতীক ও ক্ষেত্রভিত্তিক অর্থ ট্যারো ৭৮ কার্ড অভিধানে（/tarot-guide）আছে।",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "সাপ্তাহিক ভাগ্যবান সংখ্যার ব্যবহার",
        heading: "10. এ সপ্তাহের ভাগ্যবান সংখ্যা কীভাবে ব্যবহার করবেন",
        paragraphs: [
          "হোম স্ক্রিনে “এ সপ্তাহের ভাগ্যবান সংখ্যা 3D” চাপলে সোনালি ড্র মেশিন খোলে। চারটি ধরনের একটি বেছে নিন — কোরিয়া লটো 6/45, পেনশন লটারি 720+, ইউএস পাওয়ারবল বা ইউএস মেগা মিলিয়ন — বলগুলো একে একে ফলাফল ট্রেতে আসে।",
          "ড্র বিনামূল্যে এবং কোনো পয়েন্ট কাটে না। শেষ ১০টি ড্র কেবল এই ডিভাইসে থাকে, সার্ভারে পাঠানো হয় না। পর্দায় বলা থাকে এগুলো বিনোদনের জন্য, জেতার নিশ্চয়তা দেয় না।",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "রাশি (বিগ ৩) × পঞ্চ উপাদান কীভাবে পড়বেন",
        heading: "11. রাশি (বিগ ৩) × পঞ্চ উপাদান চার্ট কীভাবে পড়বেন",
        paragraphs: [
          "রাশি × পঞ্চ উপাদান একটি ক্রস চার্ট যা পশ্চিমা সূর্য, চন্দ্র ও লগ্ন রাশি (বিগ ৩) এবং পূর্বীয় পঞ্চ উপাদান একই পর্দায় দেখায়। জন্ম তারিখ দিন: সূর্য রাশি সূর্যের আপাত ক্রান্তিবৃত্ত দ্রাঘিমা থেকে নিখুঁতভাবে, চন্দ্র রাশি চন্দ্রচক্র ও প্রধান পর্যায়বৃত্ত পদ থেকে জ্যোতির্বিজ্ঞানের আনুমান হিসেবে, এবং জন্ম সময় দিলে লগ্নও গণনা করা হয় (না দিলে অজ্ঞাত)।",
          "পূর্বীয় উপাদান সাজুর একই চন্দ্র-পঞ্জিকা ইঞ্জিন থেকে আসে — বছর ও দিনের স্তম্ভ এবং উপাদানের বিন্যাস — বছরের স্তম্ভের উপাদান ও প্রাণী নেয়। পশ্চিমা উপাদান (অগ্নি, পৃথিবী, বায়ু, জল) পূর্বীয় উপাদানের সঙ্গে মিলে ২০টি সংযোগ তৈরি করে, প্রতিটিতে দুর্লভতা, চারটি ভারসাম্য (আবেগ · অন্তর্দৃষ্টি · ধন · নিয়তি) ও ২০২৭ পাওয়ার উইন্ডো থাকে।",
          "একটি চার্ট ১০P এবং প্রিমিয়াম চালু থাকলে কাটা হয় না। ১০৮০×১৯২০ PNG কার্ড হিসেবে সেভ ও শেয়ার করা যায়; “বন্ধুর সঙ্গে তুলনা”-র আমন্ত্রণ লিংকে কেবল বিগ ৩ ও উপাদান কোড থাকে, জন্ম তারিখ কখনো নয়। ইনপুট টিপস ও গণনার ভিত্তি রাশি নির্দেশিকায়（/zodiac-guide）আছে।",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "পরবর্তী আপডেট ভোটে অংশ নেওয়ার উপায়",
        heading: "12. পরবর্তী আপডেট ভোটে কীভাবে অংশ নেবেন",
        paragraphs: [
          "হোম স্ক্রিনের “বছরশেষের তিন ধাপ আপডেট” কার্ডে কোন বৈশিষ্ট্য আগে খুলবে তা ভোট দিতে পারেন। প্রার্থী: বাছাইভিত্তিক হস্তরেখা, শুভ দিনের（তারিখ বাছাই）পঞ্জিকা এবং AI মুখদর্শন।",
          "প্রতিটি ব্যক্তি একবার ভোট দেন এবং পছন্দ বদলানো যায় না। ভোট কেবল এই ডিভাইসে থাকে, মোট ফলাফল পরে আলাদাভাবে দেখানো হবে। একই কার্ডের পূর্বজন্ম রিপোর্ট ও ২০২৭ ব্যক্তিগত ভাগ্য তাবিজ খোলার তারিখ লেখা তালা-কার্ড।",
        ],
      },
    ],
  },
  ru: {
    heroNote: "Ниже на этой странице также описано, как пользоваться чтениями таро, еженедельными счастливыми числами, картой знаков (Big 3) × пяти элементов и голосованием за следующее обновление.",
    chapters: [
      {
        id: "tarot-reading",
        tocLabel: "Как читать расклад таро",
        heading: "9. Как читать расклад таро",
        paragraphs: [
          "В категории «Таро» сначала выберите тему — любовь, деньги, карьера или здоровье, — затем расклад: одна карта, три карты или пять карт. Одна карта даёт короткое послание на сегодня; три карты читают Прошлое · Настоящее · Будущее; пять карт — Ситуация · Скрытый фактор · Совет · Влияние · Итог по порядку.",
          "Можно также записать волнующий вопрос одной строкой (до 90 символов) и нажать чип темы — Любовь и отношения, Работа и карьера, Деньги и инвестиции, Направление дня — чтобы получить совет под ваш вопрос. Если включить «Учитывать перевёрнутые карты», перевёрнутые карты читаются по теневому значению.",
          "Карты вы выбираете сами из 78 (22 Старших и 56 Младших арканов). Одно чтение стоит 10P, а при активном премиум-пропуске баллы не списываются. Символика и значения каждой карты по сферам — в словаре таро из 78 карт (/tarot-guide).",
        ],
      },
      {
        id: "lucky-numbers",
        tocLabel: "Как пользоваться еженедельными счастливыми числами",
        heading: "10. Как пользоваться счастливыми числами этой недели",
        paragraphs: [
          "Нажмите на главном экране «Счастливые числа недели 3D», чтобы открыть золотой барабан. Выберите один из четырёх форматов — корейское лото 6/45, пенсионная лотерея 720+, американский Powerball или Mega Millions, — и шары один за другим выпадут в лоток результата.",
          "Розыгрыш бесплатный и не тратит баллы. Последние 10 розыгрышей хранятся только на этом устройстве и не отправляются на сервер. На экране указано, что числа предназначены для развлечения и не гарантируют выигрыш.",
        ],
      },
      {
        id: "zodiac-eastwest",
        tocLabel: "Как читать знаки (Big 3) × пять элементов",
        heading: "11. Как читать карту знаков (Big 3) × пять элементов",
        paragraphs: [
          "Знаки × Пять элементов — перекрёстная карта, которая показывает западные Солнце, Луну и Асцендент (Big 3) вместе с восточными пятью элементами на одном экране. Введите дату рождения: солнечный знак рассчитывается точно по видимой эклиптической долготе Солнца, лунный знак — астрономическое приближение по циклу Луны и основным периодическим членам, а Асцендент вычисляется при указании времени рождения (без него неизвестен).",
          "Восточный элемент берётся из того же движка лунного календаря, что и саджу — столпы года и дня и распределение элементов — и использует элемент ствола года и животное. Западный элемент (огонь, земля, воздух, вода) встречается с восточным и образует 20 сочетаний; у каждого есть редкость, четыре баланса (Страсть · Интуиция · Богатство · Судьба) и Окно силы 2027.",
          "Одна карта стоит 10P, при активном премиум-пропуске баллы не списываются. Её можно сохранить как PNG-карту 1080×1920 и поделиться; пригласительная ссылка «Сравнить с другом» содержит только код Big 3 и элемента, но никогда — дату рождения. Подсказки по вводу и основа расчёта — в гиде по знакам (/zodiac-guide).",
        ],
      },
      {
        id: "update-vote",
        tocLabel: "Как участвовать в голосовании за следующее обновление",
        heading: "12. Как участвовать в голосовании за следующее обновление",
        paragraphs: [
          "В карточке «Тройное обновление конца года» на главном экране можно проголосовать за функцию, которую открыть первой. Кандидаты — Хиромантия по выбору, Календарь благоприятных дней (выбор даты) и ИИ-чтение лица.",
          "Каждый голосует один раз, выбор изменить нельзя. Голос хранится только на этом устройстве, а общие результаты будут отражены отдельно позже. Отчёт о прошлых жизнях и Личный талисман удачи 2027 на той же карточке — закрытые карточки с датой открытия.",
        ],
      },
    ],
  },
}
