import type { Language } from '../i18n'

/**
 * 8위 App Studio 셸(구버전 `destinytarot7161.pinet.com`) 전용 잠금 문구 — 17개국어.
 *
 * 구버전(7161) 셸에서는 정식 메인넷(mm9 안내 팝업)이 약속한 새 기능 중
 * `전생 리포트` · `별자리 × 오행` 두 가지만 잠근다(타로는 잠그지 않는다).
 * 잠긴 카드·잠금 안내 카드에 `🔒 신버전 전용` 배지와 안내 문구를 보여 준다.
 *
 * - `legacyLock.badge`  — 배지에 들어가는 짧은 라벨(앞에 🔒 를 코드가 함께 그린다)
 * - `legacyLock.body`   — 잠금 안내 카드의 한 줄 설명
 * - `legacyLock.open`   — mm9 안내 팝업을 다시 여는 버튼
 *
 * mm9 팝업 문구(`mainnet-migration-i18n.ts`)는 건드리지 않는다 — 이 파일은 잠금 UI 전용이다.
 */

const ko: Record<string, string> = {
  'legacyLock.badge': '신버전 전용',
  'legacyLock.body': '이 기능은 정식 메인넷 신버전에서만 열려요!',
  'legacyLock.open': '신버전 안내 보기',
}

const en: Record<string, string> = {
  'legacyLock.badge': 'New version only',
  'legacyLock.body': 'This feature is only available in the official Mainnet new version!',
  'legacyLock.open': 'See the new version',
}

const ja: Record<string, string> = {
  'legacyLock.badge': '新バージョン専用',
  'legacyLock.body': 'この機能は正式メインネット新バージョンでのみ使えます！',
  'legacyLock.open': '新バージョンのご案内',
}

const zh: Record<string, string> = {
  'legacyLock.badge': '新版专享',
  'legacyLock.body': '此功能仅在新版正式主网中开放！',
  'legacyLock.open': '查看新版介绍',
}

const es: Record<string, string> = {
  'legacyLock.badge': 'Solo versión nueva',
  'legacyLock.body': '¡Esta función solo está disponible en la nueva versión de Mainnet oficial!',
  'legacyLock.open': 'Ver la nueva versión',
}

const fr: Record<string, string> = {
  'legacyLock.badge': 'Nouvelle version requise',
  'legacyLock.body': 'Cette fonctionnalité n’est disponible que dans la nouvelle version Mainnet officielle !',
  'legacyLock.open': 'Voir la nouvelle version',
}

const de: Record<string, string> = {
  'legacyLock.badge': 'Nur neue Version',
  'legacyLock.body': 'Diese Funktion ist nur in der neuen offiziellen Mainnet-Version verfügbar!',
  'legacyLock.open': 'Neue Version ansehen',
}

const pt: Record<string, string> = {
  'legacyLock.badge': 'Só nova versão',
  'legacyLock.body': 'Este recurso só está disponível na nova versão oficial da Mainnet!',
  'legacyLock.open': 'Ver a nova versão',
}

const hi: Record<string, string> = {
  'legacyLock.badge': 'केवल नया संस्करण',
  'legacyLock.body': 'यह सुविधा केवल आधिकारिक मेननेट के नए संस्करण में उपलब्ध है!',
  'legacyLock.open': 'नया संस्करण देखें',
}

const vi: Record<string, string> = {
  'legacyLock.badge': 'Chỉ bản mới',
  'legacyLock.body': 'Tính năng này chỉ có trong phiên bản Mainnet chính thức mới!',
  'legacyLock.open': 'Xem phiên bản mới',
}

const th: Record<string, string> = {
  'legacyLock.badge': 'เฉพาะเวอร์ชันใหม่',
  'legacyLock.body': 'ฟีเจอร์นี้ใช้ได้เฉพาะในเวอร์ชันใหม่ของ Mainnet ทางการเท่านั้น!',
  'legacyLock.open': 'ดูเวอร์ชันใหม่',
}

const id: Record<string, string> = {
  'legacyLock.badge': 'Hanya versi baru',
  'legacyLock.body': 'Fitur ini hanya tersedia di versi baru Mainnet resmi!',
  'legacyLock.open': 'Lihat versi baru',
}

const tl: Record<string, string> = {
  'legacyLock.badge': 'Bagong bersyon lang',
  'legacyLock.body': 'Available lang ang feature na ito sa bagong bersyon ng opisyal na Mainnet!',
  'legacyLock.open': 'Tingnan ang bagong bersyon',
}

const tr: Record<string, string> = {
  'legacyLock.badge': 'Sadece yeni sürüm',
  'legacyLock.body': 'Bu özellik yalnızca resmi Mainnet yeni sürümünde kullanılabilir!',
  'legacyLock.open': 'Yeni sürümü gör',
}

const ar: Record<string, string> = {
  'legacyLock.badge': 'الإصدار الجديد فقط',
  'legacyLock.body': 'هذه الميزة متاحة فقط في الإصدار الجديد من شبكة Mainnet الرسمية!',
  'legacyLock.open': 'عرض الإصدار الجديد',
}

const bn: Record<string, string> = {
  'legacyLock.badge': 'শুধু নতুন সংস্করণ',
  'legacyLock.body': 'এই ফিচারটি শুধু অফিশিয়াল মেইননেটের নতুন সংস্করণে পাওয়া যায়!',
  'legacyLock.open': 'নতুন সংস্করণ দেখুন',
}

const ru: Record<string, string> = {
  'legacyLock.badge': 'Только новая версия',
  'legacyLock.body': 'Эта функция доступна только в новой официальной версии Mainnet!',
  'legacyLock.open': 'Открыть новую версию',
}

const LEGACY_LOCK: Record<Language, Record<string, string>> = {
  ko,
  en,
  ja,
  zh,
  es,
  fr,
  de,
  pt,
  hi,
  vi,
  th,
  id,
  tl,
  tr,
  ar,
  bn,
  ru,
}

export function getLegacyLockMessages(language: string): Record<string, string> {
  return LEGACY_LOCK[language as Language] ?? LEGACY_LOCK.en
}
