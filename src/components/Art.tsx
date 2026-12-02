// Gambar SVG buatan sendiri untuk Lab, Simulasi, Materi, dan Kuis. Gaya garis sama dengan Netty: garis gelap, isi biru dan putih.
// Semua gambar bisa diskalakan, ringan untuk PWA offline, dan punya teks alternatif lewat `label`.
import type { ReactNode } from 'react'

const INK = '#0F1B2D', BLUE = '#2457F5', SOFT = '#E8EEFE', GREEN = '#0F7B55', ORANGE = '#F97316', RED = '#C0262D', GREY = '#CBD5E1'

/** Warna gambar mengikuti status: selesai hijau, terbuka biru, terkunci abu. */
export type Tone = 'done' | 'open' | 'lock'
const tone = (t: Tone) => (t === 'lock' ? { line: GREY, fill: '#F1F5F9', accent: GREY } : t === 'done' ? { line: INK, fill: '#DCFCE7', accent: GREEN } : { line: INK, fill: SOFT, accent: BLUE })

// ---------------------------------------------------------------- Topologi

/** Jenis simpul: s switch, h hub, p PC, l laptop, r router, a access point, c awan internet, f firewall, v server. */
type NodeT = 's' | 'h' | 'p' | 'l' | 'r' | 'a' | 'c' | 'f' | 'v'
/** Simpul [jenis, x, y, label opsional]; kabel [indeks a, indeks b, gaya]. Gaya: '' biasa, 'x' putus, 'c' kabel cross, 'w' nirkabel, 't' terowongan. */
export type Topo = { n: [NodeT, number, number, string?][]; e: [number, number, string?][] }

function Shape({ t, x, y, c }: { t: NodeT; x: number; y: number; c: ReturnType<typeof tone> }) {
  const sw = 2
  switch (t) {
    case 's': return <g><rect x={x - 11} y={y - 7} width="22" height="14" rx="4" fill={c.fill} stroke={c.accent} strokeWidth={sw} /><path d={`M${x - 6} ${y}h12`} stroke={c.accent} strokeWidth="1.6" strokeDasharray="2 2" /></g>
    case 'h': return <g><rect x={x - 11} y={y - 7} width="22" height="14" rx="4" fill="#fff" stroke={c.line} strokeWidth={sw} /><circle cx={x - 5} cy={y} r="1.6" fill={c.line} /><circle cx={x} cy={y} r="1.6" fill={c.line} /><circle cx={x + 5} cy={y} r="1.6" fill={c.line} /></g>
    case 'p': return <g><rect x={x - 8} y={y - 7} width="16" height="11" rx="2" fill="#fff" stroke={c.line} strokeWidth={sw} /><path d={`M${x - 4} ${y + 8}h8M${x} ${y + 4}v4`} stroke={c.line} strokeWidth={sw} strokeLinecap="round" /></g>
    case 'l': return <g><rect x={x - 7} y={y - 6} width="14" height="9" rx="2" fill="#fff" stroke={c.line} strokeWidth={sw} /><path d={`M${x - 10} ${y + 6}h20`} stroke={c.line} strokeWidth={sw} strokeLinecap="round" /></g>
    case 'r': return <g><circle cx={x} cy={y} r="9" fill={c.fill} stroke={c.accent} strokeWidth={sw} /><path d={`M${x - 5} ${y - 2}h10l-3-3M${x + 5} ${y + 2}h-10l3 3`} fill="none" stroke={c.accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></g>
    case 'a': return <g><rect x={x - 8} y={y - 3} width="16" height="8" rx="3" fill={c.fill} stroke={c.accent} strokeWidth={sw} /><path d={`M${x - 6} ${y - 7}a8 8 0 0 1 12 0M${x - 3} ${y - 5}a4 4 0 0 1 6 0`} fill="none" stroke={c.accent} strokeWidth="1.6" strokeLinecap="round" /></g>
    case 'c': return <path d={`M${x - 12} ${y + 6}a6 6 0 0 1 1-11 8 8 0 0 1 15-2 6 6 0 0 1 8 7 5 5 0 0 1-2 6z`} fill="#fff" stroke={c.line} strokeWidth={sw} strokeLinejoin="round" />
    case 'f': return <g><rect x={x - 9} y={y - 10} width="18" height="20" rx="2" fill="#FFEDD5" stroke={ORANGE} strokeWidth={sw} /><path d={`M${x - 9} ${y - 3}h18M${x - 9} ${y + 4}h18M${x - 2} ${y - 10}v7M${x + 3} ${y - 3}v7M${x - 4} ${y + 4}v6`} stroke={ORANGE} strokeWidth="1.4" /></g>
    case 'v': return <g><rect x={x - 7} y={y - 10} width="14" height="20" rx="2" fill="#fff" stroke={c.line} strokeWidth={sw} /><path d={`M${x - 4} ${y - 5}h8M${x - 4} ${y}h8M${x - 4} ${y + 5}h8`} stroke={c.line} strokeWidth="1.4" /></g>
  }
}

/** Gambar topologi dari daftar simpul dan kabel. Kotak gambar 100 x 60. */
export function TopoArt({ topo, t = 'open', label, className = '' }: { topo: Topo; t?: Tone; label?: string; className?: string }) {
  const c = tone(t)
  return (
    <svg viewBox="-6 -6 112 76" className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {topo.e.map(([a, b, st = ''], i) => {
        const [, x1, y1] = topo.n[a], [, x2, y2] = topo.n[b]
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
        if (st === 'w') return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={c.accent} strokeWidth="1.4" strokeDasharray="1.5 2.5" strokeLinecap="round" />
        if (st === 't') return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={GREEN} strokeWidth="5" strokeOpacity=".35" strokeLinecap="round" />
        return (
          <g key={i}>
            <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={st === 'x' ? RED : st === 'c' ? ORANGE : c.line} strokeWidth="1.8" strokeDasharray={st === 'x' || st === 'c' ? '3 2' : undefined} />
            {st === 'x' && <path d={`M${mx - 3} ${my - 3}l6 6M${mx + 3} ${my - 3}l-6 6`} stroke={RED} strokeWidth="2" strokeLinecap="round" />}
          </g>
        )
      })}
      {topo.n.map(([k, x, y, l], i) => (
        <g key={i}><Shape t={k} x={x} y={y} c={c} />{l && <text x={l.startsWith('>') ? x + 11 : x} y={l.startsWith('>') ? y + 2 : y + (k === 'c' ? 2 : l.startsWith('^') ? -14 : 17)} textAnchor={l.startsWith('>') ? 'start' : 'middle'} fontSize="5.5" fontWeight="600" fill={c.line === GREY ? '#94A3B8' : '#33415A'} fontFamily="Inter, sans-serif">{l.replace(/^[\^>]/, '')}</text>}</g>
      ))}
    </svg>
  )
}

// Topologi siap pakai, dipakai kartu Lab dan diagram Materi.
const T: Record<string, Topo> = {
  bus: { n: [['s', 22, 22], ['s', 50, 22], ['s', 78, 22], ['p', 22, 46], ['p', 50, 46], ['p', 78, 46]], e: [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5]] },
  star: { n: [['s', 50, 30], ['p', 18, 12], ['p', 82, 12], ['p', 18, 48], ['p', 82, 48]], e: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  ring: { n: [['s', 32, 14], ['s', 68, 14], ['s', 68, 46], ['s', 32, 46]], e: [[0, 1], [1, 2], [2, 3], [3, 0]] },
  mesh: { n: [['s', 30, 14], ['s', 70, 14], ['s', 70, 46], ['s', 30, 46]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]] },
  tree: { n: [['s', 50, 10], ['s', 30, 30], ['s', 70, 30], ['p', 18, 50], ['p', 42, 50], ['p', 58, 50], ['p', 82, 50]], e: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]] },
  hybrid: { n: [['s', 50, 10], ['s', 28, 32], ['s', 72, 32], ['p', 12, 52], ['p', 38, 52], ['p', 62, 52], ['p', 88, 52]], e: [[0, 1], [1, 2], [2, 0], [1, 3], [1, 4], [2, 5], [2, 6]] },
  kabel: { n: [['p', 18, 18, 'PC'], ['s', 50, 18, 'Switch'], ['p', 82, 18, 'PC'], ['p', 18, 46], ['p', 82, 46]], e: [[0, 1], [1, 2], [3, 4, 'c']] },
  hubsw: { n: [['h', 28, 22, 'Hub'], ['p', 12, 48], ['p', 44, 48], ['s', 72, 22, 'Switch'], ['p', 58, 48], ['p', 88, 48]], e: [[0, 1], [0, 2], [3, 4], [3, 5]] },
  ip: { n: [['s', 50, 18], ['p', 18, 40, '.10'], ['p', 50, 44, '.11'], ['p', 82, 40, '.12']], e: [[0, 1], [0, 2], [0, 3]] },
  router: { n: [['p', 8, 30], ['s', 28, 30], ['r', 50, 30, 'Router'], ['s', 72, 30], ['p', 92, 30]], e: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  rusak: { n: [['s', 50, 26], ['p', 16, 10], ['p', 84, 10], ['p', 16, 46], ['p', 84, 46]], e: [[0, 1], [0, 2, 'x'], [0, 3], [0, 4, 'x']] },
  kantor: { n: [['r', 50, 10], ['s', 26, 30], ['s', 74, 30], ['p', 12, 50], ['p', 38, 50], ['p', 62, 50], ['p', 88, 50]], e: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]] },
  nirkabel: { n: [['a', 50, 24], ['l', 16, 50], ['p', 50, 54], ['l', 84, 50], ['r', 50, 4]], e: [[0, 1, 'w'], [0, 2, 'w'], [0, 3, 'w'], [4, 0]] },
  natlan: { n: [['p', 18, 14, '^192.168.1.10'], ['p', 18, 46, '192.168.1.11'], ['r', 52, 30, 'Router'], ['c', 86, 30, 'Internet']], e: [[0, 2], [1, 2], [2, 3]] },
  routing: { n: [['p', 8, 14, '^LAN A'], ['r', 34, 34], ['r', 66, 34], ['p', 92, 46, 'LAN B'], ['r', 50, 10]], e: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 2]] },
  vpn: { n: [['l', 12, 30, 'Rumah'], ['c', 50, 30, 'Internet'], ['v', 88, 30, 'Kantor']], e: [[0, 2, 't'], [0, 1], [1, 2]] },
  firewall: { n: [['c', 14, 30, 'Internet'], ['f', 46, 30], ['s', 70, 30], ['p', 90, 14], ['p', 90, 46]], e: [[0, 1], [1, 2], [2, 3], [2, 4]] },
  snmp: { n: [['v', 50, 12, '>Manager'], ['r', 18, 46, 'Agent'], ['s', 50, 46, 'Agent'], ['v', 82, 46, 'Agent']], e: [[0, 1, 'w'], [0, 2, 'w'], [0, 3, 'w']] },
  jaringan: { n: [['s', 50, 30], ['l', 16, 12, 'Laptop'], ['p', 84, 12, 'PC'], ['v', 16, 46, 'Server'], ['r', 84, 46, 'Router']], e: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  hubstar: { n: [['h', 50, 30], ['p', 18, 12], ['p', 82, 12], ['p', 18, 48], ['p', 82, 48]], e: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  swvsr: { n: [['p', 6, 50], ['s', 30, 30, '^Switch'], ['p', 6, 10], ['r', 58, 30, '^Router'], ['c', 88, 30, 'LAN lain']], e: [[0, 1], [2, 1], [1, 3], [3, 4]] }
}
// Topologi tiap misi lab (urut misi 1 sampai 12).
const MISSION_TOPO = ['bus', 'star', 'ring', 'mesh', 'tree', 'hybrid', 'kabel', 'hubsw', 'ip', 'router', 'rusak', 'kantor']

/** Gambar kecil di kartu misi Lab: topologi yang akan dirakit. */
export function LabThumb({ n, t }: { n: number; t: Tone }) {
  return <TopoArt topo={T[MISSION_TOPO[n - 1]] ?? T.star} t={t} className="h-full w-full" />
}

// ---------------------------------------------------------------- Simulasi

const W568B = ['#F97316', '#F97316', '#16A34A', '#2563EB', '#2563EB', '#16A34A', '#92400E', '#92400E']
const W568A = ['#16A34A', '#16A34A', '#F97316', '#2563EB', '#2563EB', '#F97316', '#92400E', '#92400E']

/** Gambar sampul tiap kartu Simulasi. */
export function SimThumb({ slug }: { slug: string }) {
  const box = 'h-full w-full'
  if (slug === 'kabel') return (
    <svg viewBox="0 0 120 60" className={box} aria-hidden="true">
      <rect x="8" y="8" width="18" height="44" rx="4" fill="#fff" stroke={GREY} strokeWidth="1.5" /><rect x="94" y="8" width="18" height="44" rx="4" fill="#fff" stroke={GREY} strokeWidth="1.5" />
      {W568B.map((col, i) => { const y1 = 12 + i * 5, j = [2, 5, 0, 3, 4, 1, 6, 7][i], y2 = 12 + j * 5; return <path key={i} className="sim-wire" d={`M26 ${y1}C60 ${y1},60 ${y2},94 ${y2}`} fill="none" stroke={col} strokeWidth="2.4" strokeDasharray={i % 2 === 0 ? '4 2' : undefined} /> })}
    </svg>
  )
  if (slug === 'osi') {
    const osi = ['Application', 'Presentation', 'Session', 'Transport', 'Network', 'Data Link', 'Physical']
    const tcp: [string, number, number][] = [['Application', 0, 3], ['Transport', 3, 1], ['Internet', 4, 1], ['Network Access', 5, 2]]
    return (
      <svg viewBox="0 0 120 60" className={box} aria-hidden="true">
        {osi.map((l, i) => <g key={l} className="sim-stack" style={{ animationDelay: `${i * 60}ms` }}><rect x="14" y={4 + i * 7.5} width="40" height="6.5" rx="1.5" fill={i < 3 ? '#C7D4FB' : i < 4 ? '#93A9F5' : i < 5 ? '#6B8AF0' : BLUE} /><text x="34" y={8.8 + i * 7.5} textAnchor="middle" fontSize="3.8" fontWeight="600" fill={i < 4 ? INK : '#fff'} fontFamily="Inter, sans-serif">{l}</text></g>)}
        {tcp.map(([l, s, k]) => <g key={l}><rect x="66" y={4 + s * 7.5} width="40" height={k * 7.5 - 1} rx="1.5" fill="#fff" stroke={BLUE} strokeWidth="1.2" /><text x="86" y={4 + s * 7.5 + (k * 7.5) / 2 + 1.3} textAnchor="middle" fontSize="3.8" fontWeight="700" fill={INK} fontFamily="Inter, sans-serif">{l}</text></g>)}
      </svg>
    )
  }
  if (slug === 'perangkat') return (
    <svg viewBox="0 0 100 60" className={box} aria-hidden="true">
      <TopoInner topo={T.star} />
      <rect className="sim-packet" x="0" y="0" width="7" height="5" rx="1" fill={ORANGE} />
    </svg>
  )
  if (slug === 'ip-biner') return (
    <svg viewBox="0 0 120 60" className={box} aria-hidden="true">
      <text x="60" y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK} fontFamily="Space Grotesk, sans-serif">192.168.1.10</text>
      {'00001010'.split('').map((b, i) => <g key={i} className="sim-bit" style={{ animationDelay: `${i * 90}ms` }}><rect x={22 + i * 10} y="32" width="8.5" height="12" rx="2" fill={b === '1' ? GREEN : '#fff'} stroke={b === '1' ? GREEN : GREY} strokeWidth="1.2" /><text x={26.25 + i * 10} y="41" textAnchor="middle" fontSize="7" fontWeight="700" fill={b === '1' ? '#fff' : '#64748B'} fontFamily="ui-monospace, monospace">{b}</text></g>)}
      <text x="60" y="54" textAnchor="middle" fontSize="5" fill="#4A5568" fontFamily="Inter, sans-serif">oktet ke-4 = 10</text>
    </svg>
  )
  return (
    <svg viewBox="0 0 120 60" className={box} aria-hidden="true">
      <text x="60" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK} fontFamily="Space Grotesk, sans-serif">/26</text>
      {[0, 1, 2, 3].map((i) => <rect key={i} className="sim-bit" style={{ animationDelay: `${i * 120}ms` }} x={14 + i * 23.5} y="28" width="22" height="14" rx="2.5" fill={i === 1 ? BLUE : '#DBE4FF'} />)}
      <text x="60" y="53" textAnchor="middle" fontSize="5" fill="#4A5568" fontFamily="Inter, sans-serif">4 subnet × 62 host</text>
    </svg>
  )
}
/** Ikon perangkat yang diperkecil (skala k) di titik x,y, untuk diagram yang padat. */
const Sm = ({ t, x, y, k = 0.62 }: { t: NodeT; x: number; y: number; k?: number }) => <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}><Shape t={t} x={x} y={y} c={tone('open')} /></g>
/** Isi topologi tanpa pembungkus svg (dipakai di dalam svg lain). */
function TopoInner({ topo }: { topo: Topo }) {
  const c = tone('open')
  return <>{topo.e.map(([a, b], i) => <path key={i} d={`M${topo.n[a][1]} ${topo.n[a][2]}L${topo.n[b][1]} ${topo.n[b][2]}`} stroke={INK} strokeWidth="1.8" />)}{topo.n.map(([k, x, y], i) => <Shape key={i} t={k} x={x} y={y} c={c} />)}</>
}

// ---------------------------------------------------------------- Diagram Materi dan Kuis

/** Batang bit: `net` bit jaringan (biru) dari `total` bit, dibagi per 8. */
function Bits({ net, total = 32, y = 20, label }: { net: number; total?: number; y?: number; label?: ReactNode }) {
  const w = 104 / total
  return (
    <g>
      {Array.from({ length: total }, (_, i) => <rect key={i} x={8 + i * w + (Math.floor(i / 8) * 1.2 * 32) / total} y={y} width={w - 0.5} height="10" rx="1" fill={i < net ? BLUE : '#DBE4FF'} />)}
      {label}
    </g>
  )
}
const Tx = ({ x, y, children, s = 5.5, w = 600, c = INK, a = 'middle' }: { x: number; y: number; children: ReactNode; s?: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end' }) => (
  <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} fontFamily="Inter, sans-serif">{children}</text>
)

/** Diagram urutan pesan antara dua pihak (kiri dan kanan). Baris: [arah '>' atau '<', label, warna, putus-putus]. */
function Seq({ l, r, rows, w = 130 }: { l: [NodeT, string]; r: [NodeT, string]; rows: [string, string, string, boolean?][]; w?: number }) {
  const h = 20 + rows.length * 10
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full" aria-hidden="true">
      <Sm t={l[0]} x={12} y={7} /><Tx x={20} y={8.5} a="start" s={4} w={700}>{l[1]}</Tx>
      <Sm t={r[0]} x={w - 12} y={7} /><Tx x={w - 20} y={8.5} a="end" s={4} w={700}>{r[1]}</Tx>
      <path d={`M12 14V${h - 2}M${w - 12} 14V${h - 2}`} stroke={GREY} strokeWidth=".8" strokeDasharray="1.5 1.5" />
      {rows.map(([d, t, c, dash], i) => {
        const y = 24 + i * 10, a = d === '>' ? 14 : w - 14, b = d === '>' ? w - 14 : 14, k = d === '>' ? -2.6 : 2.6
        return <g key={i}><path d={`M${a} ${y}H${b}l${k} -2M${b} ${y}l${k} 2`} fill="none" stroke={c} strokeWidth="1.2" strokeDasharray={dash ? '2.5 1.5' : undefined} /><Tx x={w / 2} y={y - 1.8} s={4}>{t}</Tx></g>
      })}
    </svg>
  )
}

/** Daftar diagram: kunci, keterangan untuk pembaca layar, keterangan di bawah gambar, dan gambarnya. */
type Dg = { alt: string; cap: string; sim?: string; art: ReactNode }
const box = (k: string) => <TopoArt topo={T[k]} className="mx-auto block h-auto w-full max-w-[380px]" />
const pair = (a: string, b: string, la: string, lb: string) => (
  <svg viewBox="0 0 220 72" className="h-full w-full" aria-hidden="true">
    <svg x="0" y="0" width="105" height="63" viewBox="0 0 100 60"><TopoInner topo={T[a]} /></svg>
    <svg x="115" y="0" width="105" height="63" viewBox="0 0 100 60"><TopoInner topo={T[b]} /></svg>
    <Tx x={52} y={70} s={7}>{la}</Tx><Tx x={167} y={70} s={7}>{lb}</Tx>
  </svg>
)
export const DIAGRAMS: Record<string, Dg> = {
  ip: {
    alt: 'Alamat 192.168.1.10 dibagi menjadi bagian network 192.168.1 dan bagian host 10', cap: 'Satu IP Address = bagian network (alamat jalan) + bagian host (nomor rumah).', sim: 'ip-biner',
    art: <svg viewBox="0 0 120 44" className="h-full w-full" aria-hidden="true"><rect x="8" y="8" width="72" height="16" rx="3" fill={SOFT} stroke={BLUE} strokeWidth="1.2" /><rect x="82" y="8" width="30" height="16" rx="3" fill="#DCFCE7" stroke={GREEN} strokeWidth="1.2" /><Tx x={44} y={19} s={8} w={700}>192.168.1</Tx><Tx x={97} y={19} s={8} w={700}>.10</Tx><Tx x={44} y={34} c={BLUE}>Network</Tx><Tx x={97} y={34} c={GREEN}>Host</Tx></svg>
  },
  ipv6: {
    alt: 'IPv4 panjangnya 32 bit, IPv6 panjangnya 128 bit, empat kali lebih panjang', cap: 'IPv4 32 bit (sekitar 4,3 miliar alamat); IPv6 128 bit, jauh lebih banyak.',
    art: <svg viewBox="0 0 120 44" className="h-full w-full" aria-hidden="true"><Tx x={8} y={12} a="start" w={700}>IPv4 · 32 bit</Tx><rect x="8" y="15" width="26" height="7" rx="2" fill={BLUE} /><Tx x={8} y={32} a="start" w={700}>IPv6 · 128 bit</Tx><rect x="8" y="35" width="104" height="7" rx="2" fill={GREEN} /></svg>
  },
  nat: { alt: 'Dua PC dengan IP privat 192.168.1.x terhubung ke router, router memakai satu IP publik ke internet', cap: 'IP privat dipakai di dalam LAN; router menukarnya dengan satu IP publik saat keluar ke internet.', art: box('natlan') },
  mask: {
    alt: 'Subnet mask /24: 24 bit pertama bernilai 1 untuk network, 8 bit terakhir 0 untuk host', cap: '/24 = 24 bit pertama network (255.255.255), 8 bit sisanya host (.0).', sim: 'subnet',
    art: <svg viewBox="0 0 120 44" className="h-full w-full" aria-hidden="true"><Bits net={24} y={14} /><Tx x={44} y={36} c={BLUE}>24 bit network</Tx><Tx x={100} y={36} c="#4A5568">8 bit host</Tx></svg>
  },
  busring: { alt: 'Topologi bus: switch berderet dalam satu jalur. Topologi ring: empat switch membentuk lingkaran', cap: 'Bus memakai satu jalur utama; ring membentuk lingkaran tertutup.', art: pair('bus', 'ring', 'Bus', 'Ring') },
  startree: { alt: 'Topologi star: semua PC ke satu switch pusat. Topologi tree: switch pusat bercabang ke switch lain', cap: 'Star punya satu pusat; tree adalah beberapa star yang bertingkat.', art: pair('star', 'tree', 'Star', 'Tree') },
  meshhybrid: { alt: 'Topologi mesh: setiap switch tersambung ke semua switch lain. Topologi hybrid: gabungan star dan ring', cap: 'Mesh paling tahan putus karena jalurnya banyak; hybrid menggabungkan beberapa topologi.', art: pair('mesh', 'hybrid', 'Mesh', 'Hybrid') },
  nirkabel: { alt: 'Access point memancarkan sinyal ke laptop dan PC tanpa kabel', cap: 'Topologi nirkabel: perangkat terhubung ke access point lewat sinyal radio.', art: box('nirkabel') },
  osi: {
    alt: 'Tujuh lapisan OSI dari Application di atas sampai Physical di bawah', cap: 'Data turun dari Application ke Physical saat dikirim, dan naik lagi saat diterima.', sim: 'osi',
    art: <svg viewBox="0 0 120 64" className="h-full w-full" aria-hidden="true">{['7 Application', '6 Presentation', '5 Session', '4 Transport', '3 Network', '2 Data Link', '1 Physical'].map((l, i) => <g key={l}><rect x="22" y={2 + i * 8.6} width="76" height="7.6" rx="2" fill={i < 3 ? '#C7D4FB' : i === 3 ? '#93A9F5' : i === 4 ? '#6B8AF0' : BLUE} /><Tx x={60} y={7.6 + i * 8.6} s={4.8} c={i < 4 ? INK : '#fff'}>{l}</Tx></g>)}<path d="M108 6v52" stroke={ORANGE} strokeWidth="1.6" markerEnd="" /><path d="M105 54l3 4 3-4" fill="none" stroke={ORANGE} strokeWidth="1.6" /></svg>
  },
  osivstcp: { alt: 'Tujuh lapisan OSI dipetakan ke empat lapisan TCP/IP', cap: 'Application, Presentation, dan Session OSI dilebur jadi satu Application di TCP/IP.', sim: 'osi', art: <SimThumb slug="osi" /> },
  kabelmedia: {
    alt: 'Tiga media kabel: twisted pair berisi empat pasang kabel, coaxial berinti tembaga, fiber optik berinti kaca', cap: 'Twisted pair untuk LAN, coaxial untuk TV kabel, fiber optik untuk jarak jauh dan cepat.',
    art: <svg viewBox="0 0 120 44" className="h-full w-full" aria-hidden="true"><circle cx="22" cy="18" r="12" fill="#fff" stroke={INK} strokeWidth="1.5" />{W568B.filter((_, i) => i % 2 === 0).map((c, i) => <circle key={i} cx={18 + (i % 2) * 8} cy={14 + Math.floor(i / 2) * 8} r="3" fill={c} />)}<circle cx="60" cy="18" r="12" fill="#fff" stroke={INK} strokeWidth="1.5" /><circle cx="60" cy="18" r="8" fill="#E2E8F0" /><circle cx="60" cy="18" r="3" fill="#B45309" /><circle cx="98" cy="18" r="12" fill="#fff" stroke={INK} strokeWidth="1.5" /><circle cx="98" cy="18" r="6" fill="#FEF3C7" /><circle cx="98" cy="18" r="2.4" fill="#FACC15" /><Tx x={22} y={40}>Twisted pair</Tx><Tx x={60} y={40}>Coaxial</Tx><Tx x={98} y={40}>Fiber optik</Tx></svg>
  },
  rj45: {
    alt: 'Urutan warna konektor RJ45 standar T568B: putih oranye, oranye, putih hijau, biru, putih biru, hijau, putih coklat, coklat', cap: 'Straight: kedua ujung T568B. Cross-over: satu ujung T568A, satu ujung T568B.', sim: 'kabel',
    art: <svg viewBox="0 0 120 44" className="h-full w-full" aria-hidden="true">{[W568B, W568A].map((w, k) => <g key={k}><Tx x={k ? 86 : 34} y={8} w={700}>{k ? 'T568A' : 'T568B'}</Tx><rect x={(k ? 62 : 10)} y="12" width="48" height="24" rx="3" fill="#fff" stroke={INK} strokeWidth="1.2" />{w.map((c, i) => <rect key={i} x={(k ? 65 : 13) + i * 5.4} y="15" width="4" height="18" rx="1" fill={i % 2 === 0 ? '#fff' : c} stroke={c} strokeWidth="1.2" />)}</g>)}</svg>
  },
  sinyal: {
    alt: 'Sinyal analog berbentuk gelombang halus, sinyal digital berbentuk kotak naik turun', cap: 'Analog berubah halus terus-menerus; digital hanya dua nilai, 0 dan 1.',
    art: <svg viewBox="0 0 120 44" className="h-full w-full" aria-hidden="true"><path d="M6 16 Q14 2 22 16 T38 16 T54 16" fill="none" stroke={BLUE} strokeWidth="2" /><path d="M66 22V8h10v14h10V8h10v14h8V8h8" fill="none" stroke={GREEN} strokeWidth="2" /><Tx x={30} y={38}>Analog</Tx><Tx x={90} y={38}>Digital</Tx></svg>
  },
  cidr: {
    alt: 'Network /24 dibagi menjadi empat subnet /26 dengan 62 host masing-masing', cap: 'Meminjam 2 bit host: /24 menjadi 4 subnet /26, tiap subnet 64 alamat (62 host).', sim: 'subnet',
    art: <svg viewBox="0 0 120 44" className="h-full w-full" aria-hidden="true"><rect x="8" y="4" width="104" height="11" rx="2.5" fill="#DBE4FF" /><Tx x={60} y={11.8}>/24 · 256 alamat</Tx><path d="M60 16v4" stroke={INK} strokeWidth="1.2" />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={8 + i * 26.5} y="22" width="24.5" height="11" rx="2.5" fill={BLUE} /><Tx x={20.25 + i * 26.5} y={29.6} c="#fff" s={4.8}>/26</Tx></g>)}<Tx x={60} y={42} c="#4A5568" s={5}>.0 · .64 · .128 · .192</Tx></svg>
  },
  kelasc: {
    alt: 'Perbandingan /24 dengan 254 host, /25 dua subnet 126 host, /26 empat subnet 62 host', cap: 'Setiap tambahan 1 bit prefix membagi jaringan jadi dua kali lebih banyak subnet.', sim: 'subnet',
    art: <svg viewBox="0 0 120 50" className="h-full w-full" aria-hidden="true">{[[1, '/24', '254 host'], [2, '/25', '126 host'], [4, '/26', '62 host']].map(([k, p, h], r) => <g key={String(p)}><Tx x={6} y={9 + r * 15} a="start" w={700}>{p}</Tx>{Array.from({ length: Number(k) }, (_, i) => <rect key={i} x={22 + i * (72 / Number(k))} y={3 + r * 15} width={72 / Number(k) - 1.5} height="9" rx="2" fill={r === 0 ? '#DBE4FF' : r === 1 ? '#93A9F5' : BLUE} />)}<Tx x={98} y={9 + r * 15} a="start" s={4.6} c="#4A5568">{h}</Tx></g>)}</svg>
  },
  routing: { alt: 'LAN A dan LAN B terhubung lewat beberapa router; paket memilih jalur terbaik', cap: 'Router membaca alamat tujuan dan meneruskan paket lewat jalur terbaik ke jaringan lain.', art: box('routing') },
  swvsr: { alt: 'Switch menghubungkan PC dalam satu LAN, router menghubungkan LAN ke jaringan lain', cap: 'Switch bekerja di dalam satu jaringan (MAC); router antar jaringan (IP).', sim: 'perangkat', art: box('swvsr') },
  vpn: { alt: 'Laptop di rumah terhubung ke server kantor lewat terowongan terenkripsi melintasi internet', cap: 'VPN membuat terowongan terenkripsi di atas internet, seolah kamu ada di jaringan kantor.', art: box('vpn') },
  fcaps: {
    alt: 'Lima area FCAPS: Fault, Configuration, Accounting, Performance, Security', cap: 'FCAPS: lima area yang diurus admin jaringan.',
    art: <svg viewBox="0 0 140 40" className="h-full w-full" aria-hidden="true">{[['F', 'Fault'], ['C', 'Configuration'], ['A', 'Accounting'], ['P', 'Performance'], ['S', 'Security']].map(([k, l], i) => <g key={k}><rect x={8 + i * 26} y="4" width="20" height="20" rx="4" fill={[RED, BLUE, '#B45309', GREEN, '#7E22CE'][i]} /><Tx x={18 + i * 26} y={18} s={11} w={700} c="#fff">{k}</Tx><Tx x={18 + i * 26} y={32} s={3.8}>{l}</Tx></g>)}</svg>
  },
  snmp: { alt: 'Satu server manager memantau beberapa agent: router, switch, dan server', cap: 'SNMP: manager bertanya, agent di tiap perangkat menjawab status dan angka kinerjanya.', art: box('snmp') },
  enkripsi: {
    alt: 'Plaintext HALO diubah dengan kunci menjadi ciphertext acak, lalu dibuka lagi dengan kunci', cap: 'Enkripsi mengubah teks asli menjadi acak; hanya pemegang kunci yang bisa membukanya.',
    art: <svg viewBox="0 0 120 40" className="h-full w-full" aria-hidden="true"><rect x="4" y="10" width="28" height="14" rx="3" fill="#fff" stroke={INK} strokeWidth="1.2" /><Tx x={18} y={19.5} s={6.5} w={700}>HALO</Tx><path d="M34 17h14l-3-3M48 17l-3 3" fill="none" stroke={INK} strokeWidth="1.2" /><circle cx="56" cy="13" r="4" fill="none" stroke="#B45309" strokeWidth="1.6" /><path d="M56 17v8M56 21h3" stroke="#B45309" strokeWidth="1.6" /><path d="M64 17h14l-3-3M78 17l-3 3" fill="none" stroke={INK} strokeWidth="1.2" /><rect x="84" y="10" width="32" height="14" rx="3" fill={SOFT} stroke={BLUE} strokeWidth="1.2" /><Tx x={100} y={19.5} s={6.5} w={700} c={BLUE}>x7#Q</Tx><Tx x={18} y={34} s={4.8}>Plaintext</Tx><Tx x={56} y={34} s={4.8}>Kunci</Tx><Tx x={100} y={34} s={4.8}>Ciphertext</Tx></svg>
  },
  // Level 1-3 susunan baru.
  jaringan: { alt: 'Laptop, PC, server, dan router terhubung ke satu switch untuk berbagi data dan internet', cap: 'Jaringan: dua perangkat atau lebih yang terhubung untuk bertukar data dan berbagi sumber daya.', art: box('jaringan') },
  komponen: {
    alt: 'Tiga jenis komponen jaringan: perangkat akhir seperti laptop dan PC, perangkat perantara seperti switch, router, dan access point, serta media seperti kabel UTP, serat optik, dan gelombang radio', cap: 'Perangkat akhir membuat atau memakai data, perangkat perantara meneruskannya, media menjadi jalurnya.',
    art: <svg viewBox="0 0 132 52" className="h-full w-full" aria-hidden="true">{[['Perangkat', 'akhir', 22], ['Perangkat', 'perantara', 66], ['Media', '', 110]].map(([a, b, x]) => <g key={String(b) + x}><rect x={Number(x) - 20} y="2" width="40" height="48" rx="4" fill="#F8FAFC" stroke={GREY} strokeWidth=".8" /><Tx x={Number(x)} y={b ? 8.5 : 11} s={4.4} w={700}>{a}</Tx>{b && <Tx x={Number(x)} y={13.5} s={4.4} w={700}>{b}</Tx>}</g>)}<Sm t="l" x={13} y={25} /><Sm t="p" x={31} y={25} /><Sm t="v" x={22} y={37.5} /><Tx x={22} y={48} s={3.8} c="#4A5568">HP, laptop, server</Tx><Sm t="s" x={55} y={24} /><Sm t="r" x={77} y={24} /><Sm t="a" x={66} y={36} /><Tx x={66} y={47} s={3.8} c="#4A5568">switch, router, AP</Tx><path d="M95 21h30" stroke={ORANGE} strokeWidth="2.2" /><path d="M95 28h30" stroke="#EAB308" strokeWidth="2.2" /><path d="M95 36q3.75-4 7.5 0t7.5 0 7.5 0 7.5 0" fill="none" stroke={BLUE} strokeWidth="1.6" /><Tx x={110} y={48} s={3.8} c="#4A5568">UTP, fiber, radio</Tx></svg>
  },
  cakupan: {
    alt: 'Kotak bertingkat: PAN paling kecil di sekitar tubuh, lalu LAN satu gedung, MAN satu kota, dan WAN antarnegara; internet adalah WAN terbesar', cap: 'Makin luas cakupannya: PAN, LAN, MAN, WAN. Internet adalah WAN terbesar.',
    art: <svg viewBox="0 0 120 58" className="h-full w-full" aria-hidden="true"><rect x="3" y="3" width="114" height="52" rx="5" fill="#EEF2FF" stroke={BLUE} strokeWidth="1" /><rect x="7" y="13" width="78" height="38" rx="4" fill="#DBE4FF" stroke={BLUE} strokeWidth="1" /><rect x="11" y="23" width="50" height="24" rx="3" fill="#C7D4FB" stroke={BLUE} strokeWidth="1" /><rect x="15" y="33" width="20" height="10" rx="2.5" fill={BLUE} /><Tx x={7} y={10} a="start" s={4.6} w={700}>WAN · antarkota, antarnegara</Tx><Tx x={11} y={20} a="start" s={4.6} w={700}>MAN · satu kota</Tx><Tx x={15} y={30} a="start" s={4.6} w={700}>LAN · satu gedung</Tx><Tx x={25} y={39.6} s={4.4} c="#fff" w={700}>PAN</Tx><Tx x={48} y={40} a="start" s={3.8} c="#33415A">±10 m</Tx><Tx x={101} y={30} s={4.2} c={BLUE} w={700}>Internet</Tx><Tx x={101} y={36} s={3.8} c="#33415A">WAN terbesar</Tx></svg>
  },
  intranet: {
    alt: 'Internet terbuka untuk publik. Di dalam organisasi ada intranet untuk karyawan, dan ekstranet yang dibuka terbatas untuk mitra dengan login', cap: 'Internet untuk umum, intranet untuk orang dalam, ekstranet untuk mitra luar yang diberi akun.',
    art: <svg viewBox="0 0 130 56" className="h-full w-full" aria-hidden="true"><Shape t="c" x={17} y={26} c={tone('open')} /><Tx x={17} y={40} s={4.6} w={700}>Internet</Tx><Tx x={17} y={46} s={3.8} c="#4A5568">untuk umum</Tx><rect x="38" y="4" width="88" height="48" rx="4" fill="#F8FAFC" stroke={INK} strokeWidth="1.1" /><Tx x={82} y={11} s={4.6} w={700}>Jaringan organisasi</Tx><rect x="43" y="16" width="46" height="31" rx="3" fill={SOFT} stroke={BLUE} strokeWidth="1.1" /><Tx x={66} y={29} s={5} w={700} c={BLUE}>Intranet</Tx><Tx x={66} y={36} s={3.8} c="#33415A">karyawan saja</Tx><rect x="93" y="16" width="29" height="31" rx="3" fill="#FFEDD5" stroke={ORANGE} strokeWidth="1.1" /><Tx x={107.5} y={29} s={4.6} w={700} c="#C2410C">Ekstranet</Tx><Tx x={107.5} y={36} s={3.6} c="#33415A">mitra + login</Tx><path d="M31 26h6" stroke={INK} strokeWidth="1" strokeDasharray="1.5 1.2" /></svg>
  },
  terkini: {
    alt: 'Enam teknologi jaringan terkini: cloud computing, IoT, SDN, edge computing, kabel bawah laut, serta Wi-Fi 6 dan 7 dan 5G', cap: 'Teknologi yang membentuk jaringan hari ini, dari server di cloud sampai kabel di dasar laut.',
    art: <svg viewBox="0 0 132 60" className="h-full w-full" aria-hidden="true">{([['Cloud', 'server di tempat jauh'], ['IoT', 'benda ikut terhubung'], ['SDN', 'diatur lewat software'], ['Edge', 'diproses dekat kamu'], ['Kabel laut', 'jalur antarbenua'], ['Wi-Fi 7, 5G', 'lebih cepat']] as [string, string][]).map(([l, h], i) => { const x = 3 + (i % 3) * 43, y = 3 + Math.floor(i / 3) * 29; return <g key={l}><rect x={x} y={y} width="40" height="26" rx="4" fill={i % 2 ? SOFT : '#fff'} stroke={BLUE} strokeWidth=".9" /><circle cx={x + 7} cy={y + 8} r="3.2" fill={BLUE} /><Tx x={x + 13} y={y + 9.8} a="start" s={4.6} w={700}>{l}</Tx><Tx x={x + 20} y={y + 20} s={3.4} c="#33415A">{h}</Tx></g> })}</svg>
  },
  fisiklogis: {
    alt: 'Kiri, topologi fisik: empat PC tersambung kabel ke satu hub, berbentuk star. Kanan, topologi logis: hub mengirim data ke semua PC seperti satu kabel bersama, berbentuk bus', cap: 'Kabelnya star ke hub, tetapi hub mengirim data ke semua port, sehingga secara logis bekerja seperti bus.',
    art: <svg viewBox="0 0 220 74" className="h-full w-full" aria-hidden="true"><svg x="0" y="0" width="105" height="63" viewBox="0 0 100 60"><TopoInner topo={T.hubstar} /></svg><svg x="115" y="0" width="105" height="63" viewBox="0 0 100 60"><path d="M8 40H92" stroke={INK} strokeWidth="1.8" />{[20, 50, 80].map((x) => <g key={x}><path d={`M${x} 22V40`} stroke={INK} strokeWidth="1.8" /><Shape t="p" x={x} y={18} c={tone('open')} /></g>)}<path d="M14 46H86l-3-2.4M86 46l-3 2.4" fill="none" stroke={ORANGE} strokeWidth="1.6" /><Tx x={50} y={55} s={5} c="#C2410C">data ke semua PC</Tx></svg><Tx x={52} y={71} s={7}>Fisik: star ke hub</Tx><Tx x={167} y={71} s={7}>Logis: seperti bus</Tx></svg>
  },
  topologi5: {
    alt: 'Lima topologi dasar: bus dengan satu jalur, ring melingkar, star dengan satu pusat, mesh dengan banyak jalur, dan tree yang bertingkat', cap: 'Bus dan ring hemat kabel, star paling umum di LAN, mesh paling tahan putus, tree untuk gedung bertingkat.',
    art: <svg viewBox="0 0 220 150" className="h-full w-full" aria-hidden="true">{([['bus', 'Bus', 2, 0], ['ring', 'Ring', 76, 0], ['star', 'Star', 150, 0], ['mesh', 'Mesh', 39, 76], ['tree', 'Tree / hybrid', 113, 76]] as [string, string, number, number][]).map(([k, l, x, y]) => <g key={k}><svg x={x} y={y} width="68" height="62" viewBox="-4 -2 108 64"><TopoInner topo={T[k]} /></svg><Tx x={x + 34} y={y + 70} s={8}>{l}</Tx></g>)}</svg>
  },
  fiber: {
    alt: 'Dua kabel serat optik. Single-mode punya inti sangat kecil sehingga cahaya laser berjalan lurus sampai puluhan kilometer. Multimode punya inti lebih besar sehingga cahaya memantul dan dipakai untuk jarak dekat', cap: 'Single-mode: inti kecil, cahaya lurus, jarak jauh. Multimode: inti besar, cahaya memantul, jarak dekat.',
    art: <svg viewBox="0 0 130 54" className="h-full w-full" aria-hidden="true"><Tx x={4} y={8} a="start" s={4.8} w={700}>Single-mode</Tx><Tx x={126} y={8} a="end" s={4} c="#4A5568">puluhan km, antarkota</Tx><rect x="4" y="11" width="122" height="12" rx="6" fill="#FEF9C3" stroke="#CA8A04" strokeWidth=".9" /><rect x="4" y="16" width="122" height="2" fill="#FDE68A" /><path d="M6 17H124" stroke={ORANGE} strokeWidth="1" /><Tx x={4} y={33} a="start" s={4.8} w={700}>Multimode</Tx><Tx x={126} y={33} a="end" s={4} c="#4A5568">ratusan meter, dalam gedung</Tx><rect x="4" y="36" width="122" height="14" rx="7" fill="#FEF9C3" stroke="#CA8A04" strokeWidth=".9" /><rect x="4" y="38.5" width="122" height="9" fill="#FDE68A" /><path d="M6 43L16 39L28 47L40 39L52 47L64 39L76 47L88 39L100 47L112 39L124 43" fill="none" stroke={ORANGE} strokeWidth="1" /><path d="M6 43L22 47L38 39L54 47L70 39L86 47L102 39L118 47L124 45" fill="none" stroke={ORANGE} strokeWidth=".7" strokeOpacity=".6" /></svg>
  },
  pilihmedia: {
    alt: 'Perbandingan media. UTP: jangkauan rendah, kecepatan sedang, sangat hemat, tahan gangguan sedang. Serat optik: jangkauan tinggi, kecepatan tinggi, paling mahal, paling tahan gangguan. Wi-Fi: jangkauan rendah, kecepatan sedang, hemat, paling mudah terganggu', cap: 'Tidak ada media terbaik untuk semua keadaan: pilih sesuai jarak, kecepatan, biaya, dan gangguan di lokasi.',
    art: <svg viewBox="0 0 132 50" className="h-full w-full" aria-hidden="true">{[['Jarak', 'jauh'], ['Kecepatan', ''], ['Hemat', 'biaya'], ['Tahan', 'gangguan']].map(([a, b], j) => <g key={a}><Tx x={52 + j * 21} y={b ? 5 : 8} s={3.6} w={700}>{a}</Tx>{b && <Tx x={52 + j * 21} y={9.5} s={3.6} w={700}>{b}</Tx>}</g>)}{([['UTP', [1, 2, 3, 2]], ['Serat optik', [3, 3, 1, 3]], ['Wi-Fi', [1, 2, 2, 1]]] as [string, number[]][]).map(([m, v], i) => <g key={m}><rect x="2" y={13 + i * 12} width="128" height="10" rx="2" fill={i % 2 ? '#fff' : '#F8FAFC'} /><Tx x={5} y={19.6 + i * 12} a="start" s={4.6} w={700}>{m}</Tx>{v.map((k, j) => [0, 1, 2].map((d) => <circle key={`${j}-${d}`} cx={47 + j * 21 + d * 5} cy={18 + i * 12} r="1.8" fill={d < k ? BLUE : '#DBE4FF'} />))}</g>)}</svg>
  },
  berlapis: {
    alt: 'Dua tumpukan empat lapisan, pengirim dan penerima. Data turun lapisan di pengirim dan naik di penerima; lapisan yang sama di kedua sisi memakai protokol yang sama', cap: 'Data turun lapis demi lapis di pengirim, lalu naik di penerima. Lapisan yang sama di kedua sisi berbicara dengan protokol yang sama.',
    art: <svg viewBox="0 0 130 60" className="h-full w-full" aria-hidden="true"><Tx x={33} y={6} s={4.6} w={700}>Pengirim</Tx><Tx x={97} y={6} s={4.6} w={700}>Penerima</Tx>{['Application', 'Transport', 'Internet', 'Network Access'].map((l, i) => <g key={l}>{[14, 78].map((x) => <g key={x}><rect x={x} y={9 + i * 11} width="38" height="9" rx="2" fill={['#C7D4FB', '#93A9F5', '#6B8AF0', BLUE][i]} /><Tx x={x + 19} y={14.8 + i * 11} s={4} c={i < 2 ? INK : '#fff'}>{l}</Tx></g>)}<path d={`M53 ${13.5 + i * 11}H77`} stroke={GREEN} strokeWidth=".9" strokeDasharray="1.6 1.2" /></g>)}<Tx x={65} y={11} s={3.4} c={GREEN}>protokol sama</Tx><path d="M8 10V50l-2-2.6M8 50l2-2.6" fill="none" stroke={ORANGE} strokeWidth="1.2" /><path d="M122 50V10l-2 2.6M122 10l2 2.6" fill="none" stroke={ORANGE} strokeWidth="1.2" /><path d="M33 54H97" stroke={INK} strokeWidth="1.4" /><Tx x={65} y={59} s={3.6} c="#4A5568">media (kabel atau radio)</Tx></svg>
  },
  enkapsulasi: {
    alt: 'Enkapsulasi: data diberi header TCP menjadi segment, diberi header IP menjadi packet, diberi header MAC dan trailer FCS menjadi frame, lalu dikirim sebagai bit', cap: 'Setiap lapisan menempelkan header miliknya. Penerima membukanya lagi satu per satu (dekapsulasi).',
    art: <svg viewBox="0 0 130 62" className="h-full w-full" aria-hidden="true">{([['Data', []], ['Segment', ['TCP']], ['Packet', ['IP', 'TCP']], ['Frame', ['MAC', 'IP', 'TCP']]] as [string, string[]][]).map(([l, hs], i) => <g key={l}><Tx x={2} y={9.6 + i * 11} a="start" s={4.6} w={700}>{l}</Tx>{hs.map((h, k) => { const x = 70 - (hs.length - k) * 12; return <g key={h}><rect x={x} y={4 + i * 11} width="12" height="8" fill={h === 'TCP' ? '#DCFCE7' : h === 'IP' ? SOFT : '#FFEDD5'} stroke={h === 'TCP' ? GREEN : h === 'IP' ? BLUE : ORANGE} strokeWidth=".8" /><Tx x={x + 6} y={9.6 + i * 11} s={3.8}>{h}</Tx></g> })}<rect x="70" y={4 + i * 11} width="30" height="8" fill="#fff" stroke={INK} strokeWidth=".8" /><Tx x={85} y={9.6 + i * 11} s={3.8}>Data</Tx>{i === 3 && <><rect x="100" y={37} width="11" height="8" fill="#FFEDD5" stroke={ORANGE} strokeWidth=".8" /><Tx x={105.5} y={42.6} s={3.6}>FCS</Tx></>}</g>)}<Tx x={2} y={53.6} a="start" s={4.6} w={700}>Bit</Tx><Tx x={34} y={53.6} a="start" s={4.6} c={BLUE} w={700}>0110 1010 0011 1101 0010 …</Tx><path d="M124 6V54l-2-2.6M124 54l2-2.6" fill="none" stroke={ORANGE} strokeWidth="1.2" /><Tx x={118} y={60} s={3.4} c="#C2410C">pengirim</Tx></svg>
  },
  protokol: {
    alt: 'Empat lapisan TCP/IP dengan protokolnya. Application: HTTP, HTTPS, DNS, DHCP. Transport: TCP, UDP. Internet: IP, ICMP. Network Access: Ethernet, Wi-Fi', cap: 'Setiap protokol punya lapisan sendiri. Mengenali lapisannya membantu memahami fungsinya.',
    art: <svg viewBox="0 0 130 54" className="h-full w-full" aria-hidden="true">{([['Application', ['HTTP/S', 'DNS', 'DHCP']], ['Transport', ['TCP', 'UDP']], ['Internet', ['IP', 'ICMP']], ['Network Access', ['Ethernet', 'Wi-Fi']]] as [string, string[]][]).map(([l, ps], i) => <g key={l}><rect x="3" y={3 + i * 12.5} width="124" height="11" rx="2.5" fill={['#C7D4FB', '#93A9F5', '#6B8AF0', BLUE][i]} /><Tx x={7} y={10 + i * 12.5} a="start" s={4.6} w={700} c={i < 2 ? INK : '#fff'}>{l}</Tx>{ps.map((p, k) => <g key={p}><rect x={50 + k * 25} y={5 + i * 12.5} width="22" height="7" rx="3.5" fill="#fff" /><Tx x={61 + k * 25} y={9.9 + i * 12.5} s={4}>{p}</Tx></g>)}</g>)}</svg>
  },
  // Level 5-8 susunan baru.
  oktet: {
    alt: 'Alamat 192.168.1.10 terdiri dari empat oktet. Setiap oktet 8 bit: 192 = 11000000, 168 = 10101000, 1 = 00000001, 10 = 00001010', cap: 'IPv4 = 4 oktet × 8 bit = 32 bit. Setiap oktet bernilai 0 sampai 255.', sim: 'ip-biner',
    art: <svg viewBox="0 0 120 46" className="h-full w-full" aria-hidden="true">{([['192', '11000000'], ['168', '10101000'], ['1', '00000001'], ['10', '00001010']] as [string, string][]).map(([v, b], i) => { const x = 3 + i * 29.5; return <g key={i}><rect x={x} y="4" width="26" height="12" rx="2.5" fill={SOFT} stroke={BLUE} strokeWidth="1" /><Tx x={x + 13} y={12.4} s={6.5} w={700}>{v}</Tx>{i < 3 && <Tx x={x + 27.8} y={13} s={6} w={700}>.</Tx>}{b.split('').map((d, j) => <rect key={j} x={x + j * 3.25} y="20" width="2.8" height="7" rx=".6" fill={d === '1' ? GREEN : '#fff'} stroke={d === '1' ? GREEN : GREY} strokeWidth=".5" />)}<Tx x={x + 13} y={33} s={3.6} c="#4A5568">8 bit</Tx></g> })}<Tx x={60} y={43} s={4.6} w={700}>4 oktet × 8 bit = 32 bit</Tx></svg>
  },
  alamatkhusus: {
    alt: 'Jaringan 192.168.1.0/24: alamat pertama .0 adalah network, .1 sampai .254 untuk perangkat, alamat terakhir .255 adalah broadcast. 127.0.0.1 adalah loopback', cap: 'Alamat pertama (network) dan terakhir (broadcast) tidak dipasang ke perangkat. 127.0.0.1 selalu menunjuk ke perangkat sendiri.',
    art: <svg viewBox="0 0 120 46" className="h-full w-full" aria-hidden="true"><Tx x={60} y={6} s={4.6} w={700}>192.168.1.0/24</Tx><rect x="4" y="10" width="12" height="12" rx="2" fill="#FFEDD5" stroke={ORANGE} strokeWidth="1" /><rect x="16" y="10" width="88" height="12" fill={SOFT} stroke={BLUE} strokeWidth="1" /><rect x="104" y="10" width="12" height="12" rx="2" fill="#FFEDD5" stroke={ORANGE} strokeWidth="1" /><Tx x={10} y={17.6} s={4.2} w={700}>.0</Tx><Tx x={60} y={17.6} s={4.4} c={BLUE} w={700}>.1 sampai .254 (254 host)</Tx><Tx x={110} y={17.6} s={4.2} w={700}>.255</Tx><Tx x={10} y={28} s={3.6} c="#C2410C">network</Tx><Tx x={110} y={28} s={3.6} c="#C2410C">broadcast</Tx><rect x="24" y="33" width="72" height="10" rx="5" fill="#F1F5F9" /><Tx x={60} y={39.6} s={4.2}>127.0.0.1 = loopback (perangkat sendiri)</Tx></svg>
  },
  dhcp: {
    alt: 'Proses DHCP antara laptop dan server: Discover dikirim broadcast, server menjawab Offer, laptop mengirim Request, server membalas Acknowledge', cap: 'DORA: Discover, Offer, Request, Acknowledge. Setelah itu laptop memakai IP pinjaman dari server.',
    art: <Seq l={['l', 'Laptop']} r={['r', 'Server DHCP']} rows={[['>', '1. Discover (broadcast): ada server DHCP?', ORANGE, true], ['<', '2. Offer: pakai 192.168.1.23', BLUE], ['>', '3. Request: saya ambil .23', BLUE], ['<', '4. Acknowledge: oke, berlaku 24 jam', GREEN]]} />
  },
  subnetkantor: { alt: 'Router di atas memisahkan dua subnet: switch kiri dengan dua PC dan switch kanan dengan dua PC', cap: 'Setiap bagian punya subnet sendiri. Lalu lintas antarsubnet lewat router, yang bisa diberi aturan keamanan.', art: box('kantor') },
  rentang: {
    alt: 'Subnet 192.168.1.128/26: network .128, host .129 sampai .190, broadcast .191. Di kiri subnet .64/26, di kanan subnet .192/26', cap: 'Network di awal blok, broadcast tepat sebelum subnet berikutnya, host di antaranya.',
    art: <svg viewBox="0 0 130 40" className="h-full w-full" aria-hidden="true"><rect x="2" y="12" width="22" height="12" fill="#F1F5F9" /><Tx x={13} y={19.6} s={3.8} c="#94A3B8">.64/26</Tx><rect x="106" y="12" width="22" height="12" fill="#F1F5F9" /><Tx x={117} y={19.6} s={3.8} c="#94A3B8">.192/26</Tx><rect x="24" y="12" width="12" height="12" fill="#FFEDD5" stroke={ORANGE} strokeWidth="1" /><rect x="36" y="12" width="58" height="12" fill={SOFT} stroke={BLUE} strokeWidth="1" /><rect x="94" y="12" width="12" height="12" fill="#FFEDD5" stroke={ORANGE} strokeWidth="1" /><Tx x={30} y={19.6} s={3.8} w={700}>.128</Tx><Tx x={65} y={19.6} s={4.2} c={BLUE} w={700}>.129 – .190</Tx><Tx x={100} y={19.6} s={3.8} w={700}>.191</Tx><Tx x={65} y={7} s={4.6} w={700}>192.168.1.128/26 (blok 64)</Tx><Tx x={30} y={31} s={3.6} c="#C2410C">network</Tx><Tx x={65} y={31} s={3.6} c={BLUE}>62 host</Tx><Tx x={100} y={31} s={3.6} c="#C2410C">broadcast</Tx></svg>
  },
  vlsm: {
    alt: 'Satu blok 192.168.1.0/24 dibagi VLSM: A /25 alamat .0 sampai .127, B /26 .128 sampai .191, C /27 .192 sampai .223, sambungan router /30 .224 sampai .227, sisanya masih bebas', cap: 'VLSM: subnet terbesar dibagikan dulu, lalu yang lebih kecil mengisi sisa blok tanpa tumpang tindih.',
    art: <svg viewBox="0 0 130 46" className="h-full w-full" aria-hidden="true"><Tx x={65} y={6} s={4.6} w={700}>192.168.1.0/24</Tx>{([[0, 128, 'A /25', '100 host', BLUE], [128, 64, 'B /26', '50 host', '#6B8AF0'], [192, 32, 'C /27', '20 host', '#93A9F5'], [224, 4, '', '', ORANGE], [228, 28, 'sisa', '', '#E2E8F0']] as [number, number, string, string, string][]).map(([a, n, l, h, c]) => { const x = 4 + a * 0.4766, w = n * 0.4766; return <g key={a}><rect x={x} y="10" width={w} height="12" fill={c} stroke="#fff" strokeWidth=".6" />{l && <Tx x={x + w / 2} y={17.6} s={4} c={c === '#E2E8F0' || c === '#93A9F5' ? INK : '#fff'} w={700}>{l}</Tx>}{h && <Tx x={x + w / 2} y={29} s={3.6} c="#33415A">{h}</Tx>}{a !== 228 && <Tx x={x + 0.5} y={36} a="start" s={3.2} c="#4A5568">{'.' + a}</Tx>}</g> })}<path d="M112.8 23v18" stroke={ORANGE} strokeWidth=".8" /><Tx x={110} y={44} a="end" s={3.6} c="#C2410C">/30 sambungan router</Tx></svg>
  },
  ipv6singkat: {
    alt: 'Penyingkatan IPv6: 2001:0db8:0000:0000:0000:0000:0000:0001, nol di depan dihapus menjadi 2001:db8:0:0:0:0:0:1, lalu deretan nol diganti :: menjadi 2001:db8::1', cap: 'Dua aturan: hapus nol di depan tiap kelompok, lalu ganti satu deretan kelompok nol dengan :: (hanya sekali).',
    art: <svg viewBox="0 0 130 50" className="h-full w-full" aria-hidden="true"><Tx x={4} y={7} a="start" s={3.8} c="#4A5568">Lengkap: 8 kelompok × 4 digit heksadesimal</Tx><Tx x={4} y={14} a="start" s={4.6} w={700}>2001:0db8:0000:0000:0000:0000:0000:0001</Tx><Tx x={4} y={24} a="start" s={3.8} c="#4A5568">Aturan 1: hapus nol di depan</Tx><Tx x={4} y={31} a="start" s={4.6} w={700}>2001:db8:0:0:0:0:0:1</Tx><Tx x={4} y={41} a="start" s={3.8} c="#4A5568">Aturan 2: deretan nol menjadi :: (sekali saja)</Tx><Tx x={4} y={48.5} a="start" s={5.6} w={700} c={BLUE}>2001:db8::1</Tx></svg>
  },
  ipv6jenis: {
    alt: 'Empat jenis alamat IPv6: global unicast 2000::/3 untuk internet, link-local fe80::/10 untuk jaringan lokal, loopback ::1 untuk perangkat sendiri, multicast ff00::/8 untuk grup', cap: 'IPv6 tidak punya broadcast; pengiriman ke banyak perangkat memakai multicast.',
    art: <svg viewBox="0 0 130 54" className="h-full w-full" aria-hidden="true">{([['Global unicast', '2000::/3', 'bisa dijangkau dari internet', BLUE], ['Link-local', 'fe80::/10', 'otomatis, satu jaringan lokal', GREEN], ['Loopback', '::1', 'perangkat sendiri', '#B45309'], ['Multicast', 'ff00::/8', 'ke grup, pengganti broadcast', '#7E22CE']] as [string, string, string, string][]).map(([n, p, h, c], i) => <g key={n}><rect x="2" y={2 + i * 13} width="126" height="11" rx="2.5" fill={i % 2 ? '#fff' : '#F8FAFC'} stroke={GREY} strokeWidth=".5" /><rect x="2" y={2 + i * 13} width="3" height="11" rx="1" fill={c} /><Tx x={8} y={9.2 + i * 13} a="start" s={4.4} w={700}>{n}</Tx><Tx x={58} y={9.2 + i * 13} s={4.4} w={700} c={c}>{p}</Tx><Tx x={126} y={9.2 + i * 13} a="end" s={3.6} c="#33415A">{h}</Tx></g>)}</svg>
  },
  slaac: {
    alt: 'SLAAC: router mengirim Router Advertisement berisi prefiks 2001:db8:1::/64. Laptop memakai prefiks itu sebagai 64 bit pertama, lalu membuat 64 bit sisanya sendiri', cap: 'Router memberi prefiks /64; perangkat membuat interface ID-nya sendiri. Tidak perlu server DHCP.',
    art: <svg viewBox="0 0 130 50" className="h-full w-full" aria-hidden="true"><Sm t="r" x={14} y={10} /><Tx x={14} y={21} s={4} w={700}>Router</Tx><Sm t="l" x={116} y={10} /><Tx x={116} y={21} s={4} w={700}>Laptop</Tx><path d="M24 10H104l-2.6-2M104 10l-2.6 2" fill="none" stroke={BLUE} strokeWidth="1.2" /><Tx x={64} y={7} s={4}>RA: prefiks 2001:db8:1::/64</Tx><rect x="4" y="28" width="61" height="11" fill={SOFT} stroke={BLUE} strokeWidth="1" /><rect x="65" y="28" width="61" height="11" fill="#DCFCE7" stroke={GREEN} strokeWidth="1" /><Tx x={34.5} y={35.2} s={4.2} w={700}>2001:db8:1:0</Tx><Tx x={95.5} y={35.2} s={4.2} w={700}>a1b:ff:fe2c:1</Tx><Tx x={34.5} y={46} s={3.6} c={BLUE}>64 bit dari router</Tx><Tx x={95.5} y={46} s={3.6} c={GREEN}>64 bit dibuat laptop</Tx></svg>
  },
  arp: {
    alt: 'ARP: PC A mengirim ARP Request secara broadcast menanyakan pemilik 192.168.1.20. PC B menjawab dengan ARP Reply unicast berisi MAC-nya, lalu PC A menyimpannya di tabel ARP', cap: 'Pertanyaan dikirim broadcast, jawaban dikirim unicast, lalu disimpan di tabel ARP.',
    art: <Seq l={['p', 'PC A .10']} r={['p', 'PC B .20']} rows={[['>', 'ARP Request (broadcast): siapa 192.168.1.20?', ORANGE, true], ['<', 'ARP Reply (unicast): .20 = 00:1A:2B:3C:4D:5E', GREEN], ['>', 'Frame dikirim ke MAC PC B', BLUE]]} />
  },
  ndp: {
    alt: 'Neighbor Discovery: host mengirim Router Solicitation, router menjawab Router Advertisement berisi prefiks. Lalu host mengirim Neighbor Solicitation lewat multicast dan tetangga menjawab Neighbor Advertisement berisi MAC', cap: 'RS/RA untuk menemukan router dan prefiks; NS/NA untuk mencari MAC tetangga, pengganti ARP. Semuanya lewat multicast.',
    art: <Seq l={['l', 'Host']} r={['r', 'Router / tetangga']} rows={[['>', 'RS: ada router di sini? (multicast)', ORANGE, true], ['<', 'RA: prefiks 2001:db8:1::/64, gateway', BLUE], ['>', 'NS: siapa pemilik fe80::1? (multicast)', ORANGE, true], ['<', 'NA: fe80::1 = 00:1A:2B:3C:4D:5E', GREEN]]} />
  },
  tabelrouting: {
    alt: 'Contoh tabel routing: C 192.168.1.0/24 tersambung langsung di G0/0; S 192.168.2.0/24 lewat 10.0.0.2; O 172.16.0.0/16 lewat 10.0.0.6; S* 0.0.0.0/0 default route lewat 203.0.113.1', cap: 'C connected, S static, O OSPF, S* default route. Router mencocokkan IP tujuan dengan baris-baris ini.',
    art: <svg viewBox="0 0 130 52" className="h-full w-full" aria-hidden="true"><rect x="2" y="2" width="126" height="9" rx="2" fill={BLUE} /><Tx x={10} y={8} s={4} c="#fff" w={700}>Kode</Tx><Tx x={50} y={8} s={4} c="#fff" w={700}>Jaringan tujuan</Tx><Tx x={102} y={8} s={4} c="#fff" w={700}>Lewat</Tx>{([['C', '192.168.1.0/24', 'G0/0 (langsung)'], ['S', '192.168.2.0/24', '10.0.0.2'], ['O', '172.16.0.0/16', '10.0.0.6'], ['S*', '0.0.0.0/0', '203.0.113.1']] as [string, string, string][]).map(([k, n, v], i) => <g key={k}><rect x="2" y={12 + i * 9.6} width="126" height="8.8" fill={i === 3 ? '#FFEDD5' : i % 2 ? '#fff' : '#F8FAFC'} /><Tx x={10} y={17.8 + i * 9.6} s={4.4} w={700} c={i === 3 ? '#C2410C' : BLUE}>{k}</Tx><Tx x={50} y={17.8 + i * 9.6} s={4.2}>{n}</Tx><Tx x={102} y={17.8 + i * 9.6} s={4}>{v}</Tx></g>)}</svg>
  },
  pilihrute: {
    alt: 'Paket ke 10.1.1.5 cocok dengan rute 10.0.0.0/8 dan 10.1.1.0/24; router memilih /24 karena paling spesifik. Di samping, administrative distance: connected 0, static 1, OSPF 110, RIP 120', cap: 'Pertama longest prefix match; jika prefiks sama, administrative distance terkecil; jika protokolnya sama, metric terkecil.',
    art: <svg viewBox="0 0 130 50" className="h-full w-full" aria-hidden="true"><rect x="2" y="2" width="58" height="10" rx="5" fill="#F1F5F9" /><Tx x={31} y={8.6} s={4.2} w={700}>Tujuan: 10.1.1.5</Tx><rect x="2" y="17" width="58" height="11" rx="2.5" fill="#fff" stroke={GREY} strokeWidth=".8" /><Tx x={31} y={24.2} s={4.4} c="#94A3B8">10.0.0.0/8</Tx><rect x="2" y="31" width="58" height="11" rx="2.5" fill="#DCFCE7" stroke={GREEN} strokeWidth="1.1" /><Tx x={31} y={38.2} s={4.4} w={700} c={GREEN}>10.1.1.0/24 dipilih</Tx><Tx x={31} y={48} s={3.6} c="#4A5568">prefiks terpanjang menang</Tx><Tx x={96} y={6} s={4.2} w={700}>Administrative distance</Tx>{([['Connected', 0], ['Static', 1], ['OSPF', 110], ['RIP', 120]] as [string, number][]).map(([n, v], i) => <g key={n}><Tx x={68} y={16 + i * 9} a="start" s={4}>{n}</Tx><rect x="90" y={12 + i * 9} width={2 + v * 0.2} height="5" rx="1" fill={BLUE} /><Tx x={94 + v * 0.2} y={16 + i * 9} a="start" s={3.8} w={700}>{v}</Tx></g>)}<Tx x={96} y={48} s={3.6} c="#4A5568">makin kecil makin dipercaya</Tx></svg>
  },
  ripospf: {
    alt: 'Dua jalur dari LAN A ke LAN B. Jalur atas lewat 2 router dengan kabel 10 Mbps, dipilih RIP karena hop lebih sedikit. Jalur bawah lewat 3 router dengan kabel 1 Gbps, dipilih OSPF karena cost lebih kecil', cap: 'RIP menghitung hop; OSPF menghitung cost dari bandwidth. Jalur yang dipilih bisa berbeda.',
    art: <svg viewBox="0 0 130 60" className="h-full w-full" aria-hidden="true"><path d="M14 31L46 17L84 17L116 31" fill="none" stroke={ORANGE} strokeWidth="1" strokeDasharray="2 1.4" /><path d="M14 31L36 47L65 47L94 47L116 31" fill="none" stroke={GREEN} strokeWidth="2.6" /><Sm t="p" x={8} y={31} /><Sm t="p" x={122} y={31} /><Sm t="r" x={46} y={17} /><Sm t="r" x={84} y={17} /><Sm t="r" x={36} y={47} /><Sm t="r" x={65} y={47} /><Sm t="r" x={94} y={47} /><Tx x={8} y={41} s={3.8} w={700}>LAN A</Tx><Tx x={122} y={41} s={3.8} w={700}>LAN B</Tx><Tx x={65} y={6} s={4} c="#C2410C">10 Mbps · 2 router · RIP memilih ini</Tx><Tx x={65} y={58.5} s={4} c={GREEN} w={700}>1 Gbps · 3 router · OSPF memilih ini</Tx></svg>
  },
  // Level 9-11 susunan baru.
  port: {
    alt: 'Paket menuju 203.0.113.5 port 443 tiba di server yang menjalankan tiga layanan: SSH di port 22, DNS di port 53, dan HTTPS di port 443. Paket diterima layanan HTTPS', cap: 'IP address mengantar ke perangkat, nomor port mengantar ke aplikasi. IP + port disebut socket.',
    art: <svg viewBox="0 0 130 50" className="h-full w-full" aria-hidden="true"><rect x="2" y="18" width="44" height="12" rx="3" fill="#FFEDD5" stroke={ORANGE} strokeWidth="1" /><Tx x={24} y={25.6} s={4.2} w={700}>203.0.113.5 : 443</Tx><Tx x={24} y={37} s={3.6} c="#4A5568">socket tujuan</Tx><path d="M47 24H64" stroke={ORANGE} strokeWidth="1.2" /><rect x="66" y="3" width="60" height="44" rx="4" fill="#F8FAFC" stroke={INK} strokeWidth="1" /><Tx x={96} y={10} s={4.2} w={700}>Server 203.0.113.5</Tx>{([['22', 'SSH', 0], ['53', 'DNS', 0], ['443', 'HTTPS', 1]] as [string, string, number][]).map(([p, n, on], i) => <g key={p}><rect x="70" y={14 + i * 10.5} width="52" height="8.5" rx="2" fill={on ? '#DCFCE7' : '#fff'} stroke={on ? GREEN : GREY} strokeWidth={on ? 1.1 : 0.7} /><Tx x={80} y={19.8 + i * 10.5} s={4.2} w={700} c={on ? GREEN : INK}>{p}</Tx><Tx x={104} y={19.8 + i * 10.5} s={4}>{n}</Tx></g>)}<path d="M64 24L66 35.5" stroke={ORANGE} strokeWidth="1.2" /></svg>
  },
  handshake: {
    alt: 'TCP three-way handshake: klien mengirim SYN, server membalas SYN-ACK, klien mengirim ACK, lalu data dikirim dan setiap bagian dibalas ACK', cap: 'SYN, SYN-ACK, ACK membuka koneksi. Setelah itu setiap data dibalas ACK; yang tidak dibalas dikirim ulang.',
    art: <Seq l={['l', 'Klien']} r={['v', 'Server']} rows={[['>', '1. SYN: mau tersambung', BLUE], ['<', '2. SYN-ACK: siap', BLUE], ['>', '3. ACK: oke, koneksi terbuka', BLUE], ['>', 'Data bagian 1, 2, 3 …', INK], ['<', 'ACK: bagian 1–3 diterima', GREEN]]} />
  },
  tcpudp: {
    alt: 'Perbandingan TCP dan UDP. TCP memakai handshake, menjaga urutan, mengirim ulang yang hilang, untuk web, email, dan unduhan. UDP tanpa handshake, tanpa jaminan, jeda paling kecil, untuk video call, game, dan DNS', cap: 'TCP mengutamakan data utuh; UDP mengutamakan kecepatan.',
    art: <svg viewBox="0 0 130 56" className="h-full w-full" aria-hidden="true">{([['TCP', BLUE, SOFT, ['Handshake dulu', 'Urutan dijaga', 'Yang hilang dikirim ulang'], 'web, email, unduhan'], ['UDP', ORANGE, '#FFEDD5', ['Langsung kirim', 'Tanpa jaminan sampai', 'Jeda paling kecil'], 'video call, game, DNS']] as [string, string, string, string[], string][]).map(([n, c, f, ps, ex], k) => { const x = 3 + k * 64; return <g key={n}><rect x={x} y="2" width="60" height="52" rx="4" fill={f} stroke={c} strokeWidth="1" /><Tx x={x + 30} y={11} s={6} w={700} c={c}>{n}</Tx>{ps.map((p, i) => <g key={p}><circle cx={x + 6} cy={18.6 + i * 8} r="1.4" fill={c} /><Tx x={x + 10} y={20 + i * 8} a="start" s={4}>{p}</Tx></g>)}<Tx x={x + 30} y={49} s={3.8} c="#33415A">{ex}</Tx></g> })}</svg>
  },
  portumum: {
    alt: 'Port umum: 22 SSH, 53 DNS, 67 dan 68 DHCP, 80 HTTP, 443 HTTPS', cap: 'Port standar yang paling sering muncul di soal, firewall, dan log jaringan.',
    art: <svg viewBox="0 0 130 40" className="h-full w-full" aria-hidden="true">{([['22', 'SSH'], ['53', 'DNS'], ['67/68', 'DHCP'], ['80', 'HTTP'], ['443', 'HTTPS']] as [string, string][]).map(([p, n], i) => { const x = 2 + i * 25.4; return <g key={p}><rect x={x} y="6" width="23" height="28" rx="4" fill={i === 4 ? '#DCFCE7' : SOFT} stroke={i === 4 ? GREEN : BLUE} strokeWidth="1" /><Tx x={x + 11.5} y={19} s={p.length > 3 ? 5.2 : 7} w={700} c={i === 4 ? GREEN : BLUE}>{p}</Tx><Tx x={x + 11.5} y={28.5} s={4.2} w={700}>{n}</Tx></g> })}</svg>
  },
  dns: {
    alt: 'Resolver DNS mencari iti.ac.id: bertanya ke root server, diarahkan ke server .id, lalu ke server otoritatif iti.ac.id yang menjawab alamat IP-nya. Jawaban disimpan di cache', cap: 'Resolver bertanya berjenjang: root, TLD (.id), lalu server otoritatif. Jawabannya disimpan di cache selama TTL.',
    art: <Seq l={['v', 'Resolver']} r={['v', 'Server DNS']} rows={[['>', '1. Root: iti.ac.id di mana?', BLUE], ['<', 'tanya server .id', INK], ['>', '2. Server .id: iti.ac.id?', BLUE], ['<', 'tanya server iti.ac.id', INK], ['>', '3. Server otoritatif iti.ac.id', BLUE], ['<', 'A = 203.0.113.10 (simpan di cache)', GREEN]]} />
  },
  http: {
    alt: 'Browser mengirim request GET ke server, server membalas 200 OK berisi halaman. Pada HTTPS, request dan response dibungkus enkripsi TLS di port 443', cap: 'HTTP: request dan response. HTTPS: sama, tetapi dienkripsi TLS sehingga tidak bisa dibaca penyadap.',
    art: <Seq l={['l', 'Browser']} r={['v', 'Server web']} rows={[['>', 'GET /jadwal.html', BLUE], ['<', '200 OK + isi halaman', GREEN], ['>', 'GET /foto.png', BLUE], ['<', '404 Not Found', RED], ['>', 'HTTPS: semuanya terenkripsi TLS (port 443)', '#7E22CE', true]]} />
  },
  ancaman: {
    alt: 'Enam ancaman jaringan: malware, phishing, DoS dan DDoS, penyadapan, man-in-the-middle, dan akses tidak sah', cap: 'Kenali ancamannya dulu, baru pilih pengamannya.',
    art: <svg viewBox="0 0 132 60" className="h-full w-full" aria-hidden="true">{([['Malware', 'program jahat'], ['Phishing', 'tipuan minta sandi'], ['DoS/DDoS', 'layanan dibanjiri'], ['Penyadapan', 'dibaca diam-diam'], ['MITM', 'penyerang di tengah'], ['Akses ilegal', 'sandi lemah, celah']] as [string, string][]).map(([l, h], i) => { const x = 3 + (i % 3) * 43, y = 3 + Math.floor(i / 3) * 29; return <g key={l}><rect x={x} y={y} width="40" height="26" rx="4" fill={i % 2 ? '#FEF2F2' : '#fff'} stroke={RED} strokeWidth=".9" /><circle cx={x + 6} cy={y + 8} r="2.6" fill={RED} /><Tx x={x + 11} y={y + 9.6} a="start" s={4.4} w={700}>{l}</Tx><Tx x={x + 20} y={y + 20} s={3.4} c="#33415A">{h}</Tx></g> })}</svg>
  },
  cia: {
    alt: 'Segitiga CIA: kerahasiaan dijaga enkripsi dan hak akses, keutuhan dijaga hash dan tanda tangan digital, ketersediaan dijaga cadangan dan perlindungan DDoS', cap: 'Setiap langkah keamanan melindungi minimal satu sudut CIA.',
    art: <svg viewBox="0 0 130 64" className="h-full w-full" aria-hidden="true"><path d="M65 14L32 48H98Z" fill={SOFT} stroke={BLUE} strokeWidth="1.2" /><Tx x={65} y={40} s={8} w={700} c={BLUE}>CIA</Tx>{([[65, 14, 'Kerahasiaan', 'enkripsi, hak akses', 5, 10.5], [32, 48, 'Keutuhan', 'hash, tanda tangan digital', 55, 60.5], [98, 48, 'Ketersediaan', 'cadangan, anti-DDoS', 55, 60.5]] as [number, number, string, string, number, number][]).map(([x, y, n, h, ly, hy]) => <g key={n}><circle cx={x} cy={y} r="2.6" fill={BLUE} /><Tx x={x === 65 ? 65 : x === 32 ? 30 : 100} y={ly} s={4.6} w={700}>{n}</Tx><Tx x={x === 65 ? 96 : x === 32 ? 30 : 100} y={x === 65 ? 16 : hy} s={3.5} c="#33415A">{h}</Tx></g>)}</svg>
  },

  hardening: {
    alt: 'Daftar hardening: ganti kata sandi bawaan, matikan layanan yang tidak dipakai, pakai SSH bukan Telnet, perbarui firmware, cadangkan konfigurasi', cap: 'Langkah sederhana ini menutup celah yang paling sering dipakai penyerang.',
    art: <svg viewBox="0 0 130 54" className="h-full w-full" aria-hidden="true">{['Ganti kata sandi bawaan pabrik', 'Matikan layanan dan port tak terpakai', 'Akses jarak jauh lewat SSH, bukan Telnet', 'Perbarui firmware secara rutin', 'Cadangkan konfigurasi'].map((t, i) => <g key={t}><rect x="4" y={3 + i * 10} width="122" height="8.4" rx="2" fill={i % 2 ? '#fff' : '#F8FAFC'} /><circle cx="10" cy={7.2 + i * 10} r="2.8" fill="#DCFCE7" stroke={GREEN} strokeWidth=".8" /><path d={`M8.6 ${7.3 + i * 10}l1 1 2-2`} fill="none" stroke={GREEN} strokeWidth=".9" strokeLinecap="round" /><Tx x={16} y={8.8 + i * 10} a="start" s={4.4}>{t}</Tx></g>)}</svg>
  },
  acl: {
    alt: 'ACL dibaca dari atas: aturan 1 deny host 192.168.1.50, aturan 2 permit 192.168.1.0/24, lalu deny tersirat untuk semua yang lain', cap: 'Dibaca dari atas, berhenti di aturan pertama yang cocok. Di akhir selalu ada deny tersirat.',
    art: <svg viewBox="0 0 130 46" className="h-full w-full" aria-hidden="true"><path d="M6 6V40l-2-2.6M6 40l2-2.6" fill="none" stroke={ORANGE} strokeWidth="1.2" />{([['1', 'deny', 'host 192.168.1.50', RED, false], ['2', 'permit', '192.168.1.0 0.0.0.255', GREEN, false], ['', 'deny', 'any (tersirat, tidak ditulis)', RED, true]] as [string, string, string, string, boolean][]).map(([n, a, t, c, imp], i) => <g key={i}><rect x="12" y={3 + i * 13} width="114" height="10" rx="2.5" fill={imp ? '#F8FAFC' : '#fff'} stroke={imp ? GREY : '#CBD5E1'} strokeWidth=".8" strokeDasharray={imp ? '2 1.5' : undefined} /><Tx x={18} y={9.8 + i * 13} s={4.2} w={700} c="#4A5568">{n}</Tx><rect x="24" y={4.6 + i * 13} width="18" height="6.8" rx="3.4" fill={c} /><Tx x={33} y={9.3 + i * 13} s={3.8} c="#fff" w={700}>{a}</Tx><Tx x={46} y={9.8 + i * 13} a="start" s={4.2} c={imp ? '#94A3B8' : INK}>{t}</Tx></g>)}</svg>
  },
  wlan: {
    alt: 'Satu access point memancarkan dua SSID: Kantor dengan WPA3 untuk laptop karyawan yang bisa ke server internal, dan Tamu yang hanya ke internet. Di bawah, kanal 2,4 GHz yang tidak tumpang tindih: 1, 6, dan 11', cap: 'Pakai WPA3, pisahkan Wi-Fi tamu, dan di 2,4 GHz pilih kanal 1, 6, atau 11 untuk access point yang bersebelahan.',
    art: <svg viewBox="0 0 130 61" className="h-full w-full" aria-hidden="true"><Sm t="a" x={65} y={12} k={0.8} /><path d="M58 16L28 28M72 16L102 28" stroke={BLUE} strokeWidth="1" strokeDasharray="1.5 1.5" /><rect x="6" y="26" width="46" height="10" rx="5" fill={SOFT} stroke={BLUE} strokeWidth=".9" /><Tx x={29} y={32.6} s={4} w={700}>SSID Kantor · WPA3</Tx><rect x="78" y="26" width="46" height="10" rx="5" fill="#FFEDD5" stroke={ORANGE} strokeWidth=".9" /><Tx x={101} y={32.6} s={4} w={700}>SSID Tamu</Tx><Tx x={29} y={41} s={3.6} c="#33415A">laptop karyawan, server internal</Tx><Tx x={101} y={41} s={3.6} c="#33415A">hanya internet</Tx><Tx x={6} y={53} a="start" s={3.6} c="#4A5568">2,4 GHz:</Tx>{[1, 6, 11].map((ch, i) => <g key={ch}><path d={`M${32 + i * 32} 54q8-9 16 0`} fill={['#DBE4FF', '#DCFCE7', '#FFEDD5'][i]} stroke={[BLUE, GREEN, ORANGE][i]} strokeWidth=".8" /><Tx x={40 + i * 32} y={59.5} s={3.8} w={700}>{'kanal ' + ch}</Tx></g>)}</svg>
  },
  tahapdesain: {
    alt: 'Tahap desain jaringan berurutan: analisis kebutuhan, topologi, tabel pengalamatan, pemilihan perangkat, lalu pengujian', cap: 'Mulai dari kebutuhan, bukan dari membeli perangkat.',
    art: <svg viewBox="0 0 130 34" className="h-full w-full" aria-hidden="true">{['Kebutuhan', 'Topologi', 'Alamat IP', 'Perangkat', 'Uji'].map((t, i) => { const x = 2 + i * 25.6; return <g key={t}><path d={`M${x} 8h20l4 8-4 8h-20l4-8z`} fill={i === 0 ? BLUE : SOFT} stroke={BLUE} strokeWidth=".8" /><Tx x={x + 13} y={17.2} s={3.3} w={700} c={i === 0 ? '#fff' : INK}>{t}</Tx><Tx x={x + 13} y={31} s={3.4} c="#4A5568">{String(i + 1)}</Tx></g> })}</svg>
  },
  hldlld: {
    alt: 'Kiri, HLD: dua gedung tersambung serat optik ke ruang server. Kanan, LLD: tabel rinci port, VLAN, dan IP', cap: 'HLD menjawab \"apa dan di mana\"; LLD menjawab \"port mana, VLAN berapa, IP apa\".',
    art: <svg viewBox="0 0 130 56" className="h-full w-full" aria-hidden="true"><rect x="2" y="2" width="58" height="52" rx="4" fill="#F8FAFC" stroke={GREY} strokeWidth=".8" /><Tx x={31} y={9} s={4.6} w={700} c={BLUE}>HLD</Tx><rect x="6" y="16" width="22" height="12" rx="2" fill="#fff" stroke={INK} strokeWidth=".9" /><Tx x={17} y={23.4} s={3.3}>Gedung A</Tx><rect x="34" y="16" width="22" height="12" rx="2" fill="#fff" stroke={INK} strokeWidth=".9" /><Tx x={45} y={23.4} s={3.3}>Gedung B</Tx><rect x="17" y="38" width="28" height="11" rx="2" fill={SOFT} stroke={BLUE} strokeWidth=".9" /><Tx x={31} y={45} s={3.3}>Ruang server</Tx><path d="M17 28L27 38M45 28L35 38" stroke="#CA8A04" strokeWidth="1.4" /><rect x="66" y="2" width="62" height="52" rx="4" fill="#F8FAFC" stroke={GREY} strokeWidth=".8" /><Tx x={97} y={9} s={4.6} w={700} c={BLUE}>LLD</Tx>{['Sw-A1 Gi0/1 → Core Gi1/0/3', 'VLAN 10 · 10.10.10.0/24', 'Gateway 10.10.10.1', 'Uplink 10.0.0.2/30'].map((t, i) => <g key={t}><rect x="70" y={14 + i * 9.5} width="54" height="7.6" rx="1.5" fill="#fff" stroke="#E2E8F0" strokeWidth=".5" /><Tx x={72} y={19.2 + i * 9.5} a="start" s={3.5}>{t}</Tx></g>)}</svg>
  },
  hierarkis: {
    alt: 'Desain hierarkis tiga lapis: dua switch core saling tersambung di atas, dua switch distribution masing-masing tersambung ke kedua core, dan empat switch access di bawah', cap: 'Access untuk pengguna, distribution untuk mengumpulkan dan mengatur, core sebagai tulang punggung dengan jalur ganda.',
    art: <svg viewBox="0 0 130 56" className="h-full w-full" aria-hidden="true">{([[60, 8], [96, 8]] as [number, number][]).map(([x, y], i) => [[46, 28], [110, 28]].map(([a, b], j) => <path key={`${i}${j}`} d={`M${x} ${y}L${a} ${b}`} stroke={INK} strokeWidth="1.1" />))}<path d="M60 8H96" stroke={GREEN} strokeWidth="2" />{([[46, 28, 36, 48], [46, 28, 60, 48], [110, 28, 96, 48], [110, 28, 120, 48]] as number[][]).map(([a, b, c, d], i) => <path key={i} d={`M${a} ${b}L${c} ${d}`} stroke={INK} strokeWidth="1.1" />)}{([[60, 8], [96, 8], [46, 28], [110, 28], [36, 48], [60, 48], [96, 48], [120, 48]] as [number, number][]).map(([x, y], i) => <Sm key={i} t="s" x={x} y={y} k={0.7} />)}<Tx x={2} y={9.6} a="start" s={4.4} w={700}>Core</Tx><Tx x={2} y={29.6} a="start" s={4.4} w={700}>Distribution</Tx><Tx x={2} y={49.6} a="start" s={4.4} w={700}>Access</Tx><Tx x={78} y={4} s={3.4} c={GREEN}>jalur ganda</Tx></svg>
  },
  troubleshoot: {
    alt: 'Urutan troubleshooting dari bawah: fisik (kabel, lampu port), IP lokal (ipconfig, ping gateway), jaringan luar (ping 8.8.8.8, tracert), aplikasi (nslookup, buka situs)', cap: 'Bottom-up: mulai dari kabel, naik ke IP, routing, lalu aplikasi. Setiap lapis punya perintahnya.',
    art: <svg viewBox="0 0 130 54" className="h-full w-full" aria-hidden="true">{([['Aplikasi', 'nslookup, buka situs', '#1B46D1'], ['Jaringan luar', 'ping 8.8.8.8, tracert', BLUE], ['IP lokal', 'ipconfig, ping gateway', '#6B8AF0'], ['Fisik', 'kabel, lampu port, Wi-Fi', '#93A9F5']] as [string, string, string][]).map(([n, t, c], i) => <g key={n}><rect x="14" y={3 + i * 12.5} width="114" height="11" rx="2.5" fill={c} /><Tx x={18} y={10.2 + i * 12.5} a="start" s={4.4} w={700} c="#fff">{n}</Tx><Tx x={124} y={10.2 + i * 12.5} a="end" s={4} c="#fff">{t}</Tx></g>)}<path d="M7 50V6l-2 2.6M7 6l2 2.6" fill="none" stroke={ORANGE} strokeWidth="1.2" /><Tx x={7} y={53.5} s={3.2} c="#C2410C">mulai</Tx></svg>
  },

  studikasus: {
    alt: 'Desain lab: router 192.168.50.1 sebagai gateway tersambung ke satu switch. Ke switch tersambung printer .2, PC dosen .3, dan 30 PC mahasiswa yang mendapat IP DHCP .10 sampai .60, dalam subnet 192.168.50.0/26', cap: 'Satu subnet /26, gateway di host pertama, perangkat penting statis, PC mahasiswa lewat DHCP.',
    art: <svg viewBox="0 0 130 58" className="h-full w-full" aria-hidden="true"><Tx x={65} y={5} s={4.4} w={700}>192.168.50.0/26</Tx><path d="M65 14V26M65 26L18 44M65 26L42 44M65 26L80 44M65 26L100 44M65 26L120 44" stroke={INK} strokeWidth="1" /><Sm t="r" x={65} y={13} /><Tx x={73} y={15} a="start" s={3.6} w={700}>Router .1 (gateway)</Tx><Sm t="s" x={65} y={27} /><Tx x={74} y={25} a="start" s={3.6}>Switch 48 port</Tx><Sm t="v" x={18} y={45} /><Sm t="p" x={42} y={45} /><Sm t="p" x={80} y={45} /><Sm t="p" x={100} y={45} /><Sm t="p" x={120} y={45} /><Tx x={18} y={55} s={3.6} w={700}>Printer .2</Tx><Tx x={42} y={55} s={3.6} w={700}>Dosen .3</Tx><Tx x={100} y={55} s={3.6} w={700} c={BLUE}>30 PC · DHCP .10–.60</Tx><Tx x={60} y={46} s={4} c="#94A3B8">…</Tx></svg>
  },
  // Level 4 susunan baru: Ethernet, MAC address, dan switch.
  datalink: {
    alt: 'Paket dari lapisan Network dibungkus lapisan Data Link menjadi frame: header berisi MAC tujuan dan pengirim, lalu paket, lalu trailer FCS. Data Link punya sub-lapisan LLC dan MAC', cap: 'Data Link membungkus paket menjadi frame: header berisi MAC address, trailer berisi FCS untuk cek kerusakan.',
    art: <svg viewBox="0 0 120 58" className="h-full w-full" aria-hidden="true"><Tx x={1} y={11} a="start" s={4.3} c="#4A5568">Lapisan 3</Tx><rect x="44" y="4" width="40" height="11" rx="2.5" fill="#fff" stroke={INK} strokeWidth="1.2" /><Tx x={64} y={11.6} s={5}>Paket (IP)</Tx><path d="M64 16v5M61.5 18.8l2.5 2.5 2.5-2.5" fill="none" stroke={INK} strokeWidth="1.2" /><Tx x={1} y={30} a="start" s={4.3} c="#4A5568">Lapisan 2</Tx><rect x="25" y="23" width="19" height="11" rx="2.5" fill={SOFT} stroke={BLUE} strokeWidth="1.2" /><Tx x={34.5} y={30.4} s={4.3} c={BLUE}>Header</Tx><rect x="44" y="23" width="40" height="11" fill="#fff" stroke={INK} strokeWidth="1.2" /><Tx x={64} y={30.4} s={5}>Paket (IP)</Tx><rect x="84" y="23" width="16" height="11" rx="2.5" fill="#FFEDD5" stroke={ORANGE} strokeWidth="1.2" /><Tx x={92} y={30.4} s={4.6} c="#C2410C">FCS</Tx><Tx x={63} y={40} s={4.2} c="#4A5568">frame</Tx><rect x="25" y="44" width="38" height="10" rx="2.5" fill="#F1F5F9" /><Tx x={44} y={50.6} s={4.4}>LLC · ke Network</Tx><rect x="65" y="44" width="38" height="10" rx="2.5" fill="#F1F5F9" /><Tx x={84} y={50.6} s={4.4}>MAC · ke media</Tx></svg>
  },
  macaddr: {
    alt: 'MAC address 00:1A:2B:3C:4D:5E terdiri dari 6 byte. Tiga byte pertama adalah OUI kode pabrik, tiga byte sisanya nomor seri dari pabrik', cap: 'MAC address 48 bit: 24 bit pertama OUI (kode pabrik dari IEEE), 24 bit sisanya nomor seri.',
    art: <svg viewBox="0 0 120 44" className="h-full w-full" aria-hidden="true"><Tx x={60} y={6} s={4.6} c="#4A5568">48 bit = 6 byte = 12 digit heksadesimal</Tx>{['00', '1A', '2B', '3C', '4D', '5E'].map((b, i) => <g key={b}><rect x={6 + i * 18} y="10" width="16" height="13" rx="2.5" fill={i < 3 ? SOFT : '#DCFCE7'} stroke={i < 3 ? BLUE : GREEN} strokeWidth="1.2" /><Tx x={14 + i * 18} y={19} s={7} w={700}>{b}</Tx></g>)}<path d="M6 27v2h52v-2M62 27v2h52v-2" fill="none" stroke={INK} strokeWidth="1" /><Tx x={32} y={36} c={BLUE}>OUI · kode pabrik</Tx><Tx x={88} y={36} c={GREEN}>Nomor seri</Tx><Tx x={32} y={42} s={4.2} c="#4A5568">24 bit, dari IEEE</Tx><Tx x={88} y={42} s={4.2} c="#4A5568">24 bit, dari pabrik</Tx></svg>
  },
  frameeth: {
    alt: 'Frame Ethernet: MAC tujuan 6 byte, MAC pengirim 6 byte, tipe 2 byte, data 46 sampai 1500 byte, FCS 4 byte. Total 64 sampai 1518 byte', cap: 'Isi frame Ethernet dari depan ke belakang. Panjang total 64 sampai 1518 byte; di luar itu frame dibuang.',
    art: <svg viewBox="0 0 130 48" className="h-full w-full" aria-hidden="true"><Tx x={33} y={7} s={4.6} c="#4A5568">Header</Tx><Tx x={116} y={7} s={4.6} c="#4A5568">Trailer</Tx><path d="M7 9.5v1.5h52v-1.5" fill="none" stroke="#94A3B8" strokeWidth=".8" />{([[7, 20, 'MAC|tujuan', '6 B', SOFT, BLUE], [27, 20, 'MAC|asal', '6 B', SOFT, BLUE], [47, 12, 'Tipe', '2 B', '#E2E8F0', INK], [59, 50, 'Data', '46–1500 B', '#fff', INK], [109, 14, 'FCS', '4 B', '#FFEDD5', ORANGE]] as [number, number, string, string, string, string][]).map(([x, w, l, b, f, c]) => <g key={l}><rect x={x} y="13" width={w} height="13" fill={f} stroke={c} strokeWidth="1.1" />{l.includes('|') ? <><Tx x={x + w / 2} y={18.6} s={4.2} c={c}>{l.split('|')[0]}</Tx><Tx x={x + w / 2} y={23.6} s={4.2} c={c}>{l.split('|')[1]}</Tx></> : <Tx x={x + w / 2} y={21} s={4.4} c={c === ORANGE ? '#C2410C' : c}>{l}</Tx>}<Tx x={x + w / 2} y={33} s={4.4} c="#4A5568">{b}</Tx></g>)}<path d="M7 37v2h116v-2" fill="none" stroke={INK} strokeWidth="1" /><Tx x={65} y={45.5} s={5} w={700}>Total 64–1518 byte</Tx></svg>
  },
  tabelmac: {
    alt: 'Switch dengan tiga port: PC A di port 1, PC B di port 2, PC C di port 3. Tabel MAC sudah mencatat A di port 1 dan B di port 2, sedangkan C belum dikenal', cap: 'Switch mencatat MAC pengirim dan port asalnya. Tujuan yang sudah tercatat dikirim ke satu port; yang belum dikenal di-flood ke semua port.',
    art: <svg viewBox="0 0 130 58" className="h-full w-full" aria-hidden="true"><path d="M10 12L36 28M10 44L36 28M62 44L36 28" stroke={INK} strokeWidth="1.4" /><path d="M14 15l9 5.6" stroke={ORANGE} strokeWidth="2.4" strokeLinecap="round" /><Shape t="s" x={36} y={28} c={tone('open')} /><Shape t="p" x={10} y={10} c={tone('open')} /><Shape t="p" x={10} y={44} c={tone('open')} /><Shape t="p" x={62} y={44} c={tone('open')} /><Tx x={22} y={9} s={5} w={700}>A</Tx><Tx x={10} y={57} s={5} w={700}>B</Tx><Tx x={62} y={57} s={5} w={700}>C</Tx>{([['1', 26, 22], ['2', 26, 34], ['3', 46, 34]] as [string, number, number][]).map(([p, x, y]) => <g key={p}><circle cx={x} cy={y} r="3" fill="#fff" stroke={BLUE} strokeWidth=".9" /><Tx x={x} y={y + 1.6} s={4} c={BLUE} w={700}>{p}</Tx></g>)}<rect x="76" y="6" width="50" height="10" rx="2" fill={BLUE} /><Tx x={89} y={12.6} s={4.6} c="#fff">MAC</Tx><Tx x={115} y={12.6} s={4.6} c="#fff">Port</Tx>{([['PC A', '1', true], ['PC B', '2', true], ['PC C', '?', false]] as [string, string, boolean][]).map(([m, p, ok], i) => <g key={m}><rect x="76" y={17 + i * 10} width="50" height="9" fill={ok ? '#fff' : '#F1F5F9'} stroke={GREY} strokeWidth=".8" strokeDasharray={ok ? undefined : '2 1.5'} /><Tx x={89} y={23 + i * 10} s={4.6} c={ok ? INK : '#94A3B8'}>{m}</Tx><Tx x={115} y={23 + i * 10} s={4.6} w={700} c={ok ? INK : '#94A3B8'}>{p}</Tx></g>)}<Tx x={101} y={53} s={4.2} c="#4A5568">C belum tercatat → flood</Tx></svg>
  },
  metodefwd: {
    alt: 'Satu frame dari depan ke belakang. Cut-through meneruskan setelah 6 byte MAC tujuan, fragment-free setelah 64 byte, store-and-forward setelah seluruh frame diterima dan FCS diperiksa', cap: 'Makin lama switch menunggu, makin banyak frame rusak tersaring, tetapi jedanya makin besar.',
    art: <svg viewBox="0 0 130 52" className="h-full w-full" aria-hidden="true"><rect x="8" y="20" width="8" height="10" fill={BLUE} /><rect x="16" y="20" width="24" height="10" fill="#93A9F5" /><rect x="40" y="20" width="82" height="10" fill="#DBE4FF" /><rect x="8" y="20" width="114" height="10" fill="none" stroke={INK} strokeWidth="1" /><Tx x={81} y={26.8} s={4.4} c="#4A5568">sisa frame … FCS</Tx><path d="M16 17v15M121 17v15" stroke={INK} strokeWidth="1" strokeDasharray="1.6 1.2" /><path d="M40 18v22" stroke={INK} strokeWidth="1" strokeDasharray="1.6 1.2" /><Tx x={9} y={9} a="start" s={4.8} w={700}>Cut-through</Tx><Tx x={9} y={15} a="start" s={4.2} c="#4A5568">setelah 6 byte</Tx><Tx x={40} y={45} s={4.8} w={700}>Fragment-free</Tx><Tx x={40} y={50.5} s={4.2} c="#4A5568">setelah 64 byte</Tx><Tx x={121} y={9} a="end" s={4.8} w={700}>Store-and-forward</Tx><Tx x={121} y={15} a="end" s={4.2} c="#4A5568">utuh + cek FCS</Tx><path d="M62 39h56l-3-2.4M118 39l-3 2.4" fill="none" stroke={GREEN} strokeWidth="1" /><Tx x={90} y={46} s={4.2} c={GREEN}>lebih teliti, jeda lebih lama</Tx></svg>
  },
  castmode: {
    alt: 'Tiga cara kirim di LAN. Unicast: frame sampai ke satu perangkat. Broadcast: ke semua perangkat. Multicast: ke dua perangkat anggota kelompok', cap: 'Unicast ke satu perangkat, broadcast (FF:FF:FF:FF:FF:FF) ke semua, multicast ke anggota kelompok saja.',
    art: <svg viewBox="0 0 132 50" className="h-full w-full" aria-hidden="true">{([['Unicast', '1 tujuan', [1, 0, 0]], ['Broadcast', 'semua', [1, 1, 1]], ['Multicast', 'kelompok', [1, 0, 1]]] as [string, string, number[]][]).map(([n, h, on], k) => { const o = 2 + k * 44; return <g key={n}><rect x={o} y="1" width="40" height="48" rx="4" fill="#fff" stroke={GREY} strokeWidth=".8" /><rect x={o + 15} y="5" width="10" height="7" rx="1.5" fill="#fff" stroke={INK} strokeWidth="1.1" /><path d={`M${o + 20} 12v6`} stroke={BLUE} strokeWidth="1.4" />{on.map((a, i) => <path key={i} d={`M${o + 20} 24L${o + 8 + i * 12} 31`} stroke={a ? BLUE : GREY} strokeWidth={a ? 1.4 : 1} />)}<rect x={o + 13} y="18" width="14" height="6" rx="1.5" fill={SOFT} stroke={BLUE} strokeWidth="1" />{on.map((a, i) => <circle key={i} cx={o + 8 + i * 12} cy="34" r="3.6" fill={a ? '#DCFCE7' : '#fff'} stroke={a ? GREEN : GREY} strokeWidth="1.2" />)}<Tx x={o + 20} y={43} s={4.8} w={700}>{n}</Tx><Tx x={o + 20} y={47.5} s={3.8} c="#4A5568">{h}</Tx></g> })}</svg>
  },
  firewall: { alt: 'Firewall berdiri di antara internet dan jaringan lokal, menyaring lalu lintas yang masuk', cap: 'Firewall menyaring lalu lintas antara internet dan jaringan lokal sesuai aturan.', art: box('firewall') }
}

// Kata kunci di soal kuis yang memunculkan diagram di penjelasan (dicek berurutan).
const QUIZ_RULES: [RegExp, string][] = [
  [/three-way|\bsyn\b/i, 'handshake'], [/hardening|kata sandi bawaan|telnet/i, 'hardening'], [/privat|publik|\bnat\b/i, 'nat'], [/dhcp|dora/i, 'dhcp'], [/\bdns\b|nama domain|resolver/i, 'dns'],
  [/neighbor|solicitation|slaac/i, 'slaac'], [/link-local|fe80|::1|multicast/i, 'ipv6jenis'], [/::|singkat/i, 'ipv6singkat'], [/ipv6/i, 'ipv6'], [/\barp\b/i, 'arp'],
  [/switch dan router|router dan switch|memisahkan broadcast domain/i, 'swvsr'], [/tabel routing|berawalan|default route|0\.0\.0\.0|ip route/i, 'tabelrouting'], [/longest|lebih spesifik|administrative distance/i, 'pilihrute'], [/\bospf\b|\brip\b|\bhop\b/i, 'ripospf'],
  [/vlsm/i, 'vlsm'], [/network id|boleh dipasang|broadcast-nya|broadcast subnet/i, 'rentang'], [/\/2[5-9]|\/3[0-2]|jumlah host|host yang bisa/i, 'kelasc'], [/subnetting|meminjam bit|blok subnet/i, 'cidr'],
  [/loopback|alamat yang bisa dipasang/i, 'alamatkhusus'], [/cidr|prefiks|prefix|subnet mask|netmask|\/24|\/16|\/8/i, 'mask'], [/oktet|biner/i, 'oktet'],
  [/urutan pdu|enkapsulasi|dekapsulasi|\bpdu\b/i, 'enkapsulasi'], [/lapisan osi dari|tujuh lapisan/i, 'osi'], [/data link|sub-lapisan|\bllc\b/i, 'datalink'], [/mac address|\boui\b|heksadesimal/i, 'macaddr'], [/\bfcs\b|frame ethernet|ethertype/i, 'frameeth'], [/store-and-forward|cut-through|fragment-free/i, 'metodefwd'], [/tabel mac|tercatat|flood/i, 'tabelmac'], [/unicast|broadcast/i, 'castmode'],
  [/\bacl\b|permit|deny/i, 'acl'], [/wpa|ssid|wi-fi tamu|802\.11/i, 'wlan'], [/kerahasiaan|keutuhan|ketersediaan|\bcia\b/i, 'cia'], [/phishing|ddos|malware|man-in-the-middle/i, 'ancaman'],
  [/vpn|terowongan/i, 'vpn'], [/snmp|syslog|\bntp\b|trap/i, 'snmp'], [/tracert|traceroute|169\.254|bottom-up|top-down/i, 'troubleshoot'], [/\bcore\b|distribution|collapsed/i, 'hierarkis'], [/\bhld\b|\blld\b/i, 'hldlld'], [/analisis kebutuhan/i, 'tahapdesain'],
  [/segment/i, 'enkapsulasi'], [/osi|lapisan|layer|tcp\/ip/i, 'osi'],
  [/https?\b|kode status/i, 'http'], [/\budp\b/i, 'tcpudp'], [/nomor port|socket|port berapa|memakai port/i, 'portumum'],
  [/intranet|ekstranet/i, 'intranet'], [/\bpan\b|\blan\b|\bman\b|\bwan\b/i, 'cakupan'],
  [/single-mode|multimode|serat optik/i, 'fiber'], [/t568|straight|cross|rj-?45|utp/i, 'rj45'], [/fisik|logis/i, 'fisiklogis'], [/\bbus\b|\bring\b|\bstar\b|\bmesh\b|\btree\b/i, 'topologi5'],
  [/perangkat akhir|perangkat perantara/i, 'komponen'], [/edge computing|\bsdn\b|cloud/i, 'terkini'], [/router|routing/i, 'routing'], [/switch/i, 'swvsr']
]
/** Diagram yang cocok untuk satu soal kuis, atau null bila soal itu bukan konsep visual. */
export const quizDiagram = (text: string): string | null => QUIZ_RULES.find(([re]) => re.test(text))?.[1] ?? null

/** Kartu diagram dengan keterangan; `sim` menampilkan tautan "Coba di Simulasi". */
export function Diagram({ k, compact = false, simLink }: { k: string; compact?: boolean; simLink?: (slug: string) => ReactNode }) {
  const d = DIAGRAMS[k]
  if (!d) return null
  return (
    <figure className={`paper flex flex-col gap-2 rounded-[18px] border-[1.5px] border-line bg-white ${compact ? 'p-3' : 'p-4'}`}>
      <div role="img" aria-label={d.alt} className={`mx-auto w-full ${compact ? 'max-w-[360px]' : 'max-w-[520px]'}`}>{d.art}</div>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-[15px] leading-snug text-[#33415A]">
        <span className="min-w-0 flex-1">{d.cap}</span>
        {d.sim && simLink?.(d.sim)}
      </figcaption>
    </figure>
  )
}
