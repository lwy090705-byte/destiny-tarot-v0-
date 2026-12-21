"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  backNavDepth,
  collapseBackLayers,
  installBackNav,
  setBackNavRouter,
  syncRouteBase,
} from "@/lib/back-nav"

/**
 * 앱 전체에 폰 뒤로가기(popstate) 연결을 한 번 설치한다.
 *
 * - 루트 레이아웃에 두어 라우트가 바뀌어도 popstate 리스너가 유지된다.
 * - 라우트(pathname)가 바뀌면 새 화면의 히스토리 항목을 기본(0번)으로 다시 표시한다.
 * - 같은 화면 안의 겹(카테고리·모달 등)이 열린 채로 내부 링크(`<Link>`)를 누르면,
 *   같은 주소로 쌓인 겹이 새 화면 아래에 남지 않도록 겹을 먼저 접고 이동한다.
 */
export function BackNavProvider() {
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const uninstall = installBackNav()
    setBackNavRouter((href) => router.push(href))
    return () => {
      setBackNavRouter(null)
      uninstall()
    }
  }, [router])

  // 라우트가 바뀌면(뒤로가기·탭 이동·링크) 새 항목을 이 화면의 기본으로 삼는다.
  useEffect(() => {
    syncRouteBase()
  }, [pathname])

  // 내부 링크 클릭: 겹이 열려 있으면 먼저 접고 이동한다.
  useEffect(() => {
    const onClickCapture = (ev: MouseEvent) => {
      if (ev.defaultPrevented) return
      if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return
      const target = ev.target as Element | null
      if (!target || typeof target.closest !== "function") return
      const anchor = target.closest("a[href]") as HTMLAnchorElement | null
      if (!anchor) return
      if (anchor.target && anchor.target !== "_self") return
      if (anchor.hasAttribute("download")) return
      let url: URL
      try {
        url = new URL(anchor.href, window.location.href)
      } catch {
        return
      }
      if (url.origin !== window.location.origin) return

      const sameScreen =
        url.pathname === window.location.pathname && url.search === window.location.search
      if (sameScreen) {
        // 같은 화면(홈 탭 등)으로 가는 링크 — 겹만 접고 화면 이동은 하지 않는다.
        if (backNavDepth() > 0) {
          ev.preventDefault()
          ev.stopPropagation()
          collapseBackLayers()
        } else if (url.hash === window.location.hash) {
          ev.preventDefault()
          ev.stopPropagation()
        }
        return
      }

      if (backNavDepth() === 0) return
      ev.preventDefault()
      ev.stopPropagation()
      collapseBackLayers(() => {
        router.push(`${url.pathname}${url.search}${url.hash}`)
      })
    }
    document.addEventListener("click", onClickCapture, true)
    return () => document.removeEventListener("click", onClickCapture, true)
  }, [router])

  return null
}
