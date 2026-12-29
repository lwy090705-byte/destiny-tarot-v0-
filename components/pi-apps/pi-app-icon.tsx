"use client"

import { useEffect, useState } from "react"
import { PI_SHOWCASE_DEFAULT_ICON } from "@/lib/pi-showcase"

/**
 * 쇼케이스 앱 아이콘 — 아이콘 URL 이 없거나 로드에 실패하면 금빛 π 기본 배지로 폴백한다.
 * (외부 이미지가 깨져도 카드 틀이 무너지지 않게 고정 크기 상자 안에서만 그린다.)
 */
export function PiAppIcon({
  src,
  alt,
  size = 64,
  radius = 18,
  glow = false,
  eager = false,
}: {
  src: string | null
  alt: string
  size?: number
  radius?: number
  glow?: boolean
  eager?: boolean
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const resolved = !src || failed ? PI_SHOWCASE_DEFAULT_ICON : src

  return (
    <span
      className="relative shrink-0 overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: "linear-gradient(150deg, #3a2a78 0%, #141a52 100%)",
        border: glow ? "1.5px solid rgba(251,191,36,0.85)" : "1px solid rgba(245,208,111,0.42)",
        boxShadow: glow
          ? "0 0 18px rgba(251,191,36,0.42), inset 0 1px 0 rgba(255,255,255,0.25)"
          : "0 4px 14px rgba(3,6,24,0.5), inset 0 1px 0 rgba(255,255,255,0.14)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolved}
        alt={alt}
        width={size}
        height={size}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        onError={() => {
          if (resolved !== PI_SHOWCASE_DEFAULT_ICON) setFailed(true)
        }}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </span>
  )
}
