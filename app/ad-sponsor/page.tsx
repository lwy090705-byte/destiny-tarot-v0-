"use client"
// Fresh rebuild: 20260403-v13

export const dynamic = 'force-dynamic'

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft, Megaphone, ChevronRight, ChevronLeft, Info, PlusCircle, ExternalLink, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/language-context"

interface Ad {
  id: string
  title: string
  imageUrl: string
  linkUrl: string
  expiresAt: string
  active: boolean
}

const ADS_PER_PAGE = 10
const MAX_PAGES = 2

function AdCard({
  ad,
  index,
  t,
  dateLocale,
}: {
  ad: Ad | null
  index: number
  t: (key: string) => string
  dateLocale: string
}) {
  if (!ad || !ad.active) {
    return (
      <div
        className="flex h-24 items-center justify-center rounded-xl text-sm text-[#98a0cb]"
        style={{
          background: 'rgba(8,12,42,0.55)',
          border: '1.5px dashed rgba(232,199,115,0.34)',
        }}
      >
        {t('adSponsor.adSlotPlaceholder').replace('{n}', String(index + 1))}
      </div>
    )
  }
  return (
    <a
      href={ad.linkUrl || "#"}
      target="_blank"
      rel="noopener noreferrer"
      className="lg-glass flex h-24 items-center gap-3 overflow-hidden rounded-xl transition-all hover:brightness-110"
    >
      {ad.imageUrl ? (
        <img
          src={ad.imageUrl}
          alt={ad.title}
          className="w-24 h-24 object-cover flex-shrink-0"
        />
      ) : (
        <div
          className="flex h-24 w-24 flex-shrink-0 items-center justify-center"
          style={{ background: 'linear-gradient(135deg, rgba(60,48,120,0.6) 0%, rgba(24,30,80,0.8) 100%)' }}
        >
          <Megaphone className="h-8 w-8 text-[#f6d879]" />
        </div>
      )}
      <div className="flex-1 min-w-0 pr-3">
        <p className="font-semibold text-[#f3f5ff] text-sm truncate">{ad.title}</p>
        {ad.linkUrl && (
          <p className="text-xs text-[#98a0cb] flex items-center gap-1 mt-1">
            <ExternalLink className="h-3 w-3" />
            <span className="truncate">{ad.linkUrl}</span>
          </p>
        )}
        <p className="text-xs text-[#f3d98b] mt-1">
          {t('adSponsor.expiresUntil').replace(
            '{date}',
            new Date(ad.expiresAt).toLocaleDateString(dateLocale)
          )}
        </p>
      </div>
    </a>
  )
}

export default function AdSponsorPage() {
  const { t, language } = useLanguage()
  const pathname = usePathname()
  const [currentPage, setCurrentPage] = useState(1)
  const [ads, setAds] = useState<Ad[]>([])
  const [showGuide, setShowGuide] = useState(false)

  useEffect(() => {
    console.log("[v0] Ad-sponsor: Language changed to:", language)
  }, [language])

  useEffect(() => {
    console.log("[v0] Ad-sponsor: Route changed to:", pathname)
  }, [pathname])

  useEffect(() => {
    const stored = localStorage.getItem("adSponsorList")
    if (stored) {
      const parsed: Ad[] = JSON.parse(stored)
      const now = new Date()
      const updated = parsed.map(ad => ({
        ...ad,
        active: ad.active && new Date(ad.expiresAt) > now,
      }))
      setAds(updated)
      localStorage.setItem("adSponsorList", JSON.stringify(updated))
    }
  }, [])

  const dateLocale =
    language === 'ko' ? 'ko-KR' : language === 'ja' ? 'ja-JP' : language === 'zh' ? 'zh-CN' : language

  const startIdx = (currentPage - 1) * ADS_PER_PAGE
  const activeAds = ads.filter(a => a.active)
  const pageAds = Array.from({ length: ADS_PER_PAGE }, (_, i) => {
    return activeAds[startIdx + i] || null
  })

  return (
    <div className="lg-page min-h-screen pb-24">
      <header className="lg-header sticky top-0 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-[#f6d879] hover:text-white transition" aria-label="back">
              <ArrowLeft className="h-6 w-6" />
            </Link>
            <h1 className="text-xl font-extrabold lg-gold-text">{t('adSponsor.title')}</h1>
          </div>
          <Link
            href="/partner"
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#f7e7a8] transition"
            style={{
              background: 'rgba(246,216,121,0.14)',
              border: '1px solid rgba(240,210,130,0.5)',
            }}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {t('adSponsor.partnership')}
          </Link>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-5 space-y-4">
        <button
          onClick={() => setShowGuide(true)}
          className="lg-glass-soft flex w-full items-center justify-between rounded-xl px-4 py-3 text-white transition hover:brightness-110"
        >
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-[#f6d879]" />
            <span className="font-semibold text-[#f3f5ff]">{t('adSponsor.howToUse')}</span>
          </div>
          <ChevronRight className="h-5 w-5 text-[#f3d98b]" />
        </button>

        <Link href="/ad-sponsor/register">
          <Button className="lg-btn-gold w-full py-3 rounded-xl font-black flex items-center justify-center gap-2">
            <PlusCircle className="h-5 w-5" />
            {t('adSponsor.register')}
          </Button>
        </Link>

        <div className="flex items-center justify-between">
          <span className="text-[#c6cdf0] text-sm font-semibold">
            {t('adSponsor.list')} — {currentPage} / {MAX_PAGES} {t('adSponsor.page')}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="lg-glass-soft flex h-8 w-8 items-center justify-center rounded-full text-[#f7e7a8] disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(MAX_PAGES, p + 1))}
              disabled={currentPage === MAX_PAGES}
              className="lg-glass-soft flex h-8 w-8 items-center justify-center rounded-full text-[#f7e7a8] disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {pageAds.map((ad, i) => (
            <AdCard key={startIdx + i} ad={ad} index={startIdx + i} t={t} dateLocale={dateLocale} />
          ))}
        </div>

        <div className="flex justify-center gap-3 pt-2">
          {Array.from({ length: MAX_PAGES }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => setCurrentPage(p)}
              className={`w-9 h-9 rounded-full font-bold text-sm transition ${
                currentPage === p
                  ? 'lg-btn-gold'
                  : 'lg-glass-soft text-[#f7e7a8]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </main>

      {showGuide && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#020514]/80 p-4 backdrop-blur-sm">
          <div className="lg-modal-card relative w-full max-w-sm rounded-3xl p-6">
            <button
              onClick={() => setShowGuide(false)}
              className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full"
              style={{
                background: 'rgba(10,14,44,0.82)',
                border: '1px solid rgba(212,175,55,0.55)',
                color: '#f7e7a8',
              }}
              aria-label={t('common.close')}
            >
              <X className="h-4 w-4" strokeWidth={2.4} />
            </button>
            <div className="mb-4 flex items-center gap-2 pr-10">
              <Info className="h-6 w-6 text-[#f6d879]" />
              <h3 className="text-lg font-extrabold text-[#f7e7a8]">{t('adSponsor.guide')}</h3>
            </div>
            <p className="text-[#dbe1f7] text-sm leading-relaxed whitespace-pre-line">
              {t('adSponsor.guideBody')}
            </p>
            <Button
              onClick={() => setShowGuide(false)}
              className="lg-btn-gold w-full mt-5 py-3 rounded-xl font-black"
            >
              {t('common.confirm')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
