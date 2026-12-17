import type { Language } from '../i18n'
import { NEW_LANG_EMPTY_MAP } from './lazy-new-lang'

/**
 * v3.5 개편 문구 (12개국어).
 * - 카테고리 카드용 MBTI 한 줄 소개
 * - 이용방법 모달 상단의 v3.5 새 기능 안내
 */

const ko: Record<string, string> = {
  'category.desc.mbti': '성격 유형 분석',
  'usageGuide.v35Title': 'v3.5 새 기능 이용 방법',
  'usageGuide.v35Body':
    '• 동양사주: 입춘·24절기·음양력·십성·대운까지 반영한 정밀 만세력으로 사주 원국을 풀어 12개국어로 해석합니다.\n• 꿈해몽: 156편 해몽 사전을 전면 무료로! 키워드 검색과 주제 필터, 오늘의 꿈 운세를 이용해 보세요.\n• 보너스 룰렛: 프로필의 8칸 황금 룰렛을 하루 3회까지 돌려 10P~50P를 받을 수 있습니다.\n• Pi 결제: 후원·프리미엄 구독·포인트 충전 모두 Pi Browser에서 Pi 코인으로 결제할 수 있습니다.',
}

const en: Record<string, string> = {
  'category.desc.mbti': 'Personality type analysis',
  'usageGuide.v35Title': 'How to use the new v3.5 features',
  'usageGuide.v35Body':
    '• Saju: a precision engine that reflects Ipchun, the 24 solar terms, lunar/solar conversion, Ten Gods and major luck cycles, with readings in 12 languages.\n• Dreams: all 156 dream entries are free — keyword search, theme filters and today’s dream fortune.\n• Bonus roulette: spin the golden 8-slot wheel on your profile up to 3 times a day for 10P–50P.\n• Pi payments: tips, premium subscription and point top-ups can all be paid with Pi coins in the Pi Browser.',
}

const ja: Record<string, string> = {
  'category.desc.mbti': '性格タイプ分析',
  'usageGuide.v35Title': 'v3.5 新機能の使い方',
  'usageGuide.v35Body':
    '• 四柱推命：立春・二十四節気・陰陽暦・十神・大運まで反映した精密エンジンで、命式を12言語で鑑定します。\n• 夢占い：156編の夢占いをすべて無料で。キーワード検索・テーマ絞り込み・今日の夢占いをご利用ください。\n• ボーナスルーレット：プロフィールの8マス黄金ルーレットを1日3回まで回して10P〜50Pを獲得できます。\n• Pi決済：投げ銭・プレミアム購読・ポイントチャージのすべてをPi BrowserでPiコインにより決済できます。',
}

const zh: Record<string, string> = {
  'category.desc.mbti': '性格类型分析',
  'usageGuide.v35Title': 'v3.5 新功能使用指南',
  'usageGuide.v35Body':
    '• 八字：精确引擎完整反映立春、二十四节气、阴阳历、十神与大运，以12种语言解读您的命盘。\n• 解梦：156 篇解梦词典全部免费，可使用关键词搜索、主题筛选与今日梦境运势。\n• 奖励轮盘：每天可在个人资料转动最多 3 次 8 格黄金轮盘，获得 10P–50P。\n• Pi 支付：打赏、会员订阅与积分充值均可在 Pi Browser 中使用 Pi 币支付。',
}

const es: Record<string, string> = {
  'category.desc.mbti': 'Análisis de tipo de personalidad',
  'usageGuide.v35Title': 'Cómo usar las novedades de la v3.5',
  'usageGuide.v35Body':
    '• Saju: un motor de precisión que refleja Ipchun, los 24 términos solares, el calendario lunar/solar, los Diez Dioses y los grandes ciclos, con lecturas en 12 idiomas.\n• Sueños: las 156 entradas son gratis — búsqueda por palabra clave, filtros por tema y la fortuna onírica del día.\n• Ruleta de bonificación: gira la ruleta dorada de 8 casillas hasta 3 veces al día y gana de 10P a 50P.\n• Pagos con Pi: propinas, suscripción premium y recarga de puntos se pueden pagar con monedas Pi en Pi Browser.',
}

const fr: Record<string, string> = {
  'category.desc.mbti': 'Analyse du type de personnalité',
  'usageGuide.v35Title': 'Comment utiliser les nouveautés de la v3.5',
  'usageGuide.v35Body':
    '• Saju : un moteur de précision intégrant Ipchun, les 24 périodes solaires, les calendriers lunaire/solaire, les Dix Dieux et les grands cycles, avec des lectures en 12 langues.\n• Rêves : les 156 entrées sont gratuites — recherche par mot-clé, filtres par thème et fortune onirique du jour.\n• Roue de bonus : tournez la roue dorée à 8 cases jusqu’à 3 fois par jour pour gagner de 10P à 50P.\n• Paiements en Pi : pourboires, abonnement premium et recharge de points réglables en Pi dans Pi Browser.',
}

const de: Record<string, string> = {
  'category.desc.mbti': 'Persönlichkeitstyp-Analyse',
  'usageGuide.v35Title': 'So nutzt du die neuen v3.5-Funktionen',
  'usageGuide.v35Body':
    '• Saju: eine Präzisions-Engine mit Ipchun, den 24 Sonnenperioden, Mond-/Sonnenkalender, Zehn Göttern und Glückszyklen, mit Deutungen in 12 Sprachen.\n• Träume: alle 156 Einträge sind kostenlos — Stichwortsuche, Themenfilter und das heutige Traumglück.\n• Bonus-Roulette: dreh das goldene 8-Feld-Rad bis zu 3-mal täglich und erhalte 10P–50P.\n• Pi-Zahlungen: Trinkgeld, Premium-Abo und Punktaufladung lassen sich im Pi Browser mit Pi-Münzen bezahlen.',
}

const pt: Record<string, string> = {
  'category.desc.mbti': 'Análise de tipo de personalidade',
  'usageGuide.v35Title': 'Como usar as novidades da v3.5',
  'usageGuide.v35Body':
    '• Saju: um motor de precisão que reflete Ipchun, os 24 termos solares, o calendário lunar/solar, os Dez Deuses e os grandes ciclos, com leituras em 12 idiomas.\n• Sonhos: os 156 verbetes são grátis — busca por palavra-chave, filtros por tema e a sorte onírica do dia.\n• Roleta de bônus: gire a roleta dourada de 8 casas até 3 vezes por dia e ganhe de 10P a 50P.\n• Pagamentos com Pi: gorjetas, assinatura premium e recarga de pontos podem ser pagas com moedas Pi no Pi Browser.',
}

const hi: Record<string, string> = {
  'category.desc.mbti': 'व्यक्तित्व प्रकार विश्लेषण',
  'usageGuide.v35Title': 'v3.5 की नई सुविधाएँ कैसे उपयोग करें',
  'usageGuide.v35Body':
    '• साजू: इपचुन, 24 सौर अवधियाँ, चंद्र/सौर कैलेंडर, दस देव और दीर्घ चक्रों को शामिल करने वाला सटीक इंजन, 12 भाषाओं में व्याख्या के साथ।\n• स्वप्न: सभी 156 प्रविष्टियाँ मुफ़्त — कीवर्ड खोज, विषय फ़िल्टर और आज का स्वप्न-भाग्य।\n• बोनस रूलेट: प्रोफ़ाइल में 8 खानों वाला गोल्डन रूलेट दिन में 3 बार तक घुमाकर 10P–50P पाएँ।\n• Pi भुगतान: टिप, प्रीमियम सदस्यता और पॉइंट रिचार्ज सभी Pi Browser में Pi सिक्कों से भुगतान किए जा सकते हैं।',
}

const vi: Record<string, string> = {
  'category.desc.mbti': 'Phân tích kiểu tính cách',
  'usageGuide.v35Title': 'Cách dùng tính năng mới của v3.5',
  'usageGuide.v35Body':
    '• Saju: công cụ chính xác phản ánh Lập xuân, 24 tiết khí, âm–dương lịch, Thập thần và Đại vận, luận giải bằng 12 ngôn ngữ.\n• Giấc mơ: toàn bộ 156 mục đều miễn phí — tìm theo từ khóa, lọc theo chủ đề và vận mộng hôm nay.\n• Vòng quay thưởng: quay vòng quay vàng 8 ô tối đa 3 lần mỗi ngày để nhận 10P–50P.\n• Thanh toán Pi: ủng hộ, gói cao cấp và nạp điểm đều thanh toán bằng Pi trong Pi Browser.',
}

const th: Record<string, string> = {
  'category.desc.mbti': 'วิเคราะห์บุคลิกภาพ',
  'usageGuide.v35Title': 'วิธีใช้ฟีเจอร์ใหม่ v3.5',
  'usageGuide.v35Body':
    '• ซาจู: เครื่องคำนวณแม่นยำที่สะท้อนหลี่ชุน 24 ปักษ์ ปฏิทินจันทรคติ/สุริยคติ สิบเทพ และดวงใหญ่ พร้อมคำทำนาย 12 ภาษา\n• ความฝัน: ทั้ง 156 รายการฟรีทั้งหมด — ค้นหาคำสำคัญ กรองตามหัวข้อ และดวงความฝันประจำวัน\n• วงล้อโบนัส: หมุนวงล้อทอง 8 ช่องได้วันละ 3 ครั้ง รับ 10P–50P\n• ชำระเงิน Pi: สนับสนุน สมาชิกพรีเมียม และเติมพอยต์ ชำระด้วยเหรียญ Pi ใน Pi Browser ได้',
}

const id: Record<string, string> = {
  'category.desc.mbti': 'Analisis tipe kepribadian',
  'usageGuide.v35Title': 'Cara memakai fitur baru v3.5',
  'usageGuide.v35Body':
    '• Saju: mesin presisi yang mencerminkan Ipchun, 24 periode matahari, kalender lunar/solar, Sepuluh Dewa, dan siklus besar, dengan tafsir 12 bahasa.\n• Mimpi: seluruh 156 entri gratis — pencarian kata kunci, filter tema, dan keberuntungan mimpi hari ini.\n• Roda bonus: putar roda emas 8 slot hingga 3 kali sehari untuk 10P–50P.\n• Pembayaran Pi: dukungan, langganan premium, dan isi ulang poin dapat dibayar dengan koin Pi di Pi Browser.',
}

const V35: Record<Language, Record<string, string>> = {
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

export function getV35Messages(language: string): Record<string, string> {
  return V35[language as Language] ?? V35.en
}
