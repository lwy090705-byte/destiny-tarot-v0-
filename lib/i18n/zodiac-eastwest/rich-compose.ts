/**
 * ✨ 별자리×오행 · 우주 궁합 심화 리포트 — 데이터 형식과 공용 조합기
 *
 *  · ko · en 은 20조합 + 궁합 9조합을 손으로 직접 저술한 정적 문구(rich-ko.ts / rich-en.ts).
 *  · 나머지 15개 언어는 언어별 '조각 문장'(강점·재물·일·인연·주의·팁·궁합)을 조합하는
 *    템플릿 방식(rich-ja-zh.ts 등)으로 같은 키 집합을 빠짐없이 만든다.
 *  · 이 파일은 다른 모듈을 import 하지 않는다 — scripts/check-zodiac-eastwest-i18n.mjs 가
 *    단독으로 transpile 해서 검사할 수 있어야 하기 때문.
 */

export type WestKey = 'fire' | 'earth' | 'air' | 'water'
export type EastKey = 'wood' | 'fire' | 'earth' | 'metal' | 'water'
export type EastRelKind = 'growth' | 'same' | 'temper'
export type WestRelKind = 'harmony' | 'flow' | 'tension'

/** 20조합 메타 — lib/zodiac-eastwest.ts COMBOS 와 같은 순서(서양 원소 × 동양 오행). */
export interface ComboMeta {
  id: number
  west: WestKey
  east: EastKey
  window: 'spring' | 'summer' | 'autumn' | 'winter'
}

export const COMBO_META: ComboMeta[] = [
  { id: 0, west: 'fire', east: 'wood', window: 'spring' },
  { id: 1, west: 'fire', east: 'fire', window: 'summer' },
  { id: 2, west: 'fire', east: 'earth', window: 'spring' },
  { id: 3, west: 'fire', east: 'metal', window: 'spring' },
  { id: 4, west: 'fire', east: 'water', window: 'summer' },
  { id: 5, west: 'earth', east: 'wood', window: 'spring' },
  { id: 6, west: 'earth', east: 'fire', window: 'summer' },
  { id: 7, west: 'earth', east: 'earth', window: 'autumn' },
  { id: 8, west: 'earth', east: 'metal', window: 'autumn' },
  { id: 9, west: 'earth', east: 'water', window: 'autumn' },
  { id: 10, west: 'air', east: 'wood', window: 'spring' },
  { id: 11, west: 'air', east: 'fire', window: 'summer' },
  { id: 12, west: 'air', east: 'earth', window: 'autumn' },
  { id: 13, west: 'air', east: 'metal', window: 'autumn' },
  { id: 14, west: 'air', east: 'water', window: 'winter' },
  { id: 15, west: 'water', east: 'wood', window: 'spring' },
  { id: 16, west: 'water', east: 'fire', window: 'summer' },
  { id: 17, west: 'water', east: 'earth', window: 'winter' },
  { id: 18, west: 'water', east: 'metal', window: 'winter' },
  { id: 19, west: 'water', east: 'water', window: 'winter' },
]

export const EAST_KINDS: EastRelKind[] = ['growth', 'same', 'temper']
export const WEST_KINDS: WestRelKind[] = ['harmony', 'flow', 'tension']

export interface RichLabels {
  story: string
  strength: string
  wealth: string
  career: string
  love: string
  caution: string
  year: string
  tips: string
  cStory: string
  cLove: string
  cCareer: string
  cWealth: string
  cCaution: string
  cYear: string
  cTips: string
}

export interface RichComboCopy {
  /** 공유 카드용 한 줄 요약(기존 1문장 그대로) */
  short: string
  /** 교차 시너지 핵심 이야기 — \n\n 으로 2~3문단 */
  read: string
  /** 타고난 강점 · 기질 — \n 으로 3~4줄 */
  strengths: string
  /** 재물 흐름 — \n 으로 2줄 */
  wealth: string
  /** 일 흐름 — \n 으로 2줄 */
  career: string
  /** 인연(사랑) 흐름 — \n 으로 2줄 */
  love: string
  /** 조심할 습관 · 균형 팁 — \n 으로 3줄 */
  caution: string
  /** 2027 핵심 조언 — 2문장 */
  advice2027: string
  tip1: string
  tip2: string
  tip3: string
}

export interface RichCompatCopy {
  /** 두 사람 교차 시너지 핵심 이야기 — \n\n 으로 2~3문단 */
  story: string
  /** 연애 궁합 — \n 으로 2줄 */
  love: string
  /** 직업(협업) 궁합 — \n 으로 2줄 */
  career: string
  /** 재물 궁합 — \n 으로 2줄 */
  wealth: string
  /** 갈등 주의 · 오래 가는 팁 — \n 으로 2~3줄 */
  caution: string
  /** 2027년 두 사람의 흐름 & 추천 행동 — 2문장 */
  advice2027: string
  tip1: string
  tip2: string
  tip3: string
}

export interface RichMessages {
  labels: RichLabels
  combos: RichComboCopy[]
  /** 키: `${eastKind}.${westKind}` 9종 */
  compat: Record<string, RichCompatCopy>
}

/** 손으로 저술한 ko·en 및 템플릿 조합 결과를 최종 i18n 키 맵으로 펼친다. */
export function flattenRichMessages(m: RichMessages): Record<string, string> {
  const out: Record<string, string> = {}
  const L = m.labels
  out['ew.rich.storyLabel'] = L.story
  out['ew.rich.strengthLabel'] = L.strength
  out['ew.rich.wealthLabel'] = L.wealth
  out['ew.rich.careerLabel'] = L.career
  out['ew.rich.loveLabel'] = L.love
  out['ew.rich.cautionLabel'] = L.caution
  out['ew.rich.yearLabel'] = L.year
  out['ew.rich.tipsLabel'] = L.tips
  out['ew.rich.cStoryLabel'] = L.cStory
  out['ew.rich.cLoveLabel'] = L.cLove
  out['ew.rich.cCareerLabel'] = L.cCareer
  out['ew.rich.cWealthLabel'] = L.cWealth
  out['ew.rich.cCautionLabel'] = L.cCaution
  out['ew.rich.cYearLabel'] = L.cYear
  out['ew.rich.cTipsLabel'] = L.cTips

  m.combos.forEach((c, i) => {
    out[`ew.combo.${i}.short`] = c.short
    out[`ew.combo.${i}.read`] = c.read
    out[`ew.combo.${i}.strengths`] = c.strengths
    out[`ew.combo.${i}.wealth`] = c.wealth
    out[`ew.combo.${i}.career`] = c.career
    out[`ew.combo.${i}.love`] = c.love
    out[`ew.combo.${i}.caution`] = c.caution
    out[`ew.combo.${i}.advice2027`] = c.advice2027
    out[`ew.combo.${i}.tip1`] = c.tip1
    out[`ew.combo.${i}.tip2`] = c.tip2
    out[`ew.combo.${i}.tip3`] = c.tip3
  })

  for (const ek of EAST_KINDS) {
    for (const wk of WEST_KINDS) {
      const id = `${ek}.${wk}`
      const c = m.compat[id]
      if (!c) continue
      out[`ew.compat.rich.${id}.story`] = c.story
      out[`ew.compat.rich.${id}.love`] = c.love
      out[`ew.compat.rich.${id}.career`] = c.career
      out[`ew.compat.rich.${id}.wealth`] = c.wealth
      out[`ew.compat.rich.${id}.caution`] = c.caution
      out[`ew.compat.rich.${id}.advice2027`] = c.advice2027
      out[`ew.compat.rich.${id}.tip1`] = c.tip1
      out[`ew.compat.rich.${id}.tip2`] = c.tip2
      out[`ew.compat.rich.${id}.tip3`] = c.tip3
    }
  }
  return out
}

/**
 * 템플릿 언어용 조각 묶음.
 *  w/e 각 배열 순서: [0]=강점, [1]=재물, [2]=일, [3]=인연, [4]=주의, [5]=팁
 *  ce/cw 각 배열 순서: [0]=이야기, [1]=연애, [2]=직업, [3]=재물, [4]=주의, [5]=2027, [6]=팁
 */
export interface RichFragments {
  labels: RichLabels
  w: Record<WestKey, [string, string, string, string, string, string]>
  e: Record<EastKey, [string, string, string, string, string, string]>
  x: {
    /** {name} 자리에 조합 이름이 들어간다 */
    synthesis: string
    nature: string
    /** {name} 자리에 조합 이름이 들어간다 */
    gift: string
    strengthX: string
    strengthY: string
    balance: string
    year: string
    genTip: string
    merge: string
  }
  ce: Record<EastRelKind, [string, string, string, string, string, string, string]>
  cw: Record<WestRelKind, [string, string, string, string, string, string, string]>
}

function fillName(template: string, name: string): string {
  return template.split('{name}').join(name)
}

/**
 * 조각 묶음 + 기존 1개 국어 기본팩(name·read·windowLine)을 합쳐
 * 손으로 저술한 것과 같은 모양(RichMessages)의 20조합·9궁합 문구를 만든다.
 */
export function buildMessagesFromFragments(f: RichFragments, base: Record<string, string>): RichMessages {
  const combos: RichComboCopy[] = COMBO_META.map((meta, i) => {
    const name = base[`ew.combo.${i}.name`] ?? ''
    const short = base[`ew.combo.${i}.read`] ?? ''
    const wLine = base[`ew.windowLine.${meta.window}`] ?? ''
    const w = f.w[meta.west]
    const e = f.e[meta.east]
    return {
      short,
      read: [short, `${fillName(f.x.synthesis, name)} ${f.x.nature}`, `${w[0]} ${e[0]}`].join('\n\n'),
      strengths: [fillName(f.x.gift, name), f.x.strengthX, f.x.strengthY].join('\n'),
      wealth: `${w[1]}\n${e[1]}`,
      career: `${w[2]}\n${e[2]}`,
      love: `${w[3]}\n${e[3]}`,
      caution: `${w[4]}\n${e[4]}\n${f.x.balance}`,
      advice2027: `${wLine} ${f.x.year}`.trim(),
      tip1: w[5],
      tip2: e[5],
      tip3: f.x.genTip,
    }
  })

  const compat: Record<string, RichCompatCopy> = {}
  for (const ek of EAST_KINDS) {
    for (const wk of WEST_KINDS) {
      const ce = f.ce[ek]
      const cw = f.cw[wk]
      compat[`${ek}.${wk}`] = {
        story: [ce[0], cw[0], f.x.merge].join('\n\n'),
        love: `${ce[1]}\n${cw[1]}`,
        career: `${ce[2]}\n${cw[2]}`,
        wealth: `${ce[3]}\n${cw[3]}`,
        caution: `${ce[4]}\n${cw[4]}\n${f.x.balance}`,
        advice2027: `${ce[5]} ${cw[5]}`,
        tip1: ce[6],
        tip2: cw[6],
        tip3: f.x.genTip,
      }
    }
  }

  return { labels: f.labels, combos, compat }
}

export function buildRichKeysFromFragments(f: RichFragments, base: Record<string, string>): Record<string, string> {
  return flattenRichMessages(buildMessagesFromFragments(f, base))
}
