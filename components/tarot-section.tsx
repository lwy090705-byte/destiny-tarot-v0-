
"use client"

import { useState, useEffect, useMemo } from "react"
import type { CSSProperties } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { tarotCards } from "@/lib/tarot"
import { loadTarotReading, type TarotCachedPayload } from "@/lib/fortune-tarot-bundle"
import { userProfileToFortuneContext } from "@/lib/fortune"
import type { UserProfile } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"
import { usePoints } from "@/lib/points-context"
import { usePremium } from "@/lib/use-premium"
import { shouldSkipFortunePointCharge } from "@/lib/premium-access"
import { PointsInsufficientModal } from "./points-insufficient-modal"
import type { Language } from "@/lib/i18n"
import { useResultScroll } from "@/hooks/use-result-scroll"

type TarotType = 'love' | 'wealth' | 'career' | 'health'
type TarotMode = 'category' | 'mode' | 'cards'

interface TarotSectionProps {
  selectedProfile?: UserProfile | null
  userCode?: string
  nickname?: string
}

// v10-rebuild-trigger
export function TarotSection({ selectedProfile, userCode, nickname }: TarotSectionProps) {
  const { language, t } = useLanguage()
  const { deductPoints, hasEnoughPoints } = usePoints()
  const { premium } = usePremium()
  const ANALYSIS_COST = 10
  const skipPointCharge = shouldSkipFortunePointCharge(premium, 'tarot')

  const [tarotType, setTarotType] = useState<TarotType | null>(null)
  const [tarotMode, setTarotMode] = useState<'one' | 'three' | null>(null)
  const [selectedCards, setSelectedCards] = useState<typeof tarotCards>([])
  const [showResult, setShowResult] = useState(false)
  const [showPointsModal, setShowPointsModal] = useState(false)
  const [tarotPayload, setTarotPayload] = useState<TarotCachedPayload | null>(null)
  const { points } = usePoints()
  // 리딩 결과가 새로 렌더링된 직후에만 결과 영역으로 이동한다(최초 진입 시에는 이동하지 않음).
  const { targetRef: resultRef, requestScroll: requestResultScroll } = useResultScroll()
  // 단계별 자동 스크롤: 아래 단계(뽑기 방식 → 카드 덱 → 결과 보기 버튼)가 화면에 나타난 뒤
  // 사용자가 직접 누른 경우에만 이동한다. requestScroll()을 부르기 전에는 움직이지 않으므로
  // 최초 페이지 로드에서는 자동 스크롤되지 않는다.
  const { targetRef: tarotModeRef, requestScroll: requestTarotModeScroll } =
    useResultScroll<HTMLDivElement>()
  const { targetRef: cardGridRef, requestScroll: requestCardGridScroll } =
    useResultScroll<HTMLDivElement>()
  // 결과 보기 버튼은 하단 네비게이션 바에 가리지 않도록 화면 중앙 부근에 맞춰 준다.
  // (scroll-mb-28 여백만큼 버튼이 중앙보다 살짝 위에 놓여 하단바와 겹치지 않는다.)
  const { targetRef: revealRef, requestScroll: requestRevealScroll } =
    useResultScroll<HTMLDivElement>({ block: "center" })

  const profileSeed = useMemo(() => {
    if (selectedProfile) {
      return userProfileToFortuneContext(selectedProfile, { userCode, nickname })
    }
    return userProfileToFortuneContext(
      {
        id: 'tarot-guest',
        name: 'guest',
        birthYear: 2000,
        birthMonth: 1,
        birthDay: 1,
        calendarType: 'solar',
        gender: 'male',
      },
      { userCode, nickname }
    )
  }, [selectedProfile, userCode, nickname])

  // 언어 변경 시 결과 리셋
  useEffect(() => {
    setShowResult(false)
    setSelectedCards([])
    setTarotMode(null)
    setTarotType(null)
    setTarotPayload(null)
  }, [language])

  const requiredCount = tarotMode === 'one' ? 1 : tarotMode === 'three' ? 3 : 0

  const cards = [...tarotCards].sort(() => Math.random() - 0.5)

  const tarotCategoryButtons = useMemo(() => {
    const ids: TarotType[] = ['love', 'wealth', 'career', 'health']
    return ids.map((type) => ({
      type,
      label: t(`tarot.cat.${type}`),
    }))
  }, [t])

  const cardSelectHint =
    tarotMode === 'one' ? t('tarot.hintSelectOneCard') : t('tarot.hintSelectThreeOrdered')

  const getCardImagePath = (cardId: number): string => {
    // 실제 존재하는 이미지 파일에 직접 매핑
    const cardImageMap: Record<number, string> = {
      // Major Arcana (0-21)
      0: '/tarot/00-fool.jpg',
      1: '/tarot/01-magician.jpg',
      2: '/tarot/02-priestess.jpg',
      3: '/tarot/03-empress.jpg',
      4: '/tarot/04-emperor.jpg',
      5: '/tarot/05-hierophant.jpg',
      6: '/tarot/06-lovers.jpg',
      7: '/tarot/07-chariot.jpg',
      8: '/tarot/08-strength.jpg',
      9: '/tarot/09-hermit.jpg',
      10: '/tarot/10-wheel.jpg',
      11: '/tarot/11-justice.jpg',
      12: '/tarot/12-hanged.jpg',
      13: '/tarot/13-death.jpg',
      14: '/tarot/14-temperance.jpg',
      15: '/tarot/15-devil.jpg',
      16: '/tarot/16-tower.jpg',
      17: '/tarot/17-star.jpg',
      18: '/tarot/18-moon.jpg',
      19: '/tarot/19-sun.jpg',
      20: '/tarot/20-judgement.jpg',
      21: '/tarot/21-world.jpg',
      // Cups (22-35)
      22: '/tarot/36-cups-ace.jpg',
      23: '/tarot/23-cups-two.jpg',
      24: '/tarot/38-cups-3.jpg',
      25: '/tarot/39-cups-4.jpg',
      26: '/tarot/40-cups-5.jpg',
      27: '/tarot/27-cups-six.jpg',
      28: '/tarot/42-cups-7.jpg',
      29: '/tarot/43-cups-8.jpg',
      30: '/tarot/44-cups-9.jpg',
      31: '/tarot/31-cups-ten.jpg',
      32: '/tarot/46-cups-page.jpg',
      33: '/tarot/47-cups-knight.jpg',
      34: '/tarot/48-cups-queen.jpg',
      35: '/tarot/49-cups-king.jpg',
      // Swords (36-49)
      36: '/tarot/50-swords-ace.jpg',
      37: '/tarot/51-swords-2.jpg',
      38: '/tarot/52-swords-3.jpg',
      39: '/tarot/53-swords-4.jpg',
      40: '/tarot/54-swords-5.jpg',
      41: '/tarot/55-swords-6.jpg',
      42: '/tarot/29-swords-eight.jpg',
      43: '/tarot/29-wands-8.jpg',
      44: '/tarot/29-swords-eight.jpg',
      45: '/tarot/31-cups-ten.jpg',
      46: '/tarot/32-wands-page.jpg',
      47: '/tarot/33-wands-knight.jpg',
      48: '/tarot/34-wands-queen.jpg',
      49: '/tarot/35-wands-king.jpg',
      // Wands (50-63)
      50: '/tarot/22-wands-ace.jpg',
      51: '/tarot/23-wands-2.jpg',
      52: '/tarot/24-wands-3.jpg',
      53: '/tarot/25-wands-4.jpg',
      54: '/tarot/26-wands-5.jpg',
      55: '/tarot/27-wands-6.jpg',
      56: '/tarot/28-wands-7.jpg',
      57: '/tarot/29-wands-8.jpg',
      58: '/tarot/30-wands-9.jpg',
      59: '/tarot/31-wands-10.jpg',
      60: '/tarot/32-wands-page.jpg',
      61: '/tarot/33-wands-knight.jpg',
      62: '/tarot/34-wands-queen.jpg',
      63: '/tarot/35-wands-king.jpg',
      // Pentacles (64-77) - 사용 가능한 이미지로 매핑
      64: '/tarot/22-wands-ace.jpg',
      65: '/tarot/23-cups-two.jpg',
      66: '/tarot/24-pentacles-three.jpg',
      67: '/tarot/25-swords-four.jpg',
      68: '/tarot/26-wands-5.jpg',
      69: '/tarot/27-cups-six.jpg',
      70: '/tarot/28-pentacles-seven.jpg',
      71: '/tarot/29-swords-eight.jpg',
      72: '/tarot/30-wands-9.jpg',
      73: '/tarot/31-cups-ten.jpg',
      74: '/tarot/32-wands-page.jpg',
      75: '/tarot/33-wands-knight.jpg',
      76: '/tarot/34-wands-queen.jpg',
      77: '/tarot/35-wands-king.jpg',
    }
    
    return cardImageMap[cardId] || '/tarot/00-fool.jpg'
  }

  const getCardName = (cardId: number, lang: Language): string => {
    const card = tarotCards.find(c => c.id === cardId)
    if (!card) return ''
    if (lang === 'ko') return card.nameKr
    if (lang === 'ja') return card.nameJp || card.nameKr
    if (lang === 'zh') return card.nameZh || card.nameKr
    return card.nameEn
  }

  // 4가지 주제 선택 → 뽑기 방식(1장/3장) 영역으로 이동
  const handleCategorySelect = (type: TarotType) => {
    setTarotType(type)
    setTarotMode(null)
    setSelectedCards([])
    requestTarotModeScroll()
  }

  // 뽑기 방식 선택 → 카드 뽑기(카드 덱) 화면으로 이동
  const handleModeSelect = (mode: 'one' | 'three') => {
    setTarotMode(mode)
    setSelectedCards([])
    requestCardGridScroll()
  }

  const handleCardClick = (card: typeof tarotCards[0]) => {
    const already = selectedCards.find(c => c.id === card.id)
    if (already) {
      setSelectedCards(selectedCards.filter(c => c.id !== card.id))
    } else if (selectedCards.length < requiredCount) {
      const nextCards = [...selectedCards, card]
      setSelectedCards(nextCards)
      // 카드 선택이 모두 끝나면 아래 결과 보기 버튼이 보이도록 이동한다.
      if (nextCards.length === requiredCount) {
        requestRevealScroll()
      }
    }
  }

  const handleReveal = async () => {
    if (!tarotType || !tarotMode || selectedCards.length < requiredCount) return

    if (!skipPointCharge) {
      if (!hasEnoughPoints(ANALYSIS_COST)) {
        setShowPointsModal(true)
        return
      }
      if (
        !deductPoints(ANALYSIS_COST, {
          point_type: 'fortune_tarot',
          description: 'Tarot analysis',
        })
      ) {
        return
      }
    }

    const positionLabels =
      tarotMode === 'three'
        ? [t('tarot.past'), t('tarot.present'), t('tarot.future')]
        : []

    const payload = await loadTarotReading({
      profile: profileSeed,
      tarotKind: tarotType,
      cardIds: selectedCards.map((c) => c.id),
      mode: tarotMode,
      language,
      userCode: userCode ?? null,
      positionLabels,
    })

    setTarotPayload(payload)
    setShowResult(true)
    requestResultScroll()
  }

  const handleReset = () => {
    setSelectedCards([])
    setShowResult(false)
    setTarotPayload(null)
  }

  const getPositionLabel = (index: number): string => {
    if (tarotMode === 'three') {
      const labels = [t('tarot.past'), t('tarot.present'), t('tarot.future')]
      return labels[index] || String(index + 1)
    }
    return t('tarot.card')
  }

  // 리딩 결과 화면
  if (showResult && tarotPayload) {
    const reading = tarotPayload.reading
    const cardInterpretations = tarotPayload.cardInterpretations

    return (
      <div ref={resultRef} className="space-y-4 scroll-mt-4">
        <Button
          variant="ghost"
          onClick={handleReset}
          className="text-[#e9d9a3] hover:bg-white/5 hover:text-[#fff8dc]"
        >
          {`← ${t('button.back')}`}
        </Button>

        <div
          className="space-y-5 rounded-2xl p-5"
          style={{
            background: 'linear-gradient(160deg, rgba(19,28,74,0.78) 0%, rgba(8,12,38,0.86) 100%)',
            border: '1.5px solid rgba(212,175,55,0.55)',
            boxShadow: '0 12px 34px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <h3 className="lux-gold-text text-center text-xl font-extrabold">
            {t('tarot.yourReading')}
          </h3>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {selectedCards.map((card, index) => (
              <div
                key={`${card.id}-${index}`}
                className="rounded-xl p-3 text-center"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(212,175,55,0.28)',
                }}
              >
                <div
                  className="relative mx-auto mb-2 h-24 w-16 overflow-hidden rounded-lg"
                  style={{ boxShadow: '0 4px 16px rgba(2,6,24,0.6), 0 0 0 1px rgba(212,175,55,0.45)' }}
                >
                  <Image
                    src={getCardImagePath(card.id)}
                    alt={getCardName(card.id, language)}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </div>
                <p className="mb-1 text-xs font-bold" style={{ color: '#f7e7a8' }}>
                  {getPositionLabel(index)}
                </p>
                <p className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.9)' }}>
                  {getCardName(card.id, language)}
                </p>
              </div>
            ))}
          </div>

          {/* 세 장 뽑기일 때: 각 카드별 해석 */}
          {tarotMode === 'three' && cardInterpretations.length > 0 ? (
            <div className="space-y-3">
              {cardInterpretations.map((interp, idx) => (
                <div
                  key={idx}
                  className="rounded-xl p-4"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    borderLeft: '3px solid rgba(212,175,55,0.7)',
                  }}
                >
                  <h4 className="mb-1 text-sm font-bold" style={{ color: '#f7e7a8' }}>
                    {interp.position}
                  </h4>
                  <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.88)' }}>
                    {interp.message}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            // 한 장 뽑기일 때: 전체 해석
            <div
              className="rounded-xl p-4"
              style={{
                background: 'rgba(255,255,255,0.05)',
                borderLeft: '3px solid rgba(212,175,55,0.7)',
              }}
            >
              <h4 className="mb-1 font-bold" style={{ color: '#f7e7a8' }}>
                {t('tarot.reading')}
              </h4>
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.88)' }}>
                {reading.message}
              </p>
            </div>
          )}
        </div>

        <Button
          onClick={handleReset}
          className="w-full rounded-xl py-6 text-lg font-extrabold"
          style={{
            background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
            color: '#241705',
            border: '1px solid rgba(255,255,255,0.5)',
            boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.6)',
          }}
        >
          {t('button.again')}
        </Button>
      </div>
    )
  }

  const TAROT_CATEGORY_ICONS: Record<TarotType, string> = {
    love:   '/icons/tarot-love.jpg',
    wealth: '/icons/tarot-wealth.jpg',
    career: '/icons/tarot-career.jpg',
    health: '/icons/tarot-health.jpg',
  }

  const modeButtonStyle: CSSProperties = {
    background: 'linear-gradient(180deg, rgba(26,38,96,0.80) 0%, rgba(10,16,48,0.88) 100%)',
    border: '1.5px solid rgba(212,175,55,0.7)',
    color: '#fff8dc',
    boxShadow:
      '0 8px 22px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.14), 0 0 16px rgba(212,175,55,0.12)',
    backdropFilter: 'blur(10px)',
    textShadow: '0 1px 4px rgba(0,0,0,0.55)',
  }

  // 타로 타입 선택 + 카드 선택 화면
  return (
    <div className="space-y-4">
      {/* 주제 선택 — 2x2 다크 글래스 + 금테두리 */}
      <div className="grid grid-cols-2 gap-3">
        {tarotCategoryButtons.map(({ type, label }) => {
          const isActive = tarotType === type
          const subtitle = t(`tarot.subtitle.${type}`)
          return (
            <button
              key={type}
              onClick={() => handleCategorySelect(type)}
              className="group relative overflow-hidden rounded-2xl text-left transition-all duration-200 active:scale-[0.97]"
              style={{
                background: isActive
                  ? 'linear-gradient(160deg, rgba(32,46,110,0.88) 0%, rgba(12,18,52,0.94) 100%)'
                  : 'linear-gradient(160deg, rgba(15,23,52,0.72) 0%, rgba(8,12,38,0.86) 100%)',
                border: isActive
                  ? '1.5px solid rgba(251,191,36,0.95)'
                  : '1.5px solid rgba(212,175,55,0.5)',
                boxShadow: isActive
                  ? '0 0 0 1px rgba(251,191,36,0.4), 0 10px 26px rgba(251,191,36,0.26), inset 0 1px 0 rgba(255,255,255,0.22)'
                  : '0 6px 18px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px) saturate(120%)',
                padding: '0',
              }}
            >
              {/* Icon image top */}
              <div
                style={{
                  width: '100%',
                  height: 88,
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                <img
                  src={TAROT_CATEGORY_ICONS[type]}
                  alt={label}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    filter: isActive
                      ? 'brightness(1.08) saturate(1.18)'
                      : 'brightness(0.9) saturate(0.95)',
                    transition: 'filter 0.2s',
                  }}
                />
                {/* 아이콘을 다크 글래스에 자연스럽게 녹이는 스크림 */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, rgba(6,10,32,0.10) 0%, rgba(6,10,32,0.30) 55%, rgba(8,12,38,0.92) 100%)',
                    pointerEvents: 'none',
                  }}
                />
                {/* 활성 금빛 글로우 */}
                {isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'radial-gradient(ellipse at 50% 20%, rgba(251,191,36,0.28) 0%, transparent 68%)',
                      pointerEvents: 'none',
                    }}
                  />
                )}
                {/* 스파클 */}
                {isActive && (
                  <>
                    <span style={{ position: 'absolute', top: 6, right: 8, fontSize: 10, color: '#ffe9a8', opacity: 0.85 }}>✦</span>
                    <span style={{ position: 'absolute', top: 14, right: 20, fontSize: 7, color: '#ffe9a8', opacity: 0.6 }}>✦</span>
                  </>
                )}
              </div>

              {/* Text area */}
              <div style={{ padding: '8px 10px 10px' }}>
                <div
                  className="text-sm font-bold leading-tight"
                  style={{ color: '#fff8dc', textShadow: '0 1px 6px rgba(2,6,24,0.9)' }}
                >
                  {label}
                </div>
                <div
                  className="mt-0.5 text-xs leading-snug"
                  style={{
                    color: '#e9d9a3',
                    opacity: 0.85,
                    wordBreak: 'keep-all',
                  }}
                >
                  {subtitle}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* 한 장/세 장 선택 (카테고리 선택 후에만 표시) */}
      {tarotType && !tarotMode && (
        <div ref={tarotModeRef} className="grid grid-cols-2 gap-3 scroll-mt-4 pt-1">
          <button
            onClick={() => handleModeSelect('one')}
            className="rounded-2xl px-4 py-3.5 text-center text-sm font-semibold transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
            style={modeButtonStyle}
          >
            {t('tarot.pickOne')}
          </button>
          <button
            onClick={() => handleModeSelect('three')}
            className="rounded-2xl px-4 py-3.5 text-center text-sm font-semibold transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
            style={modeButtonStyle}
          >
            {t('tarot.pickThree')}
          </button>
        </div>
      )}

      {/* 카드 선택 영역 (모드 선택 후에만 표시) */}
      {tarotMode && (
        <>
          <div
            ref={cardGridRef}
            className="scroll-mt-4 rounded-2xl p-4"
            style={{
              background: 'linear-gradient(160deg, rgba(19,28,74,0.78) 0%, rgba(8,12,38,0.86) 100%)',
              border: '1.5px solid rgba(212,175,55,0.5)',
              boxShadow: '0 12px 34px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.75)' }}>
                {cardSelectHint}
              </p>
              <span
                className="rounded-full px-2 py-0.5 text-xs font-semibold"
                style={{
                  background: 'rgba(212,175,55,0.16)',
                  border: '1px solid rgba(212,175,55,0.45)',
                  color: '#f7e7a8',
                }}
              >
                {selectedCards.length} / {requiredCount}
              </span>
            </div>

            {/* 선택된 카드 미리보기 */}
            {selectedCards.length > 0 && (
              <div className="lux-scroll mb-4 flex gap-3 overflow-x-auto pb-1">
                {selectedCards.map((card, idx) => (
                  <div key={`${card.id}-${idx}`} className="relative flex-shrink-0">
                    <div
                      className="relative overflow-hidden rounded-lg"
                      style={{
                        width: 52,
                        height: 78,
                        boxShadow: '0 4px 16px rgba(212,175,55,0.4), 0 0 0 2px #fbbf24',
                      }}
                    >
                      <Image
                        src={getCardImagePath(card.id)}
                        alt={getCardName(card.id, language)}
                        fill
                        className="object-cover"
                        sizes="52px"
                      />
                    </div>
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-500 text-xs font-bold text-white shadow-lg">
                      {idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* 카드 덱 */}
            <div
              className="lux-scroll select-none overflow-x-auto pb-3"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              <div className="flex px-4 py-5" style={{ gap: 0 }}>
                {cards.map((card, idx) => {
                  const isSelected = !!selectedCards.find(c => c.id === card.id)
                  const selIdx = selectedCards.findIndex(c => c.id === card.id)
                  const isDisabled = selectedCards.length >= requiredCount && !isSelected

                  return (
                    <button
                      key={card.id}
                      onClick={() => handleCardClick(card)}
                      disabled={isDisabled}
                      className="relative flex-shrink-0 transition-all duration-200 focus:outline-none"
                      style={{
                        width: 72,
                        height: 108,
                        marginLeft: idx === 0 ? 0 : -36,
                        opacity: isDisabled ? 0.3 : 1,
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                        zIndex: isSelected ? 100 : idx,
                        transform: isSelected
                          ? 'translateY(-16px) scale(1.15)'
                          : 'none',
                        filter: isSelected
                          ? 'drop-shadow(0 8px 16px rgba(212,175,55,0.55))'
                          : isDisabled
                          ? 'none'
                          : 'drop-shadow(0 2px 6px rgba(2,6,24,0.55))',
                      }}
                    >
                      <div
                        className="relative h-full w-full overflow-hidden rounded-lg"
                        style={{
                          boxShadow: isSelected
                            ? '0 0 0 2px #fbbf24, 0 8px 24px rgba(212,175,55,0.4)'
                            : '0 2px 8px rgba(2,6,24,0.5)',
                        }}
                      >
                        <Image
                          src={isSelected ? getCardImagePath(card.id) : '/tarot/card-back.jpg'}
                          alt={isSelected ? getCardName(card.id, language) : 'Card Back'}
                          fill
                          className="object-cover"
                          sizes="72px"
                        />
                      </div>
                      {isSelected && (
                        <div
                          className="pointer-events-none absolute -right-1 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-500 text-xs font-bold text-white"
                          style={{ boxShadow: '0 2px 8px rgba(212,175,55,0.5)' }}
                        >
                          {selIdx + 1}
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
            <p className="mt-1 text-center text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
              {t('tarot.swipeHint')}
            </p>
          </div>

          {/* 하단 버튼 */}
          {selectedCards.length === requiredCount ? (
            <div ref={revealRef} className="flex gap-3 scroll-mb-28 scroll-mt-4">
              <Button
                onClick={handleReset}
                className="flex-1 rounded-xl py-6 text-base font-semibold"
                style={{
                  background: 'linear-gradient(180deg, rgba(26,38,96,0.80) 0%, rgba(10,16,48,0.88) 100%)',
                  border: '1px solid rgba(212,175,55,0.55)',
                  color: '#e9d9a3',
                  boxShadow: '0 8px 22px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.12)',
                }}
              >
                {t('button.back')}
              </Button>
              <Button
                onClick={handleReveal}
                className="flex-1 rounded-xl py-6 text-base font-extrabold"
                style={{
                  background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
                  color: '#241705',
                  border: '1px solid rgba(255,255,255,0.5)',
                  boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.6)',
                }}
              >
                {t('button.viewReading')}
              </Button>
            </div>
          ) : null}
        </>
      )}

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
