import type { Metadata } from 'next'
import Link from 'next/link'
import { HomeClient } from '@/components/home-client'

const SITE_URL = 'https://www.destiny-tarot.kr'

export const metadata: Metadata = {
  title: '운명과 타로 - 사주·오늘의 운세·타로·궁합·MBTI',
  description:
    '생년월일로 보는 동양사주와 오늘의 운세, 78장 타로 리딩, 두 사람의 궁합, MBTI 성격 분석을 한 곳에서. 이용 방법과 자주 묻는 질문을 함께 안내합니다.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '운명과 타로 - 사주·오늘의 운세·타로·궁합·MBTI',
    description:
      '생년월일로 보는 동양사주와 오늘의 운세, 타로 리딩, 궁합, MBTI 분석을 한 곳에서 확인하세요.',
    locale: 'ko_KR',
  },
}

/** Shared card surface matching the home screen's purple & gold aesthetic. */
const CARD_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #fefcf8 0%, #faf5ff 50%, #fefcf8 100%)',
  boxShadow: '0 8px 40px rgba(108, 43, 217, 0.18), 0 0 0 2px #d4af37',
  border: '2px solid #d4af37',
}

const FEATURES = [
  {
    icon: '🌙',
    title: '동양사주',
    summary: '생년월일을 바탕으로 성격, 재물운, 직업운, 애정운 등을 분석합니다.',
    detail:
      '연주·월주·일주·시주 네 기둥과 오행의 분포를 함께 보여주어, 어떤 기운이 강하게 작용하는지 한눈에 확인할 수 있습니다.',
    href: '/guide',
    linkLabel: '사주·운세 가이드 읽기',
  },
  {
    icon: '☀️',
    title: '오늘의 운세',
    summary: '생년월일을 바탕으로 오늘의 운세와 하루의 흐름을 분석합니다.',
    detail:
      '총운·재물운·사업운·애정운·대인운·건강운을 나누어 보여주고, 그날의 행운의 색과 숫자를 함께 알려드립니다.',
    href: '/guide',
    linkLabel: '오늘의 운세 활용법',
  },
  {
    icon: '🔮',
    title: '타로',
    summary: '타로카드를 통해 현재 상황과 미래의 가능성을 해석합니다.',
    detail:
      '연애·재물·진로·건강 중 주제를 고르고, 78장의 카드에서 한 장 또는 세 장을 직접 골라 리딩을 확인합니다.',
    href: '/tarot-guide',
    linkLabel: '타로 입문 가이드 읽기',
  },
  {
    icon: '💕',
    title: '궁합',
    summary: '두 사람의 생년월일을 바탕으로 성향과 궁합을 분석합니다.',
    detail:
      '종합 궁합 점수와 함께 애정·인연·신뢰 궁합을 따로 살펴보고, 관계의 흐름과 강점·주의점, 앞으로의 조언을 정리해 드립니다.',
    href: '/guide',
    linkLabel: '궁합 보는 방법',
  },
  {
    icon: '🧩',
    title: 'MBTI',
    summary: '질문을 통해 성격 유형과 특징을 분석합니다.',
    detail:
      '12개의 질문에 답하면 성격 유형과 함께 성격 특성, 강점과 약점, 연애 스타일, 직업 성향, MBTI 궁합을 확인할 수 있습니다.',
    href: '/guide',
    linkLabel: 'MBTI 활용 안내',
  },
] as const

const STEPS = [
  {
    title: '카테고리 선택',
    body:
      '화면 위쪽의 카테고리에서 동양사주, 오늘의 운세, 타로, 궁합, MBTI 중 보고 싶은 항목을 고릅니다. 처음 방문했다면 오늘의 운세가 선택되어 있습니다.',
  },
  {
    title: '기본정보 입력',
    body:
      '이름과 생년월일을 입력합니다. 생년월일은 실제 생일 기준으로 양력 또는 음력을 고르고, 태어난 시간을 알면 함께 입력합니다. 시간을 모르면 ‘모름 (시주 없이 계산)’을 선택하면 됩니다.',
  },
  {
    title: '분석하고 결과 확인',
    body:
      '분석하기를 누르면 결과가 표시됩니다. 저장한 프로필은 다음 방문에도 남아 있어, 같은 사람의 결과를 다시 열어보거나 날짜와 항목을 바꾸어 새로 볼 수 있습니다.',
  },
  {
    title: '타로 카드 뽑기',
    body:
      '타로는 연애·재물·진로·건강 중 주제를 먼저 고른 뒤 한 장 뽑기 또는 세 장 뽑기를 선택합니다. 카드를 직접 고르면 선택한 카드의 상징으로 리딩을 풀어 드립니다.',
  },
  {
    title: '궁합과 MBTI',
    body:
      '궁합은 저장된 두 프로필을 고르거나 두 사람의 정보를 직접 입력합니다. MBTI는 12개 질문에 답하면 유형과 해석이 이어집니다.',
  },
] as const

const FAQ_ITEMS = [
  {
    question: '양력과 음력 중 무엇을 선택해야 하나요?',
    answer:
      '실제로 태어난 날의 달력을 선택하시면 됩니다. 입력 화면에서 양력과 음력을 고를 수 있고, 선택한 기준이 생년월일과 함께 저장되어 사주·운세 결과를 만드는 데 반영됩니다. 가족 프로필마다 양력과 음력이 달라도 각각 따로 선택할 수 있습니다.',
  },
  {
    question: '태어난 시간을 모르면 어떻게 하나요?',
    answer:
      '시간 선택 항목에서 ‘모름 (시주 없이 계산)’을 고르면 됩니다. 이 경우 시주를 빼고 연주·월주·일주 세 기둥으로 분석합니다. 태어난 시간을 알면 시주까지 포함해 네 기둥으로 더 자세하게 볼 수 있습니다.',
  },
  {
    question: '회원가입이나 로그인이 필요한가요?',
    answer:
      '별도의 회원가입 없이 바로 이용할 수 있습니다. 입력한 프로필은 이 기기의 브라우저 저장소에 보관되어 다음 방문에도 그대로 이어집니다. 기기를 바꾸거나 브라우저 저장 공간을 지우면 프로필을 다시 입력해야 합니다.',
  },
  {
    question: '분석에 포인트가 필요한가요?',
    answer:
      '사주·운세·타로·궁합·MBTI 분석은 1회에 10포인트를 사용합니다. 포인트는 프로필 화면의 출석 체크(하루 20포인트)와 광고 시청, 포인트 상점의 Pi 충전으로 모을 수 있습니다. 프리미엄을 이용 중이라면 타로·궁합·운세를 포인트 차감 없이 볼 수 있습니다.',
  },
  {
    question: '여러 사람의 사주를 볼 수 있나요?',
    answer:
      '가능합니다. 기본정보에서 프로필을 여러 개 저장하고 목록에서 원하는 사람을 선택하면 됩니다. 가족이나 연인의 사주를 번갈아 보거나, 저장된 프로필 두 개를 골라 궁합을 볼 수 있습니다.',
  },
  {
    question: '타로 카드는 어떻게 뽑나요?',
    answer:
      '주제를 고른 뒤 한 장 뽑기 또는 세 장 뽑기를 선택하고, 펼쳐진 카드 중에서 직접 카드를 고릅니다. 세 장을 뽑으면 첫 번째 카드를 과거, 두 번째를 현재, 세 번째를 미래로 놓고 읽습니다.',
  },
  {
    question: '결과가 실제 상황과 다른데요.',
    answer:
      '운세와 타로 결과는 전통 명리학의 계산과 타로 카드의 상징을 바탕으로 만든 참고용 콘텐츠입니다. 미래를 확정하지 않으며, 의료·법률·투자처럼 중요한 결정의 근거로 삼기에는 적합하지 않습니다. 결과는 지금의 나를 돌아보는 하나의 관점으로 활용해 주세요.',
  },
  {
    question: '휴대폰에서도 이용할 수 있나요?',
    answer:
      '모바일 화면에 맞추어 만든 웹 서비스이므로 휴대폰 브라우저에서 바로 이용할 수 있습니다. Pi Browser에서도 접속할 수 있으며, 브라우저의 ‘홈 화면에 추가’ 기능을 사용하면 앱처럼 열 수 있습니다.',
  },
] as const

const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
}

const RELATED_LINKS = [
  {
    href: '/guide',
    title: '사주·운세 이용 가이드',
    description: '음양오행, 천간지지, 사주 네 기둥과 오늘의 운세 활용법을 정리했습니다.',
  },
  {
    href: '/tarot-guide',
    title: '타로 입문 가이드',
    description: '메이저 아르카나 22장의 상징과 과거·현재·미래 3카드 해석법을 소개합니다.',
  },
  {
    href: '/announcements',
    title: '공지사항',
    description: '새로운 기능과 서비스 업데이트 소식을 확인하세요.',
  },
  {
    href: '/support',
    title: '후원 및 문의',
    description: '서비스 후원 안내와 운영자에게 문의하는 방법을 안내합니다.',
  },
  {
    href: '/privacy',
    title: '개인정보처리방침',
    description: '입력한 정보가 어떻게 처리되는지 확인하세요.',
  },
  {
    href: '/terms',
    title: '이용약관',
    description: '서비스 이용에 관한 기본 약속을 확인하세요.',
  },
] as const

export default function HomePage() {
  return (
    <div
      className="min-h-screen relative"
      style={{
        background:
          'linear-gradient(180deg, #0f0520 0%, #1a0a35 15%, #2d1560 40%, #3d1a80 60%, #2d1560 80%, #1a0a35 100%)',
      }}
    >
      <HomeClient />

      {/* Server-rendered content: readable without opening any modal or running JS */}
      <div className="relative z-10 max-w-lg mx-auto px-4 pb-24">
        <section aria-labelledby="about-destiny-tarot" className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <p className="text-xs font-semibold tracking-widest text-[#8a6c00] text-center mb-1">
              DESTINY &amp; TAROT
            </p>
            <h2
              id="about-destiny-tarot"
              className="text-xl font-bold text-[#5b21b6] text-center mb-3"
            >
              운명과 타로는 어떤 서비스인가요
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.75] space-y-3">
              <p>
                운명과 타로(Destiny &amp; Tarot)는 생년월일을 바탕으로 동양 명리학의 사주 풀이와
                오늘의 운세, 타로 카드 리딩, 두 사람의 궁합, MBTI 성격 분석을 한 화면에서 확인할 수
                있는 운세 서비스입니다.
              </p>
              <p>
                어려운 만세력 표를 직접 읽지 않아도, 이름과 생년월일만 입력하면 사주 네 기둥과 오행의
                균형을 정리해 보여주고, 그날의 흐름을 총운·재물운·사업운·애정운·대인운·건강운으로
                나누어 안내합니다. 타로는 78장의 카드 중에서 직접 카드를 골라 한 장 또는 세 장으로
                리딩하며, 궁합은 두 사람의 생년월일을 나란히 놓고 애정·인연·신뢰를 각각 살펴봅니다.
              </p>
              <p>
                회원가입 없이 바로 시작할 수 있고, 입력한 프로필은 이 기기에 저장되어 다음 방문에도
                그대로 이어집니다. 모든 결과는 전통적인 해석 방식에 기반한 참고용 콘텐츠입니다.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="how-to-use" className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 id="how-to-use" className="text-xl font-bold text-[#5b21b6] text-center mb-1">
              이용 방법
            </h2>
            <p className="text-sm text-[#3b0764] leading-relaxed text-center mb-4">
              원하는 카테고리를 선택한 후 안내에 따라 정보를 입력하거나 원하는 항목을 선택해 주세요.
            </p>
            <ol className="space-y-3.5 m-0 p-0 list-none">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span
                    aria-hidden
                    className="flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold text-[#fefcf8] flex items-center justify-center mt-0.5"
                    style={{ background: 'linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%)' }}
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#5b21b6] leading-snug m-0">{step.title}</p>
                    <p className="text-sm text-[#3b0764] leading-[1.7] mt-1 mb-0">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-xs text-[#6b5b8a] leading-relaxed mt-4 mb-0">
              본 서비스의 결과는 참고용으로 제공되며, 실제 상황과 차이가 있을 수 있습니다.
            </p>
          </div>
        </section>

        <section aria-labelledby="main-features" className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 id="main-features" className="text-xl font-bold text-[#5b21b6] text-center mb-1">
              주요 기능 안내
            </h2>
            <p className="text-sm text-[#3b0764] leading-relaxed text-center mb-4">
              다섯 가지 카테고리에서 무엇을 볼 수 있는지 먼저 확인해 보세요.
            </p>
            <ul className="space-y-4 m-0 p-0 list-none">
              {FEATURES.map((feature) => (
                <li key={feature.title} className="border-t border-[#e9dcff] pt-4 first:border-t-0 first:pt-0">
                  <h3 className="text-base font-bold text-[#4c1d95] m-0 leading-snug">
                    <span className="mr-1.5" aria-hidden>
                      {feature.icon}
                    </span>
                    {feature.title}
                  </h3>
                  <p className="text-sm text-[#3b0764] leading-[1.7] mt-1.5 mb-0">
                    {feature.summary} {feature.detail}
                  </p>
                  <p className="mt-1.5 mb-0">
                    <Link
                      href={feature.href}
                      className="text-xs font-semibold text-[#6d28d9] underline decoration-[#d4af37] decoration-2 underline-offset-2 hover:text-[#4c1d95]"
                    >
                      {feature.linkLabel}
                    </Link>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="faq" className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 id="faq" className="text-xl font-bold text-[#5b21b6] text-center mb-1">
              자주 묻는 질문
            </h2>
            <p className="text-sm text-[#3b0764] leading-relaxed text-center mb-4">
              처음 이용할 때 가장 많이 궁금해하는 내용을 모았습니다.
            </p>
            <dl className="space-y-4 m-0">
              {FAQ_ITEMS.map((item) => (
                <div key={item.question} className="border-t border-[#e9dcff] pt-4 first:border-t-0 first:pt-0">
                  <dt className="text-sm font-bold text-[#5b21b6] leading-snug m-0">
                    <span aria-hidden className="text-[#b8860b] mr-1">
                      Q.
                    </span>
                    {item.question}
                  </dt>
                  <dd className="text-sm text-[#3b0764] leading-[1.75] mt-1.5 ml-0">
                    {item.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="more-guides" className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 id="more-guides" className="text-xl font-bold text-[#5b21b6] text-center mb-4">
              함께 보면 좋은 안내
            </h2>
            <ul className="space-y-2.5 m-0 p-0 list-none">
              {RELATED_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="block rounded-2xl px-4 py-3 transition-colors hover:bg-[#f3ecff]"
                    style={{ background: '#faf5ff', border: '1px solid #e9dcff' }}
                  >
                    <span className="block text-sm font-bold text-[#5b21b6]">{item.title}</span>
                    <span className="block text-xs text-[#4b3a6b] leading-relaxed mt-0.5">
                      {item.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <footer className="text-center px-2">
          <p className="text-[11px] leading-relaxed text-[#c4b5e8] m-0">
            운세·사주·타로 결과는 전통적인 해석에 기반한 참고용 콘텐츠이며, 미래를 보장하지
            않습니다.
          </p>
          <p className="text-[11px] leading-relaxed text-[#a994d1] mt-2 mb-0">
            © 2026 Destiny &amp; Tarot · 운명과 타로
          </p>
        </footer>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
    </div>
  )
}
