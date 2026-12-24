"use client"

/**
 * 연말 3연타 업데이트 — 홈 자물쇠 티저 + 다음 업데이트 투표.
 *
 * 배치: components/home-client.tsx 의 `이번 주 행운번호 3D` 버튼 바로 아래,
 * `카테고리 선택`(2×3 카테고리 카드) 박스 바로 위. 기존 6카테고리 카드는
 * 손대지 않으며, 이 파일 하나만 추가·한 줄 삽입해 다른 기능 브랜치와의
 * 머지 충돌을 최소화한다.
 *
 * - 자물쇠 티저 2장(2탄 전생 리포트 / 3탄 2027 맞춤 행운 부적) → 티저 모달
 * - 다음 업데이트 투표 3후보 → localStorage 저장 + 서버 `/api/shared/year-end-vote`
 *   실시간 집계(1인 1표, `public.year_end_votes`).
 *   · 이미 저장된 투표가 있는 기기는 홈을 다시 열 때 1회만 조용히 서버에 동기화.
 *   · 화면에는 꾸며낸 % 없이 서버가 실제로 응답한 참여 수만 보여 주고,
 *   · 2026-12-31(KST)부터 후보별 실제 득표수를 간략히 공개한다.
 *   자세한 저장·동기화 규칙은 lib/year-end-vote.ts 참고.
 */

import { useCallback, useEffect, useRef, useState } from "react"
import { useBackLayer } from '@/lib/back-nav'
import { createPortal } from "react-dom"
import { useLanguage } from "@/lib/language-context"
import {
  daysUntilKst,
  fetchYearEndVoteStats,
  isYearEndVoteResultOpen,
  readYearEndVote,
  saveYearEndVote,
  submitYearEndVoteRemote,
  syncYearEndVoteIfNeeded,
  type TeaserVoteChoice,
  type YearEndVoteRecord,
  type YearEndVoteStats,
} from "@/lib/year-end-vote"

// 2탄(전생 리포트)은 카테고리 선택 박스 안의 오픈 카드로 나갔고,
// 이 티저 섹션에는 잠금 상태인 3탄(2027 맞춤 행운 부적)만 남는다.
type TeaserTier = 2 | 3

interface TierConfig {
  tier: TeaserTier
  titleKey: string
  dateKey: string
  taglineKey: string
  dateFullKey: string
  descKey: string
  /** KST 기준 공개일 — D-day 표시용. */
  openDate: { year: number; month: number; day: number }
  tone: 'violet' | 'amber'
}

const TIER_CONFIG: TierConfig[] = [
  {
    tier: 3,
    titleKey: 'teaser.t3.title',
    dateKey: 'teaser.t3.date',
    taglineKey: 'teaser.t3.tagline',
    dateFullKey: 'teaser.t3.dateFull',
    descKey: 'teaser.t3.desc',
    openDate: { year: 2026, month: 12, day: 31 },
    tone: 'amber',
  },
]

const VOTE_CONFIG: { id: TeaserVoteChoice; nameKey: string; descKey: string; emblem: string }[] = [
  { id: 'palm', nameKey: 'teaser.vote.opt.palm', descKey: 'teaser.vote.opt.palmDesc', emblem: '/images/vote/emblem-palm.webp' },
  { id: 'calendar', nameKey: 'teaser.vote.opt.calendar', descKey: 'teaser.vote.opt.calendarDesc', emblem: '/images/vote/emblem-calendar.webp' },
  { id: 'gwan', nameKey: 'teaser.vote.opt.gwan', descKey: 'teaser.vote.opt.gwanDesc', emblem: '/images/vote/emblem-face.webp' },
]

/** 자물쇠 아이콘 — 황금 자물쇠. */
function GoldLock({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.15)}
      viewBox="0 0 24 28"
      fill="none"
      aria-hidden="true"
      style={{ filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.75)) drop-shadow(0 2px 2px rgba(0,0,0,0.55))' }}
    >
      <path d="M6.5 12.5 V9.2 a5.5 5.5 0 0 1 11 0 v3.3" stroke="#ffe9a8" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="3" y="12" width="18" height="14" rx="3.4" fill="#f3d67f" stroke="#8a6a22" strokeWidth="0.9" />
      <circle cx="12" cy="17.8" r="2.1" fill="#5a3f08" />
      <path d="M12 19.4 v3.2" stroke="#5a3f08" strokeWidth="2" strokeLinecap="round" />
      <path d="M5 14.2 h14" stroke="#fff8dc" strokeWidth="0.9" opacity="0.6" strokeLinecap="round" />
    </svg>
  )
}

/** 티저 카드 썸네일 — 흐릿한 실루엣 아트 + 중앙 자물쇠. */
function TierArt({ tier, tone }: { tier: TeaserTier; tone: 'violet' | 'amber' }) {
  return (
    <span
      aria-hidden="true"
      className="relative block h-[50px] w-[42px] shrink-0 overflow-hidden rounded-[9px]"
      style={{
        border: '1.2px solid rgba(240,201,74,0.9)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.18)',
        background:
          tone === 'violet'
            ? 'linear-gradient(150deg, #6a52c8 0%, #2a1f6a 48%, #0d0930 100%)'
            : 'linear-gradient(150deg, #6a2a14 0%, #3a1610 60%, #1c0a0c 100%)',
      }}
    >
      {tone === 'violet' ? (
        <svg viewBox="0 0 42 50" width="42" height="50" style={{ position: 'absolute', inset: 0, filter: 'blur(0.6px)' }}>
          <defs>
            <radialGradient id={`te-moon-${tier}`} cx="42%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#fffbe8" />
              <stop offset="55%" stopColor="#f2d98a" />
              <stop offset="100%" stopColor="#a67c26" />
            </radialGradient>
          </defs>
          <circle cx="21" cy="15" r="13" fill="rgba(251,191,36,0.35)" />
          <circle cx="21" cy="15" r="8" fill={`url(#te-moon-${tier})`} />
          <circle cx="24.4" cy="12.8" r="7" fill="#2c2168" />
          <path d="M21 24 C15.5 26 12.5 32 11.5 39 C11 44 10.5 47 9.5 50 H32.5 C31.5 47 31 44 30.5 39 C29.5 32 26.5 26 21 24Z" fill="#0b0725" />
          <circle cx="21" cy="23.6" r="3.8" fill="#0b0725" />
          <g fill="#fff3c4">
            <circle cx="6" cy="7" r="0.9" />
            <circle cx="35" cy="6" r="1.1" />
            <circle cx="37" cy="21" r="0.8" />
            <circle cx="5" cy="23" r="0.8" />
            <path d="M31 12 l0.9 2.1 2.1 0.9 -2.1 0.9 -0.9 2.1 -0.9 -2.1 -2.1 -0.9 2.1 -0.9z" />
          </g>
        </svg>
      ) : (
        <svg viewBox="0 0 42 50" width="42" height="50" style={{ position: 'absolute', inset: 0, filter: 'blur(0.5px)' }}>
          <rect x="8" y="6" width="26" height="38" rx="3" fill="#f3d67f" stroke="#7a240d" strokeWidth="1.2" />
          <rect x="11.5" y="10" width="19" height="30" rx="1.5" fill="none" stroke="#7a240d" strokeWidth="0.9" strokeDasharray="2 1.4" />
          <path d="M17 19 h8 M21 19 v7 M18 23 h6" stroke="#8a2208" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="33" cy="40" r="3.6" fill="#ffd964" />
          <path d="M6 5 l0.8 2 2 0.8 -2 0.8 -0.8 2 -0.8 -2 -2 -0.8 2 -0.8z" fill="#fff3c4" />
        </svg>
      )}
      {/* 어두운 베일 + 중앙 자물쇠 */}
      <span
        className="absolute inset-0 flex items-center justify-center"
        style={{
          background:
            tone === 'violet'
              ? 'linear-gradient(180deg, rgba(6,8,30,0.08) 0%, rgba(6,8,30,0.42) 100%)'
              : 'linear-gradient(180deg, rgba(20,8,6,0.10) 0%, rgba(20,8,6,0.46) 100%)',
        }}
      >
        <GoldLock size={16} />
      </span>
    </span>
  )
}

export function YearEndTeaser() {
  const { t, language } = useLanguage()

  const [mounted, setMounted] = useState(false)
  const [openTier, setOpenTier] = useState<TeaserTier | null>(null)
  const [vote, setVote] = useState<YearEndVoteRecord | null>(null)
  const [serverStats, setServerStats] = useState<YearEndVoteStats | null>(null)
  const [resultOpen, setResultOpen] = useState(false)
  const [dday, setDday] = useState<Record<TeaserTier, number | null>>({ 2: null, 3: null })
  const voteRef = useRef<HTMLDivElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)

  // 마운트 뒤에만 localStorage·KST 날짜를 읽어 SSR 하이드레이션 불일치를 피한다.
  useEffect(() => {
    setMounted(true)
    const saved = readYearEndVote()
    setVote(saved)
    setResultOpen(isYearEndVoteResultOpen())
    const next: Record<TeaserTier, number | null> = { 2: null, 3: null }
    for (const cfg of TIER_CONFIG) {
      const days = daysUntilKst(cfg.openDate)
      next[cfg.tier] = days > 0 ? days : null
    }
    setDday(next)

    // 기존에 이 폰에 눌러 둔 투표가 아직 서버에 없으면 1회만 조용히 동기화하고,
    // 실제 서버 집계(참여 수)를 읽어 온다. 실패하면 로컬 안내 문구로 남는다.
    let cancelled = false
    void (async () => {
      let stats: YearEndVoteStats | null = null
      if (saved) {
        const syncResult = await syncYearEndVoteIfNeeded(saved)
        stats = syncResult?.stats ?? null
      }
      if (!stats) stats = await fetchYearEndVoteStats()
      if (!cancelled && stats) setServerStats(stats)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // 모달 열림: 배경 스크롤 잠금 · ESC 닫기 · 닫기 버튼 포커스.
  useEffect(() => {
    if (!openTier) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenTier(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [openTier])

  /** `{name}` 플레이스홀더 치환. */
  const tf = useCallback(
    (key: string, vars: Record<string, string | number>) => {
      let out = t(key)
      for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v))
      return out
    },
    [t],
  )

  const handleVote = useCallback((choice: TeaserVoteChoice) => {
    // 1인 1회 고정 — 이미 투표한 기기에서는 어떤 후보를 눌러도 선택이 바뀌지 않는다.
    if (vote) return
    const existing = readYearEndVote()
    if (existing) {
      setVote(existing)
      return
    }
    const record = saveYearEndVote(choice)
    setVote(record)
    // 버튼 클릭 즉시 로컬 저장 + 서버 POST(1인 1표). 포인트 지급은 없음.
    void submitYearEndVoteRemote(record.choice, record.votedAt).then((result) => {
      if (result?.stats) setServerStats(result.stats)
    })
  }, [vote])

  // 모달의 "투표하고 기다리기" → 모달을 닫고 투표 영역으로 이동.
  const handleVoteCta = useCallback(() => {
    setOpenTier(null)
    requestAnimationFrame(() => {
      const el = voteRef.current
      if (!el) return
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.setAttribute('data-focus', '1')
      window.setTimeout(() => el.removeAttribute('data-focus'), 1800)
    })
  }, [])

  const activeTier = openTier != null ? TIER_CONFIG.find((c) => c.tier === openTier) ?? null : null

  // 폰 뒤로가기 → 티저 미리보기 모달을 닫는다.
  useBackLayer(!!activeTier, () => setOpenTier(null))

  return (
    <section
      data-testid="year-end-teaser"
      aria-label={t('teaser.title')}
      className="relative mb-2.5 overflow-hidden rounded-2xl px-3 pb-2.5 pt-2.5"
      style={{
        background: 'linear-gradient(180deg, rgba(20,26,72,0.72) 0%, rgba(9,13,42,0.82) 100%)',
        border: '1.5px solid rgba(212,175,55,0.42)',
        boxShadow: '0 10px 26px rgba(4,1,16,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
        backdropFilter: 'blur(8px) saturate(120%)',
      }}
    >
      {/* ── 헤더: 제목 + 3단계 로드맵 뱃지 (1/3 · 2/3 · 3/3) ── */}
      <div className="mb-2 flex items-center gap-1.5">
        <span aria-hidden className="shrink-0 text-[12px]">🎁</span>
        <h2
          className="lux-gold-text min-w-0 flex-1 break-words text-[13px] font-extrabold leading-tight"
          style={{ letterSpacing: '0.03em' }}
        >
          {t('teaser.title')}
        </h2>
        <span
          role="img"
          aria-label={t('teaser.roadmapAria')}
          data-testid="teaser-roadmap"
          className="flex shrink-0 items-center gap-0.5"
        >
          {[1, 2, 3].map((n) => (
            <span key={n} className="flex items-center gap-0.5">
              {n > 1 && (
                <span aria-hidden className="text-[8px] leading-none" style={{ color: '#9c8a52' }}>
                  ›
                </span>
              )}
              <span
                className="rounded-full px-1.5 py-[2px] text-[9.5px] font-black leading-none"
                style={
                  // 1탄(별자리×오행)·2탄(전생 리포트)은 오픈 완료 — 3탄만 잠금 대기
                  n <= 2
                    ? {
                        background: 'linear-gradient(135deg, #fff6cf 0%, #f0c23c 100%)',
                        color: '#3a2400',
                        border: '1px solid rgba(255,246,208,0.9)',
                        boxShadow: '0 0 8px rgba(251,191,36,0.45)',
                      }
                    : {
                        background: 'rgba(10,14,44,0.7)',
                        color: '#c9b98a',
                        border: '1px solid rgba(212,175,55,0.38)',
                      }
                }
              >
                {n}/3
              </span>
            </span>
          ))}
        </span>
      </div>

      {/* ── 다음 업데이트 투표 ── */}
      <div
        id="year-end-vote"
        ref={voteRef}
        data-testid="year-end-vote"
        className="mt-0 rounded-2xl px-2.5 py-2.5 transition-all"
        style={{
          background: 'linear-gradient(180deg, rgba(26,22,74,0.62) 0%, rgba(8,10,36,0.8) 100%)',
          border: '1.3px solid rgba(212,175,55,0.4)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
        }}
      >
        <div className="flex items-center gap-1.5">
          <h3 className="min-w-0 flex-1 break-words text-[12px] font-extrabold" style={{ color: '#ffe9a8' }}>
            {t('teaser.vote.title')}
          </h3>
          {vote ? (
            <span
              data-testid="vote-status"
              data-voted="1"
              className="flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-[2px] text-[8.5px] font-black leading-none"
              style={{
                background: 'linear-gradient(135deg, #fff6cf 0%, #f0c23c 100%)',
                color: '#3a2400',
                border: '1px solid rgba(255,246,208,0.9)',
              }}
            >
              ✓ {t('teaser.vote.saved')}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-[11.5px] leading-snug" style={{ color: '#cbbfe8' }}>
          {t('teaser.vote.subtitle')}
        </p>

        <div
          role="group"
          aria-label={t('teaser.vote.title')}
          className="mt-2 grid grid-cols-3 gap-1.5"
        >
          {VOTE_CONFIG.map((opt) => {
            const isPicked = vote?.choice === opt.id
            const isDim = Boolean(vote) && !isPicked
            return (
              <button
                key={opt.id}
                type="button"
                data-vote-choice={opt.id}
                data-testid={`vote-option-${opt.id}`}
                aria-pressed={isPicked}
                disabled={Boolean(vote)}
                onClick={() => handleVote(opt.id)}
                className="relative min-w-0 overflow-hidden rounded-[12px] px-1.5 py-1.5 text-left transition-all active:scale-[0.97] disabled:cursor-default disabled:active:scale-100"
                style={
                  isPicked
                    ? {
                        background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 30%, #f0c23c 68%, #c99a24 100%)',
                        border: '1.3px solid rgba(255,246,208,0.95)',
                        boxShadow: '0 0 14px rgba(251,191,36,0.4), inset 0 1px 0 rgba(255,255,255,0.7)',
                      }
                    : vote
                      ? {
                          // 비선택 카드는 카드 배경·테두리만 살짝 가라앉히고 opacity는 낮추지 않는다 —
                          // 안쪽 엠블럼(손금·달력·관상)이 어둡게 묻히지 않도록.
                          background: 'linear-gradient(180deg, rgba(26,32,78,0.5) 0%, rgba(10,14,44,0.62) 100%)',
                          border: '1.2px solid rgba(212,175,55,0.32)',
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)',
                        }
                      : {
                          background: 'linear-gradient(180deg, rgba(26,32,78,0.72) 0%, rgba(10,14,44,0.86) 100%)',
                          border: '1.2px solid rgba(212,175,55,0.42)',
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
                        }
                }
              >
                <span className="relative block min-w-0">
                  {/* B안 미니 엠블럼 — 어두운 카드에서도 선명하게 보이도록 opacity 대신 은은한 밝기 보정 */}
                  <span className="mb-[6px] flex justify-center">
                    <span
                      aria-hidden="true"
                      data-testid={`vote-emblem-${opt.id}`}
                      className="relative block h-[44px] w-[44px] shrink-0 overflow-hidden rounded-[11px]"
                      style={{
                        border: isPicked ? '1.3px solid rgba(255,246,208,0.95)' : '1.2px solid rgba(240,201,74,0.92)',
                        background: '#141a46',
                        boxShadow: isPicked
                          ? '0 5px 14px rgba(40,22,0,0.45), 0 0 0 1px rgba(255,246,208,0.55), 0 0 16px rgba(255,236,160,0.55)'
                          : '0 4px 12px rgba(0,0,0,0.5), 0 0 10px rgba(251,191,36,0.32), inset 0 1px 0 rgba(255,255,255,0.18)',
                      }}
                    >
                      <img
                        src={opt.emblem}
                        alt=""
                        width={44}
                        height={44}
                        draggable={false}
                        className="block h-full w-full object-cover"
                        style={{ filter: isPicked ? 'contrast(1.04) saturate(1.04)' : 'brightness(1.1) contrast(1.05) saturate(1.05)' }}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[2px] block rounded-[8px]"
                        style={{ border: isPicked ? '1px solid rgba(255,246,208,0.4)' : '1px solid rgba(247,231,168,0.24)' }}
                      />
                    </span>
                  </span>
                  <span className="flex items-start gap-1">
                    <span
                      className="min-w-0 flex-1 break-words text-[12px] font-extrabold leading-tight"
                      style={{ color: isPicked ? '#2a1a03' : isDim ? 'rgba(239,230,207,0.86)' : '#efe6cf' }}
                    >
                      {t(opt.nameKey)}
                    </span>
                  </span>
                  <span
                    className="mt-0.5 block break-words text-[10px] leading-tight"
                    style={{ color: isPicked ? 'rgba(50,30,4,0.82)' : isDim ? 'rgba(169,159,208,0.86)' : '#a99fd0' }}
                  >
                    {t(opt.descKey)}
                  </span>
                  {isPicked && (
                    <span
                      data-testid="vote-my-pick"
                      className="mt-1.5 inline-flex max-w-full items-center gap-0.5 rounded-full px-1.5 py-[2px] text-[8px] font-black leading-none"
                      style={{ background: 'rgba(58,36,0,0.88)', color: '#ffe9a8' }}
                    >
                      <span aria-hidden>✓</span>
                      <span className="truncate">{t('teaser.vote.myPick')}</span>
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        <p
          data-testid="vote-note"
          className="mt-1.5 break-words text-[10.5px] font-bold leading-snug"
          style={{ color: '#e9d9a3' }}
        >
          {vote ? t('teaser.vote.lockedNote') : t('teaser.vote.hint')}
        </p>
        {serverStats && serverStats.total > 0 ? (
          <p
            data-testid="vote-total-note"
            data-source="server"
            className="mt-0.5 break-words text-[10px] leading-snug"
            style={{ color: '#8f86b8' }}
          >
            {tf('teaser.vote.participants', {
              n: serverStats.total.toLocaleString(language === 'ko' ? 'ko-KR' : 'en-US'),
            })}
          </p>
        ) : vote ? (
          <p
            data-testid="vote-total-note"
            data-source="local"
            className="mt-0.5 break-words text-[10px] leading-snug"
            style={{ color: '#8f86b8' }}
          >
            {t('teaser.vote.localNote')}
          </p>
        ) : null}
        {resultOpen && serverStats && serverStats.total > 0 ? (
          <div
            data-testid="vote-results"
            className="mt-1.5 grid grid-cols-3 gap-1.5"
          >
            {VOTE_CONFIG.map((opt) => (
              <div
                key={opt.id}
                data-testid={`vote-result-${opt.id}`}
                className="min-w-0 rounded-[10px] px-1.5 py-1 text-center"
                style={{
                  background: 'rgba(8,11,36,0.72)',
                  border: '1px solid rgba(212,175,55,0.32)',
                }}
              >
                <div className="truncate text-[9.5px] font-bold" style={{ color: '#cbbfe8' }}>
                  {t(opt.nameKey)}
                </div>
                <div className="text-[12px] font-black leading-tight" style={{ color: '#ffe9a8' }}>
                  {serverStats.counts[opt.id].toLocaleString(language === 'ko' ? 'ko-KR' : 'en-US')}
                  <span className="ml-0.5 text-[9.5px] font-bold" style={{ color: '#c9b98a' }}>
                    · {serverStats.pct[opt.id]}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      {/* ── 3탄 · 2027 맞춤 행운 부적 — 가로 전체 배너 (12.31 공개 예정 · 잠금) ──
          카테고리 선택 바로 위. 기존 2칸 작은 카드 대신 가로 전체로 큼직하게 옮기되,
          부적 예고 아트와 황금 자물쇠 스타일은 그대로 유지한다(오픈된 것처럼 꾸미지 않는다). */}
      {TIER_CONFIG.map((cfg) => {
        const days = dday[cfg.tier]
        return (
          <button
            key={cfg.tier}
            type="button"
            data-teaser-tier={cfg.tier}
            data-testid={`teaser-card-${cfg.tier}`}
            aria-haspopup="dialog"
            aria-label={tf('teaser.cardAria', { title: t(cfg.titleKey) })}
            onClick={() => setOpenTier(cfg.tier)}
            className="group relative mt-2.5 flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-[16px] p-3 text-left transition-all active:scale-[0.98]"
            style={{
              background:
                'linear-gradient(120deg, rgba(68,36,20,0.84) 0%, rgba(40,22,20,0.9) 46%, rgba(16,10,30,0.94) 100%)',
              border: '1.4px solid rgba(212,175,55,0.5)',
              boxShadow: '0 8px 22px rgba(2,6,24,0.48), inset 0 1px 0 rgba(255,255,255,0.1)',
            }}
          >
            {/* 왼쪽 주황 기운 + 상단 유리 반사 + 내부 금테 */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ background: 'radial-gradient(ellipse at 12% 50%, rgba(251,146,60,0.28) 0%, transparent 58%)' }}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
              style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 100%)' }}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-[3px] rounded-[13px]"
              style={{ border: '1px solid rgba(247,231,168,0.16)' }}
            />

            {/* 부적 예고 아트 + 자물쇠 — 기존 티저 아트 그대로, 배너에 맞게 조금 크게 */}
            <span aria-hidden className="relative z-10 block shrink-0" style={{ transform: 'scale(1.16)', transformOrigin: 'center' }}>
              <TierArt tier={cfg.tier} tone={cfg.tone} />
            </span>

            {/* 텍스트 — 3탄 칩 · 12.31 공개 · D-day · 제목 · 한 줄 설명 · 공개 예정 */}
            <span className="relative z-10 flex min-w-0 flex-1 flex-col">
              <span className="flex w-full items-center gap-1">
                <span
                  className="shrink-0 rounded-full px-1.5 py-[2px] text-[10px] font-black leading-none"
                  style={{
                    background: 'rgba(8,10,34,0.78)',
                    color: '#ffe9a8',
                    border: '1px solid rgba(212,175,55,0.55)',
                  }}
                >
                  {tf('teaser.tierLabel', { n: cfg.tier })}
                </span>
                <span
                  className="shrink-0 rounded-full px-1.5 py-[2px] text-[10px] font-extrabold leading-none"
                  style={{
                    background: 'rgba(58,36,0,0.45)',
                    color: '#ffe9a8',
                    border: '1px solid rgba(212,175,55,0.5)',
                  }}
                >
                  {tf('teaser.openOn', { date: t(cfg.dateKey) })}
                </span>
                {days != null && (
                  <span
                    className="ml-auto shrink-0 rounded-full px-1.5 py-[1px] text-[9.5px] font-black leading-none"
                    style={{
                      background: 'rgba(251,191,36,0.16)',
                      color: '#ffe9a8',
                      border: '1px solid rgba(251,191,36,0.45)',
                    }}
                  >
                    {tf('teaser.dday', { d: days })}
                  </span>
                )}
              </span>
              <span
                className="mt-1 break-words text-[16px] font-extrabold leading-tight"
                style={{ color: '#fff7e0', textShadow: '0 1px 6px rgba(2,6,24,0.9)' }}
              >
                {t(cfg.titleKey)}
              </span>
              <span
                className="mt-0.5 line-clamp-2 break-words text-[11px] leading-snug"
                style={{ color: '#c9bfe6' }}
              >
                {t(cfg.taglineKey)}
              </span>
              <span className="mt-1.5 flex w-full items-center gap-1">
                <span
                  className="text-[10.5px] font-extrabold leading-none"
                  style={{ color: '#f6d365', letterSpacing: language === 'ar' ? 0 : '0.08em' }}
                >
                  {t('teaser.soon')}
                </span>
                <span aria-hidden className="ml-auto shrink-0 text-[15px] font-extrabold leading-none" style={{ color: '#f6d365' }}>
                  ›
                </span>
              </span>
            </span>
          </button>
        )
      })}


      {/* ── 티저 미리보기 모달 ── */}
      {mounted && activeTier && createPortal(
        <div
          role="presentation"
          onClick={() => setOpenTier(null)}
          className="fixed inset-0 z-[120] flex items-center justify-center px-6"
          style={{ background: 'rgba(2,5,20,0.74)', backdropFilter: 'blur(5px) saturate(0.95)' }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="teaser-modal-title"
            data-testid="teaser-modal"
            data-tier={activeTier.tier}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[330px] rounded-[28px] p-[1.6px]"
            style={{
              background:
                'linear-gradient(160deg, #fff6cf 0%, #e8c25a 20%, #8a6a22 44%, #f3d67f 66%, #b8860b 86%, #fff0b8 100%)',
              boxShadow:
                '0 0 0 1px rgba(255,246,208,0.22), 0 0 48px rgba(212,175,55,0.4), 0 34px 90px rgba(0,0,0,0.78)',
            }}
          >
            <div
              className="relative overflow-hidden rounded-[26.4px] px-5 pb-5 pt-7"
              style={{
                background:
                  'radial-gradient(120% 55% at 50% 0%, rgba(64,76,164,0.5) 0%, rgba(12,18,56,0) 62%), radial-gradient(70% 40% at 50% 100%, rgba(96,56,160,0.22) 0%, rgba(12,18,56,0) 70%), linear-gradient(180deg, rgba(19,25,68,0.985) 0%, rgba(9,13,40,0.995) 55%, rgba(6,9,30,1) 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), inset 0 0 0 1px rgba(255,246,208,0.1)',
              }}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-[5px] rounded-[22px]"
                style={{ border: '1px solid rgba(247,231,168,0.16)' }}
              />
              <span aria-hidden className="pointer-events-none absolute left-8 top-12 text-[9px]" style={{ color: '#ffe9a8' }}>✦</span>
              <span aria-hidden className="pointer-events-none absolute right-10 top-20 text-[7px] opacity-80" style={{ color: '#ffe9a8' }}>✦</span>
              <span aria-hidden className="pointer-events-none absolute bottom-24 left-12 text-[8px] opacity-80" style={{ color: '#ffe9a8' }}>✧</span>

              <button
                ref={closeBtnRef}
                type="button"
                data-testid="teaser-modal-close"
                aria-label={t('teaser.modal.close')}
                onClick={() => setOpenTier(null)}
                className="absolute right-3 top-3 z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full text-[14px] font-bold leading-none transition-transform active:scale-90"
                style={{
                  background: 'rgba(10,14,44,0.82)',
                  border: '1px solid rgba(212,175,55,0.55)',
                  color: '#f7e7a8',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 4px 12px rgba(0,0,0,0.45)',
                }}
              >
                ✕
              </button>

              {/* n탄 pill */}
              <div
                className="mx-auto mb-3 flex h-[22px] w-fit items-center justify-center rounded-full px-3 text-[10px] font-black leading-none"
                style={{
                  background: 'linear-gradient(180deg, rgba(212,175,55,0.24) 0%, rgba(8,12,38,0.6) 100%)',
                  border: '1px solid rgba(212,175,55,0.62)',
                  color: '#ffe9a8',
                  letterSpacing: language === 'ar' ? 0 : '0.14em',
                  textShadow: '0 0 10px rgba(251,191,36,0.55)',
                }}
              >
                {tf('teaser.modal.tierTag', { n: activeTier.tier })}
              </div>

              {/* 자물쇠 메달리온 */}
              <div className="relative mx-auto mb-3 flex h-[84px] w-[84px] items-center justify-center">
                <span
                  aria-hidden
                  className="absolute -inset-4 rounded-full"
                  style={{
                    background: 'radial-gradient(circle, rgba(251,191,36,0.42) 0%, rgba(251,191,36,0.12) 42%, transparent 70%)',
                    filter: 'blur(3px)',
                  }}
                />
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: 'radial-gradient(circle at 36% 28%, rgba(92,58,168,0.95) 0%, rgba(22,12,58,0.98) 68%)',
                    border: '1.6px solid rgba(246,211,101,0.9)',
                    boxShadow: '0 0 22px rgba(251,191,36,0.45), inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -8px 18px rgba(0,0,0,0.45)',
                  }}
                />
                <span aria-hidden className="absolute inset-[5px] rounded-full" style={{ border: '1px dashed rgba(247,231,168,0.42)' }} />
                <span className="relative z-[2]">
                  <GoldLock size={34} />
                </span>
              </div>

              {/* COMING SOON · D-N */}
              <p
                className="text-center text-[11px] font-black leading-none"
                style={{
                  color: '#f6d365',
                  letterSpacing: language === 'ar' ? 0 : '0.2em',
                  textTransform: 'uppercase',
                  textShadow: '0 0 12px rgba(251,191,36,0.45)',
                }}
              >
                {t('teaser.soon')}
                {dday[activeTier.tier] != null ? ` · ${tf('teaser.dday', { d: dday[activeTier.tier] as number })}` : ''}
              </p>

              <h2
                id="teaser-modal-title"
                data-testid="teaser-modal-title"
                className="mt-2 break-words text-center text-[21px] font-black leading-tight"
                style={{ color: '#fff7e0', textShadow: '0 0 18px rgba(251,191,36,0.35), 0 2px 4px rgba(0,0,0,0.6)' }}
              >
                {tf('teaser.openOn', { date: t(activeTier.dateFullKey) })}
              </h2>

              <div className="my-2.5 flex items-center gap-2 px-2" aria-hidden>
                <span className="h-px flex-1" style={{ background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.6))' }} />
                <span className="text-[9px]" style={{ color: '#f7e7a8' }}>✦</span>
                <span className="h-px flex-1" style={{ background: 'linear-gradient(90deg, rgba(212,175,55,0.6), transparent)' }} />
              </div>

              <p
                data-testid="teaser-modal-desc"
                className="break-words text-center text-[12px] leading-relaxed"
                style={{ color: '#e3d8f7' }}
              >
                {t(activeTier.descKey)}
              </p>

              <button
                type="button"
                data-testid="teaser-vote-cta"
                onClick={handleVoteCta}
                className="relative mt-4 flex min-h-[48px] w-full items-center justify-center gap-1.5 overflow-hidden rounded-[15px] px-3 text-[13px] font-black leading-tight transition-transform active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 66%, #c99a24 100%)',
                  border: '1px solid rgba(255,246,208,0.85)',
                  color: '#2a1a03',
                  boxShadow:
                    '0 10px 24px rgba(251,191,36,0.42), 0 0 30px rgba(212,175,55,0.28), inset 0 1px 0 rgba(255,255,255,0.8)',
                }}
              >
                <span aria-hidden>🔔</span>
                <span className="min-w-0 break-words text-center">{t('teaser.modal.voteCta')}</span>
              </button>
              <button
                type="button"
                data-testid="teaser-modal-dismiss"
                onClick={() => setOpenTier(null)}
                className="mt-2 flex min-h-[40px] w-full items-center justify-center rounded-[13px] px-3 text-[12px] font-extrabold leading-tight transition-transform active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(180deg, rgba(26,32,78,0.72) 0%, rgba(10,14,44,0.86) 100%)',
                  border: '1px solid rgba(212,175,55,0.5)',
                  color: '#ffe9a8',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), 0 4px 14px rgba(0,0,0,0.35)',
                }}
              >
                {t('teaser.modal.close')}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  )
}
