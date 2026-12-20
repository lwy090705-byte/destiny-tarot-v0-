/**
 * 별자리(Big 3) × 오행 (East × West) 17개국어 전수 검사.
 *  - 17개 언어가 ko와 정확히 같은 키 집합을 갖는지 (누락 0 · 추가 0)
 *  - 빈 값 0
 *  - 비한국어에 한국어(한글)가 섞여 있지 않은지
 *  - {placeholder} 집합이 언어별로 같은지
 *  - 컴포넌트·엔진이 쓰는 ew.* 키가 모두 존재하는지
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
const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']
const HANGUL = /[\uAD00-\uD7A3\u1100-\u11FF\u3130-\u318F]/
const PLACEHOLDER = /\{[a-zA-Z0-9_]+\}/g
/** 한국어와 같아도 되는 브랜드 토큰 키 */
const SAME_AS_KO_OK = new Set(['ew.big3'])

let failed = false
const fail = (msg) => { console.error('FAIL', msg); failed = true }

const ko = mod.getZodiacEastWestMessages('ko')
const koKeys = Object.keys(ko).sort()
console.log('ko keys:', koKeys.length)

const ph = (s) => (s.match(PLACEHOLDER) || []).sort().join(',')

const registered = mod.ZODIAC_EASTWEST_LANGUAGES
if (registered.length !== LANGS.length || LANGS.some((l) => !registered.includes(l))) {
  fail(`registered languages mismatch: ${registered.join(',')}`)
}

for (const lang of LANGS) {
  const pack = mod.getZodiacEastWestMessages(lang)
  const keys = Object.keys(pack)
  const missing = koKeys.filter((k) => !(k in pack))
  const extra = keys.filter((k) => !(k in ko))
  if (missing.length) fail(`${lang} missing ${missing.length}: ${missing.slice(0, 8).join(', ')}`)
  if (extra.length) fail(`${lang} extra ${extra.length}: ${extra.slice(0, 8).join(', ')}`)
  let empty = 0
  let hangul = 0
  let phMismatch = []
  let sameAsKo = []
  for (const k of koKeys) {
    const v = pack[k]
    if (typeof v !== 'string' || !v.trim()) { empty += 1; continue }
    if (lang !== 'ko' && HANGUL.test(v)) hangul += 1
    if (ph(v) !== ph(ko[k])) phMismatch.push(k)
    if (lang !== 'ko' && v === ko[k] && !SAME_AS_KO_OK.has(k)) sameAsKo.push(k)
  }
  if (empty) fail(`${lang} empty values: ${empty}`)
  if (hangul) fail(`${lang} contains Hangul values: ${hangul}`)
  if (phMismatch.length) fail(`${lang} placeholder mismatch: ${phMismatch.slice(0, 8).join(', ')}`)
  if (sameAsKo.length) fail(`${lang} identical to ko: ${sameAsKo.slice(0, 8).join(', ')}`)
  console.log(
    `${lang}: keys=${keys.length} empty=${empty} hangul=${hangul} phMismatch=${phMismatch.length} sameAsKo=${sameAsKo.length}`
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
const unusedDynamic = []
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
console.log('RESULT: OK — 17 languages, 0 missing, 0 empty, 0 placeholder mismatch')
