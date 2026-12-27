"use client"

/**
 * 📅 길일(택일) 캘린더 — 테스트 버전 (PR Preview)
 * ─────────────────────────────────────────────────────────────────────────────
 * 『운명과 타로』 홈 카테고리 탭에 `길일 캘린더`로 진입한다.
 *
 *  · 목적 칩: 전체 · 계약/서류 · 이사 · 개업/사업 · 결혼/약혼 · 여행/출발
 *  · 내 생년월일(선택): 입력하면 일간·용신·희신·부족 오행·일지 합충을 반영해 맞춤 점수
 *  · 월간 달력(이전/다음 달·오늘): 날짜마다 등급 배지(대길/길/평/주의), 클릭 시 상세 카드
 *  · 이달의 TOP 3 길일 + 선택 날짜 카드 저장·공유(`POST /api/share-card`, `?page=1` 보기 페이지)
 *  · 17개국어 문구 (lib/i18n/auspicious-calendar) — 네이티브 드롭다운 없음(숫자 직접 입력)
 *  · 외부 유료 API 0원 — 저장소의 정밀 만세력 엔진(lib/saju-engine.ts) 재사용
 */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '@/lib/language-context'
import { usePoints } from '@/lib/points-context'
import { usePointsExemption } from '@/lib/use-points-exemption'
import { usePremium } from '@/lib/use-premium'
import { shouldSkipFortunePointCharge } from '@/lib/premium-access'
import { PointsInsufficientModal } from './points-insufficient-modal'
import { toKstCalendarDate } from '@/lib/kst-date'
import { isInAppBrowserEnvironment } from '@/lib/in-app-browser'
import { saveOrSharePngFile, shareSaveHint } from '@/lib/share-save'
import { useBackLayer } from '@/lib/back-nav'
import {
  AUSPICIOUS_CALENDAR_COST,
  CALENDAR_PURPOSES,
  buildMonthCells,
  computeCalendarPersonal,
  dayFlowKindOf,
  getPersonalReasonHeadline,
  getTopDays,
  ymdString,
  type CalendarGrade,
  type CalendarPersonal,
  type CalendarPurpose,
  type DayFactor,
  type DayInfo,
} from '@/lib/auspicious-calendar'
import type { Element } from '@/lib/saju-engine'

interface AuspiciousCalendarSectionProps {
  profileId?: string
  initialYear?: number
  initialMonth?: number
  initialDay?: number
  calendarType: 'solar' | 'lunar'
  onCalendarTypeChange?: (type: 'solar' | 'lunar') => void
  hasProfile?: boolean
}

type ShareCardRemote = {
  id: string
  downloadUrl: string
  viewUrl: string
  pageUrl: string
}

const FONT_DISPLAY =
  "var(--font-playfair, 'Playfair Display'), 'Playfair Display', 'Noto Serif KR', 'Noto Serif CJK KR', 'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', serif"
const FONT_SANS =
  "var(--font-sans), 'Noto Sans KR', 'Noto Sans CJK KR', 'Noto Sans Arabic', 'Noto Sans Devanagari', 'Noto Sans Bengali', 'Noto Sans Thai', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"

const CARD_FONT_DISPLAY =
  "'Playfair Display','Noto Serif KR','Noto Sans KR','Noto Serif CJK KR','Noto Sans Arabic','Noto Sans Devanagari','Noto Sans Bengali','Noto Sans Thai','Apple SD Gothic Neo','Malgun Gothic',serif"
const CARD_FONT_SANS =
  "'Noto Sans KR','Noto Sans CJK KR','Noto Sans Arabic','Noto Sans Devanagari','Noto Sans Bengali','Noto Sans Thai','Apple SD Gothic Neo','Malgun Gothic','Segoe UI',Roboto,sans-serif"

const GOLD_TEXT_STYLE: CSSProperties = {
  background: 'linear-gradient(180deg, #fff8dc 0%, #f7e7a8 32%, #e8c86a 58%, #d4af37 76%, #b8902f 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  WebkitTextFillColor: 'transparent',
  filter: 'drop-shadow(0 1px 5px rgba(212,175,55,0.4)) drop-shadow(0 2px 2px rgba(0,0,0,0.45))',
}

const GLASS_CARD_STYLE: CSSProperties = {
  background: 'linear-gradient(160deg, rgba(21,28,78,0.84) 0%, rgba(9,12,42,0.94) 100%)',
  border: '1.5px solid rgba(212,175,55,0.55)',
  boxShadow: '0 12px 34px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.13)',
  borderRadius: 18,
}

const GLASS_SOFT_STYLE: CSSProperties = {
  background: 'linear-gradient(180deg, rgba(17,26,68,0.62) 0%, rgba(8,12,38,0.78) 100%)',
  border: '1px solid rgba(212,175,55,0.32)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 6px 18px rgba(2,6,24,0.35)',
  borderRadius: 16,
}

const INPUT_STYLE: CSSProperties = {
  width: '100%',
  height: 40,
  borderRadius: 12,
  padding: '0 4px',
  background: 'linear-gradient(180deg, rgba(21,32,82,0.85) 0%, rgba(9,14,42,0.92) 100%)',
  border: '1px solid rgba(212,175,55,0.55)',
  color: '#fff7dc',
  fontSize: 14,
  fontWeight: 800,
  textAlign: 'center',
  outline: 'none',
  fontVariantNumeric: 'tabular-nums',
  colorScheme: 'dark',
}

const LABEL_STYLE: CSSProperties = {
  display: 'block',
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: '0.04em',
  color: '#e8d9a8',
  marginBottom: 4,
}

const MINI_CHIP: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 3,
  padding: '3px 8px',
  borderRadius: 999,
  background: 'rgba(8,12,38,0.62)',
  border: '1px solid rgba(212,175,55,0.32)',
  fontSize: 11.5,
  fontWeight: 800,
  color: '#e9d9a3',
  whiteSpace: 'nowrap',
}

const MINI_CHIP_GOLD: CSSProperties = {
  ...MINI_CHIP,
  background: 'linear-gradient(135deg, rgba(255,243,196,0.22) 0%, rgba(212,175,55,0.18) 100%)',
  border: '1px solid rgba(251,191,36,0.72)',
  color: '#ffe9a8',
}

const GRADE_ORDER: CalendarGrade[] = ['great', 'good', 'normal', 'caution']
const GRADE_INDEX: Record<CalendarGrade, number> = { great: 0, good: 1, normal: 2, caution: 3 }

function gradePalette(g: CalendarGrade): {
  border: string
  bg: string
  text: string
  num: string
  badgeBg: string
  badgeText: string
  dot: string
} {
  switch (g) {
    case 'great':
      return {
        border: 'rgba(247,215,116,0.95)',
        bg: 'linear-gradient(160deg, rgba(78,55,14,0.92) 0%, rgba(34,22,8,0.95) 100%)',
        text: '#fff3c4',
        num: '#ffe9a8',
        badgeBg: 'linear-gradient(135deg,#fff3c4,#d4af37)',
        badgeText: '#33230a',
        dot: '#f7d774',
      }
    case 'good':
      return {
        border: 'rgba(139,123,240,0.85)',
        bg: 'linear-gradient(160deg, rgba(44,32,112,0.86) 0%, rgba(20,14,60,0.92) 100%)',
        text: '#e9e2ff',
        num: '#dcd4ff',
        badgeBg: 'rgba(139,123,240,0.3)',
        badgeText: '#dcd4ff',
        dot: '#8b7bf0',
      }
    case 'normal':
      return {
        border: 'rgba(255,255,255,0.14)',
        bg: 'rgba(15,20,52,0.55)',
        text: '#b9b0d8',
        num: '#b9b0d8',
        badgeBg: 'rgba(255,255,255,0.06)',
        badgeText: '#9e96c2',
        dot: 'rgba(185,176,216,0.55)',
      }
    default:
      return {
        border: 'rgba(192,138,147,0.34)',
        bg: 'rgba(18,12,34,0.5)',
        text: '#b9a3b4',
        num: '#9d8a9d',
        badgeBg: 'rgba(192,138,147,0.14)',
        badgeText: '#c9a9b2',
        dot: '#7c6470',
      }
  }
}

function gradePillStyle(g: CalendarGrade): CSSProperties {
  if (g === 'great') {
    return {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: '6px 11px',
      borderRadius: 999,
      background: 'linear-gradient(135deg,#fff3c4 0%,#f7d774 45%,#d4af37 100%)',
      border: '1px solid rgba(255,255,255,0.6)',
      color: '#33230a',
      fontSize: 13,
      fontWeight: 900,
      boxShadow: '0 4px 14px rgba(251,191,36,0.35)',
      whiteSpace: 'nowrap',
    }
  }
  if (g === 'good') {
    return {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: '6px 11px',
      borderRadius: 999,
      background: 'linear-gradient(135deg, rgba(103,86,226,0.95) 0%, rgba(52,38,142,0.95) 100%)',
      border: '1px solid rgba(169,155,255,0.9)',
      color: '#f1ecff',
      fontSize: 13,
      fontWeight: 900,
      whiteSpace: 'nowrap',
    }
  }
  if (g === 'normal') {
    return {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: '6px 11px',
      borderRadius: 999,
      background: 'rgba(20,26,62,0.85)',
      border: '1px solid rgba(185,176,216,0.5)',
      color: '#d6cff0',
      fontSize: 13,
      fontWeight: 900,
      whiteSpace: 'nowrap',
    }
  }
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    padding: '6px 11px',
    borderRadius: 999,
    background: 'rgba(46,20,30,0.85)',
    border: '1px solid rgba(192,138,147,0.6)',
    color: '#e8c3cc',
    fontSize: 13,
    fontWeight: 900,
    whiteSpace: 'nowrap',
  }
}

function fillVars(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`,
  )
}

function digitsOnly(raw: string, max: number): string {
  return raw.replace(/[^0-9]/g, '').slice(0, max)
}

function focusById(id: string): void {
  if (typeof document === 'undefined') return
  document.getElementById(id)?.focus()
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      /* fall through to legacy copy */
    }
  }
  if (typeof document === 'undefined') return false
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.left = '-9999px'
    ta.style.top = '0'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    ta.setSelectionRange(0, ta.value.length)
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

/** Canvas에서 글자를 줄바꿈한다 — 공백이 없는 언어(태국어 등)도 글자 단위로 안전하게 나눈다. */
function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = []
  let line = ''
  const chars = Array.from(text)
  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(line)
      line = ''
      continue
    }
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      const lastSpace = line.lastIndexOf(' ')
      if (lastSpace > 0 && ch !== ' ') {
        lines.push(line.slice(0, lastSpace))
        line = line.slice(lastSpace + 1) + ch
      } else {
        lines.push(line)
        line = ch === ' ' ? '' : ch
      }
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

/** 추천 이유 코드 → 근거 설명 키 (`cal.why.*`) */
function whyKeyOf(code: DayFactor['code']): string {
  switch (code) {
    case 'personal_source':
    case 'personal_flow':
      return 'cal.why.personal_good'
    case 'personal_control':
    case 'personal_neutral':
      return 'cal.why.personal_soft'
    case 'personal_press':
    case 'personal_gusin':
      return 'cal.why.personal_warn'
    default:
      return `cal.why.${code}`
  }
}

/** 피할 점 코드 → 구체적 주의 문장 키 (`cal.avoidTip.*`) */
function avoidFamilyOf(code: DayFactor['code']): string {
  switch (code) {
    case 'officer_bad':
      return 'officer_bad'
    case 'heidao':
      return 'heidao'
    case 'clash':
      return 'clash'
    case 'purpose_weak':
      return 'purpose_weak'
    case 'gisin':
      return 'gisin'
    case 'gusin':
      return 'gusin'
    case 'chung':
      return 'chung'
    default:
      return 'default'
  }
}

export function AuspiciousCalendarSection({
  profileId,
  initialYear,
  initialMonth,
  initialDay,
  calendarType,
  onCalendarTypeChange,
}: AuspiciousCalendarSectionProps) {
  const { language, t } = useLanguage()
  const isRtl = language === 'ar'
  const textDir = isRtl ? 'rtl' : 'ltr'

  // ── 포인트 잠금(Play 판): 20P 확인·차감 후에만 길일 캘린더를 연다 ──────────
  const { deductPoints, hasEnoughPoints, points } = usePoints()
  const { premium } = usePremium()
  const isPointsExempt = usePointsExemption()
  const skipPointCharge = isPointsExempt || shouldSkipFortunePointCharge(premium, 'myungli')
  const [unlocked, setUnlocked] = useState(false)
  const [showPointsModal, setShowPointsModal] = useState(false)
  const calendarUnlocked = skipPointCharge || unlocked

  // ── 문구 도우미 ────────────────────────────────────────────────────────────
  const tf = useCallback(
    (key: string, vars: Record<string, string | number>) => fillVars(t(key), vars),
    [t],
  )
  const weekdays = useMemo(
    () => t('cal.weekdays').split(',').map((s) => s.trim()),
    [t],
  )
  const gradeShort = useMemo(
    () => t('cal.gradeShort').split(',').map((s) => s.trim()),
    [t],
  )
  const elemLabel = useCallback((el?: Element) => (el ? t(`cal.elem.${el}`) : ''), [t])
  const purposeLabel = useCallback((p: CalendarPurpose) => t(`cal.purpose.${p}`), [t])

  const describeFactor = useCallback(
    (f: DayFactor, p: CalendarPurpose, personalForText?: CalendarPersonal | null): string => {
      const stemText = personalForText
        ? language === 'ko'
          ? `${personalForText.dayMasterStemKr}(${personalForText.dayMasterStemHanja})`
          : personalForText.dayMasterStemHanja
        : ''
      switch (f.code) {
        case 'officer_good':
          return t(`cal.officer.${f.officer ?? 0}`)
        case 'officer_bad':
          return tf('cal.avoid.officerWarn', { officer: t(`cal.officer.${f.officer ?? 0}`) })
        case 'huangdao':
          return t('cal.reason.huangdao')
        case 'heidao':
          return t('cal.avoid.heidao')
        case 'cheoneul':
          return t('cal.reason.cheoneul')
        case 'son_none':
          return t('cal.reason.sonNone')
        case 'yeokma':
          return t('cal.reason.yeokma')
        case 'flow_stem_to_branch':
          return tf('cal.reason.flowStemToBranch', {
            a: elemLabel(f.elem),
            b: elemLabel(f.elem2),
          })
        case 'flow_branch_to_stem':
          return tf('cal.reason.flowBranchToStem', {
            a: elemLabel(f.elem2),
            b: elemLabel(f.elem),
          })
        case 'flow_same':
          return tf('cal.reason.flowSame', { a: elemLabel(f.elem) })
        case 'clash':
          return t('cal.avoid.clash')
        case 'purpose_fit':
          return tf('cal.reason.purposeFit', {
            purpose: purposeLabel(p),
            elem: elemLabel(f.elem),
          })
        case 'purpose_weak':
          return tf('cal.avoid.purposeWeak', {
            purpose: purposeLabel(p),
            elem: elemLabel(f.elem),
          })
        case 'yongsin':
          return tf('cal.reason.yongsin', { elem: elemLabel(f.elem) })
        case 'heesin':
          return tf('cal.reason.heesin', { elem: elemLabel(f.elem) })
        case 'missing':
          return tf('cal.reason.missing', { elem: elemLabel(f.elem) })
        case 'hap':
          return t('cal.reason.hap')
        case 'samhap':
          return t('cal.reason.samhap')
        case 'stem_hap':
          return t('cal.reason.stemHap')
        case 'same_stem':
          return t('cal.reason.sameStem')
        case 'gisin':
          return tf('cal.avoid.gisin', {
            elem: elemLabel(f.elem),
            bad: elemLabel(f.elem2),
          })
        case 'gusin':
          return tf('cal.avoid.gusin', {
            elem: elemLabel(f.elem),
            bad: elemLabel(f.elem2),
          })
        case 'chung':
          return t('cal.avoid.chung')
        // ── 내 사주 기준 한줄 (긍정 요소가 없는 날의 일진 오행 관계) ──
        case 'personal_source':
          return tf('cal.reason.personalSource', {
            stem: stemText,
            yongsin: elemLabel(personalForText?.yongsin),
            elem: elemLabel(f.elem),
          })
        case 'personal_flow':
          return tf('cal.reason.personalFlow', {
            stem: stemText,
            yongsin: elemLabel(personalForText?.yongsin),
            elem: elemLabel(f.elem),
          })
        case 'personal_press':
          return tf('cal.reason.personalPress', {
            stem: stemText,
            yongsin: elemLabel(personalForText?.yongsin),
            elem: elemLabel(f.elem),
          })
        case 'personal_gusin':
          return tf('cal.reason.personalGusin', {
            stem: stemText,
            heesin: elemLabel(personalForText?.heesin),
            elem: elemLabel(f.elem),
          })
        case 'personal_control':
          return tf('cal.reason.personalControl', {
            stem: stemText,
            yongsin: elemLabel(personalForText?.yongsin),
            elem: elemLabel(f.elem),
          })
        case 'personal_neutral':
          return tf('cal.reason.personalNeutral', {
            stem: stemText,
            yongsin: elemLabel(personalForText?.yongsin),
            elem: elemLabel(f.elem),
          })
        default:
          return ''
      }
    },
    [t, tf, elemLabel, purposeLabel, language],
  )

  // ── 오늘(KST) · 화면 상태 ───────────────────────────────────────────────────
  const todayKst = useMemo(() => toKstCalendarDate(), [])
  const todayYmd = ymdString(todayKst.year, todayKst.month, todayKst.day)

  const [viewYear, setViewYear] = useState(todayKst.year)
  const [viewMonth, setViewMonth] = useState(todayKst.month)
  const [purpose, setPurpose] = useState<CalendarPurpose>('all')
  const [selectedYmd, setSelectedYmd] = useState<string | null>(null)

  // ── 내 생년월일(선택) ──────────────────────────────────────────────────────
  const hasSavedBirth = Boolean(
    initialYear && initialMonth && initialDay && initialYear >= 1900 && initialYear <= 2100,
  )
  const [birthY, setBirthY] = useState(hasSavedBirth ? String(initialYear) : '')
  const [birthM, setBirthM] = useState(hasSavedBirth ? String(initialMonth) : '')
  const [birthD, setBirthD] = useState(hasSavedBirth ? String(initialDay) : '')
  const [birthCal, setBirthCal] = useState<'solar' | 'lunar'>(calendarType ?? 'solar')
  const lastProfileRef = useRef<string | undefined>(profileId)

  useEffect(() => {
    if (lastProfileRef.current === profileId) return
    lastProfileRef.current = profileId
    if (hasSavedBirth) {
      setBirthY(String(initialYear))
      setBirthM(String(initialMonth))
      setBirthD(String(initialDay))
      setBirthCal(calendarType ?? 'solar')
    }
  }, [profileId, hasSavedBirth, initialYear, initialMonth, initialDay, calendarType])

  const birthState = useMemo((): {
    any: boolean
    personal: CalendarPersonal | null
    error: 'need' | 'invalid' | null
  } => {
    const anyFilled = birthY !== '' || birthM !== '' || birthD !== ''
    if (!anyFilled) return { any: false, personal: null, error: null }
    if (birthY.length !== 4 || birthM === '' || birthD === '') {
      return { any: true, personal: null, error: 'need' }
    }
    const personal = computeCalendarPersonal({
      year: Number(birthY),
      month: Number(birthM),
      day: Number(birthD),
      calendarType: birthCal,
    })
    if (!personal) return { any: true, personal: null, error: 'invalid' }
    return { any: true, personal, error: null }
  }, [birthY, birthM, birthD, birthCal])
  const personal = birthState.personal

  const clearBirth = useCallback(() => {
    setBirthY('')
    setBirthM('')
    setBirthD('')
  }, [])

  // ── 달력 계산 (캐시된 순수 엔진) ────────────────────────────────────────────
  const cells = useMemo(
    () => buildMonthCells(viewYear, viewMonth, purpose, personal),
    [viewYear, viewMonth, purpose, personal],
  )
  const monthDays = useMemo(() => cells.filter((c) => c.inMonth), [cells])
  const topDays = useMemo(
    () => getTopDays(viewYear, viewMonth, purpose, personal, 3),
    [viewYear, viewMonth, purpose, personal],
  )
  const effectiveSelectedYmd = useMemo(() => {
    if (selectedYmd && monthDays.some((c) => c.ymd === selectedYmd)) return selectedYmd
    return topDays[0]?.ymd ?? monthDays[0]?.ymd ?? null
  }, [selectedYmd, monthDays, topDays])
  const selectedInfo: DayInfo | null = useMemo(
    () => monthDays.find((c) => c.ymd === effectiveSelectedYmd)?.info ?? null,
    [monthDays, effectiveSelectedYmd],
  )

  type ReasonItem = { code: string; text: string; why: string }

  /**
   * 추천 이유 + 짧은 근거 설명.
   * 내 생년월일이 입력된 상태에서는 **맨 첫 줄이 반드시 내 사주 기준 한 줄**이다:
   *  · 긍정 요소가 있으면 그중 가장 큰 점수의 요소
   *  · 긍정 요소가 없는 날에도 내 일간·용신과 그날 일진 오행의 관계 한 줄
   * 3줄 제한에서도 내 사주 기준 줄이 잘리지 않는다.
   */
  const buildReasonItems = useCallback(
    (info: DayInfo | null, limit: number): ReasonItem[] => {
      if (!info) return []
      const mk = (f: DayFactor, personalForText?: CalendarPersonal | null): ReasonItem => ({
        code: f.code,
        text: describeFactor(f, purpose, personalForText),
        why: t(whyKeyOf(f.code)),
      })
      if (!personal) {
        return info.reasons.length
          ? info.reasons.slice(0, limit).map((f) => mk(f))
          : [{ code: 'calm', text: t('cal.reason.calm'), why: t('cal.why.calm') }]
      }
      const headline = getPersonalReasonHeadline(info, personal)
      const items: ReasonItem[] = [mk(headline, personal)]
      let skippedHeadline = false
      for (const f of info.reasons) {
        if (items.length >= limit) break
        if (!skippedHeadline && f === headline) {
          skippedHeadline = true
          continue
        }
        items.push(mk(f))
      }
      return items
    },
    [personal, purpose, describeFactor, t],
  )

  const buildReasonTexts = useCallback(
    (info: DayInfo | null, limit: number): string[] =>
      buildReasonItems(info, limit).map((item) => item.text),
    [buildReasonItems],
  )

  /** 피할 점 · 주의사항 — 기존 1줄 + 구체적 주의 행동/이유(최대 3줄) */
  const buildAvoidItems = useCallback(
    (info: DayInfo | null): Array<{ kind: 'head' | 'tip' | 'caution'; text: string }> => {
      if (!info) return []
      const avoids = info.avoids
      const lines: Array<{ kind: 'head' | 'tip' | 'caution'; text: string }> = avoids.length
        ? avoids.slice(0, 2).map((f) => ({ kind: 'head' as const, text: describeFactor(f, purpose) }))
        : [{ kind: 'head' as const, text: t('cal.avoid.default') }]
      if (lines.length < 3) {
        const fam = avoids.length ? avoidFamilyOf(avoids[0].code) : 'default'
        lines.push({ kind: 'tip', text: t(`cal.avoidTip.${fam}`) })
      }
      if (lines.length < 3) {
        lines.push({ kind: 'caution', text: t(`cal.caution.${purpose}`) })
      }
      return lines
    },
    [purpose, describeFactor, t],
  )

  const monthTitle = tf('cal.monthTitle', { y: viewYear, m: viewMonth })
  const dateHeadingOf = useCallback(
    (info: DayInfo) =>
      tf('cal.detail.dateHeading', {
        y: info.year,
        m: info.month,
        d: info.day,
        w: weekdays[info.dayOfWeek] ?? '',
      }),
    [tf, weekdays],
  )

  const changePurpose = useCallback((next: CalendarPurpose) => {
    setPurpose(next)
    setSelectedYmd(null)
  }, [])

  const moveMonth = useCallback(
    (delta: number) => {
      let y = viewYear
      let m = viewMonth + delta
      if (m < 1) {
        m = 12
        y -= 1
      } else if (m > 12) {
        m = 1
        y += 1
      }
      setViewYear(y)
      setViewMonth(m)
      setSelectedYmd(null)
    },
    [viewYear, viewMonth],
  )

  const goToday = useCallback(() => {
    setViewYear(todayKst.year)
    setViewMonth(todayKst.month)
    setSelectedYmd(todayYmd)
  }, [todayKst.year, todayKst.month, todayYmd])

  const selectDay = useCallback((ymd: string) => {
    setSelectedYmd(ymd)
  }, [])

  // ── 카드 저장·공유 상태 ────────────────────────────────────────────────────
  const [shareOpen, setShareOpen] = useState(false)
  const [shareDataUrl, setShareDataUrl] = useState<string | null>(null)
  const [shareBusy, setShareBusy] = useState(false)
  const [shareError, setShareError] = useState(false)
  const [shareNotice, setShareNotice] = useState<string | null>(null)
  const shareNoticeTimerRef = useRef<number | null>(null)
  const [shareRemote, setShareRemote] = useState<ShareCardRemote | null>(null)
  const [shareUploading, setShareUploading] = useState(false)
  const [isWebViewApp, setIsWebViewApp] = useState(false)
  const [isMobileUa, setIsMobileUa] = useState(false)
  const shareUploadPromiseRef = useRef<Promise<ShareCardRemote | null> | null>(null)
  const shareRemoteSourceRef = useRef<string | null>(null)
  const shareGenRef = useRef(0)

  useEffect(() => {
    try {
      setIsWebViewApp(isInAppBrowserEnvironment())
      setIsMobileUa(/Android|iPhone|iPad|iPod|Mobile|wv/i.test(navigator.userAgent || ''))
    } catch {
      /* ignore */
    }
  }, [])

  const showShareNotice = useCallback((message: string) => {
    if (typeof window === 'undefined') return
    if (shareNoticeTimerRef.current) window.clearTimeout(shareNoticeTimerRef.current)
    setShareNotice(message)
    shareNoticeTimerRef.current = window.setTimeout(() => {
      setShareNotice(null)
      shareNoticeTimerRef.current = null
    }, 4200)
  }, [])

  const clearShareNotice = useCallback(() => {
    if (typeof window !== 'undefined' && shareNoticeTimerRef.current) {
      window.clearTimeout(shareNoticeTimerRef.current)
      shareNoticeTimerRef.current = null
    }
    setShareNotice(null)
  }, [])

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && shareNoticeTimerRef.current) {
        window.clearTimeout(shareNoticeTimerRef.current)
      }
    }
  }, [])

  /** 선택한 날짜의 카드 PNG(1080×1920)를 Canvas로 그린다. */
  const buildShareCard = useCallback(async (): Promise<string | null> => {
    if (!selectedInfo) return null
    const W = 1080
    const H = 1920
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.direction = isRtl ? 'rtl' : 'ltr'

    // 배경 — 다크 보라 + 골드/보라 글로우
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#1b1048')
    bg.addColorStop(0.5, '#0c0a2d')
    bg.addColorStop(1, '#180d3f')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    const glow1 = ctx.createRadialGradient(860, 170, 0, 860, 170, 520)
    glow1.addColorStop(0, 'rgba(251,191,36,0.20)')
    glow1.addColorStop(1, 'rgba(251,191,36,0)')
    ctx.fillStyle = glow1
    ctx.fillRect(0, 0, W, H)
    const glow2 = ctx.createRadialGradient(150, 1750, 0, 150, 1750, 560)
    glow2.addColorStop(0, 'rgba(124,92,255,0.26)')
    glow2.addColorStop(1, 'rgba(124,92,255,0)')
    ctx.fillStyle = glow2
    ctx.fillRect(0, 0, W, H)

    // 별 — 결정적(seed) 점들
    let seed = 20261220
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let i = 0; i < 110; i += 1) {
      const x = rand() * W
      const y = rand() * H
      const r = rand() * 2.2 + 0.6
      const a = rand() * 0.5 + 0.14
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255,243,196,${a.toFixed(3)})`
      ctx.fill()
    }

    // 금테 이중 프레임
    ctx.strokeStyle = 'rgba(246,211,101,0.9)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.roundRect(40, 40, W - 80, H - 80, 48)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(246,211,101,0.3)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(58, 58, W - 116, H - 116, 38)
    ctx.stroke()

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `700 40px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#f6d365'
    for (const [x, y] of [
      [96, 96],
      [W - 96, 96],
      [96, H - 96],
      [W - 96, H - 96],
    ] as Array<[number, number]>) {
      ctx.fillText('✦', x, y)
    }

    const cx = W / 2
    const goldText = () => {
      const g = ctx.createLinearGradient(0, 250, 0, 370)
      g.addColorStop(0, '#fff8dc')
      g.addColorStop(0.45, '#f7e7a8')
      g.addColorStop(1, '#d4af37')
      return g
    }
    const fitFont = (text: string, weight: number, family: string, maxSize: number, minSize: number, maxWidth: number) => {
      let size = maxSize
      while (size > minSize) {
        ctx.font = `${weight} ${size}px ${family}`
        if (ctx.measureText(text).width <= maxWidth) break
        size -= 2
      }
      return size
    }

    // 브랜드 · 아이브로우
    ctx.font = `800 34px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#f7e7a8'
    ctx.fillText(`✦ ${t('app.title')}`, cx, 152)
    ctx.font = `700 24px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#d9b95c'
    ctx.fillText(t('cal.eyebrow'), cx, 218)

    // 날짜(큰 금빛 세리프)
    const dateText = dateHeadingOf(selectedInfo)
    const dateSize = fitFont(dateText, 900, CARD_FONT_DISPLAY, 92, 46, 900)
    ctx.font = `900 ${dateSize}px ${CARD_FONT_DISPLAY}`
    ctx.fillStyle = goldText()
    ctx.fillText(dateText, cx, 336)

    // 등급 + 점수 알약
    const gradeLabel = t(`cal.grade.${selectedInfo.grade}`)
    const scoreLabel = tf('cal.detail.score', { score: selectedInfo.score })
    const pillText = `${gradeLabel} · ${scoreLabel}`
    ctx.font = `900 44px ${CARD_FONT_SANS}`
    const pillW = Math.min(840, Math.max(380, ctx.measureText(pillText).width + 120))
    const pillH = 94
    const pillX = cx - pillW / 2
    const pillY = 414
    const pg = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY + pillH)
    pg.addColorStop(0, '#fff3c4')
    pg.addColorStop(0.45, '#f7d774')
    pg.addColorStop(1, '#d4af37')
    ctx.fillStyle = pg
    ctx.beginPath()
    ctx.roundRect(pillX, pillY, pillW, pillH, 47)
    ctx.fill()
    ctx.fillStyle = '#33230a'
    ctx.font = `900 44px ${CARD_FONT_SANS}`
    ctx.fillText(pillText, cx, pillY + pillH / 2 + 3)

    // 목적
    ctx.font = `600 30px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#d9c9a3'
    ctx.fillText(tf('cal.card.basedOn', { purpose: purposeLabel(purpose) }), cx, 566)

    // 일진 박스
    const boxX = 104
    const boxW = W - 208
    ctx.fillStyle = 'rgba(22,32,84,0.68)'
    ctx.strokeStyle = 'rgba(212,175,55,0.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(boxX, 612, boxW, 296, 30)
    ctx.fill()
    ctx.stroke()
    ctx.font = `700 27px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#c9b47a'
    ctx.fillText(t('cal.detail.ganjiLabel'), cx, 656)
    ctx.font = `900 112px ${CARD_FONT_DISPLAY}`
    ctx.fillStyle = '#ffe9a8'
    ctx.fillText(selectedInfo.ganjiHanja, cx, 756)
    const elemLine = `${tf('cal.detail.stemElem', { elem: elemLabel(selectedInfo.stemElement) })}  ·  ${tf('cal.detail.branchElem', { elem: elemLabel(selectedInfo.branchElement) })}`
    ctx.font = `600 29px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#e6d9ff'
    ctx.fillText(elemLine, cx, 856)

    // 본문(좌/우 정렬 — RTL 대응)
    const align: CanvasTextAlign = isRtl ? 'right' : 'left'
    const tx = isRtl ? W - 104 : 104
    ctx.textAlign = align

    let y = 992
    ctx.font = `800 34px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#f7d774'
    ctx.fillText(`✦ ${t('cal.detail.reasonTitle')}`, tx, y)
    y += 56
    ctx.font = `500 32px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#efe9ff'
    const reasonTexts = buildReasonTexts(selectedInfo, 2)
    for (const rt of reasonTexts) {
      for (const ln of wrapCanvasText(ctx, `• ${rt}`, boxW).slice(0, 2)) {
        ctx.fillText(ln, tx, y)
        y += 45
      }
      y += 6
    }

    // 추천 시간
    y = Math.max(y + 6, 1236)
    ctx.font = `800 34px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#f7d774'
    ctx.fillText(`✦ ${t('cal.detail.timeTitle')}`, tx, y)
    y += 56
    ctx.font = `800 36px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#fff3c4'
    const times = selectedInfo.bestHours
      .map((h) =>
        tf('cal.detail.timeFormat', {
          start: h.start,
          end: h.end,
          branchKr: h.branchKr,
          branchHanja: h.branchHanja,
        }),
      )
      .join('    ')
    for (const ln of wrapCanvasText(ctx, times, boxW).slice(0, 2)) {
      ctx.fillText(ln, tx, y)
      y += 46
    }

    // 피할 점
    y = Math.max(y + 24, 1436)
    ctx.font = `800 31px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#c9b47a'
    ctx.fillText(`✦ ${t('cal.detail.avoidTitle')}`, tx, y)
    y += 48
    ctx.font = `500 28px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#d6cdf2'
    const avoidTexts = selectedInfo.avoids.length
      ? selectedInfo.avoids.slice(0, 2).map((f) => describeFactor(f, purpose))
      : [t('cal.avoid.default')]
    for (const at of avoidTexts) {
      for (const ln of wrapCanvasText(ctx, `• ${at}`, boxW).slice(0, 2)) {
        ctx.fillText(ln, tx, y)
        y += 41
      }
      y += 3
    }

    ctx.textAlign = 'center'
    if (personal) {
      const stemText =
        language === 'ko'
          ? `${personal.dayMasterStemKr}(${personal.dayMasterStemHanja})`
          : personal.dayMasterStemHanja
      ctx.font = `700 27px ${CARD_FONT_SANS}`
      ctx.fillStyle = '#f7d774'
      ctx.fillText(
        `✦ ${t('cal.personal.appliedTag')} · ${tf('cal.personal.dayMaster', {
          stem: stemText,
          elem: elemLabel(personal.dayMasterElement),
        })}`,
        cx,
        1708,
      )
    } else {
      const gi = selectedInfo.ganjiKorean
      if (language === 'ko') {
        ctx.font = `700 27px ${CARD_FONT_SANS}`
        ctx.fillStyle = '#f7d774'
        ctx.fillText(
          tf('cal.detail.ganjiValue', { hanja: selectedInfo.ganjiHanja, korean: gi }),
          cx,
          1708,
        )
      }
    }

    ctx.font = `500 24px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#948dba'
    const discLines = wrapCanvasText(ctx, t('cal.card.disclaimer'), 860).slice(0, 2)
    discLines.forEach((ln, i) => ctx.fillText(ln, cx, 1760 + i * 34))
    ctx.font = `700 22px ${CARD_FONT_SANS}`
    ctx.fillStyle = '#6f6992'
    ctx.fillText('DESTINY & TAROT · AUSPICIOUS DAY', cx, 1848)

    return canvas.toDataURL('image/png')
  }, [
    selectedInfo,
    personal,
    language,
    t,
    tf,
    purpose,
    purposeLabel,
    elemLabel,
    describeFactor,
    dateHeadingOf,
    buildReasonTexts,
    isRtl,
  ])

  /**
   * 카드 PNG를 서버(POST /api/share-card)에 임시 보관하고 https 주소를 받는다.
   * 같은 카드(dataUrl)에 대해서는 한 번만 업로드한다.
   */
  const prepareShareUrl = useCallback(
    async (dataUrl: string): Promise<ShareCardRemote | null> => {
      if (shareRemoteSourceRef.current === dataUrl && shareUploadPromiseRef.current) {
        return shareUploadPromiseRef.current
      }
      const gen = shareGenRef.current
      const name = `destiny-tarot-calendar-${selectedInfo?.ymd ?? 'day'}`
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const trimSlash = (p: string) => p.replace(/\/$/, '')
      const promise = (async (): Promise<ShareCardRemote | null> => {
        try {
          const res = await fetch('/api/share-card', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dataUrl, name }),
          })
          if (!res.ok) {
            console.error('[auspicious-calendar] share card upload status', res.status)
            return null
          }
          const json = (await res.json()) as {
            id?: string
            downloadUrl?: string
            viewUrl?: string
            pageUrl?: string
          }
          if (!json?.id || !json.downloadUrl || !json.viewUrl) return null
          const pageBase =
            typeof json.pageUrl === 'string' && json.pageUrl
              ? json.pageUrl
              : `${json.viewUrl}&page=1&name=${name}`
          const pageAbs = pageBase.startsWith('http') ? pageBase : `${trimSlash(origin)}${pageBase}`
          const pageUrl = `${pageAbs}${pageAbs.includes('?') ? '&' : '?'}lang=${encodeURIComponent(language)}`
          const remote: ShareCardRemote = {
            id: json.id,
            downloadUrl: json.downloadUrl.startsWith('http')
              ? json.downloadUrl
              : `${trimSlash(origin)}${json.downloadUrl}`,
            viewUrl: json.viewUrl.startsWith('http') ? json.viewUrl : `${trimSlash(origin)}${json.viewUrl}`,
            pageUrl,
          }
          if (shareGenRef.current === gen) setShareRemote(remote)
          return remote
        } catch (error) {
          console.error('[auspicious-calendar] share card upload failed', error)
          return null
        }
      })()
      shareRemoteSourceRef.current = dataUrl
      shareUploadPromiseRef.current = promise
      setShareUploading(true)
      void promise.finally(() => {
        if (shareGenRef.current === gen) setShareUploading(false)
      })
      return promise
    },
    [selectedInfo, language],
  )

  const clickDownloadAnchor = useCallback((href: string, filename: string): void => {
    try {
      const a = document.createElement('a')
      a.href = href
      a.download = filename
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (error) {
      console.error('[auspicious-calendar] download failed', error)
    }
  }, [])

  const handleOpenShare = useCallback(async () => {
    if (!selectedInfo) return
    clearShareNotice()
    shareGenRef.current += 1
    shareRemoteSourceRef.current = null
    shareUploadPromiseRef.current = null
    setShareRemote(null)
    setShareUploading(false)
    setShareOpen(true)
    setShareError(false)
    setShareBusy(true)
    setShareDataUrl(null)
    try {
      const url = await buildShareCard()
      if (!url) throw new Error('no canvas')
      setShareDataUrl(url)
      void prepareShareUrl(url)
    } catch (error) {
      console.error('[auspicious-calendar] share card failed', error)
      setShareError(true)
    } finally {
      setShareBusy(false)
    }
  }, [selectedInfo, buildShareCard, clearShareNotice, prepareShareUrl])

  const closeShareModal = useCallback(() => {
    clearShareNotice()
    shareGenRef.current += 1
    shareRemoteSourceRef.current = null
    shareUploadPromiseRef.current = null
    setShareRemote(null)
    setShareUploading(false)
    setShareOpen(false)
  }, [clearShareNotice])

  // 폰 뒤로가기 → 카드 저장 모달을 닫는다.
  useBackLayer(shareOpen, () => closeShareModal())

  const handleDownloadCard = useCallback(async () => {
    if (!shareDataUrl || !selectedInfo) return
    const filename = `destiny-tarot-calendar-${selectedInfo.ymd}.png`
    let remote = shareRemote
    if (!remote) {
      remote = await Promise.race([
        prepareShareUrl(shareDataUrl),
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4000)),
      ])
    }

    // Android WebView(Play 앱)는 <a download> 가 씹힌다 → navigator.share(파일) 우선,
    // 실패 시 ?dl=1 시도 + 길게 누르기/주소 복사 안내 토스트.
    const outcome = await saveOrSharePngFile({
      dataUrl: shareDataUrl,
      downloadUrl: remote?.downloadUrl ?? null,
      fileName: filename,
    })
    if (outcome === 'shared') {
      showShareNotice(t('cal.share.copiedToast'))
      return
    }
    if (outcome === 'cancelled' || outcome === 'saved') return
    showShareNotice(isWebViewApp || isMobileUa ? shareSaveHint(language) : t('cal.share.copiedToast'))
  }, [
    shareDataUrl,
    shareRemote,
    selectedInfo,
    isWebViewApp,
    isMobileUa,
    prepareShareUrl,
    showShareNotice,
    t,
    language,
  ])

  const handleCopyShareUrl = useCallback(async () => {
    if (!shareDataUrl) return
    let remote = shareRemote
    if (!remote) remote = await prepareShareUrl(shareDataUrl)
    if (!remote) {
      showShareNotice(t('cal.share.urlError'))
      return
    }
    const copied = await copyTextToClipboard(remote.downloadUrl)
    showShareNotice(copied ? t('cal.share.urlCopied') : remote.downloadUrl)
  }, [shareDataUrl, shareRemote, prepareShareUrl, showShareNotice, t])

  const handleOpenShareUrl = useCallback(async () => {
    if (!shareDataUrl) return
    let remote = shareRemote
    if (!remote) remote = await prepareShareUrl(shareDataUrl)
    if (!remote) {
      showShareNotice(t('cal.share.urlError'))
      return
    }
    try {
      // Android WebView(Play 앱)는 새 창 대신 같은 창으로 이동해야 히스토리가 남는다.
      window.location.href = remote.pageUrl
    } catch (error) {
      console.error('[auspicious-calendar] open share url failed', error)
    }
  }, [shareDataUrl, shareRemote, prepareShareUrl, showShareNotice, t])

  const handleNativeShareCard = useCallback(async () => {
    if (!shareDataUrl) return
    const shareTitle = selectedInfo
      ? `${t('cal.title')} ✦ ${dateHeadingOf(selectedInfo)}`
      : t('cal.title')
    const link = typeof window !== 'undefined' ? window.location.href : ''
    const shareText = link ? `${shareTitle}\n${link}` : shareTitle

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      let triedFileShare = false
      try {
        const blob = await (await fetch(shareDataUrl)).blob()
        const file = new File([blob], 'destiny-tarot-calendar.png', { type: 'image/png' })
        const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean }
        if (nav.canShare?.({ files: [file] })) {
          triedFileShare = true
          await navigator.share({ files: [file], title: shareTitle, text: shareText })
          return
        }
      } catch {
        if (triedFileShare) {
          await copyTextToClipboard(shareText)
          showShareNotice(t('cal.share.copiedToast'))
          return
        }
      }
      try {
        await navigator.share({ title: shareTitle, text: shareText })
        return
      } catch {
        /* 문구 공유도 거절·예외 → 클립보드 폴백 */
      }
    }
    await copyTextToClipboard(shareText)
    showShareNotice(t('cal.share.copiedToast'))
  }, [shareDataUrl, selectedInfo, t, dateHeadingOf, showShareNotice])

  // ── 입력 핸들러 ────────────────────────────────────────────────────────────
  const yearId = 'cal-birth-year'
  const monthId = 'cal-birth-month'
  const dayId = 'cal-birth-day'

  // ── 잠금 해제(20P) ──────────────────────────────────────────────────────────
  const handleUnlock = useCallback(() => {
    if (calendarUnlocked) return
    if (!skipPointCharge) {
      if (!hasEnoughPoints(AUSPICIOUS_CALENDAR_COST)) {
        setShowPointsModal(true)
        return
      }
      if (
        !deductPoints(AUSPICIOUS_CALENDAR_COST, {
          point_type: 'fortune_auspicious',
          description: 'Auspicious day calendar',
        })
      ) {
        setShowPointsModal(true)
        return
      }
    }
    setUnlocked(true)
  }, [calendarUnlocked, skipPointCharge, hasEnoughPoints, deductPoints])

  // ── 잠금 화면(진입) — 20P 확인 후 길일 캘린더 열람 ──────────────────────────
  if (!calendarUnlocked) {
    return (
      <div dir={textDir} data-cal-root="1" data-cal-locked="1" style={{ fontFamily: FONT_SANS }}>
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', color: '#f7d774' }}>
            {t('cal.eyebrow')}
          </div>
          <h2
            style={{
              margin: '4px 0 0',
              fontSize: 25,
              fontWeight: 900,
              lineHeight: 1.18,
              fontFamily: FONT_DISPLAY,
              ...GOLD_TEXT_STYLE,
            }}
          >
            {t('cal.title')}
          </h2>
          <p style={{ margin: '6px 0 0', fontSize: 12.5, lineHeight: 1.5, color: '#d9c9a3' }}>
            {t('cal.subtitle')}
          </p>
        </div>

        <section
          data-cal="locked-card"
          style={{ ...GLASS_CARD_STYLE, padding: '14px 12px 13px', display: 'flex', flexDirection: 'column', gap: 9 }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
            {CALENDAR_PURPOSES.filter((p) => p !== 'all').map((p) => (
              <span key={p} style={MINI_CHIP}>
                {purposeLabel(p)}
              </span>
            ))}
          </div>
          <p dir="auto" style={{ margin: 0, fontSize: 11.5, lineHeight: 1.55, color: '#c4b5e8', textAlign: 'center' }}>
            {t('cal.personal.hint')}
          </p>
        </section>

        <button
          type="button"
          data-cal="unlock"
          onClick={handleUnlock}
          style={{
            marginTop: 12,
            width: '100%',
            minHeight: 48,
            padding: '10px 12px',
            borderRadius: 15,
            border: '1px solid rgba(255,255,255,0.55)',
            background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
            color: '#33230a',
            fontWeight: 900,
            fontSize: 15,
            letterSpacing: '0.005em',
            boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.65)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            flexWrap: 'wrap',
          }}
        >
          <span aria-hidden="true">✦</span>
          <span>{t('cal.openCta')}</span>
          {!skipPointCharge && (
            <span style={{ fontSize: 12, fontWeight: 800, opacity: 0.75 }}>· {AUSPICIOUS_CALENDAR_COST}P</span>
          )}
        </button>

        <p
          dir="auto"
          style={{ margin: '8px 4px 0', fontSize: 10, lineHeight: 1.55, color: 'rgba(247,231,168,0.6)', textAlign: 'center' }}
        >
          {t('cal.disclaimer')}
        </p>

        <PointsInsufficientModal
          isOpen={showPointsModal}
          onClose={() => setShowPointsModal(false)}
          currentPoints={points ?? 0}
          requiredPoints={AUSPICIOUS_CALENDAR_COST}
          hideAdOptions={skipPointCharge || premium.benefits.hideAds}
          onWatchAd={() => {
            setShowPointsModal(false)
            window.location.href = '/user-profile#bonus'
          }}
          onBuyPi={() => {
            setShowPointsModal(false)
            window.location.href = '/points-shop'
          }}
        />
      </div>
    )
  }

  // ── 렌더 ──────────────────────────────────────────────────────────────────
  return (
    <div dir={textDir} data-cal-root="1" style={{ fontFamily: FONT_SANS }}>
      {/* 머리 */}
      <div style={{ textAlign: 'center', marginBottom: 12 }}>
        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.2em', color: '#f7d774' }}>
          {t('cal.eyebrow')}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 4, flexWrap: 'wrap' }}>
          <h2
            style={{
              margin: 0,
              fontSize: 25,
              fontWeight: 900,
              lineHeight: 1.18,
              fontFamily: FONT_DISPLAY,
              ...GOLD_TEXT_STYLE,
            }}
          >
            {t('cal.title')}
          </h2>
          <span
            data-cal="test-badge"
            style={{
              padding: '2px 7px',
              borderRadius: 999,
              background: 'rgba(251,191,36,0.16)',
              border: '1px solid rgba(251,191,36,0.7)',
              color: '#ffe9a8',
              fontSize: 9.5,
              fontWeight: 900,
              letterSpacing: '0.06em',
            }}
          >
            {t('category.badge.calendar')}
          </span>
        </div>
        <p style={{ margin: '6px 0 0', fontSize: 12.5, lineHeight: 1.5, color: '#d9c9a3' }}>
          {t('cal.subtitle')}
        </p>
      </div>

      {/* 목적 선택 칩 */}
      <div
        role="group"
        aria-label={t('cal.purpose.label')}
        data-cal="purpose-chips"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}
      >
        {CALENDAR_PURPOSES.map((p) => {
          const active = purpose === p
          return (
            <button
              key={p}
              type="button"
              data-cal-purpose={p}
              aria-pressed={active}
              onClick={() => changePurpose(p)}
              style={{
                padding: '7px 12px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
                transition: 'all 120ms ease',
                background: active
                  ? 'linear-gradient(135deg,#fff3c4 0%,#f7d774 46%,#d4af37 100%)'
                  : 'linear-gradient(180deg, rgba(26,20,72,0.86) 0%, rgba(12,10,40,0.92) 100%)',
                border: active ? '1px solid rgba(255,255,255,0.65)' : '1px solid rgba(212,175,55,0.42)',
                color: active ? '#33230a' : '#e9d9a3',
                boxShadow: active
                  ? '0 6px 18px rgba(251,191,36,0.32), inset 0 1px 0 rgba(255,255,255,0.7)'
                  : 'inset 0 1px 0 rgba(255,255,255,0.06)',
              }}
            >
              {purposeLabel(p)}
            </button>
          )
        })}
      </div>
      <p
        data-cal="purpose-hint"
        style={{ margin: '7px 0 0', textAlign: 'center', fontSize: 10.5, color: '#b9addd' }}
      >
        {tf('cal.purposeHint', { purpose: purposeLabel(purpose) })}
      </p>

      {/* 내 생년월일 (선택) */}
      <section style={{ ...GLASS_SOFT_STYLE, marginTop: 12, padding: '12px 12px' }} data-cal="personal">
        <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 800, color: '#ffe9a8' }}>
          ✦ {t('cal.personal.heading')}
        </h3>
        <p style={{ margin: '3px 0 0', fontSize: 11.5, lineHeight: 1.5, color: '#c4b5e8' }}>
          {t('cal.personal.hint')}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr 1fr', gap: 6, marginTop: 10 }}>
          <div>
            <label style={LABEL_STYLE} htmlFor={yearId}>
              {t('cal.personal.year')}
            </label>
            <input
              id={yearId}
              data-cal="birth-year"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              enterKeyHint="next"
              dir="ltr"
              placeholder="YYYY"
              maxLength={4}
              className="placeholder:text-[#7f78a8]"
              style={INPUT_STYLE}
              value={birthY}
              onChange={(e) => {
                const v = digitsOnly(e.target.value, 4)
                setBirthY(v)
                if (v.length === 4) focusById(monthId)
              }}
            />
          </div>
          <div>
            <label style={LABEL_STYLE} htmlFor={monthId}>
              {t('cal.personal.month')}
            </label>
            <input
              id={monthId}
              data-cal="birth-month"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              enterKeyHint="next"
              dir="ltr"
              placeholder="MM"
              maxLength={2}
              className="placeholder:text-[#7f78a8]"
              style={INPUT_STYLE}
              value={birthM}
              onChange={(e) => {
                const v = digitsOnly(e.target.value, 2)
                setBirthM(v)
                if (v.length === 2) focusById(dayId)
              }}
            />
          </div>
          <div>
            <label style={LABEL_STYLE} htmlFor={dayId}>
              {t('cal.personal.day')}
            </label>
            <input
              id={dayId}
              data-cal="birth-day"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              enterKeyHint="done"
              dir="ltr"
              placeholder="DD"
              maxLength={2}
              className="placeholder:text-[#7f78a8]"
              style={INPUT_STYLE}
              value={birthD}
              onChange={(e) => setBirthD(digitsOnly(e.target.value, 2))}
            />
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginTop: 9,
            flexWrap: 'wrap',
          }}
        >
          <div role="group" aria-label={t('cal.personal.heading')} style={{ display: 'flex', gap: 5 }}>
            {(['solar', 'lunar'] as const).map((c) => {
              const active = birthCal === c
              return (
                <button
                  key={c}
                  type="button"
                  data-cal-calendar={c}
                  aria-pressed={active}
                  onClick={() => {
                    setBirthCal(c)
                    onCalendarTypeChange?.(c)
                  }}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer',
                    background: active
                      ? 'linear-gradient(135deg, rgba(251,191,36,0.92) 0%, rgba(212,175,55,0.92) 100%)'
                      : 'rgba(12,14,44,0.7)',
                    border: active ? '1px solid rgba(255,255,255,0.5)' : '1px solid rgba(212,175,55,0.36)',
                    color: active ? '#33230a' : '#d9c9a3',
                  }}
                >
                  {t(`cal.personal.${c}`)}
                </button>
              )
            })}
          </div>
          {birthState.any && (
            <button
              type="button"
              data-cal="birth-clear"
              onClick={clearBirth}
              style={{
                padding: '5px 11px',
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 800,
                cursor: 'pointer',
                background: 'rgba(28,14,58,0.85)',
                border: '1px solid rgba(212,175,55,0.42)',
                color: '#e9d9a3',
              }}
            >
              ✕ {t('cal.personal.clear')}
            </button>
          )}
        </div>
        {birthState.error === 'need' && (
          <p role="status" style={{ margin: '8px 0 0', fontSize: 12, fontWeight: 700, color: '#f7d774' }}>
            {t('cal.personal.needDate')}
          </p>
        )}
        {birthState.error === 'invalid' && (
          <p role="alert" style={{ margin: '8px 0 0', fontSize: 12, fontWeight: 700, color: '#fda4af' }}>
            {t('cal.personal.invalid')}
          </p>
        )}
        {personal && (
          <div
            data-cal="personal-summary"
            style={{
              marginTop: 10,
              padding: '9px 10px',
              borderRadius: 12,
              background: 'rgba(251,191,36,0.1)',
              border: '1px solid rgba(251,191,36,0.42)',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
              <span
                style={{
                  padding: '2px 7px',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg,#fff3c4,#d4af37)',
                  color: '#33230a',
                  fontSize: 11.5,
                  fontWeight: 900,
                  whiteSpace: 'nowrap',
                }}
              >
                {t('cal.personal.appliedTag')}
              </span>
              <span style={MINI_CHIP}>
                {tf('cal.personal.dayMaster', {
                  stem:
                    language === 'ko'
                      ? `${personal.dayMasterStemKr}(${personal.dayMasterStemHanja})`
                      : personal.dayMasterStemHanja,
                  elem: elemLabel(personal.dayMasterElement),
                })}
              </span>
              <span style={MINI_CHIP}>
                {tf('cal.personal.yongsin', { elem: elemLabel(personal.yongsin) })}
              </span>
              <span style={MINI_CHIP}>
                {tf('cal.personal.heesin', { elem: elemLabel(personal.heesin) })}
              </span>
              <span style={MINI_CHIP}>
                {tf('cal.personal.missing', {
                  list: personal.missingElements.length
                    ? personal.missingElements.map((el) => elemLabel(el)).join(', ')
                    : t('cal.personal.missingNone'),
                })}
              </span>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 11, lineHeight: 1.5, color: '#b9addd' }}>
              {t('cal.personal.note')}
            </p>
          </div>
        )}
      </section>

      {/* 이달의 TOP 3 길일 */}
      <section data-cal-top-section="1" style={{ marginTop: 12 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 8,
            marginBottom: 6,
            padding: '0 2px',
            flexWrap: 'wrap',
          }}
        >
          <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 800, color: '#ffe9a8' }}>
            ★ {t('cal.top.title')}
          </h3>
          <span style={{ fontSize: 11.5, color: '#c4b5e8' }}>
            {tf('cal.top.hint', { purpose: purposeLabel(purpose), month: monthTitle })}
          </span>
        </div>
        {topDays.length === 0 ? (
          <p style={{ margin: 0, fontSize: 12.5, color: '#c4b5e8' }}>{t('cal.top.empty')}</p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${Math.min(3, topDays.length)}, minmax(0, 1fr))`,
              gap: 6,
            }}
          >
            {topDays.map((d, i) => {
              const active = d.ymd === effectiveSelectedYmd
              const pal = gradePalette(d.grade)
              return (
                <button
                  key={d.ymd}
                  type="button"
                  data-cal-top={i + 1}
                  data-cal-top-ymd={d.ymd}
                  aria-pressed={active}
                  onClick={() => selectDay(d.ymd)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                    padding: '8px 4px 7px',
                    borderRadius: 14,
                    cursor: 'pointer',
                    background: active
                      ? 'linear-gradient(160deg, rgba(78,55,14,0.94) 0%, rgba(34,22,8,0.96) 100%)'
                      : 'linear-gradient(160deg, rgba(22,28,76,0.82) 0%, rgba(10,12,42,0.9) 100%)',
                    border: active ? '1.8px solid #f7d774' : '1px solid rgba(212,175,55,0.4)',
                    boxShadow: active ? '0 0 0 1px rgba(251,191,36,0.45), 0 6px 18px rgba(251,191,36,0.28)' : 'none',
                    minWidth: 0,
                  }}
                >
                  <span style={{ fontSize: 10.5, fontWeight: 900, color: '#f7d774' }}>
                    {tf('cal.top.rank', { n: i + 1 })}
                  </span>
                  <span
                    style={{
                      fontSize: 17,
                      fontWeight: 900,
                      color: '#fff3c4',
                      fontFamily: FONT_DISPLAY,
                      lineHeight: 1.1,
                    }}
                  >
                    {d.month}/{d.day}
                  </span>
                  <span style={{ fontSize: 11, color: '#d9c9a3' }}>{weekdays[d.dayOfWeek]}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                    <span
                      style={{
                        fontSize: 9.5,
                        fontWeight: 900,
                        lineHeight: 1,
                        padding: '2px 4px',
                        borderRadius: 999,
                        background: pal.badgeBg,
                        color: pal.badgeText,
                        border: `1px solid ${pal.border}`,
                      }}
                    >
                      {gradeShort[GRADE_INDEX[d.grade]]}
                    </span>
                    <span style={{ fontSize: 11.5, fontWeight: 800, color: pal.num, whiteSpace: 'nowrap' }}>
                      {tf('cal.top.score', { score: d.score })}
                    </span>
                  </span>
                  <span style={{ fontSize: 12, color: '#cbbfe9', fontFamily: FONT_DISPLAY, letterSpacing: '0.04em' }}>
                    {d.ganjiHanja}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* 월간 달력 */}
      <section
        data-cal-calendar="1"
        style={{ ...GLASS_CARD_STYLE, marginTop: 12, padding: '12px 10px 10px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
          <button
            type="button"
            data-cal="prev-month"
            aria-label={t('cal.prevMonth')}
            onClick={() => moveMonth(-1)}
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              flexShrink: 0,
              background: 'rgba(20,16,64,0.85)',
              border: '1px solid rgba(212,175,55,0.5)',
              color: '#ffe9a8',
              fontSize: 18,
              fontWeight: 900,
              cursor: 'pointer',
              lineHeight: 1,
            }}
          >
            {isRtl ? '›' : '‹'}
          </button>
          <h3
            data-cal="month-title"
            style={{
              flex: 1,
              margin: 0,
              textAlign: 'center',
              fontSize: 19,
              fontWeight: 900,
              fontFamily: FONT_DISPLAY,
              lineHeight: 1.2,
              ...GOLD_TEXT_STYLE,
            }}
          >
            {monthTitle}
          </h3>
          <button
            type="button"
            data-cal="next-month"
            aria-label={t('cal.nextMonth')}
            onClick={() => moveMonth(1)}
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              flexShrink: 0,
              background: 'rgba(20,16,64,0.85)',
              border: '1px solid rgba(212,175,55,0.5)',
              color: '#ffe9a8',
              fontSize: 18,
              fontWeight: 900,
              cursor: 'pointer',
              lineHeight: 1,
            }}
          >
            {isRtl ? '‹' : '›'}
          </button>
          <button
            type="button"
            data-cal="today"
            onClick={goToday}
            style={{
              flexShrink: 0,
              padding: '6px 10px',
              borderRadius: 999,
              background: 'rgba(20,16,64,0.85)',
              border: '1px solid rgba(212,175,55,0.55)',
              color: '#ffe9a8',
              fontSize: 10.5,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {t('cal.today')}
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            gap: 3,
            marginBottom: 4,
          }}
        >
          {weekdays.map((w, i) => (
            <div
              key={i}
              style={{
                textAlign: 'center',
                fontSize: 10,
                fontWeight: 800,
                color: i === 0 ? '#f08a9b' : i === 6 ? '#8fc4ff' : '#b9addd',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {w}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 3 }}>
          {cells.map((c) => {
            if (!c.inMonth || !c.info) {
              return (
                <div
                  key={c.ymd}
                  aria-hidden="true"
                  style={{
                    height: 52,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    color: 'rgba(255,255,255,0.16)',
                  }}
                >
                  {c.day}
                </div>
              )
            }
            const info = c.info
            const active = c.ymd === effectiveSelectedYmd
            const isToday = c.ymd === todayYmd
            const pal = gradePalette(info.grade)
            const aria = `${dateHeadingOf(info)} — ${t(`cal.grade.${info.grade}`)} ${tf('cal.detail.score', { score: info.score })}`
            return (
              <button
                key={c.ymd}
                type="button"
                data-cal-day={c.ymd}
                data-grade={info.grade}
                data-score={info.score}
                aria-pressed={active}
                aria-label={aria}
                onClick={() => selectDay(c.ymd)}
                style={{
                  position: 'relative',
                  height: 52,
                  borderRadius: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  padding: 0,
                  background: active
                    ? 'linear-gradient(160deg, rgba(92,66,16,0.96) 0%, rgba(44,26,8,0.98) 100%)'
                    : pal.bg,
                  border: active ? '2px solid #f7d774' : `1.2px solid ${pal.border}`,
                  boxShadow: active
                    ? '0 0 0 1px rgba(251,191,36,0.55), 0 6px 18px rgba(251,191,36,0.35)'
                    : info.grade === 'great'
                      ? '0 0 12px rgba(251,191,36,0.18)'
                      : 'none',
                  opacity: info.grade === 'caution' ? 0.8 : 1,
                  transition: 'transform 120ms ease',
                }}
              >
                <span
                  style={{
                    fontSize: 13.5,
                    fontWeight: 900,
                    lineHeight: 1,
                    color: active ? '#fff3c4' : pal.num,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {c.day}
                </span>
                <span
                  style={{
                    fontSize: 8.5,
                    fontWeight: 900,
                    lineHeight: 1,
                    padding: '1px 4px',
                    borderRadius: 999,
                    background: pal.badgeBg,
                    color: pal.badgeText,
                    border: `1px solid ${pal.border}`,
                    maxWidth: '100%',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {gradeShort[GRADE_INDEX[info.grade]]}
                </span>
                {isToday && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: 3,
                      right: 4,
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      background: '#f7d774',
                      boxShadow: '0 0 6px #fbbf24',
                    }}
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* 등급 범례 */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '6px 12px',
            marginTop: 10,
            paddingTop: 9,
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {GRADE_ORDER.map((g) => {
            const pal = gradePalette(g)
            return (
              <span
                key={g}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 10,
                  fontWeight: 700,
                  color: pal.num,
                  whiteSpace: 'nowrap',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    display: 'inline-block',
                    background: g === 'good' ? 'transparent' : pal.dot,
                    border: g === 'good' ? '1.5px solid #a99bff' : 'none',
                    boxSizing: 'border-box',
                  }}
                />
                {t(`cal.grade.${g}`)}
              </span>
            )
          })}
        </div>
      </section>

      {/* 선택 날짜 상세 카드 */}
      {selectedInfo ? (
        <section
          data-cal-detail="1"
          data-cal-detail-ymd={selectedInfo.ymd}
          style={{
            marginTop: 12,
            borderRadius: 20,
            padding: '14px 13px 15px',
            background:
              'linear-gradient(160deg, rgba(48,30,104,0.92) 0%, rgba(18,12,54,0.96) 58%, rgba(46,28,8,0.92) 100%)',
            border: '1.6px solid rgba(246,211,101,0.72)',
            boxShadow:
              '0 14px 36px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <h3
                data-cal="detail-date"
                style={{
                  margin: 0,
                  fontSize: 22,
                  fontWeight: 900,
                  fontFamily: FONT_DISPLAY,
                  lineHeight: 1.22,
                  ...GOLD_TEXT_STYLE,
                }}
              >
                {dateHeadingOf(selectedInfo)}
              </h3>
              <div style={{ display: 'flex', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
                {selectedInfo.ymd === todayYmd && (
                  <span style={MINI_CHIP_GOLD}>{t('cal.detail.todayTag')}</span>
                )}
                <span style={MINI_CHIP}>{purposeLabel(purpose)}</span>
                {personal && <span style={MINI_CHIP_GOLD}>{t('cal.personal.appliedTag')}</span>}
              </div>
            </div>
            <span data-cal="detail-grade" style={gradePillStyle(selectedInfo.grade)}>
              {t(`cal.grade.${selectedInfo.grade}`)} · {tf('cal.detail.score', { score: selectedInfo.score })}
            </span>
          </div>

          {/* 일진 */}
          <div
            data-cal="detail-ganji"
            style={{
              marginTop: 11,
              padding: '10px 12px',
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              background: 'rgba(8,12,38,0.55)',
              border: '1px solid rgba(212,175,55,0.32)',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.08em', color: '#c9b47a' }}>
                {t('cal.detail.ganjiLabel')}
              </div>
              <div
                data-cal="detail-ganji-value"
                style={{
                  fontSize: 24,
                  fontWeight: 900,
                  fontFamily: FONT_DISPLAY,
                  color: '#ffe9a8',
                  lineHeight: 1.25,
                }}
              >
                {tf('cal.detail.ganjiValue', {
                  hanja: selectedInfo.ganjiHanja,
                  korean: selectedInfo.ganjiKorean,
                })}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
              <span style={MINI_CHIP}>
                {tf('cal.detail.stemElem', { elem: elemLabel(selectedInfo.stemElement) })}
              </span>
              <span style={MINI_CHIP}>
                {tf('cal.detail.branchElem', { elem: elemLabel(selectedInfo.branchElement) })}
              </span>
            </div>
          </div>

          {/* 이 날의 기운 풀이 — 일진 오행·관계·내 사주 반영을 3~4줄로 풀어 설명 */}
          <div
            data-cal="detail-energy"
            style={{
              marginTop: 11,
              padding: '10px 12px',
              borderRadius: 14,
              background: 'rgba(8,12,38,0.5)',
              border: '1px solid rgba(212,175,55,0.28)',
            }}
          >
            <h4 style={{ margin: '0 0 5px', fontSize: 13.5, fontWeight: 900, color: '#f7d774' }}>
              ✦ {t('cal.detail.energyTitle')}
            </h4>
            <div data-cal="detail-energy-lines" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <p data-cal-energy="lead" dir="auto" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.62, color: '#f1ecff' }}>
                {tf(`cal.energy.lead.${selectedInfo.grade}`, {
                  ganji: selectedInfo.ganjiHanja,
                  score: selectedInfo.score,
                })}
              </p>
              <p data-cal-energy="flow" dir="auto" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.62, color: '#f1ecff' }}>
                {tf(`cal.energy.flow.${dayFlowKindOf(selectedInfo)}`, {
                  stem: elemLabel(selectedInfo.stemElement),
                  branch: elemLabel(selectedInfo.branchElement),
                })}
              </p>
              <p data-cal-energy="personal" dir="auto" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.62, color: '#e3d9ff' }}>
                {personal
                  ? tf('cal.energy.personal.on', {
                      stem:
                        language === 'ko'
                          ? `${personal.dayMasterStemKr}(${personal.dayMasterStemHanja})`
                          : personal.dayMasterStemHanja,
                      yongsin: elemLabel(personal.yongsin),
                      heesin: elemLabel(personal.heesin),
                    })
                  : t('cal.energy.personal.off')}
              </p>
              <p data-cal-energy="verdict" dir="auto" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.62, color: '#ffe9a8', fontWeight: 700 }}>
                {t(`cal.energy.verdict.${selectedInfo.grade}`)}
              </p>
            </div>
          </div>

          {/* 추천 이유 + 짧은 근거 설명 */}
          <div style={{ marginTop: 12 }}>
            <h4 style={{ margin: '0 0 5px', fontSize: 13.5, fontWeight: 900, color: '#f7d774' }}>
              ★ {t('cal.detail.reasonTitle')}
            </h4>
            <ul
              data-cal="detail-reasons"
              data-cal-personal-reason={personal ? '1' : '0'}
              style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}
            >
              {buildReasonItems(selectedInfo, 3).map((item, i) => (
                <li
                  key={i}
                  data-cal-reason-index={i}
                  data-cal-reason-code={item.code}
                  data-cal-reason-personal={personal && i === 0 ? '1' : undefined}
                  style={{
                    display: 'flex',
                    gap: 6,
                    fontSize: 14,
                    lineHeight: 1.62,
                    color: '#f1ecff',
                    ...(personal && i === 0
                      ? {
                          padding: '5px 8px',
                          borderRadius: 10,
                          background: 'rgba(251,191,36,0.12)',
                          border: '1px solid rgba(251,191,36,0.42)',
                          fontWeight: 700,
                        }
                      : {}),
                  }}
                >
                  <span aria-hidden="true" style={{ color: '#f7d774', flexShrink: 0 }}>
                    ✦
                  </span>
                  <span dir="auto" style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
                    <span>{item.text}</span>
                    <span
                      data-cal-reason-why="1"
                      style={{ fontSize: 12.2, lineHeight: 1.55, color: '#bfb5e6', fontWeight: 500, overflowWrap: 'anywhere', wordBreak: 'break-word' }}
                    >
                      {item.why}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* 잘 맞는 행동 · 활용 팁 */}
          <div data-cal="detail-tips" style={{ marginTop: 12 }}>
            <h4 style={{ margin: '0 0 5px', fontSize: 13.5, fontWeight: 900, color: '#f7d774' }}>
              ✓ {t('cal.detail.tipsTitle')}
            </h4>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
              {[0, 1, 2].map((i) => (
                <li
                  key={i}
                  data-cal-tip-index={i}
                  style={{ display: 'flex', gap: 7, fontSize: 14, lineHeight: 1.62, color: '#f1ecff' }}
                >
                  <span aria-hidden="true" style={{ color: '#f7d774', fontWeight: 900, flexShrink: 0 }}>
                    {i + 1}.
                  </span>
                  <span dir="auto" style={{ minWidth: 0, overflowWrap: 'anywhere', wordBreak: 'break-word' }}>{t(`cal.tip.${purpose}.${i}`)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 피할 점 · 주의사항 */}
          <div style={{ marginTop: 10 }}>
            <h4 style={{ margin: '0 0 5px', fontSize: 13.5, fontWeight: 900, color: '#e6b3c0' }}>
              ✕ {t('cal.detail.avoidTitle')}
            </h4>
            <ul
              data-cal="detail-avoids"
              style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}
            >
              {buildAvoidItems(selectedInfo).map((item, i) => (
                <li
                  key={i}
                  data-cal-avoid-kind={item.kind}
                  style={{
                    display: 'flex',
                    gap: 6,
                    fontSize: 13.5,
                    lineHeight: 1.62,
                    color: item.kind === 'head' ? '#d6cdf2' : '#c9bfe6',
                  }}
                >
                  <span aria-hidden="true" style={{ color: '#e6b3c0', flexShrink: 0 }}>
                    {item.kind === 'head' ? '✕' : '•'}
                  </span>
                  <span dir="auto" style={{ minWidth: 0, overflowWrap: 'anywhere', wordBreak: 'break-word' }}>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 추천 시간대 + 시간대별 활용 가이드 */}
          <div style={{ marginTop: 12 }}>
            <h4 style={{ margin: '0 0 6px', fontSize: 13.5, fontWeight: 900, color: '#f7d774' }}>
              ◷ {t('cal.detail.timeTitle')}
            </h4>
            <div data-cal="detail-hours" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              {selectedInfo.bestHours.map((h) => (
                <div
                  key={h.branchIndex}
                  data-cal-hour={h.branchHanja}
                  style={{
                    padding: '9px 8px',
                    borderRadius: 12,
                    background: 'rgba(15,23,52,0.7)',
                    border: '1px solid rgba(212,175,55,0.34)',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 800,
                      color: '#ffe9a8',
                      fontVariantNumeric: 'tabular-nums',
                      whiteSpace: 'normal',
                      overflowWrap: 'anywhere',
                      lineHeight: 1.35,
                    }}
                  >
                    {tf('cal.detail.timeFormat', {
                      start: h.start,
                      end: h.end,
                      branchKr: h.branchKr,
                      branchHanja: h.branchHanja,
                    })}
                  </div>
                  <div
                    data-cal-hour-guide="1"
                    style={{ marginTop: 4, fontSize: 11.8, lineHeight: 1.5, color: '#cfc3ee', fontWeight: 500, whiteSpace: 'normal', overflowWrap: 'anywhere' }}
                  >
                    {t(`cal.hourGuide.${h.branchIndex}`)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            data-cal="share-open"
            onClick={handleOpenShare}
            style={{
              marginTop: 14,
              width: '100%',
              minHeight: 48,
              padding: '10px 12px',
              borderRadius: 15,
              border: '1px solid rgba(255,255,255,0.55)',
              background: 'linear-gradient(135deg,#fff3c4 0%,#f7d774 42%,#d4af37 100%)',
              color: '#33230a',
              fontSize: 14,
              fontWeight: 900,
              lineHeight: 1.3,
              textAlign: 'center',
              whiteSpace: 'normal',
              overflowWrap: 'anywhere',
              cursor: 'pointer',
              boxShadow: '0 8px 22px rgba(212,175,55,0.32), inset 0 1px 0 rgba(255,255,255,0.7)',
            }}
          >
            ✦ {t('cal.detail.shareCta')}
          </button>
        </section>
      ) : (
        <p style={{ margin: '14px 0 0', textAlign: 'center', fontSize: 11.5, color: '#c4b5e8' }}>
          {t('cal.detail.empty')}
        </p>
      )}

      {/* 전통 참고 안내 */}
      <p
        data-cal="disclaimer"
        style={{ margin: '14px 4px 0', fontSize: 11, lineHeight: 1.65, color: '#9d94bd', textAlign: 'center' }}
      >
        {t('cal.disclaimer')}
      </p>

      {/* 카드 저장 모달 — 홈 컨테이너의 backdropFilter/transform을 피해 body로 포털 렌더 */}
      {shareOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            dir={textDir}
            data-cal-share-dialog="1"
            data-cal-remote={shareRemote ? 'ready' : shareUploading ? 'uploading' : 'idle'}
            data-cal-page-url={shareRemote?.pageUrl ?? ''}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 80,
              background: 'rgba(3,6,20,0.82)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              padding: '18px 14px',
              overflowY: 'auto',
              WebkitOverflowScrolling: 'touch',
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeShareModal()
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: 380,
                margin: 'auto 0',
                ...GLASS_CARD_STYLE,
                padding: '14px 14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                alignItems: 'center',
              }}
            >
              <h3 dir="auto" style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#ffe9a8' }}>
                {t('cal.share.title')}
              </h3>
              {shareBusy && (
                <div role="status" style={{ padding: '36px 0', fontSize: 12, color: '#d9cdf7' }}>
                  {t('cal.share.generating')}
                </div>
              )}
              {shareError && !shareBusy && (
                <div role="alert" style={{ padding: '24px 0', fontSize: 12, color: '#fda4af', fontWeight: 700 }}>
                  {t('cal.share.error')}
                </div>
              )}
              {shareDataUrl && !shareBusy && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={isWebViewApp && shareRemote ? shareRemote.viewUrl : shareDataUrl}
                    alt={t('cal.share.title')}
                    data-cal="share-preview"
                    style={{
                      maxHeight: '52dvh',
                      width: 'auto',
                      maxWidth: '100%',
                      borderRadius: 14,
                      border: '1px solid rgba(212,175,55,0.55)',
                      boxShadow: '0 12px 30px rgba(2,6,24,0.6)',
                      WebkitTouchCallout: 'default',
                      userSelect: 'auto',
                    }}
                  />
                  {isWebViewApp ? (
                    <>
                      <p
                        data-cal="share-hint"
                        dir="auto"
                        style={{
                          fontSize: 10.5,
                          lineHeight: 1.45,
                          color: '#c4b5e8',
                          textAlign: 'center',
                          margin: 0,
                        }}
                      >
                        {t('cal.share.webviewHint')}
                      </p>
                      {shareUploading && !shareRemote && (
                        <p
                          data-cal="share-preparing"
                          role="status"
                          aria-live="polite"
                          dir="auto"
                          style={{
                            fontSize: 10.5,
                            lineHeight: 1.4,
                            color: '#f7e7a8',
                            textAlign: 'center',
                            margin: 0,
                          }}
                        >
                          {t('cal.share.preparingUrl')}
                        </p>
                      )}
                    </>
                  ) : (
                    <p
                      data-cal="share-hint"
                      dir="auto"
                      style={{
                        fontSize: 10.5,
                        lineHeight: 1.45,
                        color: '#c4b5e8',
                        textAlign: 'center',
                        margin: 0,
                      }}
                    >
                      {t('cal.share.hint')}
                    </p>
                  )}
                  {shareNotice && (
                    <div
                      role="status"
                      aria-live="polite"
                      data-cal="share-toast"
                      dir="auto"
                      style={{
                        width: '100%',
                        borderRadius: 12,
                        padding: '9px 11px',
                        background:
                          'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 68%, #c99a24 100%)',
                        border: '1px solid rgba(255,246,208,0.9)',
                        color: '#2a1a03',
                        fontSize: 11.5,
                        fontWeight: 800,
                        lineHeight: 1.4,
                        textAlign: 'center',
                        boxShadow: '0 8px 22px rgba(251,191,36,0.34), inset 0 1px 0 rgba(255,255,255,0.7)',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {shareNotice}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 6, width: '100%' }}>
                    <button
                      type="button"
                      data-cal="share-download"
                      onClick={handleDownloadCard}
                      style={{
                        flex: 1,
                        height: 40,
                        borderRadius: 13,
                        border: '1px solid rgba(255,255,255,0.5)',
                        background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
                        color: '#33230a',
                        fontWeight: 900,
                        fontSize: 12.5,
                        cursor: 'pointer',
                      }}
                    >
                      ⬇ {t('cal.share.download')}
                    </button>
                    <button
                      type="button"
                      data-cal="share-native"
                      onClick={handleNativeShareCard}
                      style={{
                        flex: 1,
                        height: 40,
                        borderRadius: 13,
                        background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                        border: '1.3px solid rgba(212,175,55,0.6)',
                        color: '#f7e7a8',
                        fontWeight: 800,
                        fontSize: 12.5,
                        cursor: 'pointer',
                      }}
                    >
                      ↗ {t('cal.share.share')}
                    </button>
                  </div>
                  {isWebViewApp && (
                    <div style={{ display: 'flex', gap: 6, width: '100%' }}>
                      <button
                        type="button"
                        data-cal="share-copy-url"
                        onClick={handleCopyShareUrl}
                        style={{
                          flex: 1,
                          height: 38,
                          borderRadius: 12,
                          background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                          border: '1.3px solid rgba(212,175,55,0.6)',
                          color: '#f7e7a8',
                          fontWeight: 800,
                          fontSize: 12,
                          cursor: 'pointer',
                        }}
                      >
                        ⧉ {t('cal.share.copyUrl')}
                      </button>
                      <a
                        data-cal="share-open-url"
                        href={shareRemote ? shareRemote.pageUrl : undefined}
                        onClick={(e) => {
                          e.preventDefault()
                          void handleOpenShareUrl()
                        }}
                        style={{
                          flex: 1,
                          height: 38,
                          borderRadius: 12,
                          boxSizing: 'border-box',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                          border: '1.3px solid rgba(212,175,55,0.6)',
                          color: '#f7e7a8',
                          fontWeight: 800,
                          fontSize: 12,
                          cursor: 'pointer',
                          textDecoration: 'none',
                          opacity: shareRemote ? 1 : 0.72,
                        }}
                      >
                        ↗ {t('cal.share.openUrl')}
                      </a>
                    </div>
                  )}
                </>
              )}
              <button
                type="button"
                data-cal="share-close"
                onClick={closeShareModal}
                style={{
                  width: '100%',
                  height: 36,
                  borderRadius: 12,
                  background: 'rgba(28,14,58,0.85)',
                  color: '#e9d9a3',
                  border: '1px solid rgba(212,175,55,0.42)',
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                {t('cal.share.close')}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
