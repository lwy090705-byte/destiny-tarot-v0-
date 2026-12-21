/**
 * 전생 리포트 풍부한 풀이 — 팩 조립 도우미 (순수 함수 · 외부 import 없음)
 *
 * `buildPastLifeRichPack(basePack, rich)`:
 *  1. rich.base(섹션 제목·라벨·템플릿 변형)를 그대로 평면 키로 펼친다.
 *  2. 24종 각각에 `pl.type.PLxx.{scene,strength,work,money,bond,shadow,tip}` 7키를 만든다.
 *     - rich.types[PLxx] 가 있으면(ko·en 직접 저술) 그 문장을 그대로 쓴다.
 *     - 없으면 `pl.gen.*` 템플릿 변형(인덱스·홀짝으로 골라 반복 최소화)에
 *       이미 번역된 그 유형의 title / pastJob / tagline 을 끼워 넣는다.
 */

import type { PastLifeRichPack } from './rich-types'

export const PAST_LIFE_RICH_IDS: string[] = Array.from(
  { length: 24 },
  (_, i) => `PL${String(i + 1).padStart(2, '0')}`,
)

function fill(template: string, vars: Record<string, string>): string {
  return String(template ?? '').replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`)
}

function variantKey(prefix: string, count: number, index: number): string {
  return `${prefix}.${((index % count) + count) % count}`
}

export function buildPastLifeRichPack(
  basePack: Record<string, string>,
  rich: PastLifeRichPack,
): Record<string, string> {
  const out: Record<string, string> = { ...rich.base }

  for (let i = 0; i < PAST_LIFE_RICH_IDS.length; i += 1) {
    const id = PAST_LIFE_RICH_IDS[i]
    const p = `pl.type.${id}.`
    const title = basePack[`${p}title`] ?? ''
    const pastJob = basePack[`${p}pastJob`] ?? ''
    const tagline = basePack[`${p}tagline`] ?? ''
    const vars: Record<string, string> = { title, pastJob, tagline }

    const verbatim = rich.types?.[id]
    if (verbatim) {
      out[`${p}scene`] = verbatim.scene
      out[`${p}strength`] = verbatim.strength
      out[`${p}work`] = verbatim.work
      out[`${p}money`] = verbatim.money
      out[`${p}bond`] = verbatim.bond
      out[`${p}shadow`] = verbatim.shadow
      out[`${p}tip`] = verbatim.tip
      continue
    }

    const gen = (prefix: string, count: number, shift: number): string =>
      fill(out[variantKey(prefix, count, i + shift)] ?? '', vars)

    out[`${p}scene`] = gen('pl.gen.scene', 3, 0)
    out[`${p}strength`] = gen('pl.gen.strength', 2, 0)
    out[`${p}work`] = gen('pl.gen.work', 2, 1)
    out[`${p}money`] = gen('pl.gen.money', 2, 0)
    out[`${p}bond`] = gen('pl.gen.bond', 2, 1)
    out[`${p}shadow`] = gen('pl.gen.shadow', 2, 0)
    out[`${p}tip`] = gen('pl.gen.tip', 2, 1)
  }

  return out
}
