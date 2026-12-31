"use client"

import { useState, useMemo, useEffect, useRef, Suspense } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Copy, Check, Gift, UserCircle2, Coins, Ticket, ChevronRight, Share2 } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import { useUser, REFEREE_REWARD_POINTS } from "@/lib/user-context"
import { getNextReferralTierRemaining } from "@/lib/user-progress"
import { usePoints } from "@/lib/points-context"
import {
  PENDING_REFERRAL_CODE_KEY,
  normalizeShareReferralCode,
  buildInviteShareUrl,
} from "@/lib/referral-invite"
import { getPastLifeTypeById } from "@/lib/past-life"
import {
  getKakaoShareImageUrl,
  isMobileUserAgent,
  isPiBrowserUserAgent,
  preloadKakaoSdk,
  shareViaKakao,
  watchAppLaunch,
} from "@/lib/kakao-share"

const REFERRER_REWARD = 30 // 추천한 사람에게 지급

/** 시안 1000041926의 3×2 SNS 공유 타일 색상 (시안에서 직접 샘플링) */
const SNS_TILE: Record<string, { bg: string; text: string }> = {
  kakao: { bg: '#fdd204', text: '#2a1c00' },
  twitter: { bg: '#050505', text: '#ffffff' },
  telegram: { bg: '#129afe', text: '#ffffff' },
  facebook: { bg: '#0a5bff', text: '#ffffff' },
  line: { bg: '#09c345', text: '#ffffff' },
  whatsapp: { bg: '#16bc42', text: '#ffffff' },
}

/** 시안과 같은 공식 컬러 아이콘 6종 (이모지 대신 SVG) */
function SnsIcon({ id }: { id: string }) {
  if (id === 'kakao') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3C6.5 3 2 6.46 2 10.69c0 2.55 1.73 4.79 4.34 6.13-.18 1.28-.66 2.86-.7 2.96-.06.16.06.31.23.24.34-.14 3.91-2.54 4.6-3.02.5.07 1.01.11 1.53.11 5.52 0 10-3.46 10-7.69S17.52 3 12 3z" fill="#ffffff" />
        <circle cx="7.7" cy="10.7" r="1.25" fill="#fdd204" />
        <circle cx="12" cy="10.7" r="1.25" fill="#fdd204" />
        <circle cx="16.3" cy="10.7" r="1.25" fill="#fdd204" />
      </svg>
    )
  }
  if (id === 'twitter') {
    return (
      <svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true" fill="#ffffff">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
      </svg>
    )
  }
  if (id === 'telegram') {
    return (
      <svg width="27" height="27" viewBox="0 0 24 24" aria-hidden="true" fill="#ffffff">
        <path d="M23.91 3.79L20.3 20.84c-.25 1.21-.98 1.5-2 .94l-5.5-4.07-2.66 2.57c-.3.3-.55.56-1.1.56-.72 0-.6-.27-.84-.95L6.3 13.7l-5.45-1.7c-1.18-.35-1.19-1.16.26-1.75l21.26-8.2c.97-.43 1.9.24 1.54 1.74z" />
      </svg>
    )
  }
  if (id === 'facebook') {
    return (
      <svg width="26" height="26" viewBox="0 0 320 512" aria-hidden="true" fill="#ffffff">
        <path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z" />
      </svg>
    )
  }
  if (id === 'line') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M24 10.304c0-5.369-5.383-9.738-12-9.738-6.616 0-12 4.369-12 9.738 0 4.814 4.269 8.846 10.036 9.608.391.084.922.258 1.057.592.121.303.079.778.039 1.082l-.17 1.036c-.052.31-.238 1.224 1.072.667 1.311-.557 7.059-4.166 9.625-7.136 1.771-1.972 2.571-3.939 2.571-5.849z" fill="#ffffff" />
        <text x="12" y="13.4" textAnchor="middle" fontSize="6.2" fontWeight="900" fill="#09c345" fontFamily="Arial, Helvetica, sans-serif">LINE</text>
      </svg>
    )
  }
  return (
    <svg width="27" height="27" viewBox="0 0 24 24" aria-hidden="true" fill="#ffffff">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  )
}

export type ShareInviteViewProps = {
  /** From `/share/[code]` dynamic segment (decoded). */
  pathReferralSegment?: string
}

function ShareInviteViewInner({ pathReferralSegment }: ShareInviteViewProps) {
  const { t } = useLanguage()
  const searchParams = useSearchParams()
  const { user, isHydrated, applyReferralCode, refetchReferralStats } = useUser()
  const { refetchPointsAndAchievements } = usePoints()

  const [copied, setCopied] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const [kakaoCopied, setKakaoCopied] = useState(false)

  // 카카오 JavaScript SDK 를 /share 마운트 시 미리 불러와 초기화해 둔다.
  // (탭하는 순간 sendDefault 가 클릭 제스처 안에서 동기 호출되도록)
  useEffect(() => {
    preloadKakaoSdk()
  }, [])

  const [inputCode, setInputCode] = useState("")
  const [codeResult, setCodeResult] = useState<
    "success" | "already_used" | "invalid" | "self" | "duplicate" | null
  >(null)

  const referralInputTouchedRef = useRef(false)

  const referralCode = user?.referralCode ?? "------"
  const shareUrl = isHydrated ? buildInviteShareUrl(referralCode) : ""

  const urlDerivedCode = useMemo(() => {
    const fromPath = normalizeShareReferralCode(pathReferralSegment)
    const refParam = normalizeShareReferralCode(searchParams.get("ref"))
    const codeParam = normalizeShareReferralCode(searchParams.get("code"))
    return fromPath ?? refParam ?? codeParam ?? null
  }, [pathReferralSegment, searchParams])

  // 📜 친구가 보낸 전생 카드(?pl=PLxx, 생년월일 없음) — 유형 코드만으로 프리뷰를 띄운다.
  const pastLifeType = useMemo(() => {
    const raw = searchParams.get("pl")
    if (!raw || !/^PL(0[1-9]|1[0-9]|2[0-4])$/i.test(raw.trim())) return null
    return getPastLifeTypeById(raw)
  }, [searchParams])

  useEffect(() => {
    if (!isHydrated) return
    if (user?.referredBy) return
    if (referralInputTouchedRef.current) return

    let candidate = urlDerivedCode
    if (!candidate) {
      try {
        candidate = normalizeShareReferralCode(localStorage.getItem(PENDING_REFERRAL_CODE_KEY))
      } catch {
        candidate = null
      }
    }

    if (!candidate) return

    if (user?.referralCode && candidate === user.referralCode.toUpperCase()) {
      try {
        localStorage.removeItem(PENDING_REFERRAL_CODE_KEY)
      } catch {
        /* ignore */
      }
      return
    }

    setInputCode(candidate)
    try {
      localStorage.setItem(PENDING_REFERRAL_CODE_KEY, candidate)
    } catch {
      /* ignore */
    }
  }, [isHydrated, user?.referredBy, user?.referralCode, urlDerivedCode])

  const copyTextToClipboard = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      try {
        const textArea = document.createElement("textarea")
        textArea.value = text
        textArea.style.position = "fixed"
        textArea.style.left = "-9999px"
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()
        const ok = document.execCommand("copy")
        document.body.removeChild(textArea)
        return ok
      } catch {
        return false
      }
    }
  }

  const showKakaoCopiedBanner = () => {
    setKakaoCopied(true)
    setTimeout(() => setKakaoCopied(false), 4000)
  }

  const handleKakaoShare = async () => {
    const inviteUrl = shareUrl || buildInviteShareUrl(referralCode)

    // 1) Pi Browser: intent://·kakaotalk:// 핸드오프가 조용히 멈추므로
    //    탭 제스처 안에서 바로 링크를 복사하고 안내 문구를 띄운다.
    if (isPiBrowserUserAgent()) {
      await copyTextToClipboard(inviteUrl)
      showKakaoCopiedBanner()
      return
    }

    const cardTitle = t("share.webShareTitle")
    const cardDescription = t("share.webShareText")
    const openLabel = t("share.openAppButton")
    const sharePayload = {
      title: cardTitle,
      text: cardDescription,
      url: inviteUrl,
    }

    // 2) 카카오톡 SDK(Kakao.Share.sendDefault) — 마법사 피드 카드로 카카오톡을 바로 연다.
    const kakaoResult = await shareViaKakao({
      title: cardTitle,
      description: cardDescription,
      imageUrl: getKakaoShareImageUrl(),
      linkUrl: inviteUrl,
      buttonTitle:
        openLabel && openLabel !== "share.openAppButton" ? openLabel : "운명과 타로 열기",
    })
    if (kakaoResult === "kakao") {
      setKakaoCopied(false)
      // 모바일에서 카카오톡 앱이 실제로 열렸는지 잠시 지켜본다.
      // 페이지가 그대로 보이면(인식하지 못하는 WebView 등) 링크 복사 + 안내로 폴백한다.
      if (isMobileUserAgent()) {
        const launched = await watchAppLaunch(1200)
        if (!launched) {
          await copyTextToClipboard(inviteUrl)
          showKakaoCopiedBanner()
        }
      }
      return
    }

    // 2) 폴백: OS 공유 시트(URL 1회만) → 3) 링크 복사 + 안내
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(sharePayload)
        return
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return
        }
      }
    }

    await copyTextToClipboard(inviteUrl)
    showKakaoCopiedBanner()
  }

  const socialPlatforms = useMemo(() => {
    const url = shareUrl || buildInviteShareUrl(referralCode)
    return [
      {
        id: "kakao",
        name: t("share.platform.kakao"),
        color: "bg-yellow-400 hover:bg-yellow-500",
        textColor: "text-gray-900",
        fallbackIcon: "💬",
        shareUrl: "",
      },
      {
        id: "twitter",
        name: t("share.platform.twitter"),
        color: "bg-black hover:bg-gray-800",
        textColor: "text-white",
        fallbackIcon: "𝕏",
        shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(t("share.socialTweet"))}&url=${encodeURIComponent(url)}`,
      },
      {
        id: "telegram",
        name: t("share.platform.telegram"),
        color: "bg-blue-500 hover:bg-blue-600",
        textColor: "text-white",
        fallbackIcon: "✈",
        shareUrl: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(t("share.socialTweet"))}`,
      },
      {
        id: "facebook",
        name: t("share.platform.facebook"),
        color: "bg-blue-600 hover:bg-blue-700",
        textColor: "text-white",
        fallbackIcon: "f",
        shareUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      },
      {
        id: "line",
        name: t("share.platform.line"),
        color: "bg-green-500 hover:bg-green-600",
        textColor: "text-white",
        fallbackIcon: "📱",
        shareUrl: `https://line.me/R/msg/text/?${encodeURIComponent(t("share.socialRecommend") + url)}`,
      },
      {
        id: "whatsapp",
        name: t("share.platform.whatsapp"),
        color: "bg-green-600 hover:bg-green-700",
        textColor: "text-white",
        fallbackIcon: "📞",
        shareUrl: `https://wa.me/?text=${encodeURIComponent(t("share.socialRecommend") + url)}`,
      },
    ]
  }, [referralCode, shareUrl, t])

  const codeResultMessages = useMemo(
    () => ({
      success: {
        text: t("share.referralCodeApplied").replace("{points}", String(REFEREE_REWARD_POINTS)),
        color: "#8ff0bd",
      },
      already_used: { text: t("share.referralCodeUsed"), color: "#f7e2a0" },
      duplicate: { text: t("share.referralCodeUsed"), color: "#f7e2a0" },
      self: { text: t("share.referralCodeSelf"), color: "#ff9e9e" },
      invalid: { text: t("share.referralCodeInvalid"), color: "#ff9e9e" },
    }),
    [t]
  )

  const rewards = useMemo(
    () => [
      { label: t("share.tier1Label"), required: 1, reward: `${REFERRER_REWARD}P` },
      { label: t("share.tier5Label"), required: 5, reward: `${REFERRER_REWARD * 5}P` },
      { label: t("share.tier10Label"), required: 10, reward: `${REFERRER_REWARD * 10}P` },
      { label: t("share.tier50Label"), required: 50, reward: `${REFERRER_REWARD * 50}P` },
    ],
    [t]
  )

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl || buildInviteShareUrl(referralCode))
    setLinkCopied(true)
    setTimeout(() => setLinkCopied(false), 2000)
  }

  const handleApplyCode = async () => {
    const result = await applyReferralCode(inputCode)
    setCodeResult(result)
    if (result === "success") {
      await refetchPointsAndAchievements()
      await refetchReferralStats()
      setInputCode("")
      try {
        localStorage.removeItem(PENDING_REFERRAL_CODE_KEY)
      } catch {
        /* ignore */
      }
    }
  }

  const handleReferralInputChange = (next: string) => {
    referralInputTouchedRef.current = true
    const upper = next.toUpperCase().slice(0, 6)
    setInputCode(upper)
    setCodeResult(null)

    try {
      if (!user?.referredBy) {
        const normalized = normalizeShareReferralCode(upper)
        if (normalized) localStorage.setItem(PENDING_REFERRAL_CODE_KEY, normalized)
        else if (!upper) localStorage.removeItem(PENDING_REFERRAL_CODE_KEY)
      }
    } catch {
      /* ignore */
    }
  }

  const currentReferrals = user?.referralCount ?? 0
  const earnedPoints = currentReferrals * REFERRER_REWARD
  const nextRewardRemaining = getNextReferralTierRemaining(currentReferrals)

  return (
    <div className="lg-page min-h-screen pb-12">
      <header className="lg-header sticky top-0 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/" className="text-white hover:text-[#f7e2a0] transition">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-xl font-extrabold lg-gold-text">{t("share.title")}</h1>
        </div>
      </header>

      {/* 시안 1000041926 상단 히어로 — 선물 상자 든 마법사 + 밤하늘 성운 (원본 픽셀 그대로) */}
      <section className="lg-hero max-w-lg mx-auto" style={{ minHeight: 244 }}>
        <img
          src="/v4-hero/share-hero.webp"
          alt=""
          aria-hidden="true"
          className="lg-hero-img"
          draggable={false}
        />
        <div
          className="relative z-10 flex items-center px-5"
          style={{ minHeight: 244, paddingTop: 26, paddingBottom: 40 }}
        >
          <div className="max-w-[58%]">
            <h2 className="lg-gold-text lg-hero-title text-[23px] font-extrabold leading-[1.22] tracking-[-0.01em]">
              {t("share.inviteFriends")}
            </h2>
            <p
              className="mt-2.5 text-[12.5px] font-medium leading-[1.45] text-white/95"
              style={{ textShadow: '0 1px 4px rgba(3,6,26,0.85)' }}
            >
              {t("share.inviteDescription")}
            </p>
          </div>
        </div>
        <div className="lg-hero-fade" aria-hidden="true" />
      </section>

      <main className="max-w-lg mx-auto px-4 pt-3 space-y-4">
        {pastLifeType && (
          <Link
            href={`/?pl=${pastLifeType.id}`}
            data-pl="share-preview"
            className="block rounded-2xl p-4 lg-glass"
            style={{ borderColor: 'rgba(245,208,111,0.55)' }}
          >
            <div className="text-[10px] font-extrabold tracking-[0.18em]" style={{ color: '#f7e2a0' }}>
              ✦ {t("pl.friend.label")}
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-2xl font-extrabold lg-gold-text" style={{ fontFamily: 'serif', letterSpacing: '0.08em' }}>
                {pastLifeType.hanja}
              </span>
              <span className="text-[11px] font-bold" style={{ color: '#f7e2a0' }}>
                ★ {t("pl.badge").replace("{rarity}", pastLifeType.rarity.toFixed(1))}
              </span>
            </div>
            <div className="mt-1 text-base font-extrabold" style={{ color: '#f3f5ff' }}>{t(`pl.type.${pastLifeType.id}.title`)}</div>
            <div className="mt-0.5 text-xs italic" style={{ color: '#c6cdf0' }}>“{t(`pl.type.${pastLifeType.id}.tagline`)}”</div>
            <div className="mt-2 text-xs font-bold underline underline-offset-2" style={{ color: '#f7e2a0' }}>
              {t("pl.friend.cta")} ›
            </div>
          </Link>
        )}

        {/* 내 추천 코드 — 시안과 같은 딥 네이비 카드 + 골드 실선 테두리 */}
        <div className="lg-glass p-5 space-y-3.5">
          <h3 className="flex items-center gap-2 text-[19px] font-extrabold" style={{ color: '#f7e2a0' }}>
            <Gift className="h-[22px] w-[22px]" style={{ color: '#f6d879', filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.7))' }} />
            {t("share.yourCode")}
          </h3>

          <div className="flex items-center gap-2.5">
            <div
              className="flex-1 rounded-2xl px-4 py-3 text-center flex items-center justify-center"
              style={{
                background: 'radial-gradient(circle at 50% 0%, rgba(58,48,168,0.55) 0%, rgba(22,16,86,0.92) 60%, rgba(12,10,58,0.96) 100%)',
                border: '1.5px solid rgba(245,208,111,0.62)',
                boxShadow: 'inset 0 0 22px rgba(74,96,220,0.28), 0 0 18px rgba(212,175,55,0.18)',
              }}
            >
              <span
                className="text-[22px] font-black tracking-[0.24em] text-white"
                style={{ paddingLeft: '0.24em', textShadow: '0 0 14px rgba(150,160,255,0.45)' }}
              >
                {isHydrated ? referralCode : "------"}
              </span>
            </div>
            <Button
              onClick={handleCopyCode}
              variant="outline"
              aria-label={t("share.yourCode")}
              className="h-[54px] w-[54px] px-0 rounded-2xl border-[1.5px] transition-all hover:brightness-110"
              style={
                copied
                  ? { borderColor: 'rgba(110,231,183,0.8)', color: '#8ff0bd', background: 'rgba(16,64,48,0.5)' }
                  : { borderColor: 'rgba(245,208,111,0.62)', color: '#f7e2a0', background: 'rgba(20,22,74,0.85)' }
              }
            >
              {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
            </Button>
          </div>

          <button
            onClick={handleCopyLink}
            className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-2xl transition-all hover:brightness-125"
            style={{ background: 'rgba(8,12,46,0.86)', border: '1px solid rgba(226,190,120,0.42)', color: '#c6cdf0' }}
          >
            <span className="truncate text-[13px]">{isHydrated ? shareUrl || buildInviteShareUrl(referralCode) : ""}</span>
            {linkCopied ? (
              <Check className="h-5 w-5 shrink-0" style={{ color: '#8ff0bd' }} />
            ) : (
              <Copy className="h-5 w-5 shrink-0" style={{ color: '#f7e2a0' }} />
            )}
          </button>

          <p className="text-[11px] text-center leading-relaxed" style={{ color: '#c6cdf0' }}>
            {t("share.footerCopy").replace("{referrer}", String(REFERRER_REWARD))}
          </p>
        </div>

        {/* SNS로 공유하기 — 시안과 같은 3×2 컬러 타일 그리드 */}
        <div className="lg-glass p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[19px] font-extrabold text-white">{t("share.shareVia")}</h3>
            <Share2 className="h-5 w-5" style={{ color: '#98a0cb' }} />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {socialPlatforms.map((platform) => {
              const tile = SNS_TILE[platform.id] ?? { bg: '#2a3a86', text: '#ffffff' }
              return (
                <button
                  key={platform.id}
                  type="button"
                  onClick={() => {
                    if (platform.id === "kakao") {
                      void handleKakaoShare()
                    } else {
                      window.open(platform.shareUrl, "_blank", "width=600,height=400")
                    }
                  }}
                  className="lg-sns-tile"
                  style={{ background: tile.bg, color: tile.text }}
                >
                  <SnsIcon id={platform.id} />
                  <span className="text-[11.5px] font-bold leading-none">{platform.name}</span>
                </button>
              )
            })}
          </div>
          {kakaoCopied && (
            <p className="mt-3 text-sm text-center font-medium break-words" style={{ color: '#8ff0bd' }}>
              {t("share.kakaoLinkCopied")}
            </p>
          )}
        </div>

        {/* 시안 하단 장식 — 나침반 · 보라 구름 (글자 없음) */}
        <div className="pointer-events-none select-none pt-1" aria-hidden="true">
          <img
            src="/v4-hero/share-footer-compass.webp"
            alt=""
            className="w-full h-auto"
            draggable={false}
          />
        </div>

        <div className="lg-glass p-6 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Ticket className="h-5 w-5" style={{ color: '#f5d06f', filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.7))' }} />
            <h3 className="font-bold" style={{ color: '#f7e2a0' }}>{t("share.enterReferralCodeTitle")}</h3>
          </div>
          <p className="text-xs" style={{ color: '#c6cdf0' }}>
            {t("share.enterReferralHint").replace("{referee}", String(REFEREE_REWARD_POINTS))}
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              value={inputCode}
              onChange={(e) => handleReferralInputChange(e.target.value)}
              disabled={!!user?.referredBy}
              placeholder={
                user?.referredBy
                  ? t("share.appliedCodeShow").replace("{code}", user.referredBy)
                  : t("share.sixDigitPlaceholder")
              }
              maxLength={6}
              className="lg-input flex-1 px-4 py-3 font-mono text-center tracking-widest transition-colors"
            />
            <Button
              onClick={handleApplyCode}
              disabled={!!user?.referredBy || inputCode.length < 6}
              className="lg-btn-purple px-5 rounded-xl disabled:opacity-50"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          {codeResult && codeResultMessages[codeResult] && (
            <p className="text-sm font-medium" style={{ color: codeResultMessages[codeResult].color }}>
              {codeResultMessages[codeResult].text}
            </p>
          )}
        </div>

        <div className="lg-glass p-6">
          <h3 className="font-bold mb-4" style={{ color: '#f7e2a0' }}>{t("share.rewards")}</h3>
          <div className="space-y-3">
            {rewards.map((item, idx) => {
              const isCompleted = currentReferrals >= item.required
              const progress = Math.min((currentReferrals / item.required) * 100, 100)
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl border transition-all"
                  style={
                    isCompleted
                      ? {
                          borderColor: 'rgba(110,231,183,0.6)',
                          background: 'linear-gradient(135deg, rgba(20,72,54,0.78) 0%, rgba(14,44,38,0.86) 100%)',
                          boxShadow: '0 0 18px rgba(52,211,153,0.18), inset 0 1px 0 rgba(255,255,255,0.1)',
                        }
                      : {
                          borderColor: 'rgba(212,175,55,0.36)',
                          background: 'linear-gradient(135deg, rgba(20,30,86,0.72) 0%, rgba(8,14,48,0.82) 100%)',
                          boxShadow: 'inset 0 1px 0 rgba(255,236,180,0.1)',
                        }
                  }
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold" style={{ color: '#f3f5ff' }}>{item.label}</span>
                    <span className="font-bold" style={{ color: isCompleted ? '#8ff0bd' : '#f7e2a0' }}>
                      {isCompleted ? t("share.completed") : item.reward}
                    </span>
                  </div>
                  {!isCompleted && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs mb-1" style={{ color: '#98a0cb' }}>
                        <span>
                          {t("share.progressRatio")
                            .replace("{current}", String(currentReferrals))
                            .replace("{required}", String(item.required))}
                        </span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                      <div
                        className="h-1.5 rounded-full overflow-hidden"
                        style={{ background: 'rgba(4,8,30,0.72)', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${progress}%`,
                            background: 'linear-gradient(90deg, #9a86ff 0%, #f5d06f 100%)',
                            boxShadow: '0 0 8px rgba(245,208,111,0.6)',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg-glass p-6">
          <h3 className="font-bold mb-4" style={{ color: '#f7e2a0' }}>{t("share.status")}</h3>
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <div className="text-3xl font-black tabular-nums" style={{ color: '#f7e2a0', textShadow: '0 0 14px rgba(251,191,36,0.4)' }}>{currentReferrals}</div>
              <div className="text-sm" style={{ color: '#c6cdf0' }}>{t("share.totalInvited")}</div>
            </div>
            <div
              className="w-px h-12"
              style={{ background: 'linear-gradient(180deg, transparent, rgba(245,208,111,0.55), transparent)' }}
            />
            <div className="text-center">
              <div className="text-3xl font-black tabular-nums" style={{ color: '#f9dc8a', textShadow: '0 0 14px rgba(251,191,36,0.4)' }}>{earnedPoints}</div>
              <div className="text-sm" style={{ color: '#c6cdf0' }}>{t("share.totalEarned")}</div>
            </div>
            <div
              className="w-px h-12"
              style={{ background: 'linear-gradient(180deg, transparent, rgba(245,208,111,0.55), transparent)' }}
            />
            <div className="text-center">
              <div className="text-3xl font-black tabular-nums" style={{ color: '#8ff0bd', textShadow: '0 0 14px rgba(110,231,183,0.35)' }}>{nextRewardRemaining}</div>
              <div className="text-sm" style={{ color: '#c6cdf0' }}>{t("share.nextReward")}</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export function ShareInviteView(props: ShareInviteViewProps) {
  return (
    <Suspense fallback={<div className="lg-page min-h-screen" />}>
      <ShareInviteViewInner {...props} />
    </Suspense>
  )
}
