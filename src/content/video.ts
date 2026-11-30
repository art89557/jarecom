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

/**
 * Video per nomor level. Video IP Address dibuat untuk Level 5 pada susunan 11 level yang baru (file `level-5`),
 * tetapi selama konten lama masih dipakai, topik IP Address ada di Level 2, jadi untuk sementara dipasang di sana.
 * Saat konten pindah ke susunan baru, ganti kuncinya menjadi 5.
 */
export const VIDEO: Partial<Record<number, VideoMateri>> = {
  2: IP_ADDRESS
}

/** Video level ini, atau undefined. Di mode lokal (tanpa Supabase) video tidak ditampilkan karena filenya ada di Storage. */
export const getVideo = (level: number): VideoMateri | undefined => (URL_SB ? VIDEO[level] : undefined)
