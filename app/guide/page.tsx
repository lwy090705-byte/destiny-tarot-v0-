import type { Metadata } from 'next'
import Link from 'next/link'

const SITE_URL = 'https://www.destiny-tarot.kr'

export const metadata: Metadata = {
  title: '사주·운세 이용 가이드 - 음양오행과 사주 기초 | 운명과 타로',
  description:
    '사주 네 기둥과 천간·지지, 음양오행의 상생과 상극을 쉽게 정리했습니다. 오늘의 운세 활용법, 궁합 결과 읽는 법, 정확한 결과를 위한 입력 요령까지 한 페이지에서 확인하세요.',
  alternates: {
    canonical: '/guide',
  },
  openGraph: {
    type: 'article',
    url: `${SITE_URL}/guide`,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '사주·운세 이용 가이드 - 음양오행과 사주 기초',
    description:
      '사주 네 기둥, 천간과 지지, 음양오행의 상생·상극, 오늘의 운세 활용법을 정리한 안내 페이지입니다.',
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

const FIVE_ELEMENTS = [
  {
    name: '목(木)',
    nature: '성장, 창조, 인내심',
    color: '녹색, 청색',
    numbers: '3, 8',
    direction: '동쪽',
  },
  {
    name: '화(火)',
    nature: '열정, 예술성, 활동력',
    color: '빨간색, 자주색',
    numbers: '2, 7',
    direction: '남쪽',
  },
  {
    name: '토(土)',
    nature: '안정, 신뢰, 중재력',
    color: '노란색, 갈색',
    numbers: '5, 10',
    direction: '중앙',
  },
  {
    name: '금(金)',
    nature: '결단력, 정의감, 품위',
    color: '흰색, 금색',
    numbers: '4, 9',
    direction: '서쪽',
  },
  {
    name: '수(水)',
    nature: '지혜, 감정, 소통, 적응성',
    color: '검은색, 파란색',
    numbers: '1, 6',
    direction: '북쪽',
  },
] as const

const PILLARS = [
  {
    name: '년주(年柱)',
    meaning: '조상의 영향, 어린 시절',
    body: '태어난 해의 기운으로, 집안의 분위기와 성장 초기의 환경을 상징합니다.',
  },
  {
    name: '월주(月柱)',
    meaning: '부모의 영향, 사회생활',
    body: '태어난 달의 기운으로, 청년기 이후 사회에 나가서의 역할과 관계를 상징합니다.',
  },
  {
    name: '일주(日柱)',
    meaning: '본인의 운명, 가장 중요',
    body: '태어난 날의 기운으로, 사주에서 나 자신을 가장 직접적으로 나타내는 자리입니다.',
  },
  {
    name: '시주(時柱)',
    meaning: '자녀의 영향, 노년',
    body: '태어난 시각의 기운으로, 후반기의 흐름과 자녀·제자 등 다음 세대와의 관계를 상징합니다.',
  },
] as const

const TOC = [
  { href: '#what-is-saju', label: '사주(四柱)란 무엇인가' },
  { href: '#stems-branches', label: '천간과 지지, 여덟 글자의 뼈대' },
  { href: '#five-elements', label: '음양오행과 균형' },
  { href: '#read-result', label: '사주 결과 읽는 순서' },
  { href: '#daily-fortune', label: '오늘의 운세 활용법' },
  { href: '#compatibility', label: '궁합 결과 읽는 법' },
  { href: '#input-tips', label: '정확한 결과를 위한 입력 요령' },
  { href: '#misconceptions', label: '흔히 하는 오해' },
] as const

export default function GuidePage() {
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
          <p className="text-sm font-bold text-white/90 m-0">사주·운세 이용 가이드</p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 pb-24">
        <section className="mb-4">
          <div className="rounded-3xl p-5" style={CARD_STYLE}>
            <p className="text-xs font-semibold tracking-widest text-[#8a6c00] text-center mb-1">
              DESTINY &amp; TAROT GUIDE
            </p>
            <h1 className="text-2xl font-bold text-[#4c1d95] text-center leading-snug mb-3">
              사주·운세 이용 가이드
            </h1>
            <p className="text-sm text-[#3b0764] leading-[1.8] m-0">
              운명과 타로의 동양사주와 오늘의 운세는 태어난 연·월·일·시를 여덟 글자로 풀어내는
              전통 명리학의 방식을 따릅니다. 이 페이지는 결과 화면에 나오는 용어가 낯설게 느껴지는
              분을 위해, 사주가 무엇인지부터 오늘의 운세를 어떻게 활용하면 좋은지까지 차근차근
              정리했습니다. 결과를 해석하는 데 정답은 없지만, 기본 개념을 알고 보면 훨씬 많은 것을
              읽어낼 수 있습니다.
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
          <section id="what-is-saju" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              1. 사주(四柱)란 무엇인가
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                사주는 사람이 태어난 해·달·날·시각을 각각 두 글자로 표기해 여덟 글자를 만드는 동양의
                전통 해석 체계입니다. 네 개의 기둥이라는 뜻에서 사주(四柱), 여덟 글자라는 뜻에서
                팔자(八字)라고 부르며, 두 말을 합쳐 사주팔자라고 합니다.
              </p>
              <p className="m-0">
                각 기둥은 하늘의 기운을 나타내는 천간 한 글자와 땅의 기운을 나타내는 지지 한 글로
                이루어집니다. 같은 해에 태어났더라도 달과 날, 시각이 다르면 여덟 글자가 달라지기
                때문에 사주는 사람마다 다르게 나타납니다.
              </p>
              <p className="m-0">
                운명과 타로에서는 이 네 기둥을 결과 화면에 그대로 보여줍니다. 태어난 시간을 몰라
                ‘모름 (시주 없이 계산)’을 선택하면 시주를 빼고 세 기둥으로 계산합니다.
              </p>
            </div>
            <ul className="space-y-3 mt-4 mb-0 p-0 list-none">
              {PILLARS.map((pillar) => (
                <li key={pillar.name} className="border-t border-[#e9dcff] pt-3 first:border-t-0 first:pt-0">
                  <p className="text-sm font-bold text-[#5b21b6] m-0 leading-snug">
                    {pillar.name}
                    <span className="ml-2 text-xs font-semibold text-[#8a6c00]">{pillar.meaning}</span>
                  </p>
                  <p className="text-sm text-[#3b0764] leading-[1.7] mt-1 mb-0">{pillar.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="stems-branches" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              2. 천간과 지지, 여덟 글자의 뼈대
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                천간(天干)은 열 가지로, 갑(甲)·을(乙)·병(丙)·정(丁)·무(戊)·기(己)·경(庚)·신(辛)·
                임(壬)·계(癸)입니다. 두 글자씩 짝을 이루어 목·화·토·금·수 다섯 기운에 배속되고,
                갑·병·무·경·임은 양(陽), 을·정·기·신·계는 음(陰)에 해당합니다.
              </p>
              <p className="m-0">
                지지(地支)는 열둘로, 자(子)·축(丑)·인(寅)·묘(卯)·진(辰)·사(巳)·오(午)·미(未)·
                신(申)·유(酉)·술(戌)·해(亥)입니다. 흔히 열두 띠 동물로 익숙한 글자이며, 저마다
                계절과 시간대, 오행의 성질을 함께 지닙니다.
              </p>
              <p className="m-0">
                천간과 지지가 차례로 짝을 이루면 60가지 조합이 만들어지고, 이를 60갑자라고 합니다.
                사주를 볼 때 연도를 세는 방식이 60년마다 되돌아오는 것도 이 조합 때문입니다.
              </p>
              <p className="m-0">
                태어난 시간은 두 시간 단위의 시진(時辰)으로 나뉩니다. 자시(23~01시), 축시(01~03시),
                인시(03~05시)처럼 열두 구간이 있으며, 운명과 타로의 시간 선택도 같은 구간을
                사용합니다. 시간을 정확히 모르면 억지로 고르지 말고 ‘모름’을 선택하는 편이 좋습니다.
              </p>
            </div>
          </section>

          <section id="five-elements" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              3. 음양오행과 균형
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                음양은 밤과 낮, 달과 해처럼 서로 반대되면서도 함께 있는 두 성질을 말합니다. 사주에서는
                어느 쪽으로 치우치지 않은 상태를 균형으로 보고, 한쪽이 강하면 그 기질이 삶의 태도에
                뚜렷하게 드러난다고 해석합니다.
              </p>
              <p className="m-0">
                오행은 목(木)·화(火)·토(土)·금(金)·수(水) 다섯 기운입니다. 서로 살리는 관계를
                상생(相生)이라 하여 목은 화를, 화는 토를, 토는 금을, 금은 수를, 수는 다시 목을
                북돋운다고 봅니다. 반대로 서로 눌러 균형을 잡는 관계를 상극(相剋)이라 하여
                목은 토를, 토는 수를, 수는 화를, 화는 금을, 금은 목을 제어한다고 봅니다.
              </p>
              <p className="m-0">
                운명과 타로의 사주 결과에서는 여덟 글자에 담긴 오행의 분포를 막대로 보여주고, 가장
                강하게 나타난 오행을 ‘주요 오행’으로 짚어 그 상징을 함께 안내합니다. 오행마다
                전통적으로 연결되는 색, 숫자, 방향, 기질은 다음과 같습니다.
              </p>
            </div>
            <div className="mt-4 overflow-x-auto rounded-2xl" style={{ border: '1px solid #e9dcff' }}>
              <table className="w-full min-w-[360px] text-left text-xs">
                <caption className="sr-only">오행별 기질과 상징</caption>
                <thead>
                  <tr style={{ background: '#f3ecff' }}>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">
                      오행
                    </th>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">
                      기질
                    </th>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">
                      색
                    </th>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">
                      숫자
                    </th>
                    <th scope="col" className="px-2 py-2 font-bold text-[#4c1d95]">
                      방향
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {FIVE_ELEMENTS.map((element) => (
                    <tr key={element.name} className="border-t border-[#e9dcff]">
                      <th scope="row" className="px-2 py-2 font-bold text-[#3b0764] whitespace-nowrap">
                        {element.name}
                      </th>
                      <td className="px-2 py-2 text-[#3b0764] leading-relaxed">{element.nature}</td>
                      <td className="px-2 py-2 text-[#3b0764] leading-relaxed">{element.color}</td>
                      <td className="px-2 py-2 text-[#3b0764] whitespace-nowrap">{element.numbers}</td>
                      <td className="px-2 py-2 text-[#3b0764] whitespace-nowrap">{element.direction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[#6b5b8a] leading-relaxed mt-3 mb-0">
              색과 숫자, 방향은 전통적으로 전해지는 상징입니다. 생활 속에서 참고하는 정도로
              받아들이시면 충분합니다.
            </p>
          </section>

          <section id="read-result" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              4. 사주 결과 읽는 순서
            </h2>
            <p className="text-sm text-[#3b0764] leading-[1.8] mt-0 mb-3">
              결과 화면이 길게 느껴진다면 아래 순서대로 보시면 됩니다.
            </p>
            <ol className="space-y-3 m-0 p-0 list-none">
              {[
                {
                  title: '네 기둥을 먼저 확인합니다',
                  body: '년주·월주·일주·시주에 어떤 천간과 지지가 놓였는지 봅니다. 일주(日柱)가 나 자신을 가장 직접적으로 나타내므로 가장 먼저 살펴보세요.',
                },
                {
                  title: '오행의 분포를 봅니다',
                  body: '다섯 기운이 고르게 있는지, 유난히 많은 기운과 거의 없는 기운은 무엇인지 확인합니다. 치우침 자체가 좋고 나쁨은 아닙니다.',
                },
                {
                  title: '주요 오행의 상징을 읽습니다',
                  body: '가장 강한 오행의 기질과 색·숫자·방향을 확인합니다. 성격의 장점과 에너지가 어디로 향하는지 이해하는 데 도움이 됩니다.',
                },
                {
                  title: '이어지는 풀이를 천천히 읽습니다',
                  body: '성격, 재물운, 직업운, 애정운은 기둥과 오행을 조합해 만든 해석입니다. 단정적인 표현보다 반복해서 나오는 키워드에 주목하세요.',
                },
                {
                  title: '기록해 두고 다시 봅니다',
                  body: '지금의 고민과 연결해 읽으면 훨씬 구체적으로 다가옵니다. 시간이 지난 뒤 같은 결과를 다시 읽으면 다르게 보이는 부분이 생깁니다.',
                },
              ].map((item, index) => (
                <li key={item.title} className="flex gap-3">
                  <span
                    aria-hidden
                    className="flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold text-[#fefcf8] flex items-center justify-center mt-0.5"
                    style={{ background: 'linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%)' }}
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#5b21b6] m-0 leading-snug">{item.title}</p>
                    <p className="text-sm text-[#3b0764] leading-[1.7] mt-1 mb-0">{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="daily-fortune" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              5. 오늘의 운세 활용법
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                오늘의 운세는 생년월일을 바탕으로 그날의 흐름을 여섯 영역으로 나누어 보여줍니다.
                총운은 하루 전체의 분위기, 재물운은 돈과 관련된 판단, 사업운은 일과 성과, 애정운은
                가까운 관계, 대인운은 사람 사이의 소통, 건강운은 몸과 마음의 상태를 다룹니다.
              </p>
              <p className="m-0">
                함께 표시되는 행운의 색과 숫자는 하루를 시작할 때 가볍게 참고할 수 있는 요소입니다.
                중요한 것은 점수 자체보다 문장입니다. 예를 들어 재물운이 낮게 나왔다면 ‘오늘은 큰
                지출을 미루고 확인할 일을 먼저 하자’처럼 행동으로 옮길 수 있는 문장을 찾아보세요.
              </p>
              <p className="m-0">
                며칠간의 운세를 기록해 두면 자신이 어떤 요일에 어떤 영역에서 힘들어하는지 패턴이
                보입니다. 운세는 예측이라기보다 하루를 정리하는 작은 습관으로 쓰일 때 가장 쓸모가
                있습니다.
              </p>
            </div>
          </section>

          <section id="compatibility" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              6. 궁합 결과 읽는 법
            </h2>
            <div className="text-sm text-[#3b0764] leading-[1.8] space-y-3">
              <p className="m-0">
                궁합은 두 사람의 생년월일을 함께 놓고 성향과 관계의 흐름을 살펴보는 기능입니다.
                결과는 종합 궁합 점수와 함께 애정 궁합, 인연 궁합, 신뢰 궁합으로 나뉘어 표시됩니다.
              </p>
              <p className="m-0">
                점수는 요약일 뿐입니다. 그 아래의 관계 흐름 분석, 성격 궁합, 강점과 주의점, 미래
                방향과 조언까지 함께 읽어야 실제 관계에 도움이 됩니다. 점수가 낮게 나온 항목은
                서로가 무엇을 조심하면 좋을지 알려주는 체크리스트로 받아들이세요.
              </p>
              <p className="m-0">
                궁합은 상대를 평가하는 도구가 아니라, 서로의 차이를 이해하고 대화를 시작하는
                재료로 쓰는 것이 좋습니다.
              </p>
            </div>
          </section>

          <section id="input-tips" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">
              7. 정확한 결과를 위한 입력 요령
            </h2>
            <ul className="space-y-2.5 m-0 p-0 list-none">
              {[
                '생년월일은 실제 생일 기준으로 입력하고, 양력과 음력을 바꾸어 넣지 않도록 주의하세요. 달력 선택이 결과 계산에 반영됩니다.',
                '태어난 시간은 2시간 단위 시진 중 하나를 고릅니다. 정확한 시각을 모르면 ‘모름 (시주 없이 계산)’을 선택하세요.',
                '이름은 결과에 직접 쓰이지 않지만, 프로필을 구분하는 데 필요합니다. 가족이나 연인의 프로필을 함께 저장해 두면 편리합니다.',
                '프로필은 여러 개 저장할 수 있고, 선택한 프로필의 정보가 각 분석에 그대로 사용됩니다. 다른 사람의 결과와 헷갈리지 않도록 이름을 확인하세요.',
                '저장한 프로필은 이 기기의 브라우저 저장소에 보관됩니다. 기기를 바꾸거나 저장 공간을 지우면 다시 입력해야 합니다.',
              ].map((tip) => (
                <li key={tip} className="flex gap-2 text-sm text-[#3b0764] leading-[1.75]">
                  <span aria-hidden className="text-[#b8860b] flex-shrink-0">
                    •
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          <section id="misconceptions" className="rounded-3xl p-5" style={CARD_STYLE}>
            <h2 className="text-xl font-bold text-[#4c1d95] mb-3 leading-snug">8. 흔히 하는 오해</h2>
            <dl className="space-y-4 m-0">
              {[
                {
                  question: '같은 사주를 가진 사람은 인생도 같을까요?',
                  answer:
                    '아닙니다. 사주는 태어난 시점의 기운을 정리한 틀일 뿐이고, 실제 삶은 가족과 환경, 선택과 노력에 따라 얼마든지 달라집니다. 같은 사주는 비슷한 성향의 출발점을 공유한다는 정도로 이해하면 좋습니다.',
                },
                {
                  question: '사주에 나쁜 기운이 있으면 안 좋은 걸까요?',
                  answer:
                    '오행의 치우침은 좋고 나쁨이 아니라 특징입니다. 강한 기운은 장점으로 쓰일 수 있고, 약한 기운은 주변의 도움과 습관으로 채울 수 있습니다. 결과에 쓰인 표현을 단정으로 받아들이지 마세요.',
                },
                {
                  question: '운세가 미래를 정해 주나요?',
                  answer:
                    '아닙니다. 운세와 타로는 지금의 상태를 다른 각도에서 돌아보게 하는 참고 자료입니다. 의료·법률·투자처럼 결과가 중요한 결정은 사실 확인과 전문가의 조언을 우선하세요.',
                },
              ].map((item) => (
                <div key={item.question} className="border-t border-[#e9dcff] pt-3 first:border-t-0 first:pt-0">
                  <dt className="text-sm font-bold text-[#5b21b6] m-0 leading-snug">
                    <span aria-hidden className="text-[#b8860b] mr-1">
                      Q.
                    </span>
                    {item.question}
                  </dt>
                  <dd className="text-sm text-[#3b0764] leading-[1.75] mt-1.5 ml-0">{item.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        </article>

        <section className="mt-4 rounded-3xl p-5" style={CARD_STYLE}>
          <h2 className="text-base font-bold text-[#5b21b6] m-0 mb-3">다음에 읽을 글</h2>
          <ul className="space-y-2.5 m-0 p-0 list-none">
            {[
              { href: '/tarot-guide', title: '타로 입문 가이드', description: '메이저 아르카나 22장과 3카드 해석법' },
              { href: '/', title: '홈으로 돌아가기', description: '사주·운세·타로·궁합·MBTI 바로 보기' },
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
            이 페이지의 내용은 전통 명리학의 기본 개념을 소개하기 위한 참고 자료이며, 운세 결과는
            미래를 보장하지 않습니다.
          </p>
        </footer>
      </main>
    </div>
  )
}
