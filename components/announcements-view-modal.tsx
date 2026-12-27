'use client'

import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { useAnnouncement } from '@/lib/announcement-context'
import { useBackLayer } from '@/lib/back-nav'
import { WELCOME_ANNOUNCEMENT_ID, WELCOME_ANNOUNCEMENT_UPDATED_AT } from '@/lib/update-announcement-content'
import {
  getLanguageTypographyClass,
  languageTypography,
} from '@/lib/language-typography'

const FEATURE_KEYS = [
  'updatePopup.feature1',
  'updatePopup.feature2',
  'updatePopup.feature3',
  'updatePopup.feature4',
  'updatePopup.feature5',
] as const

interface AnnouncementsViewModalProps {
  isOpen: boolean
  onClose: () => void
}

function formatAnnouncementDate(language: string, iso: string): string {
  const date = new Date(iso)
  if (language === 'ko') {
    return `${date.getFullYear()}. ${date.getMonth() + 1}. ${date.getDate()}.`
  }
  if (language === 'ja' || language === 'zh') {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  }
  return date.toLocaleDateString(language, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function AnnouncementsViewModal({ isOpen, onClose }: AnnouncementsViewModalProps) {
  const { t, language } = useLanguage()
  const { getLatestAnnouncement } = useAnnouncement()
  const [isClosing, setIsClosing] = useState(false)

  const langClass = getLanguageTypographyClass(language)
  const typo = languageTypography[language]

  const announcement = getLatestAnnouncement()

  const displayDate = useMemo(() => {
    if (!announcement) return formatAnnouncementDate(language, WELCOME_ANNOUNCEMENT_UPDATED_AT)
    const iso =
      announcement.id === WELCOME_ANNOUNCEMENT_ID
        ? WELCOME_ANNOUNCEMENT_UPDATED_AT
        : announcement.createdAt
    return formatAnnouncementDate(language, iso)
  }, [announcement, language])

  const handleClose = () => {
    if (isClosing) return
    setIsClosing(true)
    window.setTimeout(() => {
      onClose()
      setIsClosing(false)
    }, 220)
  }

  // 폰 뒤로가기 → 공지사항 보기 모달을 닫는다.
  useBackLayer(isOpen, handleClose)

  if (!isOpen) return null

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 transition-opacity duration-200 ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={handleClose}
    >
      <div
        className={`w-full max-w-md max-h-[85dvh] overflow-y-auto overscroll-contain rounded-3xl transition-all duration-200 ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
        style={{
          background: 'linear-gradient(180deg, #fefcf8 0%, #f5f0ff 55%, #faf5ff 100%)',
          boxShadow: '0 8px 40px rgba(108, 43, 217, 0.18), 0 0 0 2px #d4af37',
          border: '2px solid #d4af37',
          fontFamily: typo.fontFamily,
          wordBreak: typo.wordBreak as 'keep-all' | 'normal',
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t('announcements.title')}
      >
        <div className={`relative px-4 py-3.5 ${langClass}`}>
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-lg px-1.5 py-1 text-[#5b21b6] hover:text-[#4c1d95] hover:bg-violet-100/60 transition-colors"
            aria-label={t('usageGuide.close')}
          >
            <span className="text-xs font-semibold leading-none">{t('usageGuide.close')}</span>
            <X className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} aria-hidden />
          </button>

          <div className="flex items-center justify-center gap-2 mb-2 pr-16">
            <h2
              className="text-lg font-extrabold text-[#4c1d95] text-center tracking-tight m-0"
              style={{ textShadow: '0 1px 0 rgba(255,255,255,0.9)' }}
              suppressHydrationWarning
            >
              {t('announcements.title')}
            </h2>
            {announcement?.isNew && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                {t('updatePopup.newBadge')}
              </span>
            )}
          </div>

          {/* 2026.12.27 v4.0 업데이트 배너 */}
          <div
            className="flex items-center justify-center gap-1.5 mb-2.5 py-1 rounded-full"
            style={{
              background: 'linear-gradient(90deg, #4c1d95 0%, #7c3aed 45%, #d4af37 100%)',
              boxShadow: '0 4px 14px rgba(108,43,217,0.28)',
            }}
          >
            <span className="text-[11px] font-black tracking-widest text-white">2026.12.27</span>
            <span className="text-[10px] font-bold text-white/90">UPDATE</span>
          </div>

          <p
            className="text-sm font-bold text-[#5b21b6] leading-snug mb-1.5 text-center"
            style={{ letterSpacing: typo.letterSpacing }}
            suppressHydrationWarning
          >
            {t('updatePopup.title')}
          </p>

          {displayDate && (
            <p
              className="text-xs font-medium text-[#7c3aed] mb-3.5 text-center opacity-80"
              style={{ letterSpacing: typo.letterSpacing }}
              dir="ltr"
            >
              {displayDate}
            </p>
          )}

          <p
            className="text-sm font-bold text-[#5b21b6] mb-2 leading-snug"
            style={{ letterSpacing: typo.letterSpacing }}
            suppressHydrationWarning
          >
            {t('updatePopup.featuresTitle')}
          </p>

          <ul className="space-y-1.5 m-0 mb-3.5 p-0 list-none">
            {FEATURE_KEYS.map((key) => (
              <li
                key={key}
                className="text-sm font-medium text-[#3b0764] leading-[1.65] pl-0.5"
                style={{ letterSpacing: typo.letterSpacing }}
                suppressHydrationWarning
              >
                {t(key)}
              </li>
            ))}
          </ul>

          <p
            className="text-sm font-medium text-[#3b0764] leading-[1.7] mb-3"
            style={{ letterSpacing: typo.letterSpacing }}
            suppressHydrationWarning
          >
            {t('updatePopup.pointsNotice')}
          </p>

          <p
            className="text-sm font-medium text-[#3b0764] leading-[1.7] mb-3"
            style={{ letterSpacing: typo.letterSpacing }}
            suppressHydrationWarning
          >
            {t('updatePopup.closing')}
          </p>

          <p
            className="text-sm font-medium text-[#3b0764] leading-[1.7] m-0"
            style={{ letterSpacing: typo.letterSpacing }}
            suppressHydrationWarning
          >
            {t('updatePopup.thanks')}.
          </p>
        </div>
      </div>
    </div>
  )
}
