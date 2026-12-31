import type { FaceRichCopy } from './types'

/** 🌟 Ulat sa pagbasa ng mukha — pinalawak na rich na teksto (Tagalog) */
export const richTl: FaceRichCopy = {
  result: {
    samReadTitle: 'Daloy ng kabataan · gitnang edad · katandaan',
    fortuneTipLabel: 'Punto ng paggamit',
    strengthLabel: 'Lakas',
    growthLabel: 'Dapat punan',
    workStyleLabel: 'Mga papel · istilo ng trabahong bagay',
    adviceTitle: 'Payo at 3 praktikal na tip',
  },
  samjeongRead: {
    upper:
      'Ang itaas na bahagi — noo hanggang kilay — ang pinakamalapad sa iyong mukha. Bilang sagisag ng maswerteng kabataan, nagpapakita ito ng mabilis na isip at masiglang pagkamausisa: nauna kang natututo at tumatanggap ng bago. Madali kang natutulungan ng nakatatanda at maaga kang nagtatakda ng sariling landas. Ngunit ang isip na nauuna ay nakakapagod sa katawan at kalooban, kaya sa gitnang edad, dahan-dahan lang at unti-unting mag-ipon ng karanasan.',
    middle:
      'Ang gitnang bahagi — kilay hanggang dulo ng ilong — ang pinakamahaba at pinakamatibay. Bilang ubod ng maswerteng gitnang edad, nagbibigay ito ng lakas-pagpupilit at pagpapatupad na nagiging totoo ang plano. Madaling makamit ang malalaking resulta sa mga taong pinakaaktibo ang tao at trabaho. Binabayaran ng mukhang ito sa gitnang edad ang natutunan sa kabataan, kaya mas matatag ang paglalim sa isang daang husay kaysa sobrang paglawak.',
    lower:
      'Ang ibabang bahagi — dulo ng ilong hanggang baba — ang pinakamaunlad. Sagisag ng maswerteng katandaan: tumitibay ang karanasan at tiwala sa pagtanda, at may lakas ka pang mapanatili ang puwesto o tuparin ang mithiin kahit huli. Sa kabataan ay mukhang isang hakbang na mas mabagal ka, ngunit ang tiyaga at sipag ay gagawa rin ng sarili mong lugar. Ang matibay na panga ay may kasamang biyayang yayakap sa pamilya at nakatatanda: piliin ang mahabang landas nang walang pagmamadali.',
    balanced:
      'Ang itaas, gitna, at ibabang bahagi ay malapit sa gintong proporsiyon at pantay. Ang pagkatuto sa kabataan, pagkilos sa gitnang edad, at bunga sa katandaan ay umaagos sa iisang daloy, hindi nakahilig sa isang panahon. Hindi biglaang ningning ang suwerte mo kundi lumalalim sa pagtanda. Tuparin nang tapat ang ibinibigay ng bawat panahon at lalong titibay ang balanse ng buong buhay.',
  },
  subtypes: {
    wood_strong: {
      reading:
        'May tuwid at matibay na enerhiya na parang punong pino na nakapatong sa iyong mukha. Kapag nagpasiya na, itutulak mo hanggang dulo kahit mabagal, at nababasa kang haligi na nagpapanatili ng sentro kapag nayanig ang paligid. Nagtatayo ka ng tiwala sa gawa kaysa salita, at ang pakiramdam ng responsibilidad ay nagtitipon ng tao. Ngunit kung masyadong halata ang katigasan ng ulo, kumikitid ang pinagsasaluhang daan — dagdagan ng isang kutsarang kakayahang umangkop at bibilis ang paglago.',
      strength: 'Hindi natitinag na responsibilidad at tiyagang humuhukay sa iisang daan',
      growth: 'Kapag may ibang pananaw, pakinggan hanggang dulo bago sumagot ay mas malayo ang mararating mo.',
      workStyle: 'Malakas ka sa sentral ng mahabang proyekto o sa pagtatakda ng prinsipyo. Ang mga papel na nagtatayo ng kasanayan sa larangan mo ay bagay sa iyo.',
      advice: 'Ngayong araw, dalhin ang isang bagay na itinutulak mo tungo sa resultang nakikita.',
      tips: [
        'Pumili ng isang pinakamahalagang gawain ngayon at isulat ang pamantayan ng pagtatapos sa isang linya',
        'Kapag nagkaiba ng opinyon, pakinggan hanggang dulo ang dahilan ng kabila bago sumagot',
        'Luwagan ang matigas na pagkamakulit sa 30 minutong lakad',
      ],
    },
    wood_soft: {
      reading:
        'Tumutubo sa iyo ang malambot na enerhiya na yumuyuko na parang wilow. Mabilis kang nakikihalo sa bagong paligid at napakahusay mong nababasa ang hibla ng puso ng iba. Sa halip na humarap nang diretso, may karunungan kang mapanatili ang sariling kulay habang sumasabay sa agos. Ngunit kapag malakas ang hangin ay hindi mo alam kung saan iyuko — maglagay ng isang matibay na pamantayan sa sulok ng puso at tatayo ka nang matatag.',
      strength: 'Kakayahang umangkop na walang takot sa pagbabago at pinong empatiya',
      growth: 'Ang pagyuko ay nangangailangan din ng ugat. Ang ayaw mong tanggapin, sabihin nang malumanay ngunit malinaw.',
      workStyle: 'Nagniningning ka sa pag-uugnay ng tao: pagpaplano, komunikasyon, koordinasyon. Ang paligid na madalas magbago ay nakakalibang pa sa iyo.',
      advice: 'Ngayong araw, sabihin nang malumanay ngunit malinaw ang isang bagay na ayaw mong tanggapin.',
      tips: [
        'Pumili ng isang bagay na tatanggihan ngayon at sabihin ito nang maikli at malinaw',
        'Sa bagong sinimulan, magtakda ng araw ng pagsusuri pagkalipas ng isang linggo',
        'Sa halip na magkunwaring okay, sabihin nang tapat minsan na “medyo mahirap ngayon”',
      ],
    },
    fire_strong: {
      reading:
        'May maliwanag na enerhiyang parang araw na nagniningning sa mukha mo. Nakikita sa mukha mo ang damdamin at isip, at sa grupo ay natural kang nagiging sentro. Pambihira ang lakas mong magsimula: nauna kang bumubukas ng bago at hinihila ang tao sa sigla. Ngunit kapag umaapaw ang ningas ay nakakapagod sa katabi, kaya ang ugaling huminto nang isang saglit bago magsalita ay nagiging malaking sandata.',
      strength: 'Silakbo na gumagalaw sa tao at pagpapahayag na nagniningning sa harap',
      growth: 'Ang umaapaw na ningas ay nakakapagod sa iba. Huminto nang isang saglit bago magsalita at pahabain ang pakikinig.',
      workStyle: 'Ang mga papel na nagbubukas ng entablado — pagtatanghal, pagbebenta, pamumuno — ay bagay. Kapag namumuno sa marami ay dumarami ang kakayahan mo.',
      advice: 'Ngayong araw, gawing kasinghaba ng pagsasalita mo ang pakikinig.',
      tips: [
        'Bumilang ng tatlong saglit bago magsalita at pakinggan hanggang dulo',
        'Ngayong araw, huwag ipagkait ang isang pasasalamat o papuri',
        'Ang maiinit na gawain sa umaga; ang malalaking desisyon pagkatapos ng isang gabing tulog',
      ],
    },
    fire_soft: {
      reading:
        'May banayad na enerhiyang parang kandila na nagpapainit sa paligid. Mabilis kang makakita at nakababasa ng mood — tumayo ka sa tabi ng nahihirapan at nag-iiba ang hangin. Maliwanag ang intuwisyon mo at nahuhuli mo ang maliliit na damdaming nilalampasan ng iba. Ngunit ang pagpapaapoy ng ilaw ng iba ay madaling maunang magsunog ng sariling mantika, kaya sadyang maglaan ng panahon upang magpahinga.',
      strength: 'Init na natutunaw ang mood at pinong intuwisyon',
      growth: 'Huwag hayaang matuyo ang sariling mantika sa pagbibigay-liwanag sa iba: minsan sa isang araw ay magpahinga nang buo para sa sarili.',
      workStyle: 'Nagniningning ka sa gawaing humahawak sa puso: pagpapayo, edukasyon, pag-aalaga, sensitibong pagpaplano. Ang pagpapasigla ng maliit na koponan ay bagay din.',
      advice: 'Ngayong araw, magpahinga nang buo para sa sarili kahit kalahating oras lang.',
      tips: [
        'Ngayong araw, 30 minutong patayin ang notipikasyon at magpahinga nang buo',
        'Ipahayag ang pasasalamat o munting pagsisisi sa isang tao, kahit maikli',
        'Isulat ang mga isip ng hatinggabi at ipaubaya sa sarili mo bukas',
      ],
    },
    earth_strong: {
      reading:
        'May mabigat at nakaugat na enerhiyang parang malaking bundok na nagpapanatili ng iyong puwesto. Hindi ka madaling matinag, tinatapos mo ang tinanggap at malawak kang yumayakap sa tao. Sa tabi mo ay may kusang kapanatagan ang tao — naaalala ka sa tiwala kaysa salita. Ngunit ang pagyakap sa lahat ay madalas nag-iiwang walang laman ang bahagi mo, kaya alagaan muna ang gusto mo.',
      strength: 'Yakap na bumubuo ng malalim na tiwala at responsibilidad na tinatapos hanggang dulo',
      growth: 'Ang pagyakap sa lahat ay nag-iiwang walang laman ang sarili. Ngayong araw, isulat muna ang gusto mo.',
      workStyle: 'Pamamahala, operasyon, pagtatayo ng tiwala ng kliyente — paglalatag ng pundasyon — ay bagay sa iyo. Ikaw ang bida sa mga lugar na kailangang pangalagaan nang matagal.',
      advice: 'Ngayong araw, isulat muna sa isang linya ang gusto mo.',
      tips: [
        'Ngayong araw, isulat sa memo ang isang bagay na gusto mo',
        'Kahit minsan, maunang sabihin ang “tulungan mo naman ako”',
        'Itakda ang saklaw ng tinatanggap at sabihin nang malinaw ang “hanggang dito lang”',
      ],
    },
    earth_soft: {
      reading:
        'May malambot na enerhiyang parang inaalagaang bukid na nagpapalago sa paligid. Ang tahimik mong itinatayo ay bumabalik bilang bunga sa takdang panahon. Tumutubo ang tao sa tabi mo sa sarili nilang bilis nang hindi minamadali. Basta huwag kalimutang magsanay din ng pagtanggap upang hindi mapagod sa pagbibigay — sa gayon ay nagtatagal ang mabuting daloy.',
      strength: 'Sipag na nag-aalaga ng tao at trabaho, at tuloy-tuloy na pamumunga',
      growth: 'Kasing dami ng ibinibigay mo, magsanay ka ring tumanggap. Ngayong araw, pumili ng isang matutulungan at iabot ang kamay.',
      workStyle: 'Edukasyon, pagsasanay, agrikultura, pagkain, handicraft — mga lumalago sa panahon — ay bagay. Lalo kang nagniningning sa paghuhubog ng kabataan.',
      advice: 'Ngayong araw, pumili ng isang matutulungan at iabot ang kamay.',
      tips: [
        'Ngayong araw, humingi ng tulong nang may paggalang sa isang tao',
        'Isulat sa isang linya ang progreso ng tuloy-tuloy mong ginagawa',
        'Kumain ng isang hapag na tunay na nagpapalakas sa iyo',
      ],
    },
    metal_strong: {
      reading:
        'May matibay na enerhiyang parang matigas na bakal: tuwid na linya at mabilis na pasya. Malinaw sa iyo ang tama at mali, at hawak mo ang sentro sa mahirap na sandali. Kapag kailangang magpasiya ay hindi mo ipinagpapaliban — gumuguhit ka ng linya na parang talim, kaya umaasa sa iyo ang paligid. Ngunit kung paanong mahalaga ang direksiyon ng talim, ang muling pagtimbang sa kalagayan ng kabila bago maghasa ay nagpapabuo sa iyo.',
      strength: 'Hindi natitinag na prinsipyo at mabilis na pagpapasya',
      growth: 'Mahalaga ang direksiyon ng talim. Bago magdesisyon, timbangin muli ang kalagayan ng kabila.',
      workStyle: 'Batas, pagtutuos, kalidad, teknikal — larangang buhay ang katumpakan — ay bagay sa iyo. Bilang tagapamahalang nagsusunod sa prinsipyo, pinagkakatiwalaan ka.',
      advice: 'Ngayong araw, pumili ng isang bagay lang na puputulin at gamitin ang talim doon lang.',
      tips: [
        'Bago magdesisyon, isulat sa isang linya mula sa panig ng kabila',
        'Ang hindi na maaayos, bitawan nang walang panghihinayang at magpatuloy',
        'Ang matalas na salita, palitan minsan ng mas malumanay na pananalita',
      ],
    },
    metal_soft: {
      reading:
        'May matibay ngunit pinong-kislap na enerhiyang parang hiyas. Mataas ang mata mo at pambihira ang sentido estetiko; sa halip na kumilos nang nagmamadali, hinihintay mo ang tamang panahon. Ang pinong lasa at maayos na kilos ay nag-iiwan ng marangal na impresyon. Ngunit ang paghihintay sa perpektong sandali ay maaaring lumampas, kaya kapag sapat na ang 80 %, buong tapang na ipakita sa mundo.',
      strength: 'Mataas na sentido estetiko at marangal na pag-iingat',
      growth: 'Ang paghihintay sa perpektong sandali ay maaaring lumampas. Ipakita minsan kapag sapat na ang 80 %.',
      workStyle: 'Disenyo, brand, pag-eedit, quality control — mga nangangailangan ng lasa at pamantayan — ay bagay. Lalo kang nagniningning sa pagpapakinis ng akda.',
      advice: 'Ipakita minsan kapag sapat na ang 80 %.',
      tips: [
        'Ngayong araw, tapusin sa 80 % ang isang ipinagpalibang gawain',
        'Ngayong araw sa pagpili, gamitin ang “sapat na mabuti” kaysa “perpekto”',
        'Suriin ang sariling pamantayan minsan gamit ang puso, hindi lang mata',
      ],
    },
    water_strong: {
      reading:
        'May malawak at malalim na enerhiyang parang karagatan. Marami kang tinatanggap, at kahit kaunti ang nakikita sa labas, malalim ang naipong karunungan sa loob. Kahit sa mahirap na sitwasyon ay hindi ka nadadala ng damdamin — nakikita mo ang malaking agos. Ngunit kapag gaanong kalalim ng tubig ang paglubog ng isip ay mahirap lumabas, kaya ang mabubuting isip na sumusulpot ay sabihin nang malakas, huwag kalimutan.',
      strength: 'Karunungang malawak tumanggap at malalim na pananaw',
      growth: 'Kailangan ng isip ang salita upang magningning. Ngayong araw, sabihin nang malakas ang isang mabuting isip sa isang tao.',
      workStyle: 'Pananaliksik, pagpaplano, pagpapayo, estratehiya — gawaing malalim mag-isip at nagtatakda ng direksiyon. Ikaw ang sentro kung saan iginuguhit ang malaking larawan.',
      advice: 'Ngayong araw, sabihin nang malakas ang isang mabuting isip.',
      tips: [
        'Ngayong araw, ipasa ang isang ideya sa isang tao, pasalita o pasulat',
        'Palamigin nang isang gabi ang mahirap na problema at tingnan muli',
        'Kahit 10 minuto, umupo nang tahimik na walang ginagawa habang inaayos ang isip',
      ],
    },
    water_soft: {
      reading:
        'May malambot at malalim ang damdaming enerhiyang parang malinaw na bukal. Mahusay kang nagbabasa ng mood at hibla ng puso ng iba, at ang isang bagay na naipasok sa puso ay matagal mong iniingatan. Mabuti ang memorya at empatiya kaya nagbubukas ng loob sa iyo ang tao. Ngunit ang matagal na pagkakarga sa nakaraan ay nagpapabigat ng puso, kaya parang umaagos na tubig, palayain ang isang bagay ngayon.',
      strength: 'Malalim na pagkamaramdamin at memorya ng pusong matagal nag-iingat',
      growth: 'Parang umaagos na tubig, hayaan ngayong umagos palayo ang isang bagay mula sa nakaraan.',
      workStyle: 'Pagsulat, pagtatala, pag-aalaga, sining, pagpapayo — gawaing may puso at memorya — ay bagay. Nagniningning ka sa lugar na kailangan ng pinong pagmamasid.',
      advice: 'Ngayong araw, hayaang umagos palayo ang isang bagay mula sa nakaraan.',
      tips: [
        'Sa gabi, isulat sa papel ang isang lumang isip at ilapag ito',
        'Ngayong araw, sabihin nang malakas ang isang mabuting nangyari',
        'Dahan-dahang uminom ng isang basong tubig at pahupain ang puso',
      ],
    },
  },
  fortunes: {
    wood: {
      wealth: 'Parang binhing unti-unting tumutubo, ang tuloy-tuloy na pagsisikap ay bumabalik bilang nakikitang kita ngayong taon. Kaysa mabilis na suwerte, ang matagal na pag-aaral, sertipikasyon, at karanasan sa praktika ang nagpupuno ng kamalig.',
      wealthTip: 'Kahit kaunti, mag-ipon nang regular buwan-buwan at huwag magkuripot sa pag-aaral.',
      love: 'Ang tuloy-tuloy na paglapit nang hakbang-hakbang ay nagpapalago ng ugnayan. Kahit salaul sa salita, ang katapatang nananatili sa puwesto ang pinakamalaking kapanatagan ng kapareha.',
      loveTip: 'Paminsan-minsan, ipakita ang pagmamahal sa munting pangako kaysa salita.',
      social: 'Ang tuwid na saloobin at gawa bago salita ay nagtitipon ng tiwala, at lumilitaw ang matatag na kasamahan sa paglipas ng panahon. Ang matagal nang kakilala ay maaaring magpasa ng mahalagang pagkakataon ngayong taon.',
      socialTip: 'Ang pagtupad lang sa pangako ay sapat na upang lumalim ang ugnayan ngayong taon.',
    },
    fire: {
      wealth: 'Kapag may nakitang pagkakataon at buong tapang kang kumilos, lumalaki ang ani ngayong taon. Ngunit kung paanong pumapaitaas ang apoy, tumatalon din ang gastos, kaya kailangan ang karunungang itali agad ang bahagi ng kinita.',
      wealthTip: 'Ang malaking gastos, pag-isipan magdamag; at magtabi muna ng 20 % ng kita.',
      love: 'Gaano ang ipinapahayag, gayon ang lapit ng puso ngayong taon. Ang tapat na damdamin ay karisma, ngunit ang salita sa galit ay mas malalim kung naantala ng isang saglit.',
      loveTip: 'Ngayong araw, sabihin nang malakas ang “salamat” kahit minsan.',
      social: 'Ang maliwanag na enerhiya ay nagtitipon ng tao at natural kang nagiging sentro. Basta huwag mapagod sa laging nasa harap — paminsan-minsan, umupo nang tahimik at makinig.',
      socialTip: 'Sa lugar na nagkakatipon ang tao, pakinggan hanggang dulo ang kuwento ng isang tao.',
    },
    earth: {
      wealth: 'Ang tuloy-tuloy na pag-iipon at sipag ang pundasyon ngayong taon. Ang ari-ariang matagal iniingatan — lupa, pensiyon, matatag na trabaho — ay nagpapakita ng lakas, kaya dumipende sa katatagan kaysa magmadali.',
      wealthTip: 'Bawasan ang gastos sa impulse at maglagay, kahit maliit, nang regular sa pangmatagalang ari-arian.',
      love: 'Ang komportable at mainit na saloobin ay bumubuo ng ugnayang tumatagal. Kaysa marangyang okasyon, ang tahimik na pagtabi ay natutunaw ang puso.',
      loveTip: 'Ngayong araw, ipakita sa salita o gawa na “nandito ako para sa iyo”.',
      social: 'Ikaw ang mapagkakatiwalaang tagapagbantay na sinasandalan ng paligid. Panatag ang tao kapag nandiyan ka, ngunit hindi mo kailangang pasanin ang lahat ng kahilingan.',
      socialTip: 'Kaysa tanggapin ang lahat, ipangako nang malinaw ang talagang kaya mo lang.',
    },
    metal: {
      wealth: 'Sa matibay na pasya ay natatakpan mo ang tumutulong pera at napupuno ang kamalig ngayong taon. Suriin ang gastos, ayusin ang kontrata, putulin ang hindi kailangang subscription — putulin ang lumalabas nang walang saysay at lalaki ang ani.',
      wealthTip: 'Ngayong linggo, suriin minsan ang fixed na gastos at pumili ng isang aalisin.',
      love: 'Ang isang tapat na salita ay naglilinaw sa dalawang puso. Sabihin nang malinaw kaysa malabo, at lilinis at lalalim ang relasyon.',
      loveTip: 'Ang bumabagabag sa isip, huwag paikutin — sabihin nang tapat ngayong araw.',
      social: 'Ang prinsipyo at pagpapasya ay nagdudulot ng respeto. Ngunit kapag masyadong matalas ang linya ay lumalayo ang tao — dagdagan ng isang papuri at magiging perpekto.',
      socialTip: 'Ngayong araw, huwag ipagkait ang isang salamat sa isang tao.',
    },
    water: {
      wealth: 'Parang umaagos na tubig, ang flexible na ideya ay nagbubukas ng bagong daan ng kita. May talino kang humango ng kapaki-pakinabang sa dumadaloy na impormasyon, kaya sulit na palaguin ang maliit na sideline.',
      wealthTip: 'Ngayong araw, itala ang isang ideya at ipasuri sa isang tao.',
      love: 'Malalim na empatiya at pakikinig ang nagbubukas ng puso. Kahit hindi maraming salita ay nauunawaan mo ang puso ng iba, kaya lumalalim ang tiwala sa paglipas ng panahon.',
      loveTip: 'Pakinggan hanggang dulo at sabihin minsan ang “ganoon pala”.',
      social: 'Malawak na yakap ay bagay sa iba’t ibang tao. Ngunit ang sobrang pagtatago ng nasa loob ay nagdudulot ng hindi pagkakaunawaan, kaya buksan nang tapat ang isang bagay.',
      socialTip: 'Ngayong araw, sabihin nang tapat ang isang nasa puso sa isang mapagkakatiwalaang tao.',
    },
  },
  measureRead: {
    faceRatio: [
      'Malapit sa malapad na bilog na mukha. Buhay ang enerhiya ng Tubig at Lupa: mainit at mabilis makihalo saanman.',
      'Balanse at hugis-itlog na may pantay na lapad at haba. Hindi nakahilig ang mga elemento, kaya malumanay kang umangkop saanmang paligid.',
      'Malapit sa mahabang mukha. Buhay ang enerhiya ng Kahoy: malalim ang isip at may lakas humukay sa isang bagay nang matagal.',
    ],
    eyeGap: [
      'Makitid ang pagitan ng kilay: mataas ang konsentrasyon. Mukhang nagtutulak na mabilis maabot ang gusto.',
      'Pantay ang pagitan ng kilay: magandang balanse ng isip at kilos. Madali ka ring pinagkakatiwalaan sa relasyon.',
      'Malapad ang pagitan ng kilay: maluwag ang isip at malawak ang yakap. Medyo malumanay ka lang sa pagsisimula.',
    ],
    eyeTilt: [
      'Bahagyang bumababa nang malumanay ang mata: banayad at malalim ang pag-aaruga. Komportable ang tao sa tabi mo.',
      'Halos pantay ang mata: kalmado at balanseng impresyon. Kakaunting pagbabagu-bago ng damdamin kaya pinagkakatiwalaan kahit saan.',
      'Pumapaitaas ang mata: masigasig at mabilis magpasiya. Kapag may layunin ay buong lakas na bumubuhay ang enerhiya.',
    ],
    nose: [
      'Medyo maikli ang ilong: magaan at flexible na enerhiya. Taglay ang enerhiya ng Apoy, mabilis ang reaksyon at madaling pakisamahan.',
      'Pantay ang haba ng ilong: balanse ng kalooban at sentido komun. Matatag na mukhang mahusay gumawa ng tinanggap.',
      'Medyo mahaba ang ilong: buhay ang enerhiyang Kahoy, malalim ang isip at matibay ang pagpupilit sa isang larangan.',
    ],
    jaw: [
      'Matalim ang anggulo ng panga: magandang pagpapasya at sigla. Taglay ang enerhiya ng Metal, malinaw ang prinsipyo.',
      'Pantay ang pagkakaayos ng panga: balanse ng tibay at lambot. Maayos kang umangkop sa anumang paligid.',
      'Bilog at malapad ang panga: malakas ang enerhiya ng Lupa. Malawak ang yakap at pasensya — mukhang sinasandalan ng paligid.',
    ],
  },
}
