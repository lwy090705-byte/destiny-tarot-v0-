'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { useBackLayer } from '@/lib/back-nav'
import { getUsageGuideV4 } from '@/lib/i18n/usage-guide-v4'
import {
  getLanguageTypographyClass,
  languageTypography,
} from '@/lib/language-typography'

const GUIDE_BLOCKS = [
  {
    icon: '🌙',
    labelKey: 'usageGuide.myungliLabel',
    descKey: 'usageGuide.myungliDesc',
  },
  {
    icon: '☀️',
    labelKey: 'usageGuide.dailyLabel',
    descKey: 'usageGuide.dailyDesc',
  },
  {
    icon: '💕',
    labelKey: 'usageGuide.compatibilityLabel',
    descKey: 'usageGuide.compatibilityDesc',
  },
  {
    icon: '🔮',
    labelKey: 'usageGuide.tarotLabel',
    descKey: 'usageGuide.tarotDesc',
  },
  {
    icon: '🧩',
    labelKey: 'usageGuide.mbtiLabel',
    descKey: 'usageGuide.mbtiDesc',
  },
  {
    icon: '💭',
    labelKey: 'usageGuide.dreamLabel',
    descKey: 'usageGuide.dreamDesc',
  },
  {
    icon: '🎰',
    labelKey: 'usageGuide.lottoLabel',
    descKey: 'usageGuide.lottoDesc',
  },
  {
    icon: '📢',
    labelKey: 'usageGuide.noticeLabel',
    descKey: 'usageGuide.noticeDesc',
  },
] as const

interface UsageGuideModalProps {
  isOpen: boolean
  onClose: () => void
}

export function UsageGuideModal({ isOpen, onClose }: UsageGuideModalProps) {
  const { t, language } = useLanguage()
  const [isClosing, setIsClosing] = useState(false)

  // v4.0 프리미엄 5종은 ‘동양사주 · 오늘의 운세’와 같은 개별 안내 항목으로 17개국어 제공한다.
  const v4GuideItems = getUsageGuideV4(language)
  const guideBlocks = [
    ...GUIDE_BLOCKS.slice(0, -1).map(({ icon, labelKey, descKey }) => ({
      icon,
      label: t(labelKey),
      desc: t(descKey),
    })),
    ...v4GuideItems,
    ...GUIDE_BLOCKS.slice(-1).map(({ icon, labelKey, descKey }) => ({
      icon,
      label: t(labelKey),
      desc: t(descKey),
    })),
  ]

  const langClass = getLanguageTypographyClass(language)
  const typo = languageTypography[language]

  const handleClose = () => {
    if (isClosing) return
    setIsClosing(true)
    window.setTimeout(() => {
      onClose()
      setIsClosing(false)
    }, 220)
  }

  // 폰 뒤로가기 → 이용방법 모달을 닫는다.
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
        aria-label={t('usageGuide.title')}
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

          <h2
            className="text-lg font-extrabold text-[#4c1d95] mb-2.5 text-center tracking-tight pr-16"
            style={{ textShadow: '0 1px 0 rgba(255,255,255,0.9)' }}
            suppressHydrationWarning
          >
            {t('usageGuide.title')}
          </h2>

          <p
            className="text-sm font-medium text-[#3b0764] leading-relaxed mb-3.5"
            style={{ letterSpacing: typo.letterSpacing }}
            suppressHydrationWarning
          >
            {t('usageGuide.intro')}
          </p>

          {/* 새 기능 안내 */}
          <div
            className="rounded-2xl px-3.5 py-3 mb-4"
            style={{
              background: 'linear-gradient(135deg, #f3e8ff 0%, #fef3c7 100%)',
              border: '1.5px solid #d4af37',
              boxShadow: '0 4px 16px rgba(212,175,55,0.18)',
            }}
          >
            <p
              className="flex items-center gap-1.5 text-sm font-extrabold text-[#7c2d12] m-0 mb-1.5"
              style={{ letterSpacing: typo.letterSpacing }}
              suppressHydrationWarning
            >
              <span
                className="text-[10px] font-black px-1.5 py-0.5 rounded-full text-white"
                style={{ background: 'linear-gradient(90deg, #6c2bd9, #d4af37)' }}
              >
                NEW
              </span>
              {t('usageGuide.v35Title')}
            </p>
            <p
              className="text-[13px] font-medium text-[#3b0764] m-0 leading-[1.7] whitespace-pre-line"
              style={{ letterSpacing: typo.letterSpacing }}
              suppressHydrationWarning
            >
              {t('usageGuide.v35Body')}
            </p>
          </div>

          <ul className="space-y-3.5 m-0 p-0 list-none">
            {guideBlocks.map(({ icon, label, desc }, idx) => (
              <li key={`${idx}-${label}`}>
                <p
                  className="text-sm font-bold text-[#5b21b6] m-0 leading-snug"
                  style={{ letterSpacing: typo.letterSpacing }}
                  suppressHydrationWarning
                >
                  <span className="mr-1" aria-hidden>{icon}</span>
                  {label}
                </p>
                <p
                  className="text-sm font-medium text-[#3b0764] m-0 mt-1.5 pl-0.5 leading-[1.65]"
                  style={{ letterSpacing: typo.letterSpacing }}
                  suppressHydrationWarning
                >
                  {desc}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
