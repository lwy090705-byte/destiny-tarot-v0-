import { ruPackA } from './ru-a'
import { ruPackB } from './ru-b'
import { ruExtraMessages } from './ru-extra'

export const ruMessages: Record<string, string> = {
  ...ruPackA,
  ...ruPackB,
  ...ruExtraMessages,
}
