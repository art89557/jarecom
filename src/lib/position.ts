// Posisi terakhir di materi (sub-topik yang sudah lolos cek) disimpan per pengguna di perangkat.
// Kunci localStorage per pengguna dan level, contoh: jarecom:pos2:<id pengguna>:3.
// Awalan pos2/cek2 sejak konten versi 2 (susunan 11 level baru), supaya posisi baca dari susunan lama tidak terbawa.
const k = (uid: string, n: number) => `jarecom:pos2:${uid}:${n}`
/** Jumlah sub-topik yang sudah lolos cek di level n (0 jika belum ada atau penyimpanan tidak tersedia). */
export const getDoneSubtopics = (uid: string, n: number): number => {
  try { return Number(localStorage.getItem(k(uid, n)) ?? 0) } catch { return 0 }
}
/** Simpan jumlah sub-topik yang sudah lolos. Galat penyimpanan (mode privat) diabaikan. */
export const setDoneSubtopics = (uid: string, n: number, v: number) => {
  try { localStorage.setItem(k(uid, n), String(v)) } catch { /* abaikan */ }
}

/** Gabungkan posisi dari server ke perangkat; yang lebih jauh menang. */
export const mergeDoneSubtopics = (uid: string, pos: Record<string, number> | null | undefined) => {
  for (const [lv, v] of Object.entries(pos ?? {})) {
    const n = Number(lv)
    if (Number.isFinite(n) && Number(v) > getDoneSubtopics(uid, n)) setDoneSubtopics(uid, n, Number(v))
  }
}

// Sub-topik yang cek pemahamannya sudah dijawab benar tapi tombol Lanjut belum ditekan (misalnya pindah menu dulu).
const ck = (uid: string, n: number) => `jarecom:cek2:${uid}:${n}`
/** Indeks sub-topik yang ceknya sudah benar dan belum dilanjutkan, atau -1. */
export const getAnsweredCheck = (uid: string, n: number): number => {
  try { const v = localStorage.getItem(ck(uid, n)); return v === null ? -1 : Number(v) } catch { return -1 }
}
/** Catat cek sub-topik idx sudah benar; idx = -1 menghapus catatan. */
export const setAnsweredCheck = (uid: string, n: number, idx: number) => {
  try { if (idx < 0) localStorage.removeItem(ck(uid, n)); else localStorage.setItem(ck(uid, n), String(idx)) } catch { /* abaikan */ }
}

// Video ringkasan level sudah ditonton sampai akhir atau transkripnya sudah dibaca. Syarat membuka sub-topik 1
// di level yang belum dimulai. Disimpan di perangkat saja (tidak memberi XP, tidak mengubah skema).
const vk = (uid: string, n: number) => `jarecom:vid2:${uid}:${n}`
/** Apakah video level n sudah dituntaskan di perangkat ini. */
export const getVideoDone = (uid: string, n: number): boolean => {
  try { return localStorage.getItem(vk(uid, n)) === '1' } catch { return true }
}
/** Tandai video level n sudah dituntaskan. */
export const setVideoDone = (uid: string, n: number) => {
  try { localStorage.setItem(vk(uid, n), '1') } catch { /* abaikan */ }
}
/** Sub-topik 1 masih terkunci menunggu video: level punya video, belum ada sub-topik yang dilewati, materi belum selesai, dan video belum dituntaskan. */
export const videoLocks = (uid: string, n: number, hasVideo: boolean, levelDone: boolean): boolean =>
  hasVideo && !levelDone && getDoneSubtopics(uid, n) === 0 && !getVideoDone(uid, n)
