// Penanda onboarding versi 2 (sekali tampil, per pengguna, di perangkat) dan penahan peristiwa pasang aplikasi.
// Tidak menyentuh XP atau skema. Hanya pengguna yang mendaftar di v2 (User.baru) yang melihat sambutan, perayaan,
// tur otomatis, dan ajakan pasang; pengguna lama tidak terganggu.

const get = (k: string): string | null => { try { return localStorage.getItem(k) } catch { return null } }
const put = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* abaikan */ } }

type Flag = 'sambutan' | 'perayaan' | 'pasang'
const fk = (f: Flag, uid: string) => `jarecom:onb2:${f}:${uid}`
/** Penanda sekali tampil sudah tercatat? */
export const seen = (f: Flag, uid: string): boolean => get(fk(f, uid)) === '1'
/** Catat penanda sekali tampil. */
export const markSeen = (f: Flag, uid: string) => put(fk(f, uid), '1')

// ===== Slide perkenalan di Splash (per perangkat, bukan per akun) =====
const IK = 'jarecom:intro2'
/** Perangkat ini sudah melihat slide perkenalan atau pernah masuk? Jika ya, Splash langsung ke soal contoh. */
export const introSeen = (): boolean => get(IK) === '1'
export const markIntroSeen = () => put(IK, '1')

// ===== Tur Beranda versi 2 =====
const tk = (uid: string) => `jarecom:tur2:${uid}`
const tn = (uid: string) => `jarecom:tur2-n:${uid}`
/** Tur versi 2 sudah dilihat (atau dilewati) di perangkat ini? */
export const tour2Seen = (uid: string): boolean => get(tk(uid)) === '1'
export const markTour2Seen = (uid: string) => put(tk(uid), '1')
/** Berapa kali tur otomatis sudah dimunculkan (tur yang ditutup paksa muncul lagi maksimal satu kali). */
export const tour2Shown = (uid: string): number => Number(get(tn(uid))) || 0
export const countTour2 = (uid: string) => put(tn(uid), String(tour2Shown(uid) + 1))
/** Tur otomatis muncul jika: pengguna baru, sudah melewati minimal 1 sub-topik Level 1, belum dilihat, dan belum dua kali dimunculkan. */
export function shouldAutoTour(p: { baru: boolean; seenOnAccount: boolean; uid: string; doneL1: number; completedL1: boolean }): boolean {
  if (!p.baru || p.seenOnAccount || tour2Seen(p.uid)) return false
  if (p.doneL1 < 1 && !p.completedL1) return false
  return tour2Shown(p.uid) < 2
}

// ===== Email pendaftaran yang menunggu konfirmasi (hanya di memori halaman) =====
let pending: { name: string; email: string } | null = null
export const setPending = (v: { name: string; email: string } | null) => { pending = v }
export const getPending = () => pending

// ===== Tautan konfirmasi yang kedaluwarsa =====
// Supabase mengalihkan tautan yang kedaluwarsa dengan #error_code=otp_expired. Dibaca sekali saat aplikasi dimuat.
let linkExpired = typeof location !== 'undefined' && /error_code=otp_expired|error_description=.*expired/i.test(location.hash)
export const linkWasExpired = (): boolean => linkExpired
/** Hapus tanda tautan kedaluwarsa (setelah berhasil masuk). */
export const clearLinkExpired = () => { linkExpired = false }

// ===== Peristiwa pasang aplikasi (beforeinstallprompt) =====
// Browser hanya mengirimnya sekali dan biasanya sebelum halaman tujuan terbuka, jadi ditahan sejak aplikasi dimuat.
export interface InstallEvent extends Event { prompt: () => Promise<void> }
let bip: InstallEvent | null = null
const subs = new Set<(e: InstallEvent | null) => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); bip = e as InstallEvent; subs.forEach((f) => f(bip)) })
  window.addEventListener('appinstalled', () => { bip = null; subs.forEach((f) => f(null)) })
}
export const installEvent = () => bip
/** Daftar untuk perubahan peristiwa pasang; mengembalikan fungsi pelepas. */
export function onInstall(f: (e: InstallEvent | null) => void): () => void { subs.add(f); return () => { subs.delete(f) } }
/** Tampilkan dialog pasang bawaan browser; peristiwa hanya bisa dipakai sekali. */
export async function promptInstall(): Promise<void> {
  const e = bip
  if (!e) return
  bip = null; subs.forEach((f) => f(null))
  await e.prompt()
}
