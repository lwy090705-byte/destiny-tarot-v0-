import { NextResponse } from 'next/server'

/**
 * CORS helpers for the shared (read/write) API used by the Pi App Studio build
 * of 『운명 과 타로』 (destinytarot7161.pinet.com).
 *
 * The Pi app runs on a different origin (pinet.com / app studio host), so every
 * /api/shared/* response must carry Access-Control-Allow-Origin and every route
 * must answer OPTIONS pre-flight. Nothing here changes existing page behaviour.
 */
export const SHARED_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Master-Secret, Authorization',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store',
  Vary: 'Origin',
}

export function sharedJson(
  body: unknown,
  init?: { status?: number; headers?: Record<string, string> }
): NextResponse {
  return NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: { ...SHARED_CORS_HEADERS, ...(init?.headers ?? {}) },
  })
}

export function sharedError(
  status: number,
  error: string,
  code?: string
): NextResponse {
  return sharedJson(code ? { error, code } : { error }, { status })
}

export function sharedPreflight(): NextResponse {
  return new NextResponse(null, { status: 204, headers: SHARED_CORS_HEADERS })
}

/** Best-effort per-instance throttle (Vercel serverless instances are short-lived). */
const buckets = new Map<string, { count: number; resetAt: number }>()

export function allowRequest(
  key: string,
  limit: number,
  windowMs: number
): boolean {
  const now = Date.now()
  const current = buckets.get(key)
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) {
        if (v.resetAt <= now) buckets.delete(k)
      }
    }
    return true
  }
  if (current.count >= limit) return false
  current.count += 1
  return true
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for') ?? ''
  const first = forwarded.split(',')[0]?.trim()
  return first || request.headers.get('x-real-ip') || 'unknown'
}
