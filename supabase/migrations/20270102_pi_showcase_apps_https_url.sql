-- ============================================================================
-- 20270102_pi_showcase_apps_https_url.sql
-- Pi 앱 쇼케이스 — 앱 주소 제한 완화(일반 https:// 허용 · *.pinet.com 권장)
--  + 아이콘 사진 업로드 버킷 pi-showcase-icons 안내
--
-- 2027-01-02 실 DB(Supabase dblfdsxkedudptgisaid) 적용 완료.
--  - pi_showcase_apps_app_url_check:
--      기존 `^https://[a-z0-9.-]+\.pinet\.com(/[^[:space:]]*)?$`
--      → `^https://[^[:space:]]+$` (최대 300자)
--    (`http:`·`javascript:`·`data:`·사설 IP·자격증명 URL·`..` 차단은 API의
--     parseHttpsUrl 이 그대로 강제한다 — DB는 2차 방어선.)
--  - Storage 버킷 `pi-showcase-icons`:
--      public read, file_size_limit 2MB, allowed_mime_types png/jpeg/webp.
--      storage.objects 에 anon/authenticated 정책 0건 → 업로드는 서버 서비스 롤만.
--      (버킷은 Storage API 로 생성했으며 아래 insert 는 없으면 만들 때만 쓴다.)
-- ============================================================================

alter table public.pi_showcase_apps drop constraint if exists pi_showcase_apps_app_url_check;

alter table public.pi_showcase_apps
  add constraint pi_showcase_apps_app_url_check
  check (app_url ~ '^https://[^[:space:]]+$' and char_length(app_url) <= 300);

-- 버킷 생성(이미 있으면 무시)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pi-showcase-icons', 'pi-showcase-icons', true, 2097152,
        array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;
