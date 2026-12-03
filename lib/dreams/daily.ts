import type { Language } from '../i18n'
import { toKstCalendarDate } from '../kst-date'
import { getDreamCatalog, getDreamColorName } from './index'
import type { DreamColor, LocalizedDream } from './dream-types'

type DailyMood = { headline: string; line: string }

/** 오늘의 꿈 운세 문구 — 언어별 4가지 기운. */
const dailyMoods: Record<Language, DailyMood[]> = {
  ko: [
    {
      headline: '물처럼 흐르는 하루',
      line: '막힌 일은 작은 틈부터 풀어 보세요. 오늘은 밀어붙이기보다 방향을 바꾸는 쪽이 잘 풀립니다.',
    },
    {
      headline: '불씨를 지키는 하루',
      line: '작은 열정을 오래 태우는 날입니다. 한 가지에만 집중하면 생각보다 큰 결과가 남습니다.',
    },
    {
      headline: '바람을 읽는 하루',
      line: '주변의 말이 많아지는 날입니다. 다 듣되 결정은 내 기준으로 하세요.',
    },
    {
      headline: '땅을 다지는 하루',
      line: '눈에 보이는 성과보다 기반을 다지기 좋은 날입니다. 미뤄 둔 정리를 오늘 시작해 보세요.',
    },
  ],
  en: [
    {
      headline: 'A day that flows like water',
      line: 'Let blocked things out through the smallest opening. Changing direction works better than pushing today.',
    },
    {
      headline: 'A day to keep the ember alive',
      line: 'Burn one small passion slowly. Focus on a single thing and the result will be bigger than you expect.',
    },
    {
      headline: 'A day to read the wind',
      line: 'People will talk more than usual. Listen to all of it, but decide by your own standard.',
    },
    {
      headline: 'A day to firm up the ground',
      line: 'Better for laying foundations than for visible results. Start the tidying you have been postponing.',
    },
  ],
  ja: [
    {
      headline: '水のように流れる一日',
      line: '詰まったことは小さな隙間からほどいてください。今日は押すより向きを変えるほうがうまくいきます。',
    },
    {
      headline: '火を絶やさない一日',
      line: '小さな情熱をゆっくり燃やす日です。ひとつに集中すると、思った以上の結果が残ります。',
    },
    {
      headline: '風を読む一日',
      line: '周りの言葉が増える日です。全部聞いて、決めるのは自分の基準で。',
    },
    {
      headline: '土を固める一日',
      line: '目に見える成果より土台を整えるのに良い日です。先延ばしにした整理を始めてみてください。',
    },
  ],
  zh: [
    {
      headline: '如水流动的一天',
      line: '卡住的事从小缝隙开始解开。今天改变方向比硬推更顺利。',
    },
    {
      headline: '守住火种的一天',
      line: '适合慢慢燃烧一份小热情。专注一件事，结果会比预想更大。',
    },
    {
      headline: '读风的一天',
      line: '周围的话会变多。都听进去，但决定用自己的标准。',
    },
    {
      headline: '夯实土地的一天',
      line: '比起可见的成果，更适合打好基础。今天开始整理一直拖延的事吧。',
    },
  ],
  es: [
    {
      headline: 'Un día que fluye como el agua',
      line: 'Deja salir lo atascado por la abertura más pequeña. Hoy funciona mejor cambiar de dirección que empujar.',
    },
    {
      headline: 'Un día para mantener la brasa',
      line: 'Quema despacio una pequeña pasión. Concéntrate en una sola cosa y el resultado será mayor de lo esperado.',
    },
    {
      headline: 'Un día para leer el viento',
      line: 'La gente hablará más de lo habitual. Escúchalo todo, pero decide con tu propio criterio.',
    },
    {
      headline: 'Un día para asentar la tierra',
      line: 'Mejor para bases que para resultados visibles. Empieza ese orden que has estado posponiendo.',
    },
  ],
  fr: [
    {
      headline: 'Une journée qui coule comme l’eau',
      line: 'Laisse sortir ce qui est bloqué par la plus petite ouverture. Changer de direction marche mieux que forcer aujourd’hui.',
    },
    {
      headline: 'Une journée à garder la braise',
      line: 'Fais brûler doucement une petite passion. Concentre-toi sur une seule chose et le résultat dépassera ton attente.',
    },
    {
      headline: 'Une journée à lire le vent',
      line: 'Les gens parleront plus que d’habitude. Écoute tout, mais décide selon ton propre critère.',
    },
    {
      headline: 'Une journée à consolider le sol',
      line: 'Mieux pour poser des bases que pour des résultats visibles. Commence ce rangement que tu repousses.',
    },
  ],
  de: [
    {
      headline: 'Ein Tag, der wie Wasser fließt',
      line: 'Lass Blockiertes durch die kleinste Öffnung heraus. Heute hilft Richtungswechsel mehr als Druck.',
    },
    {
      headline: 'Ein Tag, der die Glut hält',
      line: 'Brenne eine kleine Leidenschaft langsam. Fokussiere dich auf eine Sache, dann wird das Ergebnis größer als erwartet.',
    },
    {
      headline: 'Ein Tag, den Wind zu lesen',
      line: 'Die Menschen reden heute mehr. Höre alles, entscheide aber nach deinem eigenen Maßstab.',
    },
    {
      headline: 'Ein Tag, den Boden zu festigen',
      line: 'Besser für Fundamente als für sichtbare Ergebnisse. Beginne das Aufräumen, das du aufgeschoben hast.',
    },
  ],
  pt: [
    {
      headline: 'Um dia que flui como a água',
      line: 'Deixe o que está travado sair pela menor abertura. Hoje mudar de direção funciona melhor do que empurrar.',
    },
    {
      headline: 'Um dia de manter a brasa',
      line: 'Queime devagar uma pequena paixão. Foque em uma só coisa e o resultado será maior que o esperado.',
    },
    {
      headline: 'Um dia de ler o vento',
      line: 'As pessoas vão falar mais que o normal. Ouça tudo, mas decida pelo seu próprio critério.',
    },
    {
      headline: 'Um dia de firmar o chão',
      line: 'Melhor para bases do que para resultados visíveis. Comece aquela organização que vem sendo adiada.',
    },
  ],
  hi: [
    {
      headline: 'पानी की तरह बहता दिन',
      line: 'अटकी बातें सबसे छोटे रास्ते से खोलें। आज धक्का देने से बेहतर दिशा बदलना काम करता है।',
    },
    {
      headline: 'चिंगारी बचाने वाला दिन',
      line: 'एक छोटे जुनून को धीरे जलाएँ। एक चीज़ पर ध्यान दें तो नतीजा उम्मीद से बड़ा होगा।',
    },
    {
      headline: 'हवा पढ़ने वाला दिन',
      line: 'लोग आज ज़्यादा बोलेंगे। सब सुनें, पर फ़ैसला अपने मापदंड से करें।',
    },
    {
      headline: 'ज़मीन जमाने वाला दिन',
      line: 'दिखने वाले नतीजों से ज़्यादा नींव के लिए अच्छा दिन। जो सफ़ाई टाली थी, आज शुरू करें।',
    },
  ],
  vi: [
    {
      headline: 'Một ngày chảy như nước',
      line: 'Để điều tắc nghẽn lách qua khe nhỏ nhất. Hôm nay đổi hướng tốt hơn là cố đẩy.',
    },
    {
      headline: 'Một ngày giữ ngọn lửa',
      line: 'Đốt chậm một đam mê nhỏ. Tập trung vào một việc, kết quả sẽ lớn hơn bạn nghĩ.',
    },
    {
      headline: 'Một ngày đọc gió',
      line: 'Mọi người sẽ nói nhiều hơn. Nghe hết, nhưng quyết theo tiêu chuẩn của mình.',
    },
    {
      headline: 'Một ngày nện chặt nền đất',
      line: 'Hợp để xây nền hơn là hái quả. Hãy bắt đầu việc dọn dẹp bạn cứ hoãn.',
    },
  ],
  th: [
    {
      headline: 'วันไหลลื่นเหมือนน้ำ',
      line: 'ปล่อยให้เรื่องติดขัดออกมาทางช่องเล็ก ๆ วันนี้เปลี่ยนทิศทางดีกว่าออกแรงดัน',
    },
    {
      headline: 'วันรักษาประกายไฟ',
      line: 'เผาความหลงใหลเล็ก ๆ อย่างช้า ๆ จดจ่อกับสิ่งเดียว ผลลัพธ์จะใหญ่กว่าที่คิด',
    },
    {
      headline: 'วันอ่านลม',
      line: 'ผู้คนจะพูดมากขึ้น ฟังให้หมด แต่ตัดสินด้วยมาตรฐานของตัวเอง',
    },
    {
      headline: 'วันย่ำดินให้แน่น',
      line: 'เหมาะกับการวางรากฐานมากกว่าผลลัพธ์ที่มองเห็น เริ่มจัดของที่ผัดไว้เสียที',
    },
  ],
  id: [
    {
      headline: 'Hari yang mengalir seperti air',
      line: 'Biarkan yang tersumbat keluar lewat celah terkecil. Hari ini mengubah arah lebih berhasil daripada memaksa.',
    },
    {
      headline: 'Hari menjaga bara',
      line: 'Bakar perlahan satu gairah kecil. Fokus pada satu hal dan hasilnya akan lebih besar dari dugaan.',
    },
    {
      headline: 'Hari membaca angin',
      line: 'Orang akan lebih banyak bicara. Dengarkan semua, tetapi putuskan dengan ukuranmu sendiri.',
    },
    {
      headline: 'Hari memadatkan tanah',
      line: 'Lebih baik untuk fondasi daripada hasil yang terlihat. Mulai bereskan yang selama ini ditunda.',
    },
  ],
}

export interface DailyDreamFortune {
  dream: LocalizedDream
  headline: string
  line: string
  color: DreamColor
  colorName: string
  number: number
}

/**
 * 날짜(KST)로 정해지는 오늘의 꿈 운세.
 * 같은 날에는 새로고침해도 같은 결과가 나오고, 날이 바뀌면 자연스럽게 달라진다.
 */
export function getDailyDreamFortune(language: Language, now: Date = new Date()): DailyDreamFortune {
  const { year, month, day } = toKstCalendarDate(now)
  const catalog = getDreamCatalog(language)
  const dayOfYear = Math.floor(
    (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / (24 * 60 * 60 * 1000)
  )
  const dreams = catalog.length ? catalog : []
  const dream = dreams[(year + dayOfYear * 7) % dreams.length]
  const moods = dailyMoods[language] ?? dailyMoods.en
  const mood = moods[(dayOfYear + month) % moods.length]

  return {
    dream,
    headline: mood.headline,
    line: mood.line,
    color: dream.color,
    colorName: getDreamColorName(language, dream.color),
    number: dream.number,
  }
}
