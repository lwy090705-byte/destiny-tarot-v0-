import type { Language } from '@/lib/i18n'

/**
 * 기본 게시 공지 — 코드에 들어 있는 공지 목록.
 *
 * 이 앱의 `/announcements` 페이지는 원래 기기(localStorage)에 저장된 공지만 보여 주어,
 * 처음 방문한 사람·검색·심사용 크롤러에게는 “공지사항이 없습니다”로 비어 있었다.
 * 그래서 모든 방문자에게 항상 보이는 공지는 이 파일(코드)에 둔다 — DB·JSON 파일 없음.
 * 아래 목록이 localStorage 공지보다 먼저(최신순 맨 위) 표시된다.
 *
 * 새 공지를 게시할 때는 `BUILTIN_ANNOUNCEMENTS[language]` 배열 맨 앞에 추가한다.
 * 실제로 배포된 기능만 적는다(미배포 기능은 예고만 하거나 넣지 않는다).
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
• 앱 내 재화와 유료 상품(프리미엄 이용권·포인트 충전·후원하기)의 가격과 포인트 적립·사용 기준을 실제 운영 내용에 맞게 정리했습니다.
• 청약철회 및 환불 기준을 추가했습니다.
• 운영 주체와 고객 문의처(운명과 타로 운영팀 · lwy090705@gmail.com)를 안내했습니다.
• 서비스 내용에 별자리(Big3)×오행, 이번 주 행운번호, 꿈해몽, 다음 업데이트 투표를 반영했습니다.

2. 개인정보처리방침 개정 (시행일 2026년 12월 20일)
• 별자리(Big3)×오행 해석에 사용하는 입력값(생년월일·출생시간·양력/음력·성별, 출생지 미수집)과 이용 목적을 명시했습니다.
• 광고·결제 처리 위탁 범위와 공유 카드 이미지의 임시 보관(24시간)을 반영했습니다.
• 공지 안내 경로를 공지사항 페이지(/announcements)로 맞췄습니다.

3. 이용 가이드 보강
• 사주·운세 가이드에 타로 리딩(원카드·쓰리카드·파이브카드), 이번 주 행운번호, 별자리(Big3)×오행, 다음 업데이트 투표의 이용 방법을 추가했습니다.
• 별자리(Big3)×오행의 계산 기준과 결과 읽는 법을 정리한 ‘별자리 가이드’(/zodiac-guide)를 새로 열었습니다.
• 홈 화면의 ‘이용 방법’에도 새 기능 4가지를 추가했습니다.

4. 새 기능 안내
• 별자리(Big3)×오행: 서양의 태양·달·상승 별자리와 동양의 오행을 함께 풀어 보는 교차 분석입니다. 홈의 별자리 카드에서 바로 이용할 수 있으며, 카드 저장·친구 궁합 비교를 지원합니다.
• 다음 업데이트 투표: 홈의 ‘연말 3연타 업데이트’에서 다음에 먼저 열릴 기능(선택형 손금 · 길일(택일) 캘린더 · AI 관상)을 직접 투표할 수 있습니다. 투표는 1인 1회이며 이 기기에만 저장됩니다.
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
• In-app currency and paid products (Premium pass, point top-ups, donations) and how points are earned and spent are described as operated.
• Withdrawal and refund rules have been added.
• The operator and contact details (Destiny & Tarot Operations Team · lwy090705@gmail.com) are now stated.
• The service description now includes Zodiac (Big 3) × Five Elements, weekly lucky numbers, the dream dictionary and the next-update vote.

2. Privacy Policy (effective 20 December 2026)
• The inputs used for Zodiac (Big 3) × Five Elements readings (birth date, birth time, solar/lunar, gender — no birth place is collected) and their purpose are stated.
• Advertising and payment processors and the 24-hour temporary storage of share-card images are reflected.
• Notice references now point to the Announcements page (/announcements).

3. Guides
• The Saju guide now covers tarot readings (One, Three, Five cards), weekly lucky numbers, Zodiac (Big 3) × Five Elements and the next-update vote.
• A new Zodiac guide (/zodiac-guide) explains the calculation basis and how to read the chart.
• The home “How to use” section now includes the four new features.

4. New features
• Zodiac (Big 3) × Five Elements: a cross chart of the Western Sun, Moon and Rising signs with the Eastern five elements, available from the home zodiac card, with card saving and friend comparison.
• Next-update vote: in the home “Year-End Triple Update” card, vote for the feature to open first (Pick-based Palm Reading, Auspicious Day Calendar, AI Face Reading). One vote per device.
• The Zodiac category card now uses a deep teal & gold theme.

See Terms (/terms), Privacy Policy (/privacy), the guide (/guide) and the Zodiac guide (/zodiac-guide) for details.
Contact: lwy090705@gmail.com (weekdays 10:00–18:00 KST)`,
  },
]

export function getBuiltinAnnouncements(language: Language): BuiltinAnnouncement[] {
  return language === 'ko' ? KO : EN
}
