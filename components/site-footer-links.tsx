import Link from 'next/link'

const DICTIONARY_LINKS = [
  {
    href: '/dreams',
    title: '꿈해몽 사전 156편',
    description: '동물·재물·자연·사람·상황·장소별 꿈의 상징과 길몽·흉몽 해석',
  },
  {
    href: '/tarot-guide',
    title: '타로 78장 카드 사전',
    description: '메이저 22장·마이너 56장의 정방향·역방향 키워드와 분야별 해석',
  },
  {
    href: '/guide',
    title: '사주·운세 기초 가이드',
    description: '사주 네 기둥, 천간지지, 음양오행과 오늘의 운세 활용법',
  },
]

const POLICY_LINKS = [
  { href: '/privacy', label: '개인정보처리방침' },
  { href: '/terms', label: '이용약관' },
  { href: '/copyright', label: '저작권 안내' },
  { href: '/business', label: '제휴 문의' },
  { href: '/support', label: '고객지원' },
  { href: '/announcements', label: '공지사항' },
]

/**
 * 사이트 하단 사전·정책 링크 (서버 렌더링).
 * 앱 첫 화면의 기능은 건드리지 않고, 검색·심사에서 읽히는 읽을거리로 연결한다.
 */
export function SiteFooterLinks() {
  return (
    <footer className="relative z-10 max-w-lg mx-auto px-4 pb-32 pt-2">
      <div
        className="rounded-3xl p-5"
        style={{
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(233,216,166,0.3)',
        }}
      >
        <h2 className="text-sm font-bold text-[#e9d8a6] m-0 mb-3">사전·가이드</h2>
        <ul className="space-y-2 m-0 p-0 list-none">
          {DICTIONARY_LINKS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="block group">
                <span className="block text-sm font-semibold text-white/90 group-hover:text-[#e9d8a6] transition-colors">
                  {item.title}
                </span>
                <span className="block text-[11px] text-white/55 leading-relaxed mt-0.5">
                  {item.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <nav aria-label="정책 및 안내" className="mt-4 pt-3 border-t border-white/10">
          <ul className="flex flex-wrap gap-x-3 gap-y-1.5 m-0 p-0 list-none">
            {POLICY_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[11px] text-white/60 hover:text-white/90 underline underline-offset-2"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-[11px] text-white/40 leading-relaxed mt-3 mb-0">
          운명과 타로 · 타로와 사주, 꿈해몽 콘텐츠는 참고 자료이며 미래를 단정하지 않습니다.
        </p>
      </div>
    </footer>
  )
}
