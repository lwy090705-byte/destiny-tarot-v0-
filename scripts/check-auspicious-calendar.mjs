/**
 * 📅 길일 캘린더 엔진 검증 — lib/auspicious-calendar.ts(실제 저장소 코드)를 그대로 불러 검사.
 *  · 일진(60갑자) 벡터: 1973-11-23 癸亥, 2000-01-01 戊午, 2026-12-24 壬申
 *  · 건제십이신: 월건과 일지가 같으면 建日(0)
 *  · 등급·점수 범위, 손 없는 날(음력 9·10·19·20·29·30), 결정론(같은 입력 → 같은 결과)
 *  · 월간 달력 42칸 · TOP 3 정렬 · 내 생년월일(일간·용신·희신·기신·구신·부족 오행)
 *  · 음력 입력이 같은 양력과 같은 결과를 내는지
 *  · 잘못된 날짜 거부
 *
 * 실행: node scripts/check-auspicious-calendar.mjs
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import ts from 'typescript'

const ROOT = process.cwd()
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'cal-engine-'))
for (const rel of ['lib/saju-engine.ts', 'lib/auspicious-calendar.ts']) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8')
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  })
  fs.writeFileSync(path.join(OUT, path.basename(rel).replace(/\.ts$/, '.js')), outputText)
}
const require = createRequire(import.meta.url)
const cal = require(path.join(OUT, 'auspicious-calendar.js'))

let failed = false
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
  if (!ok) failed = true
}

// ── 1) 일진 벡터 ──
const VECTORS = [
  [1973, 11, 23, '癸亥', '계해'],
  [2000, 1, 1, '戊午', '무오'],
  [2026, 12, 24, '壬申', '임신'],
]
for (const [y, m, d, hanja, kr] of VECTORS) {
  const info = cal.getDayInfo(y, m, d, 'all', null)
  check(
    `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} 일진 ${hanja}(${kr})`,
    info.ganjiHanja === hanja && info.ganjiKorean === kr,
    `got ${info.ganjiHanja}(${info.ganjiKorean})`,
  )
}

// ── 2) 건제십이신 — 월건과 일지가 같은 날은 建日(0) ──
const dec3 = cal.getDayInfo(2026, 12, 3, 'all', null) // 亥月(monthBranch=11) · 辛亥日 → 建
check('2026-12-03 (亥月 辛亥日) 건제십이신 = 建(0)', dec3.monthBranchIndex === 11 && dec3.branchIndex === 11 && dec3.officerIndex === 0, `officer=${dec3.officerIndex}`)
const dec4 = cal.getDayInfo(2026, 12, 4, 'all', null)
check('2026-12-04 다음 날은 除(1)', dec4.officerIndex === 1, `officer=${dec4.officerIndex}`)

// ── 3) 손 없는 날 (음력 9·10·19·20·29·30) ──
const nov23 = cal.getDayInfo(1973, 11, 23, 'all', null)
check('1973-11-23 음력 29일 → 손 없는 날', nov23.lunarDay === 29 && nov23.isSonNone === true, `lunarDay=${nov23.lunarDay}`)
let sonChecked = 0
let sonBad = 0
for (let d = 1; d <= 31; d += 1) {
  const info = cal.getDayInfo(2026, 12, d, 'move', null)
  if (info.lunarDay != null) {
    sonChecked += 1
    const expected = [9, 10, 19, 20, 29, 30].includes(info.lunarDay)
    if (expected !== info.isSonNone) sonBad += 1
  }
}
check('2026-12 손 없는 날 판정 = 음력 9·10·19·20·29·30', sonChecked > 20 && sonBad === 0, `checked=${sonChecked} bad=${sonBad}`)

// ── 4) 등급·점수 범위·결정론 ──
const g1 = cal.getDayInfo(2026, 12, 14, 'contract', null)
const g2 = cal.getDayInfo(2026, 12, 14, 'contract', null)
check('결정론(같은 입력 → 같은 결과)', JSON.stringify(g1) === JSON.stringify(g2))
const isGrade = (info) => {
  const s = info.score
  if (s >= 86) return info.grade === 'great'
  if (s >= 72) return info.grade === 'good'
  if (s >= 58) return info.grade === 'normal'
  return info.grade === 'caution'
}
let rangeBad = 0
let gradeBad = 0
let totalDays = 0
for (const purpose of cal.CALENDAR_PURPOSES) {
  for (let m = 1; m <= 12; m += 1) {
    const cells = cal.buildMonthCells(2027, m, purpose, null).filter((c) => c.inMonth)
    for (const c of cells) {
      totalDays += 1
      const i = c.info
      if (i.score < 5 || i.score > 100) rangeBad += 1
      if (!isGrade(i)) gradeBad += 1
      if (i.bestHours.length !== 2) gradeBad += 1
    }
  }
}
check('2027년 12개월 × 6목적 점수 5~100·등급 경계·추천 시간 2개', rangeBad === 0 && gradeBad === 0, `days=${totalDays} rangeBad=${rangeBad} gradeBad=${gradeBad}`)

// ── 5) 월간 달력 42칸 · TOP 3 ──
const cells = cal.buildMonthCells(2026, 12, 'all', null)
check('buildMonthCells = 42칸(일요일 시작)', cells.length === 42 && cells[0].dayOfWeek === 0)
check('2026-12 월내 날짜 31일', cells.filter((c) => c.inMonth).length === 31)
const top = cal.getTopDays(2026, 12, 'business', null, 3)
const topSorted = top.length === 3 && top.every((d, i) => i === 0 || top[i - 1].score >= d.score)
check('getTopDays(business) 상위 3개 내림차순', topSorted, top.map((d) => `${d.day}일 ${d.score} ${d.grade}`).join(' / '))

// ── 6) 내 생년월일(선택) ──
const p = cal.computeCalendarPersonal({ year: 1973, month: 11, day: 23, calendarType: 'solar' })
check(
  '1973-11-23 사주 — 일간 癸(水) · 용신 木 · 희신 火 · 기신 金 · 구신 水 · 부족 木火金 · 일지 亥',
  Boolean(p) &&
    p.dayMasterStemHanja === '癸' &&
    p.dayMasterElement === 'water' &&
    p.yongsin === 'wood' &&
    p.heesin === 'fire' &&
    p.gisin === 'metal' &&
    p.gusin === 'water' &&
    p.dayBranchIndex === 11 &&
    ['wood', 'fire', 'metal'].every((e) => p.missingElements.includes(e)),
  p ? `${p.dayMasterStemKr}${p.dayMasterStemHanja} ${p.dayMasterElement} yong=${p.yongsin} hee=${p.heesin} gi=${p.gisin} gu=${p.gusin} miss=${p.missingElements.join(',')}` : 'null',
)
const withP = cal.getDayInfo(2026, 12, 7, 'all', p)
const general7 = cal.getDayInfo(2026, 12, 7, 'all', null)
check('맞춤 점수는 일반 점수와 다르며 personalApplied=true', withP.personalApplied && withP.score !== general7.score, `general=${general7.score} personal=${withP.score}`)
check('맞춤 이유에 용신/희신/부족 오행 요소가 반영', withP.reasons.some((r) => ['yongsin', 'heesin', 'missing'].includes(r.code)), withP.reasons.map((r) => r.code).join(','))

// 음력 1973-10-29 = 양력 1973-11-23
const l = cal.computeCalendarPersonal({ year: 1973, month: 10, day: 29, calendarType: 'lunar' })
check(
  '음력 1973-10-29 → 양력 1973-11-23과 같은 사주',
  Boolean(l) && l.solar.year === 1973 && l.solar.month === 11 && l.solar.day === 23 && l.yongsin === p.yongsin && l.dayMasterStemHanja === p.dayMasterStemHanja,
  l ? JSON.stringify(l.solar) : 'null',
)
check('잘못된 양력(2026-02-30) 거부', cal.computeCalendarPersonal({ year: 2026, month: 2, day: 30, calendarType: 'solar' }) === null)
check('잘못된 음력(2026-13-01) 거부', cal.computeCalendarPersonal({ year: 2026, month: 13, day: 1, calendarType: 'lunar' }) === null)

// ── 7) 목적별 TOP 3가 서로 달라진다 ──
const tops = cal.CALENDAR_PURPOSES.map((purpose) => cal.getTopDays(2026, 12, purpose, null, 3).map((d) => d.ymd).join(','))
check('목적별 TOP 3 조합이 목적마다 다양함', new Set(tops).size >= 4, `${new Set(tops).size}/6 unique`)

if (failed) {
  console.error('\nCALENDAR ENGINE CHECK FAILED')
  process.exit(1)
}
console.log('\nCALENDAR ENGINE CHECK OK')
