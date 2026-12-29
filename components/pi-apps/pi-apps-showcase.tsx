"use client"

import { useCallback, useMemo, useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import {
  PI_SHOWCASE_REPORT_EMAIL,
  type PiShowcaseApp,
  type PiShowcaseFeatured,
  type PiShowcasePayload,
} from "@/lib/pi-showcase"
import { PiAppIcon } from "@/components/pi-apps/pi-app-icon"
import { PiAppsSubmitModal } from "@/components/pi-apps/pi-apps-submit-modal"
import { BottomNav } from "@/components/bottom-nav"

/** 금빛 월계수 가지 장식(헤더 타이틀 아래 좌우 대칭) */
function LaurelSprig({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="54"
      height="12"
      viewBox="0 0 54 12"
      fill="none"
      aria-hidden
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M1 6.5C14 4.2 31 3.6 53 6" stroke="rgba(245,208,111,0.55)" strokeWidth="1" strokeLinecap="round" />
      <path d="M8 5.4C10.4 2.8 13.6 1.9 16 2.5C14.8 4.7 12 5.9 8 5.4Z" fill="rgba(245,208,111,0.62)" />
      <path d="M17 4.2C19.4 2 22.6 1.3 24.8 1.9C23.6 3.8 20.8 4.8 17 4.2Z" fill="rgba(245,208,111,0.5)" />
      <path d="M10 7.2C12.4 9.8 15.6 10.7 18 10.1C16.8 7.9 14 6.7 10 7.2Z" fill="rgba(245,208,111,0.42)" />
      <path d="M20 8C22.2 10.2 25 10.9 27 10.4C25.9 8.6 23.4 7.6 20 8Z" fill="rgba(245,208,111,0.34)" />
      <circle cx="31" cy="4.8" r="1.1" fill="rgba(255,233,168,0.8)" />
    </svg>
  )
}

export function PiAppsShowcase({ initial }: { initial: PiShowcasePayload }) {
  const { t, language } = useLanguage()
  const isRtl = language === "ar"

  const [page, setPage] = useState(0)
  const [submitOpen, setSubmitOpen] = useState(false)

  const totalSlots = initial.slots
  const pageSize = initial.pageSize
  const totalPages = Math.max(1, Math.ceil(totalSlots / pageSize))

  // 10칸 슬롯: 승인 앱(무작위 순서) 뒤는 모두 `Your Pi App Here` 신청 CTA
  const slots = useMemo<(PiShowcaseApp | null)[]>(() => {
    const arr: (PiShowcaseApp | null)[] = []
    for (let i = 0; i < totalSlots; i++) arr.push(initial.apps[i] ?? null)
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
  const openSubmit = useCallback(() => setSubmitOpen(true), [])

  return (
    <div
      className="lg-page min-h-screen"
      dir={isRtl ? "rtl" : "ltr"}
      data-testid="pi-apps-page"
      data-lang={language}
      style={{ overflowX: "clip" }}
    >
      <main className="relative mx-auto w-full max-w-lg px-4 pb-[calc(env(safe-area-inset-bottom,0px)+104px)] pt-2.5">
        {/* ── 헤더 (다크 네이비·보라·골드 글로우 + 월계수 장식) ── */}
        <header className="relative pb-2" data-testid="pi-apps-header">
          <span aria-hidden className="pia-glow pia-glow-gold" />
          <span aria-hidden className="pia-glow pia-glow-violet" />

          <div className="relative">
            {/* 신뢰 배지 (상단) */}
            <div
              data-testid="pi-apps-trust-badge"
              className="pia-badge-pill inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: "#2a1404" }} strokeWidth={2.6} />
              <span className="truncate">{t("piApps.badge")}</span>
            </div>

            {/* 타이틀 + 홍보 신청 버튼 */}
            <div className="mt-3 flex items-end justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Sparkles
                    className="h-5 w-5 shrink-0"
                    style={{ color: "#ffe184", filter: "drop-shadow(0 0 8px rgba(251,191,36,0.85))" }}
                  />
                  <h1
                    className="lg-gold-text truncate text-[26px] font-black leading-tight"
                    style={{ letterSpacing: "-0.015em", paddingBottom: 2 }}
                  >
                    {t("piApps.title")}
                  </h1>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5" aria-hidden>
                  <LaurelSprig />
                  <span style={{ color: "rgba(255,233,168,0.85)", fontSize: 9 }}>✦</span>
                  <LaurelSprig flip />
                </div>
                <p
                  className="mt-1 text-[11.5px] font-semibold leading-snug"
                  style={{ color: "#b9c1e8" }}
                >
                  {t("piApps.subtitle")}
                </p>
              </div>

              <button
                type="button"
                onClick={openSubmit}
                data-testid="pi-apps-submit-open"
                className="pia-submit-btn shrink-0 whitespace-nowrap rounded-2xl px-3.5 py-3 text-[13.5px] font-black leading-none transition active:scale-[0.97]"
              >
                {t("piApps.submitCta")}
              </button>
            </div>
          </div>
        </header>

        {/* ── 랜덤 노출 안내 스트립 ── */}
        <section
          className="lg-glass-soft mb-3 flex items-center justify-between gap-2 px-3.5 py-2.5"
          style={{ borderRadius: 18 }}
          data-testid="pi-apps-random-strip"
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[13px]"
              style={{ background: "rgba(139,92,246,0.28)", border: "1px solid rgba(196,181,253,0.35)" }}
            >
              🎲
            </span>
            <p className="min-w-0 truncate text-[12px] font-bold" style={{ color: "#e4e8ff" }}>
              {t("piApps.randomNote")}
            </p>
          </div>
          <span className="pia-chip shrink-0 whitespace-nowrap">{t("piApps.weeklyChip")}</span>
        </section>

        {/* ── FEATURED (이번 주 대표 1칸) ── */}
        <section className="mb-4" data-testid="pi-apps-featured-section">
          <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
            <h2 className="flex min-w-0 items-center gap-1.5 text-[14.5px] font-extrabold" style={{ color: "#fbe8ad" }}>
              <Crown
                className="h-[18px] w-[18px] shrink-0"
                style={{ color: "#f5d06f", filter: "drop-shadow(0 0 6px rgba(251,191,36,0.8))" }}
              />
              <span className="truncate">{t("piApps.featuredTitle")}</span>
            </h2>
            <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold" style={{ color: "#8f98c6" }}>
              {t("piApps.featuredPaid")}
            </span>
          </div>

          {featured && (
            <div
              className="pia-featured-frame relative rounded-[24px] p-[1.6px]"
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
                  background:
                    "linear-gradient(135deg, rgba(40,28,110,0.96) 0%, rgba(16,20,72,0.97) 48%, rgba(8,12,44,0.98) 100%)",
                }}
              >
                {/* 후광 */}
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

                <div className="pointer-events-none relative z-[2] flex items-center gap-3">
                  <PiAppIcon src={featured.iconUrl} alt={nameOf(featured)} size={68} radius={18} glow eager />
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <h3
                        dir="auto"
                        className="truncate text-[17px] font-black leading-tight"
                        style={{ color: "#ffffff", textShadow: "0 1px 8px rgba(0,0,0,0.45)" }}
                      >
                        {nameOf(featured)}
                      </h3>
                      <span className="pia-chip-mainnet shrink-0 whitespace-nowrap">{t("piApps.mainnet")}</span>
                    </div>
                    <p
                      className="mt-1 line-clamp-1 text-[11.5px] font-semibold"
                      style={{ color: "#d3daf8" }}
                    >
                      {taglineOf(featured)}
                    </p>
                    {featured.autoRotate && (
                      <p
                        className="mt-0.5 line-clamp-1 text-[10.5px] font-bold"
                        style={{ color: "#fbe3a0" }}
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
              <span className="truncate">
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
                          className="block truncate text-[15px] font-extrabold leading-tight"
                          style={{ color: "#fbe3a0" }}
                        >
                          {t("piApps.emptySlotTitle")}
                        </span>
                        <span
                          className="mt-1 line-clamp-1 text-[11.5px] font-semibold"
                          style={{ color: "#b9c1e8" }}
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

              return (
                <li key={app.id}>
                  <div
                    className="pia-app-card lg-glass relative flex items-center gap-3 px-3 py-3"
                    style={{ borderRadius: 20 }}
                    data-testid="pi-apps-card"
                    data-app-id={app.id}
                  >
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
                          <h3 dir="auto" className="truncate text-[14.5px] font-extrabold leading-tight" style={{ color: "#ffffff" }}>
                            {nameOf(app)}
                          </h3>
                          <span className="pia-chip-mainnet shrink-0 whitespace-nowrap">{t("piApps.mainnet")}</span>
                        </div>
                        <p className="mt-1 line-clamp-1 text-[11.5px] font-semibold" style={{ color: "#c4cbf0" }}>
                          {taglineOf(app)}
                        </p>
                      </div>
                      <span
                        className="pia-open-btn inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[12px] font-extrabold"
                        aria-hidden
                      >
                        {t("piApps.open")}
                        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </span>
                    </div>
                    {/* 작은 신고 버튼 (운영팀 메일 접수) */}
                    <a
                      href={reportHref(app)}
                      data-testid="pi-apps-report-link"
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-1 end-2.5 z-[3] text-[9px] font-semibold underline decoration-[rgba(143,152,198,0.6)] underline-offset-2 transition hover:text-[#ffd0c6]"
                      style={{ color: "#8f98c6" }}
                    >
                      {t("piApps.report")}
                    </a>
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
