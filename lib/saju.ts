import type { SajuResult, FiveElementsAnalysis } from './types'
import type { Language } from './i18n'
import { getFortuneContentLanguage } from './fortune-generator'
import { BRANCHES_KR, STEMS_KR, computeSajuChart } from './saju-engine'

export function calculateSaju(
  year: number,
  month: number,
  day: number,
  hour?: number,
  isLunar = false
): SajuResult {
  // 실제 만세력 엔진(절입·60갑자·음양력 변환)으로 원국을 계산한다.
  const chart = computeSajuChart(year, month, day, hour, { isLunar })
  const toPillar = (pillar: { stemHanja: string; branchHanja: string; korean: string }) => ({
    heavenlyStem: pillar.stemHanja,
    earthlyBranch: pillar.branchHanja,
    combined: pillar.korean,
  })

  // 오행 분포는 화면 표시와 동일하게 8글자(천간·지지) 개수 기준으로 센다.
  const elements = chart.elementCounts

  const fiveElements: FiveElementsAnalysis = {
    ...elements,
    dominant: chart.dominantElement,
  }

  return {
    yearPillar: toPillar(chart.yearPillar),
    monthPillar: toPillar(chart.monthPillar),
    dayPillar: toPillar(chart.dayPillar),
    hourPillar: chart.hourPillar
      ? toPillar(chart.hourPillar)
      : { heavenlyStem: '—', earthlyBranch: '—', combined: '—' },
    fiveElements,
  }
}

/** 한글 천간·지지 로마자(Revised Romanization 관행) 표기 — 비한국어 화면용. */
const STEM_ROMAN = ['Gap', 'Eul', 'Byeong', 'Jeong', 'Mu', 'Gi', 'Gyeong', 'Sin', 'Im', 'Gye'] as const
const BRANCH_ROMAN = ['Ja', 'Chuk', 'In', 'Myo', 'Jin', 'Sa', 'O', 'Mi', 'Sin', 'Yu', 'Sul', 'Hae'] as const

/**
 * 한글 간지(예: `을해`)를 로마자(예: `Eul-Hae`)로 바꾼다.
 * 한국어 화면은 기존 한글 음을 그대로 쓰고, 비한국어 화면은 이 로마자 표기를 쓴다.
 * 두 글자가 아니거나 알 수 없는 값(예: 시주 없음 `—`)은 그대로 돌려준다.
 */
export function romanizeGanji(korean: string): string {
  const chars = Array.from(korean.trim())
  if (chars.length !== 2) return korean
  const stem = STEMS_KR.indexOf(chars[0] as (typeof STEMS_KR)[number])
  const branch = BRANCHES_KR.indexOf(chars[1] as (typeof BRANCHES_KR)[number])
  if (stem < 0 || branch < 0) return korean
  return `${STEM_ROMAN[stem]}-${BRANCH_ROMAN[branch]}`
}

export function getElementInfo(element: string, language: string = 'ko'): { color: string; numbers: string; direction: string; description: string } {
  const contentLang = getFortuneContentLanguage(language as Language)
  const infoByLanguage: Record<string, Record<string, { color: string; numbers: string; direction: string; description: string }>> = {
    ko: {
      wood: { color: '녹색, 청색', numbers: '3, 8', direction: '동쪽', description: '성장, 창조, 인내심' },
      fire: { color: '빨간색, 자주색', numbers: '2, 7', direction: '남쪽', description: '열정, 예술성, 활동력' },
      earth: { color: '노란색, 갈색', numbers: '5, 10', direction: '중앙', description: '안정, 신뢰, 중재력' },
      metal: { color: '흰색, 금색', numbers: '4, 9', direction: '서쪽', description: '결단력, 정의감, 품위' },
      water: { color: '검은색, 파란색', numbers: '1, 6', direction: '북쪽', description: '지혜, 감정, 소통, 적응성' }
    },
    en: {
      wood: { color: 'Green, Cyan', numbers: '3, 8', direction: 'East', description: 'Growth, Creation, Patience' },
      fire: { color: 'Red, Purple', numbers: '2, 7', direction: 'South', description: 'Passion, Artistry, Activity' },
      earth: { color: 'Yellow, Brown', numbers: '5, 10', direction: 'Center', description: 'Stability, Trust, Mediation' },
      metal: { color: 'White, Gold', numbers: '4, 9', direction: 'West', description: 'Decisiveness, Justice, Grace' },
      water: { color: 'Black, Blue', numbers: '1, 6', direction: 'North', description: 'Wisdom, Emotion, Communication, Adaptability' }
    },
    ja: {
      wood: { color: '緑色、青色', numbers: '3, 8', direction: '東', description: '成長、創造、忍耐力' },
      fire: { color: '赤色、紫色', numbers: '2, 7', direction: '南', description: '情熱、芸術性、活動力' },
      earth: { color: '黄色、茶色', numbers: '5, 10', direction: '中央', description: '安定、信頼、調停力' },
      metal: { color: '白色、金色', numbers: '4, 9', direction: '西', description: '決断力、正義感、品位' },
      water: { color: '黒色、青色', numbers: '1, 6', direction: '北', description: '知恵、感情、コミュニケーション、適応性' }
    },
    zh: {
      wood: { color: '绿色, 青色', numbers: '3, 8', direction: '东方', description: '成长、创造、耐心' },
      fire: { color: '红色, 紫色', numbers: '2, 7', direction: '南方', description: '热情、艺术性、活动力' },
      earth: { color: '黄色, 褐色', numbers: '5, 10', direction: '中央', description: '稳定、信任、调停力' },
      metal: { color: '白色, 金色', numbers: '4, 9', direction: '西方', description: '决断力、正义感、品位' },
      water: { color: '黑色, 蓝色', numbers: '1, 6', direction: '北方', description: '智慧、情感、沟通、适应性' }
    },
    es: {
      wood: { color: 'Verde, cian', numbers: '3, 8', direction: 'Este', description: 'Crecimiento, creación, paciencia' },
      fire: { color: 'Rojo, púrpura', numbers: '2, 7', direction: 'Sur', description: 'Pasión, arte, actividad' },
      earth: { color: 'Amarillo, marrón', numbers: '5, 10', direction: 'Centro', description: 'Estabilidad, confianza, mediación' },
      metal: { color: 'Blanco, dorado', numbers: '4, 9', direction: 'Oeste', description: 'Decisión, justicia, dignidad' },
      water: { color: 'Negro, azul', numbers: '1, 6', direction: 'Norte', description: 'Sabiduría, emoción, comunicación, adaptabilidad' }
    },
    pt: {
      wood: { color: 'Verde, ciano', numbers: '3, 8', direction: 'Leste', description: 'Crescimento, criação, paciência' },
      fire: { color: 'Vermelho, roxo', numbers: '2, 7', direction: 'Sul', description: 'Paixão, arte, atividade' },
      earth: { color: 'Amarelo, marrom', numbers: '5, 10', direction: 'Centro', description: 'Estabilidade, confiança, mediação' },
      metal: { color: 'Branco, dourado', numbers: '4, 9', direction: 'Oeste', description: 'Decisão, justiça, dignidade' },
      water: { color: 'Preto, azul', numbers: '1, 6', direction: 'Norte', description: 'Sabedoria, emoção, comunicação, adaptabilidade' }
    },
    hi: {
      wood: { color: 'हरा, आसमानी', numbers: '3, 8', direction: 'पूर्व', description: 'विकास, सृजन, धैर्य' },
      fire: { color: 'लाल, बैंगनी', numbers: '2, 7', direction: 'दक्षिण', description: 'जुनून, कला, सक्रियता' },
      earth: { color: 'पीला, भूरा', numbers: '5, 10', direction: 'मध्य', description: 'स्थिरता, विश्वास, मध्यस्थता' },
      metal: { color: 'सफ़ेद, सुनहरा', numbers: '4, 9', direction: 'पश्चिम', description: 'निर्णय, न्याय, गरिमा' },
      water: { color: 'काला, नीला', numbers: '1, 6', direction: 'उत्तर', description: 'ज्ञान, भावना, संवाद, अनुकूलन' }
    },
    id: {
      wood: { color: 'Hijau, sian', numbers: '3, 8', direction: 'Timur', description: 'Pertumbuhan, kreasi, kesabaran' },
      fire: { color: 'Merah, ungu', numbers: '2, 7', direction: 'Selatan', description: 'Gairah, seni, aktivitas' },
      earth: { color: 'Kuning, cokelat', numbers: '5, 10', direction: 'Tengah', description: 'Stabilitas, kepercayaan, mediasi' },
      metal: { color: 'Putih, emas', numbers: '4, 9', direction: 'Barat', description: 'Ketegasan, keadilan, martabat' },
      water: { color: 'Hitam, biru', numbers: '1, 6', direction: 'Utara', description: 'Kebijaksanaan, emosi, komunikasi, adaptabilitas' }
    },
    fr: {
      wood: { color: 'Vert, cyan', numbers: '3, 8', direction: 'Est', description: 'Croissance, création, patience' },
      fire: { color: 'Rouge, violet', numbers: '2, 7', direction: 'Sud', description: 'Passion, art, activité' },
      earth: { color: 'Jaune, marron', numbers: '5, 10', direction: 'Centre', description: 'Stabilité, confiance, médiation' },
      metal: { color: 'Blanc, or', numbers: '4, 9', direction: 'Ouest', description: 'Décision, justice, dignité' },
      water: { color: 'Noir, bleu', numbers: '1, 6', direction: 'Nord', description: 'Sagesse, émotion, communication, adaptabilité' }
    },
    de: {
      wood: { color: 'Grün, Cyan', numbers: '3, 8', direction: 'Osten', description: 'Wachstum, Schöpfung, Geduld' },
      fire: { color: 'Rot, Violett', numbers: '2, 7', direction: 'Süden', description: 'Leidenschaft, Kunst, Aktivität' },
      earth: { color: 'Gelb, Braun', numbers: '5, 10', direction: 'Mitte', description: 'Stabilität, Vertrauen, Vermittlung' },
      metal: { color: 'Weiß, Gold', numbers: '4, 9', direction: 'Westen', description: 'Entschlossenheit, Gerechtigkeit, Würde' },
      water: { color: 'Schwarz, Blau', numbers: '1, 6', direction: 'Norden', description: 'Weisheit, Emotion, Kommunikation, Anpassungsfähigkeit' }
    },
    vi: {
      wood: { color: 'Xanh lá, xanh lơ', numbers: '3, 8', direction: 'Đông', description: 'Phát triển, sáng tạo, kiên nhẫn' },
      fire: { color: 'Đỏ, tím', numbers: '2, 7', direction: 'Nam', description: 'Đam mê, nghệ thuật, năng động' },
      earth: { color: 'Vàng, nâu', numbers: '5, 10', direction: 'Trung tâm', description: 'Ổn định, tin cậy, hòa giải' },
      metal: { color: 'Trắng, vàng', numbers: '4, 9', direction: 'Tây', description: 'Quyết đoán, công lý, phẩm giá' },
      water: { color: 'Đen, xanh dương', numbers: '1, 6', direction: 'Bắc', description: 'Trí tuệ, cảm xúc, giao tiếp, thích nghi' }
    },
    th: {
      wood: { color: 'เขียว, ฟ้าอมเขียว', numbers: '3, 8', direction: 'ตะวันออก', description: 'การเติบโต การสร้างสรรค์ ความอดทน' },
      fire: { color: 'แดง, ม่วง', numbers: '2, 7', direction: 'ใต้', description: 'ความหลงใหล ศิลปะ พลังงาน' },
      earth: { color: 'เหลือง, น้ำตาล', numbers: '5, 10', direction: 'กลาง', description: 'ความมั่นคง ความไว้วางใจ การไกล่เกลี่ย' },
      metal: { color: 'ขาว, ทอง', numbers: '4, 9', direction: 'ตะวันตก', description: 'ความเด็ดขาด ความยุติธรรม ศักดิ์ศรี' },
      water: { color: 'ดำ, น้ำเงิน', numbers: '1, 6', direction: 'เหนือ', description: 'ปัญญา อารมณ์ การสื่อสาร การปรับตัว' }
    },
  }
  
  const langInfo = infoByLanguage[contentLang] ?? infoByLanguage.en ?? infoByLanguage.ko
  return langInfo[element] || langInfo.water
}

export const elementNames: Record<string, string> = {
  wood: '목(木)',
  fire: '화(火)',
  earth: '토(土)',
  metal: '금(金)',
  water: '수(水)'
}

export const elementColors: Record<string, string> = {
  wood: 'bg-green-500',
  fire: 'bg-red-500',
  earth: 'bg-yellow-500',
  metal: 'bg-gray-400',
  water: 'bg-blue-500'
}
