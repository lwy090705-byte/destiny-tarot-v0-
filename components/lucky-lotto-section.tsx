"use client"

/**
 * 이번 주 행운번호 섹션
 *
 * 재미로 즐기는 행운 번호 추천 UI입니다. 실제 당첨을 보장하지 않으며,
 * 화면 하단에 항상 안내 문구를 노출합니다(광고·스토어 정책 안전).
 * 지원 형식: 한국 로또 6/45, 연금복권 720+, 미국 파워볼, 미국 메가밀리언스.
 *
 * 추첨 연출: 투명 유리볼 머신에서 공이 섞인 뒤(약 0.7초),
 * 실제 방송처럼 공이 하나씩 톡톡 튀어나오며 결과가 채워집니다.
 * 효과음은 Web Audio API로 합성하며(외부 파일 없음) 🔊/🔇로 끌 수 있습니다.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode } from "react"
import { Check, Copy, Dices, Loader2, Sparkles, Volume2, VolumeX } from "lucide-react"
import { LuckyLottoMachine } from "@/components/lucky-lotto-machine"
import type { EjectedBall } from "@/components/lucky-lotto-machine"
import { BALL_PALETTES, LottoBall, koreaBallPalette } from "@/components/lucky-ball"
import type { BallPalette } from "@/components/lucky-ball"
import { getLuckyComments } from "@/lib/i18n/lucky-i18n"
import { getKstDateString } from "@/lib/kst-date"
import { createLottoSoundEngine } from "@/lib/lotto-audio"
import type { LottoSoundEngine } from "@/lib/lotto-audio"
import { useLanguage } from "@/lib/language-context"
import { useResultScroll } from "@/hooks/use-result-scroll"
import type { UserProfile } from "@/lib/types"

type LottoKind = 'lotto645' | 'pension720' | 'powerball' | 'megamillions'

interface LuckyGame {
  id: number
  kind: LottoKind
  main: number[]
  special?: number
  group?: number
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
const SHAKE_MS = 700
const SOUND_STORAGE_KEY = 'destiny-lotto-sound'

/** 복권 종류별 테마 — 2×2 선택 버튼의 색과 미리보기 공 색을 함께 정의 */
const KIND_THEMES: Record<
  LottoKind,
  {
    /** 선택 시 진한 테마 컬러 */
    active: string
    activeShadow: string
    /** 비선택 시 은은한 틴트 */
    tint: string
    tintBorder: string
    title: string
    rule: string
    /** 버튼 왼쪽 미리보기 공 */
    ball: BallPalette
  }
> = {
  lotto645: {
    active: 'linear-gradient(135deg, #fcd34d 0%, #f59e0b 48%, #b45309 100%)',
    activeShadow: '0 6px 20px rgba(217,119,6,0.4)',
    tint: 'linear-gradient(135deg, #fffbeb 0%, #fef3c6 100%)',
    tintBorder: '#fcd34d',
    title: '#92400e',
    rule: '#a16207',
    ball: BALL_PALETTES.gold,
  },
  pension720: {
    active: 'linear-gradient(135deg, #c084fc 0%, #8b5cf6 48%, #5b21b6 100%)',
    activeShadow: '0 6px 20px rgba(124,58,237,0.42)',
    tint: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
    tintBorder: '#d8b4fe',
    title: '#6b21a8',
    rule: '#7e22ce',
    ball: BALL_PALETTES.violet,
  },
  powerball: {
    active: 'linear-gradient(135deg, #fb7185 0%, #e11d48 48%, #881337 100%)',
    activeShadow: '0 6px 20px rgba(190,18,60,0.42)',
    tint: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
    tintBorder: '#fda4af',
    title: '#9f1239',
    rule: '#be123c',
    ball: BALL_PALETTES.crimson,
  },
  megamillions: {
    active: 'linear-gradient(135deg, #60a5fa 0%, #2563eb 48%, #1e3a8a 100%)',
    activeShadow: '0 6px 20px rgba(29,78,216,0.42)',
    tint: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    tintBorder: '#93c5fd',
    title: '#1e40af',
    rule: '#1d4ed8',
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
  const [phase, setPhase] = useState<'idle' | 'drawing'>('idle')
  const [revealed, setRevealed] = useState<Record<number, number>>({})
  const [eject, setEject] = useState<EjectedBall | null>(null)
  const [soundOn, setSoundOn] = useState(true)

  const soundOnRef = useRef(true)
  const engineRef = useRef<LottoSoundEngine | null>(null)
  const timersRef = useRef<number[]>([])
  const ejectTickRef = useRef(0)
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

  const getEngine = useCallback((): LottoSoundEngine => {
    if (!engineRef.current) engineRef.current = createLottoSoundEngine()
    return engineRef.current
  }, [])

  // 오늘의 행운 한마디: KST 날짜 + 저장된 생년월일로 고른다(하루 동안 동일).
  useEffect(() => {
    const birthKey = selectedProfile?.birthYear
      ? `${selectedProfile.birthYear}-${selectedProfile.birthMonth}-${selectedProfile.birthDay}`
      : 'guest'
    const pool = getLuckyComments(language)
    const index = hashSeed(`${getKstDateString()}|${birthKey}`) % pool.length
    setComment(pool[index] ?? '')
  }, [language, selectedProfile])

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

  // 화면을 떠나면 타이머와 오디오 컨텍스트를 정리한다.
  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      timersRef.current = []
      engineRef.current?.dispose()
      engineRef.current = null
    },
    []
  )

  const specialLabel = useCallback(
    (game: LuckyGame): string => {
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
    (game: LuckyGame): RevealSlot[] => {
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
    (game: LuckyGame): string => {
      if (game.kind === 'pension720') {
        return `${groupLabel(game.group ?? 1)} ${game.main.join('')}`
      }
      const main = game.main.map(pad2).join(', ')
      return `${main} + ${specialLabel(game)} ${pad2(game.special ?? 0)}`
    },
    [groupLabel, specialLabel]
  )

  const handleKindChange = useCallback(
    (next: LottoKind) => {
      if (phase !== 'idle') return
      setKind(next)
      setGames([])
      setRevealed({})
      setEject(null)
      setCopiedKey(null)
      // 종류를 고르면 아래 추첨기·결과 영역으로 부드럽게 이동한다.
      requestStageScroll()
    },
    [phase, requestStageScroll]
  )

  const handleCountChange = useCallback(
    (next: 1 | 5) => {
      if (phase !== 'idle') return
      setCount(next)
      setGames([])
      setRevealed({})
      setEject(null)
      setCopiedKey(null)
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
    }
  }, [getEngine])

  const handleDraw = useCallback(() => {
    if (phase !== 'idle') return
    clearTimers()

    const base = Date.now()
    const nextGames = Array.from({ length: count }, (_, index) => createGame(kind, base + index))
    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const sound = soundOnRef.current ? getEngine() : null
    sound?.unlock()

    setCopiedKey(null)
    setEject(null)
    setGames(nextGames)
    // 뽑기/다시 뽑기를 누르면 추첨기와 결과가 보이는 곳으로 이동한다.
    requestStageScroll()

    // 움직임을 줄이는 설정에서는 기다림 없이 결과를 바로 보여준다.
    if (reduceMotion) {
      const full: Record<number, number> = {}
      nextGames.forEach((game) => {
        full[game.id] = buildSlots(game).length
      })
      setRevealed(full)
      setPhase('idle')
      sound?.fanfare()
      return
    }

    const start: Record<number, number> = {}
    nextGames.forEach((game) => {
      start[game.id] = 0
    })
    setRevealed(start)
    setPhase('drawing')
    sound?.spin(SHAKE_MS)

    const schedule = (delay: number, run: () => void) => {
      const timer = window.setTimeout(() => {
        timersRef.current = timersRef.current.filter((id) => id !== timer)
        run()
      }, delay)
      timersRef.current.push(timer)
    }

    // 대표 게임: 방송처럼 한 개씩, 조금씩 음이 올라가며
    const mainGame = nextGames[0]
    const mainSlots = buildSlots(mainGame)
    const mainSteps = mainSlots.length
    const stepMs = count === 1 ? 380 : 300

    for (let step = 0; step < mainSteps; step += 1) {
      schedule(SHAKE_MS + step * stepMs, () => {
        setRevealed((prev) => ({ ...prev, [mainGame.id]: step + 1 }))
        if (soundOnRef.current) sound?.pop(step)
        const slot = mainSlots[step]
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

    // 마지막 공 뒤 짜잔~ 화음, 그리고 추첨기 정리
    schedule(lastDelay + 90, () => {
      if (soundOnRef.current) sound?.fanfare()
    })
    schedule(lastDelay + 560, () => {
      setPhase('idle')
      setEject(null)
    })
  }, [buildSlots, clearTimers, count, getEngine, kind, phase, requestStageScroll])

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

  const renderSlot = (slot: RevealSlot) => (
    <span key={slot.key} className="flex flex-col items-center gap-0.5">
      <LottoBall
        palette={slot.palette}
        text={slot.text}
        size={34}
        pill={slot.kind === 'group'}
        fontSize={slot.kind === 'group' ? 9 : 12.5}
        className={slot.kind === 'group' ? undefined : 'animate-lucky-ball'}
      />
      {slot.label ? (
        <span className="text-[9px] font-semibold leading-none text-[#8a6c00]">{slot.label}</span>
      ) : null}
    </span>
  )

  const renderPlaceholder = (key: string, slotKind: 'ball' | 'group') => (
    <span key={key} className="flex flex-col items-center gap-0.5" aria-hidden>
      <span
        className={`rounded-full border-2 border-dashed border-[#d8b4fe] bg-white/50 ${
          slotKind === 'group' ? 'h-[34px] w-[46px]' : 'h-[34px] w-[34px]'
        }`}
      />
    </span>
  )

  const renderGame = (game: LuckyGame, index: number) => {
    const slots = buildSlots(game)
    const shownCount = phase === 'drawing' ? revealed[game.id] ?? 0 : slots.length
    const complete = shownCount >= slots.length
    const isCopied = copiedKey === `game-${game.id}`

    const nodes: ReactNode[] = []
    slots.forEach((slot, slotIndex) => {
      if (slot.key === 'special') {
        nodes.push(
          <span
            key="plus"
            className="px-0.5 text-sm font-bold text-[#b8962e] transition-opacity duration-200"
            style={{ opacity: complete ? 1 : 0.3 }}
            aria-hidden
          >
            +
          </span>
        )
      }
      nodes.push(shownCount > slotIndex ? renderSlot(slot) : renderPlaceholder(slot.key, slot.kind))
    })

    return (
      <div
        key={game.id}
        className="animate-slide-in rounded-2xl bg-white/85 p-3"
        style={{
          border: '1px solid rgba(212,175,55,0.38)',
          boxShadow: '0 2px 10px rgba(108,43,217,0.07)',
        }}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#6d28d9]">
            {t('lotto.gameLabel').replace('{n}', String(index + 1))}
          </span>
          <button
            type="button"
            onClick={() => handleCopy(gameToText(game), `game-${game.id}`)}
            disabled={!complete}
            className="flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold transition-colors active:scale-95 disabled:cursor-not-allowed"
            style={{
              background: isCopied ? '#dcfce7' : '#f3e8ff',
              color: isCopied ? '#15803d' : '#6d28d9',
              border: `1px solid ${isCopied ? '#86efac' : '#d8b4fe'}`,
              opacity: complete ? 1 : 0.45,
            }}
            aria-label={t('lotto.copy')}
          >
            {isCopied ? <Check className="h-3 w-3" strokeWidth={3} /> : <Copy className="h-3 w-3" />}
            {isCopied ? t('lotto.copied') : t('lotto.copy')}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">{nodes}</div>
      </div>
    )
  }

  const drawing = phase === 'drawing'
  const mainGame = games[0]
  const mainRevealed = mainGame ? revealed[mainGame.id] ?? 0 : 0
  const mainTotal = mainGame ? buildSlots(mainGame).length : REVEAL_STEPS

  return (
    <div className="space-y-4 px-1">
      {/* 제목 + 효과음 토글 */}
      <div className="relative text-center">
        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? t('lotto.soundOff') : t('lotto.soundOn')}
          title={soundOn ? t('lotto.soundOff') : t('lotto.soundOn')}
          className="absolute right-0 top-0 flex h-8 w-8 items-center justify-center rounded-full transition-all active:scale-95"
          style={{
            background: soundOn ? '#fdf6e3' : '#f3f4f6',
            border: `1px solid ${soundOn ? 'rgba(212,175,55,0.6)' : '#e5e7eb'}`,
            color: soundOn ? '#8a6c00' : '#9ca3af',
            boxShadow: '0 2px 8px rgba(108,43,217,0.08)',
          }}
        >
          {soundOn ? (
            <Volume2 className="h-4 w-4" aria-hidden />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden />
          )}
        </button>
        <div className="mb-1 flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#b8962e]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          LUCKY NUMBERS
        </div>
        <h3 className="text-xl font-extrabold tracking-tight text-[#4c1d95]">{t('lotto.title')}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[#7c5cbf]">{t('lotto.subtitle')}</p>
        <p className="mt-2 inline-block rounded-full px-2.5 py-1 text-[10px] font-medium text-[#8a6c00]"
          style={{ background: '#fdf6e3', border: '1px solid rgba(212,175,55,0.45)' }}>
          {basisText}
        </p>
      </div>

      {/* 복권 종류 선택 — 복권마다 고유 테마 컬러 */}
      <div className="grid grid-cols-2 gap-2">
        {KINDS.map((item) => {
          const active = item === kind
          const theme = KIND_THEMES[item]
          return (
            <button
              key={item}
              type="button"
              onClick={() => handleKindChange(item)}
              disabled={drawing}
              aria-pressed={active}
              className="rounded-2xl px-2.5 py-2.5 text-left transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed"
              style={{
                background: active ? theme.active : theme.tint,
                border: `1.5px solid ${active ? 'rgba(255,255,255,0.55)' : theme.tintBorder}`,
                boxShadow: active
                  ? `${theme.activeShadow}, inset 0 1px 0 rgba(255,255,255,0.35)`
                  : '0 2px 8px rgba(108,43,217,0.07)',
                opacity: drawing && !active ? 0.6 : 1,
              }}
            >
              <span className="flex items-start gap-1.5">
                <LottoBall
                  palette={theme.ball}
                  size={18}
                  className="mt-px"
                />
                <span className="min-w-0 flex-1">
                  <span
                    className="block text-[12px] font-extrabold leading-tight"
                    style={{ color: active ? '#ffffff' : theme.title }}
                  >
                    {t(`lotto.type.${item}`)}
                  </span>
                  <span
                    className="mt-0.5 block text-[10px] leading-snug"
                    style={{ color: active ? 'rgba(255,255,255,0.88)' : theme.rule }}
                  >
                    {t(`lotto.rule.${item}`)}
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* 게임 수 */}
      <div className="flex items-center justify-center gap-2">
        {([1, 5] as const).map((value) => {
          const active = count === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => handleCountChange(value)}
              disabled={drawing}
              aria-pressed={active}
              className="rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-all active:scale-95 disabled:cursor-not-allowed"
              style={{
                background: active ? '#5b21b6' : '#ffffff',
                color: active ? '#ffffff' : '#6d28d9',
                border: `1.5px solid ${active ? '#5b21b6' : '#e6d8f7'}`,
                opacity: drawing && !active ? 0.6 : 1,
              }}
            >
              {value === 1 ? t('lotto.count.one') : t('lotto.count.five')}
            </button>
          )
        })}
      </div>

      {/* 추첨기 + 결과 영역 (이동 스크롤 대상) */}
      <div ref={stageRef} className="space-y-4 scroll-mt-4 scroll-mb-24">
        {/* 유리볼 추첨기 */}
        {drawing ? (
          <LuckyLottoMachine
            spinning={mainRevealed === 0}
            revealed={mainRevealed}
            total={mainTotal}
            label={t('lotto.machineLabel')}
            hint={mainRevealed === 0 ? t('lotto.machineHint') : t('lotto.revealHint')}
            ejectedBall={eject}
          />
        ) : null}

        {/* 결과 / 빈 상태 */}
        {games.length === 0 ? (
          <div
            className="rounded-2xl px-4 py-7 text-center"
            style={{ background: 'rgba(255,255,255,0.7)', border: '1.5px dashed #d8b4fe' }}
          >
            <div className="mb-2 text-2xl" aria-hidden>🎰</div>
            <p className="text-sm font-bold text-[#5b21b6]">{t('lotto.emptyTitle')}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#7c6f8f]">{t('lotto.emptyBody')}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {games.length > 1 && !drawing ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors active:scale-95"
                  style={{
                    background: copiedKey === 'all' ? '#dcfce7' : '#fdf6e3',
                    color: copiedKey === 'all' ? '#15803d' : '#8a6c00',
                    border: `1px solid ${copiedKey === 'all' ? '#86efac' : 'rgba(212,175,55,0.5)'}`,
                  }}
                >
                  {copiedKey === 'all' ? (
                    <Check className="h-3 w-3" strokeWidth={3} />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copiedKey === 'all' ? t('lotto.copied') : t('lotto.copyAll')}
                </button>
              </div>
            ) : null}
            {games.map((game, index) => renderGame(game, index))}
          </div>
        )}
      </div>

      {/* 뽑기 버튼 */}
      <button
        type="button"
        onClick={handleDraw}
        disabled={drawing}
        aria-busy={drawing}
        className="flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-extrabold text-white transition-all hover:shadow-xl active:scale-[0.97] disabled:cursor-not-allowed"
        style={{
          background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 45%, #b8962e 100%)',
          boxShadow: '0 6px 25px rgba(109,40,217,0.35), inset 0 1px 0 rgba(255,255,255,0.25)',
          border: '1px solid rgba(255,255,255,0.35)',
          opacity: drawing ? 0.85 : 1,
        }}
      >
        {drawing ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Dices className="h-4 w-4" aria-hidden />
        )}
        {drawing ? t('lotto.drawing') : games.length > 0 ? t('lotto.drawAgain') : t('lotto.draw')}
      </button>

      {/* 오늘의 행운 한마디 */}
      <div
        className="rounded-2xl px-4 py-3"
        style={{
          background: 'linear-gradient(135deg, #f5f0ff 0%, #fdf6e3 100%)',
          borderLeft: '4px solid #d4af37',
          boxShadow: '0 2px 10px rgba(108,43,217,0.07)',
        }}
      >
        <p className="mb-1 text-[10px] font-bold tracking-wide text-[#8a6c00]">
          {t('lotto.commentTitle')}
        </p>
        <p className="text-[12.5px] font-medium leading-relaxed text-[#4c1d95]">
          {comment || '\u00A0'}
        </p>
      </div>

      {/* 정책 안내 */}
      <p className="px-2 text-center text-[10.5px] leading-relaxed text-gray-500">
        {t('lotto.notice')}
      </p>
    </div>
  )
}
