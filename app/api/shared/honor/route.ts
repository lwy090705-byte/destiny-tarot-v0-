import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { sharedError, sharedJson, sharedPreflight } from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function maskNickname(raw: string): string {
  const name = raw.trim()
  if (!name) return '익명'
  if (name.length <= 2) return `${name[0]}*`
  if (name.length <= 4) return `${name.slice(0, 1)}**${name.slice(-1)}`
  return `${name.slice(0, 2)}***${name.slice(-1)}`
}

/**
 * GET /api/shared/honor — 「명예의 전당」 shared ranking.
 *  - supporters: real Pi donations recorded in pi_payments (kind = donation)
 *  - contributors: community authors ranked by received likes
 */
export async function GET(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return sharedError(503, 'Shared API is not configured', 'SERVICE_ROLE_MISSING')
  }

  const url = new URL(request.url)
  const limitParam = Number(url.searchParams.get('limit'))
  const limit = Number.isFinite(limitParam) ? Math.max(1, Math.min(20, Math.floor(limitParam))) : 10

  try {
    const admin = createSupabaseAdmin()

    const { data: donations, error: donationErr } = await admin
      .from('pi_payments')
      .select('nickname, amount, created_at')
      .eq('kind', 'donation')
      .in('status', ['approved', 'completed'])
      .not('nickname', 'is', null)
      .order('created_at', { ascending: false })
      .limit(500)

    if (donationErr) console.warn('[shared/honor] donations failed', donationErr.message)

    const totals = new Map<string, { nickname: string; amount: number; lastAt: string }>()
    for (const row of donations ?? []) {
      const nickname = String((row as { nickname?: string }).nickname ?? '').trim()
      if (!nickname) continue
      const amount = Number((row as { amount?: number }).amount) || 0
      const createdAt = String((row as { created_at?: string }).created_at ?? '')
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
