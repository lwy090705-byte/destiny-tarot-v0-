"use client"

/**
 * ✨ 별자리(Big 3) × 동양 오행 — East × West Chart
 * ─────────────────────────────────────────────────────────────────────────────
 * 확정 시안(`mockup-zodiac-eastwest/`)의 다크 골드 럭셔리 글래스 톤을 앱 안에서 구현.
 *
 *  · 입력(폼): 생년월일(필수) · 출생시간(선택) · 성별(선택) · 이름/닉네임(선택) · 양력/음력
 *      - 저장된 사주 프로필이 있으면 자동으로 채운다.
 *  · 조회 비용: 10P — 기존 앱 패턴 그대로
 *      - `usePointsExemption()`(운영자 면제) · 프리미엄 `shouldSkipFortunePointCharge`
 *      - 부족하면 `PointsInsufficientModal`
 *  · 결과: 천구 휠(Big 3) · Cross-Match Synergy(20조합) · 4대 밸런스 · 리딩 · 2027 Power Window
 *  · 카드 저장·공유: HTML5 Canvas 1080×1920 PNG → 서버 https 다운로드(POST /api/share-card) / Web Share / 모바일 WebView 대응 모달
 *  · 친구 궁합: 비교 링 · Cosmic Synergy · East/West 관계 · 초대 링크(?ew=코드만)
 *  · 모든 한자/동양 용어와 서양 별자리 용어 옆에 쉬운 1줄 설명(17개국어) 병기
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
import { getBirthHourOptions } from '@/lib/i18n/birth-hour-labels'
import { ZodiacWheelSvg, CompatRingsSvg } from './zodiac-eastwest-art'
// 구버전(7161) 셸 잠금 — 별자리 × 오행은 정식 메인넷 신버전 전용이다(타로는 잠그지 않는다).
import { isLegacyAppStudioShell } from '@/lib/legacy-shell'
import { LegacyLockCard } from './legacy-lock-card'
import {
  computeEastWestChart,
  computeCompatibility,
  toIdentity,
  encodeIdentityCode,
  decodeIdentityCode,
  isValidBirthDate,
  eastIdentityHanja,
  EAST_ELEMENT_HANJA,
  EAST_BRANCH_HANJA,
  ZODIAC_GLYPHS,
  SIGN_WESTERN_ELEMENT,
  type EastWestChart,
  type ChartIdentity,
  type WesternElement,
  type EastElement,
} from '@/lib/zodiac-eastwest'
import { isPiBrowserEnvironment } from '@/lib/pi-browser'
import { replaceUrlPreservingState, useBackLayer } from '@/lib/back-nav'
import { getSharePageBaseUrl } from '@/lib/referral-invite'

interface ZodiacEastWestSectionProps {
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
  onCalendarTypeChange?: (type: 'solar' | 'lunar') => void
  hasProfile?: boolean
}

type Step = 'form' | 'result' | 'compare'

/** POST /api/share-card 응답 — 서버에 임시 보관된 카드 PNG의 https 주소들 */
type ShareCardRemote = {
  id: string
  /** Content-Disposition: attachment 로 내려받는 주소(?dl=1) */
  downloadUrl: string
  /** 브라우저에서 이미지로 바로 보는 주소(inline) */
  viewUrl: string
  /** 화면 맞춤 HTML 보기 페이지(?page=1) — 원본 1080×1920 PNG를 통째로 맞춰 보여 주고 `PNG 저장` 버튼을 둔다 */
  pageUrl: string
}

const ANALYSIS_COST = 10
/** 제목용 글꼴 — Playfair(라틴 세리프) + 한글 세리프 폴백(리눅스에서도 한글이 깨지지 않게) */
const FONT_DISPLAY = "var(--font-playfair, 'Playfair Display'), 'Playfair Display', var(--font-sans), 'Noto Sans KR', 'Noto Serif KR', 'Noto Serif CJK KR', 'Noto Sans CJK KR', 'Apple SD Gothic Neo', 'Malgun Gothic', serif"
/** 본문·라벨용 글꼴 — 앱 본문 글꼴 + 한글 폴백 */
const FONT_SANS = "var(--font-sans), 'Noto Sans KR', 'Noto Sans CJK KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"
const MIN_BIRTH_YEAR = 1926
const MAX_BIRTH_YEAR = 2026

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

function fillVars(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`,
  )
}

/** 심화 리포트 문단 — 빈 줄(\n\n)로 나뉜 문단을 각각 <p>로 그린다. */
function renderRichParagraphs(text: string): React.ReactNode {
  return text
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((p, i) => (
      <p
        key={i}
        data-rich-para=""
        dir="auto"
        style={{
          marginTop: i === 0 ? 0 : 7,
          fontSize: 12.4,
          lineHeight: 1.62,
          color: '#e9e1ff',
          fontFamily: FONT_DISPLAY,
          textShadow: '0 1px 2px rgba(0,0,0,0.35)',
        }}
      >
        {p}
      </p>
    ))
}

/** 심화 리포트 줄 목록 — \n 으로 나뉜 줄을 기호와 함께 그린다. */
function renderRichLines(text: string, marker: string, color: string): React.ReactNode {
  return text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((ln, i) => (
      <div key={i} data-rich-line="" dir="auto" style={{ display: 'flex', gap: 6, alignItems: 'flex-start', marginTop: i === 0 ? 0 : 4 }}>
        <span aria-hidden="true" style={{ color, fontSize: 9, lineHeight: '1.55', flexShrink: 0 }}>{marker}</span>
        <span style={{ minWidth: 0, flex: 1, fontSize: 11.6, lineHeight: 1.5, color: '#e6defc' }}>{ln}</span>
      </div>
    ))
}

/** 심화 리포트 소제목 — 금빛 라벨 + 아이콘. */
function richSectionTitle(label: string, icon: string): React.ReactNode {
  return (
    <div dir="auto" style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
      <span aria-hidden="true" style={{ color: '#fbbf24', fontSize: 8.5 }}>{icon}</span>
      <span style={{ fontSize: 10.6, fontWeight: 800, letterSpacing: '0.04em', color: '#f7e7a8' }}>{label}</span>
    </div>
  )
}

/** 실천 팁 3개 — 금빛 번호 배지와 함께. */
function renderRichTips(tips: string[]): React.ReactNode {
  return tips.map((tip, i) => (
    <div key={i} dir="auto" style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
      <span
        style={{
          width: 17, height: 17, borderRadius: '50%', flexShrink: 0,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)',
          color: '#33230a', fontSize: 9.5, fontWeight: 900,
        }}
      >
        {i + 1}
      </span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 11.6, lineHeight: 1.5, color: '#e6defc' }}>{tip}</span>
    </div>
  ))
}

function parseHourSelect(value: string): number | undefined {
  if (value === 'unknown' || value === '') return undefined
  const n = Number(value)
  return Number.isFinite(n) ? n : undefined
}

/** 입력값에서 숫자만 남기고 최대 길이로 자른다(년·월·일 직접 입력용). */
function digitsOnly(raw: string, max: number): string {
  return raw.replace(/[^0-9]/g, '').slice(0, max)
}

function focusById(id: string): void {
  if (typeof document === 'undefined') return
  document.getElementById(id)?.focus()
}

function isValidInputBirthDate(year: number, month: number, day: number): boolean {
  return year >= MIN_BIRTH_YEAR && year <= MAX_BIRTH_YEAR && isValidBirthDate(year, month, day)
}

interface GoldSelectOption {
  value: string
  label: string
}

/**
 * 다크 골드 커스텀 선택기 — Android WebView(Pi Browser)에서 화면을 꽉 채우는
 * 네이티브 `<select>` 대신, 앱과 같은 다크 글래스 모달 목록으로 열고 닫는다.
 */
function GoldSelect({
  id,
  value,
  options,
  onChange,
  ariaLabel,
  menuTitle,
  closeLabel,
  dataAttr,
  dir = 'ltr',
}: {
  id: string
  value: string
  options: GoldSelectOption[]
  onChange: (v: string) => void
  ariaLabel: string
  menuTitle: string
  closeLabel: string
  dataAttr: string
  dir?: 'ltr' | 'rtl'
}) {
  const [open, setOpen] = useState(false)
  // 폰 뒤로가기 → 열린 선택기 목록만 닫는다.
  useBackLayer(open, () => setOpen(false))
  const current = options.find((o) => o.value === value) ?? options[0]

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <button
        id={id}
        type="button"
        data-ew={dataAttr}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        style={{
          ...SELECT_STYLE,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          padding: '0 10px',
          cursor: 'pointer',
          textAlign: dir === 'rtl' ? 'right' : 'left',
        }}
      >
        <span
          style={{
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontWeight: value === 'unknown' || value === '' ? 600 : 700,
            color: value === 'unknown' || value === '' ? '#cfc5e8' : '#fff7dc',
          }}
        >
          {current?.label ?? ''}
        </span>
        <span aria-hidden style={{ flexShrink: 0, color: '#f7d774', fontSize: 10 }}>▼</span>
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <div
          role="presentation"
          dir={dir}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false)
          }}
          style={{
            position: 'fixed', inset: 0, zIndex: 130,
            background: 'rgba(2,5,20,0.74)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px 16px',
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={menuTitle}
            data-ew-dialog={dataAttr}
            style={{
              width: '100%', maxWidth: 360, maxHeight: 'min(62dvh, 480px)',
              display: 'flex', flexDirection: 'column', overflow: 'hidden',
              borderRadius: 20,
              background: 'linear-gradient(180deg, rgba(20,26,72,0.98) 0%, rgba(8,12,38,0.99) 100%)',
              border: '1.5px solid rgba(212,175,55,0.72)',
              boxShadow: '0 22px 60px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.12)',
            }}
          >
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                padding: '12px 14px', borderBottom: '1px solid rgba(212,175,55,0.25)',
              }}
            >
              <span dir="auto" style={{ fontSize: 12.5, fontWeight: 800, color: '#ffe9a8' }}>{menuTitle}</span>
              <button
                type="button"
                aria-label={closeLabel}
                onClick={() => setOpen(false)}
                style={{
                  width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                  background: 'rgba(10,14,44,0.82)', border: '1px solid rgba(212,175,55,0.55)',
                  color: '#f7e7a8', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>
            <div
              role="listbox"
              aria-label={menuTitle}
              style={{
                overflowY: 'auto', WebkitOverflowScrolling: 'touch',
                padding: 6, display: 'flex', flexDirection: 'column', gap: 4,
              }}
            >
              {options.map((o) => {
                const selected = o.value === value
                return (
                  <button
                    key={o.value || 'none'}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    data-ew-option={dataAttr}
                    data-value={o.value}
                    onClick={() => {
                      onChange(o.value)
                      setOpen(false)
                    }}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                      minHeight: 40, padding: '8px 10px', borderRadius: 11,
                      border: selected ? '1px solid rgba(255,246,208,0.85)' : '1px solid rgba(212,175,55,0.2)',
                      background: selected
                        ? 'linear-gradient(135deg, rgba(255,243,196,0.96) 0%, rgba(212,175,55,0.92) 100%)'
                        : 'rgba(13,20,54,0.66)',
                      color: selected ? '#2a1a03' : '#f2e9ff',
                      fontSize: 12, fontWeight: selected ? 900 : 600,
                      textAlign: dir === 'rtl' ? 'right' : 'left', cursor: 'pointer',
                    }}
                  >
                    <span dir="auto" style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.label}</span>
                    {selected && <span aria-hidden style={{ fontSize: 11, fontWeight: 900 }}>✓</span>}
                  </button>
                )
              })}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}

/** 클립보드 복사 — Pi Browser 등 WebView에서도 clipboard API 실패 시 textarea+execCommand로 폴백. */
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

export function ZodiacEastWestSection({
  profileId,
  userCode,
  nickname,
  initialYear,
  initialMonth,
  initialDay,
  initialHour,
  initialName,
  initialGender,
  calendarType,
  onCalendarTypeChange,
}: ZodiacEastWestSectionProps) {
  // 구버전(7161) 셸: 별자리 × 오행은 정식 메인넷 신버전 전용 — 화면 대신 잠금 안내 카드를 보여 준다.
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
  /** 폼·궁합 화면 맨 위로 자동 스크롤 (단계 전환 때 화면이 하단으로 떨어지는 것 방지) */
  const { targetRef: formRef, requestScroll: requestFormScroll } = useResultScroll()

  const hourOptions = useMemo(() => getBirthHourOptions(language), [language])
  const isRtl = language === 'ar'
  const textDir = isRtl ? 'rtl' : 'ltr'

  // 저장된 사주 프로필이 있으면 자동 채움
  const hasSavedBirth = Boolean(
    initialYear && initialMonth && initialDay && isValidBirthDate(initialYear, initialMonth, initialDay),
  )

  // ── 입력 폼 상태 ──
  const [year, setYear] = useState<string>(hasSavedBirth ? String(initialYear) : '')
  const [month, setMonth] = useState<string>(hasSavedBirth ? String(initialMonth) : '')
  const [day, setDay] = useState<string>(hasSavedBirth ? String(initialDay) : '')
  const [hourSel, setHourSel] = useState<string>(
    initialHour !== undefined ? String(initialHour) : 'unknown',
  )
  const [gender, setGender] = useState<'' | 'male' | 'female'>(initialGender ?? '')
  const [name, setName] = useState<string>(initialName ?? '')
  const [calType, setCalType] = useState<'solar' | 'lunar'>(calendarType ?? 'solar')
  const [autofilled, setAutofilled] = useState<boolean>(hasSavedBirth)
  const lastSyncedRef = useRef<string | null>(null)

  // 선택된 프로필이 바뀌면 폼을 그 값으로 맞춘다(이미 다른 프로필이면).
  useEffect(() => {
    const key = profileId ?? 'none'
    if (lastSyncedRef.current === key) return
    lastSyncedRef.current = key
    if (hasSavedBirth) {
      setYear(String(initialYear))
      setMonth(String(initialMonth))
      setDay(String(initialDay))
      setHourSel(initialHour !== undefined ? String(initialHour) : 'unknown')
      setCalType(calendarType ?? 'solar')
      if (initialGender) setGender(initialGender)
      if (initialName) setName(initialName)
      setAutofilled(true)
    }
  }, [profileId, hasSavedBirth, initialYear, initialMonth, initialDay, initialHour, calendarType, initialGender, initialName])

  // ── 단계·결과 상태 ──
  const [step, setStep] = useState<Step>('form')
  const [chart, setChart] = useState<EastWestChart | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [showPointsModal, setShowPointsModal] = useState(false)

  // ── 공유 카드 모달 ──
  const [shareOpen, setShareOpen] = useState(false)
  const [shareDataUrl, setShareDataUrl] = useState<string | null>(null)
  const [shareBusy, setShareBusy] = useState(false)
  const [shareError, setShareError] = useState(false)
  /** 공유·다운로드 폴백 안내 토스트(4초 이상 표시) */
  const [shareNotice, setShareNotice] = useState<string | null>(null)
  const shareNoticeTimerRef = useRef<number | null>(null)
  /** 서버(POST /api/share-card)가 돌려준 https 저장 주소 — 다운로드·주소 복사·브라우저 열기용 */
  const [shareRemote, setShareRemote] = useState<ShareCardRemote | null>(null)
  const [shareUploading, setShareUploading] = useState(false)
  /** Android WebView(Pi Browser)처럼 downloads 가 막힐 수 있는 환경인지(마운트 후 1회 판별) */
  const [isPiApp, setIsPiApp] = useState(false)
  const [isMobileUa, setIsMobileUa] = useState(false)
  /** 같은 카드의 중복 업로드를 막고, 닫았다 다시 연 뒤 늦게 도착한 응답을 버리기 위한 값 */
  const shareUploadPromiseRef = useRef<Promise<ShareCardRemote | null> | null>(null)
  const shareRemoteSourceRef = useRef<string | null>(null)
  const shareGenRef = useRef(0)

  useEffect(() => {
    try {
      setIsPiApp(isPiBrowserEnvironment())
      setIsMobileUa(/Android|iPhone|iPad|iPod|Mobile|wv/i.test(navigator.userAgent || ''))
    } catch {
      /* ignore */
    }
  }, [])

  const showShareNotice = useCallback((message: string) => {
    if (typeof window === 'undefined') return
    if (shareNoticeTimerRef.current) window.clearTimeout(shareNoticeTimerRef.current)
    setShareNotice(message)
    shareNoticeTimerRef.current = window.setTimeout(() => {
      setShareNotice(null)
      shareNoticeTimerRef.current = null
    }, 4200)
  }, [])

  const clearShareNotice = useCallback(() => {
    if (typeof window !== 'undefined' && shareNoticeTimerRef.current) {
      window.clearTimeout(shareNoticeTimerRef.current)
      shareNoticeTimerRef.current = null
    }
    setShareNotice(null)
  }, [])

  useEffect(() => () => {
    if (typeof window !== 'undefined' && shareNoticeTimerRef.current) {
      window.clearTimeout(shareNoticeTimerRef.current)
    }
  }, [])

  // ── 친구 궁합 상태 ──
  const [friendYear, setFriendYear] = useState('')
  const [friendMonth, setFriendMonth] = useState('')
  const [friendDay, setFriendDay] = useState('')
  const [friendHour, setFriendHour] = useState('unknown')
  const [friendName, setFriendName] = useState('')
  const [friendError, setFriendError] = useState<string | null>(null)
  const [friendId, setFriendId] = useState<ChartIdentity | null>(null)
  const [friendFromLink, setFriendFromLink] = useState(false)
  const [showFriendForm, setShowFriendForm] = useState(true)
  const [copiedInvite, setCopiedInvite] = useState(false)

  // 초대 링크(?ew=sun-moon-rising-elem-branch) 또는 저장된 프로필로 바로 비교
  const [ownCompareYear, setOwnCompareYear] = useState<string>(hasSavedBirth ? String(initialYear) : '')
  const [ownCompareMonth, setOwnCompareMonth] = useState<string>(hasSavedBirth ? String(initialMonth) : '')
  const [ownCompareDay, setOwnCompareDay] = useState<string>(hasSavedBirth ? String(initialDay) : '')
  const [ownCompareHour, setOwnCompareHour] = useState<string>(initialHour !== undefined ? String(initialHour) : 'unknown')
  const [ownCompareCal, setOwnCompareCal] = useState<'solar' | 'lunar'>(calendarType ?? 'solar')
  const [ownCompareError, setOwnCompareError] = useState<string | null>(null)
  const [ownCompareId, setOwnCompareId] = useState<ChartIdentity | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const params = new URLSearchParams(window.location.search)
      const code = params.get('ew')
      if (!code) return
      const decoded = decodeIdentityCode(code)
      if (!decoded) return
      setFriendId(decoded)
      setFriendFromLink(true)
      setShowFriendForm(false)
      setStep('compare')
      // 한 번 소비한 초대 코드는 주소에서 지운다(언어 변경·재진입 때 비교 화면이 다시 열리지 않게).
      try {
        const url = new URL(window.location.href)
        url.searchParams.delete('ew')
        replaceUrlPreservingState(`${url.pathname}${url.search}${url.hash}`)
      } catch {
        /* ignore */
      }
    } catch {
      /* ignore malformed URL */
    }
  }, [])

  const savedIdentity: ChartIdentity | null = useMemo(() => {
    if (!hasSavedBirth) return null
    try {
      return toIdentity(
        computeEastWestChart({
          year: initialYear as number,
          month: initialMonth as number,
          day: initialDay as number,
          hour: initialHour,
          isLunar: (calendarType ?? 'solar') === 'lunar',
          gender: initialGender,
        }),
      )
    } catch {
      return null
    }
  }, [hasSavedBirth, initialYear, initialMonth, initialDay, initialHour, calendarType, initialGender])

  const myIdentity: ChartIdentity | null = chart ? toIdentity(chart) : savedIdentity
  const compareOwnIdentity: ChartIdentity | null = myIdentity ?? ownCompareId
  const compareReady = Boolean(step === 'compare' && compareOwnIdentity && friendId)

  const compat = useMemo(() => {
    if (!compareOwnIdentity || !friendId) return null
    return computeCompatibility(compareOwnIdentity, friendId)
  }, [compareOwnIdentity, friendId])

  // ── 라벨 도우미 ──
  const signName = useCallback((i: number) => t(`ew.sign.${i}`), [t])
  const animalName = useCallback((i: number) => t(`ew.animal.${i}`), [t])
  const westElemName = useCallback((w: WesternElement) => t(`ew.westElem.${w}`), [t])
  const eastElemName = useCallback((e: EastElement) => t(`ew.eastElem.${e}`), [t])
  const westPersonLabel = useCallback(
    (sunSign: number, sunElem: WesternElement) => `${westElemName(sunElem)} ${signName(sunSign)}`,
    [signName, westElemName],
  )
  const eastPersonLabel = useCallback(
    (eastElem: EastElement, branch: number) => `${eastElemName(eastElem)} ${animalName(branch)}`,
    [animalName, eastElemName],
  )
  /** 결과·공유 카드의 작은 풀이줄 — 실제 계산된 태양궁·연주 값으로 동적 치환한다. */
  const pairGlossText = useCallback(
    (c: EastWestChart) => fillVars(t('ew.gloss.pair'), {
      westSign: westPersonLabel(c.sunSign, c.sunElement),
      westElem: westElemName(c.sunElement),
      eastLabel: eastPersonLabel(c.eastElement, c.eastBranch),
      eastHanja: eastIdentityHanja(toIdentity(c)),
      eastElem: eastElemName(c.eastElement),
      animal: animalName(c.eastBranch),
    }),
    [t, westPersonLabel, westElemName, eastPersonLabel, eastElemName, animalName],
  )

  // ── 조회(10P) ──
  const handleReveal = useCallback(() => {
    setFormError(null)
    if (!year || !month || !day) {
      setFormError(t('ew.form.needDate'))
      return
    }
    const y = Number(year)
    const m = Number(month)
    const d = Number(day)
    if (!isValidInputBirthDate(y, m, d)) {
      setFormError(t('ew.form.needValidDate'))
      return
    }
    if (!skipPointCharge) {
      if (!hasEnoughPoints(ANALYSIS_COST)) {
        setShowPointsModal(true)
        return
      }
      if (!deductPoints(ANALYSIS_COST, { point_type: 'fortune_zodiac', description: 'East x West zodiac chart' })) {
        return
      }
    }
    try {
      const next = computeEastWestChart({
        year: y,
        month: m,
        day: d,
        hour: parseHourSelect(hourSel),
        isLunar: calType === 'lunar',
        gender: gender === 'female' ? 'female' : gender === 'male' ? 'male' : undefined,
      })
      setChart(next)
      setStep('result')
      requestResultScroll()
    } catch (error) {
      console.error('[zodiac-eastwest] chart failed', error)
      setFormError(t('ew.form.needValidDate'))
    }
  }, [year, month, day, hourSel, calType, gender, skipPointCharge, hasEnoughPoints, deductPoints, t, requestResultScroll])

  // ── 친구 궁합: 친구 차트 계산(무료 티저) ──
  const handleFriendCompare = useCallback(() => {
    setFriendError(null)
    if (!friendYear || !friendMonth || !friendDay) {
      setFriendError(t('ew.compare.needDate'))
      return
    }
    const y = Number(friendYear)
    const m = Number(friendMonth)
    const d = Number(friendDay)
    if (!isValidInputBirthDate(y, m, d)) {
      setFriendError(t('ew.form.needValidDate'))
      return
    }
    try {
      const f = computeEastWestChart({
        year: y,
        month: m,
        day: d,
        hour: parseHourSelect(friendHour),
        isLunar: false,
      })
      setFriendId(toIdentity(f))
      setFriendFromLink(false)
      setShowFriendForm(false)
      requestFormScroll()
    } catch (error) {
      console.error('[zodiac-eastwest] friend chart failed', error)
      setFriendError(t('ew.form.needValidDate'))
    }
  }, [friendYear, friendMonth, friendDay, friendHour, t, requestFormScroll])

  // ── 초대 링크로 들어온 사람: 내 출생정보로 비교(무료) ──
  const handleOwnCompare = useCallback(() => {
    setOwnCompareError(null)
    if (!ownCompareYear || !ownCompareMonth || !ownCompareDay) {
      setOwnCompareError(t('ew.form.needDate'))
      return
    }
    const y = Number(ownCompareYear)
    const m = Number(ownCompareMonth)
    const d = Number(ownCompareDay)
    if (!isValidInputBirthDate(y, m, d)) {
      setOwnCompareError(t('ew.form.needValidDate'))
      return
    }
    try {
      const own = computeEastWestChart({
        year: y,
        month: m,
        day: d,
        hour: parseHourSelect(ownCompareHour),
        isLunar: ownCompareCal === 'lunar',
      })
      setOwnCompareId(toIdentity(own))
      requestFormScroll()
    } catch (error) {
      console.error('[zodiac-eastwest] own compare chart failed', error)
      setOwnCompareError(t('ew.form.needValidDate'))
    }
  }, [ownCompareYear, ownCompareMonth, ownCompareDay, ownCompareHour, ownCompareCal, t, requestFormScroll])

  // ── 초대 링크 ──
  const inviteUrl = useMemo(() => {
    const idForInvite = myIdentity ?? ownCompareId
    if (!idForInvite || typeof window === 'undefined') return ''
    const code = encodeIdentityCode(idForInvite)
    // PiNet 래퍼(*.pinet.com) 안에서는 본진 주소로 공유해야 카카오 미리보기가 마법사 카드로 뜬다.
    return `${getSharePageBaseUrl()}?ew=${code}`
  }, [myIdentity, ownCompareId])

  const handleShareInvite = useCallback(async () => {
    if (!inviteUrl) return
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({ title: 'Destiny & Tarot — Cosmic Match', url: inviteUrl })
        return
      }
    } catch {
      /* 미지원·거절·예외 → 아래 클립보드 폴백으로 진행 */
    }
    await copyTextToClipboard(inviteUrl)
    setCopiedInvite(true)
    if (typeof window !== 'undefined') {
      window.setTimeout(() => setCopiedInvite(false), 3200)
    }
  }, [inviteUrl])

  // ── 결과 카드 PNG (1080×1920, 비용 0원) ──
  const buildShareCard = useCallback(async (): Promise<string | null> => {
    if (!chart) return null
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
    const FONT = "'Noto Sans KR', 'Noto Sans', 'FreeSans', sans-serif"
    const SERIF = "'Playfair Display', 'Noto Serif KR', serif"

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
    const glow2 = ctx.createRadialGradient(W * 0.5, H * 0.06, 0, W * 0.5, H * 0.06, W * 0.7)
    glow2.addColorStop(0, 'rgba(251,191,36,0.16)')
    glow2.addColorStop(1, 'rgba(251,191,36,0)')
    ctx.fillStyle = glow2
    ctx.fillRect(0, 0, W, H)

    // 별
    let seed = 20261220 + chart.sunSign * 131 + chart.moonSign * 17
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
      // 너무 길면 살짝 줄여서 한 줄에
      let size = parseFloat(font)
      while (ctx.measureText(text).width > maxWidth && size > 24) {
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
          // 한 단어가 너무 길면 글자 단위로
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

    // 상단 브랜드
    drawCentered('Destiny & Tarot', 110, `800 44px ${SERIF}`, gold)
    drawCentered(`✦ ${t('ew.eyebrow')} ✦`, 190, `700 34px ${FONT}`, '#f7e7a8')
    drawCentered(t('ew.title'), 285, `800 74px ${SERIF}`, gold)

    // 천구 휠 (간단 재현)
    const cx = W / 2
    const cy = 720
    const R = 300
    const ringGrad = ctx.createLinearGradient(0, cy - R, 0, cy + R)
    ringGrad.addColorStop(0, '#fff8dc')
    ringGrad.addColorStop(0.4, '#e8c86a')
    ringGrad.addColorStop(1, '#a9822b')

    const disc = ctx.createRadialGradient(cx, cy, 0, cx, cy, R)
    disc.addColorStop(0, 'rgba(74,47,158,0.9)')
    disc.addColorStop(0.55, 'rgba(13,20,68,0.9)')
    disc.addColorStop(1, 'rgba(6,10,38,0.95)')
    ctx.fillStyle = disc
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.fill()

    const hl: Record<number, string> = {}
    hl[chart.sunSign] = '#fbbf24'
    if (!hl[chart.moonSign]) hl[chart.moonSign] = '#c4b5e8'
    if (chart.risingSign !== null && !hl[chart.risingSign]) hl[chart.risingSign] = '#7cc4ff'

    for (let i = 0; i < 12; i += 1) {
      const a0 = (-90 + (i - 4) * 30 - 14.5) * (Math.PI / 180)
      const a1 = (-90 + (i - 4) * 30 + 14.5) * (Math.PI / 180)
      ctx.beginPath()
      ctx.arc(cx, cy, R + 16, a0, a1)
      ctx.arc(cx, cy, R - 70, a1, a0, true)
      ctx.closePath()
      ctx.fillStyle = hl[i] ? `${hl[i]}55` : i % 2 ? 'rgba(26,36,94,0.8)' : 'rgba(13,20,60,0.8)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(212,175,55,0.55)'
      ctx.lineWidth = 2
      ctx.stroke()
    }
    ctx.strokeStyle = ringGrad
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(cx, cy, R + 16, 0, Math.PI * 2)
    ctx.stroke()
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(cx, cy, R - 70, 0, Math.PI * 2)
    ctx.stroke()

    // 12궁 글리프
    for (let i = 0; i < 12; i += 1) {
      const ang = (-90 + (i - 4) * 30) * (Math.PI / 180)
      const gx = cx + (R - 35) * Math.cos(ang)
      const gy = cy + (R - 35) * Math.sin(ang)
      ctx.font = `700 56px serif`
      ctx.fillStyle = hl[i] ?? 'rgba(247,231,168,0.7)'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(ZODIAC_GLYPHS[i], gx, gy)
    }

    // 중심 허브
    const hubR = 168
    const hub = ctx.createRadialGradient(cx - 50, cy - 70, 10, cx, cy, hubR)
    hub.addColorStop(0, '#4a2f9e')
    hub.addColorStop(0.5, '#1c1456')
    hub.addColorStop(1, '#070b28')
    ctx.fillStyle = hub
    ctx.beginPath()
    ctx.arc(cx, cy, hubR, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = ringGrad
    ctx.lineWidth = 6
    ctx.stroke()

    drawCentered(`— ${t('ew.big3')} —`, cy - 108, `800 26px ${FONT}`, '#ffd98a')
    const hubRows: [string, string, string, string][] = [
      [t('ew.sun'), '☉', signName(chart.sunSign), '#fbbf24'],
      [t('ew.moon'), '☽', signName(chart.moonSign), '#c4b5e8'],
      [t('ew.rising'), '↑', chart.risingSign !== null ? signName(chart.risingSign) : '—', '#7cc4ff'],
    ]
    hubRows.forEach(([k, sym, v, col], i) => {
      const ry = cy - 58 + i * 62
      ctx.fillStyle = 'rgba(4,8,30,0.62)'
      ctx.strokeStyle = 'rgba(212,175,55,0.44)'
      ctx.lineWidth = 2
      const rw = 292
      const rh = 50
      const rx = cx - rw / 2
      ctx.beginPath()
      ctx.roundRect(rx, ry - rh / 2, rw, rh, 25)
      ctx.fill()
      ctx.stroke()
      // 라벨·값이 길어도(예: 아랍어·힌디어) 겹치지 않게 둘을 함께 줄여 맞춘다
      let lSize = 24
      let vSize = 28
      const measureL = (s: number) => { ctx.font = `700 ${s}px ${FONT}`; return ctx.measureText(k).width }
      const measureV = (s: number) => { ctx.font = `800 ${s}px ${SERIF}`; return ctx.measureText(v).width }
      while (measureL(lSize) + measureV(vSize) > rw - 88 && (lSize > 14 || vSize > 15)) {
        if (vSize > 15) vSize -= 1
        if (lSize > 14) lSize -= 1
      }
      ctx.textBaseline = 'middle'
      ctx.font = `700 ${lSize}px ${FONT}`
      ctx.fillStyle = '#cdbb8d'
      ctx.textAlign = 'left'
      ctx.fillText(k, rx + 22, ry)
      ctx.font = `700 28px serif`
      ctx.fillStyle = col
      ctx.textAlign = 'center'
      ctx.fillText(sym, cx - 24, ry)
      ctx.font = `800 ${vSize}px ${SERIF}`
      ctx.fillStyle = '#fff7dc'
      ctx.textAlign = 'right'
      ctx.fillText(v, cx + rw / 2 - 24, ry)
    })

    // Big 3 설명(작게)
    ctx.font = `600 22px ${FONT}`
    ctx.fillStyle = '#c4b5e8'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`☉ ${t('ew.gloss.sun')}  ·  ☽ ${t('ew.gloss.moon')}  ·  ↑ ${t('ew.gloss.rising')}`, cx, 1090, W - 100)

    // Cross-Match 카드
    const sx = 70
    const sw = W - 140
    const sy = 1140
    const sh = 250
    ctx.fillStyle = 'rgba(9,14,44,0.86)'
    ctx.strokeStyle = 'rgba(212,175,55,0.6)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(sx, sy, sw, sh, 30)
    ctx.fill()
    ctx.stroke()

    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.font = `800 24px ${FONT}`
    ctx.fillStyle = '#f7e7a8'
    ctx.fillText(`✦ ${t('ew.synergyEyebrow')}`, sx + 30, sy + 44)

    // Rare 배지
    const rareText = fillVars(t('ew.rare'), { p: chart.rarity.toFixed(1) })
    ctx.font = `900 24px ${FONT}`
    const rw2 = ctx.measureText(rareText).width + 40
    ctx.fillStyle = '#f7d774'
    ctx.beginPath()
    ctx.roundRect(sx + sw - rw2 - 24, sy + 24, rw2, 40, 20)
    ctx.fill()
    ctx.fillStyle = '#33230a'
    ctx.textAlign = 'center'
    ctx.fillText(rareText, sx + sw - 24 - rw2 / 2, sy + 45)

    const pairText = `${westPersonLabel(chart.sunSign, chart.sunElement)} × ${eastPersonLabel(chart.eastElement, chart.eastBranch)} (${eastIdentityHanja(toIdentity(chart))})`
    drawCentered(pairText, sy + 104, `800 36px ${FONT}`, '#ffe9a8', sw - 60)
    drawCentered(t(`ew.combo.${chart.combo.id}.name`), sy + 176, `800 62px ${SERIF}`, gold, sw - 60)

    // 조합 설명(작게)
    ctx.font = `600 22px ${FONT}`
    ctx.fillStyle = '#b9add6'
    ctx.textAlign = 'center'
    const pairGlossLines = wrapLines(pairGlossText(chart), W - 130)
    pairGlossLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, cx, 1500 + i * 30))

    // 4대 밸런스
    const by = 1572
    const items: [string, number, string, string][] = [
      [t('ew.balance.passion'), chart.scores.passion, '#f59e0b', '#fb7185'],
      [t('ew.balance.intuition'), chart.scores.intuition, '#8b5cf6', '#c4b5e8'],
      [t('ew.balance.wealth'), chart.scores.wealth, '#d4af37', '#fde68a'],
      [t('ew.balance.destiny'), chart.scores.destiny, '#3b82f6', '#7cc4ff'],
    ]
    const colW = (W - 160) / 4
    // RTL이면 순서 반전 없이 좌표만 유지(시각 균형)
    items.forEach(([label, val, c1, c2], i) => {
      const x0 = 80 + i * colW
      ctx.textAlign = 'left'
      ctx.font = `700 24px ${FONT}`
      ctx.fillStyle = '#f0e2b6'
      ctx.fillText(label, x0, by)
      ctx.textAlign = 'right'
      ctx.font = `800 28px ${SERIF}`
      ctx.fillStyle = '#ffe9a8'
      ctx.fillText(String(val), x0 + colW - 34, by)
      const bar = ctx.createLinearGradient(x0, 0, x0 + colW - 34, 0)
      bar.addColorStop(0, c1)
      bar.addColorStop(1, c2)
      ctx.fillStyle = 'rgba(255,255,255,0.12)'
      ctx.beginPath()
      ctx.roundRect(x0, by + 26, colW - 34, 10, 5)
      ctx.fill()
      ctx.fillStyle = bar
      ctx.beginPath()
      ctx.roundRect(x0, by + 26, ((colW - 34) * val) / 100, 10, 5)
      ctx.fill()
    })

    // 리딩 — 공유 카드는 기존 한 줄 요약(.short)을 그대로 써서 카드 레이아웃을 유지한다.
    const reading = `${t(`ew.combo.${chart.combo.id}.short`)} ${t(`ew.windowLine.${chart.combo.window}`)}`
    ctx.font = `500 34px ${FONT}`
    ctx.fillStyle = '#e9e1ff'
    ctx.textAlign = 'center'
    const lines = wrapLines(reading, W - 160)
    lines.slice(0, 4).forEach((ln, i) => ctx.fillText(ln, cx, 1690 + i * 48))

    // Power Window 필
    const winText = `✦ ${t(`ew.window.${chart.combo.window}`)}`
    ctx.font = `800 30px ${FONT}`
    const ww = ctx.measureText(winText).width + 70
    ctx.fillStyle = 'rgba(251,191,36,0.18)'
    ctx.strokeStyle = 'rgba(251,191,36,0.8)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.roundRect(cx - ww / 2, 1842, ww, 54, 27)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#fff1c4'
    ctx.textAlign = 'center'
    ctx.fillText(winText, cx, 1871)

    return canvas.toDataURL('image/png')
  }, [chart, isRtl, t, signName, westPersonLabel, eastPersonLabel, pairGlossText])

  /**
   * 카드 PNG를 서버(POST /api/share-card)에 임시 보관하고 https 주소를 받는다.
   * 같은 카드(dataUrl)에 대해서는 한 번만 업로드한다.
   */
  const prepareShareUrl = useCallback(async (dataUrl: string): Promise<ShareCardRemote | null> => {
    if (shareRemoteSourceRef.current === dataUrl && shareUploadPromiseRef.current) {
      return shareUploadPromiseRef.current
    }
    const gen = shareGenRef.current
    const name = `destiny-tarot-east-west-${chart?.sunSign ?? 0}-${chart?.eastElement ?? 'x'}`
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
          console.error('[zodiac-eastwest] share card upload status', res.status)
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
        console.error('[zodiac-eastwest] share card upload failed', error)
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
  }, [chart, language])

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
      console.error('[zodiac-eastwest] download failed', error)
    }
  }, [])

  const handleOpenShare = useCallback(async () => {
    if (!chart) return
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
      // (다운로드·주소 복사·브라우저 열기 버튼이 사용자 동작 안에서 바로 동작하도록)
      void prepareShareUrl(url)
    } catch (error) {
      console.error('[zodiac-eastwest] share card failed', error)
      setShareError(true)
    } finally {
      setShareBusy(false)
    }
  }, [chart, buildShareCard, clearShareNotice, prepareShareUrl])

  const closeShareModal = useCallback(() => {
    clearShareNotice()
    shareGenRef.current += 1
    shareRemoteSourceRef.current = null
    shareUploadPromiseRef.current = null
    setShareRemote(null)
    setShareUploading(false)
    setShareOpen(false)
  }, [clearShareNotice])

  // ── 폰 뒤로가기: 결과·비교 화면 → 입력 화면, 공유 카드 모달 → 닫기 ──
  const handleEwBack = useCallback(() => {
    if (step === 'compare') {
      setFriendFromLink(false)
      setStep(chart ? 'result' : 'form')
      return
    }
    setStep('form')
  }, [step, chart])
  useBackLayer(step !== 'form', handleEwBack)
  useBackLayer(shareOpen, () => closeShareModal())

  const handleDownloadCard = useCallback(async () => {
    if (!shareDataUrl) return
    const filename = `destiny-tarot-east-west-${chart?.sunSign ?? 0}-${chart?.eastElement ?? 'x'}.png`

    // 1) 서버에 준비된 https 주소가 있으면 그것으로 시도한다.
    //    아직 준비 중이면(WebView는 기다렸다가 쓴다) 기다린다.
    let remote = shareRemote
    if (!remote && isPiApp) remote = await prepareShareUrl(shareDataUrl)

    if (isPiApp) {
      // WebView(Pi Browser)는 <a download>·이미지 길게 누르기를 막는 경우가 많다.
      // · https 주소로 실제 다운로드를 한 번 시도하고
      // · 같은 주소를 클립보드에 복사한 뒤, 외부 브라우저에서 열 수 있는 버튼을 함께 보여 준다.
      if (!remote) {
        showShareNotice(t('ew.share.urlError'))
        return
      }
      clickDownloadAnchor(remote.downloadUrl, filename)
      const copied = await copyTextToClipboard(remote.downloadUrl)
      showShareNotice(copied ? t('ew.share.urlCopied') : remote.downloadUrl)
      return
    }

    // 일반 브라우저 / Play 판: https 주소가 준비됐으면 그것으로(서버 PNG),
    // 아직이면 기존처럼 data URL로 즉시 저장한다.
    clickDownloadAnchor(remote?.downloadUrl ?? shareDataUrl, filename)
    if (isMobileUa && !remote) {
      showShareNotice(t('ew.share.hint'))
    }
  }, [
    shareDataUrl, shareRemote, isPiApp, isMobileUa, chart, prepareShareUrl, clickDownloadAnchor, t, showShareNotice,
  ])

  /** 모달의 '주소 복사' 버튼 — https 저장 주소를 클립보드에 넣는다. */
  const handleCopyShareUrl = useCallback(async () => {
    if (!shareDataUrl) return
    let remote = shareRemote
    if (!remote) remote = await prepareShareUrl(shareDataUrl)
    if (!remote) {
      showShareNotice(t('ew.share.urlError'))
      return
    }
    const copied = await copyTextToClipboard(remote.downloadUrl)
    showShareNotice(copied ? t('ew.share.urlCopied') : remote.downloadUrl)
  }, [shareDataUrl, shareRemote, prepareShareUrl, showShareNotice, t])

  /** 모달의 '브라우저로 열기' — 주소가 아직 준비 전일 때만 막고 기다렸다가 연다.
   *  원본 PNG(viewUrl)가 아니라 화면 맞춤 HTML 보기 페이지(pageUrl)를 연다(확대·잘림 방지). */
  const handleOpenShareUrl = useCallback(async () => {
    if (!shareDataUrl) return
    let remote = shareRemote
    if (!remote) remote = await prepareShareUrl(shareDataUrl)
    if (!remote) {
      showShareNotice(t('ew.share.urlError'))
      return
    }
    try {
      window.open(remote.pageUrl, '_blank', 'noopener,noreferrer')
    } catch (error) {
      console.error('[zodiac-eastwest] open share url failed', error)
    }
  }, [shareDataUrl, shareRemote, prepareShareUrl, showShareNotice, t])

  const handleNativeShareCard = useCallback(async () => {
    if (!shareDataUrl) return
    const shareTitle = chart ? `${t('ew.title')} ✦ ${t(`ew.combo.${chart.combo.id}.name`)}` : t('ew.title')
    const link = inviteUrl || (typeof window !== 'undefined' ? getSharePageBaseUrl() : '')
    const shareText = link ? `${shareTitle}\n${link}` : shareTitle

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      let triedFileShare = false
      try {
        const blob = await (await fetch(shareDataUrl)).blob()
        const file = new File([blob], 'destiny-tarot-east-west.png', { type: 'image/png' })
        const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean }
        if (nav.canShare?.({ files: [file] })) {
          triedFileShare = true
          await navigator.share({ files: [file], title: shareTitle, text: shareText })
          return
        }
      } catch {
        /* 파일 공유 미지원·거절·예외 → 클립보드 폴백 */
        if (triedFileShare) {
          await copyTextToClipboard(shareText)
          showShareNotice(isPiApp ? t('ew.share.linkCopied') : t('ew.share.copiedToast'))
          return
        }
      }
      try {
        await navigator.share({ title: shareTitle, text: shareText })
        return
      } catch {
        /* 문구 공유도 거절·예외 → 클립보드 폴백 */
      }
    }
    await copyTextToClipboard(shareText)
    showShareNotice(isPiApp ? t('ew.share.linkCopied') : t('ew.share.copiedToast'))
  }, [shareDataUrl, t, chart, inviteUrl, isPiApp, showShareNotice])

  // ── 재사용 조각 ────────────────────────────────────────────────────────────

  const glossRow = (sym: string, color: string, text: string) => (
    <div
      dir={textDir}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 6, justifyContent: 'center',
        fontSize: 9.6, lineHeight: 1.35, color: '#cbbfe9', textAlign: 'center',
      }}
    >
      <span style={{ color, fontFamily: 'serif', fontSize: 10.5, lineHeight: 1.3 }}>{sym}</span>
      <span>{text}</span>
    </div>
  )

  const DATE_INPUT_STYLE: React.CSSProperties = {
    ...SELECT_STYLE,
    padding: '0 4px',
    textAlign: 'center',
    fontSize: 14,
    fontVariantNumeric: 'tabular-nums',
  }

  const renderBirthSelects = (opts: {
    y: string; m: string; d: string
    setY: React.Dispatch<React.SetStateAction<string>>
    setM: React.Dispatch<React.SetStateAction<string>>
    setD: React.Dispatch<React.SetStateAction<string>>
    idPrefix: string
  }) => {
    const yearId = `${opts.idPrefix}-year`
    const monthId = `${opts.idPrefix}-month`
    const dayId = `${opts.idPrefix}-day`
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr 1fr', gap: 6 }}>
        <div>
          <label style={LABEL_STYLE} htmlFor={yearId}>{t('ew.form.year')}</label>
          <input
            id={yearId}
            data-ew="year"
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
            value={opts.y}
            onChange={(e) => {
              const v = digitsOnly(e.target.value, 4)
              opts.setY(v)
              if (v.length === 4) focusById(monthId)
            }}
          />
        </div>
        <div>
          <label style={LABEL_STYLE} htmlFor={monthId}>{t('ew.form.month')}</label>
          <input
            id={monthId}
            data-ew="month"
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
            value={opts.m}
            onChange={(e) => {
              const v = digitsOnly(e.target.value, 2)
              if (v.length === 1) {
                const n = Number(v)
                // 2~9는 두 자리 월이 될 수 없으므로 한 자리에서 바로 "0X"로 확정하고 일 칸으로 넘긴다.
                // "1"은 10·11·12일 수 있어 두 번째 자리를 기다린다(일 칸 탭/blur 시 "01"로 확정).
                if (n >= 2 && n <= 9) {
                  opts.setM(`0${v}`)
                  focusById(dayId)
                  return
                }
                opts.setM(v)
                return
              }
              opts.setM(v)
              const n = Number(v)
              if (v.length === 2 && n >= 1 && n <= 12) focusById(dayId)
            }}
            onBlur={() => {
              // 자동 포커스 이동(focusById)이 같은 틱에 blur를 일으켜도 낡은 값이 아닌
              // 함수형 업데이트의 최신 값으로 패딩·보존한다("10"·"11"·"12" 유지).
              opts.setM((prev) => {
                if (!prev) return prev
                const n = Number(prev)
                if (Number.isInteger(n) && n >= 1 && n <= 12) return String(n).padStart(2, '0')
                return prev
              })
            }}
          />
        </div>
        <div>
          <label style={LABEL_STYLE} htmlFor={dayId}>{t('ew.form.day')}</label>
          <input
            id={dayId}
            data-ew="day"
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
            value={opts.d}
            onChange={(e) => opts.setD(digitsOnly(e.target.value, 2))}
            onBlur={() => {
              opts.setD((prev) => {
                if (!prev) return prev
                const n = Number(prev)
                if (Number.isInteger(n) && n >= 1 && n <= 31) return String(n).padStart(2, '0')
                return prev
              })
            }}
          />
        </div>
      </div>
    )
  }

  const renderHourGender = (opts: {
    hour: string; setHour: (v: string) => void
    gender?: string; setGender?: (v: string) => void
    idPrefix: string
  }) => (
    <div style={{ display: 'grid', gridTemplateColumns: opts.setGender ? '1.2fr 1fr' : '1fr', gap: 6 }}>
      <div>
        <label style={LABEL_STYLE} htmlFor={`${opts.idPrefix}-hour`}>{t('ew.form.birthTime')}</label>
        <GoldSelect
          id={`${opts.idPrefix}-hour`}
          dataAttr="hour"
          dir={textDir}
          value={opts.hour}
          onChange={opts.setHour}
          ariaLabel={t('ew.form.birthTime')}
          menuTitle={t('ew.form.birthTime')}
          closeLabel={t('ew.share.close')}
          options={[
            { value: 'unknown', label: t('ew.form.hourUnknown') },
            ...hourOptions.map((o) => ({ value: String(o.value), label: `${o.label} (${o.time})` })),
          ]}
        />
      </div>
      {opts.setGender && (
        <div>
          <label style={LABEL_STYLE} htmlFor={`${opts.idPrefix}-gender`}>{t('ew.form.gender')}</label>
          <GoldSelect
            id={`${opts.idPrefix}-gender`}
            dataAttr="gender"
            dir={textDir}
            value={opts.gender ?? ''}
            onChange={(v) => opts.setGender?.(v)}
            ariaLabel={t('ew.form.gender')}
            menuTitle={t('ew.form.gender')}
            closeLabel={t('ew.share.close')}
            options={[
              { value: '', label: t('ew.form.genderNone') },
              { value: 'male', label: t('ew.form.male') },
              { value: 'female', label: t('ew.form.female') },
            ]}
          />
        </div>
      )}
    </div>
  )

  const renderCalendarToggle = (value: 'solar' | 'lunar', onChange: (v: 'solar' | 'lunar') => void) => (
    <div style={{ display: 'inline-flex', borderRadius: 999, overflow: 'hidden', border: '1px solid rgba(212,175,55,0.55)' }}>
      {(['solar', 'lunar'] as const).map((c) => {
        const active = value === c
        return (
          <button
            key={c}
            type="button"
            data-ew-cal={c}
            onClick={() => onChange(c)}
            style={{
              padding: '5px 12px',
              fontSize: 11,
              fontWeight: 800,
              color: active ? '#33230a' : '#e9d9a3',
              background: active ? 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)' : 'rgba(10,16,48,0.7)',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            {t(c === 'solar' ? 'ew.form.solar' : 'ew.form.lunar')}
          </button>
        )
      })}
    </div>
  )

  // ══ 렌더: 입력 폼 ══════════════════════════════════════════════════════════

  const formView = (
    <div ref={formRef} dir={textDir} className="scroll-mt-4" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ textAlign: 'center', marginTop: 2 }}>
        <div
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            fontSize: 10, fontWeight: 800, letterSpacing: '0.22em', color: '#f7e7a8',
            textShadow: '0 0 12px rgba(212,175,55,0.45)',
          }}
        >
          <span style={{ width: 22, height: 1, background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.85))' }} />
          <span style={{ color: '#fbbf24', fontSize: 8 }}>✦</span>
          {t('ew.eyebrow')}
          <span style={{ color: '#fbbf24', fontSize: 8 }}>✦</span>
          <span style={{ width: 22, height: 1, background: 'linear-gradient(90deg, rgba(212,175,55,0.85), transparent)' }} />
        </div>
        <h2
          style={{
            marginTop: 4, fontSize: 26, lineHeight: 1.15, fontWeight: 800, fontStyle: 'italic',
            fontFamily: FONT_DISPLAY,
            ...GOLD_TEXT_STYLE,
          }}
        >
          {t('ew.title')}
        </h2>
        <p dir="auto" style={{ marginTop: 5, fontSize: 11.5, lineHeight: 1.5, color: '#d9cdf7', padding: '0 6px' }}>
          {t('ew.subtitle')}
        </p>
      </div>

      <div style={{ ...GLASS_CARD_STYLE, padding: '12px 12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
          <h3 dir="auto" style={{ fontSize: 13, fontWeight: 800, color: '#fff3cf' }}>{t('ew.form.heading')}</h3>
          {renderCalendarToggle(calType, (v) => {
            setCalType(v)
            onCalendarTypeChange?.(v)
          })}
        </div>

        {autofilled && (
          <p dir="auto" style={{ fontSize: 10.5, color: '#9be7b0', marginBottom: 8 }}>
            ✓ {t('ew.form.autofilled')}
          </p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <div>
            <label style={LABEL_STYLE} htmlFor="ew-name">{t('ew.form.name')}</label>
            <input
              id="ew-name"
              data-ew="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('ew.form.namePh')}
              maxLength={30}
              style={{
                ...SELECT_STYLE,
                padding: '0 12px',
                fontWeight: 600,
              }}
            />
          </div>

          <div>
            <div style={{ ...LABEL_STYLE, marginBottom: 5 }}>{t('ew.form.birthDate')}</div>
            {renderBirthSelects({
              y: year, m: month, d: day,
              setY: setYear, setM: setMonth, setD: setDay,
              idPrefix: 'ew',
            })}
          </div>

          {renderHourGender({
            hour: hourSel, setHour: setHourSel,
            gender, setGender: setGender as (v: string) => void,
            idPrefix: 'ew',
          })}

          {formError && (
            <p dir="auto" role="alert" style={{ fontSize: 11.5, color: '#fda4af', fontWeight: 700 }}>
              {formError}
            </p>
          )}

          <button
            type="button"
            data-ew="reveal"
            onClick={handleReveal}
            style={{
              marginTop: 2,
              width: '100%',
              height: 46,
              borderRadius: 15,
              border: '1px solid rgba(255,255,255,0.55)',
              background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
              color: '#33230a',
              fontWeight: 900,
              fontSize: 15,
              letterSpacing: '0.005em',
              boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.65)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <span>✦</span>
            <span>{t('ew.form.submit')}</span>
            {!skipPointCharge && <span style={{ fontSize: 12, fontWeight: 800, opacity: 0.75 }}>· {ANALYSIS_COST}P</span>}
          </button>
        </div>
      </div>

      <p dir="auto" style={{ fontSize: 10, lineHeight: 1.5, color: '#b9add6', textAlign: 'center', padding: '0 6px' }}>
        ☽ {t('ew.moonNote')}
      </p>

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

  const resultView = chart ? (
    <div ref={resultRef} dir={textDir} className="space-y-2.5 scroll-mt-4">
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          data-ew="new-chart"
          onClick={() => {
            setStep('form')
            setChart(null)
            requestFormScroll()
          }}
          style={{
            borderRadius: 999, padding: '4px 10px', fontSize: 10.5, fontWeight: 700,
            background: 'rgba(28,14,58,0.85)', color: '#e9d9a3',
            border: '1px solid rgba(212,175,55,0.42)', cursor: 'pointer',
          }}
        >
          ↺ {t('ew.newChart')}
        </button>
      </div>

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
          {t('ew.eyebrow')}
          <span style={{ color: '#fbbf24', fontSize: 8 }}>✦</span>
          <span style={{ width: 22, height: 1, background: 'linear-gradient(90deg, rgba(212,175,55,0.85), transparent)' }} />
        </div>
        <h2
          style={{
            marginTop: 3, fontSize: 27, lineHeight: 1.12, fontWeight: 800, fontStyle: 'italic',
            fontFamily: FONT_DISPLAY,
            ...GOLD_TEXT_STYLE,
          }}
        >
          {t('ew.title')}
        </h2>
      </div>

      {/* 천구 휠 + BIG 3 허브 */}
      <div style={{ position: 'relative', width: '100%', maxWidth: 340, margin: '0 auto', aspectRatio: '340 / 320' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <ZodiacWheelSvg sun={chart.sunSign} moon={chart.moonSign} rising={chart.risingSign} />
        </div>
        <div
          style={{
            position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
            width: 112, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
          }}
        >
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 4, fontSize: 6.6, fontWeight: 800,
              letterSpacing: '0.24em', color: '#ffd98a', textShadow: '0 0 8px rgba(251,191,36,0.6)',
              paddingLeft: '0.24em',
            }}
          >
            <span style={{ width: 9, height: 1, background: 'rgba(251,191,36,0.65)' }} />
            {t('ew.big3')}
            <span style={{ width: 9, height: 1, background: 'rgba(251,191,36,0.65)' }} />
          </div>
          {([
            ['sun', '☉', '#fbbf24', t('ew.sun'), signName(chart.sunSign)],
            ['moon', '☽', '#c4b5e8', t('ew.moon'), signName(chart.moonSign)],
            ['rise', '↑', '#7cc4ff', t('ew.rising'), chart.risingSign !== null ? signName(chart.risingSign) : '—'],
          ] as const).map(([key, sym, col, label, value]) => (
            <div
              key={key}
              style={{
                width: 112, minHeight: 22, borderRadius: 999, padding: '3px 4px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3.5,
                background: 'rgba(4,8,30,0.62)', border: '1px solid rgba(212,175,55,0.44)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.09), 0 2px 6px rgba(2,6,24,0.4)',
              }}
            >
              <span style={{ fontSize: 8, fontWeight: 700, color: '#cdbb8d', lineHeight: 1 }}>{label}</span>
              <span style={{ fontFamily: 'serif', fontSize: 10.5, fontWeight: 700, color: col, lineHeight: 1 }}>{sym}</span>
              <span dir="auto" style={{ fontFamily: FONT_DISPLAY, fontSize: 11, fontWeight: 800, color: '#fff7dc', lineHeight: 1.05 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Big 3 쉬운 설명 */}
      <div style={{ ...GLASS_SOFT_STYLE, padding: '7px 10px', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {glossRow('☉', '#fbbf24', t('ew.gloss.sun'))}
        {glossRow('☽', '#c4b5e8', t('ew.gloss.moon'))}
        {glossRow('↑', '#7cc4ff', t('ew.gloss.rising'))}
        <div dir="auto" style={{ fontSize: 9.2, lineHeight: 1.35, color: '#9f92c9', textAlign: 'center', marginTop: 1 }}>
          {t('ew.gloss.big3')}
        </div>
      </div>

      {/* 동양 사주 한 줄 */}
      <p dir="auto" style={{ fontSize: 10, lineHeight: 1.45, color: '#e2d2a0', textAlign: 'center', padding: '0 4px' }}>
        ☯ {fillVars(t('ew.eastLine'), {
          yHan: chart.yearPillarHanja,
          yWords: `${eastElemName(chart.eastElement)} ${animalName(chart.eastBranch)}`,
          dHan: chart.dayPillarHanja,
          dWords: `${eastElemName(chart.dayElement)} ${animalName(chart.dayBranch)}`,
          dom: eastElemName(chart.dominantElement),
        })}
      </p>
      {chart.risingSign === null && (
        <p dir="auto" style={{ fontSize: 9.8, lineHeight: 1.4, color: '#a99bd8', textAlign: 'center' }}>
          ↑ {t('ew.risingNeedTime')}
        </p>
      )}
      <p dir="auto" style={{ fontSize: 9.2, lineHeight: 1.4, color: '#8e82b8', textAlign: 'center' }}>
        ☽ {t('ew.moonNote')}
      </p>

      {/* Cross-Match Synergy */}
      <div style={{ ...GLASS_CARD_STYLE, padding: '9px 12px 11px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 8.5, fontWeight: 800, letterSpacing: '0.13em', color: '#f7e7a8', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 7, color: '#fbbf24' }}>✦</span>
            {t('ew.synergyEyebrow')}
          </span>
          <span
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 3, minHeight: 19, padding: '2px 8px', borderRadius: 999,
              background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 45%, #d4af37 100%)',
              color: '#33230a', fontSize: 9, fontWeight: 900, whiteSpace: 'nowrap',
              boxShadow: '0 0 12px rgba(251,191,36,0.34), inset 0 1px 0 rgba(255,255,255,0.6)',
            }}
          >
            ✦ {fillVars(t('ew.rare'), { p: chart.rarity.toFixed(1) })}
          </span>
        </div>
        <div
          dir="auto"
          style={{
            marginTop: 5, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 6, flexWrap: 'wrap',
            fontSize: 12.5, lineHeight: 1.3,
          }}
        >
          <span style={{ fontWeight: 800, color: '#ffe1a0' }}>{westPersonLabel(chart.sunSign, chart.sunElement)}</span>
          <span style={{ fontFamily: 'serif', color: '#fbbf24', fontSize: 12 }}>×</span>
          <span style={{ fontWeight: 800, color: '#f3ecff' }}>
            {eastPersonLabel(chart.eastElement, chart.eastBranch)}{' '}
            <em style={{ fontStyle: 'normal', color: '#f7d774', fontSize: 11.5 }}>({eastIdentityHanja(toIdentity(chart))})</em>
          </span>
        </div>
        <div
          dir="auto"
          style={{
            marginTop: 1, fontSize: 25, lineHeight: 1.15, fontWeight: 800,
            fontFamily: FONT_DISPLAY,
            ...GOLD_TEXT_STYLE,
          }}
        >
          {t(`ew.combo.${chart.combo.id}.name`)}
        </div>
        <p dir="auto" style={{ marginTop: 6, fontSize: 9.2, lineHeight: 1.4, color: '#a99bd8' }}>
          {pairGlossText(chart)}
        </p>
      </div>

      {/* 4대 밸런스 */}
      <div style={{ ...GLASS_SOFT_STYLE, padding: '8px 10px 9px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
          {([
            ['passion', chart.scores.passion, 'linear-gradient(90deg, #f59e0b, #fb7185)', 'rgba(251,113,133,0.55)'],
            ['intuition', chart.scores.intuition, 'linear-gradient(90deg, #8b5cf6, #c4b5e8)', 'rgba(167,139,250,0.55)'],
            ['wealth', chart.scores.wealth, 'linear-gradient(90deg, #d4af37, #fde68a)', 'rgba(251,191,36,0.55)'],
            ['destiny', chart.scores.destiny, 'linear-gradient(90deg, #3b82f6, #7cc4ff)', 'rgba(124,196,255,0.55)'],
          ] as const).map(([key, val, grad, glow]) => (
            <div key={key} style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4, gap: 2 }}>
                <span dir="auto" style={{ fontSize: 7.6, fontWeight: 700, letterSpacing: '0.03em', color: '#f0e2b6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {t(`ew.balance.${key}`)}
                </span>
                <span style={{ fontFamily: FONT_DISPLAY, fontSize: 9.5, fontWeight: 700, color: '#ffe9a8', lineHeight: 1 }}>{val}</span>
              </div>
              <div style={{ height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.10)', overflow: 'hidden' }}>
                <div style={{ width: `${val}%`, height: '100%', borderRadius: 99, background: grad, boxShadow: `0 0 6px ${glow}` }} />
              </div>
            </div>
          ))}
        </div>
        <p dir="auto" style={{ marginTop: 6, fontSize: 8.8, lineHeight: 1.35, color: '#9f92c9', textAlign: 'center' }}>
          {t('ew.gloss.balance')}
        </p>
      </div>

      {/* ── 심화 리포트 ① 교차 시너지 핵심 이야기 + 2027 파워 윈도우 한 줄 ── */}
      <div data-ew="rich-story" style={{ ...GLASS_CARD_STYLE, padding: '11px 13px 12px' }}>
        {richSectionTitle(t('ew.rich.storyLabel'), '✦')}
        {renderRichParagraphs(t(`ew.combo.${chart.combo.id}.read`))}
        <p
          dir="auto"
          style={{
            marginTop: 8, paddingTop: 7, borderTop: '1px solid rgba(212,175,55,0.22)',
            fontSize: 11.4, lineHeight: 1.5, color: '#f0e2b6', textAlign: 'center', fontFamily: FONT_DISPLAY,
          }}
        >
          {t(`ew.windowLine.${chart.combo.window}`)}
        </p>
      </div>

      {/* ── 심화 리포트 ② 타고난 강점 · 기질 ── */}
      <div data-ew="rich-strengths" style={{ ...GLASS_SOFT_STYLE, padding: '10px 12px 11px' }}>
        {richSectionTitle(t('ew.rich.strengthLabel'), '◆')}
        {renderRichLines(t(`ew.combo.${chart.combo.id}.strengths`), '◆', '#fbbf24')}
      </div>

      {/* ── 심화 리포트 ③ 재물 · 일 · 인연(사랑) 3박스 ── */}
      <div data-ew="rich-three" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {([
          ['wealth', '💰', '#fbbf24', 'ew.rich.wealthLabel'],
          ['career', '💼', '#7cc4ff', 'ew.rich.careerLabel'],
          ['love', '♥', '#fb7185', 'ew.rich.loveLabel'],
        ] as const).map(([key, icon, color, labelKey]) => (
          <div key={key} data-ew={`rich-${key}`} style={{ ...GLASS_SOFT_STYLE, padding: '9px 12px 10px' }}>
            {richSectionTitle(t(labelKey), icon)}
            {renderRichLines(t(`ew.combo.${chart.combo.id}.${key}`), '·', color)}
          </div>
        ))}
      </div>

      {/* ── 심화 리포트 ④ 조심할 습관 · 균형 팁 ── */}
      <div data-ew="rich-caution" style={{ ...GLASS_SOFT_STYLE, padding: '10px 12px 11px' }}>
        {richSectionTitle(t('ew.rich.cautionLabel'), '⚠')}
        {renderRichLines(t(`ew.combo.${chart.combo.id}.caution`), '!', '#fca5a5')}
      </div>

      {/* ── 심화 리포트 ⑤ 2027 핵심 조언 + 실천 팁 3개 ── */}
      <div data-ew="rich-year" style={{ ...GLASS_CARD_STYLE, padding: '11px 13px 12px' }}>
        {richSectionTitle(t('ew.rich.yearLabel'), '✦')}
        <p dir="auto" style={{ fontSize: 12.2, lineHeight: 1.6, color: '#f3ecff', fontFamily: FONT_DISPLAY }}>
          {t(`ew.combo.${chart.combo.id}.advice2027`)}
        </p>
        <div dir="auto" style={{ marginTop: 9, fontSize: 9.6, fontWeight: 800, letterSpacing: '0.06em', color: '#f7e7a8' }}>
          {t('ew.rich.tipsLabel')}
        </div>
        <div style={{ marginTop: 5, display: 'flex', flexDirection: 'column', gap: 5 }}>
          {renderRichTips([
            t(`ew.combo.${chart.combo.id}.tip1`),
            t(`ew.combo.${chart.combo.id}.tip2`),
            t(`ew.combo.${chart.combo.id}.tip3`),
          ])}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div
          dir="auto"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 5, minHeight: 25, padding: '4px 12px', borderRadius: 999,
            background: 'linear-gradient(180deg, rgba(251,191,36,0.20) 0%, rgba(180,120,20,0.14) 100%)',
            border: '1px solid rgba(251,191,36,0.75)', color: '#fff1c4',
            fontSize: 10.4, fontWeight: 800, lineHeight: 1.25, textAlign: 'center',
            boxShadow: '0 0 14px rgba(251,191,36,0.22)',
          }}
        >
          <span style={{ fontSize: 8, color: '#fbbf24' }}>✦</span>
          {t(`ew.window.${chart.combo.window}`)}
        </div>
      </div>

      {/* 버튼 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 2 }}>
        <button
          type="button"
          data-ew="save-card"
          onClick={handleOpenShare}
          style={{
            height: 46, borderRadius: 15, border: '1px solid rgba(255,255,255,0.55)',
            background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
            color: '#33230a', fontWeight: 900, fontSize: 14.5,
            boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.65)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 15V3M12 3L7.5 7.5M12 3L16.5 7.5" stroke="#33230a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 11v7.5C5 19.9 6.1 21 7.5 21h9c1.4 0 2.5-1.1 2.5-2.5V11" stroke="#33230a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t('ew.saveCard')}
        </button>
        <button
          type="button"
          data-ew="compare-friend"
          onClick={() => {
            setStep('compare')
            setShowFriendForm(!friendId)
            if (friendId) setFriendFromLink(false)
            requestFormScroll()
          }}
          style={{
            height: 42, borderRadius: 14,
            background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
            border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8',
            fontWeight: 800, fontSize: 13.5,
            boxShadow: '0 8px 22px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.14)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M10 13.5a4 4 0 0 0 5.66 0l3.1-3.1a4 4 0 0 0-5.66-5.66l-1.2 1.2" stroke="#f7e7a8" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M14 10.5a4 4 0 0 0-5.66 0l-3.1 3.1a4 4 0 0 0 5.66 5.66l1.2-1.2" stroke="#f7e7a8" strokeWidth="1.9" strokeLinecap="round" />
          </svg>
          {t('ew.compareFriend')}
        </button>
      </div>
    </div>
  ) : null

  // ══ 렌더: 친구 궁합 ═════════════════════════════════════════════════════════

  const rolePill = (label: string, active: boolean, color: string) => (
    <span
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 82, height: 28,
        padding: '0 14px', borderRadius: 999,
        background: active ? 'rgba(8,12,38,0.9)' : 'transparent',
        border: `1.2px solid ${color}`, color: active ? '#fff7dc' : '#cbbfe9',
        fontSize: 10.5, fontWeight: 800, letterSpacing: '0.12em',
        boxShadow: active ? `0 0 14px ${color}66, inset 0 1px 0 rgba(255,255,255,0.2)` : 'none',
      }}
    >
      {label}
    </span>
  )

  const renderCompareResult = (youId: ChartIdentity, fId: ChartIdentity) => {
    const c = compat ?? computeCompatibility(youId, fId)
    const youWest = youId.sunSign
    const friendWest = fId.sunSign
    const youElem = youId.eastElement
    const friendElem = fId.eastElement
    const east = c.east
    const relIcon = east.kind === 'growth' ? '生' : east.kind === 'same' ? '和' : '剋'
    const youEastLabel = eastPersonLabel(youElem, youId.eastBranch)
    const friendEastLabel = eastPersonLabel(friendElem, fId.eastBranch)
    const giverLabel = east.from === 'you' ? youEastLabel : east.from === 'friend' ? friendEastLabel : youEastLabel
    const giverElemName = eastElemName(east.giver)
    const receiverElemName = eastElemName(east.receiver)
    const aLabel = east.from === 'you' ? youEastLabel : friendEastLabel
    const bLabel = east.from === 'you' ? friendEastLabel : youEastLabel
    const relSub =
      east.kind === 'same'
        ? fillVars(t('ew.rel.sub.same'), { a: youEastLabel, b: friendEastLabel, elem: giverElemName })
        : fillVars(t(`ew.rel.sub.${east.kind}`), {
            a: aLabel,
            b: bLabel,
            han: east.hanjaDetail,
            gElem: giverElemName,
            rElem: receiverElemName,
          })
    const westSub = fillVars(t(`ew.west.sub.${c.westKind}`), {
      a: t(`ew.westElem.${c.westElements[0]}`),
      b: t(`ew.westElem.${c.westElements[1]}`),
    })
    /** 궁합 심화 키 — 동양 관계(상생·비화·상극) × 서양 각도(조화·흐름·긴장) 9종 */
    const compatRichId = `${east.kind}.${c.westKind}`

    const personCard = (
      roleLabel: string,
      roleColor: string,
      id: ChartIdentity,
      accent: 'you' | 'friend',
    ) => {
      const west = SIGN_WESTERN_ELEMENT[id.sunSign] as WesternElement
      return (
        <div
          dir={textDir}
          style={{
            position: 'relative', borderRadius: 14, padding: '8px 8px 8px', overflow: 'hidden',
            background: accent === 'you'
              ? 'linear-gradient(170deg, rgba(19,28,74,0.82) 0%, rgba(8,12,38,0.92) 100%)'
              : 'linear-gradient(170deg, rgba(34,26,84,0.84) 0%, rgba(10,12,42,0.94) 100%)',
            border: accent === 'you' ? '1px solid rgba(212,175,55,0.58)' : '1px solid rgba(196,181,232,0.52)',
            boxShadow: '0 8px 20px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.10)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 5, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 7.4, fontWeight: 800, letterSpacing: '0.14em', color: roleColor }}>{roleLabel}</span>
            <span dir="auto" style={{ fontFamily: FONT_DISPLAY, fontSize: 13, fontWeight: 800, color: '#fff7dc' }}>
              {westPersonLabel(id.sunSign, west)}
            </span>
          </div>
          <div dir="auto" style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', fontSize: 9, fontWeight: 700, color: '#e6defc', lineHeight: 1.2 }}>
            <span><i style={{ fontStyle: 'normal', color: '#fbbf24', marginRight: 1 }}>☉</i>{signName(id.sunSign)}</span>
            <span><i style={{ fontStyle: 'normal', color: '#c4b5e8', marginRight: 1 }}>☽</i>{signName(id.moonSign)}</span>
            <span><i style={{ fontStyle: 'normal', color: '#7cc4ff', marginRight: 1 }}>↑</i>{id.risingSign !== null ? signName(id.risingSign) : '—'}</span>
          </div>
          <div dir="auto" style={{ marginTop: 4, fontSize: 9.4, fontWeight: 800, color: '#ffe08a', lineHeight: 1.25 }}>
            <span style={{ color: '#bfae7c', fontSize: 8.8, marginRight: 2 }}>{t('ew.eastCardLabel')}</span>{' '}
            {EAST_ELEMENT_HANJA[id.eastElement]} · {EAST_BRANCH_HANJA[id.eastBranch]}
          </div>
          <div dir="auto" style={{ marginTop: 2, fontSize: 8.4, color: '#b9add6', lineHeight: 1.25 }}>
            {fillVars(t('ew.eastCardGloss'), { elem: eastElemName(id.eastElement), animal: animalName(id.eastBranch) })}
          </div>
        </div>
      )
    }

    return (
      <div ref={resultRef} className="space-y-2.5 scroll-mt-4" dir={textDir}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            data-ew="compare-again"
            onClick={() => {
              setShowFriendForm(true)
              setFriendId(null)
              setFriendFromLink(false)
              setFriendError(null)
              requestFormScroll()
            }}
            style={{
              borderRadius: 999, padding: '4px 10px', fontSize: 10.5, fontWeight: 700,
              background: 'rgba(28,14,58,0.85)', color: '#e9d9a3',
              border: '1px solid rgba(212,175,55,0.42)', cursor: 'pointer',
            }}
          >
            ⇄ {t('ew.compat.again')}
          </button>
          <button
            type="button"
            data-ew="back-to-mine"
            onClick={() => {
              setStep(chart ? 'result' : 'form')
              setFriendFromLink(false)
              requestResultScroll()
              requestFormScroll()
            }}
            style={{
              borderRadius: 999, padding: '4px 10px', fontSize: 10.5, fontWeight: 700,
              background: 'rgba(28,14,58,0.85)', color: '#e9d9a3',
              border: '1px solid rgba(212,175,55,0.42)', cursor: 'pointer',
            }}
          >
            ← {t('ew.compat.backToMine')}
          </button>
        </div>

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
            {t('ew.compare.eyebrow')}
            <span style={{ color: '#fbbf24', fontSize: 8 }}>✦</span>
            <span style={{ width: 22, height: 1, background: 'linear-gradient(90deg, rgba(212,175,55,0.85), transparent)' }} />
          </div>
          <h2
            style={{
              marginTop: 3, fontSize: 27, lineHeight: 1.12, fontWeight: 800, fontStyle: 'italic',
              fontFamily: FONT_DISPLAY,
              ...GOLD_TEXT_STYLE,
            }}
          >
            {t('ew.compare.title')}
          </h2>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 26 }}>
          {rolePill(t('ew.you'), true, '#fbbf24')}
          {rolePill(t('ew.friend'), false, '#c4b5e8')}
        </div>

        {/* 겹침 링 + 중심 메달리온 */}
        <div style={{ position: 'relative', width: '100%', maxWidth: 360, margin: '0 auto', aspectRatio: '340 / 258' }}>
          <div style={{ position: 'absolute', inset: 0 }}>
            <CompatRingsSvg
              you={{ signs: { sun: youId.sunSign, moon: youId.moonSign, rising: youId.risingSign }, sunElement: SIGN_WESTERN_ELEMENT[youId.sunSign] as WesternElement }}
              friend={{ signs: { sun: fId.sunSign, moon: fId.moonSign, rising: fId.risingSign }, sunElement: SIGN_WESTERN_ELEMENT[fId.sunSign] as WesternElement }}
            />
          </div>
          <div
            style={{
              position: 'absolute', left: '50%', top: '58.9%', transform: 'translate(-50%, -50%)',
              width: '30%', aspectRatio: '1 / 1', borderRadius: '50%',
              background: 'radial-gradient(circle at 38% 28%, #4a2f9e 0%, #1c1456 50%, #070b28 100%)',
              border: '2px solid rgba(212,175,55,0.9)',
              boxShadow: '0 0 22px rgba(251,191,36,0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              padding: 4, textAlign: 'center',
            }}
          >
            <div dir="auto" style={{ fontSize: 6.6, fontWeight: 800, letterSpacing: '0.08em', color: '#e8c86a', lineHeight: 1.15 }}>
              {t('ew.compat.synergy')}
            </div>
            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 27, fontWeight: 900, lineHeight: 1.05, ...GOLD_TEXT_STYLE,
              }}
            >
              {c.synergy}%
            </div>
            <div dir="auto" style={{ fontSize: 6.8, fontWeight: 700, letterSpacing: '0.14em', color: '#cdbb8d' }}>
              ◆ {t('ew.compat.match')} ◆
            </div>
          </div>
        </div>

        {/* 두 사람 카드 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
          {personCard(t('ew.you'), '#ffe9a8', youId, 'you')}
          {personCard(t('ew.friend'), '#e6dcff', fId, 'friend')}
        </div>

        {/* Sun/Moon/Rising Trine 칩 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {([
            ['ew.compat.sunTrine', c.sunScore, '☉', '#fbbf24'],
            ['ew.compat.moonTrine', c.moonScore, '☽', '#c4b5e8'],
            ['ew.compat.risingTrine', c.risingScore, '↑', '#7cc4ff'],
          ] as const).map(([key, score, sym, col]) => (
            <div
              key={key}
              style={{
                padding: '5px 4px', textAlign: 'center', borderRadius: 12,
                background: 'linear-gradient(180deg, rgba(17,26,68,0.62) 0%, rgba(8,12,38,0.80) 100%)',
                border: '1px solid rgba(212,175,55,0.30)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
              }}
            >
              <div dir="auto" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, fontSize: 7.6, fontWeight: 700, letterSpacing: '0.02em', color: '#e2d2a0', lineHeight: 1.15 }}>
                <span style={{ color: col, fontSize: 9.5 }}>{sym}</span>
                <span>{t(key)}</span>
              </div>
              <div style={{ marginTop: 3, fontFamily: FONT_DISPLAY, fontSize: 13.5, fontWeight: 800, color: '#ffe9a8', lineHeight: 1 }}>
                {score !== null ? `${score}%` : '—'}
              </div>
            </div>
          ))}
        </div>
        <p dir="auto" style={{ fontSize: 9, lineHeight: 1.35, color: '#9f92c9', textAlign: 'center' }}>
          {t('ew.gloss.trine')}
        </p>

        {/* East / West 관계 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ ...GLASS_SOFT_STYLE, display: 'flex', alignItems: 'center', gap: 9, padding: '6px 11px 6px 8px' }}>
            <div
              style={{
                width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'radial-gradient(circle at 36% 30%, #4a2f9e 0%, #1c1456 58%, #070b28 100%)',
                border: '1.3px solid rgba(251,191,36,0.85)',
                boxShadow: '0 0 12px rgba(251,191,36,0.30), inset 0 1px 0 rgba(255,255,255,0.25)',
                color: '#ffe9a8', fontFamily: "'Noto Serif KR', 'Noto Serif CJK KR', serif", fontSize: 13, fontWeight: 900,
              }}
            >
              {relIcon}
            </div>
            <div dir={textDir} style={{ minWidth: 0, flex: 1 }}>
              <div dir="auto" style={{ fontSize: 11, fontWeight: 800, color: '#fff3cf', lineHeight: 1.25 }}>{t(`ew.rel.title.${east.kind}`)}</div>
              <div dir="auto" style={{ marginTop: 1, fontSize: 8.8, fontWeight: 500, color: '#c1b2ec', lineHeight: 1.35 }}>{relSub}</div>
            </div>
          </div>

          <div style={{ ...GLASS_SOFT_STYLE, display: 'flex', alignItems: 'center', gap: 9, padding: '6px 11px 6px 8px' }}>
            <div
              style={{
                width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'radial-gradient(circle at 36% 30%, #4a2f9e 0%, #1c1456 58%, #070b28 100%)',
                border: '1.3px solid rgba(251,191,36,0.85)',
                boxShadow: '0 0 12px rgba(251,191,36,0.30), inset 0 1px 0 rgba(255,255,255,0.25)',
                color: '#ffe9a8', fontFamily: 'serif', fontSize: 12,
              }}
            >
              ✦
            </div>
            <div dir={textDir} style={{ minWidth: 0, flex: 1 }}>
              <div dir="auto" style={{ fontSize: 11, fontWeight: 800, color: '#fff3cf', lineHeight: 1.25 }}>{t(`ew.west.rel.${c.westKind}`)}</div>
              <div dir="auto" style={{ marginTop: 1, fontSize: 8.8, fontWeight: 500, color: '#c1b2ec', lineHeight: 1.35 }}>{westSub}</div>
            </div>
          </div>
          <p dir="auto" style={{ fontSize: 9, lineHeight: 1.35, color: '#9f92c9', textAlign: 'center' }}>
            {t('ew.gloss.westRel')}
          </p>
        </div>

        {/* ── 궁합 심화 ① 두 사람 교차 시너지 핵심 이야기 ── */}
        <div data-ew="compat-rich-story" style={{ ...GLASS_CARD_STYLE, padding: '11px 13px 12px' }}>
          {richSectionTitle(t('ew.rich.cStoryLabel'), '✦')}
          {renderRichParagraphs(t(`ew.compat.rich.${compatRichId}.story`))}
        </div>

        {/* ── 궁합 심화 ② 연애 · 직업(협업) · 재물 궁합 3박스 ── */}
        <div data-ew="compat-rich-three" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {([
            ['love', '♥', '#fb7185', 'ew.rich.cLoveLabel'],
            ['career', '💼', '#7cc4ff', 'ew.rich.cCareerLabel'],
            ['wealth', '💰', '#fbbf24', 'ew.rich.cWealthLabel'],
          ] as const).map(([key, icon, color, labelKey]) => (
            <div key={key} data-ew={`compat-rich-${key}`} style={{ ...GLASS_SOFT_STYLE, padding: '9px 12px 10px' }}>
              {richSectionTitle(t(labelKey), icon)}
              {renderRichLines(t(`ew.compat.rich.${compatRichId}.${key}`), '·', color)}
            </div>
          ))}
        </div>

        {/* ── 궁합 심화 ③ 갈등 주의 · 오래 가는 팁 ── */}
        <div data-ew="compat-rich-caution" style={{ ...GLASS_SOFT_STYLE, padding: '10px 12px 11px' }}>
          {richSectionTitle(t('ew.rich.cCautionLabel'), '⚠')}
          {renderRichLines(t(`ew.compat.rich.${compatRichId}.caution`), '!', '#fca5a5')}
        </div>

        {/* ── 궁합 심화 ④ 2027년 두 사람의 흐름 & 추천 행동 ── */}
        <div data-ew="compat-rich-year" style={{ ...GLASS_CARD_STYLE, padding: '11px 13px 12px' }}>
          {richSectionTitle(t('ew.rich.cYearLabel'), '✦')}
          <p dir="auto" style={{ fontSize: 12.2, lineHeight: 1.6, color: '#f3ecff', fontFamily: FONT_DISPLAY }}>
            {t(`ew.compat.rich.${compatRichId}.advice2027`)}
          </p>
          <div dir="auto" style={{ marginTop: 9, fontSize: 9.6, fontWeight: 800, letterSpacing: '0.06em', color: '#f7e7a8' }}>
            {t('ew.rich.cTipsLabel')}
          </div>
          <div style={{ marginTop: 5, display: 'flex', flexDirection: 'column', gap: 5 }}>
            {renderRichTips([
              t(`ew.compat.rich.${compatRichId}.tip1`),
              t(`ew.compat.rich.${compatRichId}.tip2`),
              t(`ew.compat.rich.${compatRichId}.tip3`),
            ])}
          </div>
        </div>

        {/* 티저 */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <span
            dir="auto"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 11px', borderRadius: 999,
              background: 'linear-gradient(180deg, rgba(251,191,36,0.16) 0%, rgba(180,120,20,0.10) 100%)',
              border: '1px solid rgba(251,191,36,0.55)', color: '#f3e4b4',
              fontSize: 8.4, fontWeight: 700, letterSpacing: '0.04em', lineHeight: 1.3, textAlign: 'center',
            }}
          >
            <span style={{ color: '#fbbf24', fontSize: 7 }}>✦</span>
            {t('ew.compat.strip')}
          </span>
        </div>

        <p
          dir="auto"
          style={{
            padding: '0 4px', textAlign: 'center', fontSize: 11, lineHeight: 1.5, color: '#e2d9fb',
            fontFamily: FONT_DISPLAY,
          }}
        >
          {t('ew.compat.teaser')}
        </p>

        {/* 초대 링크 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <button
            type="button"
            data-ew="share-invite"
            disabled={!inviteUrl}
            onClick={handleShareInvite}
            style={{
              height: 46, borderRadius: 15, border: '1px solid rgba(255,255,255,0.55)',
              background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
              color: '#33230a', fontWeight: 900, fontSize: 14,
              boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.65)',
              cursor: inviteUrl ? 'pointer' : 'not-allowed',
              opacity: inviteUrl ? 1 : 0.6,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M10 13.5a4 4 0 0 0 5.66 0l3.1-3.1a4 4 0 0 0-5.66-5.66l-1.2 1.2" stroke="#33230a" strokeWidth="2.1" strokeLinecap="round" />
              <path d="M14 10.5a4 4 0 0 0-5.66 0l-3.1 3.1a4 4 0 0 0 5.66 5.66l1.2-1.2" stroke="#33230a" strokeWidth="2.1" strokeLinecap="round" />
            </svg>
            {t('ew.compat.shareInvite')}
          </button>
          {copiedInvite && (
            <div role="status" style={{ textAlign: 'center', fontSize: 11, fontWeight: 800, color: '#9be7b0' }}>
              ✓ {t('ew.compat.copied')}
            </div>
          )}
          <p dir="auto" style={{ fontSize: 9, lineHeight: 1.4, color: '#a99bd8', textAlign: 'center' }}>
            {t('ew.compat.inviteNote')}
          </p>
        </div>
      </div>
    )
  }

  const compareView = (
    <div ref={formRef} dir={textDir} className="space-y-3 scroll-mt-4">
      {/* 제목 — 비교 결과 화면에서는 결과 머리에 자체 제목이 있으므로 한 번만 보여준다 */}
      {!compareReady && (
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
          {t('ew.compare.eyebrow')}
          <span style={{ color: '#fbbf24', fontSize: 8 }}>✦</span>
          <span style={{ width: 22, height: 1, background: 'linear-gradient(90deg, rgba(212,175,55,0.85), transparent)' }} />
        </div>
        <h2
          style={{
            marginTop: 3, fontSize: 27, lineHeight: 1.12, fontWeight: 800, fontStyle: 'italic',
            fontFamily: FONT_DISPLAY,
            ...GOLD_TEXT_STYLE,
          }}
        >
          {t('ew.compare.title')}
        </h2>
      </div>
      )}

      {compareReady ? (
        renderCompareResult(compareOwnIdentity as ChartIdentity, friendId as ChartIdentity)
      ) : (
        <>
          {/* 초대 링크로 들어왔는데 내 프로필이 없는 경우: 내 출생정보(무료 비교) */}
          {friendFromLink && friendId && !compareOwnIdentity && (
            <div style={{ ...GLASS_CARD_STYLE, padding: '12px 12px 14px' }}>
              <p dir="auto" style={{ fontSize: 11.5, lineHeight: 1.5, color: '#ffe9a8', fontWeight: 700, marginBottom: 9 }}>
                ✦ {t('ew.compare.invited')}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: '#fff3cf' }}>{t('ew.form.birthDate')}</span>
                {renderCalendarToggle(ownCompareCal, setOwnCompareCal)}
              </div>
              {renderBirthSelects({
                y: ownCompareYear, m: ownCompareMonth, d: ownCompareDay,
                setY: setOwnCompareYear, setM: setOwnCompareMonth, setD: setOwnCompareDay,
                idPrefix: 'ew-own',
              })}
              <div style={{ marginTop: 8 }}>
                {renderHourGender({
                  hour: ownCompareHour, setHour: setOwnCompareHour,
                  idPrefix: 'ew-own',
                })}
              </div>
              {ownCompareError && (
                <p dir="auto" role="alert" style={{ marginTop: 6, fontSize: 11.5, color: '#fda4af', fontWeight: 700 }}>{ownCompareError}</p>
              )}
              <button
                type="button"
                data-ew="own-compare-submit"
                onClick={handleOwnCompare}
                style={{
                  marginTop: 10, width: '100%', height: 44, borderRadius: 14, border: '1px solid rgba(255,255,255,0.55)',
                  background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
                  color: '#33230a', fontWeight: 900, fontSize: 14, cursor: 'pointer',
                }}
              >
                ✦ {t('ew.compare.submit')}
              </button>
            </div>
          )}

          {/* 친구 출생정보 입력 */}
          {(!friendId || showFriendForm) && !(friendFromLink && friendId) && (
            <div style={{ ...GLASS_CARD_STYLE, padding: '12px 12px 14px' }}>
              <h3 dir="auto" style={{ fontSize: 13, fontWeight: 800, color: '#fff3cf', marginBottom: 9 }}>{t('ew.compare.heading')}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                <div>
                  <label style={LABEL_STYLE} htmlFor="ew-friend-name">{t('ew.compare.name')}</label>
                  <input
                    id="ew-friend-name"
                    data-ew="friend-name"
                    type="text"
                    value={friendName}
                    onChange={(e) => setFriendName(e.target.value)}
                    placeholder={t('ew.compare.namePh')}
                    maxLength={30}
                    style={{ ...SELECT_STYLE, padding: '0 12px', fontWeight: 600 }}
                  />
                </div>
                <div>
                  <div style={{ ...LABEL_STYLE, marginBottom: 5 }}>{t('ew.form.birthDate')}</div>
                  {renderBirthSelects({
                    y: friendYear, m: friendMonth, d: friendDay,
                    setY: setFriendYear, setM: setFriendMonth, setD: setFriendDay,
                    idPrefix: 'ew-friend',
                  })}
                </div>
                {renderHourGender({ hour: friendHour, setHour: setFriendHour, idPrefix: 'ew-friend' })}
                {friendError && (
                  <p dir="auto" role="alert" style={{ fontSize: 11.5, color: '#fda4af', fontWeight: 700 }}>{friendError}</p>
                )}
                <button
                  type="button"
                  data-ew="friend-compare-submit"
                  onClick={handleFriendCompare}
                  style={{
                    width: '100%', height: 44, borderRadius: 14, border: '1px solid rgba(255,255,255,0.55)',
                    background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
                    color: '#33230a', fontWeight: 900, fontSize: 14, cursor: 'pointer',
                  }}
                >
                  ✦ {t('ew.compare.submit')}
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setStep(chart ? 'result' : 'form')
              requestResultScroll()
              requestFormScroll()
            }}
            style={{
              width: '100%', height: 38, borderRadius: 13,
              background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
              border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8', fontWeight: 800, fontSize: 12.5, cursor: 'pointer',
            }}
          >
            ← {t('ew.compat.backToMine')}
          </button>
        </>
      )}
    </div>
  )

  if (legacyLocked) return <LegacyLockCard feature="zodiac" />

  return (
    <div dir={textDir} style={{ fontFamily: FONT_SANS }}>
      {step === 'form' && formView}
      {step === 'result' && resultView}
      {step === 'compare' && compareView}

      {/* 카드 저장 모달 — 홈 컨테이너의 backdropFilter/transform을 피해 body로 포털 렌더 */}
      {shareOpen && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          dir={textDir}
          style={{
            position: 'fixed', inset: 0, zIndex: 80,
            background: 'rgba(3,6,20,0.82)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '18px 14px',
            overflowY: 'auto', WebkitOverflowScrolling: 'touch',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeShareModal()
          }}
        >
          <div
            style={{
              width: '100%', maxWidth: 380, margin: 'auto 0',
              ...GLASS_CARD_STYLE, padding: '14px 14px 16px',
              display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center',
            }}
          >
            <h3 dir="auto" style={{ fontSize: 15, fontWeight: 800, color: '#ffe9a8' }}>{t('ew.share.title')}</h3>
            {shareBusy && (
              <div role="status" style={{ padding: '36px 0', fontSize: 12, color: '#d9cdf7' }}>
                {t('ew.share.generating')}
              </div>
            )}
            {shareError && !shareBusy && (
              <div role="alert" style={{ padding: '24px 0', fontSize: 12, color: '#fda4af', fontWeight: 700 }}>
                {t('ew.share.error')}
              </div>
            )}
            {shareDataUrl && !shareBusy && (
              <>
                {/* 미리보기 — 서버 저장 주소가 준비되면 WebView(모바일)에서는 그 https 이미지를 보여 준다.
                    (data: URL 이미지는 WebView에서 길게 눌러 저장이 막히지만 https 이미지는 동작할 수 있다.) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={isPiApp && shareRemote ? shareRemote.viewUrl : shareDataUrl}
                  alt={t('ew.share.title')}
                  data-ew="share-preview"
                  style={{
                    maxHeight: '52dvh', width: 'auto', maxWidth: '100%', borderRadius: 14,
                    border: '1px solid rgba(212,175,55,0.55)',
                    boxShadow: '0 12px 30px rgba(2,6,24,0.6)',
                    WebkitTouchCallout: 'default',
                    userSelect: 'auto',
                  }}
                />
                {isPiApp ? (
                  <>
                    {/* Android WebView(예: Pi Browser)는 data: 이미지 길게 누르기를 막으므로
                        거짓 안내('길게 눌러 저장') 대신 실제 저장 경로를 보여 준다. */}
                    <p
                      data-ew="share-hint"
                      dir="auto"
                      style={{ fontSize: 10.5, lineHeight: 1.45, color: '#c4b5e8', textAlign: 'center', margin: 0 }}
                    >
                      {t('ew.share.webviewHint')}
                    </p>
                    {shareUploading && !shareRemote && (
                      <p
                        data-ew="share-preparing"
                        role="status"
                        aria-live="polite"
                        dir="auto"
                        style={{ fontSize: 10.5, lineHeight: 1.4, color: '#f7e7a8', textAlign: 'center', margin: 0 }}
                      >
                        {t('ew.share.preparingUrl')}
                      </p>
                    )}
                  </>
                ) : isMobileUa ? (
                  <p
                    data-ew="share-hint"
                    role={shareNotice === t('ew.share.hint') ? 'status' : undefined}
                    aria-live={shareNotice === t('ew.share.hint') ? 'polite' : undefined}
                    dir="auto"
                    style={
                      shareNotice === t('ew.share.hint')
                        ? {
                            width: '100%', borderRadius: 12, padding: '9px 11px',
                            background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 68%, #c99a24 100%)',
                            border: '1px solid rgba(255,246,208,0.9)', color: '#2a1a03',
                            fontSize: 11.5, fontWeight: 800, lineHeight: 1.4, textAlign: 'center',
                            boxShadow: '0 8px 22px rgba(251,191,36,0.34), inset 0 1px 0 rgba(255,255,255,0.7)',
                          }
                        : { fontSize: 10.5, lineHeight: 1.45, color: '#c4b5e8', textAlign: 'center' }
                    }
                  >
                    {t('ew.share.hint')}
                  </p>
                ) : null}
                {shareNotice && shareNotice !== t('ew.share.hint') && (
                  <div
                    role="status"
                    aria-live="polite"
                    data-ew="share-toast"
                    dir="auto"
                    style={{
                      width: '100%', borderRadius: 12, padding: '9px 11px',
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
                <div style={{ display: 'flex', gap: 6, width: '100%' }}>
                  <button
                    type="button"
                    data-ew="share-download"
                    onClick={handleDownloadCard}
                    style={{
                      flex: 1, height: 40, borderRadius: 13, border: '1px solid rgba(255,255,255,0.5)',
                      background: 'linear-gradient(135deg, #fff3c4 0%, #f7d774 42%, #d4af37 100%)',
                      color: '#33230a', fontWeight: 900, fontSize: 12.5, cursor: 'pointer',
                    }}
                  >
                    ⬇ {t('ew.share.download')}
                  </button>
                  <button
                    type="button"
                    data-ew="share-native"
                    onClick={handleNativeShareCard}
                    style={{
                      flex: 1, height: 40, borderRadius: 13,
                      background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                      border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8', fontWeight: 800, fontSize: 12.5, cursor: 'pointer',
                    }}
                  >
                    ↗ {t('ew.share.share')}
                  </button>
                </div>
                {isPiApp && (
                  <div style={{ display: 'flex', gap: 6, width: '100%' }}>
                    <button
                      type="button"
                      data-ew="share-copy-url"
                      onClick={handleCopyShareUrl}
                      style={{
                        flex: 1, height: 38, borderRadius: 12,
                        background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                        border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                      }}
                    >
                      ⧉ {t('ew.share.copyUrl')}
                    </button>
                    <a
                      data-ew="share-open-url"
                      href={shareRemote ? shareRemote.pageUrl : undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (shareRemote) return
                        e.preventDefault()
                        void handleOpenShareUrl()
                      }}
                      style={{
                        flex: 1, height: 38, borderRadius: 12, boxSizing: 'border-box',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'linear-gradient(180deg, rgba(26,38,96,0.72) 0%, rgba(10,16,48,0.86) 100%)',
                        border: '1.3px solid rgba(212,175,55,0.6)', color: '#f7e7a8', fontWeight: 800, fontSize: 12, cursor: 'pointer',
                        textDecoration: 'none', opacity: shareRemote ? 1 : 0.72,
                      }}
                    >
                      ↗ {t('ew.share.openUrl')}
                    </a>
                  </div>
                )}
              </>
            )}
            <button
              type="button"
              data-ew="share-close"
              onClick={closeShareModal}
              style={{
                width: '100%', height: 36, borderRadius: 12,
                background: 'rgba(28,14,58,0.85)', color: '#e9d9a3',
                border: '1px solid rgba(212,175,55,0.42)', fontWeight: 700, fontSize: 12, cursor: 'pointer',
              }}
            >
              {t('ew.share.close')}
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
