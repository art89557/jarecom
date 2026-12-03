// Profil dan pengaturan: identitas, etalase lencana, kartu pencapaian, pengaturan (suara, gerak, pasang aplikasi), dan akun.
import { useEffect, useState, type ReactNode } from 'react'
import { installEvent, onInstall, promptInstall, type InstallEvent } from '../lib/onboarding'
import { Link, useNavigate } from 'react-router-dom'
import { repo } from '../lib'
import { setSound, soundOn } from '../lib/sound'
import { setVoice, voiceOn } from '../lib/voice'
import { nettyQuiet, reduceOn, setNettyQuiet, setReduce, setTextSize, setTheme, TEXT_SIZES, textSize, theme, THEMES, type TextSize, type Theme } from '../lib/prefs'
import { shareCard } from '../lib/shareCard'
import { badgeState, levelLabel } from '../lib/engine'
import { LEVELS } from '../content'
import { useApp } from '../state'
import { Icon, LevelBadge, type IconName } from '../components/icons'
import { Netty } from '../components/ui'
import { NameDialog, PasswordDialog } from '../components/AccountDialogs'
import Confirm from '../components/Confirm'

/** Kotak ikon untuk baris pengaturan. `danger` = merah (Keluar). */
const chipIc = (i: IconName, danger = false) => (
  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${danger ? 'bg-fail-soft text-fail' : 'bg-muted text-ink'}`}><Icon name={i} size={22} sw={2.2} /></span>
)
// Kelas baris: tinggi minimal 60px, garis pemisah antar-baris.
const ROW = 'flex min-h-[60px] w-full items-center gap-3 border-t-2 border-[#EEF1F6] px-3.5 py-2 text-left first:border-t-0'
const Chev = () => <Icon name="arrow" size={20} sw={2.4} className="shrink-0 text-ink-soft" />

/** Baris pengaturan dengan saklar hidup/mati. Keterangan dibacakan pembaca layar. */
function Toggle({ icon, title, desc, on, onChange }: { icon: IconName; title: string; desc: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={`${ROW} cursor-pointer hover:bg-muted`}>
      {chipIc(icon)}
      <span className="flex flex-1 flex-col"><span className="text-base font-bold">{title}</span><span className="help leading-snug">{desc}</span></span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden className="relative h-[30px] w-[52px] shrink-0 rounded-full bg-[#8995A8] transition peer-checked:bg-primary peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink after:absolute after:left-[3px] after:top-[3px] after:h-6 after:w-6 after:rounded-full after:bg-white after:shadow-[0_2px_0_rgba(15,27,45,.25)] after:transition after:content-[''] peer-checked:after:translate-x-[22px]" />
    </label>
  )
}

/** Baris tautan ke halaman lain. */
const Row = ({ icon, title, to }: { icon: IconName; title: string; to: string }) => (
  <Link to={to} className={`${ROW} hover:bg-muted`}>{chipIc(icon)}<span className="flex-1 text-base font-bold">{title}</span><Chev /></Link>
)

/** Baris tombol (aksi di halaman ini). */
const Act = ({ icon, title, onClick, danger }: { icon: IconName; title: string; onClick: () => void; danger?: boolean }) => (
  <button type="button" onClick={onClick} className={`${ROW} ${danger ? 'text-fail hover:bg-fail-soft' : 'hover:bg-muted'}`}>{chipIc(icon, danger)}<span className="flex-1 text-base font-bold">{title}</span>{!danger && <Chev />}</button>
)

/** Kartu pengelompokan dengan judul di dalamnya. */
const Group = ({ title, children }: { title?: string; children: ReactNode }) => (
  <section className="overflow-hidden rounded-[18px] border-2 border-b-[5px] border-line bg-white" aria-label={title}>
    {title && <h2 className="px-3.5 pb-1 pt-3.5 text-[17px] font-extrabold">{title}</h2>}
    <div className="flex flex-col">{children}</div>
  </section>
)

/** Pilihan bersegmen kecil di kanan baris (Tema, Ukuran teks). */
function Seg<T extends string>({ label, opts, val, set }: { label: string; opts: [T, string, string][]; val: T; set: (v: T) => void }) {
  return (
    <div className={`${ROW} flex-wrap`} role="radiogroup" aria-label={label}>
      <span className="flex flex-1 items-center gap-3">{chipIc(label === 'Tema' ? 'moon' : 'type')}<span className="text-base font-bold">{label}</span></span>
      <span className="flex gap-1 rounded-xl bg-muted p-[3px]">
        {opts.map(([k, short, full]) => (
          <button key={k} type="button" role="radio" aria-checked={val === k} aria-label={full} onClick={() => set(k)}
            className={`min-h-[40px] min-w-[44px] rounded-lg px-2.5 text-sm font-extrabold ${val === k ? 'bg-white text-primary shadow-[0_2px_0_#DDE3EC]' : 'text-ink-soft'}`}>{short}</button>
        ))}
      </span>
    </div>
  )
}

/** Halaman Profil (/profil). */
export default function Profile() {
  const { user, progress, signOut, setTour, setUser } = useApp()
  const nav = useNavigate()
  const [snd, setSnd] = useState(soundOn()) // efek suara aktif
  const [vc, setVc] = useState(voiceOn()) // suara panduan aktif
  const [red, setRed] = useState(reduceOn()) // kurangi animasi aktif
  const [quiet, setQuiet] = useState(nettyQuiet()) // Netty diam (tanpa gelembung ucapan)
  const [askDel, setAskDel] = useState(false) // dialog konfirmasi hapus akun
  const [delErr, setDelErr] = useState('')
  // Hapus akun permanen (data di server atau di browser ini), lalu kembali ke halaman awal.
  async function removeAccount() {
    setAskDel(false); setDelErr('')
    try { await repo.deleteAccount(); setUser(null); nav('/', { replace: true }) } catch (e) { setDelErr((e as Error).message) }
  }
  const [ts, setTs] = useState<TextSize>(textSize()) // ukuran teks
  const [tm, setTm] = useState<Theme>(theme()) // tema terang/gelap
  const [msg, setMsg] = useState('') // pesan hasil bagikan kartu
  const [dlg, setDlg] = useState<'nama' | 'sandi' | null>(null) // dialog yang terbuka
  const [note, setNote] = useState('') // pesan setelah ubah nama/kata sandi
  // Peristiwa pemasangan PWA yang ditahan browser; dipakai tombol "Pasang aplikasi".
  // Ditahan sejak aplikasi dimuat (lib/onboarding.ts), karena browser hanya mengirimnya sekali.
  const [bip, setBip] = useState<InstallEvent | null>(installEvent())
  useEffect(() => onInstall(setBip), [])
  const name = user?.name ?? ''
  // Etalase lencana: tampilkan hingga 3 slot, emas lebih dulu lalu biru, sisanya diisi "Berikutnya".
  const earned = LEVELS.map((l) => l.level).filter((n) => badgeState(n, progress) !== 'off')
  const show = [...earned.filter((n) => badgeState(n, progress) === 'gold').reverse(), ...earned.filter((n) => badgeState(n, progress) === 'got').reverse()].slice(0, 3)
  const nextN = LEVELS.map((l) => l.level).find((n) => badgeState(n, progress) === 'off')
  const slots: { n: number; cap: string }[] = show.map((n) => ({ n, cap: `Level ${n} · ${badgeState(n, progress) === 'gold' ? 'Emas' : 'Lulus'}` }))
  while (slots.length < 3 && nextN !== undefined) slots.push({ n: nextN + (slots.length - show.length), cap: 'Berikutnya' })
  // Bagikan kartu pencapaian (Web Share) atau unduh sebagai gambar.
  async function share() {
    setMsg('')
    try {
      const r = await shareCard(name, progress)
      setMsg(r === 'diunduh' ? 'Kartu tersimpan sebagai gambar.' : r === 'dibagikan' ? 'Kartu dibagikan.' : '')
    } catch { setMsg('Kartu belum bisa dibuat. Coba lagi.') }
  }
  const stat = (v: string, l: string) => <div className="min-w-0 flex-1 rounded-xl bg-primary-dark px-1 py-2 text-center"><div className="font-display text-[22px] font-bold leading-tight">{v}</div><div className="text-sm">{l}</div></div>
  return (
    <div className="flex flex-col gap-4">
      <h1 className="sr-only">Profil dan pengaturan</h1>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-7">
        <div className="flex min-w-0 flex-col gap-4 lg:w-[520px] lg:shrink-0">
          <section className="flex items-center gap-4 rounded-[22px] bg-primary p-[18px] text-white shadow-[0_6px_0_#1B44C4]" aria-label="Profil">
            <span aria-hidden className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-white font-display text-[34px] font-bold text-primary shadow-[0_4px_0_#A9BEFB]">{name.charAt(0).toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-[24px] font-bold leading-tight">{name}</div>
              <div className="truncate text-sm opacity-90">{user?.email}</div>
              <div className="mt-2 flex flex-wrap gap-1.5"><span className="rounded-full bg-black/20 px-2.5 py-1 text-[13px] font-extrabold">Level {levelLabel(progress)}</span><span className="xp-chip rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[13px] font-extrabold text-[#B45309]">{progress.xp} XP</span></div>
            </div>
          </section>

          <section className="card flex flex-col gap-1.5 p-4" aria-label="Etalase lencana">
            <div className="flex items-center justify-between"><h2 className="text-[17px] font-extrabold">Etalase lencana</h2><Link to="/progres/lencana" className="inline-flex min-h-[44px] items-center gap-1 text-[15px] font-semibold text-primary hover:underline">Lihat semua<Icon name="arrow" size={18} sw={2.2} /></Link></div>
            <div className="flex justify-between gap-2">
              {slots.map((s, i) => (
                <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center"><LevelBadge level={Math.min(s.n, 11)} state={s.cap === 'Berikutnya' ? 'off' : badgeState(s.n, progress)} size={76} /><span className="text-sm font-semibold">{s.cap}</span></div>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3" aria-label="Kartu pencapaian">
            <div className="flex items-center justify-between"><h2 className="text-[17px] font-extrabold">Kartu pencapaian</h2><span className="help">Pratinjau gambar</span></div>
            <div className="flex flex-col gap-3.5 rounded-[22px] bg-primary p-[18px] text-white shadow-[0_10px_24px_rgba(36,87,245,.25)]">
              <div className="flex items-center gap-3.5">
                <Netty pose="rayakan" size={84} label="Netty merayakan" bob />
                <div className="min-w-0"><div className="text-sm font-semibold tracking-wide opacity-90">KARTU PENCAPAIAN</div><div className="truncate font-display text-[26px] font-bold leading-tight">{name} · Level {levelLabel(progress)}</div><div className="text-[15px] opacity-95">Belajar Jaringan Komputer</div></div>
              </div>
              <div className="flex gap-2">{stat(String(progress.xp), 'XP')}{stat(String(progress.passed.length), 'Lencana')}{stat(String(progress.perfect.length), 'Emas')}{stat(`${progress.passed.length}/11`, 'Lulus')}</div>
              <div className="flex items-center gap-2 text-sm font-semibold"><img src="/logo.svg" width={22} height={22} alt="" aria-hidden className="rounded-md bg-white p-0.5" />Jar’ecom</div>
            </div>
            <button type="button" onClick={() => void share()} className="btn gap-2"><Icon name="share2" size={20} sw={2.2} />Bagikan kartu</button>
            {msg && <p role="status" className="help text-center">{msg}</p>}
          </section>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Group title="Tampilan">
            <Seg label="Tema" opts={THEMES.map(([k, t]) => [k, k === 'sistem' ? 'Auto' : t, t] as [Theme, string, string])} val={tm} set={(k) => { setTm(k); setTheme(k) }} />
            <Seg label="Ukuran teks" opts={TEXT_SIZES.map(([k, t], i) => [k, ['A', 'A+', 'A++'][i], t] as [TextSize, string, string])} val={ts} set={(k) => { setTs(k); setTextSize(k) }} />
            <Toggle icon="motion" title="Kurangi animasi" desc="Matikan gerak Netty dan efek perayaan" on={red} onChange={(v) => { setRed(v); setReduce(v) }} />
            <Toggle icon="chat" title="Netty diam" desc="Sembunyikan gelembung ucapan Netty" on={quiet} onChange={(v) => { setQuiet(v); setNettyQuiet(v) }} />
          </Group>
          <Group title="Suara">
            <Toggle icon="volume" title="Suara efek" desc="Bunyi saat jawaban benar atau salah" on={snd} onChange={(v) => { setSnd(v); setSound(v) }} />
            <Toggle icon="volume" title="Suara panduan" desc="Tombol Dengarkan di tur panduan" on={vc} onChange={(v) => { setVc(v); setVoice(v) }} />
          </Group>
          <Group>
            {bip && <Act icon="phone" title="Pasang ke layar utama" onClick={() => void promptInstall()} />}
            <Act icon="play" title="Lihat panduan lagi" onClick={() => { nav('/beranda'); setTour(true) }} />
            <Row icon="help" title="Bantuan" to="/bantuan" />
            <Row icon="users" title="Kredit" to="/kredit" />
          </Group>
          <Group title="Akun">
            <Act icon="edit" title="Ubah nama" onClick={() => { setNote(''); setDlg('nama') }} />
            <Act icon="key" title="Ubah kata sandi" onClick={() => { setNote(''); setDlg('sandi') }} />
            <Act icon="logout" title="Keluar" danger onClick={async () => { await signOut(); nav('/masuk') }} />
          </Group>
          {note && <p role="status" className="help">{note}</p>}
          <p className="help">Mode data: {repo.mode === 'supabase' ? 'Supabase (tersimpan di server)' : 'lokal (tersimpan di browser ini)'}</p>
          <button type="button" onClick={() => setAskDel(true)} className="min-h-[44px] self-center rounded-xl px-3 text-[15px] font-semibold text-fail underline-offset-2 hover:underline">Hapus akun</button>
          {delErr && <p role="alert" className="text-sm font-medium text-fail">{delErr}</p>}
        </div>
      </div>
      {askDel && <Confirm title="Hapus akun?" body={`Akun ${user?.email ?? ''} beserta XP, lencana, dan seluruh progres akan dihapus permanen dan tidak bisa dikembalikan.`} ok="Ya, hapus akun" cancel="Batal" onOk={() => void removeAccount()} onCancel={() => setAskDel(false)} />}
      {dlg === 'nama' && <NameDialog current={name} onClose={() => setDlg(null)} onSaved={(u) => { setUser(u); setDlg(null); setNote('Nama diperbarui.') }} />}
      {dlg === 'sandi' && <PasswordDialog onClose={() => setDlg(null)} onSaved={() => { setDlg(null); setNote('Kata sandi diperbarui.') }} />}
    </div>
  )
}
