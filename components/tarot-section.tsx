
"use client"

import { useState, useEffect, useMemo, useRef, useCallback } from "react"
import type { CSSProperties } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Volume2, VolumeX } from "lucide-react"
import { tarotCards } from "@/lib/tarot"
import { loadTarotReading, type TarotCachedPayload, type TarotReadingPeriod } from "@/lib/fortune-tarot-bundle"
import type { TarotDetailBlock, TarotSpreadDetail } from "@/lib/tarot-deep"
import { userProfileToFortuneContext } from "@/lib/fortune"
import type { UserProfile } from "@/lib/types"
import { useLanguage } from "@/lib/language-context"
import { usePoints } from "@/lib/points-context"
import { usePremium } from "@/lib/use-premium"
import { shouldSkipFortunePointCharge } from "@/lib/premium-access"
import { PointsInsufficientModal } from "./points-insufficient-modal"
import type { Language } from "@/lib/i18n"
import { useResultScroll } from "@/hooks/use-result-scroll"
import { IS_PLAYSTORE } from "@/lib/platform"
import { showAdMobInterstitialOnce } from "@/lib/admob"
import {
  CONCERN_MAX_LENGTH,
  CONCERN_PRESETS,
  DEFAULT_TOPIC_BY_TAROT_TYPE,
  SPREAD_CARD_COUNT,
  SPREAD_META,
  SPREAD_ORDER,
  SPREAD_POSITION_LABEL_KEYS,
  concernTopicLabel,
  getOrientationPeriodKey,
  isReversedDraw,
  sanitizeConcernText,
  type TarotConcernTopic,
  type TarotSpreadType,
} from "@/lib/tarot-advanced"

type TarotType = 'love' | 'wealth' | 'career' | 'health'
type TarotCardItem = (typeof tarotCards)[number]
/** 뽑은 카드 한 장 — 카드 정보와 이번 뽑기에서의 방향(정/역)을 함께 보관한다. */
type DrawnCard = { card: TarotCardItem; reversed: boolean }

interface TarotSectionProps {
  selectedProfile?: UserProfile | null
  userCode?: string
  nickname?: string
}

/** 카드 한 장이 중앙에서 열리는 연출 단계 */
type RevealPhase = 'from-deck' | 'center' | 'flip' | 'settle'

type RevealState = {
  cardId: number
  slotIndex: number
  phase: RevealPhase
  from: { cx: number; cy: number; w: number }
  to?: { cx: number; cy: number; w: number }
  /** 이번에 뽑은 카드가 역방향인지 */
  reversed: boolean
}

/** 중앙에 크게 서는 카드의 기준 크기(px) — 화면 폭이 좁아도 넘치지 않게 106px */
const REVEAL_CARD_W = 106
const REVEAL_CARD_H = 159

/** 보너스 룰렛과 같은 효과음 설정 키를 공유해 앱의 소리 ON/OFF를 그대로 존중한다. */
const SOUND_MUTE_KEY = 'destiny-bonus-roulette-muted'

const GOLD_TEXT = '#f7e7a8'

/** 기간 선택 탭(오늘 · 이번 달 · 올해)의 보석빛 그라데이션 */
type PeriodTabStyle = {
  from: string
  to: string
  rim: string
  glow: string
  text: string
}

const PERIOD_TAB_STYLE: Record<TarotReadingPeriod, PeriodTabStyle> = {
  // 사파이어 블루
  daily: {
    from: '#2d60c6',
    to: '#102456',
    rim: 'rgba(158,202,255,0.95)',
    glow: 'rgba(74,144,255,0.55)',
    text: '#eef5ff',
  },
  // 미스틱 아메시스트
  monthly: {
    from: '#703ab2',
    to: '#2c1452',
    rim: 'rgba(203,169,255,0.95)',
    glow: 'rgba(148,88,236,0.55)',
    text: '#f6edff',
  },
  // 로열 골드
  yearly: {
    from: '#a87c2a',
    to: '#3e2c0e',
    rim: 'rgba(246,213,134,0.95)',
    glow: 'rgba(212,175,55,0.55)',
    text: '#fff7e0',
  },
}

const PERIOD_TAB_ORDER: TarotReadingPeriod[] = ['daily', 'monthly', 'yearly']

/** 긴 라벨 언어는 탭 폭(360px 화면 3등분)에 맞춰 글자를 조금 줄인다. */
const PERIOD_TAB_FONT: Partial<Record<Language, number>> = {
  de: 13,
  fr: 14,
  // Filipino: 'Ngayong buwan' 이 3등분 탭 폭(360px 기준)에서 2px 넘쳐 잘리지 않게 줄인다.
  tl: 13,
}
const GLASS_PANEL: CSSProperties = {
  background: 'linear-gradient(160deg, rgba(19,28,74,0.78) 0%, rgba(8,12,38,0.86) 100%)',
  border: '1.5px solid rgba(212,175,55,0.5)',
  boxShadow: '0 12px 34px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
  backdropFilter: 'blur(12px)',
}

function DeepRow({ icon, label, text, tone = 'gold' }: { icon: string; label: string; text: string; tone?: 'gold' | 'warn' | 'calm' }) {
  const accent = tone === 'warn' ? 'rgba(248,113,113,0.85)' : tone === 'calm' ? 'rgba(125,211,252,0.8)' : 'rgba(212,175,55,0.75)'
  return (
    <div
      className="rounded-xl p-3"
      style={{ background: 'rgba(255,255,255,0.05)', borderLeft: `3px solid ${accent}` }}
    >
      <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold tracking-wide" style={{ color: GOLD_TEXT }}>
        <span aria-hidden>{icon}</span>
        {label}
      </p>
      <p className="text-[13px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.88)' }}>
        {text}
      </p>
    </div>
  )
}

function KeywordChips({ keywords, label }: { keywords: string[]; label: string }) {
  if (!keywords?.length) return null
  return (
    <div className="mt-3">
      <p className="mb-1.5 text-[11px] font-bold tracking-wide" style={{ color: GOLD_TEXT }}>
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {keywords.map((keyword) => (
          <span
            key={keyword}
            className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{
              background: 'rgba(212,175,55,0.16)',
              border: '1px solid rgba(212,175,55,0.45)',
              color: '#ffe9a8',
            }}
          >
            {keyword}
          </span>
        ))}
      </div>
    </div>
  )
}

/** 카드 한 장의 심층 리딩 블록 (핵심 메시지 · 조언 · 주의 · 키워드) */
function DeepDetailBlock({ detail, period = 'daily' }: { detail: TarotDetailBlock; period?: TarotReadingPeriod }) {
  const { t } = useLanguage()
  return (
    <div className="space-y-2.5">
      <div
        className="rounded-xl p-4"
        style={{
          background: 'linear-gradient(160deg, rgba(212,175,55,0.16) 0%, rgba(212,175,55,0.05) 100%)',
          border: '1px solid rgba(212,175,55,0.45)',
        }}
      >
        <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold tracking-wide" style={{ color: GOLD_TEXT }}>
          <span aria-hidden>✨</span>
          {t('tarot.deep.core')}
        </p>
        <p className="text-[13.5px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.92)' }}>
          {detail.core}
        </p>
      </div>
      <DeepRow icon="🧭" label={t('tarot.deep.advice')} text={detail.advice} />
      <DeepRow icon="⚠️" label={t('tarot.deep.caution')} text={detail.caution} tone="warn" />
      <KeywordChips keywords={detail.keywords} label={t(`tarot.deep.keywords.${period}`)} />
    </div>
  )
}

export function TarotSection({ selectedProfile, userCode, nickname }: TarotSectionProps) {
  const { language, t } = useLanguage()
  const { deductPoints, hasEnoughPoints } = usePoints()
  const { premium } = usePremium()
  const ANALYSIS_COST = 10
  const skipPointCharge = shouldSkipFortunePointCharge(premium, 'tarot')

  const [tarotType, setTarotType] = useState<TarotType | null>(null)
  const [tarotPeriod, setTarotPeriod] = useState<TarotReadingPeriod>('daily')
  const [tarotMode, setTarotMode] = useState<TarotSpreadType | null>(null)
  const [selectedCards, setSelectedCards] = useState<DrawnCard[]>([])
  // 고민 한 줄 입력 — 원문은 화면 상태에만 두고 저장·캐시 키에 넣지 않는다.
  const [concernText, setConcernText] = useState('')
  const [concernTopic, setConcernTopic] = useState<TarotConcernTopic | null>(null)
  // 정방향/역방향 옵션 — 기본 ON(역방향 카드가 섞여 나온다).
  const [allowReversed, setAllowReversed] = useState(true)
  const [showResult, setShowResult] = useState(false)
  const [showPointsModal, setShowPointsModal] = useState(false)
  const [tarotPayload, setTarotPayload] = useState<TarotCachedPayload | null>(null)
  const [reveal, setReveal] = useState<RevealState | null>(null)
  const [allOpen, setAllOpen] = useState(false)
  const [muted, setMuted] = useState(false)
  const [loading, setLoading] = useState(false)
  // 연출 오버레이는 화면 전체를 덮어야 하므로 body로 포털 렌더링한다.
  const [portalReady, setPortalReady] = useState(false)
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

  // 카드가 안착할 슬롯(결과 영역)의 위치를 재기 위한 참조
  const slotRefs = useRef<Array<HTMLDivElement | null>>([])
  const overlayCardRef = useRef<HTMLDivElement | null>(null)
  const timersRef = useRef<number[]>([])
  const audioCtxRef = useRef<AudioContext | null>(null)
  const mutedRef = useRef(false)
  const revealLockRef = useRef(false)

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
    setReveal(null)
    setAllOpen(false)
    setConcernText('')
    setConcernTopic(null)
    setAllowReversed(true)
  }, [language])

  useEffect(() => {
    setPortalReady(true)
  }, [])

  useEffect(() => {
    mutedRef.current = muted
  }, [muted])

  // 저장된 효과음 설정을 읽어 온다.
  useEffect(() => {
    try {
      if (window.localStorage.getItem(SOUND_MUTE_KEY) === '1') setMuted(true)
    } catch {
      /* localStorage 미지원 환경 무시 */
    }
  }, [])

  // 화면을 떠날 때 남은 타이머와 오디오 컨텍스트 정리
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id))
      timersRef.current = []
      const ctx = audioCtxRef.current
      if (ctx) {
        void ctx.close().catch(() => undefined)
        audioCtxRef.current = null
      }
    }
  }, [])

  const ensureAudio = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null
    if (!audioCtxRef.current) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      try {
        audioCtxRef.current = new Ctor()
      } catch {
        return null
      }
    }
    const ctx = audioCtxRef.current
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined)
    }
    return ctx
  }, [])

  /** 웅장한 카드 오픈 효과음 — 낮은 공명 + 상승하는 종소리 + 반짝임 (외부 파일 없이 Web Audio만 사용) */
  const playCardOpen = useCallback(() => {
    if (mutedRef.current) return
    const ctx = ensureAudio()
    if (!ctx || ctx.state !== 'running') return
    const now = ctx.currentTime

    // 1) 낮은 공명: 카드가 열리며 울리는 바닥 울림
    const drone = ctx.createOscillator()
    const droneGain = ctx.createGain()
    drone.type = 'sine'
    drone.frequency.setValueAtTime(110, now)
    drone.frequency.exponentialRampToValueAtTime(220, now + 0.9)
    droneGain.gain.setValueAtTime(0.0001, now)
    droneGain.gain.exponentialRampToValueAtTime(0.07, now + 0.22)
    droneGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5)
    drone.connect(droneGain)
    droneGain.connect(ctx.destination)
    drone.start(now)
    drone.stop(now + 1.6)

    // 2) 상승하는 종소리 아르페지오: 금빛이 퍼지는 느낌
    const notes = [392, 523.25, 659.25, 987.77, 1318.51]
    notes.forEach((freq, i) => {
      const at = now + 0.42 + i * 0.075
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, at)
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.exponentialRampToValueAtTime(0.062, at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + (i === notes.length - 1 ? 1.1 : 0.55))
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(at)
      osc.stop(at + 1.2)
    })

    // 3) 반짝임: 아주 높은 짧은 빛가루
    for (let i = 0; i < 3; i++) {
      const at = now + 0.75 + i * 0.13
      const shimmer = ctx.createOscillator()
      const shimmerGain = ctx.createGain()
      shimmer.type = 'sine'
      shimmer.frequency.setValueAtTime(2093 + i * 220, at)
      shimmerGain.gain.setValueAtTime(0.0001, at)
      shimmerGain.gain.exponentialRampToValueAtTime(0.025, at + 0.02)
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.45)
      shimmer.connect(shimmerGain)
      shimmerGain.connect(ctx.destination)
      shimmer.start(at)
      shimmer.stop(at + 0.5)
    }
  }, [ensureAudio])

  const toggleMuted = () => {
    const next = !muted
    setMuted(next)
    mutedRef.current = next
    try {
      window.localStorage.setItem(SOUND_MUTE_KEY, next ? '1' : '0')
    } catch {
      /* 저장 실패는 무시 */
    }
    if (!next) {
      ensureAudio()
      playCardOpen()
    }
  }

  const requiredCount = tarotMode ? SPREAD_CARD_COUNT[tarotMode] : 0

  // 이번 리딩의 고민 주제 — 프리셋/입력으로 고른 주제가 우선, 없으면 카테고리에서 기본 주제를 받는다.
  const effectiveTopic: TarotConcernTopic =
    concernTopic ?? (tarotType ? DEFAULT_TOPIC_BY_TAROT_TYPE[tarotType] : undefined) ?? 'today'

  const cards = useMemo(() => [...tarotCards].sort(() => Math.random() - 0.5), [tarotType, tarotMode])

  const tarotCategoryButtons = useMemo(() => {
    const ids: TarotType[] = ['love', 'wealth', 'career', 'health']
    return ids.map((type) => ({
      type,
      label: t(`tarot.cat.${type}`),
    }))
  }, [t])

  const cardSelectHint =
    tarotMode === 'one'
      ? t('tarot.hintSelectOneCard')
      : tarotMode === 'five'
      ? t('tarot.hintSelectFiveOrdered')
      : t('tarot.hintSelectThreeOrdered')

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
    setAllOpen(false)
    requestTarotModeScroll()
  }

  // 기간(오늘/이번 달/올해) 변경 → 뽑기 방식 선택 단계로 돌아가 새 기간으로 뽑게 한다.
  const handlePeriodSelect = (period: TarotReadingPeriod) => {
    if (period === tarotPeriod) return
    setTarotPeriod(period)
    setTarotMode(null)
    setSelectedCards([])
    setAllOpen(false)
    setReveal(null)
    setShowResult(false)
    setTarotPayload(null)
    requestTarotModeScroll()
  }

  // 뽑기 방식 선택 → 카드 뽑기(카드 덱) 화면으로 이동
  const handleModeSelect = (mode: TarotSpreadType) => {
    setTarotMode(mode)
    setSelectedCards([])
    setAllOpen(false)
    setReveal(null)
    requestCardGridScroll()
  }

  const getPositionLabel = (index: number): string => {
    const keys = tarotMode ? SPREAD_POSITION_LABEL_KEYS[tarotMode] : ['tarot.card']
    return t(keys[index] || 'tarot.card')
  }

  const positionLabelsFor = (spread: TarotSpreadType): string[] =>
    SPREAD_POSITION_LABEL_KEYS[spread].map((key) => t(key))

  /** 리딩을 열어 결과 화면으로 넘어간다(포인트 차감은 이 시점). */
  const openReading = useCallback(async (cardsForReading: DrawnCard[]) => {
    if (!tarotType || !tarotMode || cardsForReading.length < requiredCount) return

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

    setLoading(true)
    const positionLabels = tarotMode === 'one' ? [] : positionLabelsFor(tarotMode)

    try {
      const payload = await loadTarotReading({
        profile: profileSeed,
        tarotKind: tarotType,
        cardIds: cardsForReading.map((c) => c.card.id),
        mode: tarotMode,
        period: tarotPeriod,
        language,
        userCode: userCode ?? null,
        positionLabels,
        orientations: cardsForReading.map((c) => c.reversed),
        topic: effectiveTopic,
      })

      setTarotPayload(payload)
      setShowResult(true)
      requestResultScroll()
      // Play 스토어 빌드: 결과가 열린 뒤 전면 광고를 한 번만 띄운다(세션당 1회).
      if (IS_PLAYSTORE) void showAdMobInterstitialOnce('tarot_result')
    } finally {
      setLoading(false)
    }
  }, [
    tarotType,
    tarotMode,
    tarotPeriod,
    requiredCount,
    skipPointCharge,
    hasEnoughPoints,
    deductPoints,
    ANALYSIS_COST,
    profileSeed,
    language,
    userCode,
    effectiveTopic,
    t,
    requestResultScroll,
  ])

  /** 카드가 슬롯에 안착한 뒤 처리: 마지막 장이면 리딩을 열거나 황금빛 하이라이트를 켠다. */
  const finishReveal = useCallback((drawn: DrawnCard) => {
    const next = [...selectedCards, drawn]
    setSelectedCards(next)
    setReveal(null)
    revealLockRef.current = false

    if (tarotMode && next.length === requiredCount) {
      setAllOpen(true)
      // 모든 카드가 열리면 황금빛 하이라이트를 잠깐 보여 준 뒤 종합 리딩이 열린다.
      const openTimer = window.setTimeout(() => {
        void openReading(next)
      }, tarotMode === 'one' ? 280 : 950)
      timersRef.current.push(openTimer)
    }
  }, [selectedCards, tarotMode, requiredCount, openReading])

  /** 카드 선택 → 중앙 확대 · 3D 뒤집기 · 슬롯 안착 연출 */
  const startReveal = (card: TarotCardItem, deckEl: HTMLElement) => {
    if (revealLockRef.current) return
    if (!tarotMode) return
    const already = selectedCards.find((c) => c.card.id === card.id)
    if (already) return
    if (selectedCards.length >= requiredCount) return

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    const slotIndex = selectedCards.length
    // 방향은 기간 키·카드·자리로 결정되는 고정 난수 — 같은 날 같은 카드는 같은 방향으로 나온다.
    const reversed =
      allowReversed && isReversedDraw(card.id, slotIndex, getOrientationPeriodKey(tarotPeriod))
    const rect = deckEl.getBoundingClientRect()
    const viewportH = typeof window !== 'undefined' ? window.innerHeight : 844
    const speed = reduceMotion ? 0.45 : 1

    revealLockRef.current = true
    ensureAudio()
    setReveal({
      cardId: card.id,
      slotIndex,
      phase: 'from-deck',
      reversed,
      from: {
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        w: rect.width,
      },
    })

    const push = (fn: () => void, ms: number) => {
      timersRef.current.push(window.setTimeout(fn, ms))
    }

    // 1) 덱에서 중앙으로 솟아오르기
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setReveal((prev) => (prev ? { ...prev, phase: 'center' } : prev))
      })
    })

    // 2) 3D Y축 뒤집기 + 효과음
    push(() => {
      setReveal((prev) => (prev ? { ...prev, phase: 'flip' } : prev))
      playCardOpen()
    }, 500 * speed)

    // 3) 결과 영역 슬롯으로 축소되어 안착
    push(() => {
      const target = slotRefs.current[slotIndex]?.getBoundingClientRect()
      setReveal((prev) => {
        if (!prev) return prev
        if (!target || target.width === 0) return { ...prev, phase: 'settle' }
        return {
          ...prev,
          phase: 'settle',
          to: {
            cx: target.left + target.width / 2,
            // 슬롯이 화면 밖으로 밀려 있으면 보이는 영역 안으로 목적지를 당긴다.
            cy: Math.min(Math.max(target.top + target.height / 2, 120), viewportH - 120),
            w: target.width,
          },
        }
      })
    }, 1750 * speed)

    // 4) 슬롯에 카드 두기
    push(() => finishReveal({ card, reversed }), 2450 * speed)
  }

  const handleCardClick = (card: TarotCardItem, deckEl: HTMLElement) => {
    startReveal(card, deckEl)
  }

  const handleReset = () => {
    setSelectedCards([])
    setShowResult(false)
    setTarotPayload(null)
    setAllOpen(false)
    setReveal(null)
  }

  /** 뽑은 카드를 지우고 덱으로 돌아간다(연출 도중에는 무시). */
  const handleRepick = () => {
    if (revealLockRef.current) return
    setSelectedCards([])
    setAllOpen(false)
  }

  // 리딩 결과 화면
  if (showResult && tarotPayload) {
    const reading = tarotPayload.reading
    const cardInterpretations = tarotPayload.cardInterpretations
    const spread: TarotSpreadDetail | undefined = tarotPayload.spread
    const isThree = tarotMode === 'three'
    const isFive = tarotMode === 'five'
    const isSpread = isThree || isFive
    const readingTopic = tarotPayload.topic ?? effectiveTopic
    const trimmedConcern = concernText.trim()

    return (
      <div ref={resultRef} data-tarot-result className="space-y-4 scroll-mt-4">
        <Button
          variant="ghost"
          onClick={handleReset}
          className="rounded-full border border-[#d4af37]/45 bg-[#0b1230]/90 px-3.5 font-semibold text-[#fde68a] hover:bg-[#16205a] hover:text-[#fff8dc]"
        >
          {`← ${t('button.back')}`}
        </Button>

        <div className="space-y-5 rounded-2xl p-5" style={GLASS_PANEL}>
          {/* 고민 배너 — 결과 화면 맨 위에 사용자의 고민 문구(또는 고른 주제)를 보여 준다 */}
          <div
            data-tarot-concern-banner
            data-tarot-topic={readingTopic}
            className="rounded-xl p-3"
            style={{
              background: 'linear-gradient(160deg, rgba(212,175,55,0.14) 0%, rgba(2,6,24,0.35) 100%)',
              border: '1px solid rgba(212,175,55,0.45)',
            }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold tracking-wide" style={{ color: GOLD_TEXT }}>
                <span aria-hidden>💭</span> {t('tarot.concern.label')}
              </span>
              <span
                data-tarot-concern-topic="1"
                className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                style={{
                  background: 'rgba(251,191,36,0.18)',
                  border: '1px solid rgba(251,191,36,0.6)',
                  color: '#ffe9a8',
                }}
              >
                {concernTopicLabel(readingTopic, t)}
              </span>
            </div>
            {trimmedConcern ? (
              <p
                data-tarot-concern-text="1"
                className="mt-1.5 break-words text-[13.5px] font-semibold leading-snug"
                style={{ color: '#fff8dc' }}
              >
                “{trimmedConcern}”
              </p>
            ) : null}
            {tarotPayload.topicAdvice ? (
              <p className="mt-1.5 text-[12px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.82)' }}>
                <span className="font-bold" style={{ color: GOLD_TEXT }}>
                  {t('tarot.concern.answerLabel')} ·{' '}
                </span>
                {tarotPayload.topicAdvice}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col items-center gap-2">
            {(() => {
              const tab = PERIOD_TAB_STYLE[tarotPeriod]
              return (
                <span
                  data-tarot-period-badge={tarotPeriod}
                  aria-label={t(`tarot.period.reading.${tarotPeriod}`)}
                  className="inline-flex items-center justify-center rounded-full px-3 py-1 text-[11.5px] font-extrabold tracking-wide"
                  style={{
                    background: `linear-gradient(180deg, ${tab.from} 0%, ${tab.from} 45%, ${tab.to} 100%)`,
                    border: `1px solid ${tab.rim}`,
                    color: tab.text,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 0 14px ${tab.glow}`,
                    textShadow: '0 1px 3px rgba(0,0,0,0.5)',
                  }}
                >
                  {t(`tarot.period.${tarotPeriod}`)}
                </span>
              )
            })()}
            <h3 className="lux-gold-text text-center text-xl font-extrabold">
              {t('tarot.yourReading')}
            </h3>
          </div>

          <div
            className={`grid gap-3 ${
              isThree
                ? 'grid-cols-3'
                : isFive
                ? 'grid-cols-6 gap-2'
                : 'mx-auto max-w-[140px] grid-cols-1'
            }`}
          >
            {selectedCards.map((drawn, index) => {
              const card = drawn.card
              const reversed = drawn.reversed
              const cellSpan = isFive
                ? `col-span-2 ${index === 3 ? 'col-start-2' : index === 4 ? 'col-start-4' : ''}`
                : ''
              return (
                <div
                  key={`${card.id}-${index}`}
                  data-tarot-result-card={index}
                  data-tarot-orientation={reversed ? 'reversed' : 'upright'}
                  className={`rounded-xl p-2.5 text-center ${cellSpan}`}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: reversed
                      ? '1px solid rgba(248,113,113,0.55)'
                      : '1px solid rgba(212,175,55,0.28)',
                  }}
                >
                  <div
                    className="relative mx-auto mb-2 overflow-hidden rounded-lg"
                    style={{
                      width: isFive ? 54 : isThree ? 56 : 84,
                      height: isFive ? 81 : isThree ? 84 : 126,
                      boxShadow: reversed
                        ? '0 4px 16px rgba(2,6,24,0.6), 0 0 0 1.5px rgba(248,113,113,0.7)'
                        : '0 4px 16px rgba(2,6,24,0.6), 0 0 0 1px rgba(212,175,55,0.45)',
                    }}
                  >
                    <Image
                      src={getCardImagePath(card.id)}
                      alt={getCardName(card.id, language)}
                      fill
                      className="object-cover"
                      sizes={isFive ? '54px' : isThree ? '56px' : '84px'}
                      style={reversed ? { transform: 'rotate(180deg)' } : undefined}
                    />
                  </div>
                  <p className="mb-0.5 break-words text-[10.5px] font-bold leading-tight" style={{ color: GOLD_TEXT }}>
                    {getPositionLabel(index)}
                  </p>
                  <p className="break-words text-[10.5px] font-medium leading-tight" style={{ color: 'rgba(255,255,255,0.9)' }}>
                    {getCardName(card.id, language)}
                  </p>
                  {reversed && (
                    <span
                      data-tarot-reversed-badge
                      className="mt-1 inline-block rounded-full px-1.5 py-0.5 text-[8.5px] font-extrabold leading-none"
                      style={{
                        background: 'rgba(248,113,113,0.2)',
                        border: '1px solid rgba(248,113,113,0.75)',
                        color: '#fecaca',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      ↻ {t('tarot.reversed.badge')}
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          {isSpread && spread ? (
            <>
              {/* 종합 리딩 — 세 장이 모두 열린 뒤 황금빛으로 강조 */}
              <div
                className="space-y-3 rounded-xl p-4"
                style={{
                  background: 'linear-gradient(160deg, rgba(212,175,55,0.20) 0%, rgba(212,175,55,0.06) 100%)',
                  border: '1px solid rgba(251,191,36,0.6)',
                  boxShadow: '0 0 22px rgba(212,175,55,0.22), inset 0 1px 0 rgba(255,255,255,0.14)',
                }}
              >
                <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide" style={{ color: GOLD_TEXT }}>
                  <span aria-hidden>👑</span>
                  {t('tarot.deep.synthesis')}
                </p>
                <p className="text-[13.5px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.92)' }}>
                  {spread.core}
                </p>
                <div className="rounded-lg p-2.5" style={{ background: 'rgba(2,6,24,0.35)' }}>
                  <p className="mb-1 text-[10px] font-bold tracking-wide" style={{ color: GOLD_TEXT }}>
                    {t('tarot.deep.flow')}
                  </p>
                  <p className="text-[12.5px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.82)' }}>
                    {spread.flow}
                  </p>
                </div>
              </div>

              <DeepRow icon="🧭" label={t('tarot.deep.advice')} text={spread.advice} />
              <DeepRow icon="⚠️" label={t('tarot.deep.caution')} text={spread.caution} tone="warn" />
              <KeywordChips keywords={spread.keywords} label={t(`tarot.deep.keywords.${tarotPeriod}`)} />

              {/* 카드별 해석 + 카드별 심층 한 줄 */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold" style={{ color: GOLD_TEXT }}>
                  {t('tarot.deep.cardByCard')}
                </h4>
                {cardInterpretations.map((interp, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl p-4"
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      borderLeft: '3px solid rgba(212,175,55,0.7)',
                    }}
                  >
                    <h5 className="mb-1 flex flex-wrap items-center gap-1.5 text-sm font-bold" style={{ color: GOLD_TEXT }}>
                      <span>{interp.position}</span>
                      <span className="text-[11px] font-medium" style={{ color: 'rgba(255,255,255,0.6)' }}>
                        · {getCardName(interp.cardId ?? selectedCards[idx]?.card.id ?? 0, language)}
                      </span>
                      {interp.reversed && (
                        <span
                          data-tarot-interp-reversed
                          className="rounded-full px-2 py-0.5 text-[10px] font-extrabold leading-none"
                          style={{
                            background: 'rgba(248,113,113,0.2)',
                            border: '1px solid rgba(248,113,113,0.75)',
                            color: '#fecaca',
                          }}
                        >
                          ↻ {t('tarot.reversed.fullBadge')}
                        </span>
                      )}
                    </h5>
                    {/* 정방향은 카테고리 메시지 → 카드 핵심 순서. 역방향은 일반 카테고리 문단이
                        그림자 의미와 어긋날 수 있으므로 역방향 핵심 문장을 바로 보여 준다. */}
                    {!interp.reversed && (
                      <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.88)' }}>
                        {interp.message}
                      </p>
                    )}
                    {interp.detail?.core && (
                      <p
                        className={
                          interp.reversed
                            ? 'text-sm leading-relaxed'
                            : 'mt-2 border-t pt-2 text-[12.5px] leading-relaxed'
                        }
                        style={{
                          borderColor: 'rgba(212,175,55,0.22)',
                          color: interp.reversed ? 'rgba(254,226,226,0.92)' : 'rgba(255,255,255,0.78)',
                        }}
                      >
                        {interp.detail.core}
                      </p>
                    )}
                    {interp.detail?.keywords?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {interp.detail.keywords.map((keyword) => (
                          <span
                            key={keyword}
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              background: 'rgba(212,175,55,0.14)',
                              border: '1px solid rgba(212,175,55,0.35)',
                              color: '#ffe9a8',
                            }}
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              {/* 한 장 뽑기: 카드의 메시지 + 심층 리딩.
                  역방향 카드는 일반 카테고리 문단이 그림자 의미와 어긋날 수 있어 심층 리딩만 보여 준다. */}
              {!selectedCards[0]?.reversed && (
                <div
                  className="rounded-xl p-4"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    borderLeft: '3px solid rgba(212,175,55,0.7)',
                  }}
                >
                  <h4 className="mb-1 flex items-center gap-1.5 text-sm font-bold" style={{ color: GOLD_TEXT }}>
                    <span aria-hidden>🔮</span>
                    {t('tarot.deep.whisper')}
                  </h4>
                  <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.88)' }}>
                    {reading.message}
                  </p>
                </div>
              )}
              <DeepDetailBlock detail={tarotPayload.overall} period={tarotPeriod} />
            </>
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

  // 연출용 카드의 화면상 위치/크기 계산
  const revealCardStyle: CSSProperties | undefined = reveal
    ? (() => {
        const vw = typeof window !== 'undefined' ? window.innerWidth : 390
        const vh = typeof window !== 'undefined' ? window.innerHeight : 844
        const anchor = reveal.phase === 'from-deck' ? reveal.from : reveal.to ?? { cx: vw / 2, cy: vh / 2, w: REVEAL_CARD_W * 2 }
        const centerOffsetY = reveal.phase === 'center' || reveal.phase === 'flip' ? -28 : 0
        const dx = reveal.phase === 'from-deck' ? reveal.from.cx - vw / 2 : anchor.cx - vw / 2
        const dy = reveal.phase === 'from-deck' ? reveal.from.cy - vh / 2 : anchor.cy - vh / 2 + centerOffsetY
        const scale =
          reveal.phase === 'from-deck'
            ? reveal.from.w / REVEAL_CARD_W
            : reveal.phase === 'center' || reveal.phase === 'flip'
            ? 2.02
            : (reveal.to?.w ?? REVEAL_CARD_W) / REVEAL_CARD_W
        return {
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
          transition:
            reveal.phase === 'from-deck'
              ? 'none'
              : reveal.phase === 'center' || reveal.phase === 'flip'
              ? 'transform 470ms cubic-bezier(0.22, 0.9, 0.24, 1)'
              : 'transform 640ms cubic-bezier(0.34, 0.06, 0.2, 1), opacity 380ms ease',
        }
      })()
    : undefined

  const revealCard = reveal ? tarotCards.find((c) => c.id === reveal.cardId) : null
  const isFlipped = reveal?.phase === 'flip' || reveal?.phase === 'settle'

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
              data-tarot-type={type}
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

      {/* 고민 입력 + 기간 + 스프레드 선택 (카테고리 선택 후에만 표시) */}
      {tarotType && !tarotMode && (
        <div ref={tarotModeRef} className="scroll-mt-4 rounded-2xl p-3 pt-3" style={GLASS_PANEL}>
          {/* 고민 한 줄 입력 + 주제 프리셋 칩 4개 */}
          <div
            data-tarot-concern
            className="mb-3 rounded-xl p-3"
            style={{
              background: 'rgba(2,6,24,0.35)',
              border: '1px solid rgba(212,175,55,0.35)',
            }}
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="tarot-concern-input"
                className="text-[12px] font-bold tracking-wide"
                style={{ color: GOLD_TEXT }}
              >
                <span aria-hidden>💭</span> {t('tarot.concern.title')}
              </label>
              <span className="flex items-center gap-2">
                <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  {concernText.length}/{CONCERN_MAX_LENGTH}
                </span>
                {concernText ? (
                  <button
                    type="button"
                    data-tarot-concern-clear
                    onClick={() => {
                      setConcernText('')
                      setConcernTopic(null)
                    }}
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors"
                    style={{
                      background: 'rgba(255,255,255,0.07)',
                      border: '1px solid rgba(212,175,55,0.35)',
                      color: '#e9d9a3',
                    }}
                  >
                    {t('tarot.concern.clear')}
                  </button>
                ) : null}
              </span>
            </div>
            <input
              id="tarot-concern-input"
              data-tarot-concern-input
              type="text"
              inputMode="text"
              autoComplete="off"
              value={concernText}
              maxLength={CONCERN_MAX_LENGTH}
              placeholder={t('tarot.concern.placeholder')}
              onChange={(event) => {
                const next = sanitizeConcernText(event.target.value)
                setConcernText(next)
                if (!next.trim()) setConcernTopic(null)
              }}
              className="w-full rounded-lg px-3 py-2 text-[13px] outline-none placeholder:text-[#b9ad8d]"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(212,175,55,0.4)',
                color: '#fff8dc',
              }}
            />
            <div className="mt-2 grid grid-cols-2 gap-2">
              {CONCERN_PRESETS.map((preset) => {
                const isActive = concernTopic === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-tarot-concern-preset={preset.id}
                    aria-pressed={isActive}
                    onClick={() => {
                      setConcernTopic(preset.id)
                      setConcernText(t(preset.textKey))
                    }}
                    className="rounded-full px-2.5 py-1.5 text-center text-[11px] font-semibold leading-tight transition-all duration-150 active:scale-[0.97]"
                    style={{
                      background: isActive ? 'rgba(251,191,36,0.22)' : 'rgba(255,255,255,0.06)',
                      border: isActive
                        ? '1px solid rgba(251,191,36,0.9)'
                        : '1px solid rgba(212,175,55,0.4)',
                      color: isActive ? '#fff3c4' : '#e9d9a3',
                      boxShadow: isActive ? '0 0 12px rgba(251,191,36,0.25)' : 'none',
                    }}
                  >
                    {t(preset.chipKey)}
                  </button>
                )
              })}
            </div>
          </div>

          <div
            role="tablist"
            aria-label={t('tarot.period.selectorLabel')}
            className="grid grid-cols-3 gap-2"
          >
            {PERIOD_TAB_ORDER.map((period) => {
              const tab = PERIOD_TAB_STYLE[period]
              const isActive = tarotPeriod === period
              return (
                <button
                  key={period}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-tarot-period={period}
                  onClick={() => handlePeriodSelect(period)}
                  className="relative flex items-center justify-center overflow-hidden rounded-[10px] px-1 transition-all duration-200 active:scale-[0.98]"
                  style={{
                    height: 50,
                    background: `linear-gradient(180deg, ${tab.from} 0%, ${tab.from} 45%, ${tab.to} 100%)`,
                    border: isActive ? `1.5px solid ${tab.rim}` : `1px solid ${tab.rim.replace('0.95', '0.45')}`,
                    boxShadow: isActive
                      ? `0 0 0 1px ${tab.rim.replace('0.95', '0.35')}, 0 6px 18px rgba(2,6,24,0.55), 0 0 18px ${tab.glow}, inset 0 1px 0 rgba(255,255,255,0.4)`
                      : '0 4px 12px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
                    opacity: isActive ? 1 : 0.89,
                    filter: isActive ? 'saturate(1.08) brightness(1.04)' : 'saturate(1) brightness(0.96)',
                    transform: isActive ? 'scale(1.03)' : 'scale(1)',
                  }}
                >
                  {/* 위쪽 유리 반사광 */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0"
                    style={{
                      height: '45%',
                      background:
                        'linear-gradient(180deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.06) 60%, rgba(255,255,255,0) 100%)',
                    }}
                  />
                  <span
                    className="relative z-10 whitespace-nowrap font-extrabold leading-none tracking-tight"
                    style={{
                      fontSize: PERIOD_TAB_FONT[language] ?? 15,
                      color: tab.text,
                      textShadow: '0 1px 3px rgba(0,0,0,0.6)',
                    }}
                  >
                    {t(`tarot.period.${period}`)}
                  </span>
                </button>
              )
            })}
          </div>

          {/* 스프레드(배열법) 선택 3종 — 원카드 · 쓰리카드 · 파이브카드 */}
          <div className="mt-3">
            <p className="mb-1.5 text-[11px] font-bold tracking-wide" style={{ color: GOLD_TEXT }}>
              {t('tarot.spread.sectionLabel')}
            </p>
            <div className="grid grid-cols-1 gap-2">
              {SPREAD_ORDER.map((spread) => {
                const meta = SPREAD_META[spread]
                const stars = spread === 'one' ? '✦' : spread === 'three' ? '✦✦✦' : '✦✦✦✦✦'
                return (
                  <button
                    key={spread}
                    type="button"
                    data-tarot-mode={spread}
                    data-tarot-spread={spread}
                    onClick={() => handleModeSelect(spread)}
                    className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-left transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
                    style={modeButtonStyle}
                  >
                    <span
                      aria-hidden
                      className="shrink-0 text-[10px] leading-none tracking-tight"
                      style={{ color: '#f7d774' }}
                    >
                      {stars}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-bold leading-tight">
                        {t(meta.nameKey)}
                      </span>
                      <span
                        className="mt-0.5 block text-[10.5px] leading-snug"
                        style={{ color: 'rgba(233,217,163,0.85)' }}
                      >
                        {t(meta.descKey)}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="shrink-0 text-[16px] leading-none"
                      style={{ color: '#f6d365' }}
                    >
                      ›
                    </span>
                  </button>
                )
              })}
            </div>

            {/* 정방향/역방향 옵션 토글 — 기본 ON */}
            <div
              className="mt-3 flex items-center justify-between gap-3 rounded-xl px-3 py-2.5"
              style={{
                background: 'rgba(2,6,24,0.3)',
                border: '1px solid rgba(212,175,55,0.3)',
              }}
            >
              <div className="min-w-0">
                <p className="text-[12px] font-bold leading-tight" style={{ color: '#fff8dc' }}>
                  <span aria-hidden>🔄</span> {t('tarot.reversed.toggle')}
                </p>
                <p
                  className="mt-0.5 text-[10.5px] leading-snug"
                  style={{ color: 'rgba(233,217,163,0.8)' }}
                >
                  {t('tarot.reversed.toggleDesc')}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={allowReversed}
                aria-label={t('tarot.reversed.toggle')}
                data-tarot-reversed-toggle
                onClick={() => setAllowReversed((value) => !value)}
                className="relative shrink-0 rounded-full transition-all duration-200"
                style={{
                  width: 44,
                  height: 26,
                  background: allowReversed
                    ? 'linear-gradient(135deg, #f7d774 0%, #d4af37 100%)'
                    : 'rgba(255,255,255,0.14)',
                  border: allowReversed
                    ? '1px solid rgba(255,255,255,0.5)'
                    : '1px solid rgba(212,175,55,0.35)',
                  boxShadow: allowReversed ? '0 0 14px rgba(212,175,55,0.4)' : 'none',
                }}
              >
                <span
                  aria-hidden
                  className="absolute top-1/2 block -translate-y-1/2 rounded-full transition-all duration-200"
                  style={{
                    width: 20,
                    height: 20,
                    left: allowReversed ? 21 : 3,
                    background: allowReversed ? '#241705' : '#cfc6b0',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
                  }}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 카드 선택 영역 (모드 선택 후에만 표시) */}
      {tarotMode && (
        <>
          {/* 당신의 리딩 슬롯 — 카드가 중앙에서 열린 뒤 이 자리로 안착한다 */}
          <div
            className="relative overflow-hidden rounded-2xl p-4"
            style={
              allOpen
                ? {
                    ...GLASS_PANEL,
                    border: '1.5px solid rgba(251,191,36,0.9)',
                    animation: 'tarotGoldPulse 1.9s ease-in-out infinite',
                  }
                : GLASS_PANEL
            }
          >
            {allOpen && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(105deg, transparent 22%, rgba(255,248,220,0.20) 50%, transparent 78%)',
                  animation: 'luxShimmer 2.4s ease-in-out infinite',
                }}
              />
            )}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold" style={{ color: GOLD_TEXT }}>
                  {t('tarot.deep.spreadTitle')}
                </p>
                {(() => {
                  const tab = PERIOD_TAB_STYLE[tarotPeriod]
                  return (
                    <span
                      data-tarot-period-chip={tarotPeriod}
                      className="rounded-full px-2 py-0.5 text-[10.5px] font-bold leading-tight"
                      style={{
                        background: `linear-gradient(180deg, ${tab.from} 0%, ${tab.from} 45%, ${tab.to} 100%)`,
                        border: `1px solid ${tab.rim}`,
                        color: tab.text,
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25)',
                      }}
                    >
                      {t(`tarot.period.${tarotPeriod}`)}
                    </span>
                  )
                })()}
              </div>
              <div className="flex items-center gap-2">
                {selectedCards.length > 0 && !reveal && (
                  <button
                    onClick={handleRepick}
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      background: 'rgba(255,255,255,0.07)',
                      border: '1px solid rgba(212,175,55,0.35)',
                      color: '#e9d9a3',
                    }}
                  >
                    {t('tarot.deep.repick')}
                  </button>
                )}
                <button
                  onClick={toggleMuted}
                  aria-pressed={muted}
                  aria-label={muted ? t('tarot.sound.on') : t('tarot.sound.off')}
                  title={muted ? t('tarot.sound.on') : t('tarot.sound.off')}
                  className="flex h-7 w-7 items-center justify-center rounded-full transition-colors"
                  style={{
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(212,175,55,0.35)',
                    color: '#e9d9a3',
                  }}
                >
                  {muted ? <VolumeX size={14} strokeWidth={2.2} /> : <Volume2 size={14} strokeWidth={2.2} />}
                </button>
              </div>
            </div>

            <div
              className={
                requiredCount === 1
                  ? 'flex justify-center'
                  : requiredCount === 3
                  ? 'grid grid-cols-3 gap-2'
                  : 'grid grid-cols-6 gap-2'
              }
            >
              {Array.from({ length: requiredCount }).map((_, index) => {
                const drawn = selectedCards[index]
                const card = drawn?.card
                const reversed = drawn?.reversed ?? false
                const isLanding = reveal?.slotIndex === index && reveal.phase === 'settle'
                const isFiveSlot = requiredCount === 5
                const slotStyle: CSSProperties = {
                  background: card ? 'rgba(255,255,255,0.05)' : 'rgba(2,6,24,0.28)',
                  border: card
                    ? reversed
                      ? '1px solid rgba(248,113,113,0.75)'
                      : '1px solid rgba(251,191,36,0.75)'
                    : isLanding
                    ? '1.5px solid rgba(251,191,36,0.9)'
                    : '1.5px dashed rgba(212,175,55,0.42)',
                  boxShadow: card
                    ? allOpen
                      ? reversed
                        ? '0 0 20px rgba(248,113,113,0.45), inset 0 1px 0 rgba(255,255,255,0.2)'
                        : '0 0 22px rgba(251,191,36,0.6), inset 0 1px 0 rgba(255,255,255,0.2)'
                      : '0 0 16px rgba(212,175,55,0.28), inset 0 1px 0 rgba(255,255,255,0.12)'
                    : isLanding
                    ? '0 0 18px rgba(251,191,36,0.45)'
                    : 'none',
                  opacity: isLanding ? 0.7 : 1,
                }

                // 한 장 뽑기: 슬롯이 글자 폭만큼 줄어들지 않도록 타로 카드 비율(2:3)의
                // 카드 슬롯을 고정 폭으로 세우고, 이름표는 슬롯 아래에 둔다.
                if (requiredCount === 1) {
                  return (
                    <div key={index} className="flex w-[118px] flex-col items-center gap-2 sm:w-[132px]">
                      <div
                        ref={(el) => { slotRefs.current[index] = el }}
                        data-tarot-slot={index}
                        data-tarot-slot-reversed={reversed ? '1' : '0'}
                        className="relative flex aspect-[2/3] w-full items-center justify-center overflow-hidden rounded-xl"
                        style={slotStyle}
                      >
                        {card ? (
                          <Image
                            src={getCardImagePath(card.id)}
                            alt={getCardName(card.id, language)}
                            fill
                            className="object-cover"
                            sizes="132px"
                            style={reversed ? { transform: 'rotate(180deg)' } : undefined}
                          />
                        ) : (
                          <span className="text-xl" style={{ color: 'rgba(212,175,55,0.55)' }}>✦</span>
                        )}
                      </div>
                      <div className="text-center">
                        <p className="text-[11px] font-bold" style={{ color: GOLD_TEXT }}>
                          {getPositionLabel(index)}
                        </p>
                        {card && (
                          <p className="mt-0.5 text-[10.5px] leading-tight" style={{ color: 'rgba(255,255,255,0.82)' }}>
                            {getCardName(card.id, language)}
                          </p>
                        )}
                        {reversed && (
                          <span
                            data-tarot-slot-badge
                            className="mt-1 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-extrabold leading-none"
                            style={{
                              background: 'rgba(248,113,113,0.2)',
                              border: '1px solid rgba(248,113,113,0.75)',
                              color: '#fecaca',
                            }}
                          >
                            ↻ {t('tarot.reversed.badge')}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                }

                return (
                  <div
                    key={index}
                    ref={(el) => { slotRefs.current[index] = el }}
                    data-tarot-slot={index}
                    data-tarot-slot-reversed={reversed ? '1' : '0'}
                    className={`relative flex flex-col items-center justify-center rounded-xl px-0.5 ${
                      isFiveSlot
                        ? `min-h-[124px] py-2 col-span-2 ${
                            index === 3 ? 'col-start-2' : index === 4 ? 'col-start-4' : ''
                          }`
                        : 'h-[118px]'
                    }`}
                    style={slotStyle}
                  >
                    {card ? (
                      <>
                        <div
                          className="relative overflow-hidden rounded-lg"
                          style={{
                            width: isFiveSlot ? 42 : 54,
                            height: isFiveSlot ? 63 : 81,
                            boxShadow: reversed
                              ? '0 4px 14px rgba(2,6,24,0.6), 0 0 0 1.5px rgba(248,113,113,0.7)'
                              : '0 4px 14px rgba(2,6,24,0.6), 0 0 0 1px rgba(212,175,55,0.55)',
                          }}
                        >
                          <Image
                            src={getCardImagePath(card.id)}
                            alt={getCardName(card.id, language)}
                            fill
                            className="object-cover"
                            sizes={isFiveSlot ? '42px' : '54px'}
                            style={reversed ? { transform: 'rotate(180deg)' } : undefined}
                          />
                        </div>
                        <p
                          className={`mt-1 text-center font-bold leading-tight ${
                            isFiveSlot ? 'text-[9.5px]' : 'text-[10px]'
                          }`}
                          style={{ color: GOLD_TEXT }}
                        >
                          {getPositionLabel(index)}
                        </p>
                        <p
                          className="text-center text-[9px] leading-tight"
                          style={{ color: 'rgba(255,255,255,0.72)' }}
                        >
                          {getCardName(card.id, language)}
                        </p>
                        {reversed && (
                          <span
                            data-tarot-slot-badge
                            className="mt-1 inline-block rounded-full px-1.5 py-0.5 text-[8.5px] font-extrabold leading-none"
                            style={{
                              background: 'rgba(248,113,113,0.2)',
                              border: '1px solid rgba(248,113,113,0.75)',
                              color: '#fecaca',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            ↻ {t('tarot.reversed.badge')}
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        <span className="text-lg" style={{ color: 'rgba(212,175,55,0.55)' }}>✦</span>
                        <p
                          className="mt-1 px-0.5 text-center text-[10px] font-bold leading-tight"
                          style={{ color: 'rgba(233,217,163,0.75)' }}
                        >
                          {getPositionLabel(index)}
                        </p>
                      </>
                    )}
                  </div>
                )
              })}
            </div>

            {allOpen && (
              <p
                className="mt-2 text-center text-[11px] font-semibold"
                style={{ color: '#ffe9a8', textShadow: '0 0 10px rgba(251,191,36,0.65)' }}
              >
                ✨{' '}
                {tarotMode === 'three'
                  ? t('tarot.deep.allOpen')
                  : tarotMode === 'five'
                  ? t('tarot.deep.allOpenAny')
                  : t('tarot.deep.spreadTitle')}{' '}
                ✨
              </p>
            )}
          </div>

          <div
            ref={cardGridRef}
            className="scroll-mt-4 rounded-2xl p-4"
            style={GLASS_PANEL}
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

            {/* 카드 덱 */}
            <div
              className="lux-scroll select-none overflow-x-auto pb-3"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              <div className="flex px-4 py-5" style={{ gap: 0 }}>
                {cards.map((card, idx) => {
                  const selectedEntry = selectedCards.find((c) => c.card.id === card.id)
                  const isSelected = !!selectedEntry
                  const selIdx = selectedCards.findIndex((c) => c.card.id === card.id)
                  const isDisabled = selectedCards.length >= requiredCount && !isSelected

                  return (
                    <button
                      key={card.id}
                      data-tarot-card={card.id}
                      onClick={(event) => handleCardClick(card, event.currentTarget)}
                      disabled={isDisabled || !!reveal}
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
                          style={
                            isSelected && selectedEntry?.reversed
                              ? { transform: 'rotate(180deg)' }
                              : undefined
                          }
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

          {/* 하단 버튼 — 포인트가 모자라 리딩이 열리지 않았을 때 다시 시도하는 자리 */}
          {selectedCards.length === requiredCount ? (
            <div className="flex gap-3 scroll-mb-28 scroll-mt-4">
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
                onClick={() => void openReading(selectedCards)}
                disabled={loading}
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

      {/* 중앙 확대 · 3D 뒤집기 연출 */}
      {portalReady && reveal && revealCard && createPortal((
        <div
          data-tarot-reveal={reveal.phase}
          data-tarot-reveal-reversed={reveal.reversed ? '1' : '0'}
          className="fixed inset-0 z-[80] flex items-center justify-center"
          style={{ pointerEvents: 'none' }}
          aria-hidden
        >
          {/* 배경 어둡게 */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse at 50% 45%, rgba(4,8,28,0.82) 0%, rgba(2,4,16,0.94) 70%)',
              backdropFilter: 'blur(3px)',
              opacity: reveal.phase === 'settle' ? 0.55 : 1,
              transition: 'opacity 620ms ease',
            }}
          />

          {/* 금빛 후광 */}
          <div
            className="pointer-events-none absolute"
            style={{
              width: 320,
              height: 320,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(251,191,36,0.42) 0%, rgba(212,175,55,0.20) 38%, rgba(212,175,55,0.05) 62%, transparent 72%)',
              opacity: isFlipped ? 0.95 : 0.35,
              transform: `scale(${isFlipped ? 1.06 : 0.72})`,
              transition: 'opacity 700ms ease, transform 900ms cubic-bezier(0.22,0.9,0.24,1)',
            }}
          />

          {/* 스파크 입자 */}
          {(reveal.phase === 'flip' || reveal.phase === 'settle') && (
            <div className="pointer-events-none absolute" style={{ width: 0, height: 0 }}>
              {Array.from({ length: 16 }).map((_, i) => (
                <span
                  key={i}
                  className="tarot-spark"
                  style={{
                    ['--a' as string]: `${i * 22.5}deg`,
                    ['--d' as string]: `${96 + (i % 4) * 26}px`,
                    animationDelay: `${(i % 5) * 60}ms`,
                    background: i % 3 === 0 ? '#fff8dc' : i % 3 === 1 ? '#fbbf24' : '#f7e7a8',
                    width: i % 4 === 0 ? 5 : 3,
                    height: i % 4 === 0 ? 5 : 3,
                  }}
                />
              ))}
            </div>
          )}

          {/* 카드 본체 — 덱 위치에서 중앙으로, 뒤집힌 뒤 슬롯으로 이동 */}
          <div
            ref={overlayCardRef}
            className="absolute"
            style={{
              width: REVEAL_CARD_W,
              height: REVEAL_CARD_H,
              marginLeft: -REVEAL_CARD_W / 2,
              marginTop: -REVEAL_CARD_H / 2,
              left: '50%',
              top: '50%',
              willChange: 'transform',
              opacity: reveal.phase === 'settle' ? 0.98 : 1,
              ...revealCardStyle,
            }}
          >
            {/* perspective는 회전 요소의 부모에 둬야 실제 3D 뒤집기로 보인다.
                (filter/drop-shadow를 회전 요소에 주면 3D가 평면으로 눌려 앞면이 드러나지 않는다.) */}
            <div className="h-full w-full" style={{ perspective: '900px' }}>
              <div
                className="relative h-full w-full"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `rotateY(${isFlipped ? 180 : 0}deg)`,
                  transition: 'transform 860ms cubic-bezier(0.3, 0.02, 0.2, 1)',
                }}
              >
              {/* 뒷면 */}
              <div
                className="absolute inset-0 overflow-hidden rounded-xl"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  boxShadow: '0 0 0 1.5px rgba(212,175,55,0.75), 0 0 22px rgba(212,175,55,0.35)',
                }}
              >
                <Image src="/tarot/card-back.jpg" alt="Card back" fill className="object-cover" sizes="220px" priority />
              </div>
              {/* 앞면 */}
              <div
                className="absolute inset-0 overflow-hidden rounded-xl"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  boxShadow: reveal.reversed
                    ? '0 0 0 1.5px rgba(248,113,113,0.9), 0 0 26px rgba(248,113,113,0.45)'
                    : '0 0 0 1.5px rgba(251,191,36,0.9), 0 0 26px rgba(251,191,36,0.45)',
                }}
              >
                <Image
                  src={getCardImagePath(reveal.cardId)}
                  alt={getCardName(reveal.cardId, language)}
                  fill
                  className="object-cover"
                  sizes="220px"
                  priority
                  style={reveal.reversed ? { transform: 'rotate(180deg)' } : undefined}
                />
              </div>
              </div>
            </div>
          </div>

          {/* 열린 카드 이름 — 뒤집힌 뒤 금빛 글씨로 떠오른다 */}
          <p
            className="lux-gold-text pointer-events-none absolute text-base font-extrabold"
            style={{
              bottom: reveal.reversed ? '24.5%' : '22%',
              opacity: isFlipped ? 1 : 0,
              transform: isFlipped ? 'translateY(0)' : 'translateY(10px)',
              transition: 'opacity 420ms ease 180ms, transform 420ms ease 180ms',
            }}
          >
            {getCardName(reveal.cardId, language)}
          </p>

          {/* 역방향 배지 — 카드가 거꾸로 열렸을 때 이름 아래에 함께 떠오른다 */}
          {reveal.reversed && (
            <p
              data-tarot-reveal-badge
              className="pointer-events-none absolute rounded-full px-2.5 py-1 text-[11.5px] font-extrabold leading-none"
              style={{
                bottom: '18.5%',
                background: 'rgba(248,113,113,0.22)',
                border: '1px solid rgba(248,113,113,0.8)',
                color: '#fecaca',
                opacity: isFlipped ? 1 : 0,
                transform: isFlipped ? 'translateY(0)' : 'translateY(10px)',
                transition: 'opacity 420ms ease 260ms, transform 420ms ease 260ms',
                textShadow: '0 1px 4px rgba(0,0,0,0.6)',
              }}
            >
              ↻ {t('tarot.reversed.fullBadge')}
            </p>
          )}
        </div>
      ), document.body)}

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
