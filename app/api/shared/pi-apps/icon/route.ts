import type { NextRequest } from 'next/server'
import {
  allowRequest,
  clientIp,
  sharedError,
  sharedJson,
  sharedPreflight,
} from '@/lib/shared-cors'
import {
  PI_SHOWCASE_ICON_MAX_BYTES,
  PI_SHOWCASE_ICON_MIME_TYPES,
  detectShowcaseIconType,
  isPiAppsShowcaseEnabled,
} from '@/lib/pi-showcase'
import { uploadShowcaseIcon } from '@/lib/pi-showcase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const ALLOWED_MIMES = new Set<string>(PI_SHOWCASE_ICON_MIME_TYPES)

/**
 * POST /api/shared/pi-apps/icon — Pi 앱 쇼케이스 아이콘 사진 업로드.
 *
 * multipart/form-data 의 `file` 필드를 받아 검증 후 공개 Storage 버킷
 * `pi-showcase-icons` 에 저장하고 공개 https:// URL 을 돌려준다.
 *
 * 방어선(모두 서버에서 강제):
 *  1. 기능 스위치 꺼짐 → 404 FEATURE_DISABLED
 *  2. IP당 10분에 20회 제한 → 429 RATE_LIMITED
 *  3. 2MB 초과 → 413 FILE_TOO_LARGE
 *  4. SVG·HTML·스크립트 등 비허용 MIME → 400 UNSUPPORTED_TYPE (SVG 절대 금지 · XSS)
 *  5. 매직 바이트(PNG/JPEG/WebP) 불일치·위조 → 400 INVALID_FILE_TYPE / MIME_MISMATCH
 *  6. 파일명은 서버가 UUID 로 새로 붙인다(`icons/<YYYY-MM>/<uuid>.<ext>`) — 원본 파일명 미사용
 *  7. 업로드는 서비스 롤(SUPABASE_SERVICE_ROLE_KEY)만 — 익명 쓰기 정책 없음
 */
export async function OPTIONS() {
  return sharedPreflight()
}

export async function POST(request: NextRequest) {
  if (!isPiAppsShowcaseEnabled()) {
    return sharedError(404, 'Not found', 'FEATURE_DISABLED')
  }

  const ip = clientIp(request)
  if (!allowRequest(`pi-apps-icon:${ip}`, 20, 10 * 60 * 1000)) {
    return sharedError(429, 'Too many requests', 'RATE_LIMITED')
  }

  // multipart 경계·헤더 여유분 포함해 대략 이 크기를 넘으면 본문을 다 읽기 전에 거절.
  const contentLength = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(contentLength) && contentLength > PI_SHOWCASE_ICON_MAX_BYTES + 64 * 1024) {
    return sharedError(413, 'Image must be 2MB or smaller', 'FILE_TOO_LARGE')
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return sharedError(400, 'Invalid multipart form data', 'INVALID_FORM')
  }

  const rawFile = form.get('file')
  if (!rawFile || typeof rawFile === 'string') {
    return sharedError(400, 'An image file is required (field: file)', 'FILE_REQUIRED')
  }
  const file = rawFile as File

  if (!file.size || file.size <= 0) {
    return sharedError(400, 'The file is empty', 'EMPTY_FILE')
  }
  if (file.size > PI_SHOWCASE_ICON_MAX_BYTES) {
    return sharedError(413, 'Image must be 2MB or smaller', 'FILE_TOO_LARGE')
  }

  // ② 신고된 MIME 타입 — PNG/JPEG/WebP 만. SVG(XSS)·GIF 등은 즉시 거절.
  const declaredMime = String(file.type || '').toLowerCase().split(';')[0].trim()
  if (!ALLOWED_MIMES.has(declaredMime)) {
    return sharedError(
      400,
      'Only PNG, JPEG or WebP images are allowed (SVG is not allowed)',
      'UNSUPPORTED_TYPE'
    )
  }

  // ③ 실제 바이트(매직 바이트)로 다시 확인 — Content-Type 위조 차단.
  let bytes: Uint8Array
  try {
    bytes = new Uint8Array(await file.arrayBuffer())
  } catch {
    return sharedError(400, 'Could not read the uploaded file', 'READ_FAILED')
  }
  if (bytes.byteLength > PI_SHOWCASE_ICON_MAX_BYTES) {
    return sharedError(413, 'Image must be 2MB or smaller', 'FILE_TOO_LARGE')
  }
  const detected = detectShowcaseIconType(bytes)
  if (!detected) {
    return sharedError(
      400,
      'File content is not a valid PNG, JPEG or WebP image',
      'INVALID_FILE_TYPE'
    )
  }
  if (detected.mime !== declaredMime) {
    return sharedError(
      400,
      'The declared image type does not match the file content',
      'MIME_MISMATCH'
    )
  }

  const uploaded = await uploadShowcaseIcon({
    data: bytes,
    mime: detected.mime,
    ext: detected.ext,
  })
  if (!uploaded.ok) {
    return sharedError(uploaded.status, uploaded.error, uploaded.code)
  }

  return sharedJson({ ok: true, iconUrl: uploaded.iconUrl }, { status: 200 })
}
