"use client"

/**
 * 이번 주 행운번호 — 방송 스튜디오 스타일
 *
 * 재미로 즐기는 행운 번호 추천 UI입니다. 실제 당첨을 보장하지 않으며,
 * 화면 하단에 항상 안내 문구를 노출합니다(광고·스토어 정책 안전).
 * 지원 형식: 한국 로또 6/45, 연금복권 720+, 미국 파워볼, 미국 메가밀리언스.
 *
 * 연출: 황금 왕관·월계관 헤더 → 딥 퍼플 스포트라이트 무대의 황금 유리 드럼 →
 * 공이 하나씩 튀어나와 황금 파동과 함께 결과 트레이에 안착 → 마지막에 "행운을 빕니다!".
 * 효과음은 Web Audio로 합성하고, 번호는 앱 언어별 내장 아나운서 클립(public/audio/lotto)으로 읽어 줍니다.
 * (클립을 못 받은 기기에서만 Web Speech API로 폴백)
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  Dices,
  History as HistoryIcon,
  Loader2,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react"
import { LuckyLottoMachine } from "@/components/lucky-lotto-machine"
import type { EjectedBall } from "@/components/lucky-lotto-machine"
import { BALL_PALETTES, LottoBall, koreaBallPalette } from "@/components/lucky-ball"
import type { BallPalette } from "@/components/lucky-ball"
import { LuckyResultTray } from "@/components/lucky-result-tray"
import type { TraySlot } from "@/components/lucky-result-tray"
import { GoldCrown, LaurelBranch, RibbonBanner } from "@/components/lucky-ornaments"
import { getLuckyComments } from "@/lib/i18n/lucky-i18n"
import {
  LUCKY_HISTORY_LIMIT,
  appendLuckyHistory,
  clearLuckyHistory,
  formatLuckyHistoryStamp,
  readLuckyHistory,
  removeLuckyHistoryEntry,
} from "@/lib/lottery-history"
import type {
  LuckyGameKind,
  LuckyHistoryEntry,
  LuckyHistoryGame,
} from "@/lib/lottery-history"
import { getKstDateString } from "@/lib/kst-date"
import { createLottoSoundEngine } from "@/lib/lotto-audio"
import type { LottoSoundEngine } from "@/lib/lotto-audio"
import { createLottoVoice } from "@/lib/lotto-speech"
import type { LottoVoice } from "@/lib/lotto-speech"
import { useLanguage } from "@/lib/language-context"
import { useResultScroll } from "@/hooks/use-result-scroll"
import type { UserProfile } from "@/lib/types"

type LottoKind = LuckyGameKind

interface LuckyGame extends LuckyHistoryGame {
  id: number
}

interface RevealSlot {
  key: string
  text: string
  label?: string
  kind: 'ball' | 'group'
  palette: BallPalette
}

const KINDS: LottoKind[] = ['lotto645', 'pension720', 'powerball', 'megamillions']

/** 기대 연출을 넣을 기본 단계 수(연금복권/로또 6개의 본번호 + 보너스) — 실제 단계 수는 buildSlots 결과를 따릅니다. */
const REVEAL_STEPS = 7
/** 유리볼 머신에서 공이 섞이는 시간 */
const SHAKE_MS = 800
/** START → STOP 사이, 드럼이 도는 동안 반복 재생할 섞임 소리 길이(ms) */
const MIX_SPIN_MS = 2000
const SOUND_STORAGE_KEY = 'destiny-lotto-sound'

/** 복권 종류별 테마 — 어두운 스튜디오 위에서 각 복권의 색으로 빛난다. */
const KIND_THEMES: Record<
  LottoKind,
  {
    accent: string
    glow: string
    soft: string
    ball: BallPalette
  }
> = {
  lotto645: {
    accent: '#f6d365',
    glow: 'rgba(251,191,36,0.55)',
    soft: 'rgba(120,83,10,0.28)',
    ball: BALL_PALETTES.gold,
  },
  pension720: {
    accent: '#c084fc',
    glow: 'rgba(168,85,247,0.55)',
    soft: 'rgba(76,29,149,0.35)',
    ball: BALL_PALETTES.violet,
  },
  powerball: {
    accent: '#fb7185',
    glow: 'rgba(225,29,72,0.5)',
    soft: 'rgba(127,29,29,0.3)',
    ball: BALL_PALETTES.crimson,
  },
  megamillions: {
    accent: '#7dd3fc',
    glow: 'rgba(56,189,248,0.5)',
    soft: 'rgba(30,58,138,0.3)',
    ball: BALL_PALETTES.navy,
  },
}

const WHITE_BALL = BALL_PALETTES.white
const POWERBALL_STYLE = BALL_PALETTES.crimson
const MEGABALL_STYLE = BALL_PALETTES.gold
const PENSION_DIGIT_STYLE = BALL_PALETTES.ivory
const PENSION_GROUP_STYLE = BALL_PALETTES.violet

function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

/** 1..max 중 중복 없는 count개 (정렬) */
function pickDistinct(max: number, count: number): number[] {
  const pool: number[] = []
  for (let n = 1; n <= max; n += 1) pool.push(n)
  const picked: number[] = []
  while (picked.length < count && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length)
    picked.push(pool.splice(index, 1)[0])
  }
  return picked.sort((a, b) => a - b)
}

/** 1..max 중 1개 */
function pickOne(max: number): number {
  return 1 + Math.floor(Math.random() * max)
}

/** main에 없는 번호 중 1개 (보너스 번호) */
function pickBonus(main: number[], max: number): number {
  const pool: number[] = []
  for (let n = 1; n <= max; n += 1) if (!main.includes(n)) pool.push(n)
  return pool[Math.floor(Math.random() * pool.length)]
}

function createGame(kind: LottoKind, id: number): LuckyGame {
  switch (kind) {
    case 'pension720':
      return {
        id,
        kind,
        group: pickOne(5),
        main: Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)),
      }
    case 'powerball': {
      const main = pickDistinct(69, 5)
      return { id, kind, main, special: pickOne(26) }
    }
    case 'megamillions': {
      const main = pickDistinct(70, 5)
      return { id, kind, main, special: pickOne(25) }
    }
    case 'lotto645':
    default: {
      const main = pickDistinct(45, 6)
      return { id, kind: 'lotto645', main, special: pickBonus(main, 45) }
    }
  }
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function hashSeed(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0
  }
  return hash
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* clipboard API가 막힌 환경은 아래 폴백으로 처리 */
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

interface LuckyLottoSectionProps {
  selectedProfile?: UserProfile | null
}

export function LuckyLottoSection({ selectedProfile }: LuckyLottoSectionProps) {
  const { t, language } = useLanguage()
  const [kind, setKind] = useState<LottoKind>('lotto645')
  const [count, setCount] = useState<1 | 5>(1)
  const [games, setGames] = useState<LuckyGame[]>([])
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [comment, setComment] = useState('')
  // idle → (START) mixing(드럼이 도는 중) → (STOP) drawing(공 순차 공개) → idle
  const [phase, setPhase] = useState<'idle' | 'mixing' | 'drawing'>('idle')
  const [revealed, setRevealed] = useState<Record<number, number>>({})
  const [eject, setEject] = useState<EjectedBall | null>(null)
  const [soundOn, setSoundOn] = useState(true)
  const [burstTick, setBurstTick] = useState(0)
  const [showLuck, setShowLuck] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
  // 내 번호 기록(최근 10회) — 이 기기의 localStorage에만 쌓인다.
  const [history, setHistory] = useState<LuckyHistoryEntry[]>([])
  const [historyOpen, setHistoryOpen] = useState(true)
  const [confirmClearHistory, setConfirmClearHistory] = useState(false)

  const soundOnRef = useRef(true)
  const engineRef = useRef<LottoSoundEngine | null>(null)
  const voiceRef = useRef<LottoVoice | null>(null)
  const timersRef = useRef<number[]>([])
  const ejectTickRef = useRef(0)
  const mixTimerRef = useRef<number | null>(null)
  const endsAtRef = useRef<number | null>(null)
  // 복권 종류/뽑기 버튼을 직접 누른 뒤에만 추첨기·결과 영역으로 이동한다(최초 로드 시 없음).
  const { targetRef: stageRef, requestScroll: requestStageScroll } = useResultScroll<HTMLDivElement>()

  const basisText = useMemo(() => {
    if (selectedProfile?.birthYear) {
      return t('lotto.basisProfile').replace(
        '{name}',
        selectedProfile.name || t('profile.defaultDisplayName')
      )
    }
    return t('lotto.basisToday')
  }, [selectedProfile, t])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
  }, [])

  /** 드럼 섞임 소리 반복을 멈춘다. */
  const stopMixSound = useCallback(() => {
    if (mixTimerRef.current !== null) {
      window.clearInterval(mixTimerRef.current)
      mixTimerRef.current = null
    }
  }, [])

  const getEngine = useCallback((): LottoSoundEngine => {
    if (!engineRef.current) engineRef.current = createLottoSoundEngine()
    return engineRef.current
  }, [])

  /** 앱 언어·보너스 단어에 맞춰 번호를 읽어 주는 음성 엔진 */
  const getVoice = useCallback((): LottoVoice => {
    const options = { language, bonusWord: t('lotto.bonus') }
    if (!voiceRef.current) {
      voiceRef.current = createLottoVoice(options)
    } else {
      voiceRef.current.configure(options)
    }
    return voiceRef.current
  }, [language, t])

  // 언어를 바꾸면 다음 공부터 그 언어 음성으로 읽는다.
  useEffect(() => {
    voiceRef.current?.configure({ language, bonusWord: t('lotto.bonus') })
  }, [language, t])

  // 오늘의 행운 한마디: KST 날짜 + 저장된 생년월일로 고른다(하루 동안 동일).
  useEffect(() => {
    const birthKey = selectedProfile?.birthYear
      ? `${selectedProfile.birthYear}-${selectedProfile.birthMonth}-${selectedProfile.birthDay}`
      : 'guest'
    const pool = getLuckyComments(language)
    const index = hashSeed(`${getKstDateString()}|${birthKey}`) % pool.length
    setComment(pool[index] ?? '')
  }, [language, selectedProfile])

  // 이 기기에 저장된 지난번 기록을 불러온다(서버 호출 없음).
  useEffect(() => {
    setHistory(readLuckyHistory())
  }, [])

  // '기록 비우기'는 한 번 더 확인하는 2단계 — 4초가 지나면 원래대로 돌아간다.
  useEffect(() => {
    if (!confirmClearHistory) return
    const timer = window.setTimeout(() => setConfirmClearHistory(false), 4000)
    return () => window.clearTimeout(timer)
  }, [confirmClearHistory])

  // 복사 완료 표시는 잠시 뒤 사라진다.
  useEffect(() => {
    if (!copiedKey) return
    const timer = window.setTimeout(() => setCopiedKey(null), 1800)
    return () => window.clearTimeout(timer)
  }, [copiedKey])

  // 효과음 설정은 이 기기에 기억해 둔다.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY)
      if (saved === '0') {
        setSoundOn(false)
        soundOnRef.current = false
      }
    } catch {
      /* 저장소를 막은 브라우저는 기본값(켜짐) 유지 */
    }
  }, [])

  // 화면을 떠나면 타이머·오디오·음성을 정리한다.
  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      timersRef.current = []
      if (mixTimerRef.current !== null) {
        window.clearInterval(mixTimerRef.current)
        mixTimerRef.current = null
      }
      engineRef.current?.dispose()
      engineRef.current = null
      voiceRef.current?.dispose()
      voiceRef.current = null
    },
    []
  )

  // 추첨 중 카운트다운 (남은 시간)
  useEffect(() => {
    if (phase !== 'drawing') return
    const tick = () => {
      const endsAt = endsAtRef.current
      if (!endsAt) {
        setSecondsLeft(null)
        return
      }
      setSecondsLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)))
    }
    tick()
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [phase])

  const specialLabel = useCallback(
    (game: LuckyHistoryGame): string => {
      if (game.kind === 'powerball') return t('lotto.powerballBall')
      if (game.kind === 'megamillions') return t('lotto.megaball')
      return t('lotto.bonus')
    },
    [t]
  )

  const groupLabel = useCallback(
    (group: number): string => t('lotto.groupLabel').replace('{n}', String(group)),
    [t]
  )

  /** 한 게임을 연출 순서대로 나열한 공 목록(항상 7개) */
  const buildSlots = useCallback(
    (game: LuckyHistoryGame): RevealSlot[] => {
      if (game.kind === 'pension720') {
        return [
          {
            key: 'group',
            kind: 'group',
            text: groupLabel(game.group ?? 1),
            palette: PENSION_GROUP_STYLE,
          },
          ...game.main.map((digit, index) => ({
            key: `digit-${index}`,
            kind: 'ball' as const,
            text: pad2(digit),
            palette: PENSION_DIGIT_STYLE,
          })),
        ]
      }

      const special = game.special ?? 0
      const specialStyle =
        game.kind === 'powerball'
          ? POWERBALL_STYLE
          : game.kind === 'megamillions'
            ? MEGABALL_STYLE
            : koreaBallPalette(special)

      const slots: RevealSlot[] = game.main.map((value, index) => ({
        key: `main-${index}`,
        kind: 'ball' as const,
        text: pad2(value),
        palette: game.kind === 'lotto645' ? koreaBallPalette(value) : WHITE_BALL,
      }))

      slots.push({
        key: 'special',
        kind: 'ball',
        text: pad2(special),
        label: specialLabel(game),
        palette: specialStyle,
      })

      return slots
    },
    [groupLabel, specialLabel]
  )

  const gameToText = useCallback(
    (game: LuckyHistoryGame): string => {
      if (game.kind === 'pension720') {
        return `${groupLabel(game.group ?? 1)} ${game.main.join('')}`
      }
      const main = game.main.map(pad2).join(', ')
      return `${main} + ${specialLabel(game)} ${pad2(game.special ?? 0)}`
    },
    [groupLabel, specialLabel]
  )

  /** 추첨이 끝나면 뽑힌 번호를 이 기기에 한 건 저장한다(최근 10회만 유지). */
  const recordHistory = useCallback((drawn: LuckyGame[]) => {
    if (drawn.length === 0) return
    const entries = appendLuckyHistory({
      gameType: drawn[0].kind,
      games: drawn.map((game) => ({
        kind: game.kind,
        main: [...game.main],
        special: game.special,
        group: game.group,
      })),
    })
    setHistory(entries)
  }, [])

  /** 기록 한 건을 '게임 1: 07, 12, …' 형태의 복사용 문장으로 만든다. */
  const historyEntryToText = useCallback(
    (entry: LuckyHistoryEntry): string =>
      entry.games
        .map((game, index) => {
          const prefix =
            entry.games.length > 1
              ? `${t('lotto.gameLabel').replace('{n}', String(index + 1))}: `
              : ''
          return `${prefix}${gameToText(game)}`
        })
        .join('\n'),
    [gameToText, t]
  )

  const handleCopyHistory = useCallback(
    async (entry: LuckyHistoryEntry) => {
      const ok = await copyText(historyEntryToText(entry))
      if (ok) setCopiedKey(`history-${entry.id}`)
    },
    [historyEntryToText]
  )

  const handleRemoveHistory = useCallback((id: string) => {
    setHistory(removeLuckyHistoryEntry(id))
    setConfirmClearHistory(false)
  }, [])

  const handleClearHistory = useCallback(() => {
    if (!confirmClearHistory) {
      setConfirmClearHistory(true)
      return
    }
    clearLuckyHistory()
    setHistory([])
    setConfirmClearHistory(false)
  }, [confirmClearHistory])

  const handleKindChange = useCallback(
    (next: LottoKind) => {
      if (phase !== 'idle') return
      voiceRef.current?.cancel()
      setKind(next)
      setGames([])
      setRevealed({})
      setEject(null)
      setCopiedKey(null)
      setShowLuck(false)
      setBurstTick(0)
      // 종류를 고르면 아래 추첨기·결과 영역으로 부드럽게 이동한다.
      requestStageScroll()
    },
    [phase, requestStageScroll]
  )

  const handleCountChange = useCallback(
    (next: 1 | 5) => {
      if (phase !== 'idle') return
      voiceRef.current?.cancel()
      setCount(next)
      setGames([])
      setRevealed({})
      setEject(null)
      setCopiedKey(null)
      setShowLuck(false)
      setBurstTick(0)
    },
    [phase]
  )

  const handleToggleSound = useCallback(() => {
    const next = !soundOnRef.current
    soundOnRef.current = next
    setSoundOn(next)
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, next ? '1' : '0')
    } catch {
      /* 저장소를 막은 브라우저는 이번 화면에서만 유지 */
    }
    if (next) {
      // 켜는 순간 짧은 소리로 피드백 (사용자 클릭 안에서 AudioContext 활성화)
      const engine = getEngine()
      engine.unlock()
      engine.pop(0)
    } else {
      // 끄는 순간 읽고 있던 번호도 바로 멈춘다.
      voiceRef.current?.cancel()
    }
  }, [getEngine])

  /** 드럼이 도는 동안 섞임 소리를 끊기지 않게 반복 재생한다. */
  const startMixSound = useCallback(() => {
    if (!soundOnRef.current) return
    stopMixSound()
    const sound = getEngine()
    sound.unlock()
    sound.spin(MIX_SPIN_MS)
    mixTimerRef.current = window.setInterval(() => {
      if (!soundOnRef.current) return
      sound.spin(MIX_SPIN_MS)
    }, MIX_SPIN_MS - 150)
  }, [getEngine, stopMixSound])

  /**
   * 1단계 — START: 유리 드럼이 계속 돌며 공만 섞는다(번호는 나오지 않음).
   * 사용자가 원하는 순간 STOP을 누를 때까지 이 상태로 기다린다.
   */
  const handleStart = useCallback(() => {
    if (phase !== 'idle') return
    clearTimers()
    stopMixSound()
    voiceRef.current?.cancel()

    const base = Date.now()
    const nextGames = Array.from({ length: count }, (_, index) => createGame(kind, base + index))

    setCopiedKey(null)
    setEject(null)
    setShowLuck(false)
    setBurstTick(0)
    setGames(nextGames)
    const zeros: Record<number, number> = {}
    nextGames.forEach((game) => {
      zeros[game.id] = 0
    })
    setRevealed(zeros)
    setSecondsLeft(null)
    endsAtRef.current = null
    // START/다시 뽑기를 누르면 추첨기와 결과가 보이는 곳으로 이동한다.
    requestStageScroll()

    // 움직임을 줄이는 설정에서는 드럼 연출 없이 결과를 바로 보여준다.
    if (prefersReducedMotion()) {
      const full: Record<number, number> = {}
      nextGames.forEach((game) => {
        full[game.id] = buildSlots(game).length
      })
      setRevealed(full)
      setPhase('idle')
      if (soundOnRef.current) {
        const sound = getEngine()
        const voice = getVoice()
        sound.unlock()
        voice.cancel()
        sound.fanfare()
        voice.speakText(t('lotto.goodLuck'))
      }
      setShowLuck(true)
      setBurstTick((tick) => tick + 1)
      // 움직임을 줄인 설정에서도 추첨은 끝난 것이므로 기록을 남긴다.
      recordHistory(nextGames)
      return
    }

    setPhase('mixing')
    if (soundOnRef.current) {
      const voice = getVoice()
      voice.cancel()
      // 첫 공부터 지연 없이 들리도록 이번 추첨에 나올 번호 클립을 미리 받아 둔다.
      voice.prime(
        nextGames.flatMap((game) => [
          ...game.main.map((value) => String(value)),
          String(game.special ?? 0),
        ])
      )
      startMixSound()
    }
  }, [
    buildSlots,
    clearTimers,
    count,
    getEngine,
    getVoice,
    kind,
    phase,
    recordHistory,
    requestStageScroll,
    startMixSound,
    stopMixSound,
    t,
  ])

  /** 2단계 — STOP: 누른 그 순간부터 기존과 동일하게 공을 차례대로 공개한다. */
  const beginReveal = useCallback((nextGames: LuckyGame[]) => {
    clearTimers()

    const sound = soundOnRef.current ? getEngine() : null
    const voice = soundOnRef.current ? getVoice() : null
    sound?.unlock()
    voice?.cancel()
    // 첫 공부터 지연 없이 들리도록 이번 추첨에 나올 번호 클립을 미리 받아 둔다.
    voice?.prime(
      nextGames.flatMap((game) => [
        ...game.main.map((value) => String(value)),
        String(game.special ?? 0),
      ])
    )

    const start: Record<number, number> = {}
    nextGames.forEach((game) => {
      start[game.id] = 0
    })
    setRevealed(start)
    setEject(null)
    setShowLuck(false)
    setBurstTick(0)
    setPhase('drawing')
    sound?.spin(SHAKE_MS)

    const schedule = (delay: number, run: () => void) => {
      const timer = window.setTimeout(() => {
        timersRef.current = timersRef.current.filter((id) => id !== timer)
        run()
      }, delay)
      timersRef.current.push(timer)
    }

    // 대표 게임: 방송처럼 한 개씩, 조금씩 음이 올라가며 (음성이 겹치지 않게 끊어 친다)
    const mainGame = nextGames[0]
    const mainSlots = buildSlots(mainGame)
    const mainSteps = mainSlots.length
    // 음성 낭독과 황금 파동이 겹치지 않도록 공 간격을 여유 있게 둔다.
    const stepMs = nextGames.length === 1 ? 900 : 780

    for (let step = 0; step < mainSteps; step += 1) {
      schedule(SHAKE_MS + step * stepMs, () => {
        setRevealed((prev) => ({ ...prev, [mainGame.id]: step + 1 }))
        setBurstTick((tick) => tick + 1)
        if (!soundOnRef.current) return
        const slot = mainSlots[step]
        const isBonus = slot?.key === 'special'
        sound?.pop(step, { bonus: isBonus })
        if (slot && soundOnRef.current) {
          voice?.speak(slot.text, { bonus: isBonus, group: slot.kind === 'group' })
        }
        if (slot) {
          ejectTickRef.current += 1
          setEject({
            tick: ejectTickRef.current,
            text: slot.text,
            palette: slot.palette,
          })
        }
      })
    }

    const mainEnd = SHAKE_MS + (mainSteps - 1) * stepMs
    let lastDelay = mainEnd

    // 5게임: 나머지 게임들은 같은 순서로 리듬 있게 톡톡 채운다.
    if (nextGames.length > 1) {
      const others = nextGames.slice(1)
      const otherSteps = buildSlots(others[0]).length
      const groupStepMs = 110
      const gameOffsetMs = 35

      for (let step = 0; step < otherSteps; step += 1) {
        others.forEach((game, gameIndex) => {
          schedule(mainEnd + 130 + step * groupStepMs + gameIndex * gameOffsetMs, () => {
            setRevealed((prev) => ({ ...prev, [game.id]: step + 1 }))
            // 소리는 한 박자에 한 번만 (공 28개가 한꺼번에 울리지 않도록)
            if (gameIndex === 0 && soundOnRef.current) sound?.pop(step)
          })
        })
      }

      lastDelay = mainEnd + 130 + (otherSteps - 1) * groupStepMs + (others.length - 1) * gameOffsetMs
    }

    // 마지막 공 뒤 짜잔~ 화음 + "행운을 빕니다!" 음성, 그리고 추첨기 정리
    schedule(lastDelay + 240, () => {
      if (!soundOnRef.current) return
      sound?.fanfare()
    })
    schedule(lastDelay + 420, () => {
      setShowLuck(true)
      if (soundOnRef.current) voiceRef.current?.speakText(t('lotto.goodLuck'))
    })
    schedule(lastDelay + 900, () => {
      setPhase('idle')
      setSecondsLeft(null)
      setEject(null)
      // 연출이 끝난 순간이 추첨 완료 — 이 기기에 기록 1건을 남긴다.
      recordHistory(nextGames)
    })

    // 카운트다운 뱃지는 연출이 끝나는 시각까지 센다.
    endsAtRef.current = Date.now() + lastDelay + 900
    setSecondsLeft(Math.ceil((lastDelay + 900) / 1000))
  }, [buildSlots, clearTimers, getEngine, getVoice, recordHistory, t])

  /** STOP을 딱 한 번 누르면, 미리 섞어 둔 그 추첨의 공을 차례대로 공개한다. */
  const handleStop = useCallback(() => {
    if (phase !== 'mixing') return
    stopMixSound()
    beginReveal(games)
  }, [beginReveal, games, phase, stopMixSound])

  const handleCopy = useCallback(async (text: string, key: string) => {
    const ok = await copyText(text)
    if (ok) setCopiedKey(key)
  }, [])

  const handleCopyAll = useCallback(async () => {
    const lines = games.map((game, index) => {
      const label = t('lotto.gameLabel').replace('{n}', String(index + 1))
      return `${label}: ${gameToText(game)}`
    })
    const ok = await copyText(lines.join('\n'))
    if (ok) setCopiedKey('all')
  }, [games, gameToText, t])

  const drawing = phase === 'drawing'
  const mixing = phase === 'mixing'
  /** START~STOP~공개가 끝날 때까지는 종류·게임 수를 바꿀 수 없다. */
  const busy = phase !== 'idle'
  const mainGame = games[0]
  const mainRevealed = mainGame ? revealed[mainGame.id] ?? 0 : 0
  const mainTotal = mainGame ? buildSlots(mainGame).length : REVEAL_STEPS

  const toTraySlots = (game: LuckyGame): TraySlot[] =>
    buildSlots(game).map((slot) => ({
      key: slot.key,
      text: slot.text,
      palette: slot.palette,
      label: slot.label,
      pill: slot.kind === 'group',
    }))

  /** 기록 줄에 들어가는 작은 번호 공(간결하게, 결과 트레이와 같은 색 규칙) */
  const historyGameBalls = (game: LuckyHistoryGame) => {
    if (game.kind === 'pension720') {
      return (
        <>
          <LottoBall
            palette={PENSION_GROUP_STYLE}
            text={groupLabel(game.group ?? 1)}
            size={20}
            pill
            fontSize={8}
          />
          {game.main.map((digit, index) => (
            <LottoBall key={`d-${index}`} palette={PENSION_DIGIT_STYLE} text={pad2(digit)} size={20} />
          ))}
        </>
      )
    }

    const special = game.special ?? 0
    const specialPalette =
      game.kind === 'powerball'
        ? POWERBALL_STYLE
        : game.kind === 'megamillions'
          ? MEGABALL_STYLE
          : koreaBallPalette(special)

    return (
      <>
        {game.main.map((value, index) => (
          <LottoBall
            key={`m-${index}`}
            palette={game.kind === 'lotto645' ? koreaBallPalette(value) : WHITE_BALL}
            text={pad2(value)}
            size={20}
          />
        ))}
        <span className="px-[1px] text-[10px] font-bold leading-none text-[#c9b6ff]" aria-hidden>
          +
        </span>
        <LottoBall palette={specialPalette} text={pad2(special)} size={20} />
      </>
    )
  }

  const historyKindLabel = (kind: LuckyGameKind): string => t(`lotto.type.${kind}`)

  return (
    <div className="space-y-3.5 px-1">
      {/* ── 스튜디오 헤더: 왕관 + 월계관 + 황금 리본 ── */}
      <div className="relative overflow-hidden rounded-[26px] px-3 pb-3 pt-4">
        {/* 무대 조명 */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <span className="lucky-spotlight left-[6%] opacity-70" style={{ animationDelay: '-1.4s' }} />
          <span className="lucky-spotlight right-[6%] opacity-70" style={{ animationDelay: '-3.8s' }} />
          <span
            className="absolute inset-x-0 top-0 h-24"
            style={{
              background:
                'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.4) 0%, rgba(20,8,52,0) 72%)',
            }}
          />
        </div>

        {/* 소리 ON/OFF 토글 */}
        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? t('lotto.soundOff') : t('lotto.soundOn')}
          title={soundOn ? t('lotto.soundOff') : t('lotto.soundOn')}
          className="absolute right-1.5 top-1.5 z-20 flex h-9 w-9 items-center justify-center rounded-full transition-all active:scale-95"
          style={{
            background: soundOn
              ? 'linear-gradient(150deg, rgba(63,31,120,0.95), rgba(22,10,52,0.95))'
              : 'linear-gradient(150deg, rgba(38,34,52,0.9), rgba(16,14,28,0.92))',
            border: `1.5px solid ${soundOn ? 'rgba(251,191,36,0.75)' : 'rgba(148,163,184,0.4)'}`,
            color: soundOn ? '#ffe9a8' : '#94a3b8',
            boxShadow: soundOn
              ? '0 0 14px rgba(251,191,36,0.4), inset 0 1px 0 rgba(255,255,255,0.2)'
              : 'inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
        >
          {soundOn ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
        </button>

        <div className="relative text-center">
          <p className="mb-0.5 flex items-center justify-center gap-1.5 text-[9px] font-bold tracking-[0.28em] text-[#c9b6ff]">
            <Sparkles className="h-3 w-3" aria-hidden />
            LUCKY NUMBERS
            <Sparkles className="h-3 w-3" aria-hidden />
          </p>

          <GoldCrown className="mx-auto -mt-0.5 h-[38px] w-[58px]" />

          <div className="relative mt-[-4px] flex items-center justify-center gap-1">
            <LaurelBranch side="left" className="h-[56px] w-[46px] shrink-0 rotate-[8deg]" />
            <h3 className="lucky-gold-text px-1 text-[26px] font-black leading-[1.15] tracking-tight">
              {t('lotto.title')}
            </h3>
            <LaurelBranch side="right" className="h-[56px] w-[46px] shrink-0 -rotate-[8deg]" />
          </div>

          <RibbonBanner>{t('lotto.subtitle')}</RibbonBanner>

          <p
            className="mt-2 inline-block rounded-full px-2.5 py-1 text-[9.5px] font-medium text-[#e9d9a3]"
            style={{
              background: 'rgba(28,14,58,0.75)',
              border: '1px solid rgba(212,175,55,0.42)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1)',
            }}
          >
            {basisText}
          </p>
        </div>
      </div>

      {/* ── 복권 종류 선택 (4종) ── */}
      <div className="grid grid-cols-2 gap-2">
        {KINDS.map((item) => {
          const active = item === kind
          const theme = KIND_THEMES[item]
          return (
            <button
              key={item}
              type="button"
              onClick={() => handleKindChange(item)}
              disabled={busy}
              aria-pressed={active}
              className="relative overflow-hidden rounded-2xl px-2.5 py-2.5 text-left transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed"
              style={{
                background: active
                  ? `linear-gradient(150deg, rgba(48,24,96,0.98) 0%, rgba(18,10,44,0.98) 100%), radial-gradient(circle at 12% 0%, ${theme.soft}, transparent 65%)`
                  : 'linear-gradient(150deg, rgba(28,17,58,0.78) 0%, rgba(11,7,28,0.86) 100%)',
                border: `1.5px solid ${active ? theme.accent : 'rgba(212,175,55,0.34)'}`,
                boxShadow: active
                  ? `0 0 0 1px ${theme.glow}, 0 8px 22px rgba(4,1,16,0.6), 0 0 18px ${theme.glow}, inset 0 1px 0 rgba(255,255,255,0.18)`
                  : '0 6px 16px rgba(4,1,16,0.45), inset 0 1px 0 rgba(255,255,255,0.07)',
                opacity: busy && !active ? 0.5 : 1,
              }}
            >
              {active ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{ background: `radial-gradient(circle at 10% 0%, ${theme.soft} 0%, transparent 62%)` }}
                />
              ) : null}
              <span className="relative flex items-start gap-1.5">
                <LottoBall palette={theme.ball} size={19} className="mt-px" />
                <span className="min-w-0 flex-1">
                  <span
                    className="block text-[12px] font-extrabold leading-tight"
                    style={{
                      color: active ? '#ffffff' : '#e6dcff',
                      textShadow: active ? `0 0 10px ${theme.glow}` : undefined,
                    }}
                  >
                    {t(`lotto.type.${item}`)}
                  </span>
                  <span
                    className="mt-0.5 block text-[9.5px] leading-snug"
                    style={{ color: active ? theme.accent : '#a99ac9' }}
                  >
                    {t(`lotto.rule.${item}`)}
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* ── 게임 수 ── */}
      <div
        className="mx-auto flex w-fit items-center gap-1 rounded-full p-1"
        style={{
          background: 'rgba(16,9,38,0.8)',
          border: '1px solid rgba(212,175,55,0.32)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
        }}
      >
        {([1, 5] as const).map((value) => {
          const active = count === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => handleCountChange(value)}
              disabled={busy}
              aria-pressed={active}
              className="rounded-full px-4 py-1.5 text-[11px] font-bold transition-all active:scale-95 disabled:cursor-not-allowed"
              style={{
                background: active
                  ? 'linear-gradient(135deg, #f7e7a8 0%, #d4af37 60%, #b8962e 100%)'
                  : 'transparent',
                color: active ? '#2a1b02' : '#c9b6ff',
                boxShadow: active ? '0 2px 10px rgba(251,191,36,0.45), inset 0 1px 0 rgba(255,255,255,0.6)' : 'none',
                opacity: busy && !active ? 0.55 : 1,
              }}
            >
              {value === 1 ? t('lotto.count.one') : t('lotto.count.five')}
            </button>
          )
        })}
      </div>

      {/* ── 추첨 무대 + 결과 (이동 스크롤 대상) ── */}
      <div ref={stageRef} className="space-y-3 scroll-mt-4 scroll-mb-24">
        {busy ? (
          <LuckyLottoMachine
            spinning={mixing || mainRevealed === 0}
            revealed={mainRevealed}
            total={mainTotal}
            label={t('lotto.machineLabel')}
            hint={
              mixing
                ? t('lotto.mixingHint')
                : mainRevealed === 0
                  ? t('lotto.machineHint')
                  : t('lotto.revealHint')
            }
            ejectedBall={mixing ? null : eject}
            progressLabel={mixing ? t('lotto.mixingLabel') : t('lotto.progressLabel')}
            secondsLeft={mixing ? null : secondsLeft}
          />
        ) : null}

        {games.length === 0 ? (
          <div
            className="relative overflow-hidden rounded-[24px] px-4 py-8 text-center"
            style={{
              background:
                'linear-gradient(170deg, rgba(28,17,58,0.72) 0%, rgba(10,6,26,0.86) 100%)',
              border: '1.5px dashed rgba(212,175,55,0.45)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
            }}
          >
            <div className="mb-2 text-2xl" aria-hidden>🎰</div>
            <p className="text-sm font-bold text-[#f2e6c8]">{t('lotto.emptyTitle')}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#a99ac9]">{t('lotto.emptyBody')}</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {games.length > 1 && !busy ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors active:scale-95"
                  style={{
                    background: copiedKey === 'all' ? 'rgba(34,197,94,0.18)' : 'rgba(28,14,58,0.85)',
                    color: copiedKey === 'all' ? '#86efac' : '#e9d9a3',
                    border: `1px solid ${copiedKey === 'all' ? 'rgba(134,239,172,0.5)' : 'rgba(212,175,55,0.45)'}`,
                  }}
                >
                  {copiedKey === 'all' ? <Check className="h-3 w-3" strokeWidth={3} /> : <Copy className="h-3 w-3" />}
                  {copiedKey === 'all' ? t('lotto.copied') : t('lotto.copyAll')}
                </button>
              </div>
            ) : null}

            {games.map((game, index) => {
              const slots = buildSlots(game)
              const shownCount = busy ? revealed[game.id] ?? 0 : slots.length
              const complete = shownCount >= slots.length
              const isCopied = copiedKey === `game-${game.id}`
              return (
                <LuckyResultTray
                  key={game.id}
                  title={t('lotto.resultTitle')}
                  gameLabel={games.length > 1 ? t('lotto.gameLabel').replace('{n}', String(index + 1)) : undefined}
                  slots={toTraySlots(game)}
                  shownCount={shownCount}
                  complete={complete}
                  goodLuck={showLuck && complete && games.length === 1 ? t('lotto.goodLuck') : undefined}
                  burstTick={game.id === mainGame?.id ? burstTick : 0}
                  ballSize={games.length > 1 ? 28 : 34}
                  action={
                    <button
                      type="button"
                      onClick={() => handleCopy(gameToText(game), `game-${game.id}`)}
                      disabled={!complete}
                      className="flex items-center gap-1 rounded-full px-2 py-1 text-[9.5px] font-semibold transition-colors active:scale-95 disabled:cursor-not-allowed"
                      style={{
                        background: isCopied ? 'rgba(34,197,94,0.2)' : 'rgba(60,32,110,0.7)',
                        color: isCopied ? '#86efac' : '#e9d9a3',
                        border: `1px solid ${isCopied ? 'rgba(134,239,172,0.5)' : 'rgba(212,175,55,0.45)'}`,
                        opacity: complete ? 1 : 0.4,
                      }}
                      aria-label={t('lotto.copy')}
                    >
                      {isCopied ? <Check className="h-3 w-3" strokeWidth={3} /> : <Copy className="h-3 w-3" />}
                      {isCopied ? t('lotto.copied') : t('lotto.copy')}
                    </button>
                  }
                />
              )
            })}

            {/* 5게임: 마무리 멘트는 트레이마다 반복하지 않고 한 번만 */}
            {showLuck && games.length > 1 ? (
              <div className="flex justify-center pt-0.5">
                <span
                  className="lucky-luck-banner inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-black"
                  style={{
                    background: 'linear-gradient(135deg, #fff6cf 0%, #f6d365 38%, #dcae35 72%, #b98a16 100%)',
                    color: '#3a2402',
                    border: '1px solid rgba(255,255,255,0.7)',
                    boxShadow: '0 4px 18px rgba(251,191,36,0.5), inset 0 1px 0 rgba(255,255,255,0.85)',
                    textShadow: '0 1px 0 rgba(255,255,255,0.6)',
                  }}
                >
                  <span aria-hidden>✦</span>
                  {t('lotto.goodLuck')}
                  <span aria-hidden>✦</span>
                </span>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* ── CTA: START(추첨 시작) → STOP(그 순간 추첨) ── */}
      <button
        type="button"
        onClick={mixing ? handleStop : handleStart}
        disabled={drawing}
        aria-busy={drawing}
        className={`${
          mixing ? 'lucky-stop-glow' : 'lucky-cta-glow'
        } relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full py-4 text-base font-extrabold text-white transition-all active:scale-[0.97] disabled:cursor-not-allowed`}
        style={{
          background: mixing
            ? 'linear-gradient(135deg, #b91c1c 0%, #dc2626 30%, #f97316 64%, #fbbf24 100%)'
            : 'linear-gradient(135deg, #6d28d9 0%, #7c3aed 40%, #a855f7 58%, #b8860b 100%)',
          border: `1.5px solid ${mixing ? 'rgba(255,232,170,0.95)' : 'rgba(255,236,170,0.75)'}`,
          opacity: drawing ? 0.9 : 1,
          textShadow: '0 1px 6px rgba(20,4,50,0.75)',
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 100%)' }}
        />
        {drawing ? (
          <Loader2 className="relative h-4 w-4 animate-spin" aria-hidden />
        ) : mixing ? (
          <Square className="relative h-4 w-4" fill="currentColor" strokeWidth={0} aria-hidden />
        ) : (
          <Dices className="relative h-4 w-4" aria-hidden />
        )}
        <span className="relative">
          {drawing
            ? t('lotto.drawing')
            : mixing
              ? t('lotto.stop')
              : games.length > 0
                ? t('lotto.drawAgain')
                : t('lotto.start')}
        </span>
      </button>

      {/* ── 오늘의 행운 한마디 ── */}
      <div
        className="rounded-2xl px-4 py-3"
        style={{
          background: 'linear-gradient(140deg, rgba(33,19,70,0.86) 0%, rgba(14,9,34,0.9) 100%)',
          borderLeft: '3px solid rgba(212,175,55,0.85)',
          border: '1px solid rgba(212,175,55,0.24)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07)',
        }}
      >
        <p className="mb-1 text-[9.5px] font-bold tracking-wide text-[#e9d9a3]">{t('lotto.commentTitle')}</p>
        <p className="text-[12.5px] font-medium leading-relaxed text-[#efe6d2]">{comment || '\u00A0'}</p>
      </div>

      {/* ── 내 번호 기록 (최근 10회 · 이 기기에만 저장) ── */}
      <section
        className="overflow-hidden rounded-2xl"
        style={{
          background: 'linear-gradient(160deg, rgba(33,19,70,0.92) 0%, rgba(12,7,30,0.95) 100%)',
          border: '1px solid rgba(212,175,55,0.28)',
          boxShadow: '0 10px 26px rgba(3,1,12,0.45), inset 0 1px 0 rgba(255,255,255,0.07)',
        }}
      >
        <button
          type="button"
          onClick={() => setHistoryOpen((open) => !open)}
          aria-expanded={historyOpen}
          aria-label={historyOpen ? t('lotto.history.collapse') : t('lotto.history.expand')}
          className="flex w-full items-center gap-2.5 px-3.5 py-3 text-left transition-colors active:scale-[0.995]"
        >
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
            style={{
              background: 'linear-gradient(150deg, rgba(63,31,120,0.95), rgba(22,10,52,0.95))',
              border: '1px solid rgba(212,175,55,0.5)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)',
            }}
          >
            <HistoryIcon className="h-4 w-4" style={{ color: '#f6d365' }} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span className="block truncate text-[13px] font-extrabold text-[#f7e8c2]">
                {t('lotto.history.title')}
              </span>
              <span
                className="shrink-0 rounded-full px-1.5 py-[1px] text-[9px] font-black"
                style={{
                  background: 'rgba(212,175,55,0.16)',
                  color: '#f6d365',
                  border: '1px solid rgba(212,175,55,0.4)',
                }}
              >
                {history.length}/{LUCKY_HISTORY_LIMIT}
              </span>
            </span>
            <span className="mt-0.5 block truncate text-[9.5px] text-[#a99ac9]">
              {t('lotto.history.subtitle')}
            </span>
          </span>
          <ChevronDown
            aria-hidden
            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${historyOpen ? '' : '-rotate-90'}`}
            style={{ color: '#c9b6ff' }}
          />
        </button>

        {historyOpen ? (
          <div className="px-2.5 pb-2.5">
            {history.length === 0 ? (
              <div
                className="rounded-xl px-3 py-5 text-center"
                style={{
                  background: 'rgba(16,9,38,0.55)',
                  border: '1px dashed rgba(212,175,55,0.32)',
                }}
              >
                <div className="mb-1 text-base" aria-hidden>
                  🎟️
                </div>
                <p className="text-[11.5px] font-bold text-[#e6dcff]">{t('lotto.history.emptyTitle')}</p>
                <p className="mt-1 text-[9.5px] leading-relaxed text-[#a99ac9]">
                  {t('lotto.history.emptyBody')}
                </p>
              </div>
            ) : (
              <>
                <ul className="space-y-1.5">
                  {history.map((entry, entryIndex) => {
                    const stamp = formatLuckyHistoryStamp(entry.createdAt, language)
                    const theme = KIND_THEMES[entry.gameType]
                    const isCopied = copiedKey === `history-${entry.id}`
                    return (
                      <li
                        key={entry.id}
                        className="rounded-xl px-2.5 py-2"
                        style={{
                          background:
                            entryIndex === 0
                              ? 'linear-gradient(150deg, rgba(52,31,100,0.85) 0%, rgba(18,11,38,0.9) 100%)'
                              : 'linear-gradient(150deg, rgba(38,23,76,0.7) 0%, rgba(14,9,30,0.86) 100%)',
                          border: '1px solid rgba(212,175,55,0.18)',
                          borderLeft: `2px solid ${entryIndex === 0 ? 'rgba(246,211,101,0.85)' : 'rgba(212,175,55,0.4)'}`,
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
                        }}
                      >
                        <div className="flex items-center gap-1.5">
                          <CalendarDays
                            aria-hidden
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: '#f6d365' }}
                          />
                          <span
                            dir="ltr"
                            className="min-w-0 flex-1 text-[13px] font-extrabold leading-tight tracking-tight"
                            style={{ color: '#ffe9a8', textShadow: '0 1px 6px rgba(6,2,18,0.75)' }}
                            title={stamp}
                          >
                            {stamp}
                          </span>
                          <span
                            className="shrink-0 rounded-full px-1.5 py-[1px] text-[8.5px] font-bold"
                            style={{
                              background: theme.soft,
                              color: theme.accent,
                              border: `1px solid ${theme.glow}`,
                            }}
                          >
                            {historyKindLabel(entry.gameType)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveHistory(entry.id)}
                            aria-label={`${t('lotto.history.delete')} — ${stamp}`}
                            title={t('lotto.history.delete')}
                            className="-mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors active:scale-90"
                            style={{ color: '#c9b6ff', background: 'rgba(255,255,255,0.04)' }}
                          >
                            <X className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        </div>

                        <div className="mt-1.5 space-y-1">
                          {entry.games.map((game, gameIndex) => (
                            <div key={`${entry.id}-g${gameIndex}`} className="flex flex-wrap items-center gap-[3px]">
                              {entry.games.length > 1 ? (
                                <span
                                  className="mr-0.5 flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full text-[7px] font-black"
                                  style={{
                                    background: 'rgba(212,175,55,0.16)',
                                    color: '#f6d365',
                                    border: '1px solid rgba(212,175,55,0.35)',
                                  }}
                                >
                                  {gameIndex + 1}
                                </span>
                              ) : null}
                              {historyGameBalls(game)}
                            </div>
                          ))}
                        </div>

                        <div className="mt-1.5 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleCopyHistory(entry)}
                            aria-label={t('lotto.history.copy')}
                            className="flex items-center gap-1 rounded-full px-2 py-[3px] text-[9.5px] font-semibold transition-colors active:scale-95"
                            style={{
                              background: isCopied ? 'rgba(34,197,94,0.2)' : 'rgba(60,32,110,0.72)',
                              color: isCopied ? '#86efac' : '#e9d9a3',
                              border: `1px solid ${isCopied ? 'rgba(134,239,172,0.5)' : 'rgba(212,175,55,0.42)'}`,
                            }}
                          >
                            {isCopied ? (
                              <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                            ) : (
                              <Copy className="h-3 w-3" aria-hidden />
                            )}
                            {isCopied ? t('lotto.history.copied') : t('lotto.history.copy')}
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ul>

                <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
                  <p className="min-w-0 text-[8.5px] leading-snug text-[#8f86a6]">
                    {t('lotto.history.localOnly')}
                  </p>
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    aria-label={t('lotto.history.clearAll')}
                    className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[9.5px] font-bold transition-all active:scale-95"
                    style={{
                      background: confirmClearHistory
                        ? 'linear-gradient(135deg, #b91c1c 0%, #dc2626 60%, #f97316 100%)'
                        : 'rgba(28,14,58,0.9)',
                      color: confirmClearHistory ? '#fff5f5' : '#f0a6a6',
                      border: `1px solid ${confirmClearHistory ? 'rgba(255,205,205,0.7)' : 'rgba(244,114,114,0.38)'}`,
                      boxShadow: confirmClearHistory
                        ? '0 0 12px rgba(220,38,38,0.45), inset 0 1px 0 rgba(255,255,255,0.25)'
                        : 'inset 0 1px 0 rgba(255,255,255,0.06)',
                    }}
                  >
                    <Trash2 className="h-3 w-3" aria-hidden />
                    {confirmClearHistory ? t('lotto.history.clearConfirm') : t('lotto.history.clear')}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : null}
      </section>

      {/* ── 정책 안내 ── */}
      <p className="px-2 text-center text-[10px] leading-relaxed text-[#8f86a6]">{t('lotto.notice')}</p>
    </div>
  )
}
