'use client'

/**
 * 3탄 · 2027 맞춤 행운 부적 (Fortune Talisman)
 *
 * 정책 (오빠 확정):
 *  - 결제 전: 워터마크 미리보기만 표시, 원본 저장·우클릭 잠금.
 *  - 결제 후: 깨끗한 1080×1920 PNG 원본 — 서버 https 다운로드(POST /api/share-card) +
 *    모바일 WebView(Pi Browser) 대응 모달(주소 복사·브라우저로 열기·화면 맞춤 보기 페이지).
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

/** POST /api/share-card 응답 — 서버에 임시 보관된 부적 PNG의 https 주소들 */
interface CleanShareRemote {
  id: string
  downloadUrl: string
  viewUrl: string
  pageUrl: string
}

/** 숨겨진 <a download>를 눌러 저장을 시도한다(일부 WebView는 이 클릭을 막는다). */
function clickDownloadAnchor(href: string, filename: string): void {
  try {
    const a = document.createElement('a')
    a.href = href
    a.download = filename
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  } catch (error) {
    console.error('[talisman] download anchor failed', error)
  }
}

/** 클립보드 복사 — 모바일 WebView에서도 clipboard API 실패 시 textarea+execCommand로 폴백. */
async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      /* fall through to legacy copy */
    }
  }
  if (typeof document === 'undefined') return false
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.left = '-9999px'
    ta.style.top = '0'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    ta.setSelectionRange(0, ta.value.length)
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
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
  /** 서버(POST /api/share-card)가 돌려준 https 저장 주소 — 다운로드·주소 복사·브라우저 열기용 */
  const [cleanRemote, setCleanRemote] = useState<CleanShareRemote | null>(null)
  const [cleanUploading, setCleanUploading] = useState(false)
  const [cleanNotice, setCleanNotice] = useState('')
  const [isMobileUa, setIsMobileUa] = useState(false)
  const [showPointsModal, setShowPointsModal] = useState(false)
  const [isPreviewLoading, setIsPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState(false)

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const previewAreaRef = useRef<HTMLDivElement | null>(null)
  const shouldScrollToPreviewRef = useRef(false)
  const cleanGenRef = useRef(0)
  const cleanRemoteSourceRef = useRef<string | null>(null)
  const cleanUploadPromiseRef = useRef<Promise<CleanShareRemote | null> | null>(null)
  const cleanNoticeTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setIsPiEnv(isPiBrowserEnvironment())
    try {
      const ua = navigator.userAgent || ''
      setIsMobileUa(/Android|iPhone|iPad|iPod|Mobile|wv/i.test(ua))
    } catch {
      /* ignore */
    }
    return () => {
      if (cleanNoticeTimerRef.current) window.clearTimeout(cleanNoticeTimerRef.current)
    }
  }, [])

  const clearCleanNotice = useCallback(() => {
    if (cleanNoticeTimerRef.current) {
      window.clearTimeout(cleanNoticeTimerRef.current)
      cleanNoticeTimerRef.current = null
    }
    setCleanNotice('')
  }, [])

  const showCleanNotice = useCallback((msg: string) => {
    setCleanNotice(msg)
    if (cleanNoticeTimerRef.current) window.clearTimeout(cleanNoticeTimerRef.current)
    cleanNoticeTimerRef.current = window.setTimeout(() => setCleanNotice(''), 2600)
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

  /**
   * 부적 PNG를 서버(POST /api/share-card)에 임시 보관하고 https 주소를 받는다.
   * 같은 이미지(dataUrl)에 대해서는 한 번만 업로드한다.
   */
  const prepareCleanShareUrl = useCallback(
    async (dataUrl: string, item: TalismanItem, itemSerial: string): Promise<CleanShareRemote | null> => {
      if (cleanRemoteSourceRef.current === dataUrl && cleanUploadPromiseRef.current) {
        return cleanUploadPromiseRef.current
      }
      const gen = cleanGenRef.current
      const name = `destiny-talisman-${item.id}-${itemSerial}`
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const trimSlash = (p: string) => p.replace(/\/$/, '')
      const promise = (async (): Promise<CleanShareRemote | null> => {
        try {
          const res = await fetch('/api/share-card', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dataUrl, name }),
          })
          if (!res.ok) {
            console.error('[talisman] share card upload status', res.status)
            return null
          }
          const json = (await res.json()) as { id?: string; downloadUrl?: string; viewUrl?: string; pageUrl?: string }
          if (!json?.id || !json.downloadUrl || !json.viewUrl) return null
          const pageBase = typeof json.pageUrl === 'string' && json.pageUrl
            ? json.pageUrl
            : `${json.viewUrl}&page=1&name=${name}`
          const pageAbs = pageBase.startsWith('http') ? pageBase : `${trimSlash(origin)}${pageBase}`
          const pageUrl = `${pageAbs}${pageAbs.includes('?') ? '&' : '?'}lang=${encodeURIComponent(language)}`
          const remote: CleanShareRemote = {
            id: json.id,
            downloadUrl: json.downloadUrl.startsWith('http')
              ? json.downloadUrl
              : `${trimSlash(origin)}${json.downloadUrl}`,
            viewUrl: json.viewUrl.startsWith('http') ? json.viewUrl : `${trimSlash(origin)}${json.viewUrl}`,
            pageUrl,
          }
          // 모달을 닫았다 다시 연 뒤 늦게 도착한 응답은 버린다.
          if (cleanGenRef.current === gen) setCleanRemote(remote)
          return remote
        } catch (error) {
          console.error('[talisman] share card upload failed', error)
          return null
        }
      })()
      cleanRemoteSourceRef.current = dataUrl
      cleanUploadPromiseRef.current = promise
      setCleanUploading(true)
      void promise.finally(() => {
        if (cleanGenRef.current === gen) setCleanUploading(false)
      })
      return promise
    },
    [language]
  )

  const closeCleanModal = useCallback(() => {
    clearCleanNotice()
    cleanGenRef.current += 1
    cleanRemoteSourceRef.current = null
    cleanUploadPromiseRef.current = null
    setCleanRemote(null)
    setCleanUploading(false)
    setCleanImage(null)
  }, [clearCleanNotice])

  const openCleanImage = useCallback(
    async (item: TalismanItem, operator: boolean) => {
      if (!serial) return
      clearCleanNotice()
      cleanGenRef.current += 1
      cleanRemoteSourceRef.current = null
      cleanUploadPromiseRef.current = null
      setCleanRemote(null)
      setCleanUploading(false)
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
        // 원본이 만들어지면 곧바로 https 저장 주소를 백그라운드로 준비해 둔다.
        // (유료 결제 후 고객이 막히지 않도록 다운로드·주소 복사·브라우저 열기 버튼이 바로 동작)
        void prepareCleanShareUrl(url, item, serial)
      } catch (error) {
        console.error('[talisman] clean image render failed', error)
        setPayErrorKey('talisman.downloadError')
        setPayErrorDetail(error instanceof Error ? error.message : 'CLEAN_RENDER_FAILED')
      } finally {
        setIsProcessing(false)
      }
    },
    [clearCleanNotice, displayName, ganji, prepareCleanShareUrl, serial, watermarkText, wishLine]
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
    const filename = talismanFileName(cleanImage.item, cleanImage.serial)
    let remote = cleanRemote
    if (!remote) remote = await prepareCleanShareUrl(cleanImage.url, cleanImage.item, cleanImage.serial)

    if (isPiEnv) {
      // WebView(Pi Browser)는 <a download>·이미지 길게 누르기를 막는 경우가 많다.
      // https 주소로 실제 다운로드를 한 번 시도하고, 같은 주소를 클립보드에 복사해 둔다.
      if (!remote) {
        showCleanNotice(t('talisman.urlError'))
        return
      }
      clickDownloadAnchor(remote.downloadUrl, filename)
      const copied = await copyTextToClipboard(remote.downloadUrl)
      showCleanNotice(copied ? t('talisman.urlCopied') : remote.downloadUrl)
      return
    }

    // Play 스토어·일반 웹: https 주소가 준비됐으면 그것으로, 아직이면 data URL을 blob으로 저장한다.
    if (remote) {
      clickDownloadAnchor(remote.downloadUrl, filename)
      return
    }
    try {
      const response = await fetch(cleanImage.url)
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      clickDownloadAnchor(objectUrl, filename)
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 5000)
      if (isMobileUa) showCleanNotice(t('talisman.longPressHint'))
    } catch (error) {
      console.error('[talisman] download failed', error)
      setPayErrorKey('talisman.downloadError')
    }
  }, [cleanImage, cleanRemote, isPiEnv, isMobileUa, prepareCleanShareUrl, showCleanNotice, t])

  /** 모달의 '주소 복사' 버튼 — https 저장 주소를 클립보드에 넣는다. */
  const handleCopyCleanUrl = useCallback(async () => {
    if (!cleanImage) return
    let remote = cleanRemote
    if (!remote) remote = await prepareCleanShareUrl(cleanImage.url, cleanImage.item, cleanImage.serial)
    if (!remote) {
      showCleanNotice(t('talisman.urlError'))
      return
    }
    const copied = await copyTextToClipboard(remote.downloadUrl)
    showCleanNotice(copied ? t('talisman.urlCopied') : remote.downloadUrl)
  }, [cleanImage, cleanRemote, prepareCleanShareUrl, showCleanNotice, t])

  /** 모달의 '브라우저로 열기' — 화면 맞춤 HTML 보기 페이지(pageUrl)를 연다(확대·잘림 방지). */
  const handleOpenCleanUrl = useCallback(async () => {
    if (!cleanImage) return
    let remote = cleanRemote
    if (!remote) remote = await prepareCleanShareUrl(cleanImage.url, cleanImage.item, cleanImage.serial)
    if (!remote) {
      showCleanNotice(t('talisman.urlError'))
      return
    }
    try {
      window.open(remote.pageUrl, '_blank', 'noopener,noreferrer')
    } catch (error) {
      console.error('[talisman] open share url failed', error)
    }
  }, [cleanImage, cleanRemote, prepareCleanShareUrl, showCleanNotice, t])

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
                onClick={closeCleanModal}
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
              className="flex justify-center overflow-hidden rounded-2xl bg-[#060818]"
              style={{ border: '1px solid rgba(212,175,55,0.45)' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                data-talisman-clean-image="1"
                src={isPiEnv && cleanRemote ? cleanRemote.viewUrl : cleanImage.url}
                alt={`${t(cleanImage.item.nameKey)} ${t('talisman.cleanTitle')}`}
                className="block h-auto max-h-[44dvh] w-auto max-w-full object-contain"
                style={{ WebkitTouchCallout: 'default', userSelect: 'auto' }}
              />
            </div>

            {isPiEnv ? (
              <>
                {/* Android WebView(예: Pi Browser)는 data: 이미지 길게 누르기를 막으므로
                    거짓 안내('길게 눌러 저장') 대신 실제 저장 경로를 보여 준다. */}
                <p
                  data-talisman-clean-hint="1"
                  dir="auto"
                  className="mt-2 text-center text-[10.5px] leading-relaxed text-[#d6c8a2]"
                >
                  {t('talisman.webviewHint')}
                </p>
                {cleanUploading && !cleanRemote && (
                  <p
                    data-talisman-clean-preparing="1"
                    role="status"
                    aria-live="polite"
                    dir="auto"
                    className="mt-1 text-center text-[10.5px] leading-relaxed text-[#f7e7a8]"
                  >
                    {t('talisman.preparingUrl')}
                  </p>
                )}
              </>
            ) : isMobileUa ? (
              <p
                data-talisman-clean-hint="1"
                dir="auto"
                className="mt-2 text-center text-[10.5px] leading-relaxed text-[#d6c8a2]"
              >
                {t('talisman.longPressHint')}
              </p>
            ) : null}

            {cleanNotice && (
              <div
                role="status"
                aria-live="polite"
                data-talisman-clean-toast="1"
                dir="auto"
                className="mt-2 w-full rounded-xl px-3 py-2 text-center text-[11.5px] font-extrabold leading-snug"
                style={{
                  background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 68%, #c99a24 100%)',
                  color: '#2a1a03',
                  border: '1px solid rgba(255,246,208,0.9)',
                  boxShadow: '0 8px 22px rgba(251,191,36,0.34)',
                  overflowWrap: 'anywhere',
                }}
              >
                {cleanNotice}
              </div>
            )}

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
              {isPiEnv && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-talisman-copy-url="1"
                    onClick={() => void handleCopyCleanUrl()}
                    className="rounded-xl px-3 py-2 text-[12px] font-extrabold transition-all active:scale-[0.985]"
                    style={{
                      background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                      border: '1.3px solid rgba(212,175,55,0.6)',
                      color: '#ffe9a8',
                    }}
                  >
                    ⧉ {t('talisman.copyUrl')}
                  </button>
                  <a
                    data-talisman-open-url="1"
                    href={cleanRemote ? cleanRemote.pageUrl : undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (cleanRemote) return
                      e.preventDefault()
                      void handleOpenCleanUrl()
                    }}
                    className="flex items-center justify-center rounded-xl px-3 py-2 text-[12px] font-extrabold no-underline transition-all active:scale-[0.985]"
                    style={{
                      background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                      border: '1.3px solid rgba(212,175,55,0.6)',
                      color: '#ffe9a8',
                      opacity: cleanRemote ? 1 : 0.72,
                    }}
                  >
                    ↗ {t('talisman.openUrl')}
                  </a>
                </div>
              )}
              <p className="text-center text-[10px] text-[#bfb3dd]">
                {isPiEnv ? cleanImage.serial : `📱 ${t('talisman.longPress')} · ${cleanImage.serial}`}
              </p>
            </div>
          </div>
        </div>
      ), document.body)}
    </div>
  )
}
