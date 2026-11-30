// Video ringkasan per level (motion graphic + narasi, 60–90 detik).
// File video (.mp4) dan subtitle (.vtt) disimpan di Supabase Storage, bucket publik `materi-video`,
// supaya ukuran aplikasi tetap kecil: video baru diunduh saat diputar. Gambar sampul ada di /public/video.
// Transkrip ikut terbangun di aplikasi supaya tetap bisa dibaca saat offline.

export interface VideoMateri {
  /** Nama file di bucket tanpa ekstensi, misalnya `level-5` → level-5.mp4 dan level-5.vtt. */
  file: string
  judul: string
  /** Durasi untuk ditampilkan, misalnya "1:13". */
  durasi: string
  /** Transkrip narasi, satu paragraf per adegan. */
  transkrip: string[]
}

const URL_SB = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? ''
const BASE = `${URL_SB}/storage/v1/object/public/materi-video/`

export const videoSrc = (v: VideoMateri) => `${BASE}${v.file}.mp4`
export const videoVtt = (v: VideoMateri) => `${BASE}${v.file}.vtt`
export const videoPoster = (v: VideoMateri) => `/video/${v.file}-poster.jpg`

const IP_ADDRESS: VideoMateri = {
  file: 'level-5',
  judul: 'Apa itu IP Address?',
  durasi: '1:13',
  transkrip: [
    'Pernah kepikiran nggak, gimana pesan yang kamu kirim bisa sampai ke HP temanmu, cuma dalam hitungan detik?',
    'Di internet ada miliaran perangkat. Supaya data nggak nyasar, setiap perangkat butuh alamat yang unik. Alamat itu namanya IP Address.',
    'Gampangnya, IP Address itu mirip alamat rumah. Kurir butuh alamat yang lengkap, supaya paket sampai ke rumah yang tepat.',
    'Contohnya 192.168.1.10. Ada empat angka yang dipisah titik, dan tiap angka nilainya 0 sampai 255. Format ini namanya IPv4.',
    'Sebagian angka menunjukkan jaringannya, sisanya menunjukkan perangkatnya. Mirip nama jalan dan nomor rumah. Batasnya ditentukan oleh subnet mask.',
    'Karena jumlah alamat IPv4 terbatas, sekarang dipakai juga IPv6, yang jumlah alamatnya jauh lebih banyak.',
    'Jadi, setiap kali kamu kirim pesan, router membaca IP tujuan, lalu meneruskan paketmu langkah demi langkah sampai tiba di HP temanmu.',
    'Itu dia IP Address. Yuk lanjut belajar subnetting di Jar\'ecom!'
  ]
}

const V1: VideoMateri = {
  file: 'level-1',
  judul: "Pengantar Jaringan Komputer",
  durasi: '1:05',
  transkrip: [
    "Coba hitung, berapa perangkat yang terhubung di sekitarmu sekarang? HP, laptop, smart TV, bahkan jam tangan.",
    "Semuanya bisa saling berbagi data karena ada jaringan komputer: dua perangkat atau lebih yang terhubung untuk bertukar data dan berbagi sumber daya. Jaringan punya tiga bagian. Ada perangkat akhir, seperti HP dan laptop.",
    "Ada perangkat perantara, seperti switch, router, dan access point, yang mengatur jalannya data. Dan ada media, bisa kabel, serat optik, atau gelombang radio.",
    "Berdasarkan luasnya, jaringan di rumah atau satu gedung disebut LAN. Satu kota disebut MAN. Antarkota sampai antarnegara disebut WAN, dan internet adalah WAN terbesar di dunia. Sekarang jaringan makin canggih.",
    "Data disimpan di cloud, benda sehari-hari tersambung lewat IoT, dan internet antarbenua mengalir lewat kabel bawah laut.",
    "Di level berikutnya, kita lihat gimana perangkat-perangkat ini disusun, lewat topologi dan media transmisi."
  ]
}

const V2: VideoMateri = {
  file: 'level-2',
  judul: "Topologi dan Media Transmisi",
  durasi: '1:10',
  transkrip: [
    "Bayangkan sepuluh komputer di lab kampus. Mau dihubungkan gimana? Cara menyusunnya disebut topologi. Di topologi bus, semua perangkat berbagi satu kabel utama; murah, tapi kalau kabelnya putus, semua ikut putus.",
    "Di ring, perangkat tersambung melingkar. Yang paling sering dipakai sekarang adalah star: semua perangkat terhubung ke satu switch di tengah. Kalau satu kabel rusak, perangkat lain tetap jalan.",
    "Untuk jaringan yang harus selalu hidup, ada mesh, dengan banyak jalur cadangan. Lalu datanya lewat apa? Ada kabel tembaga UTP dengan konektor RJ45, yang paling umum di LAN.",
    "Ada serat optik, yang mengirim data dalam bentuk cahaya: sangat cepat, jangkauannya jauh, dan kebal gangguan listrik. Dan ada nirkabel, seperti Wi-Fi, yang memakai gelombang radio.",
    "Memilih media itu soal jarak, kecepatan, biaya, dan gangguan. Selanjutnya, kita pelajari aturan main pengiriman data: model OSI dan TCP/IP."
  ]
}

const V3: VideoMateri = {
  file: 'level-3',
  judul: "Model OSI dan TCP/IP",
  durasi: '1:12',
  transkrip: [
    "Waktu kamu buka sebuah situs, banyak hal terjadi dalam sekejap. Supaya perangkat dari merek yang berbeda bisa saling paham, prosesnya dibagi menjadi lapisan-lapisan dengan tugas masing-masing.",
    "Model OSI punya tujuh lapisan: Application, Presentation, Session, Transport, Network, Data Link, dan Physical.",
    "Model TCP/IP, yang dipakai internet sekarang, meringkasnya jadi empat: Application, Transport, Internet, dan Network Access.",
    "Saat dikirim, data turun dari lapisan atas ke bawah, dan tiap lapisan menambahkan informasinya sendiri. Proses ini disebut enkapsulasi. Di Transport, data menjadi segment.",
    "Di Network, ditambah alamat IP dan menjadi packet. Di Data Link, ditambah alamat MAC dan menjadi frame. Lalu di Physical, semuanya dikirim sebagai bit. Di penerima, prosesnya dibalik.",
    "Itulah kenapa router disebut bekerja di lapisan 3, dan switch di lapisan 2. Di level berikutnya, kita masuk ke lapisan Data Link: Ethernet, MAC address, dan switch."
  ]
}

/** Video Level 4 susunan baru; belum dipasang di konten lama. */
export const V4: VideoMateri = {
  file: 'level-4',
  judul: "Ethernet, MAC Address, dan Switch",
  durasi: '1:12',
  transkrip: [
    "Di dalam satu jaringan lokal, data tidak diantar pakai IP saja. Setiap kartu jaringan punya alamat fisik dari pabrik, namanya MAC address. Panjangnya 48 bit, ditulis dalam heksadesimal, misalnya AA:BB:CC:11:22:33.",
    "Data yang lewat LAN dibungkus menjadi frame Ethernet, berisi MAC tujuan, MAC pengirim, data, dan kode pemeriksa kesalahan bernama FCS. Yang mengantar frame ini adalah switch. Switch punya ingatan bernama tabel MAC.",
    "Setiap ada frame masuk, switch mencatat MAC pengirim itu ada di port mana. Kalau MAC tujuan sudah tercatat, frame dikirim hanya ke port itu. Kalau belum, switch mengirim ke semua port, lalu belajar dari balasannya.",
    "Switch juga bisa memilih cara meneruskan: store-and-forward yang memeriksa seluruh frame dulu, atau cut-through yang langsung meneruskan begitu tahu tujuannya.",
    "Berikutnya, kita naik ke lapisan 3 dan belajar pengalamatan IPv4."
  ]
}

const V6: VideoMateri = {
  file: 'level-6',
  judul: "Subnetting dan VLSM",
  durasi: '1:28',
  transkrip: [
    "Satu jaringan /24 bisa menampung 254 perangkat. Tapi gimana kalau kampus mau memisahkan jaringan lab, dosen, dan Wi-Fi tamu? Jawabannya subnetting: memecah satu jaringan besar jadi beberapa jaringan kecil.",
    "Caranya, kita meminjam bit dari bagian host. Misalnya 192.168.1.0/24 kita jadikan /26. Kita meminjam 2 bit, jadi ada 2 pangkat 2, yaitu 4 subnet.",
    "Sisa bit host-nya 6, jadi tiap subnet punya 2 pangkat 6 dikurangi 2, yaitu 62 host. Kenapa dikurangi 2? Karena alamat pertama dipakai sebagai network ID, dan alamat terakhir sebagai broadcast.",
    "Subnet pertama dimulai dari 192.168.1.0, host-nya titik 1 sampai titik 62, dan broadcast-nya titik 63. Subnet berikutnya mulai dari titik 64, dan seterusnya.",
    "Kalau kebutuhan tiap ruangan berbeda, pakai VLSM: ukuran subnet disesuaikan, mulai dari kebutuhan terbesar, supaya alamat tidak terbuang.",
    "Di level berikutnya, kita kenalan dengan IPv6 dan cara perangkat menemukan MAC address lewat ARP."
  ]
}

/**
 * Video per nomor level. Video IP Address dibuat untuk Level 5 pada susunan 11 level yang baru (file `level-5`),
 * tetapi selama konten lama masih dipakai, tiap video dipasang di level lama yang topiknya sama.
 * Saat konten pindah ke susunan baru, kunci diganti mengikuti nomor file (level-N).
 */
export const VIDEO: Partial<Record<number, VideoMateri>> = {
  1: V1, // Jaringan Komputer Terkini
  2: IP_ADDRESS, // IP Address
  3: V2, // Topologi Jaringan
  4: V3, // OSI Layer vs TCP/IP
  7: V6 // Subnetting
  // V4 (Ethernet, MAC, Switch) belum punya level di konten lama; dipasang saat pindah ke susunan baru (Level 4).
}

/** Video level ini, atau undefined. Di mode lokal (tanpa Supabase) video tidak ditampilkan karena filenya ada di Storage. */
export const getVideo = (level: number): VideoMateri | undefined => (URL_SB ? VIDEO[level] : undefined)
