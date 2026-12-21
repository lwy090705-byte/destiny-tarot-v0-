// 2027 맞춤 행운 부적 — 17개국어 전수 검사
// Run: node --experimental-strip-types --no-warnings scripts/check-talisman-i18n.mjs
//
// 검사 항목
//  1) 17개 언어가 모두 존재
//  2) 모든 언어의 키 집합이 ko와 정확히 일치 (누락/추가 0)
//  3) 빈 값 0
//  4) ko를 제외한 언어에 한글(음절/자모) 혼입 0
//  5) {placeholder} 집합이 ko와 일치 (플레이스홀더 불일치 0)
//  6) 번역이 ko와 동일한 값은 언어 중립 키(배지) 외 0
//  7) 값이 키 문자열 그대로인 경우 0

const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']
const NEUTRAL_KEYS = new Set(['talisman.entryBadge', 'talisman.specialBadge', 'talisman.wishPattern'])
const PLACEHOLDER_RE = /\{[a-zA-Z0-9_]+\}/g
const HANGUL_RE = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/

const packs = {}
for (const lang of LANGS) {
  const mod = await import(`../lib/i18n/talisman/${lang}.ts`)
  const exported = mod[`talisman${lang[0].toUpperCase()}${lang.slice(1)}`]
  if (!exported) {
    console.error(`FAIL: ${lang}.ts does not export talisman${lang[0].toUpperCase()}${lang.slice(1)}`)
    process.exit(1)
  }
  packs[lang] = exported
}

const errors = []
const ko = packs.ko
const koKeys = Object.keys(ko).sort()

if (!ko || koKeys.length === 0) {
  console.error('FAIL: ko pack is empty')
  process.exit(1)
}

for (const lang of LANGS) {
  const pack = packs[lang]
  if (!pack) {
    errors.push(`[${lang}] missing language pack`)
    continue
  }
  const keys = Object.keys(pack).sort()
  const missing = koKeys.filter((k) => !(k in pack))
  const extra = keys.filter((k) => !(k in ko))
  if (missing.length) errors.push(`[${lang}] missing keys: ${missing.join(', ')}`)
  if (extra.length) errors.push(`[${lang}] extra keys: ${extra.join(', ')}`)

  for (const key of koKeys) {
    const value = pack[key]
    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`[${lang}] ${key}: empty value`)
      continue
    }
    if (value === key) errors.push(`[${lang}] ${key}: value equals key`)

    if (lang !== 'ko' && HANGUL_RE.test(value)) {
      errors.push(`[${lang}] ${key}: contains Hangul -> ${JSON.stringify(value)}`)
    }

    const koPh = (ko[key].match(PLACEHOLDER_RE) ?? []).slice().sort().join(',')
    const valPh = (value.match(PLACEHOLDER_RE) ?? []).slice().sort().join(',')
    if (koPh !== valPh) {
      errors.push(`[${lang}] ${key}: placeholder mismatch (ko=${koPh || '-'} / ${lang}=${valPh || '-'})`)
    }

    if (lang !== 'ko' && !NEUTRAL_KEYS.has(key) && value === ko[key]) {
      errors.push(`[${lang}] ${key}: same as Korean -> ${JSON.stringify(value)}`)
    }
  }
}

if (errors.length > 0) {
  console.error(`TALISMAN I18N FAIL — ${errors.length} error(s)`)
  for (const e of errors) console.error(' -', e)
  process.exit(1)
}

console.log(`TALISMAN I18N PASS — ${LANGS.length} languages, ${koKeys.length} keys each, 0 errors`)
