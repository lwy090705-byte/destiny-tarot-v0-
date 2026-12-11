'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

/**
 * Header back control for screens that are often opened straight from another
 * app (the App Studio app hands the visitor over with a same-window navigation).
 * Returns to the previous page when there is one, otherwise to the home screen,
 * so `←` never dead-ends.
 */
export function BackButton({
  label,
  className = '',
  color = '#f7e7a8',
}: {
  label?: string
  className?: string
  color?: string
}) {
  const router = useRouter()

  return (
    <button
      type="button"
      aria-label={label ?? 'Back'}
      onClick={() => {
        if (typeof window !== 'undefined' && window.history.length > 1) {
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
