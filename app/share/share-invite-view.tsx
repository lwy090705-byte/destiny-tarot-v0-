"use client"

import { useState, useMemo, useEffect, useRef, Suspense } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Copy, Check, Gift, UserCircle2, Coins, Ticket, ChevronRight } from "lucide-react"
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

      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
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
            <div className="mt-1 text-base font-extrabold" style={{ color: '#f7f0ff' }}>{t(`pl.type.${pastLifeType.id}.title`)}</div>
            <div className="mt-0.5 text-xs italic" style={{ color: '#c7b6e6' }}>“{t(`pl.type.${pastLifeType.id}.tagline`)}”</div>
            <div className="mt-2 text-xs font-bold underline underline-offset-2" style={{ color: '#f7e2a0' }}>
              {t("pl.friend.cta")} ›
            </div>
          </Link>
        )}

        <div
          className="relative overflow-hidden rounded-[22px] p-6"
          style={{
            background:
              'linear-gradient(135deg, rgba(94,56,160,0.92) 0%, rgba(52,26,96,0.94) 46%, rgba(78,46,20,0.88) 100%)',
            border: '1px solid rgba(245,208,111,0.65)',
            boxShadow:
              '0 16px 40px rgba(4,1,16,0.6), 0 0 34px rgba(212,175,55,0.2), inset 0 1px 0 rgba(255,236,180,0.25)',
          }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-12 w-44 h-44 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.35) 0%, transparent 70%)' }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-8 -bottom-10 w-36 h-36 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.35) 0%, transparent 70%)' }}
          />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2" style={{ color: '#f9dc8a' }}>
              <Gift className="h-6 w-6" style={{ filter: 'drop-shadow(0 0 8px rgba(251,191,36,0.8))' }} />
              <span className="font-extrabold text-lg">{t("share.inviteFriends")}</span>
            </div>
            <p className="text-sm mb-4" style={{ color: '#e6d9ff' }}>{t("share.inviteDescription")}</p>
            <div className="flex items-center gap-6" style={{ color: '#f7f0ff' }}>
              <div className="flex items-center gap-1">
                <UserCircle2 className="h-4 w-4" style={{ color: '#f7e2a0' }} />
                <span className="text-sm">
                  {t("share.myInvitesCount").replace("{count}", String(currentReferrals))}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Coins className="h-4 w-4" style={{ color: '#f7e2a0' }} />
                <span className="text-sm">
                  {t("share.earned")}: <span style={{ color: '#f9dc8a', fontWeight: 800 }}>{earnedPoints}P</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg-glass p-6 space-y-3">
          <h3 className="font-bold" style={{ color: '#f7e2a0' }}>{t("share.yourCode")}</h3>

          <div className="flex items-center gap-2">
            <div
              className="flex-1 rounded-xl px-4 py-3 text-center flex items-center justify-center"
              style={{
                background: 'radial-gradient(circle at 50% 0%, rgba(124,58,237,0.35) 0%, rgba(18,8,40,0.9) 70%)',
                border: '1.5px dashed rgba(245,208,111,0.65)',
                boxShadow: 'inset 0 0 18px rgba(124,58,237,0.28), 0 0 18px rgba(212,175,55,0.16)',
              }}
            >
              <span
                className="font-mono text-xl font-black tracking-[0.28em] lg-gold-text"
                style={{ filter: 'drop-shadow(0 0 10px rgba(251,191,36,0.55))', paddingLeft: '0.28em' }}
              >
                {isHydrated ? referralCode : "------"}
              </span>
            </div>
            <Button
              onClick={handleCopyCode}
              variant="outline"
              aria-label={t("share.yourCode")}
              className="px-4 py-3 h-full rounded-xl border-2 transition-all hover:brightness-110"
              style={
                copied
                  ? { borderColor: 'rgba(110,231,183,0.8)', color: '#8ff0bd', background: 'rgba(16,64,48,0.5)' }
                  : { borderColor: 'rgba(245,208,111,0.55)', color: '#f7e2a0', background: 'rgba(245,208,111,0.08)' }
              }
            >
              {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
            </Button>
          </div>

          <button
            onClick={handleCopyLink}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl lg-glass-soft hover:brightness-125 transition-all text-sm"
            style={{ color: '#c7b6e6' }}
          >
            <span className="truncate">{isHydrated ? shareUrl || buildInviteShareUrl(referralCode) : ""}</span>
            {linkCopied ? (
              <Check className="h-4 w-4 shrink-0 ml-2" style={{ color: '#8ff0bd' }} />
            ) : (
              <Copy className="h-4 w-4 shrink-0 ml-2" style={{ color: '#f7e2a0' }} />
            )}
          </button>

          <p className="text-xs text-center" style={{ color: '#a997cc' }}>
            {t("share.footerCopy").replace("{referrer}", String(REFERRER_REWARD))}
          </p>
        </div>

        <div className="lg-glass p-6">
          <h3 className="font-bold mb-4" style={{ color: '#f7e2a0' }}>{t("share.shareVia")}</h3>
          <div className="grid grid-cols-3 gap-3">
            {socialPlatforms.map((platform) => (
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
                className={`${platform.color} ${platform.textColor} rounded-xl p-4 flex flex-col items-center gap-2 transition-all transform hover:scale-105 shadow-md`}
              >
                <span className="text-2xl">{platform.fallbackIcon}</span>
                <span className="text-xs font-medium">{platform.name}</span>
              </button>
            ))}
          </div>
          {kakaoCopied && (
            <p className="mt-3 text-sm text-center font-medium break-words" style={{ color: '#8ff0bd' }}>
              {t("share.kakaoLinkCopied")}
            </p>
          )}
        </div>

        <div className="lg-glass p-6 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Ticket className="h-5 w-5" style={{ color: '#f5d06f', filter: 'drop-shadow(0 0 6px rgba(251,191,36,0.7))' }} />
            <h3 className="font-bold" style={{ color: '#f7e2a0' }}>{t("share.enterReferralCodeTitle")}</h3>
          </div>
          <p className="text-xs" style={{ color: '#c7b6e6' }}>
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
                          background: 'linear-gradient(135deg, rgba(60,33,114,0.72) 0%, rgba(30,14,62,0.82) 100%)',
                          boxShadow: 'inset 0 1px 0 rgba(255,236,180,0.1)',
                        }
                  }
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold" style={{ color: '#f7f0ff' }}>{item.label}</span>
                    <span className="font-bold" style={{ color: isCompleted ? '#8ff0bd' : '#f7e2a0' }}>
                      {isCompleted ? t("share.completed") : item.reward}
                    </span>
                  </div>
                  {!isCompleted && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs mb-1" style={{ color: '#a997cc' }}>
                        <span>
                          {t("share.progressRatio")
                            .replace("{current}", String(currentReferrals))
                            .replace("{required}", String(item.required))}
                        </span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                      <div
                        className="h-1.5 rounded-full overflow-hidden"
                        style={{ background: 'rgba(10,4,26,0.72)', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${progress}%`,
                            background: 'linear-gradient(90deg, #b98cff 0%, #f5d06f 100%)',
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
              <div className="text-sm" style={{ color: '#c7b6e6' }}>{t("share.totalInvited")}</div>
            </div>
            <div
              className="w-px h-12"
              style={{ background: 'linear-gradient(180deg, transparent, rgba(245,208,111,0.55), transparent)' }}
            />
            <div className="text-center">
              <div className="text-3xl font-black tabular-nums" style={{ color: '#f9dc8a', textShadow: '0 0 14px rgba(251,191,36,0.4)' }}>{earnedPoints}</div>
              <div className="text-sm" style={{ color: '#c7b6e6' }}>{t("share.totalEarned")}</div>
            </div>
            <div
              className="w-px h-12"
              style={{ background: 'linear-gradient(180deg, transparent, rgba(245,208,111,0.55), transparent)' }}
            />
            <div className="text-center">
              <div className="text-3xl font-black tabular-nums" style={{ color: '#8ff0bd', textShadow: '0 0 14px rgba(110,231,183,0.35)' }}>{nextRewardRemaining}</div>
              <div className="text-sm" style={{ color: '#c7b6e6' }}>{t("share.nextReward")}</div>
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
