"use client"
// Build: 20260403-v11-force-reload

import { useState, useEffect, useMemo, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Coins, Trophy, Target, Flame, Award, Crown, Sparkles, ChevronRight, Gift, Play, X, Check, CalendarCheck, FileText, Zap, RefreshCw } from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/lib/language-context"
import { usePoints } from "@/lib/points-context"
import { useUser } from "@/lib/user-context"
import { usePremium } from "@/lib/use-premium"
import { PremiumBadge } from "@/components/premium-badge"
import { useMasterAccess } from "@/lib/use-master-access"
import { MasterPointGrantPanel } from "@/components/master-point-grant-panel"
import { VisitSourceCharts } from "@/components/visit-source-charts"
import { VisitGeoStatsCard } from "@/components/visit-geo-stats"
import {
  getMasterPointsDisplay,
  getMasterPointsLabel,
  MASTER_LEVEL_TITLE,
} from "@/lib/master-role"
import { profileIndicatesMaster } from "@/lib/community-author-display"
import type { AuthorProfileFields } from "@/lib/community-author-display"
import {
  EMPTY_SOURCE_STATS,
  fetchVisitStats,
  keepVisitorNumbers,
  readLastGoodVisitStats,
  type VisitStats,
} from "@/lib/supabase-visit-logs"
import { LevelSystemCards } from "@/components/level-system-cards"
import { ProfileLevelAvatar, ProfileLevelDisplay } from "@/components/profile-level-display"
import { BonusRouletteWheel } from "@/components/bonus-roulette-wheel"
import { resolveProfileEmblemVariant } from "@/lib/profile-level-emblem"
import { OPERATOR_LEVEL, getLevelTitleKo, translateLevelTitle } from "@/lib/level-system"
import { fetchProfileMasterFields } from "@/lib/supabase-profile-master"
import { fetchYearEndVoteStats, type YearEndVoteStats } from "@/lib/year-end-vote"
import { APP_ROUTES } from "@/lib/app-routes"
import { isPiAppsShowcaseEnabled } from "@/lib/pi-showcase"
import { BottomNav } from "@/components/bottom-nav"
import { useBackLayer } from "@/lib/back-nav"
import {
  canWatchAdReward,
  DAILY_AD_REWARD_LIMIT,
  incrementAdRewardWatch,
  loadAdRewardState,
} from "@/lib/ad-reward-storage"
import { showPiRewardedAd } from "@/lib/pi-ads"
import {
  computeAchievements,
  computeLevelFromPoints,
  createDefaultProgress,
  loadAttendanceDates,
  recordAttendanceCheck,
  recordProfileVisit,
  syncProgressWeekStreak,
  type UserProgressData,
} from "@/lib/user-progress"

interface UserStats {
  points: number
  visitCount: number
  consecutiveDays: number
  totalReadings: number
  memberSince: string
  level: number
  levelName: string
  nextLevelPoints: number
}

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  progress: number
  maxProgress: number
  completed: boolean
  reward: string
}

// 보너스 룰렛 8칸 — 칸을 크게 키워 글씨를 선명하게 (10P×4 · 20P×2 · 40P×1 · 50P×1)
// 당첨 확률은 기존과 동일한 가중치(10P 60% / 20P 30% / 40P 6% / 50P 4%)를 그대로 사용한다.
const ROULETTE_SEGMENTS: { label: string; points: number }[] = [
  { label: '10P', points: 10 },
  { label: '20P', points: 20 },
  { label: '10P', points: 10 },
  { label: '40P', points: 40 },
  { label: '10P', points: 10 },
  { label: '20P', points: 20 },
  { label: '10P', points: 10 },
  { label: '50P', points: 50 },
]

const ROULETTE_SPIN_MS = 4000

/** 8위 → 신버전 전환율 표시 — 분모가 0이면 0%. */
function formatConversionRate(to: number, from: number): string {
  if (!Number.isFinite(from) || from <= 0) return '0%'
  const pct = Math.round((to / from) * 1000) / 10
  return `${pct.toLocaleString()}%`
}

export default function UserProfilePage() {
  const { t, language } = useLanguage()
  const { points: contextPoints, addPoints, isUnlimitedPoints } = usePoints()
  const { user } = useUser()
  const { premium } = usePremium()
  const { isMaster } = useMasterAccess()
  // ✨ Pi 앱 쇼케이스 플래그(기본 OFF) — ON일 때만 `친구 초대 · 추천` 카드와 `Pi 앱` 하단바가 보인다.
  const showPiAppsShowcase = isPiAppsShowcaseEnabled()
  const [profileFields, setProfileFields] = useState<AuthorProfileFields | null>(null)
  // 타입 전용 수정: profileIndicatesMaster는 undefined만 받으므로 null을 undefined로 정규화한다.
  const showMasterUi = isMaster || profileIndicatesMaster(profileFields ?? undefined)
  // 새로고침 실패로 숫자가 0/0/0/0 으로 사라지지 않도록 마지막 정상 수치로 시작한다.
  const [visitStats, setVisitStats] = useState<VisitStats>(
    () => readLastGoodVisitStats() ?? { daily: 0, weekly: 0, monthly: 0, total: 0 }
  )
  const [visitStatsLoading, setVisitStatsLoading] = useState(false)
  const [userProgress, setUserProgress] = useState<UserProgressData>(createDefaultProgress)
  const [stats, setStats] = useState<UserStats>({
    points: 0,
    visitCount: 0,
    consecutiveDays: 0,
    totalReadings: 0,
    memberSince: createDefaultProgress().memberSince,
    level: 6,
    levelName: getLevelTitleKo(6),
    nextLevelPoints: 500,
  })

  /** Render-time translation of stored canonical (Korean / operator) title */
  const displayLevelName = translateLevelTitle(stats.levelName, t)

  const achievements = useMemo<Achievement[]>(() => {
    const states = computeAchievements(userProgress, user?.referralCount ?? 0)
    const defs: Omit<Achievement, 'progress' | 'maxProgress' | 'completed'>[] = [
      { id: '1', title: t('achievement.1.title'), description: t('achievement.1.desc'), icon: '🌟', reward: '50P' },
      { id: '2', title: t('achievement.2.title'), description: t('achievement.2.desc'), icon: '🃏', reward: '100P' },
      { id: '3', title: t('achievement.3.title'), description: t('achievement.3.desc'), icon: '🔥', reward: '200P' },
      { id: '4', title: t('achievement.4.title'), description: t('achievement.4.desc'), icon: '🏆', reward: '500P' },
      { id: '5', title: t('achievement.5.title'), description: t('achievement.5.desc'), icon: '👥', reward: t('achievement.5.reward') },
      { id: '6', title: t('achievement.6.title'), description: t('achievement.6.desc'), icon: '🌈', reward: '150P' },
    ]
    return defs.map((def) => {
      const state = states.find((s) => s.id === def.id)!
      return { ...def, ...state }
    })
  }, [t, userProgress, user?.referralCount])

  useEffect(() => {
    const levelInfo = computeLevelFromPoints(contextPoints)
    setStats({
      points: contextPoints,
      visitCount: userProgress.visitCount,
      consecutiveDays: userProgress.weekStreak,
      totalReadings: userProgress.totalReadings,
      memberSince: userProgress.memberSince,
      level: showMasterUi ? OPERATOR_LEVEL : levelInfo.level,
      levelName: showMasterUi ? MASTER_LEVEL_TITLE : getLevelTitleKo(levelInfo.level),
      nextLevelPoints: showMasterUi ? 0 : levelInfo.nextLevelPoints,
    })
  }, [contextPoints, userProgress, showMasterUi])

  const loadProfileFields = useCallback(async () => {
    const nick = user?.nickname?.trim()
    if (!nick) {
      setProfileFields(null)
      return
    }
    const { ok, profile } = await fetchProfileMasterFields(nick)
    if (ok && profile) {
      setProfileFields({
        level_title: profile.level_title,
        role: profile.role,
        is_master: profile.is_master,
        total_points: profile.total_points,
      })
    } else {
      setProfileFields(null)
    }
  }, [user?.nickname])

  useEffect(() => {
    void loadProfileFields()
  }, [loadProfileFields])

  const profileEmblemVariant = useMemo(
    () =>
      resolveProfileEmblemVariant({
        nickname: user?.nickname ?? '',
        level: stats.level,
        levelTitle: stats.levelName,
        isOperatorNickname: showMasterUi,
        profile: profileFields,
      }),
    [user?.nickname, stats.level, stats.levelName, showMasterUi, profileFields]
  )

  const loadVisitStats = useCallback(
    async (forceRefresh = false) => {
      const nick = user?.nickname?.trim()
      if (!showMasterUi || !nick) return
      setVisitStatsLoading(true)
      try {
        const next = await fetchVisitStats({
          requesterNickname: nick,
          forceRefresh,
        })
        // 0/0/0/0 응답이 기존 숫자를 덮어쓰지 않게 방어한다.
        setVisitStats((prev) => keepVisitorNumbers(prev, next))
      } finally {
        setVisitStatsLoading(false)
      }
    },
    [showMasterUi, user?.nickname]
  )

  useEffect(() => {
    void loadVisitStats(false)
  }, [loadVisitStats])

  // 운영자: 다음 업데이트 투표 실시간 서버 집계(손금 / 길일 / 관상 / 합계).
  const [voteStats, setVoteStats] = useState<YearEndVoteStats | null>(null)
  const [voteStatsLoading, setVoteStatsLoading] = useState(false)
  const [voteStatsFailed, setVoteStatsFailed] = useState(false)

  const loadVoteStats = useCallback(async () => {
    if (!showMasterUi) return
    setVoteStatsLoading(true)
    try {
      const next = await fetchYearEndVoteStats()
      if (next) {
        setVoteStats(next)
        setVoteStatsFailed(false)
      } else {
        setVoteStatsFailed(true)
      }
    } finally {
      setVoteStatsLoading(false)
    }
  }, [showMasterUi])

  useEffect(() => {
    void loadVoteStats()
  }, [loadVoteStats])

  const voteStatsUpdatedLabel = useMemo(() => {
    if (!voteStats) return null
    if (voteStats.total <= 0) return '아직 투표 없음'
    const at = voteStats.updatedAt ? new Date(voteStats.updatedAt) : null
    if (!at || Number.isNaN(at.getTime())) return '최근 투표 있음'
    return `최근 투표 ${at.toLocaleString('ko-KR', {
      timeZone: 'Asia/Seoul',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })}`
  }, [voteStats])

  const [showRoulette, setShowRoulette] = useState(false)
  const [showPickDraw, setShowPickDraw] = useState(false)
  const [isSpinning, setIsSpinning] = useState(false)
  const [isDrawing, setIsDrawing] = useState(false)
  const [rouletteResult, setRouletteResult] = useState<string | null>(null)
  const [drawResult, setDrawResult] = useState<number | null>(null)
  const [dailyRewardCount, setDailyRewardCount] = useState(0)
  const [lastRewardDate, setLastRewardDate] = useState<string | null>(null)
  const [spinDeg, setSpinDeg] = useState(0)
  const [isHydrated, setIsHydrated] = useState(false)
  
  // 출석체크 상태
  const [showAttendance, setShowAttendance] = useState(false)
  const [attendanceData, setAttendanceData] = useState<string[]>([])
  const [todayChecked, setTodayChecked] = useState(false)
  
  // 보너스 받기 강조 상태
  const [highlightBonus, setHighlightBonus] = useState(false)

  // 모달이 열릴 때 body 스크롤 잠금 — 스크롤 위치 이동 방지
  useEffect(() => {
    const anyOpen = showRoulette || showAttendance || showPickDraw
    if (anyOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [showRoulette, showAttendance, showPickDraw])

  // 폰 뒤로가기 → 열린 모달(뽑기·룰렛·출석부)을 닫는다.
  useBackLayer(showPickDraw, () => { setShowPickDraw(false); setDrawResult(null) })
  useBackLayer(showRoulette, () => { setShowRoulette(false); setRouletteResult(null); setSpinDeg(0) })
  useBackLayer(showAttendance, () => setShowAttendance(false))

  useEffect(() => {
    setIsHydrated(true)

    const adState = loadAdRewardState()
    setDailyRewardCount(adState.watchCount)
    setLastRewardDate(adState.date)

    if (user?.referralCode) {
      let progress = recordProfileVisit(user.referralCode)
      progress = syncProgressWeekStreak(user.referralCode)
      setUserProgress(progress)

      const dates = loadAttendanceDates(user.referralCode)
      setAttendanceData(dates)
      const todayStr = new Date().toDateString()
      setTodayChecked(dates.includes(todayStr))
    }
  }, [user?.referralCode])

  // 일일 포인트 받기 → 보너스 카드로 스크롤·강조.
  //  - `#bonus` 해시(직접 이동·북마크)와
  //  - `sessionStorage['scrollToBonusCard']`(포인트 부족 모달의 '일일 포인트 받기' 이동 — 해시가 사라져도 보장)
  //  둘 중 하나면 하이드레이션 직후 `bonus-card` 를 화면 중앙에 놓는다.
  useEffect(() => {
    if (!isHydrated) return
    if (typeof window === 'undefined') return

    let viaSession = false
    try {
      viaSession = window.sessionStorage.getItem('scrollToBonusCard') === '1'
      if (viaSession) window.sessionStorage.removeItem('scrollToBonusCard')
    } catch {
      /* 저장소를 쓸 수 없으면 해시만으로 판단 */
    }
    const viaHash = window.location.hash === '#bonus'
    if (!viaHash && !viaSession) return

    setHighlightBonus(true)
    const scrollToBonus = () => {
      const card = document.getElementById('bonus-card')
      if (!card) return
      card.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    // 하이드레이션·레이아웃이 자리 잡은 뒤 한 번, 혹시 화면 밖이면 한 번 더 맞춘다.
    const timer = setTimeout(scrollToBonus, 250)
    const settleTimer = setTimeout(() => {
      const card = document.getElementById('bonus-card')
      if (!card) return
      const r = card.getBoundingClientRect()
      if (r.top < 0 || r.bottom > window.innerHeight) {
        card.scrollIntoView({ behavior: 'auto', block: 'center' })
      }
    }, 950)
    const resetTimer = setTimeout(() => setHighlightBonus(false), 2600)
    return () => {
      clearTimeout(timer)
      clearTimeout(settleTimer)
      clearTimeout(resetTimer)
    }
  }, [isHydrated])

  useEffect(() => {
    const syncAdRewardFromStorage = () => {
      const adState = loadAdRewardState()
      setDailyRewardCount(adState.watchCount)
      setLastRewardDate(adState.date)
    }
    window.addEventListener('pageshow', syncAdRewardFromStorage)
    window.addEventListener('focus', syncAdRewardFromStorage)
    return () => {
      window.removeEventListener('pageshow', syncAdRewardFromStorage)
      window.removeEventListener('focus', syncAdRewardFromStorage)
    }
  }, [])

  // 출석체크 함수
  const handleAttendanceCheck = () => {
    if (todayChecked || !user?.referralCode) return

    const { dates, progress } = recordAttendanceCheck(user.referralCode)
    setAttendanceData(dates)
    setTodayChecked(true)
    setUserProgress(progress)

    addPoints(20, { point_type: "attendance", description: "Daily check-in reward (+20P)" })
  }

  // 이번 주 날짜 배열 생성
  const getWeekDays = () => {
    const today = new Date()
    const dayOfWeek = today.getDay()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - dayOfWeek)
    
    const days = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      days.push({
        date: day.toDateString(),
        dayName: [t('attendance.sun'), t('attendance.mon'), t('attendance.tue'), t('attendance.wed'), t('attendance.thu'), t('attendance.fri'), t('attendance.sat')][i],
        dayNum: day.getDate(),
        isToday: day.toDateString() === today.toDateString(),
        isChecked: attendanceData.includes(day.toDateString())
      })
    }
    return days
  }

  const canClaimReward = () => dailyRewardCount < DAILY_AD_REWARD_LIMIT

  const updateRewardCount = (rewardPoints: number) => {
    const next = incrementAdRewardWatch()
    if (!next) return
    setDailyRewardCount(next.watchCount)
    setLastRewardDate(next.date)
    addPoints(rewardPoints, {
      point_type: "ad_reward",
      description: `Ad bonus reward (+${rewardPoints}P)`,
    })
  }

  const spinRoulette = async () => {
    if (!canWatchAdReward() || isSpinning) return
    setIsSpinning(true)
    setRouletteResult(null)

    // ① Pi Browser 라면 먼저 보상형 광고를 띄운다(Pi Developer Ad Network).
    //    일반 웹·광고 미지원·미준비·닫힘·오류는 모두 즉시 돌아오므로 기존 흐름 그대로 진행한다.
    await showPiRewardedAd()
    if (!canWatchAdReward()) {
      // 광고를 보는 사이 다른 창에서 오늘 몫을 썼을 수 있다.
      setIsSpinning(false)
      return
    }

    // 가중치(기존과 동일): 10P 60% · 20P 30% · 40P 6% · 50P 4%
    const rand = Math.random()
    let targetPoints: number

    if (rand < 0.60) {
      targetPoints = 10
    } else if (rand < 0.90) {
      targetPoints = 20
    } else if (rand < 0.96) {
      targetPoints = 40
    } else {
      targetPoints = 50
    }

    // 같은 점수대의 칸 중 하나를 무작위로 선택 — 칸 배치가 바뀌어도 확률은 동일하게 유지된다
    const candidates = ROULETTE_SEGMENTS
      .map((seg, idx) => ({ seg, idx }))
      .filter(({ seg }) => seg.points === targetPoints)
    const picked = candidates[Math.floor(Math.random() * candidates.length)] ?? { seg: ROULETTE_SEGMENTS[0], idx: 0 }
    const result = picked.seg

    // SVG 휠 회전 계산 (8칸) — 선택된 칸의 정중앙이 상단 포인터에 정확히 오도록 멈춘다
    const segmentDeg = 360 / ROULETTE_SEGMENTS.length
    const segMidDeg = picked.idx * segmentDeg + segmentDeg / 2
    const extraSpins = 2160 // 6바퀴
    const correction = (360 - (segMidDeg % 360)) % 360
    const target = extraSpins + correction
    setSpinDeg(prev => (prev % 360) + target)

    setTimeout(() => {
      setIsSpinning(false)
      setRouletteResult(result.label)
      updateRewardCount(result.points)
    }, ROULETTE_SPIN_MS)
  }

  const handlePickDraw = async (boxIndex: number) => {
    if (!canWatchAdReward() || isDrawing) return
    setIsDrawing(true)

    // ① Pi Browser 라면 먼저 보상형 광고(Pi.Ads). 실패해도 아래 보상은 그대로 지급한다.
    await showPiRewardedAd()
    if (!canWatchAdReward()) {
      setIsDrawing(false)
      return
    }

    setTimeout(() => {
      setIsDrawing(false)
      setDrawResult(10) // 각 상자는 10포인트
      updateRewardCount(10)
    }, 800)
  }

  const levelProgress = showMasterUi
    ? 100
    : Math.min(
        100,
        stats.nextLevelPoints > 0
          ? (stats.points / stats.nextLevelPoints) * 100
          : 0
      )

  const pointsDisplay = isUnlimitedPoints
    ? getMasterPointsDisplay(language)
    : stats.points.toLocaleString()
  const pointsProgressLabel = showMasterUi
    ? getMasterPointsLabel(language)
    : `${stats.points} / ${stats.nextLevelPoints} P`

  // 출처별(7161 / 2286 / web) 고유 방문자 — 출처 집계 전에는 0으로 표시한다.
  // 2286 세부(팝업 경유 / 직접 진입)는 세부 SQL 적용 전·구버전 응답이면 0으로 보인다.
  const sourceStats = useMemo(() => {
    const bySource = visitStats.bySource
    return {
      '7161': bySource?.['7161'] ?? EMPTY_SOURCE_STATS,
      '2286': bySource?.['2286'] ?? EMPTY_SOURCE_STATS,
      web: bySource?.web ?? EMPTY_SOURCE_STATS,
      popup: bySource?.['2286_popup'] ?? EMPTY_SOURCE_STATS,
      direct: bySource?.['2286_direct'] ?? EMPTY_SOURCE_STATS,
    }
  }, [visitStats.bySource])

  // 프리미엄 구독은 아래 메뉴가 아니라 출석체크 위의 금빛 배너로 진입한다.
  const menuItems = useMemo(() => [
    { icon: FileText, label: t('userProfile.terms'), href: APP_ROUTES.terms },
    { icon: FileText, label: t('userProfile.privacy'), href: APP_ROUTES.privacy },
  ], [language, t])

  return (
    <div className="lg-page min-h-screen pb-12" style={showPiAppsShowcase ? { paddingBottom: 108 } : undefined}>
      {/* 헤더 */}
      <header className="lg-header sticky top-0 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href={APP_ROUTES.home} prefetch={false} translate="no" className="notranslate text-white hover:text-[#f7e2a0] transition">
              <ArrowLeft className="h-6 w-6" />
            </Link>
            <h1 className="text-xl font-extrabold lg-gold-text">{t('userProfile.title')}</h1>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-3 space-y-4">
        {/* 프로필 카드 */}
        <div className="lg-glass p-6 relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-12 -top-14 w-48 h-48 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.24) 0%, transparent 70%)' }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-10 -bottom-16 w-44 h-44 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(74,96,220,0.30) 0%, transparent 72%)' }}
          />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-6">
              <ProfileLevelAvatar variant={profileEmblemVariant} levelName={displayLevelName} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-extrabold truncate max-w-full" style={{ color: '#f3f5ff', textShadow: '0 1px 0 rgba(0,0,0,0.4)' }}>{user?.nickname || t('userProfile.user')}</h2>
                  <ProfileLevelDisplay
                    level={stats.level}
                    levelName={displayLevelName}
                    isOperator={showMasterUi}
                    mode="badge"
                  />
                  {premium.isActive && <PremiumBadge />}
                </div>
                <p className="text-sm font-bold" style={{ color: '#f7e2a0' }}>{displayLevelName}</p>
                <p className="text-xs" style={{ color: '#98a0cb' }}>{t('userProfile.memberSince')}: {stats.memberSince}</p>
              </div>
            </div>

            {/* 레벨 진행바 */}
            <div className="mb-2">
              <div className="flex justify-between text-xs mb-1.5" style={{ color: '#c6cdf0' }}>
                <ProfileLevelDisplay
                  level={stats.level}
                  levelName={displayLevelName}
                  isOperator={showMasterUi}
                  mode="label"
                />
                <span className="font-semibold tabular-nums" style={{ color: '#f7e2a0' }}>{pointsProgressLabel}</span>
              </div>
              <div
                className="h-3 rounded-full overflow-hidden"
                style={{ background: 'rgba(4,8,30,0.72)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.55), 0 0 0 1px rgba(212,175,55,0.25)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${levelProgress}%`, background: 'linear-gradient(90deg, #5b7bf0 0%, #8ea6ff 45%, #f5d06f 100%)', boxShadow: '0 0 12px rgba(245,208,111,0.55)' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 운영자: 고유 방문자 통계 (KST) */}
        <div className="grid grid-cols-4 gap-2">
          {showMasterUi ? (
            <>
              <div className="lg-glass col-span-4 flex items-center justify-between px-3 py-2">
                <span className="text-[11px]" style={{ color: '#c6cdf0' }}>고유 방문자 · Asia/Seoul</span>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold disabled:opacity-50"
                  style={{ color: '#f7e2a0' }}
                  disabled={visitStatsLoading}
                  onClick={() => void loadVisitStats(true)}
                  aria-label="방문자 통계 새로고침"
                >
                  <RefreshCw className={`h-3 w-3 ${visitStatsLoading ? 'animate-spin' : ''}`} />
                  새로고침
                </button>
              </div>
              <div className="lg-glass-soft rounded-xl p-2 text-center">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1"
                  style={{ background: 'rgba(4,8,30,0.6)', border: '1px solid rgba(245,208,111,0.35)', boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.15)' }}
                >
                  <Coins className="h-4 w-4" style={{ color: '#f5d06f' }} />
                </div>
                <div className="text-sm font-bold tabular-nums" style={{ color: '#f3f5ff' }} suppressHydrationWarning>
                  {visitStats.daily.toLocaleString()}
                </div>
                <div className="text-xs" style={{ color: '#98a0cb' }}>일간 고유</div>
              </div>
              <div className="lg-glass-soft rounded-xl p-2 text-center">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1"
                  style={{ background: 'rgba(4,8,30,0.6)', border: '1px solid rgba(245,208,111,0.35)', boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.15)' }}
                >
                  <CalendarCheck className="h-4 w-4" style={{ color: '#aeb9ff' }} />
                </div>
                <div className="text-sm font-bold tabular-nums" style={{ color: '#f3f5ff' }} suppressHydrationWarning>
                  {visitStats.weekly.toLocaleString()}
                </div>
                <div className="text-xs" style={{ color: '#98a0cb' }}>주간 고유</div>
              </div>
              <div className="lg-glass-soft rounded-xl p-2 text-center">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1"
                  style={{ background: 'rgba(4,8,30,0.6)', border: '1px solid rgba(245,208,111,0.35)', boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.15)' }}
                >
                  <Flame className="h-4 w-4" style={{ color: '#f0a35e' }} />
                </div>
                <div className="text-sm font-bold tabular-nums" style={{ color: '#f3f5ff' }} suppressHydrationWarning>
                  {visitStats.monthly.toLocaleString()}
                </div>
                <div className="text-xs" style={{ color: '#98a0cb' }}>월간 고유</div>
              </div>
              <div className="lg-glass-soft rounded-xl p-2 text-center">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1"
                  style={{ background: 'rgba(4,8,30,0.6)', border: '1px solid rgba(245,208,111,0.35)', boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.15)' }}
                >
                  <Sparkles className="h-4 w-4" style={{ color: '#b7a8ff' }} />
                </div>
                <div className="text-sm font-bold tabular-nums" style={{ color: '#f3f5ff' }} suppressHydrationWarning>
                  {visitStats.total.toLocaleString()}
                </div>
                <div className="text-xs" style={{ color: '#98a0cb' }}>총 고유</div>
              </div>
            </>
          ) : (
            <>
              <div className="lg-glass-soft rounded-xl p-2 text-center">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1"
                  style={{ background: 'rgba(4,8,30,0.6)', border: '1px solid rgba(245,208,111,0.35)', boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.15)' }}
                >
                  <Coins className="h-4 w-4" style={{ color: '#f5d06f' }} />
                </div>
                <div className="text-sm font-bold tabular-nums" style={{ color: '#f3f5ff' }} suppressHydrationWarning>{pointsDisplay}</div>
                <div className="text-xs" style={{ color: '#98a0cb' }}>{t('userProfile.points')}</div>
              </div>
              <div className="lg-glass-soft rounded-xl p-2 text-center">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1"
                  style={{ background: 'rgba(4,8,30,0.6)', border: '1px solid rgba(245,208,111,0.35)', boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.15)' }}
                >
                  <CalendarCheck className="h-4 w-4" style={{ color: '#aeb9ff' }} />
                </div>
                <div className="text-sm font-bold tabular-nums" style={{ color: '#f3f5ff' }} suppressHydrationWarning>{stats.visitCount}</div>
                <div className="text-xs" style={{ color: '#98a0cb' }}>{t('userProfile.visits')}</div>
              </div>
              <div className="lg-glass-soft rounded-xl p-2 text-center">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1"
                  style={{ background: 'rgba(4,8,30,0.6)', border: '1px solid rgba(245,208,111,0.35)', boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.15)' }}
                >
                  <Flame className="h-4 w-4" style={{ color: '#f0a35e' }} />
                </div>
                <div className="text-sm font-bold tabular-nums" style={{ color: '#f3f5ff' }} suppressHydrationWarning>
                  {stats.consecutiveDays}
                  {t('userProfile.day')}
                </div>
                <div className="text-xs" style={{ color: '#98a0cb' }}>{t('userProfile.consecutive')}</div>
              </div>
              <div className="lg-glass-soft rounded-xl p-2 text-center">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1"
                  style={{ background: 'rgba(4,8,30,0.6)', border: '1px solid rgba(245,208,111,0.35)', boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.15)' }}
                >
                  <Sparkles className="h-4 w-4" style={{ color: '#b7a8ff' }} />
                </div>
                <div className="text-sm font-bold tabular-nums" style={{ color: '#f3f5ff' }} suppressHydrationWarning>{stats.totalReadings}</div>
                <div className="text-xs" style={{ color: '#98a0cb' }}>{t('userProfile.fortunes')}</div>
              </div>
            </>
          )}
        </div>

        {/* 운영자: 앱별 유입 현황 (7161 vs 2286 vs 일반 웹) */}
        {showMasterUi && (
          <div
            className="lg-glass p-3 space-y-2"
            data-testid="visit-source-stats"
          >
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold" style={{ color: '#f7e2a0' }}>앱별 유입 현황 (7161 vs 2286)</h3>
              <span className="text-[10px]" style={{ color: '#98a0cb' }}>오늘 / 누적 · Asia/Seoul</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: '7161', label: '8위 앱 (7161)', chipColor: '#cfd6ff', chipBorder: 'rgba(130,150,255,0.55)', chipBg: 'rgba(30,44,116,0.55)', stats: sourceStats['7161'] },
                { key: '2286', label: '신버전 (2286)', chipColor: '#c8f7dc', chipBorder: 'rgba(110,231,183,0.5)', chipBg: 'rgba(18,84,62,0.5)', stats: sourceStats['2286'] },
                { key: 'web', label: '일반 웹 (www)', chipColor: '#bfe3ff', chipBorder: 'rgba(125,211,252,0.5)', chipBg: 'rgba(16,62,96,0.5)', stats: sourceStats.web },
              ].map((row) => (
                <div
                  key={row.key}
                  data-testid={`visit-source-${row.key}`}
                  className="lg-glass-soft p-2 text-center"
                >
                  <span
                    className="inline-block whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-tight"
                    style={{ color: row.chipColor, border: `1px solid ${row.chipBorder}`, background: row.chipBg }}
                  >
                    {row.label}
                  </span>
                  <div className="mt-1.5 text-[11px]" style={{ color: '#98a0cb' }}>
                    오늘 <span className="font-bold" style={{ color: '#f3f5ff' }} suppressHydrationWarning>{row.stats.daily.toLocaleString()}</span>
                  </div>
                  <div className="text-[11px]" style={{ color: '#98a0cb' }}>
                    누적 <span className="font-bold" style={{ color: '#f3f5ff' }} suppressHydrationWarning>{row.stats.total.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
            {/* 비중 막대 + 일별 추이 꺾은선 그래프 (오늘/누적 · 7일/14일/전체 · 날짜 탭 상세) */}
            <VisitSourceCharts
              sourceStats={sourceStats}
              dailySeries={visitStats.dailySeries ?? []}
            />
            {/* 신버전(2286) 세부 — 8위 앱 신버전 안내 팝업 경유 vs 신버전 직접 진입 */}
            <div
              className="space-y-1 rounded-lg px-3 py-2"
              data-testid="visit-source-2286-detail"
              style={{ border: '1px solid rgba(110,231,183,0.28)', background: 'rgba(14,52,44,0.42)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold" style={{ color: '#8ff0bd' }}>
                  <span aria-hidden="true">↳</span> 신버전 (2286) 세부
                </span>
                <span className="whitespace-nowrap text-[10px]" style={{ color: '#98a0cb' }}>오늘 · 누적</span>
              </div>
              {[
                { key: 'popup', label: '팝업 경유', hint: '8위 앱 안내 팝업', stats: sourceStats.popup },
                { key: 'direct', label: '직접 진입', hint: '신버전 주소로 바로', stats: sourceStats.direct },
              ].map((row) => (
                <div
                  key={row.key}
                  data-testid={`visit-source-2286-${row.key}`}
                  className="flex items-center justify-between gap-2 text-[11px]"
                >
                  <span className="min-w-0 truncate font-semibold" style={{ color: '#e2e7fb' }}>
                    {row.label}
                    <span className="ml-1 text-[10px] font-normal" style={{ color: '#98a0cb' }}>{row.hint}</span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap" style={{ color: '#c6cdf0' }}>
                    오늘 <span className="font-bold" style={{ color: '#f3f5ff' }} suppressHydrationWarning>{row.stats.daily.toLocaleString()}</span>
                    {' · '}누적 <span className="font-bold" style={{ color: '#f3f5ff' }} suppressHydrationWarning>{row.stats.total.toLocaleString()}</span>
                  </span>
                </div>
              ))}
              <p className="text-[10px] leading-snug break-words" style={{ color: '#98a0cb' }}>
                세부 구분은 2026-12-19부터 집계 (이전 2286 누적은 합산)
              </p>
            </div>
            <div
              className="flex items-center justify-between rounded-lg px-3 py-1.5 text-[11px]"
              style={{ background: 'rgba(24,34,92,0.45)', border: '1px solid rgba(150,170,255,0.3)', color: '#cfd6ff' }}
            >
              <span className="font-semibold">8위 → 신버전 전환율</span>
              <span className="font-bold" data-testid="visit-source-conversion" suppressHydrationWarning>
                오늘 {formatConversionRate(sourceStats['2286'].daily, sourceStats['7161'].daily)} · 누적 {formatConversionRate(sourceStats['2286'].total, sourceStats['7161'].total)}
              </span>
            </div>
          </div>
        )}

        {/* 운영자: 국가별·언어별 유입 (방문 국가 x-vercel-ip-country · 선택 언어 lang) */}
        {showMasterUi && (
          <VisitGeoStatsCard
            countries={visitStats.countries}
            languages={visitStats.languages}
          />
        )}

        {/* 운영자: 다음 업데이트 투표 현황 (실시간 서버 집계) */}
        {showMasterUi && (
          <div
            className="lg-glass p-3 space-y-2"
            data-testid="year-end-vote-stats"
          >
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold" style={{ color: '#f7e2a0' }}>다음 업데이트 투표 현황</h3>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-[11px] font-semibold disabled:opacity-50"
                style={{ color: '#f7e2a0' }}
                disabled={voteStatsLoading}
                onClick={() => void loadVoteStats()}
                aria-label="다음 업데이트 투표 현황 새로고침"
              >
                <RefreshCw className={`h-3 w-3 ${voteStatsLoading ? 'animate-spin' : ''}`} />
                새로고침
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { key: 'palm', label: '손금', chipColor: '#fbe3a0', chipBorder: 'rgba(245,208,111,0.5)', chipBg: 'rgba(120,80,20,0.5)' },
                  { key: 'calendar', label: '길일', chipColor: '#c8f7dc', chipBorder: 'rgba(110,231,183,0.5)', chipBg: 'rgba(18,84,62,0.5)' },
                  { key: 'gwan', label: '관상', chipColor: '#cfd6ff', chipBorder: 'rgba(130,150,255,0.55)', chipBg: 'rgba(30,44,116,0.55)' },
                ] as const
              ).map((row) => {
                const count = voteStats?.counts[row.key] ?? 0
                const total = voteStats?.total ?? 0
                const pct = total > 0 ? Math.round((count / total) * 1000) / 10 : 0
                return (
                  <div
                    key={row.key}
                    data-testid={`year-end-vote-${row.key}`}
                    className="lg-glass-soft p-2 text-center"
                  >
                    <span
                      className="inline-block whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-tight"
                      style={{ color: row.chipColor, border: `1px solid ${row.chipBorder}`, background: row.chipBg }}
                    >
                      {row.label}
                    </span>
                    <div className="mt-1.5 text-sm font-bold" style={{ color: '#f3f5ff' }} suppressHydrationWarning>
                      {voteStats ? count.toLocaleString() : '—'}
                      <span className="ml-0.5 text-[10px] font-semibold" style={{ color: '#98a0cb' }}>표</span>
                    </div>
                    <div className="text-[10px]" style={{ color: '#98a0cb' }} suppressHydrationWarning>
                      {voteStats ? `${pct}%` : '—'}
                    </div>
                  </div>
                )
              })}
            </div>
            <div
              className="flex items-center justify-between rounded-lg px-3 py-1.5 text-[11px]"
              style={{ background: 'rgba(120,80,20,0.42)', border: '1px solid rgba(245,208,111,0.35)', color: '#fbe3a0' }}
            >
              <span className="font-semibold">합계</span>
              <span className="font-bold" data-testid="year-end-vote-total" suppressHydrationWarning>
                {voteStats ? voteStats.total.toLocaleString() : '—'}표
              </span>
            </div>
            <p
              data-testid="year-end-vote-updated"
              className="px-1 text-[10px] leading-snug break-words"
              style={{ color: '#98a0cb' }}
              suppressHydrationWarning
            >
              {voteStatsFailed && !voteStats
                ? '집계를 불러오지 못했습니다 — 새로고침을 눌러 주세요'
                : voteStatsUpdatedLabel ?? '불러오는 중…'}
              {' · '}실시간 서버 집계 · 1인 1표(기기 기준)
            </p>
          </div>
        )}

        {showMasterUi && user?.nickname && (
          <MasterPointGrantPanel grantedBy={user.nickname.trim()} />
        )}

        {/* 프리미엄 구독 배너 — 홈 「2027 정미년 신년운세」 배너와 같은 금빛 쉬머·테두리 글로우 */}
        <Link
          href={APP_ROUTES.premium}
          prefetch={false}
          translate="no"
          aria-label={t('userProfile.premium')}
          className="notranslate relative flex w-full items-center gap-3 overflow-hidden rounded-[20px] px-4 py-3 text-left transition-all duration-300 hover:brightness-110 active:scale-[0.985]"
          style={{
            background:
              'linear-gradient(115deg, rgba(92,64,14,0.92) 0%, rgba(52,40,24,0.9) 36%, rgba(14,21,52,0.94) 100%)',
            border: '1.5px solid rgba(251,191,36,0.8)',
            boxShadow:
              '0 10px 30px rgba(2,6,24,0.55), 0 0 24px rgba(212,175,55,0.22), inset 0 1px 0 rgba(255,255,255,0.16)',
            backdropFilter: 'blur(12px) saturate(120%)',
          }}
        >
          {/* 왼쪽 금빛 후광 */}
          <span
            aria-hidden
            className="pointer-events-none absolute -left-10 -top-10 h-32 w-32 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.45) 0%, transparent 68%)' }}
          />
          {/* 상단 유리 반사 */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.13) 0%, transparent 100%)' }}
          />
          {/* 대각선 금빛 쉬머 (3.9초 주기) */}
          <span aria-hidden className="ny-banner-sheen" />
          {/* 테두리 금빛 글로우 펄스 (4.8초 호흡) */}
          <span aria-hidden className="ny-banner-rim-pulse" />
          {/* 내부 금테 라인 */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-[3px] rounded-[17px]"
            style={{ border: '1px solid rgba(247,231,168,0.22)' }}
          />

          {/* 왕관 엠블럼 */}
          <span
            aria-hidden
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            style={{
              background:
                'linear-gradient(150deg, rgba(255,248,219,0.24) 0%, rgba(212,175,55,0.18) 60%, rgba(212,175,55,0.08) 100%)',
              border: '1px solid rgba(251,191,36,0.7)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3), 0 0 14px rgba(251,191,36,0.28)',
            }}
          >
            <Crown
              className="h-6 w-6"
              style={{ color: '#ffe9a8', filter: 'drop-shadow(0 0 8px rgba(251,191,36,0.85))' }}
            />
          </span>

          <span className="relative min-w-0 flex-1">
            <span
              className="lux-gold-text block truncate text-[15px] font-extrabold leading-tight"
              style={{ letterSpacing: '0.01em' }}
            >
              {t('userProfile.premium')}
            </span>
            <span
              className="mt-1 block text-[11.5px] font-semibold leading-tight line-clamp-2"
              style={{ color: '#f4e3ba', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}
            >
              {t('premium.heroSubtitle')}
            </span>
          </span>

          {/* 프리미엄 뱃지 + 이동 표시 (세로 스택) */}
          <span className="relative flex shrink-0 flex-col items-center justify-center gap-1">
            <span
              className="inline-flex items-center justify-center rounded-full px-1.5 py-px text-[9.5px] font-black uppercase leading-[1.35] tracking-[0.06em]"
              style={{
                color: '#2a1a03',
                whiteSpace: 'nowrap',
                background:
                  'linear-gradient(140deg, #fff6cf 0%, #ffe184 38%, #f0c23c 68%, #c99a24 100%)',
                boxShadow:
                  'inset 0 0 0 1px rgba(255,252,236,0.7), inset 0 -1px 0 rgba(120,84,12,0.35), 0 1px 7px rgba(251,191,36,0.5)',
              }}
            >
              {t('userProfile.premiumBadge')}
            </span>
            <span
              aria-hidden
              className="ny-banner-arrow-glow relative flex h-7 w-7 items-center justify-center rounded-full text-[15px] font-extrabold leading-none"
              style={{
                paddingBottom: '2px',
                color: '#1a1206',
                background: 'linear-gradient(135deg, rgba(251,191,36,0.98) 0%, rgba(217,119,6,0.98) 100%)',
              }}
            >
              ›
              <span aria-hidden className="ny-banner-glint">✦</span>
            </span>
          </span>
        </Link>

        {/* ✨ Pi 앱 쇼케이스 플래그 ON일 때만: 친구 초대 · 추천 카드 (기존 /share 페이지 그대로 연결) */}
        {showPiAppsShowcase && (
          <Link
            href={APP_ROUTES.share}
            prefetch={false}
            translate="no"
            data-testid="pi-apps-refer-card"
            aria-label={t('piApps.referTitle')}
            className="notranslate relative flex w-full items-center gap-3 overflow-hidden rounded-[20px] px-4 py-3 text-left transition-all duration-300 hover:brightness-110 active:scale-[0.985]"
            style={{
              background:
                'linear-gradient(120deg, rgba(88,58,180,0.92) 0%, rgba(46,34,120,0.92) 42%, rgba(14,20,58,0.96) 100%)',
              border: '1.5px solid rgba(245,208,111,0.62)',
              boxShadow:
                '0 10px 30px rgba(2,6,24,0.55), 0 0 22px rgba(139,92,246,0.24), inset 0 1px 0 rgba(255,255,255,0.16)',
              backdropFilter: 'blur(12px) saturate(120%)',
            }}
          >
            {/* 금빛 후광 */}
            <span
              aria-hidden
              className="pointer-events-none absolute -left-8 -top-8 h-28 w-28 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.38) 0%, transparent 68%)' }}
            />
            {/* 상단 유리 반사 */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
              style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 100%)' }}
            />
            {/* 내부 금테 라인 */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-[3px] rounded-[17px]"
              style={{ border: '1px solid rgba(247,231,168,0.2)' }}
            />

            {/* 선물 엠블램 */}
            <span
              aria-hidden
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              style={{
                background:
                  'linear-gradient(150deg, rgba(255,240,190,0.28) 0%, rgba(139,92,246,0.32) 60%, rgba(88,40,168,0.22) 100%)',
                border: '1px solid rgba(251,191,36,0.72)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3), 0 0 14px rgba(251,191,36,0.28)',
              }}
            >
              <Gift
                className="h-6 w-6"
                style={{ color: '#ffe9a8', filter: 'drop-shadow(0 0 8px rgba(251,191,36,0.85))' }}
              />
            </span>

            <span className="relative min-w-0 flex-1">
              <span className="flex min-w-0 items-center gap-1.5">
                <span
                  className="truncate text-[15px] font-extrabold leading-tight"
                  style={{ color: '#fff6d6', letterSpacing: '0.01em', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}
                >
                  {t('piApps.referTitle')}
                </span>
                <span
                  className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-1.5 py-px text-[9.5px] font-black leading-[1.45]"
                  data-testid="pi-apps-refer-count"
                  style={{
                    color: '#2a1a03',
                    background:
                      'linear-gradient(140deg, #fff6cf 0%, #ffe184 38%, #f0c23c 68%, #c99a24 100%)',
                    boxShadow:
                      'inset 0 0 0 1px rgba(255,252,236,0.7), inset 0 -1px 0 rgba(120,84,12,0.35), 0 1px 7px rgba(251,191,36,0.45)',
                  }}
                >
                  {t('piApps.referCount').replace('{n}', String(user?.referralCount ?? 0))}
                </span>
              </span>
              <span
                className="mt-1 line-clamp-1 text-[11.5px] font-semibold leading-tight"
                style={{ color: '#e7dcff', textShadow: '0 1px 4px rgba(0,0,0,0.55)' }}
              >
                {t('piApps.referSubtitle')}
              </span>
            </span>

            {/* 이동 버튼 */}
            <span
              aria-hidden
              className="relative inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-3 py-2 text-[12.5px] font-extrabold"
              style={{
                color: '#ffffff',
                background: 'linear-gradient(180deg, #b266ee 0%, #8a44d8 48%, #5a26a8 100%)',
                border: '1px solid rgba(232,200,255,0.7)',
                boxShadow: '0 6px 16px rgba(70,40,160,0.45), inset 0 1px 0 rgba(255,255,255,0.25)',
              }}
            >
              {t('piApps.referGo')} ›
            </span>
          </Link>
        )}

        {/* 출석체크 · 보너스 받기 섹션 — flex-col gap-4로 완전 독립 분리 */}
        <div className="flex flex-col gap-4">

          {/* 섹션 헤더 */}
          <div className="text-center px-4">
            <h3
              className="font-extrabold mb-1"
              style={{ fontSize: 18, color: '#f7e2a0', textShadow: '0 0 16px rgba(245,208,111,0.45)' }}
            >
              ✦ {t('userProfile.checkInBonusHeading')} ✦
            </h3>
            <p className="text-xs text-white/70">{t('userProfile.checkInBonusSub')}</p>
          </div>

          {/* 출석체크 카드 */}
          <button
            onClick={() => setShowAttendance(true)}
            className="w-full text-white transition-all active:scale-[0.98]"
            style={{
              borderRadius: 20,
            background: 'linear-gradient(135deg, #111c52 0%, #1c3480 40%, #1f3a8e 68%, #0b1240 100%)',
            border: '1px solid rgba(245,208,111,0.5)',
            boxShadow: '0 10px 32px rgba(8,14,48,0.55), 0 0 26px rgba(212,175,55,0.14), inset 0 1px 0 rgba(255,240,200,0.2)',
            padding: '18px 16px 16px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* sparkle bg dots */}
          <div style={{ position: 'absolute', top: 10, right: 60, width: 4, height: 4, borderRadius: '50%', background: 'rgba(255,255,255,0.5)' }} />
          <div style={{ position: 'absolute', top: 30, right: 100, width: 3, height: 3, borderRadius: '50%', background: 'rgba(255,255,255,0.35)' }} />
          <div style={{ position: 'absolute', bottom: 18, left: 120, width: 3, height: 3, borderRadius: '50%', background: 'rgba(255,255,255,0.4)' }} />
          <div style={{ position: 'absolute', top: 14, left: 130, width: 2, height: 2, borderRadius: '50%', background: 'rgba(255,255,255,0.5)' }} />

          <div className="flex items-center gap-3">
            {/* 좌측 아이콘 */}
            <div
              className="relative flex-shrink-0"
              style={{
                width: 72, height: 72,
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(10,4,30,0.55), 0 0 0 2px rgba(245,208,111,0.55)',
              }}
            >
              <img
                src="/icons/attendance-card.jpg"
                alt={t('userProfile.attendance')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            {/* 중앙 텍스트 */}
            <div className="flex-1 text-left min-w-0">
              <div
                className="font-extrabold leading-tight"
                style={{ fontSize: 20, textShadow: '0 1px 8px rgba(0,0,0,0.3)' }}
              >
                {t('userProfile.attendance')}
              </div>
              <div className="text-sm mt-0.5" style={{ opacity: 0.9 }}>
                {todayChecked ? t('userProfile.attendanceComplete') : t('userProfile.attendanceReward')}
              </div>
              <div className="text-xs mt-1" style={{ opacity: 0.7 }}>
                {t('attendance.description')}
              </div>
            </div>

            {/* 우측 체크 + 화살표 */}
            <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
              <div
                style={{
                  width: 44, height: 44, borderRadius: '50%',
                  background: todayChecked
                    ? 'linear-gradient(135deg, #fff0bd, #d9a63f)'
                    : 'rgba(255,255,255,0.10)',
                  boxShadow: todayChecked
                    ? '0 0 16px rgba(245,208,111,0.65), 0 0 0 2px rgba(255,240,190,0.55)'
                    : '0 0 0 2px rgba(245,208,111,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Check className="h-5 w-5" style={{ color: todayChecked ? '#2a1a04' : '#f7e2a0' }} />
              </div>
              <ChevronRight className="h-4 w-4" style={{ opacity: 0.6 }} />
            </div>
          </div>

          {/* 하단 주간 진행바 */}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.15)' }}>
            <div className="flex items-center justify-between mb-2 px-0.5">
              <span className="text-xs font-bold" style={{ opacity: 0.9 }}>
                {t('attendance.weekly')}
              </span>
              <span className="text-xs" style={{ opacity: 0.7 }}>
                {attendanceData.filter(d => {
                  const dDate = new Date(d)
                  const now = new Date()
                  const startOfWeek = new Date(now)
                  startOfWeek.setDate(now.getDate() - now.getDay())
                  startOfWeek.setHours(0, 0, 0, 0)
                  return dDate >= startOfWeek
                }).length}/7
              </span>
            </div>
            <div
              className="w-full rounded-full overflow-hidden"
              style={{ height: 8, background: 'rgba(255,255,255,0.2)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(attendanceData.filter(d => {
                    const dDate = new Date(d)
                    const now = new Date()
                    const startOfWeek = new Date(now)
                    startOfWeek.setDate(now.getDate() - now.getDay())
                    startOfWeek.setHours(0, 0, 0, 0)
                    return dDate >= startOfWeek
                  }).length / 7) * 100}%`,
                  background: 'linear-gradient(90deg, #a78bfa, #f5d06f)',
                  boxShadow: '0 0 8px rgba(245,208,111,0.7)',
                }}
              />
            </div>
          </div>
          </button>

          {/* 보너스 받기 카드 — 프리미엄 구독자·운영자 포함 모든 사용자에게 표시 */}
          <button
            id="bonus-card"
            onClick={() => canClaimReward() ? setShowRoulette(true) : null}
            disabled={!canClaimReward()}
            className={`w-full text-white transition-all active:scale-[0.98] ${highlightBonus ? 'animate-bonus-highlight' : ''}`}
            style={{
              borderRadius: 20,
            background: canClaimReward()
              ? 'linear-gradient(135deg, #4a2508 0%, #7a3f0c 28%, #b06a14 56%, #e2a33a 82%, #f7d67a 100%)'
              : 'linear-gradient(135deg, #2b1b4a, #1a1030)',
            border: canClaimReward() ? '1px solid rgba(255,232,170,0.6)' : '1px solid rgba(212,175,55,0.2)',
            boxShadow: canClaimReward()
              ? '0 10px 34px rgba(120,60,8,0.5), 0 0 26px rgba(245,208,111,0.22), inset 0 1px 0 rgba(255,246,214,0.32), inset 0 -18px 32px rgba(60,28,6,0.4)'
              : '0 4px 16px rgba(0,0,0,0.25)',
            padding: '18px 16px 16px',
            position: 'relative',
            overflow: 'hidden',
            cursor: canClaimReward() ? 'pointer' : 'not-allowed',
          }}
        >
          {canClaimReward() && <span className="bonus-card-sheen" aria-hidden="true" />}
          {/* sparkle bg */}
          <div style={{ position: 'absolute', top: 12, right: 80, width: 4, height: 4, borderRadius: '50%', background: 'rgba(255,255,255,0.5)' }} />
          <div style={{ position: 'absolute', top: 28, right: 130, width: 3, height: 3, borderRadius: '50%', background: 'rgba(255,255,255,0.4)' }} />
          <div style={{ position: 'absolute', bottom: 20, left: 110, width: 3, height: 3, borderRadius: '50%', background: 'rgba(255,255,255,0.35)' }} />

          <div className="flex items-center gap-3">
            {/* 좌측 보물상자 아이콘 */}
            <div
              className="relative flex-shrink-0"
              style={{
                width: 72, height: 72,
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(234,88,12,0.5), 0 0 0 2px rgba(251,191,36,0.35)',
              }}
            >
              <img
                src="/icons/bonus-chest.jpg"
                alt={t('userProfile.bonus')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            {/* 중앙 텍스트 */}
            <div className="flex-1 text-left min-w-0">
              <div
                className="font-extrabold leading-tight"
                style={{ fontSize: 20, textShadow: '0 1px 8px rgba(0,0,0,0.3)' }}
              >
                {t('userProfile.bonus')}
              </div>
              <div className="text-sm mt-0.5" style={{ opacity: 0.9 }}>
                {canClaimReward()
                  ? t('userProfile.bonusWatchAdLine')
                  : t('userProfile.bonusAllClaimedToday')}
              </div>
              <div className="text-xs mt-1" style={{ opacity: 0.7 }}>
                {canClaimReward()
                  ? t('userProfile.bonusDailyHint')
                  : t('userProfile.availableTomorrow')}
              </div>
            </div>

            {/* 우측 룰렛/50P — 출석체크 체크 서클과 동일한 44px */}
            <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
              <div
                style={{
                  width: 44, height: 44,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  boxShadow: '0 0 16px rgba(251,191,36,0.6), 0 0 0 2px rgba(255,255,255,0.3)',
                  position: 'relative',
                }}
              >
                <img
                  src="/icons/roulette-wheel.jpg"
                  alt="50P"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(0,0,0,0.4)',
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 900, color: '#fbbf24', lineHeight: 1.2 }}>50P</span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4" style={{ opacity: 0.6 }} />
            </div>
          </div>

          {/* 하단 일일 보상 진행바 */}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
            <div className="flex items-center justify-between mb-2 px-0.5">
              <span className="text-xs font-bold" style={{ opacity: 0.95 }}>
                {canClaimReward()
                  ? t('userProfile.dailyRewardWithMax')
                      .replace('{current}', String(dailyRewardCount))
                      .replace('{max}', String(DAILY_AD_REWARD_LIMIT))
                  : t('userProfile.dailyRewardCompleteToday')}
              </span>
              <Gift className="h-4 w-4" style={{ opacity: 0.7 }} />
            </div>
            <div
              className="w-full rounded-full overflow-hidden"
              style={{ height: 8, background: 'rgba(255,255,255,0.25)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(dailyRewardCount / DAILY_AD_REWARD_LIMIT) * 100}%`,
                  background: 'linear-gradient(90deg, #f5d06f, #fff6d6)',
                  boxShadow: '0 0 10px rgba(251,191,36,0.8)',
                }}
              />
            </div>
          </div>
          </button>

        </div>{/* end flex-col gap-4 wrapper */}

        {/* 업적 시스템 */}
        <div className="lg-glass p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold flex items-center gap-1.5" style={{ color: '#f7e2a0', fontSize: 'clamp(17.5px, 2.7vw, 22px)' }}>
              <Trophy className="h-[18px] w-[18px]" style={{ color: '#f5d06f', filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.7))' }} />
              {t('userProfile.achievements')}
            </h3>
            <span className="text-sm font-semibold tabular-nums" style={{ color: '#c6cdf0' }}>
              {achievements.filter(a => a.completed).length}/{achievements.length}
            </span>
          </div>
          <div className="grid grid-cols-3 auto-rows-fr gap-2">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                data-achieved={achievement.completed ? 'true' : 'false'}
                className="flex flex-col items-center px-2 py-2.5 rounded-xl text-center transition-all overflow-hidden"
                style={
                  achievement.completed
                    ? {
                        border: '1px solid rgba(245,208,111,0.72)',
                        background: 'linear-gradient(160deg, rgba(120,80,20,0.62) 0%, rgba(60,34,10,0.72) 100%)',
                        boxShadow: '0 0 16px rgba(212,175,55,0.22), inset 0 1px 0 rgba(255,236,180,0.28)',
                      }
                    : {
                        border: '1px solid rgba(212,175,55,0.2)',
                        background: 'linear-gradient(160deg, rgba(24,11,48,0.74) 0%, rgba(15,7,32,0.82) 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(255,236,180,0.06)',
                      }
                }
              >
                <span
                  className="text-xl leading-none"
                  style={{ filter: achievement.completed ? 'drop-shadow(0 0 8px rgba(251,191,36,0.75))' : 'saturate(0.7) opacity(0.85)' }}
                >
                  {achievement.icon}
                </span>
                <p className="text-[14px] font-bold leading-tight mt-1.5 break-words w-full" style={{ color: achievement.completed ? '#fdeac0' : '#d3d9f7' }}>{achievement.title}</p>
                <div className="mt-auto pt-1.5 w-full flex justify-center">
                  {!achievement.completed ? (
                    <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: 'rgba(4,8,30,0.75)' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(achievement.progress / achievement.maxProgress) * 100}%`,
                          background: 'linear-gradient(90deg, #5b7bf0 0%, #8ea6ff 50%, #f5d06f 100%)',
                          boxShadow: '0 0 6px rgba(130,150,255,0.6)',
                        }}
                      />
                    </div>
                  ) : (
                    <span
                      className="inline-block text-[12px] font-black px-1.5 py-px rounded-full leading-none"
                      style={{ color: '#2a1a04', background: 'linear-gradient(180deg,#fff0bd,#e0ab45)', boxShadow: '0 0 8px rgba(212,175,55,0.45)' }}
                    >
                      {achievement.reward}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 레벨 안내 */}
        <div className="lg-glass rounded-3xl p-4 sm:p-6 overflow-hidden">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-extrabold flex items-center gap-2 text-lg" style={{ color: '#f7e2a0' }}>
              <Crown className="h-5 w-5" style={{ color: '#f5d06f', filter: 'drop-shadow(0 0 8px rgba(251,191,36,0.8))' }} />
              <span className="lg-gold-text">{t('userProfile.levelSystem')}</span>
            </h3>
            <span className="text-[14px] leading-none" style={{ color: '#f7e2a0', opacity: 0.8 }} aria-hidden>✦</span>
          </div>
          <div className="lg-gold-rule mb-4" aria-hidden />
          <LevelSystemCards
            currentLevel={
              showMasterUi ? OPERATOR_LEVEL : computeLevelFromPoints(contextPoints).level
            }
            guideOnly={showMasterUi}
            t={t}
          />
        </div>

        {/* 메뉴 */}
        <div className="lg-glass overflow-hidden">
          {menuItems.map((item, idx) => {
            const Icon = item.icon
            return (
              <Link
                key={idx}
                href={item.href}
                prefetch={false}
                translate="no"
                className="notranslate flex items-center justify-between p-4 transition-colors hover:bg-white/[0.04]"
                style={{ borderBottom: idx < menuItems.length - 1 ? '1px solid rgba(212,175,55,0.2)' : 'none' }}
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5" style={{ color: '#f5d06f' }} />
                  <span className="font-semibold" style={{ color: '#f3f5ff' }}>{item.label}</span>
                </div>
                <ChevronRight className="h-5 w-5" style={{ color: '#98a0cb' }} />
              </Link>
            )
          })}
        </div>
      </main>

      {/* ✨ Pi 앱 쇼케이스 플래그 ON일 때만 프로필에도 `Pi 앱` 하단바 표시 */}
      {showPiAppsShowcase && <BottomNav />}

      {/* Pick Draw 모달 */}
      {showPickDraw && (
        <div className="lg-overlay fixed inset-0 flex items-center justify-center z-[70] p-4">
          <div className="lg-modal-card rounded-3xl p-6 max-w-md w-full relative">
            <button
              onClick={() => { setShowPickDraw(false); setDrawResult(null); }}
              className="absolute top-3 right-3"
              style={{ color: '#c6cdf0' }}
              aria-label={t('common.close')}
            >
              <X className="h-6 w-6" />
            </button>

            <h3 className="text-2xl font-extrabold text-center lg-gold-text mb-2">{t('userProfile.pickDrawTitle')}</h3>
            <p className="text-center text-sm mb-6" style={{ color: '#c6cdf0' }}>{t('userProfile.pickDrawSubtitle')}</p>

            {drawResult ? (
              <div className="text-center">
                <div className="mb-4 text-6xl animate-bounce">🎁</div>
                <p className="mb-1 text-sm" style={{ color: '#c6cdf0' }}>{t('common.congrats')}</p>
                <p className="text-3xl font-black lg-gold-text inline-block">{drawResult}P</p>
                <p className="text-xs mt-2" style={{ color: '#c6cdf0' }}>{t('userProfile.rewardReceived')}</p>
                <Button
                  onClick={() => { setShowPickDraw(false); setDrawResult(null); }}
                  className="lg-btn-gold mt-4 font-bold"
                >
                  {t('common.close')}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* 상단 3개 상자 */}
                <div className="flex justify-center gap-4">
                  {[0, 1, 2].map((i) => (
                    <button
                      key={i}
                      onClick={() => handlePickDraw(i)}
                      disabled={isDrawing}
                      className="flex flex-col items-center group"
                    >
                      <div className="text-6xl transform hover:scale-125 transition-transform">
                        {isDrawing ? '📦' : '🎁'}
                      </div>
                      <div className="text-xs mt-2" style={{ color: '#c6cdf0' }}>{t('userProfile.giftBoxNumber').replace('{n}', String(i + 1))}</div>
                    </button>
                  ))}
                </div>

                {/* 하단 2개 상자 */}
                <div className="flex justify-center gap-4">
                  {[3, 4].map((i) => (
                    <button
                      key={i}
                      onClick={() => handlePickDraw(i)}
                      disabled={isDrawing}
                      className="flex flex-col items-center group"
                    >
                      <div className="text-6xl transform hover:scale-125 transition-transform">
                        {isDrawing ? '📦' : '🎁'}
                      </div>
                      <div className="text-xs mt-2" style={{ color: '#c6cdf0' }}>{t('userProfile.giftBoxNumber').replace('{n}', String(i + 1))}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 룰렛 모달 */}
      {showRoulette && (
        <div className="roulette-overlay fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4">
          <div className="roulette-modal relative w-full max-w-sm">
            <div className="roulette-modal-aura" aria-hidden="true" />
            <button
              onClick={() => { setShowRoulette(false); setRouletteResult(null); setSpinDeg(0); }}
              aria-label={t('common.close')}
              className="roulette-close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="roulette-header">
              <Sparkles className="h-3.5 w-3.5" />
              <h3>{t('roulette.title')}</h3>
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <div className="roulette-divider" aria-hidden="true" />

            <BonusRouletteWheel
              segments={ROULETTE_SEGMENTS}
              rotationDeg={spinDeg}
              spinning={isSpinning}
              revealed={!!rouletteResult}
              spinDurationMs={ROULETTE_SPIN_MS}
              soundLabels={{ mute: t('roulette.mute'), unmute: t('roulette.unmute') }}
            />

            {rouletteResult ? (
              <div className="roulette-result">
                <div className="roulette-result-badge">
                  <Sparkles className="h-3 w-3" />
                  <span>{t('common.congrats')}</span>
                </div>
                <p className="roulette-result-value">{rouletteResult}</p>
                <p className="roulette-result-note">{t('userProfile.rewardReceived')}</p>
                <button
                  type="button"
                  onClick={() => { setShowRoulette(false); setRouletteResult(null); setSpinDeg(0); }}
                  className="roulette-cta"
                >
                  {t('common.close')}
                </button>
              </div>
            ) : (
              <div className="roulette-actions">
                <button
                  type="button"
                  onClick={spinRoulette}
                  disabled={isSpinning || !canClaimReward()}
                  className={`roulette-cta${isSpinning ? ' is-spinning' : ''}`}
                >
                  {isSpinning
                    ? t('roulette.spinning')
                    : !canClaimReward()
                      ? t('userProfile.bonusAllClaimedToday')
                      : t('roulette.spin')}
                </button>
                <p className="roulette-hint">
                  {canClaimReward()
                    ? t('userProfile.dailyRewardWithMax')
                        .replace('{current}', String(dailyRewardCount))
                        .replace('{max}', String(DAILY_AD_REWARD_LIMIT))
                    : t('userProfile.availableTomorrow')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 출석부 모달 */}
      {showAttendance && (
        <div className="lg-overlay fixed inset-0 flex items-center justify-center z-[70] p-4">
          <div className="lg-modal-card rounded-3xl p-6 max-w-sm w-full relative">
            <button
              onClick={() => setShowAttendance(false)}
              className="absolute top-3 right-3"
              style={{ color: '#c6cdf0' }}
              aria-label={t('common.close')}
            >
              <X className="h-6 w-6" />
            </button>

            <h3 className="text-xl font-extrabold text-center lg-gold-text mb-2">{t('attendance.title')}</h3>
            <p className="text-center text-sm mb-4" style={{ color: '#c6cdf0' }}>{t('attendance.description')}</p>

            {/* 주간 출석 현황 */}
            <div className="grid grid-cols-7 gap-2 mb-6">
              {getWeekDays().map((day, i) => (
                <div key={i} className="text-center">
                  <div
                    className={`text-xs mb-1 ${day.isToday ? 'font-bold' : ''}`}
                    style={{ color: day.isToday ? '#f7e2a0' : '#98a0cb' }}
                  >
                    {day.dayName}
                  </div>
                  <div
                    className="w-10 h-10 mx-auto rounded-full flex items-center justify-center text-sm font-semibold"
                    style={
                      day.isChecked
                        ? { background: 'linear-gradient(180deg,#fff0bd,#d9a63f)', color: '#2a1a04', boxShadow: '0 0 12px rgba(212,175,55,0.5)', border: '1px solid rgba(255,240,190,0.85)' }
                        : day.isToday
                          ? { background: 'rgba(30,44,116,0.55)', color: '#f3f5ff', border: '1.5px solid rgba(245,208,111,0.75)', boxShadow: '0 0 10px rgba(212,175,55,0.3)' }
                          : { background: 'rgba(5,9,34,0.7)', color: '#8f9ac8', border: '1px solid rgba(212,175,55,0.18)' }
                    }
                  >
                    {day.isChecked ? <Check className="h-5 w-5" /> : day.dayNum}
                  </div>
                </div>
              ))}
            </div>

            {/* 출석 통계 */}
            <div className="lg-glass-soft rounded-xl p-3 mb-4">
              <div className="flex justify-between text-sm">
                <span style={{ color: '#c6cdf0' }}>{t('attendance.weekly')}</span>
                <span className="font-bold" style={{ color: '#f7e2a0' }}>{getWeekDays().filter(d => d.isChecked).length}/7{t('userProfile.day')}</span>
              </div>
            </div>

            {/* 출석체크 버튼 */}
            <Button
              onClick={() => { handleAttendanceCheck(); }}
              disabled={todayChecked}
              className={`w-full py-3 font-bold ${todayChecked ? 'opacity-60 cursor-not-allowed' : 'lg-btn-gold'}`}
              style={todayChecked ? { background: 'rgba(24,34,92,0.5)', color: '#c6cdf0', border: '1px solid rgba(212,175,55,0.2)' } : undefined}
            >
              {todayChecked ? t('attendance.checkedButton') : t('attendance.checkButton')}
            </Button>
          </div>
        </div>
      )}

      <style jsx>{`
        /* ── 보너스 카드: 골드 광택 스윕 ── */
        .bonus-card-sheen {
          position: absolute;
          top: -40%;
          left: -60%;
          width: 70%;
          height: 180%;
          pointer-events: none;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.28), transparent);
          transform: rotate(18deg);
          animation: bonusCardSheen 4.6s ease-in-out infinite;
        }

        @keyframes bonusCardSheen {
          0% {
            transform: translateX(0) rotate(18deg);
            opacity: 0;
          }
          10% {
            opacity: 0.9;
          }
          52% {
            opacity: 0;
          }
          100% {
            transform: translateX(430%) rotate(18deg);
            opacity: 0;
          }
        }

        /* ── 보너스 룰렛 모달 ── */
        .roulette-overlay {
          background: radial-gradient(circle at 50% 28%, rgba(24,34,92, 0.5), rgba(2,4,16, 0.93) 64%);
          -webkit-backdrop-filter: blur(6px);
          backdrop-filter: blur(6px);
          animation: rouletteOverlayIn 0.22s ease-out;
        }

        .roulette-modal {
          border-radius: 28px;
          padding: 20px 16px 18px;
          overflow: hidden;
          background:
            radial-gradient(140% 70% at 50% -10%, rgba(80,100,224, 0.42), transparent 62%),
            linear-gradient(165deg, #2a1149 0%, #1b0a33 46%, #0c0419 100%);
          border: 1px solid rgba(226, 189, 106, 0.42);
          box-shadow:
            0 28px 64px rgba(0, 0, 0, 0.7),
            inset 0 0 0 1px rgba(255, 240, 189, 0.06),
            0 0 46px rgba(74,96,220, 0.22);
          animation: rouletteModalIn 0.28s cubic-bezier(0.2, 1.2, 0.4, 1);
        }

        .roulette-modal::before {
          content: '';
          position: absolute;
          inset: 7px;
          border-radius: 22px;
          border: 1px solid rgba(226, 189, 106, 0.16);
          pointer-events: none;
        }

        .roulette-modal-aura {
          position: absolute;
          top: -38%;
          left: 50%;
          width: 130%;
          height: 76%;
          transform: translateX(-50%);
          background: radial-gradient(circle, rgba(90,110,230, 0.32), transparent 66%);
          filter: blur(22px);
          pointer-events: none;
        }

        .roulette-header {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #f3d489;
        }

        .roulette-header h3 {
          font-size: 17px;
          font-weight: 800;
          letter-spacing: 0.09em;
          background: linear-gradient(180deg, #fff8dc 8%, #f0cd77 54%, #c3922c 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .roulette-divider {
          position: relative;
          height: 1px;
          width: 74%;
          margin: 10px auto 0;
          background: linear-gradient(90deg, transparent, rgba(226, 189, 106, 0.62), transparent);
        }

        .roulette-divider::after {
          content: '';
          position: absolute;
          left: 50%;
          top: 50%;
          width: 5px;
          height: 5px;
          transform: translate(-50%, -50%) rotate(45deg);
          border-radius: 1px;
          background: linear-gradient(135deg, #fff2c4, #c3922c);
          box-shadow: 0 0 8px rgba(246, 208, 112, 0.8);
        }

        .roulette-close {
          position: absolute;
          top: 11px;
          right: 11px;
          z-index: 4;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: rgba(255, 240, 200, 0.8);
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(226, 189, 106, 0.28);
          transition: background 0.15s ease, transform 0.15s ease;
        }

        .roulette-close:active {
          transform: scale(0.92);
          background: rgba(255, 255, 255, 0.12);
        }

        .roulette-actions {
          position: relative;
          margin-top: 2px;
        }

        .roulette-cta {
          position: relative;
          overflow: hidden;
          display: block;
          width: 100%;
          padding: 14px 18px;
          border-radius: 16px;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: 0.01em;
          color: #33200a;
          background: linear-gradient(180deg, #fff6d3 0%, #f6d780 34%, #e2b148 68%, #b9821f 100%);
          border: 1px solid rgba(255, 244, 205, 0.85);
          box-shadow:
            0 10px 26px rgba(226, 177, 72, 0.34),
            inset 0 1px 0 rgba(255, 255, 255, 0.8),
            inset 0 -2px 0 rgba(122, 74, 6, 0.35);
          transition: transform 0.12s ease, box-shadow 0.15s ease, filter 0.15s ease;
        }

        .roulette-cta::after {
          content: '';
          position: absolute;
          top: 0;
          bottom: 0;
          left: -55%;
          width: 40%;
          background: linear-gradient(105deg, transparent, rgba(255, 255, 255, 0.62), transparent);
          transform: skewX(-18deg);
          animation: rouletteCtaShine 3.2s ease-in-out infinite;
        }

        .roulette-cta:active:not(:disabled) {
          transform: translateY(1px) scale(0.995);
        }

        .roulette-cta:disabled {
          cursor: not-allowed;
          filter: saturate(0.3) brightness(0.82);
          box-shadow: none;
        }

        .roulette-cta:disabled::after {
          display: none;
        }

        .roulette-hint {
          margin-top: 10px;
          text-align: center;
          font-size: 11px;
          color: rgba(200,212,255, 0.6);
        }

        .roulette-result {
          position: relative;
          text-align: center;
        }

        .roulette-result-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 14px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.16em;
          color: #ffe9a8;
          background: rgba(226, 189, 106, 0.1);
          border: 1px solid rgba(226, 189, 106, 0.4);
        }

        .roulette-result-value {
          margin: 6px 0 0;
          font-size: 46px;
          line-height: 1.02;
          font-weight: 900;
          background: linear-gradient(180deg, #fffbe6 6%, #f8dc93 42%, #e0ab35 72%, #b47f18 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          filter: drop-shadow(0 3px 12px rgba(246, 208, 112, 0.35));
          animation: rouletteResultPop 0.5s cubic-bezier(0.2, 1.35, 0.4, 1);
        }

        .roulette-result-note {
          margin-top: 2px;
          font-size: 11.5px;
          color: rgba(208,218,255, 0.72);
        }

        .roulette-result .roulette-cta {
          max-width: 210px;
          margin: 14px auto 0;
        }

        @keyframes rouletteOverlayIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes rouletteModalIn {
          from {
            opacity: 0;
            transform: translateY(12px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes rouletteCtaShine {
          0% {
            left: -55%;
          }
          55% {
            left: 120%;
          }
          100% {
            left: 120%;
          }
        }

        @keyframes rouletteResultPop {
          0% {
            opacity: 0;
            transform: scale(0.7);
          }
          70% {
            transform: scale(1.06);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>

    </div>
  )
}
