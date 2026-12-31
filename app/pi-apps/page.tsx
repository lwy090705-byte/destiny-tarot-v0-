import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { APP_ROUTES } from "@/lib/app-routes"
import { isPiAppsShowcaseEnabled } from "@/lib/pi-showcase"
import { loadPiAppsShowcase } from "@/lib/pi-showcase-server"
import { PiAppsShowcase } from "@/components/pi-apps/pi-apps-showcase"

/**
 * ✨ Pi 앱 쇼케이스 — Pi 본진 전용(`NEXT_PUBLIC_ENABLE_PI_APPS_SHOWCASE=true`).
 * 플래그가 꺼져 있으면 홈으로 바로 돌려보내 기존 상태로 완전히 복귀한다.
 * `force-dynamic` 이라 방문(요청)마다 목록 순서가 새로 섞인다(랜덤 노출).
 */
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Pi 앱 쇼케이스 | 운명과 타로",
  description:
    "Pi 메인넷 확인 완료 앱만 게시되는 Pi 앱 쇼케이스. 순위·스테이킹 없어도 OK, 함께 크는 Pi 앱을 랜덤 순서로 소개합니다.",
}

export default async function PiAppsPage() {
  if (!isPiAppsShowcaseEnabled()) {
    redirect(APP_ROUTES.home)
  }
  const initial = await loadPiAppsShowcase()
  return <PiAppsShowcase initial={initial} />
}
