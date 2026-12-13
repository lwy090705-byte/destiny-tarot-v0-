import { supabase } from '@/lib/supabase'

/**
 * Upsert referral code → nickname (required for cross-device referrer +30P).
 * `referral_codes` is locked for anon writes — POST /api/shared/referrals (action=code).
 */
export async function upsertReferralCodeMapping(
  referralCode: string,
  nickname: string
): Promise<void> {
  const code = referralCode.trim().toUpperCase()
  const nick = nickname.trim()
  if (!code || !nick) return

  try {
    const res = await fetch('/api/shared/referrals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'code', referralCode: code, nickname: nick }),
    })

    if (!res.ok) {
      console.warn('[referral_codes] upsert failed (optional)', res.status)
      return
    }

    console.log('[referral_codes] upsert success (api)', { referral_code: code })
  } catch (err) {
    console.warn('[referral_codes] upsert error (optional)', err)
  }
}

/** Resolve referrer nickname from Supabase; null if table missing or code unknown. */
export async function fetchNicknameByReferralCode(
  referralCode: string
): Promise<string | null> {
  const code = referralCode.trim().toUpperCase()
  if (!code) return null

  try {
    const { data, error } = await supabase
      .from('referral_codes')
      .select('nickname')
      .eq('referral_code', code)
      .maybeSingle()

    if (error) {
      console.warn('[referral_codes] lookup failed (optional)', error)
      return null
    }

    const nick = data?.nickname?.trim()
    return nick || null
  } catch (err) {
    console.warn('[referral_codes] lookup error (optional)', err)
    return null
  }
}
