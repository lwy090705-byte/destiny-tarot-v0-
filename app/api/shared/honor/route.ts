import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { sharedError, sharedJson, sharedPreflight } from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** 명예의 전당은 Pi 메인넷(Pi Network)에서 실제 정산 완료(completed)된 후원만 집계한다. */
const PI_MAINNET = 'Pi Network'
const PI_PAGE_SIZE = 1000
const PI_MAX_ROWS = 5000
const DEFAULT_LIMIT = 10
const MAX_LIMIT = 100

type DonationRow = {
  identifier: string
  nickname: string | null
  amount: number | null
  created_at: string | null
}

function maskNickname(raw: string): string {
  const name = raw.trim()
  if (!name) return '익명'
  if (name.length <= 2) return `${name[0]}*`
  if (name.length <= 4) return `${name.slice(0, 1)}**${name.slice(-1)}`
  return `${name.slice(0, 2)}***${name.slice(-1)}`
}

/**
 * pi_payments에서 메인넷 완료 후원(kind='donation' && status='completed' && network='Pi Network')만
 * identifier 고정 정렬로 1000행씩 끝까지 읽는다.
 * Supabase/PostgREST 기본 상한(1000행)에 잘려 합계가 틀어지지 않도록 페이지네이션한다.
 */
async function loadCompletedMainnetDonations(
  admin: ReturnType<typeof createSupabaseAdmin>
): Promise<{ rows: DonationRow[]; truncated: boolean }> {
  const rows: DonationRow[] = []
  for (let from = 0; from < PI_MAX_ROWS; from += PI_PAGE_SIZE) {
    const { data, error } = await admin
      .from('pi_payments')
      .select('identifier, nickname, amount, created_at')
      .eq('kind', 'donation')
      .eq('status', 'completed')
      .eq('network', PI_MAINNET)
      .not('nickname', 'is', null)
      .order('identifier', { ascending: true })
      .range(from, from + PI_PAGE_SIZE - 1)
    if (error) throw new Error(error.message)
    const page = (data ?? []) as DonationRow[]
    rows.push(...page)
    if (page.length < PI_PAGE_SIZE) return { rows, truncated: false }
  }
  return { rows, truncated: true }
}

/**
 * GET /api/shared/honor — 「명예의 전당」 shared ranking.
 *  - supporters: real mainnet completed Pi donations recorded in pi_payments (kind = donation)
 *  - contributors: community authors ranked by received likes
 */
export async function GET(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }

  const url = new URL(request.url)
  const limitRaw = url.searchParams.get('limit')
  const limitNum = limitRaw === null || limitRaw.trim() === '' ? NaN : Number(limitRaw)
  const limit = Number.isFinite(limitNum)
    ? Math.max(1, Math.min(MAX_LIMIT, Math.floor(limitNum)))
    : DEFAULT_LIMIT

  try {
    const admin = createSupabaseAdmin()

    let donations: DonationRow[] = []
    try {
      const loaded = await loadCompletedMainnetDonations(admin)
      donations = loaded.rows
      if (loaded.truncated) console.warn('[shared/honor] donations truncated at', PI_MAX_ROWS)
    } catch (err) {
      console.warn('[shared/honor] donations failed', err instanceof Error ? err.message : 'error')
    }

    const totals = new Map<string, { nickname: string; amount: number; lastAt: string }>()
    for (const row of donations) {
      const nickname = String(row.nickname ?? '').trim()
      if (!nickname) continue
      const amount = Number(row.amount) || 0
      const createdAt = String(row.created_at ?? '')
      const prev = totals.get(nickname.toLowerCase())
      if (prev) {
        prev.amount += amount
        if (createdAt > prev.lastAt) prev.lastAt = createdAt
      } else {
        totals.set(nickname.toLowerCase(), { nickname, amount, lastAt: createdAt })
      }
    }

    const supporters = [...totals.values()]
      .sort((a, b) => b.amount - a.amount || b.lastAt.localeCompare(a.lastAt))
      .slice(0, limit)
      .map((entry, index) => ({
        rank: index + 1,
        name: maskNickname(entry.nickname),
        amount: Math.round(entry.amount * 100) / 100,
        date: entry.lastAt.slice(0, 10),
      }))

    const { data: posts, error: postsErr } = await admin
      .from('community_posts')
      .select('author, likes')
      .or('is_hidden.is.null,is_hidden.eq.false')
      .limit(1000)

    if (postsErr) console.warn('[shared/honor] posts failed', postsErr.message)

    const authors = new Map<string, { author: string; posts: number; likes: number }>()
    for (const row of posts ?? []) {
      const author = String((row as { author?: string }).author ?? '').trim()
      if (!author) continue
      const likes = Number((row as { likes?: number }).likes) || 0
      const prev = authors.get(author.toLowerCase())
      if (prev) {
        prev.posts += 1
        prev.likes += likes
      } else {
        authors.set(author.toLowerCase(), { author, posts: 1, likes })
      }
    }

    const contributors = [...authors.values()]
      .sort((a, b) => b.likes - a.likes || b.posts - a.posts)
      .slice(0, limit)
      .map((entry, index) => ({
        rank: index + 1,
        name: entry.author,
        posts: entry.posts,
        likes: entry.likes,
      }))

    return sharedJson({ supporters, contributors, limit })
  } catch (err) {
    console.error('[shared/honor] error', err instanceof Error ? err.message : 'error')
    return sharedError(500, 'Honor ranking is unavailable')
  }
}

export async function OPTIONS() {
  return sharedPreflight()
}
