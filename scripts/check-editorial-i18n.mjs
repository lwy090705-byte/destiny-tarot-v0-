// Verifies that every language pack of the Stage 2 editorial content is complete.
//
// Run with Node 22:
//   node --experimental-strip-types --no-warnings scripts/check-editorial-i18n.mjs
//
// Checks:
//  1. all supported languages are present for home / guide / tarot-guide
//  2. each language has the same object shape and array lengths as Korean
//  3. no string value is empty
//  4. no Korean (Hangul) text remains in a non-Korean pack
//  5. non-Korean packs are actually translated (values differ from Korean),
//     except language-neutral fields (href, icon, numeric symbols)

const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id']
const NEUTRAL_KEYS = new Set(['href', 'icon', 'numbers'])
const NEUTRAL_RE = /^[\s\d.,·–—-]*$/
// proper nouns that are written the same in every language
const NEUTRAL_VALUES = new Set(['MBTI'])

const packs = {}
for (const lang of LANGS) {
  const home = await import(`../lib/i18n/editorial/home/${lang}.ts`)
  const guide = await import(`../lib/i18n/editorial/guide/${lang}.ts`)
  const tarot = await import(`../lib/i18n/editorial/tarot/${lang}.ts`)
  packs[lang] = {
    home: Object.values(home)[0],
    guide: Object.values(guide)[0],
    tarot: Object.values(tarot)[0],
  }
}

const problems = []

function walk(koNode, node, path, lang) {
  if (Array.isArray(koNode)) {
    if (!Array.isArray(node)) {
      problems.push(`${lang} ${path}: expected array`)
      return
    }
    if (koNode.length !== node.length) {
      problems.push(`${lang} ${path}: array length ${node.length}, expected ${koNode.length}`)
      return
    }
    node.forEach((item, i) => walk(koNode[i], item, `${path}[${i}]`, lang))
    return
  }
  if (koNode && typeof koNode === 'object') {
    if (!node || typeof node !== 'object' || Array.isArray(node)) {
      problems.push(`${lang} ${path}: expected object`)
      return
    }
    const koKeys = Object.keys(koNode).sort()
    const keys = Object.keys(node).sort()
    if (koKeys.join() !== keys.join()) {
      problems.push(`${lang} ${path}: keys differ (${keys.join()} vs ${koKeys.join()})`)
      return
    }
    for (const key of koKeys) walk(koNode[key], node[key], `${path}.${key}`, lang)
    return
  }
  if (typeof koNode === 'string') {
    if (typeof node !== 'string' || node.trim() === '') {
      problems.push(`${lang} ${path}: empty or non-string`)
      return
    }
    const field = path.split('.').pop().replace(/\[\d+\]/g, '')
    if (lang !== 'ko' && /[\uAC00-\uD7A3]/.test(node)) {
      problems.push(`${lang} ${path}: contains Hangul -> ${node.slice(0, 60)}`)
    }
    if (
      lang !== 'ko' &&
      !NEUTRAL_KEYS.has(field) &&
      !NEUTRAL_RE.test(node) &&
      !NEUTRAL_VALUES.has(node) &&
      node === koNode
    ) {
      problems.push(`${lang} ${path}: identical to Korean -> ${node.slice(0, 60)}`)
    }
  }
  if (typeof koNode === 'number' && node !== koNode) {
    problems.push(`${lang} ${path}: number ${node}, expected ${koNode}`)
  }
}

for (const section of ['home', 'guide', 'tarot']) {
  for (const lang of LANGS.filter((l) => l !== 'ko')) {
    walk(packs.ko[section], packs[lang][section], section, lang)
  }
}

// Count strings per section for the report.
function count(obj) {
  if (typeof obj === 'string') return 1
  if (Array.isArray(obj)) return obj.reduce((n, v) => n + count(v), 0)
  if (obj && typeof obj === 'object') return Object.values(obj).reduce((n, v) => n + count(v), 0)
  return 0
}

for (const section of ['home', 'guide', 'tarot']) {
  const counts = LANGS.map((l) => `${l}:${count(packs[l][section])}`).join(' ')
  console.log(`${section.padEnd(6)} strings per language -> ${counts}`)
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):`)
  for (const p of problems) console.error(' - ' + p)
  process.exit(1)
}
console.log('\nOK: all supported languages x 3 sections are complete, non-empty and fully translated.')
