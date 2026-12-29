/**
 * ✨ Pi 앱 쇼케이스 17개국어 전수 검사.
 *  - 17개 언어가 ko와 정확히 같은 키 집합 (누락 0 · 추가 0)
 *  - 빈 값 0 · 플레이스홀더(TODO/placeholder) 0
 *  - 비한국어에 한글 혼입 0
 *  - {placeholder} 집합 언어별 일치
 *  - 비한국어가 한국어와 같은 값 0 (언어 무관 표기만 허용)
 *  - 쇼케이스 컴포넌트가 쓰는 piApps.* 키가 모두 존재
 *
 * 실행: node scripts/check-pi-apps-i18n.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC = path.join(ROOT, 'lib', 'i18n', 'pi-apps-i18n.ts')
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'pia-i18n-'))

const src = fs.readFileSync(SRC, 'utf8')
const { outputText } = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
})
const outFile = path.join(OUT, 'pi-apps-i18n.js')
fs.writeFileSync(outFile, outputText)

const require = createRequire(import.meta.url)
const mod = require(outFile)
const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']
const HANGUL = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/
const PLACEHOLDER_RE = /\{[a-zA-Z0-9_]+\}/g
/** 언어와 무관하게 같은 표기가 자연스러운 키 */
const SAME_AS_KO_OK = new Set(['piApps.mainnet', 'piApps.selfBadge', 'piApps.fieldUrlPh'])
// piApps.fieldUrlPh 는 예시 URL(https://myapp1234.pinet.com)이라 모든 언어가 같다.
/** 플레이스홀더/미번역 의심 패턴 */
const TODO_RE = /\b(TODO|FIXME|placeholder|lorem ipsum|translation)\b/i
/** 모든 언어에 반드시 있어야 하는 자리표시자 키 */
const EXPECTED_PLACEHOLDERS = {
  'piApps.listPageLabel': ['{n}'],
  'piApps.pageAria': ['{n}'],
  'piApps.referCount': ['{n}'],
  'piApps.reportSubject': ['{name}', '{url}'],
}

let failed = false
const fail = (msg) => {
  console.error('FAIL', msg)
  failed = true
}

const ko = mod.getPiAppsMessages('ko')
const koKeys = Object.keys(ko).sort()
console.log('ko keys:', koKeys.length)

const ph = (s) => (s.match(PLACEHOLDER_RE) || []).sort().join(',')

const registered = mod.PI_APPS_LANGUAGES
if (registered.length !== LANGS.length || LANGS.some((l) => !registered.includes(l))) {
  fail(`registered languages mismatch: ${registered.join(',')}`)
}

for (const lang of LANGS) {
  const pack = mod.getPiAppsMessages(lang)
  const keys = Object.keys(pack).sort()
  const missing = koKeys.filter((k) => !(k in pack))
  const extra = keys.filter((k) => !(k in ko))
  if (missing.length) fail(`${lang}: missing keys ${missing.join(', ')}`)
  if (extra.length) fail(`${lang}: extra keys ${extra.join(', ')}`)

  for (const key of koKeys) {
    const val = pack[key]
    if (typeof val !== 'string' || val.trim() === '') {
      fail(`${lang}: empty value for ${key}`)
      continue
    }
    if (TODO_RE.test(val)) fail(`${lang}: placeholder-ish value for ${key}: ${val}`)
    if (lang !== 'ko' && HANGUL.test(val)) fail(`${lang}: Hangul leaked in ${key}: ${val}`)
    if (lang !== 'ko' && !SAME_AS_KO_OK.has(key) && val === ko[key]) {
      fail(`${lang}: same as Korean for ${key}: ${val}`)
    }
    const expectPh = EXPECTED_PLACEHOLDERS[key]
    if (expectPh) {
      for (const p of expectPh) {
        if (!val.includes(p)) fail(`${lang}: ${key} missing placeholder ${p}`)
      }
    }
    const a = ph(val).split(',').filter(Boolean).sort().join(',')
    const b = ph(ko[key]).split(',').filter(Boolean).sort().join(',')
    if (a !== b) fail(`${lang}: placeholder mismatch in ${key}: [${a}] vs ko [${b}]`)
  }
}

// 컴포넌트가 쓰는 piApps.* 키가 모두 있는지
const usedKeys = new Set()
const scanDirs = ['app/pi-apps', 'components/pi-apps', 'components/bottom-nav.tsx', 'app/user-profile/page.tsx']
const collect = (p) => {
  const st = fs.statSync(p)
  if (st.isDirectory()) {
    for (const f of fs.readdirSync(p)) collect(path.join(p, f))
    return
  }
  if (!/\.(tsx?|mjs)$/.test(p)) return
  const text = fs.readFileSync(p, 'utf8')
  for (const m of text.matchAll(/['"](piApps\.[A-Za-z0-9_.]+)['"]/g)) usedKeys.add(m[1])
}
for (const d of scanDirs) {
  const full = path.join(ROOT, d)
  if (fs.existsSync(full)) collect(full)
}
const missingUsed = [...usedKeys].filter((k) => !(k in ko))
if (missingUsed.length) fail(`component keys missing in i18n: ${missingUsed.join(', ')}`)
console.log('component keys used:', usedKeys.size)

if (failed) {
  console.error('\nFAILED')
  process.exit(1)
}
console.log('\nOK — 17 languages × %d keys verified', koKeys.length)
