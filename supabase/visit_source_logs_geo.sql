-- =============================================================================
-- visit_source_logs — 방문 국가(country) · 선택 언어(lang) 컬럼 추가 (2026-12-24)
-- Run in Supabase SQL Editor
-- File: supabase/visit_source_logs_geo.sql
-- =============================================================================
-- Why:
--   마스터 화면 「국가별 유입」에 어느 나라·어느 언어로 들어오는지 보여 주려면
--   방문마다 국가(ISO 3166-1 alpha-2, 대문자 2글자 — Vercel `x-vercel-ip-country`)와
--   선택 언어(최대 10자 영문/하이픈, 예: ko / en / zh-CN)를 남겨야 한다.
--
--   · 추가 전용 · 반복 실행 안전(NULLABLE 컬럼 2개만 추가). 기존 행·인덱스·RPC·정책은
--     전혀 건드리지 않는다 — 과거 행은 country/lang 이 NULL 이라 '알 수 없음'으로 집계된다.
--   · 값을 채우는 곳은 POST /api/shared/visit (service_role INSERT) 뿐이다.
--     RLS·권한은 기존과 같다(anon/authenticated 접근 불가, service_role 만 INSERT/SELECT).
-- =============================================================================

ALTER TABLE public.visit_source_logs
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS lang text;

COMMENT ON COLUMN public.visit_source_logs.country IS
  'Vercel x-vercel-ip-country — 대문자 2글자 ISO 3166-1 alpha-2 (예: KR). 없으면 NULL.';
COMMENT ON COLUMN public.visit_source_logs.lang IS
  '방문자가 고른 앱 언어(최대 10자 영문/하이픈, 예: ko, en, zh-CN). 없으면 accept-language 첫 태그, 그것도 없으면 NULL.';

-- PostgREST 가 새 컬럼을 바로 알도록 스키마 캐시를 새로 읽게 한다.
NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- Verification (run after applying)
-- =============================================================================
-- 1) 컬럼 확인 (country / lang, nullable text):
--   select column_name, data_type, is_nullable
--     from information_schema.columns
--    where table_schema = 'public' and table_name = 'visit_source_logs'
--    order by ordinal_position;
-- 2) 기존 행은 그대로 (country/lang 은 NULL):
--   select count(*) as total, count(country) as with_country, count(lang) as with_lang
--     from public.visit_source_logs;
