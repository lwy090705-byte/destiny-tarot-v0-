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
      className={`fixed inset-0 bg-[#020514]/80 backdrop-blur-sm flex items-center justify-center z-[80] p-4 transition-opacity duration-300 ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={handleClose}
      dir="ltr"
    >
      <div
        data-announcement-modal="panel"
        data-testid="announcement-modal"
        className={`lg-modal-card rounded-3xl max-w-md w-full max-h-[84dvh] flex flex-col overflow-hidden transition-all duration-300 ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
        onClick={(e) => e.stopPropagation()}
        dir="ltr"
        role="dialog"
        aria-modal="true"
      >
        {/* 상단 헤더 — shrink-0 고정 (스크롤과 무관하게 제목·이모지가 잘리지 않는다) */}
        <div
          data-announcement-modal="header"
          className="px-6 pt-6 pb-5 text-white relative shrink-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(36,52,107,0.96) 0%, rgba(14,23,52,0.98) 55%, rgba(66,48,14,0.94) 100%)',
            borderBottom: '1px solid rgba(232,199,115,0.42)',
          }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(246,216,121,0.24) 0%, transparent 70%)' }}
          />
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full transition-colors"
            style={{
              background: 'rgba(10,14,44,0.82)',
              border: '1px solid rgba(212,175,55,0.55)',
              color: '#f7e7a8',
            }}
            aria-label={t('updatePopup.confirm')}
          >
            <X className="h-4 w-4" strokeWidth={2.4} />
          </button>

          <div className="relative flex items-center gap-2 mb-2 pe-10">
            {announcement.isNew && (
              <span
                className="text-[#2a1a03] text-[11px] font-black px-2 py-0.5 rounded-full shrink-0"
                dir="ltr"
                style={{
                  background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 66%, #c99a24 100%)',
                  border: '1px solid rgba(255,246,208,0.85)',
                }}
              >
                {t('updatePopup.newBadge')}
              </span>
            )}
          </div>

          <h2
            className="relative text-lg sm:text-xl font-extrabold lg-gold-text break-words leading-snug pe-10"
            dir="auto"
          >
            {title}
          </h2>
          <p className="relative text-[13px] text-[#c6cdf0] mt-1" dir="ltr">
            {formatAnnouncementDate(language, announcement.createdAt)}
          </p>
        </div>

        {/* 가운데 본문만 스크롤 — flex-1 min-h-0 */}
        <div
          data-announcement-modal="body"
          className="px-6 py-5 flex-1 min-h-0 overflow-y-auto overscroll-contain"
        >
          <div
            className="text-[#e6e9f8] text-sm leading-relaxed whitespace-pre-wrap break-words"
            dir="auto"
          >
            {content}
          </div>
        </div>

        {/* 하단 버튼 — shrink-0 고정 */}
        <div
          data-announcement-modal="footer"
          className="px-6 py-4 space-y-3 shrink-0"
          style={{
            background: 'rgba(4,8,28,0.55)',
            borderTop: '1px solid rgba(232,199,115,0.28)',
          }}
        >
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={doNotShow}
              onChange={(e) => setDoNotShow(e.target.checked)}
              className="w-4 h-4 rounded cursor-pointer shrink-0 accent-[#f0c23c]"
              style={{ border: '1px solid rgba(212,175,55,0.7)' }}
            />
            <span className="text-[13px] text-[#c6cdf0] break-words" dir="ltr">
              {t('updatePopup.dontShowAgain')}
            </span>
          </label>

          <button
            onClick={handleClose}
            dir="ltr"
            data-testid="announcement-modal-confirm"
            className="lg-btn-gold w-full py-3 px-4 rounded-xl transition-all text-sm sm:text-base font-black break-words"
          >
            {t('updatePopup.confirm')}
          </button>
        </div>
      </div>
    </div>
  )
}
