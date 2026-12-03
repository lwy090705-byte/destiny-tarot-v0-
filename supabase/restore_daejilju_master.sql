-- =============================================================================
-- Restore 대질주 operator flags (keep pi_uid as-is, typically NULL)
-- File: supabase/restore_daejilju_master.sql
-- Safe to re-run. Does not change pi_uid.
-- =============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role text DEFAULT 'user';

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_master boolean DEFAULT false;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS level_title text;

UPDATE public.profiles
SET
  role = 'master',
  is_master = true,
  level_title = '운영자'
WHERE trim(nickname) = '대질주';

UPDATE public.profiles
SET
  role = 'user',
  is_master = false
WHERE trim(nickname) = '파이조아';

-- Verify:
-- SELECT nickname, pi_uid, role, is_master, level_title
-- FROM public.profiles
-- WHERE trim(nickname) IN ('대질주', '파이조아');

-- =============================================================================
-- Stage 1 (P0-1/P0-3): operator access is now authorized by the verified Pi
-- session uid, so the operator profile must carry a pi_uid.
--
-- 1) Sign in to the app with the operator's own Pi account in Pi Browser.
-- 2) Read the uid:  GET /api/profile/link-pi  → { "pi_uid": "..." }
-- 3) Vercel → Settings → Environment Variables → MASTER_PI_UIDS=<uid> (redeploy)
-- 4) Re-run POST /api/profile/link-pi { "nickname": "대질주" } from that session,
--    or bind it manually with the statement below and keep MASTER_PI_UIDS set.
--
-- UPDATE public.profiles
-- SET pi_uid = '<verified-pi-uid>', role = 'master', is_master = true, level_title = '운영자'
-- WHERE lower(trim(nickname)) = lower('대질주');
-- =============================================================================
