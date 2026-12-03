import { CatmullRomCurve3, ExtrudeGeometry, LatheGeometry, Shape as Profile, TubeGeometry, Vector2, Vector3, type BufferGeometry } from 'three'
import type { Vec3 } from '../../../data/config'
import { modelShapes, modelSize, type Paint } from '../shared/models'
import { signDraw, type Label } from '../shared/LabelSheet'
import { benchShapes, fluffyTreeShapes, kBin, kStreetLamp, lampHead, libraryPot, place, type TreeVariant } from '../shared/props'
import type { ShapeItem } from '../shared/Shapes'
import { decorHouse, planRow, seeded, type DecorStyle } from '../VietnamStreet/decorHouses'
import { hanoiHouse } from '../VietnamStreet/hanoiHouses'
import type { FountainSpec } from '../shared/FountainWater'
import { moduleHouse, type ModuleHouseOptions, type ModuleStyle } from '../GermanyStreet/kenneyHouses'
import { planMucRow } from '../GermanyStreet/munichHouses'
import { kLantern, LANTERN_HEAD } from '../GermanyStreet/townProps'
import { rowRect, type Lot, type Row } from './rows'

/** 1.50 Building blocks of the new cities: everything visible comes from the model packs; hand-made shapes only where no
 * open library has the thing (the dragon's body, the Bitexco tower, road paint). */

/** [x, z, half x, half z]. */
export type Solid = [number, number, number, number]
export interface District {
  s: ShapeItem[]
  glow: ShapeItem[]
  solid: Solid[]
  trunks: [number, number][]
  lamps: [number, number, number][]
  labels: Label[]
  fountains: FountainSpec[]
  fitted: { t: ShapeItem[]; at: Vec3; rot: number; scale: number }[]
}
export const district = (): District => ({ s: [], glow: [], solid: [], trunks: [], lamps: [], labels: [], fountains: [], fitted: [] })

export interface PutOptions {
  h?: number
  scale?: number
  maxW?: number
  rotY?: number
  y?: number
  paint?: Paint
  /** Collider: true = the model's footprint × 0.9, or [half x, half z]. */
  solid?: boolean | [number, number]
  stretch?: Vec3
}
/** A library model standing at (x, z). Returns false while its pack is missing. */
export function put(d: District, name: string, x: number, z: number, o: PutOptions = {}): boolean {
  const m = modelShapes(name, { height: o.h, scale: o.scale, maxWidth: o.maxW, paint: o.paint })
  if (!m) return false
  const rot = o.rotY ?? 0
  d.s.push({ group: o.stretch ? [{ group: m, scale: o.stretch }] : m, at: [x, o.y ?? 0, z], rot: [0, rot, 0] })
  if (o.solid) {
    if (Array.isArray(o.solid)) d.solid.push([x, z, o.solid[0], o.solid[1]])
    else {
      const size = modelSize(name)
      let k = o.h ? o.h / size[1] : (o.scale ?? 1)
      if (o.maxW) k = Math.min(k, o.maxW / Math.max(size[0], size[2]))
      const c = Math.abs(Math.cos(rot))
      const s = Math.abs(Math.sin(rot))
      const hx = (size[0] * k * (o.stretch?.[0] ?? 1)) / 2
      const hz = (size[2] * k * (o.stretch?.[2] ?? 1)) / 2
      d.solid.push([x, z, (hx * c + hz * s) * 0.92, (hx * s + hz * c) * 0.92])
    }
  }
  return true
}
export const paintAll =
  (c: string): Paint =>
  () =>
    c
/** Repaints every colour by brightness between two tones (stone, marble, bronze…). */
export const tones =
  (dark: string, light: string) =>
  (_m: string, c: string): string => {
    const l = (parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11) / 255
    const mix = (i: number) => Math.round(parseInt(dark.slice(i, i + 2), 16) * (1 - l) + parseInt(light.slice(i, i + 2), 16) * l)
    return '#' + [1, 3, 5].map((i) => mix(i).toString(16).padStart(2, '0')).join('')
  }

// --- Signs ------------------------------------------------------------------------------------------------------------
export function sign(d: District, w: number, h: number, at: Vec3, rotY: number, bg: string, fg: string, title: string, sub?: string, border?: string) {
  d.labels.push({ w, h, at, rotY, draw: signDraw({ bg, fg, title, sub, border }) })
  // a backing plate so the sign has a thickness and no see-through back
  d.s.push({ box: [w + 0.08, h + 0.08, 0.1], at: [at[0] - Math.sin(rotY) * 0.07, at[1], at[2] - Math.cos(rotY) * 0.07], rot: [0, rotY, 0], color: border ?? bg })
}

// --- Rows of houses ---------------------------------------------------------------------------------------------------
function rowHouse(d: District, r: Row, at: number, shapes: ShapeItem[]) {
  const mid = r.front - (r.face * r.depth) / 2
  if (r.axis === 'x') d.s.push(place(shapes, [at, 0, mid], r.face === 1 ? 0 : Math.PI))
  else d.s.push(place(shapes, [mid, 0, at], r.face === 1 ? Math.PI / 2 : -Math.PI / 2))
}

function lotSign(d: District, r: Row, l: Lot) {
  const y = l.style === 'colonial' ? 3.5 : 3.3
  const out = r.face * 0.34
  const w = Math.min(l.w - 0.5, 5.6)
  const at: Vec3 = r.axis === 'x' ? [l.at, y, r.front + out] : [r.front + out, y, l.at]
  const rotY = r.axis === 'x' ? (r.face === 1 ? 0 : Math.PI) : r.face === 1 ? Math.PI / 2 : -Math.PI / 2
  sign(d, w, 0.92, at, rotY, l.bg, l.fg, l.title, l.sub, l.fg)
}

const FILL: DecorStyle[] = ['pastel', 'modern', 'hotel', 'tapThe', 'colonial', 'oldLow']
/** A whole row: the lots, and seeded library houses in the gaps. One collider per row. */
export function houseRow(d: District, r: Row, styles?: DecorStyle[]) {
  const lots = [...(r.lots ?? [])].sort((a, b) => a.at - b.at)
  let a = r.a0
  let n = 0
  const fill = (from: number, to: number) => {
    if (to - from < 2.6) return
    for (const lot of planRow(from, to, r.seed + n * 13)) {
      const style = styles ? styles[Math.abs(Math.round(lot.x * 3 + r.seed)) % styles.length] : lot.style
      rowHouse(d, r, lot.x, decorHouse(style, lot.width, r.depth, r.seed + Math.round(lot.x * 7)))
      n++
    }
  }
  for (const l of lots) {
    fill(a, l.at - l.w / 2)
    const rng = seeded(r.seed + Math.round(l.at * 11))
    const house = hanoiHouse(l.style ?? 'tube', l.w - 0.1, r.depth, rng, { floors: l.floors, wall: l.wall, shop: l.id !== 'home', noBalcony1: true, shutter: l.id === 'home' ? '#3f7d5c' : undefined })
    rowHouse(d, r, l.at, house ?? decorHouse('pastel', l.w - 0.1, r.depth, r.seed))
    lotSign(d, r, l)
    a = l.at + l.w / 2
  }
  fill(a, r.a1)
  const q = rowRect(r)
  d.solid.push([(q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, (q.x1 - q.x0) / 2, (q.z1 - q.z0) / 2])
}
export { FILL }

/** 1.51 A row of German houses (Kenney modules, kenneyHouses.ts): the lots, seeded houses in the gaps, one collider. */
export interface DeRowOptions {
  styles?: ModuleStyle[]
  walls?: string[]
  roof?: string
  floors?: number
}
export function deRow(d: District, r: Row, o: DeRowOptions = {}) {
  const styles = o.styles ?? ['altbau', 'jugendstil', 'nachkrieg', 'altbau']
  const lots = [...(r.lots ?? [])].sort((a, b) => a.at - b.at)
  let a = r.a0
  const house = (style: ModuleStyle, at: number, w: number, seed: number, h: ModuleHouseOptions) => {
    const s = moduleHouse(style, w, r.depth, seed, h)
    rowHouse(d, r, at, s ?? [{ box: [w, 12, r.depth], at: [0, 6, 0], color: h.wall ?? '#e9dcc6' }])
  }
  const fill = (from: number, to: number) => {
    if (to - from < 2) return
    for (const lot of planMucRow(from, to, r.seed + Math.round(from), styles as Parameters<typeof planMucRow>[3])) {
      const seed = r.seed * 10 + Math.round(lot.x * 7)
      const wall = o.walls ? o.walls[Math.abs(seed) % o.walls.length] : undefined
      house(lot.style as ModuleStyle, lot.x, lot.width, seed, { ...(wall ? { wall } : {}), ...(o.roof ? { roof: o.roof } : {}), ...(o.floors ? { floors: o.floors } : {}) })
    }
  }
  for (const l of lots) {
    fill(a, l.at - l.w / 2)
    house(l.mod ?? 'altbau', l.at, l.w, r.seed + Math.round(l.at * 11), { floors: l.floors, ...(l.wall ? { wall: l.wall } : {}), shop: l.shop ?? true, ...(l.shop === false ? { doorX: 0 } : {}) })
    const y = l.mod === 'palais' ? 4.0 : 3.45
    const out = r.face * 0.3
    const w = Math.min(l.w - 0.6, 6)
    const at: Vec3 = r.axis === 'x' ? [l.at, y, r.front + out] : [r.front + out, y, l.at]
    sign(d, w, 0.9, at, r.axis === 'x' ? (r.face === 1 ? 0 : Math.PI) : r.face === 1 ? Math.PI / 2 : -Math.PI / 2, l.bg, l.fg, l.title, l.sub, l.fg)
    a = l.at + l.w / 2
  }
  fill(a, r.a1)
  const q = rowRect(r)
  d.solid.push([(q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, (q.x1 - q.x0) / 2, (q.z1 - q.z0) / 2])
}
/** One German house as a landmark. */
export function deHouse(d: District, style: ModuleStyle, x: number, z: number, w: number, dep: number, rotY: number, seed: number, o: ModuleHouseOptions = {}, solid = true) {
  const s = moduleHouse(style, w, dep, seed, o)
  d.s.push(place(s ?? [{ box: [w, 12, dep], at: [0, 6, 0], color: o.wall ?? '#e9dcc6' }], [x, 0, z], rotY))
  if (solid) {
    const t = Math.abs(Math.sin(rotY)) > 0.5
    d.solid.push([x, z, (t ? dep : w) / 2, (t ? w : dep) / 2])
  }
}
/** The German street lantern (Kenney). */
export function lantern(d: District, x: number, z: number) {
  const lib = kLantern()
  if (lib) d.s.push(place(lib, [x, 0, z], (x + z) * 0.37))
  d.glow.push({ sphere: [0.17, 10, 8], at: [x, LANTERN_HEAD, z], color: '#ffe7a8' })
  d.lamps.push([x, z, 4.2])
  d.trunks.push([x, z])
}

/** A landmark house of library facade modules at a centre point, turned by rotY. */
export function bigHouse(d: District, kind: Parameters<typeof hanoiHouse>[0], x: number, z: number, w: number, dep: number, rotY: number, seed: number, o: Parameters<typeof hanoiHouse>[4] = {}, solid = true) {
  const h = hanoiHouse(kind, w, dep, seeded(seed), { roofTank: false, airCon: false, plants: false, ...o })
  if (h) d.s.push(place(h, [x, 0, z], rotY))
  else d.s.push({ box: [w, 8, dep], at: [x, 4, z], rot: [0, rotY, 0], color: o.wall ?? '#f2c46d' })
  if (solid) {
    const t = Math.abs(Math.sin(rotY)) > 0.5
    d.solid.push([x, z, (t ? dep : w) / 2, (t ? w : dep) / 2])
  }
}

// --- Street furniture ---------------------------------------------------------------------------------------------------
export function lamp(d: District, x: number, z: number, toward: 1 | -1 = -1, axis: 'x' | 'z' = 'z', color = '#34474a') {
  const lib = kStreetLamp(color)
  const rot = axis === 'z' ? (toward === -1 ? 0 : Math.PI) : toward === -1 ? Math.PI / 2 : -Math.PI / 2
  if (lib) d.s.push(place(lib, [x, 0, z], rot))
  const [, hy, hz] = lampHead()
  d.glow.push({ sphere: [0.16, 8, 6], at: [x + (axis === 'x' ? -hz * toward : 0), hy - 0.08, z + (axis === 'z' ? -hz * toward : 0)], color: '#ffe7a8' })
  d.lamps.push([x + (axis === 'x' ? toward * 0.7 : 0), z + (axis === 'z' ? toward * 0.7 : 0), 4.6])
  d.trunks.push([x, z])
}
export function tree(d: District, x: number, z: number, seed: number, variant: TreeVariant = 'green', scale = 1.25, fit = true) {
  const t = fluffyTreeShapes(variant, 2, seed)
  if (fit) d.fitted.push({ t, at: [x, 0, z], rot: seed * 0.7, scale })
  else d.s.push(place(t, [x, 0, z], seed * 0.7, scale))
  d.trunks.push([x, z])
}
export function palm(d: District, x: number, z: number, seed: number, h = 6.4) {
  const name = seed % 3 === 0 ? 'sSunPalm' : 'sQueenPalm'
  put(d, name, x, z, { h: h * (0.9 + ((seed * 37) % 10) / 45), rotY: seed * 1.3, paint: { c0: '#4f8f3a', c1: '#6db04a', c2: '#8a6f55', c3: '#a58b6a' } })
  d.trunks.push([x, z])
}
export function bench(d: District, x: number, z: number, rotY: number) {
  d.s.push(place(benchShapes(), [x, 0, z], rotY))
  const t = Math.abs(Math.sin(rotY)) > 0.5
  d.solid.push([x, z, t ? 0.3 : 0.75, t ? 0.75 : 0.3])
}
export function bin(d: District, x: number, z: number, rotY = 0) {
  const b = kBin(0.9)
  if (!b) return
  d.s.push(place(b, [x, 0, z], rotY))
  d.solid.push([x, z, 0.5, 0.4])
}
export function flowers(d: District, x: number, z: number, seed: number, h = 0.9) {
  const petals = ['#e0457b', '#f4c04e', '#b88de2', '#ff8fc4', '#f2643a'][seed % 5]
  put(d, 'sFlowerBush', x, z, { h, rotY: seed, paint: { c0: '#6fae5a', c1: petals } })
  // loose blossoms round the bush (nature pack) so the colour shows from above
  for (let k = 0; k < 2; k++) put(d, 'flowers', x + Math.sin(seed + k * 3) * h * 0.62, z + Math.cos(seed + k * 3) * h * 0.62, { h: h * 0.75, rotY: k + seed, paint: { Green: '#6fae5a', Cyan: petals, Yellow: '#ffe9a8' } })
}
export function pot(d: District, x: number, z: number, seed: number, h = 1.0) {
  const p = libraryPot(seed, '#c8653d', h)
  if (p) d.s.push(place(p, [x, 0, z], seed))
}
/** A clipped hedge of library bushes along x or z. */
export function hedge(d: District, x0: number, z0: number, x1: number, z1: number, solid = true, color = '#6fae5a') {
  const len = Math.hypot(x1 - x0, z1 - z0)
  const n = Math.max(1, Math.round(len / 1.5))
  const rot = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? Math.PI / 2 : 0
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    put(d, 'ktHedgeLarge', x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, { rotY: rot, stretch: [1.6, 1.3, len / n], paint: (_m, c) => (parseInt(c.slice(3, 5), 16) > parseInt(c.slice(1, 3), 16) + 8 ? color : '#d9cdb4') })
  }
  if (solid) d.solid.push([(x0 + x1) / 2, (z0 + z1) / 2, Math.max(0.3, Math.abs(x1 - x0) / 2), Math.max(0.3, Math.abs(z1 - z0) / 2)])
}
/** The Vietnamese flag on a pole. */
export function flag(d: District, x: number, z: number, h = 6) {
  d.s.push({ cyl: [0.05, 0.07, h, 8], at: [x, h / 2, z], color: '#e9e9e9' })
  d.s.push({ box: [1.8, 1.2, 0.03], at: [x + 0.95, h - 0.7, z], color: '#da251d' })
  for (const s of [-1, 1]) d.s.push({ geometry: star(), at: [x + 0.95, h - 0.7, z + s * 0.02], rot: [0, s < 0 ? Math.PI : 0, 0], scale: [0.34, 0.34, 1], color: '#ffde00' })
  d.trunks.push([x, z])
}
let starG: BufferGeometry | null = null
function star() {
  if (starG) return starG
  const p = new Profile()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.4 : 1
    const a = Math.PI / 2 + (i * Math.PI) / 5
    if (i) p.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    else p.moveTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  starG = new ExtrudeGeometry(p, { depth: 0.01, bevelEnabled: false })
  return starG
}
/** A parasol with a low plastic table set (food pack) on the pavement. */
export function streetTable(d: District, x: number, z: number, seed: number, parasol = true) {
  const c = ['#d4473b', '#4f86d9', '#3fae72', '#f4c04e'][seed % 4]
  put(d, 'tableSmall', x, z, { h: 0.55, maxW: 0.85, paint: paintAll('#e8e8ea') })
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + seed
    put(d, 'stool', x + Math.sin(a) * 0.75, z + Math.cos(a) * 0.75, { h: 0.34, paint: paintAll(c) })
  }
  put(d, 'bowl', x + 0.12, z, { h: 0.1, y: 0.55 })
  if (parasol) put(d, 'sParasol', x, z, { h: 2.4, paint: { mat5: c } })
  d.solid.push([x, z, 0.45, 0.45])
}

// --- Ground -------------------------------------------------------------------------------------------------------------
export const slab = (x0: number, z0: number, x1: number, z1: number, y: number, color: string, h = 0.02): ShapeItem => ({ box: [x1 - x0, h, z1 - z0], at: [(x0 + x1) / 2, y, (z0 + z1) / 2], color })
/** An asphalt road along x with a dashed (or double) centre line, kerbs and zebra crossings at xs. */
export function roadX(s: ShapeItem[], x0: number, x1: number, z0: number, z1: number, zebras: number[], lanes = 4) {
  const cz = (z0 + z1) / 2
  s.push(slab(x0, z0, x1, z1, 0.006, '#868d9b'))
  if (lanes >= 4) {
    for (const o of [-0.12, 0.12]) s.push(slab(x0, cz + o - 0.05, x1, cz + o + 0.05, 0.018, '#f4c94e', 0.01))
    for (let x = x0; x < x1; x += 4) for (const q of [0.25, 0.75]) s.push({ box: [1.8, 0.01, 0.12], at: [x + 1, 0.018, z0 + (z1 - z0) * q], color: '#f6f1e7' })
  } else for (let x = x0; x < x1; x += 4) s.push({ box: [2, 0.01, 0.14], at: [x + 1, 0.018, cz], color: '#f6f1e7' })
  for (const z of [z0, z1]) s.push(slab(x0, z - 0.11, x1, z + 0.11, 0.06, '#cfcac0', 0.12))
  for (const x of zebras) {
    for (let z = z0 + 0.45; z < z1 - 0.2; z += 0.8) s.push({ box: [2.6, 0.01, 0.42], at: [x, 0.023, z], color: '#f6f1e7' })
  }
}
export function roadZ(s: ShapeItem[], x0: number, x1: number, z0: number, z1: number, zebras: number[]) {
  const cx = (x0 + x1) / 2
  s.push(slab(x0, z0, x1, z1, 0.006, '#868d9b'))
  for (let z = z0; z < z1; z += 4) s.push({ box: [0.14, 0.01, 2], at: [cx, 0.018, z + 1], color: '#f6f1e7' })
  for (const x of [x0, x1]) s.push(slab(x - 0.11, z0, x + 0.11, z1, 0.06, '#cfcac0', 0.12))
  for (const z of zebras) for (let x = x0 + 0.45; x < x1 - 0.2; x += 0.8) s.push({ box: [0.42, 0.01, 2.6], at: [x, 0.023, z], color: '#f6f1e7' })
}

// --- A few hand-made solids (no library has these shapes) ------------------------------------------------------------------
export const tube = (pts: Vec3[], r: number, seg = 120, radial = 12): BufferGeometry => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), seg, r, radial, false)
export const curvePoint = (pts: Vec3[], t: number) => {
  const c = new CatmullRomCurve3(pts.map((p) => new Vector3(...p)))
  return { p: c.getPointAt(t), dir: c.getTangentAt(t) }
}
export const lathe = (pts: [number, number][], seg = 24): BufferGeometry => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg)
/** A straight rope / cable between two points. */
export function rope(a: Vec3, b: Vec3, r: number, color: string): ShapeItem {
  const A = new Vector3(...a)
  const B = new Vector3(...b)
  return { geometry: new TubeGeometry(new CatmullRomCurve3([A, A.clone().lerp(B, 0.5), B]), 1, r, 4, false), color }
}
