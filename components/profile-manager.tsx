// Profile Manager Component - v58 (cache-bust)
"use client"

import { useState, useMemo, useEffect, useRef } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ProfileDraft, UserProfile } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"
import { formatBirthHourDisplay, getBirthHourOptions } from "@/lib/i18n/birth-hour-labels"
import {
  PLAY_CARD,
  PLAY_CHIP,
  PLAY_CHIP_ON,
  PLAY_FIELD,
  PLAY_SELECT_CONTENT,
} from "./play-dark-theme"

interface ProfileManagerProps {
  profiles: UserProfile[]
  selectedProfile: UserProfile | null
  onAddProfile: (profile: UserProfile) => void
  onDeleteProfile: (id: string) => void
  onSelectProfile: (profile: UserProfile) => void
  isHydrated?: boolean
  /**
   * 입력칸의 현재 값(저장 전)을 부모에 알린다.
   * 저장을 누르지 않고 '운세 보기'를 눌러도 방금 고른 생년월일·시간·성별로 계산되게 하기 위함이다.
   * 프로필을 고르거나 새로 추가하면 null(입력칸 값 무시)로 되돌린다.
   */
  onDraftChange?: (draft: ProfileDraft | null) => void
}

export function ProfileManager({
  profiles,
  selectedProfile,
  onAddProfile,
  onDeleteProfile,
  onSelectProfile,
  isHydrated = false,
  onDraftChange,
}: ProfileManagerProps) {
  const { t, language } = useLanguage()
  
  const [name, setName] = useState("")
  const [birthYear, setBirthYear] = useState(2000)
  const [birthMonth, setBirthMonth] = useState(1)
  const [birthDay, setBirthDay] = useState(1)
  const [birthHour, setBirthHour] = useState<number | undefined>(undefined)
  const [hourUnknown, setHourUnknown] = useState(false)
  const [calendarType, setCalendarType] = useState<'solar' | 'lunar'>('solar')
  const [gender, setGender] = useState<'male' | 'female'>('male')
  // 사용자가 입력칸을 직접 고쳤는지. false면 저장된 프로필 값으로 계산한다.
  const [isDraftDirty, setIsDraftDirty] = useState(false)
  // 저장된 프로필이 바뀌었을 때 입력칸을 그 프로필 값으로 맞추기 위한 기억(같은 id면 건너뜀)
  const lastSyncedProfileId = useRef<string | null>(null)

  // Use fixed year to avoid hydration mismatch
  const years = useMemo(() => Array.from({ length: 100 }, (_, i) => 2026 - i), [])
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), [])
  const days = useMemo(() => Array.from({ length: 31 }, (_, i) => i + 1), [])

  const hourOptions = useMemo(() => getBirthHourOptions(language), [language])

  // 시간 Select 값: 'unknown' | 숫자 문자열
  const hourSelectValue = hourUnknown ? 'unknown' : (birthHour !== undefined ? birthHour.toString() : '')
  const handleHourSelect = (val: string) => {
    setIsDraftDirty(true)
    if (val === 'unknown') {
      setHourUnknown(true)
      setBirthHour(undefined)
    } else {
      setHourUnknown(false)
      setBirthHour(parseInt(val))
    }
  }

  // 프로필 선택 시 입력 폼 날짜 동기화
  const handleSelectProfileWithSync = (profile: UserProfile) => {
    // 저장된 프로필을 고르면 입력칸은 그 프로필을 따라가고, 저장 전 값은 쓰지 않는다.
    lastSyncedProfileId.current = profile.id
    setIsDraftDirty(false)
    onDraftChange?.(null)
    setBirthYear(profile.birthYear)
    setBirthMonth(profile.birthMonth)
    setBirthDay(profile.birthDay)
    setCalendarType(profile.calendarType)
    setGender(profile.gender || 'male')
    if (profile.birthHour !== undefined) {
      setBirthHour(profile.birthHour)
      setHourUnknown(false)
    } else {
      setBirthHour(undefined)
      setHourUnknown(false)
    }
    onSelectProfile(profile)
  }

  const handleAddProfile = () => {
    if (!name.trim()) return
    
    const newProfile: UserProfile = {
      id: Date.now().toString(),
      name: name.trim(),
      birthYear: birthYear,
      birthMonth: birthMonth,
      birthDay: birthDay,
      birthHour: hourUnknown ? undefined : birthHour,
      calendarType: calendarType,
      gender: gender
    }
    
    onAddProfile(newProfile)
    // 방금 저장한 프로필이 선택되므로 입력칸 값은 더 이상 '저장 전 값'이 아니다.
    // 입력칸은 저장된 프로필을 따라간다(아래 selectedProfile 동기화 효과).
    setIsDraftDirty(false)
    onDraftChange?.(null)
    setName("")
    setBirthYear(2000)
    setBirthMonth(1)
    setBirthDay(1)
    setBirthHour(undefined)
    setHourUnknown(false)
    setCalendarType('solar')
    setGender('male')
  }

  // 입력칸을 고친 뒤에는 그 값을 부모에 올려 보낸다.
  // ('운세 보기'가 저장된 프로필이 아니라 지금 입력된 값으로 계산하도록)
  useEffect(() => {
    if (!isDraftDirty) return
    onDraftChange?.({
      birthYear,
      birthMonth,
      birthDay,
      birthHour: hourUnknown ? undefined : birthHour,
      calendarType,
      gender,
    })
  }, [
    isDraftDirty,
    birthYear,
    birthMonth,
    birthDay,
    birthHour,
    hourUnknown,
    calendarType,
    gender,
    onDraftChange,
  ])

  // 저장된 프로필이 바뀌면(최초 로드·새로 추가·선택 변경) 입력칸도 그 값으로 맞춘다.
  // 화면에 보이는 생년월일과 실제 계산에 쓰는 값이 어긋나지 않게 한다.
  useEffect(() => {
    const id = selectedProfile?.id ?? null
    if (id === lastSyncedProfileId.current) return
    lastSyncedProfileId.current = id
    if (!selectedProfile) return
    setBirthYear(selectedProfile.birthYear)
    setBirthMonth(selectedProfile.birthMonth)
    setBirthDay(selectedProfile.birthDay)
    setCalendarType(selectedProfile.calendarType)
    setGender(selectedProfile.gender || 'male')
    if (selectedProfile.birthHour !== undefined) {
      setBirthHour(selectedProfile.birthHour)
      setHourUnknown(false)
    } else {
      setBirthHour(undefined)
      setHourUnknown(false)
    }
    setIsDraftDirty(false)
  }, [selectedProfile])

  // A안 · 딥 미드나잇 네이비 × 골드 — 기본정보 카드
  const labelStyle = { color: '#f0d793' } as const
  const subLabelStyle = { color: '#e6c46a' } as const
  const selectItemClass = 'text-[#f4f1e6] focus:bg-[#263a6b] focus:text-[#f7e3a6]'

  const radioCard = (on: boolean) => ({
    ...(on ? PLAY_CHIP_ON : PLAY_CHIP),
    borderRadius: 18,
    border: on ? '1.5px solid rgba(255,246,212,0.96)' : '1.5px solid rgba(232,199,115,0.22)',
  })

  return (
    <div 
      className="rounded-3xl p-6 relative overflow-hidden shadow-xl"
      style={PLAY_CARD}
    >
      {/* Moon decoration in top right corner */}
      <div className="absolute top-5 right-5 pointer-events-none">
        <div className="relative">
          {/* Moon glow */}
          <div 
            className="absolute -inset-2 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(232, 199, 115, 0.22) 0%, transparent 70%)' }}
          />
          {/* Moon body */}
          <div 
            className="w-10 h-10 rounded-full"
            style={{
              background: 'linear-gradient(135deg, #fff3c4 0%, #f3d98b 45%, #c99733 100%)',
              boxShadow: '0 0 20px rgba(232, 199, 115, 0.45)',
            }}
          />
          {/* Crescent shadow */}
          <div 
            className="absolute top-0.5 right-0 w-8 h-8 rounded-full"
            style={{ background: '#0f1830' }}
          />
        </div>
      </div>

      {/* Card title with sparkle */}
      <div className="flex items-center gap-2 mb-6">
        <span style={{ color: '#e8c773' }}>✧</span>
        <h2 className="text-lg font-bold" style={{ color: '#f3d98b' }}>{t('profile.basicInfoTitle')}</h2>
      </div>
      
      {/* 이름 입력 */}
      <div className="mb-6">
        <Label className="text-sm font-bold mb-2 block" style={labelStyle}>{t('profile.name')}</Label>
        <div className="flex gap-3">
          <Input
            placeholder={t('profile.namePlaceholder')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 h-12 rounded-full text-[#f4f1e6] placeholder:text-[#8b97b6] px-5"
            style={PLAY_FIELD}
          />
          <Button 
            onClick={handleAddProfile}
            className="h-12 px-6 rounded-full font-bold transition-all active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #fbeab6 0%, #f3d98b 34%, #e4be60 64%, #c99733 100%)',
              color: '#231906',
              border: '1px solid rgba(255,246,214,0.95)',
              boxShadow: '0 6px 20px rgba(232,199,115,0.34), inset 0 1px 0 rgba(255,255,255,0.6)',
            }}
          >
            <Plus className="h-4 w-4 mr-1" />
            {t('profile.add')}
          </Button>
        </div>
      </div>

      {/* 달력 선택 */}
      <div className="mb-6">
        <Label className="text-sm font-bold mb-2 block" style={labelStyle}>{t('date.calendar')}</Label>
        <RadioGroup
          value={calendarType}
          onValueChange={(value) => {
            setCalendarType(value as 'solar' | 'lunar')
            setIsDraftDirty(true)
          }}
          className="flex gap-3"
        >
          <label 
            htmlFor="profile-solar" 
            className="flex items-center gap-3 cursor-pointer flex-1 rounded-2xl px-4 py-3 transition-all active:scale-95"
            style={radioCard(calendarType === 'solar')}
          >
            <div 
              className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
              style={{ borderColor: calendarType === 'solar' ? '#6b4a12' : 'rgba(214,222,240,0.62)' }}
            >
              {calendarType === 'solar' && <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#5a3c0c' }} />}
            </div>
            <RadioGroupItem value="solar" id="profile-solar" className="sr-only" />
            <span className="text-sm font-semibold" style={{ color: calendarType === 'solar' ? '#231906' : '#f4f1e6' }}>
              {t('profile.solar')}
            </span>
            {calendarType === 'solar' && <span className="ml-auto text-xs" style={{ color: '#6b4a12' }}>✦</span>}
          </label>
          <label 
            htmlFor="profile-lunar" 
            className="flex items-center gap-3 cursor-pointer flex-1 rounded-2xl px-4 py-3 transition-all active:scale-95"
            style={radioCard(calendarType === 'lunar')}
          >
            <div 
              className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
              style={{ borderColor: calendarType === 'lunar' ? '#6b4a12' : 'rgba(214,222,240,0.62)' }}
            >
              {calendarType === 'lunar' && <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#5a3c0c' }} />}
            </div>
            <RadioGroupItem value="lunar" id="profile-lunar" className="sr-only" />
            <span className="text-sm font-semibold" style={{ color: calendarType === 'lunar' ? '#231906' : '#f4f1e6' }}>
              {t('profile.lunar')}
            </span>
            {calendarType === 'lunar' && <span className="ml-auto text-xs" style={{ color: '#6b4a12' }}>✦</span>}
          </label>
        </RadioGroup>
      </div>

      {/* 성별 선택 */}
      <div className="mb-6">
        <Label className="text-sm font-bold mb-2 block" style={labelStyle}>{t('profile.gender')}</Label>
        <RadioGroup
          value={gender}
          onValueChange={(value) => {
            setGender(value as 'male' | 'female')
            setIsDraftDirty(true)
          }}
          className="flex gap-3"
        >
          <label 
            htmlFor="profile-male" 
            className="flex items-center gap-3 cursor-pointer flex-1 rounded-2xl px-4 py-3 transition-all active:scale-95"
            style={radioCard(gender === 'male')}
          >
            <div 
              className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
              style={{ borderColor: gender === 'male' ? '#6b4a12' : 'rgba(214,222,240,0.62)' }}
            >
              {gender === 'male' && <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#5a3c0c' }} />}
            </div>
            <RadioGroupItem value="male" id="profile-male" className="sr-only" />
            <span className="text-sm font-semibold" style={{ color: gender === 'male' ? '#231906' : '#f4f1e6' }}>
              {t('profile.male')}
            </span>
          </label>
          <label 
            htmlFor="profile-female" 
            className="flex items-center gap-3 cursor-pointer flex-1 rounded-2xl px-4 py-3 transition-all active:scale-95"
            style={radioCard(gender === 'female')}
          >
            <div 
              className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
              style={{ borderColor: gender === 'female' ? '#6b4a12' : 'rgba(214,222,240,0.62)' }}
            >
              {gender === 'female' && <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#5a3c0c' }} />}
            </div>
            <RadioGroupItem value="female" id="profile-female" className="sr-only" />
            <span className="text-sm font-semibold" style={{ color: gender === 'female' ? '#231906' : '#f4f1e6' }}>
              {t('profile.female')}
            </span>
          </label>
        </RadioGroup>
      </div>

      {/* 날짜 선택 */}
      <div className="mb-6">
        <Label className="text-sm font-bold mb-2 block" style={labelStyle}>{t('date.select')}</Label>
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <Label className="text-xs font-medium mb-1 block" style={subLabelStyle}>{t('date.year')}</Label>
            <Select value={birthYear.toString()} onValueChange={(v) => {
              setBirthYear(parseInt(v))
              setIsDraftDirty(true)
            }}>
              <SelectTrigger 
                className="h-12 rounded-xl font-medium"
                style={PLAY_FIELD}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl" style={PLAY_SELECT_CONTENT}>
                {years.map((y) => (
                  <SelectItem key={y} value={y.toString()} className={selectItemClass}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium mb-1 block" style={subLabelStyle}>{t('date.month')}</Label>
            <Select value={birthMonth.toString()} onValueChange={(v) => {
              setBirthMonth(parseInt(v))
              setIsDraftDirty(true)
            }}>
              <SelectTrigger 
                className="h-12 rounded-xl font-medium"
                style={PLAY_FIELD}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl" style={PLAY_SELECT_CONTENT}>
                {months.map((m) => (
                  <SelectItem key={m} value={m.toString()} className={selectItemClass}>{String(m).padStart(2, '0')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium mb-1 block" style={subLabelStyle}>{t('date.day')}</Label>
            <Select value={birthDay.toString()} onValueChange={(v) => {
              setBirthDay(parseInt(v))
              setIsDraftDirty(true)
            }}>
              <SelectTrigger 
                className="h-12 rounded-xl font-medium"
                style={PLAY_FIELD}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl" style={PLAY_SELECT_CONTENT}>
                {days.map((d) => (
                  <SelectItem key={d} value={d.toString()} className={selectItemClass}>{String(d).padStart(2, '0')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t mb-6" style={{ borderColor: 'rgba(232,199,115,0.18)' }} />

      {/* 시간 선택 */}
      <div className="mb-6">
        <Label className="text-sm font-bold mb-2 block" style={labelStyle}>{t('date.hour')}</Label>
        <Select value={hourSelectValue} onValueChange={handleHourSelect}>
          <SelectTrigger 
            className="h-12 rounded-xl font-medium max-w-[200px]"
            style={PLAY_FIELD}
          >
            <SelectValue placeholder={t('date.hour')} />
          </SelectTrigger>
          <SelectContent className="rounded-xl" style={PLAY_SELECT_CONTENT}>
            <SelectItem value="unknown" className={selectItemClass}>{t('profile.hourUnknown')}</SelectItem>
            {hourOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value.toString()} className={selectItemClass}>
                {opt.label} ({opt.time})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 저장된 프로필 목록 */}
      <div className="flex items-center gap-2 mb-4 mt-2">
        <span style={{ color: '#e8c773' }}>✧</span>
        <h3 className="text-base font-bold" style={{ color: '#f3d98b' }}>{t('profile.title')}</h3>
      </div>
      <div className="space-y-2" suppressHydrationWarning>
        {!isHydrated ? (
          <p className="text-center py-4 text-sm" style={{ color: '#9aa6c4' }} suppressHydrationWarning>
            {t('profile.loading')}
          </p>
        ) : profiles.length > 0 ? (
          profiles.map((profile) => {
            const on = selectedProfile?.id === profile.id
            return (
              <div
                key={profile.id}
                onClick={() => handleSelectProfileWithSync(profile)}
                className="flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all"
                style={
                  on
                    ? {
                        background:
                          'linear-gradient(135deg, rgba(232,199,115,0.20) 0%, rgba(232,199,115,0.06) 100%)',
                        border: '1px solid rgba(232,199,115,0.70)',
                        boxShadow:
                          '0 5px 16px rgba(0,0,0,0.30), inset 0 1px 0 rgba(255,255,255,0.10), 0 0 14px rgba(232,199,115,0.12)',
                      }
                    : PLAY_CHIP
                }
              >
                <div>
                  <p className="font-semibold" style={{ color: '#f4f1e6' }}>{profile.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#e6c46a' }}>
                    {profile.birthYear}-{String(profile.birthMonth).padStart(2, '0')}-{String(profile.birthDay).padStart(2, '0')}
                    {profile.birthHour !== undefined
                      ? ` · ${formatBirthHourDisplay(language, profile.birthHour)}`
                      : ` · ${t('profile.hourNotEntered')}`}
                    {' '}({profile.calendarType === 'lunar' ? t('profile.lunar') : t('profile.solar')})
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeleteProfile(profile.id)
                  }}
                  className="text-[#9aa6c4] hover:text-[#fda4af] hover:bg-[rgba(244,63,94,0.14)]"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )
          })
        ) : (
          <p className="text-center py-4 text-sm" style={{ color: '#9aa6c4' }} suppressHydrationWarning>
            {t('profile.emptyList')}
          </p>
        )}
      </div>
    </div>
  )
}
