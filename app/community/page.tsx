"use client"
import { AdSlot } from '@/components/ad-slot'

import { useState, useRef, useCallback, useEffect } from "react"
import { ArrowLeft, Heart, MessageCircle, ThumbsUp, Star, Flame, Plus, Search, X, Trash2, EyeOff, Eye, MoreVertical, Flag, Ban, ShieldAlert, UserX } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/language-context"
import { useUser } from "@/lib/user-context"
import { useMasterAccess } from "@/lib/use-master-access"
import { usePoints } from "@/lib/points-context"
import { APP_ROUTES } from "@/lib/app-routes"
import {
  normalizeAuthorKey,
  resolveAuthorDisplayMeta,
  type AuthorDisplayMeta,
} from "@/lib/community-author-display"
import { getLevelTitleKo } from "@/lib/level-system"
import { fetchAuthorDisplayMetaByNicknames, invalidateAuthorMetaForNickname } from "@/lib/supabase-profile-level-titles"
import { CommunityAuthorMeta } from "@/components/community-author-meta"
import type { CommunityCategoryKey } from "@/lib/community-sample-posts"
import {
  deleteCommunityComment,
  fetchCommunityCommentsByPostId,
  hideCommunityComment,
  insertCommunityComment,
  mapCommentRowToView,
  type CommunityCommentView,
} from "@/lib/supabase-community-comments"
import {
  fetchLikedPostIdsForUser,
  likeCommunityPost,
} from "@/lib/supabase-community-likes"
import {
  COMMUNITY_POSTS_PAGE_SIZE,
  deleteCommunityPost,
  fetchCommunityPosts,
  fetchRecommendedCommunityPosts,
  formatCommunityPostDate,
  hideCommunityPost,
  insertCommunityPost,
  normalizeCategoryKey,
  unhideCommunityPost,
  type CommunityPostRow,
} from "@/lib/supabase-community-posts"
import { IS_PLAYSTORE } from "@/lib/platform"
import { useBackLayer } from "@/lib/back-nav"
import { isBlockedCommunityText } from "@/lib/community-content-filter"
import {
  getCommunitySeedPosts,
  type CommunitySeedPost,
} from "@/lib/community-playstore-seed-posts"
import {
  addBlockedAuthor,
  isAuthorBlocked,
  loadBlockedAuthors,
  removeBlockedAuthor,
  reportCommunityContent,
  type CommunityReportReason,
} from "@/lib/community-ugc-client"

const PAGE_SIZE = 10

/** Play 빌드에서 실제 글이 이보다 적으면 씨앗 글을 함께 보여 준다. */
const SEED_MIN_POSTS = 6

/**
 * '추천글' 기준 좋아요 수.
 * 본진은 80 이지만 Play 빌드는 아직 글이 적어 80 을 넘는 글이 없으므로,
 * 비어 보이지 않게 8 로 낮춰 좋아요 순으로 보여 준다.
 */
const RECOMMENDED_MIN_LIKES = IS_PLAYSTORE ? 8 : 80

const REPORT_REASONS: CommunityReportReason[] = [
  'spam',
  'inappropriate',
  'abuse',
  'privacy',
]

/**
 * 시안 1000041926 상단 히어로 문구 — 17개국어.
 * (기존 i18n 키는 그대로 두고, 이 화면의 히어로 문구만 이 파일에서 관리한다.)
 */
const HERO_COPY: Record<string, { title: string; sub: string }> = {
  ko: { title: '운세·일상·소통', sub: '운세 이야기부터 일상 수다까지 자유롭게 나눠요!' },
  en: { title: 'Fortune · Daily · Talk', sub: 'From fortune talk to everyday chat, share freely!' },
  ja: { title: '運勢・日常・交流', sub: '運勢の話から日常のおしゃべりまで自由に共有しましょう！' },
  zh: { title: '运势·日常·交流', sub: '从运势话题到日常闲聊，自由分享吧！' },
  es: { title: 'Fortuna · Vida · Charla', sub: '¡Comparte libremente desde temas de fortuna hasta charlas cotidianas!' },
  fr: { title: 'Fortune · Quotidien · Échanges', sub: 'Partagez librement, des sujets de fortune aux discussions du quotidien !' },
  de: { title: 'Glück · Alltag · Austausch', sub: 'Teile dich frei aus – von Glücksthemen bis zum Alltagsgeplauder!' },
  pt: { title: 'Fortuna · Dia a dia · Conversa', sub: 'Compartilhe livremente, de assuntos de fortuna a papos do cotidiano!' },
  hi: { title: 'भाग्य · रोज़मर्रा · संवाद', sub: 'भाग्य की बातों से लेकर रोज़मर्रा की चर्चा तक, खुलकर साझा करें!' },
  vi: { title: 'Vận mệnh · Đời thường · Trò chuyện', sub: 'Từ chuyện vận mệnh đến tán gẫu hằng ngày, hãy chia sẻ thoải mái!' },
  th: { title: 'โชคชะตา · ชีวิตประจำวัน · สนทนา', sub: 'แชร์ได้อย่างอิสระ ตั้งแต่เรื่องโชคชะตาจนถึงเรื่องราวในชีวิตประจำวัน!' },
  id: { title: 'Ramalan · Sehari-hari · Obrolan', sub: 'Berbagi bebas, dari cerita ramalan sampai obrolan sehari-hari!' },
  tl: { title: 'Kapalaran · Araw-araw · Usapan', sub: 'Malayang magbahagi, mula sa usapan ng kapalaran hanggang pang-araw-araw!' },
  tr: { title: 'Fal · Günlük · Sohbet', sub: 'Fal sohbetlerinden günlük muhabbete kadar özgürce paylaşın!' },
  ar: { title: 'الحظ · اليوميات · الحوار', sub: 'شارك بحرية، من أحاديث الحظ إلى دردشة الحياة اليومية!' },
  bn: { title: 'ভাগ্য · দৈনন্দিন · আড্ডা', sub: 'ভাগ্যের গল্প থেকে দৈনন্দিন আড্ডা—নির্বিঘ্নে শেয়ার করুন!' },
  ru: { title: 'Судьба · Будни · Общение', sub: 'Делитесь свободно — от разговоров о судьбе до повседневных бесед!' },
}


type Post = {
  id: string
  title: string
  author: string
  date: string
  createdAt: string
  likes: number
  comments: number
  categoryKey: CommunityCategoryKey
  preview: string
  content: string
  isRecommended?: boolean
  isHidden?: boolean
  /** Play 빌드의 씨앗 글(서버 저장 없음) */
  isSeed?: boolean
}

type ReportTarget = {
  type: 'post' | 'comment'
  id: string
  author: string
  preview?: string
}

type SearchField = "title" | "author"

function isAuthorMatch(author: string, nickname: string | undefined): boolean {
  const nick = nickname?.trim()
  if (!nick) return false
  return author.trim() === nick
}

function mapRowToPost(row: CommunityPostRow, recommendedMinLikes = 80): Post {
  const categoryKey = normalizeCategoryKey(row.category)
  const content = row.content ?? ""
  const likes = Number(row.likes) || 0
  const comments = Number(row.comments_count) || 0
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    date: formatCommunityPostDate(row.created_at),
    createdAt: row.created_at,
    likes,
    comments,
    categoryKey,
    content,
    preview: content.length > 100 ? `${content.substring(0, 100)}...` : content,
    isRecommended: likes >= recommendedMinLikes,
    isHidden: row.is_hidden,
  }
}

function mapSeedToPost(seed: CommunitySeedPost): Post {
  const created = new Date(Date.now() - seed.daysAgo * 86_400_000).toISOString()
  return {
    id: seed.id,
    title: seed.title,
    author: seed.author,
    date: created.slice(0, 10),
    createdAt: created,
    likes: seed.likes,
    comments: seed.comments,
    categoryKey: seed.categoryKey,
    content: seed.content,
    preview: seed.content.length > 100 ? `${seed.content.substring(0, 100)}...` : seed.content,
    isSeed: true,
  }
}

function canDeletePost(
  post: Post,
  appNickname: string | null | undefined,
  isMaster: boolean
): boolean {
  if (isMaster) return true
  if (!appNickname) return false
  return isAuthorMatch(post.author, appNickname)
}

function canDeleteComment(
  comment: CommunityCommentView,
  appNickname: string | null | undefined,
  isMaster: boolean
): boolean {
  if (isMaster) return true
  if (!appNickname) return false
  return isAuthorMatch(comment.author, appNickname)
}

function ContentActionsMenu({
  labelMore,
  labelReport,
  labelBlock,
  onReport,
  onBlock,
  align = 'right',
}: {
  labelMore: string
  labelReport: string
  labelBlock: string
  onReport: () => void
  onBlock: () => void
  align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)
  // 폰 뒤로가기 → 열린 더보기 메뉴를 닫는다.
  useBackLayer(open, () => setOpen(false))
  return (
    <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label={labelMore}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="p-1 -m-1 rounded-full active:scale-95"
        style={{ color: '#c6cdf0' }}
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-label={labelMore}
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-20 cursor-default"
          />
          <div
            role="menu"
            className={`absolute top-6 z-30 w-40 overflow-hidden rounded-xl ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
            style={{ background: 'linear-gradient(165deg,#141e58 0%,#0b1244 60%,#070b30 100%)', border: '1px solid rgba(245,208,111,0.45)', boxShadow: '0 14px 34px rgba(2,0,10,0.7)' }}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onReport()
              }}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs hover:bg-white/[0.06]"
              style={{ color: '#e2e7fb' }}
            >
              <Flag className="h-3.5 w-3.5" style={{ color: '#f5d06f' }} />
              {labelReport}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onBlock()
              }}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs hover:bg-white/[0.06]"
              style={{ color: '#e2e7fb', borderTop: '1px solid rgba(212,175,55,0.16)' }}
            >
              <Ban className="h-3.5 w-3.5" style={{ color: '#ff9e9e' }} />
              {labelBlock}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function PostCard({
  post,
  authorMeta,
  onLike,
  onSelect,
  onReport,
  onBlock,
  isUserLiked,
  t,
}: {
  post: Post
  authorMeta: AuthorDisplayMeta
  onLike: (id: string) => void
  onSelect: (post: Post) => void
  onReport: (post: Post) => void
  onBlock: (post: Post) => void
  isUserLiked: boolean
  t: (k: string) => string
}) {
  return (
    <div
      onClick={() => onSelect(post)}
      className="lg-glass p-4 hover:brightness-110 transition-all cursor-pointer"
      data-testid="community-post-card"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <CommunityAuthorMeta
            author={post.author}
            date={post.date}
            meta={authorMeta}
            className="mb-1.5"
            trailing={
              <>
                {post.isHidden && (
                  <span className="lg-chip lg-chip-rose">
                    {t('community.hiddenBadge')}
                  </span>
                )}
                {post.isRecommended && (
                  <span className="lg-chip lg-chip-rose items-center gap-1">
                    <Star className="h-2.5 w-2.5" />
                    {t('community.recommendedBadge')}
                  </span>
                )}
              </>
            }
          />
          <h3 className="font-bold text-[15.5px] leading-snug line-clamp-2 mb-1" style={{ color: '#f3f5ff' }}>{post.title}</h3>
        </div>
        <ContentActionsMenu
          labelMore={t('community.more')}
          labelReport={t('community.report')}
          labelBlock={t('community.block')}
          onReport={() => onReport(post)}
          onBlock={() => onBlock(post)}
        />
      </div>
      <p className="text-[12.5px] leading-snug line-clamp-2 mb-2.5" style={{ color: '#c6cdf0' }}>{post.preview}</p>
      <div className="flex items-center justify-end">
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onLike(post.id)
            }}
            className="flex items-center gap-1 transition-all active:scale-95"
            style={{ color: isUserLiked ? '#ff8fa3' : '#d78aa0' }}
          >
            <Heart className={`h-3.5 w-3.5 ${isUserLiked ? 'fill-current' : ''}`} />
            <span className="text-xs font-semibold">{post.likes}</span>
          </button>
          <div className="flex items-center gap-1" style={{ color: '#aeb9ff' }}>
            <MessageCircle className="h-3.5 w-3.5" />
            <span className="text-xs">{post.comments}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function getPostAuthorName(nickname: string | undefined, anonymousLabel: string): string {
  const trimmed = nickname?.trim()
  return trimmed ? trimmed : anonymousLabel
}

export default function CommunityPage() {
  const { t, language } = useLanguage()
  const heroCopy = HERO_COPY[language] ?? HERO_COPY.ko
  const { user } = useUser()
  const { isMaster, isLoading: masterLoading } = useMasterAccess()
  const [mutateNotice, setMutateNotice] = useState<string | null>(null)
  // Google Play UGC: 신고·차단
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)
  const [blockedAuthors, setBlockedAuthors] = useState<string[]>([])
  const [seedPosts, setSeedPosts] = useState<Post[]>([])
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null)
  const [reportReason, setReportReason] = useState<CommunityReportReason | null>(null)
  const [reportSubmitting, setReportSubmitting] = useState(false)
  const [ugcNotice, setUgcNotice] = useState<string | null>(null)
  const [showBlockedModal, setShowBlockedModal] = useState(false)
  const { points } = usePoints()
  const postAuthor = getPostAuthorName(user?.nickname, t("community.anonymous"))
  const currentNickname = user?.nickname?.trim() ?? ""
  const currentUserCode = user?.referralCode?.trim().toUpperCase() ?? ""
  const [posts, setPosts] = useState<Post[]>([])
  const [postsLoading, setPostsLoading] = useState(true)
  const [serverHasMore, setServerHasMore] = useState(true)
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set())
  const [activeTab, setActiveTab] = useState<'latest' | 'recommended'>('latest')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchField, setSearchField] = useState<SearchField>("title")
  const [likeNotice, setLikeNotice] = useState<string | null>(null)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [showWriteModal, setShowWriteModal] = useState(false)
  const [newPostTitle, setNewPostTitle] = useState('')
  const [newPostContent, setNewPostContent] = useState('')
  const [newPostCategory, setNewPostCategory] = useState<CommunityCategoryKey>('other')
  const [isSubmittingPost, setIsSubmittingPost] = useState(false)
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [comments, setComments] = useState<CommunityCommentView[]>([])
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [authorMetaMap, setAuthorMetaMap] = useState<Record<string, AuthorDisplayMeta>>({})
  const loaderRef = useRef<HTMLDivElement>(null)
  /** Sync guard: React state alone cannot block rapid double-clicks before re-render. */
  const isSubmittingPostRef = useRef(false)
  const isSubmittingCommentRef = useRef(false)
  const postsOffsetRef = useRef(0)
  const lastPostsFetchAtRef = useRef(0)
  const softRefreshRef = useRef(false)
  const postsLoadingMoreRef = useRef(false)
  const serverHasMoreRef = useRef(true)
  const recommendedLoadedRef = useRef(false)
  const authorMetaKeysRef = useRef<Set<string>>(new Set())
  const POSTS_REFETCH_COOLDOWN_MS = 60_000

  // 폰 뒤로가기 → 열린 시트·모달(상세·이미지, 글쓰기, 신고, 차단 목록)을 위에서부터 닫는다.
  useBackLayer(!!selectedPost, () => {
    setSelectedPost(null)
    setComments([])
    setCommentText('')
    setMutateNotice(null)
  })
  useBackLayer(showWriteModal, () => setShowWriteModal(false))
  useBackLayer(!!reportTarget, () => {
    setReportTarget(null)
    setReportReason(null)
  })
  useBackLayer(showBlockedModal, () => setShowBlockedModal(false))

  const defaultLevelTitle = getLevelTitleKo(6)

  // 이 기기에서 차단한 작성자 불러오기
  useEffect(() => {
    setBlockedAuthors(loadBlockedAuthors())
  }, [])

  // 신고·차단 안내는 잠시 뒤 사라진다
  useEffect(() => {
    if (!ugcNotice) return
    const timer = window.setTimeout(() => setUgcNotice(null), 5000)
    return () => window.clearTimeout(timer)
  }, [ugcNotice])

  const getAuthorMeta = useCallback(
    (author: string): AuthorDisplayMeta => {
      const key = normalizeAuthorKey(author)
      return (
        authorMetaMap[key] ??
        resolveAuthorDisplayMeta(author, undefined, defaultLevelTitle)
      )
    },
    [authorMetaMap, defaultLevelTitle]
  )

  const refreshAuthorMeta = useCallback(
    async (authors: string[], opts?: { forceKeys?: string[] }) => {
      const unique = [...new Set(authors.map((a) => a.trim()).filter(Boolean))]
      if (unique.length === 0) return

      const force = new Set((opts?.forceKeys ?? []).map(normalizeAuthorKey))
      const missing = unique.filter((a) => {
        const key = normalizeAuthorKey(a)
        if (force.has(key)) return true
        return !authorMetaKeysRef.current.has(key)
      })
      if (missing.length === 0) return

      for (const a of missing) {
        authorMetaKeysRef.current.add(normalizeAuthorKey(a))
      }

      const map = await fetchAuthorDisplayMetaByNicknames(missing, defaultLevelTitle)
      setAuthorMetaMap((prev) => ({ ...prev, ...map }))
    },
    [defaultLevelTitle]
  )

  const loadPostsFromSupabase = useCallback(
    async (mode: "replace" | "append" = "replace") => {
      if (mode === "replace") {
        if (!softRefreshRef.current) setPostsLoading(true)
        postsOffsetRef.current = 0
        setServerHasMore(true)
      } else if (postsLoadingMoreRef.current || !serverHasMoreRef.current) {
        return
      }

      if (mode === "append") postsLoadingMoreRef.current = true

      try {
        const offset = mode === "replace" ? 0 : postsOffsetRef.current
        // Play 빌드: Pi 언급·포인트 항의·스팸 글은 화면에 올리지 않는다.
        // 걸러 낸 만큼 다음 페이지를 더 읽어 목록을 채운다.
        const collected: CommunityPostRow[] = []
        let cursor = offset
        let exhausted = false
        const maxPages = IS_PLAYSTORE ? 6 : 1
        for (let page = 0; page < maxPages; page += 1) {
          const batch = await fetchCommunityPosts({
            includeHidden: isMaster,
            limit: COMMUNITY_POSTS_PAGE_SIZE,
            offset: cursor,
          })
          cursor += batch.length
          for (const row of batch) {
            if (!IS_PLAYSTORE || !isBlockedCommunityText(row)) collected.push(row)
          }
          if (batch.length < COMMUNITY_POSTS_PAGE_SIZE) {
            exhausted = true
            break
          }
          if (!IS_PLAYSTORE) break
          if (collected.length >= COMMUNITY_POSTS_PAGE_SIZE) break
        }
        const rows = collected

        const seen = new Set<string>()
        const mapped = rows
          .map((row) => mapRowToPost(row, RECOMMENDED_MIN_LIKES))
          .filter((p) => {
            if (seen.has(p.id)) return false
            seen.add(p.id)
            return true
          })

        const hasMorePosts = !exhausted
        setServerHasMore(hasMorePosts)
        serverHasMoreRef.current = hasMorePosts
        postsOffsetRef.current = cursor

        if (mode === "append") {
          setPosts((prev) => {
            const ids = new Set(prev.map((p) => p.id))
            return [...prev, ...mapped.filter((p) => !ids.has(p.id))]
          })
        } else {
          setPosts(mapped)
          lastPostsFetchAtRef.current = Date.now()
        }
      } catch {
        if (mode === "replace") setPosts([])
      } finally {
        if (mode === "replace") {
          setPostsLoading(false)
          setHasLoadedOnce(true)
        }
        softRefreshRef.current = false
        postsLoadingMoreRef.current = false
      }
    },
    [isMaster]
  )

  const loadRecommendedIfNeeded = useCallback(async () => {
    if (recommendedLoadedRef.current) return
    recommendedLoadedRef.current = true
    try {
      const rows = await fetchRecommendedCommunityPosts({
        includeHidden: isMaster,
        limit: COMMUNITY_POSTS_PAGE_SIZE,
      })
      const mapped = rows
        .filter((row) => !IS_PLAYSTORE || !isBlockedCommunityText(row))
        .map((row) => mapRowToPost(row, RECOMMENDED_MIN_LIKES))
      setPosts((prev) => {
        const ids = new Set(prev.map((p) => p.id))
        const extras = mapped.filter((p) => !ids.has(p.id))
        return extras.length === 0 ? prev : [...prev, ...extras]
      })
    } catch {
      recommendedLoadedRef.current = false
    }
  }, [isMaster])

  // Wait for master hydration so we do not fetch twice (anon then master)
  useEffect(() => {
    if (masterLoading) return
    recommendedLoadedRef.current = false
    void loadPostsFromSupabase("replace")
  }, [loadPostsFromSupabase, masterLoading])

  // Single author-meta effect — only fetch missing nicknames
  useEffect(() => {
    const authors = [
      ...posts.map((p) => p.author),
      ...comments.map((c) => c.author),
    ]
    if (currentNickname) authors.push(currentNickname)
    if (authors.length === 0) return
    void refreshAuthorMeta(authors)
  }, [posts, comments, currentNickname, refreshAuthorMeta])

  // Points change: refresh ONLY current user's author meta (skip initial mount)
  const skipInitialPointsMetaRef = useRef(true)
  useEffect(() => {
    if (!currentNickname) return
    if (skipInitialPointsMetaRef.current) {
      skipInitialPointsMetaRef.current = false
      return
    }
    const key = normalizeAuthorKey(currentNickname)
    authorMetaKeysRef.current.delete(key)
    invalidateAuthorMetaForNickname(currentNickname)
    void refreshAuthorMeta([currentNickname], { forceKeys: [currentNickname] })
  }, [points, currentNickname, refreshAuthorMeta])

  // Tab focus: cooldown soft refresh (stable listener — no duplicate registrations)
  const loadPostsRef = useRef(loadPostsFromSupabase)
  loadPostsRef.current = loadPostsFromSupabase

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return
      const now = Date.now()
      if (now - lastPostsFetchAtRef.current < POSTS_REFETCH_COOLDOWN_MS) return
      softRefreshRef.current = true
      void loadPostsRef.current("replace")
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => document.removeEventListener("visibilitychange", onVisible)
  }, [])

  useEffect(() => {
    if (activeTab === "recommended") {
      void loadRecommendedIfNeeded()
    }
  }, [activeTab, loadRecommendedIfNeeded])

  const loadLikedPostIds = useCallback(async () => {
    if (!currentNickname && !currentUserCode) {
      setLikedPostIds(new Set())
      return
    }
    try {
      const ids = await fetchLikedPostIdsForUser({
        user_code: currentUserCode,
        nickname: currentNickname || postAuthor,
      })
      setLikedPostIds(new Set(ids))
    } catch {
      setLikedPostIds(new Set())
    }
  }, [currentNickname, currentUserCode, postAuthor])

  useEffect(() => {
    void loadLikedPostIds()
  }, [loadLikedPostIds])

  const loadCommentsForPost = useCallback(
    async (postId: string) => {
      try {
        const rows = await fetchCommunityCommentsByPostId(postId, {
          includeHidden: isMaster,
        })
        const visibleRows = IS_PLAYSTORE
          ? rows.filter(
              (row) =>
                !isBlockedCommunityText({
                  content: row.content,
                  author: row.author,
                })
            )
          : rows
        setComments(visibleRows.map(mapCommentRowToView))

        // 걸러 낸 댓글이 있으면 댓글 수를 실제로 보이는 개수로 맞춘다
        if (IS_PLAYSTORE && visibleRows.length !== rows.length) {
          const shownCount = visibleRows.length
          setPosts((prev) =>
            prev.map((p) => (p.id === postId ? { ...p, comments: shownCount } : p))
          )
          setSelectedPost((prev) =>
            prev && prev.id === postId ? { ...prev, comments: shownCount } : prev
          )
        }
      } catch {
        setComments([])
      }
    },
    [isMaster]
  )

  useEffect(() => {
    if (!selectedPost) {
      setComments([])
      return
    }
    // 씨앗 글은 서버에 없으므로 댓글을 불러오지 않는다
    if (selectedPost.isSeed) {
      setComments([])
      return
    }
    void loadCommentsForPost(selectedPost.id)
  }, [selectedPost?.id, loadCommentsForPost, isMaster])

  // Play 빌드에서 남은 글이 너무 적으면 씨앗 글을 채운다(서버 저장 없음)
  const seedSourceRef = useRef('')
  useEffect(() => {
    if (!IS_PLAYSTORE) {
      if (seedSourceRef.current !== '') {
        seedSourceRef.current = ''
        setSeedPosts([])
      }
      return
    }
    const needSeeds = hasLoadedOnce && posts.length < SEED_MIN_POSTS
    const key = needSeeds ? language : ''
    if (seedSourceRef.current === key) return
    seedSourceRef.current = key
    setSeedPosts(needSeeds ? getCommunitySeedPosts(language).map(mapSeedToPost) : [])
  }, [posts.length, hasLoadedOnce, language])

  const updatePostLikesInState = (postId: string, likes: number) => {
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes } : p)))
    setSeedPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes } : p)))
    setSelectedPost((prev) => (prev?.id === postId ? { ...prev, likes } : prev))
  }

  const handleLike = async (id: string) => {
    if (!currentNickname && !currentUserCode) return

    // 씨앗 글은 서버에 없으니 이 화면에서만 좋아요를 센다
    const seed = seedPosts.find((p) => p.id === id)
    if (seed) {
      if (isPostLikedByUser(id)) {
        setLikeNotice(t("community.alreadyLiked"))
        return
      }
      setLikedPostIds((prev) => new Set([...prev, id]))
      updatePostLikesInState(id, seed.likes + 1)
      setLikeNotice(null)
      return
    }

    const post = posts.find((p) => p.id === id)

    try {
      const result = await likeCommunityPost(id, {
        user_code: currentUserCode,
        nickname: currentNickname || postAuthor,
      })

      if (result.status === "already_liked") {
        setLikeNotice(t("community.alreadyLiked"))
        return
      }

      if (result.status === "failed") return

      setLikedPostIds((prev) => new Set([...prev, id]))
      const likes =
        result.likes != null
          ? result.likes
          : post
            ? post.likes + 1
            : undefined
      if (likes != null) {
        updatePostLikesInState(id, likes)
      }
      setLikeNotice(null)
    } catch (err) {
      console.error("[community] like error", err)
    }
  }

  const isPostLikedByUser = (postId: string) => likedPostIds.has(postId)

  const handleDeletePost = async () => {
    if (!selectedPost || masterLoading) return
    if (!canDeletePost(selectedPost, currentNickname, isMaster)) return

    try {
      // Likes/comments cascade is handled server-side in post-mutate (service role).
      const result = await deleteCommunityPost(selectedPost.id, currentNickname)
      if (!result.ok) {
        console.error('[community] delete post failed', result)
        setMutateNotice(`[${result.status}] ${result.message}`)
        return
      }
      console.log('[community] delete post success', { postId: selectedPost.id })
      setMutateNotice(null)

      setPosts((prev) => prev.filter((p) => p.id !== selectedPost.id))
      setLikedPostIds((prev) => {
        const next = new Set(prev)
        next.delete(selectedPost.id)
        return next
      })
      setSelectedPost(null)
      setComments([])
      setCommentText("")
    } catch (err) {
      console.error("[community] delete post error", err)
      setMutateNotice('삭제 중 오류가 발생했습니다.')
    }
  }

  const handleHidePost = async () => {
    if (!selectedPost || masterLoading || !isMaster) return

    try {
      const result = await hideCommunityPost(
        selectedPost.id,
        currentNickname
      )
      if (!result.ok) {
        console.error('[community] hide post failed', result)
        setMutateNotice(`[${result.status}] ${result.message}`)
        return
      }
      console.log('[community] hide post success', { postId: selectedPost.id })
      setMutateNotice(null)

      setPosts((prev) => prev.filter((p) => p.id !== selectedPost.id))
      setSelectedPost(null)
      setComments([])
      setCommentText("")
    } catch (err) {
      console.error('[community] hide post error', err)
      setMutateNotice('숨김 처리 중 오류가 발생했습니다.')
    }
  }

  const handleUnhidePost = async () => {
    if (!selectedPost || masterLoading || !isMaster) return

    try {
      const result = await unhideCommunityPost(selectedPost.id, currentNickname)
      if (!result.ok) {
        setMutateNotice(`[${result.status}] ${result.message}`)
        return
      }
      setPosts((prev) =>
        prev.map((p) =>
          p.id === selectedPost.id ? { ...p, isHidden: false } : p
        )
      )
      setMutateNotice(null)
    } catch {
      setMutateNotice('숨김 해제 중 오류가 발생했습니다.')
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!selectedPost || masterLoading) return
    const target = comments.find((c) => c.id === commentId)
    if (!target || !canDeleteComment(target, currentNickname, isMaster)) return

    try {
      const result = await deleteCommunityComment(commentId, currentNickname)
      if (!result.ok) {
        console.error('[community] delete comment failed', result)
        setMutateNotice(`[${result.status}] ${result.message}`)
        return
      }
      console.log('[community] delete comment success', { commentId })
      setMutateNotice(null)

      setComments((prev) => prev.filter((c) => c.id !== commentId))
      setPosts((prev) =>
        prev.map((p) =>
          p.id === selectedPost.id ? { ...p, comments: Math.max(0, p.comments - 1) } : p
        )
      )
      setSelectedPost((prev) =>
        prev ? { ...prev, comments: Math.max(0, prev.comments - 1) } : null
      )
    } catch (err) {
      console.error("[community] delete comment error", err)
      setMutateNotice('댓글 삭제 중 오류가 발생했습니다.')
    }
  }

  const handleHideComment = async (commentId: string) => {
    if (!selectedPost || masterLoading || !isMaster) return
    const target = comments.find((c) => c.id === commentId)
    if (!target) return

    try {
      const result = await hideCommunityComment(commentId, currentNickname)
      if (!result.ok) {
        console.error('[community] hide comment failed', result)
        setMutateNotice(`[${result.status}] ${result.message}`)
        return
      }
      console.log('[community] hide comment success', { commentId })
      setMutateNotice(null)

      setComments((prev) => prev.filter((c) => c.id !== commentId))
    } catch (err) {
      console.error('[community] hide comment error', err)
      setMutateNotice('댓글 숨김 중 오류가 발생했습니다.')
    }
  }

  const openReport = (target: ReportTarget) => {
    setReportTarget(target)
    setReportReason(null)
  }

  const closeReport = () => {
    if (reportSubmitting) return
    setReportTarget(null)
    setReportReason(null)
  }

  const submitReport = async () => {
    if (!reportTarget || !reportReason || reportSubmitting) return
    setReportSubmitting(true)
    const ok = await reportCommunityContent({
      targetType: reportTarget.type,
      targetId: reportTarget.id,
      author: reportTarget.author,
      reason: reportReason,
      contentPreview: reportTarget.preview,
    })
    setReportSubmitting(false)
    setReportTarget(null)
    setReportReason(null)
    setUgcNotice(ok ? t('community.reportDone') : t('community.reportFailed'))
  }

  const blockAuthor = (author: string) => {
    const next = addBlockedAuthor(author)
    setBlockedAuthors(next)
    setUgcNotice(t('community.blockDone').replace('{name}', author))
    if (selectedPost && isAuthorBlocked(selectedPost.author, next)) {
      setSelectedPost(null)
      setComments([])
      setCommentText('')
    }
  }

  const unblockAuthor = (author: string) => {
    const next = removeBlockedAuthor(author)
    setBlockedAuthors(next)
    setUgcNotice(t('community.unblockDone'))
  }

  const reasonLabel = (reason: CommunityReportReason): string => {
    if (reason === 'spam') return t('community.reportSpam')
    if (reason === 'inappropriate') return t('community.reportInappropriate')
    if (reason === 'abuse') return t('community.reportAbuse')
    return t('community.reportPrivacy')
  }

  const matchesSearch = (post: Post) => {
    const q = searchQuery.trim()
    if (!q) return true
    if (searchField === "title") return post.title.includes(q)
    return post.author.includes(q)
  }

  const handleWritePost = async () => {
    if (isSubmittingPostRef.current) return

    const title = newPostTitle.trim()
    const content = newPostContent.trim()
    if (!title || !content) return

    isSubmittingPostRef.current = true
    setIsSubmittingPost(true)

    try {
      const inserted = await insertCommunityPost({
        title,
        content,
        category: newPostCategory,
        author: postAuthor,
      })

      if (inserted) {
        const mapped = mapRowToPost(inserted)
        setPosts((prev) =>
          prev.some((p) => p.id === mapped.id) ? prev : [mapped, ...prev]
        )
      } else {
        await loadPostsFromSupabase("replace")
      }

      await refreshAuthorMeta([postAuthor, ...posts.map((p) => p.author)])

      setNewPostTitle('')
      setNewPostContent('')
      setNewPostCategory('other')
      setShowWriteModal(false)
    } finally {
      isSubmittingPostRef.current = false
      setIsSubmittingPost(false)
    }
  }

  const handleAddComment = async () => {
    if (isSubmittingCommentRef.current) return

    const text = commentText.trim()
    if (!text || !selectedPost) return

    if (selectedPost.isSeed) {
      const localComment: CommunityCommentView = {
        id: `seed-comment-${Date.now()}`,
        author: postAuthor,
        date: formatCommunityPostDate(new Date().toISOString()),
        text,
        isHidden: false,
      }
      setComments((prev) => [...prev, localComment])
      setCommentText('')
      setSelectedPost((prev) => (prev ? { ...prev, comments: prev.comments + 1 } : null))
      setSeedPosts((prev) =>
        prev.map((p) => (p.id === selectedPost.id ? { ...p, comments: p.comments + 1 } : p))
      )
      return
    }

    isSubmittingCommentRef.current = true
    setIsSubmittingComment(true)

    try {
      const inserted = await insertCommunityComment({
        post_id: selectedPost.id,
        author: postAuthor,
        content: text,
      })

      if (!inserted) return

      const mapped = mapCommentRowToView(inserted)
      setComments((prev) =>
        prev.some((c) => c.id === mapped.id) ? prev : [...prev, mapped]
      )
      setCommentText('')
      setPosts((prev) =>
        prev.map((p) => (p.id === selectedPost.id ? { ...p, comments: p.comments + 1 } : p))
      )
      setSelectedPost((prev) => (prev ? { ...prev, comments: prev.comments + 1 } : null))

      await refreshAuthorMeta([
        postAuthor,
        inserted.author,
        ...comments.map((c) => c.author),
        selectedPost.author,
      ])
    } finally {
      isSubmittingCommentRef.current = false
      setIsSubmittingComment(false)
    }
  }

  // 차단한 작성자의 글은 목록에서 뺀다(해제하면 다시 보인다)
  const visibleSourcePosts = posts.filter((p) => !isAuthorBlocked(p.author, blockedAuthors))
  const visibleComments = comments.filter((c) => !isAuthorBlocked(c.author, blockedAuthors))

  const latestPosts = visibleSourcePosts
    .filter(matchesSearch)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const recommendedPosts = visibleSourcePosts
    .filter((p) => p.isRecommended && matchesSearch(p))
    .sort((a, b) => b.likes - a.likes)

  // Play 빌드에서 실제 글이 적을 때만 맨 아래에 씨앗 글을 붙인다
  const seedPostsForDisplay =
    activeTab === 'latest' && searchQuery.trim() === ''
      ? seedPosts.filter((p) => !isAuthorBlocked(p.author, blockedAuthors))
      : []

  const allDisplayPosts =
    activeTab === 'latest' ? [...latestPosts, ...seedPostsForDisplay] : recommendedPosts
  const displayPosts = allDisplayPosts.slice(0, visibleCount)
  const hasMoreLocal = visibleCount < allDisplayPosts.length
  const hasMore = hasMoreLocal || (activeTab === 'latest' && serverHasMore)

  // 탭이나 검색어 변경 시 visibleCount 초기화
  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [activeTab, searchQuery, searchField])

  // IntersectionObserver로 스크롤 시 자동 추가 로드 (+ server pagination)
  useEffect(() => {
    const node = loaderRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        if (hasMoreLocal) {
          setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, allDisplayPosts.length))
          return
        }
        if (activeTab === 'latest' && serverHasMore) {
          void loadPostsFromSupabase('append')
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(node)

    return () => {
      observer.unobserve(node)
      observer.disconnect()
    }
  }, [hasMoreLocal, allDisplayPosts.length, activeTab, serverHasMore, loadPostsFromSupabase])

  return (
    <div className="lg-page min-h-screen pb-24">
      {/* 헤더 */}
      <div className="lg-header sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href={APP_ROUTES.home} prefetch={false} translate="no" className="notranslate">
              <ArrowLeft className="h-6 w-6" style={{ color: '#f7e2a0' }} />
            </Link>
            <h1 className="text-xl font-extrabold lg-gold-text">{t('community.title')}</h1>
          </div>
          <Button size="sm" onClick={() => setShowWriteModal(true)} className="lg-btn-gold text-[13px] font-extrabold gap-1 px-4 h-8 rounded-full">
            <Plus className="h-3.5 w-3.5" />
            {t('community.writePost')}
          </Button>
        </div>
      </div>

      {/* 시안 1000041926 상단 히어로 — 타로 카드·수정구·초 (원본 픽셀 그대로) + HTML 문구 */}
      <section className="lg-hero max-w-lg mx-auto" style={{ minHeight: 218 }}>
        <img
          src="/v4-hero/community-hero.webp"
          alt=""
          aria-hidden="true"
          className="lg-hero-img"
          draggable={false}
        />
        <div
          className="relative z-10 flex items-center px-5"
          style={{ minHeight: 218, paddingTop: 22, paddingBottom: 38 }}
        >
          <div className="max-w-[62%]">
            <h2 className="lg-gold-text lg-hero-title text-[23px] font-extrabold leading-[1.2] tracking-[-0.01em]">
              {heroCopy.title}
              <br />
              {t('community.title')}
            </h2>
            <p
              className="mt-2 text-[12px] font-medium leading-[1.4] text-white/95"
              style={{ textShadow: '0 1px 4px rgba(3,6,26,0.85)' }}
            >
              {heroCopy.sub}
            </p>
          </div>
        </div>
        <div className="lg-hero-fade" aria-hidden="true" />
      </section>

      <div className="max-w-lg mx-auto px-4 pt-3 space-y-3.5">
        {/* Play 스토어 빌드: 커뮤니티 상단 AdMob 배너 자리 */}
        <AdSlot placement="community_list" className="!px-0" />

        {/* 안내 */}
        <div className="space-y-1.5 px-1">
          <p className="text-xs leading-relaxed" style={{ color: '#c6cdf0' }}>
            {t("community.guidelineWarning")}
          </p>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowBlockedModal(true)}
              data-testid="blocked-users-open"
              className="flex items-center gap-1 text-[11px] font-semibold"
              style={{ color: '#c6cdf0' }}
            >
              <UserX className="h-3.5 w-3.5" />
              {t('community.blockedTitle')}
              {blockedAuthors.length > 0 && (
                <span
                  className="rounded-full px-1.5 text-[10px] font-bold"
                  style={{ background: 'rgba(30,44,116,0.6)', color: '#cfd6ff', border: '1px solid rgba(130,150,255,0.45)' }}
                >
                  {blockedAuthors.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {ugcNotice && (
          <p
            role="status"
            data-testid="ugc-notice"
            className="rounded-xl px-3 py-2 text-xs lg-txt-em lg-panel-em"
          >
            {ugcNotice}
          </p>
        )}

        {/* 검색 */}
        <div className="flex gap-2 items-stretch">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: '#c6cdf0' }} />
            <input
              type="text"
              placeholder={t("community.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="lg-input w-full rounded-full pl-10 pr-4 py-3 text-[13.5px]"
            />
          </div>
          <select
            value={searchField}
            onChange={(e) => setSearchField(e.target.value as SearchField)}
            aria-label={t("community.search")}
            className="lg-input rounded-full shrink-0 w-[5.5rem] sm:w-[6.5rem] px-3 py-3 text-[13.5px] font-semibold text-center"
          >
            <option value="title">{t("community.searchByTitle")}</option>
            <option value="author">{t("community.searchByAuthor")}</option>
          </select>
        </div>

        {likeNotice && (
          <p className="text-xs px-1" style={{ color: '#f7e2a0' }}>{likeNotice}</p>
        )}

        {/* 탭 */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('latest')}
            className={`lg-tab flex-1 justify-center py-2.5 text-[13.5px] ${activeTab === 'latest' ? 'lg-tab-on-purple' : ''}`}
          >
            <Flame className="h-4 w-4" />
            {t('community.latest')}
          </button>
          <button
            onClick={() => setActiveTab('recommended')}
            className={`lg-tab flex-1 justify-center py-2.5 text-[13.5px] ${activeTab === 'recommended' ? 'lg-tab-on-purple' : ''}`}
          >
            <ThumbsUp className="h-4 w-4" />
            {t('community.recommended')}
          </button>
        </div>

        {/* 탭 소제목 */}
        {activeTab === 'recommended' && (
          <div className="flex items-center gap-2 font-semibold text-sm px-1" style={{ color: '#f7e2a0' }}>
            <Star className="h-4 w-4" />
            {t('community.recommendedWithCount').replace('{count}', String(recommendedPosts.length))}
          </div>
        )}

        {/* 게시글 목록 */}
        <div className="space-y-3">
          {displayPosts.length > 0 ? (
            displayPosts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                authorMeta={getAuthorMeta(post.author)}
                onLike={(id) => void handleLike(id)}
                onSelect={setSelectedPost}
                onReport={(target) =>
                  openReport({
                    type: 'post',
                    id: target.id,
                    author: target.author,
                    preview: target.content.slice(0, 120),
                  })
                }
                onBlock={(target) => blockAuthor(target.author)}
                isUserLiked={isPostLikedByUser(post.id)}
                t={t}
              />
            ))
          ) : !postsLoading ? (
            <div className="text-center py-12" style={{ color: '#98a0cb' }}>
              <MessageCircle className="h-10 w-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">{t('community.empty')}</p>
            </div>
          ) : null}

          {/* 무한 스크롤 센티널 */}
          <div ref={loaderRef} className="h-6 flex items-center justify-center">
            {hasMore && (
              <div className="flex items-center gap-2 text-xs py-2" style={{ color: '#98a0cb' }}>
                <div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: '#9a86ff', animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: '#9a86ff', animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: '#9a86ff', animationDelay: '300ms' }} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 글쓰기 모달 */}
      {showWriteModal && (
        <div className="lg-overlay fixed inset-0 flex items-end z-[70]">
          <div className="lg-sheet w-full rounded-t-3xl p-6 space-y-4 max-h-[85dvh] overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold lg-gold-text">{t('community.modalNewPost')}</h2>
              <button
                type="button"
                onClick={() => {
                  if (isSubmittingPost) return
                  setShowWriteModal(false)
                }}
                disabled={isSubmittingPost}
                className="disabled:opacity-40"
                style={{ color: '#98a0cb' }}
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium block mb-1" style={{ color: '#dde3fb' }}>{t('community.labelTitle')}</label>
                <input
                  type="text"
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  placeholder={t('community.placeholderTitle')}
                  maxLength={120}
                  disabled={isSubmittingPost}
                  className="lg-input w-full px-4 py-2 text-sm disabled:opacity-60"
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1" style={{ color: '#dde3fb' }}>{t('community.labelContent')}</label>
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder={t('community.placeholderContent')}
                  rows={6}
                  maxLength={5000}
                  disabled={isSubmittingPost}
                  className="lg-input w-full px-4 py-2 text-sm resize-none disabled:opacity-60"
                />
              </div>
              <Button
                type="button"
                onClick={() => void handleWritePost()}
                disabled={isSubmittingPost || !newPostTitle.trim() || !newPostContent.trim()}
                className="lg-btn-gold w-full font-bold disabled:opacity-60 disabled:pointer-events-none"
              >
                {isSubmittingPost ? '...' : t('community.publish')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 게시글 상세 모달 */}
      {selectedPost && (
        <div className="lg-overlay fixed inset-0 flex items-end z-[70]">
          <div className="lg-sheet w-full rounded-t-3xl p-6 space-y-4 max-h-[85dvh] overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between gap-2">
              <button onClick={() => { setSelectedPost(null); setComments([]); setCommentText(''); setMutateNotice(null); }} className="shrink-0" style={{ color: '#98a0cb' }}>
                <X className="h-6 w-6" />
              </button>
              <div className="flex items-center gap-2 shrink-0">
                <ContentActionsMenu
                  labelMore={t('community.more')}
                  labelReport={t('community.report')}
                  labelBlock={t('community.block')}
                  onReport={() =>
                    openReport({
                      type: 'post',
                      id: selectedPost.id,
                      author: selectedPost.author,
                      preview: selectedPost.content.slice(0, 120),
                    })
                  }
                  onBlock={() => blockAuthor(selectedPost.author)}
                />
                {masterLoading && (
                  <span className="text-[10px]" style={{ color: '#98a0cb' }}>권한 확인 중…</span>
                )}
                {!masterLoading && isMaster && (
                  selectedPost.isHidden ? (
                    <button
                      type="button"
                      onClick={() => void handleUnhidePost()}
                      className="flex items-center gap-1 text-xs font-semibold"
                      style={{ color: '#8ff0bd' }}
                    >
                      <Eye className="h-4 w-4" />
                      숨김 해제
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleHidePost()}
                      className="flex items-center gap-1 text-xs font-semibold"
                      style={{ color: '#f7e2a0' }}
                    >
                      <EyeOff className="h-4 w-4" />
                      {t('community.hidePost')}
                    </button>
                  )
                )}
                {!masterLoading && canDeletePost(selectedPost, currentNickname, isMaster) && (
                  <button
                    type="button"
                    onClick={() => void handleDeletePost()}
                    className="flex items-center gap-1 text-xs font-semibold"
                    style={{ color: '#ff9e9e' }}
                  >
                    <Trash2 className="h-4 w-4" />
                    {t('community.deletePost')}
                  </button>
                )}
              </div>
            </div>
            {mutateNotice && (
              <p
                className="text-sm rounded-lg px-3 py-2"
                style={{ color: '#ffc9c9', background: 'rgba(120,30,40,0.45)', border: '1px solid rgba(255,150,150,0.4)' }}
              >
                {mutateNotice}
              </p>
            )}
            <div>
              <CommunityAuthorMeta
                author={selectedPost.author}
                date={selectedPost.date}
                meta={getAuthorMeta(selectedPost.author)}
                className="mb-2"
                trailing={
                  selectedPost.isHidden ? (
                    <span className="lg-chip lg-chip-rose">
                      {t('community.hiddenBadge')}
                    </span>
                  ) : null
                }
              />
              <h2 className="text-xl font-bold mb-3" style={{ color: '#f3f5ff' }}>{selectedPost.title}</h2>
              <p className="mb-6 leading-relaxed" style={{ color: '#dde3fb' }}>{selectedPost.content}</p>
              <div className="flex items-center gap-4 mb-6 text-sm" style={{ color: '#c6cdf0' }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    void handleLike(selectedPost.id)
                  }}
                  className="flex items-center gap-1 transition-all active:scale-95 font-medium"
                  style={{ color: isPostLikedByUser(selectedPost.id) ? '#ff8fa3' : '#d78aa0' }}
                >
                  <Heart className={`h-4 w-4 ${isPostLikedByUser(selectedPost.id) ? 'fill-current' : ''}`} />
                  {selectedPost.likes}
                </button>
                <span className="flex items-center gap-1"><MessageCircle className="h-4 w-4" />{selectedPost.comments}</span>
              </div>
            </div>

            {/* 댓글 입력 */}
            <div
              className="space-y-2 pt-4"
              style={{ borderTop: '1px solid rgba(212,175,55,0.22)' }}
            >
              <label className="text-sm font-medium block" style={{ color: '#dde3fb' }}>{t('community.labelComment')}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={t('community.placeholderComment')}
                  disabled={isSubmittingComment}
                  className="lg-input flex-1 px-4 py-2 text-sm disabled:opacity-60"
                />
                <Button
                  type="button"
                  onClick={() => void handleAddComment()}
                  disabled={isSubmittingComment || !commentText.trim()}
                  className="lg-btn-purple px-4 disabled:opacity-60 disabled:pointer-events-none"
                >
                  {isSubmittingComment ? '...' : t('community.send')}
                </Button>
              </div>
            </div>

            {/* 댓글 목록 */}
            {visibleComments.length > 0 && (
              <div className="space-y-3 pt-4" style={{ borderTop: '1px solid rgba(212,175,55,0.22)' }}>
                {visibleComments.map((comment) => (
                  <div
                    key={comment.id}
                    className="p-3 rounded-xl"
                    style={
                      comment.isHidden
                        ? { background: 'rgba(90,60,20,0.5)', border: '1px solid rgba(245,208,111,0.45)' }
                        : { background: 'rgba(6,11,38,0.68)', border: '1px solid rgba(212,175,55,0.18)' }
                    }
                  >
                    <div className="flex items-center justify-between mb-1 gap-2">
                      <CommunityAuthorMeta
                        author={comment.author}
                        date={comment.date}
                        meta={getAuthorMeta(comment.author)}
                        size="sm"
                        className="flex-1 min-w-0"
                        trailing={
                          comment.isHidden ? (
                            <span className="text-[10px] shrink-0" style={{ color: '#f7e2a0' }}>
                              ({t('community.hiddenBadge')})
                            </span>
                          ) : null
                        }
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <ContentActionsMenu
                          labelMore={t('community.more')}
                          labelReport={t('community.report')}
                          labelBlock={t('community.block')}
                          onReport={() =>
                            openReport({
                              type: 'comment',
                              id: comment.id,
                              author: comment.author,
                              preview: comment.text.slice(0, 120),
                            })
                          }
                          onBlock={() => blockAuthor(comment.author)}
                        />
                        {!masterLoading && isMaster && (
                          <button
                            type="button"
                            onClick={() => void handleHideComment(comment.id)}
                            className="flex items-center gap-0.5 text-xs"
                            style={{ color: '#f7e2a0' }}
                          >
                            <EyeOff className="h-3 w-3" />
                            {t('community.hideComment')}
                          </button>
                        )}
                        {!masterLoading &&
                          canDeleteComment(comment, currentNickname, isMaster) && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteComment(comment.id)}
                            className="flex items-center gap-0.5 text-xs"
                            style={{ color: '#ff9e9e' }}
                          >
                            <Trash2 className="h-3 w-3" />
                            {t('community.deleteComment')}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm" style={{ color: '#e2e7fb' }}>{comment.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 신고 모달 (Google Play UGC) */}
      {reportTarget && (
        <div className="lg-overlay fixed inset-0 flex items-end z-[75]" data-testid="report-modal">
          <div className="lg-sheet w-full rounded-t-3xl p-6 space-y-4 max-h-[85dvh] overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold" style={{ color: '#f7e2a0' }}>
                <ShieldAlert className="h-5 w-5" style={{ color: '#f5d06f' }} />
                {t('community.reportTitle')}
              </h2>
              <button
                type="button"
                onClick={closeReport}
                disabled={reportSubmitting}
                className="disabled:opacity-40"
                style={{ color: '#98a0cb' }}
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <p className="text-xs" style={{ color: '#c6cdf0' }}>{t('community.reportReasonLabel')}</p>
            <div className="space-y-2">
              {REPORT_REASONS.map((reason) => (
                <label
                  key={reason}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm"
                  style={
                    reportReason === reason
                      ? { borderColor: 'rgba(245,208,111,0.85)', background: 'rgba(120,80,20,0.5)', color: '#fde7a8', boxShadow: '0 0 12px rgba(212,175,55,0.25)' }
                      : { borderColor: 'rgba(212,175,55,0.28)', color: '#e2e7fb', background: 'rgba(6,11,38,0.55)' }
                  }
                >
                  <input
                    type="radio"
                    name="community-report-reason"
                    value={reason}
                    checked={reportReason === reason}
                    onChange={() => setReportReason(reason)}
                    className="accent-[#d4af37]"
                  />
                  <span>{reasonLabel(reason)}</span>
                </label>
              ))}
            </div>
            <Button
              type="button"
              onClick={() => void submitReport()}
              disabled={!reportReason || reportSubmitting}
              className="lg-btn-gold w-full font-bold disabled:opacity-60 disabled:pointer-events-none"
            >
              {reportSubmitting ? '...' : t('community.reportSubmit')}
            </Button>
            <button
              type="button"
              onClick={closeReport}
              disabled={reportSubmitting}
              className="w-full text-sm disabled:opacity-40"
              style={{ color: '#c6cdf0' }}
            >
              {t('community.cancel')}
            </button>
          </div>
        </div>
      )}

      {/* 차단한 사용자 관리 */}
      {showBlockedModal && (
        <div className="lg-overlay fixed inset-0 flex items-end z-[75]" data-testid="blocked-modal">
          <div className="lg-sheet w-full rounded-t-3xl p-6 space-y-4 max-h-[85dvh] overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold" style={{ color: '#f7e2a0' }}>
                <UserX className="h-5 w-5" style={{ color: '#f5d06f' }} />
                {t('community.blockedTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setShowBlockedModal(false)}
                style={{ color: '#98a0cb' }}
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            {blockedAuthors.length === 0 ? (
              <p className="py-6 text-center text-sm" style={{ color: '#98a0cb' }}>{t('community.blockedEmpty')}</p>
            ) : (
              <div className="max-h-[50vh] space-y-2 overflow-y-auto">
                {blockedAuthors.map((author) => (
                  <div
                    key={author}
                    className="flex items-center justify-between gap-2 rounded-xl px-3 py-2"
                    style={{ background: 'rgba(6,11,38,0.68)', border: '1px solid rgba(212,175,55,0.18)' }}
                  >
                    <span className="truncate text-sm" style={{ color: '#e2e7fb' }}>{author}</span>
                    <button
                      type="button"
                      onClick={() => unblockAuthor(author)}
                      className="shrink-0 rounded-lg px-3 py-1 text-xs font-semibold"
                      style={{ border: '1px solid rgba(245,208,111,0.5)', color: '#f7e2a0', background: 'rgba(245,208,111,0.08)' }}
                    >
                      {t('community.unblock')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  )
}
