"use client"
// v-rebuild-6-deep-detail

import { useState, useEffect, useMemo, useCallback } from "react"
import { Button } from "@/components/ui/button"
import type { FortuneResult } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"
import { usePoints } from "@/lib/points-context"
import { usePremium } from "@/lib/use-premium"
import { shouldSkipFortunePointCharge } from "@/lib/premium-access"
import { PointsInsufficientModal } from "./points-insufficient-modal"
import { loadDailyFortuneBundle, type DailyFortuneBundle } from "@/lib/fortune-daily-bundle"
import { peekFortuneResult } from "@/lib/fortune-cache"
import { buildSajuSeedKey, formatTodayKey, userProfileToFortuneContext } from "@/lib/fortune"
import { useResultScroll } from "@/hooks/use-result-scroll"
import { NewYearFortuneSection } from "./new-year-fortune-section"
import type { FortuneView } from "./fortune-view-toggle"
import { useBackLayer } from "@/lib/back-nav"
import { PLAY_CARD, PLAY_CTA, PLAY_FIELD, PLAY_INSET, PLAY_SOFT, PLAY_TINTS } from "./play-dark-theme"
import { getBirthHourOptions } from "@/lib/i18n/birth-hour-labels"
import { formatBirthDateLabel } from "@/lib/date-label-i18n"

/** 저장된 생년월일이 없을 때 직접 입력 안내 — 17개국어 */
const DAILY_MANUAL_HINT: Record<string, string> = {
  ko: "생년월일을 입력하면 바로 오늘의 운세를 볼 수 있어요.",
  en: "Enter your birth date to see today's fortune right away.",
  ja: "生年月日を入力すると、すぐに今日の運勢が見られます。",
  zh: "输入出生日期后即可立即查看今日运势。",
  es: "Ingresa tu fecha de nacimiento para ver tu fortuna de hoy al instante.",
  fr: "Saisissez votre date de naissance pour voir la fortune du jour tout de suite.",
  de: "Gib dein Geburtsdatum ein, um sofort das heutige Glück zu sehen.",
  pt: "Informe sua data de nascimento para ver a sorte de hoje na hora.",
  hi: "जन्म तिथि दर्ज करें और आज का भाग्य तुरंत देखें।",
  vi: "Nhập ngày sinh để xem vận may hôm nay ngay lập tức.",
  th: "กรอกวันเกิดเพื่อดูดวงวันนี้ได้ทันที",
  id: "Masukkan tanggal lahir untuk langsung melihat ramalan hari ini.",
  tl: "Ilagay ang petsa ng kapanganakan para makita agad ang suwerte ngayon.",
  tr: "Doğum tarihinizi girin, bugünkü falınızı hemen görün.",
  ar: "أدخل تاريخ ميلادك لترى حظ اليوم فورًا.",
  bn: "জন্ম তারিখ দিন এবং আজকের ভাগ্য সাথে সাথে দেখুন।",
  ru: "Введите дату рождения, чтобы сразу увидеть удачу на сегодня.",
}
function dailyManualHint(language: string): string {
  return DAILY_MANUAL_HINT[language] ?? DAILY_MANUAL_HINT.en
}

interface DailyFortuneSectionProps {
  /** '오늘 운세' ↔ '2027 신년운세' 전환 상태 — 화면 맨 위 탭이 부모(home-client)에 있다. */
  view: FortuneView
  profileId?: string
  userCode?: string
  nickname?: string
  initialYear?: number
  initialMonth?: number
  initialDay?: number
  initialHour?: number
  initialGender?: 'male' | 'female'
  initialName?: string
  calendarType: 'solar' | 'lunar'
  onCalendarTypeChange: (type: 'solar' | 'lunar') => void
}

const CARD_STYLE = {
  ...PLAY_SOFT,
} as const

const SECTION_STYLE = {
  background: 'linear-gradient(180deg, rgba(232,199,115,0.12) 0%, rgba(232,199,115,0.04) 100%)',
  border: '1px solid rgba(232, 199, 115, 0.32)',
  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255,255,255,0.06)',
} as const

const TIME_SLOT_ICON: Record<'morning' | 'afternoon' | 'night', string> = {
  morning: '🌅',
  afternoon: '☀️',
  night: '🌙',
}

// v3 - uses useLanguage() context, no language prop
export function DailyFortuneSection({
  view,
  profileId,
  userCode,
  nickname,
  initialYear = 2000,
  initialMonth = 1,
  initialDay = 1,
  initialHour,
  initialGender = 'male',
  initialName = '',
  calendarType,
  onCalendarTypeChange
}: DailyFortuneSectionProps) {
  const { language, t } = useLanguage()
  const { deductPoints, hasEnoughPoints, points } = usePoints()
  const { premium } = usePremium()
  const ANALYSIS_COST = 10
  const skipPointCharge = shouldSkipFortunePointCharge(premium, 'daily')
  const [showPointsModal, setShowPointsModal] = useState(false)
  // 결과가 새로 렌더링된 직후에만 결과 영역으로 이동한다(최초 진입·캐시 자동 표시 제외).
  const { targetRef: resultRef, requestScroll: requestResultScroll } = useResultScroll()

  const getCategoryName = (cat: string) => {
    const map: Record<string, string> = {
      total: 'fortune.total', wealth: 'fortune.wealth', business: 'fortune.deep.work',
      love: 'fortune.love', relationships: 'fortune.relationships', health: 'fortune.health',
    }
    return t(map[cat] ?? cat)
  }
  
  const [year, setYear] = useState(initialYear)
  const [month, setMonth] = useState(initialMonth)
  const [day, setDay] = useState(initialDay)
  const [hour, setHour] = useState(initialHour)
  const [gender, setGender] = useState(initialGender)
  const [name, setName] = useState(initialName)
  const [showResult, setShowResult] = useState(false)
  const [bundle, setBundle] = useState<DailyFortuneBundle | null>(null)
  // 폰 뒤로가기 → 오늘의 운세 결과 화면에서 입력 화면으로 돌아간다.
  useBackLayer(showResult, () => setShowResult(false))
  const fortuneResults: FortuneResult[] = bundle?.results ?? []

  // 프로필 미선택 상태 처리 (화면 분기보다 먼저 필요하다)
  const hasProfile =
    !!profileId || initialYear !== 2000 || initialMonth !== 1 || initialDay !== 1 || initialName !== ''
  // 저장된 생년월일이 없어도 이 화면에서 바로 입력해 운세를 볼 수 있다(2026-12-27).
  const [manualMode, setManualMode] = useState(false)
  const profileReady = hasProfile || manualMode

  // 프로필 선택 시 날짜 및 시간, 성별, 이름 동기화
  useEffect(() => {
    setYear(initialYear)
    setMonth(initialMonth)
    setDay(initialDay)
    setHour(initialHour)
    setGender(initialGender)
    setName(initialName)
    setShowResult(false)
    setBundle(null)
  }, [initialYear, initialMonth, initialDay, initialHour, initialGender, initialName])
  
  // 언어 변경 시 결과 리셋
  useEffect(() => {
    setShowResult(false)
    setBundle(null)
  }, [language])

  const profileSeedInput = useMemo(
    () =>
      userProfileToFortuneContext(
        {
          id: profileId ?? `legacy-${year}-${month}-${day}-${gender}`,
          name: name || 'user',
          birthYear: year,
          birthMonth: month,
          birthDay: day,
          birthHour: hour,
          calendarType,
          gender,
        },
        { userCode, nickname }
      ),
    [profileId, userCode, nickname, name, year, month, day, hour, gender, calendarType]
  )

  // 언어가 변경되고 결과가 표시 중이면 운세 재생성
  useEffect(() => {
    if (!showResult) return
    let cancelled = false
    loadDailyFortuneBundle({
      profile: profileSeedInput,
      language,
      userCode: userCode ?? null,
    }).then((next) => {
      if (!cancelled) setBundle(next)
    })
    return () => {
      cancelled = true
    }
  }, [language, showResult, profileSeedInput, userCode])

  const dailySeedKey = useMemo(
    () =>
      buildSajuSeedKey(profileSeedInput, 'daily', {
        dayKey: formatTodayKey(),
        category: 'total',
        fortuneType: 'daily',
      }),
    [profileSeedInput]
  )

  useEffect(() => {
    let cancelled = false
    // 캐시 키는 번들 로더와 같은 버전 접미사를 쓴다(예전 4영역 캐시 제외).
    peekFortuneResult<DailyFortuneBundle>({ seedKey: `${dailySeedKey}|deep2`, language }).then(
      (cached) => {
        if (cancelled || !cached?.results?.length) return
        setBundle(cached)
        setShowResult(true)
      }
    )
    return () => {
      cancelled = true
    }
  }, [dailySeedKey, language])

  const handleGetFortune = async () => {
    const cached = await peekFortuneResult<DailyFortuneBundle>({
      seedKey: `${dailySeedKey}|deep2`,
      language,
    })
    if (cached?.results?.length) {
      setBundle(cached)
      setShowResult(true)
      requestResultScroll()
      return
    }

    if (!skipPointCharge) {
      if (!hasEnoughPoints(ANALYSIS_COST)) {
        setShowPointsModal(true)
        return
      }
      if (
        !deductPoints(ANALYSIS_COST, {
          point_type: 'fortune_daily',
          description: 'Daily fortune analysis',
        })
      ) {
        return
      }
    }

    const next = await loadDailyFortuneBundle({
      profile: profileSeedInput,
      language,
      userCode: userCode ?? null,
    })
    setBundle(next)
    setShowResult(true)
    requestResultScroll()
  }

  if (view === 'year2027') {
    return (
      <div className="space-y-3">
        <NewYearFortuneSection
          profileId={profileId}
          userCode={userCode}
          nickname={nickname}
          hasProfile={profileReady}
          birthYear={year}
          birthMonth={month}
          birthDay={day}
          birthHour={hour}
          gender={gender}
          name={name}
          calendarType={calendarType}
        />
      </div>
    )
  }

  if (showResult) {
    const detail = bundle?.detail
    const totalResult = fortuneResults.find((r) => r.category === 'total') ?? fortuneResults[0]

    return (
      <div ref={resultRef} data-daily-result className="space-y-4 scroll-mt-4">
        <Button
          variant="ghost"
          onClick={() => setShowResult(false)}
          className="rounded-full border border-[#d4af37]/45 bg-[#0b1230]/90 px-3.5 font-semibold text-[#fde68a] hover:bg-[#16205a] hover:text-[#fff8dc]"
        >
          {`← ${t('button.back')}`}
        </Button>

        <div className="space-y-5 rounded-3xl p-5" style={PLAY_CARD}>
          <div className="text-center">
            <h3 className="mb-1 text-2xl font-bold" style={{ color: '#f3d98b' }}>{t('fortune.daily')}</h3>
            <p className="text-sm font-medium" style={{ color: '#b8c0d9' }}>
              {name && <span className="font-bold" style={{ color: '#f4f1e6' }}>{name} · </span>}
              {formatBirthDateLabel(language, year, month, day)} ({calendarType === 'lunar' ? t('profile.lunar') : t('profile.solar')})
            </p>
          </div>

          {/* 오늘의 기운 — 총운 점수 한눈에 */}
          {detail && (
            <div className="rounded-2xl p-4 text-center" style={SECTION_STYLE}>
              <p className="text-xs font-bold tracking-wide" style={{ color: '#f0d793' }}>
                {t('fortune.deep.overallScore')}
              </p>
              <p className="mt-1 text-3xl font-extrabold" style={{ color: '#f3d98b' }}>
                {detail.overallScore}
                <span className="text-base font-bold" style={{ color: '#e6c46a' }}> / 10</span>
              </p>
              <div className="mt-2 flex items-center justify-center gap-1.5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-1.5 w-4 rounded-full"
                    style={{
                      background: i < detail.overallScore
                        ? 'linear-gradient(90deg,#f3d98b,#c99733)'
                        : 'rgba(255,255,255,0.14)',
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 영역별 풀이 — 총운·재물·직장·애정·대인·건강 */}
          <div className="space-y-3">
            {fortuneResults.map((result, index) => (
              <div key={`${result.category}-${index}`} className="rounded-2xl p-4" style={CARD_STYLE}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold" style={{ color: '#f3d98b' }}>{getCategoryName(result.category)}</h4>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-2 w-2 rounded-full transition-all"
                        style={{
                          background: i < Math.ceil(result.score / 2)
                            ? 'linear-gradient(90deg,#f3d98b,#c99733)'
                            : 'rgba(255,255,255,0.14)',
                        }}
                      />
                    ))}
                    <span className="ml-1 text-xs font-semibold" style={{ color: '#e6c46a' }}>{result.score}/10</span>
                  </div>
                </div>
                <p className="text-sm font-medium leading-relaxed" style={{ color: '#e9ecf5' }}>{result.description}</p>
                {detail?.deep?.[result.category] && (
                  <div className="mt-2 pt-2" style={{ borderTop: '1px solid rgba(232,199,115,0.20)' }}>
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: '#f0d793' }}>
                      {t('fortune.deep.deep')}
                    </p>
                    <p className="text-[13px] leading-relaxed" style={{ color: '#dbe1f0' }}>
                      {detail.deep[result.category]}
                    </p>
                  </div>
                )}
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px]" style={{ color: '#e6c46a' }}>
                  <span><strong style={{ color: '#f3d98b' }}>{t('fortune.dailyColorStrong')}</strong> {result.luckyColor}</span>
                  <span><strong style={{ color: '#f3d98b' }}>{t('fortune.dailyNumberStrong')}</strong> {result.luckyNumber}</span>
                </div>
              </div>
            ))}
          </div>

          {/* 시간대별 흐름 */}
          {detail && (
            <div className="rounded-2xl p-4" style={SECTION_STYLE}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <h4 className="flex items-center gap-1.5 text-sm font-bold" style={{ color: '#f3d98b' }}>
                  <span aria-hidden>🕰️</span>
                  {t('fortune.deep.timeFlow')}
                </h4>
              </div>
              <p className="mb-3 text-[11px]" style={{ color: '#b8c0d9' }}>{t('fortune.deep.flowHint')}</p>
              <div className="space-y-3">
                {detail.timeFlow.map((slot) => (
                  <div key={slot.id} className="rounded-xl p-3" style={PLAY_INSET}>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color: '#f0d793' }}>
                        <span aria-hidden>{TIME_SLOT_ICON[slot.id]}</span>
                        {t(`fortune.deep.${slot.id}`)}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-extrabold"
                        style={{
                          background: 'linear-gradient(180deg, #f3d98b, #c99733)',
                          color: '#231906',
                        }}
                      >
                        {slot.score}/10
                      </span>
                    </div>
                    <p className="text-[13px] leading-relaxed" style={{ color: '#e9ecf5' }}>{slot.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 핵심 조언 & 피해야 할 행동 */}
          {detail && (
            <div className="grid grid-cols-1 gap-3">
              <div
                className="rounded-2xl p-4"
                style={{ background: PLAY_TINTS.green.bg, border: PLAY_TINTS.green.border, boxShadow: '0 4px 15px rgba(0,0,0,0.22)' }}
              >
                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-bold" style={{ color: PLAY_TINTS.green.title }}>
                  <span aria-hidden>✅</span>
                  {t('fortune.deep.advice')}
                </h4>
                <p className="text-[13px] leading-relaxed" style={{ color: PLAY_TINTS.green.text }}>{detail.advice}</p>
              </div>
              <div
                className="rounded-2xl p-4"
                style={{ background: PLAY_TINTS.rose.bg, border: PLAY_TINTS.rose.border, boxShadow: '0 4px 15px rgba(0,0,0,0.22)' }}
              >
                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-bold" style={{ color: PLAY_TINTS.rose.title }}>
                  <span aria-hidden>⚠️</span>
                  {t('fortune.deep.avoid')}
                </h4>
                <p className="text-[13px] leading-relaxed" style={{ color: PLAY_TINTS.rose.text }}>{detail.avoid}</p>
              </div>
            </div>
          )}

          {/* 오늘의 행운 포인트 */}
          {detail && totalResult && (
            <div className="rounded-2xl p-4" style={SECTION_STYLE}>
              <h4 className="mb-3 flex items-center gap-1.5 text-sm font-bold" style={{ color: '#f3d98b' }}>
                <span aria-hidden>🍀</span>
                {t('fortune.deep.lucky')}
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: t('fortune.deep.color'), value: totalResult.luckyColor, icon: '🎨' },
                  { label: t('fortune.deep.number'), value: String(totalResult.luckyNumber), icon: '🔢' },
                  { label: t('fortune.deep.item'), value: detail.lucky.item, icon: '🎁' },
                  { label: t('fortune.deep.direction'), value: detail.lucky.direction, icon: '🧭' },
                ].map((lucky) => (
                  <div
                    key={lucky.label}
                    className="rounded-xl px-3 py-2.5"
                    style={PLAY_INSET}
                  >
                    <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: '#f0d793' }}>
                      <span aria-hidden>{lucky.icon}</span>
                      {lucky.label}
                    </p>
                    <p className="mt-0.5 text-[13px] font-bold leading-snug break-words" style={{ color: '#f4f1e6' }}>
                      {lucky.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <Button
          onClick={handleGetFortune}
          className="w-full rounded-2xl py-6 text-lg font-bold shadow-lg transition-all hover:shadow-xl active:scale-95"
          style={PLAY_CTA}
        >
          {t('button.again')}
        </Button>
      </div>
    )
  }

  if (!profileReady) {
    const years = Array.from({ length: 100 }, (_, i) => 2026 - i)
    const months = Array.from({ length: 12 }, (_, i) => i + 1)
    const days = Array.from({ length: 31 }, (_, i) => i + 1)
    const hourOpts = getBirthHourOptions(language)
    const field: React.CSSProperties = {
      ...PLAY_FIELD,
      height: 38,
      width: '100%',
      borderRadius: 10,
      padding: '0 8px',
      fontSize: 13,
      fontWeight: 600,
      boxSizing: 'border-box',
      outline: 'none',
    }
    return (
      <div className="space-y-3" data-daily-manual="1">
        <div className="space-y-3 rounded-3xl p-4 pb-4" style={PLAY_CARD}>
          <div className="rounded-xl p-3 text-center shadow-sm" style={{ ...PLAY_SOFT, borderLeft: '3px solid #e8c773' }}>
            <p className="mb-1 text-sm font-bold" style={{ color: '#f3d98b' }}>{t('profile.title')}</p>
            <p className="text-xs" style={{ color: '#b8c0d9' }}>{dailyManualHint(language)}</p>
          </div>

          {/* 이름 (선택) */}
          <div>
            <p className="mb-1 text-xs" style={{ color: '#b8c0d9' }}>{t('compatibility.name')}</p>
            <input
              data-daily-input="name"
              type="text"
              inputMode="text"
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={field}
            />
          </div>

          {/* 생년월일 */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <p className="mb-1 text-xs" style={{ color: '#b8c0d9' }}>{t('date.year')}</p>
              <select data-daily-input="year" value={year} onChange={(e) => setYear(Number(e.target.value))} style={field}>
                {years.map((y) => (<option key={y} value={y} style={{ color: '#111' }}>{y}</option>))}
              </select>
            </div>
            <div>
              <p className="mb-1 text-xs" style={{ color: '#b8c0d9' }}>{t('date.month')}</p>
              <select data-daily-input="month" value={month} onChange={(e) => setMonth(Number(e.target.value))} style={field}>
                {months.map((m) => (<option key={m} value={m} style={{ color: '#111' }}>{String(m).padStart(2, '0')}</option>))}
              </select>
            </div>
            <div>
              <p className="mb-1 text-xs" style={{ color: '#b8c0d9' }}>{t('date.day')}</p>
              <select data-daily-input="day" value={day} onChange={(e) => setDay(Number(e.target.value))} style={field}>
                {days.map((d) => (<option key={d} value={d} style={{ color: '#111' }}>{String(d).padStart(2, '0')}</option>))}
              </select>
            </div>
          </div>

          {/* 양력/음력 + 성별 */}
          <div className="grid grid-cols-2 gap-2">
            {(['solar', 'lunar'] as const).map((ct) => {
              const active = calendarType === ct
              return (
                <button
                  key={ct}
                  type="button"
                  data-daily-input={`cal-${ct}`}
                  onClick={() => onCalendarTypeChange(ct)}
                  className="h-9 rounded-lg text-xs font-bold"
                  style={{
                    background: active ? 'rgba(232,199,115,0.22)' : 'rgba(255,255,255,0.05)',
                    border: active ? '1.5px solid rgba(232,199,115,0.9)' : '1px solid rgba(232,199,115,0.25)',
                    color: active ? '#ffe9a8' : '#cfc4ea',
                  }}
                >
                  {ct === 'lunar' ? t('profile.lunar') : t('profile.solar')}
                </button>
              )
            })}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['male', 'female'] as const).map((g) => {
              const active = gender === g
              return (
                <button
                  key={g}
                  type="button"
                  data-daily-input={`gender-${g}`}
                  onClick={() => setGender(g)}
                  className="h-9 rounded-lg text-xs font-bold"
                  style={{
                    background: active ? 'rgba(232,199,115,0.22)' : 'rgba(255,255,255,0.05)',
                    border: active ? '1.5px solid rgba(232,199,115,0.9)' : '1px solid rgba(232,199,115,0.25)',
                    color: active ? '#ffe9a8' : '#cfc4ea',
                  }}
                >
                  {g === 'male' ? t('profile.male') : t('profile.female')}
                </button>
              )
            })}
          </div>

          {/* 출생시간 (선택) */}
          <div>
            <p className="mb-1 text-xs" style={{ color: '#b8c0d9' }}>{t('ew.form.birthTime')}</p>
            <select
              data-daily-input="hour"
              value={hour === undefined ? 'unknown' : String(hour)}
              onChange={(e) => setHour(e.target.value === 'unknown' ? undefined : Number(e.target.value))}
              style={field}
            >
              <option value="unknown" style={{ color: '#111' }}>{t('ew.form.hourUnknown')}</option>
              {hourOpts.map((o) => (
                <option key={o.value} value={o.value} style={{ color: '#111' }}>{o.label} ({o.time})</option>
              ))}
            </select>
          </div>

          <Button
            onClick={async () => {
              setManualMode(true)
              await handleGetFortune()
            }}
            className="w-full rounded-2xl py-6 text-lg font-bold shadow-lg"
            style={PLAY_CTA}
          >
            {t('fortune.daily')}
          </Button>

          <PointsInsufficientModal
            isOpen={showPointsModal}
            onClose={() => setShowPointsModal(false)}
            currentPoints={points}
            requiredPoints={ANALYSIS_COST}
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
      </div>
    )
  }

  return (
    <div className="space-y-4 rounded-3xl p-6" style={PLAY_CARD}>
      {/* 이름 표시 — DateSelector 박스와 동일 스타일 */}
      <div className="rounded-xl p-4 shadow-sm" style={{ ...PLAY_SOFT, borderLeft: '3px solid #e8c773' }}>
        <h3 className="mb-1 text-sm font-semibold" style={{ color: '#f0d793' }}>{t('profile.name')}</h3>
        <p className="text-base font-bold" style={{ color: '#f4f1e6' }}>{name || t('profile.emptyList')}</p>
      </div>

      {/* 생년월일 읽기 전용 표시 — DateSelector 박스와 동일 스타일 */}
      <div className="rounded-xl p-4 shadow-sm" style={{ ...PLAY_SOFT, borderLeft: '3px solid #e8c773' }}>
        <h3 className="mb-3 text-sm font-semibold" style={{ color: '#f0d793' }}>{t('date.select')}</h3>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="mb-1 text-xs" style={{ color: '#b8c0d9' }}>{t('date.year')}</p>
            <div className="flex h-10 items-center rounded-xl px-3 text-sm font-semibold"
              style={{ ...PLAY_INSET, color: '#f4f1e6' }}>
              {year}
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs" style={{ color: '#b8c0d9' }}>{t('date.month')}</p>
            <div className="flex h-10 items-center rounded-xl px-3 text-sm font-semibold"
              style={{ ...PLAY_INSET, color: '#f4f1e6' }}>
              {String(month).padStart(2, '0')}
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs" style={{ color: '#b8c0d9' }}>{t('date.day')}</p>
            <div className="flex h-10 items-center rounded-xl px-3 text-sm font-semibold"
              style={{ ...PLAY_INSET, color: '#f4f1e6' }}>
              {String(day).padStart(2, '0')}
            </div>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="rounded-full px-2 py-0.5 text-xs font-medium"
            style={{ background: 'rgba(232,199,115,0.14)', border: '1px solid rgba(232,199,115,0.40)', color: '#f3d98b' }}>
            {calendarType === 'lunar' ? t('profile.lunar') : t('profile.solar')}
          </span>
          {hour !== undefined && (
            <span className="rounded-full px-2 py-0.5 text-xs font-medium"
              style={{ background: 'rgba(232,199,115,0.14)', border: '1px solid rgba(232,199,115,0.40)', color: '#f3d98b' }}>
              {String(hour).padStart(2, '0')}:00
            </span>
          )}
          <span className="ml-auto text-xs" style={{ color: '#9aa6c4' }}>{t('profile.readOnly')}</span>
        </div>
      </div>

      <Button
        data-daily-cta
        onClick={handleGetFortune}
        className="w-full rounded-2xl py-6 text-lg font-bold shadow-lg transition-all hover:shadow-xl active:scale-95"
        style={PLAY_CTA}
      >
        {t('button.viewDailyFortune')}
      </Button>

      {/* Points Insufficient Modal */}
      <PointsInsufficientModal
        isOpen={showPointsModal}
        onClose={() => setShowPointsModal(false)}
        currentPoints={points}
        requiredPoints={ANALYSIS_COST}
        hideAdOptions={skipPointCharge || premium.benefits.hideAds}
        onWatchAd={() => {
          setShowPointsModal(false)
          window.location.href = '/user-profile#bonus'
        }}
        onBuyPi={() => {
          setShowPointsModal(false)
          window.location.href = '/user-profile#pi-charge'
        }}
      />
    </div>
  )
}
