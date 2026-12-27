-- =====================================================================
-- Play 판 전용: 커뮤니티 분리 + /admin 마스터 대시보드 (+ 광고 이벤트 · Play 결제 기록)
-- Project: dblfdsxkedudptgisaid (destiny-tarot)
-- Run in Supabase SQL Editor.
--
-- 원칙
--   * 기존 community_posts / community_comments / community_post_likes /
--     visit_logs / points / pi_payments / profiles 는 **구조·데이터 무변경**.
--     (추가 전용 DDL — 여러 번 실행해도 안전)
--   * Play 전용 글·댓글·좋아요는 별도 테이블(play_community_*)에만 쌓여
--     Pi 본진(community_*)에는 1건도 섞이지 않는다.
--   * visit_source_logs 는 기존 CHECK 제약에 'play' 값만 추가한다(기존 행 보존).
-- =====================================================================

-- 1) Play 전용 커뮤니티 테이블 -----------------------------------------
create table if not exists public.play_community_posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null,
  content text not null,
  category text not null default 'other',
  author text not null,
  likes integer not null default 0,
  comments_count integer not null default 0,
  is_hidden boolean default false,
  hidden_by text,
  hidden_at timestamptz
);
create index if not exists play_community_posts_created_idx
  on public.play_community_posts (created_at desc, id desc);

create table if not exists public.play_community_comments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  post_id uuid not null references public.play_community_posts(id) on delete cascade,
  author text not null,
  content text not null,
  is_hidden boolean default false,
  hidden_by text,
  hidden_at timestamptz
);
create index if not exists play_community_comments_post_idx
  on public.play_community_comments (post_id, created_at);

create table if not exists public.play_community_post_likes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  post_id uuid not null references public.play_community_posts(id) on delete cascade,
  user_code text not null,
  nickname text
);
create unique index if not exists play_community_post_likes_uidx
  on public.play_community_post_likes (post_id, user_code);

create table if not exists public.play_community_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  target_type text not null check (target_type in ('post', 'comment')),
  target_id text not null,
  author text not null default '',
  reason text not null check (reason in ('spam', 'inappropriate', 'abuse', 'privacy')),
  content_preview text not null default '',
  reporter text not null default 'playstore-user',
  resolved boolean not null default false,
  resolved_at timestamptz
);
create index if not exists play_community_reports_created_idx
  on public.play_community_reports (created_at desc);

-- reports 는 anon/authenticated 접근 0 — service role 만
alter table public.play_community_reports enable row level security;
revoke all on public.play_community_reports from public, anon, authenticated;
grant select, insert, update on public.play_community_reports to service_role;

-- posts / comments / likes — 기존 community_* 와 같은 방식(anon 은 SELECT 만)
alter table public.play_community_posts enable row level security;
drop policy if exists play_community_posts_select_anon on public.play_community_posts;
create policy play_community_posts_select_anon
  on public.play_community_posts for select to anon, authenticated using (true);
revoke all on public.play_community_posts from public, anon, authenticated;
grant select on public.play_community_posts to anon, authenticated;
grant all on public.play_community_posts to service_role;

alter table public.play_community_comments enable row level security;
drop policy if exists play_community_comments_select_anon on public.play_community_comments;
create policy play_community_comments_select_anon
  on public.play_community_comments for select to anon, authenticated using (true);
revoke all on public.play_community_comments from public, anon, authenticated;
grant select on public.play_community_comments to anon, authenticated;
grant all on public.play_community_comments to service_role;

alter table public.play_community_post_likes enable row level security;
drop policy if exists play_community_post_likes_select_anon on public.play_community_post_likes;
create policy play_community_post_likes_select_anon
  on public.play_community_post_likes for select to anon, authenticated using (true);
revoke all on public.play_community_post_likes from public, anon, authenticated;
grant select on public.play_community_post_likes to anon, authenticated;
grant all on public.play_community_post_likes to service_role;

-- 2) Play 커뮤니티 카운터 RPC (service_role 전용) -----------------------
create or replace function public.play_increment_post_likes(p_post_id uuid)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.play_community_posts
     set likes = coalesce(likes, 0) + 1
   where id = p_post_id
  returning likes;
$$;
revoke all on function public.play_increment_post_likes(uuid) from public, anon, authenticated;
grant execute on function public.play_increment_post_likes(uuid) to service_role;

create or replace function public.play_adjust_post_comments(p_post_id uuid, p_delta integer)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.play_community_posts
     set comments_count = greatest(0, coalesce(comments_count, 0) + coalesce(p_delta, 0))
   where id = p_post_id
  returning comments_count;
$$;
revoke all on function public.play_adjust_post_comments(uuid, integer) from public, anon, authenticated;
grant execute on function public.play_adjust_post_comments(uuid, integer) to service_role;

-- 3) visit_source_logs — 'play' 채널 추가 (기존 행·제약 유지, 값만 추가) --
alter table public.visit_source_logs drop constraint if exists visit_source_logs_source_check;
alter table public.visit_source_logs add constraint visit_source_logs_source_check
  check (source in ('7161', '2286', 'web', '2286_popup', '2286_direct', 'play'));

-- 4) AdMob 광고 완료 이벤트 로그 (2026-12-27 부터 기록) ----------------
create table if not exists public.play_ad_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  placement text not null default '',
  ad_type text not null default 'rewarded' check (ad_type in ('rewarded', 'interstitial')),
  result text not null default '',
  nickname text,
  user_code text
);
create index if not exists play_ad_events_created_idx
  on public.play_ad_events (created_at desc);
alter table public.play_ad_events enable row level security;
revoke all on public.play_ad_events from public, anon, authenticated;
grant select, insert on public.play_ad_events to service_role;

-- 5) Play 인앱 결제 지급 기록 ------------------------------------------
create table if not exists public.play_purchases (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nickname text,
  product_id text not null,
  product_kind text not null default 'inapp',
  order_key text,
  points_added integer not null default 0,
  premium_type text,
  status text not null default 'granted'
);
create unique index if not exists play_purchases_order_key_uidx
  on public.play_purchases (order_key) where order_key is not null;
create index if not exists play_purchases_created_idx
  on public.play_purchases (created_at desc);
alter table public.play_purchases enable row level security;
revoke all on public.play_purchases from public, anon, authenticated;
grant select, insert, update on public.play_purchases to service_role;

-- 6) /admin 광고 보상 집계 RPC (points 테이블은 변경 없이 집계만) ----------
create or replace function public.play_admin_points_summary(p_types text[])
returns json
language sql
security definer
set search_path = public
as $$
  with bounds as (
    select
      (timezone('Asia/Seoul', now()))::date as today,
      (date_trunc('week', timezone('Asia/Seoul', now())))::date as week_start,
      (date_trunc('month', timezone('Asia/Seoul', now())))::date as month_start
  ), src as (
    select p.point_type, p.amount, p.created_at,
           (p.created_at at time zone 'Asia/Seoul')::date as kst_date,
           b.today, b.week_start, b.month_start
    from public.points p cross join bounds b
    where p.point_type = any(p_types)
  )
  select json_build_object(
    'today_count', count(*) filter (where kst_date = today),
    'today_sum', coalesce(sum(amount) filter (where kst_date = today), 0),
    'week_count', count(*) filter (where kst_date >= week_start and kst_date <= today),
    'week_sum', coalesce(sum(amount) filter (where kst_date >= week_start and kst_date <= today), 0),
    'month_count', count(*) filter (where kst_date >= month_start and kst_date <= today),
    'month_sum', coalesce(sum(amount) filter (where kst_date >= month_start and kst_date <= today), 0),
    'total_count', count(*),
    'total_sum', coalesce(sum(amount), 0),
    'first_at', min(created_at),
    'last_at', max(created_at)
  ) from src;
$$;
revoke all on function public.play_admin_points_summary(text[]) from public, anon, authenticated;
grant execute on function public.play_admin_points_summary(text[]) to service_role;

-- PostgREST 스키마 캐시 즉시 반영
notify pgrst, 'reload schema';
