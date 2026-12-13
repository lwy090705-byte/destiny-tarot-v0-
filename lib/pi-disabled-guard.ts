import { NextResponse } from 'next/server'
import { IS_PLAYSTORE } from '@/lib/platform'

/**
 * Play 스토어 빌드에서는 Pi 결제·Pi 로그인 API를 아예 막는다.
 *
 * Pi 빌드와 같은 서버 코드를 쓰므로, 배포 환경변수(NEXT_PUBLIC_PLATFORM=playstore)만
 * 잘못 섞여도 Play 스토어 앱에서 Pi 결제가 열릴 수 있다. 그 사고를 막는 서버 쪽 잠금이다.
 * Pi 빌드에서는 `null`을 돌려주고 라우트가 그대로 진행한다.
 */
export function rejectPiRouteOnPlaystore(): NextResponse | null {
  if (!IS_PLAYSTORE) return null
  return NextResponse.json(
    {
      error: 'Pi payments are not available in the Google Play edition.',
      code: 'PI_DISABLED',
    },
    { status: 503 }
  )
}
