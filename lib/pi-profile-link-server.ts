/**
 * Server-only: resolve which app profile a verified Pi session may act as.
 *
 * Why this module exists (2026-12-11, PROFILE_LINK_CONFLICT):
 *  - Pi issues a **different uid per app / network**, so the same person can
 *    arrive with a brand-new uid while their nickname is already bound to the
 *    uid they had on another network (Testnet → Mainnet, App Studio app → site).
 *    The old `/api/profile/link-pi` answered `409 NICKNAME_ALREADY_LINKED` and
 *    the checkout was blocked before the wallet even opened.
 *  - A nickname string is not proof of ownership, so it is never used to take a
 *    profile away from another Pi account. Instead the resolution follows this
 *    order and always ends with a profile the *verified* session can use:
 *
 *      1. a profile already linked to this uid            → use it
 *      2. a profile recorded for this Pi **username**     → adopt (re-link uid)
 *      3. the requested nickname, unclaimed               → claim it
 *      4. the requested nickname owned by another uid     → move it only when
 *         it is provably the same person (same recorded pi_username), or when
 *         it is the same name as the verified Pi username **and** the profile
 *         has no activity, or when an approved operator recovers the operator
 *         profile. Otherwise it is left untouched.
 *      5. the verified Pi username itself                → use/claim it
 *      6. otherwise create a fresh profile for this uid   → use it
 *
 * Only steps 3, 5 and 6 write to profiles; every write is guarded by the
 * conditions above, and `pi_uid` stays unique (see supabase/migrate_pi_profile.sql).
 *
 * `profiles.pi_username` (supabase/profiles_pi_username.sql) makes step 2/4
 * exact. The column is optional: when it is absent the module detects that once
 * and falls back to the nickname-based rules above, so payments still work.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { createSupabaseAdmin } from '@/lib/supabase-admin'
import {
  isMasterNickname,
  MASTER_LEVEL_TITLE,
  MASTER_ROLE,
} from '@/lib/master-role'

export type LinkedProfile = {
  nickname: string
  pi_uid: string | null
  pi_username: string | null
  role: string | null
  is_master: boolean
  total_points: number
}

export type LinkSource =
  | 'pi_uid'
  | 'pi_username'
  | 'nickname_unlinked'
  | 'nickname_moved'
  | 'nickname_same_user'
  | 'username_claim'
  | 'created'

export type ResolveLinkInput = {
  uid: string
  /** Pi username verified by the server (`/v2/me`), stable across networks. */
  username: string
  /** App nickname the client still holds (localStorage). May be empty. */
  requestedNickname?: string
  /** Create a profile when nothing usable exists (checkout always does). */
  createIfMissing?: boolean
  /** uid is listed in MASTER_PI_UIDS / OPERATOR_PI_UIDS (server env). */
  uidApprovedAsOperator?: boolean
}

export type ResolveLinkResult =
  | {
      ok: true
      profile: LinkedProfile
      source: LinkSource
      requestedNickname: string
      requestedNicknameIgnored: boolean
    }
  | { ok: false; status: number; code: string; error: string }

const BASE_COLUMNS = 'nickname, pi_uid, role, is_master, total_points'
const MAX_NICKNAME_LENGTH = 40

/** null = not probed yet. The column is optional (see module doc). */
let piUsernameColumn: boolean | null = null

/** Does `profiles.pi_username` exist? Probed once per server process. */
export async function supportsPiUsernameColumn(
  admin: SupabaseClient
): Promise<boolean> {
  if (piUsernameColumn !== null) return piUsernameColumn
  const { error } = await admin.from('profiles').select('pi_username').limit(1)
  if (!error) {
    piUsernameColumn = true
  } else {
    const code = (error as { code?: string }).code
    const message = error.message ?? ''
    if (code === '42703' || /column .*pi_username.* does not exist/i.test(message)) {
      piUsernameColumn = false
    } else {
      // Any other failure: treat the column as unavailable rather than risk a
      // broken select on every request.
      console.warn('[pi-link] pi_username probe failed', code, message)
      piUsernameColumn = false
    }
  }
  return piUsernameColumn
}

/** Test hook — forget the probe result (never used in production paths). */
export function resetPiUsernameColumnProbe(): void {
  piUsernameColumn = null
}

function escapeIlike(value: string): string {
  return value.replace(/[%_\\]/g, '\\$&')
}

function norm(value: string | null | undefined): string {
  return String(value ?? '').trim().toLowerCase()
}

function toProfile(
  row: Record<string, unknown> | null | undefined
): LinkedProfile | null {
  if (!row) return null
  const nickname = row.nickname != null ? String(row.nickname).trim() : ''
  if (!nickname) return null
  return {
    nickname,
    pi_uid: row.pi_uid != null ? String(row.pi_uid).trim() : null,
    pi_username:
      row.pi_username != null ? String(row.pi_username).trim() || null : null,
    role: row.role != null ? String(row.role) : null,
    is_master: row.is_master === true,
    total_points: Number(row.total_points) || 0,
  }
}

function isOperatorProfile(profile: LinkedProfile): boolean {
  const role = String(profile.role ?? '').toLowerCase().trim()
  return profile.is_master || role === 'master' || role === 'operator'
}

async function columnsFor(admin: SupabaseClient): Promise<string> {
  return (await supportsPiUsernameColumn(admin))
    ? `${BASE_COLUMNS}, pi_username`
    : BASE_COLUMNS
}

async function findProfileByUid(
  admin: SupabaseClient,
  uid: string,
  columns: string
): Promise<LinkedProfile | null> {
  const { data, error } = await admin
    .from('profiles')
    .select(columns)
    .eq('pi_uid', uid)
    .limit(1)
  if (error) {
    throw new Error(`profile lookup by uid failed: ${error.message}`)
  }
  const rows = (data ?? []) as unknown as Record<string, unknown>[]
  return toProfile(rows[0])
}

/** Case-insensitive exact nickname lookup (first row). */
async function findProfileByNickname(
  admin: SupabaseClient,
  nickname: string,
  columns: string
): Promise<LinkedProfile | null> {
  const nick = nickname.trim()
  if (!nick) return null
  const { data, error } = await admin
    .from('profiles')
    .select(columns)
    .ilike('nickname', escapeIlike(nick))
    .limit(1)
  if (error) {
    throw new Error(`profile lookup by nickname failed: ${error.message}`)
  }
  const rows = (data ?? []) as unknown as Record<string, unknown>[]
  return toProfile(rows[0])
}

async function findProfileByPiUsername(
  admin: SupabaseClient,
  username: string,
  columns: string
): Promise<LinkedProfile | null> {
  const name = username.trim()
  if (!name || !(await supportsPiUsernameColumn(admin))) return null
  const { data, error } = await admin
    .from('profiles')
    .select(columns)
    .ilike('pi_username', escapeIlike(name))
    .limit(1)
  if (error) {
    console.warn('[pi-link] profile lookup by pi_username failed', error.message)
    return null
  }
  const rows = (data ?? []) as unknown as Record<string, unknown>[]
  return toProfile(rows[0])
}

/** Point ledger rows for a nickname. null when the check itself failed. */
async function hasPointHistory(
  admin: SupabaseClient,
  nickname: string
): Promise<boolean | null> {
  const { count, error } = await admin
    .from('points')
    .select('id', { count: 'exact', head: true })
    .ilike('nickname', escapeIlike(nickname))
  if (error) {
    console.warn('[pi-link] points check failed', error.message)
    return null
  }
  return (count ?? 0) > 0
}

async function writePiUsername(
  admin: SupabaseClient,
  profile: LinkedProfile,
  username: string,
  uid: string
): Promise<void> {
  const name = username.trim()
  if (!name) return
  if (!(await supportsPiUsernameColumn(admin))) return
  if (profile.pi_username && norm(profile.pi_username) === norm(name)) return
  // Only a profile this uid owns may record its username.
  if (profile.pi_uid !== uid) return
  const { error } = await admin
    .from('profiles')
    .update({ pi_username: name })
    .eq('nickname', profile.nickname)
    .eq('pi_uid', uid)
  if (error) {
    console.warn('[pi-link] pi_username write failed', error.message)
  } else {
    profile.pi_username = name
  }
}

type WriteResult = { ok: true; profile: LinkedProfile } | { ok: false; reason: string }

/** Point a profile at this uid — only when nobody else took it meanwhile. */
async function bindProfileToUid(
  admin: SupabaseClient,
  profile: LinkedProfile,
  uid: string,
  username: string,
  expectedUid: string | null
): Promise<WriteResult> {
  const columns = await columnsFor(admin)
  const payload: Record<string, unknown> = { pi_uid: uid }
  if (await supportsPiUsernameColumn(admin)) {
    payload.pi_username = username.trim() || null
  }

  let query = admin
    .from('profiles')
    .update(payload)
    .eq('nickname', profile.nickname)
  query = expectedUid === null ? query.is('pi_uid', null) : query.eq('pi_uid', expectedUid)

  const { data, error } = await query.select(columns).limit(1)
  if (error) return { ok: false, reason: error.message }
  const rows = (data ?? []) as unknown as Record<string, unknown>[]
  const updated = toProfile(rows[0])
  if (!updated || String(updated.pi_uid ?? '') !== uid) {
    return { ok: false, reason: 'profile was linked elsewhere in the meantime' }
  }
  return { ok: true, profile: updated }
}

function nicknameCandidates(base: string, uid: string): string[] {
  const clean = base
    .replace(/[\u0000-\u001f]/g, '')
    .trim()
    .slice(0, MAX_NICKNAME_LENGTH)
  const safe = clean.length >= 2 ? clean : `Pi-${uid.slice(0, 6)}`
  const out = [safe]
  for (let i = 2; i <= 5; i++) {
    out.push(`${safe.slice(0, MAX_NICKNAME_LENGTH - String(i).length)}${i}`)
  }
  out.push(`${safe.slice(0, MAX_NICKNAME_LENGTH - 7)}-${uid.slice(0, 6)}`)
  return Array.from(new Set(out))
}

async function createProfileForUid(
  admin: SupabaseClient,
  base: string,
  uid: string,
  username: string,
  uidApprovedAsOperator: boolean
): Promise<LinkedProfile | null> {
  const columns = await columnsFor(admin)
  const wantsUsername = await supportsPiUsernameColumn(admin)

  for (const nickname of nicknameCandidates(base, uid)) {
    const payload: Record<string, unknown> = {
      nickname,
      birthdate: null,
      gender: null,
      pi_uid: uid,
    }
    if (wantsUsername) payload.pi_username = username.trim() || null
    if (uidApprovedAsOperator) {
      payload.role = MASTER_ROLE
      payload.is_master = true
      payload.level_title = MASTER_LEVEL_TITLE
      payload.total_points = 0
    }

    const { data, error } = await admin
      .from('profiles')
      .insert(payload)
      .select(columns)
      .maybeSingle()

    if (!error) {
      const created = toProfile(data as Record<string, unknown> | null)
      if (created) return created
    } else if ((error as { code?: string }).code === '23505') {
      // Either the nickname is taken (try the next candidate) or this uid was
      // linked concurrently — in that case adopt what the other call created.
      const existing = await findProfileByUid(admin, uid, columns)
      if (existing) return existing
      continue
    } else {
      console.error('[pi-link] profile create failed', error.message)
      return null
    }
  }
  return null
}

/**
 * Resolve the profile a verified Pi session may use, creating one when needed.
 * Never fails just because a nickname is bound to another Pi account.
 */
export async function resolveProfileForPiSession(
  input: ResolveLinkInput
): Promise<ResolveLinkResult> {
  const uid = input.uid.trim()
  const username = input.username.trim()
  const requestedNickname = (input.requestedNickname ?? '').trim()
  const createIfMissing = input.createIfMissing !== false
  const operator = input.uidApprovedAsOperator === true

  if (!uid) {
    return { ok: false, status: 401, code: 'PI_SESSION_REQUIRED', error: 'Pi session required' }
  }

  let admin: SupabaseClient
  try {
    admin = createSupabaseAdmin()
  } catch (error) {
    return {
      ok: false,
      status: 503,
      code: 'SERVICE_ROLE_MISSING',
      error: error instanceof Error ? error.message : 'Supabase admin unavailable',
    }
  }

  const columns = await columnsFor(admin)

  try {
    // 1) The uid already owns a profile — that profile wins over any local name.
    const byUid = await findProfileByUid(admin, uid, columns)
    if (byUid) {
      await writePiUsername(admin, byUid, username, uid)
      return {
        ok: true,
        profile: byUid,
        source: 'pi_uid',
        requestedNickname,
        requestedNicknameIgnored:
          Boolean(requestedNickname) && norm(requestedNickname) !== norm(byUid.nickname),
      }
    }

    // 2) Same Pi account, new uid (Testnet → Mainnet): adopt the profile that
    //    recorded this Pi username. The username is unique to the Pi account,
    //    so a profile carrying it belongs to this person even under an old uid.
    const byUsername = await findProfileByPiUsername(admin, username, columns)
    if (byUsername) {
      if (!byUsername.pi_uid || byUsername.pi_uid === uid) {
        if (!byUsername.pi_uid) {
          const claimed = await bindProfileToUid(admin, byUsername, uid, username, null)
          if (claimed.ok) {
            return {
              ok: true,
              profile: claimed.profile,
              source: 'pi_username',
              requestedNickname,
              requestedNicknameIgnored:
                Boolean(requestedNickname) &&
                norm(requestedNickname) !== norm(claimed.profile.nickname),
            }
          }
        } else {
          await writePiUsername(admin, byUsername, username, uid)
          return {
            ok: true,
            profile: byUsername,
            source: 'pi_username',
            requestedNickname,
            requestedNicknameIgnored:
              Boolean(requestedNickname) && norm(requestedNickname) !== norm(byUsername.nickname),
          }
        }
      } else {
        const moved = await bindProfileToUid(
          admin,
          byUsername,
          uid,
          username,
          byUsername.pi_uid
        )
        if (moved.ok) {
          console.log('[pi-link] profile of the same Pi username re-linked to the new uid', {
            nickname: moved.profile.nickname,
            uid_prefix: `${uid.slice(0, 6)}…`,
          })
          return {
            ok: true,
            profile: moved.profile,
            source: 'pi_username',
            requestedNickname,
            requestedNicknameIgnored:
              Boolean(requestedNickname) &&
              norm(requestedNickname) !== norm(moved.profile.nickname),
          }
        }
      }
    }

    // 3/4) The nickname this browser still holds.
    if (requestedNickname) {
      const byNickname = await findProfileByNickname(admin, requestedNickname, columns)
      if (byNickname) {
        if (!byNickname.pi_uid) {
          const protectedProfile =
            isOperatorProfile(byNickname) || isMasterNickname(byNickname.nickname)
          const history = protectedProfile
            ? true
            : ((await hasPointHistory(admin, byNickname.nickname)) ?? true)

          if (operator || (!protectedProfile && !history)) {
            const claimed = await bindProfileToUid(
              admin,
              byNickname,
              uid,
              username,
              null
            )
            if (claimed.ok) {
              return {
                ok: true,
                profile: claimed.profile,
                source: 'nickname_unlinked',
                requestedNickname,
                requestedNicknameIgnored: false,
              }
            }
          }
          console.warn('[pi-link] unclaimed nickname left untouched', {
            nickname: byNickname.nickname,
            protected: protectedProfile,
            history,
          })
        } else if (byNickname.pi_uid === uid) {
          return {
            ok: true,
            profile: byNickname,
            source: 'pi_uid',
            requestedNickname,
            requestedNicknameIgnored: false,
          }
        } else {
          // Owned by a different uid. Move it only for the same person.
          const recordedUsername = byNickname.pi_username
          const sameRecordedUser =
            Boolean(recordedUsername) && norm(recordedUsername) === norm(username)
          const recordedOtherUser =
            Boolean(recordedUsername) && norm(recordedUsername) !== norm(username)
          const samePiName =
            Boolean(username) && norm(byNickname.nickname) === norm(username)
          const operatorProfile = isOperatorProfile(byNickname) || isMasterNickname(byNickname.nickname)
          const history = (await hasPointHistory(admin, byNickname.nickname)) ?? true
          // A profile that recorded a *different* Pi username belongs to another
          // account: nothing may take it over, not even the name heuristic.
          const mayMove =
            sameRecordedUser ||
            (!recordedOtherUser && samePiName && !history && !operatorProfile) ||
            (!recordedOtherUser && operator && operatorProfile)

          if (mayMove) {
            const moved = await bindProfileToUid(
              admin,
              byNickname,
              uid,
              username,
              byNickname.pi_uid
            )
            if (moved.ok) {
              console.log('[pi-link] profile re-linked to the new uid of the same Pi user', {
                nickname: moved.profile.nickname,
                reason: sameRecordedUser ? 'pi_username' : samePiName ? 'username+no-activity' : 'operator',
                uid_prefix: `${uid.slice(0, 6)}…`,
              })
              return {
                ok: true,
                profile: moved.profile,
                source: 'nickname_moved',
                requestedNickname,
                requestedNicknameIgnored: false,
              }
            }
          } else {
            console.warn('[pi-link] nickname belongs to another Pi account — keeping it', {
              nickname: byNickname.nickname,
              history,
            })
          }
        }
      }
    }

    // 5) The verified Pi username itself. An *unclaimed* row with this name is
    //    only taken when it carries no activity (or by an approved operator):
    //    the same rule as any other nickname claim, no shortcut.
    const ownName = username || `Pi-${uid.slice(0, 6)}`
    const byOwnName = await findProfileByNickname(admin, ownName, columns)
    if (byOwnName && (!byOwnName.pi_uid || byOwnName.pi_uid === uid)) {
      if (!byOwnName.pi_uid) {
        const protectedProfile =
          isOperatorProfile(byOwnName) || isMasterNickname(byOwnName.nickname)
        const history = protectedProfile
          ? true
          : ((await hasPointHistory(admin, byOwnName.nickname)) ?? true)
        if (operator || (!protectedProfile && !history)) {
          const claimed = await bindProfileToUid(admin, byOwnName, uid, username, null)
          if (claimed.ok) {
            return {
              ok: true,
              profile: claimed.profile,
              source: 'username_claim',
              requestedNickname,
              requestedNicknameIgnored: Boolean(requestedNickname),
            }
          }
        }
        console.warn('[pi-link] unclaimed username row left untouched', {
          nickname: byOwnName.nickname,
          protected: protectedProfile,
          history,
        })
      } else {
        return {
          ok: true,
          profile: byOwnName,
          source: 'username_claim',
          requestedNickname,
          requestedNicknameIgnored: Boolean(requestedNickname),
        }
      }
    }

    // 6) A new profile for this uid, named after the verified Pi username.
    if (!createIfMissing) {
      return {
        ok: false,
        status: 404,
        code: 'PROFILE_NOT_FOUND',
        error: 'Profile not found for nickname',
      }
    }

    const created = await createProfileForUid(admin, ownName, uid, username, operator)
    if (created) {
      console.log('[pi-link] created profile for verified Pi account', {
        nickname: created.nickname,
        source: 'created',
        uid_prefix: `${uid.slice(0, 6)}…`,
      })
      return {
        ok: true,
        profile: created,
        source: 'created',
        requestedNickname,
        requestedNicknameIgnored: Boolean(requestedNickname),
      }
    }

    console.error('[pi-link] could not create a profile for the signed-in Pi account')
    return {
      ok: false,
      status: 409,
      code: 'PROFILE_CREATE_FAILED',
      error: 'Could not create profile',
    }
  } catch (error) {
    console.error(
      '[pi-link] resolve failed',
      error instanceof Error ? error.message : 'error'
    )
    return {
      ok: false,
      status: 502,
      code: 'LOOKUP_FAILED',
      error: 'Profile lookup failed',
    }
  }
}

/** Payment routes: the profile must exist before/after a payment. */
export async function ensureProfileForPiSession(input: {
  uid: string
  username: string
  uidApprovedAsOperator?: boolean
}): Promise<ResolveLinkResult> {
  return resolveProfileForPiSession({
    uid: input.uid,
    username: input.username,
    requestedNickname: '',
    createIfMissing: true,
    uidApprovedAsOperator: input.uidApprovedAsOperator,
  })
}
