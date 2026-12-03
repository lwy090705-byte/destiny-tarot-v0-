import type { TarotGuideEditorialContent } from '../types'

export const tarotGuideEditorialId: TarotGuideEditorialContent = {
  nav: {
    backHome: '← Beranda',
    pageTitle: 'Panduan pemula tarot',
  },
  hero: {
    title: 'Panduan pemula tarot',
    intro:
      'Tarot adalah alat yang memungkinkan Anda melihat situasi saat ini dari sudut lain melalui simbol yang dibawa 78 kartunya. Halaman ini menjelaskan bagaimana dek disusun, apa yang dikatakan masing-masing dari 22 Major Arcana, dan cara terbaik membaca tarikan tiga kartu di Destiny & Tarot. Jika ini pertama kalinya Anda membentangkan kartu, membaca berurutan akan membuat pembacaan jauh lebih mudah.',
  },
  toc: {
    heading: 'Daftar isi',
    ariaLabel: 'Daftar isi',
    items: [
      { href: '#what-is-tarot', label: 'Bagaimana dek tarot disusun?' },
      { href: '#major-arcana', label: 'Simbol 22 Major Arcana' },
      { href: '#minor-arcana', label: 'Cara membaca Minor Arcana' },
      { href: '#three-card', label: 'Tarikan tiga kartu masa lalu–kini–depan' },
      { href: '#good-questions', label: 'Cara mengajukan pertanyaan yang baik' },
      { href: '#how-to-draw', label: 'Cara menarik kartu di Destiny & Tarot' },
      { href: '#attitude', label: 'Sikap terhadap tarot' },
    ],
  },
  majorArcana: [
    { number: 0, name: 'Si Bodoh', keyword: 'Awal, kebebasan, kemungkinan baru' },
    { number: 1, name: 'Sang Pesulap', keyword: 'Kehendak, penciptaan, kekuatan untuk melakukan' },
    { number: 2, name: 'Sang Pendeta Wanita', keyword: 'Intuisi, rahasia, suara batin' },
    { number: 3, name: 'Sang Permaisuri', keyword: 'Kelimpahan, kepedulian, buah kreatif' },
    { number: 4, name: 'Sang Kaisar', keyword: 'Keteraturan, tanggung jawab, fondasi yang kokoh' },
    { number: 5, name: 'Sang Hierofan', keyword: 'Tradisi, pembelajaran, penasihat' },
    { number: 6, name: 'Sang Kekasih', keyword: 'Pilihan, hubungan, nilai yang sejalan' },
    { number: 7, name: 'Sang Kereta', keyword: 'Maju, kehendak, kendali menuju tujuan' },
    { number: 8, name: 'Sang Kekuatan', keyword: 'Keberanian, kesabaran, kemenangan yang lembut' },
    { number: 9, name: 'Sang Pertapa', keyword: 'Perenungan, jarak, waktu sendiri' },
    { number: 10, name: 'Roda Keberuntungan', keyword: 'Titik balik, aliran, fase yang berulang' },
    { number: 11, name: 'Keadilan', keyword: 'Keseimbangan, penilaian, tanggung jawab dan akibat' },
    { number: 12, name: 'Orang yang Digantung', keyword: 'Jeda, sudut pandang lain, penantian' },
    { number: 13, name: 'Kematian', keyword: 'Akhir dan awal, perubahan, membereskan' },
    { number: 14, name: 'Kesederhanaan', keyword: 'Penyeimbangan, keseimbangan, pemulihan yang perlu waktu' },
    { number: 15, name: 'Sang Iblis', keyword: 'Keterikatan, godaan, kebiasaan yang perlu dilepaskan' },
    { number: 16, name: 'Menara', keyword: 'Perubahan mendadak, keruntuhan, pembangunan ulang' },
    { number: 17, name: 'Bintang', keyword: 'Harapan, pemulihan, cahaya dari masa depan jauh' },
    { number: 18, name: 'Bulan', keyword: 'Kecemasan, kebingungan, yang tak terlihat' },
    { number: 19, name: 'Matahari', keyword: 'Kegembiraan, pencapaian, jawaban yang menjadi jelas' },
    { number: 20, name: 'Penghakiman', keyword: 'Kebangkitan, panggilan, membereskan masa lalu' },
    { number: 21, name: 'Dunia', keyword: 'Penyelesaian, integrasi, penutupan satu siklus' },
  ],
  suits: [
    {
      name: 'Cangkir (Cups)',
      theme: 'Emosi dan hubungan',
      body: 'Membahas hal yang menggerakkan hati: rasa suka, persahabatan dan cinta, penghiburan dan kehilangan. Cangkir penuh dibaca sebagai perasaan yang kaya; cangkir kosong sebagai saat hati butuh ruang.',
    },
    {
      name: 'Pentakel (Pentacles)',
      theme: 'Uang dan kehidupan sehari-hari',
      body: 'Membahas hal yang terlihat: pemasukan dan pengeluaran, pekerjaan dan hasil, kesehatan serta fondasi hidup. Banyak pesannya tentang persiapan praktis dan ketekunan.',
    },
    {
      name: 'Pedang (Swords)',
      theme: 'Pikiran dan penilaian',
      body: 'Membahas hal yang dilakukan kepala: gagasan, percakapan, konflik, dan keputusan. Setajam itu, kartunya juga membawa ketegangan dan kesalahpahaman.',
    },
    {
      name: 'Tongkat (Wands)',
      theme: 'Gairah dan tindakan',
      body: 'Membahas tenaga yang mendorong tubuh dan pikiran maju: motivasi, tantangan, penciptaan, dan pertumbuhan. Banyak kartunya tentang memulai dan daya dorong.',
    },
  ],
  chapters: {
    whatIsTarot: {
      heading: '1. Bagaimana dek tarot disusun?',
      paragraphs: [
        'Satu dek tarot berisi 78 kartu. Dek terbagi menjadi 22 Major Arcana yang membahas arus besar kehidupan dan 56 Minor Arcana yang membahas situasi konkret sehari-hari. Destiny & Tarot juga memakai 78 kartu ini.',
        'Major Arcana bernomor dari 0 Si Bodoh sampai 21 Dunia. Karena melambangkan fase besar kehidupan dan tahap pertumbuhan, ketika kartu Major muncul dalam pembacaan, topiknya dianggap lebih penting dan berlangsung lama.',
        'Minor Arcana terbagi menjadi empat suit — Cangkir, Pentakel, Pedang, dan Tongkat — dan setiap suit memiliki kartu angka dari As sampai 10 serta empat kartu istana (Page, Knight, Queen, dan King), sehingga 14 kartu per suit dan 56 seluruhnya.',
      ],
    },
    majorArcana: {
      heading: '2. Simbol 22 Major Arcana',
      intro:
        'Satu atau dua kata di samping nama kartu adalah tema inti yang paling sering disampaikan kartu itu. Dalam pembacaan, kembangkan kata kunci itu sesuai pertanyaan Anda.',
      note: 'Nama kartu mengikuti nama yang ditampilkan di Destiny & Tarot. Kartu ke-12 secara tradisional disebut Orang yang Digantung (The Hanged Man).',
    },
    minorArcana: {
      heading: '3. Cara membaca Minor Arcana',
      paragraphs: [
        'Dalam Minor Arcana, suit memberi topik dan angka memberi tahap topik itu. Mempelajari watak keempat suit lebih dulu membuat 56 kartu jauh lebih sederhana untuk dibaca.',
      ],
      numbersParagraph:
        'Angka dibaca sebagai aliran dari awal ke penyelesaian. As adalah benih baru; 2 dan 3 adalah keseimbangan dan perluasan; 4 dan 5 adalah kestabilan dan keguncangan; 6 dan 7 adalah pemulihan dan pilihan; 8 dan 9 adalah fokus dan kedewasaan; 10 adalah penyelesaian satu siklus. Page, Knight, Queen, dan King menunjukkan bukan situasi, melainkan sikap orang yang berada di dalamnya.',
    },
    threeCard: {
      heading: '4. Tarikan tiga kartu masa lalu–kini–depan',
      intro:
        'Tarikan tiga kartu adalah tata letak yang paling banyak digunakan. Di Destiny & Tarot pun, saat menarik tiga kartu, kartu pertama dibaca sebagai masa lalu, kedua sebagai masa kini, dan ketiga sebagai masa depan. Kuncinya adalah menafsirkan ketiganya terpisah lalu menyambungkannya menjadi satu kisah.',
      labels: { past: 'Masa lalu', present: 'Masa kini', future: 'Masa depan' },
      meanings: {
        past: 'Latar yang membentuk situasi sekarang. Lihat apa yang sudah lewat tetapi masih berpengaruh, dan pilihan yang Anda ulangi.',
        present: 'Tempat Anda berdiri sekarang. Menunjukkan perasaan dan situasi Anda, serta sifat keputusan yang baru Anda ambil.',
        future:
          'Kemungkinan yang muncul bila aliran sekarang berlanjut. Bukan hasil yang tetap, melainkan arah yang dapat berubah bila Anda mengubah pilihan sekarang.',
      },
      example:
        'Misalnya masa lalu muncul Sang Pertapa, masa kini Sang Kereta, dan masa depan Bintang, dapat dibaca begini: Anda menghabiskan waktu merenung sendiri dan menata hati (masa lalu), sekarang Anda sudah menetapkan arah dan mulai bergerak (masa kini), dan gerakan itu mungkin mengarah ke pemulihan dan harapan (masa depan). Menanyakan pada diri sendiri “ke arah mana aku mengendarai kereta ini?” pada titik ini membuat pembacaan jauh lebih konkret.',
    },
    goodQuestions: {
      heading: '5. Cara mengajukan pertanyaan yang baik',
      intro:
        'Jawaban tarot menyerupai bentuk pertanyaannya. Kartu yang sama menceritakan kisah yang sangat berbeda bila pertanyaannya berbeda. Menjaga lima hal berikut saja sudah mengubah mutu pembacaan.',
      items: [
        'Tanyakan satu topik pada satu waktu. Jika cinta dan pindah kerja dimasukkan ke satu pertanyaan, kartu tidak bisa mengatakan yang mana yang dibahas.',
        'Tanyakan prosesnya, bukan ya atau tidak. “Apa yang bisa aku lakukan untuk hubungan ini?” jauh lebih berguna daripada “Apakah dia menyukaiku?”.',
        'Tetapkan tenggat. Menambahkan rentang seperti “dalam tiga bulan ke depan” membuat penafsiran konkret.',
        'Fokus pada pilihan Anda sendiri, bukan perasaan orang lain. Pertanyaan yang menentukan niat orang lain untuk mereka sulit membantu meski mendapat jawaban.',
        'Tanyakan hal yang bisa Anda kendalikan sekarang. Lebih baik menanyakan sikap ke depan daripada mengubah sesuatu yang sudah lewat.',
      ],
    },
    howToDraw: {
      heading: '6. Cara menarik kartu di Destiny & Tarot',
      paragraphs: [
        'Di aplikasi, pilih kategori tarot lalu pilih tema di antara cinta, keuangan, karier, dan kesehatan. Berikutnya pilih tarikan satu atau tiga kartu, dan pilih sendiri kartu yang menarik Anda dari yang dibentangkan.',
        'Tarikan satu kartu cocok untuk pesan inti tentang hal yang paling Anda penasaran sekarang, sedangkan tiga kartu cocok untuk melihat aliran masa lalu, kini, dan depan. Menuliskan pertanyaan dalam satu kalimat sebelum memilih kartu membuat hasil lebih jelas dibaca.',
        'Pembacaan tarot memakai 10 poin setiap kali, dan selama berlangganan premium dapat dilihat tanpa memotong poin. Poin dapat dikumpulkan lewat absensi, menonton iklan, dan isi ulang dengan Pi di toko poin.',
      ],
    },
    attitude: {
      heading: '7. Sikap terhadap tarot',
      paragraphs: [
        'Tarot tidak menetapkan masa depan. Yang ditunjukkan kartu adalah aliran sekarang dan kemungkinan yang terbuka bila aliran itu berlanjut. Meski kartunya sama, hasilnya berbeda menurut pilihan sesudahnya.',
        'Jika Anda mengulang pertanyaan yang sama karena cemas, kecemasan menentukan jawaban lebih dulu daripada kartu. Setelah pembacaan, tetapkan satu hal: “jadi hari ini aku mau mencoba apa?”. Tarot bukan alat yang memutuskan untuk Anda, melainkan alat yang membantu Anda bersiap memutuskan.',
        'Untuk hal yang hasilnya penting, seperti pertanyaan medis, hukum, atau investasi, utamakan selalu saran ahli dan pemeriksaan fakta.',
      ],
    },
  },
  related: {
    heading: 'Baca berikutnya',
    items: [
      { href: '/guide', title: 'Panduan penggunaan saju dan ramalan', description: 'Yin-yang dan lima elemen, empat pilar, dan cara memakai ramalan hari ini' },
      { href: '/', title: 'Kembali ke beranda', description: 'Tarot, saju, ramalan, kecocokan, dan MBTI sekilas' },
      { href: '/announcements', title: 'Pengumuman', description: 'Kabar pembaruan layanan' },
      { href: '/support', title: 'Dukungan dan kontak', description: 'Hubungi pengelola' },
      { href: '/privacy', title: 'Kebijakan privasi', description: 'Penanganan informasi yang Anda masukkan' },
      { href: '/terms', title: 'Ketentuan layanan', description: 'Janji penggunaan layanan' },
    ],
  },
  footerNote:
    'Isi halaman ini adalah bahan rujukan untuk memperkenalkan simbol dasar tarot dan cara penafsirannya, dan hasil pembacaan tidak menjamin masa depan.',
}
