// Splash pembuka: logo Jar'ecom beranimasi sekitar 1 detik di latar biru, sekali tiap aplikasi dibuka.
// Hanya saat aplikasi dibuka dari alamat awal (/ atau /beranda); tautan langsung (mis. dari email) tidak ditahan.
// Latar biru sama dengan background_color manifest dan splash statis di index.html, jadi peralihannya tidak berkedip.
// Tetap tampil sampai sesi selesai diperiksa (ready), ketuk untuk melewati, dan diam saat animasi dikurangi.
import { useEffect, useState } from 'react'
import { reduceOn } from '../lib/prefs'
import { useApp } from '../state'

/** Lama animasi masuk (ms) sebelum splash boleh menghilang; saat animasi dikurangi cukup sebentar. */
const MASUK = 1050
const MASUK_DIAM = 300
/** Lama memudar keluar (ms). */
const KELUAR = 260

/** Splash ditampilkan untuk pemuatan ini? Diputuskan sekali saat modul dimuat (bukan tiap pindah halaman). */
const tampil = typeof location !== 'undefined' && (location.pathname === '/' || location.pathname === '/beranda')

/** Logo putih (globe di atas buku) yang dianimasikan; bentuknya sama dengan public/logo.svg tanpa kotak biru. */
function LogoArt() {
  return (
    <svg viewBox="0 0 64 64" width="132" height="132" aria-hidden="true" className="ls-logo">
      <g fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="ls-globe">
        <circle cx="32" cy="23" r="15" pathLength={1} className="ls-draw" />
        <ellipse cx="32" cy="23" rx="6" ry="15" className="ls-spin" />
        <path d="M17 23h30M19 15.5q13 4 26 0M19 30.5q13-4 26 0" pathLength={1} className="ls-draw ls-d2" />
      </g>
      <g className="ls-book">
        <path d="M9 38c8-3 16-1 23 4 7-5 15-7 23-4v15c-8-3-16-1-23 4-7-5-15-7-23-4z" fill="#fff" />
        <path d="M32 42v15" stroke="#2457F5" strokeWidth="2.4" />
      </g>
    </svg>
  )
}

export default function LaunchSplash() {
  const { ready } = useApp()
  const diam = reduceOn()
  const [state, setState] = useState<'masuk' | 'siap' | 'keluar' | 'selesai'>(tampil ? 'masuk' : 'selesai')
  // Splash statis di index.html dibuang begitu React mengambil alih (komponen ini menggambar ulang bentuk yang sama).
  useEffect(() => { document.documentElement.classList.remove('pre-splash') }, [])
  useEffect(() => {
    if (state !== 'masuk') return
    const t = window.setTimeout(() => setState('siap'), diam ? MASUK_DIAM : MASUK)
    return () => window.clearTimeout(t)
  }, [state, diam])
  useEffect(() => { if (state === 'siap' && ready) setState('keluar') }, [state, ready])
  useEffect(() => {
    if (state !== 'keluar') return
    const t = window.setTimeout(() => setState('selesai'), diam ? 0 : KELUAR)
    return () => window.clearTimeout(t)
  }, [state, diam])
  if (state === 'selesai') return null
  return (
    // Hiasan saja: tidak menerima fokus, dan konten halaman di baliknya tetap terbaca pembaca layar.
    <div aria-hidden="true" onClick={() => setState(ready ? 'keluar' : 'siap')}
      className={`launch-splash fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-[#2457F5] ${diam ? 'ls-diam' : ''} ${state === 'keluar' ? 'ls-out' : ''}`}>
      <LogoArt />
      <span className="ls-word font-display text-[34px] font-bold tracking-tight text-white">Jar’ecom</span>
      {/* Sesi lambat diperiksa (jaringan pelan): titik berdenyut supaya tidak terlihat macet. */}
      {state === 'siap' && !ready && <span className="ls-wait mt-2 h-2 w-2 rounded-full bg-white/80" />}
    </div>
  )
}
