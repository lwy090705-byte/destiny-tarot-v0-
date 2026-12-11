'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

/**
 * Header back control for screens that are often opened straight from another
 * app (the App Studio app hands the visitor over with a same-window navigation).
 * Returns to the previous page when there is one, otherwise to the home screen,
 * so `←` never dead-ends.
 *
 * 2026-12-11 (v16): `href`를 주면 히스토리를 되짚지 않고 그 주소로 **새로 이동**한다.
 * 8위 앱(PiNet iframe)에서 넘어온 결제 화면은 `history.back()`이 토큰 없는 래퍼를
 * 복원해 흰 화면만 남기므로, `href`에 앱 주소를 넘겨 준다.
 */
export function BackButton({
  label,
  className = '',
  color = '#f7e7a8',
  href,
}: {
  label?: string
  className?: string
  color?: string
  /** 있으면 이 주소로 바로 이동한다(뒤로가기 히스토리 사용 안 함). */
  href?: string
}) {
  const router = useRouter()

  return (
    <button
      type="button"
      aria-label={label ?? 'Back'}
      onClick={() => {
        if (typeof window === 'undefined') return
        if (href) {
          window.location.assign(href)
          return
        }
        if (window.history.length > 1) {
          window.history.back()
          return
        }
        router.push('/')
      }}
      className={`shrink-0 rounded-full p-1 transition active:scale-95 ${className}`}
    >
      <ArrowLeft className="h-6 w-6" style={{ color }} />
    </button>
  )
}
