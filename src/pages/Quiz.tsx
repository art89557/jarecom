// Kuis: daftar kuis per level (QuizList), mengerjakan soal satu per satu (QuizPlay), dan layar hasil (QuizResultPage).
// Kunci jawaban tidak ada di klien: jawaban diperiksa dan dinilai oleh repo (server pada mode produksi).
import { Icon, LevelBadge, ReadyBadge, type IconName } from '../components/icons'
import { useEffect, useRef, useState } from 'react'
import { useDialog } from '../lib/useDialog'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getLevel, LEVELS } from '../content'
import { repo } from '../lib'
import { badgeState, bestScore, levelPct, nextLevel, PASS_SCORE, quizAvailable, quizStatus } from '../lib/engine'
import { EndChip, EndHead, EndInfo, EndScreen, ResultPill } from '../components/Celebrate'
import type { CheckResult, QuizQuestion, QuizResult } from '../lib/repo'
import { play } from '../lib/sound'
import { useApp } from '../state'
import { ErrorMsg, Netty } from '../components/ui'
import { Diagram, quizDiagram } from '../components/Art'
import Confirm from '../components/Confirm'
import { useLeaveGuard } from '../lib/useLeaveGuard'
import { babCocok, getVideo } from '../content/video'
import { KlipAdegan } from '../components/VideoMateri'

/** Filter daftar kuis. */
type Filter = 'semua' | 'siap' | 'lulus' | 'belum-emas'

/** Kartu kuis satu level di daftar: lencana, judul, status (emas/lulus/siap/terkunci), dan skor terbaik. */
function QuizCard({ n, onOpen }: { n: number; onOpen: (n: number) => void }) {
  const { progress } = useApp()
  const lv = LEVELS[n - 1]
  const st = quizStatus(n, progress)
  const best = bestScore(n, progress)
  // Label status kuis; yang terkunci hanya hiasan (tidak bisa diklik).
  const chip = {
    gold: <span className="inline-flex items-center gap-1 rounded-full bg-xp-soft px-2.5 py-1 text-sm font-bold text-[#8A5A00]"><Icon name="star" size={15} sw={2.4} />Emas</span>,
    pass: <span className="inline-flex items-center gap-1 rounded-full bg-pass-soft px-2.5 py-1 text-sm font-bold text-pass-ink"><Icon name="check" size={15} sw={2.8} />Lulus</span>,
    ready: <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE6FA] px-2.5 py-1 text-sm font-bold text-[#5B1A99]"><Icon name="play" size={15} sw={2.4} />Siap</span>,
    locked: <span className="inline-flex items-center gap-1 rounded-full bg-[#E4E9F2] px-2.5 py-1 text-sm font-bold text-[#4A5568]"><Icon name="lock" size={15} sw={2.4} />Terkunci</span>
  }[st]
  const top = st === 'ready' ? <ReadyBadge size={58} /> : <LevelBadge level={n} state={st === 'gold' ? 'gold' : st === 'pass' ? 'got' : 'off'} size={58} />
  // Keterangan kecil di bawah judul.
  const sub = best !== null ? `Skor terbaik ${best}${st === 'pass' ? ' · ulangi untuk emas' : ''}` : st === 'ready' ? 'Materi selesai, siap dikerjakan' : 'Selesaikan materinya dulu'
  const body = (
    <>
      <span className="shrink-0">{top}</span>
      <span className="min-w-0 flex-1"><b className="block text-base leading-snug">Level {n} · {lv.judul}</b><span className="help leading-snug">{sub}</span></span>
      <span className="shrink-0">{chip}</span>
    </>
  )
  // Satu baris per kuis: lencana, judul, keterangan, label status (pola mockup Daftar kuis).
  const base = 'flex h-full w-full items-center gap-2.5 rounded-[18px] border-2 border-b-[5px] py-2 pl-1.5 pr-3 text-left'
  if (st === 'locked') return <div role="img" aria-label={`Level ${n}, ${lv.judul}, terkunci`} className={`${base} cursor-not-allowed border-line bg-white text-[#5B6779] opacity-90`}>{body}</div>
  return (
    <button type="button" onClick={() => onOpen(n)} aria-label={`Level ${n}, ${lv.judul}, ${st === 'ready' ? 'siap dikerjakan' : st === 'gold' ? 'emas' : 'lulus'}`}
      className={`${base} bg-white transition active:translate-y-[3px] active:border-b-2 ${st === 'ready' ? 'border-[#C9B3F0]' : 'border-line hover:border-[#A9BEFB]'}`}>{body}</button>
  )
}

/** Lembar persiapan sebelum kuis: jumlah soal, nilai lulus, XP, dan tombol mulai/ulangi. */
function PrepSheet({ n, onClose }: { n: number; onClose: () => void }) {
  const { progress } = useApp()
  const lv = LEVELS[n - 1]
  const st = quizStatus(n, progress)
  const best = bestScore(n, progress)
  const box = useRef<HTMLDivElement>(null)
  useDialog(box, onClose)
  // Baris aturan kuis: [ikon, teks, warna latar, warna ikon].
  const rows: [IconName, string, string, string][] = [
    ['help', `${lv.kuis.length} soal pilihan ganda`, '#E8EEFF', '#1B46D1'],
    ['check', `Lulus dengan skor ${PASS_SCORE} atau lebih`, '#E3F5EC', '#0A5C3F'],
    ['zap', '+50 XP saat lulus pertama, bonus +20 XP jika skor 100', '#FEF3C7', '#8A5A00'],
    ['repeat', 'Boleh diulang kapan saja', '#EFE6FA', '#5B1A99']
  ]
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/55 md:items-center" onClick={onClose}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={`Persiapan kuis Level ${n}`} onClick={(e) => e.stopPropagation()} className="rise w-full rounded-t-[26px] bg-white px-5 pb-7 pt-3 shadow-2xl md:w-[460px] md:rounded-[26px] md:px-7">
        <div className="mx-auto mb-1 h-[5px] w-11 rounded-full bg-[#C9D1DE] md:hidden" />
        <div className="flex justify-end"><button type="button" onClick={onClose} aria-label="Tutup" className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-muted"><Icon name="x" size={22} sw={2.2} /></button></div>
        <div className="-mt-3 flex flex-col items-center gap-1 text-center">
          {st === 'ready' ? <ReadyBadge size={110} /> : <LevelBadge level={n} state={st === 'gold' ? 'gold' : 'got'} size={110} />}
          <div className="mt-1 text-sm font-semibold text-ink-soft">LEVEL {n}</div>
          <h2 className="text-2xl font-bold">{lv.judul}</h2>
          <p className="text-[15px] text-ink-soft">{st === 'ready' ? 'Materi selesai. Kuis siap dikerjakan.' : `Skor terbaikmu ${best ?? '-'}. ${st === 'gold' ? 'Sudah emas, kamu boleh mengulang untuk latihan.' : 'Ulangi untuk meraih skor 100.'}`}</p>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          {rows.map(([i, t, bg, fg]) => (
            <div key={t} className="flex items-center gap-3 text-[15px] leading-snug"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]" style={{ background: bg, color: fg }}><Icon name={i} size={20} sw={2.2} /></span>{t}</div>
          ))}
        </div>
        <div className="mt-5 flex flex-col gap-2.5">
          <Link to={`/kuis/${n}`} autoFocus className="btn quiz">{st === 'ready' ? 'Mulai kuis' : 'Ulangi kuis'}</Link>
          <button type="button" onClick={onClose} className="btn2 border-transparent text-primary">Nanti saja</button>
        </div>
      </div>
    </div>
  )
}

/** Halaman daftar kuis (/kuis) dengan kartu "Kuis berikutnya", bintang emas, filter, dan grid kuis. */
export function QuizList() {
  const { progress } = useApp()
  const [filter, setFilter] = useState<Filter>('semua')
  const [sheet, setSheet] = useState<number | null>(null) // level yang lembar persiapannya terbuka
  const stat = (n: number) => quizStatus(n, progress)
  const nums = LEVELS.map((l) => l.level)
  const nextQ = nums.find((n) => stat(n) === 'ready') // kuis pertama yang siap dikerjakan
  const retry = nums.find((n) => stat(n) === 'pass') // lulus tetapi belum 100: dianjurkan mengulang untuk bintang emas
  const gold = progress.perfect.length // jumlah bintang emas
  // Jumlah kuis per filter, daftar yang ditampilkan menurut filter, dan daftar tab filter.
  const counts = { semua: 11, siap: nums.filter((n) => stat(n) === 'ready').length, lulus: nums.filter((n) => stat(n) === 'pass' || stat(n) === 'gold').length, 'belum-emas': nums.filter((n) => stat(n) === 'pass').length }
  const shown = nums.filter((n) => filter === 'semua' ? true : filter === 'siap' ? stat(n) === 'ready' : filter === 'lulus' ? stat(n) === 'pass' || stat(n) === 'gold' : stat(n) === 'pass')
  const filters: [Filter, string][] = [['semua', 'Semua'], ['siap', 'Siap'], ['lulus', 'Lulus'], ['belum-emas', 'Belum emas']]
  const waiting = nextLevel(progress) // level yang materinya perlu diselesaikan dulu
  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <h1 className="sr-only">{`Kuis: 10 soal per kuis, skor minimal ${PASS_SCORE} untuk lulus`}</h1>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className={`flex items-center gap-3 overflow-hidden rounded-[22px] p-5 text-white md:p-6 ${nextQ ? 'bg-quiz shadow-[0_6px_0_#5B1599]' : 'bg-primary shadow-[0_6px_0_#1B44C4]'}`} aria-label="Kuis berikutnya">
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <span className="text-sm font-extrabold opacity-90">{nextQ ? 'Kuis berikutnya' : 'Belum ada kuis siap'}</span>
            {nextQ ? (
              <>
                <h2 className="font-display text-[22px] font-bold leading-tight md:text-[28px]">Level {nextQ} · {LEVELS[nextQ - 1].judul}</h2>
                <div className="flex flex-wrap gap-2"><span className="rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">{LEVELS[nextQ - 1].kuis.length} soal</span><span className="rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">Lulus skor {PASS_SCORE}</span><span className="rounded-full bg-xp-soft px-3 py-1 text-sm font-bold text-[#8A5A00]">+50 XP</span></div>
                <button type="button" onClick={() => setSheet(nextQ)} className="on-color mt-1.5 inline-flex min-h-[52px] items-center gap-2 self-start rounded-2xl bg-white px-6 font-extrabold text-quiz shadow-[0_4px_0_#D6C2F5] transition active:translate-y-[3px] active:shadow-none"><Icon name="play" size={20} sw={2.4} />Mulai kuis</button>
              </>
            ) : (
              <>
                <h2 className="font-display text-[22px] font-bold leading-tight md:text-[26px]">{waiting ? `Selesaikan materi Level ${waiting} dulu` : 'Semua kuis sudah lulus'}</h2>
                {waiting && <Link to={`/materi/${waiting}`} className="on-color mt-1.5 inline-flex min-h-[52px] items-center gap-2 self-start rounded-2xl bg-white px-6 font-extrabold text-primary shadow-[0_4px_0_#A9BEFB] transition active:translate-y-[3px] active:shadow-none"><Icon name="book" size={20} sw={2.4} />Ke materi</Link>}
              </>
            )}
          </div>
          {/* Di HP gelembung ucapan Netty disembunyikan supaya judul kartu tidak terjepit jadi satu kata per baris. */}
          <span className="hidden shrink-0 md:block"><Netty pose="senang" size={108} label="Netty bersemangat" lines={['Skor 100 = bintang emas!', 'Aku temani sampai soal terakhir.']} /></span>
          <span className="shrink-0 md:hidden"><Netty pose="senang" size={80} label="Netty bersemangat" /></span>
        </section>
        <section className="card flex flex-col gap-3 p-4" aria-label="Bintang emas">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-xp-soft text-[#B8860B]"><Icon name="star" size={24} sw={2.2} fill="#FACC15" /></span>
            <div className="flex-1"><div className="text-[17px] font-bold">Bintang emas: {gold} dari 11</div><div className="help leading-snug">Raih skor 100 di kuis untuk bonus +20 XP.</div></div>
          </div>
          <div className="flex flex-wrap gap-1.5" role="img" aria-label={`${gold} dari 11 bintang emas`}>
            {nums.map((n) => <span key={n} className={`h-[18px] w-[18px] rounded-full border-2 ${progress.perfect.includes(n) ? 'border-[#B8860B] bg-[#FACC15]' : 'border-[#C9D1DE] bg-[#E4E9F2]'}`} />)}
          </div>
          {retry !== undefined && (
            <div className="flex items-center justify-between gap-2.5 rounded-xl bg-xp-soft px-3 py-2.5">
              <span className="text-sm leading-snug text-[#5C3A00]">Level {retry} skor {bestScore(retry, progress)}. Ulangi untuk skor 100.</span>
              <button type="button" onClick={() => setSheet(retry)} className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 text-sm font-bold text-[#8A5A00] hover:bg-[#FFF8E1]"><Icon name="repeat" size={16} sw={2.3} />Ulangi</button>
            </div>
          )}
        </section>
      </div>
      {/* Empat filter dalam satu baris tanpa digeser: nama di atas, jumlah di bawah. Di layar lebar keduanya sebaris. */}
      <div className="grid grid-cols-[1fr_1fr_1fr_1.45fr] gap-1.5 sm:flex sm:flex-wrap sm:gap-2" role="tablist" aria-label="Filter kuis">
        {filters.map(([k, t]) => (
          <button key={k} type="button" role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
            className={`inline-flex min-h-[56px] flex-col items-center justify-center whitespace-nowrap rounded-xl border-2 border-b-4 px-1 text-center text-[14px] font-bold leading-tight transition active:translate-y-[2px] active:border-b-2 sm:min-h-[44px] sm:flex-row sm:gap-1.5 sm:px-4 sm:text-[15px] ${filter === k ? 'border-[#A9BEFB] bg-primary-soft text-primary' : 'border-line bg-white text-[#3D4A5E] hover:border-[#A9BEFB]'}`}>
            <span>{t}</span><span className="text-[13px] font-extrabold opacity-70 sm:text-[15px] sm:opacity-100">{counts[k]}</span>
          </button>
        ))}
      </div>
      {shown.length === 0 ? <p className="help py-6 text-center">Belum ada kuis di filter ini.</p> : (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((n) => <li key={n}><QuizCard n={n} onOpen={setSheet} /></li>)}
        </ul>
      )}
      {sheet !== null && <PrepSheet n={sheet} onClose={() => setSheet(null)} />}
    </div>
  )
}

/** Sub-topik (indeks 0) yang paling cocok dengan teks soal, dari jumlah kata yang sama. Dipakai tautan "Baca lagi". */
function bestSub(n: number, text: string): number {
  const lv = getLevel(n)
  if (!lv) return 0
  const words = (t: string) => new Set(t.toLowerCase().match(/[a-z0-9/]{4,}/g) ?? [])
  const q = words(text)
  let best = 0, top = -1
  lv.subtopik.forEach((s, k) => {
    const w = words(`${s.judul} ${s.judul} ${s.uraian} ${s.poin.join(' ')}`)
    let c = 0; q.forEach((x) => { if (w.has(x)) c++ })
    if (c > top) { top = c; best = k }
  })
  return best
}

/** Halaman mengerjakan kuis (/kuis/:n): satu soal per layar, jawaban diperiksa lewat repo, soal terakhir mengirim hasil. */
export function QuizPlay() {
  const n = Number(useParams().n)
  const lv = getLevel(n)
  const { progress, refresh } = useApp()
  const nav = useNavigate()
  const [qs, setQs] = useState<QuizQuestion[] | null>(null) // soal dari repo; null = sedang dimuat
  const [i, setI] = useState(0) // indeks soal aktif
  const [answers, setAnswers] = useState<number[]>([]) // jawaban yang sudah diperiksa, per soal
  const [sel, setSel] = useState<number | null>(null) // opsi yang sedang dipilih
  const [fb, setFb] = useState<CheckResult | null>(null) // umpan balik setelah diperiksa (jawaban benar + penjelasan)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [leave, setLeave] = useState(false) // dialog konfirmasi keluar kuis
  const started = useRef(false) // penanda soal sudah diminta
  // Kuis sudah berjalan (ada soal yang dipilih atau dijawab): pindah halaman apa pun perlu konfirmasi.
  const guard = useLeaveGuard(!!qs && (i > 0 || sel !== null || fb !== null) && !busy)

  // Soal diambil dari server tanpa kunci jawaban. `started` mencegah pengambilan ganda (React StrictMode memanggil effect dua kali).
  useEffect(() => {
    if (started.current || !lv) return
    started.current = true
    repo.getQuiz(n).then(setQs).catch((e: Error) => setErr(e.message))
  }, [n, lv])

  // Level tidak ada atau kuis belum tersedia: kembali ke daftar. Soal belum tiba: tampilkan "Memuat".
  if (!lv || !quizAvailable(n, progress)) return <Navigate to="/kuis" replace />
  if (!qs) return <div className="mx-auto max-w-2xl pt-10"><ErrorMsg>{err}</ErrorMsg>{!err && <p className="help">Memuat soal…</p>}</div>

  const q = qs[i] // soal aktif
  const lastQ = i === qs.length - 1
  // Periksa satu jawaban lewat server (kunci jawaban tidak ada di klien), tampilkan benar/salah dan penjelasan.
  async function check() {
    if (sel === null) return
    setBusy(true); setErr('')
    try {
      const r = await repo.checkAnswer(n, i, sel)
      setFb(r)
      setAnswers((a) => { const c = [...a]; c[i] = sel; return c })
      play(r.benar === sel ? 'benar' : 'salah')
    } catch (e) { setErr((e as Error).message) } finally { setBusy(false) }
  }
  // Soal berikutnya. Setelah soal terakhir, kirim semua jawaban: server menghitung skor, kelulusan (>= 70), dan XP,
  // lalu hasilnya dibawa ke halaman hasil lewat state router.
  async function next() {
    if (!lastQ) { setI(i + 1); setSel(null); setFb(null); return }
    setBusy(true); setErr('')
    try {
      const res = await repo.submitQuiz(n, answers)
      await refresh()
      if (res.passed) play('lulus')
      nav(`/kuis/${n}/hasil`, { state: res })
    } catch (e) { setErr((e as Error).message) } finally { setBusy(false) }
  }
  const right = fb && fb.benar === sel // jawaban terpilih benar?
  // Diagram di penjelasan hanya untuk soal yang konsepnya visual (dicocokkan dari kata kunci soal dan penjelasan).
  const dg = fb ? quizDiagram(`${q.pertanyaan} ${fb.penjelasan}`) : null

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between">
        {/* Keluar di tengah kuis membuang jawaban yang sudah diisi, jadi minta konfirmasi dulu. */}
        <button type="button" onClick={() => (i > 0 || sel !== null ? setLeave(true) : nav('/kuis'))} className="inline-flex min-h-[44px] items-center gap-1 self-start font-semibold text-primary hover:underline">
          <Icon name="chevl" size={20} sw={2.2} />Keluar kuis
        </button>
        <span className="text-sm font-semibold text-ink-soft">Soal {i + 1} dari {qs.length}</span>
      </div>
      <div className="flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={qs.length} aria-valuenow={i + 1} aria-label="Nomor soal">
        {qs.map((_, k) => <span key={k} className={`h-3 flex-1 rounded-full ${k <= i ? 'bg-quiz' : 'bg-line'}`} />)}
      </div>
      <p className="text-sm font-semibold text-quiz">Kuis Level {n} · {lv.judul}</p>
      <div className="flex items-start gap-3">
        <h1 className="flex-1 text-[26px] font-bold leading-tight tracking-tight md:text-[32px]">{q.pertanyaan}</h1>
        {!fb && <span className="shrink-0"><Netty pose={sel === null ? 'berpikir' : 'menunjuk'} size={72} label={sel === null ? 'Netty berpikir' : 'Netty menunggu'} /></span>}
      </div>
      <div className="flex flex-col gap-2.5">
        {q.opsi.map((o, k) => {
          let c = ''
          if (fb) c = k === fb.benar ? 'ok pop' : k === sel ? 'no' : 'dim'
          else if (sel === k) c = 'sel'
          return (
            <button key={o} type="button" disabled={!!fb} aria-pressed={sel === k} onClick={() => { setSel(k); play('tekan') }} className={`opt ${c}`}>
              <span className="key">{'ABCD'[k]}</span><span className="flex-1">{o}</span>
              {fb && k === fb.benar && <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold"><Icon name="check" size={20} sw={2.8} />{k === sel ? 'Benar' : 'Jawaban benar'}</span>}
              {fb && k !== fb.benar && k === sel && <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold"><Icon name="x" size={20} sw={2.8} />Belum tepat</span>}
            </button>
          )
        })}
      </div>
      <ErrorMsg>{err}</ErrorMsg>
      {fb ? (
        <div role="status" className={`rise flex flex-col gap-3 rounded-[18px] border-2 border-b-[5px] p-4 ${right ? 'border-pass bg-pass-soft' : 'border-fail bg-fail-soft'}`}>
          <div className="flex items-center gap-3">
            <Netty pose={right ? 'menari' : 'khawatir'} size={84} label={right ? 'Netty menari' : 'Netty khawatir'} />
            <div className={right ? 'text-pass-ink' : 'text-fail-ink'}>
              <div className="text-lg font-bold">{right ? 'Benar!' : 'Belum tepat'}</div>
              <div className="text-sm leading-snug">{right ? fb.penjelasan : `Jawaban yang benar adalah ${'ABCD'[fb.benar]}. ${fb.penjelasan}`}</div>
            </div>
          </div>
          {dg && <Diagram k={dg} compact />}
          {!right && (() => { const sb = lv.subtopik[bestSub(n, `${q.pertanyaan} ${fb.penjelasan}`)]; return (
            <details className="rounded-xl bg-white px-3.5 text-[15px]">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-1.5 font-semibold text-[#1B46D1]"><Icon name="book" size={18} sw={2.2} />Baca lagi: {sb.judul}</summary>
              <p className="pb-3 leading-relaxed text-ink">{sb.uraian}</p>
            </details>
          ) })()}
          {/* Tonton lagi: adegan video level ini yang paling cocok dengan soal, diputar di tempat. */}
          {!right && (() => { const v = getVideo(n); const bb = v && babCocok(v, `${q.pertanyaan} ${fb.penjelasan}`); return v && bb ? <KlipAdegan key={`${i}-${bb.t}`} data={v} awal={bb.t} /> : null })()}
          <button className={`btn ${right ? 'pass' : ''}`} disabled={busy} onClick={() => void next()}>{lastQ ? 'Lihat hasil' : 'Soal berikutnya'}</button>
        </div>
      ) : (
        <button className="btn quiz mt-2" disabled={sel === null || busy} onClick={() => void check()}>Periksa jawaban</button>
      )}
      {leave && <Confirm title="Keluar dari kuis?" body={`Jawaban soal 1 sampai ${i + 1} belum disimpan. Kalau keluar, kamu mulai lagi dari soal 1.`} ok="Ya, keluar" cancel="Lanjutkan kuis" onOk={() => nav('/kuis')} onCancel={() => setLeave(false)} />}
      {guard.pending && <Confirm title="Keluar dari kuis?" body={`Jawaban soal 1 sampai ${i + 1} belum disimpan. Kalau pindah halaman, kamu mulai lagi dari soal 1.`} ok="Ya, keluar" cancel="Lanjutkan kuis" onOk={guard.leave} onCancel={guard.stay} />}
    </div>
  )
}

/** Layar hasil kuis (/kuis/:n/hasil): pola sama dengan Materi selesai. Data dibawa lewat state router; tanpa itu kembali ke daftar.
 *  Hanya skor dan jumlah benar yang dikirim server, jadi tidak ada rincian per soal (kunci jawaban tidak pernah sampai ke HP). */
export function QuizResultPage() {
  const n = Number(useParams().n)
  const { state } = useLocation() as { state: QuizResult | null }
  const { progress } = useApp()
  if (!state) return <Navigate to={`/kuis`} replace />
  const lv = getLevel(n)
  const ok = state.passed
  const label = `Kuis Level ${n} · ${lv?.judul ?? ''}`
  const benar = <EndChip icon="check" tone="muted">{state.correct} dari {state.total} benar</EndChip>
  if (!ok) {
    const perlu = Math.max(1, Math.ceil((PASS_SCORE / 100) * state.total) - state.correct) // soal benar tambahan untuk lulus
    return (
      <EndScreen>
        <EndHead art={<Netty pose="khawatir" size={140} label="Netty menyemangati" />} label={label} title="Belum lulus" pill={<ResultPill tone="fail">Skor {state.score}</ResultPill>} />
        <section className="card flex flex-col gap-2.5 p-3.5">
          <div className="flex justify-between text-[15px] font-extrabold"><span>Skor kuis</span><span className="text-pass-ink">Lulus {PASS_SCORE}</span></div>
          <div className="relative h-3.5 rounded-full bg-line" role="img" aria-label={`Skor ${state.score}, batas lulus ${PASS_SCORE}`}>
            <span className="absolute inset-y-0 left-0 rounded-full bg-fail" style={{ width: `${state.score}%` }} />
            <span className="absolute -inset-y-[5px] w-1 -translate-x-1/2 rounded-sm bg-pass" style={{ left: `${PASS_SCORE}%` }} />
          </div>
          <div className="flex gap-2">{benar}{n < 11 && <EndChip icon="lock" tone="muted">Level {n + 1} terkunci</EndChip>}</div>
        </section>
        <EndInfo icon="repeat" iconCls="bg-primary-soft text-primary" title={`Kurang ${perlu} soal lagi`}>Boleh diulang kapan saja. Baca lagi materinya kalau ragu.</EndInfo>
        <div className="mt-auto flex flex-col gap-2.5 pt-2">
          <Link to={`/kuis/${n}`} className="btn quiz">Ulangi kuis Level {n}</Link>
          <Link to={`/materi/${n}`} className="btn2">Pelajari materi lagi</Link>
        </div>
      </EndScreen>
    )
  }
  const gold = badgeState(n, progress) === 'gold' || state.score === 100
  const pct = levelPct(n, progress)
  const opened = n < 11 && progress.passed.includes(n)
  return (
    <EndScreen confetti>
      <EndHead
        art={<div className="relative h-[140px] w-[170px]"><span className="badge-pop absolute left-[15px] top-0"><LevelBadge level={n} state={gold ? 'gold' : 'got'} size={136} /></span><span className="absolute -bottom-1.5 -right-4"><Netty pose="menari" size={76} label="Netty merayakan" /></span></div>}
        label={label} title="Kuis lulus!"
        pill={state.xpGained > 0 ? <ResultPill tone="xp">+{state.xpGained} XP</ResultPill> : <ResultPill tone="pass">Skor {state.score}</ResultPill>} />
      <section className="card relative flex flex-col gap-2.5 p-3.5">
        <div className="flex justify-between text-[15px] font-extrabold"><span>Progres Level {n}</span><span className="text-pass-ink">{pct}%</span></div>
        <div className="h-3.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Progres Level ${n}`}><div className="h-full rounded-full bg-pass" style={{ width: `${pct}%` }} /></div>
        <div className="flex gap-2">{benar}<EndChip icon="check" tone="pass">Kuis · skor {state.score}</EndChip></div>
      </section>
      {state.score === 100
        ? <EndInfo icon="star" iconCls="bg-xp-soft text-xp" title="Bintang emas, skor sempurna!">{opened ? `Level ${n + 1} sekarang terbuka.` : 'Lencana emas diraih.'}</EndInfo>
        : <EndInfo icon="star" iconCls="bg-xp-soft text-xp" title={opened ? `Level ${n + 1} sekarang terbuka` : `Lencana Level ${n} diraih`}>Raih skor 100 untuk bintang emas dan bonus +20 XP.</EndInfo>}
      <div className="relative mt-auto flex flex-col gap-2.5 pt-2">
        {n < 11 ? <Link to={`/materi/${n + 1}`} className="btn pass">Lanjut ke Level {n + 1}</Link> : <Link to="/progres" className="btn pass">Lihat progres</Link>}
        <Link to={`/kuis/${n}`} className="btn2">Ulangi kuis</Link>
      </div>
    </EndScreen>
  )
}
