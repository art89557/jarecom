// Kepingan layar akhir (Materi selesai, Hasil kuis) dengan pola yang sama:
// label kecil, judul besar, pil hasil, kartu progres, kartu info, lalu dua tombol penuh di bawah.
import type { ReactNode } from 'react'
import { Icon, type IconName } from './icons'

// Data konfeti dihitung tetap dari indeks (tanpa acak) supaya tampilan sama setiap kali.
// Warna-warni karena latarnya putih. Animasi jatuhnya ada di index.css (`fall`).
const CONFETTI = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 37 + 11) % 96 + 2,
  s: 8 + ((i * 5) % 7),
  d: ((i * 13) % 30) / 10,
  t: 3 + ((i * 7) % 25) / 10,
  c: ['#F5B301', '#2457F5', '#0F7B55', '#7C2FD4', '#C0262D'][i % 5],
  r: i % 3 === 0
}))

/** Konfeti jatuh di belakang isi layar. Dimatikan oleh "kurangi animasi" lewat CSS global. */
export function Confetti() {
  return (
    <>
      {CONFETTI.map((c, i) => (
        <span key={i} aria-hidden="true" className="pointer-events-none absolute top-0" style={{ left: `${c.x}%`, width: c.s, height: c.r ? c.s : c.s * 2, borderRadius: c.r ? '50%' : 2, background: c.c, animation: `fall ${c.t}s linear ${c.d}s infinite` }} />
      ))}
    </>
  )
}

/** Kepala layar akhir: gambar (lencana/Netty), label kecil, judul, dan pil hasil. */
export function EndHead({ art, label, title, pill }: { art: ReactNode; label: string; title: string; pill: ReactNode }) {
  return (
    <div className="relative flex flex-col items-center gap-1.5 text-center">
      {art}
      <p className="text-[13px] font-extrabold tracking-wide text-ink-soft">{label.toUpperCase()}</p>
      <h1 className="rise font-display text-[32px] font-bold leading-tight tracking-tight">{title}</h1>
      <div className="mt-1">{pill}</div>
    </div>
  )
}

/** Pil hasil besar. `xp` = kuning dengan petir, `fail` = merah, `pass` = hijau. */
export function ResultPill({ tone, children }: { tone: 'xp' | 'fail' | 'pass'; children: ReactNode }) {
  const look = {
    xp: 'border-[#F5B301] bg-xp-soft text-xp',
    fail: 'border-fail bg-fail-soft text-[#8E1B21]',
    pass: 'border-pass bg-pass-soft text-pass-ink'
  }[tone]
  return (
    <span className={`pop inline-flex min-h-[52px] items-center gap-2 rounded-full border-2 border-b-[5px] px-5 font-display text-[24px] font-bold ${look}`}>
      {tone === 'xp' && <Icon name="zap" size={24} sw={2.2} fill="#F5B301" />}{children}
    </span>
  )
}

/** Label kecil di kartu progres (Materi ✓, 9 dari 10 benar, Level 4 terkunci). */
export function EndChip({ icon, tone, children }: { icon: IconName; tone: 'pass' | 'muted' | 'quiz'; children: ReactNode }) {
  const look = { pass: 'bg-pass-soft text-pass-ink', muted: 'bg-muted text-[#33415A]', quiz: 'bg-[#F3ECFE] text-[#5B1599]' }[tone]
  return <span className={`flex min-h-[40px] flex-1 items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-extrabold leading-tight ${look}`}><Icon name={icon} size={18} sw={2.8} className="shrink-0" />{children}</span>
}

/** Kartu info satu baris dengan ikon di kiri. */
export function EndInfo({ icon, iconCls, title, children }: { icon: IconName; iconCls: string; title: string; children?: ReactNode }) {
  return (
    <section className="relative flex items-center gap-3 rounded-[18px] border-2 border-b-[5px] border-line bg-white px-3.5 py-3 text-left">
      <span className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl ${iconCls}`}><Icon name={icon} size={22} sw={2.2} /></span>
      <span><b className="block text-base">{title}</b>{children && <span className="help leading-snug">{children}</span>}</span>
    </section>
  )
}

/** Wadah layar akhir: kolom sempit di tengah, isi rata atas, tombol di bawah. */
export function EndScreen({ children, confetti }: { children: ReactNode; confetti?: boolean }) {
  return (
    <div className="relative mx-auto flex min-h-[calc(100dvh-180px)] w-full max-w-md flex-col gap-3.5 overflow-hidden pb-2 pt-4 md:min-h-0">
      {confetti && <Confetti />}
      {children}
    </div>
  )
}
