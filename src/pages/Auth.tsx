// Halaman sebelum masuk: Splash (soal contoh), Login, Register, CekEmail (konfirmasi pendaftaran), Forgot (lupa kata sandi),
// dan NewPassword (atur ulang dari tautan email). Alur onboarding v2: Splash > Daftar > Cek email > tautan email > Level 1.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getLevel } from '../content'
import { Icon, LevelBadge } from '../components/icons'
import { LabThumb } from '../components/Art'
import { getPending, setPending, linkWasExpired, clearLinkExpired, introSeen, markIntroSeen } from '../lib/onboarding'
import { AppError } from '../lib/repo'
import { textSize } from '../lib/prefs'
import { repo } from '../lib'
import { useApp } from '../state'
import { Back, ErrorMsg, Logo, Netty, type Pose } from '../components/ui'

/** Soal contoh di Splash: sama dengan cek pemahaman sub-topik 1 Level 1 (diambil langsung dari isi level). */
const CONTOH = getLevel(1)!.subtopik[0].cek

/** Dua slide perkenalan sebelum soal contoh (slide ketiga). Isinya manfaat, bukan cara memakai tombol. */
const INTRO: { pose: Pose; judul: string; teks: string; art: 'level' | 'lab' }[] = [
  { pose: 'halo', art: 'level', judul: '11 level, dari dasar sampai desain jaringan', teks: 'Tiap level dibuka video ringkasan 2 menit, lalu sub-topik singkat bergambar dan kuis 10 soal.' },
  { pose: 'menunjuk', art: 'lab', judul: 'Praktik di Lab seperti Packet Tracer', teks: '12 misi merakit jaringan: pasang perangkat, sambungkan kabel, lalu uji dengan ping.' }
]
const TOTAL = INTRO.length + 1

/** Gambar slide perkenalan: jalur level dengan lencana, atau topologi Lab. */
function IntroArt({ art }: { art: 'level' | 'lab' }) {
  if (art === 'lab') return <div className="paper w-full max-w-[300px] rounded-[22px] border-2 border-b-[5px] border-line bg-white p-4"><div className="aspect-[4/3]"><LabThumb n={3} t="open" /></div></div>
  return (
    <div className="flex items-end justify-center gap-3" aria-hidden="true">
      <div className="flex flex-col items-center gap-1"><LevelBadge level={1} state="gold" size={76} /><span className="text-sm font-semibold text-ink-soft">Level 1</span></div>
      <div className="mb-8 flex flex-col items-center gap-1"><LevelBadge level={2} state="got" size={76} /><span className="text-sm font-semibold text-ink-soft">Level 2</span></div>
      <div className="flex flex-col items-center gap-1"><LevelBadge level={3} state="off" size={76} /><span className="text-sm font-semibold text-ink-soft">Level 3</span></div>
    </div>
  )
}

/** Layar pembuka (/): dua slide manfaat, lalu satu soal contoh sebelum diminta mendaftar. Jika sudah masuk, langsung ke Beranda.
 *  Perangkat yang pernah melihat perkenalan (atau pernah masuk) langsung ke slide soal contoh.
 *  Jawaban soal contoh tidak disimpan dan tidak memberi XP. */
export function Splash() {
  const { user, ready } = useApp()
  const [slide, setSlide] = useState(() => (introSeen() ? INTRO.length : 0))
  const [pick, setPick] = useState<number | null>(null) // opsi soal contoh yang dipilih
  const wide = useWide()
  const h1 = useRef<HTMLHeadingElement>(null)
  const geser = useRef<number | null>(null) // posisi awal sentuhan untuk geser kiri/kanan
  const pertama = useRef(true)
  // Pindah slide: fokus ke judul slide baru (tidak saat halaman pertama dibuka). Slide soal = perkenalan dianggap sudah dilihat.
  useEffect(() => {
    if (slide === INTRO.length) markIntroSeen()
    if (pertama.current) { pertama.current = false; return }
    h1.current?.focus()
  }, [slide])
  if (ready && user) { markIntroSeen(); return <Navigate to="/beranda" replace /> }
  const ok = pick !== null && pick === CONTOH.benar
  const besar = textSize() === 'sangat-besar'
  const ke = (k: number) => setSlide(Math.max(0, Math.min(TOTAL - 1, k)))
  const touch = {
    onTouchStart: (e: React.TouchEvent) => { geser.current = e.touches[0].clientX },
    onTouchEnd: (e: React.TouchEvent) => {
      if (geser.current === null) return
      const dx = e.changedTouches[0].clientX - geser.current; geser.current = null
      if (Math.abs(dx) > 60) ke(slide + (dx < 0 ? 1 : -1))
    }
  }
  // Titik penanda slide, bisa diketuk untuk kembali ke slide sebelumnya.
  const dots = (
    <div className="flex items-center gap-1" aria-label="Pilih slide">
      {Array.from({ length: TOTAL }, (_, k) => (
        <button key={k} type="button" onClick={() => ke(k)} aria-label={`Slide ${k + 1} dari ${TOTAL}`} aria-current={k === slide ? 'step' : undefined}
          className="flex h-11 min-w-[28px] items-center justify-center"><span className={`h-2.5 rounded-full transition-all ${k === slide ? 'w-7 bg-primary' : 'w-2.5 bg-line'}`} /></button>
      ))}
    </div>
  )

  if (slide < INTRO.length) {
    const s = INTRO[slide]
    return (
      <main {...touch} className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col gap-5 px-6 pb-8 pt-6 md:max-w-[1040px] md:justify-center">
        <div className="flex items-center justify-between">
          <Logo size={36} />
          <button type="button" onClick={() => ke(INTRO.length)} className="inline-flex min-h-[44px] items-center rounded-xl px-2 font-semibold text-ink-soft hover:text-ink hover:underline">Lewati</button>
        </div>
        <div key={slide} className="rise flex flex-1 flex-col items-center justify-center gap-6 text-center md:flex-row-reverse md:gap-14 md:text-left">
          <div className="flex flex-col items-center gap-4 md:flex-1">
            <Netty pose={s.pose} size={besar ? 88 : wide ? 150 : 118} label="Netty, maskot Jar’ecom" />
            <IntroArt art={s.art} />
          </div>
          <div className="flex flex-col items-center gap-3 md:flex-1 md:items-start">
            <p className="text-sm font-semibold text-primary">{slide + 1} dari {TOTAL}</p>
            <h1 ref={h1} tabIndex={-1} className="text-[28px] font-bold leading-tight tracking-tight outline-none md:text-[36px]">{s.judul}</h1>
            <p className="max-w-[380px] text-base leading-relaxed text-ink-soft">{s.teks}</p>
            {wide && <div className="mt-3 flex w-full max-w-[400px] items-center justify-between gap-3">{dots}<button type="button" className="btn !w-auto px-8" onClick={() => ke(slide + 1)}>Lanjut</button></div>}
          </div>
        </div>
        {!wide && <div className="flex flex-col items-center gap-3">{dots}<button type="button" className="btn" onClick={() => ke(slide + 1)}>Lanjut</button></div>}
      </main>
    )
  }

  const pose: Pose = pick === null ? 'halo' : ok ? 'rayakan' : 'berpikir'
  return (
    <main {...touch} className="mx-auto grid min-h-screen w-full max-w-[440px] content-center gap-6 px-6 pb-8 pt-10 md:max-w-[1040px] md:grid-cols-2 md:items-center md:gap-12">
      <div className="flex flex-col items-center gap-4 text-center md:items-start md:text-left">
        <Logo />
        {/* Teks sangat besar: Netty mengecil supaya tombol tetap terlihat di layar 360 x 640. */}
        <Netty pose={pose} size={besar ? 96 : wide ? 160 : 120} label="Netty, maskot Jar’ecom" />
        <h1 ref={h1} tabIndex={-1} className="text-[28px] font-bold leading-tight tracking-tight outline-none md:text-[36px]">Paham jaringan komputer, satu level demi satu level</h1>
        <p className="max-w-[360px] text-base leading-relaxed text-ink-soft">11 level singkat, lengkap dengan gambar, video, dan Lab.</p>
        {wide && <div className="flex w-full max-w-[400px] flex-col gap-3"><SplashCta /></div>}
      </div>
      <section className="card flex flex-col gap-3" aria-labelledby="contoh-judul">
        <h2 id="contoh-judul" className="text-lg font-bold">Coba satu soal dulu</h2>
        <p id="contoh-soal" className="font-semibold">{CONTOH.pertanyaan}</p>
        <div role="radiogroup" aria-labelledby="contoh-soal" className="flex flex-col gap-2.5">
          {CONTOH.opsi.map((o, i) => (
            <button key={o} type="button" role="radio" aria-checked={pick === i} disabled={ok && i !== pick} onClick={() => { if (!ok) setPick(i) }}
              className={`opt min-h-[56px] ${pick === i ? (i === CONTOH.benar ? 'ok' : 'no') : ok ? 'dim' : ''}`}>
              <span className="key">{'ABC'[i]}</span><span className="flex-1">{o}</span>
              {pick === i && (i === CONTOH.benar
                ? <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold"><Icon name="check" size={20} sw={2.8} />Benar</span>
                : <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold"><Icon name="x" size={20} sw={2.8} />Belum tepat</span>)}
            </button>
          ))}
        </div>
        <div role="status">
          {pick !== null && (
            <p className={`rise rounded-xl p-3 text-sm leading-snug ${ok ? 'bg-pass-soft text-pass-ink' : 'bg-fail-soft text-fail-ink'}`}>
              {ok ? 'Tepat. Itu pengertian jaringan komputer, topik pertama di Level 1.' : 'Belum tepat. Jawabannya jaringan komputer: perangkat yang terhubung untuk berbagi data. Coba pilih lagi.'}
            </p>
          )}
        </div>
      </section>
      {!wide && <div className="flex flex-col gap-3"><SplashCta /></div>}
      <div className="flex justify-center md:col-span-2">{dots}</div>
    </main>
  )
}

/** True jika layar selebar desktop (768 px ke atas). */
function useWide(): boolean {
  const q = '(min-width: 768px)'
  const [w, setW] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q); const h = () => setW(m.matches)
    m.addEventListener('change', h); return () => m.removeEventListener('change', h)
  }, [])
  return w
}

/** Tombol di Splash: daftar (utama) dan masuk (sekunder). */
function SplashCta() {
  return (
    <>
      <Link to="/daftar" className="btn">Daftar dan mulai Level 1</Link>
      <p className="help -mt-1 text-center">Progres kamu disimpan di akun.</p>
      <Link to="/masuk" className="btn2">Saya sudah punya akun</Link>
    </>
  )
}

/** Kerangka halaman Auth: kartu di tengah layar. */
function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col gap-6 px-6 pb-8 pt-10">{children}</main>
  )
}

/** Kolom isian berlabel dengan pesan galat/petunjuk. Dipakai juga oleh dialog akun di Profil.
 *  `reveal`: kolom kata sandi dengan tombol tampilkan/sembunyikan. `after`: isi tambahan di bawah pesan galat (mis. tautan). */
export function Field(p: { id: string; label: string; type?: string; value: string; set: (v: string) => void; err?: string; auto?: string; hint?: string; bad?: boolean; reveal?: boolean; disabled?: boolean; autoFocus?: boolean; after?: ReactNode }) {
  const [show, setShow] = useState(false)
  const type = p.reveal ? (show ? 'text' : 'password') : p.type ?? 'text'
  const input = (
    <input id={p.id} type={type} value={p.value} onChange={(e) => p.set(e.target.value)} autoComplete={p.auto} disabled={p.disabled} autoFocus={p.autoFocus}
      aria-invalid={p.err || p.bad ? true : undefined} aria-describedby={p.err ? `${p.id}-e` : p.hint ? `${p.id}-h` : undefined} className={`field ${p.err || p.bad ? 'err' : ''} ${p.reveal ? 'pr-14' : ''}`} />
  )
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={p.id} className="text-sm font-semibold">{p.label}</label>
      {p.reveal ? (
        <div className="relative">
          {input}
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={show}
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-ink-soft hover:text-ink">
            <Icon name={show ? 'eyeoff' : 'eye'} size={22} sw={2} />
          </button>
        </div>
      ) : input}
      {p.hint && !p.err && <span id={`${p.id}-h`} className="help">{p.hint}</span>}
      {p.err && <span id={`${p.id}-e`} className="flex items-start gap-1.5"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8E1B21" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.01" /></svg><ErrorMsg>{p.err}</ErrorMsg></span>}
      {p.after}
    </div>
  )
}

/** Jeda kirim ulang email (detik), mengikuti batas kirim email Supabase. */
const JEDA = 60
/** Tombol "Kirim ulang email" dengan jeda hitung mundur. `mulai`: jeda langsung berjalan (email baru saja dikirim). */
function KirimUlang({ email, mulai = false }: { email: string; mulai?: boolean }) {
  const [sisa, setSisa] = useState(mulai ? JEDA : 0)
  const [state, setState] = useState<'idle' | 'kirim' | 'ok' | 'gagal'>('idle')
  const [umum, setUmum] = useState('') // pengumuman untuk pembaca layar: hanya saat tombol bisa dipakai lagi
  useEffect(() => {
    if (sisa <= 0) return
    const t = window.setTimeout(() => { setSisa(sisa - 1); if (sisa === 1) setUmum('Email konfirmasi bisa dikirim ulang sekarang.') }, 1000)
    return () => window.clearTimeout(t)
  }, [sisa])
  async function kirim() {
    if (!email) return
    setState('kirim'); setUmum('')
    try { await repo.resendSignup(email); setState('ok'); setSisa(JEDA) } catch { setState('gagal') }
  }
  return (
    <div className="flex flex-col gap-2">
      <button type="button" className="btn2" disabled={sisa > 0 || state === 'kirim' || !email} onClick={() => void kirim()}>
        {state === 'kirim' ? 'Mengirim…' : sisa > 0 ? `Kirim ulang dalam ${sisa} detik` : 'Kirim ulang email'}
      </button>
      <p role="status" className="help text-center">
        {state === 'ok' ? 'Email dikirim ulang. Cek lagi kotak masukmu.' : state === 'gagal' ? '' : umum}
      </p>
      {state === 'gagal' && <ErrorMsg>Gagal mengirim. Tunggu sebentar lalu coba lagi.</ErrorMsg>}
    </div>
  )
}

/** Halaman masuk (/masuk). Akun yang belum dikonfirmasi dan tautan kedaluwarsa mendapat pesan sendiri dengan tombol kirim ulang. */
export function Login() {
  const { setUser } = useApp()
  const nav = useNavigate()
  const st = useLocation().state as { email?: string } | null
  const [email, setEmail] = useState(st?.email ?? '')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [code, setCode] = useState<AppError['code']>()
  const [expired] = useState(linkWasExpired) // dibuka dari tautan konfirmasi yang kedaluwarsa
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true); setErr(''); setCode(undefined)
    try { setUser(await repo.signIn(email, pw)); clearLinkExpired(); markIntroSeen(); nav('/beranda') } catch (x) { setErr((x as Error).message); setCode((x as AppError).code) } finally { setBusy(false) }
  }
  const belum = code === 'belum-konfirmasi'
  return (
    <AuthFrame>
      <Back to="/" />
      <div className="flex flex-col items-center gap-3 text-center">
        <Netty pose={err && !belum ? 'sedih' : 'halo'} size={130} label={err && !belum ? 'Netty sedih' : 'Netty melambai'} />
        <h1 className="text-[30px] font-bold tracking-tight">Masuk</h1>
      </div>
      {(expired || belum) && (
        <section aria-label="Konfirmasi email" className="flex flex-col gap-3 rounded-2xl bg-primary-soft p-4">
          <p role="alert" className="flex items-start gap-2 font-medium"><Icon name="mail" size={22} sw={2} className="mt-0.5 shrink-0 text-primary" />
            {belum ? 'Email ini belum dikonfirmasi. Buka tautan di email kamu, atau kirim ulang.' : 'Tautan sudah kedaluwarsa. Kirim ulang email konfirmasi.'}</p>
          {!email && <p className="help">Isi email akunmu di bawah dulu.</p>}
          <KirimUlang email={email} />
        </section>
      )}
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field id="email" label="Email" type="email" value={email} set={setEmail} auto="email" bad={!!err && !belum} />
        <Field id="pw" label="Kata sandi" reveal value={pw} set={setPw} auto="current-password" err={err && !belum ? err : undefined} />
        <Link to="/lupa" className="link -my-1 min-h-[44px] self-end leading-[44px]">Lupa kata sandi?</Link>
        <button className="btn" disabled={busy || !email || !pw}>{busy ? 'Memproses…' : 'Masuk'}</button>
      </form>
      <div className="flex items-center gap-3 text-sm font-bold text-ink-soft"><span className="h-0.5 flex-1 bg-line" />Belum punya akun?<span className="h-0.5 flex-1 bg-line" /></div>
      <Link to="/daftar" className="btn2">Buat akun baru</Link>
    </AuthFrame>
  )
}

/** Halaman daftar (/daftar). Isian sesedikit mungkin, galat di samping isian, dan fokus ke isian salah pertama.
 *  Berhasil: ke /cek-email (perlu konfirmasi email) atau langsung ke Level 1 (mode lokal / konfirmasi nonaktif). */
export function Register() {
  const { setUser } = useApp()
  const nav = useNavigate()
  const wide = useWide()
  // Kembali dari "Ganti email": nama dan email sudah terisi, kata sandi kosong.
  const st = (useLocation().state as { name?: string; email?: string } | null) ?? getPending()
  const [f, setF] = useState({ name: st?.name ?? '', email: st?.email ?? '', pw: '' })
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [terdaftar, setTerdaftar] = useState(false)
  const [umum, setUmum] = useState('') // galat koneksi atau server lain
  const [busy, setBusy] = useState(false)
  // Mengubah isian menghapus galat isian itu (galat lama tidak menempel setelah diperbaiki).
  const ubah = (k: 'name' | 'email' | 'pw') => (v: string) => { setF((x) => ({ ...x, [k]: v })); setErrs(({ [k]: _, ...r }) => r); if (k === 'email') setTerdaftar(false) }
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    // Kumpulkan semua galat per kolom, lalu fokus ke kolom salah pertama.
    const x: Record<string, string> = {}
    if (!f.name.trim()) x.name = 'Tulis namamu dulu.'
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) x.email = 'Format email belum benar, contoh: budi@gmail.com.'
    if (f.pw.length < 8) x.pw = 'Kata sandi minimal 8 karakter.'
    setErrs(x); setTerdaftar(false); setUmum('')
    const firstBad = (['name', 'email', 'pw'] as const).find((k) => x[k])
    if (firstBad) { setTimeout(() => document.getElementById(firstBad)?.focus(), 0); return }
    setBusy(true)
    try {
      const u = await repo.signUp(f.name, f.email, f.pw)
      markIntroSeen()
      if (u) { setPending(null); setUser(u); nav('/materi/1'); return }
      const p = { name: f.name.trim(), email: f.email.trim() }
      setPending(p)
      nav('/cek-email', { state: p })
    } catch (z) {
      const er = z as AppError
      if (er.code === 'terdaftar') { setErrs({ email: er.message }); setTerdaftar(true); setTimeout(() => document.getElementById('email')?.focus(), 0) }
      else if (er.code === 'koneksi') setUmum(er.message)
      else { setErrs({ pw: er.message }); setTimeout(() => document.getElementById('pw')?.focus(), 0) }
    } finally { setBusy(false) }
  }
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col gap-6 px-6 pb-8 pt-10 md:max-w-[720px] md:flex-row md:items-center md:gap-10">
      {wide && <div className="shrink-0"><Netty pose="menunjuk" size={180} label="Netty menunjuk ke formulir" /></div>}
      <div className="flex w-full max-w-[440px] flex-col gap-5">
        <Back to="/" />
        <div className="flex flex-col items-center gap-1.5 text-center md:items-start md:text-left">
          {!wide && <Netty pose="senang" size={104} label="Netty senang" />}
          <h1 className="text-[30px] font-bold tracking-tight">Buat akun</h1>
          <p className="text-ink-soft">Progres belajarmu disimpan di akun ini, jadi bisa dilanjutkan dari HP atau laptop.</p>
        </div>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <Field id="name" label="Nama" value={f.name} set={ubah('name')} auto="name" err={errs.name} disabled={busy} autoFocus />
          <Field id="email" label="Email" type="email" value={f.email} set={ubah('email')} auto="email" err={errs.email} disabled={busy}
            after={terdaftar && <Link to="/masuk" state={{ email: f.email.trim() }} className="link min-h-[44px] self-start leading-[44px]">Masuk dengan email ini</Link>} />
          <Field id="pw" label="Kata sandi" reveal value={f.pw} set={ubah('pw')} auto="new-password" err={errs.pw} hint="Minimal 8 karakter" disabled={busy} />
          <p className="help leading-snug">Kami hanya menyimpan nama, email, dan progres belajarmu (XP, materi, dan skor kuis) untuk menjalankan aplikasi. {repo.mode === 'supabase' ? 'Data disimpan di layanan database Supabase' : 'Data disimpan di browser ini'}, tidak dipakai untuk iklan, dan bisa kamu hapus kapan saja lewat Profil, Hapus akun.</p>
          <ErrorMsg>{umum}</ErrorMsg>
          <button className="btn" disabled={busy}>{busy ? 'Membuat akun…' : 'Daftar'}</button>
        </form>
        <Link to="/masuk" className="btn2">Saya sudah punya akun</Link>
      </div>
    </main>
  )
}

/** Halaman cek email (/cek-email) setelah mendaftar. Email dibawa lewat state rute (bukan localStorage). */
export function CekEmail() {
  const st = (useLocation().state as { name?: string; email?: string } | null) ?? getPending()
  const h1 = useRef<HTMLHeadingElement>(null)
  useEffect(() => { h1.current?.focus() }, [])
  if (!st?.email) return <Navigate to="/daftar" replace />
  // Tiga langkah: akun sudah dibuat (selesai), buka email (sekarang), konfirmasi (berikutnya).
  const langkah: [string, string, 'done' | 'now' | 'next'][] = [
    ['Akun dibuat', 'Nama dan email sudah tersimpan.', 'done'],
    ['Buka email dari Jar’ecom', 'Cek juga folder Spam atau Promosi.', 'now'],
    ['Ketuk Konfirmasi email', 'Kamu langsung masuk ke Level 1.', 'next']
  ]
  const look = { done: 'border-pass bg-pass-soft text-pass', now: 'border-primary bg-primary-soft text-primary', next: 'border-[#8A96A8] bg-muted text-ink-soft' }
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col justify-center gap-5 px-6 pb-8 pt-10">
      <div className="flex flex-col items-center gap-2 text-center">
        <span aria-hidden className="flex h-[88px] w-[104px] items-center justify-center rounded-[20px] border-[3px] border-b-[7px] border-primary bg-primary-soft text-primary"><Icon name="mail" size={46} sw={2.2} /></span>
        <h1 ref={h1} tabIndex={-1} className="mt-2 text-[28px] font-bold tracking-tight outline-none">Cek email kamu</h1>
        <p className="leading-relaxed text-[#33415A]">Tautan konfirmasi dikirim ke<br /><b className="text-ink [overflow-wrap:anywhere]">{st.email}</b></p>
      </div>
      <section className="card flex flex-col gap-4 p-4">
        <ol className="flex flex-col">
          {langkah.map(([t, sub, k], i) => (
            <li key={t} className={`flex items-start gap-3 py-3 ${i ? 'border-t-2 border-[#EEF1F6]' : 'pt-0'}`}>
              <span aria-hidden className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-b-4 text-base font-extrabold ${look[k]}`}>{k === 'done' ? <Icon name="check" size={18} sw={3.2} /> : i + 1}</span>
              <span><b className={`block text-base ${k === 'next' ? 'text-ink-soft' : ''}`}>{t}</b><span className="help leading-snug">{sub}</span></span>
              <span className="sr-only">{k === 'done' ? ', selesai' : k === 'now' ? ', langkah sekarang' : ''}</span>
            </li>
          ))}
        </ol>
        <KirimUlang email={st.email} mulai />
      </section>
      <div className="flex flex-col items-center gap-1 text-base">
        <p>Salah email? <Link to="/daftar" state={{ name: st.name, email: st.email }} className="link inline-block min-h-[44px] leading-[44px]">Ganti email</Link></p>
        <p>Sudah konfirmasi? <Link to="/masuk" state={{ email: st.email }} className="link inline-block min-h-[44px] leading-[44px]">Masuk</Link></p>
      </div>
    </main>
  )
}

/** Halaman lupa kata sandi (/lupa). Pesan konfirmasi sama baik email terdaftar maupun tidak (tidak membocorkan akun). */
export function Forgot() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')
  async function submit(e: FormEvent) {
    e.preventDefault()
    setErr('')
    try { await repo.resetPassword(email); setSent(true) } catch (x) { setErr((x as Error).message) }
  }
  return (
    <AuthFrame>
      <Back to="/masuk" />
      {sent ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Netty pose="senang" size={160} label="Netty senang" />
          <h1 className="text-[28px] font-bold">Cek email kamu</h1>
          <p className="max-w-[320px] text-ink-soft">Jika email terdaftar, tautan untuk mengatur ulang kata sandi sudah dikirim.</p>
          <Link to="/masuk" className="btn">Kembali ke masuk</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center gap-2 text-center">
            <span aria-hidden className="flex h-[96px] w-[96px] items-center justify-center rounded-[28px] border-[3px] border-b-[7px] border-primary bg-primary-soft text-primary"><Icon name="lock" size={48} sw={2.2} /></span>
            <h1 className="mt-2 text-[30px] font-bold tracking-tight">Lupa kata sandi</h1>
            <p className="text-ink-soft">Tulis email akunmu. Kami kirim tautan untuk membuat kata sandi baru.</p>
          </div>
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <Field id="email" label="Email" type="email" value={email} set={setEmail} auto="email" err={err || undefined} />
            <button className="btn" disabled={!email}>Kirim tautan</button>
          </form>
        </>
      )}
    </AuthFrame>
  )
}

/** Halaman atur kata sandi baru (/sandi-baru), dibuka dari tautan email. Tanpa sesi dari tautan, tampil "Tautan tidak berlaku". */
export function NewPassword() {
  const { ready, user, setUser } = useApp()
  const nav = useNavigate()
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault()
    const x: Record<string, string> = {}
    if (pw.length < 8) x.pw = 'Kata sandi minimal 8 karakter'
    if (pw2 !== pw) x.pw2 = 'Kata sandi tidak sama'
    setErrs(x)
    const firstBad = (['pw', 'pw2'] as const).find((k) => x[k])
    if (firstBad) { setTimeout(() => document.getElementById(firstBad)?.focus(), 0); return }
    setBusy(true)
    try { await repo.updatePassword(pw); setDone(true); if (user) setUser(user) } catch (z) { setErrs({ pw: (z as Error).message }) } finally { setBusy(false) }
  }
  if (!ready) return <AuthFrame><p role="status" className="help text-center">Memuat…</p></AuthFrame>
  if (done) {
    return (
      <AuthFrame>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Netty pose="senang" size={160} label="Netty senang" />
          <h1 className="text-[28px] font-bold">Kata sandi diperbarui</h1>
          <p className="max-w-[320px] text-ink-soft">Mulai sekarang masuk dengan kata sandi yang baru.</p>
          <button type="button" className="btn" onClick={() => nav('/beranda')}>Ke beranda</button>
        </div>
      </AuthFrame>
    )
  }
  if (!user) {
    return (
      <AuthFrame>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Netty pose="sedih" size={140} label="Netty sedih" />
          <h1 className="text-[28px] font-bold">Tautan tidak berlaku</h1>
          <p className="max-w-[320px] text-ink-soft">Tautan atur ulang kata sandi sudah dipakai atau kedaluwarsa. Minta tautan baru.</p>
          <Link to="/lupa" className="btn">Minta tautan baru</Link>
          <Link to="/masuk" className="link min-h-[44px] leading-[44px]">Kembali ke masuk</Link>
        </div>
      </AuthFrame>
    )
  }
  return (
    <AuthFrame>
      <h1 className="text-[30px] font-bold tracking-tight">Atur kata sandi baru</h1>
      <p className="text-ink-soft">Untuk akun {user.email}. Pilih kata sandi yang belum pernah kamu pakai.</p>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field id="pw" label="Kata sandi baru" type="password" value={pw} set={setPw} auto="new-password" err={errs.pw} hint="Minimal 8 karakter" />
        <Field id="pw2" label="Ulangi kata sandi baru" type="password" value={pw2} set={setPw2} auto="new-password" err={errs.pw2} />
        <button className="btn" disabled={busy}>{busy ? 'Memproses…' : 'Simpan kata sandi'}</button>
      </form>
    </AuthFrame>
  )
}
