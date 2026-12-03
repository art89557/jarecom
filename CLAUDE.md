# Jar'ecom

PWA belajar Jaringan Komputer. Baca README.md untuk perintah.

## Aturan sistem (jangan diubah tanpa persetujuan)
- Level 1 terbuka; level n+1 butuh materi n selesai dan kuis n lulus (skor >= 70)
- XP: materi +20, kuis lulus +50, skor 100 bonus +20; masing-masing sekali per level
- Kuis boleh diulang; Progres read-only
- Di mode Supabase semua hitungan ada di fungsi Postgres (supabase/schema.sql), bukan di klien. Ubah engine.ts dan schema.sql bersamaan, dan jalankan `npm test`.

- Lencana, status node jalur, status kuis, dan warna heatmap diturunkan dari progres, tidak disimpan. Hanya `best` dan `events` yang disimpan tambahan.
- Rute Progres: /progres, /progres/lencana, /progres/riwayat (read-only)

## Keamanan kuis (jangan dilemahkan)
- Kunci jawaban tidak boleh sampai ke klien di mode Supabase: `stripQuizKeys` di vite.config.ts membuang `benar` dan `penjelasan` kuis dari JSON level saat build.
- Jawaban pertama per soal dikunci di tabel `quiz_answers` (`check_answer`); `submit_quiz` menghitung skor dari jawaban terkunci; `get_quiz` mereset percobaan.
- Hapus akun lewat RPC `delete_account()` (hanya akun pemanggil). Jangan pernah taruh service_role key di frontend.

## Lab dan alur belajar
- Konten versi 2 (Des 2026): 11 level baru di src/content/level-N.json; gambar tiap sub-topik lewat kolom `gambar` (kunci DIAGRAMS di src/components/Art.tsx); video 1:1 per level (src/content/video.ts). konten-baru/ adalah salinan kerja; src/content yang dipakai aplikasi.
- Video ringkasan wajib dituntaskan (ditonton sampai akhir atau transkrip ditandai sudah dibaca) sebelum sub-topik 1, hanya di level yang belum dimulai: `videoLocks` di src/lib/position.ts, penanda di perangkat (jarecom:vid2:...), tanpa XP dan tanpa skema. Peta Materi menampilkan node Video ringkasan di awal jalur.
- Mengganti susunan level butuh reset progres server: supabase/migrasi-v2.sql (jalankan sekali saat merge, bersama seed baru). Posisi baca di perangkat memakai kunci pos2/cek2 dan mode lokal memakai `konten` di jarecom:db, supaya progres lama tidak terbawa.
- Kode Lab ada di src/pages/lab/ (LabList, LabPlay, DeviceDialog, parts); logika murni di src/lib/lab.ts (diuji di lab.test.ts).
- `missionTools(n)` menentukan alat yang tampil per misi: kabel manual dari misi 7, Hub dan Simulation dari misi 8, Router dari misi 10. Tombol "Semua alat" menampilkan semuanya. Pesan Netty untuk alat baru ada di `NEW_TOOL_TIPS` (src/lib/tour.ts).
- Pekerjaan Lab tersimpan otomatis per misi di perangkat (src/lib/labDraft.ts); Reset Activity menghapusnya.
- Misi Lab yang selesai disimpan ke akun lewat `repo.saveLab` (RPC `complete_lab`, tabel `lab_progress`); `get_state` mengembalikan `lab`, digabung ke perangkat oleh `mergeLabDone` (src/lib/lab.ts). Tidak memberi XP.
- Tombol kembali memakai router state (src/lib/backlink.ts: useFromHere, useFrom); deep link sub-topik `/materi/n?sub=k`.
- Versi baru PWA: registerType 'prompt'; src/lib/swUpdate.ts + src/components/UpdateToast.tsx menampilkan "Versi baru tersedia". Jangan kembali ke autoUpdate (kuis bisa hilang karena muat ulang tiba-tiba).
- Kuis memakai `useLeaveGuard` (src/lib/useLeaveGuard.ts): pindah lewat link, Back, atau refresh meminta konfirmasi selama kuis berjalan.
- Tur: `TOUR_STEPS` (tur aplikasi versi 2, 4 langkah, rekaman public/voice/tur-1.mp3 sampai tur-4.mp3, ElevenLabs suara Adam sama dengan video; tanpa file memakai suara perangkat) dan `LAB_TOUR_STEPS` (tur Lab, 5 langkah, suara perangkat). Komponen src/components/Tour.tsx; sasaran ditandai atribut `data-tour`.

## Onboarding v2 (Des 2026)
- Splash pembuka: src/components/LaunchSplash.tsx (logo beranimasi sekitar 1 detik, hanya saat dibuka dari / atau /beranda, ketuk untuk melewati, diam saat animasi dikurangi), didahului splash statis di index.html (kelas pre-splash). Latar #2457F5 = background_color manifest. Gambar pembuka iOS di public/splash (tidak di-precache).
- Halaman / (Splash di Auth.tsx): 2 slide manfaat + slide 3 soal contoh; Lewati ke slide 3; perangkat yang pernah melihat atau pernah masuk langsung ke slide 3 (jarecom:intro2).
- Alur: Splash (slide + soal contoh = cek sub-topik 1 Level 1, diambil dari level-1.json) > Daftar > /cek-email > tautan email ke /materi/1 > sambutan + perayaan cek pertama > tur 4 langkah di Beranda > ajakan pasang di halaman Materi selesai Level 1.
- Akun baru ditandai `onb: 2` di metadata akun (User.baru). Hanya akun ini yang mendapat sambutan, perayaan, tur otomatis, dan ajakan pasang. Tur dilihat: `tour2_done` di metadata akun dan jarecom:tur2:... di perangkat.
- Penanda sekali tampil dan penahan peristiwa pasang aplikasi ada di src/lib/onboarding.ts (diuji di onboarding.test.ts). Tidak ada perubahan skema atau XP.
- signUp mengirim `emailRedirectTo` = origin + /materi/1; URL ini wajib ada di Redirect URLs pengaturan Auth Supabase. Kirim ulang memakai auth.resend (jeda 60 detik di aplikasi). Email konfirmasi tetap wajib.

## Gaya
- Gaya tebal ala Duolingo (v2.2): `.btn`, `.btn2`, `.card`, `.opt` punya alas bawah (box-shadow atau border-bottom 5px) dan turun saat ditekan; varian `.btn.quiz` dan `.btn.pass`; huruf pilihan memakai `.key`. Latar halaman putih (token `bg`), abu lembut `muted`. Mockup acuan: canvas Design "Jar'ecom tampilan baru ala Duolingo".
- Jalur peta Materi disambung kabel (`Cable` di MapPage.tsx) yang mengukur posisi node bertanda `data-cable`.
- Layar akhir (Materi selesai, Hasil kuis) memakai kepingan bersama di src/components/Celebrate.tsx: label kecil, judul, pil XP/skor, kartu progres, kartu info, dua tombol penuh. Hasil kuis tidak menampilkan rincian per soal karena server hanya mengirim skor dan jumlah benar.
- Tab bersegmen memakai `SEG_WRAP` dan `segItem` dari components/ui.tsx.
- HP tanpa geser ke samping: jangan pakai `overflow-x-auto` untuk filter, tab, tabel, atau gambar. Filter/tab dibuat satu baris (nama pendek di HP) atau grid; tabel `Compare` di Simulasi jadi kartu di bawah `sm`; gambar SVG simulasi punya tata letak rapat (`useNarrow`). Cek di lebar 320 dan 360 px.
- Panduan PDF (public/Panduan_Jarecom.pdf) dibuat dari screenshot asli aplikasi; perbarui setiap tampilan berubah.
- Tanpa emoji; pakai ikon dari src/components/icons.tsx
- Bahasa UI: Indonesia. Penamaan: "Level 1" sampai "Level 11", judul sesuai file materi.
- Token warna di tailwind.config.js; teks bantu minimal 14 px; area sentuh minimal 44 px
- Semua animasi harus mati saat prefers-reduced-motion
- Mode gelap: kelas `html.dark` dan tabel override warna di akhir src/index.css. Elemen `.paper` (gambar, area kerja Lab) tetap terang; `.on-color` untuk tombol putih di kartu berwarna.
- Istilah Packet Tracer di Lab tetap bahasa Inggris dengan keterangan kecil bahasa Indonesia.

## Alur kerja
- Kerjakan di branch fitur; jangan merge ke main tanpa persetujuan (push ke main = deploy ke jarecom.vercel.app).
- Sebelum push: `npx tsc --noEmit -p .`, `npm test`, `npm run build`. CI (.github/workflows/ci.yml) menjalankan tes dan build di setiap push.
- .env tidak di-commit.
