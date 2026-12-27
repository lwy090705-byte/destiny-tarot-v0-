"use client"

/**
 * 2027 신년운세 (정미년) — 연간 총운 + 1~12월 월별 운세
 * ─────────────────────────────────────────────────────────────
 * - 입력된 생년월일시로 `computeSajuChart`(만세력)를 계산해 그 결과만 사용한다.
 * - 점수·행운 요소는 `lib/new-year-fortune-2027.ts`, 해석 문장은
 *   17개국어 사주 문장 팩(`lib/saju-interpretation.ts`)에서 가져온다.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLanguage } from '@/lib/language-context'
import { usePoints } from '@/lib/points-context'
import { usePremium } from '@/lib/use-premium'
import { shouldSkipFortunePointCharge } from '@/lib/premium-access'
import { IS_PLAYSTORE } from '@/lib/platform'
import { PointsInsufficientModal } from '@/components/points-insufficient-modal'
import { computeSajuChart } from '@/lib/saju-engine'
import { getElementInfo } from '@/lib/saju'
import { getSajuContent } from '@/lib/saju-content'
import { getFortuneContentLanguage } from '@/lib/fortune-generator'
import {
  buildMonthlySajuText,
  buildNewYearDomainTexts,
  buildYearlySajuText,
} from '@/lib/saju-interpretation'
import {
  NEW_YEAR_2027,
  buildNewYearFortune2027,
  monthlyCategoryForGroup,
  type NewYearDomain,
  type ScoreBand,
} from '@/lib/new-year-fortune-2027'
import {
  buildSajuSeedKey,
  hashSeedKeyToNumber,
  userProfileToFortuneContext,
} from '@/lib/fortune-seed'

interface NewYearFortuneSectionProps {
  profileId?: string
  userCode?: string
  nickname?: string
  hasProfile: boolean
  birthYear: number
  birthMonth: number
  birthDay: number
  birthHour?: number
  gender: 'male' | 'female'
  name?: string
  calendarType: 'solar' | 'lunar'
}

const CARD_STYLE = {
  background: 'linear-gradient(180deg, rgba(23,34,80,0.72) 0%, rgba(10,16,44,0.82) 100%)',
  border: '1.5px solid rgba(212,175,55,0.42)',
  boxShadow: '0 12px 34px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
  backdropFilter: 'blur(10px)',
} as const

const SOFT_STYLE = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(212,175,55,0.22)',
} as const

const DOMAIN_ORDER: NewYearDomain[] = ['wealth', 'career', 'love', 'health']

function bandColor(band: ScoreBand): { bg: string; fg: string; border: string } {
  if (band === 'good') return { bg: 'rgba(34,197,94,0.18)', fg: '#86efac', border: '1px solid rgba(134,239,172,0.45)' }
  if (band === 'careful') return { bg: 'rgba(244,63,94,0.18)', fg: '#fda4af', border: '1px solid rgba(253,164,175,0.45)' }
  return { bg: 'rgba(148,163,184,0.18)', fg: '#dbe4f0', border: '1px solid rgba(203,213,225,0.35)' }
}

function barGradient(band: ScoreBand): string {
  if (band === 'good') return 'linear-gradient(90deg, #f7c948 0%, #f59e0b 60%, #fb923c 100%)'
  if (band === 'careful') return 'linear-gradient(90deg, #a78bfa 0%, #f472b6 100%)'
  return 'linear-gradient(90deg, #93c5fd 0%, #818cf8 100%)'
}

export function NewYearFortuneSection({
  profileId,
  userCode,
  nickname,
  hasProfile,
  birthYear,
  birthMonth,
  birthDay,
  birthHour,
  gender,
  name,
  calendarType,
}: NewYearFortuneSectionProps) {
  const { language, t } = useLanguage()
  const contentLanguage = getFortuneContentLanguage(language)
  const pack = getSajuContent(contentLanguage)

  const initialMonth = useMemo(() => {
    const now = new Date()
    return now.getFullYear() === NEW_YEAR_2027 ? now.getMonth() + 1 : 1
  }, [])
  const [selectedMonth, setSelectedMonth] = useState(initialMonth)

  /* ── 2027 신년운세 유료화 (Play 스토어 빌드 전용) ────────────────────────
   * 무료 요약(총운 점수·가장 좋은 달·주의할 달·영역별 점수)은 열려 있고,
   * 연간 총운 해석·4개 영역 상세·행운 요소·주의점·1~12월 월별 운세는
   * 프로필당 1회 30P 결제로 연다(같은 프로필은 2027년 내내 다시 볼 때 추가 차감 없음).
   * 프리미엄(무제한 운세) 이용 중이면 포인트 차감 없이 열린다.
   * Pi 빌드(본진)는 지금처럼 무료이다. */
  const NEW_YEAR_FULL_COST = 30
  const { deductPoints, hasEnoughPoints, points } = usePoints()
  const { premium } = usePremium()
  const skipNewYearPointCharge = shouldSkipFortunePointCharge(premium, 'myungli')
  const [unlocked, setUnlocked] = useState(false)
  const [unlockHydrated, setUnlockHydrated] = useState(false)
  const [showPointsModal, setShowPointsModal] = useState(false)
  const [retryUnlockAfterAd, setRetryUnlockAfterAd] = useState(false)
  const unlockStorageKey = useMemo(
    () =>
      [
        'ny2027-unlocked',
        profileId ?? '',
        userCode ?? '',
        nickname ?? '',
        birthYear,
        birthMonth,
        birthDay,
        birthHour ?? 'x',
        calendarType,
        gender,
      ].join('|'),
    [profileId, userCode, nickname, birthYear, birthMonth, birthDay, birthHour, calendarType, gender]
  )

  useEffect(() => {
    if (!IS_PLAYSTORE) {
      setUnlockHydrated(true)
      return
    }
    try {
      setUnlocked(localStorage.getItem(unlockStorageKey) === '1')
    } catch {
      setUnlocked(false)
    }
    setUnlockHydrated(true)
  }, [unlockStorageKey])

  const unlockFull = useCallback(() => {
    if (unlocked) return
    if (!hasEnoughPoints(NEW_YEAR_FULL_COST)) {
      setRetryUnlockAfterAd(false)
      setShowPointsModal(true)
      return
    }
    const ok = deductPoints(NEW_YEAR_FULL_COST, {
      point_type: 'fortune_newyear',
      description: '2027 New Year fortune — full reading',
    })
    if (!ok) {
      setShowPointsModal(true)
      return
    }
    try {
      localStorage.setItem(unlockStorageKey, '1')
    } catch {
      /* ignore */
    }
    setUnlocked(true)
    setRetryUnlockAfterAd(false)
  }, [unlocked, hasEnoughPoints, deductPoints, unlockStorageKey])

  // 부족 팝업에서 광고 +20P를 받아 포인트가 충분해지면 팝업이 닫힌 뒤 바로 이어서 결제·열람한다.
  useEffect(() => {
    if (!retryUnlockAfterAd) return
    if (!hasEnoughPoints(NEW_YEAR_FULL_COST)) {
      if (!showPointsModal) setRetryUnlockAfterAd(false)
      return
    }
    unlockFull()
  }, [retryUnlockAfterAd, points, hasEnoughPoints, showPointsModal, unlockFull])

  const model = useMemo(() => {
    if (!hasProfile) return null
    try {
      const chart = computeSajuChart(birthYear, birthMonth, birthDay, birthHour, {
        isLunar: calendarType === 'lunar',
        gender,
      })
      const seedInput = userProfileToFortuneContext(
        {
          id: profileId ?? `ny2027-${birthYear}-${birthMonth}-${birthDay}-${birthHour ?? 'x'}`,
          name: name?.trim() ? name : 'user',
          birthYear,
          birthMonth,
          birthDay,
          birthHour,
          calendarType,
          gender,
        },
        { userCode, nickname }
      )
      const seed = hashSeedKeyToNumber(
        buildSajuSeedKey(seedInput, 'yearly', {
          year: NEW_YEAR_2027,
          category: 'total',
          fortuneType: 'yearly',
        })
      )
      const report = buildNewYearFortune2027(chart, seed)
      const annualText = buildYearlySajuText({
        chart,
        year: NEW_YEAR_2027,
        category: 'total',
        language,
        seed,
      })
      const domainTexts = buildNewYearDomainTexts({
        chart,
        year: NEW_YEAR_2027,
        language,
        seed,
      })
      return { chart, report, annualText, domainTexts }
    } catch (error) {
      console.error('[new-year-2027] calculation failed', error)
      return null
    }
  }, [
    hasProfile,
    birthYear,
    birthMonth,
    birthDay,
    birthHour,
    gender,
    calendarType,
    profileId,
    name,
    userCode,
    nickname,
    language,
  ])

  const monthText = useMemo(() => {
    if (!model) return ''
    const monthFortune = model.report.months[selectedMonth - 1]
    if (!monthFortune) return ''
    return buildMonthlySajuText({
      chart: model.chart,
      year: NEW_YEAR_2027,
      month: selectedMonth,
      category: monthlyCategoryForGroup(monthFortune.group),
      language,
      seed: model.report.seed,
    })
  }, [model, selectedMonth, language])

  const monthName = useMemo(() => {
    let formatter: Intl.DateTimeFormat | null = null
    try {
      formatter = new Intl.DateTimeFormat(language, { month: 'short' })
    } catch {
      formatter = null
    }
    return (month: number) =>
      formatter ? formatter.format(new Date(NEW_YEAR_2027, month - 1, 1)) : `${month}`
  }, [language])

  if (!model) {
    return (
      <div className="rounded-3xl p-6 text-center" style={CARD_STYLE}>
        <p className="text-2xl" aria-hidden>
          🌙
        </p>
        <h3 className="mt-2 text-[15px] font-extrabold" style={{ color: '#ffe9a8' }}>
          {t('ny2027.noProfile.title')}
        </h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: '#cfc4ea' }}>
          {t('ny2027.noProfile.body')}
        </p>
      </div>
    )
  }

  const { report, annualText, domainTexts } = model
  const selected = report.months[selectedMonth - 1]
  const monthCategory = selected ? monthlyCategoryForGroup(selected.group) : 'wealth'
  const luckyColor = getElementInfo(report.lucky.colorElement, language)
  const luckyDirection = getElementInfo(report.lucky.directionElement, language)
  const locked = IS_PLAYSTORE && !skipNewYearPointCharge && (!unlockHydrated || !unlocked)

  return (
    <>
    <div className="space-y-3.5">
      {/* ── 연간 총운 헤더 ───────────────────────────────────────── */}
      <div className="rounded-3xl p-4" style={CARD_STYLE}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold tracking-[0.18em]" style={{ color: '#f7e7a8' }}>
              2027 · {report.yearPillar.hanja}
            </p>
            <h3 className="lux-gold-text mt-0.5 text-[20px] font-extrabold leading-tight">
              {t('ny2027.title')}
            </h3>
            <p className="mt-1 text-[11.5px] leading-snug" style={{ color: '#bfb3dd' }}>
              {t('ny2027.subtitle')}
            </p>
          </div>

          <div
            className="flex h-[74px] w-[74px] flex-none flex-col items-center justify-center rounded-full"
            style={{
              background: 'radial-gradient(circle at 50% 30%, rgba(251,191,36,0.28) 0%, rgba(15,23,52,0.9) 70%)',
              border: '1.5px solid rgba(251,191,36,0.75)',
              boxShadow: '0 0 22px rgba(251,191,36,0.25), inset 0 1px 0 rgba(255,255,255,0.2)',
            }}
            aria-label={`${t('ny2027.overall')} ${report.overallScore}/10`}
          >
            <span className="text-[22px] font-extrabold leading-none" style={{ color: '#ffe9a8' }}>
              {report.overallScore}
            </span>
            <span className="mt-0.5 text-[9.5px]" style={{ color: '#cdbfe6' }}>
              /10
            </span>
          </div>
        </div>

        {/* 원국 요약 칩 */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-full px-2 py-0.5 text-[11.5px]" style={{ background: 'rgba(124,58,237,0.22)', border: '1px solid rgba(196,181,253,0.35)', color: '#e9dcff' }}>
            {t('ny2027.dayMaster')} {report.dayMaster.hanja}{language === 'ko' ? `(${report.dayMaster.korean})` : ''} · {pack.elements[report.dayMaster.element]}
          </span>
          <span className="rounded-full px-2 py-0.5 text-[11.5px]" style={{ background: 'rgba(59,130,246,0.18)', border: '1px solid rgba(147,197,253,0.35)', color: '#dbeafe' }}>
            {pack.strength[report.strength]}
          </span>
          <span className="rounded-full px-2 py-0.5 text-[11.5px]" style={{ background: 'rgba(251,191,36,0.16)', border: '1px solid rgba(251,191,36,0.4)', color: '#ffe9a8' }}>
            {pack.tenGodNames[report.yearTenGod]}
          </span>
        </div>

        <div className="mt-3 rounded-2xl p-3" style={SOFT_STYLE}>
          <p className="mb-1 text-[12.5px] font-bold" style={{ color: '#f7e7a8' }}>
            ✦ {t('ny2027.overall')}
          </p>
          {locked ? (
            <p className="text-[14px] leading-[1.7]" style={{ color: '#cfc4ea' }}>
              <span
                className="mr-1.5 inline-block rounded-full px-1.5 py-px text-[9.5px] font-black align-middle"
                style={{ background: 'rgba(251,191,36,0.18)', border: '1px solid rgba(251,191,36,0.45)', color: '#ffe9a8' }}
              >
                {t('ny2027.paywall.freePreview')}
              </span>
              {report.overallScore}/10
            </p>
          ) : (
            <p className="whitespace-pre-line text-[14px] leading-[1.7]" style={{ color: '#ded4f3' }}>
              {annualText}
            </p>
          )}
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <div className="rounded-xl px-2.5 py-1.5 text-center" style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(134,239,172,0.3)' }}>
            <p className="text-[10.5px]" style={{ color: '#a7f3c8' }}>
              {t('ny2027.bestMonth')}
            </p>
            <p className="text-[14px] font-bold" style={{ color: '#eafff2' }}>
              {monthName(report.bestMonth)}
            </p>
          </div>
          <div className="rounded-xl px-2.5 py-1.5 text-center" style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(253,164,175,0.3)' }}>
            <p className="text-[10.5px]" style={{ color: '#fecdd6' }}>
              {t('ny2027.cautionMonth')}
            </p>
            <p className="text-[14px] font-bold" style={{ color: '#fff1f3' }}>
              {monthName(report.cautionMonth)}
            </p>
          </div>
        </div>
      </div>

      {/* ── 4개 영역 ─────────────────────────────────────────────── */}
      <div className="space-y-2.5">
        {DOMAIN_ORDER.map((domain) => {
          const fortune = report.domains.find((item) => item.key === domain)
          if (!fortune) return null
          const colors = bandColor(fortune.band)
          return (
            <div key={domain} className="rounded-2xl p-3.5" style={CARD_STYLE}>
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-[15px] font-extrabold" style={{ color: '#f4ecff' }}>
                  {t(`ny2027.domain.${domain}`)}
                </h4>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full px-1.5 py-[1px] text-[11px] font-bold" style={{ background: colors.bg, color: colors.fg, border: colors.border }}>
                    {t(`ny2027.band.${fortune.band}`)}
                  </span>
                  <span className="text-[13px] font-bold" style={{ color: '#ffe9a8' }}>
                    {fortune.score}
                    <span className="text-[11px] font-normal" style={{ color: '#b9add6' }}>
                      /10
                    </span>
                  </span>
                </div>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(8, fortune.score * 10)}%`, background: barGradient(fortune.band) }}
                />
              </div>
              {locked ? (
                <p className="mt-2 text-[13.5px] leading-[1.7]" style={{ color: 'rgba(207,196,234,0.5)' }}>🔒 ···</p>
              ) : (
                <p className="mt-2 text-[13.5px] leading-[1.7]" style={{ color: '#d9d0ee' }}>
                  {domainTexts[domain]}
                </p>
              )}
            </div>
          )
        })}
      </div>

      {locked ? (
        /* ── 잠금 안내 (Play 스토어 빌드 · 30P 유료) ─────────────── */
        <div className="rounded-3xl p-4" style={CARD_STYLE} data-testid="ny2027-paywall">
          <div className="flex items-center gap-2">
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-black"
              style={{ background: 'linear-gradient(135deg, #f7e7a8 0%, #d4af37 100%)', color: '#3a2400' }}
            >
              {t('ny2027.banner.badge')}
            </span>
            <h4 className="lux-gold-text text-[15px] font-extrabold">{t('ny2027.paywall.title')}</h4>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed" style={{ color: '#d9d0ee' }}>
            {t('ny2027.paywall.body')}
          </p>
          <button
            type="button"
            onClick={unlockFull}
            data-testid="ny2027-unlock-btn"
            className="mt-3 w-full rounded-xl py-3 text-[14px] font-black text-[#2a1d04] transition-all hover:brightness-110 active:scale-[0.99]"
            style={{
              background: 'linear-gradient(180deg, #fbe7a1 0%, #f4cf6a 38%, #d9a93c 72%, #b8862a 100%)',
              boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.6)',
            }}
          >
            {t('ny2027.paywall.cta')}
          </button>
          <p className="mt-2 text-center text-[10.5px] leading-relaxed" style={{ color: '#a99cc9' }}>
            {t('ny2027.paywall.note')}
          </p>
        </div>
      ) : (
      <>
      {/* ── 행운 요소 · 주의점 ───────────────────────────────────── */}
      <div className="rounded-2xl p-3.5" style={CARD_STYLE}>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-[10px]" style={{ color: '#b9add6' }}>
              {t('ny2027.lucky.color')}
            </p>
            <p className="mt-0.5 text-[12px] font-bold leading-snug" style={{ color: '#fff3cf' }}>
              {luckyColor.color}
            </p>
          </div>
          <div>
            <p className="text-[10px]" style={{ color: '#b9add6' }}>
              {t('ny2027.lucky.direction')}
            </p>
            <p className="mt-0.5 text-[12px] font-bold leading-snug" style={{ color: '#fff3cf' }}>
              {luckyDirection.direction}
            </p>
          </div>
          <div>
            <p className="text-[10px]" style={{ color: '#b9add6' }}>
              {t('ny2027.lucky.number')}
            </p>
            <p className="mt-0.5 text-[12px] font-bold leading-snug" style={{ color: '#fff3cf' }}>
              {report.lucky.numbers}
            </p>
          </div>
        </div>

        <div className="mt-3 rounded-xl p-2.5" style={{ background: 'rgba(244,63,94,0.10)', border: '1px solid rgba(253,164,175,0.28)' }}>
          <p className="mb-0.5 text-[11px] font-bold" style={{ color: '#fecdd6' }}>
            ⚠ {t('ny2027.caution')}
          </p>
          <p className="text-[12px] leading-relaxed" style={{ color: '#f6e3e7' }}>
            {report.cautions.map((key) => t(`ny2027.caution.${key}`)).join(' ')}
          </p>
        </div>
      </div>

      {/* ── 월별 운세 ───────────────────────────────────────────── */}
      <div className="rounded-3xl p-3.5" style={CARD_STYLE}>
        <div className="mb-1 flex items-center gap-1.5">
          <span className="text-[12px]" style={{ color: '#f7e7a8' }} aria-hidden>
            ✦
          </span>
          <h4 className="lux-gold-text text-[15px] font-extrabold">{t('ny2027.monthly.title')}</h4>
        </div>
        <p className="mb-2.5 text-[11px] leading-snug" style={{ color: '#b9add6' }}>
          {t('ny2027.monthly.hint')}
        </p>

        <div className="grid grid-cols-4 gap-1.5">
          {report.months.map((monthFortune) => {
            const isActive = monthFortune.month === selectedMonth
            const colors = bandColor(monthFortune.band)
            return (
              <button
                key={monthFortune.month}
                type="button"
                onClick={() => setSelectedMonth(monthFortune.month)}
                aria-pressed={isActive}
                className="rounded-xl px-1 py-1.5 transition-all active:scale-[0.96]"
                style={{
                  background: isActive
                    ? 'linear-gradient(180deg, rgba(251,191,36,0.30) 0%, rgba(124,58,237,0.28) 100%)'
                    : 'rgba(255,255,255,0.05)',
                  border: isActive ? '1.5px solid rgba(251,191,36,0.9)' : '1px solid rgba(212,175,55,0.24)',
                  boxShadow: isActive ? '0 0 14px rgba(251,191,36,0.28)' : 'none',
                }}
              >
                <span className="block text-[11px] font-bold leading-tight" style={{ color: isActive ? '#fff6dc' : '#e6ddf6' }}>
                  {monthName(monthFortune.month)}
                </span>
                <span className="mt-0.5 block text-[10px] font-semibold leading-tight" style={{ color: colors.fg }}>
                  {monthFortune.score}
                </span>
              </button>
            )
          })}
        </div>

        {selected && (
          <div className="mt-3 rounded-2xl p-3" style={{ background: 'rgba(11,16,44,0.6)', border: '1px solid rgba(212,175,55,0.35)' }}>
            <div className="flex items-center justify-between gap-2">
              <h5 className="flex items-baseline gap-1.5 text-[14px] font-extrabold" style={{ color: '#ffe9a8' }}>
                {monthName(selected.month)}
                <span className="text-[11px] font-semibold" style={{ color: '#e9dcff' }} title={t('ny2027.month.ganji')}>
                  · {selected.ganjiHanja}
                </span>
              </h5>
              <span className="text-[12px] font-bold" style={{ color: '#ffe9a8' }}>
                {selected.score}
                <span className="text-[10px] font-normal" style={{ color: '#b9add6' }}>
                  /10
                </span>
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <span className="rounded-full px-2 py-0.5 text-[10.5px]" style={{ background: 'rgba(124,58,237,0.24)', border: '1px solid rgba(196,181,253,0.35)', color: '#efe6ff' }}>
                {t('ny2027.month.keyword')}: {pack.tenGodNames[selected.tenGod]} · {pack.categoryLabels[monthCategory]}
              </span>
              <span className="rounded-full px-2 py-0.5 text-[10.5px]" style={{ background: bandColor(selected.band).bg, color: bandColor(selected.band).fg, border: bandColor(selected.band).border }}>
                {t(`ny2027.band.${selected.band}`)}
              </span>
            </div>

            <p className="mt-2 text-[11px] font-bold" style={{ color: '#c8bce6' }}>
              {t('ny2027.month.flow')}
            </p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed" style={{ color: '#e2daf4' }}>
              {monthText}
            </p>
          </div>
        )}
      </div>
      {IS_PLAYSTORE && (
        <p className="text-center text-[10.5px] leading-relaxed" style={{ color: '#a99cc9' }}>
          {t('ny2027.paywall.unlockedNote')}
        </p>
      )}
      </>
      )}
    </div>

    {/* 포인트 부족 → 충전/광고 +20P (하루 3회) 팝업 */}
    <PointsInsufficientModal
      isOpen={showPointsModal}
      onClose={() => setShowPointsModal(false)}
      currentPoints={points}
      requiredPoints={NEW_YEAR_FULL_COST}
      hideAdOptions={skipNewYearPointCharge || premium.benefits.hideAds}
      onWatchAd={() => {
        setShowPointsModal(false)
        window.location.href = '/user-profile#bonus'
      }}
      onBuyPi={() => {
        setShowPointsModal(false)
      }}
      onAdRewarded={() => setRetryUnlockAfterAd(true)}
    />
    </>
  )
}
