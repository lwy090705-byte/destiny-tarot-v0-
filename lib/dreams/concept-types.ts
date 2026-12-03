/** 꿈 소재를 표현하는 11개 언어(한국어 제외) 문구. */
export type ConceptLang =
  | 'en'
  | 'ja'
  | 'zh'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'hi'
  | 'vi'
  | 'th'
  | 'id'

export type ConceptLangs = Record<ConceptLang, string>

export const CONCEPT_LANGS: ConceptLang[] = [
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
]
