import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createSupabaseAdmin, hasSupabaseServiceRole } from '@/lib/supabase-admin'
import { allowRequest, clientIp } from '@/lib/shared-cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * 카드 이미지 서버 다운로드 API — `https://` 주소로 PNG를 내려준다.
 *
 * 왜 필요한가:
 *  · 카드 저장 모달의 PNG는 브라우저에서 HTML5 Canvas로 만든 `data:image/png`다.
 *    Android WebView(예: Pi Browser)는 `data:` 스킴의 `<a download>`와 이미지 길게 누르기를
 *    모두 막아서 저장이 되지 않는다. `https://` 주소로 내려주면 WebView의 다운로드 처리나
 *    외부 브라우저에서 열어 저장할 수 있다.
 *
 * 어떻게 동작하나 (추가 유료 서비스 0원):
 *  · POST /api/share-card  { dataUrl: "data:image/png;base64,...", name?: "destiny-tarot-east-west-..." }
 *      → PNG인지 검증(매직바이트·IHDR 크기·IEND·2MB 이하) → Supabase Storage 비공개 버킷
 *        `share-cards`에 난수 UUID 파일명(`<uuid>.png`)으로 저장 → 24시간 TTL
 *      → { id, downloadUrl, viewUrl, expiresInSeconds }
 *  · GET  /api/share-card?id=<uuid>&dl=1&name=<파일명>
 *      → `Content-Type: image/png`, `Content-Disposition: attachment; filename="<파일명>.png"`
 *  · GET  /api/share-card?id=<uuid>
 *      → 같은 이미지를 inline(브라우저 이미지 보기)으로 내려준다.
 *
 * 메모리 캐시가 아니라 Supabase Storage에 저장하므로 Vercel 서버리스 인스턴스가
 * 여러 개로 갈라져도 POST한 인스턴스와 GET한 인스턴스가 달라도 그대로 동작한다.
 * 버킷은 비공개(private)이며 service role 로만 읽고 쓴다. 주소는 추측 불가능한
 * UUID(122비트 난수)이고 24시간이 지난 파일은 새 업로드 때 정리한다.
 *
 * 3탄 '2027 맞춤 행운 부적' 등 다른 카드 이미지도 같은 API를 그대로 재사용할 수 있다
 * (`name`으로 파일명만 바꾼다).
 */

const BUCKET = 'share-cards'
/** 업로드 허용 최대 크기(디코딩 후 PNG 바이트). 카드 PNG는 1080×1920에 ~1.5MB. */
const MAX_IMAGE_BYTES = 2 * 1024 * 1024
/** 임시 보관 시간 — 24시간 뒤 정리된다. */
const TTL_MS = 24 * 60 * 60 * 1000
/** IHDR 가로·세로 상한(비정상적으로 큰 이미지 거부). */
const MAX_DIMENSION = 4096
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/** 다운로드 파일명 — 영문·숫자·`_`·`-`만, 64자 이하(경로 조작·헤더 주입 차단). */
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/
const DEFAULT_NAME = 'destiny-tarot-card'
const DATA_URL_PREFIX = 'data:image/png;base64,'
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
/** PNG 마지막 8바이트는 항상 IEND 청크(길이 0 + "IEND" + CRC 0xAE426082). */
const PNG_IEND_TAIL = [0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]
const MAX_BASE64_LENGTH = Math.ceil(MAX_IMAGE_BYTES / 3) * 4 + 8

const BASE_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,HEAD,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  'X-Content-Type-Options': 'nosniff',
}

function jsonResponse(status: number, body: unknown): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { ...BASE_HEADERS, 'Cache-Control': 'no-store' },
  })
}

export function OPTIONS(): NextResponse {
  return new NextResponse(null, { status: 204, headers: BASE_HEADERS })
}

/** 버킷이 없으면 service role로 한 번 만들어 둔다(비공개·PNG 전용·2MB 제한). */
let bucketReady = false

async function ensureBucket(supabase: SupabaseClient): Promise<void> {
  if (bucketReady) return
  const { error: getError } = await supabase.storage.getBucket(BUCKET)
  if (!getError) {
    bucketReady = true
    return
  }
  const { error: createError } = await supabase.storage.createBucket(BUCKET, {
    public: false,
    allowedMimeTypes: ['image/png'],
    fileSizeLimit: MAX_IMAGE_BYTES,
  })
  if (createError && !/already exists|duplicate/i.test(createError.message)) {
    throw createError
  }
  bucketReady = true
}

/** 24시간이 지난 임시 파일을 정리한다(최선 노력 — 실패해도 업로드 응답에는 영향 없음). */
async function cleanupExpired(supabase: SupabaseClient): Promise<void> {
  try {
    const { data, error } = await supabase.storage.from(BUCKET).list('', {
      limit: 200,
      sortBy: { column: 'created_at', order: 'asc' },
    })
    if (error || !data?.length) return
    const cutoff = Date.now() - TTL_MS
    const stale = data
      .filter((file) => Boolean(file.id) && Boolean(file.created_at) && Date.parse(file.created_at as string) < cutoff)
      .map((file) => file.name)
    if (stale.length) await supabase.storage.from(BUCKET).remove(stale)
  } catch {
    /* best effort */
  }
}

type ParsedPng = { ok: true; bytes: Uint8Array } | { ok: false; status: number; error: string; code: string }

/** data URL(base64) → PNG 바이트. 매직바이트·IHDR 크기·IEND·크기 제한을 모두 검증한다. */
function parsePngDataUrl(raw: unknown): ParsedPng {
  if (typeof raw !== 'string' || !raw) {
    return { ok: false, status: 400, error: 'dataUrl is required', code: 'MISSING_DATA_URL' }
  }
  const base64 = raw.startsWith(DATA_URL_PREFIX) ? raw.slice(DATA_URL_PREFIX.length) : raw
  if (!base64) {
    return { ok: false, status: 400, error: 'Empty image data', code: 'EMPTY_IMAGE' }
  }
  if (base64.length > MAX_BASE64_LENGTH) {
    return { ok: false, status: 413, error: 'Image is too large (max 2MB)', code: 'IMAGE_TOO_LARGE' }
  }
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    return { ok: false, status: 400, error: 'Invalid base64 data', code: 'BAD_BASE64' }
  }
  const bytes = Buffer.from(base64, 'base64')
  if (bytes.length > MAX_IMAGE_BYTES) {
    return { ok: false, status: 413, error: 'Image is too large (max 2MB)', code: 'IMAGE_TOO_LARGE' }
  }
  if (bytes.length < 64 || !PNG_SIGNATURE.every((b, i) => bytes[i] === b)) {
    return { ok: false, status: 415, error: 'Only PNG images are supported', code: 'NOT_PNG' }
  }
  // IHDR: 8바이트 시그니처 + 4바이트 길이(13) + 4바이트 "IHDR" + 가로(4) + 세로(4)
  const isIhdr = bytes.subarray(12, 16).toString('latin1') === 'IHDR'
  if (!isIhdr) {
    return { ok: false, status: 415, error: 'Invalid PNG header', code: 'BAD_PNG' }
  }
  const width = bytes.readUInt32BE(16)
  const height = bytes.readUInt32BE(20)
  if (width < 1 || height < 1 || width > MAX_DIMENSION || height > MAX_DIMENSION) {
    return { ok: false, status: 415, error: 'Invalid PNG dimensions', code: 'BAD_PNG_SIZE' }
  }
  const tail = bytes.subarray(bytes.length - 8)
  if (!PNG_IEND_TAIL.every((b, i) => tail[i] === b)) {
    return { ok: false, status: 415, error: 'Truncated PNG data', code: 'BAD_PNG_TAIL' }
  }
  return { ok: true, bytes }
}

/**
 * POST /api/share-card — 카드 PNG를 임시 저장하고 다운로드 주소를 돌려준다.
 * 응답의 downloadUrl / viewUrl 은 이 사이트 기준 **상대 경로**다(클라이언트가 origin을 붙인다).
 */
export async function POST(request: NextRequest) {
  if (!hasSupabaseServiceRole()) {
    return jsonResponse(503, { error: 'Share card storage is not configured', code: 'STORAGE_NOT_CONFIGURED' })
  }
  if (!allowRequest(`share-card:post:${clientIp(request)}`, 20, 60_000)) {
    return jsonResponse(429, { error: 'Too many requests', code: 'RATE_LIMITED' })
  }

  let body: { dataUrl?: unknown; name?: unknown }
  try {
    body = (await request.json()) as { dataUrl?: unknown; name?: unknown }
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON', code: 'BAD_JSON' })
  }

  const parsed = parsePngDataUrl(body?.dataUrl)
  if (!parsed.ok) {
    return jsonResponse(parsed.status, { error: parsed.error, code: parsed.code })
  }
  const name = typeof body?.name === 'string' && NAME_RE.test(body.name) ? body.name : DEFAULT_NAME

  try {
    const supabase = createSupabaseAdmin()
    await ensureBucket(supabase)

    const id = crypto.randomUUID()
    const path = `${id}.png`
    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, parsed.bytes, {
      contentType: 'image/png',
      cacheControl: '600',
      upsert: false,
    })
    if (uploadError) {
      console.error('[share-card] upload failed', uploadError.message)
      return jsonResponse(500, { error: 'Could not store the card image', code: 'UPLOAD_FAILED' })
    }

    await cleanupExpired(supabase)

    return jsonResponse(201, {
      id,
      downloadUrl: `/api/share-card?id=${id}&dl=1&name=${name}`,
      viewUrl: `/api/share-card?id=${id}`,
      expiresInSeconds: Math.floor(TTL_MS / 1000),
    })
  } catch (error) {
    console.error('[share-card] post failed', error instanceof Error ? error.message : String(error))
    return jsonResponse(500, { error: 'Could not store the card image', code: 'STORAGE_ERROR' })
  }
}

async function respondWithCard(request: NextRequest, headOnly: boolean): Promise<NextResponse> {
  if (!hasSupabaseServiceRole()) {
    return jsonResponse(503, { error: 'Share card storage is not configured', code: 'STORAGE_NOT_CONFIGURED' })
  }
  if (!allowRequest(`share-card:get:${clientIp(request)}`, 600, 60_000)) {
    return jsonResponse(429, { error: 'Too many requests', code: 'RATE_LIMITED' })
  }

  const params = request.nextUrl.searchParams
  const id = params.get('id') ?? ''
  if (!UUID_RE.test(id)) {
    return jsonResponse(400, { error: 'Invalid id', code: 'BAD_ID' })
  }
  const attachment = params.get('dl') === '1'
  const rawName = params.get('name') ?? ''
  const name = NAME_RE.test(rawName) ? rawName : DEFAULT_NAME

  try {
    const supabase = createSupabaseAdmin()
    const { data, error } = await supabase.storage.from(BUCKET).download(`${id}.png`)
    if (error || !data) {
      return jsonResponse(404, { error: 'Card not found or expired', code: 'NOT_FOUND' })
    }
    const bytes = new Uint8Array(await data.arrayBuffer())
    if (bytes.length < 8 || !PNG_SIGNATURE.every((b, i) => bytes[i] === b)) {
      return jsonResponse(404, { error: 'Card not found or expired', code: 'NOT_FOUND' })
    }

    const headers: Record<string, string> = {
      ...BASE_HEADERS,
      'Content-Type': 'image/png',
      'Content-Length': String(bytes.length),
      'Content-Disposition': `${attachment ? 'attachment' : 'inline'}; filename="${name}.png"`,
      'Cache-Control': 'private, max-age=600',
    }
    return new NextResponse(headOnly ? null : bytes, { status: 200, headers })
  } catch (error) {
    console.error('[share-card] get failed', error instanceof Error ? error.message : String(error))
    return jsonResponse(500, { error: 'Could not load the card image', code: 'STORAGE_ERROR' })
  }
}

/** GET /api/share-card?id=<uuid>[&dl=1][&name=<파일명>] — PNG 이미지 응답. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  return respondWithCard(request, false)
}

/** HEAD — curl -I 등으로 헤더(Content-Type·Content-Length·Content-Disposition)만 확인. */
export async function HEAD(request: NextRequest): Promise<NextResponse> {
  return respondWithCard(request, true)
}
