// Halaman Bantuan (/bantuan): langkah tur dalam bentuk teks, menu akun, tampilan, cara memasang aplikasi, pertanyaan umum,
// dan buku panduan PDF. Panduan yang dipindah dari tur lama (menu akun) dan Splash lama (pasang aplikasi) ada di sini.
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../components/icons'
import { Back } from '../components/ui'
import { LAB_TOUR_STEPS, TOUR_STEPS } from '../lib/tour'
import { useApp } from '../state'

/** Pertanyaan yang paling sering muncul. */
const FAQ: [string, string][] = [
  ['Email konfirmasi tidak datang?', 'Cek folder Spam atau Promosi. Masih tidak ada? Buka halaman Masuk, isi email, lalu tekan Masuk: jika akun belum dikonfirmasi, muncul tombol Kirim ulang email. Salah ketik email saat mendaftar? Daftar lagi dengan email yang benar.'],
  ['Kenapa harus menonton video dulu?', 'Di level yang belum dimulai, video ringkasan sekitar 2 menit membuka sub-topik 1. Tidak bisa memutar video? Buka Transkrip video, baca, lalu tekan Saya sudah membaca transkrip.'],
  ['Kenapa level masih terkunci?', 'Selesaikan materi level sebelumnya dan luluskan kuisnya dengan skor 70 atau lebih.'],
  ['Kenapa tombol Sub-topik berikutnya tidak aktif?', 'Jawab cek pemahaman di akhir sub-topik sampai benar.'],
  ['Uraian materi terlalu singkat?', 'Buka Penjelasan lengkap di bawah uraian. Isinya cara kerja, analogi, contoh, dan arti istilah. Beberapa sub-topik juga punya Contoh soal bertahap.'],
  ['Kenapa XP tidak bertambah saat mengulang kuis?', 'XP materi, kuis lulus, dan skor 100 hanya diberikan sekali per level.'],
  ['Apa bedanya Lab dan Simulasi?', 'Di Lab kamu merakit jaringan sendiri. Di Simulasi kamu mengamati dan membandingkan konsep lewat gambar interaktif. Di HP, Simulasi ada sebagai tab di halaman Lab.'],
  ['Kalau pindah menu, progresku hilang?', 'Tidak. Materi melanjutkan dari sub-topik terakhir, pekerjaan di setiap misi Lab tersimpan otomatis di perangkat ini, dan misi yang sudah selesai tersimpan di akunmu sehingga ikut pindah perangkat. Kuis berbeda: kalau keluar di tengah kuis, kamu mulai lagi dari soal 1, jadi aplikasi selalu bertanya dulu.'],
  ['Kenapa alat di Lab belum lengkap?', 'Alat muncul bertahap sesuai misi: kabel manual dari Misi 7, Hub dan mode Simulation dari Misi 8, Router dari Misi 10. Mau mencoba semuanya? Tekan Semua alat di palet.'],
  ['Di Lab, ping gagal atau lampu kabel merah?', 'Lampu merah berarti jenis kabel salah atau port mati. Kalau ping gagal, baca catatannya: biasanya IP beda subnet atau Default Gateway kosong.'],
  ['Animasi membuat pusing?', 'Nyalakan Kurangi animasi di Profil.'],
  ['Muncul tulisan Versi baru tersedia?', 'Jar\'ecom baru diperbarui. Tekan Muat ulang untuk memakai versi terbaru, atau Nanti kalau kamu sedang mengerjakan kuis.']
]

/** Bantuan: padanan teks tur panduan, pertanyaan umum, dan unduhan panduan lengkap. */
export default function Help() {
  const { setTour } = useApp()
  const nav = useNavigate()
  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <Back to="/profil">Profil</Back>
      <h1 className="sr-only">Bantuan</h1>
      {/* Dua pintasan: ulangi tur dan unduh panduan PDF. */}
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={() => { nav('/beranda'); setTour(true) }} className="card flex flex-col items-start gap-1.5 p-3.5 text-left transition active:translate-y-[3px] active:border-b-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon name="repeat" size={22} sw={2.4} /></span>
          <b className="text-[15px]">Ulangi tur</b><span className="help leading-snug">4 langkah dengan suara</span>
        </button>
        <a href="/Panduan_Jarecom.pdf" download className="card flex flex-col items-start gap-1.5 p-3.5 transition active:translate-y-[3px] active:border-b-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pass-soft text-pass-ink"><Icon name="book" size={22} sw={2.2} /></span>
          <b className="text-[15px]">Panduan PDF</b><span className="help leading-snug">Unduh panduan lengkap</span>
        </a>
      </div>
      <section aria-labelledby="faq">
        <h2 id="faq" className="mb-2.5 text-[20px] font-bold">Pertanyaan umum</h2>
        <div className="flex flex-col gap-2.5">
          {FAQ.map(([q, a], i) => (
            <details key={q} open={i === 0} className="group overflow-hidden rounded-[18px] border-2 border-b-[5px] border-line bg-white open:border-[#A9BEFB]">
              <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[16px] font-bold group-open:bg-primary-soft group-open:text-primary [&::-webkit-details-marker]:hidden">{q}<Icon name="chevd" size={22} sw={2.6} className="shrink-0 text-ink-soft transition group-open:rotate-180 group-open:text-primary" /></summary>
              <p className="px-4 pb-4 pt-3 text-[15px] leading-relaxed text-[#33415A]">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section aria-labelledby="langkah">
        <h2 id="langkah" className="mb-2 text-[20px] font-bold">Langkah tur</h2>
        <ol className="overflow-hidden rounded-[18px] border-2 border-b-[5px] border-line bg-white">
          {TOUR_STEPS.map((s, k) => (
            <li key={s.target} className="flex items-start gap-3.5 px-4 py-3.5 [&+&]:border-t [&+&]:border-[#E6EAF1]">
              <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[15px] font-bold text-[#1B46D1]">{k + 1}</span>
              <div><h3 className="text-[17px] font-bold">{s.title}</h3><p className="mt-1 text-[15px] leading-relaxed text-[#33415A]">{s.body}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="langkah-lab">
        <h2 id="langkah-lab" className="mb-2 text-[20px] font-bold">Tur Lab</h2>
        <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-[#33415A]">Muncul saat pertama membuka misi Lab. Ulangi kapan saja lewat tombol Tur di halaman misi.</p>
          <Link to="/lab/1" state={{ tur: true }} className="btn2 shrink-0 gap-2 sm:!w-auto sm:px-5"><Icon name="play" size={20} sw={2.2} />Ulangi tur Lab</Link>
        </div>
        <ol className="overflow-hidden rounded-[18px] border-2 border-b-[5px] border-line bg-white">
          {LAB_TOUR_STEPS.map((s, k) => (
            <li key={s.target} className="flex items-start gap-3.5 px-4 py-3.5 [&+&]:border-t [&+&]:border-[#E6EAF1]">
              <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[15px] font-bold text-[#1B46D1]">{k + 1}</span>
              <div><h3 className="text-[17px] font-bold">{s.title}</h3><p className="mt-1 text-[15px] leading-relaxed text-[#33415A]">{s.body}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="menu-akun">
        <h2 id="menu-akun" className="mb-2 text-[20px] font-bold">Menu akun</h2>
        <p className="card text-[15px] leading-relaxed text-[#33415A]">Ketuk lingkaran inisialmu di kanan atas untuk membuka Profil, Bantuan, Kredit, atau Keluar.</p>
      </section>
      <section aria-labelledby="tampilan">
        <h2 id="tampilan" className="mb-2 text-[20px] font-bold">Tampilan</h2>
        <p className="card text-[15px] leading-relaxed text-[#33415A]">Tema terang atau gelap, ukuran teks, dan Kurangi animasi bisa diubah di <Link to="/profil" className="link">Profil</Link>.</p>
      </section>
      <section aria-labelledby="pasang">
        <h2 id="pasang" className="mb-2 text-[20px] font-bold">Pasang aplikasi</h2>
        <div className="card flex flex-col gap-2 text-[15px] leading-relaxed text-[#33415A]">
          <p><b>Android (Chrome):</b> buka menu titik tiga, lalu pilih Instal aplikasi atau Tambahkan ke layar utama. Bisa juga lewat Pasang ke layar utama di Profil (muncul jika browser mendukung).</p>
          <p><b>iPhone (Safari):</b> ketuk tombol Bagikan (kotak dengan panah ke atas), lalu pilih Tambah ke Layar Utama.</p>
        </div>
      </section>
    </div>
  )
}
