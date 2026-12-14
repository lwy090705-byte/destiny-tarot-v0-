import { bnPackA } from './bn-a'
import { bnPackB } from './bn-b'
import { bnExtraMessages } from './bn-extra'

export const bnMessages: Record<string, string> = {
  ...bnPackA,
  ...bnPackB,
  ...bnExtraMessages,
}
