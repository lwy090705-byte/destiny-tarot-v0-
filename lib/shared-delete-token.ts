import crypto from 'node:crypto'

/**
 * Author-only delete tokens for content created through /api/shared/*.
 *
 * The Pi app cannot present a Pi session cookie signed by this server, so a
 * post/comment created from the app comes back with an HMAC token bound to
 * (kind, id). Only the creator receives it; deletion requires it. No new table
 * and no migration are needed.
 */
function tokenSecret(): string {
  return (
    process.env.SHARED_DELETE_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  )
}

export function createDeleteToken(kind: 'post' | 'comment', id: string): string {
  const secret = tokenSecret()
  if (!secret) return ''
  return crypto
    .createHmac('sha256', secret)
    .update(`${kind}:${id}`)
    .digest('base64url')
}

export function verifyDeleteToken(
  kind: 'post' | 'comment',
  id: string,
  token: string
): boolean {
  const expected = createDeleteToken(kind, id)
  if (!expected || !token) return false
  const a = Buffer.from(expected)
  const b = Buffer.from(token.trim())
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}
