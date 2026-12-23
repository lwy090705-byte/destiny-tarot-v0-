import type { Language } from '../i18n'
import { NEW_LANG_EMPTY_MAP } from './lazy-new-lang'

/**
 * Tarot period selector labels (core language pack).
 * - 타로 기간 선택 탭: 오늘 · 이번 달 · 올해
 * - 리딩 결과 헤더 배지: 오늘의 리딩 · 이번 달 리딩 · 올해 리딩
 *
 * 모든 언어에 값을 채워 두어 비한국어 화면에 한국어가 남지 않게 한다.
 * 탭 폭이 좁으므로(360px 화면에서 3등분) 되도록 짧고 자연스러운 말을 고른다.
 */

const ko: Record<string, string> = {
  'tarot.period.daily': '오늘',
  'tarot.period.monthly': '이번 달',
  'tarot.period.yearly': '올해',
  'tarot.period.reading.daily': '오늘의 리딩',
  'tarot.period.reading.monthly': '이번 달 리딩',
  'tarot.period.reading.yearly': '올해 리딩',
  'tarot.period.selectorLabel': '타로 기간 선택',
  'tarot.deep.keywords.daily': '오늘의 타로 키워드',
  'tarot.deep.keywords.monthly': '이번 달 타로 키워드',
  'tarot.deep.keywords.yearly': '올해 타로 키워드',
}

const en: Record<string, string> = {
  'tarot.period.daily': 'Today',
  'tarot.period.monthly': 'This month',
  'tarot.period.yearly': 'This year',
  'tarot.period.reading.daily': "Today's reading",
  'tarot.period.reading.monthly': "This month's reading",
  'tarot.period.reading.yearly': "This year's reading",
  'tarot.period.selectorLabel': 'Choose tarot period',
  'tarot.deep.keywords.daily': "Today's tarot keywords",
  'tarot.deep.keywords.monthly': "This month's tarot keywords",
  'tarot.deep.keywords.yearly': "This year's tarot keywords",
}

const ja: Record<string, string> = {
  'tarot.period.daily': '今日',
  'tarot.period.monthly': '今月',
  'tarot.period.yearly': '今年',
  'tarot.period.reading.daily': '今日のリーディング',
  'tarot.period.reading.monthly': '今月のリーディング',
  'tarot.period.reading.yearly': '今年のリーディング',
  'tarot.period.selectorLabel': 'タロットの期間を選択',
  'tarot.deep.keywords.daily': '今日のタロットキーワード',
  'tarot.deep.keywords.monthly': '今月のタロットキーワード',
  'tarot.deep.keywords.yearly': '今年のタロットキーワード',
}

const zh: Record<string, string> = {
  'tarot.period.daily': '今天',
  'tarot.period.monthly': '本月',
  'tarot.period.yearly': '今年',
  'tarot.period.reading.daily': '今日占卜',
  'tarot.period.reading.monthly': '本月占卜',
  'tarot.period.reading.yearly': '今年占卜',
  'tarot.period.selectorLabel': '选择塔罗期间',
  'tarot.deep.keywords.daily': '今日塔罗关键词',
  'tarot.deep.keywords.monthly': '本月塔罗关键词',
  'tarot.deep.keywords.yearly': '今年塔罗关键词',
}

const es: Record<string, string> = {
  'tarot.period.daily': 'Hoy',
  'tarot.period.monthly': 'Este mes',
  'tarot.period.yearly': 'Este año',
  'tarot.period.reading.daily': 'Lectura de hoy',
  'tarot.period.reading.monthly': 'Lectura del mes',
  'tarot.period.reading.yearly': 'Lectura del año',
  'tarot.period.selectorLabel': 'Elegir período del tarot',
  'tarot.deep.keywords.daily': 'Palabras clave de hoy',
  'tarot.deep.keywords.monthly': 'Palabras clave del mes',
  'tarot.deep.keywords.yearly': 'Palabras clave del año',
}

const fr: Record<string, string> = {
  'tarot.period.daily': "Aujourd'hui",
  'tarot.period.monthly': 'Ce mois-ci',
  'tarot.period.yearly': 'Cette année',
  'tarot.period.reading.daily': 'Lecture du jour',
  'tarot.period.reading.monthly': 'Lecture du mois',
  'tarot.period.reading.yearly': "Lecture de l'année",
  'tarot.period.selectorLabel': 'Choisir la période du tarot',
  'tarot.deep.keywords.daily': 'Mots-clés du jour',
  'tarot.deep.keywords.monthly': 'Mots-clés du mois',
  'tarot.deep.keywords.yearly': 'Mots-clés de l’année',
}

const de: Record<string, string> = {
  'tarot.period.daily': 'Heute',
  'tarot.period.monthly': 'Dieser Monat',
  'tarot.period.yearly': 'Dieses Jahr',
  'tarot.period.reading.daily': 'Deutung von heute',
  'tarot.period.reading.monthly': 'Deutung dieses Monats',
  'tarot.period.reading.yearly': 'Deutung dieses Jahres',
  'tarot.period.selectorLabel': 'Zeitraum für Tarot wählen',
  'tarot.deep.keywords.daily': 'Schlüsselwörter von heute',
  'tarot.deep.keywords.monthly': 'Schlüsselwörter dieses Monats',
  'tarot.deep.keywords.yearly': 'Schlüsselwörter dieses Jahres',
}

const pt: Record<string, string> = {
  'tarot.period.daily': 'Hoje',
  'tarot.period.monthly': 'Este mês',
  'tarot.period.yearly': 'Este ano',
  'tarot.period.reading.daily': 'Leitura de hoje',
  'tarot.period.reading.monthly': 'Leitura do mês',
  'tarot.period.reading.yearly': 'Leitura do ano',
  'tarot.period.selectorLabel': 'Escolher período do tarô',
  'tarot.deep.keywords.daily': 'Palavras-chave de hoje',
  'tarot.deep.keywords.monthly': 'Palavras-chave do mês',
  'tarot.deep.keywords.yearly': 'Palavras-chave do ano',
}

const hi: Record<string, string> = {
  'tarot.period.daily': 'आज',
  'tarot.period.monthly': 'इस माह',
  'tarot.period.yearly': 'इस वर्ष',
  'tarot.period.reading.daily': 'आज का रीडिंग',
  'tarot.period.reading.monthly': 'इस माह का रीडिंग',
  'tarot.period.reading.yearly': 'इस वर्ष का रीडिंग',
  'tarot.period.selectorLabel': 'टैरो अवधि चुनें',
  'tarot.deep.keywords.daily': 'आज के टैरो कीवर्ड',
  'tarot.deep.keywords.monthly': 'इस माह के टैरो कीवर्ड',
  'tarot.deep.keywords.yearly': 'इस वर्ष के टैरो कीवर्ड',
}

const vi: Record<string, string> = {
  'tarot.period.daily': 'Hôm nay',
  'tarot.period.monthly': 'Tháng này',
  'tarot.period.yearly': 'Năm nay',
  'tarot.period.reading.daily': 'Bài đọc hôm nay',
  'tarot.period.reading.monthly': 'Bài đọc tháng này',
  'tarot.period.reading.yearly': 'Bài đọc năm nay',
  'tarot.period.selectorLabel': 'Chọn khoảng thời gian tarot',
  'tarot.deep.keywords.daily': 'Từ khóa tarot hôm nay',
  'tarot.deep.keywords.monthly': 'Từ khóa tarot tháng này',
  'tarot.deep.keywords.yearly': 'Từ khóa tarot năm nay',
}

const th: Record<string, string> = {
  'tarot.period.daily': 'วันนี้',
  'tarot.period.monthly': 'เดือนนี้',
  'tarot.period.yearly': 'ปีนี้',
  'tarot.period.reading.daily': 'คำทำนายวันนี้',
  'tarot.period.reading.monthly': 'คำทำนายเดือนนี้',
  'tarot.period.reading.yearly': 'คำทำนายปีนี้',
  'tarot.period.selectorLabel': 'เลือกช่วงเวลาทาโรต์',
  'tarot.deep.keywords.daily': 'คีย์เวิร์ดทาโรต์วันนี้',
  'tarot.deep.keywords.monthly': 'คีย์เวิร์ดทาโรต์เดือนนี้',
  'tarot.deep.keywords.yearly': 'คีย์เวิร์ดทาโรต์ปีนี้',
}

const id: Record<string, string> = {
  'tarot.period.daily': 'Hari ini',
  'tarot.period.monthly': 'Bulan ini',
  'tarot.period.yearly': 'Tahun ini',
  'tarot.period.reading.daily': 'Bacaan hari ini',
  'tarot.period.reading.monthly': 'Bacaan bulan ini',
  'tarot.period.reading.yearly': 'Bacaan tahun ini',
  'tarot.period.selectorLabel': 'Pilih periode tarot',
  'tarot.deep.keywords.daily': 'Kata kunci tarot hari ini',
  'tarot.deep.keywords.monthly': 'Kata kunci tarot bulan ini',
  'tarot.deep.keywords.yearly': 'Kata kunci tarot tahun ini',
}

const packs: Record<Language, Record<string, string>> = {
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
  ...NEW_LANG_EMPTY_MAP,
}

export function getTarotPeriodMessages(language: Language): Record<string, string> {
  return packs[language] ?? packs.en
}
