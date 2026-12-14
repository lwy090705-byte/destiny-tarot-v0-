/**
 * Filipino (tl) 운세 문장 풀 — 언어팩과 함께 동적 import 된다(첫 화면 번들 증가 없음).
 * 로드되는 순간 스스로 풀에 연결된다(기존 fortune-pools-wire-<lang>과 같은 방식).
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

const L = 'tl' as const

// 아래 네 풀은 언어 키가 좁게 추론되어 있어 색인 서명으로 캐스팅해 쓴다.
const lifetimePool = lifetimeDetailedTemplates as unknown as Record<string, string[]>
const yearlyCompPool = yearlyComprehensiveTemplates as unknown as Record<string, string[]>
const yearlyDetailPool = yearlyDetailedTemplates as unknown as Record<string, string[]>
const monthlyDetailPool = monthlyDetailedTemplates as unknown as Record<string, string[]>

fallbackTemplatesByLang[L] = {
  lifetime:
    'Ang buhay mo ay dumadaloy sa pagitan ng paglago at tuluy-tuloy na pagbabago. Sa unang bahagi kailangan ang pasensya at matibay na pundasyon; sa gitna, anihin ang bunga ng pagsisikap; sa huli, ginagamit ang karunungan upang tumulong sa iba.',
  yearly:
    'May dalang bagong pagkakataon at pagbabago ang taong ito. Sa unang kalahati, magplano at maghanda; sa ikalawang kalahati, anihin ang itinayo. Panatilihin ang kumpiyansa at magpatuloy.',
  monthly:
    'Dala ng buwang ito ang enerhiya ng bagong simula. Mabuting panahon upang itulak ang mga plano at patibayin ang ugnayan. Manatili sa kung ano ang mahalaga ngayon.',
  general:
    'May bumubukas na bagong posibilidad sa iyo ngayon. Maglakad nang may tiwala. Magbubunga ang pagsisikap mo.',
}

loveFortuneTemplates[L] = [
  'Pataas ang swerte sa pag-ibig. Maaaring may bagong pagkikita at malinaw na damdamin.',
  'Pahalagahan ang kasalukuyang ugnayan. Ang maliit na pag-aalaga ay nagiging malaking pagmamahal.',
  'Mahalaga ngayon ang pagpapahayag. Sabihin ang tunay na damdamin nang mahinahon.',
]
wealthFortuneTemplates[L] = [
  'Malinaw ang takbo ng yaman kapag may plano ang gastos. Unahin ang pagtabi bago gumastos.',
  'Maaaring may karagdagang kita, ngunit suriin ang tuntunin bago sumang-ayon.',
  'Ang maliit at paulit-ulit na pagtitipid ang nagpapalawak ng pagpipilian mamaya.',
]
careerFortuneTemplates[L] = [
  'Bagay ang trabahong may malinaw na pamantayan at maayos na iskedyul.',
  'Lumalakas ang panukala kapag may datos at naunang resulta.',
  'Makinig muna sa kasamahan at kliyente bago magdesisyon; gagaan ang takbo.',
]
healthFortuneTemplates[L] = [
  'Ang tulog ang pinakamahalagang gamot ngayon. Ayusin ang oras ng pagtulog.',
  'Mas sensitibo ang katawan. Magaan na galaw at maligamgam na tubig ang makakatulong.',
  'Bawasan ang sobrang kape at alak; ialay ang oras ng pahinga.',
]
opportunityFortuneTemplates[L] = [
  'May darating na pagkakataon sa pamamagitan ng taong nakilala mo kamakailan.',
  'Ang isang maliit na hakbang ngayon ang magbubukas ng mas malaking daan.',
  'Suriin ang mga alok; may isang malinaw na bentahe kung titingnan nang mahinahon.',
]
warningFortuneTemplates[L] = [
  'Iwasang magdesisyon habang mataas ang damdamin. Maghintay ng isang araw.',
  'Ang malabong kasunduan ay nagiging alitan mamaya; isulat ang tuntunin.',
  'Huwag ipangako ang labis sa loob ng linggong ito.',
]
relationshipFortuneTemplates[L] = [
  'Gumaganda ang ugnayan sa pakikinig at tapat na usapan.',
  'Maaaring may magandang balita mula sa lumang kakilala; mag-greet ka muna.',
  'Igalang ang hangganan ng iba at igagalang din ang iyo.',
]

lifetimePool[L] = [
  'Ang buhay mo ay paglago sa pamamagitan ng pag-aaral at pagsisikap. Sa unang bahagi, natututo ka sa pagsubok; sa gitna, nagbubunga ang ugali ng pagtatapos; sa huli, nagiging gabay ka ng iba.',
  'Ang buhay mo ay paghahanap ng balanse sa pagitan ng damdamin at katwiran. Sa unang bahagi, maraming karanasan; sa gitna, nagsisimulang pumili nang may malinaw na pamantayan; sa huli, nagiging payapa.',
]
yearlyCompPool[L] = [
  'Ang taong ito ay taon ng pag-aayos at paghahanda. Unahin ang paglilinis ng iskedyul at gastos, at pagkatapos ay magplano ng mas malaking hakbang.',
  'Ang taong ito ay nagdadala ng malinaw na pagkakataon sa trabaho at ugnayan. Kung susuriin mo ang tuntunin bago kumilos, magiging matibay ang resulta.',
]
yearlyDetailPool[L] = [
  'Ang unang kalahati ng taon ay para sa paghahanda, at ang ikalawang kalahati ay para sa pagkuha ng resulta. Panatilihin ang ritmo at huwag magmadali.',
]
monthlyDetailPool[L] = [
  'Ang buwang ito ay nagbibigay-diin sa paglilinis at pag-aayos. Ang isang malinaw na desisyon ay mas mahalaga kaysa sa maraming plano.',
  'Ang buwang ito ay pabor sa pagsasagawa. Isang layunin lang ang tapusin at makikita mo ang resulta.',
]

for (let month = 1; month <= 12; month++) {
  const entry = monthlyFortunes[month]
  if (!entry) continue
  entry[L] =
    month <= 3
      ? 'Bagong simula ang buwang ito: magtakda ng malinaw na layunin at ayusin ang gastos. Ang maliit na ugali ngayon ang humuhubog sa takbo ng buong taon.'
      : month <= 6
        ? 'Panahon ito ng paghahanda at pag-aaral. Ang pasensya at pag-aayos ng ugnayan ang nagbubukas ng susunod na pagkakataon.'
        : month <= 9
          ? 'Pabor ang buwang ito sa pagsasagawa at pagkuha ng resulta. Isang bagay lang ang tapusin at lalakas ang kumpiyansa.'
          : 'Panahon ito ng pagtatapos at pasasalamat. Ayusin ang natitira at maghanda para sa susunod na taon.'
}

totalPools[L] = [
  'Bihira ang panahong kasingtalas ng intuwisyon mo ngayon. Sa mahalagang desisyon, makinig sa loob bago ang labas—nasa iyo na ang sagot.',
  'Bukas ang pinto ng bagong pagkakataon. Huwag matakot humakbang; may nakatago sa pagbabagong iyon na matagal mo nang hinahanap.',
  'Pansamantala ang hirap na dinadanas mo. Kapag tumagal ka pa nang kaunti, mas malakas ang lalabas sa iyo.',
]
wealthPools[L] = [
  'Ang yaman ay umaagos ayon sa linaw ng plano. Suriin ang gastos at magtabi bago magpalawak.',
  'May pagkakataong kumita sa pamamagitan ng kaalaman at detalyeng dating napapansin mo lang.',
]
luckPools[L] = [
  'Unti-unting gumaganda ang swerte. Panatilihin ang iyong ritmo at hindi ito lilisan.',
  'Ang maliit na kabaitan na ginawa mo noon ay bumabalik ngayon sa anyo ng pagkakataon.',
]
cautionPools[L] = [
  'Mag-ingat sa salitang sinabi sa bugso ng damdamin. Maghintay ng sampung minuto bago ipadala.',
  'Ang kasunduang hindi malinaw ay nagiging problema. Isulat ang lahat ng tuntunin.',
]
lovePools[L] = [
  'Umuusbong ang damdamin kung may tapat na usapan. Sabihin ang nararamdaman nang mahinahon.',
  'Pahalagahan ang maliit na pagkakataon na magkasama; doon tumitibay ang ugnayan.',
]
careerPools[L] = [
  'Dumarating ang pagkakataong magpakita ng kakayahan. Isulat sa numero ang nagawa mo.',
  'Bagay ang trabahong may malinaw na pamantayan. Iwasan ang malabong kasunduan.',
]
healthPools[L] = [
  'Ang tulog at tubig ang magpapabuti ngayon. Bawasan ang gabi-gabing screen.',
  'Mas sensitibo ang katawan; magaan na galaw at maagang pahinga ang kailangan.',
]
