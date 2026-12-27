"use client"

import type { SajuResult as SajuResultType } from "@/lib/types"
import type { Language } from "@/lib/i18n"
import { translations, koTranslations } from "@/lib/i18n"
import { resolveTranslation } from "@/lib/i18n/resolve-translation"
import { romanizeGanji } from "@/lib/saju"
import { PLAY_CARD, PLAY_SOFT } from "./play-dark-theme"

interface SajuResultProps {
  result: SajuResultType
  language: Language
}

export function SajuResult({ result, language }: SajuResultProps) {
  const t = (key: string) => resolveTranslation(language, translations[language], koTranslations, key)
  /** 기둥 한글 음(을해·신사 …) — 한국어는 그대로, 비한국어는 로마자(Eul-Hae·Sin-Sa …)로 바꿔 한글이 남지 않게 한다. */
  const reading = (combined: string) => (language === 'ko' ? combined : romanizeGanji(combined))

  return (
    <div className="rounded-2xl p-4" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
      <h3 className="text-base font-bold mb-4" style={{ color: '#f3d98b' }}>{t('saju.title')}</h3>
      
      {/* 4기둥 가로 배치 */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {/* 년주 */}
        <div className="text-center">
          <p className="text-xs mb-1" style={{ color: '#b8c0d9' }}>{t('saju.yearPillar')}</p>
          <div className="rounded-xl p-2" style={PLAY_SOFT}>
            <p className="text-2xl font-bold" style={{ color: '#f4f1e6' }}>{result.yearPillar.heavenlyStem}</p>
            <p className="text-xl" style={{ color: '#dbe1f0' }}>{result.yearPillar.earthlyBranch}</p>
            <p className="text-xs mt-1 leading-tight" style={{ color: '#e6c46a' }}>{reading(result.yearPillar.combined)}</p>
          </div>
        </div>

        {/* 월주 */}
        <div className="text-center">
          <p className="text-xs mb-1" style={{ color: '#b8c0d9' }}>{t('saju.monthPillar')}</p>
          <div className="rounded-xl p-2" style={PLAY_SOFT}>
            <p className="text-2xl font-bold" style={{ color: '#f4f1e6' }}>{result.monthPillar.heavenlyStem}</p>
            <p className="text-xl" style={{ color: '#dbe1f0' }}>{result.monthPillar.earthlyBranch}</p>
            <p className="text-xs mt-1 leading-tight" style={{ color: '#e6c46a' }}>{reading(result.monthPillar.combined)}</p>
          </div>
        </div>

        {/* 일주 (주) — 골드 강조 */}
        <div className="text-center">
          <p className="text-xs mb-1 font-semibold" style={{ color: '#f3d98b' }}>{t('saju.dayPillar')}</p>
          <div
            className="rounded-xl p-2"
            style={{
              background: 'linear-gradient(180deg, rgba(232,199,115,0.26) 0%, rgba(201,151,51,0.14) 100%)',
              border: '1.5px solid rgba(246,211,101,0.85)',
              boxShadow: '0 0 14px rgba(232,199,115,0.28), inset 0 1px 0 rgba(255,255,255,0.16)',
            }}
          >
            <p className="text-2xl font-extrabold" style={{ color: '#fff3cf' }}>{result.dayPillar.heavenlyStem}</p>
            <p className="text-xl font-semibold" style={{ color: '#f7e3a6' }}>{result.dayPillar.earthlyBranch}</p>
            <p className="text-xs mt-1 leading-tight font-semibold" style={{ color: '#f3d98b' }}>{reading(result.dayPillar.combined)}</p>
          </div>
        </div>

        {/* 시주 */}
        <div className="text-center">
          <p className="text-xs mb-1" style={{ color: '#b8c0d9' }}>{t('saju.hourPillar')}</p>
          <div className="rounded-xl p-2" style={PLAY_SOFT}>
            <p className="text-2xl font-bold" style={{ color: '#f4f1e6' }}>{result.hourPillar.heavenlyStem}</p>
            <p className="text-xl" style={{ color: '#dbe1f0' }}>{result.hourPillar.earthlyBranch}</p>
            <p className="text-xs mt-1 leading-tight" style={{ color: '#e6c46a' }}>{reading(result.hourPillar.combined)}</p>
          </div>
        </div>
      </div>

      <div className="space-y-2 text-sm pt-4" style={{ color: '#dbe1f0', borderTop: '1px solid rgba(232,199,115,0.18)' }}>
        <p>• {t('saju.yearDesc')}</p>
        <p>• {t('saju.monthDesc')}</p>
        <p>• {t('saju.dayDesc')}</p>
        <p>• {t('saju.hourDesc')}</p>
      </div>
    </div>
  )
}
