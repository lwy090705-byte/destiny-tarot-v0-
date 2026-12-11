-- Optional: record the Pi **username** on each profile.
--
-- Pi hands out a different `pi_uid` per app / network, so a person who already
-- used the app on Testnet arrives on Mainnet with a new uid. The Pi username is
-- stable across networks and is what lets /api/profile/link-pi hand that person
-- their existing profile (and its points) instead of starting a new one.
--
-- /api/profile/link-pi works without this column: it detects the missing column
-- once and falls back to uid → nickname matching, so payments are never blocked.
-- Run this in the Supabase SQL editor when convenient; the column fills itself
-- the next time each Pi user signs in.
--
-- Safe to run more than once.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS pi_username text;

COMMENT ON COLUMN public.profiles.pi_username IS
  'Pi username verified by the server (/v2/me). Stable across Pi networks; used to re-link a profile when the uid changes.';

CREATE INDEX IF NOT EXISTS profiles_pi_username_lower_idx
  ON public.profiles (lower(pi_username))
  WHERE pi_username IS NOT NULL;
