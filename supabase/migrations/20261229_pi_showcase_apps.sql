-- ============================================================================
-- 20261229_pi_showcase_apps.sql
-- 『운명과 타로』 Pi 앱 쇼케이스(/pi-apps) — 테이블 · 인덱스 · RLS · 클릭 RPC
--
-- ⚠️ 이 파일은 **준비만** 되어 있다. 실 DB(Supabase dblfdsxkedudptgisaid)에는
--    아직 적용하지 않았다. Pi 앱 쇼케이스를 실서버에 올리기로 확정할 때만
--    Supabase SQL Editor에서 실행한다.
--
-- 안전 원칙
--  - 공개(anon/authenticated) 읽기는 `status='approved'` 행만 허용한다.
--  - 공개 쓰기(INSERT/UPDATE/DELETE) 권한은 회수한다 — 대기 신청 저장·승인·클릭 수
--    증가는 전부 서버(서비스 롤 API)나 SECURITY DEFINER RPC 로만 일어난다.
--  - 신청은 API가 항상 `status='pending'` 으로 넣는다(자동 게시 없음).
--  - 앱 주소는 `https://…pinet.com` 만 허용한다(javascript:/data: 원천 차단).
--  - 대표 슬롯은 주간 1칸 — 부분 유니크 인덱스로 동시에 2개가 대표가 될 수 없다.
-- ============================================================================

create extension if not exists pgcrypto;

-- ── 1. 테이블 ────────────────────────────────────────────────────────────────

create table if not exists public.pi_showcase_apps (
  id                  uuid primary key default gen_random_uuid(),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  -- 신청자가 입력하는 4가지(가로 배너 없음 — 카드는 고정 CSS 틀로 자동 조립)
  app_name            text        not null
    check (char_length(btrim(app_name)) between 2 and 40),
  tagline             text        not null
    check (char_length(btrim(tagline)) between 1 and 60),
  icon_url            text,
  app_url             text        not null
    check (app_url ~ '^https://[a-z0-9.-]+\.pinet\.com(/[^[:space:]]*)?$'),

  -- 심사 상태 — 신청 시 항상 pending
  status              text        not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'hidden')),

  -- 이번 주 대표 1칸(FEATURED) · 주간 만료일(KST 일요일)
  is_featured         boolean     not null default false,
  featured_until      date,

  -- 카드 클릭 수(비동기 기록) · 신고 누적(참고용)
  click_count         integer     not null default 0 check (click_count >= 0),
  report_count        integer     not null default 0 check (report_count >= 0),

  -- 접수 메타(개인정보 최소화: 닉네임 선택, IP는 해시만)
  submitter_nickname  text,
  submitter_ip_hash   text,
  reviewed_at         timestamptz,
  reviewed_by         text,
  review_note         text,

  constraint pi_showcase_apps_icon_url_https
    check (icon_url is null or icon_url ~ '^https://[^[:space:]]+$'),
  constraint pi_showcase_apps_featured_until_when_featured
    check (not is_featured or featured_until is not null)
);

comment on table public.pi_showcase_apps is
  'Pi 앱 쇼케이스 신청·승인 목록. 공개 SELECT는 status=approved 행만(RLS).';
comment on column public.pi_showcase_apps.status is
  'pending(대기) / approved(승인) / rejected(거절) / hidden(숨김). 신청 API는 항상 pending 저장.';
comment on column public.pi_showcase_apps.featured_until is
  '주간 대표(FEATURED) 만료일(KST). 지난 날짜면 자동으로 일반 목록에만 노출.';

-- updated_at 자동 갱신
create or replace function public.pi_showcase_apps_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists pi_showcase_apps_touch_updated_at on public.pi_showcase_apps;
create trigger pi_showcase_apps_touch_updated_at
  before update on public.pi_showcase_apps
  for each row execute function public.pi_showcase_apps_touch_updated_at();

-- ── 2. 인덱스 ────────────────────────────────────────────────────────────────

create index if not exists pi_showcase_apps_status_created_idx
  on public.pi_showcase_apps (status, created_at desc);

create index if not exists pi_showcase_apps_featured_idx
  on public.pi_showcase_apps (is_featured, featured_until)
  where is_featured = true;

-- 주간 대표 슬롯은 1칸 — 동시에 2개가 대표가 되지 못하게 막는다.
create unique index if not exists pi_showcase_apps_single_featured_idx
  on public.pi_showcase_apps ((is_featured))
  where is_featured = true;

-- ── 3. RLS — 공개 읽기는 승인 앱만, 공개 쓰기는 전면 차단 ─────────────────────

alter table public.pi_showcase_apps enable row level security;

-- Supabase 기본 권한 회수 후 읽기만 허용
revoke all on table public.pi_showcase_apps from anon, authenticated;
grant select on table public.pi_showcase_apps to anon, authenticated;
grant all on table public.pi_showcase_apps to service_role;

drop policy if exists pi_showcase_apps_public_read_approved on public.pi_showcase_apps;
create policy pi_showcase_apps_public_read_approved
  on public.pi_showcase_apps
  for select
  to anon, authenticated
  using (status = 'approved');

-- INSERT/UPDATE/DELETE 정책은 만들지 않는다 → anon·authenticated 쓰기 차단.
-- (서비스 롤은 RLS 우회 + 모든 권한 보유. 신청 저장은 서버 API만 수행)

-- ── 4. 클릭 수 증가 RPC (승인 앱만 +1) ───────────────────────────────────────

create or replace function public.pi_showcase_app_increment_click(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.pi_showcase_apps
     set click_count = click_count + 1
   where id = p_id
     and status = 'approved';
$$;

revoke all on function public.pi_showcase_app_increment_click(uuid) from public;
grant execute on function public.pi_showcase_app_increment_click(uuid) to anon, authenticated, service_role;

-- ── 5. (선택) 운영 편의 뷰 — 승인 앱 공개 컬럼만 ──────────────────────────────

create or replace view public.pi_showcase_public_apps as
  select id, created_at, app_name, tagline, icon_url, app_url,
         is_featured, featured_until, click_count
    from public.pi_showcase_apps
   where status = 'approved';

revoke all on table public.pi_showcase_public_apps from anon, authenticated;
grant select on table public.pi_showcase_public_apps to anon, authenticated, service_role;

-- ============================================================================
-- (참고) 롤백 — 실서버에서 기능을 완전히 내릴 때만 실행
--   drop view if exists public.pi_showcase_public_apps;
--   drop function if exists public.pi_showcase_app_increment_click(uuid);
--   drop table if exists public.pi_showcase_apps;
--   drop function if exists public.pi_showcase_apps_touch_updated_at();
-- ============================================================================
