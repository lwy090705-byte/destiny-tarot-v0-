'use client'

import { useState, useMemo } from 'react'
import { X } from 'lucide-react'
import { useAnnouncement } from '@/lib/announcement-context'
import { useLanguage } from '@/lib/language-context'
import { useBackLayer } from '@/lib/back-nav'
import {
  buildUpdateAnnouncementContent,
  WELCOME_ANNOUNCEMENT_ID,
} from '@/lib/update-announcement-content'

interface AnnouncementModalProps {
  isOpen: boolean
  onClose: () => void
}

function announcementDateLocale(language: string): string {
  if (language === 'ko') return 'ko-KR'
  if (language === 'ja') return 'ja-JP'
  if (language === 'zh') return 'zh-CN'
  return language
}

/**
 * 아랍어처럼 RTL 로케일은 `toLocaleDateString`이 숫자 사이에 RTL 표시문자(U+200F)를
 * 넣어 "4‏/12‏/2026"이 "42026/12/"처럼 뒤집혀 보인다.
 * 날짜는 라틴 숫자 연-월-일로 고정해 어느 언어에서나 같게 보이도록 한다.
 */
function formatAnnouncementDate(language: string, iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  if (language === 'ko') return `${date.getFullYear()}. ${date.getMonth() + 1}. ${date.getDate()}.`
  if (language === 'ar') {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}/${m}/${d}`
  }
  return date.toLocaleDateString(announcementDateLocale(language))
}

export function AnnouncementModal({ isOpen, onClose }: AnnouncementModalProps) {
  const { getLatestAnnouncement, markAnnouncementAsSeen } = useAnnouncement()
  const { t, language } = useLanguage()
  const [isClosing, setIsClosing] = useState(false)
  // 공지 팝업은 **버전당 1회**만 뜬다.
  // (예전에는 '다시 보지 않기'를 직접 누를 때만 저장돼 매 방문마다 떴다.)
  // 체크박스는 켜진 채로 시작하고, 그대로 닫 우면 바로 '본 것으로' 저장한다.
  const [doNotShow, setDoNotShow] = useState(true)

  const announcement = getLatestAnnouncement()

  const { title, content } = useMemo(() => {
    if (!announcement) return { title: '', content: '' }
    if (announcement.id === WELCOME_ANNOUNCEMENT_ID) {
      return buildUpdateAnnouncementContent(t)
    }
    return { title: announcement.title, content: announcement.content }
  }, [announcement, t])

  const visible = isOpen && !!announcement

  const handleClose = () => {
    setIsClosing(true)
    setTimeout(() => {
      if (doNotShow) {
        markAnnouncementAsSeen()
      }
      onClose()
      setIsClosing(false)
    }, 300)
  }

  // 폰 뒤로가기 → 공지 팝업을 닫는다.
  useBackLayer(visible, handleClose)

  if (!isOpen || !announcement) return null

  return (
    <div
      className={`fixed inset-0 bg-black/50 flex items-center justify-center z-[80] p-4 transition-opacity duration-300 ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={handleClose}
      dir="ltr"
    >
      <div
        data-announcement-modal="panel"
        className={`bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[84dvh] flex flex-col overflow-hidden transition-all duration-300 ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
        onClick={(e) => e.stopPropagation()}
        dir="ltr"
      >
        {/* 상단 헤더 — shrink-0 고정 (스크롤과 무관하게 제목·이모지가 잘리지 않는다) */}
        <div
          data-announcement-modal="header"
          className="bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 px-6 pt-6 pb-5 text-white relative shrink-0"
        >
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-lg transition-colors"
            aria-label={t('updatePopup.confirm')}
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 mb-2 pe-8">
            {announcement.isNew && (
              <span
                className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shrink-0"
                dir="ltr"
              >
                {t('updatePopup.newBadge')}
              </span>
            )}
          </div>

          <h2
            className="text-lg sm:text-xl font-bold text-white break-words leading-snug pe-8"
            dir="auto"
          >
            {title}
          </h2>
          <p className="text-sm text-white/80 mt-1" dir="ltr">
            {formatAnnouncementDate(language, announcement.createdAt)}
          </p>
        </div>

        {/* 가운데 본문만 스크롤 — flex-1 min-h-0 */}
        <div
          data-announcement-modal="body"
          className="px-6 py-5 flex-1 min-h-0 overflow-y-auto overscroll-contain"
        >
          <div
            className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap break-words"
            dir="auto"
          >
            {content}
          </div>
        </div>

        {/* 하단 버튼 — shrink-0 고정 */}
        <div data-announcement-modal="footer" className="bg-gray-50 px-6 py-4 border-t space-y-3 shrink-0">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={doNotShow}
              onChange={(e) => setDoNotShow(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-violet-600 accent-violet-600 cursor-pointer shrink-0"
            />
            <span className="text-sm text-gray-500 break-words" dir="ltr">
              {t('updatePopup.dontShowAgain')}
            </span>
          </label>

          <button
            onClick={handleClose}
            dir="ltr"
            className="w-full bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm sm:text-base break-words"
          >
            {t('updatePopup.confirm')}
          </button>
        </div>
      </div>
    </div>
  )
}
