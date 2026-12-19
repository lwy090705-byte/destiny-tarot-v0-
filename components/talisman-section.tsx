'use client'

/**
 * 3탄 · 2027 맞춤 행운 부적 (Fortune Talisman)
 *
 * 정책 (오빠 확정):
 *  - 결제 전: 워터마크 미리보기만 표시, 원본 저장·우클릭 잠금.
 *  - 결제 후: 깨끗한 1080×1920 PNG 원본 — 직접 다운로드 + 길게 눌러 저장 모달.
 *  - Pi Browser: Pi 직접 결제만 (5 Pi / 스페셜 10 Pi), 포인트 버튼 숨김.
 *  - Play 스토어·일반 웹: 포인트 결제만 (50P / 스페셜 100P), 기존 부족 모달 재사용.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '@/lib/language-context'
import { useUser } from '@/lib/user-context'
import { usePoints } from '@/lib/points-context'
import { usePointsExemption } from '@/lib/use-points-exemption'
import { usePiAuth } from '@/lib/pi-auth-context'
import { isPiBrowserEnvironment } from '@/lib/pi-browser'
import { escapePiNetShellToMainSite } from '@/lib/pi-client'
import { payWithPi, piPaymentDiagnostic, piPaymentErrorKey } from '@/lib/pi-payment-client'
import { computeSajuChart } from '@/lib/saju-engine'
import type { UserProfile } from '@/lib/types'
import {
  TALISMAN_ITEMS,
  buildTalismanSerial,
  getTalismanById,
  piProductIdForTalisman,
  recommendElementFromCounts,
  talismansForTab,
  type TalismanItem,
  type TalismanTab,
} from '@/lib/talisman-catalog'
import {
  renderTalismanDataUrl,
  renderTalismanToCanvas,
  talismanFileName,
} from '@/lib/talisman-canvas'
import { PointsInsufficientModal } from './points-insufficient-modal'

interface TalismanSectionProps {
  selectedProfile?: UserProfile | null
  nickname?: string
}

interface CleanImageState {
  url: string
  item: TalismanItem
  serial: string
  operator: boolean
}

const UNLOCKED_STORAGE_KEY = 'destiny-talisman-unlocked-v1'
const OPERATOR_FLAG = process.env.NEXT_PUBLIC_TALISMAN_OPERATOR_PREVIEW === 'true'

function readUnlockedIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(UNLOCKED_STORAGE_KEY)
    if (!raw) return []
    const parsed = (JSON.parse(raw) as unknown) || []
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

function writeUnlockedIds(ids: string[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(UNLOCKED_STORAGE_KEY, JSON.stringify(ids))
  } catch {
    /* ignore quota errors */
  }
}

const CARD_STYLE = {
  background: 'linear-gradient(180deg, rgba(24,20,58,0.72) 0%, rgba(10,12,40,0.84) 100%)',
  border: '1.5px solid rgba(212,175,55,0.42)',
  boxShadow: '0 12px 34px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
  backdropFilter: 'blur(10px)',
} as const

const TABS: { id: TalismanTab; key: string }[] = [
  { id: 'all', key: 'talisman.tab.all' },
  { id: 'kr', key: 'talisman.tab.kr' },
  { id: 'global', key: 'talisman.tab.global' },
  { id: 'special', key: 'talisman.tab.special' },
]

export function TalismanSection({ selectedProfile, nickname }: TalismanSectionProps) {
  const { language, t } = useLanguage()
  const { user } = useUser()
  const { points, deductPoints, hasEnoughPoints } = usePoints()
  const isOperator = usePointsExemption() || OPERATOR_FLAG
  const { piUser, status: piStatus, signIn } = usePiAuth()

  const [tab, setTab] = useState<TalismanTab>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [nameInput, setNameInput] = useState('')
  const [isPiEnv, setIsPiEnv] = useState(false)
  const [unlockedIds, setUnlockedIds] = useState<string[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [payErrorKey, setPayErrorKey] = useState<string | null>(null)
  const [payErrorDetail, setPayErrorDetail] = useState<string | null>(null)
  const [cleanImage, setCleanImage] = useState<CleanImageState | null>(null)
  const [showPointsModal, setShowPointsModal] = useState(false)
  const [isPreviewLoading, setIsPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState(false)

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const previewAreaRef = useRef<HTMLDivElement | null>(null)
  const shouldScrollToPreviewRef = useRef(false)

  useEffect(() => {
    setIsPiEnv(isPiBrowserEnvironment())
  }, [])

  useEffect(() => {
    setUnlockedIds(readUnlockedIds())
  }, [])

  // 저장된 프로필 이름을 기본값으로 (사용자가 직접 고치면 그 값을 우선)
  useEffect(() => {
    const savedName = selectedProfile?.name?.trim() ?? ''
    setNameInput(savedName)
  }, [selectedProfile?.id, selectedProfile?.name])

  const chart = useMemo(() => {
    if (!selectedProfile) return null
    const { birthYear, birthMonth, birthDay, birthHour, calendarType, gender } = selectedProfile
    if (!birthYear || !birthMonth || !birthDay) return null
    try {
      return computeSajuChart(birthYear, birthMonth, birthDay, birthHour, {
        isLunar: calendarType === 'lunar',
        gender,
      })
    } catch (error) {
      console.error('[talisman] saju calculation failed', error)
      return null
    }
  }, [selectedProfile])

  const recommendedElement = useMemo(
    () => recommendElementFromCounts(chart?.elementCounts ?? null),
    [chart]
  )
  const recommendedItem = useMemo(
    () => TALISMAN_ITEMS.find((item) => item.category === 'kr' && item.element === recommendedElement) ?? null,
    [recommendedElement]
  )

  const ganji = useMemo(() => {
    if (chart?.yearPillar?.hanja) return `${chart.yearPillar.hanja}年`
    return '2027 丁未年'
  }, [chart])

  const selectedItem = useMemo(() => getTalismanById(selectedId), [selectedId])

  const displayName = useMemo(() => {
    return (
      nameInput.trim() ||
      selectedProfile?.name?.trim() ||
      nickname?.trim() ||
      user?.nickname?.trim() ||
      t('talisman.defaultName')
    )
  }, [nameInput, selectedProfile?.name, nickname, user?.nickname, t])

  const birthKey = useMemo(() => {
    if (!selectedProfile) return 'no-birth'
    return [
      selectedProfile.birthYear,
      selectedProfile.birthMonth,
      selectedProfile.birthDay,
      selectedProfile.birthHour ?? 'x',
      selectedProfile.calendarType,
    ].join('-')
  }, [selectedProfile])

  const serial = useMemo(
    () => (selectedItem ? buildTalismanSerial(selectedItem, { nickname: displayName, birthKey }) : ''),
    [selectedItem, displayName, birthKey]
  )

  const wishLine = useMemo(() => {
    if (!selectedItem) return ''
    const wishWord = t(selectedItem.wishKey)
    return t('talisman.wishPattern').replace('{wish}', wishWord)
  }, [selectedItem, t])

  const watermarkText = t('talisman.watermark')

  const visibleItems = useMemo(() => talismansForTab(tab), [tab])

  // ── 워터마크 미리보기 Canvas 렌더 ───────────────────────────────
  useEffect(() => {
    if (!selectedItem) return
    const canvas = previewCanvasRef.current
    if (!canvas) return
    let cancelled = false
    setIsPreviewLoading(true)
    setPreviewError(false)
    const timer = window.setTimeout(() => {
      void renderTalismanToCanvas(canvas, {
        item: selectedItem,
        displayName,
        ganji,
        wish: wishLine,
        serial,
        watermark: true,
        watermarkText,
      })
        .then(() => {
          if (cancelled) return
          setIsPreviewLoading(false)
          if (shouldScrollToPreviewRef.current) {
            shouldScrollToPreviewRef.current = false
            previewAreaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        })
        .catch((error) => {
          console.error('[talisman] preview render failed', error)
          if (cancelled) return
          setPreviewError(true)
          setIsPreviewLoading(false)
        })
    }, 100)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [selectedItem, displayName, ganji, wishLine, serial, watermarkText])

  const handleSelect = useCallback((item: TalismanItem) => {
    setSelectedId(item.id)
    setPayErrorKey(null)
    setPayErrorDetail(null)
    shouldScrollToPreviewRef.current = true
  }, [])

  const markUnlocked = useCallback((id: string) => {
    setUnlockedIds((prev) => {
      if (prev.includes(id)) return prev
      const next = [...prev, id]
      writeUnlockedIds(next)
      return next
    })
  }, [])

  const openCleanImage = useCallback(
    async (item: TalismanItem, operator: boolean) => {
      if (!serial) return
      setIsProcessing(true)
      setPayErrorKey(null)
      setPayErrorDetail(null)
      try {
        const url = await renderTalismanDataUrl({
          item,
          displayName,
          ganji,
          wish: wishLine,
          serial,
          watermark: false,
          watermarkText,
        })
        setCleanImage({ url, item, serial, operator })
      } catch (error) {
        console.error('[talisman] clean image render failed', error)
        setPayErrorKey('talisman.downloadError')
        setPayErrorDetail(error instanceof Error ? error.message : 'CLEAN_RENDER_FAILED')
      } finally {
        setIsProcessing(false)
      }
    },
    [displayName, ganji, serial, watermarkText, wishLine]
  )

  // ── Pi 직접 결제 (Pi Browser 전용) ─────────────────────────────
  const handlePiPay = useCallback(async () => {
    if (!selectedItem || isProcessing) return
    if (escapePiNetShellToMainSite()) return

    setIsProcessing(true)
    setPayErrorKey(null)
    setPayErrorDetail(null)

    try {
      const isSignedIn = piStatus === 'authenticated' && Boolean(piUser)
      let consent: Parameters<typeof payWithPi>[0]['auth'] = null
      if (!isSignedIn) {
        const signedIn = await signIn()
        if (!signedIn.ok) {
          setPayErrorKey('payment.authRequired')
          setPayErrorDetail(signedIn.error ? `LOGIN · ${signedIn.error}` : 'LOGIN · cancelled')
          setIsProcessing(false)
          return
        }
        consent = signedIn.auth
      }

      const result = await payWithPi({
        productId: piProductIdForTalisman(selectedItem),
        nickname: user?.nickname?.trim() || displayName,
        auth: consent,
      })

      if (!result.ok) {
        setPayErrorKey(piPaymentErrorKey(result.code))
        setPayErrorDetail(piPaymentDiagnostic(result))
        setIsProcessing(false)
        return
      }

      markUnlocked(selectedItem.id)
      await openCleanImage(selectedItem, false)
    } catch (error) {
      console.error('[talisman] Pi payment failed', error)
      setPayErrorKey('payment.failed')
      setPayErrorDetail(error instanceof Error ? error.message : 'PI_PAYMENT_ERROR')
      setIsProcessing(false)
    }
  }, [
    displayName,
    isProcessing,
    markUnlocked,
    openCleanImage,
    piStatus,
    piUser,
    selectedItem,
    signIn,
    user?.nickname,
  ])

  // ── 포인트 결제 (Play 스토어·일반 웹 전용) ─────────────────────
  const handlePointsPay = useCallback(async () => {
    if (!selectedItem || isProcessing) return
    const cost = selectedItem.pricePoints

    if (!isOperator && !hasEnoughPoints(cost)) {
      setShowPointsModal(true)
      return
    }
    if (
      !isOperator &&
      !deductPoints(cost, {
        point_type: 'talisman_purchase',
        description: `Talisman ${selectedItem.id} · ${serial}`,
      })
    ) {
      setShowPointsModal(true)
      return
    }

    markUnlocked(selectedItem.id)
    await openCleanImage(selectedItem, false)
  }, [deductPoints, hasEnoughPoints, isOperator, isProcessing, markUnlocked, openCleanImage, selectedItem, serial])

  const handleDownload = useCallback(async () => {
    if (!cleanImage) return
    try {
      const response = await fetch(cleanImage.url)
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = objectUrl
      anchor.download = talismanFileName(cleanImage.item, cleanImage.serial)
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 5000)
    } catch (error) {
      console.error('[talisman] download failed', error)
      setPayErrorKey('talisman.downloadError')
    }
  }, [cleanImage])

  const priceLabel = selectedItem
    ? isPiEnv
      ? `${selectedItem.pricePi} Pi`
      : `${selectedItem.pricePoints}P`
    : ''

  return (
    <div className="space-y-4" data-talisman-section="1">
      {/* ── 헤더 ─────────────────────────────────────────────── */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2">
          <span aria-hidden className="text-[16px]">🧿</span>
          <h3 className="lux-gold-text text-[20px] font-black leading-tight">
            {t('talisman.title')}
          </h3>
          <span aria-hidden className="text-[16px]">✨</span>
        </div>
        <p className="mx-auto mt-1 max-w-[320px] text-[11.5px] leading-snug text-[#cfc4ea]">
          {t('talisman.subtitle')}
        </p>
      </div>

      {/* ── 카테고리 탭 ───────────────────────────────────────── */}
      <div
        className="flex flex-wrap gap-1.5 pb-1"
        role="tablist"
        aria-label={t('talisman.title')}
      >
        {TABS.map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-talisman-tab={item.id}
              onClick={() => setTab(item.id)}
              className="shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] font-bold transition-all active:scale-95"
              style={{
                background: active
                  ? 'linear-gradient(180deg, rgba(251,191,36,0.30) 0%, rgba(124,58,237,0.28) 100%)'
                  : 'rgba(255,255,255,0.05)',
                border: active
                  ? '1.5px solid rgba(251,191,36,0.9)'
                  : '1px solid rgba(212,175,55,0.28)',
                color: active ? '#fff6dc' : '#d8ccef',
              }}
            >
              {t(item.key)}
            </button>
          )
        })}
      </div>

      {/* ── 갤러리 (12종) ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-2.5" data-talisman-gallery="1">
        {visibleItems.map((item) => {
          const active = selectedItem?.id === item.id
          const recommended = recommendedItem?.id === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item)}
              data-talisman-card={item.id}
              data-talisman-price-pi={item.pricePi}
              data-talisman-price-points={item.pricePoints}
              aria-pressed={active}
              className="group relative overflow-hidden rounded-2xl text-left transition-all active:scale-[0.98]"
              style={{
                background: 'linear-gradient(180deg, rgba(19,18,50,0.92) 0%, rgba(8,10,30,0.96) 100%)',
                border: active
                  ? '2px solid rgba(251,191,36,0.95)'
                  : '1px solid rgba(212,175,55,0.32)',
                boxShadow: active
                  ? '0 0 18px rgba(251,191,36,0.3), inset 0 1px 0 rgba(255,255,255,0.14)'
                  : '0 8px 20px rgba(2,6,20,0.4)',
              }}
            >
              <div className="relative aspect-[9/16] w-full overflow-hidden">
                <img
                  src={item.thumb}
                  alt={t(item.nameKey)}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
                  style={{
                    background: 'linear-gradient(180deg, transparent 0%, rgba(4,6,22,0.9) 100%)',
                  }}
                />
                <span
                  className="absolute left-2 top-2 rounded-full px-1.5 py-[2px] text-[9px] font-black"
                  style={{ background: item.accent, color: '#140c02' }}
                >
                  {item.element ? t(`talisman.el.${item.element}`) : t('talisman.specialBadge')}
                </span>
                {recommended && (
                  <span
                    className="absolute right-2 top-2 max-w-[70%] truncate rounded-full px-1.5 py-[2px] text-[8.5px] font-black"
                    style={{
                      background: 'linear-gradient(135deg, #f7e7a8 0%, #d4af37 100%)',
                      color: '#2a1c02',
                    }}
                  >
                    ✦ {t('talisman.recommended')}
                  </span>
                )}
              </div>
              <div className="space-y-0.5 px-2 pb-2 pt-1.5">
                <p className="line-clamp-2 text-[12px] font-extrabold leading-snug" style={{ color: '#ffe9a8' }}>
                  {t(item.nameKey)}
                </p>
                <p className="line-clamp-2 text-[9.5px] leading-snug text-[#bfb3dd]">
                  {t(item.meaningKey)}
                </p>
                <p className="text-[10px] font-bold text-[#f6d98a]">
                  {isPiEnv ? `${item.pricePi} Pi` : `${item.pricePoints}P`}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {/* ── 선택한 부적 개인화 + 미리보기 ─────────────────────── */}
      {selectedItem ? (
        <div
          ref={previewAreaRef}
          data-talisman-preview-area={selectedItem.id}
          className="scroll-mt-4 rounded-3xl p-3.5"
          style={CARD_STYLE}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#f7e7a8]">
                {t('talisman.selected')}
              </p>
              <h4 className="text-[15px] font-black leading-snug" style={{ color: '#ffe9a8' }}>
                {t(selectedItem.nameKey)}
              </h4>
            </div>
            <span
              className="shrink-0 rounded-full px-2 py-1 text-[11px] font-black"
              style={{
                background: 'linear-gradient(135deg, rgba(251,191,36,0.22), rgba(124,58,237,0.22))',
                border: '1px solid rgba(251,191,36,0.55)',
                color: '#fff3cf',
              }}
            >
              {priceLabel}
            </span>
          </div>

          <p className="mb-3 text-[11.5px] leading-relaxed text-[#cfc4ea]">
            {t(selectedItem.meaningKey)}
          </p>

          {/* 워터마크 미리보기 — 우클릭·길게눌러 저장 차단 */}
          <div className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl"
            style={{ border: '1.5px solid rgba(212,175,55,0.5)', boxShadow: '0 14px 34px rgba(0,0,0,0.5)' }}
          >
            <canvas
              ref={previewCanvasRef}
              data-talisman-preview-canvas={selectedItem.id}
              role="img"
              aria-label={`${t(selectedItem.nameKey)} ${t('talisman.preview')}`}
              onContextMenu={(event) => event.preventDefault()}
              onDragStart={(event) => event.preventDefault()}
              className="block aspect-[9/16] w-full select-none"
              style={{
                WebkitTouchCallout: 'none',
                WebkitUserSelect: 'none',
                userSelect: 'none',
              }}
            />
            {isPreviewLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#04061a]/55 text-[11px] font-semibold text-[#ffe9a8]">
                {t('talisman.imageLoading')}
              </div>
            )}
            {previewError && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#04061a]/75 px-4 text-center text-[11px] font-semibold text-[#ffb4b4]">
                {t('talisman.payFailed')}
              </div>
            )}
          </div>

          <p className="mt-2 flex items-start justify-center gap-1.5 text-center text-[10.5px] leading-relaxed text-[#d6c8a2]">
            <span aria-hidden>🔒</span>
            <span>{t('talisman.watermarkNote')}</span>
          </p>

          {/* 개인화 입력 */}
          <div className="mt-3 space-y-2 rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(212,175,55,0.22)' }}>
            <label className="block text-[11px] font-bold text-[#f7e7a8]" htmlFor="talisman-name-input">
              {t('talisman.nicknameLabel')}
            </label>
            <input
              id="talisman-name-input"
              data-talisman-name-input="1"
              type="text"
              value={nameInput}
              onChange={(event) => setNameInput(event.target.value.slice(0, 20))}
              placeholder={t('talisman.nicknamePlaceholder')}
              maxLength={20}
              className="w-full rounded-xl px-3 py-2 text-[13px] font-semibold outline-none"
              style={{
                background: 'rgba(8,12,36,0.72)',
                border: '1px solid rgba(212,175,55,0.36)',
                color: '#fff3cf',
              }}
            />
            <p className="text-[10.5px] leading-snug text-[#bfb3dd]">
              {chart ? t('talisman.birthHint') : t('talisman.noBirth')}
            </p>
            {chart && (
              <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10px] font-bold">
                <span
                  className="rounded-full px-2 py-0.5"
                  style={{ background: 'rgba(124,58,237,0.22)', border: '1px solid rgba(196,181,253,0.35)', color: '#efe6ff' }}
                >
                  {ganji}
                </span>
                <span
                  className="rounded-full px-2 py-0.5"
                  style={{ background: 'rgba(251,191,36,0.16)', border: '1px solid rgba(251,191,36,0.4)', color: '#ffe9a8' }}
                >
                  {t('talisman.el.' + recommendedElement)}
                </span>
              </div>
            )}
          </div>

          {/* 결제 버튼 — 플랫폼 분기 (Pi 환경: Pi만 / 그 외: 포인트만) */}
          <div className="mt-3 space-y-2">
            {isPiEnv ? (
              <>
                <button
                  type="button"
                  data-talisman-pay="pi"
                  data-talisman-product={piProductIdForTalisman(selectedItem)}
                  data-talisman-price={selectedItem.pricePi}
                  disabled={isProcessing}
                  onClick={() => void handlePiPay()}
                  className="w-full rounded-2xl px-4 py-3 text-[14px] font-black transition-all active:scale-[0.985] disabled:opacity-60"
                  style={{
                    background: 'linear-gradient(180deg, #fff0b8 0%, #f5cf63 36%, #d9a53a 72%, #b78426 100%)',
                    color: '#2a1a02',
                    boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.7)',
                  }}
                >
                  {isProcessing
                    ? t('talisman.processing')
                    : t('talisman.payPi').replace('{price}', String(selectedItem.pricePi))}
                </button>
                <p className="text-center text-[10px] leading-snug text-[#cfc4ea]">
                  {t('talisman.piOnlyNote')}
                </p>
              </>
            ) : (
              <>
                <button
                  type="button"
                  data-talisman-pay="points"
                  data-talisman-product={`points:${selectedItem.pricePoints}`}
                  data-talisman-price={selectedItem.pricePoints}
                  disabled={isProcessing}
                  onClick={() => void handlePointsPay()}
                  className="w-full rounded-2xl px-4 py-3 text-[14px] font-black transition-all active:scale-[0.985] disabled:opacity-60"
                  style={{
                    background: 'linear-gradient(135deg, #7c3aed 0%, #c026d3 55%, #f59e0b 100%)',
                    color: '#fff9e8',
                    boxShadow: '0 10px 26px rgba(124,58,237,0.35), inset 0 1px 0 rgba(255,255,255,0.35)',
                  }}
                >
                  {isProcessing
                    ? t('talisman.processing')
                    : t('talisman.payPoints').replace('{price}', String(selectedItem.pricePoints))}
                </button>
                <div className="flex items-center justify-between text-[10px] text-[#cfc4ea]">
                  <span>{t('talisman.pointsNote')}</span>
                  <span className="font-bold text-[#ffe9a8]">
                    {t('talisman.pointsShort').replace('{points}', points.toLocaleString())}
                  </span>
                </div>
              </>
            )}

            {isOperator && (
              <button
                type="button"
                data-talisman-operator-preview="1"
                disabled={isProcessing}
                onClick={() => void openCleanImage(selectedItem, true)}
                className="w-full rounded-xl border px-3 py-2 text-[11.5px] font-bold transition-all active:scale-[0.99] disabled:opacity-60"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  borderColor: 'rgba(212,175,55,0.45)',
                  color: '#ffe9a8',
                }}
              >
                🛠 {t('talisman.operatorPreview')}
              </button>
            )}

            {payErrorKey && (
              <div
                className="rounded-xl p-2.5 text-[11px] leading-relaxed"
                style={{
                  background: 'rgba(244,63,94,0.12)',
                  border: '1px solid rgba(253,164,175,0.35)',
                  color: '#ffd8de',
                }}
              >
                <p>{t(payErrorKey)}</p>
                {payErrorDetail && (
                  <p className="mt-1 break-words font-mono text-[9.5px] opacity-75">{payErrorDetail}</p>
                )}
              </div>
            )}

            <p className="text-center text-[10px] leading-snug text-[#a99cc9]">
              {unlockedIds.includes(selectedItem.id)
                ? `✓ ${t('talisman.selected')}`
                : t('talisman.lockHint')}
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl p-5 text-center" style={CARD_STYLE}>
          <p className="text-2xl" aria-hidden>🧿</p>
          <p className="mt-1.5 text-[13px] font-bold" style={{ color: '#ffe9a8' }}>
            {t('talisman.customize')}
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#cfc4ea]">
            {t('talisman.subtitle')}
          </p>
          <p className="mt-2 text-[10.5px] font-semibold text-[#f6d98a]">
            {t('talisman.freePreview')}
          </p>
        </div>
      )}

      {/* ── 포인트 부족 모달 (기존 재사용) — 카드 밖(body)으로 포털 ── */}
      {typeof document !== 'undefined' &&
        createPortal(
          <PointsInsufficientModal
            isOpen={showPointsModal}
            onClose={() => setShowPointsModal(false)}
            currentPoints={points}
            requiredPoints={selectedItem?.pricePoints ?? 50}
            onWatchAd={() => {
              setShowPointsModal(false)
              window.location.href = '/user-profile#bonus'
            }}
            onBuyPi={() => {
              setShowPointsModal(false)
              window.location.href = '/user-profile#pi-charge'
            }}
          />,
          document.body
        )}

      {/* ── 결제 후 깨끗한 원본 모달 — 카드 밖(body)으로 포털 ──── */}
      {cleanImage && typeof document !== 'undefined' && createPortal((
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-3 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={t('talisman.cleanTitle')}
          data-talisman-clean-modal="1"
        >
          <div
            className="max-h-[94vh] w-full max-w-[400px] overflow-y-auto rounded-3xl p-3.5"
            style={{
              background: 'linear-gradient(180deg, rgba(22,20,58,0.98) 0%, rgba(8,10,30,0.99) 100%)',
              border: '1.5px solid rgba(251,191,36,0.6)',
              boxShadow: '0 24px 70px rgba(0,0,0,0.7)',
            }}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-[0.14em] text-[#f7e7a8]">
                  {cleanImage.operator ? t('talisman.operatorPreview') : t('talisman.paySuccess')}
                </p>
                <h4 className="truncate text-[15px] font-black text-[#ffe9a8]">
                  {t('talisman.cleanTitle')}
                </h4>
              </div>
              <button
                type="button"
                data-talisman-clean-close="1"
                onClick={() => setCleanImage(null)}
                className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(212,175,55,0.4)',
                  color: '#ffe9a8',
                }}
              >
                {t('talisman.close')}
              </button>
            </div>

            <div
              className="overflow-hidden rounded-2xl"
              style={{ border: '1px solid rgba(212,175,55,0.45)' }}
            >
              <img
                data-talisman-clean-image="1"
                src={cleanImage.url}
                alt={`${t(cleanImage.item.nameKey)} ${t('talisman.cleanTitle')}`}
                className="block aspect-[9/16] w-full object-contain"
              />
            </div>

            <p className="mt-2 text-center text-[10.5px] leading-relaxed text-[#d6c8a2]">
              {t('talisman.longPressHint')}
            </p>

            <div className="mt-2.5 grid grid-cols-1 gap-2">
              <button
                type="button"
                data-talisman-download="1"
                onClick={() => void handleDownload()}
                className="w-full rounded-2xl px-4 py-3 text-[13.5px] font-black transition-all active:scale-[0.985]"
                style={{
                  background: 'linear-gradient(180deg, #fff0b8 0%, #f5cf63 36%, #d9a53a 72%, #b78426 100%)',
                  color: '#2a1a02',
                  boxShadow: '0 10px 24px rgba(212,175,55,0.32), inset 0 1px 0 rgba(255,255,255,0.7)',
                }}
              >
                ⬇ {t('talisman.download')}
              </button>
              <p className="text-center text-[10px] text-[#bfb3dd]">
                📱 {t('talisman.longPress')} · {cleanImage.serial}
              </p>
            </div>
          </div>
        </div>
      ), document.body)}
    </div>
  )
}
