import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { repo } from '../lib'
import { useApp } from '../state'
import { findTarget, TOUR_STEPS, type TourStep } from '../lib/tour'
import { markTour2Seen } from '../lib/onboarding'
import { useDialog } from '../lib/useDialog'
import { Icon } from './icons'
import { hasVoiceFile, probeVoiceFiles, speak, stopVoice, voiceOn, voiceSupported } from '../lib/voice'

/** Posisi dan ukuran kotak sorotan di layar (piksel). */
interface Box { top: number; left: number; width: number; height: number }

/** Tur panduan: sorotan satu elemen per langkah dengan kartu penjelasan.
 *  Tanpa props = tur aplikasi (dengan rekaman suara). Dengan `steps` dan `onClose` = tur lain, misalnya tur Lab (suara perangkat saja). */
export default function Tour({ steps: custom, onClose }: { steps?: TourStep[]; onClose?: () => void } = {}) {
  const all = custom ?? TOUR_STEPS
  const { user, setTour, refresh } = useApp()
  const [steps, setSteps] = useState<TourStep[]>([]) // langkah yang sasarannya terlihat di layar
  const [i, setI] = useState(0) // indeks langkah aktif
  const [box, setBox] = useState<Box | null>(null) // kotak sorotan untuk sasaran langkah aktif
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight })
  const card = useRef<HTMLDivElement>(null)
  const [talking, setTalking] = useState(false) // suara panduan sedang berbunyi
  const [vmsg, setVmsg] = useState('')
  const [probed, setProbed] = useState(false) // pengecekan file rekaman sudah selesai
  const [fixTop, setFixTop] = useState<number | null>(null) // posisi kartu bila perkiraan awal keluar layar

  // Tutup tur: hentikan suara, catat sudah dilihat (perangkat dan akun), lalu sembunyikan.
  const close = useCallback(() => {
    stopVoice()
    if (onClose) { onClose(); return }
    if (user) markTour2Seen(user.id)
    setTour(false)
    // Simpan juga di akun supaya tidak muncul lagi di perangkat lain; gagal simpan tidak mengganggu.
    if (user && !user.tourSeen) void repo.markTourSeen().then(refresh).catch(() => { /* abaikan */ })
  }, [user, setTour, refresh, onClose])

  // Elemen yang fokus sebelum tur dibuka; fokus dikembalikan ke sana saat tur ditutup (pengguna keyboard tidak tersesat).
  const asal = useRef<HTMLElement | null>(document.activeElement instanceof HTMLElement ? document.activeElement : null)
  useEffect(() => () => {
    const el = asal.current
    if (el && el.isConnected && el !== document.body) window.setTimeout(() => el.focus({ preventScroll: true }), 0)
  }, [])

  // Kartu tur berperilaku sebagai dialog: Esc menutup dan Tab berputar di dalamnya.
  useDialog(card, close, false)

  // Langkah yang sasarannya tidak ada di layar dilewati tanpa galat.
  // Halaman tujuan bisa belum selesai tampil saat tur dibuka (mis. "Ulangi tur" dari Bantuan pindah ke Beranda),
  // jadi sasaran diperiksa ulang beberapa kali sampai semuanya ada atau waktunya habis (sekitar 1 detik).
  useEffect(() => {
    let n = 0, t = 0
    const check = () => {
      const ok = all.filter((s) => findTarget(s.target))
      if (ok.length === all.length || n >= 8) {
        if (ok.length === 0) close()
        else setSteps((prev) => (prev.length === ok.length ? prev : ok))
        return
      }
      if (ok.length > 0) setSteps((prev) => (prev.length === 0 ? ok : prev))
      n++; t = window.setTimeout(check, 120)
    }
    check()
    return () => window.clearTimeout(t)
  }, [close, all])

  // Cek sekali file rekaman suara; saat tur ditutup suara dihentikan.
  useEffect(() => { if (!custom) void probeVoiceFiles(TOUR_STEPS.length).then(() => setProbed(true)); return () => stopVoice() }, [custom])
  // Pindah langkah menghentikan bacaan sebelumnya.
  useEffect(() => { stopVoice(); setTalking(false); setVmsg('') }, [i])

  const step = steps[i]
  // Ukur posisi sasaran langkah aktif (dengan bantalan 6 px) untuk menaruh sorotan.
  const measure = useCallback(() => {
    // Ukuran teks memperbesar <html> lewat CSS zoom: ukuran layar dan posisi diubah ke satuan halaman yang sudah di-zoom.
    const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1
    setVp({ w: window.innerWidth / z, h: window.innerHeight / z })
    const el = step ? findTarget(step.target) : null
    if (!el) { setBox(null); return }
    const r = el.getBoundingClientRect()
    const pad = 6
    setBox({ top: r.top / z - pad, left: r.left / z - pad, width: r.width / z + pad * 2, height: r.height / z + pad * 2 })
  }, [step])

  // Saat langkah berganti: gulir sasaran ke tengah layar bila di luar jangkauan, lalu ukur.
  useLayoutEffect(() => {
    if (!step) return
    const el = findTarget(step.target)
    if (el) {
      const r = el.getBoundingClientRect()
      // Bar atas dan menu/palet bawah di HP bisa menutupi sasaran walau secara teknis masih di layar.
      if (r.top < 72 || r.bottom > window.innerHeight - 150) el.scrollIntoView({ block: 'center' })
    }
    measure()
  }, [step, measure])

  // Sasaran yang tinggi (area kerja, panel panjang) bisa membuat kartu keluar layar: geser kartu agar tetap terlihat utuh.
  useLayoutEffect(() => { setFixTop(null) }, [box, vp])
  useLayoutEffect(() => {
    if (fixTop !== null || !card.current) return
    const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1
    const r = card.current.getBoundingClientRect(); const top = r.top / z, h = r.height / z
    if (top < 12 || top + h > vp.h - 12) setFixTop(Math.max(12, Math.min(top, vp.h - h - 12)))
  })

  // Ukur ulang saat layar diubah ukurannya atau digulir.
  useEffect(() => {
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => { window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure, true) }
  }, [measure])

  // Fokus keyboard ke tombol Lanjut setiap pindah langkah.
  useEffect(() => { card.current?.querySelector<HTMLElement>('[data-next]')?.focus() }, [i, steps.length])

  if (!step) return null
  // Tombol suara muncul jika suara aktif dan ada rekaman atau suara bawaan perangkat.
  const vk = custom ? 1000 + i : i // tur lain tidak punya rekaman: nomor di luar jangkauan file
  const canTalk = voiceOn() && (voiceSupported() || (probed && hasVoiceFile(vk)))
  // Putar atau hentikan suara untuk langkah ini; beri tahu jika suara Indonesia tidak tersedia.
  function toggleVoice() {
    if (talking) { stopVoice(); setTalking(false); return }
    setVmsg('')
    const ok = speak(vk, `${step.title}. ${step.body}`, () => setTalking(false))
    if (ok) setTalking(true)
    else setVmsg('Suara bahasa Indonesia belum tersedia di perangkat ini. Baca teks di atas.')
  }
  // Penempatan kartu: di bawah sasaran jika sasaran ada di separuh atas layar, kalau tidak di atasnya.
  const last = i === steps.length - 1
  const w = Math.min(350, vp.w - 40)
  const below = box ? box.top + box.height / 2 < vp.h / 2 : true
  const pos: React.CSSProperties = { width: w, left: Math.max(20, Math.min((box ? box.left + box.width / 2 : vp.w / 2) - w / 2, vp.w - w - 20)) }
  if (box && below) pos.top = Math.min(box.top + box.height + 14, vp.h - 310)
  else if (box) pos.bottom = Math.max(vp.h - box.top + 14, 20)
  else pos.top = vp.h / 2 - 120
  if (fixTop !== null) { pos.top = fixTop; delete pos.bottom }

  return (
    <div className="fixed inset-0 z-50">
      {box && <div aria-hidden className="pointer-events-none fixed rounded-2xl border-[3px] border-white transition-all duration-200" style={{ ...box, boxShadow: '0 0 0 9999px rgba(15,27,45,.68)' }} />}
      {!box && <div aria-hidden className="fixed inset-0 bg-ink/70" />}
      <div ref={card} role="dialog" aria-modal="true" aria-labelledby="tur-judul" aria-describedby="tur-isi" className="fixed flex flex-col gap-2.5 rounded-[20px] bg-white p-[18px] shadow-[0_12px_32px_rgba(15,27,45,.35)]" style={pos}>
        <div className="flex items-center justify-between gap-3">
          <span aria-live="polite" className="text-sm font-bold text-ink-soft">Langkah {i + 1} dari {steps.length}</span>
          <span aria-hidden className="flex gap-1.5">{steps.map((_, k) => <span key={k} className={`h-2 rounded-full ${k === i ? 'w-[18px] bg-primary' : 'w-2 bg-[#C9D1DE]'}`} />)}</span>
        </div>
        <h2 id="tur-judul" className="text-[22px] font-bold leading-tight">{step.title}</h2>
        <p id="tur-isi" className="text-base leading-relaxed text-[#33415A]">{step.body}</p>
        {canTalk && (
          <button type="button" onClick={toggleVoice} aria-pressed={talking} className="inline-flex min-h-[48px] items-center gap-2 self-start rounded-xl border-2 border-primary px-3.5 font-semibold text-primary hover:bg-primary-soft">
            <Icon name="volume" size={20} sw={2.2} />{talking ? 'Berhenti' : 'Dengarkan'}
          </button>
        )}
        {vmsg && <p role="status" className="help">{vmsg}</p>}
        <div className="mt-1.5 flex items-center gap-2">
          <button type="button" onClick={close} className="mr-auto inline-flex min-h-[48px] items-center rounded-xl px-1.5 text-[15px] font-semibold text-[#4A5568] hover:underline">Lewati</button>
          {i > 0 && <button type="button" onClick={() => setI(i - 1)} className="inline-flex min-h-[48px] items-center rounded-xl border-2 border-primary px-4 font-semibold text-primary hover:bg-primary-soft">Kembali</button>}
          <button type="button" data-next onClick={() => (last ? close() : setI(i + 1))} className="inline-flex min-h-[48px] items-center rounded-xl bg-primary px-[18px] font-semibold text-white hover:bg-primary-dark">{last ? 'Selesai' : 'Lanjut'}</button>
        </div>
      </div>
    </div>
  )
}
