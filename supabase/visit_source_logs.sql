-- =============================================================================
-- Visit source logs — 7161(8위 앱) / 2286(정식 메인넷) / web(일반 웹) 유입 집계
--   + 2286 세부: 2286_popup(팝업 경유) / 2286_direct(직접 진입)  [2026-12-19 추가]
-- Run in Supabase SQL Editor
-- File: supabase/visit_source_logs.sql
-- =============================================================================
-- Why:
--   같은 www.destiny-tarot.kr 이 8위 App Studio 앱(destinytarot7161.pinet.com),
--   정식 메인넷(destinytarot2286.pinet.com), 일반 웹 세 경로로 열린다. 기존
--   visit_logs 는 방문자만 세므로 어느 경로로 들어왔는지 알 수 없다.
--
--   visit_source_logs 는 (visit_date, visitor_key, source) 당 1행이다.
--     * 같은 방문자가 하루에 7161 로 들어왔다가 2286 으로 넘어가면
--       두 행(7161 1행 + 2286 1행)이 남아 이동(전환)을 셀 수 있다.
--     * 같은 경로를 하루에 여러 번 오면 유니크 인덱스가 중복을 막는다.
--     * visitor_key 는 visit_logs 통계와 같은 기준이다 —
--       user_code 가 있으면 'code:' || upper(trim(user_code)),
--       없으면 nickname 이 있으면 'nick:' || lower(trim(nickname)).
--
--   2286 세부 구분 (팝업 경유 vs 직접 진입):
--     * 8위 앱의 신버전 안내 팝업은 최상위 창을 ?promo=mainnet100 으로 넘긴다.
--       그렇게 들어온 2286 방문은 기존 '2286' 행과 함께 '2286_popup' 행이 남는다.
--     * 그 밖의 2286 진입(Pi Browser Directory · 주소 직접 입력 등)은 '2286_direct' 행.
--     * 과거 '2286' 누적 행은 그대로 유지된다(세부 구분은 2026-12-19부터 쌓인다).
--
--   기존 visit_logs · get_visitor_stats_for_pi_uid · get_shared_visit_stats 는
--   전혀 건드리지 않는다. 이 파일은 추가 전용이며, 여러 번 실행해도 안전하다.
--
--   RLS: anon / authenticated 는 읽기·쓰기 모두 불가(정책 없음 + 권한 회수).
--        service_role 만 INSERT/SELECT 한다 — 쓰기는 POST /api/shared/visit,
--        집계는 GET /api/operator/visit-stats 뒤의 서버(RPC)가 한다.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.visit_source_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  visit_date date NOT NULL,
  visitor_key text NOT NULL,
  source text NOT NULL
);

-- source CHECK — 7161 / 2286 / web + 2286 세부(2286_popup / 2286_direct).
-- (이미 테이블이 있는 DB에서도 5개 값으로 확장되도록 DROP → ADD 로 맞춘다. 기존 행은 그대로.)
ALTER TABLE public.visit_source_logs
  DROP CONSTRAINT IF EXISTS visit_source_logs_source_check;

ALTER TABLE public.visit_source_logs
  ADD CONSTRAINT visit_source_logs_source_check
  CHECK (source IN ('7161', '2286', 'web', '2286_popup', '2286_direct'));

-- 같은 방문자 · 같은 날 · 같은 출처는 1회만 기록.
CREATE UNIQUE INDEX IF NOT EXISTS visit_source_logs_date_key_source
  ON public.visit_source_logs (visit_date, visitor_key, source);

-- 기간별 집계(오늘/주/월/누적)용.
CREATE INDEX IF NOT EXISTS visit_source_logs_source_date
  ON public.visit_source_logs (source, visit_date);

ALTER TABLE public.visit_source_logs ENABLE ROW LEVEL SECURITY;

-- anon / authenticated 는 직접 읽기·쓰기 불가(정책을 만들지 않는다).
REVOKE ALL ON public.visit_source_logs FROM PUBLIC;
REVOKE ALL ON public.visit_source_logs FROM anon, authenticated;

-- service_role 만 사용.
GRANT SELECT, INSERT ON public.visit_source_logs TO service_role;

-- -----------------------------------------------------------------------------
-- 출처별 고유 방문자 RPC — 마스터(운영자) Pi UID 검증은 기존
-- get_visitor_stats_for_pi_uid(p_pi_uid) 와 같은 기준(profiles.pi_uid + is_master/role).
-- 반환: { "7161": {...}, "2286": {...}, "web": {...},
--         "2286_popup": {...}, "2286_direct": {...} }   (각각 daily/weekly/monthly/total)
-- -----------------------------------------------------------------------------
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

-- Make PostgREST pick the new table/function up immediately.
NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- Verification (run after applying)
-- =============================================================================
-- Table + RLS:
--   select relname, relrowsecurity from pg_class
--    where relnamespace = 'public'::regnamespace and relname = 'visit_source_logs';
--   select indexname from pg_indexes where tablename = 'visit_source_logs';
-- Check constraint:
--   select conname, pg_get_constraintdef(oid) from pg_constraint
--    where conrelid = 'public.visit_source_logs'::regclass and contype = 'c';
-- Grants (anon/authenticated should return 0 rows):
--   select grantee, privilege_type from information_schema.role_table_grants
--    where table_schema = 'public' and table_name = 'visit_source_logs'
--      and grantee in ('anon', 'authenticated', 'service_role');
-- Smoke tests:
--   -- replace '<master pi uid>' with the operator's profiles.pi_uid
--   select public.get_visitor_source_stats_for_pi_uid('<master pi uid>');
--   select source, count(*), count(distinct visitor_key) as visitors
--     from public.visit_source_logs group by source order by source;
