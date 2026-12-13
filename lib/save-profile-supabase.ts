import { isMasterNickname } from '@/lib/master-role'
import type { UserProfile } from '@/lib/types'

export type ProfileSupabaseInsert = {
  nickname: string
  birthdate: string | null
  gender: string | null
}

export function userProfileToSupabaseRow(
  profile: Pick<UserProfile, 'name' | 'birthYear' | 'birthMonth' | 'birthDay' | 'gender'>
): ProfileSupabaseInsert {
  const month = String(profile.birthMonth).padStart(2, '0')
  const day = String(profile.birthDay).padStart(2, '0')
  return {
    nickname: profile.name.trim(),
    birthdate: `${profile.birthYear}-${month}-${day}`,
    gender: profile.gender ?? null,
  }
}

/**
 * Saves a first-time `profiles` row through the service-role API
 * (POST /api/shared/profile). `profiles` is locked for anon writes — see
 * supabase/all_tables_rls_lock.sql. Never throws.
 */
export async function insertProfileToSupabase(
  row: ProfileSupabaseInsert
): Promise<void> {
  const nick = row.nickname.trim()
  if (!nick) return

  try {
    const res = await fetch('/api/shared/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save',
        nickname: nick,
        birthdate: row.birthdate,
        gender: row.gender,
      }),
    })

    if (!res.ok) {
      console.log('[profiles] insert failed', res.status)
      return
    }

    console.log('[profiles] insert success (api)', {
      nickname: nick,
      master: isMasterNickname(nick),
    })
  } catch (err) {
    console.log('[profiles] insert error', err)
  }
}
