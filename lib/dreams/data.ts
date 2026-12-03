import { animalDreams } from './data-animal'
import { wealthDreams } from './data-wealth'
import { natureDreams } from './data-nature'
import { peopleDreams } from './data-people'
import { situationDreams } from './data-situation'
import { placeDreams } from './data-place'
import type { DreamEntry } from './dream-types'

/** 한국어 원문 156편 — 주제별 26편씩. */
export const dreamEntries: DreamEntry[] = [
  ...animalDreams,
  ...wealthDreams,
  ...natureDreams,
  ...peopleDreams,
  ...situationDreams,
  ...placeDreams,
]

export const DREAM_TOTAL = dreamEntries.length
