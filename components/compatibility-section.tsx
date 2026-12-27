"use client"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { UserProfile } from "@/lib/types"
import type { Language } from "@/lib/i18n"
import { pickLabel, type FullLabelRow } from "@/lib/fortune-generator"
import { buildCompatibilityNarrative, compatibilityElementLabel } from "@/lib/compatibility-result-text"
import {
  loadCompatibilityResult,
  personInputToCompatPerson,
  type CompatibilityCachedResult,
} from "@/lib/fortune-compatibility"
import { hashSeedKeyToNumber, buildCompatibilitySeedKey } from "@/lib/fortune-seed"
import { useLanguage } from "@/lib/language-context"
import { usePoints } from "@/lib/points-context"
import { usePremium } from "@/lib/use-premium"
import { shouldSkipFortunePointCharge } from "@/lib/premium-access"
import { PointsInsufficientModal } from "./points-insufficient-modal"
import { useBackLayer } from "@/lib/back-nav"
import { useResultScroll } from "@/hooks/use-result-scroll"
import { getBirthHourOptions } from "@/lib/i18n/birth-hour-labels"
import { PLAY_CARD, PLAY_CTA, PLAY_FIELD, PLAY_INSET, PLAY_SELECT_CONTENT, PLAY_SOFT, PLAY_TINTS } from "./play-dark-theme"

interface CompatibilitySectionProps {
  profiles: UserProfile[]
  selectedProfile: UserProfile | null
  userCode?: string
}

interface PersonInput {
  profileId?: string
  name: string
  birthYear: number
  birthMonth: number
  birthDay: number
  birthHour?: number
  gender?: 'male' | 'female'
  calendarType: 'solar' | 'lunar'
}

type CompatibilityResult = CompatibilityCachedResult

// 오행 계산 (생년 기준)
function getElement(year: number): 'wood' | 'fire' | 'earth' | 'metal' | 'water' {
  const remainder = year % 10
  if (remainder === 4 || remainder === 5) return 'wood'
  if (remainder === 6 || remainder === 7) return 'fire'
  if (remainder === 8 || remainder === 9) return 'earth'
  if (remainder === 0 || remainder === 1) return 'metal'
  return 'water'
}


type FiveEl = 'wood' | 'fire' | 'earth' | 'metal' | 'water'

const COMPAT_SCORE_SUFFIX: FullLabelRow = {
  ko: "점",
  en: " pts",
  ja: "点",
  zh: "分",
  es: " pts",
  id: " poin",
  fr: " pts",
  de: " Pkt.",
  pt: " pts",
  hi: " अंक",
  vi: " điểm",
  th: " คะแนน",
  tl: " pts",
  tr: " puan",
  ar: " نقطة",
  bn: " পয়েন্ট",
  ru: " балл",
}

// 오행 상생·상극 기반 궁합 점수
function calcCompatibility(el1: string, el2: string, seed: number): CompatibilityResult {
  // 상생 쌍 (목→화, 화→토, 토→금, 금→수, 수→목)
  const generating: Record<string, string> = {
    wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood',
  }
  // 상극 쌍 (목→토, 토→수, 수→화, 화→금, 금→목)
  const overcoming: Record<string, string> = {
    wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood',
  }

  let base = 60
  if (el1 === el2) base = 75
  else if (generating[el1] === el2 || generating[el2] === el1) base = 88
  else if (overcoming[el1] === el2 || overcoming[el2] === el1) base = 45

  const r = seed % 15
  const overall = Math.min(99, Math.max(30, base + r - 7))
  const love    = Math.min(99, Math.max(30, base + ((seed * 3) % 15) - 7))
  const work    = Math.min(99, Math.max(30, base + ((seed * 7) % 15) - 7))
  const trust   = Math.min(99, Math.max(30, base + ((seed * 11) % 15) - 7))

  return {
    overall,
    love,
    work,
    trust,
    summary: '',
    advice: '',
    personalityMatch: '',
    strengths: '',
    cautions: '',
    element1: el1,
    element2: el2,
  }
}

function generateResult(p1: PersonInput, p2: PersonInput, language: Language): CompatibilityResult {
  const el1 = getElement(p1.birthYear)
  const el2 = getElement(p2.birthYear)
  const idA = p1.profileId ?? `anon-${p1.birthYear}-${p1.birthMonth}-${p1.birthDay}`
  const idB = p2.profileId ?? `anon-${p2.birthYear}-${p2.birthMonth}-${p2.birthDay}`
  const seedKey = buildCompatibilitySeedKey(
    {
      id: idA,
      birthYear: p1.birthYear,
      birthMonth: p1.birthMonth,
      birthDay: p1.birthDay,
      birthHour: p1.birthHour,
      gender: p1.gender,
    },
    {
      id: idB,
      birthYear: p2.birthYear,
      birthMonth: p2.birthMonth,
      birthDay: p2.birthDay,
      birthHour: p2.birthHour,
      gender: p2.gender,
    }
  )
  const seed = hashSeedKeyToNumber(seedKey) % 100

  const base = calcCompatibility(el1, el2, seed)
  const narrative = buildCompatibilityNarrative(language, p1, p2, el1, el2, seed)

  return {
    ...base,
    summary: narrative.summary,
    advice: narrative.advice,
    personalityMatch: narrative.personalityMatch,
    strengths: narrative.strengths,
    cautions: narrative.cautions,
  }
}

const defaultPerson = (): PersonInput => ({
  name: '',
  birthYear: 1995,
  birthMonth: 1,
  birthDay: 1,
  calendarType: 'solar',
})

function ScoreBar({ score, label, language }: { score: number; label: string; language: Language }) {
  const color =
    score >= 80 ? 'linear-gradient(90deg,#f3d98b,#c99733)' :
    score >= 60 ? 'linear-gradient(90deg,#c7d2fe,#818cf8)' :
    'linear-gradient(90deg,#fdba74,#fb923c)'

  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium" style={{ color: '#e9ecf5' }}>{label}</span>
        <span className="text-sm font-bold" style={{ color: '#f3d98b' }}>{score}{pickLabel(COMPAT_SCORE_SUFFIX, language)}</span>
      </div>
      <div className="w-full rounded-full h-3" style={{ background: 'rgba(255,255,255,0.12)' }}>
        <div
          className="h-3 rounded-full transition-all duration-700"
          style={{ width: `${score}%`, background: color }}
        />
      </div>
    </div>
  )
}

/** "직접 입력" 옵션 라벨 — 17개국어 */
const DIRECT_INPUT_LABEL: Record<string, string> = {
  ko: '직접 입력',
  en: 'Enter manually',
  ja: '直接入力',
  zh: '手动输入',
  es: 'Ingresar manualmente',
  fr: 'Saisie manuelle',
  de: 'Manuell eingeben',
  pt: 'Digitar manualmente',
  hi: 'स्वयं भरें',
  vi: 'Nhập thủ công',
  th: 'กรอกเอง',
  id: 'Masukkan manual',
  tl: 'Manuall na ilagay',
  tr: 'Elle gir',
  ar: 'إدخال يدوي',
  bn: 'নিজে লিখুন',
  ru: 'Ввести вручную',
}

function directInputLabel(language: string): string {
  return DIRECT_INPUT_LABEL[language] ?? DIRECT_INPUT_LABEL.en
}

function PersonForm({
  label,
  person,
  onChange,
  profiles,
  t,
  language,
}: {
  label: string
  person: PersonInput
  onChange: (p: PersonInput) => void
  profiles: UserProfile[]
  t: (k: string) => string
  language: Language
}) {
  // 저장된 프로필이 없거나 · 아직 선택 전이거나 · "직접 입력"을 고르면 직접 입력 폼을 연다.
  const [manual, setManual] = useState(false)
  const hourOptions = useMemo(() => getBirthHourOptions(language), [language])
  const years = useMemo(() => Array.from({ length: 100 }, (_, i) => 2026 - i), [])
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), [])
  const days = useMemo(() => Array.from({ length: 31 }, (_, i) => i + 1), [])

  // 현재 선택된 프로필 ID 추적 — controlled Select를 위해 필요
  const selectedId = profiles.find(
    p =>
      p.name === person.name &&
      p.birthYear === person.birthYear &&
      p.birthMonth === person.birthMonth &&
      p.birthDay === person.birthDay
  )?.id ?? ''

  const isSelected = !!person.name.trim()
  const showManual = profiles.length === 0 ? true : manual || !isSelected
  const selectValue = manual ? '__manual__' : selectedId

  const patch = (p: Partial<PersonInput>) =>
    onChange({ ...person, profileId: undefined, ...p })

  const fieldStyle: React.CSSProperties = {
    ...PLAY_FIELD,
    height: 36,
    width: '100%',
    borderRadius: 10,
    padding: '0 8px',
    fontSize: 13,
    fontWeight: 600,
    outline: 'none',
    boxSizing: 'border-box',
  }

  return (
    <div className="rounded-xl p-4 space-y-3 shadow-sm" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
      <h4 className="font-bold text-center" style={{ color: '#f3d98b' }}>{label}</h4>

      {/* 저장된 목록에서 선택 (+ 직접 입력 옵션) */}
      {profiles.length > 0 && (
        <div>
          <Label className="text-xs" style={{ color: '#b8c0d9' }}>{t('compatibility.selectFromList')}</Label>
          <Select
            value={selectValue}
            onValueChange={(id) => {
              if (id === '__manual__') {
                setManual(true)
                onChange({ ...defaultPerson() })
                return
              }
              const found = profiles.find(p => p.id === id)
              if (found) {
                setManual(false)
                onChange({
                  profileId: found.id,
                  name: found.name,
                  birthYear: found.birthYear,
                  birthMonth: found.birthMonth,
                  birthDay: found.birthDay,
                  birthHour: found.birthHour,
                  gender: found.gender,
                  calendarType: found.calendarType,
                })
              }
            }}
          >
            <SelectTrigger className="mt-1 text-sm" style={PLAY_FIELD}>
              <SelectValue placeholder={t('compatibility.selectFromList')} />
            </SelectTrigger>
            <SelectContent className="rounded-xl" style={PLAY_SELECT_CONTENT}>
              {profiles.map(p => (
                <SelectItem key={p.id} value={p.id} className="text-[#f4f1e6] focus:bg-[#263a6b] focus:text-[#f7e3a6]">
                  {p.name} ({p.birthYear}-{String(p.birthMonth).padStart(2,'0')}-{String(p.birthDay).padStart(2,'0')})
                </SelectItem>
              ))}
              <SelectItem value="__manual__" className="text-[#f7e3a6] focus:bg-[#263a6b] focus:text-[#fff6dc]">
                ✏️ {directInputLabel(language)}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* 직접 입력 폼 — 저장된 프로필이 없거나 / 미선택 / "직접 입력"일 때 */}
      {showManual && (
        <div className="space-y-2.5" data-compat-manual={label}>
          {/* 이름 */}
          <div>
            <p className="text-xs mb-1" style={{ color: '#b8c0d9' }}>{t('compatibility.name')}</p>
            <input
              data-compat-input="name"
              type="text"
              inputMode="text"
              autoComplete="off"
              value={person.name}
              onChange={(e) => patch({ name: e.target.value })}
              placeholder={t('compatibility.name')}
              style={fieldStyle}
            />
          </div>

          {/* 생년월일 */}
          <div>
            <p className="text-xs mb-1" style={{ color: '#b8c0d9' }}>{t('date.select')}</p>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <p className="text-[10px] mb-1" style={{ color: '#9aa6c4' }}>{t('date.year')}</p>
                <select
                  data-compat-input="year"
                  value={person.birthYear}
                  onChange={(e) => patch({ birthYear: Number(e.target.value) })}
                  style={fieldStyle}
                >
                  {years.map((y) => (
                    <option key={y} value={y} style={{ color: '#111' }}>{y}</option>
                  ))}
                </select>
              </div>
              <div>
                <p className="text-[10px] mb-1" style={{ color: '#9aa6c4' }}>{t('date.month')}</p>
                <select
                  data-compat-input="month"
                  value={person.birthMonth}
                  onChange={(e) => patch({ birthMonth: Number(e.target.value) })}
                  style={fieldStyle}
                >
                  {months.map((m) => (
                    <option key={m} value={m} style={{ color: '#111' }}>{String(m).padStart(2, '0')}</option>
                  ))}
                </select>
              </div>
              <div>
                <p className="text-[10px] mb-1" style={{ color: '#9aa6c4' }}>{t('date.day')}</p>
                <select
                  data-compat-input="day"
                  value={person.birthDay}
                  onChange={(e) => patch({ birthDay: Number(e.target.value) })}
                  style={fieldStyle}
                >
                  {days.map((d) => (
                    <option key={d} value={d} style={{ color: '#111' }}>{String(d).padStart(2, '0')}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 양력 / 음력 */}
          <div className="grid grid-cols-2 gap-2">
            {(['solar', 'lunar'] as const).map((ct) => {
              const active = person.calendarType === ct
              return (
                <button
                  key={ct}
                  type="button"
                  data-compat-input={`cal-${ct}`}
                  onClick={() => patch({ calendarType: ct })}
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

          {/* 성별 (선택) */}
          <div className="grid grid-cols-2 gap-2">
            {(['male', 'female'] as const).map((g) => {
              const active = person.gender === g
              return (
                <button
                  key={g}
                  type="button"
                  data-compat-input={`gender-${g}`}
                  onClick={() => patch({ gender: active ? undefined : g })}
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
            <p className="text-[10px] mb-1" style={{ color: '#9aa6c4' }}>{t('ew.form.birthTime')}</p>
            <select
              data-compat-input="hour"
              value={person.birthHour === undefined ? 'unknown' : String(person.birthHour)}
              onChange={(e) =>
                patch({ birthHour: e.target.value === 'unknown' ? undefined : Number(e.target.value) })
              }
              style={fieldStyle}
            >
              <option value="unknown" style={{ color: '#111' }}>{t('ew.form.hourUnknown')}</option>
              {hourOptions.map((o) => (
                <option key={o.value} value={o.value} style={{ color: '#111' }}>
                  {o.label} ({o.time})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* 선택 후 읽기 전용 정보 표시 (저장된 프로필을 고른 경우) */}
      {!showManual && isSelected && (
        <>
          {/* 이름 읽기 전용 */}
          <div className="rounded-xl px-3 py-2.5" style={PLAY_SOFT}>
            <p className="text-xs mb-0.5" style={{ color: '#b8c0d9' }}>{t('compatibility.name')}</p>
            <p className="font-bold text-sm" style={{ color: '#f4f1e6' }}>{person.name}</p>
          </div>

          {/* 생년월일 읽기 전용 */}
          <div className="rounded-xl px-3 py-2.5" style={PLAY_SOFT}>
            <p className="text-xs mb-1.5" style={{ color: '#b8c0d9' }}>{t('date.select')}</p>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <p className="text-xs mb-1" style={{ color: '#b8c0d9' }}>{t('date.year')}</p>
                <div className="h-9 rounded-lg flex items-center px-2.5 font-semibold text-sm"
                  style={{ ...PLAY_INSET, color: '#f4f1e6' }}>
                  {person.birthYear}
                </div>
              </div>
              <div>
                <p className="text-xs mb-1" style={{ color: '#b8c0d9' }}>{t('date.month')}</p>
                <div className="h-9 rounded-lg flex items-center px-2.5 font-semibold text-sm"
                  style={{ ...PLAY_INSET, color: '#f4f1e6' }}>
                  {String(person.birthMonth).padStart(2, '0')}
                </div>
              </div>
              <div>
                <p className="text-xs mb-1" style={{ color: '#b8c0d9' }}>{t('date.day')}</p>
                <div className="h-9 rounded-lg flex items-center px-2.5 font-semibold text-sm"
                  style={{ ...PLAY_INSET, color: '#f4f1e6' }}>
                  {String(person.birthDay).padStart(2, '0')}
                </div>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(232,199,115,0.14)', border: '1px solid rgba(232,199,115,0.40)', color: '#f3d98b' }}>
                {person.calendarType === 'lunar' ? t('profile.lunar') : t('profile.solar')}
              </span>
              <span className="text-xs ml-auto" style={{ color: '#9aa6c4' }}>{t('profile.readOnly')}</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// v3 - uses useLanguage() context, no language prop
export function CompatibilitySection({ profiles, selectedProfile, userCode }: CompatibilitySectionProps) {
  const { language, t } = useLanguage()
  const { deductPoints, hasEnoughPoints, points } = usePoints()
  const { premium } = usePremium()
  const ANALYSIS_COST = 10
  const skipPointCharge = shouldSkipFortunePointCharge(premium, 'compatibility')

  const years  = useMemo(() => Array.from({ length: 100 }, (_, i) => 2026 - i), [])
  const months = useMemo(() => Array.from({ length: 12 },  (_, i) => i + 1), [])
  const days   = useMemo(() => Array.from({ length: 31 },  (_, i) => i + 1), [])
  const [person1, setPerson1] = useState<PersonInput>(() =>
    selectedProfile
      ? {
          profileId: selectedProfile.id,
          name: selectedProfile.name,
          birthYear: selectedProfile.birthYear,
          birthMonth: selectedProfile.birthMonth,
          birthDay: selectedProfile.birthDay,
          birthHour: selectedProfile.birthHour,
          gender: selectedProfile.gender,
          calendarType: selectedProfile.calendarType,
        }
      : defaultPerson()
  )
  const [person2, setPerson2] = useState<PersonInput>(defaultPerson)
  const [result, setResult] = useState<CompatibilityResult | null>(null)
  const [showPointsModal, setShowPointsModal] = useState(false)
  // 결과가 새로 렌더링된 직후에만 결과 영역으로 이동한다(최초 진입 시에는 이동하지 않음).
  const { targetRef: resultRef, requestScroll: requestResultScroll } = useResultScroll()

  // 언어 변경 시 결과 리셋
  useEffect(() => {
    setResult(null)
  }, [language])

  // 언어가 변경되고 결과가 표시 중이면 호환성 재생성
  useEffect(() => {
    if (!result) return
    
    // handleCalculate를 재실행하여 새 언어로 호환성 재생성
    const newResult = generateResult(person1, person2, language)
    setResult(newResult)
  }, [language])

  const handleCalculate = async () => {
    if (!person1.name.trim() || !person2.name.trim()) return

    if (!skipPointCharge) {
      if (!hasEnoughPoints(ANALYSIS_COST)) {
        setShowPointsModal(true)
        return
      }
      if (
        !deductPoints(ANALYSIS_COST, {
          point_type: 'fortune_compatibility',
          description: 'Compatibility analysis',
        })
      ) {
        return
      }
    }

    const compatA = personInputToCompatPerson(person1, 'person-1')
    const compatB = personInputToCompatPerson(person2, 'person-2')
    const data = await loadCompatibilityResult({
      personA: compatA,
      personB: compatB,
      language,
      userCode: userCode ?? null,
      generate: () => generateResult(person1, person2, language),
    })
    setResult(data)
    requestResultScroll()
  }

  const handleReset = () => setResult(null)

  // 폰 뒤로가기 → 궁합 결과 화면에서 입력 화면으로 돌아간다.
  useBackLayer(!!result, handleReset)

  if (result) {
    const scoreColor =
      result.overall >= 80 ? '#f3d98b' :
      result.overall >= 60 ? '#c7d2fe' :
      '#fdba74'

    return (
      <div ref={resultRef} className="space-y-4 scroll-mt-4">
        <Button variant="ghost" onClick={handleReset} className="rounded-full border border-[#d4af37]/45 bg-[#0b1230]/90 px-3.5 font-semibold text-[#fde68a] hover:bg-[#16205a] hover:text-[#fff8dc]">
          {`← ${t('button.back')}`}
        </Button>

        <div className="rounded-2xl p-6 space-y-5" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
          <h3 className="text-xl font-bold text-center" style={{ color: '#f3d98b' }}>{t('compatibility.result')}</h3>

          {/* 두 사람 이름 + 오행 */}
          <div className="flex items-center justify-center gap-4">
            <div className="text-center">
              <p className="font-bold" style={{ color: '#f4f1e6' }}>{person1.name}</p>
              <p className="text-xs" style={{ color: '#e6c46a' }}>{compatibilityElementLabel(result.element1, language)}</p>
            </div>
            <div className="text-3xl font-light" style={{ color: '#e8c773' }}>♥</div>
            <div className="text-center">
              <p className="font-bold" style={{ color: '#f4f1e6' }}>{person2.name}</p>
              <p className="text-xs" style={{ color: '#e6c46a' }}>{compatibilityElementLabel(result.element2, language)}</p>
            </div>
          </div>

          {/* 종합 점수 원형 */}
          <div className="flex flex-col items-center">
            <div className="text-6xl font-bold" style={{ color: scoreColor }}>{result.overall}</div>
            <div className="text-sm mt-1" style={{ color: '#b8c0d9' }}>{t('compatibility.score')}</div>
          </div>

          {/* 항목별 점수 바 */}
          <div className="space-y-3">
            <ScoreBar score={result.love}  label={t('compatibility.love')}  language={language} />
            <ScoreBar score={result.work}  label={t('compatibility.work')}  language={language} />
            <ScoreBar score={result.trust} label={t('compatibility.trust')} language={language} />
          </div>
        </div>

        {/* A. 관계 흐름 분석 */}
        <div className="rounded-2xl p-5" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: PLAY_TINTS.rose.bg, border: PLAY_TINTS.rose.border }}>
              <span className="font-bold text-sm" style={{ color: PLAY_TINTS.rose.title }}>A</span>
            </div>
            <h4 className="font-bold text-lg" style={{ color: '#f3d98b' }}>{t('compatibility.relationshipFlow')}</h4>
          </div>
          <p className="leading-relaxed text-sm" style={{ color: '#e9ecf5' }}>{result.summary}</p>
        </div>

        {/* B. 성격 궁합 분석 */}
        <div className="rounded-2xl p-5" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: PLAY_TINTS.violet.bg, border: PLAY_TINTS.violet.border }}>
              <span className="font-bold text-sm" style={{ color: PLAY_TINTS.violet.title }}>B</span>
            </div>
            <h4 className="font-bold text-lg" style={{ color: '#f3d98b' }}>{t('compatibility.personalityMatch')}</h4>
          </div>
          <p className="leading-relaxed text-sm" style={{ color: '#e9ecf5' }}>{result.personalityMatch}</p>
        </div>

        {/* C. 강점과 주의점 */}
        <div className="rounded-2xl p-5" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: PLAY_TINTS.gold.bg, border: PLAY_TINTS.gold.border }}>
              <span className="font-bold text-sm" style={{ color: PLAY_TINTS.gold.title }}>C</span>
            </div>
            <h4 className="font-bold text-lg" style={{ color: '#f3d98b' }}>{t('compatibility.strengthsCautions')}</h4>
          </div>
          <div className="space-y-4">
            <div className="rounded-xl p-4" style={{ background: PLAY_TINTS.green.bg, border: PLAY_TINTS.green.border }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">✨</span>
                <h5 className="font-semibold" style={{ color: PLAY_TINTS.green.title }}>{t('compatibility.strengths')}</h5>
              </div>
              <p className="leading-relaxed text-sm" style={{ color: PLAY_TINTS.green.text }}>{result.strengths}</p>
            </div>
            <div className="rounded-xl p-4" style={{ background: PLAY_TINTS.orange.bg, border: PLAY_TINTS.orange.border }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">⚠️</span>
                <h5 className="font-semibold" style={{ color: PLAY_TINTS.orange.title }}>{t('compatibility.cautions')}</h5>
              </div>
              <p className="leading-relaxed text-sm" style={{ color: PLAY_TINTS.orange.text }}>{result.cautions}</p>
            </div>
          </div>
        </div>

        {/* D. 미래 방향과 조언 */}
        <div className="rounded-2xl p-5" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: PLAY_TINTS.green.bg, border: PLAY_TINTS.green.border }}>
              <span className="font-bold text-sm" style={{ color: PLAY_TINTS.green.title }}>D</span>
            </div>
            <h4 className="font-bold text-lg" style={{ color: '#f3d98b' }}>{t('compatibility.futureAdvice')}</h4>
          </div>
          <p className="leading-relaxed text-sm" style={{ color: '#e9ecf5' }}>{result.advice}</p>
        </div>

        <Button
          onClick={handleReset}
          className="w-full py-6 rounded-xl text-lg font-bold shadow-lg"
          style={PLAY_CTA}
        >
          {t('compatibility.again')}
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4 rounded-3xl p-4 pb-3">
      <h3 className="text-lg font-bold text-center" style={{ color: '#f3d98b' }}>{t('compatibility.title')}</h3>

      <PersonForm
        label={t('compatibility.person1')}
        person={person1}
        onChange={setPerson1}
        profiles={profiles}
        t={t}
        language={language}
      />
      <PersonForm
        label={t('compatibility.person2')}
        person={person2}
        onChange={setPerson2}
        profiles={profiles}
        t={t}
        language={language}
      />

      <Button
        onClick={handleCalculate}
        disabled={!person1.name.trim() || !person2.name.trim()}
        className="w-full py-6 rounded-xl text-lg font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        style={PLAY_CTA}
      >
        {t('compatibility.button')}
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
