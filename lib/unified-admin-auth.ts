import type { NextRequest } from 'next/server'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { MASTER_GRANT_KEY_SHA256 } from '@/lib/master-grant-key'

/**
 * APPWORKS 통합 현황(/admin/all) 인증 — 서버 전용.
 *
 *  · 비밀번호 = 기존 Play 판 /admin 과 같은 마스터 시크릿
 *      (vault 의 DESTINY_TAROT_MASTER_SECRET, Vercel 환경변수 ADMIN_MASTER_SECRET /
 *       DESTINY_TAROT_MASTER_SECRET 이 있으면 그 값의 SHA-256 지문과, 없으면
 *       lib/master-grant-key.ts 의 지문과 timing-safe 비교).
 *  · 로그인 성공 시 HMAC 서명된 HttpOnly; Secure; SameSite=Lax 쿠키
 *      `dt_unified_admin`(7일) 발급 — Play 판 쿠키(`dt_play_admin`)와는 따로다.
 *  · /api/admin/all/* 는 이 쿠키 또는 `x-master-secret` 헤더(같은 지문 비교)일 때만 통과.
 *  · 닉네임·요청 본문의 문자열은 절대 권한 근거로 쓰지 않는다.
 */

export const UNIFIED_ADMIN_COOKIE = 'dt_unified_admin'
export const UNIFIED_ADMIN_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 // 7일(초)
export const UNIFIED_ADMIN_ROLE = 'unified-admin' as const

type SessionPayload = { role: typeof UNIFIED_ADMIN_ROLE; iat: number; exp: number }

function envSecret(): string {
  return (process.env.ADMIN_MASTER_SECRET ?? process.env.DESTINY_TAROT_MASTER_SECRET ?? '').trim()
}

function sha256Hex(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

/** 기대 지문 — env 시크릿이 있으면 그 해시, 없으면 저장소 지문(마스터 지급 API 와 같은 기준). */
function expectedFingerprint(): string {
  const raw = envSecret()
  if (raw.length > 0) return sha256Hex(raw)
  return MASTER_GRANT_KEY_SHA256.toLowerCase()
}

/** 제시된 비밀번호가 마스터 시크릿인지 — SHA-256 지문을 timing-safe 비교. */
export function verifyUnifiedAdminPassword(presented: string | null | undefined): boolean {
  const value = (presented ?? '').trim()
  if (!value || value.length > 512) return false
  const a = Buffer.from(sha256Hex(value), 'utf8')
  const b = Buffer.from(expectedFingerprint(), 'utf8')
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

/** 쿠키 서명 키 — 서버에만 있는 값(env 시크릿 또는 저장소 지문)에서 파생. */
function cookieSigningKey(): string {
  const raw = envSecret()
  const base = raw.length > 0 ? raw : MASTER_GRANT_KEY_SHA256
  return createHmac('sha256', base).update('dt-unified-admin-cookie-v1').digest('hex')
}

function toB64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

function fromB64url(input: string): Buffer {
  return Buffer.from(input.replace(/-/g, '+').replace(/_/g, '/'), 'base64')
}

/** 로그인 성공 시 쿠키에 넣을 HMAC 서명 세션 값. */
export function createUnifiedAdminCookieValue(nowMs: number = Date.now()): string {
  const iat = Math.floor(nowMs / 1000)
  const exp = iat + UNIFIED_ADMIN_COOKIE_MAX_AGE
  const payload: SessionPayload = { role: UNIFIED_ADMIN_ROLE, iat, exp }
  const body = toB64url(JSON.stringify(payload))
  const sig = toB64url(createHmac('sha256', cookieSigningKey()).update(body).digest())
  return `${body}.${sig}`
}

/** 쿠키 값 검증 — 서명·역할·만료(7일) 확인. 실패 시 null. */
export function verifyUnifiedAdminCookieValue(raw: string | undefined | null): SessionPayload | null {
  if (!raw) return null
  const dot = raw.lastIndexOf('.')
  if (dot <= 0) return null
  const body = raw.slice(0, dot)
  const sig = raw.slice(dot + 1)
  if (!body || !sig) return null

  const expected = createHmac('sha256', cookieSigningKey()).update(body).digest()
  let given: Buffer
  try {
    given = fromB64url(sig)
  } catch {
    return null
  }
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null

  try {
    const parsed = JSON.parse(fromB64url(body).toString('utf8')) as Partial<SessionPayload>
    if (parsed.role !== UNIFIED_ADMIN_ROLE) return null
    if (typeof parsed.exp !== 'number' || parsed.exp * 1000 <= Date.now()) return null
    return { role: UNIFIED_ADMIN_ROLE, iat: Number(parsed.iat) || 0, exp: parsed.exp }
  } catch {
    return null
  }
}

function headerSecret(request: NextRequest): string | null {
  const header = request.headers.get('x-master-secret')?.trim()
  if (header) return header
  const auth = request.headers.get('authorization')?.trim() ?? ''
  const bearer = /^bearer\s+(.+)$/i.exec(auth)
  return bearer?.[1]?.trim() ?? null
}

/** /api/admin/all/* 인증 게이트 — 쿠키(서명 세션) 또는 x-master-secret 헤더. */
export function isUnifiedAdminAuthorized(request: NextRequest): boolean {
  if (verifyUnifiedAdminCookieValue(request.cookies.get(UNIFIED_ADMIN_COOKIE)?.value)) return true
  const secret = headerSecret(request)
  if (secret && verifyUnifiedAdminPassword(secret)) return true
  return false
}
