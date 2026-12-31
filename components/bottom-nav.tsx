"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import { useLanguage } from "@/lib/language-context"
import { APP_ROUTES } from "@/lib/app-routes"
import { isPiAppsShowcaseEnabled } from "@/lib/pi-showcase"

// ── Icon components ──────────────────────────────────────────────

function IconHome({ active }: { active: boolean }) {
  const c = active ? '#ffe9a8' : 'rgba(255,255,255,0.6)'
  const w = 2
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      {/* roof */}
      <path d="M3 12L13 3L23 12" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      {/* left wall */}
      <path d="M6 10V22H10.5V16.5H15.5V22H20V10" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* door */}
      <rect x="10.5" y="16.5" width="5" height="5.5" rx="1" stroke={c} strokeWidth={w * 0.8} />
    </svg>
  )
}

function IconCommunity({ active }: { active: boolean }) {
  const c = active ? '#ffe9a8' : 'rgba(196,181,253,0.85)'
  const w = 1.9
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      {/* bubble */}
      <path
        d="M4 4.5C4 3.95 4.45 3.5 5 3.5H21C21.55 3.5 22 3.95 22 4.5V15C22 15.55 21.55 16 21 16H10L4 20V4.5Z"
        stroke={c} strokeWidth={w} strokeLinejoin="round"
        fill={active ? 'rgba(251,191,36,0.12)' : 'none'}
      />
      {/* dots */}
      <circle cx="9.5" cy="9.8" r="1.2" fill={c} />
      <circle cx="13"  cy="9.8" r="1.2" fill={c} />
      <circle cx="16.5" cy="9.8" r="1.2" fill={c} />
    </svg>
  )
}

function IconSupport({ active }: { active: boolean }) {
  const c = active ? '#ffe9a8' : 'rgba(125,211,252,0.85)'
  const w = 1.9
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      {/* top flat edge */}
      <path d="M8.5 6H17.5L21 10H5L8.5 6Z"
        stroke={c} strokeWidth={w} strokeLinejoin="round"
        fill={active ? 'rgba(251,191,36,0.15)' : 'none'} />
      {/* left facet */}
      <path d="M5 10L9.5 14L13 22L5 10Z"
        stroke={c} strokeWidth={w * 0.85} strokeLinejoin="round"
        fill={active ? 'rgba(251,191,36,0.1)' : 'none'} />
      {/* right facet */}
      <path d="M21 10L16.5 14L13 22L21 10Z"
        stroke={c} strokeWidth={w * 0.85} strokeLinejoin="round"
        fill={active ? 'rgba(251,191,36,0.08)' : 'none'} />
      {/* center facet */}
      <path d="M9.5 14H16.5L13 22Z"
        stroke={c} strokeWidth={w * 0.85} strokeLinejoin="round"
        fill={active ? 'rgba(251,191,36,0.18)' : 'none'} />
      {/* top center divide */}
      <line x1="13" y1="6" x2="13" y2="10" stroke={c} strokeWidth={w * 0.7} />
    </svg>
  )
}

function IconShare({ active }: { active: boolean }) {
  const c = active ? '#ffe9a8' : 'rgba(125,211,252,0.85)'
  const lc = active ? 'rgba(255,233,168,0.7)' : 'rgba(125,211,252,0.55)'
  const w = 1.9
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      {/* lines */}
      <line x1="18" y1="7.5" x2="8.5" y2="12.5" stroke={lc} strokeWidth={w * 0.85} strokeLinecap="round" />
      <line x1="8.5" y1="13.5" x2="18" y2="18.5" stroke={lc} strokeWidth={w * 0.85} strokeLinecap="round" />
      {/* nodes */}
      <circle cx="20" cy="6.5" r="3"
        stroke={c} strokeWidth={w}
        fill={active ? 'rgba(251,191,36,0.25)' : 'none'} />
      <circle cx="20" cy="19.5" r="3"
        stroke={c} strokeWidth={w}
        fill={active ? 'rgba(251,191,36,0.25)' : 'none'} />
      <circle cx="6"  cy="13" r="3"
        stroke={c} strokeWidth={w}
        fill={active ? 'rgba(251,191,36,0.15)' : 'none'} />
    </svg>
  )
}

function IconProfile({ active }: { active: boolean }) {
  const c = active ? '#ffe9a8' : 'rgba(240,171,252,0.85)'
  const w = 1.9
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      {/* head */}
      <circle cx="13" cy="9.5" r="4"
        stroke={c} strokeWidth={w}
        fill={active ? 'rgba(251,191,36,0.15)' : 'none'} />
      {/* shoulders */}
      <path d="M4.5 22.5C4.5 18.91 8.36 16 13 16C17.64 16 21.5 18.91 21.5 22.5"
        stroke={c} strokeWidth={w} strokeLinecap="round" />
    </svg>
  )
}

// ── Nav config ───────────────────────────────────────────────────

const NAV_ITEMS = [
  {
    id: 'home', href: APP_ROUTES.home, Icon: IconHome,
    label: { ko: '홈화면', en: 'Home', ja: 'ホーム', zh: '主页', es: 'Inicio', fr: 'Accueil', de: 'Startseite', pt: 'Início', hi: 'होम', vi: 'Trang chủ', th: 'หน้าแรก', id: 'Beranda', tl: 'Home', tr: 'Ana sayfa', ar: 'الرئيسية', bn: 'হোম', ru: 'Главная' },
  },
  {
    id: 'community', href: APP_ROUTES.community, Icon: IconCommunity,
    label: { ko: '커뮤니티', en: 'Community', ja: 'コミュニティ', zh: '社区', es: 'Comunidad', fr: 'Communauté', de: 'Community', pt: 'Comunidade', hi: 'समुदाय', vi: 'Cộng đồng', th: 'ชุมชน', id: 'Komunitas', tl: 'Komunidad', tr: 'Topluluk', ar: 'المجتمع', bn: 'কমিউনিটি', ru: 'Сообщество' },
  },
  {
    id: 'support', href: APP_ROUTES.support, Icon: IconSupport,
    label: { ko: '후원', en: 'Support', ja: '支援', zh: '支持', es: 'Apoyo', fr: 'Soutien', de: 'Unterstütz.', pt: 'Apoio', hi: 'सहयोग', vi: 'Hỗ trợ', th: 'สนับสนุน', id: 'Dukungan', tl: 'Suporta', tr: 'Destek', ar: 'الدعم', bn: 'সহায়তা', ru: 'Поддержка' },
  },
  {
    id: 'share', href: APP_ROUTES.share, Icon: IconShare,
    label: { ko: '추천', en: 'Refer', ja: '紹介', zh: '推荐', es: 'Referir', fr: 'Référer', de: 'Empfehlen', pt: 'Indicar', hi: 'रेफर', vi: 'Giới thiệu', th: 'แนะนำ', id: 'Referral', tl: 'I-refer', tr: 'Davet', ar: 'دعوة', bn: 'রেফার', ru: 'Пригласить' },
  },
  {
    id: 'profile', href: APP_ROUTES.userProfile, Icon: IconProfile,
    label: { ko: '프로필', en: 'Profile', ja: 'プロフィール', zh: '个人资料', es: 'Perfil', fr: 'Profil', de: 'Profil', pt: 'Perfil', hi: 'प्रोफाइल', vi: 'Hồ sơ', th: 'โปรไฟล์', id: 'Profil', tl: 'Profile', tr: 'Profil', ar: 'الملف', bn: 'প্রোফাইল', ru: 'Профиль' },
  },
]

/** 허브(구 Pi 앱 쇼케이스) — 4칸 그리드 글리프 (플래그 ON일 때만 하단바에 표시) */
function IconPiApps({ active }: { active: boolean }) {
  const c = active ? '#ffe9a8' : '#f3cd72'
  const fill = active ? 'rgba(251,191,36,0.18)' : 'none'
  const w = 2
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <rect x="4" y="4" width="7.6" height="7.6" rx="2" stroke={c} strokeWidth={w} fill={fill} />
      <rect x="14.4" y="4" width="7.6" height="7.6" rx="2" stroke={c} strokeWidth={w} fill={fill} />
      <rect x="4" y="14.4" width="7.6" height="7.6" rx="2" stroke={c} strokeWidth={w} fill={fill} />
      <rect x="14.4" y="14.4" width="7.6" height="7.6" rx="2" stroke={c} strokeWidth={w} fill={fill} />
    </svg>
  )
}

/** 작은 4각 반짝임(✦) — 허브 탭 장식 */
function SparkleStar() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden focusable="false">
      <path d="M12 0.8C12.9 7.4 16.6 11.1 23.2 12C16.6 12.9 12.9 16.6 12 23.2C11.1 16.6 7.4 12.9 0.8 12C7.4 11.1 11.1 7.4 12 0.8Z" />
    </svg>
  )
}

type NavItem = {
  id: string
  href: string
  Icon: (props: { active: boolean }) => ReactNode
  label: Record<string, string>
  /** 허브 탭 — 골드 NEW 알약 배지 + 후광 + ✦ 반짝임 */
  newBadge?: boolean
}

const BASE_NAV_ITEMS: NavItem[] = NAV_ITEMS

/**
 * 플래그 ON일 때 하단바 4번째에 들어가는 `허브` 탭 (`/pi-apps`).
 * (플래그 OFF면 기존 `추천` 탭이 그대로 남는다.)
 * 표시 이름만 `허브` — 라우트(/pi-apps)·페이지 기능은 그대로.
 */
const PI_APPS_NAV_ITEM: NavItem = {
  id: 'pi-apps', href: APP_ROUTES.piApps, Icon: IconPiApps, newBadge: true,
  label: {
    ko: '허브', en: 'Hub', ja: 'ハブ', zh: '中心', es: 'Centro', fr: 'Hub',
    de: 'Hub', pt: 'Hub', hi: 'हब', vi: 'Trung tâm', th: 'ฮับ', id: 'Hub',
    tl: 'Hub', tr: 'Merkez', ar: 'المركز', bn: 'হাব', ru: 'Хаб',
  },
}

const ACTIVE_GOLD = '#f8d66a'
const ACTIVE_GLOW = 'rgba(248,214,106,0.5)'
const HUB_LABEL_GOLD = '#ffe082'
const HUB_LABEL_GLOW = 'rgba(246,198,72,0.4)'

// ── Component ────────────────────────────────────────────────────

/**
 * 떠 있는 하단 유리 독 — 반투명 다크 유리 캡슐 + 금테두리 + 활성 탭 황금 글로우.
 * 메뉴 5개와 라우팅(APP_ROUTES)은 그대로 유지한다.
 */
export function BottomNav() {
  const pathname = usePathname()
  const { language } = useLanguage()

  // NEXT_PUBLIC_ENABLE_PI_APPS_SHOWCASE=true 일 때만 `추천` → `허브` 탭 교체.
  // OFF면 기존 5탭(홈화면·커뮤니티·후원·추천·프로필)과 100% 동일하다.
  const navItems: NavItem[] = isPiAppsShowcaseEnabled()
    ? [BASE_NAV_ITEMS[0], BASE_NAV_ITEMS[1], BASE_NAV_ITEMS[2], PI_APPS_NAV_ITEM, BASE_NAV_ITEMS[4]]
    : BASE_NAV_ITEMS

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 px-4"
      style={{
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)',
        pointerEvents: 'none',
      }}
    >
      <div
        className="mx-auto max-w-lg overflow-hidden rounded-full"
        style={{
          pointerEvents: 'auto',
          background:
            'linear-gradient(180deg, rgba(26,38,96,0.78) 0%, rgba(11,17,52,0.88) 55%, rgba(7,11,34,0.92) 100%)',
          border: '1.5px solid rgba(212,175,55,0.6)',
          boxShadow:
            '0 14px 44px rgba(2,6,24,0.72), 0 0 22px rgba(212,175,55,0.14), inset 0 1px 0 rgba(255,255,255,0.18)',
          backdropFilter: 'blur(18px) saturate(140%)',
          WebkitBackdropFilter: 'blur(18px) saturate(140%)',
        }}
      >
        {/* 상단 유리 반사 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 100%)' }}
        />
        <div className="relative flex items-stretch" style={{ height: 62 }}>
          {navItems.map(({ id, href, Icon, label, newBadge }) => {
            const isActive = pathname === href
            const text = (label as Record<string, string>)[language] ?? label['ko']

            return (
              <div key={id} className="relative flex flex-1">
                <Link
                  href={href}
                  prefetch={false}
                  translate="no"
                  data-testid={`bottom-nav-${id}`}
                  data-active={isActive ? 'true' : 'false'}
                  className="notranslate flex flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5"
                  style={{ textDecoration: 'none', minHeight: 62 }}
                >
                  {/* Icon area */}
                  <div
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 42,
                      height: 32,
                      borderRadius: 16,
                      transition: 'all 0.2s ease',
                      ...(isActive
                        ? {
                            background:
                              'radial-gradient(ellipse at 50% 55%, rgba(251,191,36,0.28) 0%, rgba(251,191,36,0.08) 55%, transparent 78%)',
                          }
                        : {}),
                    }}
                  >
                    <div
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        filter: isActive
                          ? `drop-shadow(0 0 7px ${ACTIVE_GLOW})`
                          : newBadge
                            ? 'drop-shadow(0 0 5px rgba(246,198,72,0.55))'
                            : 'none',
                      }}
                    >
                      <Icon active={isActive} />
                    </div>
                    {newBadge && (
                      <>
                        {/* 아이콘 뒤 은은한 골드 후광 */}
                        <span
                          aria-hidden
                          className="hub-tab-halo"
                          data-testid={`bottom-nav-${id}-glow`}
                        />
                        {/* 양옆 작은 4각 반짝임 ✦ 2개 (순차 twinkle) */}
                        <span
                          aria-hidden
                          className="hub-tab-sparkle hub-tab-sparkle-a"
                          data-testid={`bottom-nav-${id}-sparkle-a`}
                        >
                          <SparkleStar />
                        </span>
                        <span
                          aria-hidden
                          className="hub-tab-sparkle hub-tab-sparkle-b"
                          data-testid={`bottom-nav-${id}-sparkle-b`}
                        >
                          <SparkleStar />
                        </span>
                        {/* 골드 알약 NEW 배지 */}
                        <span
                          aria-hidden
                          className="hub-tab-new"
                          data-testid={`bottom-nav-${id}-new`}
                        >
                          NEW
                        </span>
                      </>
                    )}
                  </div>

                  {/* Label */}
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: '0.01em',
                      color: isActive ? ACTIVE_GOLD : newBadge ? HUB_LABEL_GOLD : 'rgba(255,255,255,0.55)',
                      textShadow: isActive
                        ? `0 0 8px ${ACTIVE_GLOW}`
                        : newBadge
                          ? `0 0 6px ${HUB_LABEL_GLOW}`
                          : 'none',
                      transition: 'color 0.2s',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '100%',
                      textAlign: 'center',
                      lineHeight: 1.2,
                    }}
                  >
                    {text}
                  </span>
                </Link>
              </div>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
