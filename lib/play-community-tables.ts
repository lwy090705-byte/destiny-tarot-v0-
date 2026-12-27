import { IS_PLAYSTORE } from '@/lib/platform'

/**
 * 커뮤니티 테이블 선택 — Play 판은 완전히 분리된 play_community_* 테이블만 쓴다.
 *
 *  - Pi 본진(IS_PLAYSTORE=false): 지금까지 그대로 community_posts / community_comments /
 *    community_post_likes / community_reports 를 쓴다(구조·데이터 무변경).
 *  - Play 판(IS_PLAYSTORE=true): play_community_posts / play_community_comments /
 *    play_community_post_likes / play_community_reports 만 조회·작성·좋아요·댓글·삭제·신고한다.
 *    → Pi 본진 글(중국어 등)이 Play 판에 1건도 섞이지 않는다(supabase/play_admin_dashboard.sql).
 */
export const PLAY_COMMUNITY = IS_PLAYSTORE
  ? ({
      posts: 'play_community_posts',
      comments: 'play_community_comments',
      likes: 'play_community_post_likes',
      reports: 'play_community_reports',
      incrementLikesRpc: 'play_increment_post_likes',
      adjustCommentsRpc: 'play_adjust_post_comments',
    } as const)
  : ({
      posts: 'community_posts',
      comments: 'community_comments',
      likes: 'community_post_likes',
      reports: 'community_reports',
      incrementLikesRpc: 'increment_community_post_likes',
      adjustCommentsRpc: 'adjust_community_post_comments',
    } as const)
