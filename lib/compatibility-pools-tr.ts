/** Turkish (tr) compatibility / love result narrative pools. */
type FiveElementKey = 'wood' | 'fire' | 'earth' | 'metal' | 'water'

export const compatibilityElementLabelsTr: Record<FiveElementKey, string> = {
  wood: 'Ahşap',
  fire: 'Ateş',
  earth: 'Toprak',
  metal: 'Metal',
  water: 'Su',
}

export const p1TraitTr: Record<FiveElementKey, string> = {
  wood: 'büyümeye dönük ve geleceğe bakan',
  fire: 'tutkulu ve enerjik',
  earth: 'istikrarlı ve ölçülü',
  metal: 'kararlı ve ilkeli',
  water: 'bilge ve uyumlu',
}

export const p2TraitTr: Record<FiveElementKey, string> = {
  wood: 'yaratıcı ve açık fikirli',
  fire: 'sosyal ve iyimser',
  earth: 'sorumluluk sahibi ve pratik',
  metal: 'ayrıntıcı ve yüksek standartlı',
  water: 'çok uyumlu ve sezgisel',
}

export const relationshipFlowTr: [string, string, string] = [
  '{n1} ve {n2} için bu bağ tesadüften çok anlam gibi çalışıyor. {e1} ve {e2} enerjisi sizi birbirine çekiyor ve güçlü bir bağ kuruyor. Merak ve keşif dönemindesiniz; zamanla anlayış ve güven derinleşebilir.',
  'İlişkiniz su gibi doğal akıyor. {e1} tonundaki {n1} ile {e2} tonundaki {n2} sakin bir uyumda buluşuyor. Duygusal denge sağlam ve birbirinize güven veriyorsunuz. Güven zamanla rutine dönüşebileceği için ara sıra birlikte yeni bir zorluk deneyin.',
  '{n1} ile {n2} arasında özel bir akım var. {e1} ile {e2} birleşimi büyümeyi besleyen bir güç taşıyor. Birlikte yaratıcı enerji artıyor ve kimsenin tek başına göze alamayacağı şeyleri başarabiliyorsunuz.',
]

export const personalityOtherTr: [string, string] = [
  '{n1} ({e1}) ve {n2} ({e2}) farklı çekiciliklere sahip. {n1}’in güçlü yönleri {n2}’nin kör noktalarını dengeleyebilir; {n2}’nin güçlü yönleri ise {n1}’e yeni bakış açıları açabilir. Farklılık çatışma olmak zorunda değil — büyümeyi hızlandırabilir.',
  'Birbirinizi harekete geçiriyorsunuz. {n1}’in {e1} yönü, {n2}’nin {e2} yönüyle buluşup kendine özgü bir kimya yaratıyor. Farklılıkları kabul edip saygı gösterdiğinizde ilişki en iyi hâline ulaşır.',
]

export const strengthsCautionsTr: { strengths: string; cautions: string }[] = [
  {
    strengths:
      'En büyük gücünüz karşılıklı tamamlayıcılık. {n1} öne çıktığında {n2} sağlam bir destek olabilir; {n2} zorlandığında {n1} yol bulmasına yardım edebilir. Sohbetleriniz birbirine uyar ve ortak mizah günü hafifletir.',
    cautions:
      'Sessiz iletişim kopukluğuna dikkat. Her şeyin kendiliğinden anlaşıldığını düşünürseniz yanlış anlamalar birikir. Yoğun günlerde bile günde kısa bir sohbet zamanı ayırın. {n1}, sabırsızlığa; {n2}, kararsızlığa dikkat.',
  },
  {
    strengths:
      'Aranızda derin bir bağ büyüyebilir. Zamanla anlayış derinleşir ve birbirinizi az sözle de hissedersiniz. Zor anlarda daha da yakınlaşıp dış baskıya dayanan bir ilişki kurabilirsiniz.',
    cautions:
      'Duygusal çatışma ilgi ister. Gurur güçlüyse barışmak zaman alabilir. Gerginlikten sonra mutlaka konuşarak kapatın — haklı çıkmak yerine ilişkiyi onarın.',
  },
  {
    strengths:
      'Ortak büyümeyi hızlandırabilirsiniz. Birlikte çoğu zaman tek başınıza olduğunuzdan iyisiniz: karşılıklı iyi dürtüler, hayallere güçlü destek ve ortak hobilerle artan yakınlık.',
    cautions:
      'Beklentileri yönetin. Partnerden mükemmellik istemek kolayca hayal kırıklığına yol açar. Herkesin sınırları var — kabul edin. Zaman ve alan ihtiyacına saygı gösterin.',
  },
]

export const futureAdviceTr: [string, string, string] = [
  'Önümüzdeki ay haftada bir telefonun olmadığı bir saat ayırıp açıkça konuşun. Önümüzdeki yıl birlikte yapacağınız küçük bir hedef koyun — ortak iş, bağı güçlendirir.',
  'Varsayımlara dikkat edin. Tahmin etmek yerine doğrudan sorun; bir soru, bir hafta düşünmekten daha hafiftir. Stres yaklaşırken bunu erken söyleyin.',
  'Kendi ritminizi koruyun. İlişki yarış değil; hızlı haftalar da sessiz haftalar da olur. Sessiz dönemlerde endişelenmeyin — duygular sadece daha güçlü olmak için dinleniyor.',
]
