"use client"

/**
 * 📜 전생 리포트 (Past Life Archive) — 24종 아르카나 카드
 * ─────────────────────────────────────────────────────────────────────────────
 *  · 입력(폼): 생년월일(필수) · 양력/음력 — 저장된 사주 프로필이 있으면 자동으로 채운다.
 *      (출생시간·성별·이름은 쓰지 않는다 — 같은 생일이면 언제나 같은 카드)
 *  · 조회 비용: 10P — 기존 앱 패턴 그대로
 *      - `usePointsExemption()`(운영자 면제) · 프리미엄 `shouldSkipFortunePointCharge`
 *      - 부족하면 `PointsInsufficientModal`
 *  · 결과: 아르카나 엠블럼 · 한자 4글자 + 현지어 제목 · 쉬운 뜻풀이 · 희귀도 배지 ·
 *      능력치 4종 바(직관·재물·카리스마·인연) · 전생 이야기 6줄(3문단) · 현생에 남은 기질·강점 ·
 *      재물·일·인연 흐름 · 주의할 습관·그림자 · 2027 현생 조언(핵심 문장 + 실천 팁 3가지)
 *  · 카드 저장·공유: HTML5 Canvas 1080×1920 PNG → 서버 https 다운로드(POST /api/share-card) / Web Share / 모바일 WebView 대응 모달
 *  · 친구 초대: `?ref=추천인6자리&pl=PLxx` — 유형 코드만 담고 생년월일은 담지 않는다.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '@/lib/language-context'
import { usePoints } from '@/lib/points-context'
import { usePointsExemption } from '@/lib/use-points-exemption'
import { usePremium } from '@/lib/use-premium'
import { shouldSkipFortunePointCharge } from '@/lib/premium-access'
import { PointsInsufficientModal } from './points-insufficient-modal'
import { useResultScroll } from '@/hooks/use-result-scroll'
import { normalizeShareReferralCode, PENDING_REFERRAL_CODE_KEY, getSharePageBaseUrl } from '@/lib/referral-invite'
import { isPiBrowserEnvironment } from '@/lib/pi-browser'
// 구버전(7161) 셸 잠금 — 전생 리포트는 정식 메인넷 신버전 전용이다(타로는 잠그지 않는다).
import { isLegacyAppStudioShell } from '@/lib/legacy-shell'
import { LegacyLockCard } from './legacy-lock-card'
import { PastLifeEmblem } from './past-life-emblem'
import {
  PAST_LIFE_COST,
  PAST_LIFE_STAT_KEYS,
  buildPastLifeInviteUrl,
  computePastLife,
  getPastLifeTypeById,
  isValidPastLifeCode,
  isValidPastLifeDate,
  pastLifeHarmony,
  type PastLifeMatch,
  type PastLifeStatKey,
  type PastLifeType,
} from '@/lib/past-life'

interface PastLifeSectionProps {
  profileId?: string
  userCode?: string
  initialYear?: number
  initialMonth?: number
  initialDay?: number
  calendarType?: 'solar' | 'lunar'
}

const ANALYSIS_COST = PAST_LIFE_COST
/** 제목용 글꼴 — 라틴 세리프 + 한글/한자 세리프 폴백(리눅스에서도 깨지지 않게) */
const FONT_DISPLAY = "var(--font-playfair, 'Playfair Display'), 'Playfair Display', var(--font-sans), 'Noto Sans KR', 'Noto Serif KR', 'Noto Serif CJK KR', 'Noto Sans CJK KR', 'Apple SD Gothic Neo', 'Malgun Gothic', serif"
/** 본문·라벨용 글꼴 — 앱 본문 글꼴 + 한글 폴백 */
const FONT_SANS = "var(--font-sans), 'Noto Sans KR', 'Noto Sans CJK KR', 'Noto Sans CJK SC', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"
const YEARS = Array.from({ length: 101 }, (_, i) => 2026 - i)
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)

const GOLD_TEXT_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #fff8dc 0%, #f7e7a8 30%, #e8c86a 55%, #d4af37 72%, #b8902f 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  WebkitTextFillColor: 'transparent',
  filter: 'drop-shadow(0 1px 5px rgba(212,175,55,0.4)) drop-shadow(0 2px 2px rgba(0,0,0,0.45))',
}

const GLASS_CARD_STYLE: React.CSSProperties = {
  background: 'linear-gradient(160deg, rgba(19,28,74,0.82) 0%, rgba(8,12,38,0.92) 100%)',
  border: '1.5px solid rgba(212,175,55,0.55)',
  boxShadow: '0 12px 34px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.13)',
  borderRadius: 18,
}

const GLASS_SOFT_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, rgba(17,26,68,0.62) 0%, rgba(8,12,38,0.78) 100%)',
  border: '1px solid rgba(212,175,55,0.32)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 6px 18px rgba(2,6,24,0.35)',
  borderRadius: 15,
}

const SELECT_STYLE: React.CSSProperties = {
  width: '100%',
  height: 40,
  borderRadius: 12,
  padding: '0 8px',
  background: 'linear-gradient(180deg, rgba(21,32,82,0.85) 0%, rgba(9,14,42,0.92) 100%)',
  border: '1px solid rgba(212,175,55,0.55)',
  color: '#fff7dc',
  fontSize: 13,
  fontWeight: 700,
  outline: 'none',
  colorScheme: 'dark',
}

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  fontSize: 10.5,
  fontWeight: 700,
  letterSpacing: '0.04em',
  color: '#e8d9a8',
  marginBottom: 4,
}

const STAT_COLORS: Record<PastLifeStatKey, [string, string]> = {
  intuition: ['#8b5cf6', '#c4b5e8'],
  wealth: ['#d4af37', '#fde68a'],
  charisma: ['#fb7185', '#fbbf24'],
  bond: ['#3b82f6', '#7cc4ff'],
}

function fillVars(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`,
  )
}

/**
 * navigator.share 의 text 용 — 캡션 템플릿에서 {url}과 끝의 화살표(👉)를 떼어낸다.
 * 링크는 Web Share 의 url 필드로 한 번만 전달하므로, text 에도 URL 이 남으면
 * 카카오톡 등에서 같은 주소가 두 번 찍힌다.
 */
function captionWithoutUrl(template: string, vars: Record<string, string | number>): string {
  return fillVars(template, { ...vars, url: '' })
    .replace(/[\s\uFE0F👉➡➤→]+$/u, '')
    .trim()
}

/** POST /api/share-card 응답 — 서버에 임시 보관된 카드 PNG의 https 주소들 */
type ShareCardRemote = {
  id: string
  downloadUrl: string
  viewUrl: string
  pageUrl: string
}

/** 입력값에서 숫자만 남기고 최대 길이로 자른다(년·월·일 직접 입력용). */
function digitsOnly(raw: string, max: number): string {
  return raw.replace(/[^0-9]/g, '').slice(0, max)
}

function focusById(id: string): void {
  if (typeof document === 'undefined') return
  document.getElementById(id)?.focus()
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

/** 능력치 값 → 구간(85점 이상 high · 70~84 mid · 69 이하 low) */
function statLevel(v: number): 'high' | 'mid' | 'low' {
  if (v >= 85) return 'high'
  if (v >= 70) return 'mid'
  return 'low'
}

/** PL01 → 0 … PL24 → 23 (템플릿 변형을 유형마다 다르게 고르는 인덱스) */
function typeOrdinal(id: string): number {
  const n = Number.parseInt(id.replace(/[^0-9]/g, ''), 10)
  return Number.isFinite(n) && n >= 1 ? n - 1 : 0
}

/** 네 능력치를 가장 강한(top) · 두 번째(second) · 가장 약한(low) 순으로 정한다 */
function rankStats(stats: PastLifeType['stats']): {
  top: PastLifeStatKey
  second: PastLifeStatKey
  low: PastLifeStatKey
} {
  const entries = PAST_LIFE_STAT_KEYS.map((k, i) => ({ k, v: stats[k], i }))
  const desc = [...entries].sort((a, b) => b.v - a.v || a.i - b.i)
  const asc = [...entries].sort((a, b) => a.v - b.v || a.i - b.i)
  return { top: desc[0].k, second: desc[1].k, low: asc[0].k }
}

export function PastLifeSection({
  profileId,
  userCode,
  initialYear,
  initialMonth,
  initialDay,
  calendarType,
}: PastLifeSectionProps) {
  // 구버전(7161) 셸: 전생 리포트는 정식 메인넷 신버전 전용 — 화면 대신 잠금 안내 카드를 보여 준다.
  const [legacyLocked, setLegacyLocked] = useState(false)
  useEffect(() => {
    if (isLegacyAppStudioShell()) setLegacyLocked(true)
  }, [])
  const { language, t } = useLanguage()
  const { deductPoints, hasEnoughPoints, points } = usePoints()
  const { premium } = usePremium()
  const isPointsExempt = usePointsExemption()
  const skipPointCharge = isPointsExempt || shouldSkipFortunePointCharge(premium, 'myungli')
  const { targetRef: resultRef, requestScroll: requestResultScroll } = useResultScroll()
  const formRef = useRef<HTMLDivElement | null>(null)

  const isRtl = language === 'ar'
  const textDir = isRtl ? 'rtl' : 'ltr'

  const hasSavedBirth = Boolean(
    initialYear && initialMonth && initialDay && isValidPastLifeDate(initialYear, initialMonth, initialDay),
  )

  // ── 입력 폼 상태 ──
  const [year, setYear] = useState<string>(hasSavedBirth ? String(initialYear) : '')
  const [month, setMonth] = useState<string>(hasSavedBirth ? String(initialMonth) : '')
  const [day, setDay] = useState<string>(hasSavedBirth ? String(initialDay) : '')
  const [calType, setCalType] = useState<'solar' | 'lunar'>(calendarType ?? 'solar')
  const [autofilled, setAutofilled] = useState<boolean>(hasSavedBirth)
  const lastSyncedRef = useRef<string | null>(null)

  useEffect(() => {
    const key = profileId ?? 'none'
    if (lastSyncedRef.current === key) return
    lastSyncedRef.current = key
    if (hasSavedBirth) {
      setYear(String(initialYear))
      setMonth(String(initialMonth))
      setDay(String(initialDay))
      setCalType(calendarType ?? 'solar')
      setAutofilled(true)
    }
  }, [profileId, hasSavedBirth, initialYear, initialMonth, initialDay, calendarType])

  // ── 단계·결과 상태 ──
  const [step, setStep] = useState<'form' | 'result'>('form')
  const [result, setResult] = useState<PastLifeMatch | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [showPointsModal, setShowPointsModal] = useState(false)

  // ── 친구 초대(?pl=PLxx, ?ref=6자리) ──
  const [friendTypeId, setFriendTypeId] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const params = new URLSearchParams(window.location.search)
      const rawPl = params.get('pl')
      const rawRef = params.get('ref')
      const refCode = normalizeShareReferralCode(rawRef)
      if (refCode && refCode !== (userCode ?? '').toUpperCase()) {
        try {
          localStorage.setItem(PENDING_REFERRAL_CODE_KEY, refCode)
        } catch {
          /* ignore storage errors */
        }
      }
      if (rawPl && isValidPastLifeCode(rawPl)) {
        setFriendTypeId(rawPl.trim().toUpperCase())
      }
      // 한 번 소비한 초대 파라미터는 주소에서 지운다(생일은 어디에도 없다).
      if (params.has('pl') || params.has('ref')) {
        try {
          const url = new URL(window.location.href)
          url.searchParams.delete('pl')
          url.searchParams.delete('ref')
          window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* ignore malformed URL */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const friendType = useMemo(() => (friendTypeId ? getPastLifeTypeById(friendTypeId) : null), [friendTypeId])

  // ── 공유 카드 모달 ──
  const [shareOpen, setShareOpen] = useState(false)
  const [shareDataUrl, setShareDataUrl] = useState<string | null>(null)
  const [shareBusy, setShareBusy] = useState(false)
  const [shareError, setShareError] = useState(false)
  /** 서버(POST /api/share-card)가 돌려준 https 저장 주소 — 다운로드·주소 복사·브라우저 열기용 */
  const [shareRemote, setShareRemote] = useState<ShareCardRemote | null>(null)
  const [shareUploading, setShareUploading] = useState(false)
  const [shareNotice, setShareNotice] = useState('')
  const shareGenRef = useRef(0)
  const shareRemoteSourceRef = useRef<string | null>(null)
  const shareUploadPromiseRef = useRef<Promise<ShareCardRemote | null> | null>(null)
  const shareNoticeTimerRef = useRef<number | null>(null)
  const [isPiApp, setIsPiApp] = useState(false)
  const [isMobileUa, setIsMobileUa] = useState(false)
  const [copiedInvite, setCopiedInvite] = useState(false)
  const [glossOpen, setGlossOpen] = useState(false)

  useEffect(() => {
    setIsPiApp(isPiBrowserEnvironment())
    try {
      const ua = navigator.userAgent || ''
      setIsMobileUa(/Android|iPhone|iPad|iPod|Mobile|wv/i.test(ua))
    } catch {
      /* ignore */
    }
    return () => {
      if (shareNoticeTimerRef.current) window.clearTimeout(shareNoticeTimerRef.current)
    }
  }, [])

  const clearShareNotice = useCallback(() => {
    if (shareNoticeTimerRef.current) {
      window.clearTimeout(shareNoticeTimerRef.current)
      shareNoticeTimerRef.current = null
    }
    setShareNotice('')
  }, [])

  const showShareNotice = useCallback((msg: string) => {
    setShareNotice(msg)
    if (shareNoticeTimerRef.current) window.clearTimeout(shareNoticeTimerRef.current)
    shareNoticeTimerRef.current = window.setTimeout(() => setShareNotice(''), 2600)
  }, [])

  // ── 라벨 도우미 ──
  const typeTitle = useCallback((id: string) => t(`pl.type.${id}.title`), [t])

  // ── 조회(10P) ──
  const handleReveal = useCallback(() => {
    setFormError(null)
    if (!year || !month || !day) {
      setFormError(t('pl.form.needDate'))
      return
    }
    const y = Number(year)
    const m = Number(month)
    const d = Number(day)
    if (!isValidPastLifeDate(y, m, d)) {
      setFormError(t('pl.form.needValidDate'))
      return
    }
    if (!skipPointCharge) {
      if (!hasEnoughPoints(ANALYSIS_COST)) {
        setShowPointsModal(true)
        return
      }
      if (!deductPoints(ANALYSIS_COST, { point_type: 'fortune_past_life', description: 'Past Life Archive report' })) {
        return
      }
    }
    try {
      const next = computePastLife(y, m, d, calType === 'lunar')
      setResult(next)
      setStep('result')
      requestResultScroll()
    } catch (error) {
      console.error('[past-life] compute failed', error)
      setFormError(t('pl.form.needValidDate'))
    }
  }, [year, month, day, calType, skipPointCharge, hasEnoughPoints, deductPoints, t, requestResultScroll])

  // ── 결과 카드 PNG (1080×1920, 비용 0원) ──
  const buildShareCard = useCallback(async (): Promise<string | null> => {
    if (!result) return null
    const type = result.type
    const W = 1080
    const H = 1920
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    try {
      if (typeof document !== 'undefined' && 'fonts' in document) {
        try {
          await (document as Document & { fonts?: FontFaceSet }).fonts?.ready
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* ignore */
    }

    if (isRtl) ctx.direction = 'rtl'
    const FONT = "'Noto Sans KR', 'Noto Sans', 'Noto Sans Arabic', 'Noto Sans Bengali', 'Noto Sans Devanagari', 'Noto Sans Thai', 'FreeSans', sans-serif"
    const SERIF = "'Playfair Display', 'Noto Serif KR', 'Noto Serif', serif"

    // 배경
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#050a24')
    bg.addColorStop(0.3, '#070d2c')
    bg.addColorStop(0.66, '#0f1850')
    bg.addColorStop(1, '#060a24')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    const glow1 = ctx.createRadialGradient(W * 0.85, H * 0.04, 0, W * 0.85, H * 0.04, W * 0.9)
    glow1.addColorStop(0, 'rgba(124,58,237,0.42)')
    glow1.addColorStop(1, 'rgba(124,58,237,0)')
    ctx.fillStyle = glow1
    ctx.fillRect(0, 0, W, H)
    const glow2 = ctx.createRadialGradient(W * 0.5, H * 0.16, 0, W * 0.5, H * 0.16, W * 0.7)
    glow2.addColorStop(0, 'rgba(251,191,36,0.18)')
    glow2.addColorStop(1, 'rgba(251,191,36,0)')
    ctx.fillStyle = glow2
    ctx.fillRect(0, 0, W, H)

    // 별 — 유형 번호로 고정 시드(같은 카드는 항상 같은 별)
    let seed = 20261220 + Number(type.id.replace('PL', '')) * 131
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let i = 0; i < 140; i += 1) {
      const x = rnd() * W
      const y = rnd() * H
      const r = 1.2 + rnd() * rnd() * 4.2
      ctx.globalAlpha = 0.18 + rnd() * 0.6
      ctx.fillStyle = rnd() > 0.42 ? '#fde9ad' : '#cfd8ff'
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    const gold = ctx.createLinearGradient(0, 200, 0, 420)
    gold.addColorStop(0, '#fff8dc')
    gold.addColorStop(0.3, '#f7e7a8')
    gold.addColorStop(0.55, '#e8c86a')
    gold.addColorStop(0.72, '#d4af37')
    gold.addColorStop(1, '#b8902f')

    const drawCentered = (text: string, y: number, font: string, color: string | CanvasGradient = '#fff7dc', maxWidth = W - 120) => {
      ctx.font = font
      ctx.fillStyle = color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      let size = parseFloat(font)
      while (ctx.measureText(text).width > maxWidth && size > 22) {
        size -= 2
        ctx.font = font.replace(/\d+(\.\d+)?px/, `${size}px`)
      }
      ctx.fillText(text, W / 2, y)
    }

    const wrapLines = (text: string, maxWidth: number): string[] => {
      const lines: string[] = []
      const words = text.split(/\s+/)
      let line = ''
      for (const w of words) {
        const test = line ? `${line} ${w}` : w
        if (ctx.measureText(test).width <= maxWidth) {
          line = test
        } else {
          if (line) lines.push(line)
          if (ctx.measureText(w).width > maxWidth) {
            let chunk = ''
            for (const ch of Array.from(w)) {
              if (ctx.measureText(chunk + ch).width > maxWidth) {
                lines.push(chunk)
                chunk = ch
              } else {
                chunk += ch
              }
            }
            line = chunk
          } else {
            line = w
          }
        }
      }
      if (line) lines.push(line)
      return lines
    }

    const wrapCentered = (text: string, startY: number, font: string, color: string, maxWidth: number, lineHeight: number, maxLines: number) => {
      ctx.font = font
      ctx.fillStyle = color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const lines = wrapLines(text, maxWidth).slice(0, maxLines)
      lines.forEach((ln, i) => ctx.fillText(ln, W / 2, startY + i * lineHeight))
      return startY + (lines.length - 1) * lineHeight
    }

    // 상단 브랜드
    drawCentered('Destiny & Tarot', 96, `800 44px ${SERIF}`, gold)
    drawCentered(`✦ ${t('pl.eyebrow')} ✦`, 168, `700 28px ${FONT}`, '#f7e7a8', W - 140)

    // 아르카나 메달리온 (한자 4글자)
    const cx = W / 2
    const cy = 400
    const R = 188
    const ringGrad = ctx.createLinearGradient(0, cy - R, 0, cy + R)
    ringGrad.addColorStop(0, '#fff8dc')
    ringGrad.addColorStop(0.4, '#e8c86a')
    ringGrad.addColorStop(1, '#a9822b')
    const disc = ctx.createRadialGradient(cx, cy - 40, 10, cx, cy, R)
    disc.addColorStop(0, 'rgba(74,47,158,0.92)')
    disc.addColorStop(0.58, 'rgba(16,22,72,0.92)')
    disc.addColorStop(1, 'rgba(6,10,38,0.95)')
    ctx.fillStyle = disc
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = ringGrad
    ctx.lineWidth = 6
    ctx.stroke()
    // 바깥 눈금
    ctx.strokeStyle = 'rgba(247,231,168,0.6)'
    ctx.lineWidth = 2
    for (let i = 0; i < 24; i += 1) {
      const a = (i * 15 * Math.PI) / 180
      const r1 = R + 12
      const r2 = R + (i % 2 === 0 ? 24 : 18)
      ctx.beginPath()
      ctx.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a))
      ctx.lineTo(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a))
      ctx.stroke()
    }
    // 아르카나 번호
    drawCentered(fillVars(t('pl.arcana'), { arcana: type.arcana }), cy - R + 46, `800 26px ${FONT}`, '#ffd98a', R * 1.6)
    // 한자 4글자
    drawCentered(type.hanja, cy, `800 92px ${SERIF}`, gold, R * 1.72)

    // 유형 제목·전생 직업
    const titleText = typeTitle(type.id)
    const titleFont = `800 68px ${SERIF}`
    ctx.font = titleFont
    let tSize = 68
    while (ctx.measureText(titleText).width > W - 120 && tSize > 34) {
      tSize -= 2
      ctx.font = `800 ${tSize}px ${SERIF}`
    }
    drawCentered(titleText, 664, `800 ${tSize}px ${SERIF}`, gold, W - 100)
    drawCentered(t(`pl.type.${type.id}.pastJob`), 728, `700 30px ${FONT}`, '#ffe9a8', W - 140)

    // 희귀도 배지
    const badgeText = `★ ${fillVars(t('pl.badge'), { rarity: type.rarity.toFixed(1) })} · ${t(`pl.tier.${type.tier}`)}`
    ctx.font = `900 28px ${FONT}`
    const bw = Math.min(W - 140, ctx.measureText(badgeText).width + 76)
    ctx.fillStyle = 'rgba(251,191,36,0.18)'
    ctx.strokeStyle = 'rgba(251,191,36,0.85)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(cx - bw / 2, 766, bw, 56, 28)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#fff1c4'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `900 28px ${FONT}`
    ctx.fillText(badgeText, cx, 795, bw - 30)

    // 한 줄 훅
    wrapCentered(t(`pl.type.${type.id}.tagline`), 866, `italic 600 30px ${FONT}`, '#d9cbff', W - 150, 40, 2)

    // 능력치 4줄 바
    const sy = 966
    const sx = 86
    const sw = W - 172
    ctx.fillStyle = 'rgba(9,14,44,0.82)'
    ctx.strokeStyle = 'rgba(212,175,55,0.55)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(sx, sy, sw, 276, 30)
    ctx.fill()
    ctx.stroke()
    PAST_LIFE_STAT_KEYS.forEach((k, i) => {
      const ry = sy + 50 + i * 60
      ctx.textAlign = 'left'
      ctx.font = `700 28px ${FONT}`
      ctx.fillStyle = '#f0e2b6'
      ctx.fillText(t(`pl.stat.${k}`), sx + 34, ry)
      const barX = sx + 250
      const barW = sw - 250 - 110
      ctx.fillStyle = 'rgba(255,255,255,0.12)'
      ctx.beginPath()
      ctx.roundRect(barX, ry - 8, barW, 16, 8)
      ctx.fill()
      const [c1, c2] = STAT_COLORS[k]
      const bar = ctx.createLinearGradient(barX, 0, barX + barW, 0)
      bar.addColorStop(0, c1)
      bar.addColorStop(1, c2)
      ctx.fillStyle = bar
      ctx.beginPath()
      ctx.roundRect(barX, ry - 8, (barW * type.stats[k]) / 100, 16, 8)
      ctx.fill()
      ctx.textAlign = 'right'
      ctx.font = `800 32px ${SERIF}`
      ctx.fillStyle = '#ffe9a8'
      ctx.fillText(String(type.stats[k]), sx + sw - 34, ry)
    })

    // 전생 이야기 3줄 — 언어별 문장 길이에 맞춰 글꼴·줄간격을 줄여 1080×1920 안에 항상 들어가게 한다.
    const storyHeadY = 1286
    ctx.textAlign = 'center'
    ctx.font = `800 28px ${FONT}`
    ctx.fillStyle = '#f7e7a8'
    ctx.fillText(`✦ ${t('pl.section.story')} ✦`, cx, storyHeadY)
    ctx.font = `500 31px ${FONT}`
    const storyWrapped: string[] = []
    for (let i = 0; i < 3; i += 1) {
      const line = t(`pl.type.${type.id}.story.${i}`)
      storyWrapped.push(...wrapLines(line, W - 150))
    }
    const storyLh = storyWrapped.length > 6 ? 33 : 40
    const storySize = storyWrapped.length > 6 ? 27 : 31
    const storyFont = `500 ${storySize}px ${FONT}`
    let storyY = storyHeadY + 44
    const storyEndY = storyY + storyWrapped.length * storyLh
    ctx.fillStyle = '#ece6ff'
    ctx.font = storyFont
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const ln of storyWrapped) {
      ctx.fillText(ln, cx, storyY + storyLh / 2)
      storyY += storyLh
    }

    // 2027 현생 조언 — 줄 수에 따라 상자 높이를 맞춘다.
    const adviceWrapped: string[] = []
    ctx.font = `500 26px ${FONT}`
    for (let i = 0; i < 2; i += 1) {
      adviceWrapped.push(...wrapLines(t(`pl.type.${type.id}.advice.${i}`), sw - 64))
    }
    const adviceLh = adviceWrapped.length > 3 ? 31 : 35
    const adviceSize = adviceWrapped.length > 3 ? 24 : 27
    const ah = 66 + adviceWrapped.length * adviceLh + 12
    const ay = Math.min(storyEndY + 10, 1796 - ah)
    ctx.fillStyle = 'rgba(24,16,64,0.88)'
    ctx.strokeStyle = 'rgba(196,181,232,0.55)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(sx, ay, sw, ah, 28)
    ctx.fill()
    ctx.stroke()
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.font = `800 26px ${FONT}`
    ctx.fillStyle = '#ffd98a'
    ctx.fillText(`★ ${t('pl.section.advice')}`, sx + 32, ay + 34)
    ctx.font = `500 ${adviceSize}px ${FONT}`
    ctx.fillStyle = '#efe9ff'
    let adviceY = ay + 62
    for (const ln of adviceWrapped) {
      ctx.textAlign = isRtl ? 'right' : 'left'
      ctx.fillText(ln, isRtl ? sx + sw - 32 : sx + 32, adviceY + adviceLh / 2)
      adviceY += adviceLh
    }

    // 하단 브랜드 · 유형 코드 (생년월일 없음)
    drawCentered('destiny-tarot.kr', 1872, `700 26px ${SERIF}`, '#d4af37')
    drawCentered(`Past Life Archive · ${type.id} · ${type.hanja}`, 1832, `600 20px ${FONT}`, 'rgba(233,217,163,0.75)')

    return canvas.toDataURL('image/png')
  }, [result, isRtl, t, typeTitle])

  /** 숨겨진 <a download>를 눌러 저장을 시도한다(일부 WebView는 이 클릭을 막는다). */
  const clickDownloadAnchor = useCallback((href: string, filename: string): void => {
    try {
      const a = document.createElement('a')
      a.href = href
      a.download = filename
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (error) {
      console.error('[past-life] download failed', error)
    }
  }, [])

  /**
   * 카드 PNG를 서버(POST /api/share-card)에 임시 보관하고 https 주소를 받는다.
   * 같은 카드(dataUrl)에 대해서는 한 번만 업로드한다.
   */
  const prepareShareUrl = useCallback(async (dataUrl: string, item: PastLifeType): Promise<ShareCardRemote | null> => {
    if (shareRemoteSourceRef.current === dataUrl && shareUploadPromiseRef.current) {
      return shareUploadPromiseRef.current
    }
    const gen = shareGenRef.current
    const name = `destiny-tarot-past-life-${item.id}`
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const trimSlash = (p: string) => p.replace(/\/$/, '')
    const promise = (async (): Promise<ShareCardRemote | null> => {
      try {
        const res = await fetch('/api/share-card', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl, name }),
        })
        if (!res.ok) {
          console.error('[past-life] share card upload status', res.status)
          return null
        }
        const json = (await res.json()) as { id?: string; downloadUrl?: string; viewUrl?: string; pageUrl?: string }
        if (!json?.id || !json.downloadUrl || !json.viewUrl) return null
        const pageBase = typeof json.pageUrl === 'string' && json.pageUrl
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
        // 모달을 닫았다 다시 연 뒤 늦게 도착한 응답은 버린다.
        if (shareGenRef.current === gen) setShareRemote(remote)
        return remote
      } catch (error) {
        console.error('[past-life] share card upload failed', error)
        return null
      }
    })()
    shareRemoteSourceRef.current = dataUrl
    shareUploadPromiseRef.current = promise
    setShareUploading(true)
    void promise.finally(() => {
      if (shareGenRef.current === gen) setShareUploading(false)
    })
    return promise
  }, [language])

  const handleOpenShare = useCallback(async () => {
    if (!result) return
    clearShareNotice()
    shareGenRef.current += 1
    shareRemoteSourceRef.current = null
    shareUploadPromiseRef.current = null
    setShareRemote(null)
    setShareUploading(false)
    setShareOpen(true)
    setShareError(false)
    setShareBusy(true)
    setShareDataUrl(null)
    try {
      const url = await buildShareCard()
      if (!url) throw new Error('no canvas')
      setShareDataUrl(url)
      // 카드가 만들어지면 곧바로 https 저장 주소를 백그라운드로 준비해 둔다.
      void prepareShareUrl(url, result.type)
    } catch (error) {
      console.error('[past-life] share card failed', error)
      setShareError(true)
    } finally {
      setShareBusy(false)
    }
  }, [result, buildShareCard, clearShareNotice, prepareShareUrl])

  const closeShareModal = useCallback(() => {
    clearShareNotice()
    shareGenRef.current += 1
    shareRemoteSourceRef.current = null
    shareUploadPromiseRef.current = null
    setShareRemote(null)
    setShareUploading(false)
    setShareOpen(false)
  }, [clearShareNotice])

  const handleDownloadCard = useCallback(async () => {
    if (!shareDataUrl || !result) return
    const filename = `destiny-tarot-past-life-${result.type.id}.png`
    let remote = shareRemote
    if (!remote) remote = await prepareShareUrl(shareDataUrl, result.type)

    if (isPiApp) {
      // in-app WebView는 <a download>·이미지 길게 누르기를 막는 경우가 많다.
      // https 주소로 실제 다운로드를 한 번 시도하고, 같은 주소를 클립보드에 복사해 둔다.
      if (!remote) {
        showShareNotice(t('pl.share.urlError'))
        return
      }
      clickDownloadAnchor(remote.downloadUrl, filename)
      const copied = await copyTextToClipboard(remote.downloadUrl)
      showShareNotice(copied ? t('pl.share.urlCopied') : remote.downloadUrl)
      return
    }

    // 일반 브라우저 / Play 판: https 주소가 준비됐으면 그것으로(서버 PNG),
    // 아직이면 기존처럼 data URL로 즉시 저장한다.
    clickDownloadAnchor(remote?.downloadUrl ?? shareDataUrl, filename)
    if (isMobileUa && !remote) {
      showShareNotice(t('pl.share.hint'))
    }
  }, [shareDataUrl, shareRemote, result, isPiApp, isMobileUa, prepareShareUrl, clickDownloadAnchor, t, showShareNotice])

  /** 모달의 '주소 복사' 버튼 — https 저장 주소를 클립보드에 넣는다. */
  const handleCopyShareUrl = useCallback(async () => {
    if (!shareDataUrl || !result) return
    let remote = shareRemote
    if (!remote) remote = await prepareShareUrl(shareDataUrl, result.type)
    if (!remote) {
      showShareNotice(t('pl.share.urlError'))
      return
    }
    const copied = await copyTextToClipboard(remote.downloadUrl)
    showShareNotice(copied ? t('pl.share.urlCopied') : remote.downloadUrl)
  }, [shareDataUrl, shareRemote, result, prepareShareUrl, showShareNotice, t])

  /** 모달의 '브라우저로 열기' — 화면 맞춤 HTML 보기 페이지(pageUrl)를 연다(확대·잘림 방지). */
  const handleOpenShareUrl = useCallback(async () => {
    if (!shareDataUrl || !result) return
    let remote = shareRemote
    if (!remote) remote = await prepareShareUrl(shareDataUrl, result.type)
    if (!remote) {
      showShareNotice(t('pl.share.urlError'))
      return
    }
    try {
      window.open(remote.pageUrl, '_blank', 'noopener,noreferrer')
    } catch (error) {
      console.error('[past-life] open share url failed', error)
    }
  }, [shareDataUrl, shareRemote, result, prepareShareUrl, showShareNotice, t])

  // ── 초대 링크(생일 미노출: ref + pl 코드만) ──
  const inviteUrl = useMemo(() => {
    if (!result) return ''
    return buildPastLifeInviteUrl(userCode, result.type.id)
  }, [result, userCode])

  const shareCaption = useMemo(() => {
    if (!result || !inviteUrl) return ''
    return fillVars(t('pl.caption'), {
      title: t(`pl.type.${result.type.id}.title`),
      rarity: result.type.rarity.toFixed(1),
      url: inviteUrl,
    })
  }, [result, inviteUrl, t])

  /** navigator.share 의 text — URL 은 url 필드로 한 번만 가므로 본문에는 넣지 않는다. */
  const shareCaptionNoUrl = useMemo(() => {
    if (!result) return ''
    return captionWithoutUrl(t('pl.caption'), {
      title: t(`pl.type.${result.type.id}.title`),
      rarity: result.type.rarity.toFixed(1),
    })
  }, [result, t])

  const handleNativeShareCard = useCallback(async () => {
    if (!shareDataUrl || !result) return
    const shareTitle = `${t('pl.title')} ✦ ${t(`pl.type.${result.type.id}.title`)}`
    const link = inviteUrl || (typeof window !== 'undefined' ? getSharePageBaseUrl() : '')
    const shareText = link ? `${shareTitle}\n${link}` : shareTitle
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      let triedFileShare = false
      try {
        const blob = await (await fetch(shareDataUrl)).blob()
        const file = new File([blob], `destiny-tarot-past-life-${result.type.id}.png`, { type: 'image/png' })
        const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean }
        if (nav.canShare?.({ files: [file] })) {
          triedFileShare = true
          await navigator.share({ files: [file], title: shareTitle, text: shareText })
          return
        }
      } catch {
        if (triedFileShare) {
          await copyTextToClipboard(shareText)
          showShareNotice(isPiApp ? t('pl.share.urlCopied') : t('pl.copied'))
          return
        }
      }
      try {
        await navigator.share({ title: shareTitle, text: shareText })
        return
      } catch {
        /* fall through to copy */
      }
    }
    await copyTextToClipboard(shareText)
    showShareNotice(isPiApp ? t('pl.share.urlCopied') : t('pl.copied'))
  }, [shareDataUrl, result, t, inviteUrl, isPiApp, showShareNotice])

  const handleShareInvite = useCallback(async () => {
    if (!inviteUrl) return
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        // text 에는 URL 이 없고 url 필드에만 한 번 담아 카톡에서 주소가 두 번 찍히지 않게 한다.
        await navigator.share({ title: t('pl.title'), text: shareCaptionNoUrl, url: inviteUrl })
        return
      }
    } catch {
      /* cancelled → fall through to copy */
    }
    try {
      await copyTextToClipboard(shareCaption)
      setCopiedInvite(true)
      window.setTimeout(() => setCopiedInvite(false), 2600)
    } catch {
      setCopiedInvite(true)
    }
  }, [inviteUrl, shareCaption, shareCaptionNoUrl, t])

  const harmony = useMemo(() => {
    if (!result || !friendType) return null
    return pastLifeHarmony(friendType, result.type)
  }, [result, friendType])

  // ── 풍부한 풀이(유형별 문장 + 17개국어 템플릿 조합) ──
  const richView = useMemo(() => {
    if (!result) return null
    const id = result.type.id
    const stats = result.type.stats
    const n = typeOrdinal(id)
    const rank = rankStats(stats)
    const title = t(`pl.type.${id}.title`)
    const pastJob = t(`pl.type.${id}.pastJob`)
    const tagline = t(`pl.type.${id}.tagline`)
    const storyLines = [
      { text: t(`pl.type.${id}.story.0`), para: 0 },
      { text: t(`pl.type.${id}.story.1`), para: 0 },
      { text: t(`pl.type.${id}.story.2`), para: 0 },
      { text: t(`pl.type.${id}.scene`), para: 1 },
      { text: fillVars(t(`pl.story.bridge.${n % 4}`), { pastJob, title, tagline }), para: 1 },
      { text: fillVars(t(`pl.story.legacy.${(n + 2) % 4}`), { pastJob, title, tagline }), para: 2 },
    ]
    const traits = [
      t(`pl.type.${id}.strength`),
      fillVars(t(`pl.trait.dominant.${rank.top}.${n % 2}`), { v: stats[rank.top] }),
      fillVars(t(`pl.trait.second.${rank.second}`), { v: stats[rank.second] }),
      fillVars(t('pl.trait.summary'), { top: t(`pl.stat.${rank.top}`), low: t(`pl.stat.${rank.low}`) }),
    ]
    const flowDomains = [
      {
        key: 'work',
        label: t('pl.flow.work'),
        line: t(`pl.type.${id}.work`),
        levelLine: fillVars(t(`pl.flow.work.level.${statLevel(stats.charisma)}`), { v: stats.charisma }),
      },
      {
        key: 'money',
        label: t('pl.flow.money'),
        line: t(`pl.type.${id}.money`),
        levelLine: fillVars(t(`pl.flow.money.level.${statLevel(stats.wealth)}`), { v: stats.wealth }),
      },
      {
        key: 'bond',
        label: t('pl.flow.bond'),
        line: t(`pl.type.${id}.bond`),
        levelLine: fillVars(t(`pl.flow.bond.level.${statLevel(stats.bond)}`), { v: stats.bond }),
      },
    ]
    const shadows = [
      t(`pl.type.${id}.shadow`),
      fillVars(t(`pl.shadow.low.${rank.low}`), { v: stats[rank.low] }),
      t(`pl.shadow.fix.${n % 3}`),
    ]
    const tips = [
      t(`pl.type.${id}.tip`),
      fillVars(t(`pl.tip.stat.${rank.top}.${n % 2}`), { v: stats[rank.top] }),
      fillVars(t(`pl.tip.stat.${rank.low}.${n % 2}`), { v: stats[rank.low] }),
    ]
    return { storyLines, traits, flowDomains, shadows, tips }
  }, [result, t])

  const DATE_INPUT_STYLE: React.CSSProperties = {
    ...SELECT_STYLE,
    padding: '0 4px',
    textAlign: 'center',
    fontSize: 14,
    fontVariantNumeric: 'tabular-nums',
  }

  /** 년·월·일 직접 입력 — Android WebView에서 화면을 덮는 네이티브 <select> 대신 숫자 키패드 입력. */
  const renderBirthSelects = () => {
    const yearId = 'pl-year'
    const monthId = 'pl-month'
    const dayId = 'pl-day'
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr 1fr', gap: 6 }}>
        <div>
          <label style={LABEL_STYLE} htmlFor={yearId}>{t('pl.form.year')}</label>
          <input
            id={yearId}
            data-pl="year"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            enterKeyHint="next"
            dir="ltr"
            placeholder="YYYY"
            maxLength={4}
            className="placeholder:text-[#7f78a8]"
            style={DATE_INPUT_STYLE}
            value={year}
            onChange={(e) => {
              const v = digitsOnly(e.target.value, 4)
              setYear(v)
              if (v.length === 4) focusById(monthId)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                focusById(monthId)
              }
            }}
          />
        </div>
        <div>
          <label style={LABEL_STYLE} htmlFor={monthId}>{t('pl.form.month')}</label>
          <input
            id={monthId}
            data-pl="month"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            enterKeyHint="next"
            dir="ltr"
            placeholder="MM"
            maxLength={2}
            className="placeholder:text-[#7f78a8]"
            style={DATE_INPUT_STYLE}
            value={month}
            onChange={(e) => {
              const v = digitsOnly(e.target.value, 2)
              // 2~9 한 자리는 두 자리 월(10~12)이 될 수 없으므로 바로 '0X'로 확정하고 일로 이동
              if (/^[2-9]$/.test(v)) {
                setMonth(`0${v}`)
                focusById(dayId)
                return
              }
              setMonth(v)
              const n = Number(v)
              if (v.length === 2 && n >= 1 && n <= 12) focusById(dayId)
            }}
            onBlur={() => {
              // 자동 포커스 이동(focusById) 직후 blur가 같은 렌더의 낡은 month('1')를 읽어
              // '11'이 '01'로 덮이던 버그 → 함수형 업데이트로 항상 최신 대기값을 패딩한다.
              setMonth((prev) => {
                const n = Number(prev)
                return prev && Number.isInteger(n) && n >= 1 && n <= 12 ? String(n).padStart(2, '0') : prev
              })
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                focusById(dayId)
              }
            }}
          />
        </div>
        <div>
          <label style={LABEL_STYLE} htmlFor={dayId}>{t('pl.form.day')}</label>
          <input
            id={dayId}
            data-pl="day"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            enterKeyHint="done"
            dir="ltr"
            placeholder="DD"
            maxLength={2}
            className="placeholder:text-[#7f78a8]"
            style={DATE_INPUT_STYLE}
            value={day}
            onChange={(e) => setDay(digitsOnly(e.target.value, 2))}
            onBlur={() => {
              setDay((prev) => {
                const n = Number(prev)
                return prev && Number.isInteger(n) && n >= 1 && n <= 31 ? String(n).padStart(2, '0') : prev
              })
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                e.currentTarget.blur()
              }
            }}
          />
        </div>
      </div>
    )
  }

  // ══ 친구 프리뷰 카드 (?pl= 으로 들어온 친구에게) ═══════════════════════════

  const friendPreview = friendType ? (
    <div
      data-pl="friend-preview"
      dir={textDir}
      style={{ ...GLASS_CARD_STYLE, padding: '14px 12px 14px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}
    >
      <div
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 9.5, fontWeight: 800,
          letterSpacing: '0.12em', color: '#ffe9a8', padding: '3px 10px', borderRadius: 999,
          background: 'rgba(251,191,36,0.14)', border: '1px solid rgba(251,191,36,0.6)',
        }}
      >
        ✦ {t('pl.friend.label')}
      </div>
      <div style={{ marginTop: 8, fontSize: 9.5, fontWeight: 800, letterSpacing: '0.18em', color: '#f7e7a8' }}>
        {fillVars(t('pl.arcana'), { arcana: friendType.arcana })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', margin: '2px auto 0', maxWidth: 170 }}>
        <PastLifeEmblem id={friendType.id} size={150} ariaLabel={t(`pl.type.${friendType.id}.title`)} />
      </div>
      <div
        dir="auto"
        style={{
          marginTop: 2, fontSize: 26, lineHeight: 1.15, fontWeight: 800, fontFamily: FONT_DISPLAY,
          letterSpacing: '0.08em', ...GOLD_TEXT_STYLE,
        }}
      >
        {friendType.hanja}
      </div>
      {language === 'ko' && (
        <div style={{ fontSize: 10.5, fontWeight: 700, color: '#cbbfe9', letterSpacing: '0.12em' }}>
          {friendType.hanjaKo}
        </div>
      )}
      <h3
        dir="auto"
        style={{ marginTop: 6, fontSize: 19, lineHeight: 1.2, fontWeight: 800, fontFamily: FONT_DISPLAY, ...GOLD_TEXT_STYLE }}
      >
        {t(`pl.type.${friendType.id}.title`)}
      </h3>
      <div style={{ marginTop: 4, fontSize: 11, fontWeight: 700, color: '#ffe9a8' }}>
        {t(`pl.type.${friendType.id}.pastJob`)}
      </div>
      <div
        style={{
          marginTop: 7, display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 999,
          background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)',
          color: '#33230a', fontSize: 10, fontWeight: 900,
        }}
      >
        ★ {fillVars(t('pl.badge'), { rarity: friendType.rarity.toFixed(1) })} · {t(`pl.tier.${friendType.tier}`)}
      </div>
      <p dir="auto" style={{ marginTop: 8, fontSize: 11.5, lineHeight: 1.5, color: '#e6dcff', fontStyle: 'italic' }}>
        “{t(`pl.type.${friendType.id}.tagline`)}”
      </p>
      <p dir="auto" style={{ marginTop: 5, fontSize: 11, lineHeight: 1.55, color: '#cfc3ef' }}>
        {t(`pl.type.${friendType.id}.story.0`)}
      </p>
      <p dir="auto" style={{ marginTop: 6, fontSize: 9.8, lineHeight: 1.45, color: '#a99bd8' }}>
        ☽ {t('pl.friend.previewNote')}
      </p>
      <button
        type="button"
        data-pl="friend-cta"
        onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
        style={{
          marginTop: 10, width: '100%', height: 42, borderRadius: 14,
          border: '1px solid rgba(255,255,255,0.55)',
          background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
          color: '#33230a', fontWeight: 900, fontSize: 13.5, cursor: 'pointer',
          boxShadow: '0 8px 22px rgba(212,175,55,0.32), inset 0 1px 0 rgba(255,255,255,0.65)',
        }}
      >
        {t('pl.friend.cta')}
      </button>
    </div>
  ) : null

  // ══ 렌더: 입력 폼 ═════════════════════════════════════════════════════════

  const formView = (
    <div dir={textDir} className="space-y-3">
      {friendPreview}

      <div ref={formRef} style={{ ...GLASS_CARD_STYLE, padding: '14px 12px 14px' }}>
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              fontSize: 10, fontWeight: 800, letterSpacing: '0.22em', color: '#f7e7a8',
              textShadow: '0 0 12px rgba(212,175,55,0.45)',
            }}
          >
            <span style={{ width: 22, height: 1, background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.85))' }} />
            <span style={{ color: '#fbbf24', fontSize: 8 }}>✦</span>
            {t('pl.eyebrow')}
            <span style={{ color: '#fbbf24', fontSize: 8 }}>✦</span>
            <span style={{ width: 22, height: 1, background: 'linear-gradient(90deg, rgba(212,175,55,0.85), transparent)' }} />
          </div>
          <h2
            style={{
              marginTop: 3, fontSize: 28, lineHeight: 1.12, fontWeight: 800, fontStyle: 'italic',
              fontFamily: FONT_DISPLAY, ...GOLD_TEXT_STYLE,
            }}
          >
            {t('pl.title')}
          </h2>
          <p dir="auto" style={{ marginTop: 5, fontSize: 11.5, lineHeight: 1.5, color: '#cfc3ef', padding: '0 4px' }}>
            {t('pl.subtitle')}
          </p>
        </div>

        <div style={{ marginTop: 12, textAlign: 'start' }}>
          <h3 style={{ fontSize: 13, fontWeight: 800, color: '#ffe9a8', marginBottom: 8 }}>
            ✦ {t('pl.form.heading')}
          </h3>
          <label style={LABEL_STYLE}>{t('pl.form.birthDate')}</label>
          {renderBirthSelects()}

          <div style={{ marginTop: 9, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ ...LABEL_STYLE, marginBottom: 0 }}>{t('pl.form.calendar')}</span>
            <div style={{ display: 'inline-flex', borderRadius: 999, overflow: 'hidden', border: '1px solid rgba(212,175,55,0.55)' }}>
              {(['solar', 'lunar'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  data-pl={`cal-${c}`}
                  onClick={() => setCalType(c)}
                  style={{
                    padding: '5px 14px', fontSize: 11, fontWeight: 800, cursor: 'pointer', border: 'none',
                    background: calType === c ? 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)' : 'rgba(9,14,42,0.8)',
                    color: calType === c ? '#33230a' : '#e9d9a3',
                  }}
                >
                  {t(`pl.form.${c}`)}
                </button>
              ))}
            </div>
          </div>

          {autofilled && (
            <p style={{ marginTop: 8, fontSize: 10, fontWeight: 700, color: '#a5f3d0' }}>
              ✓ {t('pl.form.autofilled')}
            </p>
          )}

          {formError && (
            <p dir="auto" role="alert" style={{ marginTop: 8, fontSize: 11.5, color: '#fda4af', fontWeight: 700 }}>
              {formError}
            </p>
          )}

          <button
            type="button"
            data-pl="reveal"
            onClick={handleReveal}
            style={{
              marginTop: 12, width: '100%', height: 46, borderRadius: 15,
              border: '1px solid rgba(255,255,255,0.55)',
              background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
              color: '#33230a', fontWeight: 900, fontSize: 15, letterSpacing: '0.005em',
              boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.65)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}
          >
            <span>✦</span>
            <span>{t('pl.form.submit')}</span>
            {!skipPointCharge && <span style={{ fontSize: 12, fontWeight: 800, opacity: 0.75 }}>· {ANALYSIS_COST}P</span>}
          </button>
        </div>
      </div>

      <div style={{ ...GLASS_SOFT_STYLE, padding: '10px 12px' }}>
        <p dir="auto" style={{ fontSize: 10.2, lineHeight: 1.55, color: '#cbbfe9', textAlign: 'center' }}>
          ☽ {t('pl.form.note')}
        </p>
        <p dir="auto" style={{ marginTop: 4, fontSize: 9.8, lineHeight: 1.5, color: '#9f92c9', textAlign: 'center' }}>
          🔒 {t('pl.gloss.privacy')}
        </p>
      </div>

      <PointsInsufficientModal
        isOpen={showPointsModal}
        onClose={() => setShowPointsModal(false)}
        currentPoints={points ?? 0}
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

  // ══ 렌더: 결과 ═════════════════════════════════════════════════════════════

  const resultView = result ? (
    <div ref={resultRef} dir={textDir} className="space-y-2.5 scroll-mt-4">
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          data-pl="new-card"
          onClick={() => {
            setStep('form')
            setResult(null)
          }}
          style={{
            borderRadius: 999, padding: '4px 10px', fontSize: 11.5, fontWeight: 700,
            background: 'rgba(28,14,58,0.85)', color: '#e9d9a3',
            border: '1px solid rgba(212,175,55,0.42)', cursor: 'pointer',
          }}
        >
          ↺ {t('pl.newCard')}
        </button>
      </div>

      {/* 친구가 보낸 초대 배너 + 전생 궁합 */}
      {friendType && (
        <div
          data-pl="friend-banner"
          style={{
            ...GLASS_SOFT_STYLE, padding: '9px 11px', textAlign: 'center',
            border: '1px solid rgba(251,191,36,0.55)', background: 'linear-gradient(180deg, rgba(46,30,10,0.55) 0%, rgba(14,18,52,0.78) 100%)',
          }}
        >
          <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.12em', color: '#ffd98a' }}>
            ✉ {t('pl.friend.banner')}
          </div>
          <div dir="auto" style={{ marginTop: 3, fontSize: 13, fontWeight: 800, color: '#fff3d0' }}>
            {t('pl.friend.label')}: {t(`pl.type.${friendType.id}.title`)}
          </div>
          <div dir="auto" style={{ marginTop: 2, fontSize: 12.5, fontWeight: 800, color: '#ffe9a8' }}>
            {friendType.id === result.type.id
              ? t('pl.friend.same')
              : fillVars(t('pl.friend.harmony'), { p: harmony ?? 0 })}
          </div>
        </div>
      )}

      {/* 아르카나 프레임 카드 */}
      <div
        style={{
          ...GLASS_CARD_STYLE, padding: '12px 12px 14px', textAlign: 'center', position: 'relative', overflow: 'hidden',
          background: 'linear-gradient(170deg, rgba(24,30,92,0.9) 0%, rgba(14,18,66,0.94) 55%, rgba(28,20,64,0.94) 100%)',
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-[5px] rounded-[14px]"
          style={{ border: '1px solid rgba(247,231,168,0.22)' }}
        />
        <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.22em', color: '#f7e7a8' }}>
          {fillVars(t('pl.arcana'), { arcana: result.type.arcana })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', margin: '2px auto 0', maxWidth: 190 }}>
          <PastLifeEmblem id={result.type.id} size={168} ariaLabel={t(`pl.type.${result.type.id}.title`)} />
        </div>
        <div
          dir="auto"
          style={{
            marginTop: 2, fontSize: 30, lineHeight: 1.1, fontWeight: 800, fontFamily: FONT_DISPLAY,
            letterSpacing: '0.08em', ...GOLD_TEXT_STYLE,
          }}
        >
          {result.type.hanja}
        </div>
        {language === 'ko' && (
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#cbbfe9', letterSpacing: '0.12em' }}>
            {result.type.hanjaKo}
          </div>
        )}
        <h2
          dir="auto"
          style={{
            marginTop: 6, fontSize: 24, lineHeight: 1.18, fontWeight: 800, fontFamily: FONT_DISPLAY,
            wordBreak: 'keep-all', overflowWrap: 'anywhere', ...GOLD_TEXT_STYLE,
          }}
        >
          {t(`pl.type.${result.type.id}.title`)}
        </h2>
        <div dir="auto" style={{ marginTop: 4, fontSize: 13, fontWeight: 700, color: '#ffe9a8' }}>
          {t(`pl.type.${result.type.id}.pastJob`)}
        </div>
        <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 5 }}>
          <span
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 3, minHeight: 22, padding: '2px 10px', borderRadius: 999,
              background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)',
              color: '#33230a', fontSize: 11.5, fontWeight: 900,
              boxShadow: '0 0 12px rgba(251,191,36,0.34), inset 0 1px 0 rgba(255,255,255,0.6)',
            }}
          >
            ★ {fillVars(t('pl.badge'), { rarity: result.type.rarity.toFixed(1) })}
          </span>
          <span
            style={{
              display: 'inline-flex', alignItems: 'center', padding: '2px 10px', borderRadius: 999,
              background: 'rgba(8,12,38,0.72)', border: '1px solid rgba(212,175,55,0.55)',
              color: '#ffe9a8', fontSize: 11.5, fontWeight: 800,
            }}
          >
            {t(`pl.tier.${result.type.tier}`)}
          </span>
        </div>
        <p dir="auto" style={{ marginTop: 8, fontSize: 13, lineHeight: 1.55, color: '#e6dcff', fontStyle: 'italic' }}>
          “{t(`pl.type.${result.type.id}.tagline`)}”
        </p>
      </div>

      {/* 쉬운 뜻풀이 */}
      <div style={{ ...GLASS_SOFT_STYLE, padding: '10px 12px' }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#f7e7a8', marginBottom: 4 }}>
          ✦ {t('pl.section.easy')}
        </div>
        <p dir="auto" style={{ fontSize: 13, lineHeight: 1.65, color: '#e2d9fb' }}>
          {t(`pl.type.${result.type.id}.easy`)}
        </p>
      </div>

      {/* 능력치 4종 */}
      <div style={{ ...GLASS_CARD_STYLE, padding: '10px 12px 12px' }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#f7e7a8', marginBottom: 6 }}>
          ✦ {t('pl.section.stats')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {PAST_LIFE_STAT_KEYS.map((k) => {
            const val = result.type.stats[k]
            const [c1, c2] = STAT_COLORS[k]
            return (
              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 64, flexShrink: 0, fontSize: 12, fontWeight: 800, color: '#f0e2b6', textAlign: 'start' }}>
                  {t(`pl.stat.${k}`)}
                </span>
                <span style={{ flex: 1, height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
                  <span
                    style={{
                      display: 'block', height: '100%', width: `${val}%`, borderRadius: 999,
                      background: `linear-gradient(90deg, ${c1}, ${c2})`,
                      boxShadow: `0 0 10px ${c2}88`,
                    }}
                  />
                </span>
                <span style={{ width: 26, flexShrink: 0, textAlign: 'end', fontSize: 14, fontWeight: 800, fontFamily: FONT_DISPLAY, color: '#ffe9a8' }}>
                  {val}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 전생 이야기 — 6줄 3문단(배경·일상 + 대표 장면 + 남긴 유산) */}
      <div data-pl-card="story" style={{ ...GLASS_SOFT_STYLE, padding: '10px 12px' }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#f7e7a8', marginBottom: 5 }}>
          ✦ {t('pl.section.story')}
        </div>
        {richView && [0, 1, 2].map((para) => (
          <div key={para} data-pl-story-para={para} style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: para ? 7 : 0 }}>
            {richView.storyLines.filter((l) => l.para === para).map((l, i) => (
              <p
                key={i}
                dir="auto"
                style={{
                  fontSize: 13.5, lineHeight: 1.65,
                  color: para === 1 && i === 0 ? '#fff4cf' : '#ece6ff',
                  fontWeight: para === 1 && i === 0 ? 700 : 400,
                }}
              >
                {l.text}
              </p>
            ))}
          </div>
        ))}
      </div>

      {/* 현생에 남은 기질 · 강점 */}
      <div data-pl-card="traits" style={{ ...GLASS_SOFT_STYLE, padding: '10px 12px' }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#f7e7a8', marginBottom: 5 }}>
          ✦ {t('pl.section.traits')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {richView?.traits.map((line, i) => (
            <p key={i} dir="auto" style={{ fontSize: 13.5, lineHeight: 1.65, color: i === 0 ? '#fff4cf' : '#e6deff', fontWeight: i === 0 ? 700 : 400 }}>
              {line}
            </p>
          ))}
        </div>
      </div>

      {/* 재물 · 일 · 인연 흐름 */}
      <div data-pl-card="flow" style={{ ...GLASS_SOFT_STYLE, padding: '10px 12px' }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#f7e7a8', marginBottom: 5 }}>
          ✦ {t('pl.section.flow')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {richView?.flowDomains.map((d) => (
            <div
              key={d.key}
              data-pl-flow={d.key}
              style={{ padding: '7px 9px', borderRadius: 12, background: 'rgba(8,12,38,0.45)', border: '1px solid rgba(212,175,55,0.22)' }}
            >
              <div
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 900, color: '#33230a',
                  background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 50%, #d4af37 100%)', borderRadius: 999, padding: '2px 9px', marginBottom: 4,
                }}
              >
                {d.label}
              </div>
              <p dir="auto" style={{ fontSize: 13.5, lineHeight: 1.62, color: '#f1ecff' }}>{d.line}</p>
              <p dir="auto" style={{ marginTop: 3, fontSize: 12.5, lineHeight: 1.6, color: '#c3b8ea' }}>{d.levelLine}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 주의할 습관 · 그림자 */}
      <div data-pl-card="shadow" style={{ ...GLASS_SOFT_STYLE, padding: '10px 12px' }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#f7e7a8', marginBottom: 5 }}>
          ✦ {t('pl.section.shadow')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {richView?.shadows.map((line, i) => (
            <p key={i} dir="auto" style={{ fontSize: 13.5, lineHeight: 1.65, color: i === 0 ? '#ffe6ee' : '#e6deff', fontWeight: i === 0 ? 700 : 400 }}>
              {line}
            </p>
          ))}
        </div>
      </div>

      {/* 2027 현생 조언 — 핵심 문장 + 실천 팁 3가지 */}
      <div
        data-pl-card="advice"
        style={{
          ...GLASS_CARD_STYLE, padding: '11px 12px 12px',
          background: 'linear-gradient(170deg, rgba(44,26,92,0.78) 0%, rgba(14,18,62,0.9) 100%)',
          border: '1.5px solid rgba(196,181,232,0.55)',
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', color: '#ffd98a', marginBottom: 5 }}>
          ★ {t('pl.section.advice')}
        </div>
        <p dir="auto" style={{ fontSize: 14.5, lineHeight: 1.65, color: '#fff6da', fontWeight: 800 }}>
          {t(`pl.type.${result.type.id}.advice.0`)}
        </p>
        <p dir="auto" style={{ marginTop: 3, fontSize: 13.5, lineHeight: 1.65, color: '#f3eeff' }}>
          {t(`pl.type.${result.type.id}.advice.1`)}
        </p>
        <div style={{ marginTop: 9, fontSize: 11.5, fontWeight: 800, letterSpacing: '0.06em', color: '#ffd98a' }}>
          ✦ {t('pl.section.tips')}
        </div>
        <ol data-pl-tips="1" style={{ listStyle: 'none', margin: '5px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
          {richView?.tips.map((tip, i) => (
            <li key={i} data-pl-tip-index={i} style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
              <span
                aria-hidden="true"
                style={{
                  flexShrink: 0, width: 18, height: 18, borderRadius: 999, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 900, color: '#33230a', marginTop: 2,
                  background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 50%, #d4af37 100%)',
                }}
              >
                {i + 1}
              </span>
              <span dir="auto" style={{ minWidth: 0, fontSize: 13.5, lineHeight: 1.62, color: '#f3eeff', overflowWrap: 'anywhere', wordBreak: 'break-word' }}>{tip}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* CTA */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 4 }}>
        <button
          type="button"
          data-pl="save-card"
          onClick={handleOpenShare}
          style={{
            width: '100%', height: 50, borderRadius: 16, border: '1px solid rgba(255,255,255,0.55)',
            background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
            color: '#33230a', fontWeight: 900, fontSize: 15, cursor: 'pointer',
            boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.65)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}
        >
          ⬇ {t('pl.saveCard')}
        </button>
        <button
          type="button"
          data-pl="invite"
          onClick={handleShareInvite}
          style={{
            width: '100%', height: 46, borderRadius: 16, cursor: 'pointer',
            border: '1px solid rgba(212,175,55,0.6)',
            background: 'linear-gradient(160deg, rgba(19,28,74,0.85) 0%, rgba(8,12,38,0.92) 100%)',
            color: '#ffe9a8', fontWeight: 800, fontSize: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}
        >
          👥 {t('pl.invite')}
        </button>
        {copiedInvite && (
          <p role="status" aria-live="polite" style={{ textAlign: 'center', fontSize: 12, fontWeight: 700, color: '#a5f3d0' }}>
            ✓ {t('pl.copied')}
          </p>
        )}
        <p dir="auto" style={{ textAlign: 'center', fontSize: 10.8, lineHeight: 1.55, color: '#a99bd8' }}>
          🔒 {t('pl.share.privacy')}
        </p>
      </div>

      {/* 이 카드는 어떻게 나오나요? */}
      <div style={{ ...GLASS_SOFT_STYLE, padding: '4px 12px' }}>
        <button
          type="button"
          data-pl="glossary-toggle"
          onClick={() => setGlossOpen((v) => !v)}
          aria-expanded={glossOpen}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6,
            background: 'transparent', border: 'none', cursor: 'pointer', padding: '8px 0',
            color: '#ffe9a8', fontSize: 12.5, fontWeight: 800,
          }}
        >
          <span>☽ {t('pl.gloss.title')}</span>
          <span aria-hidden style={{ fontSize: 12 }}>{glossOpen ? '▴' : '▾'}</span>
        </button>
        {glossOpen && (
          <div style={{ paddingBottom: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(['whatIsThis', 'howCalculated', 'birthMonth', 'dayStem', 'dayBranch', 'hanja', 'privacy'] as const).map((k) => (
              <p key={k} dir="auto" style={{ fontSize: 11.5, lineHeight: 1.6, color: '#d6cef2' }}>
                <span style={{ color: '#f7d774', fontWeight: 800 }}>✦ </span>
                {t(`pl.gloss.${k}`)}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* 카드 저장 모달 */}
      {shareOpen && typeof document !== 'undefined' && createPortal(
        <div
          data-pl="share-modal"
          role="dialog"
          aria-modal="true"
          onClick={closeShareModal}
          style={{
            position: 'fixed', inset: 0, zIndex: 90, background: 'rgba(2,4,18,0.82)',
            backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }}
        >
          <div
            dir={textDir}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%', maxWidth: 360, maxHeight: '88vh', overflowY: 'auto', borderRadius: 22, padding: 14,
              background: 'linear-gradient(170deg, rgba(20,28,82,0.98) 0%, rgba(8,12,40,0.99) 100%)',
              border: '1.5px solid rgba(212,175,55,0.65)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
            }}
          >
            <div style={{ textAlign: 'center', fontSize: 15, fontWeight: 800, color: '#ffe9a8', marginBottom: 8 }}>
              ✦ {t('pl.share.title')}
            </div>
            {shareBusy && (
              <div style={{ padding: '48px 0', textAlign: 'center', fontSize: 12, color: '#cbbfe9' }}>
                <span className="inline-block animate-pulse">…</span>
              </div>
            )}
            {shareError && (
              <div style={{ padding: '24px 0', textAlign: 'center', fontSize: 12, color: '#fda4af' }}>
                {t('pl.share.error')}
              </div>
            )}
            {shareDataUrl && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={isPiApp && shareRemote ? shareRemote.viewUrl : shareDataUrl}
                  alt={t(`pl.type.${result.type.id}.title`)}
                  data-pl="share-image"
                  style={{
                    display: 'block', margin: '0 auto', width: 'auto', height: 'auto',
                    maxWidth: '100%', maxHeight: '46dvh', objectFit: 'contain', borderRadius: 14,
                    border: '1px solid rgba(212,175,55,0.4)', WebkitTouchCallout: 'default', userSelect: 'auto',
                  }}
                />
                {isPiApp ? (
                  <>
                    {/* Android in-app WebView는 data: 이미지 길게 누르기를 막으므로
                        거짓 안내('길게 눌러 저장') 대신 실제 저장 경로를 보여 준다. */}
                    <p
                      data-pl="share-hint"
                      dir="auto"
                      style={{ marginTop: 8, textAlign: 'center', fontSize: 10.5, lineHeight: 1.45, color: '#cbbfe9' }}
                    >
                      ☽ {t('pl.share.webviewHint')}
                    </p>
                    {shareUploading && !shareRemote && (
                      <p
                        data-pl="share-preparing"
                        role="status"
                        aria-live="polite"
                        dir="auto"
                        style={{ marginTop: 6, textAlign: 'center', fontSize: 10.5, lineHeight: 1.4, color: '#f7e7a8' }}
                      >
                        {t('pl.share.preparingUrl')}
                      </p>
                    )}
                  </>
                ) : isMobileUa ? (
                  <p
                    data-pl="share-hint"
                    role={shareNotice === t('pl.share.hint') ? 'status' : undefined}
                    aria-live={shareNotice === t('pl.share.hint') ? 'polite' : undefined}
                    dir="auto"
                    style={
                      shareNotice === t('pl.share.hint')
                        ? {
                            marginTop: 8, width: '100%', borderRadius: 12, padding: '9px 11px',
                            background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 68%, #c99a24 100%)',
                            border: '1px solid rgba(255,246,208,0.9)', color: '#2a1a03',
                            fontSize: 11.5, fontWeight: 800, lineHeight: 1.4, textAlign: 'center',
                            boxShadow: '0 8px 22px rgba(251,191,36,0.34), inset 0 1px 0 rgba(255,255,255,0.7)',
                          }
                        : { marginTop: 8, textAlign: 'center', fontSize: 10.5, lineHeight: 1.45, color: '#cbbfe9' }
                    }
                  >
                    ☽ {t('pl.share.hint')}
                  </p>
                ) : null}
                {shareNotice && shareNotice !== t('pl.share.hint') && (
                  <div
                    role="status"
                    aria-live="polite"
                    data-pl="share-toast"
                    dir="auto"
                    style={{
                      marginTop: 8, width: '100%', boxSizing: 'border-box', borderRadius: 12, padding: '9px 11px',
                      background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 68%, #c99a24 100%)',
                      border: '1px solid rgba(255,246,208,0.9)', color: '#2a1a03',
                      fontSize: 11.5, fontWeight: 800, lineHeight: 1.4, textAlign: 'center',
                      boxShadow: '0 8px 22px rgba(251,191,36,0.34), inset 0 1px 0 rgba(255,255,255,0.7)',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {shareNotice}
                  </div>
                )}
                <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    type="button"
                    data-pl="share-download"
                    onClick={() => void handleDownloadCard()}
                    style={{
                      height: 42, borderRadius: 13, cursor: 'pointer', fontWeight: 900, fontSize: 12.5,
                      border: '1px solid rgba(255,255,255,0.5)',
                      background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)', color: '#33230a',
                    }}
                  >
                    ⬇ {t('pl.share.download')}
                  </button>
                  <button
                    type="button"
                    data-pl="share-native"
                    onClick={() => void handleNativeShareCard()}
                    style={{
                      height: 42, borderRadius: 13, cursor: 'pointer', fontWeight: 800, fontSize: 12.5,
                      border: '1px solid rgba(212,175,55,0.6)', background: 'rgba(9,14,42,0.85)', color: '#ffe9a8',
                    }}
                  >
                    ↗ {t('pl.share.share')}
                  </button>
                </div>
                {isPiApp && (
                  <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <button
                      type="button"
                      data-pl="share-copy-url"
                      onClick={() => void handleCopyShareUrl()}
                      style={{
                        height: 40, borderRadius: 12, cursor: 'pointer', fontWeight: 800, fontSize: 12,
                        background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                        border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8',
                      }}
                    >
                      ⧉ {t('pl.share.copyUrl')}
                    </button>
                    <a
                      data-pl="share-open-url"
                      href={shareRemote ? shareRemote.pageUrl : undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (shareRemote) return
                        e.preventDefault()
                        void handleOpenShareUrl()
                      }}
                      style={{
                        height: 40, borderRadius: 12, boxSizing: 'border-box', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                        border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8', fontWeight: 800, fontSize: 12,
                        cursor: 'pointer', textDecoration: 'none', opacity: shareRemote ? 1 : 0.72,
                      }}
                    >
                      ↗ {t('pl.share.openUrl')}
                    </a>
                  </div>
                )}
              </>
            )}
            <p style={{ marginTop: 8, textAlign: 'center', fontSize: 9.8, color: '#a99bd8' }}>
              🔒 {t('pl.share.privacy')}
            </p>
            <button
              type="button"
              data-pl="share-close"
              onClick={closeShareModal}
              style={{
                marginTop: 8, width: '100%', height: 38, borderRadius: 12, cursor: 'pointer', fontWeight: 700, fontSize: 12,
                border: '1px solid rgba(212,175,55,0.4)', background: 'rgba(20,12,46,0.8)', color: '#e9d9a3',
              }}
            >
              {t('pl.share.close')}
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  ) : null

  if (legacyLocked) return <LegacyLockCard feature="pastlife" />

  return step === 'result' && result ? resultView : formView
}
