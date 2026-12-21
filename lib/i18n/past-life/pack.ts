/**
 * 전생 리포트 i18n 팩 확장 도우미.
 * 언어별 파일은 화면 문구(base)와 24종 유형 카피(types)를 간결한 튜플로 적고,
 * 이 함수가 `pl.type.PLxx.*` 평면 키로 펼친다.
 */

export type PastLifeTypeEntry = [
  title: string,
  pastJob: string,
  tagline: string,
  story: [string, string, string],
  advice: [string, string],
  easy: string,
]

export function packPastLife(
  base: Record<string, string>,
  types: Record<string, PastLifeTypeEntry>,
): Record<string, string> {
  const out: Record<string, string> = { ...base }
  for (const [id, entry] of Object.entries(types)) {
    const p = `pl.type.${id}.`
    out[`${p}title`] = entry[0]
    out[`${p}pastJob`] = entry[1]
    out[`${p}tagline`] = entry[2]
    out[`${p}story.0`] = entry[3][0]
    out[`${p}story.1`] = entry[3][1]
    out[`${p}story.2`] = entry[3][2]
    out[`${p}advice.0`] = entry[4][0]
    out[`${p}advice.1`] = entry[4][1]
    out[`${p}easy`] = entry[5]
  }
  return out
}

/** 24종 유형 ID(PL01~PL24) */
export const PAST_LIFE_TYPE_IDS = Array.from(
  { length: 24 },
  (_, i) => `PL${String(i + 1).padStart(2, '0')}`,
)
