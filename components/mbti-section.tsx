"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/language-context"
import {
  getMbtiQuestions,
  getMbtiTypeDisplay,
  MBTI_TYPES,
} from "@/lib/mbti/mbti-content"
import type { MBTIType } from "@/lib/mbti/mbti-types"
import {
  mbtiCareerLeadership,
  mbtiCareerWorkStyle,
  mbtiCompatResultParagraph,
  mbtiCompatTabScoreLabel,
  mbtiCompatTier,
  mbtiCompatUnlockedDetail,
  mbtiLoveExpressStyle,
  mbtiPersonalityCommStyle,
  mbtiResultCompatScoreLine,
} from "@/components/mbti/mbti-inline-labels"
import { usePoints, type PointTransactionMeta } from "@/lib/points-context"
import { usePointsExemption } from "@/lib/use-points-exemption"
import { usePremium } from "@/lib/use-premium"
import { isMbtiSectionUnlocked, shouldSkipFortunePointCharge } from "@/lib/premium-access"
import { PointsInsufficientModal } from "./points-insufficient-modal"
import { useBackLayer } from "@/lib/back-nav"
import { useResultScroll } from "@/hooks/use-result-scroll"
import { Brain, Heart, Briefcase, Users, Lock, Sparkles, ChevronRight, Check } from "lucide-react"
import { PLAY_CARD, PLAY_CHIP, PLAY_CHIP_ON, PLAY_CTA, PLAY_INSET, PLAY_SOFT, PLAY_TINTS } from "./play-dark-theme"

/** 결과 헤더 — 보라 그라데이션 대신 딥네이비×골드 */
const MBTI_HEADER = {
  background:
    'linear-gradient(135deg, rgba(36,52,107,0.96) 0%, rgba(14,23,52,0.97) 55%, rgba(66,48,14,0.94) 100%)',
  border: '1px solid rgba(232,199,115,0.55)',
  boxShadow: '0 12px 30px rgba(2,6,20,0.5), inset 0 1px 0 rgba(255,255,255,0.10), 0 0 22px rgba(232,199,115,0.12)',
} as const

const MBTI_OUTER = { ...PLAY_CARD, borderRadius: 24 } as const
const MBTI_SECTION = { ...PLAY_CARD, borderRadius: 16 } as const

export function MbtiSection() {
  const { t, language } = useLanguage()
  const { deductPoints, hasEnoughPoints, points } = usePoints()
  const isPointsExempt = usePointsExemption()
  const { premium } = usePremium()
  const ANALYSIS_COST = 10
  const FEATURE_COST = 10
  const PREMIUM_COST = 10
  const [step, setStep] = useState<'start' | 'test' | 'result' | 'personality' | 'love' | 'career' | 'compatibility'>('start')
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, 'A' | 'B'>>({})
  const [result, setResult] = useState<MBTIType | null>(null)
  const [savedResult, setSavedResult] = useState<MBTIType | null>(null)
  const [partnerType, setPartnerType] = useState<MBTIType | null>(null)
  const [showPremium, setShowPremium] = useState(false)
  const [unlockedSections, setUnlockedSections] = useState<string[]>([])
  const [showPointsModal, setShowPointsModal] = useState(false)
  // 폰 뒤로가기 → MBTI 단계별로 한 단계씩 뒤로: 하위 분석 → 결과 → 시작.
  const handleMbtiBack = useCallback(() => {
    if (step === 'test') {
      setStep('start')
      setCurrentQuestion(0)
      setAnswers({})
      return
    }
    if (step === 'result') {
      setStep('start')
      setCurrentQuestion(0)
      setAnswers({})
      setResult(null)
      setPartnerType(null)
      return
    }
    setStep(result ? 'result' : 'start')
  }, [step, result])
  useBackLayer(step !== 'start', handleMbtiBack)
  // 테스트 결과·상세 페이지가 새로 렌더링된 직후에만 해당 영역 위로 이동한다.
  const { targetRef: resultRef, requestScroll: requestResultScroll } = useResultScroll()

  const questions = useMemo(() => getMbtiQuestions(language), [language])

  const skipMbtiPoints = shouldSkipFortunePointCharge(premium, 'mbti')
  const skipMbtiFeaturePoints = shouldSkipFortunePointCharge(premium, 'mbti_feature')

  const isSectionUnlocked = useCallback(
    (section: string) =>
      unlockedSections.includes(section) || isMbtiSectionUnlocked(premium, section),
    [unlockedSections, premium]
  )

  const canUsePoints = useCallback(
    (cost: number, kind: 'mbti' | 'mbti_feature' = 'mbti'): boolean => {
      if (isPointsExempt) return true
      if (kind === 'mbti_feature' ? skipMbtiFeaturePoints : skipMbtiPoints) return true
      if (!hasEnoughPoints(cost)) {
        setShowPointsModal(true)
        return false
      }
      return true
    },
    [isPointsExempt, skipMbtiPoints, skipMbtiFeaturePoints, hasEnoughPoints]
  )

  const chargePoints = useCallback(
    (cost: number, meta: PointTransactionMeta, kind: 'mbti' | 'mbti_feature' = 'mbti'): boolean => {
      if (isPointsExempt) return true
      if (kind === 'mbti_feature' ? skipMbtiFeaturePoints : skipMbtiPoints) return true
      if (!hasEnoughPoints(cost)) {
        setShowPointsModal(true)
        return false
      }
      return deductPoints(cost, meta)
    },
    [isPointsExempt, skipMbtiPoints, skipMbtiFeaturePoints, hasEnoughPoints, deductPoints]
  )

  const pointsModal = !isPointsExempt ? (
    <PointsInsufficientModal
      isOpen={showPointsModal}
      onClose={() => setShowPointsModal(false)}
      currentPoints={points}
      requiredPoints={ANALYSIS_COST}
      hideAdOptions={premium.benefits.hideAds}
      onWatchAd={() => {
        setShowPointsModal(false)
        window.location.href = '/user-profile#bonus'
      }}
      onBuyPi={() => {
        setShowPointsModal(false)
      }}
    />
  ) : null

  // Load saved result from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('mbtiResult')
    if (saved) {
      setSavedResult(saved as MBTIType)
    }
    const unlocked = localStorage.getItem('mbtiUnlocked')
    if (unlocked) {
      setUnlockedSections(JSON.parse(unlocked))
    }
  }, [])

  const handleAnswer = (answer: 'A' | 'B') => {
    setAnswers(prev => ({ ...prev, [currentQuestion]: answer }))
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
    } else {
      calculateResult()
    }
  }

  const calculateResult = () => {
    if (
      !chargePoints(ANALYSIS_COST, {
        point_type: 'fortune_mbti',
        description: 'MBTI analysis',
      })
    ) {
      return
    }

    let E = 0, I = 0, S = 0, N = 0, T = 0, F = 0, J = 0, P = 0

    questions.forEach((q, idx) => {
      const ans = answers[idx]
      if (!ans) return
      
      switch (q.dimension) {
        case 'EI':
          ans === 'A' ? E++ : I++
          break
        case 'SN':
          ans === 'A' ? S++ : N++
          break
        case 'TF':
          ans === 'A' ? T++ : F++
          break
        case 'JP':
          ans === 'A' ? J++ : P++
          break
      }
    })

    const type = `${E >= I ? 'E' : 'I'}${S >= N ? 'S' : 'N'}${T >= F ? 'T' : 'F'}${J >= P ? 'J' : 'P'}` as MBTIType
    setResult(type)
    setSavedResult(type)
    localStorage.setItem('mbtiResult', type)
    setStep('result')
    requestResultScroll()
  }

  const restartTest = () => {
    setStep('start')
    setCurrentQuestion(0)
    setAnswers({})
    setResult(null)
    setPartnerType(null)
  }

  const handleFeatureClick = (feature: string) => {
    if (!savedResult) {
      // Start the test if user hasn't completed it yet
      // 포인트 검사는 위의 4개 버튼에서 이미 함
      setStep('test')
      requestResultScroll()
      return
    }
    
    // 프리미엄 기능에 대한 포인트 검사·차감
    if (
      !chargePoints(
        FEATURE_COST,
        {
          point_type: 'fortune_mbti_feature',
          description: 'MBTI feature unlock',
        },
        'mbti_feature'
      )
    ) {
      return
    }

    setStep(feature as 'personality' | 'love' | 'career' | 'compatibility')
    requestResultScroll()
  }

  const unlockPremium = (section: string) => {
    if (isMbtiSectionUnlocked(premium, section)) {
      const updated = [...new Set([...unlockedSections, section])]
      setUnlockedSections(updated)
      localStorage.setItem('mbtiUnlocked', JSON.stringify(updated))
      return
    }

    if (
      !chargePoints(
        PREMIUM_COST,
        {
          point_type: 'fortune_mbti_premium',
          description: 'MBTI premium unlock',
        },
        'mbti_feature'
      )
    ) {
      return
    }

    const updated = [...unlockedSections, section]
    setUnlockedSections(updated)
    localStorage.setItem('mbtiUnlocked', JSON.stringify(updated))
    setShowPremium(false)
  }

  // Start Screen
  if (step === 'start') {
    return (
      <>
        <div className="space-y-6 rounded-3xl p-4 pb-3" style={MBTI_OUTER}>
          <div className="text-center space-y-4">
            <div
              className="mx-auto w-20 h-20 rounded-full flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #fbeab6 0%, #f3d98b 34%, #e4be60 64%, #c99733 100%)',
                border: '1.5px solid rgba(255,246,214,0.95)',
                boxShadow: '0 8px 24px rgba(232,199,115,0.40), inset 0 1px 0 rgba(255,255,255,0.6)',
              }}
            >
              <Brain className="h-10 w-10" style={{ color: '#231906' }} />
            </div>
            <h2 className="text-2xl font-bold" style={{ color: '#f3d98b' }}>{t('mbti.title')}</h2>
            <p className="text-sm" style={{ color: '#b8c0d9' }}>
              {t('mbti.subtitle')}<br />
              {t('mbti.features')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Brain, labelKey: 'mbti.featurePersonality', color: "#d8c7ff", action: 'personality' },
              { icon: Heart, labelKey: 'mbti.featureLoveStyle', color: "#fda4af", action: 'love' },
              { icon: Briefcase, labelKey: 'mbti.featureCareer', color: "#bfdbfe", action: 'career' },
              { icon: Users, labelKey: 'mbti.featureCompatibilityShort', color: "#86efac", action: 'compatibility' },
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (!canUsePoints(ANALYSIS_COST)) return
                  handleFeatureClick(item.action)
                }}
                className="rounded-xl p-4 flex flex-col items-center gap-2 transition-all hover:brightness-110 active:scale-[0.98]"
                style={PLAY_CHIP}
              >
                <item.icon className="h-6 w-6" style={{ color: item.color }} />
                <span className="text-sm font-medium" style={{ color: '#f4f1e6' }}>{t(item.labelKey)}</span>
              </button>
            ))}
          </div>

          <Button
            onClick={() => {
              if (!canUsePoints(ANALYSIS_COST)) return
              setStep('test')
            }}
            className="w-full py-6 rounded-xl text-lg font-bold"
            style={PLAY_CTA}
          >
            {t('mbti.start')}
            <ChevronRight className="ml-2 h-5 w-5" />
          </Button>
        </div>

        {pointsModal}
      </>
    )
  }

  // Test Screen
  if (step === 'test') {
    const question = questions[currentQuestion]
    const progress = ((currentQuestion + 1) / questions.length) * 100

    return (
      <>
        <div ref={resultRef} className="space-y-6 scroll-mt-4 rounded-3xl p-4 pb-3" style={MBTI_OUTER}>
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span style={{ color: '#b8c0d9' }}>{t('mbti.question')} {currentQuestion + 1}/{questions.length}</span>
              <span className="font-semibold" style={{ color: '#f3d98b' }}>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.12)' }}>
              <div 
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%`, background: 'linear-gradient(90deg,#f3d98b,#c99733)' }}
              />
            </div>
          </div>

          {/* Question */}
          <div className="rounded-2xl p-6" style={MBTI_SECTION}>
            <h3 className="text-lg font-bold text-center mb-6" style={{ color: '#f4f1e6' }}>
              {question.text}
            </h3>

            <div className="space-y-3">
              <button
                onClick={() => handleAnswer('A')}
                className="w-full p-4 rounded-xl transition-all text-left hover:brightness-110 active:scale-[0.99]"
                style={PLAY_CHIP}
              >
                <span className="font-semibold" style={{ color: '#f3d98b' }}>A. </span>
                <span style={{ color: '#e9ecf5' }}>{question.optionA}</span>
              </button>
              <button
                onClick={() => handleAnswer('B')}
                className="w-full p-4 rounded-xl transition-all text-left hover:brightness-110 active:scale-[0.99]"
                style={PLAY_CHIP}
              >
                <span className="font-semibold" style={{ color: '#f3d98b' }}>B. </span>
                <span style={{ color: '#e9ecf5' }}>{question.optionB}</span>
              </button>
            </div>
          </div>
        </div>

        {pointsModal}
      </>
    )
  }

  // Result Screen
  if (step === 'result' && result) {
    const data = getMbtiTypeDisplay(result, language)

    return (
      <>
        <div ref={resultRef} className="space-y-4 scroll-mt-4 rounded-3xl p-4 pb-3" style={MBTI_OUTER}>
        {/* Result Header */}
        <div className="rounded-2xl p-6 text-center" style={MBTI_HEADER}>
          <div className="text-4xl mb-2">{data.emoji}</div>
          <div className="text-sm mb-1" style={{ color: '#b8c0d9' }}>{t('mbti.yourType')}</div>
          <div className="text-4xl font-black mb-2" style={{ color: '#f3d98b', textShadow: '0 2px 10px rgba(232,199,115,0.35)' }}>{result}</div>
          <div className="text-xl font-bold" style={{ color: '#f4f1e6' }}>{data.title}</div>
        </div>

        {/* Personality Description */}
        <div className="rounded-2xl p-5" style={MBTI_SECTION}>
          <h4 className="font-bold mb-3 flex items-center gap-2" style={{ color: '#f3d98b' }}>
            <Brain className="h-5 w-5" style={{ color: '#e8c773' }} />
            {t('mbti.personality')}
          </h4>
          <p className="text-sm leading-relaxed" style={{ color: '#e9ecf5' }}>{data.description}</p>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl p-4" style={{ background: PLAY_TINTS.green.bg, border: PLAY_TINTS.green.border }}>
            <h4 className="font-bold mb-2 text-sm" style={{ color: PLAY_TINTS.green.title }}>{t('mbti.strengths')}</h4>
            <ul className="space-y-1">
              {data.strengths.map((s, i) => (
                <li key={i} className="text-xs flex items-center gap-1" style={{ color: PLAY_TINTS.green.text }}>
                  <Check className="h-3 w-3" style={{ color: PLAY_TINTS.green.dot }} /> {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl p-4" style={{ background: PLAY_TINTS.rose.bg, border: PLAY_TINTS.rose.border }}>
            <h4 className="font-bold mb-2 text-sm" style={{ color: PLAY_TINTS.rose.title }}>{t('mbti.weaknesses')}</h4>
            <ul className="space-y-1">
              {data.weaknesses.map((w, i) => (
                <li key={i} className="text-xs flex items-center gap-1" style={{ color: PLAY_TINTS.rose.text }}>
                  <span className="w-3 h-3 text-center">-</span> {w}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Love Style */}
        <div className="rounded-2xl p-5" style={MBTI_SECTION}>
          <h4 className="font-bold mb-3 flex items-center gap-2" style={{ color: '#f3d98b' }}>
            <Heart className="h-5 w-5" style={{ color: '#fda4af' }} />
            {t('mbti.loveStyle')}
          </h4>
          <p className="text-sm leading-relaxed" style={{ color: '#e9ecf5' }}>{data.loveStyle}</p>
        </div>

        {/* Career */}
        <div className="rounded-2xl p-5" style={MBTI_SECTION}>
          <h4 className="font-bold mb-3 flex items-center gap-2" style={{ color: '#f3d98b' }}>
            <Briefcase className="h-5 w-5" style={{ color: '#bfdbfe' }} />
            {t('mbti.career')}
          </h4>
          <div className="flex flex-wrap gap-2">
            {data.career.map((c, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full text-xs font-medium"
                style={{ background: 'rgba(232,199,115,0.12)', border: '1px solid rgba(232,199,115,0.34)', color: '#f3d98b' }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        {/* Best Match */}
        <div className="rounded-2xl p-5" style={MBTI_SECTION}>
          <h4 className="font-bold mb-3 flex items-center gap-2" style={{ color: '#f3d98b' }}>
            <Sparkles className="h-5 w-5" style={{ color: '#e8c773' }} />
            {t('mbti.compatibility')}
          </h4>
          <div className="space-y-3">
            <div>
              <span className="text-xs" style={{ color: '#b8c0d9' }}>{t('mbti.bestMatch')}</span>
              <div className="flex gap-2 mt-1">
                {data.bestMatch.map(type => (
                  <span
                    key={type}
                    className="px-3 py-1.5 rounded-lg text-sm font-bold"
                    style={{
                      background: 'linear-gradient(135deg, #fbeab6 0%, #f3d98b 34%, #e4be60 64%, #c99733 100%)',
                      color: '#231906',
                      border: '1px solid rgba(255,246,214,0.95)',
                      boxShadow: '0 4px 14px rgba(232,199,115,0.30)',
                    }}
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <span className="text-xs" style={{ color: '#b8c0d9' }}>{t('mbti.goodMatch')}</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {data.goodMatch.map(type => (
                  <span key={type} className="px-3 py-1 rounded-lg text-sm font-medium" style={PLAY_CHIP}>
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Premium: Detailed Report */}
        {!isSectionUnlocked('detailed') ? (
          <div
            className="relative rounded-2xl p-5"
            style={{
              background: 'linear-gradient(180deg, rgba(20,30,62,0.72) 0%, rgba(10,16,40,0.80) 100%)',
              border: '1.5px dashed rgba(232,199,115,0.50)',
            }}
          >
            <div
              className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center"
              style={{ background: 'rgba(6,10,26,0.72)', backdropFilter: 'blur(2px)' }}
            >
              <Lock className="h-8 w-8 mb-2" style={{ color: '#e8c773' }} />
              <span className="font-bold" style={{ color: '#f4f1e6' }}>{t('mbti.detailedReport')}</span>
              <Button 
                onClick={() => unlockPremium('detailed')}
                className="mt-3 text-sm font-bold"
                style={{
                  background: 'linear-gradient(135deg, #fbeab6 0%, #f3d98b 34%, #e4be60 64%, #c99733 100%)',
                  color: '#231906',
                  border: '1px solid rgba(255,246,214,0.95)',
                }}
              >
                {t('mbti.unlockForPoints')}
              </Button>
            </div>
            <div className="opacity-30">
              <h4 className="font-bold mb-2" style={{ color: '#f4f1e6' }}>{t('mbti.detailedTeaserTitle')}</h4>
              <p className="text-sm" style={{ color: '#b8c0d9' }}>{t('mbti.detailedTeaserDesc')}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl p-5" style={{ background: 'rgba(232,199,115,0.10)', border: '1px solid rgba(232,199,115,0.36)' }}>
            <h4 className="font-bold mb-3" style={{ color: '#f3d98b' }}>{t('mbti.detailedFullTitle')}</h4>
            <div className="space-y-3 text-sm" style={{ color: '#e9ecf5' }}>
              <p>
                <strong style={{ color: '#f3d98b' }}>{t('mbti.detailedHidden')}</strong>{' '}
                {t('mbti.detailedHiddenBody').replace('{type}', result)}
              </p>
              <p>
                <strong style={{ color: '#f3d98b' }}>{t('mbti.detailedGrowth')}</strong>{' '}
                {t('mbti.detailedGrowthBody')}
              </p>
              <p>
                <strong style={{ color: '#f3d98b' }}>{t('mbti.detailedStress')}</strong>{' '}
                {t('mbti.detailedStressBody').replace('{type}', result)}
              </p>
            </div>
          </div>
        )}

        {/* MBTI Compatibility Checker */}
        <div className="rounded-2xl p-5" style={MBTI_SECTION}>
          <h4 className="font-bold mb-3 flex items-center gap-2" style={{ color: '#f3d98b' }}>
            <Users className="h-5 w-5" style={{ color: '#86efac' }} />
            {t('mbti.checkCompatibility')}
          </h4>
          
          <div className="grid grid-cols-4 gap-2 mb-4">
            {MBTI_TYPES.map(type => (
              <button
                key={type}
                onClick={() => setPartnerType(type)}
                className="p-2 rounded-lg text-xs font-bold transition-all"
                style={partnerType === type ? PLAY_CHIP_ON : PLAY_CHIP}
              >
                {type}
              </button>
            ))}
          </div>

          {partnerType && (
            <div className="rounded-xl p-4" style={{ background: PLAY_TINTS.green.bg, border: PLAY_TINTS.green.border }}>
              <div className="flex items-center justify-center gap-3 mb-3">
                <span className="text-2xl font-black" style={{ color: '#f3d98b' }}>{result}</span>
                <Heart className="h-6 w-6" style={{ color: '#fda4af' }} />
                <span className="text-2xl font-black" style={{ color: '#f3d98b' }}>{partnerType}</span>
              </div>
              
              {!isSectionUnlocked(`compat-${partnerType}`) ? (
                <div className="text-center">
                  <p className="text-sm mb-3" style={{ color: '#b8c0d9' }}>{t('mbti.compatPremiumTeaser')}</p>
                  <Button 
                    onClick={() => unlockPremium(`compat-${partnerType}`)}
                    className="text-sm font-bold"
                    style={{
                      background: 'linear-gradient(135deg, #fbeab6 0%, #f3d98b 34%, #e4be60 64%, #c99733 100%)',
                      color: '#231906',
                      border: '1px solid rgba(255,246,214,0.95)',
                    }}
                  >
                    {t('mbti.unlockForPoints')}
                  </Button>
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <p style={{ color: PLAY_TINTS.green.title }}>
                    <strong>{t('mbti.compatScoreStrong')}</strong>{' '}
                    {mbtiResultCompatScoreLine(
                      language,
                      mbtiCompatTier(
                        data.bestMatch.includes(partnerType),
                        data.goodMatch.includes(partnerType)
                      )
                    )}
                  </p>
                  <p style={{ color: '#e9ecf5' }}>
                    {t('mbti.compatPairPrefix').replace('{a}', result).replace('{b}', partnerType)}{' '}
                    {mbtiCompatResultParagraph(
                      language,
                      mbtiCompatTier(
                        data.bestMatch.includes(partnerType),
                        data.goodMatch.includes(partnerType)
                      )
                    )}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Restart Button */}
        <Button
          onClick={restartTest}
          variant="outline"
          className="w-full font-semibold"
          style={PLAY_CHIP}
        >
          {t('mbti.restart')}
        </Button>
        </div>

        {pointsModal}
      </>
    )
  }

  // Personality Analysis Page
  if (step === 'personality' && savedResult) {
    const data = getMbtiTypeDisplay(savedResult, language)
    return (
      <>
        <div ref={resultRef} className="space-y-4 scroll-mt-4 rounded-3xl p-4 pb-3" style={MBTI_OUTER}>
        <Button
          variant="ghost"
          onClick={() => setStep(result ? 'result' : 'start')}
          className="rounded-full border border-[#d4af37]/45 bg-[#0b1230]/90 px-3.5 font-semibold text-[#fde68a] hover:bg-[#16205a] hover:text-[#fff8dc]"
        >
          {`← ${t('button.back')}`}
        </Button>

        <div className="rounded-2xl p-6 text-center" style={MBTI_HEADER}>
          <div className="text-4xl mb-2">{data.emoji}</div>
          <div className="text-3xl font-black" style={{ color: '#f3d98b' }}>{savedResult}</div>
          <div className="text-xl font-bold" style={{ color: '#f4f1e6' }}>{data.title}</div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl p-5" style={MBTI_SECTION}>
            <h4 className="font-bold mb-3" style={{ color: '#f3d98b' }}>{t('mbti.personalityCoreTitle')}</h4>
            <p className="text-sm leading-relaxed" style={{ color: '#e9ecf5' }}>{data.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl p-4" style={{ background: PLAY_TINTS.green.bg, border: PLAY_TINTS.green.border }}>
              <h4 className="font-bold mb-3" style={{ color: PLAY_TINTS.green.title }}>{t('mbti.strengths')}</h4>
              <ul className="space-y-2">
                {data.strengths.map((s, i) => (
                  <li key={i} className="text-sm flex items-center gap-2" style={{ color: PLAY_TINTS.green.text }}>
                    <Check className="h-4 w-4" style={{ color: PLAY_TINTS.green.dot }} /> {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl p-4" style={{ background: PLAY_TINTS.rose.bg, border: PLAY_TINTS.rose.border }}>
              <h4 className="font-bold mb-3" style={{ color: PLAY_TINTS.rose.title }}>{t('mbti.weaknesses')}</h4>
              <ul className="space-y-2">
                {data.weaknesses.map((w, i) => (
                  <li key={i} className="text-sm flex items-center gap-2" style={{ color: PLAY_TINTS.rose.text }}>
                    <span>-</span> {w}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl p-5" style={MBTI_SECTION}>
            <h4 className="font-bold mb-3" style={{ color: '#f3d98b' }}>{t('mbti.commStyleTitle')}</h4>
            <p className="text-sm" style={{ color: '#e9ecf5' }}>
              {mbtiPersonalityCommStyle(language, savedResult.startsWith('E'))}
            </p>
          </div>

          <div className="rounded-2xl p-5" style={MBTI_SECTION}>
            <h4 className="font-bold mb-3" style={{ color: '#f3d98b' }}>{t('mbti.growthDirectionTitle')}</h4>
            <p className="text-sm" style={{ color: '#e9ecf5' }}>{t('mbti.growthDirectionBody')}</p>
          </div>
        </div>
        </div>

        {pointsModal}
      </>
    )
  }

  // Love Style Page
  if (step === 'love' && savedResult) {
    const data = getMbtiTypeDisplay(savedResult, language)
    return (
      <>
        <div ref={resultRef} className="space-y-4 scroll-mt-4 rounded-3xl p-4 pb-3" style={MBTI_OUTER}>
        <Button
          variant="ghost"
          onClick={() => setStep(result ? 'result' : 'start')}
          className="rounded-full border border-[#d4af37]/45 bg-[#0b1230]/90 px-3.5 font-semibold text-[#fde68a] hover:bg-[#16205a] hover:text-[#fff8dc]"
        >
          {`← ${t('button.back')}`}
        </Button>

        <div className="rounded-2xl p-6 text-center" style={MBTI_HEADER}>
          <div className="text-4xl mb-2">💕</div>
          <div className="text-3xl font-bold" style={{ color: '#f4f1e6' }}>{t('mbti.lovePageTitle').replace('{type}', savedResult)}</div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl p-5" style={MBTI_SECTION}>
            <h4 className="font-bold mb-2 flex items-center gap-2" style={{ color: '#f3d98b' }}>
              <Heart className="h-5 w-5" style={{ color: '#fda4af' }} />
              {t('mbti.loveTendencyTitle')}
            </h4>
            <p className="text-sm" style={{ color: '#e9ecf5' }}>{data.loveStyle}</p>
          </div>

          <div className="rounded-2xl p-5" style={{ background: PLAY_TINTS.rose.bg, border: PLAY_TINTS.rose.border }}>
            <h4 className="font-bold mb-3" style={{ color: PLAY_TINTS.rose.title }}>{t('mbti.emotionExpressTitle')}</h4>
            <p className="text-sm" style={{ color: PLAY_TINTS.rose.text }}>
              {mbtiLoveExpressStyle(language, savedResult.includes('F'))}
            </p>
          </div>

          <div className="rounded-2xl p-5" style={{ background: PLAY_TINTS.violet.bg, border: PLAY_TINTS.violet.border }}>
            <h4 className="font-bold mb-3" style={{ color: PLAY_TINTS.violet.title }}>{t('mbti.relationshipStrengthTitle')}</h4>
            <p className="text-sm" style={{ color: PLAY_TINTS.violet.text }}>
              {t('mbti.relationshipStrengthBody')
                .replace('{type}', savedResult)
                .replace('{match}', data.bestMatch[0])}
            </p>
          </div>

          <div className="rounded-2xl p-5" style={{ background: PLAY_TINTS.gold.bg, border: PLAY_TINTS.gold.border }}>
            <h4 className="font-bold mb-3" style={{ color: PLAY_TINTS.gold.title }}>{t('mbti.cautionTitle')}</h4>
            <p className="text-sm" style={{ color: PLAY_TINTS.gold.text }}>{t('mbti.cautionBody')}</p>
          </div>
        </div>
        </div>

        {pointsModal}
      </>
    )
  }

  // Career Tendency Page
  if (step === 'career' && savedResult) {
    const data = getMbtiTypeDisplay(savedResult, language)
    return (
      <>
        <div ref={resultRef} className="space-y-4 scroll-mt-4 rounded-3xl p-4 pb-3" style={MBTI_OUTER}>
        <Button
          variant="ghost"
          onClick={() => setStep(result ? 'result' : 'start')}
          className="rounded-full border border-[#d4af37]/45 bg-[#0b1230]/90 px-3.5 font-semibold text-[#fde68a] hover:bg-[#16205a] hover:text-[#fff8dc]"
        >
          {`← ${t('button.back')}`}
        </Button>

        <div className="rounded-2xl p-6 text-center" style={MBTI_HEADER}>
          <div className="text-4xl mb-2">💼</div>
          <div className="text-3xl font-bold" style={{ color: '#f4f1e6' }}>{t('mbti.careerPageTitle').replace('{type}', savedResult)}</div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl p-5" style={MBTI_SECTION}>
            <h4 className="font-bold mb-3 flex items-center gap-2" style={{ color: '#f3d98b' }}>
              <Briefcase className="h-5 w-5" style={{ color: '#bfdbfe' }} />
              {t('mbti.recommendedJobsTitle')}
            </h4>
            <div className="flex flex-wrap gap-2">
              {data.career.map((c, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-full text-sm font-medium"
                  style={{ background: 'rgba(232,199,115,0.12)', border: '1px solid rgba(232,199,115,0.34)', color: '#f3d98b' }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-5" style={{ background: PLAY_TINTS.blue.bg, border: PLAY_TINTS.blue.border }}>
            <h4 className="font-bold mb-3" style={{ color: PLAY_TINTS.blue.title }}>{t('mbti.workStyleTitle')}</h4>
            <p className="text-sm" style={{ color: PLAY_TINTS.blue.text }}>
              {mbtiCareerWorkStyle(language, savedResult.includes('J'))}
            </p>
          </div>

          <div className="rounded-2xl p-5" style={{ background: PLAY_TINTS.violet.bg, border: PLAY_TINTS.violet.border }}>
            <h4 className="font-bold mb-3" style={{ color: PLAY_TINTS.violet.title }}>{t('mbti.leadershipStyleTitle')}</h4>
            <p className="text-sm" style={{ color: PLAY_TINTS.violet.text }}>
              {mbtiCareerLeadership(language, savedResult.startsWith('E'))}
            </p>
          </div>

          <div className="rounded-2xl p-5" style={{ background: PLAY_TINTS.gold.bg, border: PLAY_TINTS.gold.border }}>
            <h4 className="font-bold mb-3" style={{ color: PLAY_TINTS.gold.title }}>{t('mbti.careerAdviceTitle')}</h4>
            <p className="text-sm" style={{ color: PLAY_TINTS.gold.text }}>{t('mbti.careerAdviceBody')}</p>
          </div>
        </div>
        </div>

        {pointsModal}
      </>
    )
  }

  // Compatibility Checker
  if (step === 'compatibility' && savedResult) {
    const data = getMbtiTypeDisplay(savedResult, language)
    const compatibilityScore = () => {
      if (data.bestMatch.includes(partnerType as MBTIType)) return 95
      if (data.goodMatch.includes(partnerType as MBTIType)) return 80
      return 65
    }

    return (
      <>
        <div ref={resultRef} className="space-y-4 scroll-mt-4 rounded-3xl p-4 pb-3" style={MBTI_OUTER}>
        <Button
          variant="ghost"
          onClick={() => setStep(result ? 'result' : 'start')}
          className="rounded-full border border-[#d4af37]/45 bg-[#0b1230]/90 px-3.5 font-semibold text-[#fde68a] hover:bg-[#16205a] hover:text-[#fff8dc]"
        >
          {`← ${t('button.back')}`}
        </Button>

        <div className="rounded-2xl p-6 text-center" style={MBTI_HEADER}>
          <div className="text-4xl mb-2">💞</div>
          <div className="text-3xl font-bold" style={{ color: '#f4f1e6' }}>{t('mbti.compatPageTitle')}</div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl p-5" style={MBTI_SECTION}>
            <h4 className="font-bold mb-4" style={{ color: '#f3d98b' }}>{t('mbti.selectPartnerTitle')}</h4>
            <div className="grid grid-cols-4 gap-2">
              {MBTI_TYPES.map(type => (
                <button
                  key={type}
                  onClick={() => setPartnerType(type)}
                  className="p-3 rounded-lg text-xs font-bold transition-all"
                  style={partnerType === type ? PLAY_CHIP_ON : PLAY_CHIP}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {partnerType && (
            <div className="space-y-4">
              <div className="rounded-2xl p-5" style={{ background: PLAY_TINTS.green.bg, border: PLAY_TINTS.green.border }}>
                <div className="flex items-center justify-center gap-3 mb-4">
                  <span className="text-3xl font-black" style={{ color: '#f3d98b' }}>{savedResult}</span>
                  <Heart className="h-8 w-8" style={{ color: '#fda4af' }} />
                  <span className="text-3xl font-black" style={{ color: '#f3d98b' }}>{partnerType}</span>
                </div>
                
                <div className="text-center">
                  <div className="text-4xl font-black" style={{ color: '#f3d98b' }}>
                    {compatibilityScore()}
                    {t('mbti.scoreUnit')}
                  </div>
                  <p className="font-bold mt-1" style={{ color: PLAY_TINTS.green.title }}>
                    {mbtiCompatTabScoreLabel(
                      language,
                      mbtiCompatTier(
                        compatibilityScore() === 95,
                        compatibilityScore() === 80
                      )
                    )}
                  </p>
                </div>
              </div>

              {!isSectionUnlocked(`compat-${partnerType}`) ? (
                <div className="rounded-2xl p-5 text-center" style={{ background: PLAY_TINTS.gold.bg, border: PLAY_TINTS.gold.border }}>
                  <Lock className="h-8 w-8 mx-auto mb-2" style={{ color: '#e8c773' }} />
                  <p className="font-semibold mb-3" style={{ color: PLAY_TINTS.gold.title }}>{t('mbti.compatPremiumLockedTitle')}</p>
                  <Button 
                    onClick={() => unlockPremium(`compat-${partnerType}`)}
                    className="w-full font-bold"
                    style={{
                      background: 'linear-gradient(135deg, #fbeab6 0%, #f3d98b 34%, #e4be60 64%, #c99733 100%)',
                      color: '#231906',
                      border: '1px solid rgba(255,246,214,0.95)',
                      boxShadow: '0 6px 20px rgba(232,199,115,0.34)',
                    }}
                  >
                    {t('mbti.unlockForPoints')}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-2xl p-5" style={{ background: PLAY_TINTS.green.bg, border: PLAY_TINTS.green.border }}>
                    <h4 className="font-bold mb-2" style={{ color: PLAY_TINTS.green.title }}>{t('mbti.strengthsTogetherTitle')}</h4>
                    <p className="text-sm" style={{ color: PLAY_TINTS.green.text }}>
                      {t('mbti.strengthsTogetherLead')}{' '}
                      {mbtiCompatUnlockedDetail(
                        language,
                        mbtiCompatTier(
                          data.bestMatch.includes(partnerType as MBTIType),
                          data.goodMatch.includes(partnerType as MBTIType)
                        )
                      )}
                    </p>
                  </div>

                  <div className="rounded-2xl p-5" style={{ background: PLAY_TINTS.rose.bg, border: PLAY_TINTS.rose.border }}>
                    <h4 className="font-bold mb-2" style={{ color: PLAY_TINTS.rose.title }}>{t('mbti.conflictRiskTitle')}</h4>
                    <p className="text-sm" style={{ color: PLAY_TINTS.rose.text }}>{t('mbti.conflictRiskBody')}</p>
                  </div>

                  <div className="rounded-2xl p-5" style={{ background: PLAY_TINTS.blue.bg, border: PLAY_TINTS.blue.border }}>
                    <h4 className="font-bold mb-2" style={{ color: PLAY_TINTS.blue.title }}>{t('mbti.communicationTipsTitle')}</h4>
                    <p className="text-sm" style={{ color: PLAY_TINTS.blue.text }}>{t('mbti.communicationTipsBody')}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        </div>

        {pointsModal}
      </>
    )
  }
}
