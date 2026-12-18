'use client'

/**
 * AdMob 보상형 광고 훅 (Play 스토어 빌드 전용) — `lib/admob.ts` 위에 얹는 공용 래퍼.
 *
 * - Android 껍데기의 `window.AdMobBridge.showRewarded` 가 있으면 그걸 호출한다.
 *   `status === 'rewarded'` 인 경우에만 보상을 지급한다.
 * - 브리지가 없는 일반 브라우저(미리보기)에서는 5초 카운트다운 뒤 `rewarded` 로 끝난다
 *   (`lib/admob.ts` 머리말의 약속 — 웹 검수용). 화면은 `AdPreviewOverlay` 로 진행률을 보여 준다.
 * - 한 번에 하나만 띄운다(busy). 결과는 절대 throw 하지 않는다.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  isAdMobAvailable,
  showAdMobRewarded,
  type AdPlacement,
  type RewardedAdStatus,
} from '@/lib/admob'

/** 브라우저 미리보기에서 보상형 광고를 대신하는 카운트다운(초). */
export const AD_REWARD_PREVIEW_SECONDS = 5

export function useAdMobRewarded(
  placement: AdPlacement,
  previewSeconds: number = AD_REWARD_PREVIEW_SECONDS
) {
  const [busy, setBusy] = useState(false)
  const [previewProgress, setPreviewProgress] = useState<number | null>(null)
  const busyRef = useRef(false)
  const timersRef = useRef<number[]>([])

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current) window.clearInterval(timer)
      timersRef.current = []
    }
  }, [])

  const watch = useCallback(async (): Promise<RewardedAdStatus> => {
    if (busyRef.current) return 'dismissed'
    busyRef.current = true
    setBusy(true)
    try {
      if (isAdMobAvailable()) {
        const result = await showAdMobRewarded(placement)
        return result.status
      }

      // 브리지가 없는 미리보기(웹 검수용): 카운트다운 뒤 보상 완료로 처리한다.
      setPreviewProgress(0)
      await new Promise<void>((resolve) => {
        const totalMs = Math.max(1, previewSeconds) * 1000
        const startedAt = Date.now()
        const timer = window.setInterval(() => {
          const ratio = Math.min(1, (Date.now() - startedAt) / totalMs)
          setPreviewProgress(Math.round(ratio * 100))
          if (ratio >= 1) {
            window.clearInterval(timer)
            timersRef.current = timersRef.current.filter((t) => t !== timer)
            resolve()
          }
        }, 100)
        timersRef.current.push(timer)
      })
      return 'rewarded'
    } catch {
      return 'failed'
    } finally {
      setPreviewProgress(null)
      busyRef.current = false
      setBusy(false)
    }
  }, [placement, previewSeconds])

  return { watch, busy, previewProgress }
}
