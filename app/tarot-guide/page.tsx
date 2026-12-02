import type { Metadata } from 'next'
import Link from 'next/link'

const SITE_URL = 'https://www.destiny-tarot.kr'

export const metadata: Metadata = {
  title: '타로 입문 가이드 - 메이저 아르카나와 3카드 해석법 | 운명과 타로',
  description:
    '타로 78장의 구성과 메이저 아르카나 22장의 핵심 상징, 과거·현재·미래 3카드 해석법, 질문을 잘 던지는 요령을 정리했습니다. 운명과 타로에서 카드를 뽑는 방법도 함께 안내합니다.',
  alternates: {
    canonical: '/tarot-guide',
  },
  openGraph: {
    type: 'article',
    url: `${SITE_URL}/tarot-guide`,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '타로 입문 가이드 - 메이저 아르카나와 3카드 해석법',
    description:
      '타로 78장의 구성, 메이저 아르카나 22장의 상징, 과거·현재·미래 3카드 해석법을 소개합니다.',
    locale: 'ko_KR',
  },
}

const CARD_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #fefcf8 0%, #faf5ff 50%, #fefcf8 100%)',
  boxShadow: '0 8px 40px rgba(108, 43, 217, 0.18), 0 0 0 2px #d4af37',
  border: '2px solid #d4af37',
}

const PAGE_BACKGROUND =
  'linear-gradient(180deg, #0f0520 0%, #1a0a35 15%, #2d1560 40%, #3d1a80 60%, #2d1560 80%, #1a0a35 100%)'

const MAJOR_ARCANA = [
  { number: 0, name: '광대', keyword: '시작, 자유, 새로운 가능성' },
  { number: 1, name: '마술사', keyword: '의지, 창조, 할 수 있는 힘' },
  { number: 2, name: '여사제', keyword: '직관, 비밀, 내면의 목소리' },
  { number: 3, name: '여황제', keyword: '풍요, 돌봄, 창조적 결실' },
  { number: 4, name: '황제', keyword: '질서, 책임, 안정된 기반' },
  { number: 5, name: '교황', keyword: '전통, 배움, 조언자' },
  { number: 6, name: '연인들', keyword: '선택, 관계, 가치관의 일치' },
  { number: 7, name: '전차', keyword: '전진, 의지, 목표를 향한 통제' },
  { number: 8, name: '힘', keyword: '용기, 인내, 부드러운 승리' },
  { number: 9, name: '은둔자', keyword: '성찰, 거리두기, 혼자만의 시간' },
  { number: 10, name: '운명의 수레바퀴', keyword: '전환점, 흐름, 반복되는 국면' },
  { number: 11, name: '정의', keyword: '균형, 판단, 책임과 결과' },
  { number: 12, name: '교수', keyword: '멈춤, 다른 관점, 기다림' },
  { number: 13, name: '죽음', keyword: '끝과 시작, 변화, 정리' },
  { number: 14, name: '절제', keyword: '조율, 균형, 시간을 두는 회복' },
  { number: 15, name: '악마', keyword: '집착, 유혹, 벗어나야 할 습관' },
  { number: 16, name: '탑', keyword: '급격한 변화, 붕괴, 재건' },
  { number: 17, name: '별', keyword: '희망, 회복, 먼 미래의 빛' },
  { number: 18, name: '달', keyword: '불안, 혼란, 보이지 않는 것' },
  { number: 19, name: '태양', keyword: '기쁨, 성취, 분명해진 답' },
  { number: 20, name: '심판', keyword: '각성, 부름, 지난 일의 정리' },
  { number: 21, name: '세계', keyword: '완성, 통합, 한 주기의 마무리' },
] as const

const SUITS = [
  {
    name: '컵(Cups)',
    theme: '감정과 관계',
    body: '좋아하는 마음, 우정과 사랑, 위로와 상실처럼 마음이 움직이는 일을 다룹니다. 컵이 넘치면 감정이 풍부하고, 비어 있으면 마음의 여유가 필요한 때로 읽습니다.',
  },
  {
    name: '펜타클(Pentacles)',
    theme: '돈과 일상',
    body: '수입과 지출, 일과 성과, 건강과 생활의 기반처럼 눈에 보이는 것을 다룹니다. 현실적인 준비와 꾸준함에 관한 메시지가 많습니다.',
  },
  {
    name: '소드(Swords)',
    theme: '생각과 판단',
    body: '아이디어, 대화, 갈등과 결정처럼 머리로 하는 일을 다룹니다. 날카로운 만큼 긴장과 오해도 함께 담고 있습니다.',
  },
  {
    name: '완드(Wands)',
    theme: '열정과 행동',
    body: '의욕, 도전, 창작과 성장처럼 몸과 마음이 앞으로 나아가는 힘을 다룹니다. 시작과 추진력에 관한 카드가 많습니다.',
  },
] as const

const TOC = [
  { href: '#what-is-tarot', label: '타로는 어떻게 구성되어 있나요' },
  { href: '#major-arcana', label: '메이저 아르카나 22장의 상징' },
  { href: '#minor-arcana', label: '마이너 아르카나 읽는 법' },
  { href: '#three-card', label: '과거·현재·미래 3카드 해석법' },
  { href: '#good-questions', label: '질문을 잘 던지는 요령' },
  { href: '#how-to-draw', label: '운명과 타로에서 카드 뽑는 방법' },
  { href: '#attitude', label: '타로를 대하는 태도' },
] as const

export default function TarotGuidePage() {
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
          <p className="text-sm font-bold text-white/90 m-0">타로 입문 가이드</p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 pb-24">
        <section className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <p className="text-xs font-semibold tracking-widest text-[#8a6c00] text-center mb-1">
              TAROT BEGINNER&apos;S GUIDE
            </p>
            <h1 className="text-2xl font-bold text-[#4c1d95] text-center leading-snug mb-3">
              타로 입문 가이드
            </h1>
            <p className="text-sm text-[#3b0764] leading-[1.8] m-0">
              타로는 78장의 카드에 담긴 상징을 통해 지금의 상황을 다른 각도에서 바라보게 하는
              도구입니다. 이 페이지에서는 카드가 어떻게 구성되어 있는지, 메이저 아르카나 22장이 각각
              무엇을 말하는지, 그리고 운명과 타로에서 세 장을 뽑았을 때 어떻게 읽으면 좋은지
              정리했습니다. 처음 카드를 펼치는 분도 순서대로 읽어 보시면 리딩이 훨씬 수월해집니다.
            </p>
          </div>
        </section>

        <nav aria-label="목차" className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">목차</h2>
            <ol className="space-y-2 m-0 p-0 list-none">
              {TOC.map((item, index) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="flex gap-2 text-sm text-[#4c1d95] hover:text-[#6d28d9] underline decoration-[#d4af37] decoration-2 underline-offset-2"
                  >
                    <span className="text-[#8a6c00] font-semibold">{index + 1}.</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="space-y-4">
          <section id="what-is-tarot" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              1. 타로는 어떻게 구성되어 있나요
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                타로 한 벌은 78장입니다. 큰 흐름을 다루는 메이저 아르카나 22장과, 일상의 구체적인
                상황을 다루는 마이너 아르카나 56장으로 나뉩니다. 운명과 타로도 이 78장을 그대로
                사용합니다.
              </p>
              <p className="m-0">
                메이저 아르카나는 0번 광대부터 21번 세계까지 번호가 붙어 있습니다. 인생의 큰 국면과
                성장의 단계를 상징하기 때문에, 리딩에서 메이저 카드가 나오면 그 주제가 그만큼
                중요하고 오래 이어지는 흐름이라고 봅니다.
              </p>
              <p className="m-0">
                마이너 아르카나는 컵·펜타클·소드·완드 네 가지 수트로 나뉘고, 각 수트에 에이스부터
                10까지의 숫자 카드와 페이지·나이트·퀸·킹 네 장의 인물 카드가 있어 수트마다 14장씩
                모두 56장입니다.
              </p>
            </div>
          </section>

          <section id="major-arcana" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              2. 메이저 아르카나 22장의 상징
            </h2>
            <p className="text-sm text-[#3b0764] leading-[1.8] mt-0 mb-3">
              카드 이름 옆의 한두 단어는 그 카드가 자주 전하는 핵심 주제입니다. 리딩에서는 이
              키워드를 질문에 맞게 풀어 쓰면 됩니다.
            </p>
            <ul className="m-0 p-0 list-none rounded-2xl overflow-hidden" style={{ border: '1px solid #e9dcff' }}>
              {MAJOR_ARCANA.map((card) => (
                <li
                  key={card.number}
                  className="flex items-start gap-3 px-3 py-2 border-t border-[#e9dcff] first:border-t-0"
                >
                  <span className="flex-shrink-0 w-7 text-xs font-bold text-[#8a6c00] tabular-nums">
                    {card.number}
                  </span>
                  <span className="flex-shrink-0 w-24 text-sm font-bold text-[#5b21b6]">
                    {card.name}
                  </span>
                  <span className="text-xs text-[#3b0764] leading-relaxed pt-0.5">{card.keyword}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#6b5b8a] leading-relaxed mt-3 mb-0">
              카드 이름은 운명과 타로에서 표시되는 한국어 이름을 기준으로 했습니다. 12번 카드는
              전통적으로 ‘매달린 사람(The Hanged Man)’으로 불리며, 익숙한 이름으로는 교수(敎授)로
              표기됩니다.
            </p>
          </section>

          <section id="minor-arcana" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              3. 마이너 아르카나 읽는 법
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                마이너 아르카나는 수트로 주제를, 숫자로 그 주제의 단계를 나타냅니다. 네 수트의 성격을
                먼저 익히면 56장이 한결 단순하게 보입니다.
              </p>
            </div>
            <ul className="space-y-3 mt-4 mb-0 p-0 list-none">
              {SUITS.map((suit) => (
                <li key={suit.name} className="border-t border-[#e9dcff] pt-3 first:border-t-0 first:pt-0">
                  <p className="text-sm font-bold text-[#5b21b6] m-0 leading-snug">
                    {suit.name}
                    <span className="ml-2 text-xs font-semibold text-[#8a6c00]">{suit.theme}</span>
                  </p>
                  <p className="text-sm text-[#3b0764] leading-[1.7] mt-1 mb-0">{suit.body}</p>
                </li>
              ))}
            </ul>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3 mt-4">
              <p className="m-0">
                숫자는 시작과 완성의 흐름으로 읽습니다. 에이스는 새로운 씨앗, 2와 3은 균형과 확장,
                4와 5는 안정과 흔들림, 6과 7은 회복과 선택, 8과 9는 집중과 성숙, 10은 한 주기의
                완성입니다. 페이지·나이트·퀸·킹은 상황이 아니라 그 상황에 놓인 사람의 태도를
                보여줍니다.
              </p>
            </div>
          </section>

          <section id="three-card" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              4. 과거·현재·미래 3카드 해석법
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                세 장 뽑기는 가장 널리 쓰이는 배열입니다. 운명과 타로에서도 세 장을 뽑으면 첫 번째
                카드를 과거, 두 번째를 현재, 세 번째를 미래로 놓고 읽습니다. 세 카드를 따로 해석한
                뒤 하나의 이야기로 이어 붙이는 것이 핵심입니다.
              </p>
              <ul className="space-y-2.5 m-0 p-0 list-none">
                <li className="text-sm leading-[1.75]">
                  <strong className="text-[#5b21b6]">과거</strong> — 지금의 상황을 만든 배경입니다.
                  이미 지나간 일이지만 아직 영향을 주고 있는 것, 내가 반복해 온 선택을 봅니다.
                </li>
                <li className="text-sm leading-[1.75]">
                  <strong className="text-[#5b21b6]">현재</strong> — 지금 내가 서 있는 자리입니다.
                  감정과 상황, 지금 내린 결정의 성격을 보여줍니다.
                </li>
                <li className="text-sm leading-[1.75]">
                  <strong className="text-[#5b21b6]">미래</strong> — 지금의 흐름이 이어질 때
                  나타날 가능성입니다. 정해진 결과가 아니라, 지금 선택을 바꾸면 달라질 수 있는
                  방향입니다.
                </li>
              </ul>
              <p className="m-0">
                예를 들어 과거에 은둔자, 현재에 전차, 미래에 별이 나왔다면 이렇게 읽을 수 있습니다.
                한동안 혼자 고민하며 마음을 정리하는 시간을 보냈고(과거), 지금은 방향을 정해
                움직이기 시작했으며(현재), 그 움직임이 회복과 희망으로 이어질 가능성이 있다(미래).
                이때 ‘무엇을 향해 전차를 몰고 있는지’를 스스로에게 물으면 리딩이 훨씬 구체적으로
                남습니다.
              </p>
            </div>
          </section>

          <section id="good-questions" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              5. 질문을 잘 던지는 요령
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                타로의 답은 질문의 모양을 닮습니다. 같은 카드라도 질문이 다르면 전혀 다른 이야기가
                됩니다. 아래 다섯 가지만 지켜도 리딩의 질이 달라집니다.
              </p>
              <ol className="space-y-2.5 m-0 p-0 list-none">
                {[
                  '한 번에 한 가지 주제만 묻습니다. 연애와 이직을 한 질문에 담으면 카드가 어느 쪽을 말하는지 알 수 없습니다.',
                  '예·아니오보다 과정을 묻습니다. ‘그 사람이 나를 좋아할까’보다 ‘이 관계를 위해 내가 무엇을 할 수 있을까’가 훨씬 쓸모 있는 질문입니다.',
                  '시한을 정합니다. ‘앞으로 3개월 안에’처럼 기간을 붙이면 해석이 구체해집니다.',
                  '타인의 마음보다 나의 선택에 초점을 맞춥니다. 다른 사람의 의사를 대신 정하는 질문은 답을 얻어도 도움이 되기 어렵습니다.',
                  '지금 내가 통제할 수 있는 것에 대해 묻습니다. 이미 지나간 일을 바꾸는 질문보다 앞으로의 태도를 묻는 편이 좋습니다.',
                ].map((item, index) => (
                  <li key={item} className="flex gap-3">
                    <span
                      aria-hidden
                      className="flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold text-[#fefcf8] flex items-center justify-center mt-0.5"
                      style={{ background: 'linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%)' }}
                    >
                      {index + 1}
                    </span>
                    <span className="text-sm leading-[1.75]">{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section id="how-to-draw" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              6. 운명과 타로에서 카드 뽑는 방법
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                앱에서는 타로 카테고리를 선택한 뒤 연애, 재물, 진로, 건강 중에서 주제를 고릅니다.
                이어서 한 장 뽑기와 세 장 뽑기 중 하나를 선택하고, 펼쳐진 카드 가운데 마음이 가는
                카드를 직접 고르면 됩니다.
              </p>
              <p className="m-0">
                한 장 뽑기는 지금 가장 궁금한 것에 대한 핵심 메시지를, 세 장 뽑기는 과거·현재·미래의
                흐름을 보고 싶을 때 적합합니다. 카드를 고르기 전에 질문을 한 문장으로 정리해 두면
                결과를 읽을 때 훨씬 선명해집니다.
              </p>
              <p className="m-0">
                타로 리딩은 1회에 10포인트를 사용하며, 프리미엄을 이용 중이라면 포인트 차감 없이
                볼 수 있습니다. 포인트는 출석 체크와 광고 시청, 포인트 상점의 Pi 충전으로 모을 수
                있습니다.
              </p>
            </div>
          </section>

          <section id="attitude" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              7. 타로를 대하는 태도
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                타로는 미래를 확정하지 않습니다. 카드가 보여주는 것은 지금의 흐름과 그 흐름이
                이어질 때의 가능성입니다. 같은 카드가 나와도 그 뒤의 선택에 따라 결과는 달라집니다.
              </p>
              <p className="m-0">
                불안한 마음으로 반복해서 같은 질문을 던지면, 카드보다 불안이 먼저 답을 정하게
                됩니다. 리딩이 끝난 뒤에는 ‘그래서 오늘 무엇을 해볼까’를 한 가지 정해 보세요.
                타로는 결정을 대신해 주는 도구가 아니라, 결정을 준비하게 하는 도구입니다.
              </p>
              <p className="m-0">
                의료, 법률, 투자처럼 결과가 중요한 문제는 반드시 전문가의 조언과 사실 확인을
                우선하시기 바랍니다.
              </p>
            </div>
          </section>
        </article>

        <section className="mt-4 rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">다음에 읽을 글</h2>
          <ul className="space-y-2.5 m-0 p-0 list-none">
            {[
              { href: '/guide', title: '사주·운세 이용 가이드', description: '음양오행과 사주 네 기둥, 오늘의 운세 활용법' },
              { href: '/', title: '홈으로 돌아가기', description: '타로·사주·운세·궁합·MBTI 바로 보기' },
              { href: '/announcements', title: '공지사항', description: '서비스 업데이트 소식' },
              { href: '/support', title: '후원 및 문의', description: '운영자에게 문의하기' },
              { href: '/privacy', title: '개인정보처리방침', description: '입력 정보 처리 안내' },
              { href: '/terms', title: '이용약관', description: '서비스 이용 약속' },
            ].map((item) => (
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
        </section>

        <footer className="text-center px-2 mt-6">
          <p className="text-[11px] leading-relaxed text-[#c4b5e8] m-0">
            이 페이지의 내용은 타로의 기본 상징과 해석 방법을 소개하기 위한 참고 자료이며, 리딩
            결과는 미래를 보장하지 않습니다.
          </p>
        </footer>
      </main>
    </div>
  )
}
