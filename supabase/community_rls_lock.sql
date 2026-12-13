-- Community write lock — community_posts / community_post_likes
-- Project: dblfdsxkedudptgisaid (destiny-tarot, production)
-- Applied: 2026-12-13 (Supabase SQL Editor)
--
-- Why
--   RLS was OFF on both tables (and no policies existed), while anon /
--   authenticated held the full table grant set. Anyone with the public
--   (publishable) key could therefore:
--     * DELETE rows from community_post_likes (wipe other users' likes)
--     * UPDATE community_posts (rewrite likes / comments_count / is_hidden)
--     * INSERT arbitrary like/post rows
--   Verified with the publishable key before the lock: DELETE / PATCH / INSERT
--   all returned 204 / 201.
--
-- After
--   anon + authenticated may only SELECT. Every write goes through the
--   service-role APIs (BYPASSRLS):
--     POST /api/shared/community/posts      (create post)
--     POST /api/shared/community/likes      (like once + atomic counter)
--     POST /api/shared/community/delete     (delete post/comment, HMAC token)
--     POST /api/community/post-mutate       (delete / hide / unhide, Pi session)
--
--   Client code was switched to those APIs in the same release:
--     lib/supabase-community-likes.ts  (likeCommunityPost -> shared API)
--     lib/supabase-community-posts.ts  (insertCommunityPost -> shared API,
--                                       anon UPDATE helpers removed)
--
-- Note
--   adjust_community_post_comments(uuid, integer) is still executable by anon
--   because the web comment flow bumps community_posts.comments_count through
--   it. It can only move comments_count by ±1 per call; closing it needs the
--   comment write path moved to a service-role API as well (follow-up).
--
-- Safe to re-run.

begin;

-- 1) community_posts ---------------------------------------------------------
alter table public.community_posts enable row level security;

drop policy if exists community_posts_select_anon on public.community_posts;
create policy community_posts_select_anon
  on public.community_posts
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate, references, trigger
  on public.community_posts from anon, authenticated;
grant select on public.community_posts to anon, authenticated;

-- 2) community_post_likes ----------------------------------------------------
alter table public.community_post_likes enable row level security;

drop policy if exists community_post_likes_select_anon on public.community_post_likes;
create policy community_post_likes_select_anon
  on public.community_post_likes
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate, references, trigger
  on public.community_post_likes from anon, authenticated;
grant select on public.community_post_likes to anon, authenticated;

-- 3) like counter RPC: service_role only -------------------------------------
-- SECURITY DEFINER, so an anon EXECUTE grant let anyone bump
-- community_posts.likes without inserting a like row.
revoke all on function public.increment_community_post_likes(uuid) from public;
revoke all on function public.increment_community_post_likes(uuid) from anon, authenticated;
grant execute on function public.increment_community_post_likes(uuid) to service_role;

commit;

-- Verification (run after commit)
--   select c.relname, c.relrowsecurity
--     from pg_class c join pg_namespace n on n.oid = c.relnamespace
--    where n.nspname = 'public'
--      and c.relname in ('community_posts', 'community_post_likes');
--   select tablename, policyname, cmd, roles from pg_policies
--    where schemaname = 'public'
--      and tablename in ('community_posts', 'community_post_likes');
