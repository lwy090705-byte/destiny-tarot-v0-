import type { Language } from '../i18n'

/**
 * Pi payment UI strings (checkout, success, errors) for all 12 languages.
 * Kept in one module because the payment flow is shared by the support,
 * premium and points screens, and the fallback chain (resolve-translation)
 * uses it before English.
 */

const KO: Record<string, string> = {
  'payment.processing': '결제를 처리하는 중…',
  'payment.success': '결제가 완료되었습니다.',
  'payment.cancelled': '결제가 취소되었습니다.',
  'payment.failed': '결제에 실패했습니다. 잠시 후 다시 시도해 주세요.',
  'payment.authRequired': 'Pi 로그인 후 결제할 수 있습니다.',
  'payment.profileRequired': '먼저 닉네임(프로필)을 만들어 주세요.',
  'payment.profileConflict': '이 닉네임은 다른 파이 계정에 이미 연결되어 있어요. 앱 프로필에서 다른 닉네임을 쓰시거나, 관리자에게 계정 연결 변경을 요청해 주세요.',
  'payment.piBrowserRequired': 'Pi 결제는 Pi Browser에서만 진행할 수 있습니다.',
  'payment.notConfigured': '결제 기능을 준비 중입니다. 잠시 후 다시 시도해 주세요.',
  'payment.grantPending': '결제는 완료되었지만 적용에 실패했습니다. 고객센터로 문의해 주세요.',
  'payment.amountMismatch': '결제 금액이 상품 가격과 일치하지 않습니다.',
  'payment.premiumActivated': '프리미엄이 활성화되었습니다.',
  'payment.pointsAdded': '포인트 {n}P가 충전되었습니다.',
  'payment.supportThanks': '후원해 주셔서 감사합니다!',
}

const EN: Record<string, string> = {
  'payment.processing': 'Processing payment…',
  'payment.success': 'Payment complete.',
  'payment.cancelled': 'Payment cancelled.',
  'payment.failed': 'Payment failed. Please try again.',
  'payment.authRequired': 'Sign in with Pi to complete your payment.',
  'payment.profileRequired': 'Create your profile (nickname) first.',
  'payment.profileConflict': 'This nickname is already linked to a different Pi account. Use another nickname in your profile, or ask the operator to re-link this one.',
  'payment.piBrowserRequired': 'Pi payments work only inside the Pi Browser.',
  'payment.notConfigured': 'Payments are being set up. Please try again shortly.',
  'payment.grantPending': 'Payment went through, but we could not apply it. Please contact support.',
  'payment.amountMismatch': 'The payment amount does not match this product.',
  'payment.premiumActivated': 'Premium is now active.',
  'payment.pointsAdded': '{n}P has been added to your balance.',
  'payment.supportThanks': 'Thank you for your support!',
}

const JA: Record<string, string> = {
  'payment.processing': '支払いを処理しています…',
  'payment.success': '支払いが完了しました。',
  'payment.cancelled': '支払いがキャンセルされました。',
  'payment.failed': '支払いに失敗しました。しばらくしてからもう一度お試しください。',
  'payment.authRequired': 'Pi にログインすると支払いできます。',
  'payment.profileRequired': '先にプロフィール（ニックネーム）を作成してください。',
  'payment.profileConflict': 'このニックネームは別のPiアカウントにすでに連携されています。プロフィールで別のニックネームを使うか、運営者に連携の変更を依頼してください。',
  'payment.piBrowserRequired': 'Pi での支払いは Pi Browser 内でのみ可能です。',
  'payment.notConfigured': '支払い機能を準備中です。しばらくしてからお試しください。',
  'payment.grantPending': '支払いは完了しましたが、反映に失敗しました。サポートまでご連絡ください。',
  'payment.amountMismatch': '支払い金額が商品価格と一致しません。',
  'payment.premiumActivated': 'プレミアムが有効になりました。',
  'payment.pointsAdded': '{n}P をチャージしました。',
  'payment.supportThanks': 'ご支援ありがとうございます！',
}

const ZH: Record<string, string> = {
  'payment.processing': '正在处理支付…',
  'payment.success': '支付已完成。',
  'payment.cancelled': '支付已取消。',
  'payment.failed': '支付失败，请稍后再试。',
  'payment.authRequired': '请先登录 Pi 后再支付。',
  'payment.profileRequired': '请先创建个人资料（昵称）。',
  'payment.profileConflict': '该昵称已关联到另一个Pi账号。请在个人资料中使用其他昵称，或请运营者变更关联。',
  'payment.piBrowserRequired': 'Pi 支付只能在 Pi Browser 中进行。',
  'payment.notConfigured': '支付功能正在准备中，请稍后再试。',
  'payment.grantPending': '支付已完成，但应用失败。请联系客服。',
  'payment.amountMismatch': '支付金额与商品价格不一致。',
  'payment.premiumActivated': '高级会员已开通。',
  'payment.pointsAdded': '已充值 {n}P。',
  'payment.supportThanks': '感谢您的支持！',
}

const ES: Record<string, string> = {
  'payment.processing': 'Procesando el pago…',
  'payment.success': 'Pago completado.',
  'payment.cancelled': 'Pago cancelado.',
  'payment.failed': 'El pago falló. Inténtalo de nuevo.',
  'payment.authRequired': 'Inicia sesión con Pi para pagar.',
  'payment.profileRequired': 'Primero crea tu perfil (apodo).',
  'payment.profileConflict': 'Este apodo ya está vinculado a otra cuenta Pi. Usa otro apodo en tu perfil o pide al operador que cambie el vínculo.',
  'payment.piBrowserRequired': 'Los pagos con Pi solo funcionan en Pi Browser.',
  'payment.notConfigured': 'Los pagos se están configurando. Inténtalo de nuevo en breve.',
  'payment.grantPending': 'El pago se realizó, pero no pudimos aplicarlo. Contacta con soporte.',
  'payment.amountMismatch': 'El importe del pago no coincide con el producto.',
  'payment.premiumActivated': 'Premium está activo.',
  'payment.pointsAdded': 'Se han añadido {n}P.',
  'payment.supportThanks': '¡Gracias por tu apoyo!',
}

const FR: Record<string, string> = {
  'payment.processing': 'Traitement du paiement…',
  'payment.success': 'Paiement terminé.',
  'payment.cancelled': 'Paiement annulé.',
  'payment.failed': 'Le paiement a échoué. Veuillez réessayer.',
  'payment.authRequired': 'Connectez-vous avec Pi pour payer.',
  'payment.profileRequired': 'Créez d’abord votre profil (pseudo).',
  'payment.profileConflict': 'Ce pseudo est déjà lié à un autre compte Pi. Utilisez un autre pseudo dans votre profil ou demandez à l’opérateur de modifier le lien.',
  'payment.piBrowserRequired': 'Les paiements Pi fonctionnent uniquement dans Pi Browser.',
  'payment.notConfigured': 'Les paiements sont en cours de configuration. Réessayez bientôt.',
  'payment.grantPending': 'Le paiement a abouti, mais nous n’avons pas pu l’appliquer. Contactez le support.',
  'payment.amountMismatch': 'Le montant du paiement ne correspond pas au produit.',
  'payment.premiumActivated': 'Premium est activé.',
  'payment.pointsAdded': '{n}P ont été ajoutés.',
  'payment.supportThanks': 'Merci pour votre soutien !',
}

const DE: Record<string, string> = {
  'payment.processing': 'Zahlung wird verarbeitet…',
  'payment.success': 'Zahlung abgeschlossen.',
  'payment.cancelled': 'Zahlung abgebrochen.',
  'payment.failed': 'Zahlung fehlgeschlagen. Bitte erneut versuchen.',
  'payment.authRequired': 'Melde dich mit Pi an, um zu bezahlen.',
  'payment.profileRequired': 'Erstelle zuerst dein Profil (Nickname).',
  'payment.profileConflict': 'Dieser Nickname ist bereits mit einem anderen Pi-Konto verknüpft. Verwende im Profil einen anderen Nicknamen oder bitte den Betreiber, die Verknüpfung zu ändern.',
  'payment.piBrowserRequired': 'Pi-Zahlungen funktionieren nur im Pi Browser.',
  'payment.notConfigured': 'Zahlungen werden eingerichtet. Bitte gleich erneut versuchen.',
  'payment.grantPending': 'Die Zahlung war erfolgreich, konnte aber nicht angewendet werden. Bitte den Support kontaktieren.',
  'payment.amountMismatch': 'Der Zahlungsbetrag passt nicht zum Produkt.',
  'payment.premiumActivated': 'Premium ist jetzt aktiv.',
  'payment.pointsAdded': '{n}P wurden gutgeschrieben.',
  'payment.supportThanks': 'Danke für deine Unterstützung!',
}

const PT: Record<string, string> = {
  'payment.processing': 'Processando o pagamento…',
  'payment.success': 'Pagamento concluído.',
  'payment.cancelled': 'Pagamento cancelado.',
  'payment.failed': 'O pagamento falhou. Tente novamente.',
  'payment.authRequired': 'Inicie sessão com Pi para pagar.',
  'payment.profileRequired': 'Crie primeiro o seu perfil (apelido).',
  'payment.profileConflict': 'Este apelido já está vinculado a outra conta Pi. Use outro apelido no perfil ou peça ao operador para alterar o vínculo.',
  'payment.piBrowserRequired': 'Os pagamentos Pi só funcionam no Pi Browser.',
  'payment.notConfigured': 'Os pagamentos estão a ser configurados. Tente novamente em breve.',
  'payment.grantPending': 'O pagamento foi efetuado, mas não conseguimos aplicá-lo. Contacte o suporte.',
  'payment.amountMismatch': 'O valor do pagamento não corresponde ao produto.',
  'payment.premiumActivated': 'O Premium está ativo.',
  'payment.pointsAdded': '{n}P foram adicionados.',
  'payment.supportThanks': 'Obrigado pelo seu apoio!',
}

const HI: Record<string, string> = {
  'payment.processing': 'भुगतान संसाधित हो रहा है…',
  'payment.success': 'भुगतान पूरा हुआ।',
  'payment.cancelled': 'भुगतान रद्द किया गया।',
  'payment.failed': 'भुगतान विफल रहा। कृपया फिर से प्रयास करें।',
  'payment.authRequired': 'भुगतान के लिए पहले Pi से साइन इन करें।',
  'payment.profileRequired': 'पहले अपनी प्रोफ़ाइल (उपनाम) बनाएँ।',
  'payment.profileConflict': 'यह उपनाम पहले से किसी दूसरे Pi खाते से जुड़ा है। प्रोफ़ाइल में दूसरा उपनाम चुनें या संचालक से लिंक बदलने का अनुरोध करें।',
  'payment.piBrowserRequired': 'Pi भुगतान केवल Pi Browser में होते हैं।',
  'payment.notConfigured': 'भुगतान सेवा तैयार की जा रही है। कृपया थोड़ी देर बाद प्रयास करें।',
  'payment.grantPending': 'भुगतान हो गया, पर लागू नहीं हो सका। कृपया सहायता से संपर्क करें।',
  'payment.amountMismatch': 'भुगतान राशि उत्पाद मूल्य से मेल नहीं खाती।',
  'payment.premiumActivated': 'प्रीमियम सक्रिय हो गया।',
  'payment.pointsAdded': '{n}P जोड़े गए।',
  'payment.supportThanks': 'आपके समर्थन के लिए धन्यवाद!',
}

const VI: Record<string, string> = {
  'payment.processing': 'Đang xử lý thanh toán…',
  'payment.success': 'Thanh toán hoàn tất.',
  'payment.cancelled': 'Thanh toán đã bị hủy.',
  'payment.failed': 'Thanh toán thất bại. Vui lòng thử lại.',
  'payment.authRequired': 'Hãy đăng nhập Pi để thanh toán.',
  'payment.profileRequired': 'Hãy tạo hồ sơ (biệt danh) trước.',
  'payment.profileConflict': 'Biệt danh này đã được liên kết với một tài khoản Pi khác. Hãy dùng biệt danh khác trong hồ sơ hoặc nhờ quản trị viên đổi liên kết.',
  'payment.piBrowserRequired': 'Thanh toán Pi chỉ hoạt động trong Pi Browser.',
  'payment.notConfigured': 'Tính năng thanh toán đang được thiết lập. Vui lòng thử lại sau.',
  'payment.grantPending': 'Thanh toán đã xong nhưng chưa áp dụng được. Vui lòng liên hệ hỗ trợ.',
  'payment.amountMismatch': 'Số Pi thanh toán không khớp với sản phẩm.',
  'payment.premiumActivated': 'Premium đã được kích hoạt.',
  'payment.pointsAdded': 'Đã cộng {n}P.',
  'payment.supportThanks': 'Cảm ơn bạn đã ủng hộ!',
}

const TH: Record<string, string> = {
  'payment.processing': 'กำลังดำเนินการชำระเงิน…',
  'payment.success': 'ชำระเงินเรียบร้อยแล้ว',
  'payment.cancelled': 'ยกเลิกการชำระเงินแล้ว',
  'payment.failed': 'การชำระเงินล้มเหลว โปรดลองอีกครั้ง',
  'payment.authRequired': 'โปรดลงชื่อเข้าใช้ Pi ก่อนชำระเงิน',
  'payment.profileRequired': 'โปรดสร้างโปรไฟล์ (ชื่อเล่น) ก่อน',
  'payment.profileConflict': 'ชื่อเล่นนี้เชื่อมกับบัญชี Pi อื่นอยู่แล้ว โปรดใช้ชื่อเล่นอื่นในโปรไฟล์ หรือขอให้ผู้ดูแลเปลี่ยนการเชื่อมต่อ',
  'payment.piBrowserRequired': 'การชำระเงินด้วย Pi ใช้ได้ใน Pi Browser เท่านั้น',
  'payment.notConfigured': 'กำลังเตรียมระบบชำระเงิน โปรดลองอีกครั้งในภายหลัง',
  'payment.grantPending': 'ชำระเงินสำเร็จแต่ยังนำไปใช้ไม่สำเร็จ โปรดติดต่อฝ่ายสนับสนุน',
  'payment.amountMismatch': 'จำนวน Pi ไม่ตรงกับราคาสินค้า',
  'payment.premiumActivated': 'เปิดใช้งานพรีเมียมแล้ว',
  'payment.pointsAdded': 'เติม {n}P แล้ว',
  'payment.supportThanks': 'ขอบคุณสำหรับการสนับสนุน!',
}

const ID: Record<string, string> = {
  'payment.processing': 'Memproses pembayaran…',
  'payment.success': 'Pembayaran selesai.',
  'payment.cancelled': 'Pembayaran dibatalkan.',
  'payment.failed': 'Pembayaran gagal. Silakan coba lagi.',
  'payment.authRequired': 'Masuk dengan Pi untuk membayar.',
  'payment.profileRequired': 'Buat profil (nama panggilan) terlebih dahulu.',
  'payment.profileConflict': 'Nama panggilan ini sudah tertaut ke akun Pi lain. Gunakan nama panggilan lain di profil, atau minta pengelola mengubah tautannya.',
  'payment.piBrowserRequired': 'Pembayaran Pi hanya berfungsi di Pi Browser.',
  'payment.notConfigured': 'Pembayaran sedang disiapkan. Coba lagi sebentar lagi.',
  'payment.grantPending': 'Pembayaran berhasil tetapi gagal diterapkan. Hubungi dukungan.',
  'payment.amountMismatch': 'Jumlah pembayaran tidak sesuai dengan produk.',
  'payment.premiumActivated': 'Premium kini aktif.',
  'payment.pointsAdded': '{n}P telah ditambahkan.',
  'payment.supportThanks': 'Terima kasih atas dukungan Anda!',
}

const BY_LANGUAGE: Record<Language, Record<string, string>> = {
  ko: KO,
  en: EN,
  ja: JA,
  zh: ZH,
  es: ES,
  fr: FR,
  de: DE,
  pt: PT,
  hi: HI,
  vi: VI,
  th: TH,
  id: ID,
}

export function getPaymentsMessages(language: Language): Record<string, string> {
  return BY_LANGUAGE[language] ?? EN
}
