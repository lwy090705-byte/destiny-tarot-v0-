import { arPackA } from './ar-a'
import { arPackB } from './ar-b'
import { arExtraMessages } from './ar-extra'

export const arMessages: Record<string, string> = {
  ...arPackA,
  ...arPackB,
  ...arExtraMessages,
}
