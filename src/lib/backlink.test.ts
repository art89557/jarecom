// Memastikan catatan asal tombol kembali hanya menerima alamat internal aplikasi.
import { describe, expect, it } from 'vitest'
import { readFrom } from './backlink'

describe('readFrom', () => {
  it('menerima alamat internal beserta query dan state', () => {
    expect(readFrom({ from: { to: '/materi/2?sub=5', label: 'Materi Level 2 · Sub-topik 5', state: { a: 1 } } }))
      .toEqual({ to: '/materi/2?sub=5', label: 'Materi Level 2 · Sub-topik 5', state: { a: 1 } })
  })
  it('menolak state kosong atau bentuk yang salah', () => {
    expect(readFrom(null)).toBeNull()
    expect(readFrom({})).toBeNull()
    expect(readFrom({ from: { to: 5, label: 'x' } })).toBeNull()
  })
  it('menolak alamat luar', () => {
    expect(readFrom({ from: { to: 'https://contoh.com', label: 'x' } })).toBeNull()
    expect(readFrom({ from: { to: '//contoh.com', label: 'x' } })).toBeNull()
  })
})
