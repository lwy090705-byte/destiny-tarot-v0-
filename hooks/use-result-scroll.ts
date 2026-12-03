"use client"

import { useCallback, useEffect, useRef, useState } from "react"

type ScrollBlock = "start" | "center" | "end" | "nearest"

interface ResultScrollOptions {
  /**
   * scrollIntoView의 block 옵션. 기본값은 "start"(대상 상단을 화면 위쪽에 붙임).
   * - "nearest": 대상이 이미 화면에 보이면 움직이지 않고, 가려진 만큼만 이동한다.
   * - "center": 대상을 화면 세로 중앙에 맞춘다. 하단 고정 바에 가리지 않게 할 때 사용하며,
   *   scroll-mb-* 여백을 주면 그만큼 대상이 중앙보다 위에 놓인다.
   */
  block?: ScrollBlock
}

/** 목표 위치에서 이만큼(px) 벗어나면 스크롤이 어긋난 것으로 본다. */
const ALIGN_TOLERANCE = 24
/** 대상이 아직 마운트되지 않았을 때 다시 확인할 최대 프레임 수(약 0.5초). */
const MAX_MOUNT_RETRY_FRAMES = 30
/** smooth 스크롤이 끝난 뒤 실제 위치를 확인하는 시점(ms). */
const SETTLE_CHECK_DELAY = 500

function scrollMargin(target: HTMLElement, side: "top" | "bottom"): number {
  const value = getComputedStyle(target)[
    side === "top" ? "scrollMarginTop" : "scrollMarginBottom"
  ]
  const parsed = Number.parseFloat(value)
  return Number.isFinite(parsed) ? parsed : 0
}

/**
 * 스크롤이 끝난 뒤 실제 위치가 목표 위치에 닿았는지 확인한다.
 * 모바일에서 긴 카드 목록이 짧은 결과 화면으로 바뀌며 페이지 높이가 줄거나,
 * 이미지가 늦게 자리 잡아 smooth 스크롤이 어긋나는 경우를 잡아내기 위한 것.
 */
function isMisaligned(target: HTMLElement, block: ScrollBlock): boolean {
  const rect = target.getBoundingClientRect()
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight
  if (viewportHeight <= 0) return false

  switch (block) {
    case "start":
      return Math.abs(rect.top - scrollMargin(target, "top")) > ALIGN_TOLERANCE
    case "end":
      return (
        Math.abs(rect.bottom - (viewportHeight - scrollMargin(target, "bottom"))) >
        ALIGN_TOLERANCE
      )
    case "center": {
      // scrollIntoView는 scroll-margin을 포함한 snap 영역을 기준으로 중앙을 맞춘다.
      // 따라서 재보정 여부도 상/하단 여백을 반영한 snap 영역 중앙으로 판단한다.
      const snapTop = rect.top - scrollMargin(target, "top")
      const snapBottom = rect.bottom + scrollMargin(target, "bottom")
      return Math.abs((snapTop + snapBottom) / 2 - viewportHeight / 2) > ALIGN_TOLERANCE
    }
    case "nearest": {
      // 화면 밖으로 잘린 경우에만 어긋난 것으로 본다(이미 보이면 그대로 둔다).
      const topCut = rect.top < scrollMargin(target, "top") - ALIGN_TOLERANCE
      const bottomCut =
        rect.bottom > viewportHeight - scrollMargin(target, "bottom") + ALIGN_TOLERANCE
      return topCut || (bottomCut && rect.height <= viewportHeight)
    }
    default:
      return false
  }
}

/**
 * 사용자가 직접 액션(저장된 이름 선택, 결과 보기 등)한 직후에만
 * 지정한 영역으로 부드럽게 스크롤한다.
 *
 * - requestScroll()을 호출하기 전에는 절대 스크롤하지 않으므로,
 *   최초 페이지 로드·SSR 하이드레이션·캐시로 인한 자동 표시에서는 움직이지 않는다.
 * - prefers-reduced-motion이 켜져 있으면 애니메이션 없이 즉시 이동한다.
 * - 대상이 화면에 자리 잡도록 두 프레임을 기다린 뒤 이동한다.
 *   (같은 커밋에서 대상이 새로 마운트되는 경우를 대비해 잠시 더 기다린다.)
 * - 이동이 끝난 뒤(500ms) 실제 위치가 목표와 어긋났을 때만 한 번 더 즉시 맞춘다.
 *   정상적으로 이동한 경우에는 아무 것도 하지 않으므로 화면이 흔들리지 않는다.
 */
export function useResultScroll<T extends HTMLElement = HTMLDivElement>(
  options: ResultScrollOptions = {}
) {
  const { block = "start" } = options
  const targetRef = useRef<T | null>(null)
  const [requestCount, setRequestCount] = useState(0)

  const requestScroll = useCallback(() => {
    setRequestCount((count) => count + 1)
  }, [])

  useEffect(() => {
    if (requestCount === 0) return
    if (typeof window === "undefined") return

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth"

    let mountFrame = 0
    let secondFrame = 0
    let retriedFrames = 0
    let settleTimer = 0

    const align = () => {
      const target = targetRef.current
      if (!target) {
        // 대상이 아직 렌더링되지 않았다면 잠시 더 기다린다(최초 로드에는 요청 자체가 없음).
        retriedFrames += 1
        if (retriedFrames <= MAX_MOUNT_RETRY_FRAMES) {
          mountFrame = requestAnimationFrame(align)
        }
        return
      }

      target.scrollIntoView({ behavior, block })
      settleTimer = window.setTimeout(() => {
        const settled = targetRef.current
        if (!settled) return
        if (!isMisaligned(settled, block)) return
        // 마지막 보정은 즉시 이동해서 목표 위치에 확실히 고정한다.
        settled.scrollIntoView({ behavior: "auto", block })
      }, SETTLE_CHECK_DELAY)
    }

    mountFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(align)
    })

    return () => {
      cancelAnimationFrame(mountFrame)
      cancelAnimationFrame(secondFrame)
      window.clearTimeout(settleTimer)
    }
  }, [requestCount, block])

  return { targetRef, requestScroll }
}
