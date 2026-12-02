import { beforeEach, describe, expect, it } from 'vitest'
import { setDoneSubtopics, setVideoDone, videoLocks } from './position'

// localStorage sederhana untuk lingkungan tes Node.
const mem = new Map<string, string>()
;(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v) }, removeItem: (k: string) => { mem.delete(k) },
  clear: () => mem.clear(), key: () => null, length: 0
} as Storage

describe('videoLocks: sub-topik 1 menunggu video ringkasan', () => {
  beforeEach(() => mem.clear())
  it('mengunci level baru yang punya video', () => { expect(videoLocks('u', 1, true, false)).toBe(true) })
  it('tidak mengunci level tanpa video (mode lokal)', () => { expect(videoLocks('u', 1, false, false)).toBe(false) })
  it('terbuka setelah video dituntaskan', () => { setVideoDone('u', 1); expect(videoLocks('u', 1, true, false)).toBe(false) })
  it('tidak mengunci level yang sudah dimulai atau sudah selesai', () => {
    setDoneSubtopics('u', 2, 1)
    expect(videoLocks('u', 2, true, false)).toBe(false)
    expect(videoLocks('u', 3, true, true)).toBe(false)
  })
  it('penanda per pengguna dan per level', () => { setVideoDone('u', 1); expect(videoLocks('v', 1, true, false)).toBe(true); expect(videoLocks('u', 4, true, false)).toBe(true) })
})
