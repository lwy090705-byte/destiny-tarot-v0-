-- =============================================================================
-- visit_source_logs — 2286(정식 메인넷) 유입을 '팝업 경유' / '직접 진입'으로 분리
-- Run in Supabase SQL Editor
-- File: supabase/visit_source_logs_split.sql  (2026-12-19)
-- =============================================================================
-- Why:
--   8위 App Studio 앱(destinytarot7161.pinet.com)의 신버전 안내 팝업은 최상위 창을
--   https://destinytarot2286.pinet.com/?promo=mainnet100 으로 넘긴다. 그 밖에 Pi Browser
--   에서 정식 메인넷(2286)을 바로 여는 방문도 있다.
--
--   기존 source='2286' 집계(과거 누적 포함)는 절대 건드리지 않고, 2286 방문일 때
--   세부 값 '2286_popup' / '2286_direct' 를 한 줄 더 기록한다:
--     * '2286_popup'  — 주소 ?promo=mainnet100 (또는 같은 탭 세션의 promo 진입 표식)
--     * '2286_direct' — 그 밖의 2286 진입 (Pi Browser Directory · 주소 직접 입력 등)
--   새 방문부터 '2286' 행(전체)과 세부 행이 함께 남는다. 과거 '2286' 행은 그대로.
--   추가 전용 · 반복 실행 안전. (전체 설치본은 supabase/visit_source_logs.sql)
-- =============================================================================

-- 1) source CHECK 제약을 5개 값으로 확장 (기존 행은 모두 그대로 유효하다)
ALTER TABLE public.visit_source_logs
  DROP CONSTRAINT IF EXISTS visit_source_logs_source_check;

ALTER TABLE public.visit_source_logs
  ADD CONSTRAINT visit_source_logs_source_check
  CHECK (source IN ('7161', '2286', 'web', '2286_popup', '2286_direct'));

-- 2) 출처별 통계 RPC — 기존 7161 / 2286 / web 키는 그대로 두고
--    2286_popup / 2286_direct 키를 추가한다.
CREATE OR REPLACE FUNCTION public.get_visitor_source_stats_for_pi_uid(p_pi_uid text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid text := trim(coalesce(p_pi_uid, ''));
  allowed boolean := false;
  today_kst date;
  week_start_kst date;
  month_start_kst date;
  v_result json;
BEGIN
  IF uid = '' THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.profiles AS p
    WHERE p.pi_uid = uid
      AND (
        p.is_master IS TRUE
        OR lower(trim(coalesce(p.role, ''))) IN ('master', 'operator')
      )
  )
  INTO allowed;

  IF NOT allowed THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  today_kst := (timezone('Asia/Seoul', now()))::date;
  week_start_kst := today_kst - ((EXTRACT(ISODOW FROM today_kst)::integer) - 1);
  month_start_kst := date_trunc('month', today_kst::timestamp)::date;

  SELECT json_build_object(
    '7161', json_build_object(
      'daily',   COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '7161' AND s.visit_date = today_kst),
      'weekly',  COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '7161' AND s.visit_date >= week_start_kst AND s.visit_date <= today_kst),
      'monthly', COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '7161' AND s.visit_date >= month_start_kst AND s.visit_date <= today_kst),
      'total',   COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '7161')
    ),
    '2286', json_build_object(
      'daily',   COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286' AND s.visit_date = today_kst),
      'weekly',  COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286' AND s.visit_date >= week_start_kst AND s.visit_date <= today_kst),
      'monthly', COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286' AND s.visit_date >= month_start_kst AND s.visit_date <= today_kst),
      'total',   COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286')
    ),
    'web', json_build_object(
      'daily',   COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = 'web' AND s.visit_date = today_kst),
      'weekly',  COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = 'web' AND s.visit_date >= week_start_kst AND s.visit_date <= today_kst),
      'monthly', COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = 'web' AND s.visit_date >= month_start_kst AND s.visit_date <= today_kst),
      'total',   COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = 'web')
    ),
    '2286_popup', json_build_object(
      'daily',   COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286_popup' AND s.visit_date = today_kst),
      'weekly',  COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286_popup' AND s.visit_date >= week_start_kst AND s.visit_date <= today_kst),
      'monthly', COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286_popup' AND s.visit_date >= month_start_kst AND s.visit_date <= today_kst),
      'total',   COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286_popup')
    ),
    '2286_direct', json_build_object(
      'daily',   COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286_direct' AND s.visit_date = today_kst),
      'weekly',  COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286_direct' AND s.visit_date >= week_start_kst AND s.visit_date <= today_kst),
      'monthly', COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286_direct' AND s.visit_date >= month_start_kst AND s.visit_date <= today_kst),
      'total',   COUNT(DISTINCT s.visitor_key) FILTER (WHERE s.source = '2286_direct')
    )
  )
  INTO v_result
  FROM public.visit_source_logs AS s
  WHERE nullif(trim(s.visitor_key), '') IS NOT NULL;

  RETURN v_result;
END;
$$;

COMMENT ON FUNCTION public.get_visitor_source_stats_for_pi_uid(text) IS
  'Operator-only unique visitors by source (7161 / 2286 / web / 2286_popup / 2286_direct) for today/week/month/total, Asia/Seoul. Authorize via profiles.pi_uid + master role.';

REVOKE ALL ON FUNCTION public.get_visitor_source_stats_for_pi_uid(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_visitor_source_stats_for_pi_uid(text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_visitor_source_stats_for_pi_uid(text) TO service_role;

-- Make PostgREST pick the updated function up immediately.
NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- Verification (run after applying)
-- =============================================================================
-- 1) constraint now allows 5 values:
--   select conname, pg_get_constraintdef(oid) from pg_constraint
--    where conrelid = 'public.visit_source_logs'::regclass and contype = 'c';
-- 2) existing rows untouched:
--   select source, count(*) as rows, count(distinct visitor_key) as visitors,
--          min(visit_date) as first_date, max(visit_date) as last_date
--     from public.visit_source_logs group by source order by source;
-- 3) function returns the new keys (replace '<master pi uid>'):
--   select public.get_visitor_source_stats_for_pi_uid('<master pi uid>');
