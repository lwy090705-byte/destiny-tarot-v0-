/**
 * 새로 추가된 5개 언어(tl·tr·ar·bn·ru)의 공용 문구는 **언어팩 청크**에 담긴다.
 *
 * 12개국어 때는 copyright-bodies·lucky-i18n·dream-i18n 같은 공용 모듈이 12개 언어를
 * 모두 정적 import해서 첫 화면 번들에 실려 있었다. 언어를 17개로 늘리면서 같은 방식을
 * 쓰면 쓰지도 않는 문구가 첫 화면 JS에 60KB 이상 더 실리므로, 새 5개 언어는
 * `loadLanguagePack(lang)`이 받아 오는 `packs/<lang>.ts` 안에 함께 넣었다.
 *
 * 그래서 이 모듈들의 Record에는 새 5개 언어 자리에 **빈 객체**만 채워 둔다.
 * `buildLangPack()`은 ko → 언어팩 → 공용 모듈 순으로 덮어쓰므로, 빈 객체는 아무것도
 * 지우지 않고 언어팩에 담긴 그 언어 문구가 그대로 남는다.
 * (이 모듈들을 직접 호출하는 곳은 `lib/i18n.ts`의 buildLangPack 뿐이다.)
 */
export type NewLanguageCode = 'tl' | 'tr' | 'ar' | 'bn' | 'ru'

/** 키만 채우는 자리표시자 — 실제 문구는 `packs/<lang>.ts`에 있다. */
export const NEW_LANG_EMPTY_MAP: Record<NewLanguageCode, Record<string, string>> = {
  tl: {},
  tr: {},
  ar: {},
  bn: {},
  ru: {},
}

/** 문장 배열 형태(행운번호 해설)용 자리표시자. */
export const NEW_LANG_EMPTY_LIST: Record<NewLanguageCode, string[]> = {
  tl: [],
  tr: [],
  ar: [],
  bn: [],
  ru: [],
}
