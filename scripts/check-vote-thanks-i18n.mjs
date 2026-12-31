/**
 * 🎁 1/1 완성본 투표 결과 감사 팝업(B안 v2) 17개국어 전수 검사.
 *  - 17개 언어가 ko와 정확히 같은 키 집합 (누락 0 · 추가 0)
 *  - 빈 값 0
 *  - 비한국어에 한글 혼입 0
 *  - {placeholder} 집합 언어별 일치 ({palm}·{gwan}·{calendar}·{b})
 *  - 비한국어가 한국어와 같은 값 0 (날짜·pill 처럼 언어와 무관한 표기만 허용)
 *  - 컴포넌트가 쓰는 voteThanks.* 키가 모두 존재
 *  - 표수/명수(total·counts·N명·N표)를 문구에 넣지 않았는지(숫자+명/표 형태 0)
 *
 * 실행: node scripts/check-vote-thanks-i18n.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC = path.join(ROOT, 'lib', 'i18n', 'vote-thanks-i18n.ts')
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'vt-i18n-'))

const src = fs.readFileSync(SRC, 'utf8')
const { outputText } = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
})
const outFile = path.join(OUT, 'vote-thanks-i18n.js')
fs.writeFileSync(outFile, outputText)

const require = createRequire(import.meta.url)
const mod = require(outFile)
const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']
const HANGUL = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/
const PLACEHOLDER = /\{[a-zA-Z0-9_]+\}/g
/** 언어와 무관하게 같은 표기가 자연스러운 키 */
const SAME_AS_KO_OK = new Set(['voteThanks.pill', 'voteThanks.date'])
/** 사람 수·표 수를 쓰면 안 되는 문구 패턴 (숫자 뒤 명/표/people/votes…) */
const COUNT_EXPOSURE = /(\d[\d,]*\s*(명|표|people|persons|votes?|voters?)\b)|(\b\d[\d,]*\s*(명|표))/i

let failed = false
const fail = (msg) => {
  console.error('FAIL', msg)
  failed = true
}

const ko = mod.getVoteThanksMessages('ko')
const koKeys = Object.keys(ko).sort()
console.log('ko keys:', koKeys.length)

const ph = (s) => (s.match(PLACEHOLDER) || []).sort().join(',')

const registered = mod.VOTE_THANKS_LANGUAGES
if (registered.length !== LANGS.length || LANGS.some((l) => !registered.includes(l))) {
  fail(`registered languages mismatch: ${registered.join(',')}`)
}

for (const lang of LANGS) {
  const pack = mod.getVoteThanksMessages(lang)
  const keys = Object.keys(pack)
  const missing = koKeys.filter((k) => !(k in pack))
  const extra = keys.filter((k) => !(k in ko))
  if (missing.length) fail(`${lang} missing ${missing.length}: ${missing.slice(0, 8).join(', ')}`)
  if (extra.length) fail(`${lang} extra ${extra.length}: ${extra.slice(0, 8).join(', ')}`)
  let empty = 0
  let hangul = 0
  const phMismatch = []
  const sameAsKo = []
  const countExposure = []
  for (const k of koKeys) {
    const v = pack[k]
    if (typeof v !== 'string' || !v.trim()) {
      empty += 1
      continue
    }
    if (lang !== 'ko' && HANGUL.test(v)) hangul += 1
    if (lang !== 'ko' && ph(v) !== ph(ko[k])) phMismatch.push(k)
    if (lang !== 'ko' && v === ko[k] && !SAME_AS_KO_OK.has(k)) sameAsKo.push(k)
    if (COUNT_EXPOSURE.test(v)) countExposure.push(k)
  }
  if (empty) fail(`${lang} empty values: ${empty}`)
  if (hangul) fail(`${lang} contains Hangul values: ${hangul}`)
  if (phMismatch.length) fail(`${lang} placeholder mismatch: ${phMismatch.slice(0, 8).join(', ')}`)
  if (sameAsKo.length) fail(`${lang} identical to ko: ${sameAsKo.slice(0, 8).join(', ')}`)
  if (countExposure.length) fail(`${lang} count exposure: ${countExposure.join(', ')}`)
  console.log(`${lang}: keys=${keys.length} empty=${empty} hangul=${hangul} phMismatch=${phMismatch.length} sameAsKo=${sameAsKo.length}`)
}

// ── 동적 % 바인딩 자리 검증 ──
for (const lang of LANGS) {
  const pack = mod.getVoteThanksMessages(lang)
  if (!pack['voteThanks.body.2b']?.includes('{palm}')) fail(`${lang} body.2b missing {palm}`)
  if (!pack['voteThanks.body.3b']?.includes('{gwan}') || !pack['voteThanks.body.3b']?.includes('{calendar}')) {
    fail(`${lang} body.3b missing {gwan}/{calendar}`)
  }
  for (const k of ['voteThanks.body.1', 'voteThanks.body.2', 'voteThanks.body.3', 'voteThanks.body.5', 'voteThanks.fb.2']) {
    if (!pack[k]?.includes('{b}')) fail(`${lang} ${k} missing {b}`)
  }
}

// ── 컴포넌트가 쓰는 voteThanks.* 키가 실제로 있는지 ──
const compRel = 'components/vote-thanks-modal.tsx'
const compPath = path.join(ROOT, compRel)
const used = new Set()
if (fs.existsSync(compPath)) {
  const compSrc = fs.readFileSync(compPath, 'utf8')
  for (const m of compSrc.matchAll(/['"`](voteThanks\.[a-zA-Z0-9_.]+)['"`]/g)) used.add(m[1])
} else {
  fail(`missing component: ${compRel}`)
}
if (used.size === 0) fail('no voteThanks.* keys found in component — regex broken?')
for (const u of [...used].sort()) {
  if (!(u in ko)) fail(`used key missing in ko: ${u}`)
}
const unused = koKeys.filter((k) => !used.has(k))
if (unused.length) fail(`keys not referenced by component: ${unused.join(', ')}`)
console.log(`used keys checked: ${used.size}`)

if (failed) {
  console.error('RESULT: FAIL')
  process.exit(1)
}
console.log('RESULT: OK — 17 languages, 0 missing, 0 empty, 0 hangul, 0 placeholder mismatch')
