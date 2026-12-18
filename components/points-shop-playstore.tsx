'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Coins, Gift, History, Play, Sparkles, CheckCircle2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CosmicBackground } from '@/components/cosmic-background'
import { BackButton } from '@/components/back-button'
import { AdSlot } from '@/components/ad-slot'
import { PlayBillingSheet } from '@/components/play-billing-sheet'
import { usePoints } from '@/lib/points-context'
import { useLanguage } from '@/lib/language-context'
import { usePremium } from '@/lib/use-premium'
import { useUser } from '@/lib/user-context'
import {
  PLAY_POINTS_PRODUCTS,
  formatPlayPrice,
  loadPlayBillingPrices,
  totalPointsOfPlayProduct,
  type PlayBillingProduct,
} from '@/lib/play-billing'
import { isAdMobAvailable, showAdMobRewarded } from '@/lib/admob'
import {
  fetchRecentPointTransactions,
  invalidatePointsTotalCache,
  type PointLedgerEntry,
} from '@/lib/supabase-points'

const AD_REWARD_POINTS = 20
/** 브라우저 미리보기에서 보상형 광고를 대신하는 카운트다운(초). */
const AD_PREVIEW_SECONDS = 5

function formatEntryAmount(entry: PointLedgerEntry): string {
  const sign = entry.amount >= 0 ? '+' : '−'
  return `${sign}${Math.abs(entry.amount)}P`
}

/**
 * Play 스토어 빌드의 포인트 화면.
 *
 * - Pi 패키지(1·5·10·20 Pi)와 직접 입력은 없다. Google Play 소모품 상품으로 충전한다.
 * - 광고(AdMob 보상형)로도 포인트를 모을 수 있다 — 브리지가 없으면 미리보기 모달.
 * - 구매 내역은 기존 포인트 원장(supabase-points)을 그대로 읽는다.
 */
export function PointsShopPlaystore() {
  const { points, addPoints, refreshPoints, isUnlimitedPoints } = usePoints()
  const { t, language } = useLanguage()
  const { premium } = usePremium()
  const { user } = useUser()
  const hideAds = premium.benefits.hideAds

  const nickname = user?.nickname?.trim() ?? ''
  const [prices, setPrices] = useState<Map<string, string>>(new Map())
  const [selectedId, setSelectedId] = useState<string>(PLAY_POINTS_PRODUCTS[0].productId)
  const [sheetProduct, setSheetProduct] = useState<PlayBillingProduct | null>(null)
  const [history, setHistory] = useState<PointLedgerEntry[]>([])

  /** 광고 보상 상태 */
  const [adState, setAdState] = useState<'idle' | 'preview' | 'watching' | 'done' | 'failed'>('idle')
  const [adProgress, setAdProgress] = useState(0)

  const selectedProduct = useMemo(
    () => PLAY_POINTS_PRODUCTS.find((p) => p.productId === selectedId) ?? PLAY_POINTS_PRODUCTS[0],
    [selectedId]
  )

  useEffect(() => {
    let cancelled = false
    void loadPlayBillingPrices().then((map) => {
      if (!cancelled) setPrices(map)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const loadHistory = useCallback(async () => {
    if (!nickname) {
      setHistory([])
      return
    }
    setHistory(await fetchRecentPointTransactions(nickname, 8))
  }, [nickname])

  useEffect(() => {
    void loadHistory()
  }, [loadHistory])

  const grantAdReward = useCallback(() => {
    addPoints(AD_REWARD_POINTS, {
      point_type: 'ad_shop',
      description: `Rewarded ad (+${AD_REWARD_POINTS}P)`,
    })
    setAdState('done')
    void loadHistory()
  }, [addPoints, loadHistory])

  const startAd = async () => {
    setAdState('preview')
    setAdProgress(0)

    if (isAdMobAvailable()) {
      const result = await showAdMobRewarded('points_shop')
      if (result.status === 'rewarded') {
        grantAdReward()
      } else {
        setAdState(result.status === 'dismissed' ? 'idle' : 'failed')
      }
      return
    }

    // 브리지가 없는 미리보기: 카운트다운 뒤 보상 (실제 앱에서는 AdMob 보상형 광고가 열린다).
    setAdState('watching')
    const totalMs = AD_PREVIEW_SECONDS * 1000
    const started = Date.now()
    const timer = window.setInterval(() => {
      const ratio = Math.min(1, (Date.now() - started) / totalMs)
      setAdProgress(Math.round(ratio * 100))
      if (ratio >= 1) {
        window.clearInterval(timer)
        grantAdReward()
      }
    }, 100)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#04081e] pb-16 text-white">
      <CosmicBackground />

      <div className="relative z-10">
        <div
          className="sticky top-0 z-20"
          style={{
            background: 'linear-gradient(180deg, rgba(5,9,28,0.94) 0%, rgba(5,9,28,0.72) 100%)',
            backdropFilter: 'blur(16px) saturate(125%)',
            borderBottom: '1px solid rgba(212,175,55,0.38)',
            boxShadow: '0 6px 20px rgba(2,6,24,0.45)',
          }}
        >
          <div className="mx-auto flex h-14 max-w-lg items-center gap-3 px-4">
            <BackButton label={t('button.back')} />
            <h1 className="lux-gold-text text-lg font-extrabold leading-tight">
              {t('pointsShop.title')}
            </h1>
            <span
              className="ml-auto rounded-full px-2.5 py-1 text-[10.5px] font-bold"
              style={{
                background: 'rgba(251,191,36,0.14)',
                border: '1px solid rgba(251,191,36,0.45)',
                color: '#f7e7a8',
              }}
            >
              {t('playstore.badge')}
            </span>
          </div>
        </div>

        <div className="mx-auto max-w-lg space-y-5 px-4 py-5">
          {/* 보유 포인트 */}
          <div
            className="relative overflow-hidden rounded-[22px] px-5 py-4"
            style={{
              background:
                'linear-gradient(150deg, rgba(27,42,107,0.60) 0%, rgba(11,18,68,0.88) 52%, rgba(4,8,30,0.95) 100%)',
              border: '1.5px solid rgba(212,175,55,0.55)',
              boxShadow: '0 16px 40px rgba(2,6,24,0.55), inset 0 1px 0 rgba(255,255,255,0.14)',
            }}
          >
            <div className="relative flex items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold tracking-wide" style={{ color: 'rgba(247,231,168,0.85)' }}>
                  {t('pointsShop.balance')}
                </p>
                <p className="lux-gold-text mt-1 text-[30px] font-black leading-none">
                  {isUnlimitedPoints ? '∞' : `${points.toLocaleString()}P`}
                </p>
                {nickname && (
                  <p className="mt-1.5 text-[11px] font-semibold" style={{ color: 'rgba(247,231,168,0.62)' }}>
                    {`@${nickname}`}
                  </p>
                )}
              </div>
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full"
                style={{
                  background: 'linear-gradient(160deg, rgba(251,191,36,0.28) 0%, rgba(160,110,20,0.22) 100%)',
                  border: '1px solid rgba(251,191,36,0.6)',
                  boxShadow: '0 0 18px rgba(251,191,36,0.35)',
                }}
              >
                <Coins className="h-6 w-6" style={{ color: '#f7e7a8' }} />
              </div>
            </div>
          </div>

          {/* Google Play 포인트 상품 */}
          <div className="space-y-3">
            <div className="flex items-end justify-between gap-2">
              <h2 className="flex min-w-0 items-center gap-2 text-[15px] font-bold" style={{ color: '#f7e7a8' }}>
                <Sparkles className="h-4 w-4 shrink-0" />
                <span className="truncate">{t('playstore.pointsPacks')}</span>
              </h2>
              <span className="shrink-0 text-[10.5px]" style={{ color: 'rgba(255,255,255,0.6)' }}>
                {t('playstore.badge')}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {PLAY_POINTS_PRODUCTS.map((product) => {
                const active = selectedId === product.productId
                const total = totalPointsOfPlayProduct(product)
                return (
                  <button
                    key={product.productId}
                    type="button"
                    onClick={() => setSelectedId(product.productId)}
                    className="relative overflow-hidden rounded-2xl px-4 py-4 text-left transition-all active:scale-[0.99]"
                    style={{
                      background: active
                        ? 'linear-gradient(160deg, rgba(251,191,36,0.20) 0%, rgba(11,18,68,0.92) 70%)'
                        : 'rgba(15,23,52,0.66)',
                      border: active
                        ? '1.5px solid rgba(251,191,36,0.9)'
                        : '1px solid rgba(212,175,55,0.32)',
                      boxShadow: active
                        ? '0 0 22px rgba(251,191,36,0.28), inset 0 1px 0 rgba(255,255,255,0.14)'
                        : 'inset 0 1px 0 rgba(255,255,255,0.08)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[20px] font-black" style={{ color: active ? '#fff8dc' : '#f6f1e3' }}>
                        {total.toLocaleString()}P
                      </span>
                      {active && <CheckCircle2 className="h-4 w-4" style={{ color: '#f7e7a8' }} />}
                    </div>
                    {product.bonusPoints ? (
                      <p className="mt-0.5 text-[11px] font-semibold" style={{ color: '#9ef0c0' }}>
                        {t('playstore.pointsBonus').replace('{n}', String(product.bonusPoints))}
                      </p>
                    ) : (
                      <p className="mt-0.5 text-[11px]" style={{ color: 'rgba(255,255,255,0.45)' }}>
                        &nbsp;
                      </p>
                    )}
                    <p className="mt-1 text-[13px] font-semibold" style={{ color: 'rgba(247,231,168,0.92)' }}>
                      {formatPlayPrice(product, language, prices.get(product.productId))}
                    </p>
                  </button>
                )
              })}
            </div>

            <div
              className="rounded-[22px] px-5 py-4"
              style={{
                background: 'linear-gradient(160deg, rgba(16,26,79,0.62) 0%, rgba(6,10,30,0.9) 100%)',
                border: '1px solid rgba(212,175,55,0.42)',
                boxShadow: '0 12px 32px rgba(2,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
              }}
            >
              <div className="flex items-center justify-between text-[13px]">
                <span style={{ color: 'rgba(255,255,255,0.72)' }}>{t('pointsShop.youGet')}</span>
                <span className="font-bold" style={{ color: '#f7e7a8' }}>
                  {`${totalPointsOfPlayProduct(selectedProduct).toLocaleString()}P`}
                </span>
              </div>
              <div className="lux-gold-line my-3 h-px w-full" />
              <div className="flex items-center justify-between">
                <span className="text-[13px]" style={{ color: 'rgba(255,255,255,0.72)' }}>
                  {t('pointsShop.payAmount')}
                </span>
                <span className="lux-gold-text text-[22px] font-black">
                  {formatPlayPrice(selectedProduct, language, prices.get(selectedProduct.productId))}
                </span>
              </div>

              <Button
                type="button"
                onClick={() => setSheetProduct(selectedProduct)}
                className="mt-4 w-full rounded-xl border-0 py-3 text-[15px] font-black text-[#2a1d04] transition-all hover:brightness-110 active:scale-[0.99]"
                style={{
                  background: 'linear-gradient(180deg, #fbe7a1 0%, #f4cf6a 38%, #d9a93c 72%, #b8862a 100%)',
                  boxShadow: '0 10px 26px rgba(212,175,55,0.35), inset 0 1px 0 rgba(255,255,255,0.6)',
                }}
              >
                {t('playstore.buyCta')}
              </Button>

              <p className="mt-3 text-[11px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.58)' }}>
                {t('playstore.pointsShopNote')}
              </p>
            </div>
          </div>

          {/* 광고 보상 */}
          {!hideAds && (
            <div className="space-y-3">
              <h2 className="flex items-center gap-2 text-[15px] font-bold" style={{ color: '#f7e7a8' }}>
                <Play className="h-4 w-4" />
                {t('playstore.adsRewards')}
              </h2>
              <div
                className="rounded-2xl px-4 py-4"
                style={{
                  background: 'rgba(15,23,52,0.66)',
                  border: '1px solid rgba(212,175,55,0.32)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
                }}
              >
                <div className="flex items-center gap-3">
                  <Gift className="h-5 w-5" style={{ color: '#f7e7a8' }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-semibold text-white/90">
                      {t('playstore.adsNote')}
                    </p>
                    <p className="mt-0.5 text-[11px]" style={{ color: 'rgba(255,255,255,0.55)' }}>
                      {t('playstore.adPreviewNote')}
                    </p>
                  </div>
                  <span className="text-[13px] font-bold" style={{ color: '#f7e7a8' }}>
                    {`+${AD_REWARD_POINTS}P`}
                  </span>
                </div>

                <Button
                  type="button"
                  onClick={() => void startAd()}
                  disabled={adState === 'watching' || adState === 'preview'}
                  className="mt-3 w-full rounded-xl border border-white/15 bg-white/8 py-2.5 text-[13px] font-bold text-white/90 hover:bg-white/12 disabled:opacity-60"
                >
                  {adState === 'watching' || adState === 'preview' ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {`${adProgress}%`}
                    </span>
                  ) : (
                    t('playstore.adsRewards')
                  )}
                </Button>

                {adState === 'done' && (
                  <p className="mt-2 flex items-center gap-1.5 text-[12px]" style={{ color: '#9ef0c0' }}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {`+${AD_REWARD_POINTS}P`}
                  </p>
                )}
                {adState === 'failed' && (
                  <p className="mt-2 text-[12px]" style={{ color: '#f0a7a7' }}>
                    {t('playstore.purchaseFailed')}
                  </p>
                )}
              </div>
            </div>
          )}

          <AdSlot placement="points_shop" />

          {/* 구매 내역 */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-[15px] font-bold" style={{ color: '#f7e7a8' }}>
              <History className="h-4 w-4" />
              {t('pointsShop.history')}
            </h2>
            <div className="space-y-2">
              {history.length > 0 ? (
                history.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3"
                    style={{
                      background: 'rgba(13,20,48,0.55)',
                      border: '1px solid rgba(212,175,55,0.22)',
                    }}
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <p className="truncate text-[12.5px] font-medium text-white/90">
                        {entry.description || entry.point_type}
                      </p>
                      <p className="mt-0.5 text-[11px]" style={{ color: 'rgba(255,255,255,0.5)' }}>
                        {entry.created_at
                          ? new Date(entry.created_at).toLocaleDateString(language)
                          : ''}
                      </p>
                    </div>
                    <p
                      className="text-[13px] font-bold"
                      style={{ color: entry.amount >= 0 ? '#f7e7a8' : '#f0a7a7' }}
                    >
                      {formatEntryAmount(entry)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-[12.5px]" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  {t('pointsShop.noHistory')}
                </p>
              )}
            </div>
          </div>

          <div className="pt-1 text-center">
            <Link href="/premium" className="text-[12px] underline decoration-white/30 underline-offset-4 text-white/60">
              {t('premium.titlePage')}
            </Link>
          </div>
        </div>
      </div>

      {sheetProduct && (
        <PlayBillingSheet
          isOpen
          onClose={() => setSheetProduct(null)}
          product={sheetProduct}
          priceLabel={prices.get(sheetProduct.productId)}
          name={`${totalPointsOfPlayProduct(sheetProduct).toLocaleString()}P`}
          onCompleted={async () => {
            // 서버(verify)가 원장에 적립한 뒤라 클라이언트 합계 캐시를 비우고 다시 읽는다.
            if (nickname) invalidatePointsTotalCache(nickname)
            await refreshPoints()
            await loadHistory()
          }}
        />
      )}
    </div>
  )
}
