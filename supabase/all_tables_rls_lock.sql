-- =============================================================================
-- All-tables write lock — the 7 remaining open tables + the comment counter RPC
-- Project: dblfdsxkedudptgisaid (destiny-tarot, production)
-- Applied: 2026-12-13 (Supabase SQL Editor)
-- File: supabase/all_tables_rls_lock.sql
-- =============================================================================
-- Before (inspected 2026-12-13 14:05 UTC+9):
--   community_comments, profiles, points, visit_logs, referral_codes,
--   referrals, fortune_results  →  relrowsecurity = false, 0 policies,
--   anon + authenticated held DELETE,INSERT,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE.
--   Anyone with the public (publishable) key could therefore read every profile
--   (birthdate, gender, pi_uid), mint points, rewrite referral codes, overwrite
--   fortunes, wipe comments and forge visit logs.
--   adjust_community_post_comments(uuid, integer) was executable by PUBLIC/anon
--   (SECURITY DEFINER), so comments_count could be moved ±1 per call.
--
-- After:
--   anon + authenticated may only SELECT (writes go through the service-role
--   APIs, which bypass RLS):
--     POST /api/shared/profile                  (save / referral mapping / master)
--     POST /api/shared/points/ledger            (points award & spend)
--     POST /api/shared/referrals                (referrals row, referral_codes)
--     POST /api/shared/fortune                  (fortune_results upsert)
--     POST /api/shared/visit                    (visit_logs row)
--     POST /api/shared/community/comments       (comment + comments_count)
--     POST /api/shared/community/delete         (comment delete + counter)
--     POST /api/community/comment-mutate        (operator hide/delete)
--
--   Profiles carry personal data, so public reads are limited by column grant:
--     exposed — id, created_at, nickname, referral_code, referral_count,
--               total_points, user_code, role, is_master, level_title,
--               premium_active, premium_type, premium_started_at, premium_expires_at
--     server-only — birthdate, gender, pi_uid
--   (Client code never selects birthdate/gender/pi_uid from anon; the Pi link
--    and payment flows read them with the service role.)
--
--   adjust_community_post_comments: PUBLIC / anon / authenticated revoked →
--   service_role only.
--
-- Safe to re-run.
-- =============================================================================

begin;

-- 1) community_comments ------------------------------------------------------
alter table public.community_comments enable row level security;

drop policy if exists community_comments_select_anon on public.community_comments;
create policy community_comments_select_anon
  on public.community_comments
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate, references, trigger
  on public.community_comments from anon, authenticated;
grant select on public.community_comments to anon, authenticated;

-- 2) profiles ---------------------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists profiles_select_anon on public.profiles;
create policy profiles_select_anon
  on public.profiles
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate, references, trigger
  on public.profiles from anon, authenticated;

-- Public reads: identity-free columns only (birthdate / gender / pi_uid stay
-- with the server). Table-level SELECT must go first; column grants replace it.
revoke select on public.profiles from anon, authenticated;
grant select (
  id,
  created_at,
  nickname,
  referral_code,
  referral_count,
  total_points,
  user_code,
  role,
  is_master,
  level_title,
  premium_active,
  premium_type,
  premium_started_at,
  premium_expires_at
) on public.profiles to anon, authenticated;

-- 3) points -----------------------------------------------------------------
alter table public.points enable row level security;

drop policy if exists points_select_anon on public.points;
create policy points_select_anon
  on public.points
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate, references, trigger
  on public.points from anon, authenticated;
grant select on public.points to anon, authenticated;

-- 4) visit_logs -------------------------------------------------------------
alter table public.visit_logs enable row level security;

drop policy if exists visit_logs_select_anon on public.visit_logs;
create policy visit_logs_select_anon
  on public.visit_logs
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate, references, trigger
  on public.visit_logs from anon, authenticated;
grant select on public.visit_logs to anon, authenticated;

-- 5) referral_codes ---------------------------------------------------------
alter table public.referral_codes enable row level security;

drop policy if exists referral_codes_select_anon on public.referral_codes;
create policy referral_codes_select_anon
  on public.referral_codes
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate, references, trigger
  on public.referral_codes from anon, authenticated;
grant select on public.referral_codes to anon, authenticated;

-- 6) referrals --------------------------------------------------------------
alter table public.referrals enable row level security;

drop policy if exists referrals_select_anon on public.referrals;
create policy referrals_select_anon
  on public.referrals
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate, references, trigger
  on public.referrals from anon, authenticated;
grant select on public.referrals to anon, authenticated;

-- 7) fortune_results --------------------------------------------------------
alter table public.fortune_results enable row level security;

drop policy if exists fortune_results_select_anon on public.fortune_results;
create policy fortune_results_select_anon
  on public.fortune_results
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate, references, trigger
  on public.fortune_results from anon, authenticated;
grant select on public.fortune_results to anon, authenticated;

-- 8) comment counter RPC: service_role only ---------------------------------
revoke all on function public.adjust_community_post_comments(uuid, integer) from public;
revoke all on function public.adjust_community_post_comments(uuid, integer) from anon, authenticated;
grant execute on function public.adjust_community_post_comments(uuid, integer) to service_role;

commit;

-- =============================================================================
-- Verification (run after commit)
-- =============================================================================
-- select c.relname, c.relrowsecurity from pg_class c
--   join pg_namespace n on n.oid = c.relnamespace
--  where n.nspname='public' and c.relname in
--   ('community_comments','profiles','points','visit_logs','referral_codes',
--    'referrals','fortune_results');
-- select table_name, grantee, string_agg(privilege_type, ',' order by privilege_type)
--   from information_schema.role_table_grants
--  where table_schema='public' and grantee in ('anon','authenticated')
--    and table_name in ('community_comments','profiles','points','visit_logs',
--    'referral_codes','referrals','fortune_results')
--  group by 1,2 order by 1,2;
-- select grantee, string_agg(column_name, ',' order by column_name)
--   from information_schema.column_privileges
--  where table_schema='public' and table_name='profiles'
--    and privilege_type='SELECT' and grantee in ('anon','authenticated')
--  group by 1;
-- select proacl from pg_proc where proname='adjust_community_post_comments';
