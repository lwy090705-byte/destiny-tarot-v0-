import { computeSajuChart } from '../lib/saju-engine'
import { buildNewYearFortune2027 } from '../lib/new-year-fortune-2027'
import {
  buildMonthlySajuText,
  buildNewYearDomainTexts,
  buildYearlySajuText,
} from '../lib/saju-interpretation'

const cases = [
  { y: 1973, m: 11, d: 23, h: 6 as number | undefined },
  { y: 1990, m: 3, d: 15, h: undefined as number | undefined },
  { y: 2000, m: 1, d: 1, h: 23 as number | undefined },
  { y: 1985, m: 7, d: 8, h: 12 as number | undefined },
  { y: 2012, m: 12, d: 31, h: 0 as number | undefined },
]

for (const c of cases) {
  const chart = computeSajuChart(c.y, c.m, c.d, c.h, { gender: 'male' })
  const report = buildNewYearFortune2027(chart, 100000 + c.y * 7 + c.m)
  console.log('=====', c, '| dayMaster', chart.dayMaster.stem, chart.dayMaster.element, '| strength', chart.strength.level, '| yongsin', chart.yongsin)
  console.log('year', report.yearPillar.hanja, 'tenGod', report.yearTenGod, report.yearTenGodGroup)
  console.log('overall', report.overallScore, report.overallBand, '| domains', report.domains.map((d) => `${d.key}:${d.score}(${d.band})`).join(' '))
  console.log('best', report.bestMonth, 'caution', report.cautionMonth, '| lucky', report.lucky, '| cautions', report.cautions.join(','))
  console.log('months', report.months.map((m) => `${m.month}:${m.ganjiHanja}:${m.score}`).join(' '))
  const annual = buildYearlySajuText({ chart, year: 2027, category: 'total', language: 'ko', seed: report.seed })
  console.log('annual[ko]', annual)
  const domains = buildNewYearDomainTexts({ chart, year: 2027, language: 'ko', seed: report.seed })
  console.log('wealth[ko]', domains.wealth)
  console.log('health[ko]', domains.health)
  const monthText = buildMonthlySajuText({ chart, year: 2027, month: 3, category: 'wealth', language: 'ko', seed: report.seed })
  console.log('march[ko]', monthText)
  const annualEn = buildYearlySajuText({ chart, year: 2027, category: 'total', language: 'en', seed: report.seed })
  console.log('annual[en]', annualEn.slice(0, 240))
  const annualHi = buildYearlySajuText({ chart, year: 2027, category: 'total', language: 'hi', seed: report.seed })
  console.log('annual[hi]', annualHi.slice(0, 200))
}
