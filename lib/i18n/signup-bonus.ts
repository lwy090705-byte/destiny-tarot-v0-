/**
 * 🎉 신규 가입 보너스 토스트 문구 — 17개국어.
 * `{amount}` 자리에 지급된 포인트(30)가 들어간다.
 */
import type { Language } from '@/lib/i18n'

const SIGNUP_BONUS_TOAST: Record<Language, string> = {
  ko: '🎉 신규 가입 보너스 +{amount}P 지급! 첫 운세를 바로 봐 보세요',
  en: '🎉 Welcome bonus +{amount}P added! Try your first reading now',
  ja: '🎉 新規登録ボーナス +{amount}P を付与しました！さっそく占ってみましょう',
  zh: '🎉 已发放新用户注册奖励 +{amount}P！快来试试第一次解读吧',
  es: '🎉 ¡Bono de bienvenida +{amount}P añadido! Prueba tu primera lectura',
  fr: '🎉 Bonus de bienvenue +{amount}P crédité ! Essayez votre première lecture',
  de: '🎉 Willkommensbonus +{amount}P gutgeschrieben! Starte jetzt deine erste Deutung',
  pt: '🎉 Bônus de boas-vindas +{amount}P adicionado! Faça sua primeira leitura agora',
  hi: '🎉 नए सदस्य को बोनस +{amount}P मिला! अब अपना पहला फल पढ़ें',
  vi: '🎉 Đã thưởng +{amount}P cho thành viên mới! Hãy xem vận mệnh đầu tiên ngay',
  th: '🎉 รับโบนัสสมาชิกใหม่ +{amount}P แล้ว! มาดูดวงแรกกันเลย',
  id: '🎉 Bonus anggota baru +{amount}P ditambahkan! Coba bacaan pertamamu sekarang',
  tl: '🎉 Naidagdag ang bonus ng bagong miyembro +{amount}P! Subukan ang unang hula mo na',
  tr: '🎉 Yeni üye bonusu +{amount}P hesabına eklendi! İlk falını hemen dene',
  ar: '🎉 تمت إضافة مكافأة العضو الجديد +{amount}P! جرّب قراءتك الأولى الآن',
  bn: '🎉 নতুন সদস্য বোনাস +{amount}P যোগ হয়েছে! এখনই প্রথম ভাগ্য দেখুন',
  ru: '🎉 Начислен бонус за регистрацию +{amount}P! Попробуйте первое предсказание',
}

export function getSignupBonusToastText(language: Language, amount: number): string {
  const template = SIGNUP_BONUS_TOAST[language] ?? SIGNUP_BONUS_TOAST.en
  return template.replace('{amount}', String(amount))
}
