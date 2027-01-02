"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Check, ImagePlus, Loader2, ShieldCheck, X } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import {
  PI_SHOWCASE_ICON_MAX_BYTES,
  PI_SHOWCASE_ICON_MIME_TYPES,
  PI_SHOWCASE_LIMITS,
  validateShowcaseSubmission,
} from "@/lib/pi-showcase"
import { PiAppIcon } from "@/components/pi-apps/pi-app-icon"

type FieldErrorKey =
  | "piApps.errCheckbox"
  | "piApps.errForm"
  | "piApps.errUrl"
  | "piApps.errIconUrl"
  | "piApps.errIconUpload"
  | "piApps.errIconType"
  | "piApps.errIconSize"
  | "piApps.errBlocked"
  | "piApps.errRate"
  | "piApps.errGeneric"

/** 아이콘을 항상 256×256 정사각형으로 중앙 크롭하고 WebP(미지원 시 PNG)로 압축한다. */
const ICON_OUTPUT_SIZE = 256
const ICON_MAX_SOURCE_BYTES = 20 * 1024 * 1024

function isAllowedIconMime(type: string): boolean {
  return (PI_SHOWCASE_ICON_MIME_TYPES as readonly string[]).includes(type)
}

async function decodeImageFile(
  file: File
): Promise<{ source: CanvasImageSource; width: number; height: number; close?: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(file)
      return {
        source: bmp,
        width: bmp.width,
        height: bmp.height,
        close: () => {
          try {
            bmp.close()
          } catch {
            /* noop */
          }
        },
      }
    } catch {
      /* fall through to <img> */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error("decode failed"))
      el.src = url
    })
    return { source: img, width: img.naturalWidth || img.width, height: img.naturalHeight || img.height }
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 5000)
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), type, quality)
    } catch {
      resolve(null)
    }
  })
}

type PreparedIcon = { blob: Blob; ext: "png" | "jpg" | "webp" } | { error: "type" | "size" }

async function prepareIconFile(file: File): Promise<PreparedIcon> {
  const declared = String(file.type || "").toLowerCase()
  if (!isAllowedIconMime(declared)) return { error: "type" }
  if (file.size > ICON_MAX_SOURCE_BYTES) return { error: "size" }

  let close: (() => void) | undefined
  try {
    const decoded = await decodeImageFile(file)
    close = decoded.close
    const side = Math.min(decoded.width, decoded.height)
    if (!side || side <= 0) throw new Error("empty image")
    const sx = Math.floor((decoded.width - side) / 2)
    const sy = Math.floor((decoded.height - side) / 2)
    const canvas = document.createElement("canvas")
    canvas.width = ICON_OUTPUT_SIZE
    canvas.height = ICON_OUTPUT_SIZE
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("no 2d context")
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(decoded.source, sx, sy, side, side, 0, 0, ICON_OUTPUT_SIZE, ICON_OUTPUT_SIZE)

    let out = await canvasToBlob(canvas, "image/webp", 0.9)
    if (!out || !isAllowedIconMime(String(out.type || "").toLowerCase())) {
      out = await canvasToBlob(canvas, "image/png")
    }
    if (out && out.size > 0 && out.size <= PI_SHOWCASE_ICON_MAX_BYTES) {
      const outType = String(out.type || "").toLowerCase()
      return { blob: out, ext: outType === "image/png" ? "png" : outType === "image/jpeg" ? "jpg" : "webp" }
    }
  } catch {
    /* canvas 압축 실패 → 원본 직접 전송(2MB 이하일 때만) */
  } finally {
    close?.()
  }

  if (file.size <= PI_SHOWCASE_ICON_MAX_BYTES) {
    const ext = declared === "image/png" ? "png" : declared === "image/jpeg" ? "jpg" : "webp"
    return { blob: file, ext }
  }
  return { error: "size" }
}

function errorKeyFromCode(code: string | undefined, httpStatus: number): FieldErrorKey {
  switch (code) {
    case "CHECKBOX_REQUIRED":
      return "piApps.errCheckbox"
    case "INVALID_NAME":
    case "INVALID_TAGLINE":
      return "piApps.errForm"
    case "INVALID_URL":
      return "piApps.errUrl"
    case "INVALID_ICON_URL":
      return "piApps.errIconUrl"
    case "BLOCKED_KEYWORD":
      return "piApps.errBlocked"
    case "RATE_LIMITED":
      return "piApps.errRate"
    default:
      return httpStatus === 429 ? "piApps.errRate" : "piApps.errGeneric"
  }
}

/**
 * + 홍보 신청 모달.
 * 신청자는 `아이콘 URL(선택) + 앱 이름 + 한 줄 소개(최대 60자) + .pinet.com 주소`
 * 만 입력하고, 필수 확인 체크박스(불법·스캠·도박·피싱·성인·과장 수익 앱 아님)에
 * 체크해야만 제출할 수 있다. 서버도 같은 검증을 다시 한다(이중 방어).
 */
export function PiAppsSubmitModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { t, language } = useLanguage()
  const isRtl = language === "ar"
  const [appName, setAppName] = useState("")
  const [tagline, setTagline] = useState("")
  const [appUrl, setAppUrl] = useState("")
  const [iconUrl, setIconUrl] = useState("")
  const [confirmed, setConfirmed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorKey, setErrorKey] = useState<FieldErrorKey | null>(null)
  const [iconErrorKey, setIconErrorKey] = useState<FieldErrorKey | null>(null)
  const [uploading, setUploading] = useState(false)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [success, setSuccess] = useState(false)
  const [tab, setTab] = useState<"apply" | "guide">("apply")
  const nameRef = useRef<HTMLInputElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // 열릴 때마다 새 폼 + `신청하기` 탭으로 초기화
  useEffect(() => {
    if (!open) return
    setAppName("")
    setTagline("")
    setAppUrl("")
    setIconUrl("")
    setConfirmed(false)
    setSubmitting(false)
    setErrorKey(null)
    setIconErrorKey(null)
    setUploading(false)
    setShowUrlInput(false)
    setSuccess(false)
    setTab("apply")
    if (fileInputRef.current) fileInputRef.current.value = ""
    const timer = window.setTimeout(() => nameRef.current?.focus(), 60)
    return () => window.clearTimeout(timer)
  }, [open])

  // 사진 선택 → 256×256 정사각형 크롭·압축 → 서버 업로드 → 미리보기 URL 반영
  const handleIconFile = useCallback(async (file: File | null | undefined) => {
    if (!file || uploading) return
    setIconErrorKey(null)
    const prepared = await prepareIconFile(file)
    if ("error" in prepared) {
      setIconErrorKey(prepared.error === "type" ? "piApps.errIconType" : "piApps.errIconSize")
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("file", prepared.blob, `icon.${prepared.ext}`)
      const res = await fetch("/api/shared/pi-apps/icon", { method: "POST", body: fd })
      let data: { ok?: boolean; iconUrl?: string; code?: string } = {}
      try {
        data = (await res.json()) as typeof data
      } catch {
        /* non-json error */
      }
      if (
        !res.ok ||
        data.ok !== true ||
        typeof data.iconUrl !== "string" ||
        !/^https:\/\//i.test(data.iconUrl)
      ) {
        setIconErrorKey(data.code === "RATE_LIMITED" ? "piApps.errRate" : "piApps.errIconUpload")
        return
      }
      setIconUrl(data.iconUrl)
    } catch {
      setIconErrorKey("piApps.errIconUpload")
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }, [uploading])

  // Esc 닫기
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, submitting, onClose])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (submitting || uploading) return

      if (!confirmed) {
        setErrorKey("piApps.errCheckbox")
        return
      }

      const check = validateShowcaseSubmission({
        appName,
        tagline,
        appUrl,
        iconUrl: iconUrl.trim() ? iconUrl : null,
      })
      if (!check.ok) {
        switch (check.code) {
          case "INVALID_NAME":
          case "INVALID_TAGLINE":
            setErrorKey("piApps.errForm")
            break
          case "INVALID_URL":
            setErrorKey("piApps.errUrl")
            break
          case "INVALID_ICON_URL":
            setErrorKey("piApps.errIconUrl")
            break
          default:
            setErrorKey("piApps.errBlocked")
        }
        return
      }

      setErrorKey(null)
      setSubmitting(true)
      try {
        const res = await fetch("/api/shared/pi-apps/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            appName: check.value.appName,
            tagline: check.value.tagline,
            appUrl: check.value.appUrl,
            iconUrl: check.value.iconUrl,
            confirmed: true,
          }),
        })
        let data: { ok?: boolean; status?: string; code?: string } = {}
        try {
          data = (await res.json()) as typeof data
        } catch {
          /* non-json error */
        }
        if (!res.ok || data.ok !== true || data.status !== "pending") {
          setErrorKey(errorKeyFromCode(data.code, res.status))
          return
        }
        setSuccess(true)
      } catch {
        setErrorKey("piApps.errGeneric")
      } finally {
        setSubmitting(false)
      }
    },
    [appName, tagline, appUrl, iconUrl, confirmed, submitting, uploading]
  )

  if (!open) return null

  const trimmedIcon = iconUrl.trim()
  const iconPreview = /^https:\/\//i.test(trimmedIcon) ? trimmedIcon : null

  return (
    <div
      className="pia-modal-overlay fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4"
      dir={isRtl ? "rtl" : "ltr"}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pi-apps-submit-title"
        data-testid="pi-apps-submit-modal"
        className="pia-modal-card lg-modal-card scroll-pb-7 relative w-full max-w-md rounded-t-[28px] p-5 sm:rounded-[28px]"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 28px)" }}
      >
        {/* 상단 금빛 반사 */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-24 rounded-t-[28px]"
          style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 100%)" }}
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="pi-apps-submit-title"
              className="lg-gold-text text-[20px] font-extrabold leading-tight"
              style={{ letterSpacing: "-0.01em" }}
            >
              {t("piApps.modalTitle")}
            </h2>
            <p className="mt-1 text-[12px] leading-snug" style={{ color: "#aab3dd" }}>
              {t("piApps.modalDesc")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => !submitting && onClose()}
            aria-label={t("piApps.close")}
            data-testid="pi-apps-submit-close"
            className="shrink-0 rounded-full p-1.5 transition active:scale-95"
            style={{ color: "#c6cdf0", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(226,190,120,0.3)" }}
          >
            <X className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
          </button>
        </div>

        {success ? (
          <div className="relative mt-6 flex flex-col items-center text-center" data-testid="pi-apps-submit-success">
            <span
              className="flex h-16 w-16 items-center justify-center rounded-full"
              style={{
                background: "linear-gradient(150deg, #fff3b0 0%, #f0c23c 45%, #c9942c 100%)",
                boxShadow: "0 0 26px rgba(251,191,36,0.55), inset 0 1px 0 rgba(255,255,255,0.7)",
              }}
            >
              <Check className="h-8 w-8" style={{ color: "#2a1404" }} strokeWidth={3} />
            </span>
            <h3 className="mt-4 text-lg font-extrabold" style={{ color: "#fff6d6" }}>
              {t("piApps.successTitle")}
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: "#b8c0e8" }}>
              {t("piApps.successDesc")}
            </p>
            <button
              type="button"
              onClick={onClose}
              data-testid="pi-apps-submit-success-close"
              className="lg-btn-gold mt-5 w-full rounded-2xl px-4 py-3 text-[14px] font-extrabold"
            >
              {t("piApps.close")}
            </button>
          </div>
        ) : (
          <>
            {/* 탭 스위처: 신청하기 | 이용방법 */}
            <div
              role="tablist"
              aria-label={t("piApps.modalTitle")}
              data-testid="pi-apps-modal-tabs"
              className="pia-tabs relative mt-3.5 grid grid-cols-2 gap-1 rounded-2xl p-1"
            >
              <button
                type="button"
                role="tab"
                id="pi-apps-tab-apply"
                aria-selected={tab === "apply"}
                aria-controls="pi-apps-panel-apply"
                onClick={() => setTab("apply")}
                data-testid="pi-apps-modal-tab-apply"
                className={`pia-tab ${tab === "apply" ? "pia-tab-on" : ""}`}
              >
                {t("piApps.tabApply")}
              </button>
              <button
                type="button"
                role="tab"
                id="pi-apps-tab-guide"
                aria-selected={tab === "guide"}
                aria-controls="pi-apps-panel-guide"
                onClick={() => setTab("guide")}
                data-testid="pi-apps-modal-tab-guide"
                className={`pia-tab ${tab === "guide" ? "pia-tab-on" : ""}`}
              >
                {t("piApps.tabGuide")}
              </button>
            </div>

            {tab === "guide" ? (
              <div
                id="pi-apps-panel-guide"
                role="tabpanel"
                aria-labelledby="pi-apps-tab-guide"
                data-testid="pi-apps-guide-panel"
                className="relative mt-3 space-y-2"
              >
                {/* 신청·게시 절차 (3단계) */}
                <section className="pia-guide-card rounded-2xl px-3.5 py-2.5" data-testid="pi-apps-guide-steps">
                  <h3 className="pia-guide-h">{t("piApps.guideStepsTitle")}</h3>
                  <ol className="mt-2 space-y-2">
                    <li className="flex items-start gap-2.5">
                      <span className="pia-step-num" aria-hidden>
                        1
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="pia-guide-strong">{t("piApps.guideStep1")}</p>
                        <p className="pia-guide-sub">{t("piApps.guideStep1Sub")}</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="pia-step-num" aria-hidden>
                        2
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="pia-guide-strong">{t("piApps.guideStep2")}</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="pia-step-num" aria-hidden>
                        3
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="pia-guide-strong">{t("piApps.guideStep3")}</p>
                      </div>
                    </li>
                  </ol>
                </section>

                {/* 준비물 */}
                <section className="pia-guide-card rounded-2xl px-3.5 py-2.5" data-testid="pi-apps-guide-prep">
                  <h3 className="pia-guide-h">{t("piApps.guidePrepTitle")}</h3>
                  <p className="pia-guide-body mt-1.5">{t("piApps.guidePrepBody")}</p>
                </section>

                {/* 노출 방식 */}
                <section className="pia-guide-card rounded-2xl px-3.5 py-2.5" data-testid="pi-apps-guide-exposure">
                  <h3 className="pia-guide-h">{t("piApps.guideExposureTitle")}</h3>
                  <ul className="mt-1.5 space-y-1">
                    <li className="flex items-start gap-1.5">
                      <span aria-hidden className="mt-[1px] shrink-0 text-[9px]" style={{ color: "#f5d06f" }}>
                        ◆
                      </span>
                      <span className="pia-guide-body min-w-0 flex-1">{t("piApps.guideExposureFeatured")}</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span aria-hidden className="mt-[1px] shrink-0 text-[9px]" style={{ color: "#f5d06f" }}>
                        ◆
                      </span>
                      <span className="pia-guide-body min-w-0 flex-1">{t("piApps.guideExposureList")}</span>
                    </li>
                  </ul>
                </section>

                {/* 비용 안내 (오픈 무료 + 자율 후원) */}
                <section className="pia-guide-card pia-guide-cost rounded-2xl px-3.5 py-2.5" data-testid="pi-apps-guide-cost">
                  <h3 className="pia-guide-h">
                    <span aria-hidden style={{ color: "#f5d06f" }}>
                      ✦
                    </span>{" "}
                    {t("piApps.guideCostTitle")}
                  </h3>
                  <p className="pia-guide-body mt-1.5" style={{ color: "#fdeac0" }}>
                    {t("piApps.guideCostBody")}
                  </p>
                </section>

                {/* 게재 불가 기준 */}
                <section className="pia-guide-card rounded-2xl px-3.5 py-2.5" data-testid="pi-apps-guide-reject">
                  <h3 className="pia-guide-h">{t("piApps.guideRejectTitle")}</h3>
                  <p className="pia-guide-body mt-1.5">{t("piApps.guideRejectBody")}</p>
                </section>

                <div
                  className="sticky bottom-0 z-[4] -mx-5 -mb-5 mt-2 px-5 pt-3"
                  style={{
                    paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 28px)",
                    background:
                      "linear-gradient(180deg, rgba(8,12,46,0) 0%, rgba(8,12,46,0.94) 34%, rgba(7,11,48,0.99) 100%)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setTab("apply")}
                    data-testid="pi-apps-guide-cta"
                    className="lg-btn-gold w-full rounded-2xl px-4 py-3 text-[14px] font-extrabold"
                  >
                    {t("piApps.guideCta")}
                  </button>
                </div>
              </div>
            ) : (
          <form
            id="pi-apps-panel-apply"
            role="tabpanel"
            aria-labelledby="pi-apps-tab-apply"
            className="relative mt-4 space-y-3.5"
            onSubmit={handleSubmit}
            noValidate
          >
            {/* 앱 이름 */}
            <div>
              <label htmlFor="pi-apps-name" className="mb-1.5 block text-[12px] font-bold" style={{ color: "#fbe8ad" }}>
                {t("piApps.fieldName")} <span style={{ color: "#ff9c8a" }}>*</span>
              </label>
              <input
                ref={nameRef}
                id="pi-apps-name"
                data-testid="pi-apps-input-name"
                type="text"
                className="lg-input w-full px-3 py-2.5 text-sm"
                value={appName}
                onChange={(e) => {
                  setAppName(e.target.value)
                  if (errorKey === "piApps.errForm" || errorKey === "piApps.errBlocked") setErrorKey(null)
                }}
                placeholder={t("piApps.fieldNamePh")}
                maxLength={PI_SHOWCASE_LIMITS.nameMax}
                autoComplete="off"
                required
              />
            </div>

            {/* 한 줄 소개 */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="pi-apps-tagline" className="text-[12px] font-bold" style={{ color: "#fbe8ad" }}>
                  {t("piApps.fieldTagline")} <span style={{ color: "#ff9c8a" }}>*</span>
                </label>
                <span
                  data-testid="pi-apps-tagline-count"
                  className="text-[10.5px] tabular-nums"
                  style={{ color: tagline.length > PI_SHOWCASE_LIMITS.taglineMax ? "#ff9c8a" : "#8f98c6" }}
                >
                  {tagline.length}/{PI_SHOWCASE_LIMITS.taglineMax}
                </span>
              </div>
              <input
                id="pi-apps-tagline"
                data-testid="pi-apps-input-tagline"
                type="text"
                className="lg-input w-full px-3 py-2.5 text-sm"
                value={tagline}
                onChange={(e) => {
                  setTagline(e.target.value.slice(0, PI_SHOWCASE_LIMITS.taglineMax))
                  if (errorKey === "piApps.errForm" || errorKey === "piApps.errBlocked") setErrorKey(null)
                }}
                placeholder={t("piApps.fieldTaglinePh")}
                maxLength={PI_SHOWCASE_LIMITS.taglineMax}
                autoComplete="off"
                required
              />
            </div>

            {/* 앱 주소 (https:// · *.pinet.com 권장) */}
            <div>
              <label htmlFor="pi-apps-url" className="mb-1.5 block text-[12px] font-bold" style={{ color: "#fbe8ad" }}>
                {t("piApps.fieldUrl")} <span style={{ color: "#ff9c8a" }}>*</span>
              </label>
              <input
                id="pi-apps-url"
                data-testid="pi-apps-input-url"
                type="url"
                inputMode="url"
                className="lg-input w-full px-3 py-2.5 text-sm"
                value={appUrl}
                onChange={(e) => {
                  setAppUrl(e.target.value)
                  if (errorKey === "piApps.errUrl" || errorKey === "piApps.errBlocked") setErrorKey(null)
                }}
                placeholder={t("piApps.fieldUrlPh")}
                maxLength={PI_SHOWCASE_LIMITS.urlMax}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                dir="ltr"
                required
              />
              <p className="mt-1.5 text-[10.5px] leading-snug" style={{ color: "#8f98c6" }}>
                {t("piApps.fieldUrlHint")}
              </p>
            </div>

            {/* 앱 아이콘 (선택) — 사진 업로드 기본, URL 직접 입력은 토글로 유지 */}
            <div>
              <label htmlFor="pi-apps-icon-file" className="mb-1.5 block text-[12px] font-bold" style={{ color: "#fbe8ad" }}>
                {t("piApps.fieldIcon")}
              </label>
              <div
                className="flex items-center gap-3 rounded-2xl px-3 py-3"
                style={{ background: "rgba(10,16,52,0.62)", border: "1px solid rgba(226,190,120,0.32)" }}
              >
                <PiAppIcon src={iconPreview} alt={appName || "icon"} size={56} radius={16} />
                <div className="min-w-0 flex-1">
                  <input
                    ref={fileInputRef}
                    id="pi-apps-icon-file"
                    data-testid="pi-apps-icon-file"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files && e.target.files[0]
                      void handleIconFile(f)
                    }}
                    disabled={uploading || submitting}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading || submitting}
                      data-testid="pi-apps-icon-upload"
                      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-extrabold transition active:scale-95 disabled:opacity-60"
                      style={{
                        color: "#2a1404",
                        background: "linear-gradient(180deg, #ffef9e 0%, #fbd769 26%, #f3be49 58%, #eba734 82%, #e59d2b 100%)",
                        border: "1px solid rgba(255,244,200,0.9)",
                      }}
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          {t("piApps.iconUploading")}
                        </>
                      ) : (
                        <>
                          <ImagePlus className="h-3.5 w-3.5" />
                          {iconPreview ? t("piApps.iconChange") : t("piApps.iconUpload")}
                        </>
                      )}
                    </button>
                    {iconPreview && !uploading && (
                      <button
                        type="button"
                        onClick={() => {
                          setIconUrl("")
                          setIconErrorKey(null)
                        }}
                        disabled={submitting}
                        data-testid="pi-apps-icon-remove"
                        className="rounded-xl px-3 py-2 text-[12px] font-bold transition active:scale-95 disabled:opacity-50"
                        style={{
                          color: "#ffd0c6",
                          background: "rgba(120,30,40,0.36)",
                          border: "1px solid rgba(255,140,130,0.4)",
                        }}
                      >
                        {t("piApps.iconRemove")}
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 text-[10.5px] leading-snug" style={{ color: "#8f98c6" }}>
                    {t("piApps.iconHint")}
                  </p>
                </div>
              </div>
              {iconErrorKey && (
                <p
                  role="alert"
                  data-testid="pi-apps-icon-error"
                  className="mt-1.5 rounded-xl px-3 py-2 text-[11.5px] font-semibold leading-snug"
                  style={{ color: "#ffd0c6", background: "rgba(120,30,40,0.42)", border: "1px solid rgba(255,140,130,0.45)" }}
                >
                  {t(iconErrorKey)}
                </p>
              )}
              <button
                type="button"
                onClick={() => setShowUrlInput((v) => !v)}
                aria-expanded={showUrlInput}
                aria-controls="pi-apps-icon-url-wrap"
                data-testid="pi-apps-icon-url-toggle"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold underline decoration-dotted underline-offset-2 transition active:opacity-70"
                style={{ color: "#aab3dd" }}
              >
                {t("piApps.iconUrlToggle")}
              </button>
              {showUrlInput && (
                <div id="pi-apps-icon-url-wrap" className="mt-2 flex items-center gap-2.5">
                  <PiAppIcon src={iconPreview} alt={appName || "icon"} size={42} radius={12} />
                  <input
                    id="pi-apps-icon"
                    data-testid="pi-apps-input-icon"
                    type="url"
                    inputMode="url"
                    className="lg-input min-w-0 flex-1 px-3 py-2.5 text-sm"
                    value={iconUrl}
                    onChange={(e) => {
                      setIconUrl(e.target.value)
                      if (iconErrorKey) setIconErrorKey(null)
                    }}
                    placeholder={t("piApps.fieldIconPh")}
                    maxLength={PI_SHOWCASE_LIMITS.iconUrlMax}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    dir="ltr"
                  />
                </div>
              )}
            </div>

            {/* 필수 확인 체크박스 */}
            <label
              htmlFor="pi-apps-confirm"
              data-testid="pi-apps-confirm-label"
              className="flex cursor-pointer items-start gap-2.5 rounded-2xl px-3 py-3 transition"
              style={{
                background: confirmed ? "rgba(94,60,18,0.42)" : "rgba(10,16,52,0.7)",
                border: `1px solid ${confirmed ? "rgba(245,208,111,0.72)" : "rgba(226,190,120,0.32)"}`,
              }}
            >
              <input
                id="pi-apps-confirm"
                data-testid="pi-apps-confirm-checkbox"
                type="checkbox"
                className="sr-only"
                checked={confirmed}
                onChange={(e) => {
                  setConfirmed(e.target.checked)
                  if (e.target.checked && errorKey === "piApps.errCheckbox") setErrorKey(null)
                }}
              />
              <span
                aria-hidden
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition"
                style={{
                  background: confirmed
                    ? "linear-gradient(180deg, #ffef9e 0%, #e9b342 100%)"
                    : "rgba(6,10,40,0.85)",
                  border: `1.5px solid ${confirmed ? "rgba(255,240,180,0.95)" : "rgba(226,190,120,0.55)"}`,
                  boxShadow: confirmed ? "0 0 10px rgba(251,191,36,0.55)" : "none",
                }}
              >
                {confirmed && <Check className="h-3.5 w-3.5" style={{ color: "#2a1404" }} strokeWidth={3.4} />}
              </span>
              <span className="text-[11.5px] font-semibold leading-snug" style={{ color: confirmed ? "#fdeac0" : "#c8cfee" }}>
                {t("piApps.confirmCheck")}
              </span>
            </label>

            {/* 오류 */}
            {errorKey && (
              <p
                role="alert"
                data-testid="pi-apps-submit-error"
                className="rounded-xl px-3 py-2 text-[12px] font-semibold leading-snug"
                style={{ color: "#ffd0c6", background: "rgba(120,30,40,0.42)", border: "1px solid rgba(255,140,130,0.45)" }}
              >
                {t(errorKey)}
              </p>
            )}

            {/* 버튼 — 하단 고정 + 안드로이드 내비게이션 바(safe-area)만큼 아래 여백 확보 */}
            <div
              data-testid="pi-apps-submit-actions"
              className="sticky bottom-0 z-[4] -mx-5 -mb-5 flex items-center gap-2.5 px-5 pt-3"
              style={{
                paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 28px)",
                background:
                  "linear-gradient(180deg, rgba(8,12,46,0) 0%, rgba(8,12,46,0.95) 30%, rgba(7,11,48,0.99) 100%)",
              }}
            >
              <button
                type="button"
                onClick={() => !submitting && !uploading && onClose()}
                disabled={submitting || uploading}
                className="flex-1 rounded-2xl px-4 py-3 text-[13.5px] font-bold disabled:opacity-50"
                style={{ color: "#d6dcf8", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(226,190,120,0.32)" }}
              >
                {t("piApps.cancel")}
              </button>
              <button
                type="submit"
                data-testid="pi-apps-submit-send"
                disabled={submitting || uploading}
                className="lg-btn-gold flex-[1.4] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-[14px] font-extrabold disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("piApps.submitting")}
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    {t("piApps.submit")}
                  </>
                )}
              </button>
            </div>
          </form>
            )}
          </>
        )}
      </div>
    </div>
  )
}
