// Kartu kecil "Versi baru tersedia" di bawah layar. Muncul saat service worker versi baru siap (lib/swUpdate.ts).
// "Muat ulang" langsung memakai versi baru; "Nanti" menyembunyikan kartu sampai aplikasi dibuka lagi.
import { useEffect, useState } from 'react'
import { applyUpdate, onUpdateReady, updateReady } from '../lib/swUpdate'
import { Icon } from './icons'

export default function UpdateToast() {
  const [show, setShow] = useState(updateReady())
  const [busy, setBusy] = useState(false)
  useEffect(() => onUpdateReady(() => setShow(true)), [])
  if (!show) return null
  return (
    <div role="status" aria-live="polite" className="fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-50 mx-auto card !p-3 flex max-w-md flex-wrap items-center gap-x-3 gap-y-2 shadow-lg md:bottom-6">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-[#1B46D1]"><Icon name="sparkle" size={22} sw={2.2} /></span>
      <span className="min-w-[180px] flex-1 text-[15px] leading-snug"><b className="block">Versi baru tersedia</b><span className="text-ink-soft">Muat ulang untuk memakainya.</span></span>
      <span className="ml-auto flex gap-2">
      <button type="button" onClick={() => setShow(false)} className="min-h-[44px] shrink-0 rounded-xl px-3 text-[15px] font-semibold text-ink-soft hover:bg-muted">Nanti</button>
      <button type="button" disabled={busy} onClick={() => { setBusy(true); void applyUpdate() }} className="min-h-[44px] shrink-0 rounded-xl bg-primary px-4 text-[15px] font-semibold text-white hover:bg-primary-dark disabled:opacity-60">Muat ulang</button>
      </span>
    </div>
  )
}
