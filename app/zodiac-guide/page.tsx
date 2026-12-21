import type { Metadata } from 'next'
import Link from 'next/link'
import {
  EDITORIAL_CARD_STYLE as CARD_STYLE,
  EDITORIAL_PAGE_BACKGROUND as PAGE_BACKGROUND,
} from '@/lib/editorial-styles'
import { PUBLIC_SITE_ORIGIN, SHARE_OG_IMAGE } from '@/lib/seo'

export const metadata: Metadata = {
  title: '별자리(Big3)×오행 가이드 - 태양·달·상승 별자리와 오행 조합 읽는 법 | 운명과 타로',
  description:
    '서양의 태양·달·상승 별자리(Big 3)와 동양의 오행(五行)을 함께 풀어 보는 별자리×오행 해석의 계산 기준과 결과 읽는 법을 정리했습니다. 20가지 교차 조합, 희귀도, 4대 밸런스, 2027 파워 윈도우, 친구 궁합 비교와 정확한 입력 요령을 확인하세요.',
  alternates: {
    canonical: '/zodiac-guide',
  },
  openGraph: {
    type: 'article',
    url: `${PUBLIC_SITE_ORIGIN}/zodiac-guide`,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '별자리(Big3)×오행 가이드 - 태양·달·상승 별자리와 오행 조합',
    description:
      '태양·달·상승 별자리(Big 3)의 산출 기준, 오행과의 20가지 조합, 결과 읽는 법과 입력 요령을 정리한 안내 페이지입니다.',
    locale: 'ko_KR',
    images: [SHARE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: '별자리(Big3)×오행 가이드 - 태양·달·상승 별자리와 오행 조합',
    description:
      '태양·달·상승 별자리(Big 3)의 산출 기준, 오행과의 20가지 조합, 결과 읽는 법과 입력 요령을 정리한 안내 페이지입니다.',
    images: [SHARE_OG_IMAGE],
  },
}

const TOC = [
  ['#what-is', '별자리(Big3)×오행이란 무엇인가'],
  ['#big3', '태양·달·상승 별자리는 어떻게 계산하나요'],
  ['#five-elements', '동양의 오행은 어떻게 뽑나요'],
  ['#cross-match', '서양 원소 × 동양 오행, 20가지 조합'],
  ['#read-result', '결과 읽는 순서'],
  ['#friend-compare', '친구와 궁합 비교하는 법'],
  ['#input-tips', '정확한 결과를 위한 입력 요령'],
  ['#cost-save', '이용 비용과 카드 저장·공유'],
  ['#english', 'English Summary'],
] as const

const COMBOS = [
  { west: '불', east: '나무', name: '꽃피는 불꽃', rarity: '4.6%' },
  { west: '불', east: '불', name: '태양의 대장간', rarity: '5.2%' },
  { west: '불', east: '흙', name: '불꽃의 산', rarity: '6.1%' },
  { west: '불', east: '금', name: '금빛 연금술사', rarity: '3.8%' },
  { west: '불', east: '물', name: '증기의 예언자', rarity: '4.9%' },
  { west: '흙', east: '나무', name: '고대의 숲', rarity: '6.8%' },
  { west: '흙', east: '불', name: '왕의 가마', rarity: '7.3%' },
  { west: '흙', east: '흙', name: '황금 봉우리', rarity: '8.1%' },
  { west: '흙', east: '금', name: '숨겨진 광맥', rarity: '4.2%' },
  { west: '흙', east: '물', name: '비옥한 삼각주', rarity: '6.4%' },
  { west: '공기', east: '나무', name: '속삭이는 수관', rarity: '5.6%' },
  { west: '공기', east: '불', name: '바람의 불씨', rarity: '4.4%' },
  { west: '공기', east: '흙', name: '하늘의 정원', rarity: '7.7%' },
  { west: '공기', east: '금', name: '은빛 칼날', rarity: '3.6%' },
  { west: '공기', east: '물', name: '안개의 직조자', rarity: '5.1%' },
  { west: '물', east: '나무', name: '치유의 물결', rarity: '6.6%' },
  { west: '물', east: '불', name: '폭풍의 심장', rarity: '4.8%' },
  { west: '물', east: '흙', name: '깊은 샘', rarity: '5.9%' },
  { west: '물', east: '금', name: '달빛 거울', rarity: '3.3%' },
  { west: '물', east: '물', name: '심연의 바다', rarity: '2.7%' },
] as const

const SIGN_ROWS = [
  ['불', '양자리 · 사자자리 · 사수자리'],
  ['흙', '황소자리 · 처녀자리 · 염소자리'],
  ['공기', '쌍둥이자리 · 천칭자리 · 물병자리'],
  ['물', '게자리 · 전갈자리 · 물고기자리'],
] as const

function Card({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="rounded-3xl p-5 scroll-mt-20" style={CARD_STYLE}>
      <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">{title}</h2>
      <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">{children}</div>
    </section>
  )
}

export default function ZodiacGuidePage() {
  return (
    <div className="min-h-screen" style={{ background: PAGE_BACKGROUND }}>
      <header className="sticky top-0 z-20 border-b border-white/15 bg-[#1a0a35]/85 backdrop-blur-md">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="text-sm font-semibold text-[#e9d8a6] hover:text-white transition-colors"
          >
            ← 홈
          </Link>
          <p className="text-sm font-bold text-white/90 m-0">별자리(Big3)×오행 가이드</p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 pb-24">
        <section className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <p className="text-xs font-semibold tracking-widest text-[#8a6c00] text-center mb-1">
              DESTINY &amp; TAROT ZODIAC GUIDE
            </p>
            <h1 className="text-2xl font-bold text-[#4c1d95] text-center leading-snug mb-3">
              별자리(Big3)×오행 가이드
            </h1>
            <p className="text-sm text-[#3b0764] leading-[1.8] m-0">
              별자리×오행(Destiny &amp; Tarot의 ‘동서양 교차 차트’)은 서양 점성술의 태양·달·상승
              별자리(Big 3)와 동양 명리학의 오행(五行)을 한 화면에서 함께 풀어 보는 교차
              분석입니다. 이 페이지는 결과 화면에 나오는 용어와 계산 기준, 결과를 읽는 순서,
              정확한 결과를 위한 입력 요령을 차근차근 정리했습니다. 모든 결과는 전통적인 해석
              방식과 상징에 기반한 참고용 콘텐츠이며, 미래를 보장하지 않습니다.
            </p>
          </div>
        </section>

        <nav aria-label="목차" className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">목차</h2>
            <ol className="space-y-2 m-0 p-0 list-none">
              {TOC.map(([href, label], index) => (
                <li key={href}>
                  <a
                    href={href}
                    className="flex gap-2 text-sm text-[#4c1d95] hover:text-[#6d28d9] underline decoration-[#d4af37] decoration-2 underline-offset-2"
                  >
                    <span className="text-[#8a6c00] font-semibold">{index + 1}.</span>
                    {label}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="space-y-4">
          <Card id="what-is" title="1. 별자리(Big3)×오행이란 무엇인가">
            <p className="m-0">
              서양 점성술은 태어난 순간 태양·달·상승(지평선 위로 떠오르는 별자리)의 세 별자리로
              사람의 성향을 읽습니다. 이 셋을 묶어 ‘빅 3(Big 3)’라고 부릅니다. 운명과 타로에서는
              여기에 동양 명리학의 오행 — 목(木)·화(火)·토(土)·금(金)·수(水) — 을 겹쳐, 서양의
              원소(불·흙·공기·물)와 동양의 오행이 만나는 지점을 ‘교차 매칭 시너지(Cross-Match
              Synergy)’로 풀어 냅니다.
            </p>
            <p className="m-0">
              공식과 달이 들어가는 사주와 달리, 이 차트는 태양·달·상승 세 별자리와 연주의 오행을
              한눈에 보여 주는 데 초점을 맞춥니다. 같은 생년월일이라도 사주 결과와 오행 계산
              엔진을 공유하므로 두 화면의 오행이 어긋나지 않습니다.
            </p>
          </Card>

          <Card id="big3" title="2. 태양·달·상승 별자리는 어떻게 계산하나요">
            <ul className="m-0 pl-5 space-y-1.5 list-disc">
              <li>
                <strong>태양궁(太陽宮)</strong> — 생년월일로 태양의 겉보기 황경(황도 위 위치)을
                계산해 30°씩 열두 궁으로 나눕니다. 날짜표를 외우는 방식이 아니라 천문 계산식을
                쓰기 때문에 윤년과 별자리 경계일도 안전합니다. 화면의 ‘태양궁 = 타고난 나’가 이
                별자리입니다.
              </li>
              <li>
                <strong>달궁(太陰宮)</strong> — 달의 평균 황경에 주요 천문 보정식(出差·二均差 등)을
                더해 계산하는 근사치입니다. 출생시간을 모르면 정오(한국 시간) 기준으로 계산하므로
                하루 안에서 달이 약 13° 움직이는 만큼 차이가 날 수 있어 화면에 ‘근사치’ 표시가
                붙습니다. 달궁은 ‘감정·내면’을 나타냅니다.
              </li>
              <li>
                <strong>상승궁(上升宮)</strong> — 출생시간을 입력했을 때만 계산합니다. 새벽 6시 무렵
                상승궁은 태양궁과 같고 이후 약 2시간마다 한 궁씩 진행한다는 근사식입니다.
                시간을 모르면 상승궁은 비어 있고(미상), ‘출생시간을 입력하면 상승궁을 근사
                계산합니다’라는 안내가 표시됩니다. 상승궁은 ‘첫인상·기운’을 나타냅니다.
              </li>
            </ul>
            <p className="m-0 text-xs text-[#6b5b8a]">
              달궁과 상승궁은 출생 장소(위도·경도)를 따로 받지 않는 근사 계산입니다. 정밀한
              출생지 보정까지 원하시면 전문 점성술 프로그램을 참고해 주세요.
            </p>
          </Card>

          <Card id="five-elements" title="3. 동양의 오행은 어떻게 뽑나요">
            <p className="m-0">
              동양 쪽은 사주·오늘의 운세와 같은 만세력 엔진으로 연주·일주와 오행 분포를
              계산합니다. 양력·음력 구분을 정확히 입력하면 음력 생일도 양력으로 바꾸어
              계산하고, 입춘·절기 기준도 사주와 동일하게 적용됩니다. 차트에는 연주 천간의
              오행과 연지(띠), 일주, 가장 강한 ‘주요 오행’이 함께 표시됩니다.
            </p>
            <p className="m-0">
              화면의 ‘오행 (五行)’ 카드에는 연주 간지와 띠, 오행의 기운이 요약됩니다. 예를 들어
              ‘경진(庚辰)년 · 용띠 · 금 기운’처럼 읽습니다.
            </p>
          </Card>

          <Card id="cross-match" title="4. 서양 원소 × 동양 오행, 20가지 조합">
            <p className="m-0">
              열두 별자리는 저마다 서양의 네 원소 — 불(양자리·사자자리·사수자리), 흙(황소·처녀·
              염소), 공기(쌍둥이·천칭·물병), 물(게·전갈·물고기) — 에 속합니다. 태양궁의 원소와
              연주 천간의 오행이 만나면 4 × 5 = 20가지 조합이 만들어지며, 조합마다 고유한 이름과
              리딩이 있습니다.
            </p>
            <div className="overflow-x-auto rounded-2xl" style={{ border: '1px solid #e9dcff' }}>
              <table className="w-full min-w-[360px] text-left text-xs">
                <caption className="sr-only">서양 원소별 별자리</caption>
                <thead>
                  <tr style={{ background: '#f3ecff' }}>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">서양 원소</th>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">해당 별자리</th>
                  </tr>
                </thead>
                <tbody>
                  {SIGN_ROWS.map(([west, signs]) => (
                    <tr key={west} className="border-t border-[#e9dcff]">
                      <th scope="row" className="px-2 py-2 font-bold text-[#3b0764] whitespace-nowrap">
                        {west}
                      </th>
                      <td className="px-2 py-2 text-[#3b0764] leading-relaxed">{signs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="overflow-x-auto rounded-2xl" style={{ border: '1px solid #e9dcff' }}>
              <table className="w-full min-w-[360px] text-left text-xs">
                <caption className="sr-only">서양 원소 × 동양 오행 20가지 조합</caption>
                <thead>
                  <tr style={{ background: '#f3ecff' }}>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">서양 원소</th>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">동양 오행</th>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">조합 이름</th>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">희귀도</th>
                  </tr>
                </thead>
                <tbody>
                  {COMBOS.map((combo) => (
                    <tr key={`${combo.west}-${combo.east}`} className="border-t border-[#e9dcff]">
                      <td className="px-2 py-1.5 text-[#3b0764] whitespace-nowrap">{combo.west}</td>
                      <td className="px-2 py-1.5 text-[#3b0764] whitespace-nowrap">{combo.east}</td>
                      <td className="px-2 py-1.5 text-[#3b0764] leading-relaxed">{combo.name}</td>
                      <td className="px-2 py-1.5 text-[#3b0764] whitespace-nowrap">{combo.rarity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="m-0">
              조합마다 세 가지 지표가 함께 표시됩니다. <strong>희귀도</strong>는 그 조합이 세상에
              얼마나 흔한지를 백분율로 나타낸 값이고, <strong>4대 밸런스</strong>는 열정·직관·
              재물·운명 네 지표를 두 차트를 합쳐 읽은 점수이며, <strong>2027 파워 윈도우</strong>는
              조합마다 정해진 계절(봄 3~5월, 여름 6~8월, 가을 9~11월, 겨울 12~2월)의 흐름을
              안내합니다.
            </p>
          </Card>

          <Card id="read-result" title="5. 결과 읽는 순서">
            <ol className="space-y-3 m-0 p-0 list-none">
              {[
                {
                  title: '천구 휠에서 BIG 3를 먼저 봅니다',
                  body: '태양·달·상승 별자리와 각 별자리의 한 줄 풀이(태양궁 = 타고난 나, 달궁 = 감정·내면, 상승궁 = 첫인상·기운)를 확인합니다. 출생시간을 넣지 않았다면 상승궁이 비어 있습니다.',
                },
                {
                  title: '오행 카드로 동양 쪽을 확인합니다',
                  body: '연주 간지와 띠, 오행의 기운을 봅니다. 이 오행이 뒤이어 나오는 교차 조합의 기준이 됩니다.',
                },
                {
                  title: '교차 매칭 시너지를 읽습니다',
                  body: '조합 이름과 리딩, 희귀도, 4대 밸런스(열정·직관·재물·운명)를 봅니다. 점수보다 문장이 어떤 성향과 강점을 말하는지에 주목해 주세요.',
                },
                {
                  title: '2027 파워 윈도우로 마무리합니다',
                  body: '조합의 계절에 맞춰 준비하면 좋은 시기를 참고합니다. 어디까지나 참고용 흐름이라는 점을 기억해 주세요.',
                },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span
                    aria-hidden
                    className="flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold text-[#fefcf8] flex items-center justify-center mt-0.5"
                    style={{ background: 'linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%)' }}
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#5b21b6] m-0 leading-snug">{step.title}</p>
                    <p className="text-sm text-[#3b0764] leading-[1.7] mt-1 mb-0">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card id="friend-compare" title="6. 친구와 궁합 비교하는 법">
            <p className="m-0">
              결과 화면 아래의 ‘친구와 궁합 비교’를 누르면 친구의 출생 정보를 입력하거나, 초대
              링크를 보내 친구가 직접 자기 정보를 입력하게 할 수 있습니다. 비교 화면에서는 두
              사람의 BIG 3와 오행을 겹쳐 <strong>우주 시너지(매치 점수)</strong>, 태양·달·상승의
              트라인(120° 조화 각도), 동양 관계(상생 相生 · 비화 比和 · 상극 相剋), 서양
              관계(트라인 조화 · 육분 흐름 · 동적 긴장)를 보여 줍니다.
            </p>
            <p className="m-0">
              초대 링크에는 태양·달·상승 별자리, 오행, 띠 코드만 담기며 생년월일과 이름은
              들어가지 않습니다. 친구가 링크를 열면 자기 출생 정보를 입력해 같은 궁합 화면을
              볼 수 있습니다.
            </p>
          </Card>

          <Card id="input-tips" title="7. 정확한 결과를 위한 입력 요령">
            <ul className="space-y-2.5 m-0 p-0 list-none">
              {[
                '생년월일은 실제로 태어난 날의 달력(양력 또는 음력)을 정확히 고르세요. 음력을 양력으로 바꾸는 계산도 사주와 같습니다.',
                '저장된 사주 프로필이 있으면 출생 정보가 자동으로 채워집니다. 다른 사람을 볼 때는 이름·생년월일만 바꿔 입력하면 됩니다.',
                '출생시간을 알면 입력하고, 모르면 ‘모름’을 고르세요. 시간을 넣으면 상승궁까지 계산되고, 모르면 달궁이 정오 기준 근사치가 됩니다.',
                '이름·성별은 선택 항목입니다. 적지 않아도 차트는 계산되며, 성별은 사주 쪽 대운 계산에 함께 쓰입니다.',
                '출생지(도시·국가)는 따로 입력하지 않습니다. 달궁·상승궁은 이 점을 감안한 근사치로 봐 주세요.',
              ].map((tip) => (
                <li key={tip} className="flex gap-2 text-sm text-[#3b0764] leading-[1.75]">
                  <span aria-hidden className="text-[#b8860b] flex-shrink-0">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card id="cost-save" title="8. 이용 비용과 카드 저장·공유">
            <p className="m-0">
              별자리×오행 차트 한 번 해석은 포인트 10P이며, 프리미엄을 이용 중이면 포인트가
              차감되지 않습니다. 포인트가 부족하면 포인트 상점에서 광고 시청 또는 무료 적립
              안내가 이어집니다.
            </p>
            <p className="m-0">
              결과는 ‘카드 저장·공유’로 1080×1920 크기의 PNG 카드 이미지로 저장하거나 링크로
              공유할 수 있습니다. 서버에 임시로 만들어진 카드 주소는 24시간 뒤 자동으로
              정리됩니다. 화면은 한국어를 포함한 17개 언어를 지원하며, 어려운 한자·점성술 용어
              옆에는 쉬운 한 줄 풀이가 함께 표시됩니다.
            </p>
          </Card>

          <Card id="english" title="English Summary">
            <div className="space-y-2 text-[13px] leading-relaxed">
              <p className="m-0">
                Zodiac (Big 3) × Five Elements is a cross chart that places the Western Sun, Moon
                and Rising signs side by side with the Eastern five elements. This page is a
                reference guide; the Korean text above is authoritative.
              </p>
              <ul className="m-0 pl-5 space-y-1.5 list-disc">
                <li>
                  <strong>Sun sign</strong> — computed precisely from the Sun’s apparent ecliptic
                  longitude (30° per sign), so leap years and cusp dates are handled.
                </li>
                <li>
                  <strong>Moon sign</strong> — an astronomical approximation from the Moon’s mean
                  longitude plus major periodic terms; when the birth time is unknown it is
                  calculated for noon KST and marked as an approximation.
                </li>
                <li>
                  <strong>Rising sign</strong> — calculated only when a birth time is given, using
                  an approximation (around 6 a.m. the rising sign equals the Sun sign, advancing
                  one sign roughly every two hours). No birth place is requested.
                </li>
                <li>
                  <strong>Eastern element</strong> — from the same lunar-calendar (saju) engine:
                  the year and day pillars and the element balance, using the year pillar’s stem
                  element and zodiac animal.
                </li>
                <li>
                  <strong>20 combinations</strong> — four Western elements (fire, earth, air,
                  water) × five Eastern elements. Each has a name, a reading, a rarity
                  percentage, four balances (Passion · Intuition · Wealth · Destiny) and a 2027
                  Power Window season.
                </li>
                <li>
                  <strong>Friend comparison</strong> — the invite link carries only the Big 3 and
                  element code, never a birth date or name.
                </li>
                <li>
                  <strong>Cost</strong> — 10P per chart (no charge with an active premium pass);
                  results can be saved as a 1080×1920 PNG card. Content is for entertainment and
                  reference only.
                </li>
              </ul>
            </div>
          </Card>
        </article>

        <section className="mt-4 rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">함께 보면 좋은 안내</h2>
          <ul className="space-y-2.5 m-0 p-0 list-none">
            {[
              ['/guide', '사주·운세 이용 가이드', '사주 네 기둥, 음양오행, 타로·행운번호·v4.0 새 기능 이용 방법'],
              ['/tarot-guide', '타로 78장 카드 사전', '메이저 22장·마이너 56장의 정방향·역방향 키워드와 분야별 해석'],
              ['/announcements', '공지사항', '새 기능과 서비스 업데이트 소식을 확인하세요.'],
            ].map(([href, title, description]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="block rounded-2xl px-4 py-3 transition-colors hover:bg-[#f3ecff]"
                  style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
                >
                  <span className="block text-sm font-bold text-[#5b21b6]">{title}</span>
                  <span className="block text-xs text-[#4b3a6b] leading-relaxed mt-0.5">
                    {description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <footer className="text-center px-2 mt-6">
          <p className="text-[11px] leading-relaxed text-[#c4b5e8] m-0">
            별자리×오행 결과는 전통 해석과 천문 근사에 기반한 참고용 콘텐츠이며, 미래를 보장하지
            않습니다.
          </p>
        </footer>
      </main>
    </div>
  )
}
