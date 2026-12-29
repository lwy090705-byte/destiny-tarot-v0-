// Play 판 홈 상단 「출석 +20P」 미니 칩 — 17개국어 전수 검사
// Run: node scripts/check-attendance-chip-i18n.mjs
//
// 검사 항목
//  1) Play 전용 문구 팩 17개 언어(playstore-i18n.ts 12 + playstore-i18n-new-langs.ts 5)가 모두 존재
//  2) 모든 언어에 'home.attendanceChip' 값이 비어 있지 않다
//  3) ko는 '출석 +20P', 그 밖의 언어에는 한글(음절/자모) 혼입 0
//  4) 값이 키 문자열 그대로인 경우 0
//  5) aria-label/title 에 재사용하는 'attendance.checkButton' 이 koTranslations 와
//     나머지 16개 언어 팩에 모두 존재한다
//  6) ko 외 16개 언어는 보상 숫자만 남기고 단어가 없는 플레이스홀더 금지
//     (예: '+20P' / '20P' / '+20P!' → 실패, 'Check in +20P' → 통과).
//     '+20P' 토큰을 떼어낸 나머지에 유니코드 글자가 하나 이상 있어야 한다.
import fs from 'node:fs'
import path from 'node:path'

const HANGUL_RE = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/
const REWARD_TOKEN_RE = /[+±]?\s*20\s*P/gi
const LETTER_RE = /\p{L}/u
const errors = []

function extractPacks(file) {
  const src = fs.readFileSync(file, 'utf8')
  const packs = {}
  const re = /^const ([A-Z]{2}): Pack = \{([\s\S]*?)^\}/gm
  let m
  while ((m = re.exec(src))) {
    const [, code, body] = m
    const val = body.match(/^\s*'home\.attendanceChip':\s*'([^']*)'/m)
    packs[code.toLowerCase()] = val ? val[1] : null
  }
  return packs
}

const corePacks = extractPacks(path.join('lib', 'i18n', 'playstore-i18n.ts'))
const newPacks = extractPacks(path.join('lib', 'i18n', 'playstore-i18n-new-langs.ts'))
const packs = { ...corePacks, ...newPacks }

const LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru']

if (Object.keys(corePacks).length !== 12) {
  errors.push(`playstore-i18n.ts: expected 12 language packs, found ${Object.keys(corePacks).length}`)
}
if (Object.keys(newPacks).length !== 5) {
  errors.push(`playstore-i18n-new-langs.ts: expected 5 language packs, found ${Object.keys(newPacks).length}`)
}

for (const lang of LANGS) {
  const value = packs[lang]
  if (value == null) {
    errors.push(`[${lang}] missing 'home.attendanceChip'`)
    continue
  }
  if (value.trim() === '') {
    errors.push(`[${lang}] 'home.attendanceChip' is empty`)
    continue
  }
  if (value === 'home.attendanceChip') errors.push(`[${lang}] value equals key`)
  if (lang === 'ko') {
    if (value !== '출석 +20P') errors.push(`[ko] expected '출석 +20P', got ${JSON.stringify(value)}`)
  } else if (HANGUL_RE.test(value)) {
    errors.push(`[${lang}] contains Hangul -> ${JSON.stringify(value)}`)
  }
  if (!value.includes('+20P')) errors.push(`[${lang}] expected '+20P' reward in chip label -> ${JSON.stringify(value)}`)
  if (lang !== 'ko') {
    const wordPart = value.replace(REWARD_TOKEN_RE, '').replace(/[()（）\s·.,!！]/g, '')
    if (!LETTER_RE.test(wordPart)) {
      errors.push(`[${lang}] reward-only placeholder (no translated word) -> ${JSON.stringify(value)}`)
    }
  }
}

// aria-label/title 재사용 키 'attendance.checkButton' 이 17개 언어에 모두 있는지 확인
const i18nSrc = fs.readFileSync(path.join('lib', 'i18n.ts'), 'utf8')
const koBlock = i18nSrc.match(/const koTranslations[^=]*=\s*\{([\s\S]*?)\n\}/)
if (!koBlock || !/'attendance\.checkButton':/.test(koBlock[1])) {
  errors.push("koTranslations: missing 'attendance.checkButton'")
}
for (const lang of LANGS.filter((l) => l !== 'ko')) {
  const dir = path.join('lib', 'i18n', 'packs')
  const files = fs.readdirSync(dir).filter((f) => f.startsWith(`${lang}-`) || f === `${lang}.ts`)
  const found = files.some((f) =>
    /'attendance\.checkButton':/.test(fs.readFileSync(path.join(dir, f), 'utf8'))
  )
  if (!found) errors.push(`[${lang}] packs: missing 'attendance.checkButton'`)
}

if (errors.length > 0) {
  console.error(`ATTENDANCE CHIP I18N FAIL — ${errors.length} error(s)`)
  for (const e of errors) console.error(' -', e)
  process.exit(1)
}

console.log(`ATTENDANCE CHIP I18N PASS — ${LANGS.length} languages, home.attendanceChip + attendance.checkButton present, 0 errors`)
