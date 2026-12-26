/**
 * 🔮 AI 관상 (Face Reading) 17개국어 전수 검사.
 *  - 17개 언어가 모두 있고 ko와 정확히 같은 구조(키 집합)인지
 *  - 빈 문자열 0
 *  - 비한국어 언어에 한글(가-힣)이 섞여 있지 않은지
 *  - {placeholder} 집합이 언어별로 같은지
 *  - chips 배열 길이가 3인지
 *
 * 실행: node scripts/check-face-reading-i18n.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'lib', 'i18n', 'face-reading')
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-i18n-'))

for (const f of fs.readdirSync(SRC_DIR).filter((n) => n.endsWith('.ts'))) {
  const src = fs.readFileSync(path.join(SRC_DIR, f), 'utf8')
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  })
  // `@/lib/face-reading` 타입 import는 지워지지만 혹시 남으면 상대 경로로 바꾼다.
  fs.writeFileSync(
    path.join(OUT, f.replace(/\.ts$/, '.js')),
    outputText.replace(/require\("@\/[^"]+"\)/g, '({})'),
  )
}

const require = createRequire(import.meta.url)
const mod = require(path.join(OUT, 'index.js'))
const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']
const HANGUL = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/
const PLACEHOLDER = /\{[a-zA-Z0-9_]+\}/g

let failed = false
const fail = (msg) => {
  console.error('FAIL', msg)
  failed = true
}

const ko = mod.getFaceReadingCopy('ko')

/** 객체를 점(.) 경로로 평탄화 — 배열은 인덱스를 경로에 넣는다. */
function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (Array.isArray(v)) {
      v.forEach((item, i) => {
        if (item && typeof item === 'object') flatten(item, `${key}[${i}]`, out)
        else out[`${key}[${i}]`] = item
      })
    } else if (v && typeof v === 'object') {
      flatten(v, key, out)
    } else {
      out[key] = v
    }
  }
  return out
}

const koFlat = flatten(ko)
const koKeys = Object.keys(koFlat).sort()
console.log('ko strings:', koKeys.length)

const registered = mod.FACE_READING_LANGUAGES
if (registered.length !== LANGS.length || LANGS.some((l) => !registered.includes(l))) {
  fail(`registered languages mismatch: ${registered.join(',')}`)
}

const ph = (s) => (String(s).match(PLACEHOLDER) || []).sort().join(',')

for (const lang of LANGS) {
  const pack = flatten(mod.getFaceReadingCopy(lang))
  const keys = Object.keys(pack)
  const missing = koKeys.filter((k) => !(k in pack))
  const extra = keys.filter((k) => !(k in koFlat))
  if (missing.length) fail(`${lang} missing ${missing.length}: ${missing.slice(0, 8).join(', ')}`)
  if (extra.length) fail(`${lang} extra ${extra.length}: ${extra.slice(0, 8).join(', ')}`)

  let empty = 0
  let hangul = 0
  let phMismatch = []
  const hangulKeys = []
  for (const k of koKeys) {
    const v = pack[k]
    if (typeof v !== 'string' || !v.trim()) {
      empty += 1
      continue
    }
    if (lang !== 'ko' && HANGUL.test(v)) {
      hangul += 1
      hangulKeys.push(k)
    }
    if (ph(v) !== ph(koFlat[k])) phMismatch.push(k)
  }
  if (empty) fail(`${lang} empty values: ${empty}`)
  if (hangul) fail(`${lang} contains Hangul: ${hangulKeys.slice(0, 8).join(', ')}`)
  if (phMismatch.length) fail(`${lang} placeholder mismatch: ${phMismatch.slice(0, 8).join(', ')}`)

  // chips는 정확히 3개
  for (const st of Object.keys(pack).filter((k) => k.endsWith('.chips.length'))) {
    if (pack[st] !== 3) fail(`${lang} ${st} !== 3`)
  }

  console.log(
    `${lang}: strings=${keys.length} empty=${empty} hangul=${hangul} phMismatch=${phMismatch.length}`,
  )
}

fs.rmSync(OUT, { recursive: true, force: true })
process.exit(failed ? 1 : 0)
