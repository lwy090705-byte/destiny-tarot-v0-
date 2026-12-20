import type { HomeEditorialContent } from '../types'

export const homeEditorialId: HomeEditorialContent = {
  about: {
    heading: 'Layanan seperti apa Destiny & Tarot?',
    paragraphs: [
      'Destiny & Tarot adalah layanan ramalan yang menyatukan pembacaan saju Timur, ramalan hari ini, pembacaan kartu tarot, kecocokan dua orang, dan analisis kepribadian MBTI dalam satu layar, semuanya berdasarkan tanggal lahir Anda.',
      'Anda tidak perlu membaca tabel kalender yang rumit sendiri. Cukup masukkan nama dan tanggal lahir, aplikasi akan menampilkan empat pilar saju dan keseimbangan lima elemen, lalu membagi alur hari menjadi ramalan keseluruhan, keuangan, karier, cinta, sosial, dan kesehatan. Untuk tarot, Anda memilih sendiri satu, tiga, atau lima kartu dari dek 78 kartu; untuk kecocokan, aplikasi menempatkan dua tanggal lahir berdampingan dan meninjau kasih sayang, ikatan, dan kepercayaan satu per satu.',
      'Anda dapat langsung mulai tanpa mendaftar, dan profil yang dimasukkan tersimpan di perangkat ini untuk kunjungan berikutnya. Semua hasil adalah konten rujukan berdasarkan metode penafsiran tradisional.',
    ],
  },
  howTo: {
    heading: 'Cara menggunakan',
    intro: 'Pilih kategori yang diinginkan, lalu masukkan data atau pilih item yang diminta layar.',
    steps: [
      {
        title: 'Pilih kategori',
        body: "Di kategori bagian atas layar, pilih Zodiak (Big 3) × Lima Elemen, Saju Timur, keberuntungan hari ini, kecocokan, tarot, MBTI, atau kamus mimpi. Pada kunjungan pertama, keberuntungan hari ini sudah terpilih.",
      },
      {
        title: 'Masukkan data dasar',
        body: 'Masukkan nama dan tanggal lahir. Untuk tanggal lahir, pilih kalender Masehi atau Lunar sesuai hari lahir sebenarnya, dan tambahkan jam lahir jika Anda mengetahuinya. Jika tidak tahu, pilih “Tidak diketahui (dihitung tanpa pilar jam)”.',
      },
      {
        title: 'Analisis dan baca hasil',
        body: 'Tekan Analisis untuk melihat hasil. Profil yang tersimpan tetap ada pada kunjungan berikutnya, sehingga Anda dapat membuka kembali hasil orang yang sama atau mengubah tanggal dan kategori untuk hasil baru.',
      },
      {
        title: 'Tarik kartu tarot',
        body: "Untuk tarot, pilih dulu topik cinta, uang, karier, atau kesehatan, lalu pilih tarikan satu, tiga, atau lima kartu. Tambahkan keluhan satu baris dan aktifkan kartu terbalik untuk bacaan lebih dalam; pilih sendiri kartu dari 78.",
      },
      {
        title: 'Kecocokan dan MBTI',
        body: 'Untuk kecocokan, pilih dua profil tersimpan atau masukkan langsung data kedua orang. Untuk MBTI, jawab 12 pertanyaan lalu tipe dan penafsirannya muncul.',
      },
    ],
    note: 'Hasil disediakan sebagai rujukan dan dapat berbeda dari situasi Anda yang sebenarnya.',
  },
  features: {
    heading: 'Apa yang ditampilkan setiap fitur',
    intro: "Dari Zodiak (Big 3) × Lima Elemen, Saju Timur, keberuntungan hari ini, kecocokan, tarot, MBTI hingga kamus mimpi dan angka keberuntungan mingguan — lihat semua fitur utama sekilas.",
    items: [
      {
        icon: '🌙',
        title: 'Saju Timur',
        summary: 'Menganalisis kepribadian serta ramalan keuangan, karier, dan cinta dari tanggal lahir Anda.',
        detail:
          'Menampilkan empat pilar — tahun, bulan, hari, dan jam — bersama distribusi lima elemen, sehingga Anda langsung melihat energi mana yang bekerja paling kuat.',
        href: '/guide',
        linkLabel: 'Baca panduan saju dan ramalan',
      },
      {
        icon: '☀️',
        title: 'Ramalan hari ini',
        summary: 'Menganalisis ramalan hari ini dan alur hari dari tanggal lahir Anda.',
        detail:
          'Memisahkan ramalan keseluruhan, keuangan, karier, cinta, sosial, dan kesehatan, serta memberi tahu warna dan angka keberuntungan hari itu.',
        href: '/guide',
        linkLabel: 'Cara menggunakan ramalan hari ini',
      },
      {
        icon: '🔮',
        title: 'Tarot',
        summary: 'Menafsirkan situasi saat ini dan kemungkinan masa depan melalui kartu tarot.',
        detail:
          "Pilih topik cinta, uang, karier, atau kesehatan, lalu pilih sendiri satu, tiga, atau lima kartu dari 78 kartu untuk melihat bacaan. Mendukung keluhan satu baris dan pengaturan kartu terbalik.",
        href: '/tarot-guide',
        linkLabel: 'Baca panduan pemula tarot',
      },
      {
        icon: '💕',
        title: 'Kecocokan',
        summary: 'Menganalisis kecenderungan dan kecocokan dua orang dari tanggal lahir mereka.',
        detail:
          'Selain skor keseluruhan, meninjau kecocokan kasih sayang, ikatan, dan kepercayaan secara terpisah, lalu merangkum alur hubungan, kekuatan dan hal yang perlu diwaspadai, serta saran untuk ke depan.',
        href: '/guide',
        linkLabel: 'Cara membaca kecocokan',
      },
      {
        icon: '🧩',
        title: 'MBTI',
        summary: 'Menganalisis tipe kepribadian dan cirinya melalui pertanyaan.',
        detail:
          'Jawab 12 pertanyaan untuk melihat tipe kepribadian beserta ciri, kekuatan dan kelemahan, gaya cinta, kecenderungan pekerjaan, dan kecocokan MBTI.',
        href: '/guide',
        linkLabel: 'Cara memanfaatkan MBTI',
      },
      {
        icon: "🌌",
        title: "Zodiak (Big 3) × Lima Elemen",
        summary: "Bacaan silang Matahari, Bulan, dan Ascendant dengan lima elemen.",
        detail: "Lihat Big 3 Barat dan lima elemen Timur dalam 20 kombinasi, simpan sebagai kartu, dan bandingkan kecocokan dengan teman.",
        href: "/zodiac-guide",
        linkLabel: "Buka panduan zodiak",
      },
      {
        icon: "💭",
        title: "Kamus mimpi",
        summary: "Simbol dan pertanda baik-buruk menurut hewan, uang, alam, orang, situasi, dan tempat.",
        detail: "Cari 156 entri mimpi lewat pencarian kata kunci dan filter tema, dan lihat keberuntungan mimpi hari ini gratis.",
        href: "/dreams",
        linkLabel: "Buka kamus mimpi",
      },
      {
        icon: "🎰",
        title: "Angka keberuntungan mingguan",
        summary: "Angka keberuntungan minggu ini dari mesin undi 3D.",
        detail: "Pilih Lotto 6/45 Korea, Lotere Pensiun 720+, Powerball AS, atau Mega Millions dan undi gratis; 10 undian terakhir hanya tersimpan di perangkat ini. Tidak menjamin hadiah.",
        href: "/guide#lucky-numbers",
        linkLabel: "Cara memakai angka keberuntungan",
      },
    ],
  },
  faq: {
    heading: 'Pertanyaan yang sering diajukan',
    intro: 'Berikut pertanyaan yang paling sering muncul saat pertama kali menggunakan layanan.',
    items: [
      {
        question: 'Harus memilih kalender Masehi atau Lunar?',
        answer:
          'Pilih kalender dari hari Anda benar-benar lahir. Di layar input Anda dapat memilih Masehi atau Lunar, dan pilihan itu disimpan bersama tanggal lahir serta diperhitungkan saat menyusun hasil saju dan ramalan. Setiap profil keluarga dapat memakai kalender berbeda.',
      },
      {
        question: 'Bagaimana jika saya tidak tahu jam lahir?',
        answer:
          'Pilih “Tidak diketahui (dihitung tanpa pilar jam)” pada kolom jam. Analisis kemudian mengabaikan pilar jam dan memakai pilar tahun, bulan, dan hari. Jika Anda tahu jamnya, menyertakan pilar jam memberi pembacaan empat pilar yang lebih rinci.',
      },
      {
        question: 'Apakah perlu mendaftar atau masuk?',
        answer:
          'Anda dapat langsung menggunakan layanan tanpa mendaftar. Profil yang dimasukkan disimpan di penyimpanan browser perangkat ini dan tetap ada pada kunjungan berikutnya. Jika berganti perangkat atau menghapus penyimpanan browser, profil harus dimasukkan lagi.',
      },
      {
        question: 'Apakah analisis memakai poin?',
        answer:
          'Setiap analisis saju, ramalan, tarot, kecocokan, atau MBTI memakai 10 poin. Poin dapat dikumpulkan lewat absensi harian di layar profil (20 poin sehari), menonton iklan, dan isi ulang dengan Pi di toko poin. Selama berlangganan premium, tarot, kecocokan, dan ramalan dapat dilihat tanpa memotong poin.',
      },
      {
        question: 'Bisakah melihat saju beberapa orang?',
        answer:
          'Bisa. Simpan beberapa profil di data dasar lalu pilih orang yang diinginkan dari daftar. Anda dapat bergantian melihat saju anggota keluarga atau pasangan, atau memilih dua profil tersimpan untuk melihat kecocokan.',
      },
      {
        question: 'Bagaimana cara menarik kartu tarot?',
        answer:
          'Pilih tema, lalu pilih tarikan satu, tiga, atau lima kartu, dan pilih sendiri kartu dari yang telah dibentangkan. Pada tarikan tiga kartu, kartu pertama diletakkan sebagai masa lalu, kedua sebagai masa kini, dan ketiga sebagai masa depan.',
      },
      {
        question: 'Hasilnya tidak sesuai situasi sebenarnya.',
        answer:
          'Hasil ramalan dan tarot adalah konten rujukan yang disusun dari perhitungan saju tradisional dan simbol kartu tarot. Hasil itu tidak menetapkan masa depan dan tidak cocok dijadikan dasar keputusan penting seperti medis, hukum, atau investasi. Gunakan sebagai salah satu sudut pandang untuk meninjau keadaan Anda sekarang.',
      },
      {
        question: 'Bisakah digunakan di ponsel?',
        answer:
          'Layanan ini adalah situs web yang dirancang untuk layar ponsel, jadi dapat langsung dipakai di browser ponsel. Bisa juga dibuka di Pi Browser, dan fitur “Tambahkan ke layar utama” membuatnya terbuka seperti aplikasi.',
      },
    ],
  },
  related: {
    heading: 'Panduan yang layak dibaca berikutnya',
    items: [
      {
        href: '/guide',
        title: 'Panduan penggunaan saju dan ramalan',
        description: 'Yin-yang dan lima elemen, sepuluh batang langit dan dua belas cabang bumi, empat pilar saju, dan cara memakai ramalan hari ini.',
      },
      {
        href: '/tarot-guide',
        title: 'Panduan pemula tarot',
        description: 'Simbol 22 Major Arcana dan cara membaca tarikan tiga kartu masa lalu–kini–depan.',
      },
      {
        href: '/announcements',
        title: 'Pengumuman',
        description: 'Lihat kabar fitur baru dan pembaruan layanan.',
      },
      {
        href: '/support',
        title: 'Dukungan dan kontak',
        description: 'Cara mendukung layanan dan menghubungi pengelola.',
      },
      {
        href: '/privacy',
        title: 'Kebijakan privasi',
        description: 'Lihat bagaimana informasi yang Anda masukkan ditangani.',
      },
      {
        href: '/terms',
        title: 'Ketentuan layanan',
        description: 'Janji dasar yang berlaku saat menggunakan layanan.',
      },
    ],
  },
  footer: {
    disclaimer: 'Hasil ramalan, saju, dan tarot adalah konten rujukan berdasarkan penafsiran tradisional dan tidak menjamin masa depan.',
    copyright: '© 2026 Destiny & Tarot',
  },
}
