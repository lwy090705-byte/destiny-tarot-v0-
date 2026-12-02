import type { GuideEditorialContent } from '../types'

export const guideEditorialId: GuideEditorialContent = {
  nav: {
    backHome: '← Beranda',
    pageTitle: 'Panduan penggunaan saju dan ramalan',
  },
  hero: {
    title: 'Panduan penggunaan saju dan ramalan',
    intro:
      'Saju Timur dan ramalan hari ini di Destiny & Tarot mengikuti metode tradisional yang membaca tahun, bulan, hari, dan jam kelahiran sebagai delapan karakter. Halaman ini untuk siapa pun yang merasa istilah di layar hasil masih asing: di sini dijelaskan bertahap dari apa itu saju hingga cara memanfaatkan ramalan hari ini. Tidak ada satu cara benar untuk menafsirkan hasil, tetapi memahami konsep dasarnya membuat Anda dapat membaca jauh lebih banyak.',
  },
  toc: {
    heading: 'Daftar isi',
    ariaLabel: 'Daftar isi',
    items: [
      { href: '#what-is-saju', label: 'Apa itu saju?' },
      { href: '#stems-branches', label: 'Batang langit dan cabang bumi, kerangka delapan karakter' },
      { href: '#five-elements', label: 'Yin-yang dan lima elemen yang seimbang' },
      { href: '#read-result', label: 'Urutan membaca hasil saju' },
      { href: '#daily-fortune', label: 'Cara memakai ramalan hari ini' },
      { href: '#compatibility', label: 'Cara membaca hasil kecocokan' },
      { href: '#input-tips', label: 'Tips pengisian untuk hasil yang akurat' },
      { href: '#misconceptions', label: 'Kesalahpahaman umum' },
    ],
  },
  pillars: [
    {
      name: 'Pilar tahun',
      meaning: 'Pengaruh leluhur, masa kecil',
      body: 'Energi tahun kelahiran; melambangkan suasana rumah dan lingkungan awal pertumbuhan Anda.',
    },
    {
      name: 'Pilar bulan',
      meaning: 'Pengaruh orang tua, kehidupan sosial',
      body: 'Energi bulan kelahiran; melambangkan peran dan hubungan Anda di masyarakat sejak usia muda.',
    },
    {
      name: 'Pilar hari',
      meaning: 'Nasib Anda sendiri, paling penting',
      body: 'Energi hari kelahiran; dalam saju ini posisi yang paling langsung mewakili diri Anda.',
    },
    {
      name: 'Pilar jam',
      meaning: 'Pengaruh anak, masa tua',
      body: 'Energi jam kelahiran; melambangkan alur paruh kedua kehidupan dan hubungan dengan generasi berikutnya seperti anak dan murid.',
    },
  ],
  fiveElements: {
    caption: 'Temperamen dan simbol masing-masing dari lima elemen',
    headers: ['Elemen', 'Temperamen', 'Warna', 'Angka', 'Arah'],
    rows: [
      { name: 'Kayu', nature: 'Pertumbuhan, kreativitas, kesabaran', color: 'Hijau, biru', numbers: '3, 8', direction: 'Timur' },
      { name: 'Api', nature: 'Gairah, seni, energi', color: 'Merah, ungu', numbers: '2, 7', direction: 'Selatan' },
      { name: 'Tanah', nature: 'Stabilitas, kepercayaan, mediasi', color: 'Kuning, cokelat', numbers: '5, 10', direction: 'Pusat' },
      { name: 'Logam', nature: 'Ketegasan, rasa keadilan, martabat', color: 'Putih, emas', numbers: '4, 9', direction: 'Barat' },
      { name: 'Air', nature: 'Kebijaksanaan, emosi, komunikasi, adaptasi', color: 'Hitam, biru', numbers: '1, 6', direction: 'Utara' },
    ],
  },
  chapters: {
    whatIsSaju: {
      heading: '1. Apa itu saju?',
      paragraphs: [
        'Saju adalah sistem penafsiran Timur tradisional yang menulis tahun, bulan, hari, dan jam kelahiran seseorang dengan dua karakter masing-masing, sehingga menjadi delapan karakter. Empat pilar memberinya nama saju, delapan karakter memberinya nama palja, dan keduanya disebut saju-palja.',
        'Setiap pilar terdiri dari satu batang langit yang mewakili energi langit dan satu cabang bumi yang mewakili energi bumi. Meski lahir di tahun yang sama, bulan, hari, dan jam yang berbeda membuat delapan karakter berbeda, sehingga saju tampil berbeda pada setiap orang.',
        'Destiny & Tarot menampilkan keempat pilar ini apa adanya di layar hasil. Jika Anda tidak tahu jam lahir dan memilih “Tidak diketahui (dihitung tanpa pilar jam)”, pilar jam dihilangkan dan pembacaan memakai tiga pilar.',
      ],
    },
    stemsBranches: {
      heading: '2. Batang langit dan cabang bumi, kerangka delapan karakter',
      paragraphs: [
        'Ada sepuluh batang langit: 甲 (gap), 乙 (eul), 丙 (byeong), 丁 (jeong), 戊 (mu), 己 (gi), 庚 (gyeong), 辛 (sin), 壬 (im), dan 癸 (gye). Mereka berpasangan dua-dua dan dimasukkan ke lima energi kayu, api, tanah, logam, dan air; 甲, 丙, 戊, 庚, dan 壬 adalah yang, sedangkan 乙, 丁, 己, 辛, dan 癸 adalah yin.',
        'Ada dua belas cabang bumi: 子 (ja), 丑 (chuk), 寅 (in), 卯 (myo), 辰 (jin), 巳 (sa), 午 (o), 未 (mi), 申 (sin), 酉 (yu), 戌 (sul), dan 亥 (hae). Inilah karakter yang biasa dikenal sebagai dua belas shio, dan masing-masing membawa musim, rentang jam, serta sifat salah satu elemen.',
        'Batang dan cabang berpasangan bergilir membentuk 60 kombinasi, yang disebut siklus enam puluh. Karena siklus inilah tahun dalam saju dihitung seolah kembali setiap 60 tahun.',
        'Jam kelahiran dibagi menjadi rentang dua jam yang disebut sizin. Ada dua belas, dari jam tikus (23.00–01.00), jam kerbau (01.00–03.00), jam macan (03.00–05.00), dan seterusnya, dan pemilihan jam di Destiny & Tarot memakai rentang yang sama. Jika tidak tahu jam tepatnya, lebih baik memilih “Tidak diketahui” daripada menebak.',
      ],
    },
    fiveElements: {
      heading: '3. Yin-yang dan lima elemen yang seimbang',
      paragraphs: [
        'Yin dan yang adalah dua sifat yang berlawanan namun selalu bersama, seperti malam dan siang atau bulan dan matahari. Dalam saju, keadaan yang tidak condong ke salah satu sisi dianggap seimbang, dan bila satu sisi kuat, temperamen itu ditafsirkan tampak jelas dalam sikap hidup.',
        'Lima elemen adalah kayu, api, tanah, logam, dan air. Hubungan yang menumbuhkan disebut saeng (相生): kayu menghidupi api, api menghidupi tanah, tanah menghidupi logam, logam menghidupi air, dan air kembali menghidupi kayu. Sebaliknya, hubungan yang menekan dan menjaga keseimbangan disebut geuk (相剋): kayu mengendalikan tanah, tanah mengendalikan air, air mengendalikan api, api mengendalikan logam, dan logam mengendalikan kayu.',
        'Dalam hasil saju, Destiny & Tarot menampilkan distribusi lima elemen dari delapan karakter dalam bentuk batang, menunjuk yang terkuat sebagai “elemen utama”, dan menjelaskan simbolnya. Warna, angka, arah, dan temperamen yang secara tradisional terkait dengan setiap elemen adalah sebagai berikut.',
      ],
      note: 'Warna, angka, dan arah adalah simbol tradisional. Cukup dijadikan rujukan ringan dalam kehidupan sehari-hari.',
    },
    readResult: {
      heading: '4. Urutan membaca hasil saju',
      intro: 'Jika layar hasil terasa panjang, bacalah dengan urutan berikut.',
      steps: [
        {
          title: 'Periksa empat pilar lebih dulu',
          body: 'Lihat batang langit dan cabang bumi apa yang berada di pilar tahun, bulan, hari, dan jam. Pilar hari paling langsung mewakili Anda, jadi lihat itu lebih dulu.',
        },
        {
          title: 'Perhatikan distribusi lima elemen',
          body: 'Periksa apakah kelima energi merata dan mana yang luar biasa banyak atau hampir tidak ada. Kecenderungan itu sendiri bukan baik atau buruk.',
        },
        {
          title: 'Baca simbol elemen utama',
          body: 'Lihat temperamen, warna, angka, dan arah elemen terkuat. Ini membantu memahami kekuatan Anda dan ke mana energi mengarah.',
        },
        {
          title: 'Baca perlahan penafsiran berikutnya',
          body: 'Bagian kepribadian, keuangan, karier, dan cinta adalah pembacaan yang dibangun dari gabungan pilar dan lima elemen. Daripada menerima kata-kata yang tegas sebagai putusan, perhatikan kata kunci yang berulang.',
        },
        {
          title: 'Catat dan baca lagi',
          body: 'Membacanya sambil dikaitkan dengan kekhawatiran saat ini membuatnya jauh lebih konkret. Saat membaca ulang hasil yang sama nanti, beberapa bagian akan tampak berbeda.',
        },
      ],
    },
    dailyFortune: {
      heading: '5. Cara memakai ramalan hari ini',
      paragraphs: [
        'Ramalan hari ini membagi alur hari menjadi enam bidang berdasarkan tanggal lahir Anda. Keseluruhan mencakup suasana sepanjang hari, keuangan mencakup keputusan soal uang, karier mencakup pekerjaan dan hasil, cinta mencakup hubungan dekat, sosial mencakup komunikasi antarmanusia, dan kesehatan mencakup keadaan fisik dan batin.',
        'Warna dan angka keberuntungan yang ditampilkan bersamanya adalah hal yang bisa diperhatikan ringan saat memulai hari. Yang penting adalah kalimatnya, bukan skornya. Misalnya, jika ramalan keuangan rendah, carilah kalimat yang bisa dilakukan, seperti “hari ini tunda pengeluaran besar dan lakukan dulu hal yang perlu diperiksa”.',
        'Jika mencatat ramalan beberapa hari, Anda akan melihat pola tentang hari dan bidang mana yang terasa sulit. Ramalan paling berguna bila dipakai sebagai kebiasaan kecil untuk menata hari, bukan sebagai prediksi.',
      ],
    },
    compatibility: {
      heading: '6. Cara membaca hasil kecocokan',
      paragraphs: [
        'Kecocokan menempatkan tanggal lahir dua orang berdampingan dan meninjau kecenderungan serta alur hubungan. Hasil menampilkan skor keseluruhan bersama kecocokan kasih sayang, ikatan, dan kepercayaan secara terpisah.',
        'Skor hanyalah ringkasan. Agar benar-benar membantu, bacalah juga analisis alur hubungan, kecocokan kepribadian, kekuatan dan hal yang perlu diwaspadai, serta arah dan saran untuk masa depan. Anggap bidang berskor rendah sebagai daftar hal yang perlu Anda berdua perhatikan.',
        'Kecocokan lebih baik dipakai sebagai bahan untuk memahami perbedaan dan memulai percakapan daripada sebagai alat menilai orang lain.',
      ],
    },
    inputTips: {
      heading: '7. Tips pengisian untuk hasil yang akurat',
      tips: [
        'Masukkan tanggal lahir sesuai hari lahir sebenarnya dan hati-hati jangan menukar Masehi dan Lunar. Pilihan kalender diperhitungkan dalam hasil.',
        'Jam kelahiran dipilih dari rentang dua jam. Jika tidak tahu jam tepatnya, pilih “Tidak diketahui (dihitung tanpa pilar jam)”.',
        'Nama tidak dipakai langsung dalam hasil, tetapi diperlukan untuk membedakan profil. Menyimpan profil anggota keluarga atau pasangan bersama-sama akan memudahkan.',
        'Anda dapat menyimpan beberapa profil, dan data profil yang dipilih dipakai apa adanya untuk setiap analisis. Periksa nama agar tidak tertukar dengan hasil orang lain.',
        'Profil tersimpan disimpan di penyimpanan browser perangkat ini. Jika berganti perangkat atau menghapus penyimpanan, Anda harus memasukkannya lagi.',
      ],
    },
    misconceptions: {
      heading: '8. Kesalahpahaman umum',
      items: [
        {
          question: 'Apakah orang dengan saju sama memiliki hidup yang sama?',
          answer:
            'Tidak. Saju hanyalah kerangka yang menata energi saat kelahiran, dan kehidupan nyata berbeda menurut keluarga, lingkungan, pilihan, dan usaha. Paling tepat memahaminya sebagai berbagi titik awal dengan kecenderungan serupa.',
        },
        {
          question: 'Apakah energi buruk dalam saju berarti sesuatu yang buruk?',
          answer:
            'Kecenderungan lima elemen adalah ciri, bukan baik atau buruk. Energi kuat dapat dipakai sebagai kekuatan, dan energi lemah dapat dilengkapi dengan bantuan sekitar dan kebiasaan. Jangan menganggap kata-kata dalam hasil sebagai putusan.',
        },
        {
          question: 'Apakah ramalan menentukan masa depan?',
          answer:
            'Tidak. Ramalan dan tarot adalah bahan rujukan yang membantu meninjau keadaan sekarang dari sudut lain. Untuk keputusan yang hasilnya penting, seperti medis, hukum, atau investasi, utamakan pemeriksaan fakta dan saran ahli.',
        },
      ],
    },
  },
  related: {
    heading: 'Baca berikutnya',
    items: [
      { href: '/tarot-guide', title: 'Panduan pemula tarot', description: '22 Major Arcana dan cara membaca tarikan tiga kartu' },
      { href: '/', title: 'Kembali ke beranda', description: 'Saju, ramalan, tarot, kecocokan, dan MBTI sekilas' },
      { href: '/announcements', title: 'Pengumuman', description: 'Kabar pembaruan layanan' },
      { href: '/support', title: 'Dukungan dan kontak', description: 'Hubungi pengelola' },
      { href: '/privacy', title: 'Kebijakan privasi', description: 'Penanganan informasi yang Anda masukkan' },
      { href: '/terms', title: 'Ketentuan layanan', description: 'Janji penggunaan layanan' },
    ],
  },
  footerNote:
    'Isi halaman ini adalah bahan rujukan untuk memperkenalkan konsep dasar ilmu saju tradisional, dan hasil ramalan tidak menjamin masa depan.',
}
