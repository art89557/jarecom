// Membaca materi satu level, sub-topik demi sub-topik. Tiap sub-topik berisi uraian, poin, dan satu soal cek pemahaman,
// ditambah (jika ada) penjelasan lengkap dan contoh soal bertahap yang bisa dibuka-tutup.
// Tombol lanjut baru aktif setelah soal cek dijawab benar. Setelah sub-topik terakhir, materi ditandai selesai.
// Jika level punya video ringkasan, video tampil sebagai langkah pembuka sebelum sub-topik 1 (wajib di level yang belum dimulai).
// Akun baru (onboarding v2) mendapat kartu sambutan di kunjungan pertama Level 1 dan satu baris perayaan setelah cek pertama benar.
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getLevel } from '../content'
import { repo } from '../lib'
import { isUnlocked, levelPct, PASS_SCORE } from '../lib/engine'
import { getAnsweredCheck, getVideoDone, setVideoDone, videoLocks, getDoneSubtopics, setAnsweredCheck, setDoneSubtopics } from '../lib/position'
import { play } from '../lib/sound'
import { useApp } from '../state'
import { useFromHere } from '../lib/backlink'
import { Icon, type IconName } from '../components/icons'
import { Back, ErrorMsg, Netty, XpBadge } from '../components/ui'
import { Diagram } from '../components/Art'
import { ContohSoalBertahap, PenjelasanLengkap } from '../components/Penjelasan'
import { VideoMateri } from '../components/VideoMateri'
import { getVideo } from '../content/video'
import { installEvent, markSeen, onInstall, promptInstall, seen } from '../lib/onboarding'

/** Halaman membaca materi (/materi/:n). */
export default function Material() {
  const n = Number(useParams().n) // nomor level dari alamat
  const lv = getLevel(n) // isi level; undefined jika nomornya tidak ada
  const { user, progress, refresh } = useApp()
  const nav = useNavigate()
  const total = lv?.subtopik.length ?? 0
  const alreadyDone = progress.completed.includes(n) // materi level ini sudah pernah ditandai selesai
  const [idx, setIdx] = useState(0) // sub-topik yang sedang dibaca (mulai 0)
  const [picked, setPicked] = useState<number | null>(null) // opsi yang dipilih di soal cek
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [farNote, setFarNote] = useState(false) // sub-topik yang diminta belum terbuka, jadi dibuka di posisi terakhir
  const [vid, setVid] = useState(false) // sedang di langkah pembuka "Video ringkasan"
  // ?sub=k (mulai 1): sub-topik yang dipilih dari peta atau tombol "Kembali ke materi". ?sub=0: langkah video.
  const [params] = useSearchParams()
  const want = Number(params.get('sub')) || 0
  // ?t=detik: buka langkah video dan siapkan video di detik itu.
  const tAwal = params.has('t') ? Math.max(0, Number(params.get('t')) || 0) : undefined
  const wantVideo = params.get('sub') === '0' || tAwal !== undefined
  const video = getVideo(n) // video ringkasan level, ditampilkan sebagai langkah pembuka
  // Video wajib dituntaskan (ditonton sampai akhir atau transkrip dibaca) sebelum sub-topik 1, hanya untuk level yang belum dimulai.
  const [kunci, setKunci] = useState(false)
  const [baruBuka, setBaruBuka] = useState(false) // video baru saja dituntaskan, untuk pengumuman
  // Onboarding v2 (hanya akun baru, Level 1): kartu sambutan sekali tampil dan baris perayaan cek pertama.
  const [sambutan, setSambutan] = useState(false)
  const [rayakan, setRayakan] = useState(false)

  // Saat halaman dibuka:
  // - Ada ?sub=k dan sub-topik itu sudah pernah dicapai: buka sub-topik k.
  // - Ada ?sub=k tetapi belum dicapai: buka posisi terakhir dan beri tahu (urutan belajar tetap terjaga).
  // - Tanpa ?sub: lanjut dari sub-topik terakhir yang lolos (atau dari awal jika materi sudah selesai).
  useEffect(() => {
    if (!user || !lv) return
    const last = alreadyDone ? 0 : Math.min(getDoneSubtopics(user.id, n), total - 1)
    const reach = alreadyDone ? total - 1 : Math.min(getDoneSubtopics(user.id, n), total - 1)
    const k = want >= 1 && want <= total ? want - 1 : -1
    const at = k < 0 ? last : k <= reach ? k : reach
    const terkunci = videoLocks(user.id, n, !!video, alreadyDone)
    setKunci(terkunci)
    setFarNote(k > reach && !terkunci)
    setIdx(at)
    // Langkah video: diminta lewat ?sub=0 / ?t, atau saat baru mulai membaca level ini (belum ada sub-topik yang dilewati).
    setVid(!!video && (terkunci || wantVideo || (k < 0 && !alreadyDone && getDoneSubtopics(user.id, n) === 0)))
    // Cek di sub-topik ini sudah dijawab benar sebelum pindah menu: tampilkan lagi jawabannya, tidak perlu menjawab ulang.
    setPicked(!alreadyDone && getAnsweredCheck(user.id, n) === at ? lv.subtopik[at].cek.benar : null)
    // Sambutan: kunjungan pertama ke Level 1 setelah mendaftar. Langsung dicatat, jadi kunjungan berikutnya tanpa sambutan.
    const sapa = !!user.baru && n === 1 && !alreadyDone && getDoneSubtopics(user.id, n) === 0 && !seen('sambutan', user.id)
    // Muat ulang data akun memicu efek ini lagi; sambutan yang sudah tampil di kunjungan ini tetap tampil.
    setSambutan((v) => v || sapa)
    if (sapa) markSeen('sambutan', user.id)
  }, [user, n, lv, total, alreadyDone, want, wantVideo, video])
  // Titipan asal untuk tautan "Coba di Simulasi": kembali tepat ke sub-topik yang sedang dibaca.
  const fromHere = useFromHere(`Materi Level ${n} · Sub-topik ${idx + 1}`, `/materi/${n}?sub=${idx + 1}`)

  // Nomor level tidak ada atau level masih terkunci: kembali ke peta.
  if (!lv) return <Navigate to="/materi" replace />
  if (!isUnlocked(n, progress)) return <Navigate to="/materi" replace />
  const s = lv.subtopik[idx] // sub-topik aktif
  const correct = picked !== null && picked === s.cek.benar
  const last = idx === total - 1 // sub-topik terakhir?
  // Sub-topik yang sudah pernah dilewati boleh dibuka lagi dan dilewati tanpa menjawab ulang cek pemahaman.
  const reached = alreadyDone ? total : Math.min(getDoneSubtopics(user?.id ?? '', n), total)
  const passedHere = idx < reached
  const go = (k: number) => { if (kunci) return; setVid(false); setIdx(k); setPicked(null); setFarNote(false); window.scrollTo(0, 0) }
  const keVideo = () => { setVid(true); setFarNote(false); window.scrollTo(0, 0) }

  // Pilih jawaban cek pemahaman; setelah benar, pilihan dikunci.
  function pick(i: number) {
    if (correct) return
    setPicked(i)
    play(i === s.cek.benar ? 'benar' : 'salah')
    if (user && i === s.cek.benar) {
      setAnsweredCheck(user.id, n, idx)
      // Cek pertama di Level 1 untuk akun baru: satu baris perayaan, sekali saja.
      if (user.baru && n === 1 && idx === 0 && !alreadyDone && !seen('perayaan', user.id)) { markSeen('perayaan', user.id); setRayakan(true) }
    }
  }
  // Alur tombol "Lanjut":
  // - Bukan sub-topik terakhir: simpan posisi baca (di perangkat dulu, lalu server) dan pindah ke sub-topik berikutnya.
  // - Sub-topik terakhir: tandai materi selesai di server (+XP sekali per level), muat ulang progres, lalu ke layar selesai.
  async function next() {
    if (!user) return
    if (!last) {
      const v = Math.max(getDoneSubtopics(user.id, n), idx + 1)
      setDoneSubtopics(user.id, n, v)
      // Kirim ke server tanpa menunggu. Jika gagal tidak masalah: posisi sudah aman di perangkat.
      void repo.savePosition(n, v).catch(() => { /* tetap tersimpan di perangkat */ })
      setIdx(idx + 1); setPicked(null); setFarNote(false); window.scrollTo(0, 0)
      return
    }
    setBusy(true); setErr('')
    try {
      const r = await repo.completeMaterial(n)
      await refresh()
      nav(`/materi/${n}/selesai`, { state: { xp: r.xpGained } })
    } catch (e) { setErr((e as Error).message) } finally { setBusy(false) }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <Back to="/materi">Kembali ke peta</Back>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-primary">Level {n} · {lv.judul} · {vid ? 'Video ringkasan' : `Sub-topik ${idx + 1} dari ${total}`}</span>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight md:text-[38px]">{vid && video ? video.judul : s.judul}</h1>
        <nav aria-label="Sub-topik" className="flex gap-1.5">
          {/* Segmen pertama = langkah video (selalu bisa dibuka), sedikit lebih pendek dari segmen sub-topik. */}
          {video && (vid
            ? <span aria-current="step" className="flex min-h-[24px] w-8 shrink-0 items-center"><span className="h-3.5 w-full rounded-full bg-primary" /></span>
            : <button type="button" onClick={keVideo} aria-label="Buka video ringkasan" className="flex min-h-[24px] w-8 shrink-0 items-center"><span className="h-2.5 w-full rounded-full bg-primary hover:opacity-80" /></button>)}
          {lv.subtopik.map((x, k) => {
            const open = !kunci && k <= reached && (vid || k !== idx)
            const cls = `h-3.5 flex-1 rounded-full ${!vid && k <= idx ? 'bg-primary' : k < reached ? 'bg-[#93A9F5]' : 'bg-line'}`
            return open
              ? <button key={x.id} type="button" onClick={() => go(k)} aria-label={`Buka sub-topik ${k + 1}: ${x.judul}`} className="flex min-h-[24px] flex-1 items-center"><span className={`${cls} w-full hover:opacity-80`} /></button>
              : <span key={x.id} aria-current={!vid && k === idx ? 'step' : undefined} className="flex min-h-[24px] flex-1 items-center"><span className={`${cls} w-full`} /></span>
          })}
        </nav>
      </div>
      {sambutan && (vid || idx === 0) && (
        <section aria-label="Sambutan" className="rise flex items-start gap-3 rounded-[18px] bg-primary-soft p-4">
          <Netty pose="halo" size={64} label="Netty melambai" />
          <p className="flex-1 text-base font-medium leading-relaxed">Halo, {user?.name.split(' ')[0]}. Akunmu siap. {vid && kunci ? 'Tonton video ringkasan 2 menit di bawah, lalu sub-topik 1 terbuka.' : 'Mulai dari sub-topik 1. Jawab cek pemahaman di bawah untuk lanjut.'}</p>
          <button type="button" onClick={() => setSambutan(false)} aria-label="Tutup sambutan" className="-m-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink-soft hover:bg-white/60"><Icon name="x" size={22} sw={2.2} /></button>
        </section>
      )}
      {farNote && <p role="status" className="help rounded-xl bg-primary-soft px-3 py-2">Sub-topik yang kamu pilih belum terbuka. Selesaikan sub-topik ini dulu, ya.</p>}
      {vid && video ? (
        // Langkah pembuka: video ringkasan. Di level yang belum dimulai, sub-topik 1 terbuka setelah video ditonton sampai akhir atau transkripnya dibaca.
        <>
          <p className="text-base leading-[1.7] md:text-[17px]">Tonton dulu ringkasannya sekitar 2 menit, lalu pelajari detailnya di {total} sub-topik berikutnya.{kunci ? ' Sub-topik 1 terbuka setelah videonya selesai ditonton. Tidak bisa memutar video? Buka Transkrip video, baca, lalu tekan Saya sudah membaca transkrip.' : ''}</p>
          <VideoMateri data={video} mulai={tAwal} selesai={!kunci && !!user && getVideoDone(user.id, n)} onSelesai={user ? () => { setVideoDone(user.id, n); if (kunci) setBaruBuka(true); setKunci(false) } : undefined} />
          {baruBuka && <p role="status" className="help flex items-center gap-2 rounded-xl bg-pass-soft px-3 py-2 text-pass-ink"><Icon name="check" size={18} sw={2.6} />Mantap, sub-topik 1 sudah terbuka.</p>}
          {kunci && <p role="status" className="help flex items-center gap-2 rounded-xl bg-primary-soft px-3 py-2"><Icon name="lock" size={18} sw={2.4} />Selesaikan videonya dulu untuk membuka sub-topik 1.</p>}
          <button type="button" className="btn gap-2" disabled={kunci} onClick={() => go(idx)}>
            {idx === 0 && !alreadyDone ? 'Mulai sub-topik 1' : `Lanjut ke sub-topik ${idx + 1}`}<Icon name="arrow" size={20} sw={2.4} />
          </button>
        </>
      ) : (<>
      {/* Gambar dulu, lalu satu kalimat inti dan poin singkat. Detailnya ada di Penjelasan lengkap. */}
      {s.gambar && (
        <Diagram k={s.gambar} simLink={(slug) => <Link to={`/simulasi/${slug}`} state={fromHere} className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-primary-soft px-3.5 text-[15px] font-semibold text-[#1B46D1] hover:bg-[#DCE5FF]"><Icon name="sim" size={18} sw={2.2} />Coba di Simulasi</Link>} />
      )}
      <p className="text-base font-medium leading-[1.7] md:text-[17px]">{s.uraian}</p>
      <ul className="card flex flex-col gap-2.5">
        {s.poin.map((p) => (
          <li key={p} className="flex gap-3 text-[15px] leading-relaxed"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />{p}</li>
        ))}
      </ul>
      {/* Penjelasan tambahan (opsional per sub-topik). `key` membuat bagian ini tertutup lagi saat pindah sub-topik. */}
      {s.lengkap && <div className="flex items-center gap-3">
        <Netty pose="menunjuk" size={48} />
        <p className="card !rounded-2xl !rounded-tl-md !px-3.5 !py-2 text-[15px] font-semibold leading-snug">Masih bingung? Buka <b>Penjelasan lengkap</b> di bawah, aku jelaskan pelan-pelan.</p>
      </div>}
      {s.lengkap && <PenjelasanLengkap key={`l-${idx}`} data={s.lengkap} />}
      {s.contohSoal && <ContohSoalBertahap key={`c-${idx}`} data={s.contohSoal} />}

      <section className="mt-2 flex flex-col gap-3" aria-label="Cek pemahaman">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1"><h2 className="text-xl font-bold">Cek pemahaman</h2><p className="mt-1.5 font-semibold">{s.cek.pertanyaan}</p></div>
          {picked === null && <Netty pose="berpikir" size={64} label="Netty berpikir" />}
        </div>
        <div className="flex flex-col gap-2.5">
          {s.cek.opsi.map((o, i) => (
            <button key={o} type="button" onClick={() => pick(i)} aria-pressed={picked === i}
              className={`opt ${picked === i ? (i === s.cek.benar ? 'ok' : 'no') : ''}`}>
              <span className="key">{'ABC'[i]}</span><span className="flex-1">{o}</span>
              {picked === i && (i === s.cek.benar
                ? <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold"><Icon name="check" size={20} sw={2.8} />Benar</span>
                : <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold"><Icon name="x" size={20} sw={2.8} />Belum tepat</span>)}
            </button>
          ))}
        </div>
        {picked !== null && (
          <div role="status" className={`rise flex items-start gap-3 rounded-2xl border-2 border-b-4 p-3 text-[15px] leading-snug ${correct ? 'border-pass bg-pass-soft text-pass-ink' : 'border-fail bg-fail-soft text-fail-ink'}`}>
            <Netty pose={correct ? 'menari' : 'khawatir'} size={64} label={correct ? 'Netty menari' : 'Netty menyemangati'} />
            <span><b>{correct ? 'Benar.' : 'Belum tepat, coba lagi.'}</b> {correct ? s.cek.penjelasan : 'Baca lagi uraian di atas, lalu pilih jawaban lain.'}</span>
          </div>
        )}
        {rayakan && correct && idx === 0 && (
          <p role="status" className="flex items-center gap-3 text-[15px] font-semibold text-pass-ink">
            <span className="hop"><Netty pose="rayakan" size={44} /></span>Cek pertama beres. Sisa {total - 1} sub-topik lagi, lalu kuis.
          </p>
        )}
      </section>

      <ErrorMsg>{err}</ErrorMsg>
      {last && correct && !alreadyDone && <p className="help">Semua sub-topik selesai. Tandai materi untuk mendapat <XpBadge>+20 XP</XpBadge></p>}
      <div className="sticky bottom-[84px] z-10 -mx-1 mt-2 flex gap-2.5 bg-white/95 px-1 py-2 md:bottom-2">
      {idx > 0 && <button type="button" className="btn2 !w-auto shrink-0 px-5" onClick={() => go(idx - 1)} aria-label="Sub-topik sebelumnya"><Icon name="chevl" size={20} sw={2.4} /><span className="hidden sm:inline">Sebelumnya</span></button>}
      {idx === 0 && video && <button type="button" className="btn2 !w-auto shrink-0 px-5" onClick={keVideo} aria-label="Kembali ke video ringkasan"><Icon name="chevl" size={20} sw={2.4} /><span className="hidden sm:inline">Video</span></button>}
      <button className={`btn flex-1 ${correct ? 'pass' : ''}`} disabled={!(correct || (passedHere && !last)) || busy} onClick={() => void next()}>
        {last ? (alreadyDone ? 'Selesai' : 'Tandai materi selesai') : 'Sub-topik berikutnya'}
      </button>
      </div>
      {alreadyDone && last && correct && <Link to={`/kuis/${n}`} className="btn2">Kerjakan kuis</Link>}
      </>)}
    </div>
  )
}

// Data konfeti layar selesai: posisi, ukuran, jeda, durasi, warna, dan bentuk (bulat/persegi) dihitung tetap dari indeks (tanpa acak)
// supaya tampilan sama setiap kali. Animasi jatuhnya ada di index.css (`fall`).
const CONFETTI = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 37 + 11) % 96 + 2,
  s: 8 + ((i * 5) % 7),
  d: ((i * 13) % 30) / 10,
  t: 3 + ((i * 7) % 25) / 10,
  c: ['#FACC15', '#FFFFFF', '#7FE3B5', '#9CB4FF', '#F5B301'][i % 5],
  r: i % 3 === 0
}))

/** Layar "Materi selesai!" (/materi/:n/selesai): XP yang didapat, progres level, dan ajakan mengerjakan kuis. */
export function Done() {
  const n = Number(useParams().n)
  const lv = getLevel(n)
  const { progress, user } = useApp()
  // Ajakan pasang aplikasi (onboarding v2): sekali, setelah materi Level 1 selesai, hanya jika browser menyediakan peristiwa pasang.
  const [pasang, setPasang] = useState(false)
  useEffect(() => {
    if (!user?.baru || n !== 1 || seen('pasang', user.id)) return
    const cek = () => { if (installEvent() && !seen('pasang', user.id)) { markSeen('pasang', user.id); setPasang(true) } }
    cek()
    return onInstall(cek)
  }, [user, n])
  if (!lv) return <Navigate to="/materi" replace />
  // XP dibawa dari halaman sebelumnya lewat state router; 0 jika halaman dibuka langsung.
  const xp = (history.state?.usr as { xp?: number } | null)?.xp ?? 0
  // Kotak statistik kecil (ikon, nilai, label).
  const stat = (icon: IconName, v: string, l: string) => (
    <div className="flex flex-1 flex-col items-center gap-1 rounded-2xl bg-white/15 px-2 py-3.5">
      <Icon name={icon} size={22} sw={2.2} /><b className="font-display text-xl">{v}</b><span className="text-sm opacity-90">{l}</span>
    </div>
  )
  return (
    <div className="relative mx-auto mt-2 flex max-w-md flex-col items-center gap-3.5 overflow-hidden rounded-[28px] bg-primary px-6 pb-6 pt-8 text-center text-white">
      {CONFETTI.map((c, i) => (
        <span key={i} aria-hidden="true" className="pointer-events-none absolute top-0" style={{ left: `${c.x}%`, width: c.s, height: c.r ? c.s : c.s * 2, borderRadius: c.r ? '50%' : 2, background: c.c, animation: `fall ${c.t}s linear ${c.d}s infinite` }} />
      ))}
      <div className="bob relative flex h-[210px] w-[210px] items-center justify-center rounded-[36px] bg-white/15"><Netty pose="rayakan" size={180} label="Netty merayakan" /></div>
      <p className="relative text-sm font-semibold tracking-wide opacity-90">LEVEL {n} · {lv.judul.toUpperCase()}</p>
      <h1 className="rise relative text-[34px] font-bold tracking-tight">Materi selesai!</h1>
      {xp > 0 && (
        <span className="pop relative inline-flex min-h-[56px] items-center gap-2.5 rounded-full bg-xp-soft px-6 font-display text-[28px] font-bold text-xp"><Icon name="zap" size={28} sw={2.2} fill="#F5B301" />+{xp} XP</span>
      )}
      <div className="relative flex w-full flex-col gap-1.5">
        <div className="flex justify-between text-sm font-semibold"><span>Progres Level {n}</span><span>{levelPct(n, progress)}%</span></div>
        <div className="h-3 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={levelPct(n, progress)}>
          <div className="h-full rounded-full bg-[#FACC15]" style={{ width: `${levelPct(n, progress)}%`, animation: 'grow 1.2s ease-out both' }} />
        </div>
      </div>
      {pasang && (
        <section aria-labelledby="pasang-judul" className="relative flex w-full flex-col gap-3 rounded-2xl bg-white p-4 text-left text-ink">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon name="phone" size={24} sw={2.2} /></span>
            <div><h2 id="pasang-judul" className="text-lg font-bold">Pasang Jar’ecom di HP</h2><p className="help">Buka langsung dari layar utama, tanpa cari tab.</p></div>
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn flex-1" onClick={() => { setPasang(false); void promptInstall() }}>Pasang</button>
            <button type="button" className="inline-flex min-h-[44px] items-center rounded-xl px-3 font-semibold text-ink-soft hover:underline" onClick={() => setPasang(false)}>Nanti saja</button>
          </div>
        </section>
      )}
      <div className="relative flex w-full gap-2.5">{stat('book', `${lv.subtopik.length}/${lv.subtopik.length}`, 'Sub-topik')}{stat('zap', String(progress.xp), 'Total XP')}{stat('trophy', 'Terbuka', 'Kuis')}</div>
      <p className="relative text-[15px] opacity-95">Lulus kuis dengan skor {PASS_SCORE} atau lebih untuk membuka Level {Math.min(n + 1, 11)}.</p>
      <div className="relative mt-1 flex w-full flex-col gap-2.5">
        <Link to={`/kuis/${n}`} className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-white px-5 font-semibold text-ink active:scale-[.97]">Kerjakan kuis Level {n}</Link>
        <Link to="/materi" className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border-[1.5px] border-[#5C7BE0] px-5 font-medium text-white hover:bg-white/10 active:scale-[.97]">Kembali ke peta</Link>
      </div>
    </div>
  )
}
