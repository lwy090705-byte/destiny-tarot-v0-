/**
 * Turkish (tr) 운세 문장 풀 — dil paketiyle birlikte dinamik olarak yüklenir.
 */
import {
  fallbackTemplatesByLang,
  loveFortuneTemplates,
  wealthFortuneTemplates,
  careerFortuneTemplates,
  healthFortuneTemplates,
  opportunityFortuneTemplates,
  warningFortuneTemplates,
  relationshipFortuneTemplates,
  lifetimeDetailedTemplates,
  yearlyComprehensiveTemplates,
  yearlyDetailedTemplates,
  monthlyDetailedTemplates,
} from './fortune-templates'
import { monthlyFortunes } from './monthly-fortunes'
import {
  totalPools,
  wealthPools,
  luckPools,
  cautionPools,
  lovePools,
  careerPools,
  healthPools,
} from './tarot-message-pools'

const L = 'tr' as const

// 아래 네 풀은 언어 키가 좁게 추론되어 있어 색인 서명으로 캐스팅해 쓴다.
const lifetimePool = lifetimeDetailedTemplates as unknown as Record<string, string[]>
const yearlyCompPool = yearlyComprehensiveTemplates as unknown as Record<string, string[]>
const yearlyDetailPool = yearlyDetailedTemplates as unknown as Record<string, string[]>
const monthlyDetailPool = monthlyDetailedTemplates as unknown as Record<string, string[]>

fallbackTemplatesByLang[L] = {
  lifetime:
    'Hayatınız büyüme ile sürekli değişim arasında akıyor. Erken dönem sabır ve sağlam temel ister; ortada emeğin meyvesi toplanır; son dönemde bilgelik başkalarına yardıma dönüşür.',
  yearly:
    'Bu yıl yeni fırsat ve değişim getiriyor. İlk yarı planlama ve hazırlığa, ikinci yarı kurduğunuzun hasadına uygundur. Güveni koruyun ve devam edin.',
  monthly:
    'Bu ay yeni başlangıcın enerjisini taşıyor. Planları ilerletmek ve ilişkileri güçlendirmek için iyi bir zaman. Bugün önemli olana odaklanın.',
  general:
    'Şu anda önünüzde yeni olasılıklar açılıyor. Güvenle ilerleyin. Harcadığınız emek karşılığını verecek.',
}

loveFortuneTemplates[L] = [
  'Aşk şansı yükseliyor. Yeni karşılaşmalar ve net duygular mümkün.',
  'Mevcut bağı önemseyin. Küçük bir özen büyük sevgiye dönüşür.',
  'Bugün ifade önemli. Gerçek duyguyu sakince söyleyin.',
]
wealthFortuneTemplates[L] = [
  'Harcama planlı olduğunda para akışı netleşir. Harcamadan önce birikimi öne alın.',
  'Küçük ek gelir olabilir; koşulları onaylamadan önce kontrol edin.',
  'Küçük ve düzenli tasarruf ileride seçenekleri genişletir.',
]
careerFortuneTemplates[L] = [
  'Ölçütleri net ve takvimi düzenli işler size uygun.',
  'Veri ve önceki sonuç varsa teklif güçlenir.',
  'Karardan önce iş arkadaşını ve müşteriyi dinleyin; akış hafifler.',
]
healthFortuneTemplates[L] = [
  'Bugünün en iyi ilacı uyku. Yatış saatini düzeltin.',
  'Beden daha hassas. Hafif hareket ve ılık su iyi gelir.',
  'Fazla kahve ve alkolü azaltın; dinlenmeye yer açın.',
]
opportunityFortuneTemplates[L] = [
  'Yakın zamanda tanıştığınız biri üzerinden bir fırsat gelebilir.',
  'Bugünkü küçük bir adım daha büyük bir yolu açar.',
  'Teklifleri inceleyin; sakince bakınca net bir avantaj var.',
]
warningFortuneTemplates[L] = [
  'Duygu yüksekken karar vermeyin. Bir gün bekleyin.',
  'Belirsiz anlaşma sonra sorun olur; tüm koşulları yazın.',
  'Bu hafta fazla söz vermeyin.',
]
relationshipFortuneTemplates[L] = [
  'Dinlemek ve dürüst konuşmak ilişkiyi iyileştirir.',
  'Eski bir tanıdıktan iyi haber gelebilir; önce siz selam verin.',
  'Karşınızdakinin sınırına saygı gösterin, sizinki de korunur.',
]

lifetimePool[L] = [
  'Hayatınız öğrenme ve emekle büyüme hikâyesi. Erken dönemde denemelerle öğrenirsiniz; ortada bitirme alışkanlığı meyve verir; sonra başkalarına rehber olursunuz.',
  'Hayatınız duygu ile mantık arasında denge arayışı. Erken dönemde çok deneyim; ortada net ölçütle seçim; sonra sükûnet.',
]
yearlyCompPool[L] = [
  'Bu yıl düzenleme ve hazırlık yılı. Önce takvimi ve harcamayı temizleyin, sonra daha büyük adımı planlayın.',
  'Bu yıl iş ve ilişkide net fırsatlar getiriyor. Harekete geçmeden koşulları kontrol ederseniz sonuç sağlam olur.',
]
yearlyDetailPool[L] = [
  'Yılın ilk yarısı hazırlık, ikinci yarısı sonuç içindir. Ritmi koruyun ve acele etmeyin.',
]
monthlyDetailPool[L] = [
  'Bu ay düzenlemeye ağırlık veriyor. Bir net karar, çok plandan daha değerlidir.',
  'Bu ay uygulamaya uygundur. Tek bir hedefi bitirin, sonucu görürsünüz.',
]

for (let month = 1; month <= 12; month++) {
  const entry = monthlyFortunes[month]
  if (!entry) continue
  entry[L] =
    month <= 3
      ? 'Bu ay yeni başlangıç ayı: net hedef koyun ve harcamayı düzenleyin. Bugünkü küçük alışkanlık yılın akışını şekillendirir.'
      : month <= 6
        ? 'Hazırlık ve öğrenme dönemi. Sabır ve ilişkileri düzeltmek sonraki fırsatı açar.'
        : month <= 9
          ? 'Bu ay uygulama ve sonuç almaya uygun. Tek bir işi bitirin, güven artar.'
          : 'Kapanış ve teşekkür dönemi. Kalanı düzenleyin ve gelecek yıla hazırlanın.'
}

totalPools[L] = [
  'Sezginiz bugünlerde nadiren bu kadar keskin. Önemli kararda önce iç sesinizi dinleyin—cevap sizde.',
  'Yeni fırsatın kapısı açık. Adım atmaktan korkmayın; o değişimin içinde uzun süredir aradığınız şey saklı.',
  'Yaşadığınız zorluk geçici. Biraz daha dayanırsanız daha güçlü çıkarsınız.',
]
wealthPools[L] = [
  'Para planın netliğine göre akar. Genişlemeden önce harcamayı gözden geçirin ve pay ayırın.',
  'Bilgi ve fark ettiğiniz ayrıntılar üzerinden kazanç fırsatı var.',
]
luckPools[L] = [
  'Şans yavaşça iyileşiyor. Ritminizi koruyun, sizden ayrılmaz.',
  'Geçmişte yaptığınız küçük iyilik bugün fırsat olarak dönüyor.',
]
cautionPools[L] = [
  'Duygu patlamasıyla söylenen söze dikkat. Göndermeden önce on dakika bekleyin.',
  'Belirsiz anlaşma sorun olur. Tüm koşulları yazın.',
]
lovePools[L] = [
  'Açık konuşma duyguyu büyütür. Hissettiğinizi sakince söyleyin.',
  'Birlikte geçen küçük anlara değer verin; bağ orada güçlenir.',
]
careerPools[L] = [
  'Yetenek gösterme fırsatı geliyor. Yaptığınızı sayıyla yazın.',
  'Ölçütleri net işler uygundur. Belirsiz anlaşmadan kaçının.',
]
healthPools[L] = [
  'Bugün uyku ve su iyi gelir. Gece ekranını azaltın.',
  'Beden hassas; hafif hareket ve erken dinlenme gerekir.',
]
