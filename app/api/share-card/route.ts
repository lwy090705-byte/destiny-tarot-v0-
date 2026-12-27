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
 *      → PNG인지 검증(매직바이트·IHDR 크기·IEND·3.2MB 이하) → Supabase Storage 비공개 버킷
 *        `share-cards`에 난수 UUID 파일명(`<uuid>.png`)으로 저장 → 24시간 TTL
 *      → { id, downloadUrl, viewUrl, pageUrl, expiresInSeconds }
 *  · GET  /api/share-card?id=<uuid>&dl=1&name=<파일명>
 *      → `Content-Type: image/png`, `Content-Disposition: attachment; filename="<파일명>.png"`
 *  · GET  /api/share-card?id=<uuid>
 *      → 같은 이미지를 inline(브라우저 이미지 보기)으로 내려준다.
 *  · GET  /api/share-card?id=<uuid>&page=1&name=<파일명>&lang=<언어>
 *      → 1080×1920 원본 PNG를 그대로 열면 모바일에서 확대·잘려 보이는 문제를 없앤
 *        **화면 맞춤 HTML 보기 페이지**(다크 네이비·골드). 카드 이미지는 화면 안에
 *        통째로 들어오게(object-fit: contain) 줄이고, 아래에 `↓ PNG 저장`·`주소 복사` 버튼을 둔다.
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
/**
 * 업로드 허용 최대 크기(디코딩 후 PNG 바이트).
 * 별자리 카드 PNG는 1080×1920에 ~1.7MB이지만, 사진 질감의 베이스 위에 그리는
 * 3탄 행운 부적(정통 황지 재물 ~2.5MB · 倒福 ~3.2MB)은 2MB를 넘는다.
 * Vercel 함수 요청 본문 한도(4.5MB) 안에서 base64(≈3.19MB → 4.25MB)가 들어가도록 3.2MB로 잡는다.
 */
const MAX_IMAGE_BYTES = Math.floor(3.2 * 1024 * 1024) // 3,355,443 bytes (정수 — DB bigint 비교·bucket 한도와 정확히 맞춘다)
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

/** 버킷이 없으면 service role로 한 번 만들어 둔다(비공개·PNG 전용·3.2MB 제한). 기존 버킷 한도가 낮으면 올린다. */
let bucketReady = false

async function ensureBucket(supabase: SupabaseClient): Promise<void> {
  if (bucketReady) return
  const { data: existing, error: getError } = await supabase.storage.getBucket(BUCKET)
  if (!getError) {
    // 기존 버킷이 예전 2MB 한도로 만들어져 있으면 새 한도로 올려 준다(안 하면 큰 부적이 거부됨).
    const currentLimit =
      typeof (existing as { file_size_limit?: unknown } | null)?.file_size_limit === 'number'
        ? (existing as { file_size_limit: number }).file_size_limit
        : 0
    if (currentLimit < MAX_IMAGE_BYTES) {
      const { error: updateError } = await supabase.storage.updateBucket(BUCKET, {
        public: false,
        allowedMimeTypes: ['image/png'],
        fileSizeLimit: MAX_IMAGE_BYTES,
      })
      if (updateError) {
        console.error('[share-card] bucket limit update failed', updateError.message)
      }
    }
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
    return { ok: false, status: 413, error: 'Image is too large (max 3.2MB)', code: 'IMAGE_TOO_LARGE' }
  }
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    return { ok: false, status: 400, error: 'Invalid base64 data', code: 'BAD_BASE64' }
  }
  const bytes = Buffer.from(base64, 'base64')
  if (bytes.length > MAX_IMAGE_BYTES) {
    return { ok: false, status: 413, error: 'Image is too large (max 3.2MB)', code: 'IMAGE_TOO_LARGE' }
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
      pageUrl: `/api/share-card?id=${id}&page=1&name=${name}`,
      expiresInSeconds: Math.floor(TTL_MS / 1000),
    })
  } catch (error) {
    console.error('[share-card] post failed', error instanceof Error ? error.message : String(error))
    return jsonResponse(500, { error: 'Could not store the card image', code: 'STORAGE_ERROR' })
  }
}

/** ---------- 화면 맞춤 HTML 보기 페이지 (GET /api/share-card?id=<uuid>&page=1) ---------- */

/** HTML 보기 페이지를 지원하는 17개 언어(앱 `ALL_LANGUAGES`와 같은 목록). */
const PAGE_LANGS = [
  'ko', 'en', 'ja', 'zh', 'es', 'fr', 'de', 'pt', 'hi', 'vi', 'th', 'id', 'tl', 'tr', 'ar', 'bn', 'ru',
] as const
type PageLang = (typeof PAGE_LANGS)[number]

type PageStrings = {
  /** 앱 이름 */
  brand: string
  /** 페이지 제목 */
  title: string
  /** `← 돌아가기` 버튼 라벨 */
  back: string
  /** `↓ PNG 저장` 버튼 라벨 */
  download: string
  /** `주소 복사` 버튼 라벨 */
  copyUrl: string
  /** 복사 완료 토스트 */
  copied: string
  /** 저장 실패(WebView) 시 안내 토스트 — 길게 눌러 저장 / 주소 복사 후 브라우저 */
  saveGuide: string
  /** 카드 이미지 대체 텍스트 */
  alt: string
}

/** 17개국어 페이지 문구 — 앱 `lib/i18n/zodiac-eastwest`의 기존 번역(ew.share.*, app.title)을 그대로 쓴다. */
const PAGE_STRINGS: Record<PageLang, PageStrings> = {
  ko: { brand: '운명과 타로', title: '카드 저장', back: '돌아가기', download: 'PNG 저장', copyUrl: '주소 복사', copied: '링크가 복사됐어요!', saveGuide: '이미지를 길게 눌러 저장하거나, ‘주소 복사’ 후 브라우저에서 열어 저장해 주세요.', alt: '공유 카드 이미지' },
  en: { brand: 'Destiny & Tarot', title: 'Save your card', back: 'Back', download: 'Save PNG', copyUrl: 'Copy link', copied: 'Link copied!', saveGuide: 'Long-press the image to save it, or tap “Copy link” and open it in your browser to save.', alt: 'Shared card image' },
  ja: { brand: '運命とタロット', title: 'カードを保存', back: '戻る', download: 'PNGをダウンロード', copyUrl: 'URLをコピー', copied: 'リンクをコピーしました！', saveGuide: '画像を長押しして保存するか、「URLをコピー」してブラウザで開いて保存してください。', alt: '共有カード画像' },
  zh: { brand: '命运与塔罗', title: '保存卡片', back: '返回', download: '下载 PNG', copyUrl: '复制链接', copied: '链接已复制！', saveGuide: '长按图片即可保存，或点击“复制链接”后在浏览器中打开并保存。', alt: '分享卡片图片' },
  es: { brand: 'Destino y Tarot', title: 'Guarda tu tarjeta', back: 'Volver', download: 'Descargar PNG', copyUrl: 'Copiar enlace', copied: '¡Enlace copiado!', saveGuide: 'Mantén pulsada la imagen para guardarla o pulsa «Copiar enlace» y ábrelo en tu navegador para guardarla.', alt: 'Imagen de la tarjeta compartida' },
  fr: { brand: 'Destin & Tarot', title: 'Enregistrer votre carte', back: 'Retour', download: 'Télécharger le PNG', copyUrl: 'Copier le lien', copied: 'Lien copié !', saveGuide: 'Appuyez longuement sur l’image pour l’enregistrer, ou touchez « Copier le lien » et ouvrez-le dans votre navigateur.', alt: 'Image de la carte partagée' },
  de: { brand: 'Schicksal & Tarot', title: 'Karte speichern', back: 'Zurück', download: 'PNG herunterladen', copyUrl: 'Link kopieren', copied: 'Link kopiert!', saveGuide: 'Halte das Bild lange gedrückt, um es zu speichern, oder tippe auf „Link kopieren“ und öffne den Link im Browser.', alt: 'Geteiltes Kartenbild' },
  pt: { brand: 'Destino & Tarot', title: 'Salve seu cartão', back: 'Voltar', download: 'Baixar PNG', copyUrl: 'Copiar link', copied: 'Link copiado!', saveGuide: 'Toque e segure a imagem para salvar, ou toque em “Copiar link” e abra no navegador para salvar.', alt: 'Imagem do cartão compartilhado' },
  hi: { brand: 'भाग्य और टैरो', title: 'अपना कार्ड सहेजें', back: 'वापस', download: 'PNG डाउनलोड करें', copyUrl: 'लिंक कॉपी करें', copied: 'लिंक कॉपी हो गया!', saveGuide: 'छवि को सेव करने के लिए देर तक दबाएँ, या “लिंक कॉपी करें” दबाकर ब्राउज़र में खोलकर सेव करें।', alt: 'साझा कार्ड छवि' },
  vi: { brand: 'Vận mệnh & Tarot', title: 'Lưu thẻ của bạn', back: 'Quay lại', download: 'Tải PNG', copyUrl: 'Sao chép liên kết', copied: 'Đã sao chép liên kết!', saveGuide: 'Nhấn giữ hình ảnh để lưu, hoặc nhấn “Sao chép liên kết” rồi mở trong trình duyệt để lưu.', alt: 'Hình ảnh thẻ được chia sẻ' },
  th: { brand: 'ชะตาและทาโรต์', title: 'บันทึกการ์ดของคุณ', back: 'ย้อนกลับ', download: 'ดาวน์โหลด PNG', copyUrl: 'คัดลอกลิงก์', copied: 'คัดลอกลิงก์แล้ว!', saveGuide: 'แตะค้างที่ภาพเพื่อบันทึก หรือแตะ “คัดลอกลิงก์” แล้วเปิดในเบราว์เซอร์เพื่อบันทึก', alt: 'รูปการ์ดที่แชร์' },
  id: { brand: 'Takdir & Tarot', title: 'Simpan kartumu', back: 'Kembali', download: 'Unduh PNG', copyUrl: 'Salin tautan', copied: 'Tautan disalin!', saveGuide: 'Tekan lama gambar untuk menyimpan, atau ketuk “Salin tautan” lalu buka di browser untuk menyimpan.', alt: 'Gambar kartu bersama' },
  tl: { brand: 'Destiny & Tarot', title: 'I-save ang iyong card', back: 'Bumalik', download: 'I-download ang PNG', copyUrl: 'Kopyahin ang link', copied: 'Nakopya ang link!', saveGuide: 'Pindutin nang matagal ang larawan para i-save, o pindutin ang “Kopyahin ang link” at buksan sa browser para i-save.', alt: 'Larawan ng ibinahaging card' },
  tr: { brand: 'Destiny & Tarot', title: 'Kartını kaydet', back: 'Geri', download: 'PNG indir', copyUrl: 'Bağlantıyı kopyala', copied: 'Bağlantı kopyalandı!', saveGuide: 'Resmi kaydetmek için basılı tutun ya da “Bağlantıyı kopyala”ya dokunup tarayıcıda açarak kaydedin.', alt: 'Paylaşılan kart görseli' },
  ar: { brand: 'Destiny & Tarot', title: 'احفظ بطاقتك', back: 'رجوع', download: 'تنزيل PNG', copyUrl: 'نسخ الرابط', copied: 'تم نسخ الرابط!', saveGuide: 'اضغط مطولاً على الصورة لحفظها، أو اضغط «نسخ الرابط» وافتحه في المتصفح للحفظ.', alt: 'صورة البطاقة المشتركة' },
  bn: { brand: 'Destiny & Tarot', title: 'কার্ড সংরক্ষণ', back: 'ফিরে যান', download: 'PNG ডাউনলোড', copyUrl: 'লিংক কপি করুন', copied: 'লিংক কপি হয়েছে!', saveGuide: 'ছবিটি সেভ করতে চেপে ধরুন, বা “লিংক কপি করুন” চেপে ব্রাউজারে খুলে সেভ করুন।', alt: 'শেয়ার করা কার্ডের ছবি' },
  ru: { brand: 'Destiny & Tarot', title: 'Сохранить карту', back: 'Назад', download: 'Скачать PNG', copyUrl: 'Копировать ссылку', copied: 'Ссылка скопирована!', saveGuide: 'Нажмите и удерживайте изображение, чтобы сохранить, или нажмите «Копировать ссылку» и откройте ссылку в браузере.', alt: 'Изображение карты' },
}

/** 404·오류 안내 — 한국어·영어(그 밖의 언어는 영어로 안내). */
const PAGE_ERROR_STRINGS = {
  ko: {
    notFoundTitle: '카드를 찾을 수 없어요',
    notFoundBody: '카드가 만료되었거나 주소가 올바르지 않아요.<br>앱에서 카드를 다시 만들어 주세요.',
    errorTitle: '잠시 문제가 생겼어요',
    errorBody: '카드를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
    home: '운명과 타로 홈으로',
  },
  en: {
    notFoundTitle: 'Card not found',
    notFoundBody: 'This card has expired or the link is incorrect.<br>Please create a new card in the app.',
    errorTitle: 'Something went wrong',
    errorBody: 'Could not load the card. Please try again in a moment.',
    home: 'Go to Destiny & Tarot',
  },
} as const

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&': return '&amp;'
      case '<': return '&lt;'
      case '>': return '&gt;'
      case '"': return '&quot;'
      default: return '&#39;'
    }
  })
}

/** `lang` 파라미터 → 없으면 Accept-Language → 그래도 모르면 영어. */
function resolvePageLang(raw: string | null, acceptLanguage: string | null): PageLang {
  const direct = (raw ?? '').trim().toLowerCase()
  if ((PAGE_LANGS as readonly string[]).includes(direct)) return direct as PageLang
  const first = (acceptLanguage ?? '').toLowerCase().split(',')[0]?.split(';')[0]?.trim() ?? ''
  const base = first.split('-')[0]
  if ((PAGE_LANGS as readonly string[]).includes(base)) return base as PageLang
  return 'en'
}

/** 페이지·404 공통 스타일 — 앱과 같은 다크 네이비·골드 테마. */
const PAGE_CSS = `
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
html,body{margin:0;padding:0}
body{
  min-height:100vh;min-height:100dvh;
  display:flex;align-items:center;justify-content:center;
  padding:max(10px,env(safe-area-inset-top)) 14px max(12px,env(safe-area-inset-bottom));
  background:
    radial-gradient(120% 70% at 50% 0%,rgba(74,44,148,.72) 0%,rgba(30,10,60,0) 62%),
    radial-gradient(120% 60% at 50% 100%,rgba(28,52,132,.55) 0%,rgba(11,16,48,0) 60%),
    linear-gradient(180deg,#12082f 0%,#0b1030 100%);
  background-attachment:fixed;
  color:#f7e7a8;
  font-family:'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic','Segoe UI',Roboto,system-ui,-apple-system,sans-serif;
  overflow-x:hidden;
}
.wrap{width:100%;max-width:460px;display:flex;flex-direction:column;align-items:center;gap:10px}
.topbar{position:relative;width:100%;min-height:38px;display:flex;align-items:center;justify-content:center}
.backbtn{position:absolute;inset-inline-start:0;top:50%;transform:translateY(-50%);display:inline-flex;align-items:center;gap:4px;height:36px;padding:0 13px;border-radius:999px;border:1.3px solid rgba(212,175,55,.62);background:linear-gradient(180deg,rgba(26,38,96,.72) 0%,rgba(10,16,48,.88) 100%);color:#f7e7a8;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent}
.backbtn:active{filter:brightness(1.15)}
.brand{margin:0;font-size:12.5px;font-weight:800;letter-spacing:.06em;color:#f7e7a8;text-align:center;text-shadow:0 1px 8px rgba(212,175,55,.35)}
.stage{width:100%;display:flex;justify-content:center;align-items:center;min-height:0}
.card{
  display:block;width:auto;height:auto;
  max-width:min(100%,420px);
  max-height:76vh;max-height:76dvh;
  object-fit:contain;
  border-radius:16px;
  border:1px solid rgba(212,175,55,.6);
  box-shadow:0 16px 40px rgba(2,6,24,.7),0 0 24px rgba(212,175,55,.12);
  background:#160b36;
}
.actions{width:100%;display:flex;flex-direction:column;gap:8px}
.btn{
  display:flex;align-items:center;justify-content:center;gap:8px;
  width:100%;border-radius:15px;font:inherit;text-decoration:none;cursor:pointer;
  -webkit-tap-highlight-color:transparent;user-select:none;
}
.btn-primary{
  height:56px;font-size:17px;font-weight:900;letter-spacing:.01em;
  color:#33230a;border:1px solid rgba(255,255,255,.6);
  background:linear-gradient(135deg,#fff3c4 0%,#f7d774 42%,#d4af37 100%);
  box-shadow:0 10px 26px rgba(212,175,55,.38),inset 0 1px 0 rgba(255,255,255,.75);
}
.btn-primary:active{transform:translateY(1px);filter:brightness(.96)}
.btn-ghost{
  height:44px;font-size:14px;font-weight:800;
  color:#f7e7a8;border:1.3px solid rgba(212,175,55,.62);
  background:linear-gradient(180deg,rgba(26,38,96,.72) 0%,rgba(10,16,48,.88) 100%);
}
.btn-ghost:active{filter:brightness(1.15)}
.toast{
  position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));
  transform:translate(-50%,16px);opacity:0;pointer-events:none;
  max-width:calc(100vw - 32px);
  padding:11px 16px;border-radius:999px;
  background:linear-gradient(135deg,#fff6cf 0%,#ffe184 32%,#f0c23c 68%,#c99a24 100%);
  color:#2a1a03;font-size:13px;font-weight:800;text-align:center;
  box-shadow:0 10px 26px rgba(251,191,36,.38);
  transition:opacity .22s ease,transform .22s ease;
  z-index:10;
}
.toast.show{opacity:1;transform:translate(-50%,0)}
.error{width:100%;max-width:400px;text-align:center;padding:28px 20px;border-radius:20px;border:1px solid rgba(212,175,55,.5);background:rgba(15,12,46,.78);box-shadow:0 16px 40px rgba(2,6,24,.6)}
.error h1{margin:0 0 10px;font-size:19px;color:#ffe9a8}
.error p{margin:0 0 20px;font-size:13.5px;line-height:1.6;color:#d9cdf7}
.error a{display:inline-flex;align-items:center;justify-content:center;height:46px;padding:0 22px;border-radius:14px;font-size:14px;font-weight:800;color:#f7e7a8;text-decoration:none;border:1.3px solid rgba(212,175,55,.62);background:linear-gradient(180deg,rgba(26,38,96,.72) 0%,rgba(10,16,48,.88) 100%)}
@media (max-height:640px){
  .wrap{gap:8px}
  .card{max-height:74vh;max-height:74dvh}
  .btn-primary{height:50px;font-size:16px}
  .btn-ghost{height:40px}
}
`

/**
 * 카드 보기 페이지 HTML — 원본 1080×1920 PNG를 화면 안에 **잘림 없이 한눈에** 보여 준다.
 * 값을 넣는 곳은 UUID 검증을 마친 id, `[A-Za-z0-9_-]`만 남긴 name, 허용 목록의 lang뿐이고
 * escapeHtml도 한 번 더 거친다.
 */
function renderPageHtml(id: string, name: string, lang: PageLang): string {
  const s = PAGE_STRINGS[lang]
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  const encId = encodeURIComponent(id)
  const encName = encodeURIComponent(name)
  const imgUrl = `/api/share-card?id=${encId}`
  const dlUrl = `${imgUrl}&amp;dl=1&amp;name=${encName}`
  const title = `${s.title} · ${s.brand}`
  const brandHtml = `✦ ${escapeHtml(s.brand)}`
  const fileName = `${name}.png`
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b1030">
<meta name="robots" content="noindex,nofollow">
<title>${escapeHtml(title)}</title>
<style>${PAGE_CSS}</style>
</head>
<body>
<main class="wrap">
  <div class="topbar">
    <button class="backbtn" id="back" type="button" aria-label="${escapeHtml(s.back)}">← ${escapeHtml(s.back)}</button>
    <p class="brand">${brandHtml}</p>
  </div>
  <div class="stage">
    <img class="card" src="${imgUrl}" alt="${escapeHtml(s.alt)}" width="1080" height="1920" decoding="async">
  </div>
  <div class="actions">
    <a class="btn btn-primary" id="save" href="${dlUrl}" download="${escapeHtml(fileName)}" data-src="${imgUrl}" data-dl="${dlUrl}" data-filename="${escapeHtml(fileName)}">↓ ${escapeHtml(s.download)}</a>
    <button class="btn btn-ghost" id="copy" type="button">${escapeHtml(s.copyUrl)}</button>
  </div>
</main>
<div class="toast" id="toast" role="status" aria-live="polite">${escapeHtml(s.copied)}</div>
<script>
(function(){
  var toast=document.getElementById('toast');
  var timer=null;
  var copiedText=${JSON.stringify(s.copied)};
  var guideText=${JSON.stringify(s.saveGuide)};
  function show(text){ if(!toast) return; toast.textContent=text||copiedText; toast.classList.add('show'); if(timer) clearTimeout(timer); timer=setTimeout(function(){ toast.classList.remove('show'); },3600); }
  function fallback(text){
    try{
      var ta=document.createElement('textarea');
      ta.value=text; ta.setAttribute('readonly','');
      ta.style.position='fixed'; ta.style.top='-1000px'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0,text.length);
      var ok=document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    }catch(e){ return false; }
  }
  var backBtn=document.getElementById('back');
  if(backBtn){ backBtn.addEventListener('click',function(){
    var same=false;
    try{ if(document.referrer){ same = new URL(document.referrer).origin === window.location.origin; } }catch(e){}
    if(window.history.length>1 && same){ window.history.back(); return; }
    window.location.href='/';
  }); }
  var copyBtn=document.getElementById('copy');
  if(copyBtn){ copyBtn.addEventListener('click',function(){
    var url=window.location.href;
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){ show(copiedText); },function(){ if(fallback(url)) show(copiedText); });
    }else if(fallback(url)){ show(copiedText); }
  }); }
  var saveBtn=document.getElementById('save');
  if(saveBtn){ saveBtn.addEventListener('click',function(ev){
    ev.preventDefault();
    var src=saveBtn.getAttribute('data-src');
    var dl=saveBtn.getAttribute('data-dl');
    var fileName=saveBtn.getAttribute('data-filename')||'card.png';
    (async function(){
      // Android 앱(AAB 6 / 1.0.5+)의 네이티브 갤러리 저장 브리지가 있으면 가장 먼저 호출한다.
      // 브리지가 없는 앱(5 / 1.0.4 이하)·일반 브라우저는 아래 기존 흐름 그대로.
      var bridge=window.DestinyTarotAndroid;
      if(bridge){
        try{
          if(typeof bridge.saveImageUrl==='function'){
            var saved=bridge.saveImageUrl(window.location.origin+src, fileName);
            if(saved!==false) return;
          }else if(typeof bridge.saveImageBase64==='function'){
            var r0=await fetch(src);
            if(r0.ok){
              var b0=await r0.blob();
              var d0=await new Promise(function(res){ var fr=new FileReader(); fr.onload=function(){ res(fr.result); }; fr.readAsDataURL(b0); });
              var saved2=bridge.saveImageBase64(d0, fileName);
              if(saved2!==false) return;
            }
          }
        }catch(e){}
      }
      try{
        var res=await fetch(src,{cache:'force-cache'});
        if(res.ok){
          var blob=await res.blob();
          var file=new File([blob],fileName,{type:'image/png'});
          if(navigator.share && (!navigator.canShare || navigator.canShare({files:[file]}))){
            try{ await navigator.share({files:[file],title:document.title}); return; }
            catch(err){ if(err && err.name==='AbortError') return; }
          }
        }
      }catch(e){}
      try{
        var a=document.createElement('a'); a.href=dl; a.download=fileName; a.rel='noopener';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }catch(e){}
      show(guideText);
    })();
  }); }
})();
</script>
</body>
</html>`
}

/** 없는 ID·오류일 때의 안내 HTML(깔끔한 404 페이지). */
function renderErrorHtml(lang: PageLang, kind: 'notFound' | 'error'): string {
  const s = PAGE_STRINGS[lang]
  const e = lang === 'ko' ? PAGE_ERROR_STRINGS.ko : PAGE_ERROR_STRINGS.en
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  const head = kind === 'notFound' ? e.notFoundTitle : e.errorTitle
  const body = kind === 'notFound' ? e.notFoundBody : e.errorBody
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b1030">
<meta name="robots" content="noindex,nofollow">
<title>${escapeHtml(head)} · ${escapeHtml(s.brand)}</title>
<style>${PAGE_CSS}</style>
</head>
<body>
<main class="error">
  <h1>${escapeHtml(head)}</h1>
  <p>${body}</p>
  <a href="/">${escapeHtml(e.home)}</a>
</main>
</body>
</html>`
}

const HTML_HEADERS_COMMON: Record<string, string> = {
  'Content-Type': 'text/html; charset=utf-8',
  'Referrer-Policy': 'same-origin',
  'X-Robots-Tag': 'noindex, nofollow',
  Vary: 'Accept-Language',
}

/** `page=1` HTML 보기 페이지 응답. */
async function respondWithPage(request: NextRequest, headOnly: boolean): Promise<NextResponse> {
  const params = request.nextUrl.searchParams
  const lang = resolvePageLang(params.get('lang'), request.headers.get('accept-language'))
  const html = (body: string, status: number, cacheable: boolean): NextResponse =>
    new NextResponse(headOnly ? null : body, {
      status,
      headers: {
        ...BASE_HEADERS,
        ...HTML_HEADERS_COMMON,
        'Cache-Control': cacheable ? 'private, max-age=600' : 'no-store',
      },
    })

  if (!hasSupabaseServiceRole()) {
    return html(renderErrorHtml(lang, 'error'), 503, false)
  }
  if (!allowRequest(`share-card:page:${clientIp(request)}`, 300, 60_000)) {
    return html(renderErrorHtml(lang, 'error'), 429, false)
  }

  const id = params.get('id') ?? ''
  const rawName = params.get('name') ?? ''
  const name = NAME_RE.test(rawName) ? rawName : DEFAULT_NAME
  // UUID가 아니면 곧바로 404 안내(저장소 조회 없음)
  if (!UUID_RE.test(id)) {
    return html(renderErrorHtml(lang, 'notFound'), 404, false)
  }

  try {
    const supabase = createSupabaseAdmin()
    const { data: exists } = await supabase.storage.from(BUCKET).exists(`${id}.png`)
    if (!exists) {
      return html(renderErrorHtml(lang, 'notFound'), 404, false)
    }
    return html(renderPageHtml(id, name, lang), 200, true)
  } catch (error) {
    console.error('[share-card] page failed', error instanceof Error ? error.message : String(error))
    return html(renderErrorHtml(lang, 'error'), 500, false)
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

/** GET /api/share-card?id=<uuid>[&page=1&lang=<언어>][&dl=1][&name=<파일명>] — PNG 이미지 또는 HTML 보기 페이지. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  if (request.nextUrl.searchParams.get('page') === '1') return respondWithPage(request, false)
  return respondWithCard(request, false)
}

/** HEAD — curl -I 등으로 헤더(Content-Type·Content-Length·Content-Disposition)만 확인. */
export async function HEAD(request: NextRequest): Promise<NextResponse> {
  if (request.nextUrl.searchParams.get('page') === '1') return respondWithPage(request, true)
  return respondWithCard(request, true)
}
