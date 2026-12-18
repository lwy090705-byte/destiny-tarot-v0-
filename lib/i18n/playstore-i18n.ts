import type { Language } from '../i18n'
import { IS_PLAYSTORE } from '../platform'
import {
  ONE_TIME_BODY_NEW,
  PI_TEXT_OVERRIDES_NEW,
  PLAYSTORE_PACKS_NEW,
  SUPPORT_TITLES_NEW,
  TAROT_GUIDE_POINTS_NEW,
} from './playstore-i18n-new-langs'
import { getPlaystoreAdditions2027 } from './playstore-i18n-additions'

/**
 * Play 스토어(Pi 없는) 빌드 전용 문구 — 17개 언어.
 *
 * Pi 빌드의 문구는 그대로 두고, Play 스토어 빌드에서만 이 팩을 **덮어쓴다**.
 *   - Pi 결제를 설명하던 문구(약관 7조, 프리미엄 결제 안내, 포인트 구매 버튼)를
 *     Google Play 인앱 결제 문구로 교체한다.
 *   - AdMob 광고·보상형 광고 안내를 더한다.
 *   - 홈 읽을거리(FAQ)의 Pi 언급도 여기서 바꾼다.
 *
 * 새 문구를 더할 때는 17개 언어를 모두 채운다(빠지면 그 언어만 한국어/영어로 보인다).
 * 새로 추가된 5개 언어(tl·tr·ar·bn·ru)는 `playstore-i18n-new-langs.ts` 에 있다.
 */

type Pack = Record<string, string>

const KO: Pack = {
  'playstore.badge': 'Google Play 버전',
  'playstore.headerProfile': '내 프로필',
  'playstore.premiumPriceLabel': 'Google Play 결제',
  'playstore.subscribeCta': 'Google Play로 구독',
  'playstore.buyCta': 'Google Play로 충전',
  'playstore.billingTitle': 'Google Play 결제',
  'playstore.billingBody':
    '결제는 Google Play 인앱 결제로 진행됩니다. 구독은 Google Play 계정에서 관리·해지할 수 있습니다.',
  'playstore.billingUnavailableTitle': '결제는 Google Play 앱에서 열립니다',
  'playstore.billingUnavailableBody':
    '브라우저 미리보기에서는 결제창이 열리지 않습니다. Android 앱에서 Google Play 인앱 결제로 진행됩니다.',
  'playstore.loadingProducts': '상품 가격을 불러오는 중…',
  'playstore.purchaseSuccess': '결제가 완료되었습니다.',
  'playstore.purchasePending': '결제를 확인하는 중입니다. 잠시 후 자동으로 반영됩니다.',
  'playstore.purchaseCancelled': '결제를 취소했습니다.',
  'playstore.purchaseFailed': '결제에 실패했습니다. 잠시 후 다시 시도해 주세요.',
  'playstore.pointsBonus': '보너스 +{n}P',
  'playstore.pointsPacks': '포인트 충전',
  'playstore.adsRewards': '광고로 포인트 받기',
  'playstore.adsNote': '광고를 끝까지 보면 포인트를 받을 수 있어요.',
  'playstore.adPreviewNote': '미리보기: Android 앱에서는 AdMob 보상형 광고가 열립니다.',
  'playstore.adPlaceholder': '광고 영역',
  'playstore.supportUnavailable':
    '후원 기능은 Google Play 버전에서 제공하지 않습니다. 문의는 이메일로 보내 주세요.',
  'playstore.pointsShopNote':
    '포인트 충전은 Google Play 인앱 결제로 열립니다. 지금은 광고로 포인트를 모을 수 있어요.',
  'playstore.premiumNote':
    '• 결제는 Google Play 인앱 결제로 진행됩니다.\n• 구독은 Google Play 계정에서 관리·해지할 수 있습니다.',
  'points.buyPi': 'Google Play로 충전',
  'support.disclaimer1': '* 후원은 Google Play 버전에서 제공하지 않습니다.',
  'terms.section7.title': '7. 포인트 및 인앱 결제',
  'terms.bodySection7':
    '• 본 서비스는 앱 안에서 쓰는 포인트(P)를 제공합니다. 포인트는 출석 체크, 광고 시청, 이벤트·룰렛, 친구 추천으로 무료로 모을 수 있습니다.\n• 유료 포인트와 프리미엄 이용권은 Google Play 인앱 결제로 구매하며, 결제·환불은 Google Play 정책을 따릅니다.\n• 구독형 상품은 Google Play 계정 설정에서 언제든지 해지할 수 있고, 해지하지 않으면 이용 기간이 끝날 때 자동으로 갱신됩니다.\n• 결제가 확인되지 않은 구매는 지급되지 않으며, 부정한 방법으로 얻은 포인트는 회수될 수 있습니다.\n• 포인트의 유효기간은 적립일로부터 1년이며, 회원 탈퇴 시 보유 포인트는 소멸합니다.',
  'playstore.faqPoints':
    '사주·운세·타로·궁합·MBTI 분석은 1회에 10포인트를 사용합니다. 포인트는 프로필 화면의 출석 체크(하루 20포인트), 광고 시청, 친구 추천과 Google Play 인앱 결제로 모을 수 있습니다. 프리미엄을 이용 중이라면 타로·궁합·운세를 포인트 차감 없이 볼 수 있습니다.',
  'playstore.faqDevice':
    '모바일 화면에 맞추어 만든 앱으로 Android 휴대폰에서 바로 이용할 수 있습니다. 홈 화면에 두고 앱처럼 열 수 있으며, Google Play에서 설치한 앱은 새 버전이 나오면 자동으로 업데이트됩니다.',
}

const EN: Pack = {
  'playstore.badge': 'Google Play edition',
  'playstore.headerProfile': 'My profile',
  'playstore.premiumPriceLabel': 'Google Play billing',
  'playstore.subscribeCta': 'Subscribe with Google Play',
  'playstore.buyCta': 'Buy with Google Play',
  'playstore.billingTitle': 'Google Play billing',
  'playstore.billingBody':
    'Payment is handled by Google Play in-app billing. You can manage or cancel a subscription in your Google Play account.',
  'playstore.billingUnavailableTitle': 'Checkout opens in the Google Play app',
  'playstore.billingUnavailableBody':
    'In-app billing does not open in a browser preview. It opens in the Android app through Google Play.',
  'playstore.loadingProducts': 'Loading prices…',
  'playstore.purchaseSuccess': 'Payment complete.',
  'playstore.purchasePending': 'Your payment is being confirmed. It will be applied automatically.',
  'playstore.purchaseCancelled': 'Payment cancelled.',
  'playstore.purchaseFailed': 'Payment failed. Please try again in a moment.',
  'playstore.pointsBonus': 'Bonus +{n}P',
  'playstore.pointsPacks': 'Top up points',
  'playstore.adsRewards': 'Earn points with ads',
  'playstore.adsNote': 'Watch an ad to the end and earn points.',
  'playstore.adPreviewNote': 'Preview: the Android app shows a real AdMob rewarded ad.',
  'playstore.adPlaceholder': 'Ad space',
  'playstore.supportUnavailable':
    'Donations are not offered in the Google Play edition. Please contact us by email.',
  'playstore.pointsShopNote':
    'Point top-ups open with Google Play in-app billing. For now you can collect points by watching ads.',
  'playstore.premiumNote':
    '• Payment is handled by Google Play in-app billing.\n• You can manage or cancel the subscription in your Google Play account.',
  'points.buyPi': 'Buy with Google Play',
  'support.disclaimer1': '* Donations are not offered in the Google Play edition.',
  'terms.section7.title': '7. Points and in-app purchases',
  'terms.bodySection7':
    '• The service provides points (P) used inside the app. Points can be collected for free through the daily check-in, watching ads, events and roulette, and referring friends.\n• Paid points and premium passes are purchased through Google Play in-app billing, and payments and refunds follow Google Play policy.\n• Subscription products can be cancelled at any time in your Google Play account settings, and renew automatically at the end of the period unless cancelled.\n• Purchases that cannot be verified are not granted, and points obtained improperly may be revoked.\n• Points expire one year after they are earned and are lost when you delete your profile.',
  'playstore.faqPoints':
    'A saju, fortune, tarot, compatibility or MBTI analysis uses 10 points each. Points can be collected with the daily check-in on the profile screen (20 points a day), by watching ads, by referring friends and through Google Play in-app purchases. While a premium subscription is active, tarot, compatibility and fortune readings are available without spending points.',
  'playstore.faqDevice':
    'The app is built for mobile screens and works directly on Android phones. You can keep it on your home screen and open it like an app, and apps installed from Google Play update automatically.',
}

const JA: Pack = {
  'playstore.badge': 'Google Play版',
  'playstore.headerProfile': 'マイプロフィール',
  'playstore.premiumPriceLabel': 'Google Play 決済',
  'playstore.subscribeCta': 'Google Play で登録',
  'playstore.buyCta': 'Google Play で購入',
  'playstore.billingTitle': 'Google Play 決済',
  'playstore.billingBody':
    'お支払いは Google Play のアプリ内課金で行われます。サブスクリプションは Google Play アカウントで管理・解約できます。',
  'playstore.billingUnavailableTitle': 'お支払いは Google Play アプリで開きます',
  'playstore.billingUnavailableBody':
    'ブラウザのプレビューでは決済画面が開きません。Android アプリで Google Play のアプリ内課金として開きます。',
  'playstore.loadingProducts': '価格を読み込み中…',
  'playstore.purchaseSuccess': 'お支払いが完了しました。',
  'playstore.purchasePending': 'お支払いを確認しています。しばらくすると自動的に反映されます。',
  'playstore.purchaseCancelled': 'お支払いをキャンセルしました。',
  'playstore.purchaseFailed': 'お支払いに失敗しました。しばらくしてから再度お試しください。',
  'playstore.pointsBonus': 'ボーナス +{n}P',
  'playstore.pointsPacks': 'ポイントチャージ',
  'playstore.adsRewards': '広告を見てポイント獲得',
  'playstore.adsNote': '広告を最後まで見るとポイントがもらえます。',
  'playstore.adPreviewNote': 'プレビュー：Android アプリでは AdMob のリワード広告が開きます。',
  'playstore.adPlaceholder': '広告スペース',
  'playstore.supportUnavailable':
    'Google Play 版では投げ銭（サポート）機能は提供していません。お問い合わせはメールでお願いします。',
  'playstore.pointsShopNote':
    'ポイントチャージは Google Play のアプリ内課金で開きます。今は広告でポイントを貯められます。',
  'playstore.premiumNote':
    '• お支払いは Google Play のアプリ内課金で行われます。\n• サブスクリプションは Google Play アカウントで管理・解約できます。',
  'points.buyPi': 'Google Play でチャージ',
  'support.disclaimer1': '※ 投げ銭は Google Play 版では提供していません。',
  'terms.section7.title': '7. ポイントとアプリ内課金',
  'terms.bodySection7':
    '• 本サービスはアプリ内で使うポイント（P）を提供します。ポイントは毎日のチェックイン、広告視聴、イベント・ルーレット、友だち紹介で無料で貯められます。\n• 有料ポイントとプレミアム利用券は Google Play のアプリ内課金で購入し、決済・返金は Google Play のポリシーに従います。\n• サブスクリプションは Google Play アカウント設定でいつでも解約でき、解約しない場合は期間終了時に自動更新されます。\n• 決済が確認できない購入は付与されず、不正に取得したポイントは回収されることがあります。\n• ポイントの有効期限は獲得日から1年で、退会時には失われます。',
  'playstore.faqPoints':
    '四柱・運勢・タロット・相性・MBTI の分析は1回10ポイントを使います。ポイントはプロフィール画面のチェックイン（1日20ポイント）、広告視聴、友だち紹介、Google Play のアプリ内課金で貯められます。プレミアム利用中はタロット・相性・運勢をポイントなしで見られます。',
  'playstore.faqDevice':
    'モバイル画面に合わせて作られたアプリで、Android のスマートフォンですぐに使えます。ホーム画面に置いてアプリのように開け、Google Play からインストールしたアプリは新しい版が出ると自動で更新されます。',
}

const ZH: Pack = {
  'playstore.badge': 'Google Play 版本',
  'playstore.headerProfile': '我的资料',
  'playstore.premiumPriceLabel': 'Google Play 支付',
  'playstore.subscribeCta': '用 Google Play 订阅',
  'playstore.buyCta': '用 Google Play 充值',
  'playstore.billingTitle': 'Google Play 支付',
  'playstore.billingBody':
    '付款通过 Google Play 应用内购买完成。订阅可在 Google Play 账户中管理或取消。',
  'playstore.billingUnavailableTitle': '请在 Google Play 应用中付款',
  'playstore.billingUnavailableBody':
    '浏览器预览中不会打开支付窗口。在 Android 应用中会通过 Google Play 应用内购买打开。',
  'playstore.loadingProducts': '正在加载价格…',
  'playstore.purchaseSuccess': '支付已完成。',
  'playstore.purchasePending': '正在确认付款，稍后会自动到账。',
  'playstore.purchaseCancelled': '已取消付款。',
  'playstore.purchaseFailed': '付款失败，请稍后重试。',
  'playstore.pointsBonus': '赠送 +{n}P',
  'playstore.pointsPacks': '积分充值',
  'playstore.adsRewards': '看广告赚积分',
  'playstore.adsNote': '看完广告即可获得积分。',
  'playstore.adPreviewNote': '预览：Android 应用会打开 AdMob 激励广告。',
  'playstore.adPlaceholder': '广告位',
  'playstore.supportUnavailable': 'Google Play 版本不提供赞助功能。咨询请发送邮件。',
  'playstore.pointsShopNote':
    '积分充值将通过 Google Play 应用内购买开放。现在可以先看广告赚取积分。',
  'playstore.premiumNote':
    '• 付款通过 Google Play 应用内购买完成。\n• 订阅可在 Google Play 账户中管理或取消。',
  'points.buyPi': '用 Google Play 充值',
  'support.disclaimer1': '* Google Play 版本不提供赞助。',
  'terms.section7.title': '7. 积分与应用内购买',
  'terms.bodySection7':
    '• 本服务提供应用内使用的积分（P）。积分可通过每日签到、观看广告、活动与转盘、好友推荐免费获得。\n• 付费积分与会员券通过 Google Play 应用内购买，付款与退款遵循 Google Play 政策。\n• 订阅商品可随时在 Google Play 账户设置中取消；未取消时将在期满时自动续订。\n• 无法确认的付款不予发放，通过不正当方式获得的积分可能被收回。\n• 积分自获得之日起一年内有效，注销时持有的积分将消失。',
  'playstore.faqPoints':
    '八字·运势·塔罗·合盘·MBTI 分析每次使用 10 积分。积分可通过资料页面的每日签到（每天 20 积分）、观看广告、好友推荐和 Google Play 应用内购买获得。会员有效期间，塔罗·合盘·运势无需消耗积分即可查看。',
  'playstore.faqDevice':
    '这是为手机屏幕打造的应用，可直接在 Android 手机上使用。可以放在主屏幕像应用一样打开，从 Google Play 安装的应用会在新版本发布时自动更新。',
}

const ES: Pack = {
  'playstore.badge': 'Edición Google Play',
  'playstore.headerProfile': 'Mi perfil',
  'playstore.premiumPriceLabel': 'Pago con Google Play',
  'playstore.subscribeCta': 'Suscribirse con Google Play',
  'playstore.buyCta': 'Comprar con Google Play',
  'playstore.billingTitle': 'Pago con Google Play',
  'playstore.billingBody':
    'El pago se realiza mediante las compras integradas de Google Play. Puedes gestionar o cancelar la suscripción en tu cuenta de Google Play.',
  'playstore.billingUnavailableTitle': 'El pago se abre en la app de Google Play',
  'playstore.billingUnavailableBody':
    'Las compras integradas no se abren en la vista previa del navegador. Se abren en la app de Android mediante Google Play.',
  'playstore.loadingProducts': 'Cargando precios…',
  'playstore.purchaseSuccess': 'Pago completado.',
  'playstore.purchasePending': 'Estamos confirmando el pago. Se aplicará automáticamente.',
  'playstore.purchaseCancelled': 'Pago cancelado.',
  'playstore.purchaseFailed': 'El pago falló. Inténtalo de nuevo en un momento.',
  'playstore.pointsBonus': 'Bonificación +{n}P',
  'playstore.pointsPacks': 'Recargar puntos',
  'playstore.adsRewards': 'Gana puntos con anuncios',
  'playstore.adsNote': 'Mira un anuncio hasta el final y gana puntos.',
  'playstore.adPreviewNote': 'Vista previa: la app de Android muestra un anuncio recompensado de AdMob.',
  'playstore.adPlaceholder': 'Espacio publicitario',
  'playstore.supportUnavailable':
    'La edición de Google Play no ofrece donaciones. Escríbenos por correo para consultas.',
  'playstore.pointsShopNote':
    'La recarga de puntos se abrirá con las compras integradas de Google Play. Por ahora puedes reunir puntos viendo anuncios.',
  'playstore.premiumNote':
    '• El pago se realiza mediante las compras integradas de Google Play.\n• Puedes gestionar o cancelar la suscripción en tu cuenta de Google Play.',
  'points.buyPi': 'Recargar con Google Play',
  'support.disclaimer1': '* La edición de Google Play no ofrece donaciones.',
  'terms.section7.title': '7. Puntos y compras integradas',
  'terms.bodySection7':
    '• El servicio ofrece puntos (P) para usar dentro de la app. Los puntos se consiguen gratis con el registro diario, viendo anuncios, en eventos y la ruleta, y recomendando amigos.\n• Los puntos de pago y los pases premium se compran mediante las compras integradas de Google Play, y los pagos y reembolsos siguen la política de Google Play.\n• Las suscripciones se pueden cancelar en cualquier momento en los ajustes de tu cuenta de Google Play y se renuevan automáticamente al final del periodo si no se cancelan.\n• Las compras que no se pueden verificar no se entregan, y los puntos obtenidos de forma indebida pueden retirarse.\n• Los puntos caducan un año después de obtenerse y se pierden al eliminar el perfil.',
  'playstore.faqPoints':
    'Cada análisis de saju, fortuna, tarot, compatibilidad o MBTI usa 10 puntos. Los puntos se consiguen con el registro diario en la pantalla de perfil (20 puntos al día), viendo anuncios, recomendando amigos y con compras integradas de Google Play. Con la suscripción premium activa, el tarot, la compatibilidad y la fortuna se ven sin gastar puntos.',
  'playstore.faqDevice':
    'La app está hecha para pantallas móviles y funciona directamente en teléfonos Android. Puedes tenerla en la pantalla de inicio y abrirla como una app, y las apps instaladas desde Google Play se actualizan automáticamente.',
}

const FR: Pack = {
  'playstore.badge': 'Édition Google Play',
  'playstore.headerProfile': 'Mon profil',
  'playstore.premiumPriceLabel': 'Paiement Google Play',
  'playstore.subscribeCta': "S'abonner avec Google Play",
  'playstore.buyCta': 'Acheter avec Google Play',
  'playstore.billingTitle': 'Paiement Google Play',
  'playstore.billingBody':
    "Le paiement passe par les achats intégrés de Google Play. Vous pouvez gérer ou résilier l'abonnement dans votre compte Google Play.",
  'playstore.billingUnavailableTitle': "Le paiement s'ouvre dans l'application Google Play",
  'playstore.billingUnavailableBody':
    "Les achats intégrés ne s'ouvrent pas dans l'aperçu du navigateur. Ils s'ouvrent dans l'application Android via Google Play.",
  'playstore.loadingProducts': 'Chargement des prix…',
  'playstore.purchaseSuccess': 'Paiement effectué.',
  'playstore.purchasePending': 'Le paiement est en cours de vérification. Il sera appliqué automatiquement.',
  'playstore.purchaseCancelled': 'Paiement annulé.',
  'playstore.purchaseFailed': 'Le paiement a échoué. Réessayez dans un instant.',
  'playstore.pointsBonus': 'Bonus +{n}P',
  'playstore.pointsPacks': 'Recharger des points',
  'playstore.adsRewards': 'Gagner des points avec des publicités',
  'playstore.adsNote': "Regardez une publicité jusqu'au bout pour gagner des points.",
  'playstore.adPreviewNote': "Aperçu : l'application Android affiche une publicité récompensée AdMob.",
  'playstore.adPlaceholder': 'Emplacement publicitaire',
  'playstore.supportUnavailable':
    "L'édition Google Play ne propose pas de dons. Écrivez-nous par e-mail pour toute question.",
  'playstore.pointsShopNote':
    "La recharge de points s'ouvrira avec les achats intégrés de Google Play. Pour l'instant, vous pouvez gagner des points en regardant des publicités.",
  'playstore.premiumNote':
    "• Le paiement passe par les achats intégrés de Google Play.\n• Vous pouvez gérer ou résilier l'abonnement dans votre compte Google Play.",
  'points.buyPi': 'Recharger avec Google Play',
  'support.disclaimer1': "* L'édition Google Play ne propose pas de dons.",
  'terms.section7.title': '7. Points et achats intégrés',
  'terms.bodySection7':
    "• Le service fournit des points (P) utilisés dans l'application. Ils s'obtiennent gratuitement avec le pointage quotidien, en regardant des publicités, lors d'événements et à la roulette, et en parrainant des amis.\n• Les points payants et les pass premium s'achètent via les achats intégrés de Google Play ; les paiements et remboursements suivent la politique de Google Play.\n• Les abonnements peuvent être résiliés à tout moment dans les paramètres de votre compte Google Play et se renouvellent automatiquement à la fin de la période s'ils ne sont pas résiliés.\n• Les achats non vérifiables ne sont pas accordés et les points obtenus indûment peuvent être retirés.\n• Les points expirent un an après leur obtention et sont perdus si vous supprimez votre profil.",
  'playstore.faqPoints':
    "Une analyse saju, fortune, tarot, compatibilité ou MBTI utilise 10 points. Les points s'obtiennent avec le pointage quotidien de l'écran de profil (20 points par jour), en regardant des publicités, en parrainant des amis et via les achats intégrés de Google Play. Tant que l'abonnement premium est actif, le tarot, la compatibilité et la fortune sont accessibles sans dépenser de points.",
  'playstore.faqDevice':
    "L'application est conçue pour les écrans mobiles et fonctionne directement sur les téléphones Android. Vous pouvez la garder sur l'écran d'accueil et l'ouvrir comme une app ; les applications installées depuis Google Play se mettent à jour automatiquement.",
}

const DE: Pack = {
  'playstore.badge': 'Google Play-Version',
  'playstore.headerProfile': 'Mein Profil',
  'playstore.premiumPriceLabel': 'Google Play-Zahlung',
  'playstore.subscribeCta': 'Mit Google Play abonnieren',
  'playstore.buyCta': 'Mit Google Play kaufen',
  'playstore.billingTitle': 'Google Play-Zahlung',
  'playstore.billingBody':
    'Die Zahlung läuft über Google Play In-App-Käufe. Das Abo lässt sich im Google Play-Konto verwalten oder kündigen.',
  'playstore.billingUnavailableTitle': 'Die Zahlung öffnet sich in der Google Play-App',
  'playstore.billingUnavailableBody':
    'In-App-Käufe öffnen sich nicht in der Browser-Vorschau. Sie öffnen sich in der Android-App über Google Play.',
  'playstore.loadingProducts': 'Preise werden geladen…',
  'playstore.purchaseSuccess': 'Zahlung abgeschlossen.',
  'playstore.purchasePending': 'Die Zahlung wird geprüft. Sie wird automatisch gutgeschrieben.',
  'playstore.purchaseCancelled': 'Zahlung abgebrochen.',
  'playstore.purchaseFailed': 'Die Zahlung ist fehlgeschlagen. Bitte versuche es gleich noch einmal.',
  'playstore.pointsBonus': 'Bonus +{n}P',
  'playstore.pointsPacks': 'Punkte aufladen',
  'playstore.adsRewards': 'Punkte mit Werbung sammeln',
  'playstore.adsNote': 'Sieh eine Werbung bis zum Ende und erhalte Punkte.',
  'playstore.adPreviewNote': 'Vorschau: In der Android-App erscheint eine AdMob-Rewarded-Anzeige.',
  'playstore.adPlaceholder': 'Werbeplatz',
  'playstore.supportUnavailable':
    'Spenden gibt es in der Google Play-Version nicht. Kontakt bitte per E-Mail.',
  'playstore.pointsShopNote':
    'Das Punkte-Aufladen öffnet sich mit Google Play In-App-Käufen. Bis dahin lassen sich Punkte über Werbung sammeln.',
  'playstore.premiumNote':
    '• Die Zahlung läuft über Google Play In-App-Käufe.\n• Das Abo lässt sich im Google Play-Konto verwalten oder kündigen.',
  'points.buyPi': 'Mit Google Play aufladen',
  'support.disclaimer1': '* Spenden gibt es in der Google Play-Version nicht.',
  'terms.section7.title': '7. Punkte und In-App-Käufe',
  'terms.bodySection7':
    '• Der Dienst bietet Punkte (P) für die Nutzung in der App. Punkte sammelt man kostenlos mit dem täglichen Check-in, durch Werbung, bei Events und am Rad sowie durch Freundeempfehlungen.\n• Kostenpflichtige Punkte und Premium-Pässe werden über Google Play In-App-Käufe gekauft; Zahlungen und Erstattungen folgen den Google Play-Richtlinien.\n• Abos lassen sich jederzeit in den Einstellungen des Google Play-Kontos kündigen und verlängern sich am Ende des Zeitraums automatisch, wenn sie nicht gekündigt werden.\n• Nicht bestätigte Käufe werden nicht gutgeschrieben, und unrechtmäßig erworbene Punkte können entzogen werden.\n• Punkte verfallen ein Jahr nach dem Sammeln und gehen beim Löschen des Profils verloren.',
  'playstore.faqPoints':
    'Eine Saju-, Glücks-, Tarot-, Partnerschafts- oder MBTI-Analyse kostet 10 Punkte. Punkte sammelt man mit dem täglichen Check-in im Profilbildschirm (20 Punkte pro Tag), durch Werbung, Freundeempfehlungen und Google Play In-App-Käufe. Bei aktivem Premium-Abo sind Tarot, Partnerschaft und Glück ohne Punkteabzug verfügbar.',
  'playstore.faqDevice':
    'Die App ist für mobile Bildschirme gemacht und läuft direkt auf Android-Telefonen. Sie lässt sich auf dem Startbildschirm ablegen und wie eine App öffnen; über Google Play installierte Apps aktualisieren sich automatisch.',
}

const PT: Pack = {
  'playstore.badge': 'Edição Google Play',
  'playstore.headerProfile': 'Meu perfil',
  'playstore.premiumPriceLabel': 'Pagamento Google Play',
  'playstore.subscribeCta': 'Assinar com o Google Play',
  'playstore.buyCta': 'Comprar com o Google Play',
  'playstore.billingTitle': 'Pagamento Google Play',
  'playstore.billingBody':
    'O pagamento é feito pelas compras no app do Google Play. Você pode gerenciar ou cancelar a assinatura na sua conta do Google Play.',
  'playstore.billingUnavailableTitle': 'O pagamento abre no app do Google Play',
  'playstore.billingUnavailableBody':
    'As compras no app não abrem na prévia do navegador. Elas abrem no app Android pelo Google Play.',
  'playstore.loadingProducts': 'Carregando preços…',
  'playstore.purchaseSuccess': 'Pagamento concluído.',
  'playstore.purchasePending': 'Estamos confirmando o pagamento. Ele será aplicado automaticamente.',
  'playstore.purchaseCancelled': 'Pagamento cancelado.',
  'playstore.purchaseFailed': 'O pagamento falhou. Tente novamente em instantes.',
  'playstore.pointsBonus': 'Bônus +{n}P',
  'playstore.pointsPacks': 'Recarregar pontos',
  'playstore.adsRewards': 'Ganhe pontos com anúncios',
  'playstore.adsNote': 'Assista ao anúncio até o fim e ganhe pontos.',
  'playstore.adPreviewNote': 'Prévia: o app Android mostra um anúncio premiado do AdMob.',
  'playstore.adPlaceholder': 'Espaço de anúncio',
  'playstore.supportUnavailable':
    'A edição Google Play não oferece doações. Fale conosco por e-mail.',
  'playstore.pointsShopNote':
    'A recarga de pontos abrirá com as compras no app do Google Play. Por enquanto, junte pontos assistindo a anúncios.',
  'playstore.premiumNote':
    '• O pagamento é feito pelas compras no app do Google Play.\n• Você pode gerenciar ou cancelar a assinatura na sua conta do Google Play.',
  'points.buyPi': 'Recarregar com o Google Play',
  'support.disclaimer1': '* A edição Google Play não oferece doações.',
  'terms.section7.title': '7. Pontos e compras no app',
  'terms.bodySection7':
    '• O serviço oferece pontos (P) usados no app. Os pontos podem ser obtidos gratuitamente com o check-in diário, assistindo a anúncios, em eventos e na roleta e indicando amigos.\n• Pontos pagos e passes premium são comprados pelas compras no app do Google Play, e pagamentos e reembolsos seguem a política do Google Play.\n• As assinaturas podem ser canceladas a qualquer momento nas configurações da conta do Google Play e são renovadas automaticamente ao fim do período se não forem canceladas.\n• Compras não verificadas não são entregues e pontos obtidos de forma indevida podem ser removidos.\n• Os pontos expiram um ano após serem obtidos e são perdidos ao excluir o perfil.',
  'playstore.faqPoints':
    'Cada análise de saju, fortuna, tarô, compatibilidade ou MBTI usa 10 pontos. Os pontos são obtidos com o check-in diário na tela de perfil (20 pontos por dia), assistindo a anúncios, indicando amigos e com compras no app do Google Play. Com a assinatura premium ativa, tarô, compatibilidade e fortuna ficam disponíveis sem gastar pontos.',
  'playstore.faqDevice':
    'O app foi feito para telas de celular e funciona direto em telefones Android. Você pode mantê-lo na tela inicial e abri-lo como um app, e apps instalados pelo Google Play são atualizados automaticamente.',
}

const HI: Pack = {
  'playstore.badge': 'Google Play संस्करण',
  'playstore.headerProfile': 'मेरी प्रोफ़ाइल',
  'playstore.premiumPriceLabel': 'Google Play भुगतान',
  'playstore.subscribeCta': 'Google Play से सदस्यता लें',
  'playstore.buyCta': 'Google Play से खरीदें',
  'playstore.billingTitle': 'Google Play भुगतान',
  'playstore.billingBody':
    'भुगतान Google Play इन-ऐप बिलिंग से होता है। सदस्यता को Google Play खाते में प्रबंधित या रद्द किया जा सकता है।',
  'playstore.billingUnavailableTitle': 'भुगतान Google Play ऐप में खुलता है',
  'playstore.billingUnavailableBody':
    'ब्राउज़र पूर्वावलोकन में इन-ऐप बिलिंग नहीं खुलती। यह Android ऐप में Google Play के ज़रिए खुलती है।',
  'playstore.loadingProducts': 'कीमतें लोड हो रही हैं…',
  'playstore.purchaseSuccess': 'भुगतान पूरा हुआ।',
  'playstore.purchasePending': 'भुगतान की पुष्टि हो रही है। यह स्वतः जुड़ जाएगा।',
  'playstore.purchaseCancelled': 'भुगतान रद्द किया गया।',
  'playstore.purchaseFailed': 'भुगतान विफल रहा। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
  'playstore.pointsBonus': 'बोनस +{n}P',
  'playstore.pointsPacks': 'पॉइंट रिचार्ज',
  'playstore.adsRewards': 'विज्ञापन देखकर पॉइंट पाएँ',
  'playstore.adsNote': 'विज्ञापन पूरा देखने पर पॉइंट मिलते हैं।',
  'playstore.adPreviewNote': 'पूर्वावलोकन: Android ऐप में AdMob का रिवॉर्डेड विज्ञापन खुलता है।',
  'playstore.adPlaceholder': 'विज्ञापन स्थान',
  'playstore.supportUnavailable':
    'Google Play संस्करण में दान सुविधा नहीं है। कृपया ईमेल से संपर्क करें।',
  'playstore.pointsShopNote':
    'पॉइंट रिचार्ज Google Play इन-ऐप बिलिंग से खुलेगा। अभी विज्ञापन देखकर पॉइंट जमा कर सकते हैं।',
  'playstore.premiumNote':
    '• भुगतान Google Play इन-ऐप बिलिंग से होता है।\n• सदस्यता को Google Play खाते में प्रबंधित या रद्द किया जा सकता है।',
  'points.buyPi': 'Google Play से रिचार्ज करें',
  'support.disclaimer1': '* Google Play संस्करण में दान सुविधा नहीं है।',
  'terms.section7.title': '7. पॉइंट और इन-ऐप खरीद',
  'terms.bodySection7':
    '• यह सेवा ऐप के भीतर उपयोग होने वाले पॉइंट (P) देती है। पॉइंट दैनिक चेक-इन, विज्ञापन देखकर, इवेंट और रूलेट तथा मित्रों को आमंत्रित करके मुफ़्त में जमा किए जा सकते हैं।\n• सशुल्क पॉइंट और प्रीमियम पास Google Play इन-ऐप बिलिंग से खरीदे जाते हैं, और भुगतान व रिफ़ंड Google Play नीति के अनुसार होते हैं।\n• सदस्यता कभी भी Google Play खाता सेटिंग में रद्द की जा सकती है और रद्द न करने पर अवधि के अंत में स्वतः नवीनीकृत होती है।\n• सत्यापित न होने वाली खरीद नहीं दी जाती और अनुचित तरीके से पाए गए पॉइंट वापस लिए जा सकते हैं।\n• पॉइंट पाने के एक वर्ष बाद समाप्त हो जाते हैं और प्रोफ़ाइल हटाने पर समाप्त हो जाते हैं।',
  'playstore.faqPoints':
    'साजू, भाग्य, टैरो, अनुकूलता और MBTI विश्लेषण में एक बार में 10 पॉइंट लगते हैं। पॉइंट प्रोफ़ाइल स्क्रीन के दैनिक चेक-इन (प्रतिदिन 20 पॉइंट), विज्ञापन देखकर, मित्रों को आमंत्रित करके और Google Play इन-ऐप खरीद से जुटाए जा सकते हैं। प्रीमियम चालू होने पर टैरो, अनुकूलता और भाग्य बिना पॉइंट कटे देखे जा सकते हैं।',
  'playstore.faqDevice':
    'यह ऐप मोबाइल स्क्रीन के लिए बनाया गया है और Android फ़ोन पर सीधे चलता है। इसे होम स्क्रीन पर रखकर ऐप की तरह खोल सकते हैं, और Google Play से इंस्टॉल ऐप नया संस्करण आने पर स्वतः अपडेट होते हैं।',
}

const VI: Pack = {
  'playstore.badge': 'Bản Google Play',
  'playstore.headerProfile': 'Hồ sơ của tôi',
  'playstore.premiumPriceLabel': 'Thanh toán Google Play',
  'playstore.subscribeCta': 'Đăng ký bằng Google Play',
  'playstore.buyCta': 'Mua bằng Google Play',
  'playstore.billingTitle': 'Thanh toán Google Play',
  'playstore.billingBody':
    'Thanh toán được thực hiện qua mua hàng trong ứng dụng của Google Play. Bạn có thể quản lý hoặc hủy gói đăng ký trong tài khoản Google Play.',
  'playstore.billingUnavailableTitle': 'Thanh toán mở trong ứng dụng Google Play',
  'playstore.billingUnavailableBody':
    'Mua hàng trong ứng dụng không mở trong bản xem trước trên trình duyệt. Nó mở trong ứng dụng Android qua Google Play.',
  'playstore.loadingProducts': 'Đang tải giá…',
  'playstore.purchaseSuccess': 'Thanh toán hoàn tất.',
  'playstore.purchasePending': 'Đang xác nhận thanh toán. Hệ thống sẽ tự động cộng vào.',
  'playstore.purchaseCancelled': 'Đã hủy thanh toán.',
  'playstore.purchaseFailed': 'Thanh toán thất bại. Vui lòng thử lại sau ít phút.',
  'playstore.pointsBonus': 'Thưởng +{n}P',
  'playstore.pointsPacks': 'Nạp điểm',
  'playstore.adsRewards': 'Nhận điểm bằng cách xem quảng cáo',
  'playstore.adsNote': 'Xem hết quảng cáo để nhận điểm.',
  'playstore.adPreviewNote': 'Xem trước: ứng dụng Android sẽ mở quảng cáo thưởng của AdMob.',
  'playstore.adPlaceholder': 'Vị trí quảng cáo',
  'playstore.supportUnavailable':
    'Bản Google Play không cung cấp tính năng ủng hộ. Vui lòng liên hệ qua email.',
  'playstore.pointsShopNote':
    'Nạp điểm sẽ mở bằng mua hàng trong ứng dụng của Google Play. Hiện tại bạn có thể kiếm điểm bằng cách xem quảng cáo.',
  'playstore.premiumNote':
    '• Thanh toán được thực hiện qua mua hàng trong ứng dụng của Google Play.\n• Bạn có thể quản lý hoặc hủy gói đăng ký trong tài khoản Google Play.',
  'points.buyPi': 'Nạp bằng Google Play',
  'support.disclaimer1': '* Bản Google Play không cung cấp tính năng ủng hộ.',
  'terms.section7.title': '7. Điểm và mua hàng trong ứng dụng',
  'terms.bodySection7':
    '• Dịch vụ cung cấp điểm (P) dùng trong ứng dụng. Điểm có thể kiếm miễn phí bằng điểm danh hằng ngày, xem quảng cáo, sự kiện và vòng quay, giới thiệu bạn bè.\n• Điểm trả phí và vé premium được mua qua mua hàng trong ứng dụng của Google Play; thanh toán và hoàn tiền theo chính sách của Google Play.\n• Gói đăng ký có thể hủy bất cứ lúc nào trong cài đặt tài khoản Google Play và sẽ tự động gia hạn khi hết kỳ nếu không hủy.\n• Giao dịch không xác minh được sẽ không được cộng và điểm có được bằng cách không hợp lệ có thể bị thu hồi.\n• Điểm hết hạn sau một năm kể từ khi nhận và mất khi xóa hồ sơ.',
  'playstore.faqPoints':
    'Mỗi lần phân tích saju, vận may, tarot, độ hợp nhau hoặc MBTI dùng 10 điểm. Điểm có thể kiếm bằng điểm danh ở màn hình hồ sơ (20 điểm mỗi ngày), xem quảng cáo, giới thiệu bạn bè và mua hàng trong ứng dụng Google Play. Khi dùng gói premium, tarot, độ hợp nhau và vận may xem được mà không trừ điểm.',
  'playstore.faqDevice':
    'Ứng dụng được thiết kế cho màn hình di động và chạy trực tiếp trên điện thoại Android. Bạn có thể đặt trên màn hình chính và mở như ứng dụng; ứng dụng cài từ Google Play sẽ tự động cập nhật khi có phiên bản mới.',
}

const TH: Pack = {
  'playstore.badge': 'ฉบับ Google Play',
  'playstore.headerProfile': 'โปรไฟล์ของฉัน',
  'playstore.premiumPriceLabel': 'ชำระผ่าน Google Play',
  'playstore.subscribeCta': 'สมัครผ่าน Google Play',
  'playstore.buyCta': 'ซื้อผ่าน Google Play',
  'playstore.billingTitle': 'ชำระผ่าน Google Play',
  'playstore.billingBody':
    'การชำระเงินทำผ่านการซื้อในแอปของ Google Play จัดการหรือยกเลิกการสมัครได้ในบัญชี Google Play',
  'playstore.billingUnavailableTitle': 'หน้าชำระเงินจะเปิดในแอป Google Play',
  'playstore.billingUnavailableBody':
    'การซื้อในแอปไม่เปิดในหน้าตัวอย่างบนเบราว์เซอร์ แต่จะเปิดในแอป Android ผ่าน Google Play',
  'playstore.loadingProducts': 'กำลังโหลดราคา…',
  'playstore.purchaseSuccess': 'ชำระเงินเรียบร้อยแล้ว',
  'playstore.purchasePending': 'กำลังตรวจสอบการชำระเงิน ระบบจะเพิ่มให้อัตโนมัติ',
  'playstore.purchaseCancelled': 'ยกเลิกการชำระเงินแล้ว',
  'playstore.purchaseFailed': 'ชำระเงินไม่สำเร็จ กรุณาลองอีกครั้งในอีกสักครู่',
  'playstore.pointsBonus': 'โบนัส +{n}P',
  'playstore.pointsPacks': 'เติมพอยต์',
  'playstore.adsRewards': 'รับพอยต์จากการดูโฆษณา',
  'playstore.adsNote': 'ดูโฆษณาจนจบแล้วรับพอยต์',
  'playstore.adPreviewNote': 'ตัวอย่าง: แอป Android จะเปิดโฆษณาแบบให้รางวัลของ AdMob',
  'playstore.adPlaceholder': 'พื้นที่โฆษณา',
  'playstore.supportUnavailable': 'ฉบับ Google Play ไม่มีฟีเจอร์สนับสนุน กรุณาติดต่อทางอีเมล',
  'playstore.pointsShopNote':
    'การเติมพอยต์จะเปิดผ่านการซื้อในแอปของ Google Play ตอนนี้สะสมพอยต์ได้จากการดูโฆษณา',
  'playstore.premiumNote':
    '• การชำระเงินทำผ่านการซื้อในแอปของ Google Play\n• จัดการหรือยกเลิกการสมัครได้ในบัญชี Google Play',
  'points.buyPi': 'เติมผ่าน Google Play',
  'support.disclaimer1': '* ฉบับ Google Play ไม่มีฟีเจอร์สนับสนุน',
  'terms.section7.title': '7. พอยต์และการซื้อในแอป',
  'terms.bodySection7':
    '• บริการนี้มีพอยต์ (P) สำหรับใช้ในแอป สะสมฟรีได้จากการเช็กชื่อรายวัน การดูโฆษณา กิจกรรมและวงล้อ และการแนะนำเพื่อน\n• พอยต์แบบชำระเงินและบัตรพรีเมียมซื้อผ่านการซื้อในแอปของ Google Play โดยการชำระเงินและการคืนเงินเป็นไปตามนโยบายของ Google Play\n• ยกเลิกการสมัครได้ทุกเมื่อในการตั้งค่าบัญชี Google Play และจะต่ออายุอัตโนมัติเมื่อสิ้นสุดระยะเวลาหากไม่ยกเลิก\n• การซื้อที่ตรวจสอบไม่ได้จะไม่ได้รับการเพิ่ม และพอยต์ที่ได้มาโดยไม่ถูกต้องอาจถูกเรียกคืน\n• พอยต์มีอายุหนึ่งปีนับจากวันที่ได้รับ และจะหายไปเมื่อลบโปรไฟล์',
  'playstore.faqPoints':
    'การวิเคราะห์ซาจู ดวงชะตา ทาโรต์ ความเข้ากัน และ MBTI ใช้ 10 พอยต์ต่อครั้ง สะสมพอยต์ได้จากการเช็กชื่อในหน้าโปรไฟล์ (วันละ 20 พอยต์) การดูโฆษณา การแนะนำเพื่อน และการซื้อในแอปของ Google Play หากใช้แพ็กเกจพรีเมียมอยู่ จะดูทาโรต์ ความเข้ากัน และดวงชะตาได้โดยไม่หักพอยต์',
  'playstore.faqDevice':
    'แอปนี้ออกแบบสำหรับหน้าจอมือถือและใช้งานได้บนโทรศัพท์ Android โดยตรง วางไว้บนหน้าจอโฮมและเปิดเหมือนแอปได้ และแอปที่ติดตั้งจาก Google Play จะอัปเดตอัตโนมัติเมื่อมีเวอร์ชันใหม่',
}

const ID: Pack = {
  'playstore.badge': 'Edisi Google Play',
  'playstore.headerProfile': 'Profil saya',
  'playstore.premiumPriceLabel': 'Pembayaran Google Play',
  'playstore.subscribeCta': 'Berlangganan lewat Google Play',
  'playstore.buyCta': 'Beli lewat Google Play',
  'playstore.billingTitle': 'Pembayaran Google Play',
  'playstore.billingBody':
    'Pembayaran dilakukan melalui pembelian dalam aplikasi Google Play. Langganan dapat dikelola atau dibatalkan di akun Google Play.',
  'playstore.billingUnavailableTitle': 'Pembayaran terbuka di aplikasi Google Play',
  'playstore.billingUnavailableBody':
    'Pembelian dalam aplikasi tidak terbuka di pratinjau peramban. Pembelian terbuka di aplikasi Android melalui Google Play.',
  'playstore.loadingProducts': 'Memuat harga…',
  'playstore.purchaseSuccess': 'Pembayaran selesai.',
  'playstore.purchasePending': 'Pembayaran sedang dikonfirmasi. Akan ditambahkan otomatis.',
  'playstore.purchaseCancelled': 'Pembayaran dibatalkan.',
  'playstore.purchaseFailed': 'Pembayaran gagal. Coba lagi sebentar lagi.',
  'playstore.pointsBonus': 'Bonus +{n}P',
  'playstore.pointsPacks': 'Isi ulang poin',
  'playstore.adsRewards': 'Dapatkan poin dengan menonton iklan',
  'playstore.adsNote': 'Tonton iklan sampai selesai untuk mendapat poin.',
  'playstore.adPreviewNote': 'Pratinjau: aplikasi Android menampilkan iklan berhadiah AdMob.',
  'playstore.adPlaceholder': 'Ruang iklan',
  'playstore.supportUnavailable':
    'Edisi Google Play tidak menyediakan donasi. Hubungi kami lewat email.',
  'playstore.pointsShopNote':
    'Isi ulang poin akan dibuka lewat pembelian dalam aplikasi Google Play. Saat ini poin bisa dikumpulkan dengan menonton iklan.',
  'playstore.premiumNote':
    '• Pembayaran dilakukan melalui pembelian dalam aplikasi Google Play.\n• Langganan dapat dikelola atau dibatalkan di akun Google Play.',
  'points.buyPi': 'Isi ulang lewat Google Play',
  'support.disclaimer1': '* Edisi Google Play tidak menyediakan donasi.',
  'terms.section7.title': '7. Poin dan pembelian dalam aplikasi',
  'terms.bodySection7':
    '• Layanan ini menyediakan poin (P) untuk dipakai di dalam aplikasi. Poin dapat dikumpulkan gratis lewat absensi harian, menonton iklan, acara dan roda putar, serta mengajak teman.\n• Poin berbayar dan tiket premium dibeli lewat pembelian dalam aplikasi Google Play, dan pembayaran serta pengembalian dana mengikuti kebijakan Google Play.\n• Langganan dapat dibatalkan kapan saja di pengaturan akun Google Play dan diperpanjang otomatis di akhir periode jika tidak dibatalkan.\n• Pembelian yang tidak dapat diverifikasi tidak diberikan, dan poin yang diperoleh secara tidak sah dapat dicabut.\n• Poin kedaluwarsa satu tahun setelah diperoleh dan hilang saat profil dihapus.',
  'playstore.faqPoints':
    'Setiap analisis saju, ramalan, tarot, kecocokan, atau MBTI memakai 10 poin. Poin dapat dikumpulkan lewat absensi harian di layar profil (20 poin sehari), menonton iklan, mengajak teman, dan pembelian dalam aplikasi Google Play. Selama berlangganan premium, tarot, kecocokan, dan ramalan dapat dilihat tanpa memotong poin.',
  'playstore.faqDevice':
    'Aplikasi ini dibuat untuk layar ponsel dan langsung berjalan di ponsel Android. Bisa diletakkan di layar utama dan dibuka seperti aplikasi, dan aplikasi yang dipasang dari Google Play diperbarui otomatis.',
}

/**
 * /tarot-guide '6. 카드 뽑는 방법' 문단 — 원문의 "포인트 상점의 Pi 충전"을
 * Google Play 인앱 결제 문장으로 바꾼다(Pi 빌드 원문은 editorial/tarot/*.ts 에 그대로 둔다).
 */
const TAROT_GUIDE_POINTS: Record<Language, string> = {
  ko: '타로 리딩은 1회에 10포인트를 사용하며, 프리미엄을 이용 중이라면 포인트 차감 없이 볼 수 있습니다. 포인트는 출석 체크, 광고 시청, 친구 추천과 Google Play 인앱 결제로 모을 수 있습니다.',
  en: 'A tarot reading uses 10 points each time, and while a premium subscription is active it can be viewed without spending points. Points can be collected with the daily check-in, by watching ads, by referring friends and through Google Play in-app purchases.',
  ja: 'タロットリーディングは1回10ポイントを使用し、プレミアム利用中はポイントを消費せずにご覧いただけます。ポイントは出席チェック、広告視聴、友だち紹介、Google Play のアプリ内課金でためられます。',
  zh: '塔罗解读每次使用 10 积分，高级会员期间可不扣积分查看。积分可以通过签到、观看广告、邀请好友以及 Google Play 应用内购买获得。',
  es: 'Cada lectura de tarot usa 10 puntos y, con la suscripción premium activa, puedes verla sin gastar puntos. Los puntos se consiguen con el registro diario, viendo anuncios, invitando amigos y mediante compras integradas de Google Play.',
  fr: 'Une lecture de tarot utilise 10 points et, avec un abonnement premium actif, elle est accessible sans dépenser de points. Les points s’obtiennent avec le pointage quotidien, en regardant des publicités, en parrainant des amis et via les achats intégrés Google Play.',
  de: 'Eine Tarot-Lesung kostet 10 Punkte; mit aktivem Premium-Abo ist sie ohne Punkteabzug möglich. Punkte erhältst du über den täglichen Check-in, durch Werbung, Empfehlungen von Freunden und über Google Play In-App-Käufe.',
  pt: 'Cada leitura de tarô usa 10 pontos e, com a assinatura premium ativa, pode ser vista sem gastar pontos. Os pontos são obtidos com o check-in diário, assistindo a anúncios, indicando amigos e por meio das compras no app do Google Play.',
  hi: 'टैरो रीडिंग में हर बार 10 पॉइंट लगते हैं, और प्रीमियम सदस्यता के दौरान बिना पॉइंट खर्च किए देखी जा सकती है। पॉइंट दैनिक चेक-इन, विज्ञापन देखकर, दोस्तों को रेफ़र करके और Google Play इन-ऐप खरीद से जुटाए जा सकते हैं।',
  vi: 'Mỗi lần đọc tarot dùng 10 điểm, và khi đang dùng gói cao cấp thì xem mà không trừ điểm. Điểm có thể kiếm bằng điểm danh hằng ngày, xem quảng cáo, giới thiệu bạn bè và mua hàng trong ứng dụng của Google Play.',
  th: 'การอ่านไพ่ทาโรต์ใช้ 10 พอยต์ต่อครั้ง และหากใช้แพ็กเกจพรีเมียมอยู่จะดูได้โดยไม่หักพอยต์ พอยต์หาได้จากการเช็กชื่อประจำวัน การดูโฆษณา การแนะนำเพื่อน และการซื้อในแอปของ Google Play',
  id: 'Setiap bacaan tarot memakai 10 poin, dan selama berlangganan premium dapat dilihat tanpa memotong poin. Poin dapat dikumpulkan lewat absensi harian, menonton iklan, mengajak teman, dan pembelian dalam aplikasi Google Play.',
  ...TAROT_GUIDE_POINTS_NEW,
}

const BY_LANG: Record<Language, Pack> = {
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
  ...PLAYSTORE_PACKS_NEW,
}

/**
 * v3.5 팝업·이용방법 문구는 12개국어 시절에 쓰인 '12개 언어' 표현을 그대로 갖고 있다.
 * 지금은 17개국어이므로 Play 빌드에서 화면에 나가는 그 문장들의 숫자만 바로잡는다.
 * (Pi 빌드 본진 문구는 `main` 담당 범위라 건드리지 않는다.)
 */
const LANG_COUNT_FIX: Record<Language, [string, string][]> = {
  ko: [['12개국어', '17개국어']],
  en: [['12-language', '17-language'], ['12 languages', '17 languages']],
  ja: [['12言語', '17言語']],
  zh: [['12种语言', '17种语言']],
  es: [['12 idiomas', '17 idiomas']],
  fr: [['12 langues', '17 langues']],
  de: [['12 Sprachen', '17 Sprachen']],
  pt: [['12 idiomas', '17 idiomas']],
  hi: [['12 भाषाओं', '17 भाषाओं'], ['12 भाषाएँ', '17 भाषाएँ']],
  vi: [['12 ngôn ngữ', '17 ngôn ngữ']],
  th: [['12 ภาษา', '17 ภาษา']],
  id: [['12 bahasa', '17 bahasa']],
  tl: [['12-wikang', '17-wikang'], ['12 wika', '17 wika']],
  tr: [['12 dilli', '17 dilli'], ['12 dil', '17 dil']],
  ar: [['12 لغة', '17 لغة']],
  bn: [['১২ ভাষার', '১৭ ভাষার'], ['১২ ভাষা', '১৭ ভাষা']],
  ru: [['12 языках', '17 языках'], ['12 языков', '17 языков']],
}

const LANG_COUNT_KEYS = ['updatePopup.feature1', 'updatePopup.feature2', 'usageGuide.v35Body']

function fixLanguageCount(language: Language, pack: Pack): Pack {
  const pairs = LANG_COUNT_FIX[language]
  if (!pairs?.length) return pack
  const out: Pack = { ...pack }
  for (const key of LANG_COUNT_KEYS) {
    const value = out[key]
    if (!value) continue
    let next = value
    for (const [from, to] of pairs) next = next.split(from).join(to)
    out[key] = next
  }
  return out
}

/**
 * 언어팩·공용 모듈을 모두 합친 **마지막 사전**에 Play 빌드용 문구 보정을 적용한다.
 * (팝업·이용방법 문구는 `packs/modal-overlay`·`v35-i18n` 같은 공용 모듈이 나중에
 *  덮어쓰기 때문에, 합친 뒤에 손봐야 화면에 반영된다.)
 */
export function applyPlaystoreTextFixes(language: Language, pack: Pack): Pack {
  if (!IS_PLAYSTORE) return pack
  return fixLanguageCount(language, pack)
}

/** Play 스토어 빌드일 때만 이 팩을 언어 사전 위에 덮어쓴다. */
export function getPlaystoreMessages(language: Language): Pack {
  if (!IS_PLAYSTORE) return {}
  const pack = fixLanguageCount(language, BY_LANG[language] ?? BY_LANG.en)
  return {
    ...pack,
    'playstore.howToDrawPoints': TAROT_GUIDE_POINTS[language] ?? TAROT_GUIDE_POINTS.en,
    ...getPlaystorePiTextOverrides(language),
    // 2026-12-18 추가분: 룰렛 하루 3회(보상형 광고) · 광고 +10P(하루 3회) · 신년운세 30P 유료화
    ...getPlaystoreAdditions2027(language),
  }
}

/** Pi 빌드에서도 쓸 수 있는 빈 팩 (i18n.ts 의 스프레드 자리). */
export const EMPTY_PLAYSTORE_PACK: Pack = {}

/**
 * Pi를 말하던 기존 문구 중, Play 스토어 빌드에서 반드시 바뀌어야 하는 키만 모아 둔다.
 * (v3.5 환영 팝업·이용방법 안내·광고 협찬 안내 — 화면에 그대로 노출되는 문장)
 */
const PI_TEXT_OVERRIDES: Record<Language, Pack> = {
  ko: {
    'updatePopup.title': '🎉 v3.5 대규모 업데이트 — 정밀 만세력 · 꿈해몽 · 황금 룰렛 · 포인트 충전',
    'updatePopup.feature4':
      '④ Google Play 인앱 결제로 프리미엄 구독과 포인트 충전을 이용할 수 있습니다!',
    'updatePopup.pointsNotice':
      '※ 결제 안내: 프리미엄 구독과 포인트 충전은 Google Play 인앱 결제로 진행됩니다. 포인트는 출석·룰렛·광고·추천으로도 무료 적립됩니다.',
    'usageGuide.v35Body':
      '• 동양사주: 입춘·24절기·음양력·십성·대운까지 반영한 정밀 만세력으로 사주 원국을 풀어 17개국어로 해석합니다.\n• 꿈해몽: 156편 해몽 사전을 전면 무료로! 키워드 검색과 주제 필터, 오늘의 꿈 운세를 이용해 보세요.\n• 보너스 룰렛: 프로필의 8칸 황금 룰렛을 광고 시청 후 하루 3회 돌려 10P~50P를 받을 수 있습니다.\n• 포인트: 출석 체크(하루 20P), 광고 시청, 룰렛, 친구 추천으로 모으고 Google Play 인앱 결제로 충전할 수 있습니다.',
    'adSponsor.guideBody':
      '홍보용 광고 영역입니다.\n\n협찬이 필요하면 일정 기간(예: 7일, 1개월) 광고를 등록할 수 있습니다.\n\n현재는 무료로 제공되며, 공지 전까지 자유롭게 이용할 수 있습니다.\n\n불법 도박, 금융, 음란물, 사기, 혐오에 관한 협찬은 불가하며 위반 시 강제 삭제됩니다.',
  },
  en: {
    'updatePopup.title': '🎉 v3.5 major update — Precision saju · Dreams · Golden roulette · Points',
    'updatePopup.feature4':
      '④ Premium subscriptions and point top-ups are available with Google Play in-app billing!',
    'updatePopup.pointsNotice':
      'Payment notice: premium subscriptions and point top-ups use Google Play in-app billing. Points also accrue for free through check-ins, the roulette, ads and referrals.',
    'usageGuide.v35Body':
      '• Saju: a precision engine that reflects Ipchun, the 24 solar terms, lunar/solar conversion, Ten Gods and major luck cycles, with readings in 17 languages.\n• Dreams: all 156 dream entries are free — keyword search, theme filters and today’s dream fortune.\n• Bonus roulette: watch an ad and spin the golden 8-slot wheel on your profile up to 3 times a day for 10P–50P.\n• Points: collect them with the daily check-in (20P a day), ads, the roulette and referrals, or top up with Google Play in-app billing.',
    'adSponsor.guideBody':
      'This is a promotional ad area.\n\nPartners can register an ad for a set period (e.g. 7 days, 1 month).\n\nIt is currently free until further notice.\n\nIllegal gambling, finance scams, adult content, fraud or hate-related ads are prohibited and will be removed.',
  },
  ja: {
    'updatePopup.title': '🎉 v3.5 大型アップデート — 精密四柱推命・夢占い・ゴールデンルーレット・ポイント',
    'updatePopup.feature4':
      '④ Google Play のアプリ内課金でプレミアム購読とポイントチャージが利用できます！',
    'updatePopup.pointsNotice':
      '※ 決済のご案内：プレミアム購読とポイントチャージは Google Play のアプリ内課金で行われます。ポイントはチェックイン・ルーレット・広告・紹介でも無料で貯まります。',
    'usageGuide.v35Body':
      '• 四柱推命：立春・24節気・陰陽暦・十神・大運まで反映した精密エンジンで、17言語で読み解きます。\n• 夢占い：156編の夢占い辞典がすべて無料。キーワード検索、テーマ絞り込み、今日の夢占いが使えます。\n• ボーナスルーレット：プロフィールの8マス黄金ルーレットを広告視聴後に1日3回回して10P〜50Pもらえます。\n• ポイント：毎日のチェックイン（1日20P）、広告、ルーレット、友だち紹介で貯められ、Google Play のアプリ内課金でもチャージできます。',
    'adSponsor.guideBody':
      'プロモーション用の広告エリアです。\n\n協賛が必要な場合は一定期間（例：7日、1か月）広告を登録できます。\n\n現在は無料で提供しており、お知らせがあるまで自由に利用できます。\n\n違法賭博・金融・わいせつ・詐欺・ヘイトに関する協賛はできず、確認した場合は強制削除します。',
  },
  zh: {
    'updatePopup.title': '🎉 v3.5 重大更新 — 精确八字 · 解梦 · 黄金轮盘 · 积分充值',
    'updatePopup.feature4': '④ 可通过 Google Play 应用内购买开通会员订阅与积分充值！',
    'updatePopup.pointsNotice':
      '※ 支付说明：会员订阅与积分充值通过 Google Play 应用内购买完成。积分也可通过签到、轮盘、广告和推荐免费获得。',
    'usageGuide.v35Body':
      '• 八字：精确引擎完整反映立春、二十四节气、阴阳历、十神与大运，以17种语言解读命盘。\n• 解梦：156 篇解梦词典全部免费，支持关键词搜索、主题筛选与今日梦境运势。\n• 奖励轮盘：每天观看广告后可在个人资料转动 3 次 8 格黄金轮盘，获得 10P–50P。\n• 积分：可通过每日签到（每天20P）、广告、轮盘和好友推荐获得，也可用 Google Play 应用内购买充值。',
    'adSponsor.guideBody':
      '这是推广广告位。\n\n如有赞助需求，可登记一定期间（如7天、1个月）的广告。\n\n目前免费提供，另行通知前可自由使用。\n\n非法赌博、金融、色情、诈骗、仇恨相关赞助不可，发现后将强制删除。',
  },
  es: {
    'updatePopup.title': '🎉 Gran actualización v3.5 — Saju preciso · Sueños · Ruleta dorada · Puntos',
    'updatePopup.feature4':
      '④ ¡La suscripción premium y la recarga de puntos están disponibles con las compras integradas de Google Play!',
    'updatePopup.pointsNotice':
      'Aviso de pago: la suscripción premium y la recarga de puntos usan las compras integradas de Google Play. Los puntos también se acumulan gratis con el registro diario, la ruleta, los anuncios y las recomendaciones.',
    'usageGuide.v35Body':
      '• Saju: un motor preciso que refleja Ipchun, los 24 términos solares, la conversión lunar/solar, los Diez Dioses y los grandes ciclos, con lecturas en 17 idiomas.\n• Sueños: las 156 entradas del diccionario son gratis, con búsqueda por palabra, filtros y la fortuna del sueño de hoy.\n• Ruleta de bonificación: mira un anuncio y gira hasta 3 veces al día la ruleta dorada de 8 casillas en tu perfil y gana de 10P a 50P.\n• Puntos: reúnelos con el registro diario (20P al día), anuncios, la ruleta y recomendaciones, o recarga con las compras integradas de Google Play.',
    'adSponsor.guideBody':
      'Espacio publicitario promocional.\n\nLos patrocinadores pueden registrar un anuncio por un periodo determinado (p. ej. 7 días, 1 mes).\n\nAhora es gratuito hasta nuevo aviso.\n\nNo se aceptan anuncios de juego ilegal, finanzas, contenido adulto, fraude u odio, y se eliminarán si se detectan.',
  },
  fr: {
    'updatePopup.title': '🎉 Grande mise à jour v3.5 — Saju précis · Rêves · Roue dorée · Points',
    'updatePopup.feature4':
      "④ L'abonnement premium et la recharge de points sont disponibles via les achats intégrés de Google Play !",
    'updatePopup.pointsNotice':
      "Note sur les paiements : l'abonnement premium et la recharge de points passent par les achats intégrés de Google Play. Les points s'obtiennent aussi gratuitement avec le pointage, la roue, les publicités et les parrainages.",
    'usageGuide.v35Body':
      "• Saju : un moteur précis intégrant Ipchun, les 24 termes solaires, la conversion lunaire/solaire, les Dix Dieux et les grands cycles, avec des lectures en 17 langues.\n• Rêves : les 156 entrées du dictionnaire sont gratuites — recherche par mot-clé, filtres et fortune du rêve du jour.\n• Roue bonus : regardez une publicité puis tournez jusqu’à 3 fois par jour la roue dorée à 8 cases de votre profil pour gagner de 10P à 50P.\n• Points : gagnez-en avec le pointage quotidien (20P par jour), les publicités, la roue et les parrainages, ou rechargez via les achats intégrés de Google Play.",
    'adSponsor.guideBody':
      "Espace publicitaire promotionnel.\n\nLes partenaires peuvent enregistrer une annonce pour une période donnée (ex. 7 jours, 1 mois).\n\nC'est gratuit jusqu'à nouvel ordre.\n\nLes annonces de jeux d'argent illégaux, finance, contenu adulte, fraude ou haine sont interdites et seront supprimées.",
  },
  de: {
    'updatePopup.title': '🎉 Großes Update v3.5 — Präzises Saju · Träume · Goldrad · Punkte',
    'updatePopup.feature4':
      '④ Premium-Abo und Punkte-Aufladung sind über Google Play In-App-Käufe verfügbar!',
    'updatePopup.pointsNotice':
      'Hinweis zur Zahlung: Premium-Abo und Punkte-Aufladung laufen über Google Play In-App-Käufe. Punkte gibt es zusätzlich kostenlos über Check-in, Roulette, Werbung und Empfehlungen.',
    'usageGuide.v35Body':
      '• Saju: eine präzise Engine mit Ipchun, den 24 Sonnenterminen, Mond-/Sonnenkalender, Zehn Göttern und großen Glückszyklen, gelesen in 17 Sprachen.\n• Träume: alle 156 Traumdeutungen sind kostenlos — Stichwortsuche, Themenfilter und das heutige Traumglück.\n• Bonus-Rad: sieh dir eine Werbung an und drehe das goldene 8-Feld-Rad im Profil bis zu 3-mal täglich für 10P–50P.\n• Punkte: sammle sie mit dem täglichen Check-in (20P pro Tag), Werbung, Rad und Empfehlungen oder lade sie über Google Play In-App-Käufe auf.',
    'adSponsor.guideBody':
      'Dies ist ein Werbeplatz für Promotion.\n\nPartner können eine Anzeige für einen bestimmten Zeitraum (z. B. 7 Tage, 1 Monat) registrieren.\n\nDerzeit kostenlos bis auf Weiteres.\n\nAnzeigen für illegales Glücksspiel, Finanzen, Erwachseneninhalte, Betrug oder Hass sind untersagt und werden entfernt.',
  },
  pt: {
    'updatePopup.title': '🎉 Grande atualização v3.5 — Saju preciso · Sonhos · Roleta dourada · Pontos',
    'updatePopup.feature4':
      '④ A assinatura premium e a recarga de pontos estão disponíveis com as compras no app do Google Play!',
    'updatePopup.pointsNotice':
      'Aviso de pagamento: a assinatura premium e a recarga de pontos usam as compras no app do Google Play. Os pontos também acumulam grátis com o check-in, a roleta, anúncios e indicações.',
    'usageGuide.v35Body':
      '• Saju: um motor preciso que reflete Ipchun, os 24 termos solares, a conversão lunar/solar, os Dez Deuses e os grandes ciclos, com leituras em 17 idiomas.\n• Sonhos: as 156 entradas do dicionário são grátis — busca por palavra, filtros e a fortuna do sonho de hoje.\n• Roleta bônus: assista a um anúncio e gire até 3 vezes por dia a roleta dourada de 8 casas no perfil para ganhar de 10P a 50P.\n• Pontos: junte com o check-in diário (20P por dia), anúncios, a roleta e indicações, ou recarregue com as compras no app do Google Play.',
    'adSponsor.guideBody':
      'Espaço publicitário promocional.\n\nParceiros podem registrar um anúncio por um período (ex.: 7 dias, 1 mês).\n\nNo momento é gratuito até novo aviso.\n\nAnúncios de jogos ilegais, finanças, conteúdo adulto, fraude ou ódio são proibidos e serão removidos.',
  },
  hi: {
    'updatePopup.title': '🎉 v3.5 बड़ा अपडेट — सटीक साजू · सपने · गोल्डन रूलेट · पॉइंट',
    'updatePopup.feature4':
      '④ Google Play इन-ऐप बिलिंग से प्रीमियम सदस्यता और पॉइंट रिचार्ज उपलब्ध है!',
    'updatePopup.pointsNotice':
      'भुगतान सूचना: प्रीमियम सदस्यता और पॉइंट रिचार्ज Google Play इन-ऐप बिलिंग से होते हैं। पॉइंट चेक-इन, रूलेट, विज्ञापन और रेफ़रल से मुफ़्त भी मिलते हैं।',
    'usageGuide.v35Body':
      '• साजू: इपचुन, 24 सौर अवधियों, चंद्र/सौर रूपांतरण, दस देवताओं और प्रमुख चक्रों को दर्शाने वाला सटीक इंजन, 17 भाषाओं में व्याख्या।\n• सपने: सभी 156 सपनों का अर्थ मुफ़्त — कीवर्ड खोज, थीम फ़िल्टर और आज का सपना भाग्य।\n• बोनस रूलेट: विज्ञापन देखकर प्रोफ़ाइल पर रोज़ 3 बार तक 8 खाने का गोल्डन रूलेट घुमाकर 10P–50P पाएँ।\n• पॉइंट: दैनिक चेक-इन (रोज़ 20P), विज्ञापन, रूलेट और मित्रों को आमंत्रित करके जमा करें, या Google Play इन-ऐप बिलिंग से रिचार्ज करें।',
    'adSponsor.guideBody':
      'यह प्रचार विज्ञापन स्थान है।\n\nस्पॉन्सर एक निश्चित अवधि (जैसे 7 दिन, 1 महीना) के लिए विज्ञापन दर्ज कर सकते हैं।\n\nअभी अगली सूचना तक मुफ़्त है।\n\nअवैध जुआ, वित्त, वयस्क सामग्री, धोखाधड़ी या घृणा से जुड़े विज्ञापन मान्य नहीं और हटा दिए जाएँगे।',
  },
  vi: {
    'updatePopup.title': '🎉 Cập nhật lớn v3.5 — Saju chính xác · Giấc mơ · Vòng quay vàng · Điểm',
    'updatePopup.feature4':
      '④ Gói premium và nạp điểm đã dùng được với mua hàng trong ứng dụng của Google Play!',
    'updatePopup.pointsNotice':
      'Lưu ý thanh toán: gói premium và nạp điểm dùng mua hàng trong ứng dụng của Google Play. Điểm cũng được tích miễn phí qua điểm danh, vòng quay, quảng cáo và giới thiệu.',
    'usageGuide.v35Body':
      '• Saju: công cụ chính xác phản ánh Lập xuân, 24 tiết khí, chuyển đổi âm/dương lịch, Thập thần và đại vận, luận giải bằng 17 ngôn ngữ.\n• Giấc mơ: toàn bộ 156 mục giải mộng miễn phí — tìm theo từ khóa, lọc chủ đề và vận mộng hôm nay.\n• Vòng quay thưởng: sau khi xem quảng cáo, mỗi ngày quay tối đa 3 lần vòng quay vàng 8 ô trong hồ sơ để nhận 10P–50P.\n• Điểm: kiếm bằng điểm danh hằng ngày (20P mỗi ngày), quảng cáo, vòng quay và giới thiệu bạn bè, hoặc nạp bằng mua hàng trong ứng dụng Google Play.',
    'adSponsor.guideBody':
      'Đây là khu vực quảng cáo khuyến mại.\n\nNhà tài trợ có thể đăng ký quảng cáo trong một khoảng thời gian (ví dụ 7 ngày, 1 tháng).\n\nHiện đang miễn phí cho đến khi có thông báo.\n\nKhông nhận quảng cáo cờ bạc trái phép, tài chính, nội dung người lớn, lừa đảo hoặc thù địch; sẽ bị xóa nếu phát hiện.',
  },
  th: {
    'updatePopup.title': '🎉 อัปเดตใหญ่ v3.5 — ซาจูแม่นยำ · ความฝัน · วงล้อทอง · พอยต์',
    'updatePopup.feature4':
      '④ ใช้สมาชิกพรีเมียมและเติมพอยต์ได้ด้วยการซื้อในแอปของ Google Play!',
    'updatePopup.pointsNotice':
      'หมายเหตุการชำระเงิน: สมาชิกพรีเมียมและการเติมพอยต์ใช้การซื้อในแอปของ Google Play และยังสะสมพอยต์ฟรีจากการเช็คอิน วงล้อ โฆษณา และการแนะนำ',
    'usageGuide.v35Body':
      '• ซาจู: เอนจินแม่นยำที่สะท้อนหลี่ชุน 24 ปักษ์ ปฏิทินจันทรคติ/สุริยคติ สิบเทพ และมหาวัฏจักร พร้อมคำอ่าน 17 ภาษา\n• ความฝัน: พจนานุกรมความฝัน 156 เรื่องฟรีทั้งหมด — ค้นหาคำ กรองหัวข้อ และดวงความฝันวันนี้\n• วงล้อโบนัส: ดูโฆษณาแล้วหมุนวงล้อทอง 8 ช่องในโปรไฟล์ได้วันละ 3 ครั้ง รับ 10P–50P\n• พอยต์: เก็บจากการเช็กชื่อรายวัน (วันละ 20P) โฆษณา วงล้อ และการแนะนำเพื่อน หรือเติมด้วยการซื้อในแอป Google Play',
    'adSponsor.guideBody':
      'นี่คือพื้นที่โฆษณาโปรโมชัน\n\nผู้สนับสนุนลงโฆษณาได้ตามระยะเวลาที่กำหนด (เช่น 7 วัน 1 เดือน)\n\nปัจจุบันให้ใช้ฟรีจนกว่าจะมีประกาศ\n\nไม่รับโฆษณาการพนันผิดกฎหมาย การเงิน เนื้อหาผู้ใหญ่ หลอกลวง หรือสร้างความเกลียดชัง และจะลบหากพบ',
  },
  id: {
    'updatePopup.title': '🎉 Pembaruan besar v3.5 — Saju presisi · Mimpi · Roda emas · Poin',
    'updatePopup.feature4':
      '④ Langganan premium dan isi ulang poin tersedia lewat pembelian dalam aplikasi Google Play!',
    'updatePopup.pointsNotice':
      'Catatan pembayaran: langganan premium dan isi ulang poin memakai pembelian dalam aplikasi Google Play. Poin juga terkumpul gratis lewat check-in, roda, iklan, dan referensi.',
    'usageGuide.v35Body':
      '• Saju: mesin presisi yang mencerminkan Ipchun, 24 istilah matahari, konversi lunar/solar, Sepuluh Dewa, dan siklus besar, dengan bacaan dalam 17 bahasa.\n• Mimpi: seluruh 156 entri kamus mimpi gratis — pencarian kata kunci, filter tema, dan keberuntungan mimpi hari ini.\n• Roda bonus: tonton iklan lalu putar roda emas 8 kolom di profil hingga 3 kali sehari untuk mendapat 10P–50P.\n• Poin: kumpulkan lewat absensi harian (20P sehari), iklan, roda, dan referensi teman, atau isi ulang lewat pembelian dalam aplikasi Google Play.',
    'adSponsor.guideBody':
      'Ini ruang iklan promosi.\n\nMitra dapat mendaftarkan iklan untuk jangka waktu tertentu (mis. 7 hari, 1 bulan).\n\nSaat ini gratis sampai ada pemberitahuan.\n\nIklan judi ilegal, keuangan, konten dewasa, penipuan, atau kebencian tidak diperbolehkan dan akan dihapus.',
  },
  ...PI_TEXT_OVERRIDES_NEW,
}

/** Play 스토어 빌드의 후원 화면은 결제가 없으므로 '문의' 화면으로 부른다. */
const SUPPORT_TITLES: Record<Language, Pack> = {
  ko: { 'support.title': '문의', 'support.thankYou': '문의는 이메일로 보내 주세요' },
  en: { 'support.title': 'Contact', 'support.thankYou': 'Please contact us by email' },
  ja: { 'support.title': 'お問い合わせ', 'support.thankYou': 'お問い合わせはメールでお願いします' },
  zh: { 'support.title': '联系我们', 'support.thankYou': '请通过邮件联系我们' },
  es: { 'support.title': 'Contacto', 'support.thankYou': 'Escríbenos por correo' },
  fr: { 'support.title': 'Contact', 'support.thankYou': 'Écrivez-nous par e-mail' },
  de: { 'support.title': 'Kontakt', 'support.thankYou': 'Kontakt bitte per E-Mail' },
  pt: { 'support.title': 'Contato', 'support.thankYou': 'Fale conosco por e-mail' },
  hi: { 'support.title': 'संपर्क', 'support.thankYou': 'कृपया ईमेल से संपर्क करें' },
  vi: { 'support.title': 'Liên hệ', 'support.thankYou': 'Vui lòng liên hệ qua email' },
  th: { 'support.title': 'ติดต่อ', 'support.thankYou': 'กรุณาติดต่อทางอีเมล' },
  id: { 'support.title': 'Kontak', 'support.thankYou': 'Hubungi kami lewat email' },
  ...SUPPORT_TITLES_NEW,
}

/** 포인트(소모품) 결제는 구독 안내 대신 한 번 결제 문구를 쓴다. */
const ONE_TIME_BODY: Record<Language, Pack> = {
  ko: { 'playstore.billingBodyOneTime': '결제는 Google Play 인앱 결제로 진행됩니다. 결제가 확인되면 포인트가 바로 지급됩니다.' },
  en: { 'playstore.billingBodyOneTime': 'Payment is handled by Google Play in-app billing. Points are added as soon as the purchase is verified.' },
  ja: { 'playstore.billingBodyOneTime': 'お支払いは Google Play のアプリ内課金で行われます。確認が取れるとすぐにポイントが付与されます。' },
  zh: { 'playstore.billingBodyOneTime': '付款通过 Google Play 应用内购买完成，确认后积分会立即到账。' },
  es: { 'playstore.billingBodyOneTime': 'El pago se realiza mediante las compras integradas de Google Play. Los puntos se añaden en cuanto se verifica la compra.' },
  fr: { 'playstore.billingBodyOneTime': "Le paiement passe par les achats intégrés de Google Play. Les points sont ajoutés dès que l'achat est vérifié." },
  de: { 'playstore.billingBodyOneTime': 'Die Zahlung läuft über Google Play In-App-Käufe. Punkte werden gutgeschrieben, sobald der Kauf bestätigt ist.' },
  pt: { 'playstore.billingBodyOneTime': 'O pagamento é feito pelas compras no app do Google Play. Os pontos são adicionados assim que a compra é verificada.' },
  hi: { 'playstore.billingBodyOneTime': 'भुगतान Google Play इन-ऐप बिलिंग से होता है। खरीद सत्यापित होते ही पॉइंट जुड़ जाते हैं।' },
  vi: { 'playstore.billingBodyOneTime': 'Thanh toán qua mua hàng trong ứng dụng của Google Play. Điểm được cộng ngay khi giao dịch được xác minh.' },
  th: { 'playstore.billingBodyOneTime': 'ชำระเงินผ่านการซื้อในแอปของ Google Play พอยต์จะถูกเพิ่มเมื่อตรวจสอบการซื้อแล้ว' },
  id: { 'playstore.billingBodyOneTime': 'Pembayaran melalui pembelian dalam aplikasi Google Play. Poin ditambahkan setelah pembelian terverifikasi.' },
  ...ONE_TIME_BODY_NEW,
}

export function getPlaystorePiTextOverrides(language: Language): Pack {
  if (!IS_PLAYSTORE) return {}
  return {
    ...(PI_TEXT_OVERRIDES[language] ?? PI_TEXT_OVERRIDES.en),
    ...(SUPPORT_TITLES[language] ?? SUPPORT_TITLES.en),
    ...(ONE_TIME_BODY[language] ?? ONE_TIME_BODY.en),
  }
}
