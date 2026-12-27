'use client'

/**
 * 카드 PNG 저장 도우미 — Android WebView(Play 앱)에서도 저장이 되도록.
 *
 * Android WebView 에는 DownloadListener 가 없어 `<a download>`·`?dl=1` 링크
 * 클릭이 아무 반응 없이 씹힌다. 그래서 순서를 바꾼다:
 *   0) Android 앱(AAB 6 / 1.0.5+)이 주입한 `window.DestinyTarotAndroid.saveImageBase64/Url` 이 있으면 먼저 호출
 *   1) PNG blob → `navigator.share({ files: [file] })` (공유/저장 시트 즉시 오픈)
 *   2) 실패·미지원 → `?dl=1` 다운로드 링크 클릭 시도(일반 브라우저·데스크톱)
 *   3) 그래도 안 되면 호출한 화면이 안내 토스트(shareSaveHint)를 띄운다.
 *
 * 17개국어 안내 문구도 여기서 한 곳에 관리한다(6종 공유 모달 공통).
 */

export type ShareSaveOutcome = 'shared' | 'cancelled' | 'saved' | 'download-attempted' | 'failed'

/** Android 앱(AAB 6 / 1.0.5+)이 주입하는 네이티브 갤러리 저장 브리지. 없으면 null. */
type AndroidSaveBridge = {
  saveImageBase64?: (dataUrl: string, fileName: string) => unknown
  saveImageUrl?: (url: string, fileName: string) => unknown
}

function getAndroidSaveBridge(): AndroidSaveBridge | null {
  if (typeof window === 'undefined') return null
  const bridge = (window as Window & { DestinyTarotAndroid?: AndroidSaveBridge }).DestinyTarotAndroid
  if (!bridge || typeof bridge !== 'object') return null
  return typeof bridge.saveImageBase64 === 'function' || typeof bridge.saveImageUrl === 'function'
    ? bridge
    : null
}

function normalizedBlobName(fileName: string): string {
  const base = fileName.trim() || 'destiny-tarot-card'
  return base.toLowerCase().endsWith('.png') ? base : `${base}.png`
}

export async function saveOrSharePngFile(args: {
  /** data:image/png;base64,... (카드 캔버스 결과) */
  dataUrl?: string | null
  /** https https://…/api/share-card?id=…&dl=1&name=… */
  downloadUrl?: string | null
  fileName: string
  shareTitle?: string
  /** navigator.share 미지원/거절 시 시도할 대체 링크 */
  fallbackDownloadUrl?: string | null
}): Promise<ShareSaveOutcome> {
  const fileName = normalizedBlobName(args.fileName)
  const downloadUrl = args.downloadUrl || args.fallbackDownloadUrl || null

  // 0) Android 앱(AAB 6 / 1.0.5+)의 네이티브 갤러리 저장 브리지가 있을 때만 먼저 호출한다.
  //    브리지가 없는 5 (1.0.4) 이하·일반 웹은 기존 흐름(공유 → ?dl=1 → 안내 토스트)을 그대로 탄다.
  const bridge = getAndroidSaveBridge()
  if (bridge) {
    try {
      const saved =
        args.dataUrl?.startsWith('data:') && bridge.saveImageBase64
          ? await bridge.saveImageBase64(args.dataUrl, fileName)
          : downloadUrl && bridge.saveImageUrl
            ? await bridge.saveImageUrl(downloadUrl, fileName)
            : false
      if (saved !== false) return 'saved'
    } catch {
      /* 브리지 실패 → 기존 흐름으로 폴백 */
    }
  }

  // 1) PNG blob 확보 (data URL 우선 → 없으면 서버 https 주소)
  let blob: Blob | null = null
  try {
    if (args.dataUrl && args.dataUrl.startsWith('data:')) {
      blob = await (await fetch(args.dataUrl)).blob()
    } else if (downloadUrl) {
      const res = await fetch(downloadUrl, { cache: 'no-store' })
      if (res.ok) blob = await res.blob()
    }
  } catch {
    blob = null
  }

  // 2) Web Share (파일) — Android WebView·모바일 크롬에서 공유/저장 시트
  if (blob && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], fileName, { type: blob.type || 'image/png' })
      const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean }
      if (typeof nav.canShare !== 'function' || nav.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: args.shareTitle || fileName })
        return 'shared'
      }
    } catch (err) {
      const name = (err as { name?: string } | null)?.name
      if (name === 'AbortError') return 'cancelled'
      // 그 밖의 오류 → 아래 다운로드 시도로 폴백
    }
  }

  // 3) ?dl=1 다운로드 링크 클릭 시도 (일반 브라우저·데스크톱)
  const href = downloadUrl || args.dataUrl || null
  if (href) {
    try {
      const a = document.createElement('a')
      a.href = href
      a.download = fileName
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      return 'download-attempted'
    } catch {
      return 'failed'
    }
  }
  return 'failed'
}

const SHARE_SAVE_HINTS: Record<string, string> = {
  ko: '이미지를 길게 눌러 저장하거나, ‘주소 복사’ 후 브라우저에서 열어 저장해 주세요.',
  en: 'Long-press the image to save it, or tap “Copy link” and open it in your browser to save.',
  ja: '画像を長押しして保存するか、「URLをコピー」してブラウザで開いて保存してください。',
  zh: '长按图片即可保存，或点击“复制链接”后在浏览器中打开并保存。',
  es: 'Mantén pulsada la imagen para guardarla o pulsa «Copiar enlace» y ábrelo en tu navegador para guardarla.',
  fr: 'Appuyez longuement sur l’image pour l’enregistrer, ou touchez « Copier le lien » et ouvrez-le dans votre navigateur.',
  de: 'Halte das Bild lange gedrückt, um es zu speichern, oder tippe auf „Link kopieren“ und öffne den Link im Browser.',
  pt: 'Toque e segure a imagem para salvar, ou toque em “Copiar link” e abra no navegador para salvar.',
  hi: 'छवि को सेव करने के लिए देर तक दबाएँ, या “लिंक कॉपी करें” दबाकर ब्राउज़र में खोलकर सेव करें।',
  vi: 'Nhấn giữ hình ảnh để lưu, hoặc nhấn “Sao chép liên kết” rồi mở trong trình duyệt để lưu.',
  th: 'แตะค้างที่ภาพเพื่อบันทึก หรือแตะ “คัดลอกลิงก์” แล้วเปิดในเบราว์เซอร์เพื่อบันทึก',
  id: 'Tekan lama gambar untuk menyimpan, atau ketuk “Salin tautan” lalu buka di browser untuk menyimpan.',
  tl: 'Pindutin nang matagal ang larawan para i-save, o pindutin ang “Kopyahin ang link” at buksan sa browser para i-save.',
  tr: 'Resmi kaydetmek için basılı tutun ya da “Bağlantıyı kopyala”ya dokunup tarayıcıda açarak kaydedin.',
  ar: 'اضغط مطولاً على الصورة لحفظها، أو اضغط «نسخ الرابط» وافتحه في المتصفح للحفظ.',
  bn: 'ছবিটি সেভ করতে চেপে ধরুন, বা “লিংক কপি করুন” চেপে ব্রাউজারে খুলে সেভ করুন।',
  ru: 'Нажмите и удерживайте изображение, чтобы сохранить, или нажмите «Копировать ссылку» и откройте ссылку в браузере.',
}

/** 17개국어 저장 안내 토스트 문구. */
export function shareSaveHint(language: string | null | undefined): string {
  const base = String(language ?? '')
    .toLowerCase()
    .split('-')[0]
  return SHARE_SAVE_HINTS[base] ?? SHARE_SAVE_HINTS.en
}

const SHARE_COPY_LABELS: Record<string, string> = {
  ko: '주소 복사',
  en: 'Copy link',
  ja: 'URLをコピー',
  zh: '复制链接',
  es: 'Copiar enlace',
  fr: 'Copier le lien',
  de: 'Link kopieren',
  pt: 'Copiar link',
  hi: 'लिंक कॉपी करें',
  vi: 'Sao chép liên kết',
  th: 'คัดลอกลิงก์',
  id: 'Salin tautan',
  tl: 'Kopyahin ang link',
  tr: 'Bağlantıyı kopyala',
  ar: 'نسخ الرابط',
  bn: 'লিংক কপি করুন',
  ru: 'Копировать ссылку',
}

/** 17개국어 ‘주소 복사’ 버튼 라벨. */
export function shareCopyUrlLabel(language: string | null | undefined): string {
  const base = String(language ?? '')
    .toLowerCase()
    .split('-')[0]
  return SHARE_COPY_LABELS[base] ?? SHARE_COPY_LABELS.en
}
