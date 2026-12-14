import { tlPackA } from './tl-a'
import { tlPackB } from './tl-b'
import { tlExtraMessages } from './tl-extra'

export const tlMessages: Record<string, string> = {
  ...tlPackA,
  ...tlPackB,
  ...tlExtraMessages,
}
