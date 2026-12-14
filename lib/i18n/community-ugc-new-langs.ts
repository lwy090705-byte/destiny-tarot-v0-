import type { NewLanguageCode } from './lazy-new-lang'

/**
 * 커뮤니티 UGC 안전장치(신고·차단) 문구 — 새로 추가된 5개 언어(tl·tr·ar·bn·ru).
 *
 * `community-ugc-i18n.ts` 의 12개 언어와 같은 키. Google Play의 UGC 정책이
 * 요구하는 '신고'와 '사용자 차단' 화면에 이 문구가 그대로 쓰인다.
 */
type Pack = Record<string, string>

const TL: Pack = {
  'community.more': 'Higit pa',
  'community.report': 'I-report',
  'community.block': 'I-block ang user',
  'community.reportTitle': 'I-report ang nilalaman',
  'community.reportReasonLabel': 'Pumili ng dahilan.',
  'community.reportSpam': 'Spam o ads',
  'community.reportInappropriate': 'Hindi angkop na nilalaman',
  'community.reportAbuse': 'Pang-aabuso o panlalait',
  'community.reportPrivacy': 'Personal na impormasyon',
  'community.reportSubmit': 'Isumite ang report',
  'community.reportDone': 'Natanggap na ang report mo at susuriin ito.',
  'community.reportFailed': 'Hindi naipadala ang report. Subukan muli mamaya.',
  'community.blockDone': 'Nakatago na ang mga post at komento ni {name}.',
  'community.blockedTitle': 'Mga naka-block na user',
  'community.blockedEmpty': 'Wala kang naka-block na user.',
  'community.unblock': 'Alisin ang block',
  'community.unblockDone': 'Naalis ang block.',
  'community.cancel': 'Kanselahin',
}

const TR: Pack = {
  'community.more': 'Daha fazla',
  'community.report': 'Bildir',
  'community.block': 'Kullanıcıyı engelle',
  'community.reportTitle': 'İçeriği bildir',
  'community.reportReasonLabel': 'Lütfen bir neden seçin.',
  'community.reportSpam': 'Spam veya reklam',
  'community.reportInappropriate': 'Uygunsuz içerik',
  'community.reportAbuse': 'Hakaret veya kötüye kullanım',
  'community.reportPrivacy': 'Kişisel bilgiler',
  'community.reportSubmit': 'Bildirimi gönder',
  'community.reportDone': 'Bildiriminiz alındı ve incelenecek.',
  'community.reportFailed': 'Bildirim gönderilemedi. Lütfen biraz sonra tekrar deneyin.',
  'community.blockDone': '{name} kullanıcısının gönderileri ve yorumları gizlendi.',
  'community.blockedTitle': 'Engellenen kullanıcılar',
  'community.blockedEmpty': 'Henüz kimseyi engellemediniz.',
  'community.unblock': 'Engeli kaldır',
  'community.unblockDone': 'Engel kaldırıldı.',
  'community.cancel': 'İptal',
}

const AR: Pack = {
  'community.more': 'المزيد',
  'community.report': 'إبلاغ',
  'community.block': 'حظر المستخدم',
  'community.reportTitle': 'الإبلاغ عن المحتوى',
  'community.reportReasonLabel': 'يرجى اختيار السبب.',
  'community.reportSpam': 'بريد مزعج أو إعلانات',
  'community.reportInappropriate': 'محتوى غير لائق',
  'community.reportAbuse': 'إساءة أو شتائم',
  'community.reportPrivacy': 'معلومات شخصية',
  'community.reportSubmit': 'إرسال الإبلاغ',
  'community.reportDone': 'تم استلام إبلاغك وسيتم مراجعته.',
  'community.reportFailed': 'لم يتم إرسال الإبلاغ. يرجى المحاولة بعد قليل.',
  'community.blockDone': 'تم إخفاء منشورات {name} وتعليقاته.',
  'community.blockedTitle': 'المستخدمون المحظورون',
  'community.blockedEmpty': 'لم تحظر أي مستخدم.',
  'community.unblock': 'إلغاء الحظر',
  'community.unblockDone': 'تم إلغاء الحظر.',
  'community.cancel': 'إلغاء',
}

const BN: Pack = {
  'community.more': 'আরও',
  'community.report': 'রিপোর্ট',
  'community.block': 'ব্যবহারকারী ব্লক করুন',
  'community.reportTitle': 'কনটেন্ট রিপোর্ট করুন',
  'community.reportReasonLabel': 'অনুগ্রহ করে কারণ বেছে নিন।',
  'community.reportSpam': 'স্প্যাম বা বিজ্ঞাপন',
  'community.reportInappropriate': 'অনুপযুক্ত কনটেন্ট',
  'community.reportAbuse': 'গালি বা অপমান',
  'community.reportPrivacy': 'ব্যক্তিগত তথ্য',
  'community.reportSubmit': 'রিপোর্ট পাঠান',
  'community.reportDone': 'আপনার রিপোর্ট গৃহীত হয়েছে, যাচাই করা হবে।',
  'community.reportFailed': 'রিপোর্ট পাঠানো যায়নি। কিছুক্ষণ পরে আবার চেষ্টা করুন।',
  'community.blockDone': '{name}-এর পোস্ট ও মন্তব্য লুকানো হয়েছে।',
  'community.blockedTitle': 'ব্লক করা ব্যবহারকারী',
  'community.blockedEmpty': 'আপনি কাউকে ব্লক করেননি।',
  'community.unblock': 'আনব্লক করুন',
  'community.unblockDone': 'আনব্লক করা হয়েছে।',
  'community.cancel': 'বাতিল',
}

const RU: Pack = {
  'community.more': 'Ещё',
  'community.report': 'Пожаловаться',
  'community.block': 'Заблокировать пользователя',
  'community.reportTitle': 'Пожаловаться на контент',
  'community.reportReasonLabel': 'Пожалуйста, выберите причину.',
  'community.reportSpam': 'Спам или реклама',
  'community.reportInappropriate': 'Неуместный контент',
  'community.reportAbuse': 'Оскорбления или травля',
  'community.reportPrivacy': 'Личные данные',
  'community.reportSubmit': 'Отправить жалобу',
  'community.reportDone': 'Жалоба получена, мы её рассмотрим.',
  'community.reportFailed': 'Не удалось отправить жалобу. Попробуйте ещё раз чуть позже.',
  'community.blockDone': 'Публикации и комментарии {name} скрыты.',
  'community.blockedTitle': 'Заблокированные пользователи',
  'community.blockedEmpty': 'Вы никого не заблокировали.',
  'community.unblock': 'Разблокировать',
  'community.unblockDone': 'Пользователь разблокирован.',
  'community.cancel': 'Отмена',
}

export const COMMUNITY_UGC_NEW: Record<NewLanguageCode, Pack> = {
  tl: TL,
  tr: TR,
  ar: AR,
  bn: BN,
  ru: RU,
}
