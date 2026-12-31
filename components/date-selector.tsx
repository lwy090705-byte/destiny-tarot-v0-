"use client"

import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import type { Language } from "@/lib/i18n"
import { translations, koTranslations } from "@/lib/i18n"
import { resolveTranslation } from "@/lib/i18n/resolve-translation"
import { PLAY_CARD, PLAY_FIELD, PLAY_SELECT_CONTENT } from "./play-dark-theme"

interface DateSelectorProps {
  year: number
  month: number
  day: number
  hour?: number
  calendarType: 'solar' | 'lunar'
  showHour?: boolean
  onYearChange: (year: number) => void
  onMonthChange: (month: number) => void
  onDayChange: (day: number) => void
  onHourChange?: (hour: number) => void
  onCalendarTypeChange: (type: 'solar' | 'lunar') => void
  language: Language
}

export function DateSelector({
  year,
  month,
  day,
  hour,
  calendarType,
  showHour = false,
  onYearChange,
  onMonthChange,
  onDayChange,
  onHourChange,
  onCalendarTypeChange,
  language
}: DateSelectorProps) {
  const t = (key: string) => resolveTranslation(language, translations[language], koTranslations, key)
  
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i)
  const months = Array.from({ length: 12 }, (_, i) => i + 1)
  const days = Array.from({ length: 31 }, (_, i) => i + 1)
  const hours = Array.from({ length: 24 }, (_, i) => i)

  const itemClass = "text-[#f4f1e6] focus:bg-[#263a6b] focus:text-[#f7e3a6]"

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-4" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
        <h3 className="font-semibold mb-3" style={{ color: '#f3d98b' }}>{t('date.calendar')}</h3>
        <RadioGroup
          value={calendarType}
          onValueChange={(value) => onCalendarTypeChange(value as 'solar' | 'lunar')}
          className="flex gap-6"
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="solar" id="solar" className="border-[#e8c773]/50 text-[#e8c773]" />
            <Label htmlFor="solar" className="cursor-pointer" style={{ color: '#f4f1e6' }}>{t('profile.solar')}</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="lunar" id="lunar" className="border-[#e8c773]/50 text-[#e8c773]" />
            <Label htmlFor="lunar" className="cursor-pointer" style={{ color: '#f4f1e6' }}>{t('profile.lunar')}</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="rounded-2xl p-4" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
        <h3 className="font-semibold mb-3" style={{ color: '#f3d98b' }}>{t('date.select')}</h3>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label className="text-sm" style={{ color: '#b8c0d9' }}>{t('date.year')}</Label>
            <Select value={year.toString()} onValueChange={(v) => onYearChange(parseInt(v))}>
              <SelectTrigger className="mt-1" style={PLAY_FIELD}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl" style={PLAY_SELECT_CONTENT}>
                {years.map((y) => (
                  <SelectItem key={y} value={y.toString()} className={itemClass}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm" style={{ color: '#b8c0d9' }}>{t('date.month')}</Label>
            <Select value={month.toString()} onValueChange={(v) => onMonthChange(parseInt(v))}>
              <SelectTrigger className="mt-1" style={PLAY_FIELD}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl" style={PLAY_SELECT_CONTENT}>
                {months.map((m) => (
                  <SelectItem key={m} value={m.toString()} className={itemClass}>{String(m).padStart(2, '0')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm" style={{ color: '#b8c0d9' }}>{t('date.day')}</Label>
            <Select value={day.toString()} onValueChange={(v) => onDayChange(parseInt(v))}>
              <SelectTrigger className="mt-1" style={PLAY_FIELD}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl" style={PLAY_SELECT_CONTENT}>
                {days.map((d) => (
                  <SelectItem key={d} value={d.toString()} className={itemClass}>{String(d).padStart(2, '0')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {showHour && (
          <div className="mt-3">
            <Label className="text-sm" style={{ color: '#b8c0d9' }}>{t('date.hour')}</Label>
            <Select 
              value={hour?.toString() || ""} 
              onValueChange={(v) => onHourChange?.(parseInt(v))}
            >
              <SelectTrigger className="mt-1 w-24" style={PLAY_FIELD}>
                <SelectValue placeholder={t('date.hour')} />
              </SelectTrigger>
              <SelectContent className="rounded-xl" style={PLAY_SELECT_CONTENT}>
                {hours.map((h) => (
                  <SelectItem key={h} value={h.toString()} className={itemClass}>
                    {String(h).padStart(2, '0')}:00
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </div>
  )
}
