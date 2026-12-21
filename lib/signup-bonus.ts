/**
 * 🎉 신규 가입 보너스 (+30P · 1회)
 *
 * Play 판 정책: 새 닉네임/프로필이 처음 생성될 때 서버 원장(`points`)에
 * `signup_bonus` +30P 를 1회 적립한다.
 *
 * 중복 지급 방지
 *  · 같은 닉네임 — 서버(`POST /api/shared/points/ledger`)가 `signup_bonus` 행이
 *    이미 있는 닉네임을 거절한다(409 SIGNUP_BONUS_ALREADY_PAID).
 *  · 같은 기기 — 서버가 지급 성공 시 `dt_signup_bonus=1` 쿠키를 심고, 이후 요청을
 *    거절한다(409 SIGNUP_BONUS_DEVICE_USED). 브라우저가 쿠키를 지우거나 막아도
 *    기기에 남는 localStorage 플래그(`fortune-signup-bonus-v1`)로 한 번 더 막는다.
 */

export const SIGNUP_BONUS_POINTS = 30
export const SIGNUP_BONUS_POINT_TYPE = 'signup_bonus'
export const SIGNUP_BONUS_DESCRIPTION = `Sign-up bonus (+${SIGNUP_BONUS_POINTS}P)`

/** 이 기기에서 이미 가입 보너스를 받았음을 기록하는 localStorage 키 */
const DEVICE_FLAG_KEY = 'fortune-signup-bonus-v1'
/** 지급 직후 한 번만 띄울 토스트를 넘기는 localStorage 키 */
const PENDING_TOAST_KEY = 'fortune-signup-bonus-toast-v1'

function readStorage(key: string): string | null {
  try {
    if (typeof window === 'undefined') return null
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string): void {
  try {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(key, value)
  } catch {
    /* ignore quota / privacy mode */
  }
}

function removeStorage(key: string): void {
  try {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

/** 이 기기에서 이미 지급받았는지(클라이언트 측 2차 방어). */
export function signupBonusClaimedOnThisDevice(): boolean {
  return Boolean(readStorage(DEVICE_FLAG_KEY))
}

function markSignupBonusClaimedOnThisDevice(nickname: string): void {
  writeStorage(DEVICE_FLAG_KEY, JSON.stringify({ nickname, at: new Date().toISOString() }))
}

/**
 * 새 닉네임 생성 직후 호출 — 서버 원장으로 +30P 1회 지급을 요청한다.
 * 실패해도 온보딩을 막지 않는다(never throws).
 */
export async function claimSignupBonus(nickname: string): Promise<boolean> {
  const nick = nickname.trim()
  if (!nick) return false
  if (typeof window === 'undefined') return false
  if (signupBonusClaimedOnThisDevice()) return false

  try {
    const res = await fetch('/api/shared/points/ledger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nickname: nick,
        pointType: SIGNUP_BONUS_POINT_TYPE,
        amount: SIGNUP_BONUS_POINTS,
        description: SIGNUP_BONUS_DESCRIPTION,
      }),
    })

    if (res.ok) {
      markSignupBonusClaimedOnThisDevice(nick)
      writeStorage(
        PENDING_TOAST_KEY,
        JSON.stringify({ nickname: nick, amount: SIGNUP_BONUS_POINTS })
      )
      const { invalidatePointsTotalCache } = await import('@/lib/supabase-points')
      invalidatePointsTotalCache(nick)
      console.log('[signup-bonus] granted', { nickname: nick, amount: SIGNUP_BONUS_POINTS })
      return true
    }

    let code = ''
    try {
      const payload = (await res.json()) as { code?: string }
      code = payload.code ?? ''
    } catch {
      /* ignore */
    }
    // 이미 받은 닉네임·기기라면 다시 시도하지 않는다.
    if (code === 'SIGNUP_BONUS_ALREADY_PAID' || code === 'SIGNUP_BONUS_DEVICE_USED') {
      markSignupBonusClaimedOnThisDevice(nick)
    }
    console.warn('[signup-bonus] not granted', { status: res.status, code })
    return false
  } catch (err) {
    console.warn('[signup-bonus] request failed', err)
    return false
  }
}

/**
 * 가입 보너스 지급 직후 한 번만 보여 줄 토스트 금액을 가져온다(꺼내면 삭제).
 * 다른 닉네임의 대기 값은 건드리지 않는다.
 */
export function consumePendingSignupBonusToast(nickname: string): number | null {
  const nick = nickname.trim()
  if (!nick) return null
  const raw = readStorage(PENDING_TOAST_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as { nickname?: string; amount?: number }
    if (String(parsed.nickname ?? '').trim().toLowerCase() !== nick.toLowerCase()) return null
    removeStorage(PENDING_TOAST_KEY)
    const amount = Math.trunc(Number(parsed.amount))
    return Number.isFinite(amount) && amount > 0 ? amount : null
  } catch {
    removeStorage(PENDING_TOAST_KEY)
    return null
  }
}
