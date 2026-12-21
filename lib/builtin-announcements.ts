import type { Language } from '@/lib/i18n'

/**
 * 기본 게시 공지 — 코드에 들어 있는 공지 목록 (Google Play 빌드용).
 *
 * `/announcements` 페이지는 원래 기기(localStorage)에 저장된 공지만 보여 주어 처음 방문한
 * 사람·검색용 크롤러에게는 비어 있었다. 그래서 모든 방문자에게 항상 보이는 기본 공지는
 * 이 파일에 둔다(DB·JSON 없음). Google Play 빌드 문구는 Pi를 언급하지 않는다.
 */
export interface BuiltinAnnouncement {
  id: string
  title: string
  content: string
  /** ISO 시각 — 목록의 날짜 표시에 쓰인다. */
  createdAt: string
  isNew: boolean
}

const KO: BuiltinAnnouncement[] = [
  {
    id: 'legal-update-2026-12-20',
    title: '이용약관·개인정보처리방침 개정 및 별자리(Big3)×오행 안내',
    createdAt: '2026-12-20T21:30:00+09:00',
    isNew: true,
    content: `운명과 타로의 이용약관·개인정보처리방침·이용 가이드를 최신 기능에 맞게 정비했습니다.

1. 이용약관 개정
• 사업자 정보(상호·대표자·사업자등록번호·사업장 주소·고객 문의)를 표기했습니다.
• 앱 내 포인트와 유료 상품(프리미엄 이용권·포인트 충전)의 가격과 포인트 적립·사용 기준을 실제 운영 내용에 맞게 정리했습니다.
• 청약철회 및 환불 기준(Google Play 환불 정책 포함)을 추가했습니다.
• 서비스 내용에 별자리(Big3)×오행, 이번 주 행운번호, 꿈해몽, 전생 리포트·행운 부적·손금·AI 관상·길일 캘린더를 반영했습니다.

2. 개인정보처리방침 개정 (시행일 2026년 12월 20일)
• 별자리(Big3)×오행 해석에 사용하는 입력값(생년월일·출생시간·양력/음력·성별, 출생지 미수집)과 이용 목적을 명시했습니다.
• Google Play 인앱 결제·AdMob 광고 처리 위탁 범위와 공유 카드 이미지의 임시 보관(24시간)을 반영하고, Google Play 데이터 안전 안내를 추가했습니다.
• 공지 안내 경로를 공지사항 페이지(/announcements)로 맞췄습니다.

3. 이용 가이드 보강
• 사주·운세 가이드에 타로 리딩(원카드·쓰리카드·5카드), 이번 주 행운번호, 별자리(Big3)×오행, v4.0 새 기능의 이용 방법을 추가했습니다.
• 별자리(Big3)×오행의 계산 기준과 결과 읽는 법을 정리한 ‘별자리 가이드’(/zodiac-guide)를 새로 열었습니다.
• 홈 화면의 ‘이용 방법’에도 새 기능 4가지를 추가했습니다.

4. 새 기능 안내
• 별자리(Big3)×오행: 서양의 태양·달·상승 별자리와 동양의 오행을 함께 풀어 보는 교차 분석입니다. 홈의 별자리 카드에서 바로 이용할 수 있으며, 카드 저장·친구 궁합 비교를 지원합니다.
• v4.0 새 기능: 홈의 ‘프리미엄’ 카드에서 전생 리포트(24종 · 20P), 2027 맞춤 행운 부적 12종(50P·100P), 사진 판독 손금 분석(30P), 길일 캘린더(20P), AI 관상(30P)을 바로 이용할 수 있습니다. 손금·관상 사진은 기기 안에서만 분석합니다. 새로 가입한 분에게는 신규 가입 보너스 +30P를 1회 지급합니다.
• 별자리×오행 카테고리 카드가 딥 청록(틸) & 골드 테마로 바뀌었습니다.

자세한 내용은 이용약관(/terms), 개인정보처리방침(/privacy), 이용 가이드(/guide), 별자리 가이드(/zodiac-guide)에서 확인해 주세요.
문의: lwy090705@gmail.com (평일 10:00~18:00, 한국 시간)`,
  },
]

const EN: BuiltinAnnouncement[] = [
  {
    id: 'legal-update-2026-12-20',
    title: 'Terms, Privacy Policy and guides updated · Zodiac (Big 3) × Five Elements',
    createdAt: '2026-12-20T21:30:00+09:00',
    isNew: true,
    content: `We have updated the Terms of Service, Privacy Policy and guides of Destiny & Tarot to match the latest features.

1. Terms of Service
• Business information (company, representative, business registration no., address, contact) is now shown.
• In-app points and paid products (Premium pass, point top-ups) and how points are earned and spent are described as operated.
• Withdrawal and refund rules (including Google Play refund policy) have been added.
• The service description now includes Zodiac (Big 3) × Five Elements, weekly lucky numbers, the dream dictionary and the v4.0 features: Past Life Report, 2027 Lucky Talisman, Palm Reading, AI Face Reading and Auspicious Day Calendar.

2. Privacy Policy (effective 20 December 2026)
• The inputs used for Zodiac (Big 3) × Five Elements readings (birth date, birth time, solar/lunar, gender — no birth place is collected) and their purpose are stated.
• Google Play billing and AdMob advertising processors, the 24-hour temporary storage of share-card images, and a Google Play Data Safety notice are reflected.
• Notice references now point to the Announcements page (/announcements).

3. Guides
• The Saju guide now covers tarot readings (One, Three, Five cards), weekly lucky numbers, Zodiac (Big 3) × Five Elements and the v4.0 features.
• A new Zodiac guide (/zodiac-guide) explains the calculation basis and how to read the chart.
• The home “How to use” section now includes the four new features.

4. New features
• Zodiac (Big 3) × Five Elements: a cross chart of the Western Sun, Moon and Rising signs with the Eastern five elements, available from the home zodiac card, with card saving and friend comparison.
• v4.0 new features: from the home “Premium” card, use the Past Life Report (24 types · 20P), 12 personalized 2027 Lucky Talismans (50P / 100P points), photo-based Palm Reading (30P), the Auspicious Day Calendar (20P) and AI Face Reading (30P). Palm and face photos are analysed on your device only. New members receive a one-time +30P sign-up bonus.
• The Zodiac category card now uses a deep teal & gold theme.

See Terms (/terms), Privacy Policy (/privacy), the guide (/guide) and the Zodiac guide (/zodiac-guide) for details.
Contact: lwy090705@gmail.com (weekdays 10:00–18:00 KST)`,
  },
]

export function getBuiltinAnnouncements(language: Language): BuiltinAnnouncement[] {
  return language === 'ko' ? KO : EN
}
