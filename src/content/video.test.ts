import { describe, expect, it } from 'vitest'
import { babCocok, fmtDetik, V1, V2, V3, V4, V5, V6, V7, V8, V9, V10, V11, type VideoMateri } from './video'

const SEMUA: VideoMateri[] = [V1, V2, V3, V4, V5, V6, V7, V8, V9, V10, V11]
const detik = (d: string) => { const [m, s] = d.split(':').map(Number); return m * 60 + s }

describe('data video', () => {
  it('bab urut, dimulai dari 0, dan masih di dalam durasi', () => {
    for (const v of SEMUA) {
      expect(v.bab[0].t).toBe(0)
      v.bab.forEach((b, i) => { if (i) expect(b.t).toBeGreaterThan(v.bab[i - 1].t) })
      expect(v.bab[v.bab.length - 1].t).toBeLessThan(detik(v.durasi))
    }
  })
  it('transkrip punya paragraf untuk setiap bab ditambah penutup', () => {
    for (const v of SEMUA) expect(v.transkrip.length).toBe(v.bab.length + 1)
  })
  it('setiap video punya pertanyaan Coba pikir beserta pembahasan', () => {
    for (const v of SEMUA) { expect(v.cobaPikir.tanya.endsWith('?')).toBe(true); expect(v.cobaPikir.jawab.length).toBeGreaterThan(20) }
  })
})

describe('babCocok', () => {
  it('memilih adegan yang membahas topik soal', () => {
    expect(babCocok(V9, 'Tahapan DHCP: Discover, Offer, Request, Acknowledge')?.judul).toBe('DHCP: D-O-R-A')
    expect(babCocok(V8, 'Router memilih rute dengan prefix paling panjang, lalu administrative distance dan metric')?.judul).toBe('Prefix · AD · metric')
  })
  it('tidak memberi adegan kalau tidak ada yang cocok', () => {
    expect(babCocok(V1, 'pertanyaan tentang resep kue')).toBeUndefined()
  })
  it('format detik', () => { expect(fmtDetik(65)).toBe('1:05') })
})
