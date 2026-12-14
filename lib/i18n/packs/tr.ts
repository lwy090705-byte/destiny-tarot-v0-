import { trPackA } from './tr-a'
import { trPackB } from './tr-b'
import { trExtraMessages } from './tr-extra'

export const trMessages: Record<string, string> = {
  ...trPackA,
  ...trPackB,
  ...trExtraMessages,
}
