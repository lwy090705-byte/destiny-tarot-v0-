-- 커뮤니티 신고 접수 테이블 (Google Play UGC 정책 대응)
--
-- 앱의 "신고하기" 는 POST /api/shared/community/report 로 들어오고,
-- 이 테이블이 있으면 여기에 저장된다. 없으면 서버 로그에만 남는다.
--
-- 적용: Supabase SQL Editor 에서 이 파일을 실행한다.
-- 쓰기는 서비스 롤(서버)만 한다 — anon/authenticated 권한은 주지 않는다.

create table if not exists public.community_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  target_type text not null check (target_type in ('post', 'comment')),
  target_id text not null,
  author text not null default '',
  reason text not null check (reason in ('spam', 'inappropriate', 'abuse', 'privacy')),
  content_preview text not null default '',
  reporter text not null default 'playstore-user'
);

create index if not exists community_reports_created_at_idx
  on public.community_reports (created_at desc);

create index if not exists community_reports_target_idx
  on public.community_reports (target_type, target_id);

alter table public.community_reports enable row level security;

-- SELECT 정책을 만들지 않으므로 anon/authenticated 는 아무것도 읽을 수 없다.
-- (서비스 롤은 RLS 를 우회하므로 서버 API 만 읽고 쓸 수 있다.)
