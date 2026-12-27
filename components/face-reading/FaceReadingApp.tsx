'use client'

/**
 * 🔮 AI 관상 (얼굴형 · 오행상) — 앱 본체
 * ─────────────────────────────────────────────────────────────────────────────
 * 4화면: 진입(entry) → 분석(scanning) → 결과(result), 그리고 사진 없이 고르는
 * 선택형(manual) 모드.
 *
 * · 사진 모드: MediaPipe Face Landmarker 를 브라우저에서만 돌려 468 특징점을 뽑고,
 *   원본 사진은 서버로 보내지 않으며 분석 직후 object URL·캔버스를 해제한다.
 * · 엔진 로드 실패·얼굴 미인식·사진 오류 때는 안내 카드와 함께 선택형 모드로 바로 전환.
 * · 결과 카드 저장·공유: 1080×1920 PNG → 기존 POST /api/share-card → ?page=1 보기 페이지.
 * · 17개국어 문구는 `getFaceReadingCopy(language)` (하드코딩 한글 0).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/header'
import { BottomNav } from '@/components/bottom-nav'
import { useLanguage } from '@/lib/language-context'
import { usePoints } from '@/lib/points-context'
import { usePointsExemption } from '@/lib/use-points-exemption'
import { usePremium } from '@/lib/use-premium'
import { shouldSkipFortunePointCharge } from '@/lib/premium-access'
import { PointsInsufficientModal } from '@/components/points-insufficient-modal'
import { getFaceReadingCopy, fillTemplate } from '@/lib/i18n/face-reading'
import {
  FACE_READING_COST,
  ELEMENT_BAR_FROM,
  ELEMENT_COLORS,
  ELEMENT_HANJA,
  ELEMENT_KEYS,
  FACE_SHAPE_KEYS,
  EYE_KEYS,
  NOSE_KEYS,
  JAW_KEYS,
  computeManualResult,
  computePhotoResult,
  elementOfSubtype,
  rankedElements,
  samjeongBand,
  measureBands,
  type FaceReadingResult,
  type ManualChoices,
  type FaceShapeKey,
  type EyeKey,
  type NoseKey,
  type JawKey,
} from '@/lib/face-reading'
import {
  detectFaceWithRetries,
  fileToScaledCanvas,
  getFaceLandmarker,
} from '@/lib/face-reading-mediapipe'
import { measurePhotoQuality } from '@/lib/vision-photo-utils'
import { buildFaceReadingCardPng } from '@/lib/face-reading-share-card'
import { saveOrSharePngFile, shareSaveHint } from '@/lib/share-save'
import FaceCameraModal from './FaceCameraModal'
import { useBackLayer } from '@/lib/back-nav'
import {
  FaceArt,
  Stars,
  ZodiacRing,
  ScanArt,
  RadarChart,
  IconCamera,
  IconImage,
  IconLock,
  IconSpark,
  IconBack,
  IconShare,
  IconSoftFace,
  IconFaceTag,
  IconElement,
  IconChart,
  IconWealth,
  IconLove,
  IconPeople,
  IconDownload,
  IconClose,
  IconHome,
  IconAgain,
} from './art'
import './face-reading.css'

type Step = 'entry' | 'scanning' | 'manual' | 'result'
type ScanError = 'cdn' | 'noface' | 'image' | null
type ScanHint = 'dark' | 'blur' | 'close' | null
type Stage = 'load' | 'find' | 'measure'

type ShareCardRemote = {
  id: string
  downloadUrl: string
  viewUrl: string
  pageUrl: string
}

function releaseCanvas(canvas: HTMLCanvasElement | null) {
  if (!canvas) return
  try {
    canvas.width = 1
    canvas.height = 1
  } catch {
    /* ignore */
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fallback */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.top = '-1000px'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    ta.setSelectionRange(0, text.length)
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

function Subbar({
  title,
  backLabel,
  onBack,
  pill,
  onShare,
  shareLabel,
}: {
  title: string
  backLabel: string
  onBack: () => void
  pill?: string
  onShare?: () => void
  shareLabel?: string
}) {
  return (
    <div className="fr-subbar">
      <button type="button" className="fr-back-btn" onClick={onBack} aria-label={backLabel}>
        <IconBack />
      </button>
      <div className="fr-subbar-title">{title}</div>
      {pill && <span className="fr-subbar-pill">{pill}</span>}
      {onShare && (
        <button type="button" className="fr-subbar-icon-btn" onClick={onShare} aria-label={shareLabel || 'share'}>
          <IconShare />
        </button>
      )}
    </div>
  )
}

export default function FaceReadingApp() {
  const { language } = useLanguage()
  const copy = useMemo(() => getFaceReadingCopy(language), [language])
  const rtl = language === 'ar'
  const textDir = rtl ? 'rtl' : 'ltr'

  const [step, setStep] = useState<Step>('entry')
  const [result, setResult] = useState<FaceReadingResult | null>(null)
  // 앱 안 실시간 카메라 모달(금빛 얼굴 가이드) — 닫히면 스트림 해제
  const [cameraOpen, setCameraOpen] = useState(false)

  // 사진 분석 상태
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState<Stage>('load')
  const [scanError, setScanError] = useState<ScanError>(null)
  // 얼굴을 못 찾았을 때의 원인 안내 — 너무 어두움 / 흔들림 / 얼굴이 작음
  const [scanHint, setScanHint] = useState<ScanHint>(null)
  const runIdRef = useRef(0)
  const lastFileRef = useRef<File | null>(null)
  const cameraInputRef = useRef<HTMLInputElement | null>(null)
  const galleryInputRef = useRef<HTMLInputElement | null>(null)

  // 선택형 모드
  const [choices, setChoices] = useState<Partial<ManualChoices>>({})
  const [showNeed, setShowNeed] = useState(false)

  // ── 포인트 잠금(Play 판): 결과 열람 시 30P 차감 ────────────────────────────
  const { deductPoints, hasEnoughPoints, points } = usePoints()
  const { premium } = usePremium()
  const isPointsExempt = usePointsExemption()
  const skipPointCharge = isPointsExempt || shouldSkipFortunePointCharge(premium, 'myungli')
  const [showPointsModal, setShowPointsModal] = useState(false)

  /** 사진 스캔 전 잔액 확인(부족하면 스캔 시작 전에 모달) */
  const ensureFacePointsReady = useCallback((): boolean => {
    if (skipPointCharge) return true
    if (!hasEnoughPoints(FACE_READING_COST)) {
      setShowPointsModal(true)
      return false
    }
    return true
  }, [skipPointCharge, hasEnoughPoints])

  /** 결과 보기 시점 — 충분하면 30P 차감 후 true */
  const chargeFaceResult = useCallback((): boolean => {
    if (skipPointCharge) return true
    if (!hasEnoughPoints(FACE_READING_COST)) {
      setShowPointsModal(true)
      return false
    }
    if (
      !deductPoints(FACE_READING_COST, {
        point_type: 'fortune_face',
        description: 'AI face reading result',
      })
    ) {
      setShowPointsModal(true)
      return false
    }
    return true
  }, [skipPointCharge, hasEnoughPoints, deductPoints])

  // 공유 모달
  const [shareOpen, setShareOpen] = useState(false)
  const [shareBusy, setShareBusy] = useState(false)
  const [shareError, setShareError] = useState(false)
  const [shareDataUrl, setShareDataUrl] = useState<string | null>(null)
  const [shareRemote, setShareRemote] = useState<ShareCardRemote | null>(null)
  const [shareUploading, setShareUploading] = useState(false)
  const [shareUploadFailed, setShareUploadFailed] = useState(false)
  const [canNativeShare, setCanNativeShare] = useState(false)
  const sharePromiseRef = useRef<Promise<ShareCardRemote | null> | null>(null)
  const shareSourceRef = useRef<string | null>(null)
  const shareGenRef = useRef(0)
  const [notice, setNotice] = useState<string | null>(null)
  const noticeTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [])

  // 화면이 바뀌면 맨 위로
  useEffect(() => {
    try {
      window.scrollTo({ top: 0, behavior: 'auto' })
    } catch {
      /* ignore */
    }
  }, [step])

  // 스캔 중 진행률을 단계 상한까지 부드럽게 올린다.
  useEffect(() => {
    if (step !== 'scanning' || scanError) return
    const id = window.setInterval(() => {
      setProgress((p) => {
        const cap = stage === 'load' ? 36 : stage === 'find' ? 74 : 96
        if (p >= cap) return p
        return Math.min(cap, p + Math.max(0.35, (cap - p) * 0.07))
      })
    }, 130)
    return () => window.clearInterval(id)
  }, [step, scanError, stage])

  const showNotice = useCallback((msg: string) => {
    setNotice(msg)
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current)
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null)
      noticeTimerRef.current = null
    }, 2600)
  }, [])

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current)
    }
  }, [])

  const cancelScan = useCallback(() => {
    runIdRef.current += 1
    lastFileRef.current = null
    setScanError(null)
    setScanHint(null)
    setProgress(0)
    setStage('load')
    setStep('entry')
  }, [])

  const startPhotoAnalysis = useCallback((file: File) => {
    // 스캔 전에 30P 잔액부터 확인 — 부족하면 스캔을 시작하지 않고 모달을 연다.
    if (!ensureFacePointsReady()) return
    const runId = ++runIdRef.current
    lastFileRef.current = file
    setResult(null)
    setScanError(null)
    setScanHint(null)
    setStage('load')
    setProgress(8)
    setStep('scanning')

    void (async () => {
      let canvas: HTMLCanvasElement | null = null
      try {
        // 1) 엔진(모델·WASM) 준비 — CDN 실패 시 'cdn' 안내
        try {
          await getFaceLandmarker()
        } catch (err) {
          console.error('[face-reading] engine load failed', err)
          if (runIdRef.current === runId) setScanError('cdn')
          return
        }
        if (runIdRef.current !== runId) return
        setProgress(36)
        setStage('find')

        // 2) 사진을 기기 안 캔버스로만 올린다(최대 720px · EXIF 회전 반영) — 서버 전송 없음
        try {
          canvas = await fileToScaledCanvas(file)
        } catch (err) {
          console.error('[face-reading] image decode failed', err)
          if (runIdRef.current === runId) setScanError('image')
          return
        }
        if (runIdRef.current !== runId) {
          releaseCanvas(canvas)
          return
        }
        setProgress(50)

        // 3) 기기 안 추론 — 원본 → 명암 보정 → 중앙 줌 → 회전 재시도 포함
        let hit: Awaited<ReturnType<typeof detectFaceWithRetries>> = null
        try {
          hit = await detectFaceWithRetries(canvas)
        } catch (err) {
          console.error('[face-reading] detect failed', err)
          releaseCanvas(canvas)
          canvas = null
          if (runIdRef.current === runId) setScanError('cdn')
          return
        }
        if (runIdRef.current !== runId) {
          releaseCanvas(canvas)
          return
        }
        const landmarks = hit?.landmarks ?? null
        if (!landmarks) {
          // 실패 원인을 진단해 한 번에 다시 찍을 수 있게 안내한다.
          const quality = measurePhotoQuality(canvas)
          releaseCanvas(canvas)
          canvas = null
          setProgress(100)
          setScanHint(quality.tooDark ? 'dark' : quality.tooBlurry ? 'blur' : 'close')
          setScanError('noface')
          return
        }

        // 4) 비율 → 오행 점수
        setStage('measure')
        setProgress(78)
        const width = canvas.width
        const height = canvas.height
        const computed = computePhotoResult(landmarks, width, height)
        // 원본이 담긴 캔버스는 여기서 바로 메모리에서 해제한다.
        releaseCanvas(canvas)
        canvas = null
        if (!computed) {
          setScanHint('close')
          setScanError('noface')
          return
        }
        setProgress(100)
        await new Promise((r) => window.setTimeout(r, 380))
        if (runIdRef.current !== runId) return
        // 결과를 보여 주기 직전에 30P 확인·차감 — 부족하면 결과를 열지 않는다.
        if (!chargeFaceResult()) return
        // 성공하면 사진 참조도 더 이상 들고 있지 않는다.
        lastFileRef.current = null
        setResult(computed)
        setStep('result')
      } catch (err) {
        console.error('[face-reading] analysis failed', err)
        releaseCanvas(canvas)
        if (runIdRef.current === runId) setScanError('cdn')
      }
    })()
  }, [ensureFacePointsReady, chargeFaceResult])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.currentTarget
      const file = input.files?.[0]
      input.value = ''
      if (!file) return
      if (!file.type || !file.type.startsWith('image/')) {
        runIdRef.current += 1
        lastFileRef.current = null
        setResult(null)
        setProgress(0)
        setScanHint(null)
        setScanError('image')
        setStep('scanning')
        return
      }
      startPhotoAnalysis(file)
    },
    [startPhotoAnalysis],
  )

  const retryLastPhoto = useCallback(() => {
    const file = lastFileRef.current
    if (file) {
      startPhotoAnalysis(file)
    } else {
      galleryInputRef.current?.click()
    }
  }, [startPhotoAnalysis])

  /* ── 카메라 모달 ↔ 기존 촬영·앨범 폴백 ─────────────────────── */

  const openCamera = useCallback(() => {
    if (!ensureFacePointsReady()) return
    setCameraOpen(true)
  }, [ensureFacePointsReady])

  const closeCamera = useCallback(() => {
    setCameraOpen(false)
  }, [])

  const handleCameraCapture = useCallback(
    (file: File) => {
      setCameraOpen(false)
      startPhotoAnalysis(file)
    },
    [startPhotoAnalysis],
  )

  const handleCameraAlbum = useCallback(() => {
    setCameraOpen(false)
    galleryInputRef.current?.click()
  }, [])

  const handleCameraNative = useCallback(() => {
    setCameraOpen(false)
    cameraInputRef.current?.click()
  }, [])

  const goManual = useCallback(() => {
    runIdRef.current += 1
    lastFileRef.current = null
    setScanError(null)
    setScanHint(null)
    setShowNeed(false)
    setStep('manual')
  }, [])

  const handleCameraManual = useCallback(() => {
    setCameraOpen(false)
    goManual()
  }, [goManual])

  const submitManual = useCallback(() => {
    const { face, eyes, nose, jaw } = choices
    if (!face || !eyes || !nose || !jaw) {
      setShowNeed(true)
      return
    }
    setShowNeed(false)
    if (!chargeFaceResult()) return
    setResult(computeManualResult({ face, eyes, nose, jaw }))
    setStep('result')
  }, [choices, chargeFaceResult])

  const resetToEntry = useCallback(() => {
    runIdRef.current += 1
    lastFileRef.current = null
    setResult(null)
    setProgress(0)
    setScanError(null)
    setScanHint(null)
    setStage('load')
    setChoices({})
    setShowNeed(false)
    setStep('entry')
  }, [])

  /* ── 공유 카드 ─────────────────────────────────────────────── */

  const prepareShareUrl = useCallback(
    async (dataUrl: string): Promise<ShareCardRemote | null> => {
      if (shareSourceRef.current === dataUrl && sharePromiseRef.current) {
        return sharePromiseRef.current
      }
      const gen = shareGenRef.current
      const el = result ? elementOfSubtype(result.subtype) : 'x'
      const name = `destiny-tarot-face-${el}`
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const trimSlash = (p: string) => p.replace(/\/$/, '')
      setShareUploading(true)
      setShareUploadFailed(false)

      const promise = (async (): Promise<ShareCardRemote | null> => {
        try {
          const res = await fetch('/api/share-card', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dataUrl, name }),
          })
          if (!res.ok) {
            console.error('[face-reading] share card upload status', res.status)
            if (shareGenRef.current === gen) setShareUploadFailed(true)
            return null
          }
          const json = (await res.json()) as {
            id?: string
            downloadUrl?: string
            viewUrl?: string
            pageUrl?: string
          }
          if (!json?.id || !json.downloadUrl || !json.viewUrl) {
            if (shareGenRef.current === gen) setShareUploadFailed(true)
            return null
          }
          const pageBase =
            typeof json.pageUrl === 'string' && json.pageUrl
              ? json.pageUrl
              : `${json.viewUrl}&page=1&name=${name}`
          const pageAbs = pageBase.startsWith('http') ? pageBase : `${trimSlash(origin)}${pageBase}`
          const pageUrl = `${pageAbs}${pageAbs.includes('?') ? '&' : '?'}lang=${encodeURIComponent(language)}`
          const remote: ShareCardRemote = {
            id: json.id,
            downloadUrl: json.downloadUrl.startsWith('http')
              ? json.downloadUrl
              : `${trimSlash(origin)}${json.downloadUrl}`,
            viewUrl: json.viewUrl.startsWith('http') ? json.viewUrl : `${trimSlash(origin)}${json.viewUrl}`,
            pageUrl,
          }
          if (shareGenRef.current === gen) setShareRemote(remote)
          return remote
        } catch (err) {
          console.error('[face-reading] share card upload failed', err)
          if (shareGenRef.current === gen) setShareUploadFailed(true)
          return null
        }
      })()

      shareSourceRef.current = dataUrl
      sharePromiseRef.current = promise
      void promise.finally(() => {
        if (shareGenRef.current === gen) setShareUploading(false)
      })
      return promise
    },
    [result, language],
  )

  const openShareModal = useCallback(async () => {
    if (!result) return
    shareGenRef.current += 1
    const gen = shareGenRef.current
    shareSourceRef.current = null
    sharePromiseRef.current = null
    setShareRemote(null)
    setShareUploading(false)
    setShareUploadFailed(false)
    setShareOpen(true)
    setShareError(false)
    setShareBusy(true)
    setShareDataUrl(null)
    try {
      const url = buildFaceReadingCardPng(result, copy, language)
      if (!url) throw new Error('no canvas')
      if (shareGenRef.current !== gen) return
      setShareDataUrl(url)
      setShareBusy(false)
      void prepareShareUrl(url)
    } catch (err) {
      console.error('[face-reading] share card build failed', err)
      if (shareGenRef.current === gen) {
        setShareError(true)
        setShareBusy(false)
      }
    }
  }, [result, copy, language, prepareShareUrl])

  const closeShareModal = useCallback(() => {
    shareGenRef.current += 1
    shareSourceRef.current = null
    sharePromiseRef.current = null
    setShareRemote(null)
    setShareUploading(false)
    setShareUploadFailed(false)
    setShareOpen(false)
  }, [])

  // ── 폰 뒤로가기: 관상 흐름(실시간 카메라 → 분석 → 수동 선택 → 결과)을
  //    한 겹으로 묶어 한 단계씩만 되돌린다. 카메라가 열려 있으면 카메라만 닫힌다. ──
  const handleFaceFlowBack = useCallback(() => {
    if (cameraOpen) {
      closeCamera()
      return
    }
    if (step === 'scanning') {
      cancelScan()
      return
    }
    resetToEntry()
  }, [cameraOpen, step, closeCamera, cancelScan, resetToEntry])
  useBackLayer(cameraOpen || step !== 'entry', handleFaceFlowBack)
  useBackLayer(shareOpen, () => closeShareModal())

  const clickDownloadAnchor = useCallback((href: string, filename: string) => {
    try {
      const a = document.createElement('a')
      a.href = href
      a.download = filename
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (err) {
      console.error('[face-reading] download failed', err)
    }
  }, [])

  const ensureRemote = useCallback(async (): Promise<ShareCardRemote | null> => {
    if (shareRemote) return shareRemote
    if (shareDataUrl) {
      const remote = await prepareShareUrl(shareDataUrl)
      if (remote) setShareRemote(remote)
      return remote
    }
    return null
  }, [shareRemote, shareDataUrl, prepareShareUrl])

  const handleSavePng = useCallback(async () => {
    if (!shareDataUrl || !result) return
    const filename = `destiny-tarot-face-${elementOfSubtype(result.subtype)}.png`
    let remote = shareRemote
    // 업로드가 빠르면 서버 PNG(https)로, 아직이면 data URL 로 즉시 저장한다.
    if (!remote && !shareUploadFailed) {
      remote = await Promise.race([
        ensureRemote(),
        new Promise<null>((r) => window.setTimeout(() => r(null), 4000)),
      ])
    }
    // Android WebView(Play 앱)는 <a download> 가 씹힌다 → navigator.share(파일) 우선,
    // 실패 시 ?dl=1 시도 + 길게 눌러 저장/주소 복사 안내 토스트.
    const outcome = await saveOrSharePngFile({
      dataUrl: shareDataUrl,
      downloadUrl: remote?.downloadUrl ?? null,
      fileName: filename,
    })
    if (outcome === 'shared') {
      showNotice(copy.share.copied)
      return
    }
    if (outcome === 'cancelled' || outcome === 'saved') return
    showNotice(shareSaveHint(language))
  }, [shareDataUrl, shareRemote, shareUploadFailed, ensureRemote, result, showNotice, copy, language])

  const handleOpenSharePage = useCallback(async () => {
    const remote = await ensureRemote()
    if (!remote) {
      showNotice(copy.share.uploadError)
      return
    }
    try {
      // Android WebView(Play 앱)는 새 창 대신 같은 창으로 이동해야 히스토리가 남는다.
      window.location.href = remote.pageUrl
    } catch (err) {
      console.error('[face-reading] open share page failed', err)
    }
  }, [ensureRemote, showNotice, copy])

  const handleCopyLink = useCallback(async () => {
    const remote = await ensureRemote()
    if (!remote) {
      showNotice(copy.share.uploadError)
      return
    }
    const copied = await copyTextToClipboard(remote.pageUrl)
    showNotice(copied ? copy.share.copied : remote.pageUrl)
  }, [ensureRemote, showNotice, copy])

  const handleNativeShare = useCallback(async () => {
    if (!shareDataUrl || !result) return
    const remote = await ensureRemote()
    const link = remote?.pageUrl ?? (typeof window !== 'undefined' ? window.location.href : '')
    const shareTitle = `${copy.share.cardTitle} · ${copy.subtypes[result.subtype].name}`
    const shareText = link ? `${shareTitle}\n${link}` : shareTitle
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const blob = await (await fetch(shareDataUrl)).blob()
        const file = new File([blob], 'destiny-tarot-face.png', { type: 'image/png' })
        const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean }
        if (nav.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: shareTitle, text: shareText })
          return
        }
      } catch {
        /* 파일 공유 실패 → 링크/텍스트 공유로 폴백 */
      }
      try {
        await navigator.share({ title: shareTitle, text: shareText })
        return
      } catch {
        /* 거절 → 클립보드 폴백 */
      }
    }
    const copied = await copyTextToClipboard(shareText)
    showNotice(copied ? copy.share.copied : copy.share.saveHint)
  }, [shareDataUrl, result, ensureRemote, copy, showNotice])

  /* ── 렌더 ─────────────────────────────────────────────────── */

  const bgOpacity = step === 'scanning' ? 0.22 : step === 'result' ? 0.24 : 0.3
  const bgTop = step === 'scanning' ? -60 : step === 'result' ? -56 : -34

  const hiddenInputs = (
    <>
      <input
        ref={cameraInputRef}
        className="fr-hidden-input"
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFileChange}
        tabIndex={-1}
        aria-hidden="true"
      />
      <input
        ref={galleryInputRef}
        className="fr-hidden-input"
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        tabIndex={-1}
        aria-hidden="true"
      />
    </>
  )

  /* ── 진입 화면 ─────────────────────────────────────────────── */
  const renderEntry = () => (
    <>
      <Header />
      <main className="fr-content fr-entry" dir={textDir}>
        <div className="fr-cat-head">
          <div className="fr-cat-emblem">相</div>
          <div className="fr-cat-title-wrap">
            <div className="fr-cat-title-line">
              <span className="fr-cat-title fr-gold-text">{copy.entry.title}</span>
              <span className="fr-cat-new">NEW</span>
            </div>
            <div className="fr-cat-sub">{copy.entry.subtitle}</div>
          </div>
          <div className="fr-cat-free">✓ {copy.entry.privacy3}</div>
        </div>

        <section className="fr-hero">
          <div className="fr-hero-copy">
            <div className="fr-hero-eyebrow">{copy.entry.heroEyebrow}</div>
            <div className="fr-hero-h1">
              {copy.entry.heroTitle1}
              <b className="fr-gold-text">{copy.entry.heroTitle2}</b>
            </div>
            <div className="fr-hero-sub">{copy.entry.heroSub}</div>
            <div className="fr-hero-chips">
              <span className="fr-mini-chip">✦ {copy.entry.chipFast}</span>
              <span className="fr-mini-chip">{copy.entry.chipPoints}</span>
            </div>
          </div>
          <div className="fr-hero-art" aria-hidden="true">
            <div className="fr-medallion-glow" />
            <div className="fr-medallion">
              <div className="fr-face">
                <FaceArt id="fr-hero" />
              </div>
            </div>
            <span className="fr-art-spark a" />
            <span className="fr-art-spark b" />
          </div>
        </section>

        <div className="fr-privacy-badge">
          <IconLock size={13} />
          <span>{copy.entry.privacy1}</span>
          <span className="fr-sep">·</span>
          <span>{copy.entry.privacy2}</span>
          <span className="fr-sep">·</span>
          <span className="fr-free">{copy.entry.privacy3}</span>
        </div>

        <div className="fr-actions">
          <button
            type="button"
            className="fr-btn-gold"
            onClick={openCamera}
          >
            <IconCamera />
            <span>{copy.entry.camBtn}</span>
            {!skipPointCharge && <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.72 }}>· {FACE_READING_COST}P</span>}
          </button>
          <button
            type="button"
            className="fr-btn-glass"
            onClick={() => {
              if (ensureFacePointsReady()) galleryInputRef.current?.click()
            }}
          >
            <IconImage />
            <span>{copy.entry.pickBtn}</span>
            {!skipPointCharge && <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.72 }}>· {FACE_READING_COST}P</span>}
          </button>
          <div className="fr-action-note">{copy.entry.actionNote}</div>
        </div>

        <div className="fr-actions" style={{ marginTop: 8 }}>
          <button type="button" className="fr-btn-glass" onClick={goManual}>
            <IconSoftFace />
            <span>{copy.entry.manualBtn}</span>
            {!skipPointCharge && <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.72 }}>· {FACE_READING_COST}P</span>}
          </button>
          <div className="fr-manual-note">{copy.entry.manualNote}</div>
        </div>

        <div className="fr-section-head">
          <span className="fr-line" />
          <span className="fr-st">✦</span>
          <span className="fr-t">{copy.entry.sectionTitle}</span>
          <span className="fr-st">✦</span>
          <span className="fr-line r" />
        </div>

        <div className="fr-grid">
          <div className="fr-an-card">
            <div className="fr-an-icon"><IconFaceTag /></div>
            <div className="fr-an-text">
              <div className="fr-an-title">{copy.entry.cardFaceT}</div>
              <div className="fr-an-desc">{copy.entry.cardFaceD}</div>
            </div>
          </div>
          <div className="fr-an-card">
            <div className="fr-an-icon"><IconElement /></div>
            <div className="fr-an-text">
              <div className="fr-an-title">{copy.entry.cardElemT}</div>
              <div className="fr-an-desc">{copy.entry.cardElemD}</div>
            </div>
          </div>
          <div className="fr-an-card">
            <div className="fr-an-icon"><IconChart /></div>
            <div className="fr-an-text">
              <div className="fr-an-title">{copy.entry.cardBalanceT}</div>
              <div className="fr-an-desc">{copy.entry.cardBalanceD}</div>
            </div>
          </div>
          <div className="fr-an-card">
            <div className="fr-an-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2.8L14.1 8L19.7 8.4L15.4 12L16.8 17.5L12 14.5L7.2 17.5L8.6 12L4.3 8.4L9.9 8L12 2.8Z" stroke="#ffe9a8" strokeWidth="1.8" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="fr-an-text">
              <div className="fr-an-title">{copy.entry.cardFortuneT}</div>
              <div className="fr-an-desc">{copy.entry.cardFortuneD}</div>
            </div>
          </div>
        </div>

        <div className="fr-disclaimer">{copy.entry.disclaimer}</div>
      </main>
      <BottomNav />
    </>
  )

  /* ── 분석(스캐닝) 화면 ─────────────────────────────────────── */
  const renderScanning = () => {
    const err = scanError
    const errTitle = err === 'cdn' ? copy.scanning.errCdnTitle : err === 'noface' ? copy.scanning.errNoFaceTitle : err === 'image' ? copy.scanning.errImageTitle : ''
    const errBody = err === 'cdn' ? copy.scanning.errCdnBody : err === 'noface' ? copy.scanning.errNoFaceBody : err === 'image' ? copy.scanning.errImageBody : ''
    const errHint =
      err === 'noface'
        ? scanHint === 'dark'
          ? copy.scanning.tipDark
          : scanHint === 'blur'
            ? copy.scanning.tipBlur
            : copy.scanning.tipClose
        : ''
    const errEmoji = err === 'cdn' ? '📡' : err === 'noface' ? '🙈' : '🖼️'

    const headTitle = copy.scanning.headTitle
    const sp = headTitle.indexOf(' ')
    const headFirst = sp > 0 ? headTitle.slice(0, sp) : headTitle
    const headRest = sp > 0 ? headTitle.slice(sp) : ''

    const pct = Math.max(0, Math.min(100, Math.round(progress)))
    const pointCount = Math.min(468, Math.max(0, Math.round((468 * pct) / 100)))
    const stageText = stage === 'load' ? copy.scanning.stageLoad : stage === 'find' ? copy.scanning.stageFind : copy.scanning.stageMeasure

    return (
      <>
        <Subbar title={copy.scanning.barTitle} backLabel={copy.meta.back} onBack={cancelScan} pill="STEP 1 / 3" />
        <main className="fr-content fr-scan-wrap" dir={textDir} style={{ paddingBottom: 26 }}>
          <div className="fr-head">
            <h1>
              <span className="fr-gold-text">{headFirst}</span>
              {headRest}
            </h1>
            <p>{copy.scanning.headSub}</p>
          </div>

          {err ? (
            <div className="fr-glass-card fr-error-card" role="alert">
              <div className="fr-error-emoji" aria-hidden="true">{errEmoji}</div>
              <div className="fr-error-title">{errTitle}</div>
              <div className="fr-error-body">{errBody}</div>
              {errHint && (
                <div className="fr-error-hint" role="note">{errHint}</div>
              )}
              <div className="fr-error-actions">
                {err === 'noface' && (
                  <button type="button" className="fr-btn-gold" onClick={openCamera}>
                    <IconCamera />
                    <span>{copy.scanning.retake}</span>
                  </button>
                )}
                {err === 'cdn' && (
                  <button type="button" className="fr-btn-gold" onClick={retryLastPhoto}>
                    <IconAgain />
                    <span>{copy.scanning.retry}</span>
                  </button>
                )}
                {(err === 'noface' || err === 'cdn' || err === 'image') && (
                  <button
                    type="button"
                    className="fr-btn-glass"
                    onClick={() => galleryInputRef.current?.click()}
                  >
                    <IconImage />
                    <span>{copy.scanning.otherPhoto}</span>
                  </button>
                )}
                <button
                  type="button"
                  className={err === 'noface' || err === 'cdn' ? 'fr-btn-glass' : 'fr-btn-gold'}
                  onClick={goManual}
                >
                  <IconSoftFace />
                  <span>{copy.scanning.toManual}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="fr-scanner">
                <div className="fr-scanner-grid" />
                <ScanArt />
                <div className="fr-scanner-vignette" />
                <div className="fr-corner tl" /><div className="fr-corner tr" />
                <div className="fr-corner bl" /><div className="fr-corner br" />
                <div className="fr-hud-chip left"><span className="fr-hud-dot" />{copy.scanning.hudLeft}</div>
                <div className="fr-hud-chip right"><span className="fr-hud-dot amber" />{copy.scanning.hudRight}</div>
                <div className="fr-scan-beam" />
                <div className="fr-beam-tag">✦ {copy.scanning.beamTag}</div>
              </div>

              <div className="fr-glass-card fr-progress-card">
                <div className="fr-pg-row1">
                  <div className="fr-pg-title">{stageText}</div>
                  <div className="fr-pg-pct fr-gold-text">{pct}%</div>
                </div>
                <div className="fr-bar-track">
                  <div className="fr-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="fr-pg-row2">
                  <div className="fr-pg-count">{fillTemplate(copy.scanning.pgCount, { n: pointCount })}</div>
                  <div className="fr-pg-steps">
                    <span className={pct > 55 ? 'done' : ''}>{copy.scanning.stepFace} {pct > 55 ? '✓' : '○'}</span>
                    <span className="sep">·</span>
                    <span className={pct > 55 ? 'now' : ''}>{copy.scanning.stepElem} {pct > 55 ? '●' : '○'}</span>
                    <span className="sep">·</span>
                    <span>{copy.scanning.stepSam} ○</span>
                  </div>
                </div>
              </div>

              <div className="fr-privacy-pill">
                <IconLock size={11} />
                <span>{copy.scanning.privacy1}</span>
                <span className="dim">· {copy.scanning.privacy2}</span>
              </div>

              <button type="button" className="fr-cancel-btn" onClick={cancelScan}>
                <IconClose size={13} />
                <span>{copy.scanning.cancel}</span>
              </button>
            </>
          )}
        </main>
      </>
    )
  }

  /* ── 선택형(직접 고르기) 화면 ──────────────────────────────── */
  const renderManual = () => {
    const groups: {
      key: keyof ManualChoices
      label: string
      keys: string[]
    }[] = [
      { key: 'face', label: copy.manual.groupFace, keys: FACE_SHAPE_KEYS },
      { key: 'eyes', label: copy.manual.groupEyes, keys: EYE_KEYS },
      { key: 'nose', label: copy.manual.groupNose, keys: NOSE_KEYS },
      { key: 'jaw', label: copy.manual.groupJaw, keys: JAW_KEYS },
    ]
    return (
      <>
        <Subbar title={copy.manual.barTitle} backLabel={copy.meta.back} onBack={resetToEntry} pill="STEP 1 / 2" />
        <main className="fr-content fr-manual-wrap" dir={textDir}>
          <div className="fr-manual-head">
            <h1>{copy.manual.headTitle}</h1>
            <p>{copy.manual.headSub}</p>
          </div>

          {groups.map((g) => {
            const labels = copy.manual[g.key] as Record<string, string>
            const selected = choices[g.key]
            return (
              <section key={g.key} className="fr-glass-card fr-q-card">
                <div className="fr-q-title">{g.label}</div>
                <div className="fr-chips">
                  {g.keys.map((k) => {
                    const isSel = selected === k
                    return (
                      <button
                        key={k}
                        type="button"
                        className={`fr-chip${isSel ? ' selected' : ''}`}
                        aria-pressed={isSel}
                        onClick={() => {
                          setChoices((prev) => ({ ...prev, [g.key]: k as FaceShapeKey | EyeKey | NoseKey | JawKey }))
                          setShowNeed(false)
                        }}
                      >
                        {labels[k]}
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}

          {showNeed && <div className="fr-manual-need" role="alert">{copy.manual.needAll}</div>}

          <button type="button" className="fr-btn-gold fr-manual-submit" onClick={submitManual}>
            <IconSpark size={17} />
            <span>{copy.manual.submit}</span>
            {!skipPointCharge && <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.72 }}>· {FACE_READING_COST}P</span>}
          </button>
          <div className="fr-manual-privacy">{copy.manual.privacy}</div>
        </main>
      </>
    )
  }

  /* ── 결과 화면 ─────────────────────────────────────────────── */
  const renderResult = () => {
    if (!result) return null
    const el = result.element
    const elCopy = copy.elements[el]
    const st = copy.subtypes[result.subtype]
    const rankings = rankedElements(result.scores)
    const topEl = rankings[0]
    const radarLabels: Record<string, string> = {}
    ELEMENT_KEYS.forEach((k) => { radarLabels[k] = copy.elements[k].short })

    const m = result.measurements
    const rich = copy.rich
    const stRich = rich.subtypes[result.subtype]
    const fortRich = rich.fortunes[el]
    const samBand = samjeongBand(result.sanjeong)
    const bands = m ? measureBands(m) : null
    const measures = m && bands
      ? [
          { label: copy.result.mFaceRatio, value: m.faceRatio.toFixed(2), note: rich.measureRead.faceRatio[bands.faceRatio] },
          { label: copy.result.mEyeGap, value: m.eyeGap.toFixed(1), note: rich.measureRead.eyeGap[bands.eyeGap] },
          { label: copy.result.mEyeTilt, value: `${m.eyeTilt > 0 ? '+' : ''}${m.eyeTilt}°`, note: rich.measureRead.eyeTilt[bands.eyeTilt] },
          { label: copy.result.mNose, value: m.noseRatio.toFixed(2), note: rich.measureRead.nose[bands.nose] },
          { label: copy.result.mJaw, value: `${m.jawAngle}°`, note: rich.measureRead.jaw[bands.jaw] },
        ]
      : []

    return (
      <>
        <Subbar
          title={copy.result.barTitle}
          backLabel={copy.meta.back}
          onBack={resetToEntry}
          onShare={openShareModal}
          shareLabel={copy.meta.share}
        />
        <main className="fr-content fr-result-wrap" dir={textDir}>
          <section className="fr-result-card">
            <div className="fr-card-crest">✦</div>
            {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
              <svg key={c} className={`fr-corner-orn ${c}`} width="24" height="24" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                <path d="M2 24V8C2 4.7 4.7 2 8 2H24" stroke="#d4af37" strokeWidth="1.1" strokeOpacity="0.85" />
                <path d="M2 15C2 9.5 5.5 6 10 6C13 6 15 8 15 10.5C15 12.6 13.4 14 11.4 14C9.7 14 8.5 12.9 8.5 11.4" stroke="#d4af37" strokeWidth="0.9" strokeOpacity="0.7" />
                <circle cx="5" cy="5" r="1.4" fill="#fbbf24" />
              </svg>
            ))}

            <div className="fr-card-inner">
              <div className="fr-res-hero">
                <div className="fr-res-medallion">
                  <div className="fr-face"><FaceArt id="fr-res" /></div>
                  <div className="fr-seal">{ELEMENT_HANJA[el]}</div>
                </div>
                <div className="fr-res-head">
                  <div className="fr-res-eyebrow">{copy.result.eyebrow}</div>
                  <div className="fr-res-title">
                    <span className="fr-big fr-gold-text">{elCopy.title}</span>
                    <span className="fr-type-tag">{fillTemplate(copy.result.typeTag, { hanja: ELEMENT_HANJA[el] })}</span>
                  </div>
                  <div className="fr-res-subname"><span className="fr-mdot">·</span>{st.name}</div>
                  <div className="fr-res-tagline">{st.tagline}</div>
                  <div className="fr-res-chips">
                    {st.chips.map((chip, i) => (
                      <span key={i} className="fr-res-chip">{chip}</span>
                    ))}
                  </div>
                  <div className="fr-res-source">
                    {result.source === 'photo' ? copy.result.sourcePhoto : copy.result.sourceManual}
                  </div>
                </div>
              </div>

              <div className="fr-divider"><span>✦</span></div>

              <div className="fr-sec-head">
                <span className="fr-t">{copy.result.balanceTitle}</span>
                <span className="fr-sp" />
                <span className="fr-sec-badge">
                  {fillTemplate(copy.result.balanceBest, {
                    el: copy.elements[topEl].short,
                    score: result.scores[topEl],
                  })}
                </span>
              </div>
              <div className="fr-ohaeng">
                <div className="fr-radar-wrap">
                  <RadarChart scores={result.scores} labels={radarLabels as Record<typeof ELEMENT_KEYS[number], string>} />
                </div>
                <div className="fr-bars">
                  {ELEMENT_KEYS.map((k) => {
                    const v = result.scores[k]
                    return (
                      <div key={k} className={`fr-bar-row${k === topEl ? ' top' : ''}`}>
                        <span className="fr-el" style={{ color: ELEMENT_COLORS[k] }}>{copy.elements[k].short}</span>
                        <span className="fr-track">
                          <span
                            className="fr-fill"
                            style={{
                              width: `${v}%`,
                              background: `linear-gradient(90deg, ${ELEMENT_BAR_FROM[k]}, ${ELEMENT_COLORS[k]})`,
                            }}
                          />
                        </span>
                        <span className="fr-val">{v}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="fr-divider"><span>✦</span></div>

              <div className="fr-sec-head">
                <span className="fr-t">{copy.result.samTitle}</span>
                <span className="fr-sp" />
                <span className="fr-sec-badge">
                  {fillTemplate(copy.result.samBadge, { score: result.sanjeong.balance })}
                </span>
              </div>
              <div className="fr-samjeong">
                <div className="fr-sam-labels">
                  <div style={{ width: 'calc(33% - 2px)' }}>
                    <div className="fr-nm">{copy.result.upper}</div>
                    <div className="fr-pc">{result.sanjeong.upper.toFixed(1)}%</div>
                  </div>
                  <div style={{ width: 'calc(34% - 2px)' }}>
                    <div className="fr-nm">{copy.result.middle}</div>
                    <div className="fr-pc">{result.sanjeong.middle.toFixed(1)}%</div>
                  </div>
                  <div style={{ width: 'calc(33% - 2px)' }}>
                    <div className="fr-nm">{copy.result.lower}</div>
                    <div className="fr-pc">{result.sanjeong.lower.toFixed(1)}%</div>
                  </div>
                </div>
                <div className="fr-sam-bar">
                  <span className="fr-seg s1" style={{ width: `calc(${result.sanjeong.upper}% - 2px)` }} />
                  <span className="fr-seg s2" style={{ width: `calc(${result.sanjeong.middle}% - 2px)` }} />
                  <span className="fr-seg s3" style={{ width: `calc(${result.sanjeong.lower}% - 2px)` }} />
                </div>
                <div className="fr-sam-subs">
                  <div style={{ width: 'calc(33% - 2px)' }}>{copy.result.upperSub}</div>
                  <div style={{ width: 'calc(34% - 2px)' }}>{copy.result.middleSub}</div>
                  <div style={{ width: 'calc(33% - 2px)' }}>{copy.result.lowerSub}</div>
                </div>
              </div>
              <div className="fr-sec-head" style={{ marginTop: 7 }}>
                <span className="fr-t">{rich.result.samReadTitle}</span>
                <span className="fr-sp" />
              </div>
              <div className="fr-inline-quote fr-sam-read" style={{ marginTop: 5 }}>
                <span className="fr-qmark">✦</span>
                <div className="fr-prose" style={{ marginTop: 0 }}>{rich.samjeongRead[samBand]}</div>
              </div>

              <div className="fr-divider"><span>✦</span></div>

              <div className="fr-sec-head">
                <span className="fr-t">{copy.result.fortuneTitle}</span>
                <span className="fr-sp" />
                <span className="fr-sub">{copy.result.fortuneSub}</span>
              </div>
              <div className="fr-fortune-list">
                <div className="fr-f-row fr-f-rich">
                  <div className="fr-f-head">
                    <div className="fr-f-icon"><IconWealth /></div>
                    <span className="fr-f-nm">{copy.result.wealth}</span>
                    <span className="fr-f-score">{result.fortunes.wealth}<small>{copy.result.pointsUnit}</small></span>
                  </div>
                  <div className="fr-f-body">{fortRich.wealth}</div>
                  <div className="fr-f-tip"><span className="fr-f-tip-label">{rich.result.fortuneTipLabel}</span>{fortRich.wealthTip}</div>
                </div>
                <div className="fr-f-row fr-f-rich">
                  <div className="fr-f-head">
                    <div className="fr-f-icon"><IconLove /></div>
                    <span className="fr-f-nm">{copy.result.love}</span>
                    <span className="fr-f-score">{result.fortunes.love}<small>{copy.result.pointsUnit}</small></span>
                  </div>
                  <div className="fr-f-body">{fortRich.love}</div>
                  <div className="fr-f-tip"><span className="fr-f-tip-label">{rich.result.fortuneTipLabel}</span>{fortRich.loveTip}</div>
                </div>
                <div className="fr-f-row fr-f-rich">
                  <div className="fr-f-head">
                    <div className="fr-f-icon"><IconPeople /></div>
                    <span className="fr-f-nm">{copy.result.social}</span>
                    <span className="fr-f-score">{result.fortunes.social}<small>{copy.result.pointsUnit}</small></span>
                  </div>
                  <div className="fr-f-body">{fortRich.social}</div>
                  <div className="fr-f-tip"><span className="fr-f-tip-label">{rich.result.fortuneTipLabel}</span>{fortRich.socialTip}</div>
                </div>
              </div>

              <div className="fr-divider"><span>✦</span></div>

              <div className="fr-sec-head">
                <span className="fr-t">{copy.result.readingTitle}</span>
                <span className="fr-sp" />
                <span className="fr-sub">{st.name}</span>
              </div>
              <div className="fr-inline-quote" style={{ marginTop: 5 }}>
                <span className="fr-qmark">✦</span>
                <div className="fr-prose" style={{ marginTop: 0 }}>{stRich.reading}</div>
              </div>
              <div className="fr-trait-list">
                <div className="fr-trait">
                  <span className="fr-trait-label">{rich.result.strengthLabel}</span>
                  <span className="fr-trait-val">{stRich.strength}</span>
                </div>
                <div className="fr-trait">
                  <span className="fr-trait-label">{rich.result.growthLabel}</span>
                  <span className="fr-trait-val">{stRich.growth}</span>
                </div>
                <div className="fr-trait">
                  <span className="fr-trait-label">{rich.result.workStyleLabel}</span>
                  <span className="fr-trait-val">{stRich.workStyle}</span>
                </div>
              </div>

              <div className="fr-sec-head" style={{ marginTop: 8 }}>
                <span className="fr-t">{rich.result.adviceTitle}</span>
                <span className="fr-sp" />
              </div>
              <div className="fr-inline-quote" style={{ marginTop: 5 }}>
                <span className="fr-qmark">✧</span>
                <div className="fr-prose advice" style={{ marginTop: 0 }}>{stRich.advice}</div>
              </div>
              <ol className="fr-tip-list">
                {stRich.tips.map((tip, i) => (
                  <li key={i} className="fr-tip-item">
                    <span className="fr-tip-num" aria-hidden="true">{i + 1}</span>
                    <span className="fr-tip-txt">{tip}</span>
                  </li>
                ))}
              </ol>

              {measures.length > 0 && (
                <>
                  <div className="fr-divider"><span>✦</span></div>
                  <div className="fr-sec-head">
                    <span className="fr-t">{copy.result.measureTitle}</span>
                    <span className="fr-sp" />
                  </div>
                  <div className="fr-measure-list">
                    {measures.map((it) => (
                      <div key={it.label} className="fr-measure-row">
                        <div className="fr-measure-top">
                          <span className="fr-ml">{it.label}</span>
                          <span className="fr-mv">{it.value}</span>
                        </div>
                        <div className="fr-mn">{it.note}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="fr-entertain">{copy.result.entertainment}</div>
            </div>
          </section>

          <div className="fr-result-actions">
            <button type="button" className="fr-btn-gold" onClick={openShareModal}>
              <IconDownload />
              <span>{copy.result.shareBtn}</span>
            </button>
            <button type="button" className="fr-btn-glass" data-face="result-retake" onClick={openCamera}>
              <IconCamera size={16} color="#f7e7a8" />
              <span>{copy.scanning.retake}</span>
            </button>
            <button type="button" className="fr-btn-glass" onClick={resetToEntry}>
              <IconAgain />
              <span>{copy.result.againBtn}</span>
            </button>
            <Link href="/" className="fr-btn-glass" style={{ textDecoration: 'none' }}>
              <IconHome />
              <span>{copy.result.homeBtn}</span>
            </Link>
            <div className="fr-footnote">{copy.result.footnote}</div>
          </div>
        </main>
      </>
    )
  }

  /* ── 공유 모달 ─────────────────────────────────────────────── */
  const renderShareModal = () => {
    if (!shareOpen) return null
    return (
      <div className="fr-modal" role="dialog" aria-modal="true" aria-label={copy.share.modalTitle} dir={textDir}>
        <div className="fr-modal-card">
          <div className="fr-modal-head">
            <div className="fr-modal-title">{copy.share.modalTitle}</div>
            <button type="button" className="fr-modal-close" onClick={closeShareModal} aria-label={copy.share.close}>
              <IconClose size={14} />
            </button>
          </div>

          <div className="fr-modal-preview">
            {shareBusy ? (
              <div className="fr-modal-status">{copy.share.preparing}</div>
            ) : shareError ? (
              <div className="fr-modal-status error">{copy.share.errorBuild}</div>
            ) : shareDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shareDataUrl} alt={copy.share.cardTitle} />
            ) : (
              <div className="fr-modal-status">{copy.share.errorBuild}</div>
            )}
          </div>

          {shareDataUrl && !shareError && (
            <>
              <div className="fr-modal-actions">
                <button type="button" className="fr-btn-gold" onClick={handleSavePng}>
                  <IconDownload />
                  <span>{copy.share.savePng}</span>
                </button>
                <button
                  type="button"
                  className="fr-btn-glass"
                  onClick={handleOpenSharePage}
                  disabled={shareUploading && !shareRemote}
                >
                  <IconShare />
                  <span>{copy.share.openPage}</span>
                </button>
                <button
                  type="button"
                  className="fr-btn-glass"
                  onClick={handleCopyLink}
                  disabled={shareUploading && !shareRemote}
                >
                  <IconSpark size={15} />
                  <span>{copy.share.copyLink}</span>
                </button>
                {canNativeShare && (
                  <button type="button" className="fr-btn-glass" onClick={handleNativeShare}>
                    <IconShare />
                    <span>{copy.share.shareNative}</span>
                  </button>
                )}
              </div>
              {shareUploading && !shareRemote && !shareUploadFailed && (
                <div className="fr-modal-note">{copy.share.preparing}</div>
              )}
              {shareUploadFailed && (
                <div className="fr-modal-err" role="alert">{copy.share.uploadError}</div>
              )}
              <div className="fr-modal-note">{copy.share.saveHint}</div>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="fr-root" dir={textDir} lang={language}>
      {/* 숨겨진 파일 입력은 모든 화면에서 재사용한다(카메라 촬영 / 사진 선택) */}
      {hiddenInputs}

      <div className="fr-bg" aria-hidden="true">
        <div className="fr-bg-base" />
        <div style={{ position: 'absolute', left: '50%', top: bgTop, transform: 'translateX(-50%)', opacity: bgOpacity }}>
          <ZodiacRing />
        </div>
        <div
          className="fr-bg-moon"
          style={{
            right: -30,
            top: step === 'scanning' ? 44 : step === 'result' ? 42 : 54,
            width: step === 'scanning' ? 118 : 126,
            height: step === 'scanning' ? 118 : 126,
            opacity: step === 'scanning' ? 0.32 : step === 'result' ? 0.34 : 0.5,
          }}
        />
        <Stars seed={20261220} count={90} />
        <div className="fr-bg-vignette" />
      </div>

      <div className="fr-stage">
        {step === 'entry' && renderEntry()}
        {step === 'scanning' && renderScanning()}
        {step === 'manual' && renderManual()}
        {step === 'result' && renderResult()}
      </div>

      {renderShareModal()}

      {cameraOpen && (
        <FaceCameraModal
          copy={copy.camera}
          albumLabel={copy.entry.pickBtn}
          retryLabel={copy.scanning.retry}
          closeLabel={copy.share.close}
          manualLabel={copy.scanning.toManual}
          textDir={textDir}
          onClose={closeCamera}
          onCapture={handleCameraCapture}
          onPickAlbum={handleCameraAlbum}
          onUseNativeCamera={handleCameraNative}
          onUseManual={handleCameraManual}
        />
      )}

      {notice && (
        <div className="fr-toast" role="status" aria-live="polite">{notice}</div>
      )}

      {/* 포인트 부족 모달 — 결과 열람 30P 확인 */}
      <PointsInsufficientModal
        isOpen={showPointsModal}
        onClose={() => setShowPointsModal(false)}
        currentPoints={points ?? 0}
        requiredPoints={FACE_READING_COST}
        hideAdOptions={skipPointCharge || premium.benefits.hideAds}
        onWatchAd={() => {
          setShowPointsModal(false)
          window.location.href = '/user-profile#bonus'
        }}
        onBuyPi={() => {
          setShowPointsModal(false)
          window.location.href = '/points-shop'
        }}
      />
    </div>
  )
}
