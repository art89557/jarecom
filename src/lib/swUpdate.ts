// Pemberitahuan versi baru (PWA). Service worker baru tidak langsung dipakai supaya pekerjaan yang sedang
// berjalan (misalnya kuis) tidak hilang karena halaman dimuat ulang tiba-tiba. Saat versi baru siap,
// komponen UpdateToast menampilkan "Versi baru tersedia" dan pengguna memilih kapan memuat ulang.
import { registerSW } from 'virtual:pwa-register'

type Listener = () => void
const listeners = new Set<Listener>()
let ready = false // versi baru sudah terunduh dan menunggu dipasang
let apply: ((reload?: boolean) => Promise<void>) | null = null

/** Daftarkan service worker dan periksa pembaruan berkala (setiap 30 menit dan saat aplikasi dibuka lagi). */
export function startSW() {
  apply = registerSW({
    immediate: true,
    onNeedRefresh() { ready = true; listeners.forEach((f) => f()) },
    onRegisteredSW(_url, reg) {
      if (!reg) return
      const check = () => { if (navigator.onLine) void reg.update().catch(() => { /* abaikan saat offline */ }) }
      setInterval(check, 30 * 60 * 1000)
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check() })
    }
  })
}

/** Apakah versi baru sudah siap dipasang. */
export const updateReady = () => ready
/** Dengarkan kabar versi baru; mengembalikan fungsi untuk berhenti mendengarkan. */
export function onUpdateReady(f: Listener) { listeners.add(f); return () => { listeners.delete(f) } }
/** Pasang versi baru lalu muat ulang halaman. */
export async function applyUpdate() { if (apply) await apply(true); else location.reload() }
