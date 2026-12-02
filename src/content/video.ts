// Video ringkasan per level (motion graphic gaya "Kok Bisa?" + narasi, sekitar 2 menit).
// File video (.mp4, 720p) dan subtitle (.vtt) disimpan di Supabase Storage, bucket publik `materi-video`,
// supaya ukuran aplikasi tetap kecil: video baru diunduh saat diputar. Gambar sampul ada di /public/video.
// Transkrip, bab, dan pertanyaan "Coba pikir" ikut terbangun di aplikasi supaya tetap bisa dibaca saat offline.

export interface BabVideo {
  /** Detik mulai adegan di video. */
  t: number
  /** Judul pendek adegan (sama dengan teks utama di layar). */
  judul: string
}

export interface VideoMateri {
  /** Nama file di bucket tanpa ekstensi, misalnya `level-5` → level-5.mp4 dan level-5.vtt. */
  file: string
  judul: string
  /** Durasi untuk ditampilkan, misalnya "2:01". */
  durasi: string
  /** Bab per adegan, untuk lompat ke bagian tertentu. */
  bab: BabVideo[]
  /** Transkrip narasi, satu paragraf per adegan (urutannya sama dengan `bab`, ditambah penutup). */
  transkrip: string[]
  /** Pertanyaan refleksi di akhir video beserta pembahasannya. Tidak dinilai, jadi aman disimpan di klien. */
  cobaPikir: { tanya: string; jawab: string }
}

const URL_SB = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? ''
const BASE = `${URL_SB}/storage/v1/object/public/materi-video/`
/** Versi file. Naikkan angka ini setiap kali video di bucket ditimpa, supaya cache browser dan CDN ikut berganti. */
const VERSI = 2

export const videoSrc = (v: VideoMateri) => `${BASE}${v.file}.mp4?v=${VERSI}`
export const videoVtt = (v: VideoMateri) => `${BASE}${v.file}.vtt?v=${VERSI}`
export const videoPoster = (v: VideoMateri) => `/video/${v.file}-poster.jpg?v=${VERSI}`

/** Ubah detik menjadi "m:ss" untuk ditampilkan. */
export const fmtDetik = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export const V1: VideoMateri = {
  file: 'level-1',
  judul: "Pengantar Jaringan Komputer",
  durasi: '1:59',
  bab: [
    { t: 0, judul: "Kok bisa secepat itu?" },
    { t: 9, judul: "Jaringan = perangkat yang saling terhubung" },
    { t: 20, judul: "3 bahan jaringan" },
    { t: 40, judul: "PAN, LAN, MAN, WAN" },
    { t: 57, judul: "Siapa yang boleh masuk?" },
    { t: 72, judul: "> 99% data antarbenua lewat kabel laut" },
    { t: 96, judul: "Pesanmu lewat banyak jaringan" }
  ],
  transkrip: [
    "Kamu kirim pesan, centang dua muncul dalam hitungan detik, padahal temanmu ada di kota lain. Kok bisa secepat itu?",
    "Rahasianya jaringan komputer: dua perangkat atau lebih yang terhubung supaya bisa bertukar data dan berbagi sumber daya, misalnya printer atau koneksi internet.",
    "Jaringan punya tiga bahan. Perangkat akhir, seperti HP, laptop, dan server, tempat data dibuat dan dipakai. Perangkat perantara, seperti switch, router, dan access point, yang mengantar data. Dan media, jalan yang dilewati data: kabel, serat optik, atau gelombang radio.",
    "Ukuran jaringan juga beda-beda. PAN untuk satu orang, misalnya HP dan earbuds. LAN untuk satu gedung, seperti lab kampus. MAN satu kota, dan WAN antarkota bahkan antarnegara. Internet adalah WAN terbesar di dunia.",
    "Lalu siapa yang boleh masuk? Internet terbuka untuk siapa saja. Intranet hanya untuk orang dalam, misalnya portal akademik kampus. Ekstranet membuka sebagian akses untuk mitra dari luar, misalnya pemasok.",
    "Sekarang jaringan makin canggih. Data disimpan di cloud, benda sehari-hari tersambung lewat IoT, jaringan diatur lewat software dengan SDN, dan data diolah dekat penggunanya lewat edge computing. Lalu, lebih dari sembilan puluh sembilan persen data antarbenua lewat kabel di dasar laut. Di udara ada Wi-Fi tujuh dan 5G yang makin cepat.",
    "Jadi, pesanmu cepat sampai karena melewati rangkaian jaringan: dari HP, ke access point, ke router, lewat kabel sampai kota lain, lalu turun lagi ke HP temanmu. Coba pikir: berapa jaringan yang dilewati pesanmu dalam satu detik tadi?",
    "Di level berikutnya, kita lihat bentuk-bentuk jaringan dan kabel yang dipakainya."
  ],
  cobaPikir: {
    tanya: "Berapa jaringan yang dilewati pesanmu dalam satu detik tadi?",
    jawab: "Biasanya lebih dari satu: jaringan Wi-Fi rumahmu (LAN), jaringan penyedia internet, beberapa jaringan antarkota (WAN), lalu jaringan penyedia dan LAN temanmu. Internet memang jaringan dari banyak jaringan."
  }
}

export const V2: VideoMateri = {
  file: 'level-2',
  judul: "Topologi dan Media Transmisi",
  durasi: '2:09',
  bab: [
    { t: 0, judul: "Kok bisa beda?" },
    { t: 11, judul: "Topologi fisik dan logis" },
    { t: 23, judul: "Bus dan ring" },
    { t: 40, judul: "Star, mesh, tree" },
    { t: 64, judul: "UTP, maksimal 100 m" },
    { t: 82, judul: "Serat optik: data jadi cahaya" },
    { t: 95, judul: "Wi-Fi: bebas tapi bisa terganggu" },
    { t: 105, judul: "4 pertimbangan memilih media" }
  ],
  transkrip: [
    "Di satu kantor, satu kabel rusak bikin semua komputer mati. Di kantor lain, kabel rusak cuma bikin satu komputer offline. Kok bisa beda?",
    "Jawabannya ada di topologi, yaitu cara perangkat disusun dan dihubungkan. Topologi fisik adalah susunan kabelnya, sedangkan topologi logis adalah jalur yang dilewati datanya.",
    "Topologi bus memakai satu kabel utama. Murah, tapi kalau kabel utamanya putus, semua ikut mati. Topologi ring menyusun perangkat melingkar, data berputar dari satu ke yang lain, dan satu titik rusak bisa memutus lingkarannya.",
    "Topologi star menghubungkan semua perangkat ke satu switch di tengah. Kalau satu kabel rusak, hanya satu perangkat yang terganggu. Makanya hampir semua LAN sekarang memakai star. Mesh menyambungkan banyak jalur sekaligus, mahal tapi tahan putus. Tree atau hybrid menggabungkan beberapa star jadi bertingkat, cocok untuk gedung besar.",
    "Lalu kabelnya. Kabel UTP Cat5e dan Cat6 dengan konektor RJ45 paling umum di LAN, bisa sampai seratus meter. Kabel straight untuk perangkat berbeda, misalnya PC ke switch, dan crossover untuk perangkat sejenis.",
    "Untuk jarak jauh dipakai serat optik, yang mengirim data sebagai cahaya. Single-mode untuk jarak sangat jauh, multimode untuk jarak dekat seperti antargedung. Serat optik juga kebal gangguan listrik.",
    "Tanpa kabel, ada Wi-Fi yang memakai gelombang radio. Praktis dan bebas bergerak, tapi sinyalnya bisa terhalang tembok dan terganggu perangkat lain.",
    "Jadi memilih media itu soal jarak, kecepatan, biaya, dan ketahanan terhadap gangguan. Coba pikir: di kamar kosmu, kabel atau Wi-Fi yang paling masuk akal, dan kenapa?",
    "Di level berikutnya, kita bongkar perjalanan data lapis demi lapis lewat model OSI dan TCP/IP."
  ],
  cobaPikir: {
    tanya: "Di kamar kosmu, kabel atau Wi-Fi yang paling masuk akal, dan kenapa?",
    jawab: "Tidak ada satu jawaban benar. Wi-Fi praktis untuk HP dan laptop yang sering berpindah. Kabel UTP lebih stabil dan cepat untuk PC di meja atau main game. Yang penting alasanmu: jarak, kecepatan, gangguan, dan biaya."
  }
}

export const V3: VideoMateri = {
  file: 'level-3',
  judul: "Model OSI dan TCP/IP",
  durasi: '1:56',
  bab: [
    { t: 0, judul: "Kok bisa saling paham?" },
    { t: 9, judul: "Model berlapis = pembagian tugas" },
    { t: 22, judul: "7 lapisan OSI" },
    { t: 51, judul: "TCP/IP: 4 lapisan" },
    { t: 69, judul: "Enkapsulasi: data, segment, packet, frame, bit" },
    { t: 85, judul: "Protokol di lapisannya" },
    { t: 96, judul: "Sepakat pada lapisan yang sama" }
  ],
  transkrip: [
    "HP-mu buatan satu merek, servernya buatan merek lain, routernya merek lain lagi. Kok bisa semuanya saling paham?",
    "Karena semua mengikuti model berlapis, yaitu aturan bersama tentang siapa mengerjakan apa. Seperti kirim paket: ada yang mengemas, ada yang menulis alamat, ada kurir yang mengantar.",
    "Model OSI punya tujuh lapisan. Dari atas: Application, tempat aplikasi seperti browser. Presentation, mengatur format dan enkripsi. Session, menjaga sesi komunikasi. Transport, memecah data dan memastikan sampai. Network, memberi alamat IP dan memilih jalan, di sinilah router bekerja. Data Link, mengantar antarperangkat dalam satu jaringan lewat switch. Dan Physical, sinyal listrik, cahaya, atau radio.",
    "Di dunia nyata, internet memakai model TCP/IP yang lebih ringkas, empat lapisan: Application, Transport, Internet, dan Network Access. Tiga lapisan atas OSI digabung jadi Application, dan dua lapisan bawah jadi Network Access.",
    "Saat dikirim, data dibungkus lapis demi lapis. Ini namanya enkapsulasi. Di Transport jadi segment, di Network jadi packet, di Data Link jadi frame, dan di Physical jadi bit. Penerima membuka bungkusnya dengan urutan terbalik.",
    "Setiap protokol punya tempatnya. HTTP dan DNS di Application, TCP dan UDP di Transport, IP di Network, dan Ethernet di Data Link.",
    "Jadi, perangkat beda merek bisa saling paham karena semuanya sepakat pada lapisan yang sama. Coba pikir: kalau Wi-Fi diganti kabel, lapisan mana yang berubah, dan mana yang tetap?",
    "Di level berikutnya, kita turun ke lapisan Data Link: kenalan dengan MAC address dan cara switch bekerja."
  ],
  cobaPikir: {
    tanya: "Kalau Wi-Fi diganti kabel, lapisan mana yang berubah, dan mana yang tetap?",
    jawab: "Yang berubah hanya lapisan bawah: Physical dan Data Link (media dan format frame dari Wi-Fi ke Ethernet). Lapisan Network (IP), Transport, dan Application tetap sama."
  }
}

export const V4: VideoMateri = {
  file: 'level-4',
  judul: "Ethernet, MAC Address, dan Switch",
  durasi: '1:57',
  bab: [
    { t: 0, judul: "Kok bisa switch tahu?" },
    { t: 10, judul: "Data Link: frame, alamat, cek" },
    { t: 20, judul: "MAC address: 48 bit" },
    { t: 38, judul: "Isi frame Ethernet" },
    { t: 49, judul: "Forward, filter, flood" },
    { t: 69, judul: "Store-and-forward vs cut-through" },
    { t: 87, judul: "Unicast, broadcast, multicast" },
    { t: 98, judul: "Switch belajar dari frame" }
  ],
  transkrip: [
    "Satu switch bisa punya dua puluh empat port. Data dari laptop masuk, lalu keluar tepat di kabel menuju printer. Kok bisa switch tahu?",
    "Itu tugas lapisan Data Link. Lapisan ini membungkus data jadi frame, memberi alamat fisik, dan mengecek apakah ada kerusakan di jalan.",
    "Alamat fisik itu namanya MAC address, panjangnya empat puluh delapan bit, ditulis heksadesimal, misalnya 00:1A:2B:3C:4D:5E. Separuh depannya, OUI, menunjukkan pabrik pembuat kartu jaringannya.",
    "Setiap frame Ethernet berisi MAC tujuan, MAC pengirim, tipe, data, dan di ujungnya FCS, angka pemeriksa untuk mendeteksi kerusakan.",
    "Switch belajar dari frame yang lewat. Ia mencatat MAC pengirim dan port asalnya di tabel MAC. Kalau MAC tujuan sudah dikenal, frame diteruskan ke satu port saja. Kalau tujuannya ada di port yang sama, frame dibuang. Kalau belum dikenal, frame dikirim ke semua port kecuali port asal. Ini namanya flooding.",
    "Cara meneruskannya ada dua yang utama. Store-and-forward menerima frame utuh dan mengeceknya dulu, lebih aman. Cut-through langsung meneruskan begitu tahu tujuannya, lebih cepat. Ada juga fragment-free, jalan tengah yang mengecek enam puluh empat byte pertama.",
    "Di dalam LAN, frame bisa dikirim ke satu perangkat, namanya unicast, ke semua perangkat, namanya broadcast, atau ke sekelompok perangkat, namanya multicast.",
    "Jadi, switch tidak menebak. Ia belajar dari setiap frame dan makin pintar setiap detik. Coba pikir: apa yang terjadi pada tabel MAC kalau laptop dipindah ke port lain?",
    "Di level berikutnya, kita naik ke lapisan Network dan mengenal alamat IP."
  ],
  cobaPikir: {
    tanya: "Apa yang terjadi pada tabel MAC kalau laptop dipindah ke port lain?",
    jawab: "Switch belajar lagi. Begitu laptop mengirim frame dari port baru, entri MAC-nya diperbarui ke port itu. Entri lama juga hilang sendiri karena punya batas waktu (aging)."
  }
}

export const V5: VideoMateri = {
  file: 'level-5',
  judul: "IP Address (IPv4)",
  durasi: '2:38',
  bab: [
    { t: 0, judul: "Kok bisa paket nggak nyasar?" },
    { t: 11, judul: "IP address = alamat perangkat" },
    { t: 23, judul: "32 bit = 4 oktet" },
    { t: 45, judul: "/24 = 24 bit nama jalan" },
    { t: 67, judul: "network · broadcast · 127.0.0.1" },
    { t: 88, judul: "≈ 4,3 miliar (2 pangkat 32)" },
    { t: 112, judul: "NAT: privat → publik" },
    { t: 121, judul: "statis vs dinamis (DHCP)" },
    { t: 136, judul: "Setiap perangkat punya alamat" }
  ],
  transkrip: [
    "Setiap detik, miliaran paket data lalu lalang di internet. Tapi kok bisa, video yang kamu buka nyampe ke HP kamu, bukan ke HP temanmu?",
    "Jawabannya: alamat. Rumah punya alamat supaya kurir nggak salah antar. Begitu juga setiap perangkat di jaringan, punya alamat yang namanya IP address.",
    "IP versi 4 panjangnya 32 bit. Biar gampang dibaca, dipotong jadi empat bagian yang disebut oktet, lalu ditulis angka desimal dengan titik. Contohnya 192.168.1.10. Tiap oktet nilainya nol sampai 255.",
    "Alamat ini punya dua bagian. Bagian jaringan, seperti nama jalan, dan bagian host, seperti nomor rumah. Batasnya ditentukan subnet mask. Mask 255.255.255.0, atau slash 24, artinya 24 bit pertama adalah nama jalannya.",
    "Di setiap jaringan ada dua alamat yang tidak dipakai perangkat. Alamat pertama sebagai alamat jaringan, dan alamat terakhir sebagai broadcast, untuk menyapa semua perangkat sekaligus. Ada juga 127.0.0.1, loopback, alamat untuk ngobrol dengan diri sendiri.",
    "Masalahnya, alamat IPv4 cuma sekitar 4,3 miliar, padahal perangkat di dunia jauh lebih banyak. Solusinya IP privat: rentang 10, 172.16 sampai 172.31, dan 192.168 boleh dipakai ulang di rumah mana pun.",
    "Saat datanya keluar ke internet, router menukar alamat privat itu dengan satu IP publik. Proses ini namanya NAT.",
    "Lalu siapa yang membagikan alamat? Server dan printer biasanya pakai IP statis, diatur manual supaya tetap. HP dan laptop pakai IP dinamis, dibagikan otomatis oleh DHCP setiap kali tersambung.",
    "Jadi, paketmu nggak nyasar karena setiap perangkat punya alamat, dan router tahu jalannya. Coba pikir: kenapa alamat di rumahmu bisa sama persis dengan rumah tetangga, tapi internet tetap nggak bingung?",
    "Di level berikutnya, kita belajar memecah satu jaringan jadi beberapa jaringan kecil lewat subnetting."
  ],
  cobaPikir: {
    tanya: "Kenapa alamat di rumahmu bisa sama persis dengan rumah tetangga, tapi internet tetap nggak bingung?",
    jawab: "Rumah memakai IP privat, misalnya 192.168.1.x, yang hanya berlaku di dalam LAN. Saat keluar ke internet, router menggantinya dengan IP publik lewat NAT, jadi di internet alamatnya tetap unik."
  }
}

export const V6: VideoMateri = {
  file: 'level-6',
  judul: "Subnetting dan VLSM",
  durasi: '2:01',
  bab: [
    { t: 0, judul: "Kok bisa dibagi?" },
    { t: 11, judul: "Subnetting = memecah jaringan" },
    { t: 22, judul: "2^n subnet · 2^h − 2 host" },
    { t: 35, judul: "/26 = 4 subnet × 62 host" },
    { t: 55, judul: "Network ID · host · broadcast" },
    { t: 78, judul: "VLSM: mulai dari yang terbesar" },
    { t: 103, judul: "Cukup pinjam bit" }
  ],
  transkrip: [
    "Kampus cuma punya satu jaringan, tapi lab, ruang dosen, dan Wi-Fi tamu harus dipisah. Kok bisa dibagi tanpa minta alamat baru?",
    "Caranya subnetting: memecah satu jaringan besar jadi beberapa jaringan kecil. Hasilnya lebih rapi, lebih aman karena tiap ruangan terpisah, dan alamat tidak terbuang.",
    "Kuncinya meminjam bit dari bagian host. Kalau kita meminjam n bit, jumlah subnet jadi 2 pangkat n. Sisa bit host, sebut saja h, menentukan jumlah host: 2 pangkat h dikurangi 2.",
    "Contohnya 192.168.1.0/24 dijadikan /26. Kita meminjam 2 bit, jadi ada 4 subnet. Sisa bit host 6, jadi tiap subnet punya 64 dikurangi 2, yaitu 62 host.",
    "Kenapa dikurangi 2? Alamat pertama tiap subnet adalah network ID, dan alamat terakhir adalah broadcast. Subnet pertama: network ID titik 0, host titik 1 sampai titik 62, broadcast titik 63. Subnet berikutnya mulai dari titik 64, lalu titik 128, dan titik 192.",
    "Penulisan garis miring seperti /26 disebut CIDR. Kalau kebutuhan tiap ruangan berbeda, pakai VLSM: ukuran subnet disesuaikan. Mulai dari kebutuhan terbesar, misalnya lab 50 host dapat /26, ruang dosen 20 host dapat /27, dan Wi-Fi tamu 10 host dapat /28.",
    "Jadi, satu jaringan bisa dibagi rapi tanpa alamat baru, cukup dengan meminjam bit. Coba pikir: kalau lab butuh 100 host, prefiks berapa yang pas?",
    "Di level berikutnya, kita kenalan dengan IPv6 dan cara perangkat menemukan MAC address."
  ],
  cobaPikir: {
    tanya: "Kalau lab butuh 100 host, prefiks berapa yang pas?",
    jawab: "100 host butuh 2^h − 2 ≥ 100, jadi h = 7 bit host (126 host). Prefiksnya /25 (32 − 7)."
  }
}

export const V7: VideoMateri = {
  file: 'level-7',
  judul: "IPv6, ARP, dan Neighbor Discovery",
  durasi: '2:28',
  bab: [
    { t: 0, judul: "Alamat bisa habis?" },
    { t: 14, judul: "IPv6: 128 bit" },
    { t: 25, judul: "2001:db8::1" },
    { t: 57, judul: "Global · link-local · loopback · multicast" },
    { t: 75, judul: "Statis · SLAAC · DHCPv6" },
    { t: 88, judul: "ARP: IP → MAC" },
    { t: 106, judul: "Neighbor Discovery" },
    { t: 124, judul: "IPv4 dan IPv6 berdampingan" }
  ],
  transkrip: [
    "Alamat IPv4 cuma sekitar 4,3 miliar, padahal perangkat yang tersambung ke internet sekarang jauh lebih banyak. Kok bisa alamat sampai habis, dan apa penggantinya?",
    "Penggantinya IPv6, panjangnya 128 bit. Jumlah alamatnya 2 pangkat 128, angka sepanjang 39 digit.",
    "IPv6 ditulis dalam delapan kelompok heksadesimal, dipisah titik dua. Contohnya 2001:0db8:0000:0000:0000:0000:0000:0001. Panjang, ya? Ada dua aturan menyingkat: nol di depan tiap kelompok boleh dihapus, dan deretan kelompok nol boleh diganti dua titik dua, tapi cuma sekali. Hasilnya: 2001:db8::1.",
    "Jenis alamatnya: global unicast untuk internet, link-local yang diawali fe80 untuk satu jaringan lokal, ::1 sebagai loopback, dan multicast untuk mengirim ke sekelompok perangkat. IPv6 tidak punya broadcast.",
    "Cara mendapat alamatnya ada tiga: diatur statis, dibuat sendiri oleh perangkat lewat SLAAC berdasarkan info dari router, atau dibagikan server DHCPv6.",
    "Lalu, kalau sudah tahu IP tujuan di LAN yang sama, gimana caranya tahu MAC address-nya? Di IPv4 pakai ARP. Perangkat bertanya lewat broadcast: siapa yang punya IP ini? Pemiliknya menjawab langsung lewat unicast, lalu jawabannya disimpan di tabel ARP.",
    "Di IPv6, tugas ini dikerjakan Neighbor Discovery lewat pesan ICMPv6 dan multicast. Neighbor Solicitation dan Neighbor Advertisement untuk mencari MAC, Router Solicitation dan Router Advertisement untuk menemukan router.",
    "Jadi, alamat IPv4 habis karena perangkat terus bertambah, dan IPv6 hadir dengan ruang alamat yang sangat besar. Coba pikir: kenapa sampai sekarang IPv4 dan IPv6 masih dipakai berdampingan?",
    "Di level berikutnya, kita lihat bagaimana router memilih jalan lewat routing statis dan dinamis."
  ],
  cobaPikir: {
    tanya: "Kenapa sampai sekarang IPv4 dan IPv6 masih dipakai berdampingan?",
    jawab: "Peralihan dilakukan bertahap. Banyak perangkat dan aplikasi lama hanya mendukung IPv4, dan mengganti semuanya sekaligus mahal. Jadi jaringan memakai keduanya sekaligus (dual stack), sementara NAT memperpanjang umur IPv4."
  }
}

export const V8: VideoMateri = {
  file: 'level-8',
  judul: "Routing Statis dan Dinamis",
  durasi: '2:10',
  bab: [
    { t: 0, judul: "Jalan mana yang diambil?" },
    { t: 8, judul: "Router: antarjaringan" },
    { t: 22, judul: "Connected · static · dynamic · default" },
    { t: 41, judul: "Statis: sederhana tapi kaku" },
    { t: 53, judul: "RIP: hop · OSPF: cost" },
    { t: 75, judul: "Prefix · AD · metric" },
    { t: 103, judul: "Lompatan demi lompatan" }
  ],
  transkrip: [
    "Dari Jakarta ke server di Singapura ada banyak jalur. Kok bisa paket tahu jalan mana yang harus diambil?",
    "Itu tugas router. Setiap router punya tabel routing, semacam peta berisi jaringan tujuan dan ke mana paket harus diteruskan. Beda dengan switch yang mengantar frame di dalam satu jaringan, router menghubungkan jaringan yang berbeda.",
    "Isi tabel routing datang dari tiga sumber: jaringan yang terhubung langsung ke port router, rute statis yang ditulis admin, dan rute dinamis yang dipelajari dari router lain. Ada juga default route 0.0.0.0/0, jalan cadangan saat tidak ada rute lain yang cocok.",
    "Routing statis ditulis manual. Kelebihannya sederhana, aman, dan ringan. Kekurangannya, repot untuk jaringan besar dan tidak bisa menyesuaikan diri kalau ada jalur yang putus.",
    "Routing dinamis membuat router saling bertukar informasi. Ada dua keluarga. Distance vector, contohnya RIP, memilih jalur dengan hop paling sedikit. Link-state, contohnya OSPF, memetakan seluruh jaringan lalu menghitung cost dari bandwidth, jadi jalur cepat lebih diutamakan walaupun lebih panjang.",
    "Kalau ada beberapa rute ke tujuan yang sama, router punya tiga aturan. Pertama, longest prefix match: pilih rute dengan prefiks paling panjang, yang paling spesifik. Kedua, administrative distance: kalau rute datang dari sumber berbeda, pilih sumber yang paling dipercaya, misalnya rute statis lebih dipercaya daripada OSPF. Ketiga, metric: dari sumber yang sama, pilih yang biayanya paling kecil.",
    "Jadi, paket tidak menebak jalan. Setiap router membaca tabelnya dan memilih langkah berikutnya, lompatan demi lompatan. Coba pikir: kalau jalur cepat di OSPF tiba-tiba putus, apa yang terjadi pada tabel routing?",
    "Di level berikutnya, kita lihat layanan yang bekerja di atasnya: TCP, UDP, DNS, DHCP, dan HTTP."
  ],
  cobaPikir: {
    tanya: "Kalau jalur cepat di OSPF tiba-tiba putus, apa yang terjadi pada tabel routing?",
    jawab: "OSPF mendeteksi link yang putus, router bertukar informasi lagi, dan jalur dihitung ulang. Rute lewat jalur cepat hilang dari tabel dan diganti jalur lain dengan cost terkecil berikutnya. Kalau rutenya statis, rute itu tetap ada sampai admin mengubahnya."
  }
}

export const V9: VideoMateri = {
  file: 'level-9',
  judul: "TCP, UDP, DNS, DHCP, dan HTTP",
  durasi: '2:01',
  bab: [
    { t: 0, judul: "Kok bisa langsung muncul?" },
    { t: 12, judul: "DHCP: D-O-R-A" },
    { t: 24, judul: "DNS: nama → IP" },
    { t: 37, judul: "IP + port = socket" },
    { t: 60, judul: "TCP: andal" },
    { t: 73, judul: "UDP: cepat" },
    { t: 85, judul: "HTTPS terenkripsi" },
    { t: 98, judul: "Satu Enter, banyak layanan" }
  ],
  transkrip: [
    "Kamu mengetik jarecom.vercel.app, tekan Enter, dan halamannya muncul dalam sekejap. Kok bisa? Di balik itu ada beberapa layanan yang bekerja bareng.",
    "Pertama, waktu tersambung ke Wi-Fi, HP-mu dapat alamat IP otomatis dari DHCP lewat empat langkah: Discover, Offer, Request, dan Acknowledge.",
    "Kedua, komputer tidak paham nama domain. DNS menerjemahkan nama tadi menjadi alamat IP, seperti buku telepon. Hasilnya disimpan sementara di cache, jadi kunjungan berikutnya lebih cepat.",
    "Ketiga, lapisan Transport memastikan data sampai ke aplikasi yang tepat lewat nomor port. Gabungan alamat IP dan port disebut socket. Port yang umum: 22 untuk SSH, 53 DNS, 67 dan 68 DHCP, 80 HTTP, dan 443 HTTPS.",
    "TCP itu andal dan berorientasi koneksi. Ia membuka koneksi lewat three-way handshake: SYN, SYN-ACK, ACK. Data diberi nomor urut, dan yang hilang dikirim ulang.",
    "UDP lebih cepat karena tanpa koneksi dan tanpa jaminan. Cocok untuk video call, game online, dan pertanyaan DNS, di mana kecepatan lebih penting daripada satu paket yang hilang.",
    "Terakhir, browser mengirim permintaan HTTP, dan server membalas dengan respons berisi halaman. Kalau memakai HTTPS, semua isinya dienkripsi, jadi tidak bisa dibaca orang di tengah jalan.",
    "Jadi, satu ketukan Enter menggerakkan DHCP, DNS, TCP, dan HTTP sekaligus. Coba pikir: kalau DNS mati, apakah kamu masih bisa membuka situs dengan mengetik alamat IP-nya langsung?",
    "Di level berikutnya, kita bahas cara menjaga jaringan tetap aman, termasuk jaringan Wi-Fi."
  ],
  cobaPikir: {
    tanya: "Kalau DNS mati, apakah kamu masih bisa membuka situs dengan mengetik alamat IP-nya langsung?",
    jawab: "Sering bisa, karena DNS hanya menerjemahkan nama menjadi IP. Tapi banyak situs berbagi satu server dan memakai HTTPS yang terikat ke nama domain, jadi membuka lewat IP bisa gagal atau memunculkan peringatan sertifikat."
  }
}

export const V10: VideoMateri = {
  file: 'level-10',
  judul: "Keamanan Jaringan dan WLAN",
  durasi: '1:59',
  bab: [
    { t: 0, judul: "Kok bisa dibaca orang?" },
    { t: 10, judul: "6 ancaman" },
    { t: 24, judul: "Confidentiality · Integrity · Availability" },
    { t: 36, judul: "Hardening" },
    { t: 51, judul: "Firewall dan ACL" },
    { t: 61, judul: "VPN: site-to-site · remote access" },
    { t: 73, judul: "WLAN aman" },
    { t: 96, judul: "Lindungi datamu" }
  ],
  transkrip: [
    "Kamu login ke akun di Wi-Fi gratis kafe. Tanpa sadar, ada orang di meja sebelah yang ikut membaca datamu. Kok bisa?",
    "Jaringan punya banyak ancaman: malware, phishing yang menipu lewat pesan palsu, DoS dan DDoS yang membanjiri server, penyadapan, man-in-the-middle yang menyelinap di tengah percakapan, dan akses tidak sah.",
    "Keamanan jaringan menjaga tiga hal yang disebut CIA: Confidentiality atau kerahasiaan, Integrity atau keutuhan, dan Availability atau ketersediaan.",
    "Langkah pertama adalah hardening perangkat: pakai password kuat, matikan layanan yang tidak dipakai, perbarui firmware, dan akses perangkat lewat SSH, bukan Telnet. Telnet mengirim teks polos, sedangkan SSH mengenkripsinya.",
    "Kedua, pasang firewall dan ACL, aturan permit dan deny yang mengizinkan atau menolak lalu lintas berdasarkan alamat dan port.",
    "Ketiga, VPN membuat terowongan terenkripsi lewat internet. Site-to-site menghubungkan dua kantor, sedangkan remote access menghubungkan satu pengguna dari mana saja ke jaringan kantor.",
    "Terakhir, WLAN. Wi-Fi mengikuti standar 802.11, yang terbaru Wi-Fi 6 dan 7. Nama jaringannya disebut SSID. Pakai enkripsi WPA3, atau minimal WPA2, pisahkan Wi-Fi tamu dari jaringan internal, dan letakkan access point supaya sinyal merata tanpa bocor jauh keluar gedung.",
    "Jadi, Wi-Fi kafe berbahaya kalau terbuka tanpa enkripsi, dan VPN serta HTTPS bisa melindungimu. Coba pikir: dari tiga huruf CIA, mana yang diserang oleh DDoS?",
    "Di level terakhir, kita gabungkan semuanya: merancang, mengelola, dan memperbaiki jaringan."
  ],
  cobaPikir: {
    tanya: "Dari tiga huruf CIA, mana yang diserang oleh DDoS?",
    jawab: "Availability. DDoS membanjiri server dengan permintaan sampai layanannya tidak bisa diakses pengguna yang sah."
  }
}

export const V11: VideoMateri = {
  file: 'level-11',
  judul: "Desain, Manajemen, dan Troubleshooting",
  durasi: '2:06',
  bab: [
    { t: 0, judul: "Kok tetap jalan?" },
    { t: 9, judul: "Mulai dari kebutuhan" },
    { t: 23, judul: "HLD dan LLD" },
    { t: 36, judul: "Akses · distribusi · inti" },
    { t: 54, judul: "SNMP · Syslog · NTP" },
    { t: 70, judul: "Troubleshooting dari bawah" },
    { t: 88, judul: "Studi kasus: lab 30 PC" },
    { t: 104, judul: "Desain · kelola · perbaiki" }
  ],
  transkrip: [
    "Ribuan mahasiswa memakai jaringan kampus setiap hari. Satu kabel putus, tapi internet tetap jalan. Kok bisa?",
    "Karena jaringannya dirancang. Desain dimulai dari analisis kebutuhan: berapa pengguna, layanan apa, dan berapa anggarannya. Lalu ditentukan topologi, tabel pengalamatan, dan perangkat yang dipakai.",
    "Hasilnya dua dokumen. Desain tingkat tinggi, atau HLD, berisi gambaran besar. Desain rinci, atau LLD, berisi detail: perangkat, port, dan alamat IP.",
    "Jaringan besar memakai desain hierarkis tiga lapisan: akses tempat perangkat pengguna tersambung, distribusi yang mengumpulkan dan menyaring, dan inti yang menjadi jalan tol berkecepatan tinggi. Setiap lapisan punya jalur cadangan, jadi satu kabel putus tidak mematikan semuanya.",
    "Setelah berjalan, jaringan dikelola: dipantau lewat SNMP, kejadian dicatat lewat Syslog, jam semua perangkat disamakan dengan NTP supaya catatan bisa dicocokkan, lalu semuanya didokumentasikan dan dirawat.",
    "Kalau ada masalah, cek dari lapisan bawah. Kabel dan lampu port dulu. Lalu ipconfig untuk melihat alamat IP, ping untuk menguji koneksi, traceroute atau tracert di Windows untuk melihat jalur, dan nslookup untuk mengecek DNS.",
    "Contohnya merancang lab kecil berisi 30 PC. Butuh satu switch 48 port, satu router ke internet, subnet /26 untuk lab, dan Wi-Fi dosen di subnet terpisah. Semua dicatat di tabel alamat, lalu diuji dengan ping.",
    "Jadi, jaringan yang tangguh lahir dari desain yang rapi, pemantauan rutin, dan troubleshooting yang runtut. Coba pikir: kalau kamu yang merancang jaringan kosmu, apa langkah pertamamu?",
    "Selamat, kamu sudah menyelesaikan semua level Jar'ecom. Sekarang kamu siap merancang jaringanmu sendiri."
  ],
  cobaPikir: {
    tanya: "Kalau kamu yang merancang jaringan kosmu, apa langkah pertamamu?",
    jawab: "Analisis kebutuhan dulu: berapa penghuni dan perangkat, dipakai untuk apa (kuliah online, streaming, game), dan berapa anggarannya. Setelah itu baru tentukan topologi, perangkat, dan tabel alamat."
  }
}

/**
 * Video per nomor level. Video dibuat untuk susunan 11 level yang baru (nama file level-N),
 * tetapi selama konten lama masih dipakai, tiap video dipasang di level lama yang topiknya sama.
 * Saat konten pindah ke susunan baru, kunci diganti mengikuti nomor file (level-N).
 */
export const VIDEO: Partial<Record<number, VideoMateri>> = {
  1: V1, // Jaringan Komputer Terkini
  2: V5, // IP Address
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

// Kata umum yang tidak membantu mencocokkan soal dengan adegan video.
const UMUM = new Set('yang dan di ke dari untuk dengan atau ini itu adalah pada dalam tidak bisa jadi juga akan lebih satu dua tiga kalau karena oleh sebagai setiap ada apa mana tersebut berikut kamu kita data jaringan'.split(' '))
const kata = (s: string) => s.toLowerCase().replace(/[^a-z0-9/]+/g, ' ').split(' ').filter((w) => w.length > 2 && !UMUM.has(w))

/**
 * Cari adegan video yang paling cocok dengan teks (soal + penjelasan kuis), untuk tombol "Tonton lagi".
 * Skor: kata penting yang sama dengan judul adegan bernilai 2, dengan narasi adegan bernilai 1. Adegan pembuka (hook)
 * tidak dipakai. Mengembalikan undefined kalau skor tertinggi kurang dari 4, supaya tidak menunjuk adegan yang keliru.
 */
export function babCocok(v: VideoMateri, teks: string): BabVideo | undefined {
  const cari = new Set(kata(teks))
  let best: BabVideo | undefined
  let skor = 3
  v.bab.forEach((b, i) => {
    if (i === 0) return
    const judul = new Set(kata(b.judul))
    const isi = new Set(kata(v.transkrip[i] ?? ''))
    let s = 0
    cari.forEach((w) => { if (judul.has(w)) s += 2; else if (isi.has(w)) s += 1 })
    if (s > skor) { skor = s; best = b }
  })
  return best
}
