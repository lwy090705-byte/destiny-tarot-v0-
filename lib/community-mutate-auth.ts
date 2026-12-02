/**
 * Server-side community mutate authorization.
 *
 * Operators are only Pi sessions verified by the server (MASTER_PI_UIDS or a
 * profiles row linked by pi_uid with is_master/role master|operator).
 * Nicknames are display data: they are never credentials (P0-1).
 * Authors are matched by the Pi uid linked to their profile.
 */

export type CommunityMutateDecision =
  | { allowed: true; reason: 'pi_operator' | 'author_pi_uid' }
  | { allowed: false; reason: 'denied' }

export type CommunityMutateAuthInput = {
  /** Verified Pi session uid belongs to a server-approved operator. */
  isPiOperator: boolean
  sessionPiUid: string
  authorPiUid: string | null
}

export function canMutateCommunityContent(
  input: CommunityMutateAuthInput
): CommunityMutateDecision {
  if (input.isPiOperator) {
    return { allowed: true, reason: 'pi_operator' }
  }

  const sessionUid = input.sessionPiUid.trim()
  if (!sessionUid) {
    return { allowed: false, reason: 'denied' }
  }

  const authorUid = input.authorPiUid?.trim() || ''
  if (authorUid && authorUid === sessionUid) {
    return { allowed: true, reason: 'author_pi_uid' }
  }

  return { allowed: false, reason: 'denied' }
}

export function parseMasterPiUidsEnv(raw: string | undefined): string[] {
  if (!raw?.trim()) return []
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

export function isUidInMasterList(uid: string, masterList: string[]): boolean {
  const u = uid.trim()
  if (!u) return false
  return masterList.includes(u)
}
