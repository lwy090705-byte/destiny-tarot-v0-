-- =============================================================================
-- Shared points total RPC — run in Supabase SQL Editor
-- File: supabase/shared_points_total.sql
-- =============================================================================
-- Why: /api/shared/points (the number at the top of the Pi App Studio app) used
-- to read the ledger in 1,000-row pages and sum in JS. Measured 2026-12-12:
-- cold 3.24 s / warm 1.29 s for a nickname with 192 rows, and it grows with the
-- ledger. This project's PostgREST has aggregate functions disabled
-- ("Use of aggregate functions is not allowed", PGRST123), so `amount.sum()`
-- cannot be used from the API — one SQL function is the way to do it in a
-- single call.
--
-- Parity with the old JS route:
--   * profile lookup `ilike('nickname', <escaped>)` == case-insensitive exact
--     match  ->  lower(profiles.nickname) = lower(trim(p_nickname)), first row.
--   * no profile  -> {"exists": false, "points": 0}
--   * balance     = COALESCE(sum(points.amount), 0) for that exact nickname
--   * rows        = count(*) of ledger rows for that nickname (the app uses
--                   rows = 0 to tell "no record" apart from "balance 0")
--
-- Until this is run, /api/shared/points keeps working with its fallback path
-- (profile lookup + paged sum + 10 s cache) — no breakage, just slower.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.get_shared_points_total(p_nickname text)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_input text := left(btrim(COALESCE(p_nickname, '')), 40);
  v_nick  text;
  v_total bigint;
  v_rows  bigint;
BEGIN
  IF v_input = '' THEN
    RETURN json_build_object('exists', false, 'nickname', '', 'points', 0, 'rows', 0);
  END IF;

  -- Same resolution as the JS route: case-insensitive exact match, first row.
  SELECT p.nickname
    INTO v_nick
    FROM public.profiles p
   WHERE lower(p.nickname) = lower(v_input)
   LIMIT 1;

  IF v_nick IS NULL THEN
    RETURN json_build_object('exists', false, 'nickname', v_input, 'points', 0, 'rows', 0);
  END IF;

  SELECT COALESCE(sum(pt.amount), 0)::bigint,
         count(*)::bigint
    INTO v_total, v_rows
    FROM public.points pt
   WHERE pt.nickname = v_nick;

  RETURN json_build_object(
    'exists', true,
    'nickname', v_nick,
    'points', COALESCE(v_total, 0),
    'rows', COALESCE(v_rows, 0)
  );
END;
$$;

COMMENT ON FUNCTION public.get_shared_points_total(text)
  IS 'Shared points balance for one nickname (aggregate only, no ledger contents).';

REVOKE ALL ON FUNCTION public.get_shared_points_total(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_shared_points_total(text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_shared_points_total(text) TO service_role;
