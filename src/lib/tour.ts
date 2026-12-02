// Langkah tur panduan. Teks yang sama dipakai di halaman Bantuan.
/** Satu langkah tur: `target` cocok dengan atribut data-tour pada elemen yang disorot. */
export interface TourStep { target: string; title: string; body: string }

/** Daftar langkah tur aplikasi versi 2 (4 langkah), urut dari awal sampai akhir. Muncul otomatis sekali untuk akun baru
 *  setelah sub-topik pertama Level 1 selesai (lihat shouldAutoTour di lib/onboarding.ts); bisa diulang dari Bantuan.
 *  Rekaman suara: public/voice/tur-1.mp3 sampai tur-4.mp3 (jika belum ada, memakai suara bawaan perangkat). */
export const TOUR_STEPS: TourStep[] = [
  { target: 'lanjut', title: 'Lanjut dari sini', body: 'Kartu biru selalu membawamu ke sub-topik berikutnya. Kamu baru saja menyelesaikan yang pertama.' },
  { target: 'bar', title: 'XP dan level', body: 'Selesaikan materi untuk +20 XP, lulus kuis untuk +50 XP, dan dapat bonus +20 XP untuk skor 100.' },
  { target: 'nav-lab', title: 'Rakit jaringan di Lab', body: '12 misi seperti Cisco Packet Tracer. Misi pertama tiap kelompok bisa langsung dicoba.' },
  { target: 'nav-progres', title: 'Pantau kemajuanmu', body: 'Lihat XP, lencana tiap level yang lulus, dan riwayat belajarmu. Tur ini bisa diulang dari Bantuan.' }
]

/** Elemen sasaran yang sedang terlihat (menu ada dua: samping dan bawah). */
export function findTarget(name: string): HTMLElement | null {
  const all = document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)
  for (const el of all) {
    const r = el.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) return el
  }
  return null
}

// ===== Tur Lab =====
/** Tur singkat halaman misi Lab: muncul sekali saat pertama membuka misi, bisa diulang dari tombol Tur. */
export const LAB_TOUR_STEPS: TourStep[] = [
  { target: 'lab-palet', title: 'Palet perangkat', body: 'Di sini ada perangkat dan kabel. Pilih kategori Network Devices atau End Devices, lalu pilih perangkatnya.' },
  { target: 'lab-area', title: 'Area kerja', body: 'Setelah memilih perangkat, ketuk area kerja untuk menaruhnya. Ketuk perangkat untuk mengisi IP, seret untuk memindah.' },
  { target: 'lab-kabel', title: 'Sambungkan kabel', body: 'Buka Connections, pilih kabel, lalu ketuk dua perangkat yang mau disambung. Kabel Automatic memilih jenis yang tepat.' },
  { target: 'lab-pdu', title: 'Uji dengan ping', body: 'Add Simple PDU mengirim ping: ketuk PC pengirim lalu PC tujuan. Hasilnya muncul di PDU List.' },
  { target: 'lab-ins', title: 'Ikuti Instructions', body: 'Langkah misi dan Completion ada di sini. Salah langkah? Tekan Undo atau Ctrl+Z. Tur ini bisa diulang dari tombol Tur.' }
]

const labKey = (uid: string) => `jarecom:tur-lab:${uid}`
/** Sudah pernah melihat tur Lab di perangkat ini? */
export const labTourSeen = (uid: string): boolean => {
  try { return localStorage.getItem(labKey(uid)) === '1' } catch { return true }
}
/** Catat bahwa tur Lab sudah dilihat di perangkat ini. */
export const markLabTourSeen = (uid: string) => {
  try { localStorage.setItem(labKey(uid), '1') } catch { /* abaikan */ }
}

/** Pesan Netty di misi yang pertama kali memunculkan alat baru (lihat missionTools di lib/lab.ts). */
export const NEW_TOOL_TIPS: Record<number, string> = {
  7: 'Alat baru: kabel Copper Straight-Through dan Cross-Over. Cek di Connections ya.',
  8: 'Alat baru: Hub, dan tombol Simulation untuk melihat paket berjalan pelan.',
  10: 'Alat baru: Router, untuk menghubungkan dua jaringan yang berbeda.'
}
