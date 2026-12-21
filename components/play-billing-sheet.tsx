'use client'

import { useEffect, useState } from 'react'
import { X, CreditCard, CheckCircle2, AlertTriangle, Loader2, Play } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { useBackLayer } from '@/lib/back-nav'
import { useUser } from '@/lib/user-context'
import {
  finishPlayTransaction,
  formatPlayPrice,
  isPlayBillingAvailable,
  purchasePlayBillingProduct,
  verifyPlayPurchaseOnServer,
  type PlayBillingProduct,
} from '@/lib/play-billing'

type SheetState = 'idle' | 'purchasing' | 'verifying' | 'done' | 'pending' | 'failed' | 'cancelled'

/**
 * Google Play 인앱 결제 확인 시트 (Play 스토어 빌드).
 *
 * 흐름: 결제창(Android) → 서버 영수증 확인 → 지급(부모 화면이 서버 상태를 다시 읽음).
 * 웹 미리보기처럼 브리지가 없으면 결제 버튼을 열지 않고, "Google Play 앱에서 열린다"고 알린다.
 * 웹에서 만든 가짜 성공 상태는 없다.
 */
export function PlayBillingSheet({
  isOpen,
  onClose,
  product,
  priceLabel,
  name,
  periodLabel,
  onCompleted,
}: {
  isOpen: boolean
  onClose: () => void
  product: PlayBillingProduct
  priceLabel?: string | null
  name: string
  periodLabel?: string
  onCompleted?: () => void | Promise<void>
}) {
  const { t, language } = useLanguage()
  const { user } = useUser()
  const [state, setState] = useState<SheetState>('idle')
  const [message, setMessage] = useState<string | null>(null)
  const available = typeof window !== 'undefined' && isPlayBillingAvailable()
  const price = formatPlayPrice(product, language, priceLabel)

  useEffect(() => {
    if (!isOpen) {
      setState('idle')
      setMessage(null)
    }
  }, [isOpen])

  // 폰 뒤로가기 → 결제 확인 시트를 닫는다.
  useBackLayer(isOpen, onClose)

  if (!isOpen) return null

  const handlePurchase = async () => {
    if (!available || state === 'purchasing' || state === 'verifying') return
    setState('purchasing')
    setMessage(null)

    const result = await purchasePlayBillingProduct(product.productId)

    if (result.status === 'cancelled') {
      setState('cancelled')
      return
    }
    if (result.status === 'unavailable') {
      setState('failed')
      setMessage(t('playstore.billingUnavailableBody'))
      return
    }
    if (result.status === 'pending') {
      setState('pending')
      return
    }
    if (result.status !== 'purchased' || !result.purchaseToken) {
      setState('failed')
      setMessage(result.message ?? null)
      return
    }

    setState('verifying')
    const verified = await verifyPlayPurchaseOnServer({
      productId: product.productId,
      purchaseToken: result.purchaseToken,
      nickname: user?.nickname?.trim() ?? '',
    })

    if (verified.ok) {
      await finishPlayTransaction(product.productId, result.purchaseToken)
      await onCompleted?.()
      setState('done')
      return
    }

    // 서버 확인이 아직 설정되지 않은 단계: 지급하지 않고 사실대로 알린다.
    if (verified.code === 'NOT_CONFIGURED') {
      setState('pending')
      setMessage(t('playstore.purchasePending'))
      return
    }
    setState('failed')
    setMessage(verified.message ?? null)
  }

  const statusBox = () => {
    if (state === 'done') {
      return (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-300/50 bg-emerald-400/10 px-3 py-2.5">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          <p className="text-[12.5px] leading-relaxed text-emerald-100">
            {t('playstore.purchaseSuccess')}
          </p>
        </div>
      )
    }
    if (state === 'pending') {
      return (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300/50 bg-amber-300/10 px-3 py-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p className="text-[12px] leading-relaxed text-amber-100">
            {message || t('playstore.purchasePending')}
          </p>
        </div>
      )
    }
    if (state === 'cancelled') {
      return (
        <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5">
          <p className="text-[12px] leading-relaxed text-white/75">
            {t('playstore.purchaseCancelled')}
          </p>
        </div>
      )
    }
    if (state === 'failed') {
      return (
        <div className="flex items-start gap-2 rounded-xl border border-rose-300/50 bg-rose-400/10 px-3 py-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
          <div>
            <p className="text-[12px] leading-relaxed text-rose-100">
              {t('playstore.purchaseFailed')}
            </p>
            {message && (
              <p className="mt-1 break-words font-mono text-[10px] leading-relaxed text-rose-200/70">
                {message}
              </p>
            )}
          </div>
        </div>
      )
    }
    return null
  }

  const busy = state === 'purchasing' || state === 'verifying'

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-3 sm:items-center">
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl"
        style={{
          background: 'linear-gradient(160deg, rgba(16,26,79,0.98) 0%, rgba(6,10,30,0.99) 100%)',
          border: '1px solid rgba(212,175,55,0.55)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h3 className="flex items-center gap-2 text-[15px] font-bold" style={{ color: '#f7e7a8' }}>
            <CreditCard className="h-4 w-4" />
            {t('playstore.billingTitle')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 transition-colors hover:bg-white/10"
            aria-label={t('common.close')}
          >
            <X className="h-5 w-5 text-white/70" />
          </button>
        </div>

        <div className="space-y-3 px-4 py-4">
          <div className="rounded-xl border border-white/12 bg-white/5 px-3 py-3">
            <p className="text-[13.5px] font-bold text-white">{name}</p>
            {periodLabel && (
              <p className="mt-0.5 text-[11px] text-white/60">{periodLabel}</p>
            )}
            <p className="mt-2 text-[20px] font-black" style={{ color: '#ffe9a8' }}>
              {price}
            </p>
          </div>

          <p className="text-[11.5px] leading-relaxed text-white/70">
            {product.kind === 'inapp'
              ? t('playstore.billingBodyOneTime')
              : t('playstore.billingBody')}
          </p>

          {!available && (
            <div className="rounded-xl border border-amber-300/45 bg-amber-300/10 px-3 py-2.5">
              <p className="text-[12px] font-bold text-amber-200">
                {t('playstore.billingUnavailableTitle')}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-amber-100/85">
                {t('playstore.billingUnavailableBody')}
              </p>
            </div>
          )}

          {statusBox()}

          <button
            type="button"
            onClick={() => void handlePurchase()}
            disabled={!available || busy || state === 'done'}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-[14px] font-black text-[#2a1d04] transition-all hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              background: 'linear-gradient(180deg, #fbe7a1 0%, #f4cf6a 38%, #d9a93c 72%, #b8862a 100%)',
              boxShadow: '0 10px 26px rgba(212,175,55,0.32), inset 0 1px 0 rgba(255,255,255,0.6)',
            }}
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {state === 'purchasing' ? t('payment.processing') : (t('playstore.loadingProducts'))}
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                {product.kind === 'subs' ? t('playstore.subscribeCta') : t('playstore.buyCta')}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-[12.5px] font-semibold text-white/80 transition-colors hover:bg-white/10"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  )
}
