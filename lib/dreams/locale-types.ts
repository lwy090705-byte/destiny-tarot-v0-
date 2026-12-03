import type { DreamColor, DreamPolarity, DreamTheme } from './dream-types'
import type { ConceptLang } from './concept-types'

/**
 * 한국어 외 11개 언어에서 사용하는 문장 틀.
 * - 꿈마다 다른 부분은 `{c}`(소재 표현), `{color}`(행운의 색), `{number}`(행운의 숫자)로 채운다.
 * - `data-*.ts` 의 한국어 원문과 같은 뜻이 되도록 주제(theme)·기운(polarity)별로 나눠 두었다.
 */
export interface LocaleCopy {
  /** 제목 틀: 예) 'Dream of {c}' */
  title: string
  summary: Record<DreamPolarity, string>
  themeLabel: Record<DreamTheme, string>
  polarityLabel: Record<DreamPolarity, string>
  color: Record<DreamColor, string>
  whyTheme: Record<DreamTheme, string>
  whyPolarity: Record<DreamPolarity, string>
  adviceTheme: Record<DreamTheme, string>
  advicePolarity: Record<DreamPolarity, string>
  /** '{color}', '{number}' 치환 */
  tip: Record<DreamPolarity, string>
  /** 같은 주제·기운에서 문장이 반복되지 않도록 덧붙이는 5개의 문장 */
  variety: string[]
}

export type LocaleKey = ConceptLang
