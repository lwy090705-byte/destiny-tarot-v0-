/**
 * 전생 리포트 (Past Life Archive) 17개국어 전수 검사.
 *  - 17개 언어가 ko와 정확히 같은 키 집합을 갖는지 (누락 0 · 추가 0)
 *  - 빈 값 0
 *  - 비한국어에 한국어(한글)가 섞여 있지 않은지
 *  - {placeholder} 집합이 언어별로 같은지
 *  - 컴포넌트·엔진이 쓰는 pl.* 키가 모두 존재하는지
 *  - 24종 × 16필드(기존 9 + 풍부한 풀이 7) 전수 존재
 *  - 풍부한 풀이 템플릿·생성 템플릿 키 전수 존재
 *
 * 실행: node scripts/check-past-life-i18n.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'lib', 'i18n', 'past-life')
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-i18n-'))

for (const f of fs.readdirSync(SRC_DIR).filter((n) => n.endsWith('.ts'))) {
  const src = fs.readFileSync(path.join(SRC_DIR, f), 'utf8')
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  })
  fs.writeFileSync(path.join(OUT, f.replace(/\.ts$/, '.js')), outputText)
}

const require = createRequire(import.meta.url)
const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']
const HANGUL = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/
const PLACEHOLDER = /{[a-zA-Z0-9_]+}/g

let failed = false
const fail = (msg) => {
  console.error('FAIL', msg)
  failed = true
}

const indexMod = require(path.join(OUT, 'index.js'))
const packs = await indexMod.loadAllPastLifeMessages()

const ko = packs.ko
const koKeys = Object.keys(ko).sort()
console.log('ko keys:', koKeys.length)

const ph = (s) => (s.match(PLACEHOLDER) || []).sort().join(',')

for (const lang of LANGS) {
  const pack = packs[lang]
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
    if (ph(v) !== ph(ko[k])) phMismatch.push(k)
    if (lang !== 'ko' && v === ko[k]) sameAsKo.push(k)
  }
  if (empty) fail(`${lang} empty values: ${empty}`)
  if (hangul) fail(`${lang} contains Hangul values: ${hangul}`)
  if (phMismatch.length) fail(`${lang} placeholder mismatch: ${phMismatch.slice(0, 8).join(', ')}`)
  if (sameAsKo.length) fail(`${lang} identical to ko: ${sameAsKo.slice(0, 8).join(', ')}`)
  console.log(`${lang}: keys=${keys.length} empty=${empty} hangul=${hangul} phMismatch=${phMismatch.length} sameAsKo=${sameAsKo.length}`)
}

// ── 컴포넌트·엔진이 쓰는 키가 실제로 있는지 ──
const usageFiles = [
  'components/past-life-section.tsx',
  'components/past-life-emblem.tsx',
  'components/category-tabs.tsx',
  'components/home-client.tsx',
  'lib/past-life.ts',
]
const used = new Set()
for (const rel of usageFiles) {
  const p = path.join(ROOT, rel)
  if (!fs.existsSync(p)) continue
  const src = fs.readFileSync(p, 'utf8')
  for (const m of src.matchAll(/['"`](pl\.[a-zA-Z0-9_.]+)['"`]/g)) used.add(m[1])
  for (const m of src.matchAll(/['"`](pl\.[a-zA-Z0-9_.]+)\.\$\{/g)) used.add(`${m[1]}.*`)
  for (const m of src.matchAll(/`(pl\.[a-zA-Z0-9_.]+)\.\$\{/g)) used.add(`${m[1]}.*`)
}
const dynamicPrefixes = []
for (const u of [...used].sort()) {
  if (u.endsWith('.*')) {
    const prefix = u.slice(0, -1)
    if (!koKeys.some((k) => k.startsWith(prefix))) fail(`used dynamic prefix has no keys: ${u}`)
    dynamicPrefixes.push(prefix)
    continue
  }
  if (!(u in ko)) fail(`used key missing in ko: ${u}`)
}
console.log('used keys checked:', used.size, '· dynamic prefixes:', dynamicPrefixes.length)

// 카테고리 키
for (const k of ['category.pastlife', 'category.desc.pastlife']) {
  if (!(k in ko)) fail(`missing category key: ${k}`)
}

// 24종 × 16필드 전수 존재 확인
const FIELDS = [
  'title', 'pastJob', 'tagline', 'story.0', 'story.1', 'story.2', 'advice.0', 'advice.1', 'easy',
  'scene', 'strength', 'work', 'money', 'bond', 'shadow', 'tip',
]
for (let i = 1; i <= 24; i += 1) {
  const id = `PL${String(i).padStart(2, '0')}`
  for (const f of FIELDS) {
    if (!(`pl.type.${id}.${f}` in ko)) fail(`missing pl.type.${id}.${f}`)
  }
}
// 24종 제목이 언어별로 모두 고유한지
for (const lang of LANGS) {
  const titles = new Set(Array.from({ length: 24 }, (_, i) => packs[lang][`pl.type.PL${String(i + 1).padStart(2, '0')}.title`]))
  if (titles.size !== 24) fail(`${lang} titles not unique: ${titles.size}/24`)
}

// 풍부한 풀이 템플릿 키 전수
const STATS = ['intuition', 'wealth', 'charisma', 'bond']
const TEMPLATE_KEYS = [
  'pl.section.traits', 'pl.section.flow', 'pl.section.shadow', 'pl.section.tips',
  'pl.flow.work', 'pl.flow.money', 'pl.flow.bond',
  'pl.trait.summary',
  ...[0, 1, 2, 3].map((i) => `pl.story.bridge.${i}`),
  ...[0, 1, 2, 3].map((i) => `pl.story.legacy.${i}`),
  ...STATS.flatMap((s) => [0, 1].map((v) => `pl.trait.dominant.${s}.${v}`)),
  ...STATS.map((s) => `pl.trait.second.${s}`),
  ...['work', 'money', 'bond'].flatMap((d) => ['high', 'mid', 'low'].map((l) => `pl.flow.${d}.level.${l}`)),
  ...STATS.map((s) => `pl.shadow.low.${s}`),
  ...[0, 1, 2].map((i) => `pl.shadow.fix.${i}`),
  ...STATS.flatMap((s) => [0, 1].map((v) => `pl.tip.stat.${s}.${v}`)),
  ...[0, 1, 2].map((i) => `pl.gen.scene.${i}`),
  ...[0, 1].map((i) => `pl.gen.strength.${i}`),
  ...[0, 1].map((i) => `pl.gen.work.${i}`),
  ...[0, 1].map((i) => `pl.gen.money.${i}`),
  ...[0, 1].map((i) => `pl.gen.bond.${i}`),
  ...[0, 1].map((i) => `pl.gen.shadow.${i}`),
  ...[0, 1].map((i) => `pl.gen.tip.${i}`),
]
for (const k of TEMPLATE_KEYS) {
  if (!(k in ko)) fail(`missing template key: ${k}`)
}

// 유형별 풍부한 문장이 24종 모두 고유한지(언어별 7필드)
for (const lang of LANGS) {
  for (const f of ['scene', 'strength', 'work', 'money', 'bond', 'shadow', 'tip']) {
    const vals = Array.from({ length: 24 }, (_, i) => packs[lang][`pl.type.PL${String(i + 1).padStart(2, '0')}.${f}`])
    const uniq = new Set(vals).size
    if (uniq !== 24) fail(`${lang} ${f} not unique across types: ${uniq}/24`)
  }
}

if (failed) {
  console.error('RESULT: FAIL')
  process.exit(1)
}
console.log('RESULT: OK — 17 languages, 0 missing, 0 empty, 0 placeholder mismatch, 0 Hangul leak')
