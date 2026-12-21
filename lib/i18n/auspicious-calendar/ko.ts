/**
 * 📅 길일(택일) 캘린더 문구 — 한국어 (기준 언어)
 * 키 목록은 이 파일이 기준이며, 17개 언어 모두 같은 키 집합을 가져야 한다.
 * (scripts/check-auspicious-calendar.mjs 가 전수 검사)
 */
export const ko: Record<string, string> = {
  // ── 카테고리 카드 ──
  'category.calendar': '길일 캘린더',
  'category.desc.calendar': '행사·계약·이사에 좋은 날',
  'category.meta.calendar': '택일 캘린더 · 20P ›',
  'category.badge.calendar': 'TEST',

  // ── 화면 머리 ──
  'cal.eyebrow': '✦ AUSPICIOUS DAY CALENDAR',
  'cal.title': '길일 택일 캘린더',
  'cal.subtitle': '하는 일에 길한 날과 시간을 골라 드려요',
  'cal.openCta': '길일 캘린더 열기',

  // ── 목적 선택 ──
  'cal.purpose.label': '목적 선택',
  'cal.purpose.all': '전체',
  'cal.purpose.contract': '계약/서류',
  'cal.purpose.move': '이사',
  'cal.purpose.business': '개업/사업',
  'cal.purpose.wedding': '결혼/약혼',
  'cal.purpose.travel': '여행/출발',
  'cal.purposeHint': '{purpose} 기준으로 이달의 날짜를 계산했어요.',

  // ── 내 생년월일 (선택) ──
  'cal.personal.heading': '내 생년월일 (선택)',
  'cal.personal.hint': '입력하면 내 일간과 부족한 오행을 반영해 맞춤 점수를 계산해요.',
  'cal.personal.year': '년',
  'cal.personal.month': '월',
  'cal.personal.day': '일',
  'cal.personal.solar': '양력',
  'cal.personal.lunar': '음력',
  'cal.personal.needDate': '생년월일을 모두 입력해 주세요.',
  'cal.personal.invalid': '올바른 생년월일이 아니에요.',
  'cal.personal.appliedTag': '내 사주 반영',
  'cal.personal.dayMaster': '일간 {stem} · {elem}',
  'cal.personal.yongsin': '용신 {elem}',
  'cal.personal.heesin': '희신 {elem}',
  'cal.personal.missing': '부족 오행 {list}',
  'cal.personal.missingNone': '없음',
  'cal.personal.clear': '지우기',
  'cal.personal.note': '생년월일 기준 · 출생시간 미반영',

  // ── 달력 ──
  'cal.prevMonth': '이전 달',
  'cal.nextMonth': '다음 달',
  'cal.today': '오늘',
  'cal.monthTitle': '{y}년 {m}월',
  'cal.weekdays': '일,월,화,수,목,금,토',
  'cal.grade.great': '대길',
  'cal.grade.good': '길',
  'cal.grade.normal': '평',
  'cal.grade.caution': '주의',
  'cal.gradeShort': '대,길,평,주',

  // ── 이달의 TOP 3 ──
  'cal.top.title': '이달의 TOP 3 길일',
  'cal.top.hint': '{purpose} 기준 · {month}',
  'cal.top.rank': '#{n}',
  'cal.top.score': '{score}점',
  'cal.top.empty': '이달에는 좋은 날을 찾지 못했어요.',

  // ── 선택 날짜 상세 ──
  'cal.detail.empty': '날짜를 누르면 그날의 일진과 추천 시간이 보여요.',
  'cal.detail.todayTag': '오늘',
  'cal.detail.dateHeading': '{m}월 {d}일 ({w})',
  'cal.detail.score': '{score}점',
  'cal.detail.ganjiLabel': '일진 (日辰)',
  'cal.detail.ganjiValue': '{hanja} · {korean}일',
  'cal.detail.stemElem': '천간 {elem}',
  'cal.detail.branchElem': '지지 {elem}',
  'cal.detail.reasonTitle': '추천 이유',
  'cal.detail.avoidTitle': '피할 점',
  'cal.detail.timeTitle': '추천 시간대',
  'cal.detail.timeFormat': '{start}–{end} ({branchKr}시)',
  'cal.detail.personalTag': '내 사주 반영',
  'cal.detail.shareCta': '이 날짜 카드 저장·공유',

  // ── 오행 ──
  'cal.elem.wood': '나무(木)',
  'cal.elem.fire': '불(火)',
  'cal.elem.earth': '흙(土)',
  'cal.elem.metal': '금(金)',
  'cal.elem.water': '물(水)',

  // ── 건제십이신 (0:건 … 11:폐) ──
  'cal.officer.0': '建日 — 세우는 날 (시작·계약에 길)',
  'cal.officer.1': '除日 — 덜어내는 날 (정리·청소에 길)',
  'cal.officer.2': '滿日 — 채우는 날 (재물·수확에 길)',
  'cal.officer.3': '平日 — 평온한 날 (무난하게 흐르는 날)',
  'cal.officer.4': '定日 — 정하는 날 (약속·계약에 길)',
  'cal.officer.5': '執日 — 잡는 날 (체결·보관에 길)',
  'cal.officer.6': '破日 — 깨지는 날 (큰일을 피하는 날)',
  'cal.officer.7': '危日 — 위태로운 날 (조심하는 날)',
  'cal.officer.8': '成日 — 이루는 날 (성취·개업에 길)',
  'cal.officer.9': '收日 — 거두는 날 (수확·회수에 길)',
  'cal.officer.10': '開日 — 여는 날 (출발·개업에 길)',
  'cal.officer.11': '閉日 — 닫는 날 (휴식·정리에 길)',

  // ── 추천 이유 ──
  'cal.reason.flowStemToBranch': '{a} 기운이 {b} 기운을 살려 주는 날',
  'cal.reason.flowBranchToStem': '{b} 기운이 {a} 기운을 받쳐 주는 날',
  'cal.reason.flowSame': '천간과 지지가 같은 {a} 기운으로 힘을 모으는 날',
  'cal.reason.purposeFit': '{purpose}에 어울리는 {elem} 기운이 깃든 날',
  'cal.reason.huangdao': '황도길일(黃道吉日) — 길한 별이 함께하는 날',
  'cal.reason.cheoneul': '천을귀인일 — 귀인의 도움을 기대하기 좋은 날',
  'cal.reason.sonNone': '손 없는 날 — 옮기고 시작하기에 부담이 적은 날',
  'cal.reason.yeokma': '역마의 기운 — 떠나고 움직이기에 좋은 날',
  'cal.reason.yongsin': '내 용신 {elem} 기운을 보태 주는 날',
  'cal.reason.heesin': '내 희신 {elem} 기운이 함께하는 날',
  'cal.reason.missing': '부족한 {elem} 기운을 채워 주는 날',
  'cal.reason.hap': '내 일지와 육합(六合)으로 조화를 이루는 날',
  'cal.reason.samhap': '내 일지와 삼합(三合)의 기운이 모이는 날',
  'cal.reason.stemHap': '내 일간과 천간합(天干合)이 이루어지는 날',
  'cal.reason.sameStem': '내 일간과 같은 기운이 힘을 실어 주는 날',
  'cal.reason.calm': '큰 탈 없이 무난하게 흐르는 날',
  'cal.reason.personalSource': '내 일간 {stem} · 용신 {yongsin} — 오늘 일진의 {elem} 기운이 용신을 살려 주는 날',
  'cal.reason.personalFlow': '내 일간 {stem} · 용신 {yongsin} — 오늘 일진의 {elem} 기운으로 용신이 뻗어 나가는 날',
  'cal.reason.personalPress': '내 일간 {stem} · 용신 {yongsin} — 오늘 일진의 {elem} 기운이 용신을 누르는 날',
  'cal.reason.personalGusin': '내 일간 {stem} · 희신 {heesin} — 오늘 일진의 {elem} 기운이 희신을 누르는 날',
  'cal.reason.personalControl': '내 일간 {stem} · 용신 {yongsin} — 오늘 일진의 {elem} 기운을 용신이 다스리는 날',
  'cal.reason.personalNeutral': '내 일간 {stem} · 용신 {yongsin} — 오늘 일진의 {elem} 기운과 부딪힘 없이 무난한 날',

  // ── 피할 점 ──
  'cal.avoid.officerWarn': '{officer} — 큰 일을 벌이기보다 쉬어 가면 좋은 날',
  'cal.avoid.heidao': '흑도일 — 기운이 무겁게 머무는 날',
  'cal.avoid.clash': '천간과 지지의 기운이 부딪히는 날 — 급한 일은 한 박자 늦추세요',
  'cal.avoid.purposeWeak': '{purpose}에 필요한 {elem} 기운이 약해지는 날',
  'cal.avoid.gisin': '내 용신 {elem} 기운을 누르는 {bad} 기운이 드는 날',
  'cal.avoid.gusin': '내 희신 {elem} 기운을 흔드는 {bad} 기운이 드는 날',
  'cal.avoid.chung': '내 일지와 충(沖)이 일어나는 날 — 중요한 약속은 신중하게',
  'cal.avoid.default': '큰 결정은 한 번 더 확인하고 서두르지 마세요',

  // ── 카드 저장·공유 ──
  'cal.share.title': '날짜 카드 저장',
  'cal.share.generating': '카드를 만드는 중…',
  'cal.share.error': '카드 이미지를 만들지 못했어요.',
  'cal.share.hint': 'PNG 다운로드 버튼으로 저장하거나 공유 버튼으로 보내세요.',
  'cal.share.download': 'PNG 다운로드',
  'cal.share.share': '공유',
  'cal.share.close': '닫기',
  'cal.share.copyUrl': '주소 복사',
  'cal.share.openUrl': '브라우저로 열기',
  'cal.share.preparingUrl': '저장 주소를 준비하는 중…',
  'cal.share.urlError': '저장 주소를 만들지 못했어요. 잠시 후 다시 시도해 주세요.',
  'cal.share.urlCopied': '주소를 복사했어요! 브라우저에서 열면 PNG로 저장할 수 있어요',
  'cal.share.copiedToast': '링크를 복사했어요!',
  'cal.share.webviewHint': '이 앱에서는 바로 저장이 어려울 수 있어요. 주소를 복사해 브라우저에서 열어 저장하세요.',

  // ── 공유 카드(이미지) ──
  'cal.card.basedOn': '{purpose} 기준',
  'cal.card.disclaimer': '전통 참고용 · 중요한 결정은 직접 판단하세요',

  // ── 안내문 ──
  'cal.disclaimer':
    '※ 길일 캘린더는 전통 만세력과 오행 이론을 바탕으로 한 오락·참고용 정보입니다. 중요한 계약·결정은 이 결과만 믿지 말고 전문가나 당사자와 충분히 상의하세요.',
}
