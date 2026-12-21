/**
 * 📅 길일 캘린더 17개국어 전수 검사.
 *  - 17개 언어가 ko와 정확히 같은 키 집합을 갖는지 (누락 0 · 추가 0)
 *  - 빈 값 0
 *  - 비한국어에 한국어(한글)가 섞여 있지 않은지
 *  - {placeholder} 집합이 언어별로 같은지 (시간 형식 키의 branchKr/branchHanja만 예외)
 *  - 컴포넌트·카테고리 탭이 쓰는 cal.* / category.*cal* 키가 모두 존재하는지
 *  - 컴포넌트에 네이티브 <select> 0건, 거짓 "길게 눌러 저장" 문구 0건
 *
 * 실행: node scripts/check-auspicious-calendar-i18n.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'lib', 'i18n', 'auspicious-calendar')
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'cal-i18n-'))

for (const f of fs.readdirSync(SRC_DIR).filter((n) => n.endsWith('.ts'))) {
  const src = fs.readFileSync(path.join(SRC_DIR, f), 'utf8')
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  })
  fs.writeFileSync(path.join(OUT, f.replace(/\.ts$/, '.js')), outputText)
}

const require = createRequire(import.meta.url)
const mod = require(path.join(OUT, 'index.js'))
const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']
const HANGUL = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/
const PLACEHOLDER = /\{[a-zA-Z0-9_]+\}/g

/** 한국어와 같아도 되는 토큰 키 (장식 영문·기호·#n 등) */
const SAME_AS_KO_OK = new Set([
  'cal.eyebrow',
  'category.badge.calendar',
  'cal.top.rank',
  'cal.gradeShort',
])
/** 플레이스홀더가 언어별로 달라도 되는 키 (ko는 사시 이름, 나머지는 한자 時) */
const PLACEHOLDER_DIFF_OK = new Set(['cal.detail.timeFormat', 'cal.detail.ganjiValue'])

let failed = false
const fail = (msg) => {
  console.error('FAIL', msg)
  failed = true
}

const all = await mod.loadAllAuspiciousCalendarMessages()
const ko = all.ko
const koKeys = Object.keys(ko).sort()
console.log('ko keys:', koKeys.length)

const ph = (s) => (s.match(PLACEHOLDER) || []).sort().join(',')

const registered = mod.AUSPICIOUS_CALENDAR_LANGUAGES
if (registered.length !== LANGS.length || LANGS.some((l) => !registered.includes(l))) {
  fail(`registered languages mismatch: ${registered.join(',')}`)
}

for (const lang of LANGS) {
  const pack = all[lang]
  if (!pack) {
    fail(`${lang} pack missing`)
    continue
  }
  const keys = Object.keys(pack)
  const missing = koKeys.filter((k) => !(k in pack))
  const extra = keys.filter((k) => !(k in ko))
  if (missing.length) fail(`${lang} missing ${missing.length}: ${missing.slice(0, 8).join(', ')}`)
  if (extra.length) fail(`${lang} extra ${extra.length}: ${extra.slice(0, 8).join(', ')}`)
  let empty = 0
  let hangul = 0
  const phMismatch = []
  const sameAsKo = []
  for (const k of koKeys) {
    const v = pack[k]
    if (typeof v !== 'string' || !v.trim()) {
      empty += 1
      continue
    }
    if (lang !== 'ko' && HANGUL.test(v)) hangul += 1
    if (!PLACEHOLDER_DIFF_OK.has(k) && ph(v) !== ph(ko[k])) phMismatch.push(k)
    if (lang !== 'ko' && v === ko[k] && !SAME_AS_KO_OK.has(k)) sameAsKo.push(k)
  }
  if (empty) fail(`${lang} empty values: ${empty}`)
  if (hangul) fail(`${lang} contains Hangul values: ${hangul}`)
  if (phMismatch.length) fail(`${lang} placeholder mismatch: ${phMismatch.slice(0, 8).join(', ')}`)
  if (sameAsKo.length) fail(`${lang} identical to ko: ${sameAsKo.slice(0, 8).join(', ')}`)
  console.log(
    `${lang}: keys=${keys.length} empty=${empty} hangul=${hangul} phMismatch=${phMismatch.length} sameAsKo=${sameAsKo.length}`,
  )
}

// ── 컴포넌트·카테고리 탭이 쓰는 키가 실제로 있는지 ──
const usageFiles = [
  'components/auspicious-calendar-section.tsx',
  'components/category-tabs.tsx',
]
const usedKeys = new Set()
for (const rel of usageFiles) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8')
  for (const m of src.matchAll(/\bt[f]?\(\s*['"]([a-zA-Z0-9_.-]+)['"]/g)) {
    const key = m[1]
    if (key.startsWith('cal.') || key.startsWith('category.') && key.includes('calendar')) usedKeys.add(key)
  }
  // 템플릿 리터럴 키: `cal.grade.${...}` · `cal.officer.${...}` 등은 접두사로 검사
}
const prefixChecks = [
  'cal.grade.', 'cal.purpose.', 'cal.officer.', 'cal.elem.', 'cal.personal.',
]
for (const p of prefixChecks) {
  if (!koKeys.some((k) => k.startsWith(p))) fail(`no key for prefix ${p}`)
}
const missingUsed = [...usedKeys].filter((k) => !(k in ko)).sort()
if (missingUsed.length) fail(`used keys missing in pack: ${missingUsed.join(', ')}`)
console.log('used literal keys checked:', usedKeys.size)

// 템플릿 리터럴로 조합되는 키가 ko에 다 있는지 (grade 4 · purpose 6 · officer 12 · elem 5 · personal 2)
for (const g of ['great', 'good', 'normal', 'caution']) if (!(`cal.grade.${g}` in ko)) fail(`missing grade key ${g}`)
for (const p of ['all', 'contract', 'move', 'business', 'wedding', 'travel']) if (!(`cal.purpose.${p}` in ko)) fail(`missing purpose key ${p}`)
for (let i = 0; i < 12; i += 1) if (!(`cal.officer.${i}` in ko)) fail(`missing officer key ${i}`)
for (const e of ['wood', 'fire', 'earth', 'metal', 'water']) if (!(`cal.elem.${e}` in ko)) fail(`missing elem key ${e}`)
for (const c of ['solar', 'lunar']) if (!(`cal.personal.${c}` in ko)) fail(`missing calendar key ${c}`)

// ── 날짜 상세 풍부한 풀이 키 (기운 풀이·근거·활용 팁·주의·시간대 가이드) ──
const PURPOSES = ['all', 'contract', 'move', 'business', 'wedding', 'travel']
const GRADES = ['great', 'good', 'normal', 'caution']
const FLOW_KINDS = ['stem_to_branch', 'branch_to_stem', 'same', 'stem_controls_branch', 'branch_controls_stem']
const WHY_CODES = [
  'officer_good', 'officer_bad', 'huangdao', 'heidao', 'cheoneul', 'son_none', 'yeokma',
  'flow_stem_to_branch', 'flow_branch_to_stem', 'flow_same', 'clash',
  'purpose_fit', 'purpose_weak', 'yongsin', 'heesin', 'missing', 'hap', 'samhap', 'stem_hap', 'same_stem',
  'gisin', 'gusin', 'chung', 'personal_good', 'personal_soft', 'personal_warn', 'calm',
]
const AVOID_FAMILIES = ['officer_bad', 'heidao', 'clash', 'purpose_weak', 'gisin', 'gusin', 'chung', 'default']
const RICH_KEYS = [
  'cal.detail.energyTitle', 'cal.detail.tipsTitle',
  ...GRADES.flatMap((g) => [`cal.energy.lead.${g}`, `cal.energy.verdict.${g}`]),
  ...FLOW_KINDS.map((k) => `cal.energy.flow.${k}`),
  'cal.energy.personal.on', 'cal.energy.personal.off',
  ...WHY_CODES.map((c) => `cal.why.${c}`),
  ...PURPOSES.flatMap((p) => [0, 1, 2].map((i) => `cal.tip.${p}.${i}`)),
  ...AVOID_FAMILIES.map((f) => `cal.avoidTip.${f}`),
  ...PURPOSES.map((p) => `cal.caution.${p}`),
  ...Array.from({ length: 12 }, (_, i) => `cal.hourGuide.${i}`),
]
for (const k of RICH_KEYS) {
  if (!(k in ko)) fail(`missing rich key: ${k}`)
}
console.log('rich keys checked:', RICH_KEYS.length)

// ── 컴포넌트 정적 규칙 ──
const comp = fs.readFileSync(path.join(ROOT, 'components/auspicious-calendar-section.tsx'), 'utf8')
if (/<select[\s>]/i.test(comp)) fail('native <select> found in calendar section')
if (comp.includes('길게 눌러')) fail('false "long press" wording found in calendar section')

if (failed) {
  console.error('\nI18N CHECK FAILED')
  process.exit(1)
}
console.log('\nI18N CHECK OK — 17 languages complete')
