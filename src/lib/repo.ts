// Antarmuka data aplikasi. Semua halaman hanya memakai tipe dan fungsi di sini (lewat `repo` dari index.ts),
// sehingga sumber datanya (lokal atau Supabase) bisa ditukar tanpa mengubah halaman.
import type { Progress } from './engine'

/** Pengguna yang sedang masuk. */
/** `baru`: akun dibuat di onboarding versi 2 (Des 2026); hanya akun ini yang mendapat sambutan, tur otomatis, dan ajakan pasang. */
export interface User { id: string; name: string; email: string; tourSeen?: boolean; baru?: boolean }
/** Soal kuis untuk klien. Sengaja tanpa kunci jawaban; kunci hanya ada di server. */
export interface QuizQuestion { pertanyaan: string; opsi: string[] }
/** Hasil memeriksa satu jawaban: indeks jawaban yang benar dan penjelasannya. */
export interface CheckResult { benar: number; penjelasan: string }
/** Hasil akhir kuis: skor, lulus atau tidak, XP yang didapat, dan jumlah benar dari total soal. */
export interface QuizResult { score: number; passed: boolean; xpGained: number; correct: number; total: number }

/** Galat dengan pesan yang aman ditampilkan langsung ke pengguna. `code` membantu halaman memilih tampilan:
 *  'terdaftar' (email sudah punya akun), 'belum-konfirmasi' (email belum dikonfirmasi), 'koneksi' (jaringan). */
export class AppError extends Error {
  constructor(message: string, public code?: 'terdaftar' | 'belum-konfirmasi' | 'koneksi') { super(message) }
}

/** Satu antarmuka, dua implementasi: lokal (demo) dan Supabase (produksi). */
export interface Repo {
  readonly mode: 'local' | 'supabase'

  // --- Akun ---
  getUser(): Promise<User | null>
  /** Daftar akun baru. Mengembalikan null jika akun harus dikonfirmasi lewat email dulu (mode Supabase). */
  signUp(name: string, email: string, password: string): Promise<User | null>
  /** Kirim ulang email konfirmasi pendaftaran. */
  resendSignup(email: string): Promise<void>
  signIn(email: string, password: string): Promise<User>
  signOut(): Promise<void>
  /** Tandai tur panduan sudah dilihat (disimpan di akun pada mode Supabase). */
  markTourSeen(): Promise<void>
  resetPassword(email: string): Promise<void>
  /** Ganti nama tampilan; mengembalikan pengguna yang sudah diperbarui. */
  updateName(name: string): Promise<User>
  /** Atur kata sandi baru. Jika `current` diberikan, kata sandi saat ini diperiksa dulu. */
  updatePassword(next: string, current?: string): Promise<void>
  /** Hapus akun beserta seluruh progres secara permanen, lalu keluar. */
  deleteAccount(): Promise<void>

  // --- Kemajuan belajar ---
  /** Simpan posisi baca (jumlah sub-topik yang sudah lolos cek) untuk satu level. */
  savePosition(level: number, done: number): Promise<void>
  /** Ambil seluruh kemajuan pengguna. */
  getProgress(): Promise<Progress>
  /** Simpan misi Lab yang sudah selesai ke akun (mode Supabase), supaya ikut pindah perangkat. Tanpa XP. */
  saveLab(misi: number): Promise<void>
  /** Tandai materi satu level selesai (+XP sekali per level). */
  completeMaterial(level: number): Promise<{ xpGained: number }>

  // --- Kuis ---
  /** Ambil soal satu level (tanpa kunci jawaban). */
  getQuiz(level: number): Promise<QuizQuestion[]>
  /** Periksa satu jawaban; server mengembalikan jawaban benar dan penjelasan. */
  checkAnswer(level: number, index: number, choice: number): Promise<CheckResult>
  /** Kirim semua jawaban; server menghitung skor, kelulusan, dan XP. */
  submitQuiz(level: number, answers: number[]): Promise<QuizResult>
}
