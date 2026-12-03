// Halaman satu misi Lab (/lab/:n): area kerja bergaya Cisco Packet Tracer, palet perangkat, Instructions, PDU List, dan Undo.
// Istilah alat mengikuti Packet Tracer (bahasa Inggris) dengan keterangan kecil bahasa Indonesia. Aturan langkah ada di src/lib/lab.ts.
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPE } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { Back, Netty, type Pose } from '../../components/ui'
import Confirm from '../../components/Confirm'
import { useApp } from '../../state'
import Tour from '../../components/Tour'
import { loadLabDraft, saveLabDraft } from '../../lib/labDraft'
import { LAB_TOUR_STEPS, NEW_TOOL_TIPS, labTourSeen, markLabTourSeen } from '../../lib/tour'
import { reduceOn } from '../../lib/prefs'
import { repo } from '../../lib'
import { DeviceDialog } from './DeviceDialog'
import { DevIcon, PaletteBtn, ToolBtn, hopText } from './parts'
import { CABLE, LABEL, MISSIONS, MODEL, dev, freePort, ipPdu, isEnd, labDone, labOpen, linkDown, linkOf, needKind, missionTools, ping, setLabDone, type CableKind, type Dev, type DevType, type Link as Cable, type Mission, type Net, type Pdu } from '../../lib/lab'

// ---------------------------------------------------------------- Halaman misi

type Tool = 'select' | 'delete' | 'place' | 'cable' | 'pdu'
type Cat = 'network' | 'end' | 'conn'
/** Paket yang sedang berjalan di mode Simulation. */
interface Anim { path: string[]; hop: number; t: number; from: string; to: string }

const W = 800, H = 520 // koordinat virtual area kerja

/** Halaman satu misi lab. Diberi key nomor misi supaya pindah misi memulai keadaan baru (dan memuat simpanan misi itu). */
export function LabPlay() {
  const { n } = useParams()
  return <Mission key={n} />
}

function Mission() {
  const { n } = useParams()
  const nav = useNavigate()
  const { user } = useApp()
  const m = MISSIONS.find((x) => String(x.n) === n)
  const done = user ? labDone(user.id) : []
  const blocked = !m || !labOpen(done, m.n)
  useEffect(() => { if (blocked) nav('/lab', { replace: true }) }, [blocked, nav])

  // Lanjutkan pekerjaan terakhir di misi ini bila ada (pindah menu tidak menghapus area kerja).
  const [draft] = useState(() => (user && m ? loadLabDraft(user.id, m.n) : null))
  const [net, setNet] = useState<Net>(() => draft?.net ?? m?.start?.() ?? { devices: [], links: [] })
  const [cableKind, setCableKind] = useState<'auto' | CableKind>('auto')
  const [pdus, setPdus] = useState<Pdu[]>(() => draft?.pdus ?? [])
  const [step, setStep] = useState(() => draft?.step ?? 0)
  const [since, setSince] = useState(() => draft?.since ?? 0)
  const [tool, setTool] = useState<Tool>('select')
  const [cat, setCat] = useState<Cat>('network')
  const [allTools, setAllTools] = useState(false) // tampilkan semua alat, bukan hanya alat misi ini
  const [placeType, setPlaceType] = useState<DevType | null>(null)
  const [first, setFirst] = useState<string | null>(null) // ujung pertama kabel / pengirim PDU
  const [mode, setMode] = useState<'realtime' | 'sim'>('realtime')
  const [anim, setAnim] = useState<Anim | null>(null)
  const [events, setEvents] = useState<string[]>([])
  const [dialog, setDialog] = useState<string | null>(null)
  const [hint, setHint] = useState(true)
  const [toast, setToast] = useState<{ text: string; warn?: boolean } | null>(null)
  const [finished, setFinished] = useState(() => draft?.finished ?? false)
  const [showDone, setShowDone] = useState(false)
  const area = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: string; ox: number; oy: number; cx: number; cy: number; moved: boolean } | null>(null)

  const [mood, setMood] = useState<[Pose, string]>(['menunjuk', 'Ikuti langkah biru di bawah ya.']) // reaksi Netty
  // Misi yang memunculkan alat baru: Netty mengenalkannya di awal misi.
  useEffect(() => {
    const tip = NEW_TOOL_TIPS[m?.n ?? 0]
    if (draft && !draft.finished) { setMood(['senang', 'Lanjut dari pekerjaan terakhirmu ya.']); setToast({ text: 'Melanjutkan pekerjaan terakhir. Pilih Reset untuk mulai dari awal.' }) }
    else setMood(tip ? ['halo', tip] : ['menunjuk', 'Ikuti langkah biru di bawah ya.'])
  }, [m?.n, draft])
  // Tur Lab: muncul sekali di perangkat ini saat pertama membuka misi, bisa diulang dari tombol Tur.
  // Tur Lab: otomatis saat pertama membuka misi, atau diminta dari Bantuan lewat state rute { tur: true }.
  const [labTour, setLabTour] = useState(() => (history.state?.usr as { tur?: boolean } | null)?.tur === true || (!!user && !labTourSeen(user.id)))
  const endLabTour = useCallback(() => { if (user) markLabTourSeen(user.id); setLabTour(false) }, [user])
  const say = (text: string, warn = false) => { setToast({ text, warn }); if (warn) setMood(['khawatir', /salah untuk/.test(text) ? 'Kabelnya salah jenis. Lihat lampu merahnya.' : 'Ups, cek lagi ya.']) }
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t) }, [toast])

  // Kabel baru menyala oranye dulu, lalu hijau setelah 1,3 detik (seperti port switch di Packet Tracer).
  useEffect(() => {
    if (!net.links.some((l) => !l.ready)) return
    const t = setTimeout(() => setNet((p) => ({ ...p, links: p.links.map((l) => ({ ...l, ready: true })) })), 1300)
    return () => clearTimeout(t)
  }, [net.links])

  // Majukan langkah selama syaratnya terpenuhi. Kemajuan tidak mundur (seperti Completion di Packet Tracer).
  useEffect(() => {
    if (!m) return
    let i = step, s = since
    while (i < m.steps.length && m.steps[i].ok({ net, pdus: pdus.slice(s) })) { i++; s = pdus.length }
    if (i !== step) { setStep(i); setSince(s); if (i < m.steps.length) setMood(['senang', 'Langkah selesai, lanjut!']) }
    if (i === m.steps.length && !finished) { setFinished(true); setShowDone(true); setMood(['menari', 'Misi selesai! Keren!']); if (user) { setLabDone(user.id, m.n); void repo.saveLab(m.n).catch(() => { /* tersimpan di perangkat; dikirim lagi saat masuk berikutnya */ }) } }
  }, [net, pdus, step, since, m, finished, user])

  // Gerakkan paket di mode Simulation; dengan "kurangi animasi" paket langsung sampai.
  const animRef = useRef<Anim | null>(null)
  animRef.current = anim
  const netRef = useRef(net)
  const pdusRef = useRef<Pdu[]>(draft?.pdus ?? [])
  // Simpan otomatis setiap ada perubahan di area kerja.
  useEffect(() => { if (user && m) saveLabDraft(user.id, m.n, { net, pdus, step, since, finished }) }, [user, m, net, pdus, step, since, finished])
  netRef.current = net
  useEffect(() => {
    if (!anim) return
    if (reduceOn() || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setAnim(null); finishPdu(anim.from, anim.to, true); return }
    let raf = 0, last = performance.now()
    const tick = (now: number) => {
      const a = animRef.current; if (!a) return
      let t = a.t + (now - last) / 450, hop = a.hop
      last = now
      if (t >= 1) {
        hop++; t = 0
        if (hop >= a.path.length - 1) { setAnim(null); finishPdu(a.from, a.to, true); return }
        const g = netRef.current
        setEvents((e) => [...e, hopText(g, a.path[hop - 1], a.path[hop], a.path[hop + 1])].slice(-8))
      }
      setAnim({ ...a, t, hop })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anim === null])

  if (!m || blocked) return null

  /** Catat hasil PDU ke daftar. */
  function finishPdu(from: string, to: string, sim = false) {
    record({ ...makePdu(from, to, pdusRef.current.length + 1), sim })
  }
  /** Simple PDU: di misi ber-IP memakai IP tujuan, di misi lain cukup jalur kabel. */
  function makePdu(from: string, to: string, num: number): Pdu {
    const g = netRef.current, t = dev(g, to)
    if (!m?.ip) return ping(g, from, to, num)
    if (!t?.ip) return { n: num, src: dev(g, from)?.name ?? '?', dst: t?.name ?? '?', ok: false, why: `${t?.name} belum punya IP Address.`, path: [], cmd: 'pdu' }
    return ipPdu(g, from, t.ip, num, 'pdu')
  }
  /** Catat satu hasil ke PDU List (juga dipakai Command Prompt). */
  function record(r: Pdu) {
    pdusRef.current = [...pdusRef.current, r]
    setPdus(pdusRef.current)
    say(r.ok ? `Successful: ${r.src} ke ${r.dst}` : `Failed: ${r.why}`, !r.ok)
    if (r.ok) setMood(['senang', 'Paketnya sampai!'])
    setEvents((e) => [...e, r.ok ? `ICMP Echo Reply sampai di ${r.src}` : `Paket gagal: ${r.why}`].slice(-8))
  }

  // Undo: simpan keadaan area kerja sebelum setiap aksi pengguna (taruh, sambung, hapus, geser). Paling banyak 30 langkah.
  const hist = useRef<Net[]>([])
  const [, setHistLen] = useState(0)
  const snap = () => { hist.current = [...hist.current.slice(-29), netRef.current]; setHistLen(hist.current.length) }
  function undo() {
    const prev = hist.current.pop(); setHistLen(hist.current.length)
    if (!prev) return
    setNet(prev); setFirst(null); say('Aksi terakhir dibatalkan.')
  }
  const [askReset, setAskReset] = useState(false) // dialog konfirmasi Reset Activity
  // Ctrl+Z / Cmd+Z membatalkan aksi terakhir (kecuali sedang mengetik di kolom isian atau dialog perangkat terbuka).
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z' || e.shiftKey || dialog) return
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable="true"]')) return
      e.preventDefault(); undo()
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })

  /** Pilih alat di toolbar. */
  const pick = (t: Tool, type: DevType | null = null) => { setTool(t); setPlaceType(type); setFirst(null) }

  /** Klik area kerja kosong: taruh perangkat. Keyboard: Enter menaruh di posisi kosong berikutnya. */
  function placeAt(x: number, y: number) {
    if (tool !== 'place' || !placeType) return
    let c = 0
    while (net.devices.some((x) => x.name === `${LABEL[placeType]}${c}`)) c++
    const d: Dev = { id: `d${Date.now()}${c}`, type: placeType, name: `${LABEL[placeType]}${c}`, x, y, on: true, off: {} }
    snap()
    setNet((p) => ({ ...p, devices: [...p.devices, d] }))
  }
  function areaClick(e: React.MouseEvent<HTMLButtonElement>) {
    const r = area.current!.getBoundingClientRect()
    if (e.detail === 0) { const k = net.devices.length; placeAt(120 + (k % 5) * 140, 110 + Math.floor(k / 5) * 140); return }
    placeAt(Math.max(48, Math.min(W - 48, ((e.clientX - r.left) * W) / r.width)), Math.max(48, Math.min(H - 70, ((e.clientY - r.top) * H) / r.height)))
  }

  /** Klik perangkat: tergantung alat yang aktif. */
  function devClick(id: string) {
    const d = dev(net, id)!
    if (tool === 'delete') {
      snap()
      setNet((p) => ({ devices: p.devices.filter((x) => x.id !== id), links: p.links.filter((l) => l.a !== id && l.b !== id) }))
      return say(`${d.name} dihapus beserta kabelnya.`)
    }
    if (tool === 'cable') {
      if (!first) { if (!freePort(net, d)) return say(`${d.name} hanya punya 1 port (FastEthernet0) dan sudah terpakai.`, true); setFirst(id); return say(`Kabel dari ${d.name}. Klik perangkat tujuan.`) }
      if (first === id) { setFirst(null); return }
      const a = dev(net, first)!
      if (linkOf(net, a.id, d.id)) { setFirst(null); return say(`${a.name} dan ${d.name} sudah tersambung.`, true) }
      const pa = freePort(net, a), pb = freePort(net, d)
      if (!pa || !pb) { setFirst(null); return say(`Port ${!pa ? a.name : d.name} sudah penuh.`, true) }
      const need = needKind(a.type, d.type)
      const kind = cableKind === 'auto' ? need : cableKind
      const l: Cable = { id: `l${Date.now()}`, a: a.id, b: d.id, pa, pb, ready: false, kind, manual: cableKind !== 'auto' }
      snap()
      setNet((p) => ({ ...p, links: [...p.links, l] }))
      setFirst(null)
      if (kind !== need) return say(`Kabel ${CABLE[kind]} salah untuk ${a.name}–${d.name}: lampu merah. Yang benar ${CABLE[need]}.`, true)
      return say(`Tersambung (${CABLE[kind]}): ${a.name} ${pa} ke ${d.name} ${pb}. Tunggu lampu hijau.`)
    }
    if (tool === 'pdu') {
      if (!isEnd(d)) return say('Simple PDU dikirim dari PC atau Laptop.', true)
      if (!first) { setFirst(id); return say(`Pengirim: ${d.name}. Klik PC tujuan.`) }
      if (first === id) { setFirst(null); return }
      const from = first; setFirst(null)
      if (mode === 'realtime' || anim) return finishPdu(from, id)
      const path = makePdu(from, id, 0).path
      setEvents([`ICMP Echo Request dibuat di ${dev(net, from)?.name} untuk ${d.name}`])
      if (path.length < 2) return finishPdu(from, id)
      setAnim({ path: [...path, ...path.slice(0, -1).reverse()], hop: 0, t: 0, from, to: id })
      return
    }
    if (tool === 'select') setDialog(id)
  }

  // Geser perangkat dengan alat Select.
  function down(e: RPE, id: string) {
    if (tool !== 'select') return
    const d = dev(net, id)!
    drag.current = { id, ox: d.x, oy: d.y, cx: e.clientX, cy: e.clientY, moved: false }
  }
  function move(e: RPE) {
    const g = drag.current; if (!g) return
    const r = area.current!.getBoundingClientRect()
    const dx = ((e.clientX - g.cx) * W) / r.width, dy = ((e.clientY - g.cy) * H) / r.height
    if (!g.moved && Math.hypot(dx, dy) < 6) return
    if (!g.moved) snap() // satu langkah undo per geseran
    g.moved = true
    const x = Math.max(48, Math.min(W - 48, g.ox + dx)), y = Math.max(48, Math.min(H - 70, g.oy + dy))
    setNet((p) => ({ ...p, devices: p.devices.map((d) => (d.id === g.id ? { ...d, x, y } : d)) }))
  }
  const up = () => { setTimeout(() => (drag.current = null), 0) }
  const wasDrag = () => !!drag.current?.moved

  function cableClick(l: Cable) {
    if (tool !== 'delete') return say('Untuk mencabut kabel, pilih alat Delete lalu klik kabelnya.')
    snap()
    setNet((p) => ({ ...p, links: p.links.filter((x) => x.id !== l.id) }))
    say(`Kabel ${dev(net, l.a)?.name}–${dev(net, l.b)?.name} dicabut.`)
  }

  function reset(mm: Mission | undefined = m) {
    hist.current = []; setHistLen(0)
    setMood(['menunjuk', 'Mulai lagi dari awal. Semangat!']); setNet(mm?.start?.() ?? { devices: [], links: [] }); pdusRef.current = []; setPdus([]); setStep(0); setSince(0); setEvents([]); setAnim(null)
    setFinished(false); setShowDone(false); pick('select'); say('Activity di-reset. Mulai dari langkah 1.')
  }

  // Progressive disclosure: hanya alat yang dipakai misi ini (lihat missionTools di lib/lab.ts), kecuali pengguna memilih Semua alat.
  const tw = missionTools(m.n)
  const show = { sim: allTools || tw.sim, hub: allTools || tw.hub, router: allTools || tw.router, manual: allTools || tw.manualCables }
  if (!show.sim && mode === 'sim') setMode('realtime') // alat Simulation disembunyikan lagi: kembali ke Realtime
  const pct = Math.round((Math.min(step, m.steps.length) / m.steps.length) * 100)
  const cur = m.steps[Math.min(step, m.steps.length - 1)]
  const next = MISSIONS.find((x) => x.n === m.n + 1)
  const status = tool === 'place' && placeType ? `Klik area kerja untuk menaruh ${MODEL[placeType]}.`
    : tool === 'cable' ? (first ? `Kabel dari ${dev(net, first)?.name}: klik perangkat tujuan.` : 'Kabel Automatic: klik perangkat pertama.')
    : tool === 'pdu' ? (first ? `Pengirim ${dev(net, first)?.name}: klik PC tujuan.` : 'Add Simple PDU: klik PC pengirim.')
    : tool === 'delete' ? 'Delete: klik perangkat atau kabel yang mau dihapus.' : 'Select: klik perangkat untuk membuka, seret untuk memindah.'

  return (
    <div className="-mx-1 flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Back to="/lab">Lab Topologi</Back>
        <div className="mr-auto">
          <h1 className="font-display text-[21px] font-bold tracking-tight sm:text-[24px] md:text-[28px]">Misi {m.n} · {m.title}</h1>
        </div>
        {/* Di ponsel keempat tombol muat satu baris supaya area kerja lebih cepat terlihat. */}
        <div className="flex w-full gap-2 sm:w-auto sm:gap-3">
        <ToolBtn on={hint} onClick={() => setHint((h) => !h)} label="Petunjuk" stack><Icon name="help" size={20} /></ToolBtn>
        <ToolBtn onClick={() => setLabTour(true)} label="Tur" stack sub="Ulangi tur Lab"><Icon name="play" size={20} /></ToolBtn>
        <ToolBtn onClick={() => undo()} label="Undo" stack sub="Batalkan (Ctrl+Z)" disabled={hist.current.length === 0}><Icon name="undo" size={20} /></ToolBtn>
        <ToolBtn onClick={() => (net.devices.length || pdus.length ? setAskReset(true) : reset())} label="Reset Activity" stack short="Reset" sub="Ulang dari awal"><Icon name="repeat" size={20} /></ToolBtn>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="flex flex-col gap-4 lg:row-span-2">
        {/* Instructions: seperti jendela Activity di Packet Tracer */}
        <section aria-labelledby="ins" className="flex flex-col gap-3 rounded-[18px] border-2 border-b-[5px] border-line bg-white p-4">
          <h2 id="ins" data-tour="lab-ins" className="text-[18px] font-bold">Instructions <span className="text-[14px] font-medium text-ink-soft">· petunjuk misi</span></h2>
          <p className="text-[15px] leading-snug text-[#33415A]">{m.goal}</p>
          <Netty pose={mood[0]} say={mood[1]} size={64} lines={['Aku pantau kabelnya.', 'Pelan-pelan saja.']} />
          <div>
            <p className="text-[14px] font-bold">Completion: {pct}%</p>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Completion"><div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${pct}%` }} /></div>
          </div>
          <ol className="flex flex-col gap-1">
            {m.steps.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 py-1 text-[15px] leading-snug" aria-current={i === step ? 'step' : undefined}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${i < step ? 'bg-[#16A34A] text-white' : i === step ? 'bg-primary text-white' : 'bg-[#F1F5F9] text-[#475569]'}`}>{i < step ? <Icon name="check" size={14} sw={3} /> : i + 1}</span>
                <span className={i < step ? 'text-[#475569] line-through' : i === step ? 'font-bold' : 'text-[#475569]'}>{s.text}</span>
              </li>
            ))}
          </ol>
          {hint && step < m.steps.length && <p className="rounded-xl bg-[#EEF2FF] px-3.5 py-3 text-[15px] leading-relaxed text-[#1E3A8A]">{cur.hint}</p>}
          {m.table && (
            <div>
              <h3 className="text-[16px] font-bold">Addressing Table <span className="text-[14px] font-medium text-ink-soft">· tabel alamat</span></h3>
              <div className="mt-1.5 overflow-x-auto">
                <table className="w-full text-left text-[14px]">
                  <thead><tr className="text-ink-soft"><th className="py-1 pr-2 font-semibold">Perangkat</th><th className="py-1 font-semibold">IP, Mask, Gateway</th></tr></thead>
                  <tbody>{m.table.map((r, i) => <tr key={i} className="border-t border-[#E6EAF1] align-top"><td className="py-1.5 pr-2"><b>{r.dev}</b><br /><span className="text-ink-soft">{r.iface}</span></td><td className="py-1.5 font-mono">{r.ip}<br /><span className="text-ink-soft">{r.mask}</span>{r.gw !== '-' && <><br /><span className="font-sans">GW </span>{r.gw}</>}</td></tr>)}</tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* Daftar PDU dan Event List */}
        <section aria-labelledby="pdu" className="flex flex-col gap-3 rounded-[18px] border-2 border-b-[5px] border-line bg-white p-4">
          <h2 id="pdu" className="text-[18px] font-bold">PDU List <span className="text-[14px] font-medium text-ink-soft">· hasil ping</span></h2>
          {pdus.length === 0 ? <p className="help">Belum ada PDU. Pilih Add Simple PDU, klik PC pengirim lalu PC tujuan.</p> : (
            <ul className="flex flex-col gap-1.5">
              {pdus.slice(-6).reverse().map((p) => (
                <li key={p.n} className="flex items-center justify-between gap-2 rounded-lg bg-muted px-2.5 py-2 text-[14px]">
                  <span className="truncate">#{p.n} {p.cmd === 'ping' ? 'ping ' : p.cmd === 'tracert' ? 'tracert ' : ''}{p.src} → {p.dst}</span>
                  <span className={`shrink-0 font-bold ${p.ok ? 'text-[#15803D]' : 'text-[#B91C1C]'}`}>{p.ok ? 'Successful' : 'Failed'}</span>
                </li>))}
            </ul>)}
          {mode === 'sim' && <>
            <h3 className="text-[16px] font-bold">Event List <span className="text-[14px] font-medium text-ink-soft">· jejak paket</span></h3>
            {events.length === 0 ? <p className="help">Kirim PDU di mode Simulation untuk melihat paket berjalan per hop.</p>
              : <ol className="flex flex-col gap-1 text-[14px] leading-snug text-[#33415A]">{events.map((e, i) => <li key={i}>{e}</li>)}</ol>}
          </>}
          <p className="help mt-auto">Segitiga hijau = port aktif. Bulat oranye = port bersiap. Segitiga merah = port mati atau kabel salah jenis.</p>
        </section>
        </div>
        {/* Area kerja */}
        <section aria-label="Area kerja" className="order-first flex min-w-0 flex-col rounded-[18px] border-2 border-b-[5px] border-line bg-white lg:order-none lg:overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b-2 border-line p-2.5">
            <ToolBtn on={tool === 'select'} onClick={() => pick('select')} label="Select" stack><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden><path d="M5 3l14 8-6 2-3 6z" /></svg></ToolBtn>
            <ToolBtn on={tool === 'delete'} onClick={() => pick('delete')} label="Delete" stack><Icon name="x" size={18} sw={2.6} /></ToolBtn>
            <span data-tour="lab-pdu" className="flex min-w-0 flex-1 sm:flex-none"><ToolBtn on={tool === 'pdu'} onClick={() => pick('pdu')} label="Add Simple PDU" short="Add PDU" stack><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg></ToolBtn></span>
            {show.sim && <span className="flex w-full gap-1 rounded-xl bg-muted p-[3px] sm:ml-auto sm:w-auto" role="group" aria-label="Mode">
              {(['realtime', 'sim'] as const).map((k) => (
                <button key={k} type="button" aria-pressed={mode === k} onClick={() => { setMode(k); setAnim(null) }} className={`min-h-[40px] flex-1 rounded-lg px-3 text-[14px] ${mode === k ? 'bg-white font-extrabold text-primary shadow-[0_2px_0_#DDE3EC]' : 'font-bold text-ink-soft'}`}>{k === 'realtime' ? 'Realtime' : 'Simulation'}</button>
              ))}
            </span>}
          </div>
          <p className="border-b border-line bg-primary-soft px-3 py-1.5 text-[14px] font-bold leading-snug text-[#1B46D1] lg:hidden">{step < m.steps.length ? `Langkah ${step + 1}/${m.steps.length}: ${cur.text}` : 'Semua langkah selesai'}</p>
          <p className="border-b border-line bg-muted px-3 py-1.5 text-[14px] leading-snug text-[#33415A]" aria-live="polite">{status}</p>

          <div ref={area} data-tour="lab-area" onPointerMove={move} onPointerUp={up} onPointerLeave={up} className="paper lab-grid relative min-h-[52vh] w-full touch-none select-none lg:min-h-[320px]" style={{ aspectRatio: `${W} / ${H}` }}>
            <button type="button" aria-label={tool === 'place' ? 'Logical Workspace: taruh perangkat' : 'Logical Workspace'} onClick={areaClick} className={`absolute inset-0 h-full w-full ${tool === 'place' ? 'cursor-crosshair' : 'cursor-default'}`} />
            {!net.devices.length && <p className="pointer-events-none absolute inset-x-4 top-[42%] text-center text-[15px] leading-relaxed text-[#475569]">Logical Workspace masih kosong.<br />Buka <b>Network Devices</b> di bawah, pilih <b>Switch 2960</b>, lalu klik di sini.</p>}

            {/* Kabel */}
            <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
              {net.links.map((l) => { const a = dev(net, l.a)!, b = dev(net, l.b)!; const dn = linkDown(net, l); return <line key={l.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={dn ? '#DC2626' : '#0F172A'} strokeWidth={2.5} strokeDasharray={l.kind === 'cross' ? '7 5' : undefined} vectorEffect="non-scaling-stroke" /> })}
            </svg>
            <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
              {net.links.map((l) => { const a = dev(net, l.a)!, b = dev(net, l.b)!; return (
                <line key={l.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth={22} vectorEffect="non-scaling-stroke" style={{ pointerEvents: 'stroke' }} className={tool === 'delete' ? 'cursor-pointer' : ''} onClick={() => cableClick(l)}>
                  <title>{`Kabel ${a.name} ${l.pa} – ${b.name} ${l.pb}`}</title>
                </line>) })}
            </svg>
            {/* Lampu port: segitiga hijau = up, segitiga merah = down, bulat oranye = menyiapkan */}
            {net.links.flatMap((l) => [l.a, l.b].map((end) => {
              const a = dev(net, end)!, b = dev(net, end === l.a ? l.b : l.a)!
              const x = a.x + (b.x - a.x) * 0.28, y = a.y + (b.y - a.y) * 0.28
              const dn = linkDown(net, l)
              return (
                <span key={l.id + end} aria-hidden className="pointer-events-none absolute z-[3] -translate-x-1/2 -translate-y-1/2" style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}>
                  {dn ? <svg width="14" height="14" viewBox="0 0 14 14"><polygon points="1,1 13,1 7,13" fill="#DC2626" stroke="#fff" strokeWidth="1.5" /></svg>
                    : l.ready ? <svg width="14" height="14" viewBox="0 0 14 14"><polygon points="7,1 13,13 1,13" fill="#16A34A" stroke="#fff" strokeWidth="1.5" /></svg>
                    : <svg className="lab-blink" width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="5.5" fill="#F59E0B" stroke="#fff" strokeWidth="1.5" /></svg>}
                </span>)
            }))}

            {/* Perangkat */}
            {net.devices.map((d) => {
              const core = !isEnd(d)
              const sel = first === d.id
              return (
                <button key={d.id} type="button" aria-label={`${d.name}, ${MODEL[d.type]}${d.on ? '' : ', mati'}`}
                  onPointerDown={(e) => down(e, d.id)} onClick={() => { if (!wasDrag()) devClick(d.id) }}
                  className="absolute z-[2] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 rounded-xl p-1"
                  style={{ left: `${(d.x / W) * 100}%`, top: `${(d.y / H) * 100}%` }}>
                  <span className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-b-[5px] ${core ? 'border-primary bg-[#E8EEFE] text-primary' : 'border-[#CBD5E1] bg-white text-ink'} ${sel ? 'ring-4 ring-[#F59E0B]' : ''} ${d.on ? '' : 'opacity-45 grayscale'}`}><DevIcon t={d.type} /></span>
                  <span className="rounded-md bg-white/90 px-1.5 text-[14px] font-bold leading-tight">{d.name}</span>
                </button>)
            })}

            {/* Paket (mode Simulation) */}
            {anim && dev(net, anim.path[anim.hop])?.type === 'hub' && net.links.filter((l) => (l.a === anim.path[anim.hop] || l.b === anim.path[anim.hop]) && !linkDown(net, l)).map((l) => {
              const h = dev(net, anim.path[anim.hop])!, o = dev(net, l.a === h.id ? l.b : l.a)!
              if (o.id === anim.path[anim.hop + 1] || o.id === anim.path[anim.hop - 1]) return null
              const x = h.x + (o.x - h.x) * anim.t, y = h.y + (o.y - h.y) * anim.t
              return <span key={l.id} aria-hidden className="pointer-events-none absolute z-[4] flex h-6 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-md bg-[#94A3B8] text-white" style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg></span>
            })}
            {anim && (() => {
              const a = dev(net, anim.path[anim.hop]), b = dev(net, anim.path[anim.hop + 1]); if (!a || !b) return null
              const x = a.x + (b.x - a.x) * anim.t, y = a.y + (b.y - a.y) * anim.t
              const reply = anim.hop >= (anim.path.length - 1) / 2
              return <span aria-hidden className={`pointer-events-none absolute z-[4] flex h-6 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-md text-white ${reply ? 'bg-[#7C3AED]' : 'bg-primary'}`} style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg></span>
            })()}

            {/* Notifikasi kecil di bawah area kerja supaya tidak menutupi perangkat di bagian atas. */}
            {toast && <div role="status" className={`pop pointer-events-none absolute inset-x-2.5 bottom-2.5 z-[5] mx-auto max-w-md rounded-2xl border-2 border-b-4 px-3 py-2 text-center text-[14px] font-semibold leading-snug ${toast.warn ? 'border-[#F5B301] bg-[#FFFBEB] text-[#78350F]' : 'border-[#A9BEFB] bg-white text-[#1E3A8A]'}`}>{toast.text}</div>}
          </div>

          {/* Palet perangkat di kiri bawah, seperti Packet Tracer. Di HP palet menempel di atas menu bawah supaya alat dan area kerja
              terlihat bersamaan (tidak perlu menggulir bolak-balik); di laptop kembali di bawah area kerja. */}
          <div data-tour="lab-palet" className="sticky bottom-[env(safe-area-inset-bottom)] z-10 flex flex-col gap-2 rounded-b-[18px] border-t border-line bg-white p-2.5 shadow-[0_-6px_16px_rgba(15,27,45,.08)] lg:static lg:shadow-none">
            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-2" role="group" aria-label="Kategori perangkat">
              {([['network', 'Network Devices'], ['end', 'End Devices'], ['conn', 'Connections']] as const).map(([k, t]) => (
                <button key={k} type="button" data-tour={k === 'conn' ? 'lab-kabel' : undefined} aria-pressed={cat === k} onClick={() => setCat(k)} className={`min-h-[44px] rounded-xl px-1.5 text-[13px] font-extrabold leading-tight sm:shrink-0 sm:whitespace-nowrap sm:rounded-full sm:px-3.5 sm:text-[14px] ${cat === k ? 'bg-ink text-white' : 'bg-muted text-[#33415A]'}`}>{t}</button>
              ))}
            </div>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 lg:flex-wrap">
              {cat === 'network' && (['router', 'switch', 'hub'] as DevType[]).filter((t) => (t !== 'router' || show.router) && (t !== 'hub' || show.hub)).map((t) => <PaletteBtn key={t} on={tool === 'place' && placeType === t} onClick={() => pick('place', t)} t={t} />)}
              {cat === 'end' && (['pc', 'laptop'] as DevType[]).map((t) => <PaletteBtn key={t} on={tool === 'place' && placeType === t} onClick={() => pick('place', t)} t={t} />)}
              {cat === 'conn' && ([['auto', 'Automatic', 'Pilih jenis otomatis'], ['straight', 'Copper Straight-Through', 'Kabel lurus'], ['cross', 'Copper Cross-Over', 'Kabel silang']] as const).filter(([k]) => k === 'auto' || show.manual).map(([k, t, sub]) => (
                <button key={k} type="button" aria-pressed={tool === 'cable' && cableKind === k} onClick={() => { pick('cable'); setCableKind(k) }} className={`flex min-h-[52px] shrink-0 items-center gap-2 rounded-xl border-2 border-b-4 px-3 text-left ${tool === 'cable' && cableKind === k ? 'border-[#A9BEFB] bg-primary-soft' : 'border-line bg-white'}`}>
                  {k === 'auto' ? <Icon name="zap" size={22} /> : <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden><path d={k === 'straight' ? 'M2 20 24 2' : 'M2 20 24 2'} stroke="#0F172A" strokeWidth="2.4" strokeDasharray={k === 'cross' ? '4 3' : undefined} /></svg>}
                  <span><span className="block text-[14px] font-bold">{t}</span><span className="block text-[14px] text-ink-soft">{sub}</span></span>
                </button>
              ))}
                <button type="button" aria-pressed={allTools} onClick={() => setAllTools((v) => !v)} title="Tampilkan semua perangkat dan kabel, bukan hanya yang dipakai misi ini"
                className={`ml-auto min-h-[44px] shrink-0 self-center whitespace-nowrap rounded-xl px-3 text-[14px] font-semibold ${allTools ? 'bg-primary-soft text-[#1B46D1]' : 'text-ink-soft hover:bg-muted'}`}>{allTools ? 'Alat misi ini saja' : 'Semua alat'}</button>
            </div>
          </div>
        </section>

      </div>

      {dialog && dev(net, dialog) && <DeviceDialog d={dev(net, dialog)!} net={net} onCmd={(src, kind, ip) => { const r = ipPdu(netRef.current, src, ip, pdusRef.current.length + 1, kind); record(r); return r }} onClose={() => setDialog(null)} onChange={(nd) => setNet((p) => ({ ...p, devices: p.devices.map((x) => (x.id === nd.id ? nd : x)) }))} />}

      {askReset && <Confirm title="Reset Activity?" body="Semua perangkat, kabel, dan hasil ping di area kerja akan dihapus, dan langkah mulai lagi dari 1." ok="Ya, reset" cancel="Batal" onOk={() => { setAskReset(false); reset() }} onCancel={() => setAskReset(false)} />}
      {showDone && !dialog && (
        <div role="dialog" aria-modal="true" aria-labelledby="done" className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4">
          <div className="pop w-full max-w-md rounded-[22px] bg-white p-6">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D]"><Icon name="check" size={30} sw={2.6} /></span>
            <h2 id="done" className="mt-3 text-[22px] font-bold">Misi {m.title} selesai!</h2>
            <p className="mt-1 text-[14px] font-bold text-ink-soft">Completion 100%</p>
            <p className="mt-3 text-[15px] leading-relaxed text-[#33415A]">{m.lesson}</p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={() => setShowDone(false)} className="min-h-[52px] flex-1 rounded-2xl border-2 border-line px-4 font-semibold">Coba-coba lagi</button>
              {next ? <button type="button" onClick={() => { setShowDone(false); nav(`/lab/${next.n}`) }} className="btn flex-1">Lanjut: Misi {next.title.replace('Topologi ', '')}</button>
                : <Link to="/lab" className="btn flex-1">Kembali ke daftar misi</Link>}
            </div>
          </div>
        </div>
      )}
      {labTour && <Tour steps={LAB_TOUR_STEPS} onClose={endLabTour} />}
    </div>
  )
}

