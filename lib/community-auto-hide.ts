import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * 커뮤니티 실시간 자동 숨김(섀도우 숨김) 판정.
 *
 * 대상 계정(2026-12-29 오빠 승인 `자동숨김으로해` — 구·신버전 공통):
 *  - 닉네임 `li7503` / `@li7503` (대소문자 무시, 앞뒤 공백·앞 `@` 제거, NFKC)
 *  - pi_uid `0b101272-0fb8-4d7c-8e3c-a9924f0e417e`
 *  - profiles 행의 `referral_code` 또는 `user_code` 가 `V46SVA`
 *    (닉네임을 바꿔도 같은 추천코드를 쓰는 프로필이면 잡는다)
 *
 * 원칙:
 *  - 닉네임·알려진 pi_uid 일치는 DB 조회 없이 즉시 숨긴다(profiles 조회가 일시 오류여도 동작).
 *  - profiles 조회는 best-effort — 실패해도 정상 유저 글·댓글 작성은 절대 막지 않는다.
 *  - 숨김은 에러 없이 `is_hidden: true, hidden_by: 'auto-block', hidden_at` 으로 저장하고,
 *    응답은 일반 글/댓글과 같은 모양으로 돌려준다(차단 사실 비노출).
 */

/** 자동 숨김 행에 기록하는 hidden_by 값. */
export const AUTO_HIDE_HIDDEN_BY = 'auto-block'

const AUTO_HIDE_NICKNAMES = new Set(['li7503'])
const AUTO_HIDE_PI_UIDS = new Set(['0b101272-0fb8-4d7c-8e3c-a9924f0e417e'])
const AUTO_HIDE_USER_CODES = new Set(['v46sva'])

const PROFILE_COLUMNS = 'id, nickname, pi_uid, referral_code, user_code'

function normalizeText(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.normalize('NFKC').trim().toLowerCase()
}

/** 닉네임 비교 키: NFKC·trim·소문자·앞쪽 `@` 제거. */
export function normalizeAutoHideNickname(value: unknown): string {
  return normalizeText(value).replace(/^@+/, '').trim()
}

/** pi_uid/코드 비교 키: NFKC·trim·소문자. */
function normalizeAutoHideCode(value: unknown): string {
  return normalizeText(value)
}

export type CommunityAutoHideIdentity = {
  /** 작성자 닉네임 (요청 본문의 author). */
  author?: unknown
  /** 요청/세션에서 얻은 pi_uid (있으면). */
  piUid?: unknown
}

export type CommunityAutoHideDecision = {
  hide: boolean
  reason: 'nickname' | 'pi_uid' | 'profile_code' | null
}

const NO_HIDE: CommunityAutoHideDecision = { hide: false, reason: null }

/** 요청 본문에 pi_uid 계열 값이 들어 있으면 꺼낸다(공용 API는 세션이 없어 본문만 본다). */
export function pickRequestPiUid(body: Record<string, unknown> | null | undefined): string {
  if (!body) return ''
  for (const key of ['pi_uid', 'piUid', 'uid', 'author_pi_uid', 'authorPiUid']) {
    const value = body[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

/**
 * 실시간 자동 숨김 판정. 절대 throw 하지 않는다.
 * @param admin service_role Supabase 클라이언트 (profiles 조회용)
 */
export async function decideCommunityAutoHide(
  admin: SupabaseClient,
  identity: CommunityAutoHideIdentity
): Promise<CommunityAutoHideDecision> {
  const authorRaw = typeof identity.author === 'string' ? identity.author.normalize('NFKC').trim() : ''
  const authorKey = normalizeAutoHideNickname(identity.author)
  const uidKey = normalizeAutoHideCode(identity.piUid)

  // 1) 정적 일치 — DB 조회 없이 즉시.
  if (authorKey && AUTO_HIDE_NICKNAMES.has(authorKey)) {
    return { hide: true, reason: 'nickname' }
  }
  if (uidKey && AUTO_HIDE_PI_UIDS.has(uidKey)) {
    return { hide: true, reason: 'pi_uid' }
  }
  if (!authorKey && !uidKey) return NO_HIDE

  // 2) profiles 조회 — 닉네임(원문·@ 제거·@ 붙임) 또는 pi_uid 로 찾아 추천코드/uid 확인.
  try {
    const lookups: Promise<{ data: unknown; error: { message?: string } | null }>[] = []

    if (uidKey) {
      lookups.push(
        admin
          .from('profiles')
          .select(PROFILE_COLUMNS)
          .eq('pi_uid', uidKey)
          .limit(5) as unknown as Promise<{ data: unknown; error: { message?: string } | null }>
      )
    }

    const variants = new Set<string>()
    const stripped = authorRaw.replace(/^@+/, '').trim()
    for (const v of [authorRaw, stripped, stripped ? `@${stripped}` : '']) {
      if (v) variants.add(v)
    }
    for (const pattern of variants) {
      // 패턴에 와일드카드가 섞여도 아래 JS 재확인에서 걸러지므로 안전하다.
      lookups.push(
        admin
          .from('profiles')
          .select(PROFILE_COLUMNS)
          .ilike('nickname', pattern)
          .limit(5) as unknown as Promise<{ data: unknown; error: { message?: string } | null }>
      )
    }

    const results = await Promise.all(lookups)
    const rows: Record<string, unknown>[] = []
    for (const r of results) {
      if (r && Array.isArray(r.data)) {
        for (const row of r.data as Record<string, unknown>[]) rows.push(row)
      }
    }

    for (const row of rows) {
      const rowNick = normalizeAutoHideNickname(row.nickname)
      const rowUid = normalizeAutoHideCode(row.pi_uid)
      const matchesNick = Boolean(authorKey) && rowNick === authorKey
      const matchesUid = Boolean(uidKey) && rowUid === uidKey
      if (!matchesNick && !matchesUid) continue

      if (rowUid && AUTO_HIDE_PI_UIDS.has(rowUid)) {
        return { hide: true, reason: 'pi_uid' }
      }
      if (
        AUTO_HIDE_USER_CODES.has(normalizeAutoHideCode(row.referral_code)) ||
        AUTO_HIDE_USER_CODES.has(normalizeAutoHideCode(row.user_code))
      ) {
        return { hide: true, reason: 'profile_code' }
      }
    }
  } catch (err) {
    // 일시 오류로 정상 유저 작성을 막지 않는다.
    console.warn(
      '[community-auto-hide] profiles lookup failed (falling back to static match)',
      err instanceof Error ? err.message : 'error'
    )
  }

  return NO_HIDE
}

/** INSERT 페이로드에 합칠 숨김 컬럼. 숨김 대상이 아니면 빈 객체. */
export function autoHideInsertFields(decision: CommunityAutoHideDecision): {
  is_hidden?: true
  hidden_by?: string
  hidden_at?: string
} {
  if (!decision.hide) return {}
  return {
    is_hidden: true,
    hidden_by: AUTO_HIDE_HIDDEN_BY,
    hidden_at: new Date().toISOString(),
  }
}

/** 섀도우 숨김: 응답에서는 숨김 흔적을 지운 평범한 행으로 돌려준다. */
export function maskAutoHiddenRow<T extends Record<string, unknown>>(
  row: T,
  decision: CommunityAutoHideDecision
): T {
  if (!decision.hide) return row
  return { ...row, is_hidden: false, hidden_by: null, hidden_at: null }
}
