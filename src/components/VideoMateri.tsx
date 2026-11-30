// Video ringkasan level di halaman Materi: pemutar bawaan browser (bisa dipakai dengan keyboard dan pembaca layar),
// subtitle .vtt yang bisa dinyalakan/dimatikan, dan transkrip yang bisa dibuka-tutup.
// preload="none": video baru diunduh saat ditekan putar, supaya kuota pengguna tidak habis hanya karena membuka halaman.
import { useState } from 'react'
import { type VideoMateri as V, videoPoster, videoSrc, videoVtt } from '../content/video'
import { Icon } from './icons'

export function VideoMateri({ data }: { data: V }) {
  const [gagal, setGagal] = useState(false) // video tidak bisa dimuat (biasanya karena offline)
  return (
    <section className="card flex flex-col gap-3 !p-3 md:!p-4" aria-label={`Video ringkasan: ${data.judul}`}>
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
            className="aspect-video w-full rounded-xl bg-[#0F1B2D]"
            controls
            preload="none"
            playsInline
            crossOrigin="anonymous"
            poster={videoPoster(data)}
            onError={() => setGagal(true)}
          >
            <source src={videoSrc(data)} type="video/mp4" onError={() => setGagal(true)} />
            <track kind="captions" src={videoVtt(data)} srcLang="id" label="Indonesia" default />
          </video>
        )}
      <details className="group rounded-xl border border-line">
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 px-3 font-semibold [&::-webkit-details-marker]:hidden">
          <span className="flex-1">Transkrip video</span>
          <span className="shrink-0 transition-transform motion-reduce:transition-none group-open:rotate-180"><Icon name="chevd" size={20} sw={2.4} /></span>
        </summary>
        <div className="flex flex-col gap-2 border-t border-line px-3 pb-3 pt-2 text-[15px] leading-[1.7]">
          {data.transkrip.map((p) => <p key={p}>{p}</p>)}
        </div>
      </details>
    </section>
  )
}
