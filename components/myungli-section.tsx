"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { SajuResult } from "./saju-result"
import { calculateSaju, elementColors, getElementInfo } from "@/lib/saju"
import { formatMonthLabel, formatYearLabel } from "@/lib/date-label-i18n"
import type { FortuneProfileContext } from "@/lib/fortune"
import { loadMyungliFortuneBundle } from "@/lib/fortune-myungli-bundle"
import type { FortuneType, FortuneCategory, SajuResult as SajuResultType, FortuneResult, LifetimeFortune } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"
import { usePoints } from "@/lib/points-context"
import { usePremium } from "@/lib/use-premium"
import { shouldSkipFortunePointCharge } from "@/lib/premium-access"
import { PointsInsufficientModal } from "./points-insufficient-modal"
import { useResultScroll } from "@/hooks/use-result-scroll"
import { IS_PLAYSTORE } from "@/lib/platform"
import { showAdMobInterstitialOnce } from "@/lib/admob"
import { useBackLayer } from "@/lib/back-nav"
import { PLAY_CARD, PLAY_CHIP, PLAY_CHIP_ON, PLAY_CTA, PLAY_INSET, PLAY_SOFT, PLAY_TINTS } from "./play-dark-theme"

interface MyungliSectionProps {
  profileId?: string
  userCode?: string
  nickname?: string
  initialYear?: number
  initialMonth?: number
  initialDay?: number
  initialHour?: number
  initialName?: string
  initialGender?: 'male' | 'female'
  calendarType: 'solar' | 'lunar'
  onCalendarTypeChange: (type: 'solar' | 'lunar') => void
}

// v4 - uses useLanguage() context with language variable
export function MyungliSection({
  profileId,
  userCode,
  nickname,
  initialYear = 2000,
  initialMonth = 1,
  initialDay = 1,
  initialHour,
  initialName,
  initialGender = 'male',
  calendarType,
  onCalendarTypeChange,
}: MyungliSectionProps) {
  const { language, t } = useLanguage()
  const { deductPoints, hasEnoughPoints, points } = usePoints()
  const { premium } = usePremium()
  const ANALYSIS_COST = 10
  const skipPointCharge = shouldSkipFortunePointCharge(premium, 'myungli')
  // 결과가 새로 렌더링된 직후에만 결과 영역으로 이동한다(최초 진입 시에는 이동하지 않음).
  const { targetRef: resultRef, requestScroll: requestResultScroll } = useResultScroll()
  
  // 카테고리 이름을 현재 언어로 가져오기
  const getCategoryName = (category: FortuneCategory): string => {
    const categoryKeys: Record<FortuneCategory, string> = {
      total: 'fortune.total',
      wealth: 'fortune.wealth',
      business: 'fortune.business',
      love: 'fortune.love',
      relationships: 'fortune.relationships',
      health: 'fortune.health',
    }
    return t(categoryKeys[category])
  }
  
  // 타입 이름을 현재 언어로 가져오기
  const getTypeName = (type: FortuneType): string => {
    const typeKeys: Record<FortuneType, string> = {
      lifetime: 'fortune.lifetime',
      yearly: 'fortune.yearly',
      monthly: 'fortune.monthly',
      daily: 'fortune.daily',
    }
    return t(typeKeys[type])
  }
  
  // 시간은 입력칸(기본정보)에서 바로 바뀔 수 있으므로 props를 그대로 쓴다.
  // (useState로 처음 값만 잡으면 바뀐 시간이 계산에 반영되지 않는다.)
  const hour = initialHour

  const year = initialYear
  const month = initialMonth
  const day = initialDay
  const name = initialName?.trim() ? initialName : t('profile.defaultDisplayName')
  const gender = initialGender
  const currentYear = new Date().getFullYear()
  
  // Create profile context for personalized fortune generation - memoized to prevent recreations
  const profileContext: FortuneProfileContext = useMemo(() => ({
    profileId,
    userCode,
    nickname,
    name,
    birthYear: year || 2000,
    birthMonth: month || 1,
    birthDay: day || 1,
    birthHour: hour,
    gender: gender || 'male',
    isLunar: calendarType === 'lunar',
  }), [profileId, userCode, nickname, name, year, month, day, hour, gender, calendarType])
  
  const [fortuneType, setFortuneType] = useState<FortuneType>('yearly')
  const [fortuneCategory, setFortuneCategory] = useState<FortuneCategory>('total')
  const [showResult, setShowResult] = useState(false)
  const [sajuResult, setSajuResult] = useState<SajuResultType | null>(null)
  const [fortuneResults, setFortuneResults] = useState<FortuneResult[]>([])
  const [lifetimeFortune, setLifetimeFortune] = useState<LifetimeFortune | null>(null)
  const [showPointsModal, setShowPointsModal] = useState(false)
  // 폰 뒤로가기 → 사주 결과 화면에서 입력 화면으로 돌아간다.
  useBackLayer(showResult && !!sajuResult, () => setShowResult(false))
  // Reset result-related state when language changes (Very Important)
  // 생년월일·시간·성별·달력이 바뀌어도 같은 이유로 결과를 거둔다.
  // 입력칸을 고치고 저장하지 않은 채 '운세 보기'를 눌러도 그 값으로 새로 계산되도록,
  // 이전 값으로 만든 결과를 화면에 남겨두지 않는다.
  useEffect(() => {
    setShowResult(false)
    setSajuResult(null)
    setFortuneResults([])
    setLifetimeFortune(null)
  }, [language, year, month, day, hour, gender, calendarType])

  useEffect(() => {
    if (!showResult || !sajuResult) return

    let cancelled = false

    loadMyungliFortuneBundle({
      profile: profileContext,
      fortuneType,
      fortuneCategory,
      language,
      userCode: userCode ?? null,
    })
      .then((bundle) => {
        if (cancelled) return
        setLifetimeFortune(bundle.lifetime)
        setFortuneResults(bundle.results)
      })
      .catch((error) => {
        console.error('[myungli] fortune load failed', error)
        if (cancelled) return
        setLifetimeFortune(null)
        setFortuneResults([
          {
            type: fortuneType,
            category: fortuneCategory,
            score: 7,
            description: t('fortune.generateError'),
            luckyColor: '#9C27B0',
            luckyNumber: '7',
          },
        ])
      })
    return () => {
      cancelled = true
    }
  }, [
    showResult,
    sajuResult,
    fortuneType,
    fortuneCategory,
    profileContext,
    language,
    userCode,
    t,
  ])

  const fortuneTypes: { id: FortuneType; label: string }[] = [
    { id: 'lifetime', label: t('fortune.lifetime') },
    { id: 'yearly', label: t('fortune.yearly') },
    { id: 'monthly', label: t('fortune.monthly') },
  ]

  const fortuneCategories: { id: FortuneCategory; label: string }[] = [
    { id: 'total', label: t('fortune.total') },
    { id: 'wealth', label: t('fortune.wealth') },
    { id: 'business', label: t('fortune.business') },
    { id: 'love', label: t('fortune.love') },
    { id: 'relationships', label: t('fortune.relationships') },
    { id: 'health', label: t('fortune.health') },
  ]

  const handleViewFortune = useCallback(() => {
    if (!skipPointCharge) {
      if (!hasEnoughPoints(ANALYSIS_COST)) {
        setShowPointsModal(true)
        return
      }
      if (!deductPoints(ANALYSIS_COST, { point_type: "fortune_myungli", description: "Myungli analysis" })) {
        return
      }
    }

    try {
      const saju = calculateSaju(year, month, day, hour, calendarType === 'lunar')
      if (!saju) {
        console.log('[v0] Saju calculation failed')
        return
      }
      setSajuResult(saju)
      // The cached fortune will be computed and applied via useMemo + useEffect
      setShowResult(true)
      requestResultScroll()
      // Play 스토어 빌드: 사주 결과가 열린 뒤 전면 광고를 한 번만 띄운다(세션당 1회).
      if (IS_PLAYSTORE) void showAdMobInterstitialOnce('saju_result')
    } catch (error) {
      console.log('[v0] Error in handleViewFortune:', error)
      // Show error but don't crash
      setSajuResult(null)
      setShowResult(false)
    }
  }, [year, month, day, hour, calendarType, hasEnoughPoints, deductPoints, ANALYSIS_COST, skipPointCharge, requestResultScroll])

  if (showResult && sajuResult) {
    return (
      <div ref={resultRef} className="space-y-4 scroll-mt-4">
        <Button
          variant="ghost"
          onClick={() => setShowResult(false)}
          className="rounded-full border border-[#d4af37]/45 bg-[#0b1230]/90 px-3.5 font-semibold text-[#fde68a] hover:bg-[#16205a] hover:text-[#fff8dc]"
        >
          {`← ${t('button.back')}`}
        </Button>
        
        {/* 평생운 결과 (초년/중년/말년) - 메인 운세 결과 먼저 표시 */}
        {lifetimeFortune && (
          <div className="rounded-2xl p-5" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
            <h3 className="text-xl font-bold mb-4" style={{ color: '#f3d98b' }}>
              {t('fortune.lifetime')} - {getCategoryName(lifetimeFortune.category)}
            </h3>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {/* 초년운 */}
              <div className="rounded-xl p-3" style={{ background: PLAY_TINTS.green.bg, border: PLAY_TINTS.green.border }}>
                <h4 className="font-bold text-xs mb-2" style={{ color: PLAY_TINTS.green.title }}>{t('lifetime.earlyTitle')}</h4>
                <div className="flex items-center gap-1 mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-1 h-1 rounded-full"
                      style={{ background: i < Math.ceil(lifetimeFortune.early.score / 2) ? PLAY_TINTS.green.dot : 'rgba(255,255,255,0.16)' }}
                    />
                  ))}
                  <span className="ml-1 text-xs" style={{ color: '#b8c0d9' }}>{lifetimeFortune.early.score}/10</span>
                </div>
                <p className="leading-relaxed text-sm" style={{ color: PLAY_TINTS.green.text }}>{lifetimeFortune.early.description}</p>
              </div>

              {/* 중년운 */}
              <div className="rounded-xl p-3" style={{ background: PLAY_TINTS.gold.bg, border: PLAY_TINTS.gold.border }}>
                <h4 className="font-bold text-xs mb-2" style={{ color: PLAY_TINTS.gold.title }}>{t('lifetime.midTitle')}</h4>
                <div className="flex items-center gap-1 mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-1 h-1 rounded-full"
                      style={{ background: i < Math.ceil(lifetimeFortune.mid.score / 2) ? PLAY_TINTS.gold.dot : 'rgba(255,255,255,0.16)' }}
                    />
                  ))}
                  <span className="ml-1 text-xs" style={{ color: '#b8c0d9' }}>{lifetimeFortune.mid.score}/10</span>
                </div>
                <p className="leading-relaxed text-sm" style={{ color: PLAY_TINTS.gold.text }}>{lifetimeFortune.mid.description}</p>
              </div>

              {/* 말년운 */}
              <div className="rounded-xl p-3" style={{ background: PLAY_TINTS.violet.bg, border: PLAY_TINTS.violet.border }}>
                <h4 className="font-bold text-xs mb-2" style={{ color: PLAY_TINTS.violet.title }}>{t('lifetime.lateTitle')}</h4>
                <div className="flex items-center gap-1 mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-1 h-1 rounded-full"
                      style={{ background: i < Math.ceil(lifetimeFortune.late.score / 2) ? PLAY_TINTS.violet.dot : 'rgba(255,255,255,0.16)' }}
                    />
                  ))}
                  <span className="ml-1 text-xs" style={{ color: '#b8c0d9' }}>{lifetimeFortune.late.score}/10</span>
                </div>
                <p className="leading-relaxed text-sm" style={{ color: PLAY_TINTS.violet.text }}>{lifetimeFortune.late.description}</p>
              </div>
            </div>
          </div>
        )}

        {/* 한해운 결과 */}
        {fortuneType === 'yearly' && fortuneResults.length > 0 && (
          <div className="rounded-2xl p-4" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
            <h3 className="text-base font-bold mb-3" style={{ color: '#f3d98b' }}>
              {t('fortune.yearly')} - {getCategoryName(fortuneCategory)}
            </h3>
            
            <div className="space-y-2.5">
              {(Array.isArray(fortuneResults) ? fortuneResults : []).map((result, index) => (
                <div key={index} className="rounded-xl p-3" style={PLAY_SOFT}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-xs" style={{ color: '#f3d98b' }}>
                      {formatYearLabel(language, currentYear)} {getCategoryName(result.category)}
                    </h4>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-1 h-1 rounded-full"
                          style={{ background: i < Math.ceil(result.score / 2) ? '#e8c773' : 'rgba(255,255,255,0.16)' }}
                        />
                      ))}
                      <span className="ml-1 text-xs" style={{ color: '#b8c0d9' }}>{result.score}/10</span>
                    </div>
                  </div>
                  <p className="leading-relaxed text-sm" style={{ color: '#e9ecf5' }}>{result.description}</p>
                  <div className="mt-2 pt-2 flex gap-3 text-xs" style={{ borderTop: '1px solid rgba(232,199,115,0.18)' }}>
                    <span style={{ color: '#e6c46a' }}>{t('elements.luckyColor')}: <strong style={{ color: '#f3d98b' }}>{result.luckyColor}</strong></span>
                    <span style={{ color: '#e6c46a' }}>{t('elements.luckyNumber')}: <strong style={{ color: '#f3d98b' }}>{result.luckyNumber}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 월별운세 결과 */}
        {fortuneType === 'monthly' && fortuneResults.length > 0 && (
          <div className="rounded-2xl p-4" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
            <h3 className="text-base font-bold mb-4" style={{ color: '#f3d98b' }}>
              {t('fortune.monthly')} - {getCategoryName(fortuneCategory)}
            </h3>

            <div className="space-y-3">
              {(Array.isArray(fortuneResults) ? fortuneResults : []).map((result, index) => (
                <div key={index} className="rounded-xl p-4" style={PLAY_SOFT}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-xs" style={{ color: '#f3d98b' }}>
                      {result.month ? formatMonthLabel(language, result.month) : ''} {getCategoryName(result.category)}
                    </h4>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: i < Math.ceil(result.score / 2) ? '#e8c773' : 'rgba(255,255,255,0.16)' }}
                        />
                      ))}
                      <span className="ml-1 text-xs" style={{ color: '#b8c0d9' }}>{result.score}/10</span>
                    </div>
                  </div>
                  <p className="leading-relaxed text-sm" style={{ color: '#e9ecf5' }}>{result.description}</p>
                  <div className="mt-3 flex gap-3 text-xs">
                    <span style={{ color: '#e6c46a' }}>{t('elements.luckyColor')}: <strong style={{ color: '#f3d98b' }}>{result.luckyColor}</strong></span>
                    <span style={{ color: '#e6c46a' }}>{t('elements.luckyNumber')}: <strong style={{ color: '#f3d98b' }}>{result.luckyNumber}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 사주 분석 - 운세 결과 아래에 표시 */}
        <SajuResult result={sajuResult} language={language} />
        
        {/* 오행 분석 - 맨 아래 표시 */}
        <div className="rounded-2xl p-5" style={{ ...PLAY_CARD, borderLeft: '3px solid #e8c773' }}>
          <h3 className="text-xl font-bold mb-4" style={{ color: '#f3d98b' }}>{t('elements.title')}</h3>
          
          <div className="space-y-4">
            {(sajuResult?.fiveElements ? Object.entries(sajuResult.fiveElements) : []).map(([element, value]) => {
              if (element === 'dominant') return null
              const total = sajuResult.fiveElements.wood + sajuResult.fiveElements.fire + 
                           sajuResult.fiveElements.earth + sajuResult.fiveElements.metal + 
                           sajuResult.fiveElements.water
              const percentage = total > 0 ? Math.round((value as number / total) * 100) : 0
              const hanjaMap: Record<string, string> = { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' }
              const elementKey = element as 'wood' | 'fire' | 'earth' | 'metal' | 'water'
              const elementLabel = t(`elements.${elementKey}`)

              return (
                <div key={element} className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${elementColors[element]}`} />
                  <span className="w-14 text-xs font-medium" style={{ color: '#e9ecf5' }}>{elementLabel} <span style={{ color: '#b8c0d9' }}>{hanjaMap[element]}</span></span>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.10)' }}>
                    <div 
                      className={`h-full ${elementColors[element]}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-xs font-medium" style={{ color: '#f4f1e6' }}>{value as number}</span>
                  <span className="w-10 text-right text-xs" style={{ color: '#b8c0d9' }}>{percentage}%</span>
                </div>
              )
            })}
          </div>

          {/* 주요 오행 */}
          <div className="mt-4 rounded-xl p-3" style={{ background: 'rgba(232,199,115,0.10)', border: '1px solid rgba(232,199,115,0.28)' }}>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-8 h-8 rounded-full ${elementColors[sajuResult?.fiveElements?.dominant || 'wood']} flex items-center justify-center flex-shrink-0`}>
                <span className="text-white font-bold text-xs">
                  {Array.from(t(`elements.${(sajuResult?.fiveElements?.dominant || 'wood') as 'wood'}`))[0] || 'W'}
                </span>
              </div>
              <div>
                <h4 className="font-semibold text-xs" style={{ color: '#e9ecf5' }}>
                  {t('elements.main')}:{' '}
                  <span style={{ color: '#f3d98b' }}>{t(`elements.${(sajuResult?.fiveElements?.dominant || 'wood') as 'wood'}`)}</span>
                </h4>
                <p className="text-xs leading-tight" style={{ color: '#b8c0d9' }}>{getElementInfo(sajuResult?.fiveElements?.dominant || 'wood', language).description}</p>
              </div>
            </div>
            {/* 행운 정보 가로 3열 */}
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              <div className="rounded-lg p-1.5 text-center" style={PLAY_INSET}>
                <p className="mb-0.5 text-xs" style={{ color: '#b8c0d9' }}>{t('elements.luckyColor')}</p>
                <p className="font-semibold text-xs" style={{ color: '#f4f1e6' }}>{getElementInfo(sajuResult.fiveElements.dominant, language).color}</p>
              </div>
              <div className="rounded-lg p-1.5 text-center" style={PLAY_INSET}>
                <p className="mb-0.5 text-xs" style={{ color: '#b8c0d9' }}>{t('elements.luckyNumber')}</p>
                <p className="font-semibold text-xs" style={{ color: '#f4f1e6' }}>{getElementInfo(sajuResult.fiveElements.dominant, language).numbers}</p>
              </div>
              <div className="rounded-lg p-1.5 text-center" style={PLAY_INSET}>
                <p className="mb-0.5 text-xs" style={{ color: '#b8c0d9' }}>{t('elements.luckyDirection')}</p>
                <p className="font-semibold text-xs" style={{ color: '#f4f1e6' }}>{getElementInfo(sajuResult?.fiveElements?.dominant || 'wood', language).direction}</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    )
  }

  // 운세 종류 아이콘 맵
  const typeIconMap: Record<string, string> = {
    lifetime: '/icons/fortune-lifetime.jpg',
    yearly:   '/icons/fortune-yearly.jpg',
    monthly:  '/icons/fortune-monthly.jpg',
  }

  // 운세 카테고리 아이콘 맵
  const categoryIconMap: Record<string, string> = {
    total:         '/icons/fortune-total.jpg',
    wealth:        '/icons/fortune-wealth.jpg',
    business:      '/icons/fortune-business.jpg',
    love:          '/icons/fortune-love.jpg',
    relationships: '/icons/fortune-relationships.jpg',
    health:        '/icons/fortune-health.jpg',
  }

  return (
    <div className="space-y-3">

      {/* 운세 종류 */}
      <div
        className="rounded-2xl"
        style={{ ...PLAY_CARD, padding: '10px 8px 12px' }}
      >
        <div className="flex items-center gap-1.5 mb-2">
          <span style={{ color: '#e8c773', fontSize: 13, lineHeight: 1 }}>✦</span>
          <h3 className="font-bold text-sm" style={{ color: '#f3d98b' }}>{t('fortune.type')}</h3>
        </div>

        {/* gap 8로 카드 간격 줄여 각 카드 너비 최대화 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {(Array.isArray(fortuneTypes) ? fortuneTypes : []).map((type) => {
            const isSelected = fortuneType === type.id
            return (
              <button
                key={type.id}
                onClick={() => setFortuneType(type.id as FortuneType)}
                style={{
                  borderRadius: 14,
                  border: isSelected ? PLAY_CHIP_ON.border : PLAY_CHIP.border,
                  background: isSelected ? PLAY_CHIP_ON.background : PLAY_CHIP.background,
                  boxShadow: isSelected ? PLAY_CHIP_ON.boxShadow : PLAY_CHIP.boxShadow,
                  /* padding: 라디오(16px) + icon(28px) + gap(6px) + 좌우(6+6) = 62px 소비
                     나머지 공간 전부 title에 할당 */
                  padding: '6px 6px 6px 6px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'box-shadow 0.15s, border-color 0.15s, background 0.15s',
                  minHeight: 56,
                  width: '100%',
                  textAlign: 'left',
                  boxSizing: 'border-box',
                }}
              >
                {/* 라디오 도트 — in-flow (absolute 제거, flexShrink:0으로 고정 너비 확보) */}
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    border: isSelected ? '2px solid #6b4a12' : '2px solid rgba(214,222,240,0.62)',
                    background: isSelected ? 'transparent' : 'rgba(255,255,255,0.04)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isSelected && (
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#5a3c0c' }} />
                  )}
                </div>

                {/* 아이콘 — 28px compact */}
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    overflow: 'hidden',
                    flexShrink: 0,
                    boxShadow: isSelected
                      ? '0 0 10px rgba(232,199,115,0.65), 0 0 4px rgba(246,211,101,0.45)'
                      : '0 1px 4px rgba(0,0,0,0.35)',
                    filter: isSelected
                      ? 'brightness(1.08) saturate(1.2) drop-shadow(0 0 4px rgba(232,199,115,0.5))'
                      : 'none',
                    transition: 'box-shadow 0.15s, filter 0.15s',
                  }}
                >
                  <img
                    src={typeIconMap[type.id]}
                    alt={type.label}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {/* 제목 — 남은 공간 전부 차지, 2줄까지 허용 */}
                <span
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: 13,
                    fontWeight: isSelected ? 800 : 700,
                    color: isSelected ? '#231906' : '#f4f1e6',
                    lineHeight: 1.3,
                    wordBreak: 'keep-all',
                    overflowWrap: 'break-word',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {type.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 운세 카테고리 */}
      <div
        className="rounded-2xl"
        style={{ ...PLAY_CARD, padding: '10px 8px 12px' }}
      >
        <div className="flex items-center gap-1.5 mb-2">
          <span style={{ color: '#e8c773', fontSize: 13, lineHeight: 1 }}>✦</span>
          <h3 className="font-bold text-sm" style={{ color: '#f3d98b' }}>{t('fortune.category')}</h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {(Array.isArray(fortuneCategories) ? fortuneCategories : []).map((cat) => {
            const isSelected = fortuneCategory === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => setFortuneCategory(cat.id as FortuneCategory)}
                style={{
                  borderRadius: 14,
                  border: isSelected ? PLAY_CHIP_ON.border : PLAY_CHIP.border,
                  background: isSelected ? PLAY_CHIP_ON.background : PLAY_CHIP.background,
                  boxShadow: isSelected ? PLAY_CHIP_ON.boxShadow : PLAY_CHIP.boxShadow,
                  padding: '6px 6px 6px 6px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'box-shadow 0.15s, border-color 0.15s, background 0.15s',
                  minHeight: 52,
                  width: '100%',
                  textAlign: 'left',
                  boxSizing: 'border-box',
                }}
              >
                {/* 라디오 도트 — in-flow */}
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    border: isSelected ? '2px solid #6b4a12' : '2px solid rgba(214,222,240,0.62)',
                    background: isSelected ? 'transparent' : 'rgba(255,255,255,0.04)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isSelected && (
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#5a3c0c' }} />
                  )}
                </div>

                {/* 아이콘 — 28px compact */}
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    overflow: 'hidden',
                    flexShrink: 0,
                    boxShadow: isSelected
                      ? '0 0 10px rgba(232,199,115,0.65), 0 0 4px rgba(246,211,101,0.45)'
                      : '0 1px 4px rgba(0,0,0,0.35)',
                    filter: isSelected
                      ? 'brightness(1.08) saturate(1.2) drop-shadow(0 0 4px rgba(232,199,115,0.5))'
                      : 'none',
                    transition: 'box-shadow 0.15s, filter 0.15s',
                  }}
                >
                  <img
                    src={categoryIconMap[cat.id]}
                    alt={cat.label}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {/* 제목 */}
                <span
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: 13,
                    fontWeight: isSelected ? 800 : 700,
                    color: isSelected ? '#231906' : '#f4f1e6',
                    lineHeight: 1.3,
                    wordBreak: 'keep-all',
                    overflowWrap: 'break-word',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {cat.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 운세 보기 버튼 */}
      <button
        onClick={handleViewFortune}
        style={{
          width: '100%',
          borderRadius: 16,
          padding: '12px 24px',
          ...PLAY_CTA,
          fontWeight: 800,
          fontSize: 18,
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          letterSpacing: '-0.01em',
        }}
      >
        <span style={{ fontSize: 12, color: 'rgba(88,56,10,0.62)' }}>✦</span>
        <span>{t('button.viewFortune')}</span>
        <span style={{ fontSize: 12, color: 'rgba(88,56,10,0.62)' }}>✦</span>
      </button>

      {/* Points Insufficient Modal */}
      <PointsInsufficientModal
        isOpen={showPointsModal}
        onClose={() => setShowPointsModal(false)}
        currentPoints={points ?? 0}
        requiredPoints={ANALYSIS_COST}
        hideAdOptions={skipPointCharge || premium.benefits.hideAds}
        onWatchAd={() => {
          setShowPointsModal(false)
          // Navigate to profile page and highlight bonus section
          window.location.href = '/user-profile#bonus'
        }}
        onBuyPi={() => {
          setShowPointsModal(false)
          // Navigate to profile page to buy Pi
          window.location.href = '/user-profile#pi-charge'
        }}
      />
    </div>
  )
}
