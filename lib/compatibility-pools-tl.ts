/** Filipino (tl) compatibility / love result narrative pools. */
type FiveElementKey = 'wood' | 'fire' | 'earth' | 'metal' | 'water'

export const compatibilityElementLabelsTl: Record<FiveElementKey, string> = {
  wood: 'Kahoy',
  fire: 'Apoy',
  earth: 'Lupa',
  metal: 'Metal',
  water: 'Tubig',
}

export const p1TraitTl: Record<FiveElementKey, string> = {
  wood: 'palago at nakatutok sa hinaharap',
  fire: 'madamdamin at puno ng enerhiya',
  earth: 'matatag at maingat',
  metal: 'matigas ang pasya at may prinsipyo',
  water: 'matalino at umaangkop',
}

export const p2TraitTl: Record<FiveElementKey, string> = {
  wood: 'malikhain at bukas ang isip',
  fire: 'palakaibigan at positibo',
  earth: 'may pananagutan at praktikal',
  metal: 'detalyado at mataas ang pamantayan',
  water: 'madaling umangkop at mapanimdim',
}

export const relationshipFlowTl: [string, string, string] = [
  'Para kina {n1} at {n2}, ang ugnayang ito ay parang hindi pagkakataon kundi kahulugan. Hinihila kayo ng enerhiya ng {e1} at {e2} at bumubuo ng matibay na bigkis. Nasa yugto kayo ng pag-usisa at pagtuklas; sa paglipas ng panahon, lalalim ang pag-unawa at tiwala.',
  'Natural na dumadaloy ang relasyon ninyo, tulad ng tubig. Nagtatagpo sina {n1} na may tono ng {e1} at {n2} na may tono ng {e2} sa tahimik na pagkakasundo. Matatag ang emosyonal na balanse, at binibigyan ninyo ang isa’t isa ng kapanatagan. Dahil nagiging rutina ang kapanatagan, subukan paminsan-minsan ang bagong hamon nang magkasama.',
  'May natatanging agos sa pagitan nina {n1} at {n2}. Ang pagsasama ng {e1} at {e2} ay may dalang lakas na nagpapalago. Sama-samang tumataas ang malikhaing enerhiya, at kayang gawin ang mga bagay na walang magtatangkang gawin mag-isa.',
]

export const personalityOtherTl: [string, string] = [
  'Magkaiba ang alindog nina {n1} ({e1}) at {n2} ({e2}). Kayang punan ng kalakasan ni {n1} ang hindi nakikita ni {n2}, at binubuksan ng kalakasan ni {n2} ang bagong pananaw para kay {n1}. Hindi kailangang maging alitan ang pagkakaiba—maaari itong maging gatong ng paglago.',
  'Nagbibigay-inspirasyon kayo sa isa’t isa. Ang bahaging {e1} ni {n1} ay sumasalubong sa bahaging {e2} ni {n2} at lumilikha ng sariling kimika. Kapag tinanggap at iginagalang ninyo ang pagkakaiba, naaabot ng ugnayan ang pinakamagandang anyo nito.',
]

export const strengthsCautionsTl: { strengths: string; cautions: string }[] = [
  {
    strengths:
      'Malaking kalakasan ang pagtutulungan. Kapag nangunguna si {n1}, maaaring maging matibay na suhay si {n2}; kapag nahihirapan si {n2}, matutulungan siya ni {n1} na makahanap ng daan. Bagay ang usapan ninyo, at pinapagaan ng shared humor ang oras.',
    cautions:
      'Mag-ingat sa tahimik na pagkaputol ng usapan. Kapag iniisip ninyong kusang nagkakaintindihan, maaaring magpatong ang hindi pagkakaunawaan. Maglaan ng maikling oras sa usapan araw-araw. {n1}, iwasan ang pagkainip; {n2}, iwasan ang pag-aatubili.',
  },
  {
    strengths:
      'Maaaring tumubo ang malalim na bigkis sa pagitan ninyo. Sa paglipas ng panahon, lalalim ang pag-unawa at madalas kayong magkaintindihan kahit kaunting salita lang. Sa mahihirap na sandali, mas lumalapit kayo at nakabubuo ng relasyong kayang tapatan ang panlabas na pressure.',
    cautions:
      'Kailangan ng pansin ang emosyonal na alitan. Kapag mataas ang pride, tumatagal ang pagkakasundo. Pagkatapos ng tensyon, tapusin ito sa usapan—ayusin ang relasyon kaysa maging tama.',
  },
  {
    strengths:
      'Mapapabilis ninyo ang paglago nang magkasama. Kadalasang mas mahusay kayo nang magkasama kaysa mag-isa: magandang pukaw sa isa’t isa, matibay na suporta sa mga pangarap, at mas malapit sa pamamagitan ng shared na libangan.',
    cautions:
      'Pamahalaan ang inaasahan. Ang paghingi ng perpeksyon sa kapareha ay madaling mauwi sa pagkadismaya. May hangganan ang lahat—tanggapin iyon. Igalang ang pangangailangan sa oras at espasyo.',
  },
]

export const futureAdviceTl: [string, string, string] = [
  'Sa susunod na buwan, maglaan ng isang araw bawat linggo na walang telepono at mag-usap nang tapat. Sa susunod na taon, magtakda ng isang maliit na layunin na gagawin ninyo nang magkasama—mas matatag ang ugnayan sa pinagsamang gawain.',
  'Mag-ingat sa maling akala. Sa halip na ipalagay, itanong nang tuwiran; ang isang tanong ay mas magaan kaysa isang linggong pag-iisip. Kapag malapit na ang stress, sabihin ito nang maaga.',
  'Ingatan ang ritmo ninyo. Ang relasyon ay hindi karera; may mga linggong mabilis at may mga linggong tahimik. Sa mga tahimik na panahon, huwag mag-alala—nagpapahinga lang ang damdamin upang mas tumibay.',
]
