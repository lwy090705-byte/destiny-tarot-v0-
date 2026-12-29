"use client"

import { useCallback, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Crown, Plus, Rocket } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import {
  PI_SHOWCASE_ART,
  PI_SHOWCASE_HAM_ART_ID,
  PI_SHOWCASE_REPORT_EMAIL,
  PI_SHOWCASE_TRAVEL_BEACH_ID,
  type PiShowcaseApp,
  type PiShowcaseFeatured,
  type PiShowcasePayload,
} from "@/lib/pi-showcase"
import { PiAppIcon } from "@/components/pi-apps/pi-app-icon"
import { PiAppsSubmitModal } from "@/components/pi-apps/pi-apps-submit-modal"
import { BottomNav } from "@/components/bottom-nav"

/**
 * 히어로 타이틀(=Pi 앱 쇼케이스) 글자 크기 — 가운데 빈 공간(확성기 ↔ 타로카드 사이)에
 * 아랍어·영어 등 어떤 언어도 잘리거나 겹치지 않게 언어별로 미세 조정한다.
 */
const HERO_TITLE_PX: Record<string, number> = {
  ko: 24,
  en: 19,
  ja: 17,
  zh: 23,
  es: 19,
  fr: 19,
  de: 20,
  pt: 19,
  hi: 20,
  vi: 16,
  th: 21,
  id: 17,
  tl: 18,
  tr: 18,
  ar: 23,
  bn: 20,
  ru: 14,
}

/**
 * FEATURED 섹션 제목 글자 크기 — 오른쪽 캡션(`고정 1칸 · 오픈 무료` 등)이 길어진 언어는
 * 제목이 두 줄로 꺾이지 않도록 제목 글자만 살짝 줄인다(기본 20px · `h2` 전역 타이포 clamp).
 */
const FEATURED_TITLE_PX: Record<string, number> = {
  ko: 18,
  ja: 17,
  es: 17,
  fr: 15.5,
  de: 17,
  pt: 17.5,
  id: 18.5,
  tl: 15,
}

/** 보라 스트립의 체크 표시(삼돌이 시안의 노란 체크 원) */
function CheckDot() {
  return (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden className="shrink-0">
      <circle cx="9" cy="9" r="8" fill="rgba(245,208,111,0.16)" stroke="rgba(245,208,111,0.9)" strokeWidth="1.3" />
      <path d="M5.2 9.3L7.8 11.8L12.8 6.4" stroke="#ffe184" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function PiAppsShowcase({ initial }: { initial: PiShowcasePayload }) {
  const { t, language } = useLanguage()
  const isRtl = language === "ar"
  const heroTitlePx = HERO_TITLE_PX[language] ?? 20
  const featuredTitlePx = FEATURED_TITLE_PX[language] ?? 20
  // 금빛 배지(주간 10칸 · 선착순)는 언어마다 길이가 달라 — 길면 글자만 살짝 줄여 수정구슬 밑으로 들어가지 않게 한다.
  const heroBadgeText = t("piApps.weeklyChip")
  // + 홍보 신청 버튼 — 긴 번역(ru·fr 등)은 글자만 살짝 줄여 한 줄을 유지한다.
  const submitCta = t("piApps.submitCta")
  const submitPx = submitCta.length > 18 ? 11 : submitCta.length > 14 ? 12 : 13
  const heroBadgePx = Math.max(9.4, Math.min(11, 208 / Math.max(1, heroBadgeText.length * 0.56)))

  const [page, setPage] = useState(0)
  const [submitOpen, setSubmitOpen] = useState(false)

  const totalSlots = initial.slots
  const pageSize = initial.pageSize
  const totalPages = Math.max(1, Math.ceil(totalSlots / pageSize))

  // 10칸 슬롯: 승인 앱(무작위 순서) 뒤는 모두 `Your Pi App Here` 신청 CTA
  // (FEATURED 에 나온 앱은 API 단계에서 이미 빠져 있지만, 화면에서도 한 번 더 거른다)
  const slots = useMemo<(PiShowcaseApp | null)[]>(() => {
    const featId = initial.featured?.id
    const list = initial.apps.filter((a) => a.id !== featId)
    const arr: (PiShowcaseApp | null)[] = []
    for (let i = 0; i < totalSlots; i++) arr.push(list[i] ?? null)
    return arr
  }, [initial, totalSlots])

  const pageSlots = slots.slice(page * pageSize, page * pageSize + pageSize)

  const taglineOf = useCallback(
    (app: PiShowcaseApp) => (app.taglineKey ? t(app.taglineKey) : app.tagline),
    [t]
  )

  const nameOf = useCallback(
    (app: PiShowcaseApp) => (app.nameKey ? t(app.nameKey) : app.appName),
    [t]
  )

  /** 카드 클릭 수만 비동기로 기록 — 이동(새 탭)을 막지 않는다. */
  const trackClick = useCallback((id: string) => {
    try {
      const url = `/api/shared/pi-apps/${encodeURIComponent(id)}/click`
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([JSON.stringify({})], { type: "application/json" })
        if (navigator.sendBeacon(url, blob)) return
      }
      void fetch(url, {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: "{}",
      }).catch(() => {})
    } catch {
      /* counting must never block the open action */
    }
  }, [])

  const reportHref = useCallback(
    (app: PiShowcaseApp) => {
      const subject = t("piApps.reportSubject")
        .replace("{name}", app.appName)
        .replace("{url}", app.appUrl)
      return `mailto:${PI_SHOWCASE_REPORT_EMAIL}?subject=${encodeURIComponent(subject)}`
    },
    [t]
  )

  const featured: PiShowcaseFeatured | null = initial.featured
  const isHamFeatured = featured?.id === PI_SHOWCASE_HAM_ART_ID
  const openSubmit = useCallback(() => setSubmitOpen(true), [])

  return (
    <div
      className="lg-page min-h-screen"
      dir={isRtl ? "rtl" : "ltr"}
      data-testid="pi-apps-page"
      data-lang={language}
      style={{ overflowX: "clip" }}
    >
      <main className="relative mx-auto w-full max-w-lg px-4 pb-[calc(env(safe-area-inset-bottom,0px)+104px)] pt-0">
        {/* ── 히어로 헤더 (삼돌이 시안 상단 아트 + 살아 있는 17개국어 타이틀) ── */}
        <header className="pia-hero relative -mx-4" data-testid="pi-apps-header">
          {/* 금빛 배지 (상단 중앙 — 구워진 '운명과 타로' 자리) */}
          <span
            data-testid="pi-apps-hero-badge"
            className="pia-badge-pill absolute left-1/2 top-[5.2%] z-10 inline-flex max-w-[74%] -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-[3px] font-extrabold leading-[1.35]"
            style={{ fontSize: heroBadgePx }}
          >
            <span aria-hidden style={{ color: "#2a1404" }}>
              ✦
            </span>
            <span className="truncate">{heroBadgeText}</span>
          </span>

          <h1
            data-testid="pi-apps-title"
            className="pia-hero-title lg-gold-text absolute left-1/2 top-[37.5%] z-10 -translate-x-1/2 whitespace-nowrap text-center font-black leading-none"
            style={{
              fontSize: heroTitlePx,
              letterSpacing: "-0.01em",
              filter:
                "drop-shadow(0 2px 4px rgba(3,5,24,0.95)) drop-shadow(0 0 14px rgba(251,191,36,0.30))",
            }}
          >
            {t("piApps.title")}
          </h1>

          <p
            data-testid="pi-apps-subtitle"
            className="pia-hero-sub absolute left-1/2 top-[68%] z-10 mx-auto w-max max-w-[55%] -translate-x-1/2 text-balance text-center text-[11px] font-semibold leading-[1.3]"
            style={{
              color: "#d9defa",
              textShadow: "0 1px 3px rgba(3,5,24,0.95), 0 0 10px rgba(8,8,40,0.9)",
            }}
          >
            {t("piApps.subtitle")}
          </p>
        </header>

        {/* ── 보라 유리 스트립 (체크 2줄 + 노란 pill 버튼 '+ 홍보 신청') ── */}
        <section
          className="pia-strip relative z-10 -mt-1 mb-4 flex items-center justify-between gap-2.5 px-3.5 py-3"
          style={{ borderRadius: 22 }}
          data-testid="pi-apps-random-strip"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
            <p
              className="flex items-start gap-1.5 text-[11.5px] font-bold leading-tight"
              style={{ color: "#f4f0ff" }}
              data-testid="pi-apps-random-note"
            >
              <CheckDot />
              <span className="min-w-0">{t("piApps.randomNote")}</span>
            </p>
            <p
              className="flex items-start gap-1.5 text-[11.5px] font-bold leading-tight"
              style={{ color: "#e6dcff" }}
              data-testid="pi-apps-trust-badge"
            >
              <CheckDot />
              <span className="min-w-0">{t("piApps.badge")}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={openSubmit}
            data-testid="pi-apps-submit-open"
            className="pia-submit-btn shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 font-black leading-none transition active:scale-[0.97]"
            style={{ fontSize: submitPx }}
          >
            {submitCta}
          </button>
        </section>

        {/* ── FEATURED (이번 주 대표 1칸) ── */}
        <section className="mb-4" data-testid="pi-apps-featured-section">
          <div className="mb-2.5 flex items-center justify-between gap-1 px-0.5">
            <h2 className="flex min-w-0 items-center gap-1.5 text-[14.5px] font-extrabold" style={{ color: "#fbe8ad" }}>
              <Crown
                className="h-[18px] w-[18px] shrink-0"
                style={{ color: "#f5d06f", filter: "drop-shadow(0 0 6px rgba(251,191,36,0.8))" }}
              />
              <span className="min-w-0" style={{ fontSize: featuredTitlePx }}>
                {t("piApps.featuredTitle")}
              </span>
            </h2>
            <span className="shrink-0 whitespace-nowrap text-[10.5px] font-semibold" style={{ color: "#8f98c6" }}>
              {t("piApps.featuredPaid")}
            </span>
          </div>

          {featured && (
            <div
              className="pia-featured-frame relative mt-6 rounded-[24px] p-[1.6px]"
              data-testid="pi-apps-featured"
              data-app-id={featured.id}
            >
              {/* FEATURED 리본 — 프레임 바깥(overflow-hidden 밖)에 두어 상단이 잘리지 않는다 */}
              <span
                className="pia-ribbon absolute -top-[11px] start-4 z-[3] inline-flex items-center rounded-full px-3 py-[3px] text-[10px] font-black leading-tight"
                data-testid="pi-apps-featured-ribbon"
              >
                FEATURED · D-{featured.daysLeft}
              </span>
              <div
                className="relative overflow-hidden rounded-[22.5px] px-3.5 pb-3.5 pt-4"
                style={{
                  background: isHamFeatured
                    ? "linear-gradient(115deg, rgba(24,22,78,0.98) 0%, rgba(20,22,76,0.98) 46%, rgba(44,26,104,0.98) 100%)"
                    : "linear-gradient(135deg, rgba(40,28,110,0.96) 0%, rgba(16,20,72,0.97) 48%, rgba(8,12,44,0.98) 100%)",
                }}
              >
                {/* 햄찌팡 전용: 오른쪽 체커기·파란 속도선 배경 (시안 원본 크롭) */}
                {isHamFeatured && (
                  <span
                    aria-hidden
                    data-testid="pi-apps-featured-art-bg"
                    className="pointer-events-none absolute bottom-0 end-0 top-0 z-0 w-[104px] bg-right-top bg-no-repeat"
                    style={{
                      backgroundImage: `url(${PI_SHOWCASE_ART.hamBg})`,
                      backgroundSize: "100% 100%",
                    }}
                  />
                )}

                {/* 후광 (다른 앱이 FEATURED 일 때의 기본 유리 틀) */}
                {!isHamFeatured && (
                  <>
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -left-10 -top-12 h-36 w-36 rounded-full"
                      style={{ background: "radial-gradient(circle, rgba(251,191,36,0.28) 0%, transparent 68%)" }}
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
                      style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 100%)" }}
                    />
                  </>
                )}

                {/* 카드 전체 클릭 이동 */}
                <a
                  href={featured.appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClick(featured.id)}
                  aria-label={`${nameOf(featured)} — ${t("piApps.open")}`}
                  data-testid="pi-apps-featured-link"
                  className="absolute inset-0 z-[1] rounded-[22.5px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe184]"
                />

                {/* 햄찌팡 전용: 왼쪽 체커기 든 레이싱 햄스터 (시안 원본 크롭) */}
                {isHamFeatured && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={PI_SHOWCASE_ART.hamArt}
                    alt=""
                    aria-hidden
                    draggable={false}
                    data-testid="pi-apps-featured-art"
                    className="pointer-events-none absolute bottom-0 start-0 z-[1] h-[78px] w-auto select-none rtl:-scale-x-100"
                  />
                )}

                <div
                  className={`pointer-events-none relative z-[2] flex items-center gap-3 ${
                    isHamFeatured ? "ps-[84px]" : ""
                  }`}
                >
                  {!isHamFeatured && (
                    <PiAppIcon src={featured.iconUrl} alt={nameOf(featured)} size={68} radius={18} glow eager />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <h3
                        dir="auto"
                        className="break-words text-[17px] font-black leading-tight"
                        style={{ color: "#ffffff", textShadow: "0 1px 8px rgba(0,0,0,0.45)" }}
                      >
                        {nameOf(featured)}
                      </h3>
                      {featured.isSeed ? (
                        <span className="pia-chip-self shrink-0 whitespace-nowrap" data-testid="pi-apps-featured-badge" data-badge="official">{t("piApps.selfBadge")}</span>
                      ) : (
                        <span className="pia-chip-mainnet shrink-0 whitespace-nowrap" data-testid="pi-apps-featured-badge" data-badge="mainnet">{t("piApps.mainnet")}</span>
                      )}
                    </div>
                    <p
                      className="mt-1 line-clamp-1 text-[11.5px] font-semibold"
                      style={{ color: "#d3daf8", textShadow: "0 1px 3px rgba(3,5,24,0.85)" }}
                    >
                      {taglineOf(featured)}
                    </p>
                    {featured.autoRotate && (
                      <p
                        className="mt-0.5 line-clamp-1 text-[10.5px] font-bold"
                        style={{ color: "#fbe3a0", textShadow: "0 1px 3px rgba(3,5,24,0.85)" }}
                        data-testid="pi-apps-featured-rotate-note"
                      >
                        {t("piApps.featuredFallbackNote")}
                      </p>
                    )}
                  </div>
                  <span
                    className="pia-open-btn inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[12px] font-extrabold"
                    aria-hidden
                  >
                    {t("piApps.open")}
                    <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ── 메인넷 추천 앱 · 10칸 목록 (5칸씩 2페이지) ── */}
        <section data-testid="pi-apps-list-section">
          <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
            <h2 className="flex min-w-0 items-center gap-1.5 text-[14.5px] font-extrabold" style={{ color: "#fbe8ad" }}>
              <Rocket
                className="h-[17px] w-[17px] shrink-0"
                style={{ color: "#f5d06f", filter: "drop-shadow(0 0 6px rgba(251,191,36,0.7))" }}
              />
              <span className="pia-section-title min-w-0" data-testid="pi-apps-list-title">
                {t("piApps.listTitle")} · {t("piApps.listPageLabel").replace("{n}", String(page + 1))}
              </span>
            </h2>
            <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold" style={{ color: "#8f98c6" }}>
              {t("piApps.listPagerNote")}
            </span>
          </div>

          <ul className="flex flex-col gap-2" data-testid="pi-apps-list">
            {pageSlots.map((app, idx) => {
              if (!app) {
                return (
                  <li key={`empty-${page}-${idx}`}>
                    <button
                      type="button"
                      onClick={openSubmit}
                      data-testid="pi-apps-empty-slot"
                      className="pia-empty-slot relative flex w-full items-center gap-3 rounded-[20px] px-3 py-3 text-start transition active:scale-[0.99]"
                    >
                      <span
                        aria-hidden
                        className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-2xl"
                        style={{
                          background: "rgba(10,14,46,0.7)",
                          border: "1.5px dashed rgba(245,208,111,0.62)",
                        }}
                      >
                        <Plus className="h-6 w-6" style={{ color: "#f5d06f" }} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className="block text-[15px] font-extrabold leading-tight"
                          style={{ color: "#fbe3a0" }}
                        >
                          {t("piApps.emptySlotTitle")}
                        </span>
                        <span
                          className="mt-1 block text-[11.5px] font-semibold leading-snug"
                          style={{ color: "#b9c1e8" }}
                          data-testid="pi-apps-empty-slot-desc"
                        >
                          {t("piApps.emptySlotDesc")}
                        </span>
                      </span>
                      <span
                        className="pia-open-btn-gold inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[12px] font-extrabold"
                        aria-hidden
                      >
                        {t("piApps.apply")}
                        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </span>
                    </button>
                  </li>
                )
              }

              const isTravel = app.id === PI_SHOWCASE_TRAVEL_BEACH_ID

              return (
                <li key={app.id}>
                  <div
                    className="pia-app-card lg-glass relative flex items-center gap-3 px-3 py-3"
                    style={{ borderRadius: 20, overflow: "hidden" }}
                    data-testid="pi-apps-card"
                    data-app-id={app.id}
                  >
                    {/* World Travel with Pi: 오른쪽 야자수 해변 스트립 (시안 원본 크롭) + 하단 다크 네이비 비네트 */}
                    {isTravel && (
                      <>
                        <span
                          aria-hidden
                          data-testid="pi-apps-card-beach"
                          className="pointer-events-none absolute bottom-0 end-0 top-0 z-0 w-[88px] bg-right-center bg-no-repeat"
                          style={{
                            backgroundImage: `url(${PI_SHOWCASE_ART.travelBeach})`,
                            backgroundSize: "100% auto",
                          }}
                        />
                        <span
                          aria-hidden
                          data-testid="pi-apps-card-beach-vignette"
                          className="pointer-events-none absolute bottom-0 end-0 z-0 h-[52px] w-[88px]"
                          style={{
                            background:
                              "linear-gradient(to top, rgba(6,10,40,0.96) 0%, rgba(8,12,46,0.76) 38%, rgba(8,12,46,0.28) 70%, rgba(8,12,46,0) 100%)",
                          }}
                        />
                      </>
                    )}
                    {/* 카드 전체 클릭 → 해당 Pi 앱(.pinet.com) 새 탭 이동 + 클릭 수 기록 */}
                    <a
                      href={app.appUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackClick(app.id)}
                      aria-label={`${nameOf(app)} — ${t("piApps.open")}`}
                      data-testid="pi-apps-card-link"
                      data-app-url={app.appUrl}
                      className="absolute inset-0 z-[1] rounded-[20px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe184]"
                    />
                    <div className="pointer-events-none relative z-[2] flex min-w-0 flex-1 items-center gap-2.5">
                      <PiAppIcon src={app.iconUrl} alt={nameOf(app)} size={54} radius={15} />
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <h3
                            dir="auto"
                            className="break-words text-[14.5px] font-extrabold leading-tight"
                            style={{ color: "#ffffff", textShadow: "0 1px 4px rgba(3,5,24,0.8)" }}
                          >
                            {nameOf(app)}
                          </h3>
                          {app.isSeed ? (
                            <span className="pia-chip-self shrink-0 whitespace-nowrap" data-testid="pi-apps-card-badge" data-badge="official">{t("piApps.selfBadge")}</span>
                          ) : (
                            <span className="pia-chip-mainnet shrink-0 whitespace-nowrap" data-testid="pi-apps-card-badge" data-badge="mainnet">{t("piApps.mainnet")}</span>
                          )}
                        </div>
                        <p
                          className="mt-1 line-clamp-1 text-[11.5px] font-semibold"
                          style={{ color: "#c4cbf0", textShadow: isTravel ? "0 1px 4px rgba(3,5,24,0.9)" : undefined }}
                        >
                          {taglineOf(app)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span
                          className="pia-open-btn inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[12px] font-extrabold"
                          aria-hidden
                        >
                          {t("piApps.open")}
                          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                        </span>
                        {/* 작은 신고 버튼 (운영팀 메일 접수) — 카드 안쪽 흐름에 배치해 테두리와 겹치지 않는다 */}
                        <a
                          href={reportHref(app)}
                          data-testid="pi-apps-report-link"
                          onClick={(e) => e.stopPropagation()}
                          className="pia-report-link pointer-events-auto relative z-[3] inline-flex items-center rounded-md px-1 py-[1px] text-[9px] font-semibold leading-[1.3] underline decoration-[rgba(143,152,198,0.6)] underline-offset-2 transition hover:text-[#ffd0c6]"
                          style={{ color: "#b9c1e8" }}
                        >
                          {t("piApps.report")}
                        </a>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          {/* ── 페이지네이션 (10칸을 5칸씩 2페이지) ── */}
          <div className="mt-3 flex items-center justify-between gap-2" data-testid="pi-apps-pager">
            <p className="min-w-0 flex-1 text-[10.5px] leading-snug" style={{ color: "#8f98c6" }}>
              {t("piApps.shuffleNote")}
            </p>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                aria-label={t("piApps.prevPage")}
                data-testid="pi-apps-pager-prev"
                className="pia-pager-btn flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  aria-label={t("piApps.pageAria").replace("{n}", String(p + 1))}
                  aria-current={p === page ? "page" : undefined}
                  data-testid={`pi-apps-pager-${p + 1}`}
                  className={`pia-pager-btn flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-[13px] font-extrabold ${
                    p === page ? "pia-pager-btn-on" : ""
                  }`}
                >
                  {p + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                aria-label={t("piApps.nextPage")}
                data-testid="pi-apps-pager-next"
                className="pia-pager-btn flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </section>

        {/* ── 하단 신뢰 안내 ── */}
        <footer className="mt-4 space-y-1 px-2 text-center" data-testid="pi-apps-trust-footer">
          <p className="text-[11px] font-bold leading-snug" style={{ color: "#b7bfe6" }}>
            {t("piApps.trustLine1")}
          </p>
          <p className="text-[10.5px] leading-snug" style={{ color: "#8f98c6" }}>
            {t("piApps.trustLine2")}
          </p>
        </footer>
      </main>

      <BottomNav />

      <PiAppsSubmitModal open={submitOpen} onClose={() => setSubmitOpen(false)} />
    </div>
  )
}
