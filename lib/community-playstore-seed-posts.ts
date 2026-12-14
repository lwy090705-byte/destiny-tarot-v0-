import type { Language } from './i18n'
import type { CommunityCategoryKey } from './community-sample-posts'

/**
 * Play 스토어 빌드에서 **실제 글이 거의 남지 않았을 때** 보여 주는 커뮤니티 씨앗 글.
 * (타로·사주·운세 후기, 응원 메시지 — 12개 언어)
 *
 * 실제 커뮤니티 글이 충분하면 이 글은 화면에 나오지 않는다.
 * DB 에는 쓰지 않는다(운영 중인 Pi 커뮤니티를 오염시키지 않기 위해).
 */
export type CommunitySeedPost = {
  id: string
  title: string
  author: string
  content: string
  daysAgo: number
  likes: number
  comments: number
  categoryKey: CommunityCategoryKey
}

const KO: CommunitySeedPost[] = [
  {
    id: 'seed-ko-1',
    title: '오늘의 타로 카드가 딱 맞았어요',
    author: '별빛타로',
    content:
      '아침에 뽑은 카드가 태양이었는데, 오후에 정말 반가운 소식이 왔어요. 하루를 시작할 때 카드 한 장 뽑아보는 게 요즘 제일 좋은 습관입니다.',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-ko-2',
    title: '재물운은 이렇게 읽으면 더 재미있어요',
    author: '동양철학자',
    content:
      '재물운이 좋다고만 기다리기보다, 지출을 정리하기 좋은 시기라고 읽으면 실생활에 도움이 됩니다. 저는 매달 초에 한 번씩 천천히 봐요.',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-ko-3',
    title: '행복한 주말 보내세요',
    author: '희망별',
    content:
      '이번 주도 수고 많으셨어요. 따뜻한 차 한 잔 하시고 좋아하는 카드 한 장 뽑아보세요. 편안한 주말 되시길 바랍니다.',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-ko-4',
    title: '궁합 결과가 생각보다 세밀해서 놀랐어요',
    author: '운명의실',
    content:
      '친구랑 장난으로 봤는데 서로 말하는 방식까지 짚어 줘서 웃었어요. 가볍게 보기 좋은 것 같아요.',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-ko-5',
    title: '처음 오셨다면 이 순서로 보세요',
    author: '운세초보',
    content:
      '오늘의 운세, 타로 한 장, 사주 순서로 보면 부담 없이 하루를 시작할 수 있어요. 저는 출근길 5분이면 끝납니다.',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-ko-6',
    title: '꿈해몽에서 딱 맞는 이야기가 나왔어요',
    author: '달빛마녀',
    content:
      '어젯밤 물이 나오는 꿈을 꿨는데 마음이 정리되는 시기라고 나와서 웃었어요. 재미로 보기 좋네요.',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const EN: CommunitySeedPost[] = [
  {
    id: 'seed-en-1',
    title: "Today's tarot card was spot on",
    author: 'Starlight Tarot',
    content:
      'I drew The Sun this morning and got a lovely message in the afternoon. Pulling one card with my coffee is my favourite little habit now.',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-en-2',
    title: 'A nicer way to read money luck',
    author: 'Eastern Sage',
    content:
      'Instead of just waiting for "good money luck", I read it as a good week to tidy up my spending. Once a month, slowly, is enough for me.',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-en-3',
    title: 'Have a warm weekend',
    author: 'Hope Star',
    content:
      'You worked hard this week. Make a cup of tea and pull one card you like. Wishing you a calm and happy weekend.',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-en-4',
    title: 'The compatibility reading was surprisingly detailed',
    author: 'Destiny Room',
    content:
      'My friend and I tried it for fun and it even described the way we talk to each other. Lovely for a light read.',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-en-5',
    title: 'New here? Try this order',
    author: 'Newbie Luck',
    content:
      'Daily fortune, then one tarot card, then saju — it takes five minutes before work and starts the day gently.',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-en-6',
    title: 'A dream reading that hit home',
    author: 'Moon Witch',
    content:
      "I dreamed of water last night and the dream guide called it a time of clearing your mind. Fun, and oddly comforting.",
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const JA: CommunitySeedPost[] = [
  {
    id: 'seed-ja-1',
    title: '今日のタロットカードがぴったりでした',
    author: '星灯りタロット',
    content:
      '朝に引いたカードが「太陽」で、午後にうれしい知らせが届きました。コーヒーと一緒に一枚引くのが最近のお気に入りです。',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-ja-2',
    title: '金運はこう読むと楽しいです',
    author: '東洋哲学者',
    content:
      '「金運が良い」と待つより、支出を整えるのに良い時期だと読むと生活に役立ちます。月に一度、ゆっくり見ています。',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-ja-3',
    title: 'あたたかい週末を',
    author: '希望の星',
    content:
      '今週もお疲れさまでした。温かいお茶を入れて、好きなカードを一枚引いてみてください。穏やかな週末になりますように。',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-ja-4',
    title: '相性の結果が細かくて驚きました',
    author: '運命の部屋',
    content:
      '友達と遊びで見たのに、話し方のくせまで言い当てられて笑いました。気軽に楽しむのにちょうどいいです。',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-ja-5',
    title: '初めての方はこの順番で',
    author: '運勢初心者',
    content:
      '今日の運勢、タロット一枚、四柱の順に見ると無理なく一日を始められます。出勤前の5分で終わります。',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-ja-6',
    title: '夢占いがぴったりでした',
    author: '月の魔女',
    content:
      '昨夜、水が出てくる夢を見たのですが「気持ちが整理される時期」と出て思わず笑いました。気軽に楽しめます。',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const ZH: CommunitySeedPost[] = [
  {
    id: 'seed-zh-1',
    title: '今天的塔罗牌太准了',
    author: '星光塔罗',
    content: '早上抽到太阳牌，下午就收到了好消息。现在每天喝咖啡时抽一张，是我最喜欢的小习惯。',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-zh-2',
    title: '财运这样读更有意思',
    author: '东方哲者',
    content: '与其等着"财运好"，不如把它读成适合整理开销的一周，对生活更有帮助。我每月初慢慢看一次。',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-zh-3',
    title: '祝你周末愉快',
    author: '希望之星',
    content: '这一周辛苦了。泡一杯热茶，抽一张喜欢的牌吧。愿你有一个安静又愉快的周末。',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-zh-4',
    title: '配对结果比想象中细致',
    author: '命运之室',
    content: '和朋友抱着玩的心态试了试，连说话方式都说中了，笑了很久。适合轻松看看。',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-zh-5',
    title: '第一次来可以按这个顺序看',
    author: '运势新手',
    content: '今日运势、一张塔罗、八字，这样看起来没有压力。我上班路上五分钟就能看完。',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-zh-6',
    title: '解梦说得刚刚好',
    author: '月光女巫',
    content: '昨晚梦见水，解梦里说是心情整理的时期，忍不住笑了。当作小乐趣很不错。',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const ES: CommunitySeedPost[] = [
  {
    id: 'seed-es-1',
    title: 'La carta de hoy dio en el clavo',
    author: 'Tarot Estelar',
    content:
      'Saqué El Sol por la mañana y por la tarde llegó una buena noticia. Sacar una carta con el café ya es mi pequeño ritual.',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-es-2',
    title: 'Otra forma de leer la suerte económica',
    author: 'Sabio Oriental',
    content:
      'Más que esperar "buena suerte con el dinero", lo leo como una buena semana para ordenar los gastos. Una vez al mes, con calma.',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-es-3',
    title: 'Feliz fin de semana',
    author: 'Estrella de Esperanza',
    content:
      'Has trabajado mucho esta semana. Prepara un té y saca una carta que te guste. Que tengas un fin de semana tranquilo.',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-es-4',
    title: 'La compatibilidad fue muy detallada',
    author: 'Sala del Destino',
    content:
      'Lo probamos por diversión y hasta describió cómo hablamos entre nosotros. Perfecto para un rato ligero.',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-es-5',
    title: '¿Es tu primera vez? Prueba este orden',
    author: 'Novato Suerte',
    content:
      'Suerte del día, una carta de tarot y luego saju: cinco minutos antes del trabajo y el día empieza tranquilo.',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-es-6',
    title: 'La interpretación del sueño me sorprendió',
    author: 'Bruja Lunar',
    content:
      'Soñé con agua y la guía lo describió como una etapa para ordenar la mente. Divertido y reconfortante.',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const ID: CommunitySeedPost[] = [
  {
    id: 'seed-id-1',
    title: 'Kartu tarot hari ini tepat sekali',
    author: 'Tarot Bintang',
    content:
      'Pagi ini saya menarik kartu Matahari dan sorenya ada kabar baik. Menarik satu kartu sambil ngopi jadi kebiasaan kecil favorit saya.',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-id-2',
    title: 'Cara lain membaca rezeki',
    author: 'Bijak Timur',
    content:
      'Daripada hanya menunggu "rezeki bagus", saya membacanya sebagai minggu yang baik untuk merapikan pengeluaran. Sebulan sekali cukup.',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-id-3',
    title: 'Selamat akhir pekan',
    author: 'Bintang Harapan',
    content:
      'Terima kasih sudah berjuang minggu ini. Seduh teh hangat dan tarik satu kartu favorit. Semoga akhir pekannya tenang.',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-id-4',
    title: 'Hasil kecocokan ternyata detail',
    author: 'Ruang Takdir',
    content:
      'Saya dan teman mencobanya iseng, tapi sampai cara bicara kami disebut. Cocok untuk hiburan ringan.',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-id-5',
    title: 'Baru pertama kali? Coba urutan ini',
    author: 'Pemula Keberuntungan',
    content:
      'Ramalan hari ini, satu kartu tarot, lalu saju — cukup lima menit sebelum kerja dan hari terasa lebih ringan.',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-id-6',
    title: 'Arti mimpi saya pas sekali',
    author: 'Penyihir Bulan',
    content:
      'Semalam saya mimpi tentang air dan panduan mimpi menyebutnya masa menata hati. Lucu dan menenangkan.',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const FR: CommunitySeedPost[] = [
  {
    id: 'seed-fr-1',
    title: 'La carte du jour était juste',
    author: 'Tarot Stellaire',
    content:
      'J’ai tiré Le Soleil ce matin et une bonne nouvelle est arrivée l’après-midi. Tirer une carte avec mon café est devenu mon petit rituel.',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-fr-2',
    title: 'Une autre façon de lire la chance financière',
    author: 'Sage Oriental',
    content:
      'Plutôt que d’attendre « la bonne chance », je le lis comme une bonne période pour ranger mes dépenses. Une fois par mois, tranquillement.',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-fr-3',
    title: 'Bon week-end à vous',
    author: 'Étoile Espoir',
    content:
      'Vous avez bien travaillé cette semaine. Préparez un thé et tirez une carte qui vous plaît. Je vous souhaite un week-end paisible.',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-fr-4',
    title: 'La compatibilité était étonnamment détaillée',
    author: 'Salle du Destin',
    content:
      'Nous avons essayé pour rire et elle décrivait même notre façon de parler. Parfait pour un moment léger.',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-fr-5',
    title: 'Première visite ? Essayez cet ordre',
    author: 'Novice Chance',
    content:
      'Fortune du jour, une carte de tarot, puis le saju : cinq minutes avant le travail et la journée démarre doucement.',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-fr-6',
    title: 'L’interprétation du rêve m’a parlé',
    author: 'Sorcière Lunaire',
    content:
      'J’ai rêvé d’eau et le guide l’a décrit comme un moment pour clarifier ses pensées. Amusant et apaisant.',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const DE: CommunitySeedPost[] = [
  {
    id: 'seed-de-1',
    title: 'Die Tarotkarte von heute passte genau',
    author: 'Sternen-Tarot',
    content:
      'Ich zog morgens Die Sonne und am Nachmittag kam eine schöne Nachricht. Eine Karte zum Kaffee ist mein kleines Ritual geworden.',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-de-2',
    title: 'Geldglück mal anders gelesen',
    author: 'Ost-Weiser',
    content:
      'Statt auf „gutes Geldglück“ zu warten, lese ich es als gute Woche, um Ausgaben zu ordnen. Einmal im Monat, ganz in Ruhe.',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-de-3',
    title: 'Ein schönes Wochenende',
    author: 'Hoffnungsstern',
    content:
      'Du hast diese Woche viel geschafft. Mach dir einen Tee und zieh eine Karte, die dir gefällt. Ein ruhiges Wochenende wünsche ich dir.',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-de-4',
    title: 'Die Kompatibilität war überraschend genau',
    author: 'Schicksalsraum',
    content:
      'Wir haben es zum Spaß probiert und sogar unsere Art zu sprechen wurde beschrieben. Schön für zwischendurch.',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-de-5',
    title: 'Neu hier? Probiere diese Reihenfolge',
    author: 'Glücks-Neuling',
    content:
      'Tageshoroskop, eine Tarotkarte, dann Saju — fünf Minuten vor der Arbeit und der Tag beginnt ruhig.',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-de-6',
    title: 'Die Traumdeutung passte gut',
    author: 'Mondhexe',
    content:
      'Ich träumte von Wasser und die Deutung nannte es eine Zeit, in der sich der Kopf sortiert. Unterhaltsam und tröstlich.',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const PT: CommunitySeedPost[] = [
  {
    id: 'seed-pt-1',
    title: 'A carta de hoje acertou em cheio',
    author: 'Tarô Estelar',
    content:
      'Tirei O Sol de manhã e à tarde veio uma boa notícia. Tirar uma carta com o café virou meu pequeno ritual.',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-pt-2',
    title: 'Outro jeito de ler a sorte no dinheiro',
    author: 'Sábio Oriental',
    content:
      'Em vez de esperar “boa sorte financeira”, leio como uma boa semana para organizar os gastos. Uma vez por mês, com calma.',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-pt-3',
    title: 'Bom fim de semana',
    author: 'Estrela Esperança',
    content:
      'Você trabalhou bastante esta semana. Faça um chá e tire uma carta de que goste. Desejo um fim de semana tranquilo.',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-pt-4',
    title: 'A compatibilidade foi bem detalhada',
    author: 'Sala do Destino',
    content:
      'Testamos por brincadeira e até o nosso jeito de falar apareceu. Ótimo para um momento leve.',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-pt-5',
    title: 'Primeira vez? Tente esta ordem',
    author: 'Novato Sorte',
    content:
      'Sorte do dia, uma carta de tarô e depois saju: cinco minutos antes do trabalho e o dia começa leve.',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-pt-6',
    title: 'A interpretação do sonho combinou',
    author: 'Bruxa Lunar',
    content:
      'Sonhei com água e o guia falou de um período de organizar a mente. Divertido e reconfortante.',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const HI: CommunitySeedPost[] = [
  {
    id: 'seed-hi-1',
    title: 'आज का टैरो कार्ड बिल्कुल सही निकला',
    author: 'स्टारलाइट टैरो',
    content:
      'सुबह मैंने सूर्य कार्ड निकाला और दोपहर में अच्छी खबर मिली। चाय के साथ एक कार्ड निकालना मेरी पसंदीदा आदत बन गई है।',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-hi-2',
    title: 'धन भाग्य को यूँ पढ़ना अच्छा लगता है',
    author: 'पूर्वी ज्ञानी',
    content:
      'सिर्फ अच्छे भाग्य का इंतज़ार करने के बजाय मैं इसे खर्च सँभालने का अच्छा समय मानता हूँ। महीने में एक बार, आराम से।',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-hi-3',
    title: 'आपका सप्ताहांत शुभ हो',
    author: 'आशा सितारा',
    content:
      'इस हफ़्ते आपने बहुत मेहनत की। एक कप चाय बनाइए और अपनी पसंद का एक कार्ड निकालिए। शांत सप्ताहांत की शुभकामनाएँ।',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-hi-4',
    title: 'मिलान का परिणाम हैरान करने वाला था',
    author: 'भाग्य कक्ष',
    content:
      'दोस्त के साथ मज़े के लिए देखा और यहाँ तक कि बात करने का तरीका भी बता दिया। हल्के-फुल्के मनोरंजन के लिए अच्छा है।',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-hi-5',
    title: 'पहली बार आए हैं? यह क्रम आज़माएँ',
    author: 'भाग्य नौसिखिया',
    content:
      'आज का भाग्य, एक टैरो कार्ड, फिर साजू — काम से पहले पाँच मिनट और दिन अच्छा शुरू होता है।',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-hi-6',
    title: 'सपने का अर्थ बहुत मिलता-जुलता था',
    author: 'चंद्र जादूगरनी',
    content:
      'कल रात पानी का सपना आया और अर्थ में लिखा था कि मन को व्यवस्थित करने का समय है। मज़ेदार और सुकून देने वाला।',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const VI: CommunitySeedPost[] = [
  {
    id: 'seed-vi-1',
    title: 'Lá bài hôm nay đúng đến bất ngờ',
    author: 'Tarot Ánh Sao',
    content:
      'Sáng mình rút được lá Mặt Trời, chiều thì nhận tin vui. Rút một lá cùng ly cà phê đã thành thói quen nhỏ của mình.',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-vi-2',
    title: 'Cách đọc vận tài lộc thú vị hơn',
    author: 'Hiền Triết Phương Đông',
    content:
      'Thay vì chỉ chờ “tài lộc tốt”, mình xem đó là tuần phù hợp để sắp xếp chi tiêu. Mỗi tháng một lần, thong thả.',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-vi-3',
    title: 'Chúc bạn cuối tuần ấm áp',
    author: 'Sao Hy Vọng',
    content:
      'Tuần này bạn đã vất vả nhiều. Pha một tách trà và rút một lá bài bạn thích nhé. Chúc cuối tuần bình yên.',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-vi-4',
    title: 'Kết quả hợp duyên chi tiết hơn mình nghĩ',
    author: 'Phòng Vận Mệnh',
    content:
      'Mình và bạn thử cho vui mà còn nói đúng cách hai đứa nói chuyện. Rất hợp để xem cho nhẹ nhàng.',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-vi-5',
    title: 'Lần đầu ghé? Thử theo thứ tự này',
    author: 'Tân Binh Vận May',
    content:
      'Vận hôm nay, một lá tarot, rồi saju — chỉ năm phút trước giờ làm và ngày mới nhẹ nhàng hơn.',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-vi-6',
    title: 'Giải mã giấc mơ rất hợp',
    author: 'Phù Thủy Mặt Trăng',
    content:
      'Đêm qua mình mơ thấy nước, phần giải mã nói đây là lúc sắp xếp lại lòng mình. Vui và cũng thấy nhẹ lòng.',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const TH: CommunitySeedPost[] = [
  {
    id: 'seed-th-1',
    title: 'ไพ่ทาโรต์วันนี้ตรงมาก',
    author: 'ทาโรต์แสงดาว',
    content:
      'ตอนเช้าจั่วได้ไพ่ The Sun ตอนบ่ายก็ได้ข่าวดี จั่วไพ่หนึ่งใบพร้อมกาแฟกลายเป็นกิจวัตรเล็ก ๆ ที่ชอบที่สุด',
    daysAgo: 1,
    likes: 24,
    comments: 3,
    categoryKey: 'tarot',
  },
  {
    id: 'seed-th-2',
    title: 'อ่านดวงการเงินแบบนี้สนุกกว่า',
    author: 'ปราชญ์ตะวันออก',
    content:
      'แทนที่จะรอให้ “ดวงการเงินดี” ผมอ่านว่าเป็นสัปดาห์ที่เหมาะกับการจัดระเบียบรายจ่าย เดือนละครั้ง ช้า ๆ ก็พอ',
    daysAgo: 2,
    likes: 18,
    comments: 2,
    categoryKey: 'saju',
  },
  {
    id: 'seed-th-3',
    title: 'ขอให้สุดสัปดาห์อบอุ่น',
    author: 'ดาวแห่งความหวัง',
    content:
      'สัปดาห์นี้คุณทำงานหนักมาก ชงชาสักถ้วยแล้วจั่วไพ่ที่ชอบหนึ่งใบ ขอให้สุดสัปดาห์สงบสุข',
    daysAgo: 3,
    likes: 31,
    comments: 5,
    categoryKey: 'fortune',
  },
  {
    id: 'seed-th-4',
    title: 'ผลความเข้ากันละเอียดกว่าที่คิด',
    author: 'ห้องแห่งโชคชะตา',
    content:
      'ลองเล่นกับเพื่อน แต่กลับบอกถึงวิธีพูดคุยของเราสองคน เหมาะกับการดูเล่น ๆ จริง ๆ',
    daysAgo: 4,
    likes: 12,
    comments: 1,
    categoryKey: 'compatibility',
  },
  {
    id: 'seed-th-5',
    title: 'มาครั้งแรก ลองตามลำดับนี้',
    author: 'มือใหม่โชคลาภ',
    content:
      'ดวงวันนี้ ไพ่ทาโรต์หนึ่งใบ แล้วก็ซาจู ใช้เวลาห้านาทีก่อนทำงาน เริ่มวันได้สบาย ๆ',
    daysAgo: 5,
    likes: 9,
    comments: 4,
    categoryKey: 'other',
  },
  {
    id: 'seed-th-6',
    title: 'คำทำนายความฝันตรงดี',
    author: 'แม่มดพระจันทร์',
    content:
      'เมื่อคืนฝันถึงน้ำ แล้วคำทำนายบอกว่าเป็นช่วงจัดการความรู้สึก ขำและก็อุ่นใจดี',
    daysAgo: 6,
    likes: 15,
    comments: 2,
    categoryKey: 'tarot',
  },
]

const BY_LANG: Record<Language, CommunitySeedPost[]> = {
  ko: KO,
  en: EN,
  ja: JA,
  zh: ZH,
  es: ES,
  id: ID,
  fr: FR,
  de: DE,
  pt: PT,
  hi: HI,
  vi: VI,
  th: TH,
}

/** 이 언어의 씨앗 글. 정의가 없으면 영어. */
export function getCommunitySeedPosts(language: Language): CommunitySeedPost[] {
  return BY_LANG[language] ?? EN
}

/** 이 언어로 된 씨앗 글이 있는가(언어팩이 없는 경우 대비). */
export function hasCommunitySeedPosts(language: Language): boolean {
  return Array.isArray(BY_LANG[language])
}
