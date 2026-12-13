import { supabase } from '@/lib/supabase'
import {
  buildPremiumAccessState,
  mapSupabasePremiumRow,
  type ProfilePremiumRow,
  type PremiumAccessState,
} from '@/lib/premium-access'

export type { ProfilePremiumRow, PremiumAccessState }

const PREMIUM_SELECT =
  'premium_active, premium_type, premium_started_at, premium_expires_at'

/** Load premium fields for a nickname (no expiry sync). */
export async function fetchProfilePremium(
  nickname: string
): Promise<{ ok: boolean; premium: ProfilePremiumRow | null }> {
  const nick = nickname.trim()
  if (!nick) return { ok: true, premium: null }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select(PREMIUM_SELECT)
      .ilike('nickname', nick)
      .limit(1)
      .maybeSingle()

    if (error) {
      console.error('[premium] fetch failed', error)
      return { ok: false, premium: null }
    }

    if (!data) return { ok: true, premium: null }
    return { ok: true, premium: mapSupabasePremiumRow(data as Record<string, unknown>) }
  } catch (err) {
    console.error('[premium] fetch error', err)
    return { ok: false, premium: null }
  }
}

/** If subscription expired, clear premium_active in DB. */
export async function syncExpiredPremiumInDb(nickname: string): Promise<boolean> {
  const nick = nickname.trim()
  if (!nick) return true

  const { ok, premium } = await fetchProfilePremium(nick)
  if (!ok || !premium) return ok

  const state = buildPremiumAccessState(premium)
  if (state.isActive) return true

  if (!premium.premium_active && !premium.premium_expires_at) return true

  try {
    // `profiles` is locked for anon writes — the server only clears the flag when
    // premium_expires_at is already in the past (POST /api/shared/profile).
    const res = await fetch('/api/shared/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'expire', nickname: nick }),
    })

    if (!res.ok) {
      console.error('[premium] expire sync failed', res.status)
      return false
    }

    console.log('[premium] expired — premium_active set false (api)', { nick })
    return true
  } catch (err) {
    console.error('[premium] expire sync error', err)
    return false
  }
}

/** Fetch premium state and sync expiry with Supabase. */
export async function fetchAndSyncProfilePremium(
  nickname: string
): Promise<{ ok: boolean; state: PremiumAccessState }> {
  const nick = nickname.trim()
  if (!nick) {
    return { ok: true, state: buildPremiumAccessState(null) }
  }

  const { ok, premium } = await fetchProfilePremium(nick)
  if (!ok) {
    return { ok: false, state: buildPremiumAccessState(null) }
  }

  const state = buildPremiumAccessState(premium)
  if (!state.isActive && premium?.premium_active) {
    await syncExpiredPremiumInDb(nick)
    const refreshed = await fetchProfilePremium(nick)
    return {
      ok: true,
      state: buildPremiumAccessState(refreshed.premium),
    }
  }

  return { ok: true, state }
}
