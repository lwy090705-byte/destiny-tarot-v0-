-- =============================================================================
-- community_post_likes — 1인 1표 중복 정리 + DB 잠금
-- File: supabase/community_post_likes_dedupe_lock.sql
-- =============================================================================
-- 상황(2026-12-13 실서버 dblfdsxkedudptgisaid):
--   community_post_likes 1,605행 / (post_id, user_code) 고유 1,401쌍
--   → 중복 57쌍에 초과 204행. `likes` 카운터 48개 글이 실제 좋아요 수와 불일치.
--   → 유니크 인덱스가 없어 같은 사용자가 같은 글에 무한히 좋아요를 넣을 수 있었음.
--
-- 이미 끝난 부분(2026-12-13, PostgREST DML로 적용):
--   · 중복 204행 삭제 → 1,401행 = 1,401쌍 (중복 0)
--   · community_posts.likes 48건을 실제 고유 좋아요 수로 재계산 → 총 1,593 → 1,401
--
-- 이 파일은 남은 두 가지를 한 트랜잭션으로 처리한다. 재실행해도 안전하다.
--   1) 혹시 그 사이 다시 쌓인 중복을 정리 (가장 이른 좋아요 1건만 남김)
--   2) (post_id, user_code) 유니크 인덱스로 DB 차원 잠금
-- 이 파일은 2026-12-13 13:32 KST Supabase 대시보드 SQL Editor에서 아래 SQL이 그대로 실행되어
--   community_post_likes_post_user_idx 유니크 인덱스가 생성된 기록이다(재실행 안전).
-- 실행 위치: Supabase SQL Editor (postgres 역할) 또는 Management API
--   POST https://api.supabase.com/v1/projects/dblfdsxkedudptgisaid/database/query
-- =============================================================================

BEGIN;

-- 1) 중복 정리 — (post_id, user_code)당 created_at/id가 가장 이른 1행만 남긴다.
DELETE FROM public.community_post_likes AS a
USING public.community_post_likes AS b
WHERE a.post_id = b.post_id
  AND upper(btrim(a.user_code)) = upper(btrim(b.user_code))
  AND (a.created_at, a.id) > (b.created_at, b.id);

-- 2) 카운터를 실제 고유 좋아요 수와 일치시킨다.
UPDATE public.community_posts AS p
SET likes = x.cnt
FROM (
  SELECT post_id, count(*)::integer AS cnt
  FROM public.community_post_likes
  GROUP BY post_id
) AS x
WHERE p.id = x.post_id
  AND p.likes IS DISTINCT FROM x.cnt;

-- 좋아요 행이 하나도 없는 글은 0으로 맞춘다.
UPDATE public.community_posts AS p
SET likes = 0
WHERE p.likes IS DISTINCT FROM 0
  AND NOT EXISTS (
    SELECT 1 FROM public.community_post_likes AS l WHERE l.post_id = p.id
  );

-- 3) 1인 1표 잠금 — 같은 (post_id, user_code)는 두 번 들어갈 수 없다.
CREATE UNIQUE INDEX IF NOT EXISTS community_post_likes_post_user_idx
  ON public.community_post_likes (post_id, user_code);

COMMIT;

-- 확인용
-- SELECT count(*) AS rows, count(DISTINCT (post_id, upper(btrim(user_code)))) AS pairs
--   FROM public.community_post_likes;                       -- 두 값이 같아야 함
-- SELECT count(*) FROM public.community_posts p
--   WHERE p.likes IS DISTINCT FROM (SELECT count(*) FROM public.community_post_likes l WHERE l.post_id = p.id);
--                                                            -- 0이어야 함
-- SELECT indexdef FROM pg_indexes
--   WHERE tablename = 'community_post_likes';                -- community_post_likes_post_user_idx (UNIQUE)
