'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  abandonPiAuth,
  authenticateWithPi,
  clearPiConsentCache,
  loadPiSdk,
  rememberPiConsent,
} from '@/lib/pi-client'
import { isPiBrowserEnvironment } from '@/lib/pi-browser'
import { createDevLoggedFetch, logDevRequest } from '@/lib/dev-request-log'

export type PiAuthUser = {
  uid: string
  username: string
}

export type PiAuthStatus =
  | 'idle'
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'
  | 'error'

export type PiSignInResult = {
  ok: boolean
  /** 실패 이유(사용자에게 보여 줄 원문) — 성공하면 null. */
  error: string | null
  /**
   * 이 문서에서 방금 받은 SDK 인증 결과(`Pi.authenticate` 1회).
   *
   * 결제(`payWithPi`)가 **같은 동의를 그대로 재사용**하도록 넘겨 준다 — `결제하기`를
   * 누르면 이 결과로 로그인하고 곧바로 결제창까지 이어지는데, 이 값을 넘기지 않으면
   * 결제 쪽(다른 청크의 `lib/pi-client` 사본)이 동의를 모른 채 `Pi.authenticate`를
   * 한 번 더 열어 인증 창이 두 번 뜨거나 브릿지가 꼬인다.
   */
  auth: PiAuthResult | null
}

type PiAuthContextValue = {
  piUser: PiAuthUser | null
  status: PiAuthStatus
  error: string | null
  signIn: () => Promise<PiSignInResult>
  signOut: () => Promise<void>
}

const PiAuthContext = createContext<PiAuthContextValue | undefined>(undefined)

const SESSION_TTL_MS = 5 * 60 * 1000
/**
 * How long the boot may keep the app in `loading`.
 *
 * 부팅은 이제 **세션 복원(`/api/pi/auth` GET)만** 한다 — `Pi.authenticate`는 부르지
 * 않는다(아래 boot effect 주석 참고). 그래도 응답 없는 요청이 헤더 버튼을
 * `π 로그인 중…`에 영구히 가두지 않도록 이 시간이 지나면 버튼을 풀어 준다.
 */
const BOOT_SESSION_TIMEOUT_MS = 5_000
/**
 * 사용자가 누른 `π 로그인` 이 Pi Browser 응답을 기다리는 한도.
 * 넘기면 버튼을 풀고(`로그인 중…` 에 갇히지 않게) 다음 시도가 새 인증을 열 수 있게
 * 인증 슬롯을 비운다(`abandonPiAuth`).
 */
const SIGN_IN_STEP_MS = 45_000

type SessionCache = {
  user: PiAuthUser | null
  checkedAt: number
}

let memorySessionCache: SessionCache | null = null
let sessionInFlight: Promise<PiAuthUser | null> | null = null

const devFetch = createDevLoggedFetch('pi-auth-context')

async function fetchSession(): Promise<PiAuthUser | null> {
  const now = Date.now()
  if (memorySessionCache && now - memorySessionCache.checkedAt < SESSION_TTL_MS) {
    logDevRequest({
      url: '/api/pi/auth',
      source: 'pi-auth.fetchSession.cache',
      method: 'GET',
      inFlight: false,
    })
    return memorySessionCache.user
  }

  if (sessionInFlight) {
    logDevRequest({
      url: '/api/pi/auth',
      source: 'pi-auth.fetchSession.join-inflight',
      method: 'GET',
      inFlight: true,
    })
    return sessionInFlight
  }

  sessionInFlight = (async () => {
    logDevRequest({
      url: '/api/pi/auth',
      source: 'pi-auth.fetchSession',
      method: 'GET',
      attempt: 1,
    })
    const { piAuthFetch } = await import('@/lib/pi-session-client')
    const res = await piAuthFetch('/api/pi/auth', {
      method: 'GET',
      cache: 'no-store',
    })
    if (!res.ok) {
      memorySessionCache = { user: null, checkedAt: Date.now() }
      return null
    }
    const data = (await res.json()) as {
      authenticated?: boolean
      user?: PiAuthUser
    }
    const user = data.authenticated && data.user ? data.user : null
    memorySessionCache = { user, checkedAt: Date.now() }
    return user
  })().finally(() => {
    sessionInFlight = null
  })

  return sessionInFlight
}

function clearSessionCache(): void {
  memorySessionCache = null
}

/** Resolves with `promise`, or rejects once `timeoutMs` has passed. */
function withClientTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new Error('Request timed out')),
      timeoutMs
    )
    promise.then(
      (value) => {
        window.clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        window.clearTimeout(timer)
        reject(error)
      }
    )
  })
}

/**
 * Resolve payments that were paid on-chain but never completed on our server
 * (SDK onIncompletePaymentFound). Runs once the session cookie/header exists.
 */
async function flushIncompletePayments(): Promise<void> {
  try {
    const { flushIncompletePiPayments } = await import('@/lib/pi-client')
    await flushIncompletePiPayments()
    window.setTimeout(() => {
      void flushIncompletePiPayments()
    }, 2500)
  } catch {
    /* ignore — retried on the next sign-in */
  }
}

async function verifyAccessTokenOnServer(accessToken: string): Promise<PiAuthUser> {
  logDevRequest({
    url: '/api/pi/auth',
    source: 'pi-auth.verifyAccessToken',
    method: 'POST',
    attempt: 1,
  })
  const res = await devFetch('/api/pi/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ accessToken }),
  })

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(payload?.error ?? 'Pi authentication failed')
  }

  const data = (await res.json()) as {
    user: PiAuthUser
    sessionToken?: string
  }
  const { setPiSessionToken } = await import('@/lib/pi-session-client')
  if (data.sessionToken) {
    setPiSessionToken(data.sessionToken)
  }
  memorySessionCache = { user: data.user, checkedAt: Date.now() }
  return data.user
}

export function PiAuthProvider({ children }: { children: ReactNode }) {
  const [piUser, setPiUser] = useState<PiAuthUser | null>(null)
  const [status, setStatus] = useState<PiAuthStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const bootRanRef = useRef(false)
  const signInInFlightRef = useRef(false)
  /** 진행 중인 로그인 한 번 — 두 번째 호출자는 이 약속의 결과를 그대로 받는다. */
  const signInRunRef = useRef<Promise<PiSignInResult> | null>(null)
  const piUserRef = useRef<PiAuthUser | null>(null)
  /** Identifies the newest sign-in attempt; older results are ignored. */
  const signInTokenRef = useRef(0)

  const applyPiUser = useCallback((user: PiAuthUser | null) => {
    piUserRef.current = user
    setPiUser(user)
  }, [])

  // 사용자가 직접 누른 로그인만 여기로 온다(부팅 자동 로그인 없음).
  // `결제하기`도 여기로 온다 — 그 클릭 안에서 로그인 → 결제로 이어진다.
  const runSignIn = useCallback((): Promise<PiSignInResult> => {
    // 이미 열려 있는 로그인이 있으면 새로 열지 않고 그 한 번의 결과를 그대로 받는다.
    const joined = signInRunRef.current
    if (joined) {
      logDevRequest({
        url: '/api/pi/auth',
        source: 'pi-auth.signIn.join-inflight',
        method: 'POST',
        inFlight: true,
      })
      return joined
    }

    const attempt = (async (): Promise<PiSignInResult> => {
      const token = signInTokenRef.current + 1
      signInTokenRef.current = token
      signInInFlightRef.current = true
      setStatus('loading')
      setError(null)

      try {
        // 인증은 `햄찌팡!`처럼 이 제스처 안에서 **단독 1회**만 연다(`authenticateWithPi`가
        // 이미 열린 시도가 있으면 그 한 번에 합류한다). 실제로 `Pi.init`·`Pi.authenticate`
        // 는 이 클릭 구간 안에서 동기로 이어진다 — /pi-test 와 같은 순서다.
        const auth = await withClientTimeout(
          authenticateWithPi(),
          SIGN_IN_STEP_MS
        )
        if (signInTokenRef.current !== token) {
          return { ok: false, error: null, auth: null }
        }
        if (!auth.accessToken?.trim()) {
          throw new Error('Pi access token missing')
        }
        rememberPiConsent(auth)
        const verified = await verifyAccessTokenOnServer(auth.accessToken)
        if (signInTokenRef.current !== token) {
          return { ok: false, error: null, auth: null }
        }
        applyPiUser(verified)
        setStatus('authenticated')
        void flushIncompletePayments()
        // Ensure cookie/header session is usable before link-pi (Pi WebView needs token in storage)
        const { linkPiToAppNickname, readStoredAppNickname } = await import(
          '@/lib/link-pi-client'
        )
        const nick = readStoredAppNickname()
        if (nick) {
          // Await so Authorization header from sessionToken is already stored
          await linkPiToAppNickname(nick)
        }
        // 이 인증 결과를 결제가 그대로 재사용한다(아래 `PiSignInResult.auth`).
        return { ok: true, error: null, auth }
      } catch (err) {
        // 응답 없이 끝난 시도가 다음 로그인·결제를 막지 않게 슬롯을 비운다.
        abandonPiAuth()
        const raw = err instanceof Error ? err.message : ''
        const message =
          raw === 'Request timed out'
            ? `Pi 인증 응답이 없습니다 (${SIGN_IN_STEP_MS / 1000}초) — Pi Browser에서 다시 시도해 주세요.`
            : raw || 'Pi authentication failed'
        if (signInTokenRef.current !== token) {
          return { ok: false, error: null, auth: null }
        }
        setError(message)
        applyPiUser(null)
        setStatus('unauthenticated')
        memorySessionCache = { user: null, checkedAt: Date.now() }
        return { ok: false, error: message, auth: null }
      } finally {
        if (signInTokenRef.current === token) {
          signInInFlightRef.current = false
        }
      }
    })()

    signInRunRef.current = attempt
    void attempt.finally(() => {
      if (signInRunRef.current === attempt) signInRunRef.current = null
    })
    return attempt
  }, [applyPiUser])

  const signIn = useCallback(async (): Promise<PiSignInResult> => runSignIn(), [runSignIn])

  const signOut = useCallback(async () => {
    // Invalidate anything still waiting for the Pi bridge before signing out.
    signInTokenRef.current += 1
    signInInFlightRef.current = false
    setStatus('loading')
    setError(null)
    try {
      logDevRequest({
        url: '/api/pi/auth',
        source: 'pi-auth.signOut',
        method: 'DELETE',
      })
      // A hung request must not leave the button disabled forever.
      await withClientTimeout(
        devFetch('/api/pi/auth', { method: 'DELETE', credentials: 'include' }),
        5_000
      )
    } catch {
      /* the local session is cleared below */
    } finally {
      const { clearUserScopedCaches } = await import('@/lib/supabase-request-cache')
      const { clearAuthorMetaCache } = await import('@/lib/supabase-profile-level-titles')
      const { clearPiSessionToken } = await import('@/lib/pi-session-client')
      clearPiSessionToken()
      clearPiConsentCache()
      clearUserScopedCaches()
      clearAuthorMetaCache()
      clearSessionCache()
      applyPiUser(null)
      setStatus('unauthenticated')
    }
  }, [applyPiUser])

  useEffect(() => {
    if (bootRanRef.current) return
    bootRanRef.current = true

    let cancelled = false

    /**
     * 부팅은 **세션 복원(`fetchSession`)만** 한다. `Pi.authenticate`는 부팅에서
     * 절대 부르지 않는다 — `햄찌팡!`과 같은 방식이다(`repos/Hamjjipang/lib/pi-sdk.ts`는
     * 결제 버튼을 눌렀을 때만 `Pi.init` + `Pi.authenticate`를 1회 부른다).
     *
     * 2026-12-16 실측(사용자 폰, 8위 앱·www.destiny-tarot.kr 직접 접속 둘 다):
     * 서버 세션이 이미 있는 상태에서 부팅이 `ensurePiPaymentsConsent()`로(또는 세션이
     * 없을 때 `runSignIn({ auto: true })`로) 페이지 열리자마자 `Pi.authenticate`를
     * 날렸고, Pi Browser 브릿지가 그 요청에 응답하지 않으면 이후 결제 버튼을 눌러도
     * 인증 창이 다시 뜨지 않고 15초 뒤 `PI_AUTH_FAILED · Pi sign-in timed out`로 끝났다.
     * `Pi.authenticate`는 사용자가 누른 제스처 안에서만 깨끗하게 시작되어야 한다.
     * (필요한 `payments` 스코프 동의는 결제할 때 `payWithPi` → `ensurePiPaymentsConsent`가
     *  얻는다. 수동 `π 로그인`은 `rememberPiConsent`로 그 결과를 기억해 둔다.)
     */
    const bootTimeout = window.setTimeout(() => {
      if (cancelled || piUserRef.current) return
      logDevRequest({
        url: '/api/pi/auth',
        source: 'pi-auth.boot-timeout',
        method: 'GET',
        inFlight: true,
      })
      setStatus((prev) =>
        prev === 'loading' || prev === 'idle' ? 'unauthenticated' : prev
      )
    }, BOOT_SESSION_TIMEOUT_MS)

    ;(async () => {
      setStatus('loading')
      // Pi Browser 안에서는 SDK 스크립트만 미리 받아 둔다(인증 아님) — 결제·로그인
      // 버튼을 누른 순간 스크립트 로딩까지 기다리지 않게 한다. 일반 브라우저에는
      // 받지 않는다(`window.Pi`가 생기면 `isPiBrowserEnvironment()`가 참이 되어
      // 웹 방문자에게 Pi 결제 UI가 열려 버린다).
      if (isPiBrowserEnvironment()) {
        void loadPiSdk().catch(() => {
          /* 버튼을 누를 때 다시 시도한다 */
        })
      }
      try {
        const existing = await fetchSession()
        if (cancelled) return

        if (existing) {
          applyPiUser(existing)
          setStatus('authenticated')
          void flushIncompletePayments()
          const { linkPiToAppNickname, readStoredAppNickname } = await import(
            '@/lib/link-pi-client'
          )
          const nick = readStoredAppNickname()
          if (nick) {
            await linkPiToAppNickname(nick)
          }
          return
        }

        // 세션이 없으면 `π 로그인`·`결제하기`를 누를 때까지 기다린다.
        setStatus('unauthenticated')
      } catch {
        if (!cancelled) {
          setStatus('unauthenticated')
        }
      } finally {
        window.clearTimeout(bootTimeout)
      }
    })()

    return () => {
      cancelled = true
      window.clearTimeout(bootTimeout)
    }
  }, [applyPiUser])

  return (
    <PiAuthContext.Provider value={{ piUser, status, error, signIn, signOut }}>
      {children}
    </PiAuthContext.Provider>
  )
}

export function usePiAuth(): PiAuthContextValue {
  const ctx = useContext(PiAuthContext)
  if (!ctx) {
    throw new Error('usePiAuth must be used within PiAuthProvider')
  }
  return ctx
}
