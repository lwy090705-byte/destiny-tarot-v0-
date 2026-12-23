import type { Language } from '../i18n'
import { NEW_LANG_EMPTY_MAP } from './lazy-new-lang'

/**
 * Points shop (포인트 충전) strings for the core languages.
 *
 * 2026-12-11: the shop was rebuilt around 1 / 5 / 10 / 20 Pi + a custom amount,
 * so these labels (amount picker, custom input, "points you get", pay button)
 * live together in one module instead of being spread over the page packs.
 */

type Pack = Record<string, string>

const KO: Pack = {
  'pointsShop.balance': '보유 포인트',
  'pointsShop.selectAmount': '충전 금액 선택',
  'pointsShop.customLabel': '직접 입력',
  'pointsShop.customPlaceholder': '예: 3',
  'pointsShop.customHint': '0.1 Pi부터 충전할 수 있어요 · 1 Pi = 10P',
  'pointsShop.youGet': '충전 포인트',
  'pointsShop.payNow': '{amount} Pi 결제하기',
}

const EN: Pack = {
  'pointsShop.balance': 'Your points',
  'pointsShop.selectAmount': 'Choose an amount',
  'pointsShop.customLabel': 'Custom amount',
  'pointsShop.customPlaceholder': 'e.g. 3',
  'pointsShop.customHint': 'Top up from 0.1 Pi · 1 Pi = 10P',
  'pointsShop.youGet': 'Points you get',
  'pointsShop.payNow': 'Pay {amount} Pi',
}

const JA: Pack = {
  'pointsShop.balance': '保有ポイント',
  'pointsShop.selectAmount': 'チャージ金額を選択',
  'pointsShop.customLabel': '直接入力',
  'pointsShop.customPlaceholder': '例：3',
  'pointsShop.customHint': '0.1 Piからチャージできます · 1 Pi = 10P',
  'pointsShop.youGet': 'チャージポイント',
  'pointsShop.payNow': '{amount} Pi で支払う',
}

const ZH: Pack = {
  'pointsShop.balance': '我的积分',
  'pointsShop.selectAmount': '选择充值金额',
  'pointsShop.customLabel': '自定义金额',
  'pointsShop.customPlaceholder': '例如 3',
  'pointsShop.customHint': '最低 0.1 Pi 起充 · 1 Pi = 10P',
  'pointsShop.youGet': '获得积分',
  'pointsShop.payNow': '支付 {amount} Pi',
}

const ES: Pack = {
  'pointsShop.balance': 'Tus puntos',
  'pointsShop.selectAmount': 'Elige un importe',
  'pointsShop.customLabel': 'Importe personalizado',
  'pointsShop.customPlaceholder': 'p. ej. 3',
  'pointsShop.customHint': 'Recarga desde 0,1 Pi · 1 Pi = 10P',
  'pointsShop.youGet': 'Puntos que recibes',
  'pointsShop.payNow': 'Pagar {amount} Pi',
}

const ID: Pack = {
  'pointsShop.balance': 'Poin Anda',
  'pointsShop.selectAmount': 'Pilih jumlah',
  'pointsShop.customLabel': 'Jumlah khusus',
  'pointsShop.customPlaceholder': 'mis. 3',
  'pointsShop.customHint': 'Isi ulang mulai 0,1 Pi · 1 Pi = 10P',
  'pointsShop.youGet': 'Poin yang didapat',
  'pointsShop.payNow': 'Bayar {amount} Pi',
}

const FR: Pack = {
  'pointsShop.balance': 'Vos points',
  'pointsShop.selectAmount': 'Choisissez un montant',
  'pointsShop.customLabel': 'Montant personnalisé',
  'pointsShop.customPlaceholder': 'ex. 3',
  'pointsShop.customHint': 'Recharge dès 0,1 Pi · 1 Pi = 10P',
  'pointsShop.youGet': 'Points obtenus',
  'pointsShop.payNow': 'Payer {amount} Pi',
}

const DE: Pack = {
  'pointsShop.balance': 'Deine Punkte',
  'pointsShop.selectAmount': 'Betrag wählen',
  'pointsShop.customLabel': 'Eigener Betrag',
  'pointsShop.customPlaceholder': 'z. B. 3',
  'pointsShop.customHint': 'Aufladen ab 0,1 Pi · 1 Pi = 10P',
  'pointsShop.youGet': 'Erhaltene Punkte',
  'pointsShop.payNow': '{amount} Pi bezahlen',
}

const PT: Pack = {
  'pointsShop.balance': 'Seus pontos',
  'pointsShop.selectAmount': 'Escolha um valor',
  'pointsShop.customLabel': 'Valor personalizado',
  'pointsShop.customPlaceholder': 'ex. 3',
  'pointsShop.customHint': 'Recarregue a partir de 0,1 Pi · 1 Pi = 10P',
  'pointsShop.youGet': 'Pontos recebidos',
  'pointsShop.payNow': 'Pagar {amount} Pi',
}

const HI: Pack = {
  'pointsShop.balance': 'आपके पॉइंट',
  'pointsShop.selectAmount': 'राशि चुनें',
  'pointsShop.customLabel': 'अपनी राशि',
  'pointsShop.customPlaceholder': 'जैसे 3',
  'pointsShop.customHint': '0.1 Pi से रिचार्ज करें · 1 Pi = 10P',
  'pointsShop.youGet': 'मिलने वाले पॉइंट',
  'pointsShop.payNow': '{amount} Pi भुगतान करें',
}

const VI: Pack = {
  'pointsShop.balance': 'Điểm của bạn',
  'pointsShop.selectAmount': 'Chọn số tiền',
  'pointsShop.customLabel': 'Số tiền tùy chọn',
  'pointsShop.customPlaceholder': 'vd. 3',
  'pointsShop.customHint': 'Nạp từ 0,1 Pi · 1 Pi = 10P',
  'pointsShop.youGet': 'Điểm nhận được',
  'pointsShop.payNow': 'Thanh toán {amount} Pi',
}

const TH: Pack = {
  'pointsShop.balance': 'คะแนนของคุณ',
  'pointsShop.selectAmount': 'เลือกจำนวนเงิน',
  'pointsShop.customLabel': 'จำนวนเงินกำหนดเอง',
  'pointsShop.customPlaceholder': 'เช่น 3',
  'pointsShop.customHint': 'เติมได้ตั้งแต่ 0.1 Pi · 1 Pi = 10P',
  'pointsShop.youGet': 'คะแนนที่ได้รับ',
  'pointsShop.payNow': 'ชำระ {amount} Pi',
}

const BY_LANG: Record<Language, Pack> = {
  ko: KO,
  en: EN,
  ja: JA,
  zh: ZH,
  es: ES,
  id: ID,
  fr: FR,
  de: DE,
  pt: PT,
  hi: HI,
  vi: VI,
  th: TH,
  ...NEW_LANG_EMPTY_MAP,
}

export function getPointsShop(language: Language): Pack {
  return { ...(BY_LANG[language] ?? EN) }
}
