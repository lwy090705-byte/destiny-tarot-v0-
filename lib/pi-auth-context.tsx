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
  const autoSignInAttemptsRef = useRef(0)

  const signIn = useCallback(async () => {
    if (signInInFlightRef.current) {
      logDevRequest({
        url: '/api/pi/auth',
        source: 'pi-auth.signIn.blocked-inflight',
        method: 'POST',
        inFlight: true,
      })
      return
    }

    signInInFlightRef.current = true
    setStatus('loading')
    setError(null)

    try {
      const auth = await authenticateWithPi()
      if (!auth.accessToken?.trim()) {
        throw new Error('Pi access token missing')
      }
      rememberPiConsent(auth)
      const verified = await verifyAccessTokenOnServer(auth.accessToken)
      setPiUser(verified)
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
      const message =
        err instanceof Error ? err.message : 'Pi authentication failed'
      setError(message)
      setPiUser(null)
      setStatus('unauthenticated')
      memorySessionCache = { user: null, checkedAt: Date.now() }
    } finally {
      signInInFlightRef.current = false
    }
  }, [])

  const signOut = useCallback(async () => {
    setStatus('loading')
    setError(null)
    try {
      logDevRequest({
        url: '/api/pi/auth',
        source: 'pi-auth.signOut',
        method: 'DELETE',
      })
      await devFetch('/api/pi/auth', { method: 'DELETE', credentials: 'include' })
    } finally {
      const { clearUserScopedCaches } = await import('@/lib/supabase-request-cache')
      const { clearAuthorMetaCache } = await import('@/lib/supabase-profile-level-titles')
      const { clearPiSessionToken } = await import('@/lib/pi-session-client')
      clearPiSessionToken()
      clearPiConsentCache()
      clearUserScopedCaches()
      clearAuthorMetaCache()
      clearSessionCache()
      setPiUser(null)
      setStatus('unauthenticated')
    }
  }, [])

  useEffect(() => {
    if (bootRanRef.current) return
    bootRanRef.current = true

    let cancelled = false

    ;(async () => {
      setStatus('loading')
      try {
        const existing = await fetchSession()
        if (cancelled) return

        if (existing) {
          setPiUser(existing)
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
        await signIn()
      } catch {
        if (!cancelled) {
          setStatus('unauthenticated')
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [signIn])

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
