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
  authenticateWithPi,
  clearPiConsentCache,
  ensurePiPaymentsConsent,
  rememberPiConsent,
} from '@/lib/pi-client'
import { isPiBrowserEnvironment } from '@/lib/pi-browser'
import { createDevLoggedFetch, logDevRequest } from '@/lib/dev-request-log'
import { IS_PLAYSTORE } from '@/lib/platform'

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

type PiAuthContextValue = {
  piUser: PiAuthUser | null
  status: PiAuthStatus
  error: string | null
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

const PiAuthContext = createContext<PiAuthContextValue | undefined>(undefined)

const SESSION_TTL_MS = 5 * 60 * 1000
const MAX_AUTO_SIGNIN_ATTEMPTS = 1
/**
 * How long the boot (session check + automatic Pi sign-in) may keep the app in
 * `loading`. The Pi Browser bridge sometimes never answers `Pi.authenticate`,
 * and the old code waited forever — that is what left the header button
 * disabled on `π 로그인 중…`. After this long the button becomes clickable so
 * the user can retry by hand.
 */
const BOOT_AUTH_TIMEOUT_MS = 5_000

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
  // Play 스토어 빌드에는 Pi 계정이 없다 — 처음부터 '로그인 안 됨'으로 둔다.
  const [status, setStatus] = useState<PiAuthStatus>(
    IS_PLAYSTORE ? 'unauthenticated' : 'idle'
  )
  const [error, setError] = useState<string | null>(null)
  const bootRanRef = useRef(false)
  const signInInFlightRef = useRef(false)
  const autoSignInAttemptsRef = useRef(0)
  const piUserRef = useRef<PiAuthUser | null>(null)
  /** Identifies the newest sign-in attempt; older results are ignored. */
  const signInTokenRef = useRef(0)
  /** The running attempt, so the boot timeout only unlocks the auto attempt. */
  const attemptKindRef = useRef<'none' | 'auto' | 'manual'>('none')
  /** Set when the boot attempt outlived BOOT_AUTH_TIMEOUT_MS: next click retries fresh. */
  const staleAttemptRef = useRef(false)

  const applyPiUser = useCallback((user: PiAuthUser | null) => {
    piUserRef.current = user
    setPiUser(user)
  }, [])

  const runSignIn = useCallback(
    async (options?: { auto?: boolean }) => {
      // Play 스토어 빌드: Pi SDK를 부르지 않는다(스크립트 로드·인증 요청 모두 없음).
      if (IS_PLAYSTORE) {
        applyPiUser(null)
        setStatus('unauthenticated')
        return
      }
      const stale = staleAttemptRef.current
      if (signInInFlightRef.current && !stale) {
        logDevRequest({
          url: '/api/pi/auth',
          source: 'pi-auth.signIn.blocked-inflight',
          method: 'POST',
          inFlight: true,
        })
        return
      }

      const token = signInTokenRef.current + 1
      signInTokenRef.current = token
      signInInFlightRef.current = true
      attemptKindRef.current = options?.auto ? 'auto' : 'manual'
      staleAttemptRef.current = false
      setStatus('loading')
      setError(null)

      try {
        // A stale boot attempt is given up on: start a new one so the tap works.
        // `escape` — 사용자가 직접 누른 로그인만 iframe 밖(최상위)으로 나간다. 부팅 자동 로그인은 그대로 둔다.
        const auth = await authenticateWithPi({ fresh: stale, escape: !options?.auto })
        if (signInTokenRef.current !== token) return
        if (!auth.accessToken?.trim()) {
          throw new Error('Pi access token missing')
        }
        rememberPiConsent(auth)
        const verified = await verifyAccessTokenOnServer(auth.accessToken)
        if (signInTokenRef.current !== token) return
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
      } catch (err) {
        if (signInTokenRef.current !== token) return
        const message =
          err instanceof Error ? err.message : 'Pi authentication failed'
        setError(message)
        applyPiUser(null)
        setStatus('unauthenticated')
        memorySessionCache = { user: null, checkedAt: Date.now() }
      } finally {
        if (signInTokenRef.current === token) {
          signInInFlightRef.current = false
          attemptKindRef.current = 'none'
        }
      }
    },
    [applyPiUser]
  )

  const signIn = useCallback(async () => {
    await runSignIn({ auto: false })
  }, [runSignIn])

  const signOut = useCallback(async () => {
    // Invalidate anything still waiting for the Pi bridge before signing out.
    signInTokenRef.current += 1
    signInInFlightRef.current = false
    attemptKindRef.current = 'none'
    staleAttemptRef.current = false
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

    // Play 스토어 빌드: 부팅 때 /api/pi/auth 조회도, 자동 Pi 로그인도 하지 않는다.
    if (IS_PLAYSTORE) {
      setStatus('unauthenticated')
      return
    }

    let cancelled = false

    // While this is on, the header button shows "로그인 중…". It is cleared
    // BOOT_AUTH_TIMEOUT_MS later no matter what the Pi bridge does.
    const bootTimeout = window.setTimeout(() => {
      if (cancelled || piUserRef.current) return
      // A retry the user started by hand waits for as long as it needs.
      if (attemptKindRef.current === 'manual') return
      if (attemptKindRef.current === 'auto') staleAttemptRef.current = true
      logDevRequest({
        url: '/api/pi/auth',
        source: 'pi-auth.boot-timeout',
        method: 'GET',
        inFlight: attemptKindRef.current === 'auto',
      })
      setStatus((prev) =>
        prev === 'loading' || prev === 'idle' ? 'unauthenticated' : prev
      )
    }, BOOT_AUTH_TIMEOUT_MS)

    ;(async () => {
      setStatus('loading')
      try {
        const existing = await fetchSession()
        if (cancelled) return

        if (existing) {
          applyPiUser(existing)
          setStatus('authenticated')
          void flushIncompletePayments()
          // The Pi SDK keeps its consent (`payments` scope) per document, and it
          // is what `Pi.createPayment` checks. An existing server session used
          // to skip `Pi.authenticate` completely, so the app opened without the
          // Pi sign-in sheet and any later checkout threw
          // 'Cannot create a payment without "payments" scope'.
          if (isPiBrowserEnvironment()) {
            void ensurePiPaymentsConsent().then((consent) => {
              if (!consent.ok && consent.error) {
                logDevRequest({
                  url: '/api/pi/auth',
                  source: 'pi-auth.sdk-consent-failed',
                  method: 'POST',
                })
                console.warn('[pi-auth] SDK consent not granted:', consent.error)
              }
            })
          }
          const { linkPiToAppNickname, readStoredAppNickname } = await import(
            '@/lib/link-pi-client'
          )
          const nick = readStoredAppNickname()
          if (nick) {
            await linkPiToAppNickname(nick)
          }
          return
        }

        // No cookie session: only auto-auth inside Pi Browser (manual button elsewhere)
        if (!isPiBrowserEnvironment()) {
          logDevRequest({
            url: '/api/pi/auth',
            source: 'pi-auth.skip-auto-signin-non-pi-browser',
            method: 'GET',
          })
          setStatus('unauthenticated')
          return
        }

        if (autoSignInAttemptsRef.current >= MAX_AUTO_SIGNIN_ATTEMPTS) {
          setStatus('unauthenticated')
          return
        }

        autoSignInAttemptsRef.current += 1
        logDevRequest({
          url: '/api/pi/auth',
          source: 'pi-auth.auto-signin',
          method: 'POST',
          attempt: autoSignInAttemptsRef.current,
        })
        await runSignIn({ auto: true })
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
  }, [applyPiUser, runSignIn])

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
