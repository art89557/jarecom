import { beforeEach, describe, expect, it } from 'vitest'
import { countTour2, markSeen, markTour2Seen, seen, shouldAutoTour } from './onboarding'
import { TOUR_STEPS } from './tour'

// localStorage sederhana untuk lingkungan tes Node.
const mem = new Map<string, string>()
;(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v) }, removeItem: (k: string) => { mem.delete(k) },
  clear: () => mem.clear(), key: () => null, length: 0
} as Storage

const base = { baru: true, seenOnAccount: false, uid: 'u', doneL1: 1, completedL1: false }

describe('shouldAutoTour: tur 4 langkah setelah nilai pertama', () => {
  beforeEach(() => mem.clear())
  it('muncul untuk akun baru setelah sub-topik 1 Level 1 selesai', () => { expect(shouldAutoTour(base)).toBe(true) })
  it('tidak muncul sebelum sub-topik pertama selesai', () => { expect(shouldAutoTour({ ...base, doneL1: 0 })).toBe(false) })
  it('muncul jika materi Level 1 sudah selesai walau posisi baca kosong', () => { expect(shouldAutoTour({ ...base, doneL1: 0, completedL1: true })).toBe(true) })
  it('tidak muncul untuk akun lama', () => { expect(shouldAutoTour({ ...base, baru: false })).toBe(false) })
  it('tidak muncul lagi setelah dilihat (perangkat atau akun)', () => {
    expect(shouldAutoTour({ ...base, seenOnAccount: true })).toBe(false)
    markTour2Seen('u'); expect(shouldAutoTour(base)).toBe(false)
  })
  it('tur yang tertutup paksa muncul lagi maksimal satu kali', () => {
    countTour2('u'); expect(shouldAutoTour(base)).toBe(true)
    countTour2('u'); expect(shouldAutoTour(base)).toBe(false)
  })
})

describe('penanda sekali tampil', () => {
  beforeEach(() => mem.clear())
  it('terpisah per pengguna dan per penanda', () => {
    markSeen('sambutan', 'a')
    expect(seen('sambutan', 'a')).toBe(true)
    expect(seen('sambutan', 'b')).toBe(false)
    expect(seen('perayaan', 'a')).toBe(false)
  })
})

describe('TOUR_STEPS versi 2', () => {
  it('berisi 4 langkah dengan sasaran yang ada di Beranda dan menu', () => {
    expect(TOUR_STEPS.map((s) => s.target)).toEqual(['lanjut', 'bar', 'nav-lab', 'nav-progres'])
  })
})
