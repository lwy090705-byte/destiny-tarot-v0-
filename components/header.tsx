"use client"

import Image from "next/image"
import Link from "next/link"
import { useState, useRef, useEffect, useCallback } from "react"
import { usePathname } from "next/navigation"
import { languages, type Language } from "@/lib/i18n"

import { useLanguage } from "@/lib/language-context"
import { usePoints } from "@/lib/points-context"
import { useUser } from "@/lib/user-context"
import { PiSignInButton } from "@/components/pi-sign-in-button"
import { IS_PLAYSTORE } from "@/lib/platform"
import { navigateApp, useBackLayer } from "@/lib/back-nav"
import {
  ATTENDANCE_UPDATED_EVENT,
  isAttendanceCheckedToday,
} from "@/lib/user-progress"

/** 왕관 장식 — 타이틀 위의 황금 왕관 */
function Crown({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size * 0.72}
      viewBox="0 0 32 23"
      fill="none"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 0 6px rgba(251,191,36,0.55))" }}
    >
      <defs>
        <linearGradient id="luxCrownGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff6d0" />
          <stop offset="45%" stopColor="#f3d67f" />
          <stop offset="100%" stopColor="#c39c34" />
        </linearGradient>
      </defs>
      <path
        d="M2 20.5 L4.2 8.6 L10.4 13.6 L16 4.2 L21.6 13.6 L27.8 8.6 L30 20.5 Z"
        fill="url(#luxCrownGold)"
        stroke="#a9822b"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="2.6" r="1.7" fill="#fbbf24" />
      <circle cx="4.2" cy="7.6" r="1.4" fill="#fbbf24" />
      <circle cx="27.8" cy="7.6" r="1.4" fill="#fbbf24" />
      <circle cx="16" cy="11.4" r="1.2" fill="#fde9ad" opacity="0.9" />
    </svg>
  )
}

/** 월계관 가지 — 타이틀 좌우 장식 */
function Laurel({ flip = false, height = 26 }: { flip?: boolean; height?: number }) {
  return (
    <svg
      width={height * 0.42}
      height={height}
      viewBox="0 0 14 34"
      fill="none"
      aria-hidden="true"
      style={{ transform: flip ? "scaleX(-1)" : undefined, opacity: 0.9 }}
    >
      <path
        d="M11 2 C4.5 8 3 18 9.5 32"
        stroke="#e8c86a"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
      {[6, 11, 16, 21, 26].map((y, i) => (
        <ellipse
          key={y}
          cx={8.4 - i * 0.35}
          cy={y}
          rx="3.1"
          ry="1.5"
          transform={`rotate(${-38 + i * 6} ${8.4 - i * 0.35} ${y})`}
          fill="#e8c86a"
          opacity={0.85 - i * 0.06}
        />
      ))}
    </svg>
  )
}

export function Header() {
  const { language, setLanguage, t } = useLanguage()
  const { displayPoints, isHydrated } = usePoints()
  const { user } = useUser()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  // 폰 뒤로가기 → 열린 언어 목록만 닫는다.
  useBackLayer(open, () => setOpen(false))

  // ── Play 판 상단 「출석 +20P」 미니 칩 ─────────────────────────────
  // 프로필 화면의 출석체크와 **같은 저장 키·같은 기준**(isAttendanceCheckedToday)으로
  // 오늘 미출석일 때만 홈 화면 상단에 보이고, 출석을 마치면 바로 숨는다.
  const [showAttendanceChip, setShowAttendanceChip] = useState(false)
  const syncAttendanceChip = useCallback(() => {
    if (!IS_PLAYSTORE || pathname !== "/") {
      setShowAttendanceChip(false)
      return
    }
    const code = user?.referralCode
    setShowAttendanceChip(Boolean(code) && !isAttendanceCheckedToday(code))
  }, [pathname, user?.referralCode])

  useEffect(() => {
    syncAttendanceChip()
    if (!IS_PLAYSTORE) return
    const onVisible = () => {
      if (document.visibilityState === "visible") syncAttendanceChip()
    }
    // 프로필에서 출석하고 홈으로 돌아오면 라우트 이동(마운트)뿐 아니라
    // 탭 전환·뒤로가기 캐시 복원에서도 즉시 최신 상태로 맞춘다.
    window.addEventListener("focus", syncAttendanceChip)
    window.addEventListener("pageshow", syncAttendanceChip)
    window.addEventListener("storage", syncAttendanceChip)
    window.addEventListener(ATTENDANCE_UPDATED_EVENT, syncAttendanceChip)
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      window.removeEventListener("focus", syncAttendanceChip)
      window.removeEventListener("pageshow", syncAttendanceChip)
      window.removeEventListener("storage", syncAttendanceChip)
      window.removeEventListener(ATTENDANCE_UPDATED_EVENT, syncAttendanceChip)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [syncAttendanceChip])

  const openAttendanceCheck = useCallback(() => {
    // 출석 모달을 자동으로 열지 않는다 — 출석체크 카드로 이동해 반짝임만 보여 준다.
    navigateApp("/user-profile?highlight=attendance")
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const currentCode = language.toUpperCase()
  const appTitle = t("app.title")
  const BRAND = "Destiny & Tarot"

  return (
    <header
      className="z-20 px-4 pb-2 pt-3"
      style={{ position: "relative", isolation: "isolate", transform: "translateZ(0)" }}
    >
      <div className="mx-auto w-full max-w-lg">
      {/* 1행: 로고 · 왕관 타이틀 · v4.0 배지 */}
      <div className="flex items-center gap-2.5">
        {/* Logo image — 금테 + 은은한 후광 */}
        <div
          className="shrink-0 relative"
          style={{ width: 64, height: 64, position: "relative", transform: "translateZ(0)" }}
        >
          <div
            className="absolute -inset-1.5 rounded-[20px]"
            style={{
              background:
                "radial-gradient(circle, rgba(139,59,245,0.35) 0%, rgba(212,175,55,0.18) 55%, transparent 75%)",
              filter: "blur(4px)",
            }}
          />
          <div
            className="absolute inset-0 rounded-2xl overflow-hidden"
            style={{
              border: "1.5px solid rgba(212,175,55,0.85)",
              boxShadow:
                "0 0 18px rgba(212,175,55,0.35), 0 6px 18px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.25)",
              transform: "translateZ(0)",
            }}
          >
            <Image
              src="/icons/header-logo.jpg"
              alt="로고"
              fill
              className="object-cover rounded-2xl"
              style={{ boxShadow: "inset 0 0 12px rgba(0,0,0,0.4)" }}
            />
          </div>
        </div>

        {/* Title block */}
        <div
          className="min-w-0 flex-1 text-center"
          style={{ position: "relative", transform: "translateZ(0)" }}
        >
          <div className="flex items-center justify-center gap-1 leading-none">
            <Crown size={20} />
          </div>
          <div className="mt-1 flex items-center justify-center gap-1.5">
            <Laurel height={24} />
            <h1
              className="lux-gold-text font-black leading-none"
              style={{
                fontSize: "clamp(15px, 4.9vw, 23px)",
                letterSpacing: "0.01em",
                whiteSpace: "nowrap",
              }}
            >
              {BRAND}
            </h1>
            <Laurel height={24} flip />
          </div>
          {appTitle && appTitle !== BRAND && (
            <p
              className="mt-1 font-bold leading-none"
              suppressHydrationWarning
              style={{
                fontSize: "clamp(11px, 3.1vw, 14px)",
                letterSpacing: "0.18em",
                color: "#e9d9a3",
                textShadow: "0 0 12px rgba(212,175,55,0.45), 0 1px 3px rgba(0,0,0,0.6)",
              }}
            >
              {appTitle}
            </p>
          )}
        </div>

        {/* v4.0 배지 — 빛나는 밝은 골드 */}
        <div
          className="lux-badge-glow shrink-0 font-black px-2.5 py-1 rounded-full flex items-center gap-1 whitespace-nowrap"
          style={{
            border: "1.5px solid rgba(251,191,36,0.95)",
            color: "#fff8dc",
            background:
              "linear-gradient(180deg, rgba(251,191,36,0.34) 0%, rgba(180,120,20,0.30) 100%)",
            fontSize: "0.78rem",
            letterSpacing: "0.01em",
            textShadow: "0 0 10px rgba(251,191,36,0.85), 0 1px 2px rgba(0,0,0,0.5)",
            backdropFilter: "blur(6px)",
          }}
        >
          <span style={{ fontSize: 10, color: "#ffe9a8" }}>✦</span> v4.0
        </div>
      </div>

      {/* 2행: 유리 캡슐(포인트 · 로그인/닉네임 · 언어 · Play 출석 +20P) */}
      <div className="mt-2.5 flex items-center gap-2 min-w-0">
        {isHydrated && (
          <div
            className="inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 rounded-full font-black self-start"
            style={{
              background:
                "linear-gradient(180deg, rgba(21,32,82,0.72) 0%, rgba(9,14,42,0.78) 100%)",
              border: "1px solid rgba(212,175,55,0.6)",
              color: "#f7e7a8",
              fontSize: "0.82rem",
              textShadow: "0 0 10px rgba(212,175,55,0.55)",
              boxShadow: "0 4px 14px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.12)",
              backdropFilter: "blur(10px)",
            }}
          >
            <span
              className="inline-flex items-center justify-center rounded-full"
              style={{
                width: 16,
                height: 16,
                background: "radial-gradient(circle at 35% 30%, #fff6d0 0%, #f3d67f 45%, #c39c34 100%)",
                color: "#3a2a05",
                fontSize: 10,
                lineHeight: 1,
                boxShadow: "0 0 8px rgba(251,191,36,0.6)",
              }}
            >
              {IS_PLAYSTORE ? "P" : "π"}
            </span>
            {displayPoints}
          </div>
        )}

        {IS_PLAYSTORE ? (
          <Link
            href="/user-profile"
            className="flex items-center gap-1 rounded-full font-bold transition-all active:scale-95 max-w-[150px] min-w-0"
            style={{
              background: 'linear-gradient(180deg, rgba(21,32,82,0.72) 0%, rgba(9,14,42,0.78) 100%)',
              border: '1px solid rgba(212,175,55,0.6)',
              boxShadow: '0 4px 14px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.12)',
              backdropFilter: 'blur(10px)',
              padding: '5px 10px',
              fontSize: 11,
              color: '#f7e7a8',
              textShadow: '0 0 8px rgba(212,175,55,0.45)',
              whiteSpace: 'nowrap',
            }}
            title={user?.nickname ? `@${user.nickname}` : t('playstore.headerProfile')}
          >
            <span style={{ fontSize: 10, opacity: 0.9, flexShrink: 0 }}>☆</span>
            <span className="truncate min-w-0 max-w-[96px]">
              {user?.nickname || t('playstore.headerProfile')}
            </span>
          </Link>
        ) : (
          <PiSignInButton />
        )}

        {/* 언어 선택 — 유리 캡슐 */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full font-bold transition-all active:scale-95"
            style={{
              background: "linear-gradient(180deg, rgba(21,32,82,0.72) 0%, rgba(9,14,42,0.78) 100%)",
              color: "#f7e7a8",
              border: "1px solid rgba(212,175,55,0.6)",
              boxShadow: "0 4px 14px rgba(2,6,24,0.45), inset 0 1px 0 rgba(255,255,255,0.12)",
              backdropFilter: "blur(10px)",
              padding: "5px 11px",
              fontSize: 12.5,
              whiteSpace: "nowrap",
            }}
            aria-label="Language"
          >
            <span>{currentCode}</span>
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              style={{
                transform: open ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.2s",
              }}
            >
              <path
                d="M1 3l4 4 4-4"
                stroke="#f7e7a8"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Dropdown — 다크 유리 */}
          {open && (
            <div
              className="absolute right-0 mt-2 rounded-2xl overflow-hidden"
              style={{
                top: "100%",
                background: "linear-gradient(180deg, rgba(18,26,68,0.97) 0%, rgba(8,12,38,0.98) 100%)",
                border: "1px solid rgba(212,175,55,0.45)",
                boxShadow: "0 12px 40px rgba(2,6,24,0.7), inset 0 1px 0 rgba(255,255,255,0.1)",
                width: 168,
                maxHeight: 280,
                overflowY: "auto",
                zIndex: 50,
                backdropFilter: "blur(14px)",
              }}
            >
              {languages.map((lang) => {
                const isSelected = lang.id === language
                return (
                  <button
                    key={lang.id}
                    onClick={() => {
                      setLanguage(lang.id as Language)
                      setOpen(false)
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium transition-colors"
                    style={{
                      color: isSelected ? "#f7e7a8" : "rgba(240,235,255,0.82)",
                      background: isSelected
                        ? "linear-gradient(90deg, rgba(212,175,55,0.22), rgba(212,175,55,0.06))"
                        : "transparent",
                    }}
                  >
                    <span className="text-base">{lang.flag}</span>
                    <span className="truncate">{lang.label}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Play 판 전용: 오늘 미출석일 때만 보이는 「출석 +20P」 미니 칩.
            누르면 출석 모달을 열지 않고 프로필의 출석체크 카드로 이동한다. */}
        {IS_PLAYSTORE && pathname === "/" && showAttendanceChip && (
          <button
            type="button"
            data-testid="attendance-chip"
            onClick={openAttendanceCheck}
            aria-label={t("attendance.checkButton")}
            title={t("attendance.checkButton")}
            className="play-attendance-chip inline-flex shrink-0 items-center gap-1 rounded-full font-black whitespace-nowrap transition-all active:scale-95"
            style={{
              background:
                "linear-gradient(180deg, rgba(82,40,16,0.86) 0%, rgba(36,20,50,0.9) 100%)",
              border: "1px solid rgba(245,208,111,0.92)",
              color: "#ffe9a8",
              padding: "6px 9px",
              fontSize: 11.5,
              letterSpacing: "0.01em",
              textShadow: "0 0 9px rgba(251,191,36,0.6), 0 1px 2px rgba(0,0,0,0.55)",
              backdropFilter: "blur(10px)",
              lineHeight: 1.35,
            }}
          >
            <span className="play-attendance-chip-dot" aria-hidden="true" />
            <span>{t("home.attendanceChip")}</span>
          </button>
        )}
      </div>
      </div>
    </header>
  )
}
