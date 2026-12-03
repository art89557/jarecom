// Isi halaman Kredit (/kredit): tim, sumber, dan keterangan aplikasi.
// Semua teks ada di sini supaya mudah diubah tanpa menyentuh tampilan.

/** Anggota tim. `nim` dan `foto` boleh kosong; kalau kosong, bagian itu tidak ditampilkan / diganti inisial. */
export interface Anggota {
  nama: string
  nim?: string
  role: string
  /** Alamat gambar di folder public, mis. '/tim/rafif.jpg'. Kosong = tampil inisial nama. */
  foto?: string
}

/** Tim pengembang (urutan sama dengan slide kelompok). Foto ada di public/tim/ (persegi 256 px). */
export const TIM: Anggota[] = [
  { nama: 'Ahmad Rafif Taufiqurrahman', nim: '1152800016', role: 'Project Manager', foto: '/tim/rafif.jpg' },
  { nama: 'Muhamad Ikbar Tikanto', nim: '1152800011', role: 'Programmer', foto: '/tim/ikbar.jpg' },
  { nama: 'Muhammad Arik Hadi Sucahyo', nim: '1152800017', role: 'Analis', foto: '/tim/arik.jpg' },
  { nama: 'Ibrahim Hafid Hatim', nim: '1152800006', role: 'Designer', foto: '/tim/hafid.jpg' }
]

/** Dosen yang dicantumkan di halaman Kredit. */
export interface Dosen { nama: string; nidn: string; peran: string }

/** Dosen pengampu mata kuliah terkait. */
export const DOSEN: Dosen[] = [
  { nama: 'Melani Indriasari, S.T., M.Kom.', nidn: '0309088101', peran: 'Dosen pengampu Interaksi Manusia dan Komputer' },
  { nama: 'Sunarto, S.Kom, M.Kom.', nidn: '0307066502', peran: 'Dosen pengampu Jaringan Komputer (acuan materi)' }
]

/** Satu kelompok sumber: judul kecil dan daftar butir. */
export interface Sumber { judul: string; butir: string[] }

/** Daftar sumber dan referensi, dikelompokkan. */
export const SUMBER: Sumber[] = [
  {
    judul: 'Kurikulum dan materi',
    butir: [
      'RPS Jaringan Komputer (IF432103), Program Studi Teknik Informatika, 3 SKS, semester 4: acuan capaian belajar.',
      'RPS Computer Networks Universitas Pembangunan Jaya 2025 (acuan Cisco CCNAv7 Introduction to Networks) dan RPS Jaringan Komputer Universitas Negeri Surabaya 2026: acuan susunan 11 level versi 2.',
      'Materi kuliah Jaringan Komputer (P-01 sampai P-11, slide dan PDF): sumber contoh soal dan sebagian penjelasan.'
    ]
  },
  {
    judul: 'Pustaka (menurut RPS)',
    butir: [
      'Kurose, J. F. dan Ross, K. W. (2012). Computer Networking: A Top-Down Approach, edisi ke-6. Addison-Wesley.',
      'Palmer, M. (2013). Hands-on Networking Fundamentals. Cengage Learning.',
      'Structured Computer Organization. Prentice-Hall India.'
    ]
  },
  {
    judul: 'Aset',
    butir: [
      'Logo Jar’ecom, maskot Netty, ikon, dan suara efek: dibuat oleh tim pengembang.',
      'Font: Space Grotesk dan Inter (Google Fonts, SIL Open Font License).'
    ]
  },
  {
    judul: 'Teknologi',
    butir: [
      'React, TypeScript, Vite, Tailwind CSS, React Router, dan Howler.js (suara).',
      'Supabase untuk akun dan penyimpanan kemajuan; service worker (vite-plugin-pwa) agar bisa dipasang sebagai aplikasi.'
    ]
  }
]

/** Versi aplikasi. Samakan dengan "version" di package.json bila diubah. */
export const VERSI = '2.2.0'

/** Riwayat perubahan, terbaru di atas. */
export const CHANGELOG: { tanggal: string; isi: string }[] = [
  { tanggal: '2 Des 2026', isi: 'Versi 2.2.0. Tampilan baru bergaya tebal: tombol, kartu, dan pilihan jawaban kini punya alas di bawahnya dan turun saat ditekan, bar atas berisi kartu XP dan Level, dan titik-titik di peta Materi tersambung kabel yang berubah biru sesuai kemajuanmu. Tombol lanjut berubah hijau setelah jawaban benar. Bar atas di HP kini berisi kartu Level, XP, dan Lencana. Peta level di Beranda memakai titik tebal di atas rel. Progres, Profil, dan Bantuan ditata ulang: kartu angka dan lencana di Progres, kartu profil biru dan pengaturan ringkas di Profil, serta pertanyaan umum yang bisa dibuka-tutup di Bantuan. Layar Materi selesai dan Hasil kuis kini memakai pola yang sama (judul, pil XP atau skor, kartu progres, tombol penuh). Daftar kuis berupa baris dengan lencana, filter tanpa digeser, kartu Lab dan Simulasi dua kolom, Kalkulator Subnet punya tombol prefix cepat, dan halaman Masuk, Daftar, Cek email, serta Lupa kata sandi ditata ulang. Nama level di peta panas Progres dan rekomendasi Simulasi di Beranda disesuaikan dengan 11 level baru.' },
  { tanggal: '2 Des 2026', isi: 'Versi 2.1.0. Aplikasi kini dibuka dengan animasi logo singkat. Awal pemakaian dibuat lebih singkat: dua slide perkenalan lalu satu soal contoh untuk dicoba sebelum mendaftar, formulir Daftar punya tombol tampilkan kata sandi dan pesan galat yang lebih jelas, dan setelah mendaftar ada halaman Cek email dengan tombol kirim ulang. Tautan di email langsung membuka Level 1. Tur aplikasi dipendekkan menjadi 4 langkah dan baru muncul setelah sub-topik pertama selesai. Bantuan ditambah bagian Menu akun, Tampilan, dan Pasang aplikasi.' },
  { tanggal: '2 Des 2026', isi: 'Versi 2.0.0. Materi disusun ulang menjadi 11 level baru mengikuti RPS terbaru: Ethernet dan switch, IPv6 dan ARP, serta TCP, UDP, DNS, DHCP, dan HTTP kini punya level sendiri. Setiap level dibuka dengan video ringkasan (bab, subtitle, transkrip, dan pertanyaan Coba pikir) yang perlu ditonton atau dibaca transkripnya sebelum sub-topik 1, setiap sub-topik punya gambar penjelas dengan teks yang lebih ringkas, dan semua kuis diganti. Karena susunan level berubah, progres belajar dimulai ulang dari Level 1.' },
  { tanggal: '28 Nov 2026', isi: 'Materi Level 9 (VPN) dan Level 10 (Manajemen Jaringan) disesuaikan dengan slide kuliah, termasuk soal kuisnya. Misi Lab yang selesai kini tersimpan di akun sehingga ikut pindah perangkat. Di ponsel, misi Lab memberi ruang lebih luas untuk area kerja. Aplikasi kini memberi tahu saat versi baru tersedia.' },
  { tanggal: '28 Nov 2026', isi: 'Semua 11 level kini punya Penjelasan lengkap; Level 8 sampai 11 (Routing, VPN, Manajemen Jaringan, Keamanan) ditambah contoh soal RIP dan RSA. Bar atas kini selalu menampilkan judul bagian (misalnya Lab: Rakit, Lab: Simulasi, Progres: Ringkasan).' },
  { tanggal: '28 Nov 2026', isi: 'Penjelasan lengkap dan contoh soal bertahap kini juga ada di Level 4 sampai 7 (OSI dan TCP/IP, Physical Layer, Netmask, Subnetting).' },
  { tanggal: '28 Nov 2026', isi: 'Materi Level 1 sampai 3 kini punya Penjelasan lengkap (cara kerja, analogi, contoh nyata, istilah penting) dan contoh soal langkah demi langkah, menindaklanjuti masukan bahwa penjelasan materi terlalu singkat. Level 3 mendapat sub-topik baru Klasifikasi jaringan komputer.' },
  { tanggal: '28 Nov 2026', isi: 'Tombol kembali kini mengingat asal: dari Simulasi atau Lab bisa kembali ke sub-topik materi atau Beranda yang tadi dibuka. Sub-topik di peta Materi membuka sub-topik yang dipilih.' },
  { tanggal: '27 Nov 2026', isi: 'Halaman Kredit kini mencantumkan dosen pengampu mata kuliah IMK dan Jaringan Komputer.' },
  { tanggal: '27 Nov 2026', isi: 'Versi 1.0.0 (rilis final IMK). Tampilan baru: Netty beranimasi, menu 5 item dengan menu akun, jalur Materi, gambar di Lab dan Simulasi, mode gelap, dan ukuran teks.' },
  { tanggal: '27 Nov 2026', isi: 'Lab lebih ramah pemula: tur Lab 5 langkah, alat muncul bertahap sesuai misi (tombol Semua alat), Undo, dan pekerjaan tersimpan otomatis. Materi dan kuis tidak kehilangan progres saat pindah menu.' },
  { tanggal: '27 Nov 2026', isi: 'Keamanan dan kelayakan: jawaban kuis dikunci di server, hapus akun, header keamanan, perbaikan kontras, dan pembaruan alat pengembangan.' },
  { tanggal: '26 Nov 2026', isi: 'Lab Topologi gaya Packet Tracer: 12 misi (topologi, kabel, hub vs switch, IP dan subnet, router, troubleshooting, proyek kantor), menu Simulasi (5 gambar interaktif), bar atas yang menempel dan seragam, halaman Kredit, dan menu samping yang lebih lega.' },
  { tanggal: '25 Nov 2026', isi: 'Komentar penjelas di seluruh kode agar mudah dibaca.' },
  { tanggal: '22 Nov 2026', isi: 'Persen level di Peta ikut menghitung sub-topik yang sudah selesai.' },
  { tanggal: '21 Nov 2026', isi: 'Suara efek, suara panduan tur, halaman atur kata sandi baru, dan menyimpan posisi baca di akun.' },
  { tanggal: '21 Nov 2026', isi: 'Rilis awal: 11 level materi dan kuis, XP, lencana, tur panduan, dan halaman Bantuan.' }
]
