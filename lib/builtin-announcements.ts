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
    id: 'v4-launch-2026-12-27',
    title: '🎉 2026. 12. 27. v4.0 업데이트 — 손금·AI 관상·길일 캘린더·전생 리포트·2027 맞춤 행운 부적',
    createdAt: '2026-12-27T00:00:00+09:00',
    isNew: true,
    content: `운명과 타로 v4.0 업데이트가 2026년 12월 27일에 열립니다. 이번 업데이트에서 새로 열리는 기능과 바뀌는 기준을 안내드립니다.

1. v4.0 새 기능 5종
• 손금 분석 — 사진을 찍거나 앨범에서 고르면 기기 안에서 바로 분석해 손형·손가락 비율·엄지 각도와 생명선·감정선·두뇌선을 풀이해 보여 줍니다. 사진은 기기 안에서만 분석하며 서버로 보내지 않고, 원본 사진도 저장하지 않습니다.
• AI 관상 — 카메라 가이드에 맞춰 얼굴을 촬영하거나 얼굴형·눈매·코·입·턱선을 직접 골라 얼굴형과 오행상(목·화·토·금·수)을 봅니다. 사진은 기기 안에서만 분석합니다.
• 길일(택일) 캘린더 — 정밀 만세력으로 내 사주를 반영해 계약·이사·개업·결혼·여행에 좋은 날의 점수와 이유를 알려 줍니다.
• 전생 리포트 — 생년월일로 24종 전생 아르카나 중 나의 전생 유형을 찾아 이야기와 2027 조언을 보여 줍니다.
• 2027 맞춤 행운 부적 — 내 사주에 맞는 12종(오행 5종·수호동물 5종·스페셜 2종) 중 하나를 골라 1080×1920 원본 이미지로 받습니다.

2. 이용 가격
• 전생 리포트 20P · 길일 캘린더 30P · 손금 분석 30P · AI 관상 30P · 2027 맞춤 행운 부적 50P·100P
• 프리미엄 이용 중에는 이러한 분석에 포인트가 차감되지 않으며, 신규 가입 시 +30P 보너스를 한 번 지급합니다.

3. 약관·개인정보처리방침·이용방법 개정 (시행일 2026년 12월 27일)
• 이용약관에 v4.0 새 기능과 포인트·결제 기준, 재미·참고용 면책(의료·법률·투자 조언 아님)을 반영했습니다.
• 개인정보처리방침에 손금·관상 사진의 기기 내 처리(서버 미전송), 길일·전생·부적에 쓰는 입력값(생년월일·출생시간·양력/음력·성별), 공유 카드 이미지의 24시간 임시 보관을 명시했습니다.
• 이용 가이드(/guide)와 홈의 이용 방법에 v4.0 새 기능 5종의 이용 방법과 주의사항을 추가했습니다.

※ 손금·관상·전생·길일·부적은 전통 해석과 상징에 기반한 재미·참고용 콘텐츠이며, 의료·법률·투자 등의 전문적 조언이 아닙니다.

자세한 내용은 이용약관(/terms), 개인정보처리방침(/privacy), 이용 가이드(/guide)에서 확인해 주세요.
문의: lwy090705@gmail.com (평일 10:00~18:00, 한국 시간)`,
  },
  {
    id: 'legal-update-2026-12-20',
    title: '이용약관·개인정보처리방침 개정 및 별자리(Big3)×오행 안내',
    createdAt: '2026-12-20T21:30:00+09:00',
    isNew: false,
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
• v4.0 새 기능: 홈의 ‘프리미엄’ 카드에서 전생 리포트(24종 · 20P), 2027 맞춤 행운 부적 12종(50P·100P), 사진 판독 손금 분석(30P), 길일 캘린더(30P), AI 관상(30P)을 바로 이용할 수 있습니다. 손금·관상 사진은 기기 안에서만 분석합니다. 새로 가입한 분에게는 신규 가입 보너스 +30P를 1회 지급합니다.
• 별자리×오행 카테고리 카드가 딥 청록(틸) & 골드 테마로 바뀌었습니다.

자세한 내용은 이용약관(/terms), 개인정보처리방침(/privacy), 이용 가이드(/guide), 별자리 가이드(/zodiac-guide)에서 확인해 주세요.
문의: lwy090705@gmail.com (평일 10:00~18:00, 한국 시간)`,
  },
]

const EN: BuiltinAnnouncement[] = [
  {
    id: 'v4-launch-2026-12-27',
    title: '🎉 v4.0 update of 27 December 2026 — Palm Reading · AI Face Reading · Auspicious Day Calendar · Past Life Report · 2027 Lucky Talisman',
    createdAt: '2026-12-27T00:00:00+09:00',
    isNew: true,
    content: `Destiny & Tarot v4.0 opens on 27 December 2026. Here is what is new and what changes.

1. Five new v4.0 features
• Palm Reading — take a photo or choose one from your album, and it is analysed on your device right away to read your hand shape, finger ratio, thumb angle and the life, heart and head lines. Photos are analysed on your device only, never sent to a server, and the original photo is not stored.
• AI Face Reading — follow the camera guide or choose face shape, eyes, nose, mouth and jaw yourself to see your face type and five-element reading (wood, fire, earth, metal, water). Photos are analysed on your device only.
• Auspicious Day Calendar — uses the precision lunar-calendar engine and your saju to score the best days for contracts, moving, opening a business, weddings and travel, with the reasons why.
• Past Life Report — finds your past-life type among 24 arcana from your birth date and shows its story and 2027 advice.
• 2027 Lucky Talisman — pick one of 12 talismans matched to your saju (five elements 5, guardian animals 5, special 2) and get the 1080×1920 original image.

2. Prices
• Past Life Report 20P · Auspicious Day Calendar 30P · Palm Reading 30P · AI Face Reading 30P · 2027 Lucky Talisman 50P / 100P
• While a premium pass is active, none of these readings deduct points; new members receive a one-time +30P sign-up bonus.

3. Terms, Privacy Policy and guide revised (effective 27 December 2026)
• The Terms now cover the v4.0 features, points and payment rules, and the fun/reference disclaimer (not medical, legal or investment advice).
• The Privacy Policy now states that palm and face photos are processed on your device (never sent to a server), the inputs used for the auspicious calendar, past life report and talisman (birth date, birth time, solar/lunar calendar, gender), and the 24-hour temporary storage of share-card images.
• The guide (/guide) and the home “How to use” section now explain how to use the five v4.0 features and their cautions.

Note: palm reading, face reading, the past life report, the auspicious day calendar and talismans are for fun and reference, based on traditional readings and symbols; they are not professional medical, legal or investment advice.

See Terms (/terms), Privacy Policy (/privacy) and the guide (/guide) for details.
Contact: lwy090705@gmail.com (weekdays 10:00–18:00 KST)`,
  },
  {
    id: 'legal-update-2026-12-20',
    title: 'Terms, Privacy Policy and guides updated · Zodiac (Big 3) × Five Elements',
    createdAt: '2026-12-20T21:30:00+09:00',
    isNew: false,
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
• v4.0 new features: from the home “Premium” card, use the Past Life Report (24 types · 20P), 12 personalized 2027 Lucky Talismans (50P / 100P points), photo-based Palm Reading (30P), the Auspicious Day Calendar (30P) and AI Face Reading (30P). Palm and face photos are analysed on your device only. New members receive a one-time +30P sign-up bonus.
• The Zodiac category card now uses a deep teal & gold theme.

See Terms (/terms), Privacy Policy (/privacy), the guide (/guide) and the Zodiac guide (/zodiac-guide) for details.
Contact: lwy090705@gmail.com (weekdays 10:00–18:00 KST)`,
  },
]

export function getBuiltinAnnouncements(language: Language): BuiltinAnnouncement[] {
  return language === 'ko' ? KO : EN
}
