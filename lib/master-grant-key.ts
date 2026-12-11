/**
 * Master point-grant key — P0 security fix for POST /api/shared/master/grant.
 *
 * The Pi App Studio build runs on destinytarot7161.pinet.com, where it cannot
 * hold a server-verified Pi session on www.destiny-tarot.kr. The master
 * therefore authorizes a grant with a shared key sent as
 * `x-master-secret: <key>` (or `Authorization: Bearer <key>`).
 *
 * Where the key comes from, in order:
 *   1. `ADMIN_MASTER_SECRET` (or `DESTINY_TAROT_MASTER_SECRET`) server env —
 *      preferred, because it can be rotated without touching code.
 *   2. The SHA-256 fingerprint below, used when no env var is set. Only the
 *      fingerprint lives in the repo; the key itself is kept in the user's
 *      vault as DESTINY_TAROT_MASTER_SECRET and never in source.
 *
 * Rotating the key:
 *   - generate a new random key, store it in the vault as
 *     DESTINY_TAROT_MASTER_SECRET (or set ADMIN_MASTER_SECRET on Vercel),
 *   - when using the fingerprint, replace MASTER_GRANT_KEY_SHA256 with the
 *     SHA-256 of the new key.
 */
export const MASTER_GRANT_KEY_SHA256 =
  '58449b240f5a3e6c5f7017215f13dcb75f124dce7d85d879d69369ceb8ad7720'
