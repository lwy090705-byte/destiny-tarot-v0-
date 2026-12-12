-- =============================================================================
-- Shared visitor stats RPC — run in Supabase SQL Editor
-- File: supabase/shared_visit_stats.sql
-- =============================================================================
-- Why: /api/shared/stats used to page through every visit_logs row (1,000 at a
-- time) and de-duplicate in JS. That grew linearly with traffic and reached
-- 48–58 s on a cold cache (Vercel function limit is 60 s).
--
-- Now one SQL call does the de-duplication, and the result is kept in a
-- single-row snapshot so a fresh serverless instance does not have to
-- recompute it: while the snapshot is younger than 60 s (and for today's KST
-- date) the function just returns it (~5 ms). Otherwise it recomputes from
-- visit_logs (~0.4 s for 75k rows) and stores the new snapshot.
-- The numbers are ALWAYS computed from raw visit_logs — the snapshot is only a
-- cache, so nothing can drift.
--
-- Parity with the old JS logic:
--   * key = 'code:' + upper(trim(user_code)) when user_code is non-empty,
--           else 'nick:' + lower(trim(nickname)) when nickname is non-empty,
--           else the row is ignored.
--   * daily   = distinct keys with visit_date = p_today
--   * weekly  = distinct keys with p_week_start <= visit_date <= p_today
--   * monthly = distinct keys with p_month_start <= visit_date <= p_today
--   * total   = distinct keys over every row (date is not required)
--   * all windows are Asia/Seoul calendar days (ISO week, Mon–Sun).
-- =============================================================================

-- Snapshot cache (single row).
CREATE TABLE IF NOT EXISTS public.visit_stats_snapshot (
  id smallint PRIMARY KEY,
  payload jsonb NOT NULL,
  computed_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT visit_stats_snapshot_single_row CHECK (id = 1)
);

ALTER TABLE public.visit_stats_snapshot ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.visit_stats_snapshot FROM PUBLIC;
REVOKE ALL ON public.visit_stats_snapshot FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.visit_stats_snapshot TO service_role;

CREATE OR REPLACE FUNCTION public.get_shared_visit_stats(
  p_today date DEFAULT NULL,
  p_week_start date DEFAULT NULL,
  p_month_start date DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
VOLATILE -- writes the snapshot row, so it cannot be STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today date := COALESCE(p_today, (timezone('Asia/Seoul', now()))::date);
  v_week_start date := COALESCE(
    p_week_start,
    COALESCE(p_today, (timezone('Asia/Seoul', now()))::date)
      - (EXTRACT(ISODOW FROM COALESCE(p_today, (timezone('Asia/Seoul', now()))::date))::integer - 1)
  );
  v_month_start date := COALESCE(
    p_month_start,
    date_trunc('month', COALESCE(p_today, (timezone('Asia/Seoul', now()))::date)::timestamp)::date
  );
  v_payload jsonb;
  v_computed_at timestamptz;
  v_result json;
  v_locked boolean;
BEGIN
  SELECT s.payload, s.computed_at INTO v_payload, v_computed_at
  FROM public.visit_stats_snapshot s
  WHERE s.id = 1;

  -- Fresh snapshot for the same KST day: no work at all.
  IF v_payload IS NOT NULL
     AND v_computed_at > now() - interval '60 seconds'
     AND v_payload->>'today' = to_char(v_today, 'YYYY-MM-DD')
  THEN
    RETURN v_payload::json;
  END IF;

  -- Only one request at a time recomputes; others get the last snapshot.
  v_locked := pg_try_advisory_xact_lock(918273645);
  IF NOT v_locked AND v_payload IS NOT NULL THEN
    RETURN v_payload::json;
  END IF;

  WITH keyed AS (
    SELECT
      v.visit_date,
      CASE
        WHEN nullif(trim(v.user_code), '') IS NOT NULL
          THEN 'code:' || upper(trim(v.user_code))
        WHEN nullif(trim(v.nickname), '') IS NOT NULL
          THEN 'nick:' || lower(trim(v.nickname))
        ELSE NULL
      END AS visitor_key
    FROM public.visit_logs v
  ),
  per_visitor AS (
    SELECT
      k.visitor_key,
      bool_or(k.visit_date = v_today) AS seen_today,
      bool_or(k.visit_date >= v_week_start AND k.visit_date <= v_today) AS seen_week,
      bool_or(k.visit_date >= v_month_start AND k.visit_date <= v_today) AS seen_month
    FROM keyed k
    WHERE k.visitor_key IS NOT NULL
    GROUP BY k.visitor_key
  )
  SELECT json_build_object(
    'daily',   count(*) FILTER (WHERE seen_today),
    'weekly',  count(*) FILTER (WHERE seen_week),
    'monthly', count(*) FILTER (WHERE seen_month),
    'total',   count(*),
    'timezone', 'Asia/Seoul',
    'today',   to_char(v_today, 'YYYY-MM-DD')
  )
  INTO v_result
  FROM per_visitor;

  IF v_locked THEN
    INSERT INTO public.visit_stats_snapshot AS s (id, payload, computed_at)
    VALUES (1, v_result::jsonb, now())
    ON CONFLICT (id) DO UPDATE
      SET payload = EXCLUDED.payload, computed_at = EXCLUDED.computed_at;
  END IF;

  RETURN v_result;
END;
$$;

COMMENT ON FUNCTION public.get_shared_visit_stats(date, date, date) IS
  'Unique visitor counts (daily/weekly/monthly/total, Asia/Seoul) for /api/shared/stats. Computed from raw visit_logs, cached in visit_stats_snapshot for 60 s. Service role only.';

-- Aggregates only, and the route calls it with the service role key.
REVOKE ALL ON FUNCTION public.get_shared_visit_stats(date, date, date) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_shared_visit_stats(date, date, date) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_shared_visit_stats(date, date, date) TO service_role;

-- Make PostgREST pick the new function up immediately.
NOTIFY pgrst, 'reload schema';

-- Smoke test:
-- select public.get_shared_visit_stats();
