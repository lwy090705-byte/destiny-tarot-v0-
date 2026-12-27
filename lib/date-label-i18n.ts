import type { Language } from './i18n'

/**
 * 날짜 표기 보조 — 언어별로 자연스러운 형식.
 *
 * 예전에는 화면이 `{year}{t('date.year')} {month}{t('date.month')} {day}{t('date.day')}`
 * 처럼 붙여 써서 영어에서 `1995Year5Month15Day` 가 됐다.
 *   · ko      → `1995년 5월 15일`
 *   · ja / zh → `1995年5月15日`
 *   · 그 밖    → `1995-05-15` (ISO)
 */

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

export function formatBirthDateLabel(language: Language, year: number, month: number, day: number): string {
  if (language === 'ja' || language === 'zh') return `${year}年${month}月${day}日`
  if (language === 'ko') return `${year}년 ${month}월 ${day}일`
  return `${year}-${pad2(month)}-${pad2(day)}`
}

/** 연 표기 — ko `2026년`, ja/zh `2026年`, 그 밖은 `2026`. */
export function formatYearLabel(language: Language, year: number): string {
  if (language === 'ko') return `${year}년`
  if (language === 'ja' || language === 'zh') return `${year}年`
  return String(year)
}

/** 월 표기 — ko `12월`, ja/zh `12月`, 그 밖은 그 언어의 월 이름(`December`). */
export function formatMonthLabel(language: Language, month: number): string {
  if (language === 'ko') return `${month}월`
  if (language === 'ja' || language === 'zh') return `${month}月`
  try {
    return new Intl.DateTimeFormat(language, { month: 'long' }).format(new Date(2026, month - 1, 1))
  } catch {
    return String(month)
  }
}
