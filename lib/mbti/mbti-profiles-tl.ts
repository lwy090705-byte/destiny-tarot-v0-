import type { MBTIType, MbtiTypeProfile } from './mbti-types'

/** Filipino (tl) MBTI type profiles — 16 types. */
export const mbtiProfilesTl: Record<MBTIType, MbtiTypeProfile> = {
  INTJ: {
    title: 'Arkitekto',
    description:
      'Malayang estrategistang mapanuri at may mataas na pamantayan, pinahahalagahan ang kahusayan at lohika. Nagtatakda ka ng mahabang pananaw at tuluy-tuloy na lumalakad patungo sa layunin.',
    strengths: ['Estratehikong pag-iisip', 'Kalayaan', 'Pagpapasya', 'Mataas na pamantayan'],
    weaknesses: ['Perpeksyonismo', 'Hirap ipahayag ang damdamin', 'Masyadong mapanuri'],
    loveStyle:
      'Hinahanap mo ang malalim at makabuluhang relasyon at nasasarapan sa intelektwal na usapan. Tapat ka, ngunit hindi laging madali sa iyo ang magpakita ng damdamin.',
    career: ['Siyentipiko', 'Strategy consultant', 'Investment analyst', 'Software developer'],
  },
  INTP: {
    title: 'Lohiko',
    description:
      'Mapanimdim na imbentor na mahilig sa lohika at pagsusuri, at nasasarapan sa paglutas ng komplikadong problema.',
    strengths: ['Pagsusuri', 'Pagkamalikhain', 'Obhetibidad', 'Pagkamausisa'],
    weaknesses: ['Pag-aatubili sa desisyon', 'Mahinang pakikisalamuha', 'Madaling iwan ang nasimulan'],
    loveStyle:
      'Mahalaga sa iyo ang intelektwal na ugnayan; gusto mo ng kalayaan sa relasyon at nasasarapan sa kaparehang mahilig sa malalim na talakayan.',
    career: ['Mananaliksik', 'Programmer', 'Pilosopo', 'Matematiko'],
  },
  ENTJ: {
    title: 'Kumander',
    description:
      'Likas na pinuno na naghahangad ng kahusayan at gumagabay sa organisasyon patungo sa layunin.',
    strengths: ['Pamumuno', 'Pagpapasya', 'Kahusayan', 'Estratehikong pag-iisip'],
    weaknesses: ['Nangingibabaw', 'Kawalan ng pasensya', 'Hindi pinapansin ang damdamin'],
    loveStyle:
      'Naghahanap ka ng paglago sa relasyon at mas gusto ang ambisyosong kapareha. Pinahahalagahan mo ang tapat at tuwirang usapan.',
    career: ['CEO', 'Abogado', 'Management consultant', 'Negosyante'],
  },
  ENTP: {
    title: 'Debater',
    description:
      'Malikhaing hamonero na nasasarapan sa debate at pagtuklas ng mga bagong ideya.',
    strengths: ['Pagkamalikhain', 'Kakayahang umangkop', 'Pagkamapamaraan', 'Pagpapatawa'],
    weaknesses: ['Mahilig makipagtalo', 'Madaling mainip', 'Mahinang pokus'],
    loveStyle:
      'Gusto mo ng kaparehang may sariling pananaw at kayang makipag-usap nang masigla. Kailangan mo ng espasyo at pagbabago sa relasyon.',
    career: ['Entrepreneur', 'Product manager', 'Marketing strategist', 'Journalist'],
  },
  INFJ: {
    title: 'Tagapagtanggol',
    description:
      'Mapanimdim at may malalim na pananaw sa tao; hinahanap ang kahulugan at tumutulong nang tahimik.',
    strengths: ['Empatiya', 'Malalim na pananaw', 'Prinsipyo', 'Pagsusulat'],
    weaknesses: ['Perpeksyonismo', 'Pagkakapagod sa damdamin', 'Hirap magtakda ng hangganan'],
    loveStyle:
      'Hinahanap mo ang tunay na koneksyon ng kaluluwa. Matiyaga kang nagmamahal, ngunit kailangan mo ring damdamin ang pagsuyo.',
    career: ['Tagapayo', 'Guro', 'Manunulat', 'Tagapagpasya sa HR'],
  },
  INFP: {
    title: 'Tagapamagitan',
    description:
      'Maigihin at may matibay na panloob na halaga; hinahanap ang kabuluhan sa sarili at sa mundo.',
    strengths: ['Pagkamalikhain', 'Empatiya', 'Pagiging bukas', 'Pagpapahalaga'],
    weaknesses: ['Pag-aatubili', 'Masyadong sensitibo', 'Hirap sa praktikal na plano'],
    loveStyle:
      'Iniisip mo ang mahabang relasyon at tapat na pagmamahal. Naipakita mo ang pagmamahal sa maliliit na gawa at salita.',
    career: ['Manunulat', 'Designer', 'Psychologist', 'Civil servant'],
  },
  ENFJ: {
    title: 'Pinuno ng grupo',
    description:
      'Nakaka-inspirasyong pinuno na nakikita ang potensyal ng iba at pinagsasama-sama ang mga tao.',
    strengths: ['Pakikipag-ugnayan', 'Pagbibigay-inspirasyon', 'Empatiya', 'Pamamahala'],
    weaknesses: ['Masyadong nag-aalala sa sasabihin ng iba', 'Pagpapalabag sa sarili', 'Pagod sa damdamin'],
    loveStyle:
      'Ipinapakita mo ang pagmamahal sa pangangalaga at pansin. Kailangan mo ng kaparehang pumapansin din sa damdamin mo.',
    career: ['Team leader', 'Guro', 'Trainer', 'Tagapagpasya sa HR'],
  },
  ENFP: {
    title: 'Tagapagpasimuno',
    description:
      'Masigla at mayamang imahinasyon; nag-aapoy sa bagong ideya at koneksyon sa tao.',
    strengths: ['Entusiasmo', 'Pagkamalikhain', 'Kakayahang umangkop', 'Mainit na pakikisama'],
    weaknesses: ['Mahinang pokus', 'Madaling mainip', 'Pagpapalabag sa sarili'],
    loveStyle:
      'Minamahal mo nang buong sigla at hinahanap ang kaparehang sasabay sa iyong siya at pag-usisa.',
    career: ['Marketing', 'Content creator', 'Event planner', 'Tagapayo'],
  },
  ISTJ: {
    title: 'Tagapagtipid ng sistema',
    description:
      'Maagap, maaasahan, at pinahahalagahan ang kaayusan at katotohanan; tinatapos ang mga pangako.',
    strengths: ['Pagiging maaasahan', 'Kaayusan', 'Katapatan', 'Detalye'],
    weaknesses: ['Matigas sa pagbabago', 'Masyadong seryoso', 'Hirap sa bagong paraan'],
    loveStyle:
      'Ipinapakita mo ang pagmamahal sa katatagan at gawa. Kailangan mo ng panahon bago magbukas ng damdamin.',
    career: ['Accountant', 'Civil servant', 'Operations manager', 'System administrator'],
  },
  ISFJ: {
    title: 'Tagapag-alaga',
    description:
      'Mapagmahal at matiyagang nag-aalaga sa iba; tahimik ngunit matibay ang paninindigan.',
    strengths: ['Pag-aalaga', 'Katapatan', 'Detalye', 'Pasensya'],
    weaknesses: ['Mahirap magsabi ng hindi', 'Masyadong mapagpakumbaba', 'Pagod sa damdamin'],
    loveStyle:
      'Nagmamahal ka sa pagsisilbi at pag-alala sa maliliit na detalye. Kailangan mo ring maramdaman ang pagpapahalaga.',
    career: ['Nurse', 'Guro', 'Admin officer', 'Social worker'],
  },
  ESTJ: {
    title: 'Tagapamahala',
    description:
      'Praktikal at organisado; pinangungunahan ang iba upang matapos nang maayos ang trabaho.',
    strengths: ['Pamamahala', 'Kaayusan', 'Pagpapasya', 'Pananagutan'],
    weaknesses: ['Masyadong mapanuri', 'Kawalan ng pasensya', 'Matigas sa pagbabago'],
    loveStyle:
      'Tapat ka at may pananagutan sa relasyon. Ipinapakita mo ang pagmamahal sa plano at sa pagsuporta.',
    career: ['Manager', 'Sales lead', 'Operations officer', 'Negosyante'],
  },
  ESFJ: {
    title: 'Tagapagbigay',
    description:
      'Palakaibigan at mapagbigay; pinahahalagahan ang pagkakaisa at ang kalagayan ng ibang tao.',
    strengths: ['Pagkakaibigan', 'Pakikipagtulungan', 'Pag-aalaga', 'Kaayusan'],
    weaknesses: ['Umaasa sa papuri', 'Madaling maapektuhan ng opinyon', 'Hirap magsabi ng hindi'],
    loveStyle:
      'Nagmamahal ka nang malambing at may pag-aalaga. Kailangan mo ng kaparehang tumutugon sa damdamin mo.',
    career: ['Guro', 'Event planner', 'Nurse', 'Customer success'],
  },
  ISTP: {
    title: 'Birtuoso',
    description:
      'Kalmadong praktikal at magaling sa kamay; natututo sa paggawa at ayaw ng masyadong maraming panuntunan.',
    strengths: ['Praktikal na kakayahan', 'Pananahimik na pagpapasya', 'Pag-aayos ng problema', 'Kalakasan'],
    weaknesses: ['Madaling mainip', 'Mahirap ipahayag ang damdamin', 'Pag-iwas sa pangako'],
    loveStyle:
      'Nagmamahal ka nang hindi maingay; ipinapakita mo ito sa pagtulong at sa pagbibigay ng kalayaan.',
    career: ['Technician', 'Engineer', 'Piloto', 'Mechanic'],
  },
  ISFP: {
    title: 'Manlalakbay',
    description:
      'Mahinahon, mapagmahal sa kagandahan, at namumuhay ayon sa sariling damdamin.',
    strengths: ['Pagkamalikhain', 'Empatiya', 'Kakayahang umangkop', 'Pagpapahalaga sa kagandahan'],
    weaknesses: ['Hirap sa malayuang plano', 'Masyadong maramdamin', 'Nagsasawa sa hidwaan'],
    loveStyle:
      'Nagmamahal ka nang tahimik at puspos ng pag-aalaga. Kailangan mo ng kaparehang gumagalang sa iyong kalayaan.',
    career: ['Designer', 'Artista', 'Chef', 'Photographer'],
  },
  ESTP: {
    title: 'Aksyonero',
    description:
      'Mabilis at matapang; nasasarapan sa aksyon at agarang resulta.',
    strengths: ['Aksyon', 'Realistikong pagtingin', 'Kakayahang makipag-usap', 'Pagpapasya'],
    weaknesses: ['Kawalan ng pasensya', 'Madaling magpasyang biglaan', 'Kababawan ng plano'],
    loveStyle:
      'Malakas ang damdamin at mabilis kang magpakita ng pagmamahal. Hinahanap mo ang kaparehang sasabay sa pabago-bagong takbo.',
    career: ['Sales', 'Entrepreneur', 'Athlete', 'Paramedic'],
  },
  ESFP: {
    title: 'Tagapaglibang',
    description:
      'Masigla at mapagmahal sa tao; nagdadala ng liwanag sa paligid at namumuhay sa ngayon.',
    strengths: ['Energiya', 'Pakikisama', 'Kalakasan', 'Pagkamalikhain'],
    weaknesses: ['Mahinang pagpaplano', 'Madaling mainip', 'Masyadong sumasabay sa alon'],
    loveStyle:
      'Malambing at masaya kang magmahal. Kailangan mo ng kaparehang sumasabay sa saya mo at minsan ay nagpapaalala ng plano.',
    career: ['Tagapaglibang', 'Sales', 'Tour guide', 'Event host'],
  },
}
