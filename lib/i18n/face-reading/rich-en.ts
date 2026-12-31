import type { FaceRichCopy } from './types'

/** 🌟 AI Face Reading result report — rich expanded copy (English) */
export const richEn: FaceRichCopy = {
  result: {
    samReadTitle: 'Early · Mid · Late life flow',
    fortuneTipLabel: 'How to use it',
    strengthLabel: 'Strength',
    growthLabel: 'To refine',
    workStyleLabel: 'Roles · work style that suit you',
    adviceTitle: 'Advice & 3 practical tips',
  },
  samjeongRead: {
    upper:
      'Your upper zone — forehead to brows — is the broadest part of your face. As the zone of early-life fortune, it signals a quick mind and lively curiosity, so you learn and take on new things early. Help from seniors comes easily, and you tend to set your own course young. Still, a mind that runs ahead can tire body and soul, so in mid and later life it pays to slow down a little and lay up experience steadily.',
    middle:
      'Your middle zone — brows to nose tip — is the longest and firmest part. As the core of mid-life fortune, it gives you strong drive and follow-through that turn plans into reality. It is easiest to build big results in the years when people and work move most actively. This face repays early learning in mid-life, so digging deep into one well-worn path will make the later years more secure than over-expanding.',
    lower:
      'Your lower zone — nose tip to chin — is the most developed part. As the sign of later-life fortune, it means experience and trust harden with age, and you keep the strength to hold your place or realize a long-held aim even late. In youth you may look a step slower than others, but grit and diligence build your own place in the end. A firm lower jaw brings the fortune of embracing family and juniors, so choose the long road rather than rushing.',
    balanced:
      'Your upper, middle and lower zones sit close to the golden ratio. Early learning, mid-life action and later-life fruit connect into one steady stream, without leaning on any single period. Your fortune is less about sudden brilliance and more about growing deeper with age. Do each period’s work faithfully and the balance of your whole life grows firmer.',
  },
  subtypes: {
    wood_strong: {
      reading:
        'A straight, sturdy energy like a pine tree rests on your face. Once you set your mind, you push it through to the end even if slowly, and you read as a pillar who keeps the center when things shake around you. You build trust through action rather than words, and your sense of responsibility gathers people to you. Still, if your stubbornness looks too strong the shared road can narrow — add one spoon of flexibility and your growth picks up speed.',
      strength: 'Unshakable responsibility and grit that digs deep into one path',
      growth: 'When another view arrives, hearing it out fully before you answer carries you much further.',
      workStyle: 'You are strong at the hub of long-term projects or where principles are set. Roles that build expertise in your field suit you well.',
      advice: 'Today, carry one thing you are pushing forward to a result you can see.',
      tips: [
        'Pick today’s single most important task and write its finish line in one line',
        'When views clash, hear the other reason fully before replying',
        'Loosen a stiff stubbornness with 30 minutes of walking',
      ],
    },
    wood_soft: {
      reading:
        'A soft, bending energy like a willow grows in you. You settle into new surroundings quickly and read the grain of people’s hearts especially well. Rather than clashing head-on, you have the wisdom to keep your own color while moving with the flow. But when a strong wind blows you may not know which way you lean — set one steady standard somewhere in your heart and you will stand firm.',
      strength: 'Adaptability that does not fear change and fine empathy',
      growth: 'Bending still needs roots. Say the thing you mean to decline softly but clearly.',
      workStyle: 'You shine where you connect people — planning, communication, coordination. Changing environments are something you actually enjoy.',
      advice: 'Today, say one thing you mean to decline softly but clearly.',
      tips: [
        'Choose one thing to decline today and say it briefly and clearly',
        'Set a check-in day one week from now for anything new you start',
        'Instead of pretending you are fine, say “it is a bit hard right now” once',
      ],
    },
    fire_strong: {
      reading:
        'A bright energy like the sun shines from your face. Feelings and thoughts show plainly on you, and when you stand among people you become the center naturally. Your power to start is remarkable — you open new things first and draw people in with your drive. But when the flame overflows it tires those beside you, so a habit of pausing a beat before speaking becomes your great weapon.',
      strength: 'Passion that moves people and an expressive presence up front',
      growth: 'When the flame overflows it tires others. Pause a beat before speaking and lengthen your listening a little.',
      workStyle: 'Roles that open the stage — presenting, sales, leading — suit you well. In a place leading several people your ability multiplies.',
      advice: 'Today, make your listening time as long as your speaking time.',
      tips: [
        'Count three beats before speaking and hear the other person out',
        'Give one word of thanks or praise today without holding back',
        'Do hot work in the morning and big decisions after a night’s sleep',
      ],
    },
    fire_soft: {
      reading:
        'A gentle energy like a candle warms those around you. You are quick to notice and read the mood — stand next to someone who is struggling and the air changes. Your intuition is bright, so you catch small feelings others pass by. But lighting others’ lamps easily burns your own oil first, so make time on purpose to let yourself rest.',
      strength: 'Warmth that melts the mood and delicate intuition',
      growth: 'Do not let your oil run dry lighting others. Rest fully for yourself once a day.',
      workStyle: 'You shine in work that handles hearts — counseling, teaching, care, sensitive planning. Brightening a small team’s mood also suits you.',
      advice: 'Today, let yourself rest fully for just half an hour.',
      tips: [
        'Spend 30 minutes today with notifications off, fully resting',
        'Express gratitude or a small regret to one person, even briefly',
        'Write late-night thoughts down and leave them to tomorrow’s you',
      ],
    },
    earth_strong: {
      reading:
        'A heavy, grounded energy like a great mountain holds your place. You are not easily shaken, you carry what you take on to the end, and you embrace people widely. You are the one who makes those beside you feel safe — remembered for trust rather than words. But trying to hold everyone easily leaves your own share empty, so take care of what you want first.',
      strength: 'An embrace that builds deep trust and responsibility kept to the end',
      growth: 'Holding everyone leaves your own share empty. Today, write down what you want first.',
      workStyle: 'Managing, operating and building customer trust — laying the foundation — suit you. You are the one for places that must be held for a long time.',
      advice: 'Today, write one line about what you want first.',
      tips: [
        'Write one thing you want on a memo today',
        'Say “please help” first at least once',
        'Set the scope of what you take on and make “up to here” clear',
      ],
    },
    earth_soft: {
      reading:
        'A gentle energy like a well-tended field grows those around you. What you build quietly returns as fruit in time. People can grow at their own pace beside you without being rushed. Just be sure to practise receiving as well, so you do not tire from only giving — that keeps the good flow going long.',
      strength: 'Diligence that nurtures people and work, and steady fruit-bearing',
      growth: 'Just as you give, practise receiving too. Pick one person who could help and reach out today.',
      workStyle: 'Education, mentoring, farming, food, craft — work that grows over time — suit you. You shine especially when raising juniors.',
      advice: 'Pick one person who could help and reach out today.',
      tips: [
        'Make one request for help politely today',
        'Record one line of progress on what you have kept doing',
        'Eat one meal that truly nourishes you',
      ],
    },
    metal_strong: {
      reading:
        'A firm energy like hard steel has straight lines and quick decisions. Right and wrong are clear to you, and you are the one who holds the center in hard moments. Where a call must be made you do not delay — you draw the line like a blade, and others lean on you. But just as a blade matters by the direction it is used, weighing the other’s side once more before you sharpen it makes you complete.',
      strength: 'Steadfast principles and quick, clear decisions',
      growth: 'A blade matters by where it is pointed. Before concluding, weigh the other person’s side once more.',
      workStyle: 'Law, accounting, quality, engineering — fields where accuracy is life — suit you. You earn trust as a manager who keeps principles.',
      advice: 'Today, pick the one thing to cut and use the blade on that alone.',
      tips: [
        'Before deciding, write one line from the other person’s side',
        'Drop what cannot be fixed without regret and move on',
        'Say a sharp sentence once more in a gentler way',
      ],
    },
    metal_soft: {
      reading:
        'A firm yet fine-shining energy like a jewel. Your eye is high and your aesthetic sense outstanding; you watch for the right moment rather than moving rashly. Refined taste and neat manners leave an impression of dignity. But waiting for the perfect moment can pass you by, so when you are about 80% ready, show it to the world with courage.',
      strength: 'High aesthetic sense and dignified prudence',
      growth: 'Waiting for the perfect moment can pass it by. Show it once when it is about 80% ready.',
      workStyle: 'Design, brand, editing, quality control — work needing both sense and standards — suit you. You shine especially polishing a piece of work.',
      advice: 'Show it once when it is about 80% ready.',
      tips: [
        'Finish one postponed task today at 80% completion',
        'When choosing today, pick by “good enough” rather than “perfect”',
        'Check your standards once with your heart, not only your eye',
      ],
    },
    water_strong: {
      reading:
        'A wide, deep energy like the ocean. You take in much, and even if little shows outside, wisdom piles deep within. Even in hard situations you are not swept away by feeling — you see the big current. But when thought sinks as deep as the water it is hard to come back out, so speak the good thoughts that rise — be sure to say them aloud.',
      strength: 'Wisdom that takes in widely and deep insight',
      growth: 'Thought needs speech to shine. Say one good thought aloud to someone today.',
      workStyle: 'Research, planning, counseling, strategy — work that thinks deeply and sets direction — suit you. You are the center where the big picture is drawn.',
      advice: 'Say one good thought aloud today.',
      tips: [
        'Pass one idea to one person today, spoken or written',
        'Let a hard problem cool overnight and look again',
        'Take even 10 minutes of quiet with nothing to do, sorting your thoughts',
      ],
    },
    water_soft: {
      reading:
        'A flexible, deeply sensitive energy like a clear spring. You read the mood and the grain of people’s hearts well, and what you take into your heart you keep long. With good memory and empathy, people open up to you. But holding the past long makes the heart heavy, so let one thing go today like flowing water.',
      strength: 'Deep sensitivity and a heart’s memory that keeps long',
      growth: 'Like flowing water, let one thing from the past drift away today.',
      workStyle: 'Writing, records, care, art, counseling — work with heart and memory — suit you. You shine where delicate observation is needed.',
      advice: 'Let one thing from the past drift away today.',
      tips: [
        'At night, write one old thought on paper and set it down',
        'Say one good thing that happened today aloud',
        'Drink a glass of water slowly and let your heart settle',
      ],
    },
  },
  fortunes: {
    wood: {
      wealth: 'As seeds once planted grow steadily, steady effort comes back as visible income this year. Long-running study, qualifications and hands-on experience grow the storehouse more than a quick windfall.',
      wealthTip: 'Save a little regularly each month, and do not skimp on money for learning.',
      love: 'Steady steps, one at a time, grow a bond. Even if clumsy with words, your faithfulness in staying put is the greatest reassurance.',
      loveTip: 'Show your affection once through a small promise rather than words.',
      social: 'A straight attitude and action before words gather trust, and sturdy colleagues appear over time. Someone you have known long may pass on a precious chance this year.',
      socialTip: 'Keeping your word alone deepens your ties this year.',
    },
    fire: {
      wealth: 'Moving boldly when a chance appears makes the harvest bigger this year. But as things rise like fire, spending also flares, so the wisdom to tie up part of what you earn right away is needed.',
      wealthTip: 'Let big spending sit overnight, and save 20% of income first.',
      love: 'The more you express, the closer hearts come this year. Feelings shown plainly are your charm, but a word spoken in anger gains depth if delayed one beat.',
      loveTip: 'Say “thank you” aloud once today.',
      social: 'A bright energy draws people and makes you the center naturally. Just do not tire of always standing in front — sometimes sit in the quiet seat and listen.',
      socialTip: 'Where people gather, hear one person’s story to the end.',
    },
    earth: {
      wealth: 'Steady saving and diligence are your foundation this year. Assets kept long — property, pensions, solid work — show their strength, so lean toward stability rather than hurrying.',
      wealthTip: 'Cut impulse spending and put even a small amount regularly into long-kept assets.',
      love: 'A comfortable, warm manner builds bonds that last. Quiet devotion beside someone melts their heart more than flashy events.',
      loveTip: 'Today, show “I am here for you” in words or action.',
      social: 'You are the reliable keeper others lean on. People feel safe with you, but you need not shoulder every request.',
      socialTip: 'Promise clearly only what you truly can, rather than taking on every request.',
    },
    metal: {
      wealth: 'A firm decision stops money from leaking and fills the storehouse this year. Cut what goes out needlessly — check spending, tidy contracts, trim extra subscriptions — and the harvest grows.',
      wealthTip: 'Check your fixed costs once this week and pick one item to cut.',
      love: 'One honest word makes both hearts clear. Express clearly rather than leaving it vague, and the relationship deepens cleanly.',
      loveTip: 'Say plainly today what has been on your mind instead of talking around it.',
      social: 'Principles and decisiveness earn respect. But if your line is too sharp people may drift away — add one word of praise and it is perfect.',
      socialTip: 'Give one person a word of thanks today without holding back.',
    },
    water: {
      wealth: 'Flexible ideas open new income streams like flowing water. You have a knack for fishing out what is useful from rushing information, so a small side venture is worth growing.',
      wealthTip: 'Note one idea today and have one person test it with you.',
      love: 'Deep empathy and listening open hearts. Even without many words, you understand the other’s heart, so trust builds over time.',
      loveTip: 'Hear the other out to the end and say “I see” once.',
      social: 'A wide embrace gets along well with many kinds of people. But hiding your heart too much invites misunderstanding, so open up honestly about one thing.',
      socialTip: 'Tell one trusted person one honest thing from your heart today.',
    },
  },
  measureRead: {
    faceRatio: [
      'Closer to a wide, round face. Water and Earth energy are alive — warm-hearted and quick to blend in anywhere.',
      'A balanced oval with even width and length. The elements do not lean to one side, so you adapt gently to any setting.',
      'Closer to a long face. Wood energy is alive — deep thoughts and the strength to dig into one thing for long.',
    ],
    eyeGap: [
      'Your eye gap is narrow, so focus runs high — a driving face that pushes what it wants quickly.',
      'Your eye gap is even, balancing thought and action. You earn trust smoothly in relationships too.',
      'Your eye gap is wide, so your mind is spacious and your embrace broad. You may just be a little leisurely in starting.',
    ],
    eyeTilt: [
      'Your eyes settle softly downward — gentle and deeply considerate. People feel at ease beside you.',
      'Your eyes are near level, giving a calm, balanced impression. Low mood swings make you trustworthy anywhere.',
      'Your eyes tilt upward — sharp and quick to decide. When a goal appears, your energy rises strongly.',
    ],
    nose: [
      'Your nose is on the short side — light, flexible energy. Born of Fire energy, you have quick reflexes and warmth with people.',
      'Your nose length is even, balancing will and a sense of reality — a steady face that handles what it takes on.',
      'Your nose is on the long side — Wood energy is alive, with deep thought and strong persistence in one field.',
    ],
    jaw: [
      'Your jawline angle is sleek — good decisiveness and drive. Born of Metal energy, your principles are clear.',
      'Your jawline is evenly set, balancing will and softness. You adapt smoothly to any setting.',
      'Your jawline is round and broad — strong Earth energy. A large embrace and patience make you someone others lean on.',
    ],
  },
}
