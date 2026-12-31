//
// 언어팩은 **한국어만 정적 import**하고, 나머지 11개는 그 언어를 고를 때
// `loadLanguagePack()`이 동적 import로 받아 온다. 예전에는 모든 언어팩을 한 번에
// 정적 import해서 방문마다 쓰지도 않는 언어 문자열을 내려받았다
// (2026-12-12 실측: 초기 JS 1.27MB 전송). 첫 화면 번들에서 빠지고,
// 사용자가 언어를 바꿀 때만 그 언어 파일을 받는다.
import { getCopyrightBodies } from './i18n/copyright-bodies'
import { getPagesMisc } from './i18n/pages-misc-i18n'
import { getPointsShop } from './i18n/points-shop-i18n'
import { resolveTranslation } from './i18n/resolve-translation'
import { getModalOverlay } from './i18n/packs/modal-overlay'
import { getDreamMessages } from './i18n/dream-i18n'
import { getV35Messages } from './i18n/v35-i18n'
import { getLuckyMessages } from './i18n/lucky-i18n'
import { getNewYear2027Messages } from './i18n/new-year-2027-i18n'
import { getDeepReadingMessages } from './i18n/deep-reading-i18n'
import { getTarotPeriodMessages } from './i18n/tarot-period-i18n'
import { getTarotUpgradeMessages } from './i18n/tarot-deep-upgrade-i18n'
import { getMainnetMigrationMessages } from './i18n/mainnet-migration-i18n'
import { getPastLifeMessages, loadPastLifeMessages } from './i18n/past-life'
import { getTalismanMessages } from './i18n/talisman'
import { getZodiacEastWestMessages } from './i18n/zodiac-eastwest'
import { getZodiacEastWestRichKo, loadZodiacEastWestRichMessages } from './i18n/zodiac-eastwest/rich-load'
import { getPalmReadingMessages } from './i18n/palm-reading'
import { getFaceEntryMessages } from './i18n/face-entry-i18n'
import { getYearEndTeaserMessages } from './i18n/year-end-teaser'
import { getLegacyLockMessages } from './i18n/legacy-lock-i18n'
import { getAuspiciousCalendarMessages, loadAuspiciousCalendarMessages } from './i18n/auspicious-calendar'
// ✦ v4.0 본진 홈 ‘프리미엄’ 박스 제목·무료 배지 — 17개국어
import { getHomeV4CardsMessages } from './i18n/home-v4-cards-i18n'
// 🎁 1/1 완성본 투표 결과 감사 팝업(B안 v2) — 17개국어
import { getVoteThanksMessages } from './i18n/vote-thanks-i18n'
// ✨ Pi 앱 쇼케이스(/pi-apps) · 하단바 `Pi 앱` · 프로필 추천 카드 — 17개국어
import { getPiAppsMessages } from './i18n/pi-apps-i18n'

export { resolveTranslation } from './i18n/resolve-translation'

export const ALL_LANGUAGES = [
  'ko',
  'en',
  'ja',
  'zh',
  'es',
  'fr',
  'de',
  'pt',
  'hi',
  'vi',
  'th',
  'id',
  'tl',
  'tr',
  'ar',
  'bn',
  'ru',
] as const
export type Language = (typeof ALL_LANGUAGES)[number]

export const languages: { id: Language; label: string; flag: string }[] = [
  { id: 'ko', label: '한국어', flag: '🇰🇷' },
  { id: 'en', label: 'English', flag: '🇺🇸' },
  { id: 'ja', label: '日本語', flag: '🇯🇵' },
  { id: 'zh', label: '中文', flag: '🇨🇳' },
  { id: 'es', label: 'Español', flag: '🇪🇸' },
  { id: 'fr', label: 'Français', flag: '🇫🇷' },
  { id: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { id: 'pt', label: 'Português', flag: '🇵🇹' },
  { id: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { id: 'vi', label: 'Tiếng Việt', flag: '🇻🇳' },
  { id: 'th', label: 'ไทย', flag: '🇹🇭' },
  { id: 'id', label: 'Indonesia', flag: '🇮🇩' },
  { id: 'tl', label: 'Filipino', flag: '🇵🇭' },
  { id: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { id: 'ar', label: 'العربية', flag: '🇸🇦' },
  { id: 'bn', label: 'বাংলা', flag: '🇧🇩' },
  { id: 'ru', label: 'Русский', flag: '🇷🇺' },
]

export const koTranslations: Record<string, string> = {
    // Header
    'app.title': '운명과 타로',

    // Profile
    'profile.title': '저장된 생년월일 목록',
    'profile.name': '이름',
    'profile.namePlaceholder': '이름 입력',
    'profile.add': '저장',
    'profile.solar': '양력',
    'profile.lunar': '음력',
    'profile.hourUnknown': '모름 (시주 없이 계산)',
    'profile.gender': '성별',
    'profile.male': '남성',
    'profile.female': '여성',
    'profile.readOnly': '저장된 프로필',
    'profile.defaultDisplayName': '사용자',

    // Community categories
    'community.category.tarot': '타로',
    'community.category.saju': '사주',
    'community.category.compatibility': '궁합',
    'community.category.fortune': '운세',
    'community.category.other': '기타',

    // Category
    'category.title': '카테고리 선택',
    'category.myungli': '동양사주',
    'category.daily': '오늘의 운세',
    'category.tarot': '타로',
    'category.compatibility': '궁합',
    'category.mbti': 'MBTI',

    // Usage guide
    'usageGuide.title': '이용 방법',
    'usageGuide.intro': '원하는 카테고리를 선택한 후 아래 안내에 따라 정보를 입력하거나 원하는 항목을 선택해주세요.',
    'usageGuide.myungliLabel': '동양사주',
    'usageGuide.myungliDesc': '생년월일을 바탕으로 성격, 재물운, 직업운, 애정운 등을 분석합니다.',
    'usageGuide.dailyLabel': '오늘의 운세',
    'usageGuide.dailyDesc': '생년월일을 바탕으로 오늘의 운세와 하루의 흐름을 분석합니다.',
    'usageGuide.compatibilityLabel': '궁합',
    'usageGuide.compatibilityDesc': '두 사람의 생년월일을 바탕으로 성향과 궁합을 분석합니다.',
    'usageGuide.tarotLabel': '타로',
    'usageGuide.tarotDesc': '타로카드를 통해 현재 상황과 미래의 가능성을 해석합니다.',
    'usageGuide.mbtiLabel': 'MBTI',
    'usageGuide.mbtiDesc': '질문을 통해 성격 유형과 특징을 분석합니다.',
    'usageGuide.noticeLabel': '안내',
    'usageGuide.noticeDesc': '본 서비스의 결과는 참고용으로 제공되며, 실제 상황과 차이가 있을 수 있습니다.',
    'usageGuide.sajuDailyCompatLabel': '동양사주 / 오늘의 운세 / 궁합',
    'usageGuide.sajuDailyCompatDesc': '생년월일 등 필요한 정보를 입력하면 분석 결과를 확인할 수 있습니다.',
    'usageGuide.close': '창닫기',

    // Home feature buttons
    'home.buttons.usageGuide': '이용방법',
    'home.buttons.announcements': '공지사항',
    'home.guideShowAgain': '안내글 다시 보기',
    'intro.skip': '건너뛰기',
    'intro.videoLabel': '앱 인트로 영상',
    'intro.soundOn': '소리 켜기',
    'intro.mute': '음소거',
    'pi.signIn': 'Pi 로그인',
    'pi.signingIn': '로그인 중…',
    'pi.signOut': 'Pi 로그아웃',
    
    // MBTI
    'mbti.title': 'MBTI 성격 테스트',
    'mbti.start': '테스트 시작',
    'mbti.restart': '다시 테스트',
    'mbti.question': '질문',
    'mbti.progress': '진행률',
    'mbti.result': '결과',
    'mbti.yourType': '당신의 MBTI는',
    'mbti.personality': '성격 특성',
    'mbti.strengths': '강점',
    'mbti.weaknesses': '약점',
    'mbti.loveStyle': '연애 스타일',
    'mbti.career': '직업 성향',
    'mbti.compatibility': 'MBTI 궁합',
    'mbti.bestMatch': '최고의 궁합',
    'mbti.goodMatch': '좋은 궁합',
    'mbti.checkCompatibility': '궁합 확인하기',
    'mbti.detailedReport': '상세 분석 리포트',
    'mbti.premiumRequired': '프리미엄 콘텐츠',
    'mbti.unlockWith': '포인트로 잠금해제',
    'mbti.points': 'P',
    'mbti.testRequired': '먼저 MBTI 테스트를 완료해주세요.',
    'mbti.insufficientPoints': '포인트가 부족합니다. (현재: {current}P, 필요: {required}P)',
    'mbti.subtitle': '12개의 질문으로 알아보는 나의 성격 유형',
    'mbti.features': '강점, 약점, 연애 스타일, 직업 성향까지!',
    'mbti.loading': 'Loading...',
    'mbti.featurePersonality': '성격 분석',
    'mbti.featureLoveStyle': '연애 스타일',
    'mbti.featureCareer': '직업 성향',
    'mbti.featureCompatibilityShort': 'MBTI 궁합',
    'mbti.unlockForPoints': '10P로 잠금해제',
    'mbti.compatPremiumTeaser': '궁합 상세 분석은 프리미엄 콘텐츠입니다',
    'mbti.compatScoreStrong': '궁합 점수:',
    'mbti.detailedTeaserTitle': '상세 분석 리포트',
    'mbti.detailedTeaserDesc': '성격의 깊은 분석, 숨겨진 특성, 성장 방향...',
    'mbti.detailedFullTitle': '상세 분석 리포트',
    'mbti.detailedHidden': '숨겨진 특성:',
    'mbti.detailedHiddenBody':
      '{type}형은 겉으로 보이는 것과 달리 내면에 깊은 감수성을 가지고 있습니다. 혼자만의 시간에 진정한 자아를 발견하며, 창의적인 아이디어가 샘솟습니다.',
    'mbti.detailedGrowth': '성장 방향:',
    'mbti.detailedGrowthBody':
      '자신의 감정을 더 솔직하게 표현하는 연습을 해보세요. 새로운 경험에 열린 마음을 가지면 더 큰 성장을 이룰 수 있습니다.',
    'mbti.detailedStress': '스트레스 관리:',
    'mbti.detailedStressBody':
      '{type}형은 과도한 사회적 상황이나 예측 불가능한 변화에 스트레스를 받을 수 있습니다. 규칙적인 휴식과 취미 활동으로 균형을 유지하세요.',
    'mbti.personalityCoreTitle': '핵심 성격 특성',
    'mbti.commStyleTitle': '소통 스타일',
    'mbti.growthDirectionTitle': '성장 방향',
    'mbti.growthDirectionBody':
      '자신의 약점을 인식하고 그것을 개선하려는 노력이 중요합니다. 강점을 더욱 발전시키면서 동시에 약점을 보완하는 전략을 세우세요. 주변 사람들의 피드백을 열린 마음으로 받아들이고 계속 배우고 성장하세요.',
    'mbti.lovePageTitle': '{type}의 연애 스타일',
    'mbti.loveTendencyTitle': '연애 성향',
    'mbti.emotionExpressTitle': '감정 표현 방식',
    'mbti.relationshipStrengthTitle': '관계 강점',
    'mbti.relationshipStrengthBody':
      '당신의 {type} 성향은 {match}과 특히 잘 맞습니다. 공통점을 찾아 깊은 유대감을 형성하세요.',
    'mbti.cautionTitle': '주의할 점',
    'mbti.cautionBody':
      '상대방의 감정과 필요를 이해하려고 노력하세요. 항상 상대방의 입장에서 생각하고, 작은 것들에 감사하며 자주 표현하는 것이 좋습니다.',
    'mbti.careerPageTitle': '{type}의 직업 성향',
    'mbti.recommendedJobsTitle': '추천 직업',
    'mbti.workStyleTitle': '업무 스타일',
    'mbti.leadershipStyleTitle': '리더십 성향',
    'mbti.careerAdviceTitle': '경력 조언',
    'mbti.careerAdviceBody':
      '당신의 강점을 활용할 수 있는 역할을 찾으세요. 약점을 보완하기 위해 지속적인 자기 개발을 하고, 멘토나 동료로부터 배우는 것을 게을리하지 마세요.',
    'mbti.compatPageTitle': 'MBTI 궁합 분석',
    'mbti.selectPartnerTitle': '상대 MBTI 선택',
    'mbti.scoreUnit': '점',
    'mbti.compatPremiumLockedTitle': '상세 분석은 프리미엄 콘텐츠입니다',
    'mbti.strengthsTogetherTitle': '함께했을 때 강점',
    'mbti.strengthsTogetherLead': '서로의 다른 점을 보완하며 함께 성장할 수 있습니다.',
    'mbti.conflictRiskTitle': '갈등 위험 요소',
    'mbti.conflictRiskBody':
      '서로 다른 가치관이 충돌할 수 있습니다. 상대방의 관점을 이해하려 노력하고, 충돌 시 차분하게 대화하는 것이 중요합니다.',
    'mbti.communicationTipsTitle': '소통 팁',
    'mbti.communicationTipsBody':
      '명확하고 정직한 소통을 유지하세요. 상대방의 말을 경청하고, 자신의 감정과 생각을 분명히 표현하는 것이 관계를 발전시킵니다.',
    'mbti.compatPairPrefix': '{a}와 {b}의 조합은',

    // Date
    'date.calendar': '달력',
    'date.select': '날짜 선택',
    'date.year': '년',
    'date.month': '월',
    'date.day': '일',
    'date.hour': '시간 선택',

    // Fortune Type
    'fortune.type': '운세 종류',
    'fortune.lifetime': '평생운',
    'fortune.yearly': '한해운',
    'fortune.monthly': '월별운세',
    'fortune.daily': '오늘의 운세',

    // Fortune Category
    'fortune.category': '운세 카테고리',
    'fortune.total': '총운',
    'fortune.wealth': '재물운',
    'fortune.business': '사업운',
    'fortune.love': '애정운',
    'fortune.relationships': '대인운',
    'fortune.health': '건강운',
    'fortune.generateError': '운세를 생성할 수 없습니다. 잠시 후 다시 시도해주세요.',
    'fortune.dailyColorStrong': '🎨 색상:',
    'fortune.dailyNumberStrong': '🔢 숫자:',

    // Buttons
    'button.viewFortune': '운세 보기',
    'button.viewDailyFortune': '오늘의 운세 보기',
    'button.back': '뒤로가기',
    'button.again': '다시 보기',
    'button.selectCards': '카드를 선택해 주세요',
    'button.viewReading': '리딩 결과 보기',
    'button.selectAgain': '카드 5장 선택',

    // Saju
    'saju.title': '사주(四柱)',
    'saju.yearPillar': '년주',
    'saju.monthPillar': '월주',
    'saju.dayPillar': '일주(主)',
    'saju.hourPillar': '시주',
    'saju.yearDesc': '년주(年柱): 조상의 영향, 어린 시절',
    'saju.monthDesc': '월주(月主): 부모의 영향, 사회생활',
    'saju.dayDesc': '일주(日柱): 본인의 운명, 가장 중요함',
    'saju.hourDesc': '시주(時柱): 자식의 영향, 노년',

    // Five Elements
    'elements.title': '오행 분석(五行)',
    'elements.main': '주요 오행',
    'elements.wood': '목(木)',
    'elements.fire': '화(火)',
    'elements.earth': '토(土)',
    'elements.metal': '금(金)',
    'elements.water': '수(水)',
    'elements.luckyColor': '길한 색상',
    'elements.luckyNumber': '길한 숫자',
    'elements.luckyDirection': '길한 방향',

    // Tarot
    'tarot.selectTitle': '카드 선택',
    'tarot.selected': '장 선택됨',
    'tarot.yourReading': '당신의 리딩',
    'tarot.type.yearly': '연간 타로',
    'tarot.type.monthly': '이달의 타로',
    'tarot.type.daily': '오늘의 타로',
    'tarot.type.wish': '소원 타로',
    'tarot.type.yearly.desc': '12장으로 한 해의 흐름을 읽습니다',
    'tarot.type.monthly.desc': '7장으로 이달의 7가지 영역을 봅니다',
    'tarot.type.daily.desc': '3장으로 과거·현재·미래를 읽습니다',
    'tarot.type.wish.desc': '원하는 것을 마음속에 떠올리고 카드 1장을 선택하세요',
    'tarot.select.prompt.yearly': '카드 12장을 선택해 주세요',
    'tarot.select.prompt.monthly': '카드 7장을 선택해 주세요',
    'tarot.select.prompt.daily': '카드 3장을 선택해 주세요',
    'tarot.select.prompt.wish': '마음속 소원을 떠올리고 카드 1장을 선택해 주세요',
    'tarot.month.label': '월',
    'tarot.wish.title': '소원 카드',
    'tarot.wish.message': '당신의 소원에 관한 메시지',
    'tarot.past': '과거',
    'tarot.present': '현재',
    'tarot.future': '미래',
    'tarot.jan': '1월', 'tarot.feb': '2월', 'tarot.mar': '3월', 'tarot.apr': '4월',
    'tarot.may': '5월', 'tarot.jun': '6월', 'tarot.jul': '7월', 'tarot.aug': '8월',
    'tarot.sep': '9월', 'tarot.oct': '10월', 'tarot.nov': '11월', 'tarot.dec': '12월',
    'tarot.area.love': '사랑', 'tarot.area.work': '일/직업', 'tarot.area.money': '재물',
    'tarot.area.health': '건강', 'tarot.area.family': '가족', 'tarot.area.study': '학업/성장', 'tarot.area.luck': '행운',

    // Lifetime Fortune
    'lifetime.earlyTitle': '초년운 (1세~30세)',
    'lifetime.midTitle': '중년운 (31세~50세)',
    'lifetime.lateTitle': '말년운 (51세 이후)',

    // Compatibility
    'compatibility.title': '궁합 보기',
    'compatibility.person1': '첫 번째 사람',
    'compatibility.person2': '두 번째 사람',
    'compatibility.name': '이름',
    'compatibility.namePlaceholder': '이름 입력',
    'compatibility.birthYear': '출생년도',
    'compatibility.birthMonth': '출생월',
    'compatibility.birthDay': '출생일',
    'compatibility.calendarType': '달력',
    'compatibility.button': '궁합 보기',
    'compatibility.result': '궁합 결과',
    'compatibility.score': '궁합 점수',
    'compatibility.overall': '종합 궁합',
    'compatibility.love': '애정 궁합',
    'compatibility.work': '인연 궁합',
    'compatibility.trust': '신뢰 궁합',
    'compatibility.summary': '총평',
    'compatibility.advice': '조언',
    'compatibility.again': '다시 보기',
    'compatibility.selectFromList': '목록에서 선택',
    'compatibility.guide1': '서로의 장점을 칭찬하고 단점을 이해하는 노력이 관계를 더욱 깊게 합니다.',
    'compatibility.guide2': '작은 것에서 행복을 찾고, 매일 감사의 말을 나누세요.',
    'compatibility.guide3': '갈등이 생길 때는 상대방의 입장에서 먼저 생각해보세요.',
    'compatibility.relationshipFlow': '관계 흐름 분석',
    'compatibility.personalityMatch': '성격 궁합 분석',
    'compatibility.strengthsCautions': '강점과 주의점',
    'compatibility.futureAdvice': '미래 방향과 조언',
    'compatibility.strengths': '강점',
    'compatibility.cautions': '주의점',

    // Tarot
    'tarot.selectPrompt': '카드를 터치하여 선택하세요',
    'tarot.swipeHint': '좌우로 밀어 카드를 탐색하세요',
    'tarot.cat.love': '연애',
    'tarot.cat.wealth': '재물',
    'tarot.cat.career': '진로',
    'tarot.cat.health': '건강',
    'tarot.pickOne': '한 장 뽑기',
    'tarot.pickThree': '세 장 뽑기',
    'tarot.hintSelectOneCard': '카드 1장을 선택하세요',
    'tarot.hintSelectThreeOrdered': '카드 3장을 순서대로 선택하세요',
    'tarot.reading': '당신의 리딩',
    'tarot.card': '카드',
    'tarot.subtitle.love': '사랑과 관계',
    'tarot.subtitle.wealth': '금전과 풍요',
    'tarot.subtitle.career': '직업과 방향',
    'tarot.subtitle.health': '건강과 마음',

    // Footer
    'footer.text': '운명과 타로 - Destiny & Tarot',

    // Bottom Tab Pages
    'nav.adSponsor': '광고협찬',
    'nav.support': '후원',
    'nav.community': '커뮤니티',
    'nav.share': '추천',
    'nav.profile': '프로필',

    // Ad Sponsor Page
    'adSponsor.title': '광고협찬',
    'adSponsor.howToUse': '광고 이용방법',
    'adSponsor.registerAd': '광고 등록하기',
    'adSponsor.adSlot': '광고 슬롯',
    'adSponsor.available': '등록 가능',
    'adSponsor.partnership': '협력제휴',
    'adSponsor.register': '광고 등록하기',
    'adSponsor.list': '광고 목록',
    'adSponsor.page': '페이지',
    'adSponsor.guide': '광고 이용방법',

    // Support Page
    'support.title': '후원하기',
    'support.thankYou': '응원해 주셔서 감사합니다',
    'support.selectAmount': '후원 금액 선택',
    'support.coffee': '커피 한 잔',
    'support.lunch': '점심 식사',
    'support.cheer': '응원의 마음',
    'support.custom': '직접 입력',
    'support.enterAmount': '금액 입력',
    'support.supportNow': '후원하기',
    'support.topSupporters': '후원자 명예의 전당',
    'support.viewAll': '전체 후원자 보기',
    'support.collapse': '접기',
    'support.empty': '아직 명예의 전당에 등재된 후원자가 없습니다. 첫 번째 후원자가 되어 주세요.',
    'support.loading': '불러오는 중...',
    'support.benefits': '후원자 혜택',
    'support.successTitle': '감사합니다!',
    'support.successMessage': '후원해 주셔서 진심으로 감사드립니다.',
    'support.disclaimer1': '* 후원금은 Pi Network를 통해 전송됩니다.',
    'support.disclaimer2': '* 후원 내역은 익명 또는 닉네임으로 후원자 리스트에 표시됩니다.',
    'support.disclaimer3': '* 후원은 자발적이며, 환불이 불가능합니다.',
    'support.badge': '후원자 전용 뱃지 제공',
    'support.earlyAccess': '신규 기능 우선 체험 기회',
    'support.listing': '후원자 명단에 이름 등재 (선택)',
    'support.feedback': '개발자에게 직접 피드백 전달 가능',

    // Community Page
    'community.title': '커뮤니티',
    'community.latest': '최신글',
    'community.recommended': '추천글',
    'community.search': '검색',
    'community.searchPlaceholder': '제목으로 검색',
    'community.writePost': '글쓰기',
    'community.likes': '좋아요',
    'community.comments': '댓글',
    'community.empty': '게시글이 없습니다.',

    // Share Page
    'share.title': '친구 추천',
    'share.inviteFriends': '친구를 초대하고 보상을 받으세요',
    'share.inviteDescription': '친구를 추천하면 포인트와 프리미엄 혜택을 받을 수 있습니다!',
    'share.yourCode': '내 추천 코드',
    'share.copy': '복사',
    'share.copied': '복사됨',
    'share.shareVia': 'SNS로 공유하기',
    'share.rewards': '추천 보상',
    'share.totalInvited': '총 초대한 친구',
    'share.totalEarned': '총 획득 포인트',
    'share.myInvites': '내 추천',
    'share.earned': '적립',
    'share.status': '내 추천 현황',
    'share.nextReward': '다음 보상까지',

    // User Profile
    'userProfile.title': '내 프로필',
    'userProfile.points': '포인트',
    'userProfile.visits': '방문',
    'userProfile.day': '일',
    'userProfile.consecutive': '연속 방문',
    'userProfile.fortunes': '운세 횟수',
    'userProfile.memberSince': '가입일',
    'userProfile.user': '사용자',
    'userProfile.attendance': '출석체크',
    'userProfile.attendanceComplete': '오늘 출석 완료!',
    'userProfile.attendanceReward': '오늘의 출석을 기록해 보세요',

    // User Profile - Detailed
    'userProfile.watchAd': '광고 보기',
    'userProfile.watchAdReward': '+10P 적립',
    'userProfile.bonus': '🎁 보너스 받기',
    'userProfile.onceDaily': '하루 1회',
    'userProfile.availableTomorrow': '내일 가능',
    'userProfile.achievements': '업적',
    'userProfile.levelSystem': '레벨 시스템',
    'userProfile.settings': '설정',
    'userProfile.premium': '프리미엄 구독',
    'userProfile.premiumBadge': '⭐ PREMIUM',
    'userProfile.history': '활동 기록',
    'userProfile.terms': '이용약관',
    'userProfile.privacy': '개인정보 방침',

    // Roulette
    'roulette.title': '보너스 룰렛',
    'roulette.result': '결과',
    'roulette.pass': '패스',
    'roulette.passMessage': '아쉽지만 패스!',
    'roulette.wonMessage': '획득!',
    'roulette.pointsEarned': '포인트가 즉시 적립되었습니다.',
    'roulette.confirm': '확인',
    'roulette.spinning': '돌아가는 중...',
    'roulette.spin': '룰렛 돌리기!',
    'roulette.10points': '10포인트',
    'roulette.20points': '20포인트',
    'roulette.mute': '효과음 끄기',
    'roulette.unmute': '효과음 켜기',

    // Attendance Modal
    'attendance.title': '이번 주 출석부',
    'attendance.description': '매일 방문하고 포인트를 받아보세요!',
    'attendance.weekly': '이번 주 출석',
    'attendance.checkButton': '출석체크 (+20P)',
    'attendance.checkedButton': '오늘 출석 완료!',
    'attendance.sun': '일', 'attendance.mon': '월', 'attendance.tue': '화',
    'attendance.wed': '수', 'attendance.thu': '목', 'attendance.fri': '금', 'attendance.sat': '토',

    // Points system
    'points.notEnough': '포인트가 부족합니다. 충전 후 이용해주세요.',
    'points.insufficient': '포인트가 부족합니다',
    'points.insufficientDesc': '포인트를 충전하거나 보너스를 받아 포인트를 획득할 수 있습니다.',
    'points.current': '현재 포인트',
    'points.required': '필요한 포인트',
    'points.needed': '부족한 포인트',
    'points.watchAd': '일일 포인트 받기',
    'points.buyPi': 'Pi로 구매',
    'points.info': '포인트는 일정 시간 후 계정에 적용됩니다. 환불은 불가능합니다.',
    'points.deducted': '10 포인트가 차감되었습니다.',
    'common.close': '닫기',

    // Level names (1=lowest, 6=highest)
    'level.1': '마스터',
    'level.2': '현자',
    'level.3': '해석자',
    'level.4': '탐구자',
    'level.5': '수련생',
    'level.6': '입문자',
    'level.operator': '운영자',
    'level.1.desc': '최고 등급의 운명 지배자',
    'level.2.desc': '깊은 통찰을 지닌 현자',
    'level.3.desc': '운명과 타로를 해석하는 자',
    'level.4.desc': '진리를 탐구하는 여정의 동반자',
    'level.5.desc': '꾸준히 수련하는 성장형',
    'level.6.desc': '운명의 문을 연 입문자',
    'level.operator.desc': '앱 운영 및 커뮤니티 관리 권한',

    // Achievement titles & descriptions
    'achievement.1.title': '첫 운세', 'achievement.1.desc': '첫 번째 운세를 확인했습니다',
    'achievement.2.title': '타로 입문', 'achievement.2.desc': '타로 리딩을 5회 완료',
    'achievement.3.title': '꾸준한 방문', 'achievement.3.desc': '7일 연속 앱 방문',
    'achievement.4.title': '운세 마스터', 'achievement.4.desc': '총 50회 운세 확인',
    'achievement.5.title': '친구 초대왕', 'achievement.5.desc': '10명의 친구 추천',
    'achievement.6.title': '오행 탐험가', 'achievement.6.desc': '모든 오행 운세 확인',
    'achievement.5.reward': '프리미엄 7일',

    // Partner Page
    'partner.title': '협력제휴 문의',
    'partner.headerTitle': '함께 성장할 파트너를 찾습니다',
    'partner.headerDesc': 'Fortune & Tarot 앱과 함께 새로운 비즈니스 기회를 만들어가실 파트너사를 환영합니다. 광고, 콘텐츠 제휴, 기술 협력 등 다양한 형태의 협업이 가능합니다.',
    'partner.formTitle': '협력 문의서',
    'partner.companyName': '사업체명 / 회사명',
    'partner.companyPlaceholder': '회사명을 입력해주세요',
    'partner.contactName': '담당자명',
    'partner.contactPlaceholder': '담당자 성함',
    'partner.email': '이메일',
    'partner.phone': '연락처',
    'partner.phonePlaceholder': '010-0000-0000',
    'partner.businessType': '협력 유형',
    'partner.businessTypePlaceholder': '협력 유형을 선택해주세요',
    'partner.message': '문의 내용',
    'partner.messagePlaceholder': '협력하고 싶은 내용을 자세히 적어주세요',
    'partner.submit': '문의 제출하기',
    'partner.submitting': '제출 중...',
    'partner.disclaimer': '제출하신 정보는 협력 검토 목적으로만 사용됩니다.',
    'partner.successTitle': '문의가 접수되었습니다',
    'partner.successMessage': '빠른 시일 내에 담당자가 연락드리겠습니다.',
    'partner.thanks': '감사합니다.',
    'partner.backHome': '홈으로 돌아가기',
    'partner.errorSubmit': '문의 접수 중 오류가 발생했습니다. 다시 시도해 주세요.',
    'partner.errorNetwork': '네트워크 오류가 발생했습니다. 다시 시도해주세요.',
    'partner.type.adMarketing': '광고/마케팅',
    'partner.type.appDev': '앱 개발/기술 협력',
    'partner.type.content': '콘텐츠 제휴',
    'partner.type.investment': '투자 문의',
    'partner.type.piNetwork': 'Pi Network 관련',
    'partner.type.other': '기타',

    // Terms Page
    'terms.title': '이용약관',
    'terms.lastUpdated': '마지막 업데이트: 2026년 3월',
    'terms.toc': '목차',
    'terms.section1.title': '1. 서비스 개요',
    'terms.section1.content1': '본 서비스(이하 "서비스")는 동양 운세, 타로 리딩, 궁합 분석 등의 콘텐츠를 제공하는 웹 기반 플랫폼입니다.',
    'terms.section1.content2': '본 서비스는 오직 엔터테인먼트 및 정보 제공의 목적으로만 제공됩니다. 본 서비스의 콘텐츠는 과학적 근거를 보장하지 않으며, 중요한 인생 결정에 단독으로 의존해서는 안 됩니다.',
    'terms.section2.title': '2. 이용 조건',
    'terms.section3.title': '3. 사용자의 책임',
    'terms.section4.title': '4. 지식재산권',
    'terms.section5.title': '5. 면책조항',
    'terms.section6.title': '6. 약관 변경',
    'terms.section7.title': '7. 파이 및 포인트 시스템',
    'terms.section8.title': '8. 광고 및 협력 정책',
    'terms.contact': '문의사항이 있으신가요?',
    'terms.contactDesc': '약관과 관련된 문의는 lwy090705@gmail.com으로 연락주시기 바랍니다.',

    // Privacy Page
    'privacy.title': '개인정보처리방침',
    'privacy.intro': '본 앱은 이용자의 개인정보를 중요하게 생각하며, 관련 법령을 준수합니다.',
    'privacy.section1.title': '1. 수집하는 개인정보 항목',
    'privacy.section1.content': '본 앱은 서비스 제공을 위해 다음과 같은 정보를 수집할 수 있습니다.',
    'privacy.section2.title': '2. 개인정보 수집 및 이용 목적',
    'privacy.section2.content': '수집된 개인정보는 다음의 목적을 위해 사용됩니다.',
    'privacy.section3.title': '3. 개인정보 보관 및 이용 기간',
    'privacy.section4.title': '4. 개인정보의 제3자 제공',
    'privacy.section5.title': '5. 개인정보 처리 위탁',
    'privacy.section6.title': '6. 이용자의 권리',
    'privacy.section7.title': '7. 개인정보 보호',
    'privacy.section8.title': '8. 정책 변경',
    'privacy.section9.title': '9. 문의',
    'privacy.contactDesc': '개인정보 관련 문의는 아래 이메일로 연락 바랍니다.',

    'profile.basicInfoTitle': '기본정보',
    'profile.loading': '로딩 중...',
    'profile.emptyList': '저장된 프로필이 없습니다',
    'profile.hourNotEntered': '시간 미입력',
    'category.desc.myungli': '동양의 고전 지혜',
    'category.desc.daily': '오늘의 희망',
    'category.desc.compatibility': '두 마음의 연결',
    'category.desc.tarot': '신비의 깊이',
    'community.recommendedBadge': '추천',
    'community.recommendedWithCount': '추천 ({count}개)',
    'community.modalNewPost': '새 글 작성',
    'community.labelTitle': '제목',
    'community.placeholderTitle': '제목을 입력하세요',
    'community.labelContent': '내용',
    'community.placeholderContent': '내용을 입력하세요',
    'community.publish': '게시하기',
    'community.labelComment': '댓글 달기',
    'community.placeholderComment': '댓글을 입력하세요',
    'community.send': '전송',
    'community.anonymous': '익명사용자',
    'support.helperLines':
      '작은 응원이 큰 힘이 됩니다\n후원은 자발적이며\n후원도 포인트로 전환됩니다',
    'support.piPaymentTitle': 'Pi 결제로 후원하기',
    'support.piThankAmount': '{amount} Pi 후원해 주셔서 감사합니다!',
    'support.piModalIntro': '원하는 금액을 선택하거나 직접 입력하세요',
    'support.piModalCustomLabel': '또는 직접 입력',
    'support.piModalPlaceholder': '예: 3.14',
    'support.piModalDecimalHint': '소수점 입력 가능 (예: 3.14 Pi)',
    'support.piModalSelectedLabel': '선택한 금액',
    'support.piModalDueLabel': '결제 예정 금액',
    'support.piModalProcessing': '처리 중...',
    'support.piModalPayCta': '{amount} Pi 결제하기',
    'support.piModalPayCtaGeneric': 'Pi 결제하기',
    'support.piModalFooterHint':
      '0 이하의 금액은 입력할 수 없습니다.\n결제 후 즉시 계정에 반영됩니다.',
    'support.piModalComingSoonTitle': 'Pi 결제 준비 중',
    'support.piModalComingSoonBody':
      'Pi 결제 기능은 추후 지원 예정입니다. 현재는 실제 결제가 진행되지 않습니다.',
    'share.footerCopy': '코드를 복사하거나 아래 SNS로 공유하세요 • 추천 시 +{referrer}P 지급',
    'share.enterReferralCodeTitle': '추천코드 입력',
    'share.enterReferralHint':
      '친구에게 받은 추천코드를 입력하면 +{referee}P를 드려요. 최초 1회만 적용됩니다.',
    'share.sixDigitPlaceholder': '6자리 코드 입력',
    'share.appliedCodeShow': '적용됨: {code}',
    'share.referralCodeApplied': '추천코드가 적용되었습니다! +{points}P 지급',
    'share.referralCodeUsed': '이미 추천코드를 사용하셨습니다.',
    'share.referralCodeSelf': '자신의 추천코드는 사용할 수 없습니다.',
    'share.referralCodeInvalid': '유효하지 않은 추천코드입니다.',
    'share.tier1Label': '1명 추천',
    'share.tier5Label': '5명 추천',
    'share.tier10Label': '10명 추천',
    'share.tier50Label': '50명 추천',
    'share.completed': '완료!',
    'share.progressRatio': '{current}명 / {required}명',
    'share.socialTweet': '운세와 타로를 무료로 확인해보세요!',
    'share.kakaoLinkCopied':
      '추천 링크가 복사되었습니다. 카카오톡에 붙여넣어 공유해주세요.',
    'share.webShareTitle': '운명과 타로 - Destiny & Tarot',
    'share.webShareText': '운명과 타로 앱을 확인해보세요.',
    'share.openAppButton': '운명과 타로 열기',
    'share.socialRecommend': '운세와 타로 앱을 추천합니다! ',
    'share.myInvitesCount': '내 추천: {count}명',
    'premium.titlePage': '프리미엄 구독',
    'premium.heroTitle': '프리미엄 멤버십',
    'premium.heroSubtitle': '모든 운세 서비스를 제한 없이 이용하세요',
    'premium.planName.monthly': '1개월',
    'premium.planName.quarterly': '3개월',
    'premium.planName.yearly': '1년',
    'premium.badgePopular': '인기',
    'premium.badgeBestValue': '최고 혜택',
    'premium.periodMonth': '월',
    'premium.periodQuarter': '3개월',
    'premium.periodYear': '년',
    'premium.featuresMonthly':
      '• 모든 프리미엄 운세 이용\n• 광고 없음\n• 타로 무제한\n• 궁합 분석 무제한\n• MBTI 프리미엄 리포트\n• MBTI 연애 스타일 분석',
    'premium.featuresQuarterly':
      '• 모든 프리미엄 운세 이용\n• 광고 없음\n• 타로 무제한\n• 궁합 분석 무제한\n• MBTI 프리미엄 리포트\n• MBTI 연애 스타일 분석\n• 우선 고객 지원',
  'premium.featuresYearly':
  '• 모든 프리미엄 운세 이용\n• 광고 없음\n• 타로 무제한\n• 궁합 분석 무제한\n• MBTI 프리미엄 리포트\n• MBTI 연애 스타일 분석\n• MBTI 궁합 프리미엄 결과\n• 우선 고객 지원',
    'premium.selectPlan': '이 플랜 선택',
    'premium.checkoutDueLabel': '결제 예정 금액',
    'premium.checkoutCta': '{amount} Pi 결제하기',
    'premium.paymentInfoTitle': '결제 안내',
    'premium.notePi': '• 결제는 Pi(파이) 암호화폐로 진행됩니다.',
    'premium.noteNoRenew': '• 구독 기간 만료 후 자동 갱신되지 않습니다.',
    'premium.noteContact': '• 문의: lwy090705@gmail.com',
    'premium.modalPayTitle': '결제 확인',
    'premium.labelPlan': '플랜',
    'premium.labelAmount': '결제 금액',
    'premium.modalPayBody': 'Pi 결제 시스템으로 연결됩니다.\n결제를 진행하시겠습니까?',
    'premium.cancel': '취소',
    'premium.payNow': '결제하기',
    'premium.alertComingSoon': 'Pi 결제 시스템 준비 중입니다.',
    'terms.bodySection2':
      '• 본 서비스를 이용하는 모든 사용자는 이 약관에 동의합니다.\n• 14세 미만의 미성년자는 부모 또는 보호자의 동의 하에서만 본 서비스를 이용할 수 있습니다.\n• 사용자는 본 서비스를 적법한 목적으로만 이용해야 합니다.\n• 사용자는 다른 사용자의 권리를 침해하거나 불법적인 활동을 해서는 안 됩니다.',
    'terms.bodySection3':
      '• 사용자는 본 서비스 이용 시 발생하는 모든 책임을 자신이 짊어집니다.\n• 사용자는 본 서비스의 콘텐츠를 신뢰하여 내린 결정에 대한 책임이 있습니다.\n• 불법적인 목적으로 본 서비스를 이용하는 경우 법적 책임이 발생할 수 있습니다.',
    'terms.bodySection4':
      '• 본 서비스의 모든 콘텐츠(텍스트, 이미지, 아이콘 등)는 저작권법으로 보호됩니다.\n• 사용자는 개인적인 용도로만 콘텐츠를 사용할 수 있습니다.\n• 사용자는 서비스 운영자의 사전 동의 없이 콘텐츠를 복제, 배포, 수정할 수 없습니다.',
    'terms.bodySection5':
      '• 본 서비스는 "있는 그대로" 제공되며, 명시적 또는 묵시적 보증이 없습니다.\n• 서비스 운영자는 서비스 이용으로 인한 직접, 간접, 특수, 결과적 손해에 대해 책임지지 않습니다.\n• 서비스의 중단 또는 오류로 인한 손해에 대해 책임지지 않습니다.',
    'terms.bodySection6':
      '• 서비스 운영자는 사전 공지 없이 본 약관을 변경할 수 있습니다.\n• 변경된 약관은 웹사이트에 게시되며, 게시일로부터 효력이 발생합니다.\n• 사용자가 변경된 약관에 동의하지 않는 경우 서비스 이용을 중단할 수 있습니다.',
        'terms.bodySection7':
      '앱 내 재화 안내\n• 본 서비스는 파이(Pi)와 포인트(P) 두 가지 재화로만 운영됩니다.\n• 파이(Pi)는 실제 결제를 통해 충전할 수 있는 프리미엄 재화입니다.\n• 포인트(P)는 출석, 이벤트, 룰렛 등을 통해 무료로 적립되는 재화입니다.\n• 그 외 다른 형태의 재화나 암호화폐는 본 서비스에서 사용되지 않습니다.\n\n포인트 적립 방법\n• 매일 출석 체크: 20P\n• 광고 시청: 10P\n• 친구 추천: 30P\n• 보너스 룰렛 (1일 1회): 10P ~ 50P\n\n파이/포인트 사용처\n• 프리미엄 운세 분석 (상세 해석 포함)\n• 특별 타로 리딩 (프리미엄 카드 덱)\n• 심화 궁합 분석\n\n유효기간 및 소멸\n• 포인트의 유효기간은 적립일로부터 1년입니다.\n• 파이의 유효기간은 충전일로부터 5년입니다.\n• 회원 탈퇴 시 보유 재화는 즉시 소멸되며 복구되지 않습니다.\n• 부정한 방법으로 획득한 재화는 회수될 수 있습니다.',
    'terms.bodySection8':
      '광고 게재 원칙\n• 본 서비스는 사용자 경험을 해치지 않는 범위 내에서 광고를 게재합니다.\n• 모든 광고는 관련 법령을 준수하며, 허위 또는 과장 광고를 게재하지 않습니다.\n\n금지되는 광고 및 협력 콘텐츠\n• 불법 도박: 온라인 카지노, 불법 스포츠 베팅, 사행성 게임 등\n• 불법 금융: 불법 대출, 유사수신행위, 다단계 사기 등\n• 성인/음란물: 성인 콘텐츠, 음란물 사이트 등\n• 불법 의약품: 무허가 의약품, 마약류 등\n• 허위/사기: 허위 투자 정보, 피싱 사이트 등\n• 혐오/차별: 특정 집단에 대한 혐오 또는 차별 조장 콘텐츠\n\n협력 문의\n• 건전한 광고 및 협력 제안은 lwy090705@gmail.com으로 문의해 주세요.\n• 위 금지 항목에 해당하는 제안은 검토 없이 거절됩니다.',
    'privacy.bodySection1Extra': '• 이메일, 닉네임\n• 서비스 이용 기록, 접속 로그\n• 기기 정보(모델명, OS 정보 등)',
    'privacy.bodySection2Extra':
      '• 서비스 제공 및 운영\n• 사용자 식별 및 관리\n• 포인트 지급 및 보너스 기능 제공\n• 광고 및 콘텐츠 제공',
    'privacy.section3.body':
      '이용자의 개인정보는 회원 탈퇴 시까지 보관되며, 목적 달성 후 지체 없이 삭제됩니다.',
    'privacy.section4.body':
      '본 앱은 원칙적으로 이용자의 개인정보를 외부에 제공하지 않습니다.\n단, 광고 서비스 제공 및 앱 운영을 위해 필요한 경우 일부 정보가 외부 서비스에 제공될 수 있습니다.',
    'privacy.section5.body':
      '서비스 향상을 위해 일부 업무를 외부에 위탁할 수 있으며, 이 경우 관련 법령에 따라 안전하게 관리됩니다.',
    'privacy.section6.body': '이용자는 언제든지 자신의 개인정보를 조회, 수정, 삭제 요청할 수 있습니다.',
    'privacy.section7.body': '본 앱은 개인정보 보호를 위해 기술적, 관리적 보호 조치를 적용하고 있습니다.',
    'privacy.section8.body': '본 개인정보처리방침은 변경될 수 있으며, 변경 시 앱 내 공지를 통해 안내합니다.',
    'privacy.emailContact': '이메일: lwy090705@gmail.com',
    'userProfile.checkInBonusHeading': '출석체크 · 보너스 받기',
    'userProfile.checkInBonusSub': '매일 포인트를 적립해보세요',
    'userProfile.bonusWatchAdLine': '하루 1회 보너스를 받을 수 있습니다.',
    'userProfile.bonusDailyHint': '보너스를 받아 포인트를 충전해보세요.',
    'userProfile.dailyRewardWithMax': '일일 보상 ({current}/{max})',
    'userProfile.dailyRewardCompleteToday': '오늘 1회 완료',
    'userProfile.bonusAllClaimedToday': '오늘 보너스를 모두 받았습니다.',
    'userProfile.pickDrawTitle': '뽑기',
    'userProfile.pickDrawSubtitle': '5개의 선물 상자 중 하나를 선택하세요!',
    'common.congrats': '축하합니다!',
    'userProfile.rewardReceived': '보상을 획득했습니다!',
    'userProfile.giftBoxNumber': '선물상자 {n}',

    // Copyright Page
    'copyright.title': '저작권 및 라이선스',
    'copyright.lastUpdated': '마지막 업데이트: 2026년 3월',
    'copyright.toc': '목차',
    'copyright.section1.title': '1. 저작권 안내',
    'copyright.section2.title': '2. 사용 라이선스',
    'copyright.section3.title': '3. 사용 제한',
    'copyright.section4.title': '4. 오픈소스 라이선스',
    'copyright.section5.title': '5. 저작권 침해 신고',
    'copyright.section6.title': '6. 면책조항',
    'copyright.contact': '저작권 관련 문의',
    'copyright.contactDesc': '저작권 및 라이선스 관련 문의는 lwy090705@gmail.com으로 연락주시기 바랍니다.',
}

type PackedLanguage = Exclude<Language, 'ko'>

/**
 * 언어별 팩 로더. 각 언어의 `packs/<lang>.ts`(a~d 조각을 합친 것)만 동적 import한다.
 * 나머지 공용 문구 모듈(copyright-bodies, lucky-i18n …)은 한국어 화면에서도 쓰이므로
 * 이미 정적 import되어 있고, 여기서는 그 언어 인자로 다시 호출하기만 한다.
 * (Turbopack/webpack은 `import('./i18n/packs/en')` 같은 정적 문자열 경로를 각각
 *  별도 청크로 만들어 준다.)
 */
const PACK_LOADERS: Record<PackedLanguage, () => Promise<Record<string, string>>> = {
  en: () => import('./i18n/packs/en').then((m) => m.enMessages),
  ja: () => import('./i18n/packs/ja').then((m) => m.jaMessages),
  zh: () => import('./i18n/packs/zh').then((m) => m.zhMessages),
  es: () => import('./i18n/packs/es').then((m) => m.esMessages),
  fr: () => import('./i18n/packs/fr').then((m) => m.frMessages),
  de: () => import('./i18n/packs/de').then((m) => m.deMessages),
  pt: () => import('./i18n/packs/pt').then((m) => m.ptMessages),
  hi: () => import('./i18n/packs/hi').then((m) => m.hiMessages),
  vi: () => import('./i18n/packs/vi').then((m) => m.viMessages),
  th: () => import('./i18n/packs/th').then((m) => m.thMessages),
  id: () => import('./i18n/packs/id').then((m) => m.idMessages),
  tl: () => import('./i18n/packs/tl').then((m) => m.tlMessages),
  tr: () => import('./i18n/packs/tr').then((m) => m.trMessages),
  ar: () => import('./i18n/packs/ar').then((m) => m.arMessages),
  bn: () => import('./i18n/packs/bn').then((m) => m.bnMessages),
  ru: () => import('./i18n/packs/ru').then((m) => m.ruMessages),
}

/**
 * 새 5개 언어의 운세·타로 문장 풀. 언어팩과 같은 시점에 동적 import 하여
 * 첫 화면 번들 크기를 늘리지 않는다(로드 시 스스로 풀에 연결된다).
 */
const FORTUNE_POOL_LOADERS: Partial<Record<PackedLanguage, () => Promise<unknown>>> = {
  tl: () => import('./fortune-pools-tl'),
  tr: () => import('./fortune-pools-tr'),
  ar: () => import('./fortune-pools-ar'),
  bn: () => import('./fortune-pools-bn'),
  ru: () => import('./fortune-pools-ru'),
}

function buildLangPack(language: Language, pack: Record<string, string>): Record<string, string> {
  return {
    ...koTranslations,
    ...pack,
    ...getCopyrightBodies(language),
    ...getPagesMisc(language),
    ...getPointsShop(language),
    ...getModalOverlay(language),
    ...getDreamMessages(language),
    ...getV35Messages(language),
    ...getLuckyMessages(language),
    ...getNewYear2027Messages(language),
    ...getDeepReadingMessages(language),
    ...getTarotPeriodMessages(language),
    ...getTarotUpgradeMessages(language),
    // 정식 메인넷 이동 안내 팝업 — 17개국어. 새 5개 언어(tl·tr·ar·bn·ru)의
    // 문구는 언어팩 청크에 없으므로 이 모듈이 마지막에 덮어써야 화면에 뜬다.
    ...getMainnetMigrationMessages(language),
    // 구버전(7161) 셸 잠금 배지·안내 문구 — 17개국어 (전생 리포트 · 별자리 × 오행).
    ...getLegacyLockMessages(language),
    // 📜 전생 리포트 — 17개국어. 나머지 16개 언어는 loadLanguagePack이 같은 시점에 채워 둔다.
    ...getPastLifeMessages(language),
    // 2027 맞춤 행운 부적 — 17개국어
    ...getTalismanMessages(language),
    // 별자리(Big 3) × 오행 — 17개국어 전체를 이 모듈이 직접 담는다.
    ...getZodiacEastWestMessages(language),
    // ✋ 손금 풀이 — 17개국어 전체를 이 모듈이 직접 담는다.
    ...getPalmReadingMessages(language),
    // 🔮 AI 관상 홈 진입 카드 문구 — 17개국어
    ...getFaceEntryMessages(language),
    ...getYearEndTeaserMessages(language),
    // 📅 길일 캘린더 — 17개국어. 나머지 16개 언어는 loadLanguagePack이 같은 시점에 채워 둔다.
    ...getAuspiciousCalendarMessages(language),
    // ✦ v4.0 본진 홈 ‘프리미엄’ 박스 제목·무료 배지 — 17개국어
    ...getHomeV4CardsMessages(language),
    // 🎁 1/1 완성본 투표 결과 감사 팝업 — 17개국어
    ...getVoteThanksMessages(language),
    // ✨ Pi 앱 쇼케이스(/pi-apps) — 17개국어
    ...getPiAppsMessages(language),
  }
}

/**
 * 언어별 문구 사전.
 * - `ko`는 모듈 로드 시점에 완성된다(서버 렌더·첫 화면이 항상 한국어로 나온다).
 * - 나머지 언어는 **빈 객체로 시작**하고, `loadLanguagePack(lang)`이 끝나면 채워진다.
 *   아직 비어 있는 동안 `t()`는 resolveTranslation이 한국어로 대신 답하므로
 *   키 문자열(`privacy.title` 같은 것)이 화면에 새지 않는다.
 */
export const translations: Record<Language, Record<string, string>> = {
  ko: {
    ...koTranslations,
    ...getCopyrightBodies('ko'),
    ...getPagesMisc('ko'),
    ...getPointsShop('ko'),
    ...getModalOverlay('ko'),
    ...getDreamMessages('ko'),
    ...getV35Messages('ko'),
    ...getLuckyMessages('ko'),
    ...getNewYear2027Messages('ko'),
    ...getDeepReadingMessages('ko'),
    ...getTarotPeriodMessages('ko'),
    ...getTarotUpgradeMessages('ko'),
    ...getMainnetMigrationMessages('ko'),
    ...getLegacyLockMessages('ko'),
    ...getPastLifeMessages('ko'),
    ...getTalismanMessages('ko'),
    ...getZodiacEastWestMessages('ko'),
    ...getZodiacEastWestRichKo(),
    ...getPalmReadingMessages('ko'),
    ...getFaceEntryMessages('ko'),
    ...getYearEndTeaserMessages('ko'),
    ...getAuspiciousCalendarMessages('ko'),
    ...getHomeV4CardsMessages('ko'),
    ...getVoteThanksMessages('ko'),
    ...getPiAppsMessages('ko'),
  },
  en: {},
  ja: {},
  zh: {},
  es: {},
  fr: {},
  de: {},
  pt: {},
  hi: {},
  vi: {},
  th: {},
  id: {},
  tl: {},
  tr: {},
  ar: {},
  bn: {},
  ru: {},
}

const loadedLanguages = new Set<Language>(['ko'])
const loadingLanguages = new Map<Language, Promise<void>>()

/** 이 언어의 문구 사전이 이미 메모리에 올라왔는가. */
export function isLanguagePackLoaded(language: Language): boolean {
  return loadedLanguages.has(language)
}

/**
 * 언어팩을 한 번만 받아 `translations[language]`를 채운다.
 * 같은 언어를 동시에 여러 곳에서 요청해도 네트워크 요청은 한 번이다.
 * 실패해도 앱을 막지 않는다 — 그때는 한국어 문구로 계속 동작한다.
 */
export function loadLanguagePack(language: Language): Promise<void> {
  if (loadedLanguages.has(language)) return Promise.resolve()
  const existing = loadingLanguages.get(language)
  if (existing) return existing

  const loader = PACK_LOADERS[language as PackedLanguage]
  if (!loader) {
    loadedLanguages.add(language)
    return Promise.resolve()
  }

  const task = loader()
    .then(async (pack) => {
      const poolLoader = FORTUNE_POOL_LOADERS[language as PackedLanguage]
      if (poolLoader) {
        try {
          await poolLoader()
        } catch (err) {
          console.error('[i18n] fortune pool load failed', language, err)
        }
      }
      // 전생 리포트 문구(24종 유형 카피 포함) — 언어팩과 같은 시점에 받아 둔다.
      try {
        await loadPastLifeMessages(language)
      } catch (err) {
        console.error('[i18n] past-life messages load failed', language, err)
      }
      // 별자리×오행 · 우주 궁합 심화 리포트 — en·15개 언어는 언어팩과 같은 시점에 동적 import
      // (첫 화면 번들을 키우지 않는다. 실패해도 언어팩은 그대로 쓴다 → 한국어로 폴백).
      let zodiacRich: Record<string, string> = {}
      try {
        zodiacRich = await loadZodiacEastWestRichMessages(language)
      } catch (err) {
        console.error('[i18n] zodiac rich load failed', language, err)
      }
      // 길일 캘린더 문구 — 언어팩과 같은 시점에 받아 둔다.
      try {
        await loadAuspiciousCalendarMessages(language)
      } catch (err) {
        console.error('[i18n] auspicious-calendar messages load failed', language, err)
      }
      translations[language] = { ...buildLangPack(language, pack), ...zodiacRich }
      loadedLanguages.add(language)
    })
    .catch((err) => {
      console.error('[i18n] language pack load failed', language, err)
    })
    .finally(() => {
      loadingLanguages.delete(language)
    })

  loadingLanguages.set(language, task)
  return task
}

/** UI strings: localized pack (≠ ko) → language misc → English → key. */
export function useTranslation(language: Language) {
  return (key: string) => resolveTranslation(language, translations[language], koTranslations, key)
}
