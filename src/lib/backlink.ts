// Tombol "kembali ke asal" untuk tautan antarhalaman (Materi -> Simulasi -> Lab, Beranda -> Simulasi, dan seterusnya).
// Halaman asal menitipkan alamat dan namanya lewat state router; halaman tujuan menampilkan
// "Kembali ke <nama>" dan membuka alamat itu lagi lengkap dengan state-nya, jadi rantai Materi -> Simulasi -> Lab
// bisa ditelusuri balik satu per satu. Jika halaman dibuka langsung (tanpa state), tombol memakai tujuan bawaan.
import { useLocation } from 'react-router-dom'

/** Catatan asal: alamat (boleh berisi ?query), nama yang ditampilkan, dan state halaman asal itu sendiri. */
export interface From { to: string; label: string; state?: unknown }

/** Ambil catatan asal dari state router, hanya jika bentuknya benar dan alamatnya internal (diawali "/"). */
export function readFrom(state: unknown): From | null {
  const f = (state as { from?: unknown } | null)?.from as Partial<From> | undefined
  if (!f || typeof f.to !== 'string' || typeof f.label !== 'string') return null
  if (!f.to.startsWith('/') || f.to.startsWith('//')) return null
  return { to: f.to, label: f.label, state: f.state }
}

/** Catatan asal halaman ini, atau null. */
export function useFrom(): From | null {
  return readFrom(useLocation().state)
}

/** State untuk tautan keluar dari halaman ini: `label` = nama halaman ini, `to` = alamatnya (bawaan: alamat sekarang). */
export function useFromHere(label: string, to?: string): { from: From } {
  const loc = useLocation()
  return { from: { to: to ?? loc.pathname + loc.search, label, state: loc.state } }
}
