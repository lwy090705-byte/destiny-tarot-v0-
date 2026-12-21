/**
 * 별자리(Big 3) × 오행 (East × West) 17개국어 전수 검사 — 기본 문구 + 심화 리포트(rich).
 *  - 17개 언어가 ko와 정확히 같은 키 집합을 갖는지 (누락 0 · 추가 0)
 *  - 빈 값 0
 *  - 비한국어에 한국어(한글)가 섞여 있지 않은지
 *  - {placeholder} 집합이 언어별로 같은지 · 치환되지 않은 {…} 가 남지 않았는지
 *  - 컴포넌트·엔진이 쓰는 ew.* 키가 모두 존재하는지
 *  - 20조합 심화: 이야기 2~3문단 · 강점 3~4줄 · 재물/일/인연 각 2줄 · 주의 3줄 · 2027 조언 · 팁 3개
 *  - 궁합 9조합 심화: 이야기 2~3문단 · 연애/직업/재물 각 2줄 · 주의 3줄 · 2027 · 팁 3개
 *
 * 실행: node scripts/check-zodiac-eastwest-i18n.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'lib', 'i18n', 'zodiac-eastwest')
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'zw-i18n-'))

for (const f of fs.readdirSync(SRC_DIR).filter((n) => n.endsWith('.ts'))) {
  const src = fs.readFileSync(path.join(SRC_DIR, f), 'utf8')
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  })
  fs.writeFileSync(path.join(OUT, f.replace(/\.ts$/, '.js')), outputText)
}

const require = createRequire(import.meta.url)
const mod = require(path.join(OUT, 'index.js'))
const richMod = require(path.join(OUT, 'rich-all.js'))
const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']
const HANGUL = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/
const PLACEHOLDER = /\{[a-zA-Z0-9_]+\}/g
/** 한국어와 같아도 되는 브랜드 토큰 키 */
const SAME_AS_KO_OK = new Set(['ew.big3'])

const COMBO_SUFFIXES = [
  'short', 'read', 'strengths', 'wealth', 'career', 'love', 'caution', 'advice2027', 'tip1', 'tip2', 'tip3',
]
const COMPAT_SUFFIXES = ['story', 'love', 'career', 'wealth', 'caution', 'advice2027', 'tip1', 'tip2', 'tip3']
const COMPAT_IDS = ['growth', 'same', 'temper'].flatMap((e) =>
  ['harmony', 'flow', 'tension'].map((w) => `${e}.${w}`),
)

let failed = false
const fail = (msg) => { console.error('FAIL', msg); failed = true }

const merged = (lang) => ({
  ...mod.getZodiacEastWestMessages(lang),
  ...richMod.getZodiacEastWestRichAll(lang),
})

const ko = merged('ko')
const koKeys = Object.keys(ko).sort()
console.log('ko keys:', koKeys.length, '(base', Object.keys(mod.getZodiacEastWestMessages('ko')).length,
  '+ rich', Object.keys(richMod.getZodiacEastWestRichAll('ko')).length + ')')

const ph = (s) => (s.match(PLACEHOLDER) || []).sort().join(',')

const registered = mod.ZODIAC_EASTWEST_LANGUAGES
if (registered.length !== LANGS.length || LANGS.some((l) => !registered.includes(l))) {
  fail(`registered languages mismatch: ${registered.join(',')}`)
}

// ── 심화 키 구조 자체 검사 (ko 기준) ──
for (let i = 0; i < 20; i += 1) {
  for (const suf of COMBO_SUFFIXES) {
    if (!(`ew.combo.${i}.${suf}` in ko)) fail(`missing rich key: ew.combo.${i}.${suf}`)
  }
}
for (const cid of COMPAT_IDS) {
  for (const suf of COMPAT_SUFFIXES) {
    if (!(`ew.compat.rich.${cid}.${suf}` in ko)) fail(`missing rich key: ew.compat.rich.${cid}.${suf}`)
  }
}
const RICH_LABELS = [
  'storyLabel', 'strengthLabel', 'wealthLabel', 'careerLabel', 'loveLabel', 'cautionLabel',
  'yearLabel', 'tipsLabel', 'cStoryLabel', 'cLoveLabel', 'cCareerLabel', 'cWealthLabel',
  'cCautionLabel', 'cYearLabel', 'cTipsLabel',
]
for (const l of RICH_LABELS) if (!(`ew.rich.${l}` in ko)) fail(`missing rich label: ew.rich.${l}`)
const richKeyCount = Object.keys(richMod.getZodiacEastWestRichAll('ko')).length
if (richKeyCount !== 20 * COMBO_SUFFIXES.length + COMPAT_IDS.length * COMPAT_SUFFIXES.length + RICH_LABELS.length) {
  fail(`rich key count unexpected: ${richKeyCount}`)
}

// ── 줄·문단 구조 검사 ──
const lineCount = (s) => s.split('\n').filter((x) => x.trim()).length
const paraCount = (s) => s.split(/\n{2,}/).filter((x) => x.trim()).length

function checkRichStructure(lang, pack) {
  const tag = (k) => `[${lang}] ${k}`
  if (lang === 'ko' || lang === 'en') {
    for (let i = 0; i < 20; i += 1) {
      const read = pack[`ew.combo.${i}.read`] ?? ''
      if (paraCount(read) < 3) fail(`${tag(`ew.combo.${i}.read`)} paragraphs=${paraCount(read)} (need 3)`)
      if (read.length < (lang === 'ko' ? 180 : 260)) fail(`${tag(`ew.combo.${i}.read`)} len=${read.length} (too short for ${lang})`)
      const st = lineCount(pack[`ew.combo.${i}.strengths`] ?? '')
      if (st < 3 || st > 4) fail(`${tag(`ew.combo.${i}.strengths`)} lines=${st} (need 3..4)`)
      for (const f of ['wealth', 'career', 'love']) {
        const n = lineCount(pack[`ew.combo.${i}.${f}`] ?? '')
        if (n !== 2) fail(`${tag(`ew.combo.${i}.${f}`)} lines=${n} (need 2)`)
      }
      const cn = lineCount(pack[`ew.combo.${i}.caution`] ?? '')
      if (cn !== 3) fail(`${tag(`ew.combo.${i}.caution`)} lines=${cn} (need 3)`)
      if ((pack[`ew.combo.${i}.advice2027`] ?? '').length < 50) fail(`${tag(`ew.combo.${i}.advice2027`)} too short`)
    }
    for (const cid of COMPAT_IDS) {
      const k = `ew.compat.rich.${cid}`
      if (paraCount(pack[`${k}.story`] ?? '') < 3) fail(`${tag(`${k}.story`)} paragraphs=${paraCount(pack[`${k}.story`] ?? '')} (need 3)`)
      if ((pack[`${k}.story`] ?? '').length < (lang === 'ko' ? 200 : 260)) fail(`${tag(`${k}.story`)} len=${(pack[`${k}.story`] ?? '').length}`)
      for (const f of ['love', 'career', 'wealth']) {
        if (lineCount(pack[`${k}.${f}`] ?? '') !== 2) fail(`${tag(`${k}.${f}`)} lines=${lineCount(pack[`${k}.${f}`] ?? '')} (need 2)`)
      }
      if (lineCount(pack[`${k}.caution`] ?? '') !== 3) fail(`${tag(`${k}.caution`)} lines=${lineCount(pack[`${k}.caution`] ?? '')} (need 3)`)
      if ((pack[`${k}.advice2027`] ?? '').length < 60) fail(`${tag(`${k}.advice2027`)} too short`)
    }
    return
  }
  // 템플릿 15개 언어 — 구조는 같고 길이 하한만 언어 특성에 맞게 완화
  for (let i = 0; i < 20; i += 1) {
    const read = pack[`ew.combo.${i}.read`] ?? ''
    if (paraCount(read) < 3) fail(`${tag(`ew.combo.${i}.read`)} paragraphs=${paraCount(read)} (need 3)`)
    if (read.length < 100) fail(`${tag(`ew.combo.${i}.read`)} len=${read.length} (need >=100)`)
    const st = lineCount(pack[`ew.combo.${i}.strengths`] ?? '')
    if (st < 3 || st > 4) fail(`${tag(`ew.combo.${i}.strengths`)} lines=${st} (need 3..4)`)
    for (const f of ['wealth', 'career', 'love']) {
      if (lineCount(pack[`ew.combo.${i}.${f}`] ?? '') !== 2) fail(`${tag(`ew.combo.${i}.${f}`)} lines (need 2)`)
    }
    if (lineCount(pack[`ew.combo.${i}.caution`] ?? '') !== 3) fail(`${tag(`ew.combo.${i}.caution`)} lines (need 3)`)
    if ((pack[`ew.combo.${i}.advice2027`] ?? '').length < 30) fail(`${tag(`ew.combo.${i}.advice2027`)} too short`)
    for (const f of ['tip1', 'tip2', 'tip3']) {
      if (!(pack[`ew.combo.${i}.${f}`] ?? '').trim()) fail(`${tag(`ew.combo.${i}.${f}`)} empty`)
    }
  }
  for (const cid of COMPAT_IDS) {
    const k = `ew.compat.rich.${cid}`
    if (paraCount(pack[`${k}.story`] ?? '') < 2) fail(`${tag(`${k}.story`)} paragraphs (need >=2)`)
    for (const f of ['love', 'career', 'wealth']) {
      if (lineCount(pack[`${k}.${f}`] ?? '') !== 2) fail(`${tag(`${k}.${f}`)} lines (need 2)`)
    }
    if (lineCount(pack[`${k}.caution`] ?? '') !== 3) fail(`${tag(`${k}.caution`)} lines (need 3)`)
    if ((pack[`${k}.advice2027`] ?? '').length < 30) fail(`${tag(`${k}.advice2027`)} too short`)
    for (const f of ['tip1', 'tip2', 'tip3']) {
      if (!(pack[`${k}.${f}`] ?? '').trim()) fail(`${tag(`${k}.${f}`)} empty`)
    }
  }
}

for (const lang of LANGS) {
  const pack = merged(lang)
  const keys = Object.keys(pack)
  const missing = koKeys.filter((k) => !(k in pack))
  const extra = keys.filter((k) => !(k in ko))
  if (missing.length) fail(`${lang} missing ${missing.length}: ${missing.slice(0, 8).join(', ')}`)
  if (extra.length) fail(`${lang} extra ${extra.length}: ${extra.slice(0, 8).join(', ')}`)
  let empty = 0
  let hangul = 0
  let rawBraces = 0
  let phMismatch = []
  let sameAsKo = []
  for (const k of koKeys) {
    const v = pack[k]
    if (typeof v !== 'string' || !v.trim()) { empty += 1; continue }
    if (lang !== 'ko' && HANGUL.test(v)) hangul += 1
    if (ph(ko[k]) === '' && /\{[a-zA-Z0-9_]+\}/.test(v)) rawBraces += 1
    if (ph(v) !== ph(ko[k])) phMismatch.push(k)
    if (lang !== 'ko' && v === ko[k] && !SAME_AS_KO_OK.has(k)) sameAsKo.push(k)
  }
  if (empty) fail(`${lang} empty values: ${empty}`)
  if (hangul) fail(`${lang} contains Hangul values: ${hangul}`)
  if (rawBraces) fail(`${lang} has unreplaced {placeholder}: ${rawBraces}`)
  if (phMismatch.length) fail(`${lang} placeholder mismatch: ${phMismatch.slice(0, 8).join(', ')}`)
  if (sameAsKo.length) fail(`${lang} identical to ko: ${sameAsKo.slice(0, 8).join(', ')}`)
  checkRichStructure(lang, pack)
  console.log(
    `${lang}: keys=${keys.length} empty=${empty} hangul=${hangul} phMismatch=${phMismatch.length} sameAsKo=${sameAsKo.length}`,
  )
}

// ── 컴포넌트·엔진이 쓰는 ew.* 키가 실제로 있는지 ──
const usageFiles = [
  'components/zodiac-eastwest-section.tsx',
  'components/zodiac-eastwest-art.tsx',
  'lib/zodiac-eastwest.ts',
]
const used = new Set()
for (const rel of usageFiles) {
  const p = path.join(ROOT, rel)
  if (!fs.existsSync(p)) continue
  const src = fs.readFileSync(p, 'utf8')
  for (const m of src.matchAll(/['"`](ew\.[a-zA-Z0-9_.]+)['"`]/g)) used.add(m[1])
  // 동적 키 접두사: t(`ew.sign.${...}`) 같은 것은 접두사로 검사
  for (const m of src.matchAll(/['"`](ew\.[a-zA-Z0-9_.]+)\.\$\{/g)) used.add(`${m[1]}.*`)
}
for (const u of [...used].sort()) {
  if (u.endsWith('.*')) {
    const prefix = u.slice(0, -1)
    const any = koKeys.some((k) => k.startsWith(prefix))
    if (!any) fail(`used dynamic prefix has no keys: ${u}`)
    continue
  }
  if (!(u in ko)) fail(`used key missing in ko: ${u}`)
}
// 카테고리 카드 키(컴포넌트 밖)도 확인
for (const k of ['category.zodiac', 'category.desc.zodiac']) {
  if (!(k in ko)) fail(`missing category key: ${k}`)
}
// 12궁·12지·20조합·4계절 키 전수 존재 확인
for (let i = 0; i < 12; i += 1) {
  if (!(`ew.sign.${i}` in ko)) fail(`missing ew.sign.${i}`)
  if (!(`ew.animal.${i}` in ko)) fail(`missing ew.animal.${i}`)
}
for (let i = 0; i < 20; i += 1) {
  if (!(`ew.combo.${i}.name` in ko)) fail(`missing ew.combo.${i}.name`)
  if (!(`ew.combo.${i}.read` in ko)) fail(`missing ew.combo.${i}.read`)
}

console.log(`used keys checked: ${used.size}`)
if (failed) {
  console.error('RESULT: FAIL')
  process.exit(1)
}
console.log('RESULT: OK — 17 languages, 0 missing, 0 empty, 0 placeholder mismatch, rich 20 combos + 9 compat')
