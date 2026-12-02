/**
 * Community mutate auth unit tests — mirrors lib/community-mutate-auth.ts.
 *
 * Stage 1 (P0-1): nicknames are no longer an input. Operator access comes only
 * from a verified Pi session (uid in MASTER_PI_UIDS or master/operator profile).
 *
 * Usage: node scripts/verify-community-mutate-auth.mjs
 */

function canMutateCommunityContent(input) {
  if (input.isPiOperator) {
    return { allowed: true, reason: 'pi_operator' }
  }
  const sessionUid = String(input.sessionPiUid || '').trim()
  if (!sessionUid) return { allowed: false, reason: 'denied' }
  const authorUid = String(input.authorPiUid || '').trim()
  if (authorUid && authorUid === sessionUid) {
    return { allowed: true, reason: 'author_pi_uid' }
  }
  return { allowed: false, reason: 'denied' }
}

function parseMasterPiUidsEnv(raw) {
  if (!raw || !String(raw).trim()) return []
  return String(raw)
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

function isUidInMasterList(uid, masterList) {
  const u = String(uid || '').trim()
  if (!u) return false
  return masterList.includes(u)
}

const cases = [
  {
    name: 'pi operator (env/DB approved uid) deletes any post',
    input: {
      isPiOperator: true,
      sessionPiUid: 'uid-op',
      authorPiUid: 'uid-other',
    },
    expectAllowed: true,
    expectReason: 'pi_operator',
  },
  {
    name: 'forged 대질주 nickname in body has no effect → DENIED',
    input: {
      isPiOperator: false,
      sessionPiUid: 'uid-attacker',
      authorPiUid: 'uid-victim',
      // legacy callers may still send this; it must be ignored by the server
      nickname: '대질주',
      isDaejiljuMaster: true,
    },
    expectAllowed: false,
    expectReason: 'denied',
  },
  {
    name: 'anonymous request (no session uid) → DENIED',
    input: {
      isPiOperator: false,
      sessionPiUid: '',
      authorPiUid: null,
    },
    expectAllowed: false,
    expectReason: 'denied',
  },
  {
    name: 'author matching pi_uid allowed',
    input: {
      isPiOperator: false,
      sessionPiUid: 'uid-author',
      authorPiUid: 'uid-author',
    },
    expectAllowed: true,
    expectReason: 'author_pi_uid',
  },
]

let failed = 0
for (const c of cases) {
  const r = canMutateCommunityContent(c.input)
  const ok = r.allowed === c.expectAllowed && r.reason === c.expectReason
  if (!ok) {
    failed += 1
    console.error('FAIL', c.name, r)
  } else {
    console.log('ok', c.name)
  }
}

const envCases = [
  {
    name: 'env allow-list parses comma separated uids',
    raw: ' uid-a , uid-b,,',
    uid: 'uid-b',
    expect: true,
  },
  {
    name: 'empty env allow-list grants nothing',
    raw: '',
    uid: 'uid-a',
    expect: false,
  },
  {
    name: 'empty uid never matches',
    raw: 'uid-a',
    uid: '',
    expect: false,
  },
]

for (const c of envCases) {
  const got = isUidInMasterList(c.uid, parseMasterPiUidsEnv(c.raw))
  if (got !== c.expect) {
    failed += 1
    console.error('FAIL', c.name, got)
  } else {
    console.log('ok', c.name)
  }
}

if (failed) {
  console.error(`${failed} failed`)
  process.exit(1)
}
console.log('all passed')
