-- =============================================================================
-- Shared visitor stats RPC — run in Supabase SQL Editor
-- File: supabase/shared_visit_stats.sql
-- =============================================================================
-- Why: /api/shared/stats used to page through every visit_logs row (1,000 at a
-- time) and de-duplicate in JS. That grew linearly with traffic and reached
-- 48–58 s on a cold cache (Vercel function limit is 60 s).
--
-- This function does the same de-duplication inside Postgres in ONE query, so
-- the route reads a small JSON aggregate instead of ~15k rows.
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

CREATE OR REPLACE FUNCTION public.get_shared_visit_stats(
  p_today date DEFAULT NULL,
  p_week_start date DEFAULT NULL,
  p_month_start date DEFAULT NULL
)
RETURNS json
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH bounds AS (
    SELECT
      COALESCE(p_today, (timezone('Asia/Seoul', now()))::date) AS today,
      COALESCE(
        p_week_start,
        (timezone('Asia/Seoul', now()))::date
          - (EXTRACT(ISODOW FROM (timezone('Asia/Seoul', now()))::date)::integer - 1)
      ) AS week_start,
      COALESCE(
        p_month_start,
        date_trunc('month', (timezone('Asia/Seoul', now()))::date::timestamp)::date
      ) AS month_start
  ),
  keyed AS (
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
  )
  SELECT json_build_object(
    'daily',   COUNT(DISTINCT k.visitor_key) FILTER (
                 WHERE k.visitor_key IS NOT NULL AND k.visit_date = b.today),
    'weekly',  COUNT(DISTINCT k.visitor_key) FILTER (
                 WHERE k.visitor_key IS NOT NULL
                   AND k.visit_date >= b.week_start
                   AND k.visit_date <= b.today),
    'monthly', COUNT(DISTINCT k.visitor_key) FILTER (
                 WHERE k.visitor_key IS NOT NULL
                   AND k.visit_date >= b.month_start
                   AND k.visit_date <= b.today),
    'total',   COUNT(DISTINCT k.visitor_key) FILTER (
                 WHERE k.visitor_key IS NOT NULL),
    'timezone', 'Asia/Seoul',
    'today',   to_char(b.today, 'YYYY-MM-DD')
  )
  FROM keyed k
  CROSS JOIN bounds b;
$$;

COMMENT ON FUNCTION public.get_shared_visit_stats(date, date, date) IS
  'Unique visitor counts (daily/weekly/monthly/total, Asia/Seoul) for /api/shared/stats. Aggregates only; service role only.';

-- Aggregates only, and the route calls it with the service role key.
REVOKE ALL ON FUNCTION public.get_shared_visit_stats(date, date, date) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_shared_visit_stats(date, date, date) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_shared_visit_stats(date, date, date) TO service_role;

-- Make PostgREST pick the new function up immediately.
NOTIFY pgrst, 'reload schema';

-- Smoke test:
-- select public.get_shared_visit_stats();
