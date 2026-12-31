/**
 * ✋ 선택형 손금 풀이 17개국어 전수 검사.
 *  - 17개 언어가 ko와 정확히 같은 키 집합을 갖는지 (누락 0 · 추가 0)
 *  - 빈 값 0
 *  - 비한국어에 한국어(한글)가 섞여 있지 않은지
 *  - {placeholder} 집합이 언어별로 같은지
 *  - 컴포넌트·엔진이 쓰는 palm.* 키와 선택지 12종 × 8키가 모두 존재하는지
 *  - 64개(4×4×4) 조합이 모두 다른 유형명·지수를 내는지
 *
 * 실행: node scripts/check-palm-reading-i18n.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'lib', 'i18n', 'palm-reading')
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'palm-i18n-'))

const transpile = (src, outName) => {
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  })
  fs.writeFileSync(path.join(OUT, outName), outputText)
}

for (const f of fs.readdirSync(SRC_DIR).filter((n) => n.endsWith('.ts'))) {
  transpile(fs.readFileSync(path.join(SRC_DIR, f), 'utf8'), f.replace(/\.ts$/, '.js'))
}
transpile(fs.readFileSync(path.join(ROOT, 'lib', 'palm-reading.ts'), 'utf8'), 'palm-reading.js')

const require = createRequire(import.meta.url)
const mod = require(path.join(OUT, 'index.js'))
const engine = require(path.join(OUT, 'palm-reading.js'))

const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']
const HANGUL = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/
const PLACEHOLDER = /\{[a-zA-Z0-9_]+\}/g
/** 한국어와 같아도 되는 키(숫자 자리표시자만 있는 키) */
// 포인트 가격 표시('30P')는 모든 언어가 같은 숫자+P 표기를 쓴다.
const SAME_AS_KO_OK = new Set(['palm.stepNum', 'palm.free', 'palm.photo.privacy3'])
const OPTION_IDS = [
  'life-deep', 'life-fine', 'life-short', 'life-double',
  'heart-curve', 'heart-straight', 'heart-short', 'heart-wave',
  'head-straight', 'head-curve', 'head-short', 'head-forked',
]
const STATS = ['wealth', 'love', 'health', 'drive']

let failed = false
const fail = (msg) => { console.error('FAIL', msg); failed = true }

const ko = mod.getPalmReadingMessages('ko')
const koKeys = Object.keys(ko).sort()
console.log('ko keys:', koKeys.length)

const ph = (s) => (s.match(PLACEHOLDER) || []).sort().join(',')

const registered = mod.PALM_READING_LANGUAGES
if (registered.length !== LANGS.length || LANGS.some((l) => !registered.includes(l))) {
  fail(`registered languages mismatch: ${registered.join(',')}`)
}

for (const lang of LANGS) {
  const pack = mod.getPalmReadingMessages(lang)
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
    if (typeof v !== 'string' || !v.trim()) { empty += 1; continue }
    if (lang !== 'ko' && HANGUL.test(v)) hangul += 1
    if (ph(v) !== ph(ko[k])) phMismatch.push(k)
    if (lang !== 'ko' && v === ko[k] && !SAME_AS_KO_OK.has(k)) sameAsKo.push(k)
  }
  if (empty) fail(`${lang} empty values: ${empty}`)
  if (hangul) fail(`${lang} contains Hangul values: ${hangul}`)
  if (phMismatch.length) fail(`${lang} placeholder mismatch: ${phMismatch.slice(0, 8).join(', ')}`)
  if (sameAsKo.length) fail(`${lang} identical to ko: ${sameAsKo.slice(0, 8).join(', ')}`)
  console.log(`${lang}: keys=${keys.length} empty=${empty} hangul=${hangul} phMismatch=${phMismatch.length} sameAsKo=${sameAsKo.length}`)
}

// ── 선택지 12종 × 8키 + 통계/태그라인/마무리 키 존재 확인 ──
for (const id of OPTION_IDS) {
  for (const suf of ['name', 'desc']) if (!(`palm.opt.${id}.${suf}` in ko)) fail(`missing palm.opt.${id}.${suf}`)
  for (const pre of ['arch', 'kw', 'read', 'strength', 'caution', 'tip']) {
    if (!(`palm.${pre}.${id}` in ko)) fail(`missing palm.${pre}.${id}`)
  }
}
for (const s of STATS) {
  if (!(`palm.stat.${s}` in ko)) fail(`missing palm.stat.${s}`)
  if (!(`palm.closing.${s}` in ko)) fail(`missing palm.closing.${s}`)
  if (!(`palm.tagline.${s}` in ko)) fail(`missing palm.tagline.${s}`)
}
for (const k of ['category.palm', 'category.desc.palm', 'palm.type.template']) {
  if (!(k in ko)) fail(`missing ${k}`)
}

// ── PR #22 심화 리포트(선별 상세 · 항목별 운세 · 손형 심화 · 일 성향/팁 3가지 · 카메라 모달) 키 존재 확인 ──
const RICH_KEYS = [
  'palm.detail.title', 'palm.detail.sub', 'palm.detail.kwLabel',
  'palm.statread.sub', 'palm.tier.high', 'palm.tier.mid', 'palm.tier.grow',
  'palm.detail.photo.title', 'palm.detail.photo.sub',
  'palm.work.title', 'palm.work.sub', 'palm.habit.title',
  'palm.tips3.title', 'palm.tips3.sub',
]
for (const id of OPTION_IDS) {
  RICH_KEYS.push(`palm.detail.${id}`, `palm.kw2.${id}`, `palm.role.${id}`)
}
for (const s of STATS) {
  for (const t of ['high', 'mid', 'grow']) RICH_KEYS.push(`palm.statread.${s}.${t}`)
  RICH_KEYS.push(`palm.workstyle.${s}`, `palm.habit.${s}`)
  for (const n of [1, 2, 3]) RICH_KEYS.push(`palm.tips3.${s}.t${n}`)
}
for (const h of ['fire', 'earth', 'air', 'water']) RICH_KEYS.push(`palm.detail.hand.${h}`)
for (const t of ['ring', 'bal', 'index']) RICH_KEYS.push(`palm.photo.ratioTier.${t}`, `palm.photo.ratioDeep.${t}`)
for (const t of ['close', 'mid', 'wide']) RICH_KEYS.push(`palm.photo.thumbDeep.${t}`)
for (const k of ['title', 'subtitle', 'shutter', 'switchCam', 'album', 'starting', 'privacy', 'errDeniedTitle', 'errDeniedBody', 'errNoDeviceTitle', 'errNoDeviceBody', 'errBusyTitle', 'errBusyBody', 'errUnsupportedTitle', 'errUnsupportedBody', 'nativeCam', 'close', 'retry', 'handLeft', 'handRight']) {
  RICH_KEYS.push(`palm.camera.${k}`)
}
// 왼손/오른손 가이드 선택 → 결과 배지
for (const k of ['left', 'right']) RICH_KEYS.push(`palm.hand.${k}`)
// 0원 흑백 자동 보정(보정 전/후) · 4대선 참고 그림 카드 · 촬영 안내(신내린 AI v24.1 이식)
for (const k of [
  'palm.photo.viewOrig', 'palm.photo.viewAfter', 'palm.photo.enhancedBadge', 'palm.photo.enhancedNote',
  'palm.guideRef.title', 'palm.guideRef.open', 'palm.guideRef.close', 'palm.guideRef.alt',
  'palm.guideRef.sub1', 'palm.guideRef.sub2', 'palm.guideRef.legendHeart', 'palm.guideRef.legendHead',
  'palm.guideRef.legendLife', 'palm.guideRef.legendFate',
]) RICH_KEYS.push(k)
for (const k of RICH_KEYS) if (!(k in ko)) fail(`missing rich key ${k}`)
console.log('rich keys checked:', RICH_KEYS.length)

// ── 점수 구간(높음/보통/성장형) · 2D:4D 구간 경계 확인 ──
if (engine.getPalmStatTier(78) !== 'high' || engine.getPalmStatTier(77) !== 'mid' || engine.getPalmStatTier(68) !== 'mid' || engine.getPalmStatTier(67) !== 'grow') {
  fail('stat tier boundary mismatch')
}
if (engine.getPalmRatioTier(0.96) !== 'ring' || engine.getPalmRatioTier(0.97) !== 'bal' || engine.getPalmRatioTier(1.01) !== 'bal' || engine.getPalmRatioTier(1.02) !== 'index') {
  fail('ratio tier boundary mismatch')
}

// ── 컴포넌트가 쓰는 palm.* 키가 실제로 있는지 ──
const compPath = path.join(ROOT, 'components', 'palm-reading-section.tsx')
if (fs.existsSync(compPath)) {
  const src = fs.readFileSync(compPath, 'utf8')
  const used = new Set()
  for (const m of src.matchAll(/['"`](palm\.[a-zA-Z0-9_.-]+)['"`]/g)) used.add(m[1])
  for (const m of src.matchAll(/['"`](palm\.[a-zA-Z0-9_.]+)\.\$\{/g)) used.add(`${m[1]}.*`)
  for (const u of [...used].sort()) {
    if (u.endsWith('.*')) {
      const prefix = u.slice(0, -1)
      if (!koKeys.some((k) => k.startsWith(prefix))) fail(`used dynamic prefix has no keys: ${u}`)
      continue
    }
    if (!(u in ko)) fail(`used key missing in ko: ${u}`)
  }
  console.log('component used keys checked:', used.size)
}

// ── 64조합(4×4×4) 유일성 검사 ──
const fillVars = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`))
const lines = engine.PALM_OPTIONS_BY_LINE
const allTypes = new Set()
const allStats = new Set()
let combos = 0
for (const l of lines.life) {
  for (const h of lines.heart) {
    for (const c of lines.head) {
      const res = engine.computePalmResult({ life: l.id, heart: h.id, head: c.id })
      combos += 1
      for (const s of STATS) {
        if (!(res.stats[s] >= 0 && res.stats[s] <= 100)) fail(`stat out of range ${l.id}/${h.id}/${c.id}: ${s}=${res.stats[s]}`)
      }
      allStats.add(STATS.map((s) => res.stats[s]).join('|'))
      for (const lang of LANGS) {
        const pack = mod.getPalmReadingMessages(lang)
        const name = fillVars(pack['palm.type.template'], {
          life: pack[`palm.arch.${l.id}`],
          heart: pack[`palm.arch.${h.id}`],
          head: pack[`palm.arch.${c.id}`],
        })
        if (!name || name.includes('{')) fail(`empty type name ${lang} ${l.id}/${h.id}/${c.id}`)
        if (lang === 'ko') allTypes.add(name)
      }
    }
  }
}
if (combos !== 64) fail(`combos=${combos}, expected 64`)
if (allTypes.size !== 64) fail(`unique ko type names=${allTypes.size}, expected 64`)
if (allStats.size !== 64) fail(`unique stat tuples=${allStats.size}, expected 64`)
console.log(`combos=${combos} uniqueTypes(ko)=${allTypes.size} uniqueStatTuples=${allStats.size}`)

if (failed) {
  console.error('RESULT: FAIL')
  process.exit(1)
}
console.log('RESULT: OK — 17 languages, 0 missing, 0 empty, 0 placeholder mismatch, 64 unique combos')
