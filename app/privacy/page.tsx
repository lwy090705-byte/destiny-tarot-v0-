import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { IS_PLAYSTORE } from '@/lib/platform'
import { PUBLIC_SITE_ORIGIN, SHARE_OG_IMAGE } from '@/lib/seo'
import { BUSINESS_INFO } from '@/lib/business-info'

const CONTACT_EMAIL = 'lwy090705@gmail.com'
const EFFECTIVE_DATE = '2026년 12월 27일'

export const metadata: Metadata = {
  title: '개인정보처리방침 - 운명과 타로',
  description: IS_PLAYSTORE
    ? '운명과 타로가 수집하는 개인정보 항목과 이용 목적, 보유 기간, 제3자 제공·처리 위탁, Google AdMob 광고 식별자와 맞춤 광고 설정 방법, Google Play 데이터 안전 안내, 이용자의 권리와 문의처를 안내합니다.'
    : '운명과 타로가 수집하는 개인정보 항목과 이용 목적, 보유 기간, 제3자 제공·처리 위탁, Google 애드센스 광고 쿠키와 맞춤 광고 거부 방법, 이용자의 권리와 문의처를 안내합니다.',
  alternates: { canonical: '/privacy' },
  openGraph: {
    type: 'article',
    url: `${PUBLIC_SITE_ORIGIN}/privacy`,
    siteName: '운명과 타로 - Destiny & Tarot',
    title: '개인정보처리방침 - 운명과 타로',
    description:
      '수집 항목, 보유 기간, 광고 쿠키와 맞춤 광고 거부 방법, 이용자 권리, 문의처를 정리한 개인정보처리방침입니다.',
    locale: 'ko_KR',
    images: [SHARE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: '개인정보처리방침 - 운명과 타로',
    description:
      '수집 항목, 보유 기간, 광고 쿠키와 맞춤 광고 거부 방법, 이용자 권리, 문의처를 정리한 개인정보처리방침입니다.',
    images: [SHARE_OG_IMAGE],
  },
}

const PI_COLLECTED_ITEMS: { kind: string; items: string; required: string }[] = [
  {
    kind: '계정·로그인',
    items: 'Pi Network 사용자 식별자(pi_uid), 닉네임, 앱 내 포인트·프리미엄 이용 상태',
    required: '필수',
  },
  {
    kind: '운세 입력값',
    items:
      '이름(선택), 생년월일, 출생시간(모를 경우 제외), 양력·음력 구분, 성별 — 동양사주·오늘의 운세·궁합·별자리(Big3)×오행 해석, 전생 리포트·길일(택일) 캘린더·2027 맞춤 행운 부적 추천에 사용',
    required: '선택',
  },
  {
    kind: '공유 카드',
    items: '카드 저장·공유 기능으로 만든 이미지(운세·별자리 결과 포함, 24시간 뒤 자동 정리)',
    required: '이용 시',
  },
  {
    kind: '커뮤니티 이용',
    items: '게시글·댓글 내용, 좋아요 기록, 작성 시각, 작성자 닉네임',
    required: '이용 시',
  },
  {
    kind: '결제',
    items: 'Pi 결제 식별자·트랜잭션 ID, 결제 금액·상품명·결제 시각, 결제 상태',
    required: '결제 시',
  },
  {
    kind: '자동 수집',
    items:
      '접속 IP, 브라우저·기기 정보, 방문 일시, 방문 페이지, 방문 유입 경로(앱·메인넷·일반 웹), 서비스 이용 기록, 쿠키·광고 식별자',
    required: '자동',
  },
]

/**
 * Play 스토어 빌드의 수집 항목 — Pi 계정 대신 앱 내 닉네임/프로필을 쓰고,
 * 결제는 Google Play 구매 토큰만 확인한다(카드 정보는 서비스에 오지 않는다).
 */
const PLAYSTORE_COLLECTED_ITEMS: { kind: string; items: string; required: string }[] = [
  {
    kind: '계정·프로필',
    items: '앱 내 닉네임, 앱 내 포인트·프리미엄 이용 상태',
    required: '선택',
  },
  {
    kind: '운세 입력값',
    items:
      '이름(선택), 생년월일, 출생시간(모를 경우 제외), 양력·음력 구분, 성별 — 동양사주·오늘의 운세·궁합·별자리(Big3)×오행 해석, 전생 리포트·길일(택일) 캘린더·2027 맞춤 행운 부적 추천에 사용',
    required: '선택',
  },
  {
    kind: '공유 카드',
    items: '카드 저장·공유 기능으로 만든 이미지(운세·별자리 결과 포함, 24시간 뒤 자동 정리)',
    required: '이용 시',
  },
  {
    kind: '커뮤니티 이용',
    items: '게시글·댓글 내용, 좋아요 기록, 작성 시각, 작성자 닉네임',
    required: '이용 시',
  },
  {
    kind: '결제',
    items: 'Google Play 구매 토큰·상품 ID·주문번호, 결제 금액·결제 시각, 결제 상태',
    required: '결제 시',
  },
  {
    kind: '자동 수집',
    items:
      '접속 IP, 브라우저·기기 정보, 방문 일시, 방문 페이지, 방문 유입 경로(앱·일반 웹), 서비스 이용 기록, 광고 식별자(AdMob·Android 광고 ID)',
    required: '자동',
  },
]

const COLLECTED_ITEMS = IS_PLAYSTORE ? PLAYSTORE_COLLECTED_ITEMS : PI_COLLECTED_ITEMS

const RETENTION: { item: string; period: string; basis: string }[] = [
  { item: '계정 정보·프로필', period: '회원 연결 해제 또는 삭제 요청 시까지', basis: '정보주체 동의' },
  { item: '운세 결과 기록', period: '서비스 제공 기간 (삭제 요청 시 즉시)', basis: '서비스 제공' },
  { item: '공유 카드·부적 원본 이미지', period: '업로드 후 24시간 (이후 자동 정리)', basis: '카드 저장·공유' },
  { item: '손금·관상 사진', period: '기기 안에서만 분석 (서버 미전송·미보관)', basis: '기기 내 처리' },
  { item: '행운번호 기록', period: '기기에만 보관 (브라우저 데이터 삭제 시 소멸)', basis: '기기 저장 기능' },
  { item: '2027 맞춤 행운 부적 수령 기록', period: '기기에만 보관 (브라우저 데이터 삭제 시 소멸)', basis: '기기 저장 기능' },
  { item: '커뮤니티 게시글·댓글', period: '작성자가 삭제하거나 운영 정책에 따라 삭제할 때까지', basis: '서비스 제공' },
  { item: '접속 기록(로그)', period: '3개월', basis: '통신비밀보호법' },
  { item: '결제·환불 기록', period: '5년', basis: '전자상거래법' },
  { item: '광고 쿠키', period: 'Google 정책에 따른 기간 (보통 최대 13개월)', basis: '광고 게재' },
]

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="bg-white rounded-2xl p-5 shadow-lg scroll-mt-24">
      <h2 className="text-base font-bold text-[#4c1d95] mb-3 leading-snug">{title}</h2>
      <div className="text-[#3b0764] space-y-3 leading-relaxed text-sm">{children}</div>
    </section>
  )
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-indigo-100 pb-24">
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-purple-100 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/user-profile" className="text-purple-600 hover:text-purple-800 transition">
            <ArrowLeft className="h-6 w-6" aria-hidden />
          </Link>
          <h1 className="text-lg font-bold text-purple-800">개인정보처리방침</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-4">
        <div className="bg-purple-50 rounded-2xl p-4 border border-purple-200">
          <p className="text-sm text-purple-800 leading-relaxed m-0">
            운명과 타로(이하 &lsquo;서비스&rsquo;)는 이용자의 개인정보를 소중하게 생각하며,
            「개인정보 보호법」 등 관계 법령을 준수합니다. 이 방침은 서비스가 어떤 정보를 어떤
            목적으로 수집하고, 얼마 동안 보관하며, 이용자가 자신의 정보를 어떻게 관리할 수 있는지
            설명합니다.
          </p>
          <p className="text-xs text-purple-600 mt-2 mb-0">시행일: {EFFECTIVE_DATE}</p>
        </div>

        <nav aria-label="목차" className="bg-white rounded-2xl p-5 shadow-lg">
          <h2 className="text-base font-bold text-[#4c1d95] mb-3">목차</h2>
          <ol className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm text-purple-700 list-none m-0 p-0">
            {(IS_PLAYSTORE
              ? [
                  ['#collect', '1. 수집 항목'],
                  ['#purpose', '2. 이용 목적'],
                  ['#retention', '3. 보유 기간'],
                  ['#third-party', '4. 제3자 제공'],
                  ['#outsourcing', '5. 처리 위탁'],
                  ['#cookies', '6. 쿠키·광고'],
                  ['#rights', '7. 이용자 권리'],
                  ['#destroy', '8. 파기 절차'],
                  ['#safety', '9. 안전성 확보'],
                  ['#children', '10. 아동 보호'],
                  ['#transfer', '11. 국외 이전'],
                  ['#changes', '12. 방침 변경'],
                  ['#contact', '13. 문의처'],
                  ['#play-data-safety', '14. Google Play 데이터 안전'],
                  ['#english', 'English Summary'],
                ]
              : [
                  ['#collect', '1. 수집 항목'],
                  ['#purpose', '2. 이용 목적'],
                  ['#retention', '3. 보유 기간'],
                  ['#third-party', '4. 제3자 제공'],
                  ['#outsourcing', '5. 처리 위탁'],
                  ['#cookies', '6. 쿠키·광고'],
                  ['#rights', '7. 이용자 권리'],
                  ['#destroy', '8. 파기 절차'],
                  ['#safety', '9. 안전성 확보'],
                  ['#children', '10. 아동 보호'],
                  ['#transfer', '11. 국외 이전'],
                  ['#changes', '12. 방침 변경'],
                  ['#contact', '13. 문의처'],
                  ['#english', 'English Summary'],
                ]
            ).map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  className="hover:text-purple-900 underline decoration-purple-300 underline-offset-2"
                >
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <Section id="collect" title="1. 수집하는 개인정보 항목">
          <p className="m-0">
            서비스는 아래 항목을 수집합니다. 표시된 항목이 없어도 타로·사주 열람과 같은 기본 기능은
            이용할 수 있지만, 생년월일이 없으면 사주 풀이가 정확해지지 않고, 로그인하지 않으면 포인트와
            프리미엄 혜택이 기기에만 남습니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="text-left text-[#5b21b6]">
                  <th className="border-b border-purple-200 py-2 pr-2 font-semibold">구분</th>
                  <th className="border-b border-purple-200 py-2 pr-2 font-semibold">항목</th>
                  <th className="border-b border-purple-200 py-2 font-semibold whitespace-nowrap">
                    구분
                  </th>
                </tr>
              </thead>
              <tbody>
                {COLLECTED_ITEMS.map((row) => (
                  <tr key={row.kind} className="align-top">
                    <td className="border-b border-purple-100 py-2 pr-2 font-semibold text-[#4c1d95] whitespace-nowrap">
                      {row.kind}
                    </td>
                    <td className="border-b border-purple-100 py-2 pr-2 leading-relaxed">
                      {row.items}
                    </td>
                    <td className="border-b border-purple-100 py-2 whitespace-nowrap text-[#6b5b8a]">
                      {row.required}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="m-0">
            {IS_PLAYSTORE ? (
              <>
                서비스는 주민등록번호, 여권번호, 계좌번호, 신용카드 번호를 직접 수집하지 않습니다.
                Google Play 결제는 Google이 처리하며, 서비스는 구매 확인 정보(상품 ID·구매 토큰·결제
                상태)만 전달받습니다.
              </>
            ) : (
              <>
                서비스는 주민등록번호, 여권번호, 계좌번호, 신용카드 번호를 직접 수집하지 않습니다. Pi
                결제는 Pi Network가 처리하며, 서비스는 결제 성공 여부와 금액만 전달받습니다.
              </>
            )}
          </p>
          <p className="m-0">
            별자리(Big3)×오행 해석에는 별도의 출생지 입력을 받지 않으며, 위 운세 입력값(생년월일·
            출생시간·양력/음력 구분·성별)만 이용합니다. 전생 리포트는 생년월일만, 길일(택일)
            캘린더는 생년월일·양력/음력 구분만, 2027 맞춤 행운 부적은 선택한 프로필의 생년월일·
            출생시간·양력/음력 구분·성별을 사주 계산에 이용합니다. 이번 주 행운번호 기록과 다음
            업데이트 투표는 서버로 보내지 않고 기기의 브라우저 저장소에만 저장됩니다.
          </p>
          <p className="m-0">
            손금 분석·AI 관상의 사진은 이용자의 기기 안에서만 분석하며 서버로 전송·저장하지
            않습니다. 손·얼굴 좌표를 계산하는 분석 모델(MediaPipe)만 공개 CDN에서 내려받고 사진
            자체는 외부로 보내지 않으며, 원본 사진도 저장하지 않습니다. 결과 카드나 부적 원본을
            저장·공유할 때 만들어지는 이미지만 24시간 동안 임시 보관되고, 손금·관상 결과와 전생
            리포트·길일 캘린더 결과는 서버에 저장하지 않습니다. 2027 맞춤 행운 부적을 받은 기록은
            기기의 브라우저 저장소에만 남습니다.
          </p>
        </Section>

        <Section id="purpose" title="2. 개인정보 수집 및 이용 목적">
          <ul className="m-0 pl-5 space-y-1.5 list-disc">
            <li>타로 카드 뽑기, 사주·오늘의 운세, 궁합, 꿈해몽, 별자리(Big3)×오행, 행운번호, 전생 리포트, 길일(택일) 캘린더, 손금·AI 관상, 2027 맞춤 행운 부적 결과 제공</li>
            <li>포인트·프리미엄·행운번호 등 앱 내 혜택 제공과 중복 이용 방지</li>
            <li>
              {IS_PLAYSTORE
                ? '기기 간 포인트·프리미엄 이용 상태 동기화, 닉네임 중복 확인'
                : 'Pi 로그인 사용자와 기기 간 이용 상태 연결, 닉네임 중복 확인'}
            </li>
            <li>커뮤니티 게시글·댓글 운영과 건전한 이용 환경 유지(비속어·광고성 글 제한)</li>
            <li>별자리 카드 저장·공유 이미지의 임시 보관(24시간)과 친구 궁합 초대 링크 처리</li>
            <li>방문 통계와 서비스 개선을 위한 이용 기록 분석(개인을 식별하지 않는 형태 우선)</li>
            <li>
              {IS_PLAYSTORE
                ? '광고 게재 및 광고 성과 측정(Google AdMob 등 제3자 광고 사업자)'
                : '광고 게재 및 광고 성과 측정(일반 웹: Google 애드센스, Pi Browser: Pi Developer Ad Network 보상형 광고)'}
            </li>
            <li>문의·신고 응대와 분쟁 처리, 법령상 의무 이행</li>
          </ul>
          <p className="m-0">
            수집한 정보는 위 목적 범위를 넘어 이용하지 않으며, 목적이 바뀌면 필요한 동의를 다시
            받습니다. 이용자가 입력한 생년월일은 사주·오늘의 운세·궁합·별자리(Big3)×오행·전생
            리포트·길일(택일) 캘린더·2027 맞춤 행운 부적 계산에만 쓰이고, 광고나 마케팅 문자
            발송에 사용하지 않습니다. 손금·AI 관상 사진은 기기 안에서만 분석하고 서버로 보내지
            않습니다.
          </p>
        </Section>

        <Section id="retention" title="3. 개인정보의 보유 및 이용 기간">
          <p className="m-0">
            서비스는 수집 목적이 달성되면 지체 없이 정보를 파기합니다. 다만 법령에서 보관을 요구하는
            기록은 아래 기간 동안 보관합니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="text-left text-[#5b21b6]">
                  <th className="border-b border-purple-200 py-2 pr-2 font-semibold">항목</th>
                  <th className="border-b border-purple-200 py-2 pr-2 font-semibold">보관 기간</th>
                  <th className="border-b border-purple-200 py-2 font-semibold">근거</th>
                </tr>
              </thead>
              <tbody>
                {RETENTION.map((row) => (
                  <tr key={row.item} className="align-top">
                    <td className="border-b border-purple-100 py-2 pr-2 font-semibold text-[#4c1d95]">
                      {row.item}
                    </td>
                    <td className="border-b border-purple-100 py-2 pr-2 leading-relaxed">
                      {row.period}
                    </td>
                    <td className="border-b border-purple-100 py-2 text-[#6b5b8a]">{row.basis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="third-party" title="4. 개인정보의 제3자 제공">
          <p className="m-0">
            서비스는 이용자의 개인정보를 원칙적으로 제3자에게 제공하지 않습니다. 아래 경우에만 필요한
            최소한의 정보를 제공합니다.
          </p>
          <ul className="m-0 pl-5 space-y-1.5 list-disc">
            <li>이용자가 사전에 동의한 경우(예: 커뮤니티에 닉네임과 글이 공개되는 것)</li>
            <li>
              {IS_PLAYSTORE
                ? 'Google Play 결제 처리 과정에서 Google에 구매 토큰과 상품 정보가 전달되는 경우'
                : 'Pi 결제 처리 과정에서 Pi Network에 결제 식별자와 상품 정보가 전달되는 경우'}
            </li>
            <li>법령에 따라 수사기관이 적법한 절차로 요구하는 경우</li>
          </ul>
          <p className="m-0">
            광고 사업자인 Google은 서비스 화면에 광고를 게재하며, 이 과정에서 쿠키를 통해 수집되는
            정보는 아래 6항에서 설명합니다.
          </p>
        </Section>

        <Section id="outsourcing" title="5. 개인정보 처리 위탁">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="text-left text-[#5b21b6]">
                  <th className="border-b border-purple-200 py-2 pr-2 font-semibold">수탁사</th>
                  <th className="border-b border-purple-200 py-2 pr-2 font-semibold">업무</th>
                  <th className="border-b border-purple-200 py-2 font-semibold">위치</th>
                </tr>
              </thead>
              <tbody>
                <tr className="align-top">
                  <td className="border-b border-purple-100 py-2 pr-2 font-semibold text-[#4c1d95]">
                    Vercel Inc.
                  </td>
                  <td className="border-b border-purple-100 py-2 pr-2 leading-relaxed">
                    웹사이트 호스팅·배포, 접속 로그 보관
                  </td>
                  <td className="border-b border-purple-100 py-2">미국</td>
                </tr>
                <tr className="align-top">
                  <td className="border-b border-purple-100 py-2 pr-2 font-semibold text-[#4c1d95]">
                    Supabase Inc.
                  </td>
                  <td className="border-b border-purple-100 py-2 pr-2 leading-relaxed">
                    프로필·포인트·커뮤니티 데이터베이스 운영, 공유 카드 이미지 24시간 임시 보관
                  </td>
                  <td className="border-b border-purple-100 py-2">미국</td>
                </tr>
                <tr className="align-top">
                  <td className="border-b border-purple-100 py-2 pr-2 font-semibold text-[#4c1d95]">
                    Google LLC
                  </td>
                  <td className="border-b border-purple-100 py-2 pr-2 leading-relaxed">
                    {IS_PLAYSTORE
                      ? 'Google Play 인앱 결제 처리, AdMob 광고 게재, 광고 성과 측정, 접속 통계'
                      : '애드센스 광고 게재(일반 웹), 광고 성과 측정, 접속 통계'}
                  </td>
                  <td className="border-b border-purple-100 py-2">미국</td>
                </tr>
                {!IS_PLAYSTORE && (
                  <tr className="align-top">
                    <td className="border-b border-purple-100 py-2 pr-2 font-semibold text-[#4c1d95]">
                      Pi Network (SocialChain Inc.)
                    </td>
                    <td className="border-b border-purple-100 py-2 pr-2 leading-relaxed">
                      Pi 로그인 인증, Pi 결제 처리, Pi Browser 보상형 광고(Pi Developer Ad Network) 게재
                    </td>
                    <td className="border-b border-purple-100 py-2">미국</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="m-0">
            위탁 계약 시 개인정보 보호 의무를 명시하고, 수탁사가 목적 외로 정보를 이용하지 않도록
            관리·감독합니다.
          </p>
        </Section>

        <Section
          id="cookies"
          title={
            IS_PLAYSTORE
              ? '6. 쿠키 및 제3자 광고(Google AdMob)'
              : '6. 쿠키 및 제3자 광고(Google 애드센스)'
          }
        >
          <p className="m-0">
            서비스는 로그인 상태 유지, 언어 설정, 광고 게재를 위해 쿠키를 사용합니다. 쿠키는 이용자의
            브라우저에 저장되는 작은 텍스트 파일이며, 브라우저 설정에서 언제든지 삭제하거나 차단할 수
            있습니다.
          </p>
          <p className="m-0 font-semibold text-[#4c1d95]">
            {IS_PLAYSTORE ? 'Google AdMob과 제3자 광고 사업자' : 'Google 애드센스와 제3자 광고 사업자'}
          </p>
          <ul className="m-0 pl-5 space-y-1.5 list-disc">
            <li>
              {IS_PLAYSTORE ? (
                <>
                  서비스는 Google LLC의 AdMob을 통해 앱 안에 광고를 게재합니다. 광고 게재에는 기기
                  광고 식별자(Android 광고 ID)가 사용될 수 있으며, 맞춤 광고 설정은 Android 설정의
                  ‘광고’ 메뉴에서 끌 수 있습니다.
                </>
              ) : (
                <>
                  서비스는 Google LLC의 애드센스(AdSense)를 통해 광고를 게재합니다. Google을 포함한
                  제3자 광고 사업자는 이용자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를
                  표시하기 위해 쿠키(예: DoubleClick 쿠키)를 사용할 수 있습니다.
                </>
              )}
            </li>
            <li>
              Google이 광고 쿠키를 사용함으로써 Google과 파트너는 이용자의 관심사에 맞춘 광고를
              제공할 수 있습니다. 이 사이트를 방문한 기록을 바탕으로 한 맞춤 광고는{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-700 underline underline-offset-2"
              >
                Google 광고 설정(adssettings.google.com)
              </a>
              에서 언제든지 사용 중지할 수 있습니다.
            </li>
            <li>
              제3자 광고 사업자의 맞춤 광고는{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-700 underline underline-offset-2"
              >
                aboutads.info
              </a>
              에서도 일괄적으로 거부할 수 있습니다. 다만 이 경우에도 이용자의 관심사와 무관한 광고가
              표시될 뿐, 광고 자체가 사라지지는 않습니다.
            </li>
            <li>
              쿠키를 모두 차단하면 로그인 유지·언어 설정·포인트 적립 등 일부 기능이 정상적으로
              동작하지 않을 수 있습니다.
            </li>
            {!IS_PLAYSTORE && (
              <li>
                Pi Browser·Pi 앱 래퍼 화면에서는 Google 애드센스 스크립트를 불러오지 않습니다. 이
                환경의 보상형 광고는 Pi Developer Ad Network(Pi.Ads)를 통해 게재되며, 광고 시청 기록과
                보상 지급 여부는 Pi Network와 기기 저장소에서 처리됩니다.
              </li>
            )}
            <li>
              Google의 데이터 처리 방식은{' '}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-700 underline underline-offset-2"
              >
                Google 파트너 사이트 정책
              </a>
              에서 확인할 수 있습니다.
            </li>
          </ul>
        </Section>

        <Section id="rights" title="7. 이용자의 권리와 행사 방법">
          <ul className="m-0 pl-5 space-y-1.5 list-disc">
            <li>이용자는 언제든지 자신의 개인정보를 조회·수정·삭제 요청할 수 있습니다.</li>
            <li>
              앱의 <Link href="/user-profile" className="text-purple-700 underline underline-offset-2">내 프로필</Link>{' '}
              화면에서 저장된 생년월일 목록과 닉네임을 확인하고 삭제할 수 있습니다.
            </li>
            <li>
              회원 연결 해제(탈퇴)를 원하면 아래 문의처로 닉네임과 함께 요청해 주세요. 요청을 받은
              날로부터 10일 이내에 처리 결과를 알려 드립니다.
            </li>
            <li>
              커뮤니티에 직접 작성한 글과 댓글은 앱에서 직접 삭제할 수 있으며, 삭제하면 화면에서
              즉시 보이지 않습니다.
            </li>
            <li>법정대리인은 만 14세 미만 아동을 대신해 같은 권리를 행사할 수 있습니다.</li>
          </ul>
        </Section>

        <Section id="destroy" title="8. 개인정보의 파기 절차 및 방법">
          <p className="m-0">
            파기 사유가 발생하면 내부 방침에 따라 대상 정보를 선별한 뒤 다음 방법으로 파기합니다.
            전자적 파일 형태는 복구할 수 없는 방법으로 삭제하고, 종이 문서는 분쇄하거나 소각합니다.
            법령에 따라 별도 보관하는 기록은 같은 항목만 분리해 보관 기간이 끝난 뒤 파기합니다.
          </p>
        </Section>

        <Section id="safety" title="9. 개인정보의 안전성 확보 조치">
          <ul className="m-0 pl-5 space-y-1.5 list-disc">
            <li>관리자 기능에 대한 접근 제한과 별도 인증 키 운영</li>
            <li>전송 구간 암호화(HTTPS) 적용</li>
            <li>데이터베이스 접근 권한 최소화와 정기 점검</li>
            <li>개인정보 처리 담당자 지정과 내부 점검 기록 유지</li>
          </ul>
        </Section>

        <Section id="children" title="10. 아동의 개인정보 보호">
          <p className="m-0">
            서비스는 만 14세 미만 아동을 주 대상으로 하지 않습니다. 만 14세 미만 아동이 개인정보를
            입력하려면 법정대리인의 동의가 필요하며, 동의 없이 수집된 사실을 확인하면 해당 정보를
            지체 없이 삭제합니다.
          </p>
        </Section>

        <Section id="transfer" title="11. 개인정보의 국외 이전">
          <p className="m-0">
            서비스는 호스팅·데이터베이스·광고·결제를 위해 5항의 수탁사에 정보를 이전합니다. 이전
            항목은 각 수탁사가 처리하는 업무에 필요한 범위로 한정되며, 이전 시점은 서비스 이용 시점,
            이전 방법은 정보통신망을 통한 전송입니다. 이용자는 국외 이전을 거부할 수 있으나, 이 경우
            로그인·결제·광고 표시 등 일부 기능 이용이 제한될 수 있습니다.
          </p>
        </Section>

        <Section id="changes" title="12. 개인정보처리방침의 변경">
          <p className="m-0">
            이 방침은 법령·서비스 변경에 따라 개정될 수 있습니다. 중요한 변경이 있을 때는 시행 7일
            전부터 앱 내 공지사항 페이지(<Link href="/announcements" className="text-purple-700 underline underline-offset-2">/announcements</Link>)와
            이 페이지를 통해 알리며, 이용자 권리에 중대한 변경은 30일 전에 안내합니다. 이전 방침은
            요청 시 제공합니다.
          </p>
        </Section>

        <Section id="contact" title="13. 개인정보 보호 문의처">
          <ul className="m-0 pl-5 space-y-1.5 list-disc">
            <li>개인정보 처리 담당: 운명과 타로 운영팀</li>
            <li>
              이메일:{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-purple-700 underline underline-offset-2"
              >
                {CONTACT_EMAIL}
              </a>
            </li>
            <li>응대 시간: 평일 10:00~18:00 (한국 시간), 주말·공휴일은 다음 영업일</li>
            <li>운영 사업자: 주식회사 더모아 (대표 이우열, 사업자등록번호 293-88-02200)</li>
            <li>
              사업장 주소: 경기도 성남시 분당구 성남대로343번길 10-6, 3층 3265호(정자동)
            </li>
            <li>통신판매업 신고번호: {BUSINESS_INFO.mailOrderRegistrationNumber}</li>
          </ul>
          <p className="m-0">
            개인정보 침해에 대한 신고·상담이 필요하면 개인정보침해신고센터(국번 없이 118,
            privacy.kisa.or.kr) 또는 개인정보 분쟁조정위원회(1833-6972, www.kopico.go.kr)에 문의할 수
            있습니다.
          </p>
        </Section>

        {IS_PLAYSTORE && (
          <Section id="play-data-safety" title="14. Google Play 데이터 안전 안내">
            <p className="m-0">
              Google Play의 ‘데이터 안전’ 고지에 맞추어 이 앱이 수집·이용하는 데이터를 요약합니다.
            </p>
            <ul className="m-0 pl-5 space-y-1.5 list-disc">
              <li>
                수집하는 데이터: 앱 내 닉네임, 생년월일·출생시간·성별 등 입력 정보(선택), 포인트·
                프리미엄 이용 상태, 커뮤니티 게시글·댓글, Google Play 구매 토큰·주문 정보, 앱 이용
                기록, 기기 또는 기타 ID(Android 광고 ID)
              </li>
              <li>
                이용 목적: 앱 기능 제공(운세·별자리·커뮤니티), 포인트·프리미엄 관리, 광고
                게재(AdMob), 서비스 개선·통계, 문의 응대
              </li>
              <li>
                제3자와의 공유: Google(Google Play 결제 처리·AdMob 광고), Vercel(호스팅),
                Supabase(데이터베이스) — 서비스 제공에 필요한 범위에서만 처리합니다. 개인정보를
                판매하지 않습니다.
              </li>
              <li>보안: 모든 통신은 HTTPS로 암호화하여 전송합니다.</li>
              <li>
                삭제 요청: 앱 내 ‘내 프로필’에서 저장된 프로필을 삭제할 수 있고, 계정 데이터는
                lwy090705@gmail.com으로 요청하면 10일 이내에 처리합니다.
              </li>
              <li>
                맞춤 광고: Android 설정의 ‘광고’ 메뉴에서 광고 ID를 재설정하거나 맞춤 광고를 끌 수
                있습니다.
              </li>
            </ul>
          </Section>
        )}

        <Section id="english" title="English Summary">
          <div className="space-y-2 text-[13px] leading-relaxed">
            <p className="m-0">
              This page explains how Destiny &amp; Tarot (&ldquo;the Service&rdquo;) handles personal
              information. The Korean text above is the authoritative version; this summary is for
              convenience.
            </p>
            <ul className="m-0 pl-5 space-y-1.5 list-disc">
              <li>
                <strong>What we collect:</strong>{' '}
                {IS_PLAYSTORE
                  ? 'in-app nickname, points and premium status, optional birth data (name, birth date, birth time, solar/lunar calendar, gender) used for saju, fortune, compatibility, zodiac (Big 3) × five elements, past life report, auspicious day calendar and 2027 lucky talisman readings (palm and face photos are analysed on-device only and never collected), share-card and talisman images (kept for 24 hours), community posts, Google Play purchase tokens and payment records, and automatically collected technical data (IP address, device and browser information, visit logs and source, advertising identifiers such as the Android Advertising ID).'
                  : 'Pi Network user ID and nickname, in-app points and premium status, optional birth data (name, birth date, birth time, solar/lunar calendar, gender) used for saju, fortune, compatibility, zodiac (Big 3) × five elements, past life report, auspicious day calendar and 2027 lucky talisman readings (palm and face photos are analysed on-device only and never collected), share-card and talisman images (kept for 24 hours), community posts, payment records, and automatically collected technical data (IP address, device and browser information, visit logs and source, cookies and advertising identifiers).'}
              </li>
              <li>
                <strong>Why:</strong> to provide tarot, saju, today’s fortune, compatibility, dream,
                zodiac (Big 3) × five elements, palm reading, AI face reading, auspicious day calendar,
                past life report and lucky talisman readings, to manage points and premium benefits,
                to operate the community, to measure visits, to serve ads, and to answer inquiries.
              </li>
              <li>
                <strong>Retention:</strong> account data until deletion or unlinking; share-card and talisman
                images for 24 hours; lucky-number history stays only on your device, and palm and face photos are analysed on-device only;
                access logs for 3 months; payment records for 5 years as required by Korean law.
              </li>
              <li>
                <strong>Sharing:</strong> we do not sell personal information.{' '}
                {IS_PLAYSTORE
                  ? 'Data is processed by Vercel (hosting), Supabase (database) and Google (Play billing and AdMob advertising), all located in the United States.'
                  : 'Data is processed by Vercel (hosting), Supabase (database), Google (AdSense advertising on the web) and Pi Network (login, payments and Pi Ads rewarded ads in Pi Browser), all located in the United States.'}
              </li>
              <li>
                <strong>Cookies and ads:</strong> third-party vendors, including Google, use cookies
                (such as the DoubleClick cookie) to serve ads based on prior visits to this and other
                websites. You can opt out of personalised advertising at{' '}
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-700 underline underline-offset-2"
                >
                  Google Ads Settings
                </a>{' '}
                or{' '}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-700 underline underline-offset-2"
                >
                  aboutads.info
                </a>
                {IS_PLAYSTORE
                  ? '. In the Android app ads are served through AdMob, and you can reset your advertising ID or turn off personalised ads in the Android Settings “Ads” menu.'
                  : '. In Pi Browser the Google AdSense script is not loaded; rewarded ads there are served through the Pi Developer Ad Network (Pi.Ads).'}
              </li>
              <li>
                <strong>Your rights:</strong> you may view, correct or delete your information, or ask
                us to unlink your account, by emailing{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-purple-700 underline underline-offset-2"
                >
                  {CONTACT_EMAIL}
                </a>
                . We respond within 10 days.
              </li>
            </ul>
            <p className="m-0">
              Operator: The More Co., Ltd. (Republic of Korea) · Representative: Uyeol Lee ·
              Business registration no. 293-88-02200 · Address: 3F, Room 3265, 10-6 Seongnam-daero
              343beon-gil, Bundang-gu, Seongnam-si, Gyeonggi-do, Republic of Korea · Mail-order sales
              registration no.: {BUSINESS_INFO.mailOrderRegistrationNumber} ·
              Contact: lwy090705@gmail.com
            </p>
            <p className="m-0">Effective date: 27 December 2026.</p>
          </div>
        </Section>

        <div className="text-center text-xs text-purple-500 space-x-3">
          <Link href="/terms" className="underline underline-offset-2">
            이용약관
          </Link>
          <Link href="/copyright" className="underline underline-offset-2">
            저작권 안내
          </Link>
          <Link href="/" className="underline underline-offset-2">
            홈으로
          </Link>
        </div>
      </main>
    </div>
  )
}
