"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/**
 * 사용자가 직접 액션(저장된 이름 선택, 결과 보기 등)한 직후에만
 * 지정한 영역으로 부드럽게 스크롤한다.
 *
 * - requestScroll()을 호출하기 전에는 절대 스크롤하지 않으므로,
 *   최초 페이지 로드·SSR 하이드레이션·캐시로 인한 자동 표시에서는 움직이지 않는다.
 * - prefers-reduced-motion이 켜져 있으면 애니메이션 없이 즉시 이동한다.
 * - 대상이 화면에 자리 잡도록 두 프레임을 기다린 뒤 이동한다.
 */
export function useResultScroll<T extends HTMLElement = HTMLDivElement>() {
  const targetRef = useRef<T | null>(null)
  const [requestCount, setRequestCount] = useState(0)

  const requestScroll = useCallback(() => {
    setRequestCount((count) => count + 1)
  }, [])

  useEffect(() => {
    if (requestCount === 0) return
    if (typeof window === "undefined") return
    const target = targetRef.current
    if (!target) return

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let secondFrame = 0
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        targetRef.current?.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        })
      })
    })

    return () => {
      cancelAnimationFrame(firstFrame)
      cancelAnimationFrame(secondFrame)
    }
  }, [requestCount])

  return { targetRef, requestScroll }
}
