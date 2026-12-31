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
    heroNote: "이 페이지 아래에는 타로 리딩, 이번 주 행운번호, 별자리(Big3)×오행, v4.0 새 기능(전생 리포트·부적·손금·길일·관상)의 이용 방법도 이어서 정리했습니다.",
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
        id: "v4-features",
        tocLabel: "v4.0 새 기능 이용 방법",
        heading: "12. v4.0 새 기능 이용 방법",
        paragraphs: [
          "홈의 각 기능 카드에서 전생 리포트·2027 맞춤 행운 부적·손금 분석·길일 캘린더·AI 관상 다섯 가지를 바로 열 수 있습니다. 전생 리포트는 생년월일로 24가지 전생 유형을 찾아 주고(20P), 2027 맞춤 행운 부적은 내 사주에 맞는 12종 중 하나를 골라 Pi Browser에서는 Pi 결제(일반 5 Pi·스페셜 10 Pi), 일반 웹에서는 포인트(일반 50P·스페셜 100P)로 원본을 받습니다. 손금 분석·AI 관상·길일 캘린더는 각 30P입니다.",
          "손금 분석은 사진을 찍거나 앨범에서 고르면 기기 안에서 바로 분석해 손형·손가락 비율·엄지 각도와 생명선·감정선·두뇌선을 풀이해 보여 주며(30P), 사진 없이 세 선을 직접 골라 보거나 결과에서 선 3개를 직접 보정할 수도 있습니다. AI 관상은 카메라 가이드에 맞춰 얼굴을 촬영하거나 얼굴형·눈매·코·입·턱선을 직접 골라 얼굴형·오행상을 봅니다. 손금·관상 사진은 기기 안에서만 분석하며 서버로 보내지 않고 원본 사진도 저장하지 않습니다. 길일 캘린더는 내 사주 기준으로 계약·이사·개업·결혼·여행에 좋은 날의 점수와 이유를 보여 줍니다.",
          "다섯 기능은 모두 전통 해석과 상징에 기반한 재미·참고용 콘텐츠이며, 의료·법률·투자 등의 전문적 조언이 아닙니다. 손금·관상 사진은 기기 안에서만 분석하며 서버로 보내지 않고, 원본 사진도 저장하지 않습니다. 결과 카드를 저장·공유할 때만 결과 이미지가 24시간 동안 임시 보관됩니다. 중요한 결정은 꼭 직접 확인하세요.",
        ],
      },
    ],
  },
  en: {
    heroNote: "The sections below also cover how to use tarot readings, weekly lucky numbers, zodiac (Big 3) × five elements and the v4.0 features (past life report, lucky talisman, palm reading, auspicious days and face reading).",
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
        id: "v4-features",
        tocLabel: "How to use the v4.0 features",
        heading: "12. How to use the v4.0 features",
        paragraphs: [
          "From the feature cards on the home screen, open all five: Past Life Report, 2027 Personalized Lucky Talisman, Palm Reading, Auspicious Day Calendar and AI Face Reading. The Past Life Report finds your past-life type among 24 from your birth date (20P), and the 2027 Talisman lets you pick one of 12 matched to your saju and get the original with Pi payment in Pi Browser (5 Pi standard · 10 Pi special) or points on the web (50P standard · 100P special). Palm Reading, AI Face Reading and the Auspicious Day Calendar cost 30P each.",
          "Palm Reading takes a photo or an album image and analyses it on your device right away to show your reading — hand shape, finger ratio, thumb angle and the life, heart and head lines (30P). You can also pick the three lines yourself without a photo or adjust them on the result screen. AI Face Reading guides your face on the camera screen or lets you choose face shape, eyes, nose, mouth and jaw yourself. Palm and face photos are analysed on your device only, never sent to a server, and the original photo is not stored. The Auspicious Day Calendar scores the best days for contracts, moving, opening a business, weddings and travel based on your saju, with the reasons why.",
          "All five features are for fun and reference, based on traditional readings and symbols; they are not professional medical, legal or investment advice. Palm and face photos are analysed on your device only, never sent to a server, and the original photo is not stored. Only when you save or share a result card is the result image kept temporarily for 24 hours. Please check important decisions yourself.",
        ],
      },
    ],
  },
  ja: {
    heroNote: "このページの下には、タロットリーディング、今週のラッキーナンバー、星座（ビッグスリー）×五行、v4.0の新機能（前世レポート・お守り・手相・吉日・観相）の使い方もまとめています。",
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
        id: "v4-features",
        tocLabel: "v4.0の新機能の使い方",
        heading: "12. v4.0の新機能の使い方",
        paragraphs: [
          "ホームの各機能カードから、前世レポート・2027年専用開運お守り・手相占い・吉日カレンダー・AI観相の5つをすぐに開けます。前世レポートは生年月日から24種の前世タイプを導き（20P）、2027年のお守りは自分の命式に合う12種から選んで、Pi BrowserではPi決済（通常5 Pi・スペシャル10 Pi）、通常ウェブではポイント（通常50P・スペシャル100P）で原本を受け取ります。手相占い・AI観相・吉日カレンダーは各30Pです。",
          "手相占いは写真を撮るかアルバムから選ぶと端末内ですぐに分析し、手の形・指の比率・親指の角度と生命線・感情線・頭脳線を占って表示します（30P）。写真なしで3本の線を自分で選ぶことも、結果画面で3本の線を自分で補正することもできます。AI観相はカメラのガイドに合わせて顔を撮影するか、顔型・目つき・鼻・口・あごの線を自分で選んで顔型と五行相を読みます。手相・観相の写真は端末内だけで分析し、サーバーには送らず、元の写真も保存しません。吉日カレンダーは自分の命式を基準に、契約・引っ越し・開業・結婚・旅行に良い日の点数と理由を表示します。",
          "5つの機能はすべて伝統的な解釈と象徴に基づく娯楽・参考用のコンテンツであり、医療・法律・投資などの専門的な助言ではありません。手相・観相の写真は端末内だけで分析し、サーバーには送らず、元の写真も保存しません。結果カードを保存・共有するときだけ、結果画像が24時間一時保管されます。大切な判断は必ずご自身でご確認ください。",
        ],
      },
    ],
  },
  zh: {
    heroNote: "本页下方还整理了塔罗解读、本周幸运号码、星座（Big3）×五行以及 v4.0 新功能（前世报告·开运符·手相·吉日·面相）的使用方法。",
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
        id: "v4-features",
        tocLabel: "v4.0 新功能使用方法",
        heading: "12. v4.0 新功能使用方法",
        paragraphs: [
          "在首页的各功能卡片中可直接打开前世报告、2027专属开运符、手相解读、吉日日历和AI面相五项。前世报告按出生日期找出24种前世类型（20P）；2027专属开运符可从适合自己八字的12款中挑选，在 Pi Browser 用 Pi 支付（普通 5 Pi·特别 10 Pi）或在普通网页用积分（普通 50P·特别 100P）领取原图。手相解读、AI面相、吉日日历各需30P。",
          "手相解读用相机拍照或从相册选择照片后，会在本机立即分析手型、手指比例、拇指角度以及生命线、感情线、智慧线并给出解读（30P）。也可以不拍照直接选择三条线，或在结果中自行校正这三条线。AI面相按相机引导拍摄脸部，或直接选择脸型、眼神、鼻、口、下颌线，查看脸型与五行相。手相与面相照片只在本机分析，不会发送到服务器，也不保存原始照片。吉日日历以你的八字为基准，为合同、搬家、开业、结婚、旅行显示吉日的分数与理由。",
          "五项功能均基于传统解读与象征，仅供娱乐参考，不构成医疗、法律、投资等专业建议。手相与面相照片只在本机分析，不会发送到服务器，也不保存原始照片。仅在保存或分享结果卡片时，结果图片会临时保存24小时。重要决定请务必亲自确认。",
        ],
      },
    ],
  },
  es: {
    heroNote: "Más abajo también se explica cómo usar las lecturas de tarot, los números de la suerte semanales, el zodíaco (Big 3) × cinco elementos y las funciones v4.0 (informe de vidas pasadas, talismán de suerte, lectura de la mano, días auspiciosos y lectura de rostro).",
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
        id: "v4-features",
        tocLabel: "Cómo usar las novedades de la v4.0",
        heading: "12. Cómo usar las novedades de la v4.0",
        paragraphs: [
          "Desde las tarjetas de funciones del inicio puedes abrir las cinco: Informe de vidas pasadas, Talismán de suerte 2027, Lectura de la mano, Calendario de días auspiciosos y Lectura de rostro con IA. El informe halla tu tipo de vida pasada entre 24 según tu fecha de nacimiento (20P), y el talismán te deja elegir uno de 12 según tu saju y obtener el original con pago en Pi en Pi Browser (5 Pi normal · 10 Pi especial) o con puntos en la web (50P normal · 100P especial). La lectura de la mano, la lectura de rostro con IA y el calendario de días auspiciosos cuestan 30P cada uno.",
          "La lectura de la mano analiza al instante en tu dispositivo una foto tomada con la cámara o elegida del álbum y muestra tu lectura: forma de la mano, proporción de los dedos, ángulo del pulgar y las líneas de la vida, el corazón y la cabeza (30P). También puedes elegir tú las tres líneas sin foto o corregirlas en la pantalla de resultado. La lectura de rostro con IA guía tu cara en la cámara o te deja elegir a mano forma del rostro, mirada, nariz, boca y mandíbula. Las fotos de mano y rostro se analizan solo en tu dispositivo, no se envían a ningún servidor y no se guarda la foto original. El calendario puntúa los mejores días para contratos, mudanzas, apertura de negocio, bodas y viajes según tu saju, con el motivo.",
          "Las cinco funciones son contenido de entretenimiento y referencia basado en interpretaciones y símbolos tradicionales; no son asesoramiento médico, legal ni financiero. Las fotos de mano y rostro se analizan solo en tu dispositivo y nunca se envían a un servidor, ni se guarda la foto original. Solo al guardar o compartir una tarjeta de resultado se conserva temporalmente la imagen del resultado durante 24 horas. Comprueba tú mismo las decisiones importantes.",
        ],
      },
    ],
  },
  fr: {
    heroNote: "Vous trouverez plus bas comment utiliser les tirages de tarot, les numéros porte-bonheur de la semaine, le zodiaque (Big 3) × cinq éléments et les fonctions v4.0 (rapport de vie antérieure, talisman de chance, lecture de la main, jours fastes et lecture du visage).",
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
        id: "v4-features",
        tocLabel: "Comment utiliser les nouveautés de la v4.0",
        heading: "12. Comment utiliser les nouveautés de la v4.0",
        paragraphs: [
          "Depuis les cartes de fonctions de l’accueil, ouvrez les cinq : rapport de vie antérieure, talisman de chance 2027, lecture de la main, calendrier des jours fastes et lecture du visage par IA. Le rapport trouve votre type de vie antérieure parmi 24 selon votre date de naissance (20P), et le talisman vous laisse choisir l’un des 12 adaptés à votre saju et recevoir l’original par paiement Pi dans Pi Browser (5 Pi normal · 10 Pi spécial) ou avec des points sur le web (50P normal · 100P spécial). La lecture de la main, la lecture du visage par IA et le calendrier des jours fastes coûtent 30P chacun.",
          "La lecture de la main analyse immédiatement sur votre appareil une photo prise ou choisie dans l’album et affiche votre lecture : forme de la main, proportion des doigts, angle du pouce et lignes de vie, de cœur et de tête (30P). Vous pouvez aussi choisir vous-même les trois lignes sans photo ou les corriger sur l’écran de résultat. La lecture du visage par IA guide votre visage à l’écran ou vous laisse choisir forme du visage, regard, nez, bouche et mâchoire. Les photos de main et de visage sont analysées uniquement sur l’appareil, jamais envoyées à un serveur, et la photo d’origine n’est pas conservée. Le calendrier note les meilleurs jours pour contrats, déménagements, ouvertures, mariages et voyages selon votre saju, avec les raisons.",
          "Les cinq fonctions sont des contenus de divertissement et de référence fondés sur des interprétations et symboles traditionnels ; elles ne constituent pas un conseil médical, juridique ou financier. Les photos de main et de visage sont analysées uniquement sur l’appareil, jamais envoyées à un serveur, et la photo d’origine n’est pas conservée. Ce n’est que lors de l’enregistrement ou du partage d’une carte de résultat que l’image du résultat est conservée temporairement pendant 24 heures. Vérifiez vous-même les décisions importantes.",
        ],
      },
    ],
  },
  de: {
    heroNote: "Weiter unten erfährst du auch, wie du Tarotlegungen, die wöchentlichen Glückszahlen, Sternzeichen (Big 3) × fünf Elemente und die v4.0-Funktionen (Bericht aus dem früheren Leben, Glücks-Talisman, Handlesen, günstige Tage und KI-Gesichtslesen) nutzt.",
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
        id: "v4-features",
        tocLabel: "So nutzt du die v4.0-Funktionen",
        heading: "12. So nutzt du die v4.0-Funktionen",
        paragraphs: [
          "Über die Funktionskarten auf dem Startbildschirm öffnest du alle fünf: Bericht aus dem früheren Leben, Persönlicher Glücks-Talisman 2027, Handlesen, Kalender der günstigen Tage und KI-Gesichtslesen. Der Bericht findet aus deinem Geburtsdatum deinen Typ unter 24 früheren Leben (20P), und beim Talisman wählst du eines von 12 passend zu deinem Saju und erhältst das Original per Pi-Zahlung in Pi Browser (5 Pi Standard · 10 Pi Spezial) oder für Punkte im Web (50P Standard · 100P Spezial). Handlesen, KI-Gesichtslesen und der Kalender der günstigen Tage kosten je 30P.",
          "Handlesen wertet ein Kamera- oder Galeriefoto sofort auf dem Gerät aus und zeigt deine Deutung: Handform, Fingerverhältnis, Daumenwinkel sowie Lebens-, Herz- und Kopflinie (30P). Du kannst die drei Linien auch ohne Foto selbst wählen oder im Ergebnis selbst korrigieren. KI-Gesichtslesen führt dein Gesicht an der Kamera-Maske oder lässt dich Gesichtsform, Augen, Nase, Mund und Kinnlinie selbst wählen. Hand- und Gesichtsfotos werden nur auf dem Gerät ausgewertet, nie an einen Server gesendet, und das Originalfoto wird nicht gespeichert. Der Kalender bewertet nach deinem Saju die besten Tage für Verträge, Umzüge, Geschäftseröffnung, Hochzeit und Reisen samt Gründen.",
          "Alle fünf Funktionen sind Unterhaltungs- und Referenzinhalte auf Basis traditioneller Deutungen und Symbole; sie sind keine medizinische, rechtliche oder finanzielle Beratung. Hand- und Gesichtsfotos werden nur auf dem Gerät ausgewertet, nie an einen Server gesendet und das Originalfoto wird nicht gespeichert. Nur beim Speichern oder Teilen einer Ergebniskarte wird das Ergebnisbild 24 Stunden lang vorübergehend aufbewahrt. Prüfe wichtige Entscheidungen bitte selbst.",
        ],
      },
    ],
  },
  pt: {
    heroNote: "Mais abaixo também explicamos como usar as leituras de tarô, os números da sorte semanais, o signo (Big 3) × cinco elementos e as funções v4.0 (relatório de vida passada, talismã da sorte, leitura da mão, dias auspiciosos e leitura facial).",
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
        id: "v4-features",
        tocLabel: "Como usar as novidades da v4.0",
        heading: "12. Como usar as novidades da v4.0",
        paragraphs: [
          "Nos cards de funções do início abra os cinco: Relatório de vida passada, Talismã da sorte 2027, Leitura da mão, Calendário de dias auspiciosos e Leitura facial com IA. O relatório encontra seu tipo de vida passada entre 24 pela data de nascimento (20P), e o talismã permite escolher um dos 12 conforme seu saju e receber o original com pagamento em Pi no Pi Browser (5 Pi normal · 10 Pi especial) ou com pontos na web (50P normal · 100P especial). A leitura da mão, a leitura facial com IA e o calendário de dias auspiciosos custam 30P cada.",
          "A leitura da mão analisa na hora, no seu aparelho, uma foto tirada na câmera ou escolhida do álbum e mostra a leitura: formato da mão, proporção dos dedos, ângulo do polegar e as linhas da vida, do coração e da cabeça (30P). Você também pode escolher as três linhas sem foto ou ajustá-las na tela de resultado. A leitura facial com IA guia o rosto na tela ou deixa você escolher formato do rosto, olhar, nariz, boca e maxilar. Fotos de mão e rosto são analisadas apenas no aparelho, nunca enviadas a um servidor, e a foto original não é guardada. O calendário pontua os melhores dias para contratos, mudança, abertura de negócio, casamento e viagem conforme seu saju, com os motivos.",
          "As cinco funções são conteúdo de entretenimento e referência baseado em interpretações e símbolos tradicionais; não são aconselhamento médico, jurídico ou financeiro. Fotos de mão e rosto são analisadas apenas no aparelho, nunca enviadas a um servidor, e a foto original não é guardada. Só ao salvar ou compartilhar um card de resultado a imagem do resultado fica guardada temporariamente por 24 horas. Confira você mesmo as decisões importantes.",
        ],
      },
    ],
  },
  hi: {
    heroNote: "नीचे तारो रीडिंग, साप्ताहिक भाग्यशाली नंबर, राशि (बिग 3) × पंच तत्व और v4.0 सुविधाओं (पिछले जन्म की रिपोर्ट, भाग्य ताबीज़, हस्तरेखा पाठ, शुभ दिन और फेस रीडिंग) का तरीका भी दिया है।",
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
        id: "v4-features",
        tocLabel: "v4.0 की नई सुविधाओं का उपयोग",
        heading: "12. v4.0 की नई सुविधाओं का उपयोग",
        paragraphs: [
          "होम के फ़ीचर कार्ड से पाँचों सीधे खोलें: पिछले जन्म की रिपोर्ट, 2027 व्यक्तिगत भाग्य ताबीज़, हस्तरेखा पाठ, शुभ दिन कैलेंडर और AI फेस रीडिंग। रिपोर्ट जन्मतिथि से 24 प्रकारों में आपका पिछला जन्म बताती है (20P), और ताबीज़ में अपने साजू के अनुसार 12 में से एक चुनकर Pi Browser में Pi भुगतान (सामान्य 5 Pi · स्पेशल 10 Pi) या सामान्य वेब पर पॉइंट (सामान्य 50P · स्पेशल 100P) से मूल कॉपी पाएँ। हस्तरेखा पाठ, AI फेस रीडिंग और शुभ दिन कैलेंडर प्रत्येक 30P हैं।",
          "हस्तरेखा पाठ फोटो खींचने या एल्बम से चुनने पर डिवाइस में ही तुरंत विश्लेषण करके हाथ का आकार, उंगलियों का अनुपात, अंगूठे का कोण और जीवन, हृदय व मस्तिष्क रेखाओं का पाठ दिखाता है (30P)। आप बिना फोटो तीनों रेखाएँ स्वयं चुन सकते हैं या परिणाम स्क्रीन पर उन्हें स्वयं ठीक कर सकते हैं। AI फेस रीडिंग कैमरा गाइड पर चेहरा मिलाकर खींचती है या चेहरे की बनावट, नेत्र, नाक, मुँह और जबड़ा हाथ से चुनने देती है। हस्तरेखा और चेहरे की फोटो केवल डिवाइस में विश्लेषित होती हैं, सर्वर पर नहीं भेजी जातीं और मूल फोटो सहेजी नहीं जाती। शुभ दिन कैलेंडर आपके साजू के आधार पर अनुबंध, घर बदलने, व्यवसाय शुरू करने, विवाह और यात्रा के अच्छे दिनों का स्कोर और कारण दिखाता है।",
          "पाँचों सुविधाएँ पारंपरिक व्याख्या और प्रतीकों पर आधारित मनोरंजन व संदर्भ सामग्री हैं; ये चिकित्सकीय, कानूनी या निवेश सलाह नहीं हैं। हस्तरेखा और चेहरे की फोटो केवल डिवाइस में विश्लेषित होती हैं, सर्वर पर नहीं भेजी जातीं और मूल फोटो सहेजी नहीं जाती। परिणाम कार्ड सहेजने या साझा करने पर ही परिणाम छवि 24 घंटे के लिए अस्थायी रूप से रखी जाती है। महत्वपूर्ण निर्णय स्वयं जाँच लें।",
        ],
      },
    ],
  },
  vi: {
    heroNote: "Bên dưới cũng hướng dẫn cách dùng trải tarot, số may mắn hằng tuần, cung hoàng đạo (Big 3) × ngũ hành và các tính năng v4.0 (báo cáo tiền kiếp, bùa may mắn, xem chỉ tay, ngày tốt và AI Tướng Số).",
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
        id: "v4-features",
        tocLabel: "Cách dùng tính năng mới v4.0",
        heading: "12. Cách dùng tính năng mới v4.0",
        paragraphs: [
          "Từ các thẻ tính năng ở trang chủ, mở cả năm: Báo cáo tiền kiếp, Bùa may mắn 2027, Xem chỉ tay, Lịch ngày tốt và AI Tướng Số. Báo cáo tiền kiếp tìm kiểu tiền kiếp trong 24 loại theo ngày sinh (20P), còn bùa cho bạn chọn 1 trong 12 lá hợp với saju và nhận bản gốc bằng thanh toán Pi trên Pi Browser (thường 5 Pi · đặc biệt 10 Pi) hoặc bằng điểm trên web (thường 50P · đặc biệt 100P). Xem chỉ tay, AI Tướng Số và Lịch ngày tốt mỗi mục 30P.",
          "Xem chỉ tay phân tích ngay trên thiết bị ảnh chụp hoặc ảnh chọn từ thư viện và hiện bản luận giải: dáng tay, tỉ lệ ngón, góc ngón cái và ba đường sinh mệnh, tình cảm, trí tuệ (30P). Bạn cũng có thể tự chọn ba đường không cần ảnh hoặc chỉnh lại ở màn hình kết quả. AI Tướng Số hướng dẫn đặt mặt theo khung camera hoặc cho chọn dáng mặt, ánh mắt, mũi, miệng, đường hàm thủ công. Ảnh bàn tay và khuôn mặt chỉ được phân tích trên thiết bị, không gửi lên máy chủ và không lưu ảnh gốc. Lịch ngày tốt chấm điểm ngày đẹp cho hợp đồng, chuyển nhà, khai trương, kết hôn và du lịch theo saju của bạn kèm lý do.",
          "Cả năm tính năng đều là nội dung giải trí và tham khảo dựa trên giải thích và biểu tượng truyền thống; không phải lời khuyên y tế, pháp lý hay đầu tư. Ảnh bàn tay và khuôn mặt chỉ được phân tích trên thiết bị, không gửi lên máy chủ và không lưu ảnh gốc. Chỉ khi lưu hoặc chia sẻ thẻ kết quả, ảnh kết quả mới được lưu tạm 24 giờ. Hãy tự kiểm chứng các quyết định quan trọng.",
        ],
      },
    ],
  },
  th: {
    heroNote: "ด้านล่างนี้ยังรวมวิธีใช้ทาโรต์ เลขนำโชคประจำสัปดาห์ ดวงดาว (Big 3) × ห้าธาตุ และฟีเจอร์ v4.0 (รายงานชาติก่อน เครื่องรางนำโชค ดูลายมือ วันมงคล และ AI ดูโหงวเฮ้ง) ไว้ด้วย",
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
        id: "v4-features",
        tocLabel: "วิธีใช้ฟีเจอร์ใหม่ v4.0",
        heading: "12. วิธีใช้ฟีเจอร์ใหม่ v4.0",
        paragraphs: [
          "จากบัตรฟีเจอร์ที่หน้าแรก เปิดได้ทั้งห้า: รายงานชาติก่อน, เครื่องรางนำโชค 2027 แบบเฉพาะตัว, ดูลายมือ, ปฏิทินวันมงคล และ AI ดูโหงวเฮ้ง รายงานชาติก่อนค้นหาชาติก่อน 24 แบบจากวันเกิด (20P) และเครื่องรางให้เลือก 1 จาก 12 แบบที่เหมาะกับซาจูของคุณ แล้วรับตัวเต็มด้วยการชำระ Pi ใน Pi Browser (ทั่วไป 5 Pi · สเปเชียล 10 Pi) หรือพอยต์บนเว็บ (ทั่วไป 50P · สเปเชียล 100P) ดูลายมือ AI ดูโหงวเฮ้ง และปฏิทินวันมงคล ราคา 30P ต่อครั้ง",
          "ดูลายมือวิเคราะห์รูปถ่ายหรือรูปอัลบั้มในเครื่องทันที และแสดงคำทำนายรูปมือ สัดส่วนนิ้ว มุมนิ้วโป้ง และเส้นชีวิต เส้นหัวใจ เส้นศีรษะ (30P) คุณยังเลือกสามเส้นเองได้โดยไม่ต้องใช้รูป หรือแก้ไขในหน้าผลลัพธ์ได้AI ดูโหงวเฮ้งมีกรอบนำการจัดหน้าให้ถ่าย หรือเลือกโครงหน้า ดวงตา จมูก ปาก แนวกรามเอง รูปมือและใบหน้าวิเคราะห์ในเครื่องเท่านั้น ไม่ส่งไปเซิร์ฟเวอร์ และไม่บันทึกรูปต้นฉบับ ปฏิทินวันมงคลให้คะแนนและเหตุผลของวันดีสำหรับทำสัญญา ย้ายบ้าน เปิดกิจการ แต่งงาน และเดินทางตามซาจูของคุณ",
          "ทั้งห้าฟีเจอร์เป็นเนื้อหาเพื่อความบันเทิงและอ้างอิงจากแนวตีความและสัญลักษณ์ดั้งเดิม ไม่ใช่คำแนะนำทางการแพทย์ กฎหมาย หรือการลงทุน รูปมือและใบหน้าวิเคราะห์ในเครื่องเท่านั้น ไม่ส่งไปเซิร์ฟเวอร์ และไม่บันทึกรูปต้นฉบับ จะมีการเก็บภาพผลลัพธ์ชั่วคราว 24 ชั่วโมงเฉพาะเมื่อบันทึกหรือแชร์การ์ดผลลัพธ์เท่านั้น โปรดตรวจสอบการตัดสินใจสำคัญด้วยตนเอง",
        ],
      },
    ],
  },
  id: {
    heroNote: "Di bawah ini juga dijelaskan cara memakai bacaan tarot, angka keberuntungan mingguan, zodiak (Big 3) × lima elemen, dan fitur v4.0 (laporan kehidupan lampau, jimat keberuntungan, baca garis tangan, hari baik, dan baca wajah AI).",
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
        id: "v4-features",
        tocLabel: "Cara memakai fitur baru v4.0",
        heading: "12. Cara memakai fitur baru v4.0",
        paragraphs: [
          "Dari kartu fitur di beranda, buka kelimanya: Laporan Kehidupan Lampau, Jimat Keberuntungan 2027 Personal, Baca Garis Tangan, Kalender Hari Baik, dan Baca Wajah AI. Laporan menemukan tipe kehidupan lampau di antara 24 dari tanggal lahir (20P), dan jimat memungkinkan memilih 1 dari 12 sesuai saju lalu mendapatkan versi aslinya lewat pembayaran Pi di Pi Browser (5 Pi biasa · 10 Pi spesial) atau poin di web (50P biasa · 100P spesial). Baca Garis Tangan, Baca Wajah AI, dan Kalender Hari Baik masing-masing 30P.",
          "Baca garis tangan menganalisis langsung di perangkat foto kamera atau album dan menampilkan bacaan bentuk tangan, rasio jari, sudut ibu jari, serta garis kehidupan, hati, dan kepala (30P). Anda juga bisa memilih ketiga garis sendiri tanpa foto atau mengoreksinya di layar hasil. Baca Wajah AI memandu wajah di layar kamera atau memilih bentuk wajah, mata, hidung, mulut, dan garis rahang secara manual. Foto tangan dan wajah dianalisis hanya di perangkat, tidak dikirim ke server, dan foto asli tidak disimpan. Kalender Hari Baik memberi skor dan alasan hari terbaik untuk kontrak, pindah rumah, buka usaha, pernikahan, dan perjalanan sesuai saju Anda.",
          "Kelima fitur adalah konten hiburan dan referensi berdasarkan tafsir dan simbol tradisional; bukan saran medis, hukum, atau investasi. Foto tangan dan wajah hanya dianalisis di perangkat, tidak dikirim ke server, dan foto asli tidak disimpan. Hanya saat menyimpan atau membagikan kartu hasil, gambar hasil disimpan sementara selama 24 jam. Mohon periksa sendiri keputusan penting.",
        ],
      },
    ],
  },
  tl: {
    heroNote: "Nasa ibaba rin ang paggamit ng tarot reading, lingguhang lucky numbers, zodiac (Big 3) × limang elemento at mga feature sa v4.0 (ulat ng nakaraang buhay, lucky talisman, hula sa palad, masuwerteng araw at AI face reading).",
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
        id: "v4-features",
        tocLabel: "Paano gamitin ang mga bagong feature ng v4.0",
        heading: "12. Paano gamitin ang mga bagong feature ng v4.0",
        paragraphs: [
          "Mula sa mga feature card sa home, buksan ang lima: Ulat ng Nakaraang Buhay, Personal na Lucky Talisman 2027, Hula sa Palad, Kalendaryo ng Masuwerteng Araw at AI Face Reading. Hinahanap ng ulat ang uri ng nakaraang buhay sa 24 batay sa petsa ng kapanganakan (20P), at sa talisman ay pipili ka ng 1 sa 12 ayon sa iyong saju at makukuha ang orihinal sa pagbabayad ng Pi sa Pi Browser (5 Pi karaniwan · 10 Pi espesyal) o puntos sa web (50P karaniwan · 100P espesyal). Nagkakahalaga ng 30P ang Hula sa Palad, AI Face Reading at Kalendaryo ng Masuwerteng Araw.",
          "Sinusuri agad ng Hula sa Palad sa device ang litrato mula sa camera o album at ipinapakita ang hugis ng palad, proporsyon ng daliri, anggulo ng hinlalaki at mga linya ng buhay, puso at ulo (30P). Maaari ka ring pumili ng tatlong linya nang walang litrato o iwasto ang mga ito sa screen ng resulta. Ginagabayan ng AI Face Reading ang mukha sa camera screen o pumipili ka mismo ng hugis ng mukha, mata, ilong, bibig at panga. Ang litrato ng palad at mukha ay sinusuri lamang sa device, hindi ipinapadala sa server, at hindi itinatago ang orihinal na litrato. Binibigyan ng Kalendaryo ng Masuwerteng Araw ng puntos at dahilan ang pinakamagagandang araw para sa kontrata, paglipat, pagbubukas ng negosyo, kasal at paglalakbay ayon sa iyong saju.",
          "Lahat ng limang feature ay libangan at sanggunian batay sa tradisyonal na interpretasyon at simbolo; hindi ito payong medikal, legal o pamumuhunan. Ang litrato ng palad at mukha ay sinusuri sa device lamang, hindi ipinapadala sa server, at hindi itinatago ang orihinal na litrato. Kapag nag-save o nagbahagi lang ng result card, pansamantalang itinatago ang larawan ng resulta nang 24 oras. Suriin mismo ang mahahalagang desisyon.",
        ],
      },
    ],
  },
  tr: {
    heroNote: "Aşağıda tarot okumaları, haftalık şanslı sayılar, burç (Big 3) × beş element ve v4.0 özelliklerini (geçmiş yaşam raporu, şans tılsımı, el falı, uğurlu günler ve yapay zekâ yüz okuma) nasıl kullanacağınız da anlatılıyor.",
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
        id: "v4-features",
        tocLabel: "v4.0 yeni özellikleri nasıl kullanılır",
        heading: "12. v4.0 yeni özellikleri nasıl kullanılır",
        paragraphs: [
          "Ana sayfadaki özellik kartlarından beşini birden açın: Geçmiş Yaşam Raporu, 2027 Kişisel Şans Tılsımı, El Falı, Uğurlu Gün Takvimi ve Yapay Zekâ Yüz Okuma. Rapor doğum tarihinden 24 tip arasında geçmiş yaşamınızı bulur (20P); tılsımda sajuna göre 12'den birini seçip orijinalini Pi Browser'da Pi ödemesiyle (5 Pi standart · 10 Pi özel) veya web'de puanla (50P standart · 100P özel) alırsınız. El Falı, Yapay Zekâ Yüz Okuma ve Uğurlu Gün Takvimi 30P ücretlidir.",
          "El falı kamera veya galeri fotoğrafını cihazda hemen analiz edip el şekli, parmak oranı, başparmak açısı ve yaşam, kalp, baş çizgilerini gösterir (30P). Üç çizgiyi fotoğrafsız kendiniz de seçebilir veya sonuç ekranında düzeltebilirsiniz. Yapay Zekâ Yüz Okuma kamera çerçevesinde yüzünüzü yönlendirir veya yüz şekli, bakış, burun, ağız ve çene çizgisini elle seçmenize izin verir. El ve yüz fotoğrafları yalnızca cihazda analiz edilir, sunucuya gönderilmez ve orijinal fotoğraf saklanmaz. Uğurlu Gün Takvimi sajuna göre sözleşme, taşınma, iş açılışı, düğün ve seyahat için en iyi günlere puan ve gerekçe verir.",
          "Beş özelliğin tümü geleneksel yorum ve sembollere dayalı eğlence ve referans içeriğidir; tıbbi, hukuki veya yatırım tavsiyesi değildir. El ve yüz fotoğrafları yalnızca cihazda analiz edilir, sunucuya gönderilmez ve orijinal fotoğraf saklanmaz. Yalnızca sonuç kartı kaydedilip paylaşıldığında sonuç görseli 24 saat geçici olarak tutulur. Önemli kararları lütfen kendiniz doğrulayın.",
        ],
      },
    ],
  },
  ar: {
    heroNote: "توجد أدناه أيضًا طريقة استخدام قراءات التارو، وأرقام الحظ الأسبوعية، والأبراج (Big 3) × العناصر الخمس، وميزات v4.0 (تقرير الحياة السابقة، تميمة الحظ، قراءة الكف، الأيام المباركة، وقراءة الوجه بالذكاء الاصطناعي).",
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
        id: "v4-features",
        tocLabel: "كيفية استخدام ميزات v4.0 الجديدة",
        heading: "12. كيفية استخدام ميزات v4.0 الجديدة",
        paragraphs: [
          "من بطاقات الميزات في الصفحة الرئيسية افتح الخمس: تقرير الحياة السابقة، تميمة الحظ الشخصية 2027، قراءة الكف، تقويم الأيام المباركة، وقراءة الوجه بالذكاء الاصطناعي. يجد التقرير نوع حياتك السابقة من بين 24 حسب تاريخ الميلاد (20P)، وتتيح التميمة اختيار واحدة من 12 تناسب ساجوك واستلام النسخة الأصلية بالدفع بـ Pi في Pi Browser (5 Pi عادي · 10 Pi خاص) أو بالنقاط على الويب (50P عادي · 100P خاص). قراءة الكف وقراءة الوجه بالذكاء الاصطناعي وتقويم الأيام المباركة بـ30P لكل منها.",
          "تحلل قراءة الكف فورًا على جهازك صورة الكاميرا أو الألبوم وتعرض شكل اليد ونسبة الأصابع وزاوية الإبهام وخطوط الحياة والقلب والرأس (30P). يمكنك أيضًا اختيار الخطوط الثلاثة بنفسك دون صورة أو تصحيحها في شاشة النتيجة. ترشد قراءة الوجه بالذكاء الاصطناعي وجهك داخل الإطار أو تتيح اختيار شكل الوجه والنظرة والأنف والفم وخط الفك يدويًا. تُحلَّل صور الكف والوجه على الجهاز فقط ولا تُرسَل إلى أي خادم ولا تُحفَظ الصورة الأصلية. يمنح تقويم الأيام المباركة درجات وأسبابًا لأفضل الأيام للعقود والانتقال وافتتاح العمل والزواج والسفر حسب ساجوك.",
          "الميزات الخمس كلها محتوى ترفيهي ومرجعي قائم على التفسيرات والرموز التقليدية، وليست مشورة طبية أو قانونية أو استثمارية. تُحلَّل صور الكف والوجه على الجهاز فقط ولا تُرسَل إلى خادم ولا تُحفَظ الصورة الأصلية. لا تُحفَظ صورة النتيجة مؤقتًا 24 ساعة إلا عند حفظ بطاقة النتيجة أو مشاركتها. يرجى التحقق بنفسك من القرارات المهمة.",
        ],
      },
    ],
  },
  bn: {
    heroNote: "নিচে ট্যারো রিডিং, সাপ্তাহিক ভাগ্যবান সংখ্যা, রাশি (বিগ ৩) × পঞ্চতত্ত্ব এবং v4.0 ফিচার (পূর্বজন্ম রিপোর্ট, ভাগ্য-তাবিজ, হস্তরেখা পাঠ, শুভ দিন ও AI মুখাকৃতি পাঠ) ব্যবহারের নিয়মও দেওয়া আছে।",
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
        id: "v4-features",
        tocLabel: "v4.0-এর নতুন ফিচার কীভাবে ব্যবহার করবেন",
        heading: "12. v4.0-এর নতুন ফিচার কীভাবে ব্যবহার করবেন",
        paragraphs: [
          "হোমের ফিচার কার্ডগুলো থেকে পাঁচটিই সরাসরি খুলুন: পূর্বজন্ম রিপোর্ট, ২০২৭ ব্যক্তিগত ভাগ্য-তাবিজ, হস্তরেখা পাঠ, শুভ দিনের ক্যালেন্ডার ও AI মুখাকৃতি পাঠ। রিপোর্ট জন্মতারিখ থেকে ২৪ ধরনের মধ্যে আপনার পূর্বজন্ম জানায় (20P), আর তাবিজে সাজু অনুযায়ী ১২টির একটি বেছে Pi Browser-এ Pi পেমেন্টে (সাধারণ 5 Pi · স্পেশাল 10 Pi) বা সাধারণ ওয়েবে পয়েন্টে (সাধারণ 50P · স্পেশাল 100P) আসল কপি নিন। হস্তরেখা পাঠ, AI মুখাকৃতি পাঠ ও শুভ দিনের ক্যালেন্ডার প্রতিটি 30P।",
          "হস্তরেখা পাঠ ছবি তুললে বা অ্যালবাম থেকে বাছলে ডিভাইসেই সঙ্গে সঙ্গে বিশ্লেষণ করে হাতের গঠন, আঙুলের অনুপাত, বুড়ো আঙুলের কোণ এবং জীবনরেখা, হৃদয়রেখা ও মস্তিষ্করেখার পাঠ দেখায় (30P)। ছবি ছাড়াই তিনটি রেখা নিজে বেছে নিতে বা ফলাফলের স্ক্রিনে সেগুলো নিজে ঠিক করতে পারেন। AI মুখাকৃতি পাঠ ক্যামেরা গাইডে মুখ মিলিয়ে ছবি নেয় বা মুখের গঠন, চোখ, নাক, মুখ ও চোয়ালের রেখা হাতে বেছে নিতে দেয়। হাত ও মুখের ছবি কেবল ডিভাইসেই বিশ্লেষণ হয়, সার্ভারে পাঠানো হয় না এবং মূল ছবি সংরক্ষিত হয় না। শুভ দিনের ক্যালেন্ডার আপনার সাজু অনুযায়ী চুক্তি, বাসা বদল, ব্যবসা শুরু, বিবাহ ও ভ্রমণের ভালো দিনের স্কোর ও কারণ দেখায়।",
          "পাঁচটি ফিচারই ঐতিহ্যবাহী ব্যাখ্যা ও প্রতীকের ভিত্তিতে বিনোদন ও তথ্যসূত্রের বিষয়বস্তু; এগুলো চিকিৎসা, আইনি বা বিনিয়োগ পরামর্শ নয়। হাত ও মুখের ছবি কেবল ডিভাইসেই বিশ্লেষণ হয়, সার্ভারে পাঠানো হয় না এবং মূল ছবি সংরক্ষিত হয় না। ফলাফল কার্ড সংরক্ষণ বা শেয়ার করলেই কেবল ফলাফলের ছবি ২৪ ঘণ্টার জন্য সাময়িকভাবে রাখা হয়। গুরুত্বপূর্ণ সিদ্ধান্ত নিজে যাচাই করুন।",
        ],
      },
    ],
  },
  ru: {
    heroNote: "Ниже также описано, как пользоваться раскладами таро, счастливыми числами недели, знаками (Big 3) × пять элементов и функциями v4.0 (отчёт о прошлой жизни, талисман удачи, чтение по руке, благоприятные дни и ИИ-чтение лица).",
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
        id: "v4-features",
        tocLabel: "Как пользоваться новыми функциями v4.0",
        heading: "12. Как пользоваться новыми функциями v4.0",
        paragraphs: [
          "С карточек функций на главной откройте все пять: Отчёт о прошлой жизни, Персональный талисман удачи 2027, чтение по руке, Календарь благоприятных дней и ИИ-чтение лица. Отчёт определяет тип прошлой жизни из 24 по дате рождения (20P), а талисман позволяет выбрать один из 12 под ваш саджу и получить оригинал за Pi в Pi Browser (5 Pi обычный · 10 Pi особый) или за баллы в вебе (50P обычный · 100P особый). Чтение по руке, ИИ-чтение лица и Календарь благоприятных дней стоят 30P каждый.",
          "Чтение по руке сразу анализирует на устройстве фото с камеры или из галереи и показывает форму руки, пропорцию пальцев, угол большого пальца, а также линии жизни, сердца и головы (30P). Вы также можете выбрать три линии сами без фото или поправить их на экране результата. ИИ-чтение лица направляет лицо по рамке на экране камеры или даёт выбрать форму лица, взгляд, нос, рот и линию челюсти вручную. Фото руки и лица обрабатываются только на устройстве, не отправляются на сервер, а оригинал фото не сохраняется. Календарь благоприятных дней с учётом саджу показывает лучшие дни для договоров, переезда, открытия бизнеса, свадьбы и поездок с оценкой и объяснением.",
          "Все пять функций — развлекательный и справочный контент на основе традиционных толкований и символов; это не медицинская, юридическая или инвестиционная рекомендация. Фото руки и лица обрабатываются только на устройстве, не отправляются на сервер, а оригинал фото не сохраняется. Изображение результата хранится временно 24 часа только при сохранении или отправке карточки результата. Важные решения проверяйте самостоятельно.",
        ],
      },
    ],
  },
}
