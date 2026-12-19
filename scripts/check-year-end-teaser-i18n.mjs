/**
 * 연말 3연타 업데이트 티저·투표 17개국어 전수 검사.
 *  - 17개 언어가 ko와 정확히 같은 키 집합 (누락 0 · 추가 0)
 *  - 빈 값 0
 *  - 비한국어에 한글 혼입 0
 *  - {placeholder} 집합 언어별 일치
 *  - 비한국어가 한국어와 같은 값(→ resolveTranslation 이 key로 떨어지는 원인) 0
 *  - 컴포넌트·라이브러리가 쓰는 teaser.* 키가 모두 존재
 *
 * 실행: node scripts/check-year-end-teaser-i18n.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'lib', 'i18n', 'year-end-teaser')
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'te-i18n-'))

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
/** 언어와 무관하게 같은 표기가 자연스러운 키 */
const SAME_AS_KO_OK = new Set(['teaser.dday', 'teaser.t2.date', 'teaser.t3.date'])

let failed = false
const fail = (msg) => {
  console.error('FAIL', msg)
  failed = true
}

const ko = mod.getYearEndTeaserMessages('ko')
const koKeys = Object.keys(ko).sort()
console.log('ko keys:', koKeys.length)

const ph = (s) => (s.match(PLACEHOLDER) || []).sort().join(',')

const registered = mod.YEAR_END_TEASER_LANGUAGES
if (registered.length !== LANGS.length || LANGS.some((l) => !registered.includes(l))) {
  fail(`registered languages mismatch: ${registered.join(',')}`)
}

for (const lang of LANGS) {
  const pack = mod.getYearEndTeaserMessages(lang)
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
    if (lang !== 'ko' && ph(v) !== ph(ko[k])) phMismatch.push(k)
    if (lang !== 'ko' && v === ko[k] && !SAME_AS_KO_OK.has(k)) sameAsKo.push(k)
  }
  if (empty) fail(`${lang} empty values: ${empty}`)
  if (hangul) fail(`${lang} contains Hangul values: ${hangul}`)
  if (phMismatch.length) fail(`${lang} placeholder mismatch: ${phMismatch.slice(0, 8).join(', ')}`)
  if (sameAsKo.length) fail(`${lang} identical to ko: ${sameAsKo.slice(0, 8).join(', ')}`)
  console.log(`${lang}: keys=${keys.length} empty=${empty} hangul=${hangul} phMismatch=${phMismatch.length} sameAsKo=${sameAsKo.length}`)
}

// ── 컴포넌트·라이브러리가 쓰는 teaser.* 키가 실제로 있는지 ──
const usageFiles = ['components/year-end-teaser.tsx', 'lib/year-end-vote.ts']
const used = new Set()
for (const rel of usageFiles) {
  const p = path.join(ROOT, rel)
  if (!fs.existsSync(p)) continue
  const src = fs.readFileSync(p, 'utf8')
  for (const m of src.matchAll(/['"`](teaser\.[a-zA-Z0-9_.]+)['"`]/g)) used.add(m[1])
}
if (used.size === 0) fail('no teaser.* keys found in component — regex broken?')
for (const u of [...used].sort()) {
  if (!(u in ko)) fail(`used key missing in ko: ${u}`)
}
const unused = koKeys.filter((k) => !used.has(k))
if (unused.length) console.log('note — keys not directly referenced (ok if dynamic):', unused.join(', '))
console.log(`used keys checked: ${used.size}`)

if (failed) {
  console.error('RESULT: FAIL')
  process.exit(1)
}
console.log('RESULT: OK — 17 languages, 0 missing, 0 empty, 0 hangul, 0 placeholder mismatch')
