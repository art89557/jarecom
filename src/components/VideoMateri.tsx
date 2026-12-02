// Video ringkasan level di halaman Materi: pemutar bawaan browser (bisa dipakai dengan keyboard dan pembaca layar),
// subtitle .vtt yang bisa dinyalakan/dimatikan, bab per adegan untuk lompat ke bagian tertentu,
// kotak "Coba pikir" bersama Netty (refleksi, tidak dinilai), dan transkrip yang bisa dibuka-tutup.
// preload="none": video baru diunduh saat ditekan putar, supaya kuota pengguna tidak habis hanya karena membuka halaman.
// `mulai` (detik) dipakai tombol "Tonton lagi" di kuis: video disiapkan di detik itu, tetapi tidak diputar otomatis.
import { useEffect, useRef, useState } from 'react'
import { type VideoMateri as V, fmtDetik, videoPoster, videoSrc, videoVtt } from '../content/video'
import { Icon } from './icons'
import { Netty } from './Netty'

/** `onSelesai` (opsional): dipanggil sekali saat video diputar sampai akhir atau transkrip ditandai sudah dibaca. `selesai`: syarat itu sudah terpenuhi. */
export function VideoMateri({ data, mulai, onSelesai, selesai }: { data: V; mulai?: number; onSelesai?: () => void; selesai?: boolean }) {
  const [gagal, setGagal] = useState(false) // video tidak bisa dimuat (biasanya karena offline)
  const [now, setNow] = useState(0) // posisi putar sekarang, untuk menandai bab aktif
  const ref = useRef<HTMLVideoElement>(null)
  const box = useRef<HTMLElement>(null)
  const tuntas = () => { if (onSelesai && !selesai) onSelesai() }

  // Datang dari "Tonton lagi": muat metadata saja, pindah ke detik yang diminta, lalu gulir ke video.
  useEffect(() => {
    const v = ref.current
    if (!v || mulai === undefined) return
    const go = () => { v.currentTime = mulai; setNow(mulai) }
    v.preload = 'metadata'
    if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true })
    v.load()
    box.current?.scrollIntoView({ block: 'start' })
    v.focus()
    return () => v.removeEventListener('loadedmetadata', go)
  }, [mulai])

  // Klik bab: lompat ke awal adegan dan putar (klik pengguna, jadi boleh langsung diputar).
  function lompat(t: number) {
    const v = ref.current
    if (!v) return
    v.currentTime = t
    setNow(t)
    void v.play().catch(() => { /* pemutar menolak; pengguna bisa menekan putar sendiri */ })
  }

  // Bab aktif = bab terakhir yang waktunya sudah lewat.
  const aktif = data.bab.reduce((m, b, i) => (now >= b.t ? i : m), 0)

  return (
    <section ref={box} className="card flex scroll-mt-20 flex-col gap-3 !p-3 md:!p-4" aria-label={`Video ringkasan: ${data.judul}`}>
      <div className="flex items-center gap-3 px-1">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-[#1B46D1]"><Icon name="play" size={20} sw={2.2} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold leading-tight">{data.judul}</h2>
          <p className="text-sm text-ink-soft">Video ringkasan · {data.durasi} · ada subtitle</p>
        </div>
      </div>
      {gagal
        ? <p role="status" className="rounded-xl bg-primary-soft px-3 py-3 text-[15px]">Video belum bisa diputar. Pastikan kamu tersambung ke internet, lalu muat ulang halaman. Transkripnya tetap bisa dibaca di bawah.</p>
        : (
          <video
            ref={ref}
            className="aspect-video w-full rounded-xl bg-[#0F1B2D]"
            controls
            preload="none"
            playsInline
            crossOrigin="anonymous"
            poster={videoPoster(data)}
            onError={() => setGagal(true)}
            onTimeUpdate={(e) => { const v = e.currentTarget; setNow(v.currentTime); if (v.duration && v.currentTime >= v.duration - 3) tuntas() }}
            onEnded={tuntas}
          >
            <source src={videoSrc(data)} type="video/mp4" onError={() => setGagal(true)} />
            <track kind="captions" src={videoVtt(data)} srcLang="id" label="Indonesia" default />
          </video>
        )}
      {!gagal && (
        <nav aria-label="Bab video" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {data.bab.map((b, i) => (
            <button
              key={b.t}
              type="button"
              onClick={() => lompat(b.t)}
              aria-current={i === aktif ? 'true' : undefined}
              aria-label={`Lompat ke ${fmtDetik(b.t)}: ${b.judul}`}
              className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3 text-left text-sm font-semibold ${i === aktif ? 'border-primary bg-primary-soft text-[#1B46D1]' : 'border-line bg-white text-ink hover:bg-primary-soft'}`}
            >
              <span className="tabular-nums text-ink-soft">{fmtDetik(b.t)}</span>
              <span className="max-w-[220px] truncate">{b.judul}</span>
            </button>
          ))}
        </nav>
      )}
      <div className="flex items-start gap-3 rounded-xl bg-primary-soft px-3 py-3">
        <Netty pose="berpikir" size={56} label="Netty berpikir" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#1B46D1]">Coba pikir</p>
          <p className="text-[15px] font-semibold leading-snug">{data.cobaPikir.tanya}</p>
          <details className="group mt-2">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-1.5 text-[15px] font-semibold text-[#1B46D1] [&::-webkit-details-marker]:hidden">
              <span className="transition-transform motion-reduce:transition-none group-open:rotate-180"><Icon name="chevd" size={18} sw={2.4} /></span>
              <span className="group-open:hidden">Lihat pembahasan</span><span className="hidden group-open:inline">Tutup pembahasan</span>
            </summary>
            <p className="pb-1 text-[15px] leading-relaxed">{data.cobaPikir.jawab}</p>
          </details>
        </div>
      </div>
      <details className="group rounded-xl border border-line">
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 px-3 font-semibold [&::-webkit-details-marker]:hidden">
          <span className="flex-1">Transkrip video</span>
          <span className="shrink-0 transition-transform motion-reduce:transition-none group-open:rotate-180"><Icon name="chevd" size={20} sw={2.4} /></span>
        </summary>
        <div className="flex flex-col gap-2 border-t border-line px-3 pb-3 pt-2 text-[15px] leading-[1.7]">
          {data.transkrip.map((p) => <p key={p}>{p}</p>)}
          {onSelesai && (selesai
            ? <p className="flex items-center gap-1.5 text-sm font-semibold text-pass-ink"><Icon name="check" size={18} sw={2.6} />Video atau transkrip sudah dituntaskan</p>
            : <button type="button" className="btn2 mt-1" onClick={tuntas}>Saya sudah membaca transkrip</button>)}
        </div>
      </details>
    </section>
  )
}

/**
 * Potongan video satu adegan untuk penjelasan kuis ("Tonton lagi"). Diputar di tempat supaya kuis tidak ditinggalkan:
 * media fragment `#t=awal,akhir` membuat pemutar mulai di awal adegan dan berhenti di akhir adegan.
 * Video baru dimuat saat bagian ini dibuka.
 */
export function KlipAdegan({ data, awal }: { data: V; awal: number }) {
  const [buka, setBuka] = useState(false)
  const i = data.bab.findIndex((b) => b.t === awal)
  const b = data.bab[i]
  const akhir = data.bab[i + 1]?.t
  if (!b) return null
  return (
    <details className="rounded-xl bg-white px-3.5 text-[15px]" onToggle={(e) => setBuka(e.currentTarget.open)}>
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-1.5 font-semibold text-[#1B46D1]"><Icon name="play" size={18} sw={2.2} />Tonton lagi: {b.judul} ({fmtDetik(b.t)})</summary>
      {buka && (
        <video className="mb-3 aspect-video w-full rounded-lg bg-[#0F1B2D]" controls playsInline preload="metadata" crossOrigin="anonymous">
          <source src={`${videoSrc(data)}#t=${awal}${akhir ? `,${akhir}` : ''}`} type="video/mp4" />
          <track kind="captions" src={videoVtt(data)} srcLang="id" label="Indonesia" default />
        </video>
      )}
    </details>
  )
}
