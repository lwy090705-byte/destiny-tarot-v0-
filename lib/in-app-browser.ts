/**
 * 안드로이드 인앱 WebView 감지 (Play 스토어 TWA/WebView 포함).
 * 인앱 WebView는 `<a download>`·이미지 길게 누르기를 막는 경우가 많아
 * 카드 저장 시 https 저장 주소를 함께 제공하는 폴백에 쓴다.
 */
export function isInAppBrowserEnvironment(): boolean {
  if (typeof navigator === 'undefined') return false
  try {
    const ua = navigator.userAgent || ''
    return /;\s*wv\)|\(wv\b|\bwv\b|FBAN|FBAV|Instagram|Line\/|DestinyTarotAndroid/i.test(ua)
  } catch {
    return false
  }
}
