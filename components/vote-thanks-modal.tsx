'use client'

/**
 * 🎁 1/1 완성본 투표 결과 감사 팝업 — B안 v2 (`"예정이었습니다만,"` 확정 문구)
 *
 * - 홈 첫 방문(첫 진입)에 한 번 표시한다. `다시 보지 않기`를 켜고 닫으면
 *   localStorage `dt_v4_vote_thanks_dismissed` 에 남겨 다시 띄우지 않는다.
 * - 결과 박스의 숫자는 `GET /api/shared/year-end-vote` 실시간 집계의 `%`
 *   (`Math.round`)만 바인딩한다. **인원수·표수(total·counts)는 절대 표시하지 않는다.**
 * - API 실패·네트워크 오류·`total === 0` 이면 결과 박스를 숨기고 숫자 없는
 *   감사·동시 오픈 fallback 문구로 대체한다(가짜 숫자 하드코딩 0).
 * - 이 팝업은 Pi 본진(`feat/v4-luxury-screens-main`) 전용이다. Play 스토어 판의
 *   결제·광고·법인 정보는 포함하지 않는다.
 * - 시각 디자인은 `popup-B-percent-bars-v2.png` 시안의 딥네이비/로열골드 톤·엠블럼·
 *   CSS 값을 그대로 옮겼다.
 */

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLanguage } from '@/lib/language-context'
import { useBackLayer } from '@/lib/back-nav'
import { fetchYearEndVoteStats, type TeaserVoteChoice, type YearEndVoteStats } from '@/lib/year-end-vote'

export const VOTE_THANKS_DISMISSED_KEY = 'dt_v4_vote_thanks_dismissed'

/** 홈 첫 방문 판정용 — '다시 보지 않기'로 저장된 적이 있는지. */
export function isVoteThanksDismissed(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(VOTE_THANKS_DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

function markVoteThanksDismissed(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(VOTE_THANKS_DISMISSED_KEY, '1')
  } catch {
    /* 저장소를 쓸 수 없으면 이번 방문만 닫는다. */
  }
}

interface VoteThanksModalProps {
  isOpen: boolean
  onClose: () => void
  /** `✦ 새해 기능 보러가기 ›` — 팝업을 닫은 뒤 새해 기능(프리미엄 v4 카드) 구역으로 스크롤. */
  onCta?: () => void
}

type LoadStatus = 'loading' | 'ready' | 'fallback'

const RESULT_ROWS: { id: TeaserVoteChoice; nameKey: string; emblem: string }[] = [
  { id: 'palm', nameKey: 'voteThanks.opt.palm', emblem: '/images/vote/emblem-palm.webp' },
  { id: 'gwan', nameKey: 'voteThanks.opt.gwan', emblem: '/images/vote/emblem-face.webp' },
  { id: 'calendar', nameKey: 'voteThanks.opt.calendar', emblem: '/images/vote/emblem-calendar.webp' },
]

/**
 * 🌅 새해 인사 2줄이 본문 끝에 더해진 뒤, 390×844 에서도 하단 `다시 보지 않기 · 닫기`가
 * 탭바에 걸리지 않도록 조밀 레이아웃(`data-vt-compact`)을 쓰는 언어.
 * (ko·zh·hi·th·ar·bn 은 기본 크기로도 여유가 있어 그대로 둔다.)
 */
const COMPACT_LANGUAGES = new Set(['en', 'es', 'fr', 'pt', 'de', 'vi', 'id', 'tl', 'tr', 'ja', 'ru'])

/** `{palm}`·`{gwan}`·`{calendar}` 를 실시간 % 로 바꾼다. */
function fillPct(template: string, pct: Record<TeaserVoteChoice, number>, isolate = false): string {
  // 아랍어(RTL) 본문에서 `48%` 가 `%48` 로 뒤집히지 않도록 숫자+% 를 LTR 격리문자로 감싼다.
  const token = (num: number) => (isolate ? `\u2066${num}%\u2069` : `${num}%`)
  return template
    .replace(/\{palm\}%/g, token(pct.palm))
    .replace(/\{gwan\}%/g, token(pct.gwan))
    .replace(/\{calendar\}%/g, token(pct.calendar))
}

/** `{b}` 자리에 굵은 글씨(강조) 조각을 끼워 넣는다. */
function renderWithBold(template: string, bold: string | null): ReactNode {
  if (!bold) return template
  const idx = template.indexOf('{b}')
  if (idx < 0) return template
  return (
    <>
      {template.slice(0, idx)}
      <b>{bold}</b>
      {template.slice(idx + 3)}
    </>
  )
}

const CROWN = (
  <svg className="vt-crown" width="40" height="25" viewBox="0 0 40 26" aria-hidden="true">
    <defs>
      <linearGradient id="vtCrownGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff6cf" />
        <stop offset=".5" stopColor="#f3cf63" />
        <stop offset="1" stopColor="#b8860b" />
      </linearGradient>
    </defs>
    <path
      d="M5.4 20 L2.2 7.4 L11.6 13.2 L20 3.2 L28.4 13.2 L37.8 7.4 L34.6 20 Z"
      fill="url(#vtCrownGold)"
      stroke="#8a6a22"
      strokeWidth="1"
    />
    <circle cx="20" cy="2.8" r="2.2" fill="#fff6cf" />
    <circle cx="2.2" cy="6.4" r="1.6" fill="#ffe9a8" />
    <circle cx="37.8" cy="6.4" r="1.6" fill="#ffe9a8" />
    <rect x="5.4" y="20" width="29.2" height="3.6" rx="1.7" fill="url(#vtCrownGold)" stroke="#8a6a22" strokeWidth=".8" />
  </svg>
)

/**
 * 시안(popup-B-percent-bars-v2.png)의 CSS를 그대로 옮긴 것.
 * - z-index 는 하단 탭바(z-50)·기존 공지 팝업(z-80) 위인 85.
 * - 긴 번역어(독일어·러시아어 등)에서도 잘리지 않도록 제목·이름·본문은 줄바꿈을 허용한다.
 */
const CSS = `
.vt-overlay{position:fixed;inset:0;z-index:85;display:flex;align-items:flex-start;justify-content:center;
  padding:16px 22px calc(92px + env(safe-area-inset-bottom, 0px));background:rgba(2,5,20,0.58);
  overflow-y:auto;-webkit-overflow-scrolling:touch;
  -webkit-backdrop-filter:blur(2px) saturate(0.98);backdrop-filter:blur(2px) saturate(0.98);
  font-family:var(--font-sans),'Noto Sans KR','Noto Sans CJK KR',sans-serif;
  letter-spacing:-0.01em;text-align:center;animation:vtFade .22s ease-out both;}
.vt-overlay *{box-sizing:border-box;margin:0;padding:0;}
.vt-overlay .vt-frame{position:relative;width:100%;max-width:342px;border-radius:30px;padding:2px;margin:auto 0;flex:0 0 auto;
  background:linear-gradient(160deg,#fff6cf 0%,#e8c25a 18%,#8a6a22 42%,#f3d67f 64%,#b8860b 86%,#fff0b8 100%);
  box-shadow:0 0 0 1px rgba(255,246,208,0.22),0 0 48px rgba(212,175,55,0.40),0 32px 80px rgba(0,0,0,0.8);
  animation:vtPop .26s cubic-bezier(.2,.9,.3,1.15) both;}
.vt-overlay .vt-inner{position:relative;overflow:hidden;border-radius:28px;padding:16px 15px 12px;
  background:
    radial-gradient(120% 50% at 50% 0%, rgba(72,86,186,0.55) 0%, rgba(12,18,56,0) 62%),
    radial-gradient(80% 40% at 50% 100%, rgba(104,58,170,0.26) 0%, rgba(12,18,56,0) 72%),
    linear-gradient(180deg,#141b4c 0%,#0b0f33 52%,#070a22 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(255,246,208,0.10);
  color:#e3d8f7;}
.vt-overlay .vt-innerline{position:absolute;inset:5px;border-radius:23px;border:1px solid rgba(247,231,168,0.16);pointer-events:none;}
.vt-overlay .vt-glow{position:absolute;left:50%;top:-74px;width:270px;height:180px;transform:translateX(-50%);
  background:radial-gradient(ellipse, rgba(251,191,36,0.28) 0%, transparent 70%);pointer-events:none;}
.vt-overlay .vt-star{position:absolute;color:#ffe9a8;pointer-events:none;line-height:1;}
.vt-overlay .vt-close{position:absolute;right:11px;top:11px;z-index:5;width:30px;height:30px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;background:rgba(10,14,44,0.82);cursor:pointer;
  border:1px solid rgba(212,175,55,0.55);color:#f7e7a8;font-size:12px;font-weight:700;
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.12),0 4px 12px rgba(0,0,0,0.45);}
.vt-overlay .vt-crown{display:block;margin:0 auto 3px;filter:drop-shadow(0 0 10px rgba(251,191,36,0.55));}
.vt-overlay .vt-kicker{display:inline-flex;align-items:center;justify-content:center;gap:6px;
  margin:0 auto 8px;padding:4px 12px;border-radius:999px;
  background:linear-gradient(180deg, rgba(212,175,55,0.24) 0%, rgba(8,12,38,0.6) 100%);
  border:1px solid rgba(212,175,55,0.62);color:#ffe9a8;font-size:10px;font-weight:900;
  letter-spacing:0.13em;text-shadow:0 0 10px rgba(251,191,36,0.55);white-space:nowrap;line-height:1.2;}
.vt-overlay .vt-title{font-size:22px;font-weight:900;line-height:1.26;color:#fff7e0;
  text-shadow:0 0 18px rgba(251,191,36,0.35),0 2px 4px rgba(0,0,0,0.6);letter-spacing:-0.01em;
  margin:0 0 8px;word-break:keep-all;overflow-wrap:break-word;}
.vt-overlay .vt-sub{font-size:12px;line-height:1.55;color:#cbbfe8;font-weight:600;word-break:keep-all;
  overflow-wrap:break-word;margin:0 0 8px;letter-spacing:-0.015em;}
.vt-overlay .vt-res{margin:0 0 10px;padding:11px 12px 12px;border-radius:18px;background:rgba(8,11,36,0.55);
  border:1px solid rgba(212,175,55,0.32);box-shadow:inset 0 1px 0 rgba(255,255,255,0.05);text-align:left;}
.vt-overlay .vt-res-head{display:flex;align-items:center;gap:6px;margin-bottom:9px;font-size:10px;font-weight:900;
  letter-spacing:0.16em;color:#f6d365;line-height:1.2;}
.vt-overlay .vt-res-head::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(212,175,55,0.5),transparent);}
.vt-overlay .vt-res-row{display:flex;align-items:center;gap:10px;}
.vt-overlay .vt-res-row + .vt-res-row{margin-top:9px;}
.vt-overlay .vt-res-emblem{width:38px;height:38px;flex:0 0 38px;border-radius:10px;overflow:hidden;
  border:1.2px solid rgba(240,201,74,0.9);background:#141a46;
  box-shadow:0 4px 10px rgba(0,0,0,0.45),0 0 10px rgba(251,191,36,0.25);}
.vt-overlay .vt-res-emblem img{display:block;width:100%;height:100%;object-fit:cover;}
.vt-overlay .vt-res-main{flex:1;min-width:0;}
.vt-overlay .vt-res-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:5px;}
.vt-overlay .vt-res-name{font-size:12.5px;font-weight:800;color:#fff7e0;line-height:1.25;word-break:keep-all;overflow-wrap:break-word;min-width:0;}
.vt-overlay .vt-res-pct{font-size:14px;font-weight:900;color:#ffe9a8;text-shadow:0 0 10px rgba(251,191,36,0.45);
  font-variant-numeric:tabular-nums;line-height:1;flex:0 0 auto;white-space:nowrap;}
.vt-overlay .vt-res-track{display:block;height:8px;border-radius:999px;background:rgba(5,8,28,0.9);
  border:1px solid rgba(212,175,55,0.28);overflow:hidden;}
.vt-overlay .vt-res-fill{display:block;height:100%;border-radius:999px;
  background:linear-gradient(90deg,#a8771a 0%,#e8c25a 55%,#fff6cf 100%);
  box-shadow:0 0 10px rgba(251,191,36,0.55);}
.vt-overlay .vt-body{font-size:12.4px;line-height:1.72;color:#e3d8f7;font-weight:500;word-break:keep-all;
  overflow-wrap:break-word;margin:0 0 8px;letter-spacing:-0.015em;}
.vt-overlay .vt-body b{color:#ffe9a8;font-weight:900;}
.vt-overlay .vt-line{display:block;}
/* 🌅 2027 새해 인사 2줄 — 본문 끝과 날짜 리본 사이 */
.vt-overlay .vt-ny{margin:0 0 10px;padding:8px 10px 9px;border-radius:14px;
  background:linear-gradient(180deg,rgba(251,191,36,0.17) 0%,rgba(251,191,36,0.05) 55%,rgba(8,12,38,0.32) 100%);
  border:1px solid rgba(240,201,74,0.5);
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.10),0 6px 16px rgba(0,0,0,0.22);
  word-break:keep-all;overflow-wrap:break-word;}
.vt-overlay .vt-ny-thanks{display:block;font-size:12px;font-weight:700;line-height:1.5;color:#f3e6c4;
  letter-spacing:-0.015em;text-shadow:0 1px 2px rgba(0,0,0,0.35);}
.vt-overlay .vt-ny-wish{display:block;margin-top:3px;font-size:13.2px;font-weight:900;line-height:1.35;
  color:#ffe9a8;letter-spacing:-0.01em;text-shadow:0 0 12px rgba(251,191,36,0.55),0 1px 2px rgba(0,0,0,0.4);}
.vt-overlay .vt-date{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 9px;padding:10px 10px;
  margin:0 0 9px;border-radius:15px;
  background:linear-gradient(180deg,rgba(212,175,55,0.24) 0%,rgba(8,12,38,0.62) 100%);
  border:1px solid rgba(212,175,55,0.62);
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.1),0 6px 16px rgba(0,0,0,0.28);}
.vt-overlay .vt-date-num{font-size:19px;font-weight:900;color:#ffe9a8;letter-spacing:0.02em;
  text-shadow:0 0 14px rgba(251,191,36,0.55);white-space:nowrap;font-variant-numeric:tabular-nums;line-height:1.1;}
.vt-overlay .vt-date-tag{padding:4px 9px;border-radius:999px;
  background:linear-gradient(135deg,#fff6cf 0%,#ffe184 32%,#f0c23c 66%,#c99a24 100%);
  color:#2a1a03;font-size:10.5px;font-weight:900;white-space:nowrap;line-height:1.15;
  border:1px solid rgba(255,246,208,0.85);box-shadow:0 2px 8px rgba(0,0,0,0.3);}
.vt-overlay .vt-cta{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:50px;
  padding:8px 14px;border-radius:15px;cursor:pointer;
  background:linear-gradient(135deg,#fff6cf 0%,#ffe184 32%,#f0c23c 66%,#c99a24 100%);
  border:1px solid rgba(255,246,208,0.85);color:#2a1a03;font-size:14.5px;font-weight:900;letter-spacing:0.01em;
  line-height:1.2;word-break:keep-all;overflow-wrap:break-word;
  box-shadow:0 10px 24px rgba(251,191,36,0.42),0 0 30px rgba(212,175,55,0.38),inset 0 1px 0 rgba(255,255,255,0.8);}
.vt-overlay .vt-cta:active{transform:scale(0.985);}
.vt-overlay .vt-cta .vt-arrow{font-size:16px;line-height:1;}
.vt-overlay .vt-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding:0 2px;}
.vt-overlay .vt-check{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;color:#cbbfe8;line-height:1.2;cursor:pointer;user-select:none;}
.vt-overlay .vt-check-input{appearance:none;-webkit-appearance:none;width:15px;height:15px;flex:0 0 15px;border-radius:4px;
  border:1px solid rgba(212,175,55,0.7);background:rgba(8,12,38,0.6);position:relative;cursor:pointer;margin:0;}
.vt-overlay .vt-check-input:checked{background:linear-gradient(135deg,#ffe184,#e8c25a);border-color:rgba(255,246,208,0.9);}
.vt-overlay .vt-check-input:checked::after{content:"✓";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  color:#2a1a03;font-size:10px;font-weight:900;line-height:1;}
.vt-overlay .vt-later{font-size:11.5px;font-weight:700;color:#c9b98a;line-height:1.2;background:none;border:none;cursor:pointer;font-family:inherit;padding:4px 2px;}
.vt-overlay .vt-close:focus-visible,.vt-overlay .vt-cta:focus-visible,.vt-overlay .vt-later:focus-visible,.vt-overlay .vt-check-input:focus-visible{outline:2px solid #ffe9a8;outline-offset:2px;}
.vt-overlay[dir="rtl"] .vt-close{right:auto;left:11px;}
.vt-overlay[dir="rtl"] .vt-arrow{transform:scaleX(-1);}
.vt-overlay[dir="rtl"] .vt-title,.vt-overlay[dir="rtl"] .vt-sub,.vt-overlay[dir="rtl"] .vt-body,.vt-overlay[dir="rtl"] .vt-res-name,.vt-overlay[dir="rtl"] .vt-res-head{letter-spacing:normal;}
.vt-overlay[dir="rtl"] .vt-body{line-height:1.95;}
.vt-overlay[dir="rtl"] .vt-ny-thanks,.vt-overlay[dir="rtl"] .vt-ny-wish{letter-spacing:normal;}
.vt-overlay[dir="rtl"] .vt-ny-thanks{line-height:1.75;}
.vt-overlay[dir="rtl"] .vt-res-head::after{background:linear-gradient(270deg,rgba(212,175,55,0.5),transparent);}
.vt-overlay[dir="rtl"] .vt-res-fill{background:linear-gradient(270deg,#a8771a 0%,#e8c25a 55%,#fff6cf 100%);}
@keyframes vtFade{from{opacity:0}to{opacity:1}}
@keyframes vtPop{from{opacity:0;transform:scale(.94) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
@media (prefers-reduced-motion: reduce){.vt-overlay,.vt-overlay .vt-frame{animation:none;}}
/* 단어가 길고 문장이 긴 언어 — 390×844 에서도 하단 탭바를 가리지 않게 살짝 조밀하게 */
.vt-overlay[data-vt-compact="true"] .vt-inner{padding:12px 12px 9px;}
.vt-overlay[data-vt-compact="true"] .vt-title{font-size:18px;line-height:1.2;margin-bottom:5px;}
.vt-overlay[data-vt-compact="true"] .vt-sub{font-size:10.8px;line-height:1.42;margin-bottom:6px;}
.vt-overlay[data-vt-compact="true"] .vt-res{padding:7px 9px 8px;margin-bottom:7px;}
.vt-overlay[data-vt-compact="true"] .vt-res-head{margin-bottom:5px;}
.vt-overlay[data-vt-compact="true"] .vt-res-row + .vt-res-row{margin-top:5px;}
.vt-overlay[data-vt-compact="true"] .vt-res-emblem{width:32px;height:32px;flex-basis:32px;}
.vt-overlay[data-vt-compact="true"] .vt-res-name{font-size:11.4px;}
.vt-overlay[data-vt-compact="true"] .vt-res-pct{font-size:12.5px;}
.vt-overlay[data-vt-compact="true"] .vt-body{font-size:10.8px;line-height:1.5;margin-bottom:7px;}
.vt-overlay[data-vt-compact="true"] .vt-ny{padding:6px 8px 7px;margin-bottom:7px;border-radius:12px;}
.vt-overlay[data-vt-compact="true"] .vt-ny-thanks{font-size:10.6px;line-height:1.42;}
.vt-overlay[data-vt-compact="true"] .vt-ny-wish{font-size:11.8px;margin-top:2px;}
.vt-overlay[data-vt-compact="true"] .vt-date{padding:6px 8px;margin-bottom:7px;}
.vt-overlay[data-vt-compact="true"] .vt-date-num{font-size:16px;}
.vt-overlay[data-vt-compact="true"] .vt-cta{min-height:42px;font-size:13px;}
.vt-overlay[data-vt-compact="true"] .vt-foot{margin-top:6px;}
`

export function VoteThanksModal({ isOpen, onClose, onCta }: VoteThanksModalProps) {
  const { t, language } = useLanguage()
  const [doNotShow, setDoNotShow] = useState(true)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [stats, setStats] = useState<YearEndVoteStats | null>(null)
  const requestSeq = useRef(0)

  const isRtl = language === 'ar'

  // 팝업이 열릴 때마다 실시간 집계(읽기 전용 GET)를 다시 읽는다.
  useEffect(() => {
    if (!isOpen) return
    let cancelled = false
    const seq = requestSeq.current + 1
    requestSeq.current = seq
    setDoNotShow(true)
    setStatus('loading')
    setStats(null)
    fetchYearEndVoteStats()
      .then((result) => {
        if (cancelled || seq !== requestSeq.current) return
        if (result && result.total > 0) {
          setStats(result)
          setStatus('ready')
        } else {
          setStats(null)
          setStatus('fallback')
        }
      })
      .catch(() => {
        if (cancelled || seq !== requestSeq.current) return
        setStats(null)
        setStatus('fallback')
      })
    return () => {
      cancelled = true
    }
  }, [isOpen])

  const closeWith = useCallback(
    (goCta: boolean) => {
      if (doNotShow) markVoteThanksDismissed()
      onClose()
      if (goCta) onCta?.()
    },
    [doNotShow, onClose, onCta]
  )

  const handleClose = useCallback(() => closeWith(false), [closeWith])
  const handleCta = useCallback(() => closeWith(true), [closeWith])

  // 폰 뒤로가기 → 팝업을 닫는다(앱 밖으로 나가지 않음).
  useBackLayer(isOpen, handleClose)

  const pct = useMemo(() => (status === 'ready' && stats && stats.total > 0 ? stats.pct : null), [status, stats])
  // 동적 1위·순서 안전 처리 — 실시간 % 로 결과 행을 내림차순 정렬(동률은 시안 순서 유지)하고,
  // 확정 문구의 "손금 풀이가 1위" 가 실제 집계와 어긋나면 그 문장을 쓰지 않고 fallback 문구로 내린다.
  const rankedRows = useMemo(() => {
    if (!pct) return RESULT_ROWS
    return [...RESULT_ROWS].sort((a, b) => pct[b.id] - pct[a.id])
  }, [pct])
  const topIsPalm = pct !== null && pct.palm >= pct.gwan && pct.palm >= pct.calendar

  if (!isOpen) return null

  // ── 본문(확정 문구 5줄) / fallback 문구(숫자 없는 4줄) ──
  const showPercentBody = pct !== null && topIsPalm
  const lines: { tpl: string; bold: string | null }[] =
    showPercentBody
      ? [
          { tpl: t('voteThanks.body.1'), bold: t('voteThanks.body.1b') },
          { tpl: t('voteThanks.body.2'), bold: fillPct(t('voteThanks.body.2b'), pct, isRtl) },
          { tpl: t('voteThanks.body.3'), bold: fillPct(t('voteThanks.body.3b'), pct, isRtl) },
          { tpl: t('voteThanks.body.4'), bold: null },
          { tpl: t('voteThanks.body.5'), bold: t('voteThanks.body.5b') },
        ]
      : [
          { tpl: t('voteThanks.body.1'), bold: t('voteThanks.body.1b') },
          { tpl: t('voteThanks.fb.2'), bold: t('voteThanks.fb.2b') },
          { tpl: t('voteThanks.fb.3'), bold: null },
          { tpl: t('voteThanks.body.5'), bold: t('voteThanks.body.5b') },
        ]

  // 한국어는 시안처럼 확정 문구를 5줄(줄바꿈) 그대로 보여 준다.
  // 다른 16개 언어는 어순·길이가 달라 한 문단으로 자연스럽게 흐르게 이어 붙인다
  // (줄마다 강제 줄바꿈을 하면 조각조각 나뉘고 세로로 길어져 탭바를 가린다).
  const isKo = language === 'ko'
  const joiner = language === 'ja' || language === 'zh' ? '' : ' '

  return (
    <div
      className="vt-overlay"
      data-testid="vote-thanks-modal"
      data-vote-thanks-variant="B-v2"
      data-vote-thanks-state={status}
      data-vt-compact={COMPACT_LANGUAGES.has(language) ? 'true' : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={t('voteThanks.ariaLabel')}
      dir={isRtl ? 'rtl' : 'ltr'}
      onClick={handleClose}
    >
      <style>{CSS}</style>
      <div className="vt-frame" onClick={(e) => e.stopPropagation()}>
        <div className="vt-inner" dir={isRtl ? 'rtl' : 'ltr'}>
          <span className="vt-innerline" aria-hidden="true" />
          <span className="vt-glow" aria-hidden="true" />
          <span className="vt-star" style={{ left: 14, top: 76, fontSize: 9 }} aria-hidden="true">✦</span>
          <span className="vt-star" style={{ right: 19, top: 116, fontSize: 7, opacity: 0.8 }} aria-hidden="true">✦</span>
          <span className="vt-star" style={{ left: 22, bottom: 178, fontSize: 8, opacity: 0.75 }} aria-hidden="true">✧</span>
          <span className="vt-star" style={{ right: 14, bottom: 224, fontSize: 8, opacity: 0.7 }} aria-hidden="true">✧</span>

          <button
            type="button"
            className="vt-close"
            aria-label={t('voteThanks.close')}
            data-testid="vote-thanks-x"
            onClick={handleClose}
          >
            ✕
          </button>

          {CROWN}

          <div className="vt-kicker" dir="ltr">
            <span aria-hidden="true">✦</span>
            <span>{t('voteThanks.pill')}</span>
            <span aria-hidden="true">✦</span>
          </div>

          <h2 className="vt-title">
            {t('voteThanks.title1')}
            <br />
            {t('voteThanks.title2')}
          </h2>

          <p className="vt-sub">{t('voteThanks.subtitle')}</p>

          {pct !== null && (
            <div className="vt-res" data-testid="vote-thanks-result">
              <div className="vt-res-head">{t('voteThanks.resultTitle')}</div>
              {rankedRows.map((row) => (
                <div className="vt-res-row" key={row.id}>
                  <span className="vt-res-emblem">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={row.emblem} alt="" />
                  </span>
                  <span className="vt-res-main">
                    <span className="vt-res-top">
                      <span className="vt-res-name">{t(row.nameKey)}</span>
                      <span className="vt-res-pct" dir="ltr" data-testid={`vote-thanks-pct-${row.id}`}>
                        {pct[row.id]}%
                      </span>
                    </span>
                    <span className="vt-res-track">
                      <span
                        className="vt-res-fill"
                        data-testid={`vote-thanks-fill-${row.id}`}
                        style={{ width: `${pct[row.id]}%` }}
                      />
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}

          <p
            className="vt-body"
            data-testid="vote-thanks-body"
            data-vote-thanks-body={showPercentBody ? 'percent' : 'fallback'}
          >
            {isKo ? (
              lines.map((line, i) => (
                <span className="vt-line" key={i}>
                  {renderWithBold(line.tpl, line.bold)}
                </span>
              ))
            ) : (
              lines.map((line, i) => (
                <Fragment key={i}>
                  {i > 0 ? joiner : null}
                  {renderWithBold(line.tpl, line.bold)}
                </Fragment>
              ))
            )}
          </p>

          <div className="vt-ny" data-testid="vote-thanks-newyear">
            <span className="vt-ny-thanks" data-testid="vote-thanks-newyear-1">
              {t('voteThanks.newYear1')}
            </span>
            <span className="vt-ny-wish" data-testid="vote-thanks-newyear-2">
              {t('voteThanks.newYear2')}
            </span>
          </div>

          <div className="vt-date">
            <span className="vt-date-num" dir="ltr">{t('voteThanks.date')}</span>
            <span className="vt-date-tag">{t('voteThanks.dateTag')}</span>
          </div>

          <button type="button" className="vt-cta" data-testid="vote-thanks-cta" onClick={handleCta}>
            <span aria-hidden="true">✦</span>
            <span>{t('voteThanks.cta')}</span>
            <span className="vt-arrow" aria-hidden="true">›</span>
          </button>

          <div className="vt-foot">
            <label className="vt-check">
              <input
                type="checkbox"
                className="vt-check-input"
                data-testid="vote-thanks-dont-show"
                checked={doNotShow}
                onChange={(e) => setDoNotShow(e.target.checked)}
              />
              <span>{t('voteThanks.dontShow')}</span>
            </label>
            <button type="button" className="vt-later" data-testid="vote-thanks-later" onClick={handleClose}>
              {t('voteThanks.close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
