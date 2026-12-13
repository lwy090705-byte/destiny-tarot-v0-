import { NextRequest, NextResponse } from 'next/server'
import { rejectPiRouteOnPlaystore } from '@/lib/pi-disabled-guard'
import {
  PI_SESSION_COOKIE,
  createPiSessionToken,
  isPiSessionSecretConfigured,
  piSessionCookieOptions,
  readPiSessionFromRequest,
  verifyPiAccessToken,
} from '@/lib/pi-session-server'

export async function GET(request: NextRequest) {
  const piDisabled = rejectPiRouteOnPlaystore()
  if (piDisabled) return piDisabled

  const user = readPiSessionFromRequest(request)
  if (!user) {
    return NextResponse.json(
      {
        authenticated: false,
        reason: 'missing_pi_session',
        hint: 'POST /api/pi/auth with Pi accessToken first; cookie or Authorization Bearer required',
      },
      { status: 200 }
    )
  }

  return NextResponse.json({ authenticated: true, user })
}

export async function POST(request: NextRequest) {
  const piDisabled = rejectPiRouteOnPlaystore()
  if (piDisabled) return piDisabled

  // Fail closed (P0-2): never sign sessions with the public development key.
  if (!isPiSessionSecretConfigured()) {
    console.error(
      '[pi/auth] PI_SESSION_SECRET is missing in production — refusing to issue sessions'
    )
    return NextResponse.json(
      { success: false, error: 'Session signing is not configured' },
      { status: 503 }
    )
  }

  try {
    const body = (await request.json()) as { accessToken?: string }
    const accessToken = body.accessToken?.trim()

    if (!accessToken) {
      return NextResponse.json(
        { success: false, error: 'accessToken is required' },
        { status: 400 }
      )
    }

    const user = await verifyPiAccessToken(accessToken)
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid Pi access token' },
        { status: 401 }
      )
    }

    const sessionToken = createPiSessionToken(user)
    const response = NextResponse.json({
      success: true,
      user,
      /** Same value as httpOnly cookie — Pi Browser must send this as Authorization if cookies are blocked. */
      sessionToken,
    })
    response.cookies.set(PI_SESSION_COOKIE, sessionToken, piSessionCookieOptions())
    return response
  } catch (error) {
    console.error('[pi/auth] POST failed', error)
    return NextResponse.json(
      { success: false, error: 'Authentication failed' },
      { status: 500 }
    )
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true })
  response.cookies.set(PI_SESSION_COOKIE, '', {
    ...piSessionCookieOptions(),
    maxAge: 0,
  })
  return response
}
