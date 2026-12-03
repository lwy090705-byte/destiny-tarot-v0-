'use client'

import { useLanguage } from '@/lib/language-context'
import { usePiAuth } from '@/lib/pi-auth-context'

/**
 * Pi 로그인 캡슐 — 럭셔리 다크 글래스 + 금테두리.
 * (로그인/로그아웃 동작과 표시 문구는 그대로 유지)
 */
export function PiSignInButton() {
  const { t } = useLanguage()
  const { piUser, status, signIn, signOut } = usePiAuth()

  const isLoading = status === 'loading' || status === 'idle'

  const glassStyle = {
    background: 'linear-gradient(180deg, rgba(21,32,82,0.72) 0%, rgba(9,14,42,0.78) 100%)',
    border: '1px solid rgba(212,175,55,0.6)',
    boxShadow: '0 4px 14px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.12)',
    backdropFilter: 'blur(10px)',
    padding: '5px 10px',
    fontSize: 11,
    whiteSpace: 'nowrap' as const,
  }

  if (piUser) {
    return (
      <button
        type="button"
        onClick={() => void signOut()}
        className="flex items-center gap-1 rounded-full font-bold transition-all active:scale-95 max-w-[140px]"
        style={{
          ...glassStyle,
          color: '#f7e7a8',
          textShadow: '0 0 8px rgba(212,175,55,0.45)',
        }}
        title={t('pi.signOut')}
      >
        <span style={{ fontSize: 10 }}>π</span>
        <span className="truncate">@{piUser.username}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => void signIn()}
      disabled={isLoading}
      className="flex items-center gap-1 rounded-full font-bold transition-all active:scale-95 disabled:opacity-60"
      style={{
        ...glassStyle,
        color: '#f7e7a8',
        textShadow: '0 0 8px rgba(212,175,55,0.45)',
      }}
    >
      <span style={{ fontSize: 10 }}>π</span>
      <span>{isLoading ? t('pi.signingIn') : t('pi.signIn')}</span>
    </button>
  )
}
