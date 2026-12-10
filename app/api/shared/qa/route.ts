import type { NextRequest } from 'next/server'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** TEMPORARY: remove QA test posts created by the v7 integration check. */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) return Response.json({ error: 'no service role' }, { status: 503 })
  const body = (await request.json().catch(() => ({}))) as { author?: string }
  const author = (body.author ?? '').trim()
  if (author !== 'v7-qa') return Response.json({ error: 'forbidden' }, { status: 403 })

  const admin = createSupabaseAdmin()
  const { data: posts } = await admin.from('community_posts').select('id').eq('author', author)
  const ids = (posts ?? []).map((p) => String((p as { id: string }).id))
  for (const id of ids) {
    await admin.from('community_post_likes').delete().eq('post_id', id)
    await admin.from('community_comments').delete().eq('post_id', id)
    await admin.from('community_posts').delete().eq('id', id)
  }
  return Response.json({ removed: ids })
}
