'use client'

import { useLanguage } from '@/lib/language-context'
import { usePiAuth } from '@/lib/pi-auth-context'
import { useUser } from '@/lib/user-context'
import { escapePiNetShellToMainSite } from '@/lib/pi-client'

/**
 * Pi 로그인 캡슐 — 럭셔리 다크 글래스 + 금테두리.
 *
 * - Pi 계정이 확인되면 `π @username` (로그아웃 버튼).
 * - 아직 없으면 앱 닉네임을 함께 보여 준다 (`π Asssdff · 로그인`).
 * - `loading`은 부팅 세션 복원 중에만 잠깐이고(pi-auth-context의
 *   BOOT_SESSION_TIMEOUT_MS = 5초), 부팅에서 `Pi.authenticate`는 부르지 않는다.
 *   Pi 인증 창은 이 버튼을 누른 제스처 안에서만 열린다.
 * - 8위 App Studio 셸(`*.pinet.com`) iframe 안에서는 이 자리에서 인증이 열리지 않으므로,
 *   누르면 **본진(www.destiny-tarot.kr)의 같은 화면으로 최상위 이동**해 거기서 로그인한다.
 */
export function PiSignInButton() {
  const { t } = useLanguage()
  const { piUser, status, signIn, signOut } = usePiAuth()
  const { user } = useUser()

  const isLoading = status === 'loading' || status === 'idle'
  const nickname = user?.nickname?.trim() ?? ''
  // π 글리프가 이미 'Pi'를 말하므로 'Pi 로그인'이 두 번 읽히지 않게 한다.
  const signInLabel = (t('pi.signIn') || '로그인').replace(/^pi\s+/i, '')

  /** 8위 셸 안이면 인증 창을 열지 않고 본진 같은 화면으로 넘긴다(거기서 로그인·결제). */
  const startSignIn = () => {
    if (escapePiNetShellToMainSite()) return
    void signIn()
  }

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
      onClick={startSignIn}
      disabled={isLoading}
      className="flex items-center gap-1 rounded-full font-bold transition-all active:scale-95 disabled:opacity-60 max-w-[186px] min-w-0"
      style={{
        ...glassStyle,
        color: '#f7e7a8',
        textShadow: '0 0 8px rgba(212,175,55,0.45)',
      }}
      title={nickname ? `${nickname} · ${signInLabel}` : signInLabel}
    >
      <span style={{ fontSize: 10 }}>π</span>
      {nickname && (
        <>
          <span className="truncate max-w-[76px]" style={{ opacity: 0.92 }}>
            {nickname}
          </span>
          <span style={{ opacity: 0.6 }}>·</span>
        </>
      )}
      <span className="truncate">{isLoading ? t('pi.signingIn') : signInLabel}</span>
    </button>
  )
}
