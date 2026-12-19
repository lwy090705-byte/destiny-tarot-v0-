/**
 * 타로 심화 업그레이드(스프레드 · 고민 입력 · 정/역방향) 17개국어 검사 스크립트.
 *
 * 검사 항목
 *  1. 새 UI 문구 31키가 17개국어 모두에 있는지(키 누락 · 불필요 키 0)
 *  2. 빈 값 · 키 문자열이 그대로 노출되는 값 · 비한국어 문구의 한글 혼입 0
 *  3. 같은 문구의 `{placeholder}` 자리표시자가 모든 언어에서 일치하는지
 *  4. 리딩 문장 풀(lib/tarot-upgrade-content.ts) 17개국어 구조 · 자리표시자 · 한글 혼입 검사
 *  5. tarot-advanced.ts 의 i18n 키 상수와 tarot-section.tsx 의 t('...') 리터럴 키가
 *     한국어 사전에 모두 존재하는지
 *  6. 78장 한국어 정/역방향 카드 데이터가 모두 채워져 있는지
 *
 * 실행: node scripts/check-tarot-deep-i18n.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ts = require('typescript')

const ROOT = process.cwd()
const ALL_LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']
const NEW_LANGS = ['tl', 'tr', 'ar', 'bn', 'ru']
const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/
const KEY_LIKE = /^[a-z]+(\.[a-zA-Z0-9]+)+$/

const moduleCache = new Map()
function loadTs(file) {
  const abs = path.resolve(ROOT, file)
  if (moduleCache.has(abs)) return moduleCache.get(abs)
  const src = fs.readFileSync(abs, 'utf8')
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: abs,
  })
  const mod = { exports: {} }
  const dir = path.dirname(abs)
  const req = (spec) => {
    if (!spec.startsWith('.')) throw new Error(`unexpected import "${spec}" in ${file}`)
    const base = path.resolve(dir, spec)
    const candidates = [base + '.ts', base + '.tsx', path.join(base, 'index.ts')]
    const target = candidates.find((c) => fs.existsSync(c))
    if (!target) throw new Error(`cannot resolve "${spec}" from ${file}`)
    return loadTs(path.relative(ROOT, target))
  }
  const wrapper = vm.runInThisContext(
    `(function (exports, require, module) {${outputText}\n})`,
    { filename: abs }
  )
  moduleCache.set(abs, mod.exports)
  wrapper(mod.exports, req, mod)
  return mod.exports
}

const errors = []
const fail = (msg) => errors.push(msg)

function placeholders(text) {
  return [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',')
}
function assertPlaceholders(label, base, value) {
  const a = placeholders(base)
  const b = placeholders(value)
  if (a !== b) fail(`${label}: placeholder mismatch ko={${a}} lang={${b}}`)
}

// ── 1) 새 UI 문구 17개국어 ──────────────────────────────────────────
const upgradeI18n = loadTs('lib/i18n/tarot-deep-upgrade-i18n.ts')
const packs12 = upgradeI18n.TAROT_UPGRADE_I18N_PACKS
const extraByLang = {}
for (const lang of NEW_LANGS) {
  const extra = loadTs(`lib/i18n/packs/${lang}-extra.ts`)
  const exportName = Object.keys(extra)[0]
  const messages = extra[exportName]
  if (!messages || typeof messages !== 'object') {
    fail(`packs/${lang}-extra.ts: message object not found`)
    continue
  }
  extraByLang[lang] = messages
}

const koUiKeys = Object.keys(packs12.ko).sort()
const upgradeKeySet = new Set(koUiKeys)
const uiByLang = {}
for (const lang of ALL_LANGS) {
  const fromModule = packs12[lang] ?? {}
  const fromExtra = extraByLang[lang]
  if (NEW_LANGS.includes(lang)) {
    // 새 5개 언어는 언어팩(extra)에서 업그레이드 키 31개만 뽑아 합친다.
    const picked = {}
    for (const key of koUiKeys) {
      if (fromExtra && key in fromExtra) picked[key] = fromExtra[key]
    }
    uiByLang[lang] = { ...fromModule, ...picked }
    const keysInExtra = fromExtra ? Object.keys(fromExtra).filter((k) => upgradeKeySet.has(k) || k === 'tarot.concern.title') : []
    if (keysInExtra.length < koUiKeys.length) {
      fail(`${lang}-extra.ts: upgrade UI keys missing in language pack (${keysInExtra.length}/${koUiKeys.length})`)
    }
  } else {
    uiByLang[lang] = { ...fromModule }
  }
}

console.log(`[ui] ko keys: ${koUiKeys.length}`)
if (koUiKeys.length !== 31) fail(`expected 31 upgrade UI keys, got ${koUiKeys.length}`)

for (const lang of ALL_LANGS) {
  const dict = uiByLang[lang]
  const keys = Object.keys(dict)
  for (const key of koUiKeys) {
    if (!(key in dict)) {
      fail(`[ui:${lang}] missing key ${key}`)
      continue
    }
    const value = dict[key]
    if (typeof value !== 'string' || !value.trim()) {
      fail(`[ui:${lang}] empty value for ${key}`)
      continue
    }
    if (value === key || KEY_LIKE.test(value.trim())) fail(`[ui:${lang}] raw key leaked as value: ${key} => ${value}`)
    if (lang !== 'ko' && HANGUL.test(value)) fail(`[ui:${lang}] Hangul in non-ko value: ${key} => ${value}`)
    assertPlaceholders(`[ui:${lang}] ${key}`, uiByLang.ko[key], value)
  }
  const extraKeys = keys.filter((k) => !koUiKeys.includes(k))
  if (extraKeys.length) fail(`[ui:${lang}] unexpected keys: ${extraKeys.join(', ')}`)
  if (lang === 'ko') continue
  // 한 줄 문구가 너무 길어 모바일에서 넘치지 않도록 상한(참고용 경고 아님 — 검사만 기록)
  console.log(`[ui] ${lang}: ${keys.length} keys OK`)
}

// ── 2) 리딩 문장 풀 17개국어 ────────────────────────────────────────
const contentMod = loadTs('lib/tarot-upgrade-content.ts')
const CONTENTS = contentMod.TAROT_UPGRADE_CONTENT
const POSITIONS = ['card', 'past', 'present', 'future', 'current', 'hidden', 'advice', 'influence', 'outcome']
const TOPICS = ['love', 'work', 'money', 'today']

function checkStringArray(lang, name, koArr, arr) {
  if (!Array.isArray(arr) || !arr.length) {
    fail(`[content:${lang}] ${name}: empty`)
    return
  }
  if (koArr && arr.length !== koArr.length) {
    fail(`[content:${lang}] ${name}: expected ${koArr.length} entries, got ${arr.length}`)
  }
  arr.forEach((value, i) => {
    if (typeof value !== 'string' || !value.trim()) fail(`[content:${lang}] ${name}[${i}] empty`)
    if (lang !== 'ko' && HANGUL.test(value)) fail(`[content:${lang}] ${name}[${i}] Hangul: ${value.slice(0, 40)}`)
    if (koArr?.[i] !== undefined) assertPlaceholders(`[content:${lang}] ${name}[${i}]`, koArr[i], value)
  })
}

const koContent = CONTENTS.ko
console.log('[content] languages:', Object.keys(CONTENTS).length)
if (Object.keys(CONTENTS).length !== ALL_LANGS.length) fail(`content languages: ${Object.keys(CONTENTS).length}`)

for (const lang of ALL_LANGS) {
  const c = CONTENTS[lang]
  if (!c) {
    fail(`[content:${lang}] missing`)
    continue
  }
  for (const field of ['reversedCore', 'reversedAdvice', 'reversedCaution', 'fiveSynthesis']) {
    checkStringArray(lang, field, koContent[field], c[field])
  }
  checkStringArray(lang, 'fiveFlow', [koContent.fiveFlow], [c.fiveFlow])
  for (const kind of POSITIONS) {
    const koStr = koContent.position[kind]
    const value = c.position?.[kind]
    if (typeof value !== 'string' || !value.trim()) fail(`[content:${lang}] position.${kind} empty`)
    else {
      if (lang !== 'ko' && HANGUL.test(value)) fail(`[content:${lang}] position.${kind} Hangul`)
      assertPlaceholders(`[content:${lang}] position.${kind}`, koStr, value)
    }
  }
  for (const topic of TOPICS) {
    for (const orient of ['upright', 'reversed']) {
      const koStr = koContent.topicLens[topic][orient]
      const value = c.topicLens?.[topic]?.[orient]
      if (typeof value !== 'string' || !value.trim()) fail(`[content:${lang}] topicLens.${topic}.${orient} empty`)
      else {
        if (lang !== 'ko' && HANGUL.test(value)) fail(`[content:${lang}] topicLens.${topic}.${orient} Hangul`)
        assertPlaceholders(`[content:${lang}] topicLens.${topic}.${orient}`, koStr, value)
      }
    }
    const advice = c.topicAdvice?.[topic]
    if (typeof advice !== 'string' || !advice.trim()) fail(`[content:${lang}] topicAdvice.${topic} empty`)
    else if (lang !== 'ko' && HANGUL.test(advice)) fail(`[content:${lang}] topicAdvice.${topic} Hangul`)
    assertPlaceholders(`[content:${lang}] topicAdvice.${topic}`, koContent.topicAdvice[topic], advice)
  }
  if (!Array.isArray(c.reversedKeywords) || c.reversedKeywords.length !== koContent.reversedKeywords.length) {
    fail(`[content:${lang}] reversedKeywords must have ${koContent.reversedKeywords.length} sets`)
  } else {
    c.reversedKeywords.forEach((set, i) => {
      if (!Array.isArray(set) || set.length !== 3) fail(`[content:${lang}] reversedKeywords[${i}] must have 3 words`)
      else
        set.forEach((word) => {
          if (typeof word !== 'string' || !word.trim()) fail(`[content:${lang}] reversedKeywords[${i}] empty word`)
          else if (lang !== 'ko' && HANGUL.test(word)) fail(`[content:${lang}] reversedKeywords[${i}] Hangul`)
        })
    })
  }
  console.log(`[content] ${lang}: OK`)
}

// ── 3) i18n 키 상수 + 컴포넌트 리터럴 t('...') ─────────────────────
const advanced = loadTs('lib/tarot-advanced.ts')
const advancedKeys = new Set()
for (const meta of Object.values(advanced.SPREAD_META)) {
  advancedKeys.add(meta.nameKey)
  advancedKeys.add(meta.descKey)
}
for (const preset of advanced.CONCERN_PRESETS) {
  advancedKeys.add(preset.chipKey)
  advancedKeys.add(preset.textKey)
}
for (const keys of Object.values(advanced.SPREAD_POSITION_LABEL_KEYS)) keys.forEach((k) => advancedKeys.add(k))
Object.values(advanced.CONCERN_TOPIC_LABEL_KEYS).forEach((k) => advancedKeys.add(k))

const sectionSrc = fs.readFileSync(path.join(ROOT, 'components/tarot-section.tsx'), 'utf8')
const literalKeys = new Set()
for (const m of sectionSrc.matchAll(/\bt\(\s*'([^']+)'\s*\)/g)) literalKeys.add(m[1])

const deepI18n = loadTs('lib/i18n/deep-reading-i18n.ts')
const periodI18n = loadTs('lib/i18n/tarot-period-i18n.ts')
const koDeep = deepI18n.getDeepReadingMessages('ko')
const koPeriod = periodI18n.getTarotPeriodMessages('ko')
const baseKoText = fs.readFileSync(path.join(ROOT, 'lib/i18n.ts'), 'utf8')
const baseKoKeys = new Set([...baseKoText.matchAll(/'([a-zA-Z][\w.]*)':/g)].map((m) => m[1]))

for (const key of [...advancedKeys, ...literalKeys]) {
  const inUpgrade = key in uiByLang.ko
  const inOther = inUpgrade || key in koDeep || key in koPeriod || baseKoKeys.has(key)
  if (!inOther) fail(`[usage] t() key not found in Korean dictionary: ${key}`)
  if (inUpgrade) {
    for (const lang of ALL_LANGS) {
      if (!(key in uiByLang[lang])) fail(`[usage:${lang}] upgrade key missing: ${key}`)
    }
  }
}
console.log(`[usage] literal t() keys: ${literalKeys.size}, advanced key constants: ${advancedKeys.size}`)

// ── 4) 78장 한국어 카드 데이터 ─────────────────────────────────────
const koCards = loadTs('lib/tarot-card-meanings-ko.ts').TAROT_CARD_MEANINGS_KO
const cardIds = Object.keys(koCards)
if (cardIds.length !== 78) fail(`[ko-cards] expected 78, got ${cardIds.length}`)
for (const id of cardIds) {
  const c = koCards[id]
  if (!c.up?.length || !c.rev?.length || !c.upright?.trim() || !c.reversed?.trim()) {
    fail(`[ko-cards] card ${id} incomplete`)
  }
}
console.log(`[ko-cards] 78 cards OK (sample id 0 rev: ${koCards[0].rev.join(', ')})`)

if (errors.length) {
  console.error(`\n✗ ${errors.length} error(s):`)
  for (const e of errors.slice(0, 80)) console.error(' - ' + e)
  if (errors.length > 80) console.error(` ... and ${errors.length - 80} more`)
  process.exit(1)
}
console.log('\n✓ tarot deep upgrade i18n check passed: 17 languages, 31 UI keys, content pools, usage keys, 78 cards.')
