/**
 * 전생 리포트 엔진 검증 — lib/past-life.ts (실제 저장소 코드) 를 그대로 불러 검사한다.
 *  · 고정 검수 벡터 10건 (1973-11-23 → PL13 황궁의 비밀 기록관 포함)
 *  · 같은 생일 2회 호출 동일 결과(결정론)
 *  · 1950~2015 전체 24,106일: 24종 전부 출현 · 선언 희귀도와 최대 오차 ≤ 0.25%p
 *  · 잘못된 코드 무시 · 초대 링크에 생년월일 없음(ref·pl만)
 *
 * 실행: node scripts/check-past-life-engine.mjs
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import ts from 'typescript'

const ROOT = process.cwd()
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-engine-'))
for (const rel of ['lib/saju-engine.ts', 'lib/past-life.ts', 'lib/past-life-data.ko-en.json']) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8')
  const dest = path.join(OUT, path.basename(rel))
  if (rel.endsWith('.json')) {
    fs.writeFileSync(dest, src)
  } else {
    const { outputText } = ts.transpileModule(src, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, resolveJsonModule: true, esModuleInterop: true },
    })
    fs.writeFileSync(dest.replace(/\.ts$/, '.js'), outputText)
  }
}
const require = createRequire(import.meta.url)
const pl = require(path.join(OUT, 'past-life.js'))

let failed = false
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
  if (!ok) failed = true
}

const VECTORS = [
  [1973, 11, 23, 'PL13', 499, '계해'],
  [1950, 1, 1, 'PL03', 101, '병신'],
  [1950, 2, 4, 'PL22', 694, '경오'],
  [1950, 12, 31, 'PL06', 264, '경자'],
  [2015, 12, 31, 'PL23', 708, '신사'],
  [2000, 1, 1, 'PL06', 269, '무오'],
  [2000, 2, 29, 'PL05', 202, '정사'],
  [1990, 6, 15, 'PL06', 246, '신해'],
  [1988, 7, 7, 'PL20', 671, '계해'],
  [2015, 2, 4, 'PL10', 418, '신해'],
]
const STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계']
const BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해']
for (const [y, m, d, id, hash, kr] of VECTORS) {
  const r = pl.computePastLife(y, m, d)
  const pillar = `${STEMS[r.stemIndex]}${BRANCHES[r.branchIndex]}`
  check(
    `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} → ${id} hash=${hash} (${kr})`,
    r.type.id === id && r.hash === hash && pillar === kr,
    `got ${r.type.id} hash=${r.hash} ${pillar}`,
  )
}

// 결정론
let mismatch = 0
for (const [y, m, d] of VECTORS) {
  const a = pl.computePastLife(y, m, d)
  const b = pl.computePastLife(y, m, d)
  if (a.type.id !== b.type.id || a.hash !== b.hash) mismatch += 1
}
check('결정론: 같은 생일 2회 동일 결과', mismatch === 0, `mismatch=${mismatch}`)

// 1973-11-23 상세
const r73 = pl.computePastLife(1973, 11, 23)
check(
  '1973-11-23 = PL13 황궁의 비밀 기록관 (4.2%)',
  r73.type.id === 'PL13' && r73.type.ko.title === '황궁의 비밀 기록관' && r73.type.rarity === 4.2,
  `${r73.type.id} ${r73.type.ko.title} ${r73.type.rarity}%`,
)

// 24,106일 전수
const start = Date.UTC(1950, 0, 1)
const end = Date.UTC(2015, 11, 31)
const counts = new Map(pl.PAST_LIFE_TYPES.map((t) => [t.id, 0]))
let total = 0
for (let u = start; u <= end; u += 86400000) {
  const dt = new Date(u)
  const r = pl.computePastLife(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate())
  counts.set(r.type.id, counts.get(r.type.id) + 1)
  total += 1
}
let maxDiff = 0
for (const t of pl.PAST_LIFE_TYPES) {
  const emp = (counts.get(t.id) / total) * 100
  maxDiff = Math.max(maxDiff, Math.abs(emp - t.rarity))
}
check('전수 24,106일 · 24종 전부 출현', total === 24106 && [...counts.values()].every((c) => c > 0), `total=${total} min=${Math.min(...counts.values())}`)
check('경험 분포 vs 선언 희귀도 최대 오차 ≤ 0.25%p', maxDiff <= 0.25, `max|diff|=${maxDiff.toFixed(3)}%p`)

// 가중치 합·희귀도 합·유효성
const wSum = pl.PAST_LIFE_TYPES.reduce((s, t) => s + t.weight, 0)
const rSum = pl.PAST_LIFE_TYPES.reduce((s, t) => s + t.rarity, 0)
check('가중치 합 720 · 희귀도 합 100.0%', wSum === 720 && Math.abs(rSum - 100) < 0.01, `w=${wSum} r=${rSum.toFixed(2)}`)
check('음력 입력도 계산된다(음력 1973-10-29 → 양력 1973-11-23과 동일)', (() => {
  // 1973-11-23 양력의 음력 = 1973-10-29 (엔진 lunarToSolar 왕복으로 확인)
  const lunar = pl.computePastLife(1973, 10, 29, true)
  return lunar.solar.year === 1973 && lunar.solar.month === 11 && lunar.solar.day === 23 && lunar.type.id === 'PL13'
})(), JSON.stringify(pl.computePastLife(1973, 10, 29, true).solar))
check('isValidPastLifeCode', pl.isValidPastLifeCode('PL01') && pl.isValidPastLifeCode('pl24') && !pl.isValidPastLifeCode('PL25') && !pl.isValidPastLifeCode('XX01'))
check('isValidPastLifeDate', pl.isValidPastLifeDate(1973, 11, 23) && !pl.isValidPastLifeDate(1973, 2, 29) && !pl.isValidPastLifeDate(2026, 13, 1))
check('getPastLifeTypeById — 코드만으로 조회', pl.getPastLifeTypeById('PL13')?.ko.title === '황궁의 비밀 기록관' && pl.getPastLifeTypeById('PL99') === null)
const url = pl.buildPastLifeInviteUrl('ABC234', 'PL13')
check('초대 링크 = ref·pl만 (생년월일 없음)', url.includes('ref=ABC234') && url.includes('pl=PL13') && !/\d{4}-\d{2}-\d{2}/.test(url) && url.split('?')[1].split('&').length === 2, url)
const urlNoRef = pl.buildPastLifeInviteUrl(undefined, 'PL13')
check('추천인 없으면 pl만', urlNoRef.includes('pl=PL13') && !urlNoRef.includes('ref='), urlNoRef)

// 궁합 55~99
const h1 = pl.pastLifeHarmony(pl.PAST_LIFE_TYPES[12], pl.PAST_LIFE_TYPES[12])
const h2 = pl.pastLifeHarmony(pl.PAST_LIFE_TYPES[0], pl.PAST_LIFE_TYPES[23])
check('궁합 지수 55~99 (같은 유형 99)', h1 === 99 && h2 >= 55 && h2 <= 99, `same=${h1} diff=${h2}`)

console.log(failed ? '\nRESULT: FAIL' : '\nRESULT: OK — 엔진 검증 전부 통과')
process.exit(failed ? 1 : 0)
