-- =============================================================================
-- Year-end "next update" vote — 다음 업데이트 투표 실시간 서버 집계
-- Run in Supabase SQL Editor
-- File: supabase/year_end_votes.sql
-- =============================================================================
-- Why:
--   홈 「연말 3연타 업데이트」 티저의 다음 업데이트 투표(palm / calendar / gwan)는
--   지금까지 기기 localStorage 에만 저장돼 전체 관심도를 알 수 없었다.
--   이 테이블이 서버 집계의 원장이 된다.
--
--   1인 1표(voter_key UNIQUE): 브라우저가 만든 임의의 기기 키(개인정보 아님).
--   같은 voter_key 로 다시 보내면 ON CONFLICT DO NOTHING 으로 처음 선택을 유지한다.
--   voted_at 은 기기가 처음 투표한 시각(유효 범위 안)을 저장하고, created_at 은
--   서버가 행을 받은 시각이다.
--
--   RLS: anon / authenticated 는 읽기·쓰기 모두 불가(정책 없음 + 권한 회수).
--        service_role 만 SELECT/INSERT 한다 —
--        쓰기는 POST /api/shared/year-end-vote,
--        집계는 GET /api/shared/year-end-vote 뒤의 서버(service role)가 한다.
--
--   추가 전용이며 여러 번 실행해도 안전하다.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.year_end_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  voter_key text NOT NULL,
  choice text NOT NULL,
  voted_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT year_end_votes_voter_key_key UNIQUE (voter_key)
);

-- choice CHECK — 손금 / 길일(택일) 캘린더 / AI 관상 세 후보만 허용.
ALTER TABLE public.year_end_votes
  DROP CONSTRAINT IF EXISTS year_end_votes_choice_check;

ALTER TABLE public.year_end_votes
  ADD CONSTRAINT year_end_votes_choice_check
  CHECK (choice IN ('palm', 'calendar', 'gwan'));

-- 후보별 COUNT(*) 집계용.
CREATE INDEX IF NOT EXISTS year_end_votes_choice_idx
  ON public.year_end_votes (choice);

-- 최근 투표 시각(updatedAt) 조회용.
CREATE INDEX IF NOT EXISTS year_end_votes_voted_at_idx
  ON public.year_end_votes (voted_at DESC);

ALTER TABLE public.year_end_votes ENABLE ROW LEVEL SECURITY;

-- anon / authenticated 는 직접 읽기·쓰기 불가(정책을 만들지 않는다).
REVOKE ALL ON public.year_end_votes FROM PUBLIC;
REVOKE ALL ON public.year_end_votes FROM anon, authenticated;

-- service_role 만 사용(서버 전용 키, RLS 우회).
GRANT SELECT, INSERT ON public.year_end_votes TO service_role;

-- Make PostgREST pick the new table up immediately.
NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- Verification (run after applying)
-- =============================================================================
-- Table + RLS:
--   select relname, relrowsecurity from pg_class
--    where relnamespace = 'public'::regnamespace and relname = 'year_end_votes';
-- Indexes / constraints:
--   select indexname from pg_indexes where tablename = 'year_end_votes';
--   select conname, pg_get_constraintdef(oid) from pg_constraint
--    where conrelid = 'public.year_end_votes'::regclass;
-- Grants (anon/authenticated should return 0 rows):
--   select grantee, privilege_type from information_schema.role_table_grants
--    where table_schema = 'public' and table_name = 'year_end_votes'
--      and grantee in ('anon', 'authenticated', 'service_role')
--    order by grantee, privilege_type;
-- Smoke test (service role only via API):
--   select choice, count(*) from public.year_end_votes group by choice order by choice;
-- =============================================================================
