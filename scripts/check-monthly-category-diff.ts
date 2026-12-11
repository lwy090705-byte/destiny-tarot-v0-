// 월별운세 6개 카테고리 차별화 확인 — lib/saju-interpretation.ts 의 buildMonthlySajuText 를
// 12개국어 × 6개 카테고리로 돌려, 같은 달 안에서 문장이 서로 겹치지 않는지 본다.
import { computeSajuChart } from '../lib/saju-engine'
import { buildMonthlySajuText } from '../lib/saju-interpretation'
import type { FortuneCategory } from '../lib/types'
import type { Language } from '../lib/i18n'

const LANGUAGES: Language[] = ['ko', 'en', 'zh', 'ja', 'es', 'fr', 'de', 'pt', 'vi', 'id', 'th', 'hi']
const CATEGORIES: FortuneCategory[] = ['total', 'wealth', 'business', 'love', 'relationships', 'health']

const cases = [
  { y: 1973, m: 11, d: 23, h: 6 as number | undefined, g: 'male' as const },
  { y: 1990, m: 3, d: 15, h: undefined as number | undefined, g: 'female' as const },
  { y: 2000, m: 1, d: 1, h: 23 as number | undefined, g: 'male' as const },
]

const MONTHS = [1, 3, 7, 12]
const SAMPLE_LIMIT = 4

let failures = 0
const rows: string[] = []

for (const c of cases) {
  const chart = computeSajuChart(c.y, c.m, c.d, c.h, { gender: c.g })
  for (const language of LANGUAGES) {
    for (const month of MONTHS) {
      const texts: Record<string, string> = {}
      for (const category of CATEGORIES) {
        const seed = 12345 + month * 37 + c.y
        texts[category] = buildMonthlySajuText({ chart, year: 2027, month, category, language, seed })
      }
      const values = Object.values(texts)
      const unique = new Set(values)
      const empties = Object.entries(texts).filter(([, v]) => !v || v.trim().length < 20)
      const placeholders = Object.entries(texts).filter(([, v]) => /\{[a-z]+\}/i.test(v))
      if (unique.size !== CATEGORIES.length) {
        failures += 1
        rows.push(`DUP  ${c.y}/${c.m}/${c.d} ${language} ${month}월 unique=${unique.size}/6`)
      }
      if (empties.length > 0) {
        failures += 1
        rows.push(`SHORT ${c.y}/${c.m}/${c.d} ${language} ${month}월 ${empties.map(([k]) => k).join(',')}`)
      }
      if (placeholders.length > 0) {
        failures += 1
        rows.push(
          `PLACEHOLDER ${c.y}/${c.m}/${c.d} ${language} ${month}월 ${placeholders
            .map(([k, v]) => `${k}:${(v.match(/\{[a-z]+\}/i) || [''])[0]}`)
            .join(',')}`
        )
      }
      if (language === 'ko' && month === 3 && c.y === 1973) {
        for (const category of CATEGORIES) {
          rows.push(`KO ${month}월 ${category}: ${texts[category].slice(0, SAMPLE_LIMIT * 40)}`)
        }
      }
    }
  }
}

console.log(rows.join('\n'))
console.log(`\n검사: ${cases.length}개 원국 × ${LANGUAGES.length}개 언어 × ${MONTHS.length}개 달 × ${CATEGORIES.length}개 카테고리`)
console.log(failures === 0 ? '결과: 통과 (모든 카테고리 문장이 서로 다름·빈 문장 없음·치환 실패 없음)' : `결과: 실패 ${failures}건`)
process.exit(failures === 0 ? 0 : 1)
