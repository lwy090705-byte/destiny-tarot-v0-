/**
 * 전생 리포트 — 풍부한 풀이(전생 이야기 확장 · 현생 기질 · 재물/일/인연 · 그림자 · 2027 실천 팁)
 * 데이터 구조.
 *
 * · `base`  : 17개국어 공통 키(섹션 제목·라벨·템플릿 변형·생성 템플릿). 모든 언어가 같은 키 집합.
 * · `types` : ko·en 처럼 24종 문장을 직접 지은 언어만 채운다.
 *             나머지 15개 언어는 base의 `pl.gen.*` 템플릿 + 이미 번역된 유형 문구(title·pastJob·tagline)를
 *             조합해 유형별 문장을 만든다(번역 누락 0 · 문장 반복 최소화).
 */

export interface PastLifeRichTypeFields {
  /** 전생 이야기 — 대표 장면 한 줄 (story.3) */
  scene: string
  /** 현생에 남은 기질 · 강점 (첫 줄) */
  strength: string
  /** 재물 · 일 · 인연 흐름 — 일 */
  work: string
  /** 재물 · 일 · 인연 흐름 — 재물 */
  money: string
  /** 재물 · 일 · 인연 흐름 — 인연 */
  bond: string
  /** 주의할 습관 · 그림자 (첫 줄) */
  shadow: string
  /** 2027 실천 팁 (첫 번째 팁) */
  tip: string
}

export interface PastLifeRichPack {
  base: Record<string, string>
  types?: Record<string, PastLifeRichTypeFields>
}
