-- =====================================================================
-- 정식 메인넷 이동 보너스 (+100P, 계정당 1회)
--
-- Supabase SQL Editor 에서 한 번 실행한다. 실행하지 않아도 앱은 동작한다
-- (지급 자체는 `?promo=mainnet100` 표식 + `points` 원장으로 처리되고,
--  이동 의사 기록만 건너뛴다). 실행하면 두 가지가 단단해진다.
--
--   1) mainnet_bonus_intents — 8위 앱 팝업에서 '신버전 이동' 을 누른 계정의
--      이동 의사를 서버에 남긴다. Pi Browser 가 주소의 쿼리를 떨어뜨려도
--      정식 메인넷에서 +100P 가 누락되지 않는다.
--   2) 부분 고유 인덱스 — 같은 계정에 +100P 행이 두 번 들어가는 것을 DB가 막는다.
--      (앱 코드도 가장 먼저 들어간 행만 남기는 보정을 하지만, 인덱스가 있으면
--       동시 요청에서도 즉시 한 번으로 확정된다.)
-- =====================================================================

create table if not exists public.mainnet_bonus_intents (
  nickname text primary key,
  pi_uid text,
  source text,
  intent_at timestamptz not null default now(),
  claimed_at timestamptz
);

comment on table public.mainnet_bonus_intents is
  '정식 메인넷 이동 의사 (8위 앱 팝업 CTA) — /api/shared/mainnet-bonus/{intent,claim} 만 사용';

-- 앱은 service role 로만 읽고 쓴다(브라우저에서 직접 접근 불필요).
alter table public.mainnet_bonus_intents enable row level security;
revoke all on table public.mainnet_bonus_intents from anon, authenticated;
grant select, insert, update, delete on table public.mainnet_bonus_intents to service_role;

-- 같은 계정에 +100P 는 딱 한 행.
create unique index if not exists points_mainnet_bonus_once
  on public.points (nickname)
  where point_type = 'mainnet_migration_100p';
