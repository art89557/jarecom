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

export const V7: VideoMateri = {
  file: 'level-7',
  judul: "IPv6, ARP, dan Neighbor Discovery",
  durasi: '1:28',
  transkrip: [
    "Alamat IPv4 cuma sekitar 4,3 miliar, dan sudah lama mulai habis. Penggantinya adalah IPv6, dengan panjang 128 bit. Ditulis dalam delapan kelompok heksadesimal, misalnya 2001:0db8, lalu deretan nol, sampai 0001. Panjang, ya?",
    "Makanya ada aturan menyingkat: nol di depan tiap kelompok boleh dihapus, dan deretan kelompok nol boleh diganti dua titik dua, cukup sekali. Hasilnya: 2001:db8::1. Ada beberapa jenis alamat IPv6.",
    "Global unicast untuk internet, link-local yang diawali fe80 untuk komunikasi di satu jaringan lokal, dan ::1 sebagai loopback. Sekarang, kalau sudah tahu IP tujuan di LAN yang sama, gimana caranya tahu MAC address-nya?",
    "Di IPv4, perangkat bertanya lewat ARP: siapa yang punya IP ini? Kirimkan MAC-mu. Pertanyaannya dikirim broadcast, jawabannya dikirim langsung, lalu disimpan di tabel ARP.",
    "Di IPv6, tugas ini diambil alih Neighbor Discovery, yang memakai pesan ICMPv6 dan multicast. Berikutnya, kita lihat gimana router memilih jalan lewat routing statis dan dinamis."
  ]
}

const V8: VideoMateri = {
  file: 'level-8',
  judul: "Routing Statis dan Dinamis",
  durasi: '1:12',
  transkrip: [
    "Setiap paket yang keluar dari jaringanmu harus melewati router. Router memutuskan arah lewat tabel routing, semacam peta berisi jaringan tujuan dan ke mana harus diteruskan. Isi tabel itu datang dari tiga sumber. Pertama, jaringan yang terhubung langsung.",
    "Kedua, routing statis, yang ditulis manual oleh admin: sederhana dan aman, tapi repot kalau jaringannya besar atau ada jalur yang putus. Ketiga, routing dinamis, di mana router saling bertukar informasi dan menyesuaikan rutenya sendiri.",
    "Contohnya RIP, yang memilih jalur dengan lompatan paling sedikit, dan OSPF, yang menghitung biaya berdasarkan kecepatan link, jadi lebih cocok untuk jaringan besar.",
    "Kalau tidak ada rute yang cocok, router memakai default route, yang biasanya mengarah ke internet. Kalau ada beberapa rute yang cocok, router memilih yang paling spesifik, atau prefiks terpanjang.",
    "Di level berikutnya, kita naik ke lapisan Transport dan layanan yang kamu pakai setiap hari: TCP, UDP, DNS, DHCP, dan HTTP."
  ]
}

export const V9: VideoMateri = {
  file: 'level-9',
  judul: "TCP, UDP, DNS, DHCP, dan HTTP",
  durasi: '1:15',
  transkrip: [
    "Kamu mengetik jarecom.vercel.app, dan beberapa detik kemudian halamannya muncul. Di balik itu ada beberapa layanan yang bekerja bareng.",
    "Pertama, waktu HP-mu tersambung ke Wi-Fi, ia meminta alamat IP lewat DHCP, dengan empat langkah: Discover, Offer, Request, dan Acknowledge.",
    "Kedua, komputer tidak paham nama domain, jadi DNS menerjemahkan nama tadi menjadi alamat IP, seperti buku telepon internet. Lalu datanya diantar oleh lapisan Transport. Ada dua pilihan.",
    "TCP itu andal: sebelum kirim, ia membuka koneksi lewat three-way handshake, SYN, SYN-ACK, ACK, lalu memastikan semua data sampai berurutan. UDP lebih cepat tapi tanpa jaminan, cocok untuk video call dan game.",
    "Supaya data masuk ke aplikasi yang tepat, setiap layanan punya nomor port: 53 untuk DNS, 80 untuk HTTP, dan 443 untuk HTTPS, versi aman yang terenkripsi. Di level berikutnya, kita bahas cara menjaga jaringan tetap aman, termasuk jaringan Wi-Fi."
  ]
}

const V10: VideoMateri = {
  file: 'level-10',
  judul: "Keamanan Jaringan dan WLAN",
  durasi: '1:16',
  transkrip: [
    "Jaringan yang lancar belum tentu aman. Ancamannya macam-macam: malware, phishing, serangan DDoS yang membanjiri server, sampai penyadapan data di jaringan yang sama.",
    "Keamanan jaringan menjaga tiga hal yang disebut CIA: kerahasiaan, keutuhan, dan ketersediaan data.",
    "Langkah pertama adalah hardening: pakai password yang kuat, matikan layanan yang tidak dipakai, perbarui firmware, dan akses perangkat lewat SSH, bukan Telnet, karena SSH mengenkripsi semua yang kamu ketik.",
    "Kedua, pasang firewall dan ACL, aturan yang mengizinkan atau menolak lalu lintas berdasarkan alamat dan port. Ketiga, untuk akses dari luar, pakai VPN, yang membuat terowongan terenkripsi lewat internet.",
    "Wi-Fi perlu perhatian khusus, karena sinyalnya bisa ditangkap siapa saja di sekitar. Pakai enkripsi WPA3, atau minimal WPA2, dengan password yang kuat, dan pisahkan Wi-Fi tamu dari jaringan internal.",
    "Di level terakhir, kita gabungkan semuanya: merancang, mengelola, dan memperbaiki jaringan."
  ]
}

const V11: VideoMateri = {
  file: 'level-11',
  judul: "Desain, Manajemen, dan Troubleshooting",
  durasi: '1:10',
  transkrip: [
    "Sekarang kamu sudah tahu potongan-potongannya. Saatnya merangkai jaringan yang utuh. Desain dimulai dari kebutuhan: berapa pengguna, layanan apa, dan berapa anggarannya.",
    "Dari situ kita buat desain tingkat tinggi, gambaran besar topologinya, lalu desain rinci: perangkat apa, port mana, dan tabel alamat IP untuk tiap subnet.",
    "Jaringan yang lebih besar dibuat berlapis: akses, distribusi, dan inti, dengan jalur cadangan supaya tidak ada satu titik yang bikin semuanya mati. Setelah jalan, jaringan perlu dikelola: dipantau dengan SNMP, dicatat lewat log, didokumentasikan, dan dirawat.",
    "Kalau ada masalah, lakukan troubleshooting dari lapisan bawah. Cek kabel dan lampu port. Cek alamat IP dengan ipconfig. Uji koneksi dengan ping, telusuri jalurnya dengan traceroute, dan cek DNS dengan nslookup.",
    "Dengan begitu, kamu siap merancang jaringanmu sendiri. Selamat, kamu sudah menyelesaikan semua level Jar'ecom!"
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
  7: V6, // Subnetting
  8: V8, // Protokol Routing
  9: V10, // VPN (bagian dari Keamanan Jaringan dan WLAN)
  10: V11, // Manajemen Jaringan
  11: V10 // Desain Keamanan
  // V4 (Ethernet, MAC, Switch), V7 (IPv6, ARP), dan V9 (TCP, UDP, DNS, DHCP, HTTP) belum punya level di konten lama; dipasang saat pindah ke susunan baru.
}

/** Video level ini, atau undefined. Di mode lokal (tanpa Supabase) video tidak ditampilkan karena filenya ada di Storage. */
export const getVideo = (level: number): VideoMateri | undefined => (URL_SB ? VIDEO[level] : undefined)
