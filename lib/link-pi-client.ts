/**
 * Client helper: bind a verified Pi session uid to an app nickname via the server.
 * POST /api/profile/link-pi → binds profiles.pi_uid (server-side ownership rules).
 * Never sends a nickname as authorization; only the signed Pi session travels.
 */
import { piAuthFetch } from '@/lib/pi-session-client'

export type LinkPiResult = {
  ok: boolean
  status: number
  pi_uid?: string
  nickname?: string
  error?: string
  code?: string
}

/** Dedupe concurrent / repeat binds for the same nickname in one tab. */
let lastSuccessKey = ''
let lastSuccessNickname = ''
let lastSuccessAt = 0
let inFlightKey = ''
let inFlight: Promise<LinkPiResult> | null = null

export async function linkPiToAppNickname(nickname: string): Promise<LinkPiResult> {
  const nick = nickname.trim()
  if (!nick) {
    return { ok: false, status: 400, error: 'nickname required' }
  }

  const now = Date.now()
  const key = nick.toLowerCase()
  if (inFlight && inFlightKey === key) {
    return inFlight
  }
  // Skip identical success path spam within 8s (auth boot + nickname hydrate).
  // The nickname handed back is the one the server resolved, not the one the
  // browser asked for (a uid can be linked to a different profile).
  if (lastSuccessKey === key && now - lastSuccessAt < 8000) {
    return { ok: true, status: 200, nickname: lastSuccessNickname || nick }
  }

  inFlightKey = key
  inFlight = (async (): Promise<LinkPiResult> => {
    try {
      const res = await piAuthFetch('/api/profile/link-pi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: nick, createIfMissing: true }),
      })
      let payload: {
        ok?: boolean
        pi_uid?: string
        nickname?: string
        error?: string
        code?: string
        detail?: string
      } = {}
      try {
        payload = (await res.json()) as typeof payload
      } catch {
        /* ignore */
      }

      if (!res.ok) {
        console.warn(
          '[link-pi] failed — profiles.pi_uid NOT saved',
          res.status,
          payload.code ?? payload.error,
          payload.detail ?? ''
        )
        return {
          ok: false,
          status: res.status,
          error: payload.error ?? 'Link failed',
          code: payload.code,
        }
      }

      lastSuccessKey = key
      lastSuccessNickname = payload.nickname ?? nick
      lastSuccessAt = Date.now()
      console.log('[link-pi] success — profiles.pi_uid saved', {
        nickname: payload.nickname ?? nick,
        requested: nick,
        pi_uid: payload.pi_uid ? `${String(payload.pi_uid).slice(0, 6)}…` : null,
      })
      return {
        ok: true,
        status: 200,
        pi_uid: payload.pi_uid,
        nickname: payload.nickname ?? nick,
      }
    } catch (err) {
      console.warn('[link-pi] network error', err)
      return { ok: false, status: 0, error: 'Network error' }
    } finally {
      if (inFlightKey === key) {
        inFlight = null
        inFlightKey = ''
      }
    }
  })()

  return inFlight
}

/** GET /api/profile/link-pi with Pi session (cookie or Authorization header). */
export async function fetchLinkPiStatus(): Promise<{
  authenticated: boolean
  pi_uid: string | null
  pi_username: string | null
  linked_nickname: string | null
  raw?: unknown
}> {
  try {
    const res = await piAuthFetch('/api/profile/link-pi', {
      method: 'GET',
      cache: 'no-store',
    })
    const data = (await res.json()) as {
      authenticated?: boolean
      pi_uid?: string | null
      pi_username?: string | null
      linked_nickname?: string | null
    }
    return {
      authenticated: data.authenticated === true,
      pi_uid: data.pi_uid ?? null,
      pi_username: data.pi_username ?? null,
      linked_nickname: data.linked_nickname ?? null,
      raw: data,
    }
  } catch {
    return {
      authenticated: false,
      pi_uid: null,
      pi_username: null,
      linked_nickname: null,
    }
  }
}

/** Read app nickname from localStorage (fortune-app-user). */
export function readStoredAppNickname(): string {
  if (typeof window === 'undefined') return ''
  try {
    const raw = localStorage.getItem('fortune-app-user')
    if (!raw) return ''
    const parsed = JSON.parse(raw) as { nickname?: string; name?: string }
    return String(parsed.nickname ?? parsed.name ?? '').trim()
  } catch {
    return ''
  }
}
