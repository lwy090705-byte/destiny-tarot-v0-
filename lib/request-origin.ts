import type { NextRequest } from 'next/server'

/**
 * Origin / CSRF guard for state-changing routes (P0-7).
 *
 * Sessions are carried in a `SameSite=None` cookie (required by Pi Browser
 * WebViews), so a page on another origin could otherwise make the browser
 * send that cookie together with a cross-site POST. Every mutating route must
 * therefore prove the request came from our own origin.
 *
 * Rules:
 * 1. The request's own host must be a deployment host we serve.
 * 2. When `Origin` (or `Referer`) is present, it must match that host exactly.
 * 3. Without either header, the request is only accepted when the Pi session
 *    travels in a header (`Authorization` / `X-Pi-Session`), because a
 *    cross-site form or navigation cannot set those headers.
 */

export type OriginGuardResult =
  | { ok: true }
  | { ok: false; status: 403; error: string; reason: string }

const TRUSTED_HOSTS = new Set([
  'destiny-tarot.kr',
  'www.destiny-tarot.kr',
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '[::1]',
])

/** Shared hosting suffix (the Vercel deployment itself). */
const TRUSTED_HOST_SUFFIXES = ['.vercel.app']

/** "destiny-tarot.kr, proxy.internal" → "destiny-tarot.kr" */
function normalizeHost(value: string | null | undefined): string {
  const first = (value ?? '').split(',')[0]?.trim().toLowerCase() ?? ''
  if (!first) return ''
  try {
    const url = new URL(first.includes('://') ? first : `https://${first}`)
    return url.hostname.toLowerCase()
  } catch {
    return ''
  }
}

function isTrustedHost(host: string): boolean {
  if (!host) return false
  if (TRUSTED_HOSTS.has(host)) return true
  return TRUSTED_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))
}

/**
 * `destiny-tarot.kr` and `www.destiny-tarot.kr` are one site: the apex answers
 * with a 307 to www, and a page loaded on the apex therefore posts its
 * `Origin: https://destiny-tarot.kr` to the www host. Both are ours, so that
 * hop must not be read as a cross-origin mutation.
 */
function sameSiteHost(a: string, b: string): boolean {
  const stripWww = (host: string) => host.replace(/^www\./, '')
  return Boolean(a) && Boolean(b) && stripWww(a) === stripWww(b)
}

export function assertTrustedMutationRequest(
  request: NextRequest
): OriginGuardResult {
  const forwardedHost = normalizeHost(request.headers.get('x-forwarded-host'))
  const directHost = normalizeHost(request.headers.get('host'))
  const requestHosts = [forwardedHost, directHost].filter(
    (host, index, all) => Boolean(host) && all.indexOf(host) === index
  )

  const trustedHost = requestHosts.find(isTrustedHost)
  if (!trustedHost) {
    console.warn('[csrf] rejected untrusted request host', {
      hosts: requestHosts,
    })
    return {
      ok: false,
      status: 403,
      error: 'Request host is not allowed',
      reason: 'untrusted_host',
    }
  }

  const origin = request.headers.get('origin')
  const referer = request.headers.get('referer')
  const sourceHost = normalizeHost(origin) || normalizeHost(referer)

  if (sourceHost) {
    const matchesRequestHost =
      sourceHost === trustedHost ||
      requestHosts.includes(sourceHost) ||
      sameSiteHost(sourceHost, trustedHost)
    if (!matchesRequestHost || !isTrustedHost(sourceHost)) {
      console.warn('[csrf] blocked cross-origin mutation', {
        requestHosts,
        sourceHost,
      })
      return {
        ok: false,
        status: 403,
        error: 'Cross-origin request blocked',
        reason: 'cross_origin',
      }
    }
    return { ok: true }
  }

  const headerSession = Boolean(
    request.headers.get('authorization')?.trim() ||
      request.headers.get('x-pi-session')?.trim()
  )
  if (headerSession) return { ok: true }

  console.warn('[csrf] blocked mutation without Origin/Referer', {
    requestHosts,
  })
  return {
    ok: false,
    status: 403,
    error: 'Missing Origin header',
    reason: 'missing_origin',
  }
}
