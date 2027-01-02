'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/* /admin/all 탭 4개(요약·타로·로봇·햄찌팡)가 함께 쓰는 표시 헬퍼 */

export function fmt(n: number | null | undefined): string {
  const v = typeof n === 'number' && Number.isFinite(n) ? n : 0
  return v.toLocaleString('ko-KR')
}

export function fmtSigned(n: number | null | undefined): string {
  const v = typeof n === 'number' && Number.isFinite(n) ? n : 0
  return `${v > 0 ? '+' : ''}${v.toLocaleString('ko-KR')}`
}

export function fmtPi(n: number | null | undefined): string {
  const v = typeof n === 'number' && Number.isFinite(n) ? n : 0
  return v.toLocaleString('ko-KR', { maximumFractionDigits: 4 })
}

export function kstTime(iso: string | null | undefined): string {
  if (!iso) return '-'
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return '-'
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date(t))
  } catch {
    return '-'
  }
}

export function kstDateTime(iso: string | null | undefined): string {
  if (!iso) return '-'
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return '-'
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(t))
  } catch {
    return '-'
  }
}

export function kstDate(iso: string | null | undefined): string {
  if (!iso) return '-'
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return '-'
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(t))
  } catch {
    return '-'
  }
}

export function kstFullDateTime(iso: string | null | undefined): string {
  if (!iso) return '-'
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return '-'
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(t))
  } catch {
    return '-'
  }
}

/** 'YYYY-MM-DD' → 'M/D' */
export function mdLabel(ymd: string): string {
  const m = /^\d{4}-(\d{2})-(\d{2})/.exec(ymd)
  if (!m) return ymd
  return `${Number(m[1])}/${Number(m[2])}`
}

export function useToast(): { toast: string | null; showToast: (msg: string) => void } {
  const [toast, setToast] = useState<string | null>(null)
  const timer = useRef<number | null>(null)
  const showToast = useCallback((msg: string) => {
    setToast(msg)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 3400)
  }, [])
  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])
  return { toast, showToast }
}

export function Toast({ text }: { text: string | null }) {
  if (!text) return null
  return (
    <div className="uaToast" role="status" aria-live="polite">
      {text}
    </div>
  )
}

export function Modal({
  title,
  children,
  onCancel,
  onConfirm,
  confirmLabel,
  busy = false,
  danger = false,
  testId,
}: {
  title: string
  children: React.ReactNode
  onCancel: () => void
  onConfirm: () => void
  confirmLabel: string
  busy?: boolean
  danger?: boolean
  testId?: string
}) {
  // Escape 로 닫기(처리 중에는 닫지 않는다). 모바일 웹뷰·삼성 인터넷에서도 window.confirm 대신 이 모달을 쓴다.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        e.preventDefault()
        onCancel()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, onCancel])
  return (
    <div
      className="uaModalBg"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-admin-modal={testId}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel()
      }}
    >
      <div className="uaModal">
        <h3>{title}</h3>
        {children}
        <div className="uaModalActs">
          <button
            type="button"
            className="uaModalCancel"
            data-admin-modal-act="cancel"
            onClick={onCancel}
            disabled={busy}
          >
            취소
          </button>
          <button
            type="button"
            className={`uaModalOk${danger ? ' danger' : ''}`}
            data-admin-modal-act="confirm"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? '처리 중…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
