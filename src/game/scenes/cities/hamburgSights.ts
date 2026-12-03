import { nearBusStop } from '../../../data/transit'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { modelShapes } from '../shared/models'
import { place } from '../shared/props'
import type { ShapeItem } from '../shared/Shapes'
import { kStall } from '../GermanyStreet/townProps'
import { bench, bin, deHouse, deRow, district, flowers, hedge, lantern, paintAll, put, rope, sign, slab, streetTable, tones, tree, type District } from './kit'
import { ALSTER, ARKADEN, CHILE, DOMFAIR, ELBE_Z, ELBTUNNEL, ELPHI, FISCH, FLEET, FLEET_BRIDGES, HBF, HH, HH_ROWS, HH_SPOTS, JUNGFERN, LANDUNG, LOMBARD, MICHEL, PIER, PLANTEN, POND, RATHAUS, REEPER, SPEICHER, STRAND, TUERME, WHEEL } from './hamburgLayout'

/** 1.51 The districts and sights of Hamburg (layout: hamburgLayout.ts). */

const BRICKS = ['#a87060', '#9a6555', '#b57d6a', '#8f5f50']
const COPPER = '#6fa893'

function hhFlag(d: District, x: number, z: number, h = 7, y = 0) {
  d.s.push({ cyl: [0.06, 0.08, h, 8], at: [x, y + h / 2, z], color: '#e9e9e9' })
  d.s.push({ box: [1.9, 1.3, 0.04], at: [x + 1.0, y + h - 0.8, z], color: '#d3202a' }, { box: [0.7, 0.6, 0.06], at: [x + 1.0, y + h - 0.85, z], color: '#ffffff' })
  for (const q of [-0.22, 0, 0.22]) d.s.push({ box: [0.14, 0.3, 0.06], at: [x + 1.0 + q, y + h - 0.45, z], color: '#ffffff' })
  if (!y) d.trunks.push([x, z])
}
function clock(d: District, x: number, y: number, z: number, r: number, rotY = 0, face = '#1f3a5c') {
  d.s.push({ group: [{ cyl: [r, r, 0.12, 24], rot: [Math.PI / 2, 0, 0], color: face }, { torus: [r, r * 0.09, 6, 24], at: [0, 0, 0.05], color: '#f2c14e' }, { box: [r * 0.09, r * 0.65, 0.06], at: [r * 0.06, r * 0.3, 0.1], rot: [0, 0, -0.3], color: '#f2c14e' }, { box: [r * 0.09, r * 0.5, 0.06], at: [-r * 0.18, r * 0.12, 0.1], rot: [0, 0, 1.0], color: '#f2c14e' }], at: [x, y, z], rot: [0, rotY, 0] })
}
const copperDome = (x: number, y: number, z: number, r: number): ShapeItem[] => [
  { sphere: [r, 18, 10, Math.PI / 2], at: [x, y, z], scale: [1, 1.25, 1], color: COPPER },
  { cyl: [r * 0.22, r * 0.3, r * 0.8, 8], at: [x, y + r * 1.5, z], color: '#5f9483' },
  { cyl: [0.03, r * 0.16, r * 1.1, 6], at: [x, y + r * 2.3, z], color: '#f2c14e' },
]

/** Home street, Rathaus, the Alster arcades, Chilehaus, Hauptbahnhof. */
export function centre(): District {
  const d = district()
  const s = d.s
  for (const r of HH_ROWS) {
    const reep = r.id === 'm2' || r.id === 'm3' || r.id === 'm4'
    const brick = r.id === 's1' || r.id === 's2'
    deRow(d, r, { styles: brick ? ['giebel', 'altbau', 'giebel'] : reep ? ['nachkrieg', 'altbau', 'nachkrieg'] : ['altbau', 'jugendstil', 'giebel'], walls: brick ? [...BRICKS, '#f2e6d0'] : ['#f6edd8', '#e9e2d4', '#f7f1e3', '#b5533f', '#dfe8ef', '#f2d0b4'] })
  }
  for (let x = -72, i = 0; x < 76; x += 9, i++) {
    if (Math.abs(x + 22) > 4 && x < -20 && !nearBusStop('hamburg', x, 0.6)) tree(d, x, 0.6, i + 811, 'linden', 0.95)
    if (Math.abs(x + 4.5 + 20) > 5 && Math.abs(x + 18) > 4 && !nearBusStop('hamburg', x + 4.5, 1.2)) lantern(d, x + 4.5, 1.2)
    if ((x > -58 || x < -62) && !nearBusStop('hamburg', x + 3, 12.9)) lantern(d, x + 3, 12.9)
    if (x > 26 && x < 46 && !nearBusStop('hamburg', x, 0.4)) tree(d, x, 0.4, i + 831, 'linden', 1.0)
  }
  // tram / bus stop
  const T = HH_SPOTS.tram
  s.push({ box: [3, 0.1, 1.1], at: [T.x, 2.5, T.z + 1.2], color: '#3a4a44' }, { box: [0.06, 2.4, 1.0], at: [T.x + 1.5, 1.25, T.z + 1.2], color: '#cfe8f6' }, { cyl: [0.05, 0.05, 2.8, 6], at: [T.x - 1.9, 1.4, T.z + 1.2], color: '#3a4a44' }, { cyl: [0.34, 0.34, 0.06, 20], at: [T.x - 1.9, 2.8, T.z + 1.2], rot: [Math.PI / 2, 0, 0], color: '#f4c400' })
  for (const q of [-1.4, 1.4]) s.push({ cyl: [0.05, 0.05, 2.5, 6], at: [T.x + q, 1.25, T.z + 1.6], color: '#3a4a44' })
  d.trunks.push([T.x - 1.9, T.z + 1.2], [T.x + 1.5, T.z + 1.4])
  bin(d, -43.2, -2.0)
  for (const [x, i] of [[-50.4, 1], [-34.4, 2]] as const) streetTable(d, x, -0.6, i, false)
  // Rathaus: the palace of the library with its own copper roof, a tall tower, arcades
  const R = RATHAUS
  put(d, 'sPalace', R.x, R.z, { h: 23, solid: [R.w / 2, R.d / 2], paint: { lambert3SG: COPPER, SM_PalaceSG: '#cdbb98', lambert8SG: '#8a7a62', lambert5SG: '#b5a584', lambert7SG: '#a3926e', lambert4SG: '#e0d2b2', lambert6SG: '#7f97a8' } })
  s.push({ box: [4.6, 24, 4.6], at: [R.x, 12, R.z + 3.4], color: '#c4b28e' })
  for (const y of [10, 16, 23.6]) s.push({ box: [5.2, 0.5, 5.2], at: [R.x, y, R.z + 3.4], color: '#a3926e' })
  for (const [k, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) s.push({ cyl: [0.05, 0.5, 2.6, 6], at: [R.x + k * 2.2, 25, R.z + 3.4 + q * 2.2], color: COPPER })
  s.push({ cyl: [0.3, 2.9, 10, 4], at: [R.x, 29, R.z + 3.4], rot: [0, Math.PI / 4, 0], color: COPPER }, { cyl: [0.02, 0.16, 3, 6], at: [R.x, 35, R.z + 3.4], color: '#f2c14e' })
  clock(d, R.x, 20, R.z + 5.75, 1.5)
  clock(d, R.x + 2.35, 20, R.z + 3.4, 1.3, Math.PI / 2)
  clock(d, R.x - 2.35, 20, R.z + 3.4, 1.3, -Math.PI / 2)
  sign(d, 6, 0.8, [R.x, 4.4, R.z + 7.4], 0, '#a3926e', '#2a2420', 'RATHAUS HAMBURG')
  for (const q of [-13, 13]) hhFlag(d, R.x + q, R.z + 8.6, 8)
  // Rathausmarkt
  for (const [x, z] of [[-8, -3], [16, -3]] as const) lantern(d, x, z)
  for (const [x, i] of [[-10.6, 1], [19, 2]] as const) {
    const st = kStall(i, i % 2 ? 'red' : 'green')
    if (st) s.push(place(st, [x, 0, -7.4], 0))
    d.solid.push([x, -7.4, 1.4, 1.2])
  }
  put(d, 'gCaravan', 12.4, -8.4, { scale: 0.8, rotY: Math.PI / 2, solid: [2.1, 0.9], paint: { c2: '#f4f1ea', c4: '#f4f1ea', c3: '#f39a2b', c1: '#1f3a5c' } })
  sign(d, 2.8, 0.5, [12.4, 2.7, -7.3], 0, '#1f3a5c', '#ffd23f', 'FISCHBRÖTCHEN')
  // Alsterarkaden: white arcades on the little canal, swans below
  const A = ARKADEN
  deHouse(d, 'palais', A.x, A.z, A.d, A.w, -Math.PI / 2, 851, { floors: 3, wall: '#f7f4ec', roof: '#8a8f96', shop: false })
  for (let k = 0; k < 5; k++) s.push({ torus: [0.9, 0.16, 6, 14, Math.PI], at: [A.x - A.w / 2 - 0.7, 2.4, A.z - 4.6 + k * 2.3], rot: [0, Math.PI / 2, 0], color: '#fbfaf4' }, { cyl: [0.16, 0.18, 2.4, 8], at: [A.x - A.w / 2 - 0.7, 1.2, A.z - 5.7 + k * 2.3], color: '#fbfaf4' })
  s.push({ box: [1.6, 0.3, A.d], at: [A.x - A.w / 2 - 0.5, 3.5, A.z], color: '#fbfaf4' })
  sign(d, 4, 0.6, [A.x, 4.0, A.z + A.d / 2 + 0.3], 0, '#f7f4ec', '#2a4a5c', 'ALSTERARKADEN')
  // Chilehaus: the brick ship — a wedge whose bow points east
  const C = CHILE
  const ex = [[-11, -4.6], [2, -4.6], [10.4, 3.6], [8.6, 4.4], [-11, 4.4]] as const
  for (let f = 0; f < 8; f++) {
    const k = f >= 6 ? 1 - (f - 5) * 0.1 : 1
    s.push({ geometry: prism(ex.map(([px, pz]) => [px * k, pz * k] as [number, number]), 2.3), at: [C.x, f * 2.3, C.z], color: BRICKS[0] })
    s.push({ geometry: prism(ex.map(([px, pz]) => [px * k * 1.015, pz * k * 1.015] as [number, number]), 0.22), at: [C.x, f * 2.3 + 2.2, C.z], color: f >= 5 ? '#d9cdb4' : '#7f5042' })
    for (let w = 0; w < 9; w++) if (f < 7) s.push({ box: [1.1, 1.2, 0.12], at: [C.x - 10 * k + w * 2.05 * k, f * 2.3 + 1.1, C.z + 4.42 * k], color: f ? '#5f7f8a' : '#3f5a66' })
  }
  s.push({ cyl: [0.1, 0.5, 2.6, 5], at: [C.x + 9, 15.6, C.z + 3.4], rot: [0, 0, 0.3], color: '#c9ccd2' })
  d.solid.push([C.x - 2, C.z, 9.4, 4.6], [C.x + 8.4, C.z + 3.0, 2.2, 1.6])
  sign(d, 4, 0.7, [C.x - 4, 2.9, C.z + 4.65], 0, '#7f5042', '#ffe9c8', 'CHILEHAUS')
  // Hauptbahnhof: brick end towers and the great steel-and-glass hall
  const H = HBF
  s.push({ box: [H.w, 4.4, H.d], at: [H.x, 2.2, H.z], color: '#c4a98a' })
  s.push({ cyl: [6.2, 6.2, H.w - 6, 24], at: [H.x, 4.4, H.z], rot: [0, 0, Math.PI / 2], color: '#9fb9c6' })
  for (let i = 0; i < 13; i++) s.push({ torus: [6.3, 0.16, 5, 20, Math.PI], at: [H.x - H.w / 2 + 3 + i * 2, 4.4, H.z], rot: [0, Math.PI / 2, 0], color: '#4f6a62' })
  for (const q of [-1, 1]) {
    s.push({ box: [4, 16, 4], at: [H.x + q * (H.w / 2 - 2), 8, H.z + H.d / 2 - 2], color: '#b08a6a' }, { cyl: [0.3, 3.2, 4, 4], at: [H.x + q * (H.w / 2 - 2), 18, H.z + H.d / 2 - 2], rot: [0, Math.PI / 4, 0], color: COPPER })
    clock(d, H.x + q * (H.w / 2 - 2), 13, H.z + H.d / 2 + 0.06, 1.2, 0, '#fffdf4')
  }
  for (let i = 0; i < 8; i++) {
    const m = modelShapes('kfWindowDoorRound', { paint: tones('#5b3a2a', '#e0c8a6') })
    if (m) s.push({ group: [{ group: m, scale: [2.4, 4 / 0.625, 0.6] }], at: [H.x - 8.6 + i * 2.45, 0, H.z + H.d / 2 - 0.1] })
  }
  d.solid.push([H.x, H.z, H.w / 2, H.d / 2])
  sign(d, 9, 1.1, [H.x, 5.2, H.z + H.d / 2 + 0.25], 0, '#ffffff', '#1f1f24', 'Hamburg Hauptbahnhof')
  sign(d, 1.3, 0.9, [H.x - 5.6, 5.2, H.z + H.d / 2 + 0.25], 0, '#d4202a', '#ffffff', 'DB')
  for (const q of [-8, 8]) lantern(d, H.x + q, -15.4)
  return d
}

/** A flat prism (x/z outline, height h, bottom at y 0). */
function prism(pts: [number, number][], h: number): BufferGeometry {
  const pos: number[] = []
  const quad = (a: number[], b: number[], c: number[], e: number[]) => pos.push(...a, ...b, ...c, ...a, ...c, ...e)
  // make the outline counter-clockwise seen from above (y up, z toward the viewer)
  let area = 0
  pts.forEach(([x, z], i) => {
    const [x2, z2] = pts[(i + 1) % pts.length]
    area += x * z2 - x2 * z
  })
  const p = area > 0 ? [...pts].reverse() : pts
  p.forEach(([x, z], i) => {
    const [x2, z2] = p[(i + 1) % p.length]
    quad([x, 0, z], [x2, 0, z2], [x2, h, z2], [x, h, z])
  })
  for (let i = 1; i < p.length - 1; i++) pos.push(p[0][0], h, p[0][1], p[i][0], h, p[i][1], p[i + 1][0], h, p[i + 1][1])
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return g
}

/** Binnenalster with the fountain and swans, Jungfernstieg, Lombardsbrücke, Außenalster. */
export function alster(): District {
  const d = district()
  const s = d.s
  const cx = (ALSTER.x0 + ALSTER.x1) / 2
  const cz = (ALSTER.z0 + ALSTER.z1) / 2
  // the Alster fountain
  d.fountains.push({ x: cx, z: cz, basinY: 0.02, basinR: 4, bowlY: 0.2, bowlR: 1.2, topY: 0.2, jet: 9 })
  for (const [dx, dz, r] of [[-12, 6, 0.6], [-10.6, 7, 1.0], [10, 8, 2.4], [11.6, 7.4, 2.0], [6, -8, -1], [-17, -4, 0.2], [16, 2, 3]] as const) put(d, 'gSwan', cx + dx, cz + dz, { h: 1.3, y: -0.5, rotY: r, paint: { c0: '#1e2127', c1: '#f4f4f0', c2: '#f39a2b', c3: '#ffffff' } })
  put(d, 'gSteamer', cx - 16, cz + 9.6, { scale: 0.55, y: -0.5, rotY: 0.04, paint: { '08___Default': '#ffffff', '02___Default': '#d3202a' } })
  // Jungfernstieg: steps to the water, the pavilion, trees, lamps, benches
  for (let k = 0; k < 3; k++) s.push(slab(ALSTER.x0 + 4, JUNGFERN.z0 - 0.4 + k * 0.5, ALSTER.x1 - 4, JUNGFERN.z0 + 0.1 + k * 0.5, 0.02 + k * 0.03, '#cfc8bb', 0.06))
  for (const rx of [ALSTER.x0 - 0.2, ALSTER.x1 + 0.2])
    for (let z = ALSTER.z0; z < ALSTER.z1; z += 2) s.push({ box: [0.08, 0.06, 2], at: [rx, 0.95, z + 1], color: '#3a4a44' }, { cyl: [0.05, 0.06, 1, 6], at: [rx, 0.5, z], color: '#3a4a44' })
  for (let x = ALSTER.x0; x < ALSTER.x1; x += 2) s.push({ box: [2, 0.06, 0.08], at: [x + 1, 0.95, ALSTER.z1 + 0.2], color: '#3a4a44' }, { cyl: [0.05, 0.06, 1, 6], at: [x, 0.5, ALSTER.z1 + 0.2], color: '#3a4a44' })
  for (let x = ALSTER.x0 + 3, i = 0; x < ALSTER.x1; x += 8, i++) {
    tree(d, x, JUNGFERN.z0 + 2.2, i + 860, 'linden', 1.15)
    lantern(d, x + 4, JUNGFERN.z0 + 2.2)
    if (i % 2) bench(d, x + 2, JUNGFERN.z0 + 3.6, Math.PI)
  }
  put(d, 'gHotdogCart', 32, -29.6, { h: 2.5, rotY: 0.4, solid: [0.9, 0.8] })
  // Lombardsbrücke: a stone bridge with lamps between the two lakes
  for (const z of [LOMBARD.z0 + 0.2, LOMBARD.z1 - 0.2]) {
    s.push({ box: [ALSTER.x1 - ALSTER.x0, 1, 0.35], at: [cx, 0.5, z], color: '#cfc4ac' })
    d.solid.push([cx, z, (ALSTER.x1 - ALSTER.x0) / 2, 0.22])
    for (let x = ALSTER.x0 + 4; x < ALSTER.x1; x += 9) {
      s.push({ cyl: [0.07, 0.12, 4, 8], at: [x, 2, z], color: '#2f4a40' })
      for (const q of [-0.5, 0, 0.5]) d.glow.push({ sphere: [0.17, 8, 6], at: [x + q, 4 + (q ? 0 : 0.35), z], color: '#ffe7a8' })
      d.lamps.push([x, z, 3.8])
    }
  }
  // Außenalster: sailing boats, trees along the shore, villas
  for (const [x, z, r, k] of [[0, -80, 0.4, 6.4], [12, -88, 2.0, 7], [24, -79, 1.2, 6], [34, -92, 0.2, 7.4], [6, -97, 2.6, 7], [44, -84, 1.7, 6.6], [52, -96, 0.9, 7]] as const) put(d, 'sSailboat', x, z, { h: k, y: -0.6, rotY: r })
  for (const [x, z, r] of [[-6, -76, 0.6], [-4.8, -77, 1.4], [30, -74, 2.2]] as const) put(d, 'gSwan', x, z, { h: 1.3, y: -0.5, rotY: r, paint: { c0: '#1e2127', c1: '#f4f4f0', c2: '#f39a2b', c3: '#ffffff' } })
  return d
}

/** Reeperbahn, Dancing Towers, the Hamburger Dom fair. */
export function stPauli(): District {
  const d = district()
  const s = d.s
  const mz = (REEPER.z0 + REEPER.z1) / 2
  const neon: [string, string, string, number][] = [['REEPERBAHN', '#ff4fa0', '#1a1026', -24], ['ST. PAULI', '#ffd23f', '#1a1026', -36], ['LIVE MUSIK', '#5ad1ff', '#10182a', -50], ['HERZ VON ST. PAULI', '#ff5a4a', '#2a1010', -66]]
  neon.forEach(([t, fg, bg, x]) => {
    sign(d, 5, 1.1, [x, 6.4, REEPER.z0 - 4.6], 0, bg, fg, t, undefined, fg)
    d.glow.push({ box: [5.1, 0.08, 0.08], at: [x, 7.05, REEPER.z0 - 4.5], color: fg }, { box: [5.1, 0.08, 0.08], at: [x, 5.75, REEPER.z0 - 4.5], color: fg }, { box: [0.1, 3, 0.5], at: [x + 4.4, 8, REEPER.z0 - 4.6], color: fg })
  })
  // the arch of Große Freiheit over the street's end
  for (const z of [mz - 4.4, mz + 4.4]) {
    s.push({ cyl: [0.14, 0.16, 6, 8], at: [-21, 3, z], color: '#5d2f6a' })
    d.trunks.push([-21, z])
  }
  s.push({ torus: [4.4, 0.16, 6, 30, Math.PI], at: [-21, 6, mz], rot: [0, Math.PI / 2, 0], scale: [1, 0.5, 1], color: '#5d2f6a' })
  sign(d, 7, 1.1, [-21, 6.4, mz], Math.PI / 2, '#1a1026', '#ff4fa0', 'GROSSE FREIHEIT', undefined, '#ffd23f')
  for (let k = 0; k <= 16; k++) d.glow.push({ sphere: [0.14, 6, 5], at: [-21, 6 + Math.sin((k / 16) * Math.PI) * 2.2, mz + Math.cos((k / 16) * Math.PI) * 4.4], color: ['#ff4fa0', '#ffd23f', '#5ad1ff'][k % 3] })
  // Beatles-Platz: a vinyl record in the paving and five steel silhouettes
  s.push({ cyl: [4, 4, 0.02, 40], at: [-44, 0.022, mz], color: '#2a2a30' }, { cyl: [1.3, 1.3, 0.024, 28], at: [-44, 0.024, mz], color: '#d4473b' })
  for (const r of [2, 2.6, 3.2]) s.push({ torus: [r, 0.03, 3, 40], at: [-44, 0.034, mz], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.2], color: '#4a4a52' })
  for (let k = 0; k < 5; k++) {
    const x = -46.6 + k * 1.3
    put(d, 'sStatueRobe', x, mz - 4.9, { h: 1.9, paint: tones('#8d95a0', '#e9eef2'), solid: [0.35, 0.3] })
    s.push({ box: [0.9, 0.12, 0.06], at: [x + 0.1, 1.1, mz - 4.5], rot: [0, 0, 0.4], color: '#c9ced8' })
  }
  // bars' tables, lanterns
  for (const [x, i] of [[-28, 1], [-34, 2], [-56, 3], [-62, 0], [-70, 1]] as const) streetTable(d, x, REEPER.z1 - 1.8, i, i % 2 === 0)
  for (let x = -72; x < -22; x += 9) lantern(d, x, REEPER.z0 + 0.4)
  put(d, 'gCaravan', HH_SPOTS.kiosk.x, HH_SPOTS.kiosk.z - 2.4, { scale: 0.85, rotY: Math.PI / 2, solid: [2.2, 1.0], paint: { c2: '#f4f1ea', c4: '#f4f1ea', c3: '#d4473b', c1: '#2a2a30' } })
  sign(d, 3, 0.6, [HH_SPOTS.kiosk.x, 2.9, HH_SPOTS.kiosk.z - 1.3], 0, '#d4473b', '#ffe08a', 'DÖNER · CURRYWURST')
  // the Dancing Towers (two glass towers with a kink in the hip)
  const T = TUERME
  for (const [q, lean] of [[-2.6, 1], [2.8, -1]] as const) {
    s.push({ box: [4.6, 14, 5], at: [T.x + q + lean * 0.5, 7, T.z], rot: [0, 0, -lean * 0.07], color: '#7f97a8' })
    s.push({ box: [4.6, 16, 5], at: [T.x + q + lean * 0.4, 21.4, T.z], rot: [0, 0, lean * 0.08], color: '#8fa9ba' })
    for (let y = 1.4; y < 28; y += 2) s.push({ box: [4.72, 0.16, 5.12], at: [T.x + q + lean * (y < 14 ? 0.2 + y * 0.05 : 1.2 - (y - 14) * 0.09), y, T.z], color: '#e3edf3' })
  }
  d.solid.push([T.x, T.z, 5, 2.8])
  sign(d, 4.4, 0.6, [T.x, 2.2, T.z - 2.9], Math.PI, '#2a3240', '#ffffff', 'TANZENDE TÜRME')
  // Hamburger Dom: the fair
  put(d, 'sFerris', WHEEL.x, WHEEL.z, { h: 26, solid: [8, 2.4], paint: { c0: '#d4202a', c1: '#f4f4f0' } })
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2
    d.glow.push({ sphere: [0.22, 8, 6], at: [WHEEL.x + Math.cos(a) * 11, 13.1 + Math.sin(a) * 11, WHEEL.z + 1.2], color: ['#ff5a6a', '#ffd23f', '#5ad1ff', '#9bff8a'][k % 4] })
  }
  put(d, 'gBigTop', -32, -84, { h: 10, solid: [3, 3] })
  put(d, 'gBigTop', -70, -86, { h: 7, solid: [2.1, 2.1], paint: { mat8: '#2f6fd0' } })
  for (const [x, z, c] of [[-70, -66, '#f4c04e'], [-64, -66, '#3fae72'], [-40, -66, '#e0457b'], [-34, -66, '#4f86d9'], [-28, -66, '#f39a2b']] as const) put(d, 'sBooth', x, z, { h: 2.7, solid: true, paint: { mat8: c } })
  put(d, 'sBalloon', -40, -90, { h: 10 })
  d.solid.push([-40, -90, 0.8, 0.8])
  for (const [x, z] of [[-66, -74], [-38, -74], [-44, -70], [-58, -70]] as const) lantern(d, x, z)
  sign(d, 6.4, 1.2, [-52, 4.6, DOMFAIR.z1 - 0.8], 0, '#d4202a', '#ffe08a', 'HAMBURGER DOM', 'Volksfest auf dem Heiligengeistfeld')
  for (const q of [-3.4, 3.4]) {
    s.push({ cyl: [0.14, 0.16, 4.4, 8], at: [-52 + q, 2.2, DOMFAIR.z1 - 0.9], color: '#8f1f2f' })
    d.trunks.push([-52 + q, DOMFAIR.z1 - 0.9])
  }
  put(d, 'gHotdogCart', -46, -65.4, { h: 2.5, rotY: 0.2, solid: [0.9, 0.8] })
  for (const [x, z, i] of [[-74, -78, 1], [-22, -90, 2], [-22, -72, 3], [-62, -92, 4]] as const) tree(d, x, z, i + 880, 'linden', 1.2, false)
  return d
}

/** Planten un Blomen: greenhouse, ponds, flower beds — with the swings, kiosk and Gerda's bench. */
export function planten(): District {
  const d = district()
  const s = d.s
  s.push({ cyl: [1.06, 1.06, 0.06, 32], at: [POND.x, 0.03, POND.z], scale: [POND.rx, 1, POND.rz], color: '#cfc8bb' }, { cyl: [1, 1, 0.07, 32], at: [POND.x, 0.04, POND.z], scale: [POND.rx, 1, POND.rz], color: '#7fbccf' })
  d.solid.push([POND.x, POND.z, POND.rx - 0.6, POND.rz - 0.4])
  for (const [dx, dz, r] of [[-2, 0.6, 0.4], [1.2, -0.8, 2], [2.6, 0.9, -1]] as const) put(d, 'gDuck', POND.x + dx, POND.z + dz, { h: 0.5, y: -0.08, rotY: r })
  for (const dx of [-3.6, 3.4]) put(d, 'lilypad', POND.x + dx, POND.z + 1, { h: 0.2, maxW: 1.1, y: 0.06 })
  put(d, 'sLotus', POND.x - 3.4, POND.z + 1.0, { scale: 0.07, y: 0.1, paint: paintAll('#ff8fc0') })
  put(d, 'gGreenhouse', 69.4, -56, { h: 7, maxW: 8, solid: [3.8, 3.8], paint: paintAll('#cfe8ee') })
  for (let k = 0; k < 5; k++) put(d, ['palm1', 'plant2', 'bush1', 'palm3', 'plant4'][k], 67.6 + k * 0.9, -55 - (k % 2) * 1.4, { h: 2.4, maxW: 1.6 })
  sign(d, 5, 0.7, [60, 2.6, PLANTEN.z1 + 0.4], 0, '#3f7d5c', '#ffffff', 'PLANTEN UN BLOMEN')
  for (const q of [-2, 2]) s.push({ cyl: [0.06, 0.07, 2.3, 6], at: [60 + q, 1.15, PLANTEN.z1 + 0.3], color: '#8a7a62' })
  hedge(d, PLANTEN.x0, PLANTEN.z1 + 0.2, 55.4, PLANTEN.z1 + 0.2)
  hedge(d, 64.6, PLANTEN.z1 + 0.2, PLANTEN.x1, PLANTEN.z1 + 0.2)
  for (const [x, z, n] of [[50, -41.6, 5], [70, -41.6, 5], [62, -60, 4]] as const)
    for (let k = 0; k < n; k++) flowers(d, x - 2.4 + k * 1.2, z, k + Math.round(x), 0.8)
  for (const [x, z, i] of [[46, -60, 1], [46, -44, 2], [73.6, -46, 3], [52, -60.6, 4], [45.6, -52, 5], [74, -39, 6]] as const) tree(d, x, z, i + 900, i % 2 ? 'willow' : 'blossom', 1.2, false)
  // swings
  for (const q of [-1.6, 1.6]) for (const k of [-0.5, 0.5]) s.push({ cyl: [0.06, 0.06, 2.7, 6], at: [66 + q, 1.3, -46 + k], rot: [k > 0 ? -0.3 : 0.3, 0, 0], color: '#8a5a32' })
  s.push({ cyl: [0.06, 0.06, 3.4, 6], at: [66, 2.6, -46], rot: [0, 0, Math.PI / 2], color: '#8a5a32' })
  for (const q of [-0.8, 0.8]) {
    for (const k of [-0.2, 0.2]) s.push({ cyl: [0.015, 0.015, 2, 4], at: [66 + q + k, 1.55, -46], color: '#3a3a40' })
    s.push({ box: [0.5, 0.05, 0.25], at: [66 + q, 0.55, -46], color: '#d4473b' })
  }
  d.solid.push([66, -46, 1.8, 0.3])
  put(d, 'sBooth', 60, -57, { h: 2.7, paint: { mat8: '#3f7d5c' }, solid: [1.5, 0.8] })
  sign(d, 2.8, 0.5, [60, 2.85, -56.2], 0, '#f4c04e', '#5b4636', 'KIOSK AM SEE')
  put(d, 'sVendor', 50.6, -42.2 - 3.4, { h: 2.4, rotY: 0.2, solid: [1.1, 1.0] })
  bench(d, 55, -54.8, 0)
  bench(d, 61.6, -49.6, -Math.PI / 2)
  for (const [x, z] of [[56.4, -41.4], [63.4, -52], [49, -55]] as const) lantern(d, x, z)
  for (const tx of [44, 66]) tree(d, tx, -33.4, tx + 930, 'linden', 1.1)
  for (const tx of [52, 74]) lantern(d, tx, -33.4)
  return d
}

/** Michel, Speicherstadt with its canals, the Fischmarkt hall. */
export function speicher(): District {
  const d = district()
  const s = d.s
  // St. Michaelis
  put(d, 'gChurchTower', MICHEL.x, MICHEL.z, { h: 30, solid: [11.6, 4.6], paint: { c0: '#7a4a3a', c1: '#5f9483', c2: '#2f4f6a', c3: '#8a7a62', c4: '#f4ead2', c5: '#b5604a' } })
  sign(d, 5, 0.7, [MICHEL.x - 4, 3.6, MICHEL.z + 5], 0, '#f4ead2', '#5b3a2a', 'ST. MICHAELIS · „MICHEL“')
  for (const [x, z, i] of [[-59, 17, 1], [-38, 17, 2], [-36, 34, 3]] as const) tree(d, x, z, i + 940, 'linden', 1.2)
  for (const [x, z] of [[-54, 32], [-42, 32]] as const) {
    lantern(d, x, z)
    bench(d, x + 4, z + 1.6, Math.PI)
  }
  put(d, 'sStatueRobe', -58, 31, { h: 2.6, paint: tones('#3a4a44', '#8fae9f'), solid: [0.6, 0.6] })
  // Speicherstadt: two lines of tall brick warehouses with copper roofs and winch gables, a canal between them
  const row = (x0: number, x1: number, front: number, face: 1 | -1, seed: number) => {
    // two thin rows back to back, so the street side has windows too
    deRow(d, { id: `sp${seed}`, axis: 'x', a0: x0, a1: x1, front, face, depth: 3.5, seed }, { styles: ['giebel', 'palais', 'giebel', 'altbau'], walls: BRICKS, roof: COPPER, floors: 5 })
    deRow(d, { id: `sq${seed}`, axis: 'x', a0: x0, a1: x1, front: front - face * 7, face: face === 1 ? -1 : 1, depth: 3.5, seed: seed + 40 }, { styles: ['altbau', 'palais', 'giebel'], walls: BRICKS, roof: COPPER, floors: 5 })
    for (let x = x0 + 4; x < x1 - 2; x += 8) {
      // the winch beam under the gable, a loading door on every floor
      s.push({ box: [0.3, 0.3, 1.6], at: [x, 14.2, front + face * 0.8], color: '#3a4a44' }, rope([x, 14.1, front + face * 1.4], [x, 11, front + face * 1.4], 0.03, '#2a2a2a'), { box: [0.5, 0.5, 0.5], at: [x, 10.8, front + face * 1.4], color: '#b98a5a' })
      for (const y of [4.4, 7.4, 10.4]) s.push({ box: [1.3, 1.9, 0.12], at: [x, y, front + face * 0.1], color: '#4f7f6a' })
    }
  }
  row(13.4, 37.6, FLEET.z0, 1, 701)
  row(43.4, 65.6, FLEET.z0, 1, 702)
  row(13.4, 37.6, FLEET.z1, -1, 703)
  row(43.4, 65.6, FLEET.z1, -1, 704)
  // quay walls, bridges (iron arches), a barge, lamps
  for (const z of [FLEET.z0 + 0.1, FLEET.z1 - 0.1]) s.push({ box: [SPEICHER.x1 - SPEICHER.x0 + 30, 1, 0.4], at: [60, -0.5, z], color: '#7a4a3a' })
  for (const [x0, x1] of FLEET_BRIDGES) {
    for (const x of [x0 + 0.15, x1 - 0.15]) {
      s.push({ torus: [5.6, 0.18, 6, 24, Math.PI * 0.62], at: [x, -2.8, (FLEET.z0 + FLEET.z1) / 2], rot: [0, Math.PI / 2, Math.PI * 0.19], color: '#4f7f6a' }, { box: [0.2, 0.9, FLEET.z1 - FLEET.z0], at: [x, 0.45, (FLEET.z0 + FLEET.z1) / 2], color: '#5f8f7a' })
      d.solid.push([x, (FLEET.z0 + FLEET.z1) / 2, 0.2, (FLEET.z1 - FLEET.z0) / 2])
    }
  }
  put(d, 'gTugOld', 26, 32.6, { scale: 0.62, y: -0.8, rotY: 0.03 })
  put(d, 'sFishingBoat', 54, 32.4, { scale: 0.9, y: -0.7, rotY: 0.06 })
  // Wasserschloss at the fork of the canal
  deHouse(d, 'giebel', 73, 32.5, 5, 5, 0, 711, { floors: 4, wall: BRICKS[2], roof: COPPER, shop: false })
  s.push({ cyl: [1.1, 1.2, 12, 10], at: [72, 6, 34.6], color: BRICKS[0] }, { cyl: [0.05, 1.5, 4, 10], at: [72, 14, 34.6], color: COPPER })
  for (const x of [10.4, 40.5, 68.5]) lantern(d, x, 20.6)
  for (const x of [10.4, 40.5]) lantern(d, x, 44)
  sign(d, 5, 0.8, [40.5, 3.0, 19.6], 0, BRICKS[1], '#ffe9c8', 'SPEICHERSTADT', 'UNESCO-Welterbe')
  for (const q of [-2, 2]) s.push({ cyl: [0.07, 0.08, 2.7, 6], at: [40.5 + q, 1.35, 19.5], color: '#4f7f6a' })
  for (const [x, i] of [[20, 1], [30, 2], [52, 3], [60, 0]] as const) streetTable(d, x, 19.4, i, i % 2 === 0)
  // Fischmarkt: the auction hall + flea market
  deHouse(d, 'palais', (FISCH.x0 + FISCH.x1) / 2, 20, 14, 9, 0, 721, { floors: 2, wall: BRICKS[0], roof: '#5f7f8a', shop: false })
  s.push(...copperDome((FISCH.x0 + FISCH.x1) / 2, 8.8, 20, 2.8))
  sign(d, 6, 0.8, [(FISCH.x0 + FISCH.x1) / 2, 4.4, 24.9], 0, '#1f3a5c', '#ffffff', 'FISCHAUKTIONSHALLE', 'Fischmarkt · So 5–9:30')
  for (const [x, i] of [[-73, 1], [-64.6, 2]] as const) {
    const st = kStall(i + 4, i % 2 ? 'green' : 'red', ['#4f86d9', '#f4c04e'][i - 1])
    if (st) s.push(place(st, [x, 0, 28.6], 0))
    d.solid.push([x, 28.6, 1.4, 1.2])
  }
  for (const q of [-1.7, 1.7]) {
    const t = modelShapes('ktStall', { paint: (_m, c) => (parseInt(c.slice(1, 3), 16) > 150 ? '#a07a52' : c) })
    if (t) s.push(place([{ group: t, scale: [1.3, 2.05, 1.6] }], [HH_SPOTS.flea.x + q, 0, HH_SPOTS.flea.z - 1.2], Math.PI / 2))
    for (let i = 0; i < 4; i++) s.push({ box: [0.3, 0.14 + (i % 2) * 0.12, 0.3], at: [HH_SPOTS.flea.x + q - 0.5 + i * 0.34, 0.88, HH_SPOTS.flea.z - 1.2], color: ['#a9d6ff', '#ffe08a', '#ff9fb2', '#a8e6cf'][i] })
  }
  d.solid.push([HH_SPOTS.flea.x, HH_SPOTS.flea.z - 1.2, 2.9, 0.5])
  return d
}

/** Elbphilharmonie: the brick warehouse below, the glass wave above. */
export function elphi(): District {
  const d = district()
  const s = d.s
  const E = ELPHI
  // brick base with rows of small square windows (library modules on the front)
  s.push({ box: [E.w, 11, E.d], at: [E.x, 5.5, E.z], color: '#9a6555' })
  for (let y = 1.4; y < 10.5; y += 1.8) {
    for (let k = 0; k < 14; k++) s.push({ box: [0.6, 0.7, 0.1], at: [E.x - E.w / 2 + 1.2 + k * 1.52, y, E.z + E.d / 2 + 0.02], color: '#4a2a22' })
    for (let k = 0; k < 8; k++) for (const q of [-1, 1]) s.push({ box: [0.1, 0.7, 0.6], at: [E.x + (q * E.w) / 2, y, E.z - E.d / 2 + 1 + k * 1.45], color: '#4a2a22' })
  }
  s.push({ box: [E.w + 0.3, 0.5, E.d + 0.3], at: [E.x, 11.2, E.z], color: '#e9e6df' })
  // the plaza gap, then the glass body with its wave roof (a height field)
  s.push({ box: [E.w - 2, 1.4, E.d - 2], at: [E.x, 12.1, E.z], color: '#c9b48a' })
  const top = (u: number, v: number) => 24 + 3.4 * Math.abs(Math.sin(u * Math.PI * 2.0 + 0.5)) ** 0.8 * (0.75 + 0.25 * v) + (u < 0.18 ? (0.18 - u) * 26 : 0) + (u > 0.9 ? (u - 0.9) * 18 : 0) - 2.2 * v
  const N = 28
  const M = 6
  const roof: number[] = []
  const wall: number[] = []
  const P = (i: number, j: number): [number, number, number] => [(i / N - 0.5) * E.w, top(i / N, j / M), (j / M - 0.5) * E.d]
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = P(i, j)
      const b = P(i + 1, j)
      const c = P(i + 1, j + 1)
      const e = P(i, j + 1)
      roof.push(...a, ...e, ...c, ...a, ...c, ...b)
    }
    for (const [j, flip] of [[M, 1], [0, 0]] as const) {
      const a = P(i, j)
      const b = P(i + 1, j)
      const a0 = [a[0], 12.8, a[2]]
      const b0 = [b[0], 12.8, b[2]]
      if (flip) wall.push(...a0, ...b0, ...b, ...a0, ...b, ...a)
      else wall.push(...b0, ...a0, ...a, ...b0, ...a, ...b)
    }
  }
  for (let j = 0; j < M; j++)
    for (const [i, flip] of [[0, 1], [N, 0]] as const) {
      const a = P(i, j)
      const b = P(i, j + 1)
      const a0 = [a[0], 12.8, a[2]]
      const b0 = [b[0], 12.8, b[2]]
      if (flip) wall.push(...a0, ...b0, ...b, ...a0, ...b, ...a)
      else wall.push(...b0, ...a0, ...a, ...b0, ...a, ...b)
    }
  const geo = (arr: number[]) => {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(arr, 3))
    g.computeVertexNormals()
    return g
  }
  s.push({ geometry: geo(wall), at: [E.x, 0, E.z], color: '#a9cbdc', grad: [0.82, 1.12] }, { geometry: geo(roof), at: [E.x, 0, E.z], color: '#f2f6f8' })
  // glass panels: curved bubbles and lines
  for (let k = 0; k <= 14; k++) s.push({ box: [0.08, 10, 0.1], at: [E.x - E.w / 2 + (k * E.w) / 14, 18, E.z + E.d / 2 + 0.03], color: '#dfeaf0' })
  for (let y = 14; y < 23; y += 1.5) {
    s.push({ box: [E.w, 0.08, 0.1], at: [E.x, y, E.z + E.d / 2 + 0.03], color: '#dfeaf0' })
    for (let k = 0; k < 14; k++) if ((k * 7 + Math.round(y * 3)) % 4 === 0) s.push({ sphere: [0.42, 10, 8], at: [E.x - E.w / 2 + 0.8 + (k * E.w) / 14, y + 0.7, E.z + E.d / 2], scale: [1, 1.2, 0.35], color: '#5f8faa' })
  }
  for (let k = 0; k < 10; k++) d.glow.push({ box: [1, 0.5, 0.06], at: [E.x - 9 + k * 2, 12.2, E.z + E.d / 2 - 0.9], color: '#ffe9b0' })
  d.solid.push([E.x, E.z, E.w / 2, E.d / 2])
  sign(d, 8, 1.0, [E.x, 10.4, E.z + E.d / 2 + 0.2], 0, '#7a4a3c', '#ffffff', 'ELBPHILHARMONIE', 'Hamburg')
  // quay: cranes, bollards, benches
  for (const [x, r] of [[21, 0.4], [50.6, 2.4]] as const) put(d, 'gHarborCrane', x, 52.4, { h: 13, rotY: r, solid: [1.6, 1.6] })
  for (let x = 12; x < 54; x += 3) s.push({ cyl: [0.2, 0.26, 0.55, 8], at: [x, 0.28, ELBE_Z - 0.8], color: '#2a3240' })
  for (const x of [15, 24.6]) bench(d, x, 57.6, 0)
  for (const x of [12, 18, 49]) lantern(d, x, 58.6)
  for (const [x, z, c] of [[8.6, 47.4, '#2f6fd0'], [8.6, 51, '#d4473b'], [15, 47, '#3fae72']] as const) put(d, 'gContainer', x, z, { scale: 0.9, rotY: 0.02, solid: true, paint: { Red: c } })
  put(d, 'gContainer', 8.6, 47.4, { scale: 0.9, y: 2.64, rotY: 0.04, paint: { Red: '#f39a2b' } })
  return d
}

/** Landungsbrücken, the old Elbe tunnel, museum ships, the Elbstrand with the lighthouse. */
export function harbour(): District {
  const d = district()
  const s = d.s
  const L = LANDUNG
  // the long stone station: arcades of library modules, two towers with copper domes
  const n = 16
  for (let i = 0; i < n; i++) {
    const m = modelShapes('kfHighTopRound', { paint: tones('#5f7f8a', '#d9c7a0') })
    if (m) s.push({ group: [{ group: m, scale: [L.w / n, 5 / 0.625, L.d] }], at: [L.x - L.w / 2 + (i + 0.5) * (L.w / n), 0, L.z] })
  }
  s.push({ box: [L.w + 0.6, 0.4, L.d + 0.8], at: [L.x, 5.2, L.z], color: '#b5a584' }, { box: [L.w, 1.4, L.d - 1], at: [L.x, 6, L.z], color: COPPER })
  d.solid.push([L.x, L.z, L.w / 2, L.d / 2])
  for (const q of [-1, 1]) {
    const tx = L.x + q * (L.w / 2 - 3)
    s.push({ box: [4.6, 15, 4.6], at: [tx, 7.5, L.z], color: '#cdbb98' })
    for (const y of [6, 11, 15]) s.push({ box: [5.1, 0.4, 5.1], at: [tx, y, L.z], color: '#b5a584' })
    s.push(...copperDome(tx, 15.2, L.z, 2.4))
    clock(d, tx, 13, L.z + 2.36, 1.2)
    clock(d, tx, 13, L.z - 2.36, 1.2, Math.PI)
  }
  sign(d, 9, 1.0, [L.x, 6.2, L.z + L.d / 2 + 0.1], 0, '#1f3a5c', '#ffffff', 'ST. PAULI LANDUNGSBRÜCKEN')
  // the Elbe tunnel's domed hall
  const T = ELBTUNNEL
  s.push({ cyl: [5.4, 5.6, 6, 28], at: [T.x, 3, T.z], color: '#cdbb98' }, { cyl: [5.8, 5.8, 0.5, 28], at: [T.x, 6.2, T.z], color: '#b5a584' })
  s.push(...copperDome(T.x, 6.4, T.z, 5))
  for (let k = 0; k < 10; k++) s.push({ box: [1, 2.6, 0.14], at: [T.x + Math.sin((k / 10) * 6.28) * 5.5, 3, T.z + Math.cos((k / 10) * 6.28) * 5.5], rot: [0, (k / 10) * 6.28, 0], color: '#4a5a62' })
  d.solid.push([T.x, T.z, 4.8, 4.8])
  sign(d, 4.6, 0.8, [T.x, 5.0, T.z + 5.7], 0, '#1f3a5c', '#ffffff', 'ALTER ELBTUNNEL', 'seit 1911')
  // the pontoon with sausage, ferries and the museum ships
  for (let x = PIER.x0 + 4; x < PIER.x1; x += 8) lantern(d, x, PIER.z0 + 1.0)
  for (let x = PIER.x0; x < PIER.x1; x += 2) s.push({ box: [2, 0.06, 0.08], at: [x + 1, 0.95, PIER.z1 - 0.2], color: '#e9ecef' }, { cyl: [0.05, 0.06, 1, 6], at: [x, 0.5, PIER.z1 - 0.2], color: '#e9ecef' })
  for (const x of [PIER.x0 + 0.2, PIER.x1 - 0.2]) s.push({ box: [0.08, 0.06, PIER.z1 - PIER.z0], at: [x, 0.95, (PIER.z0 + PIER.z1) / 2], color: '#e9ecef' })
  put(d, 'gCaravan', -24, 61, { scale: 0.8, rotY: Math.PI / 2, solid: [2.1, 0.9], paint: { c2: '#1f3a5c', c4: '#f4f1ea', c3: '#ffd23f', c1: '#1f3a5c' } })
  sign(d, 3, 0.6, [-24, 2.9, 62.1], 0, '#1f3a5c', '#ffd23f', 'FISCHBRÖTCHEN')
  for (const [x, i] of [[-30, 1], [-18.6, 2], [-46, 3]] as const) streetTable(d, x, 62.8, i)
  put(d, 'gTallShip', -42, 72, { scale: 1.1, y: -1.2, rotY: Math.PI / 2, paint: { Wood: '#4f7f5a', DarkWood: '#3a5f48', DarkRed: '#8f2f2f' } })
  sign(d, 3.4, 0.6, [-42, 1.9, PIER.z1 - 0.4], Math.PI, '#3a5f48', '#ffffff', 'RICKMER RICKMERS')
  put(d, 'gSteamer', -20, 71, { scale: 0.95, y: -0.7, rotY: 0.02 })
  put(d, 'gSubmarine', -70, 67, { scale: 0.75, y: -1.6, rotY: Math.PI / 2 })
  sign(d, 3.2, 0.6, [-70, 1.9, ELBE_Z - 1], Math.PI, '#2a3240', '#ffffff', 'U-434 MUSEUM')
  put(d, 'gTug', 4, 66, { scale: 0.8, y: -0.6, rotY: 0.3 })
  // Elbe railing west and east of the pontoon, trees
  for (let x = HH.minX; x < STRAND.x0; x += 2) {
    if (x > PIER.x0 - 2 && x < PIER.x1) continue
    s.push({ box: [2, 0.06, 0.08], at: [x + 1, 0.95, ELBE_Z - 0.3], color: '#e9ecef' }, { cyl: [0.05, 0.06, 1, 6], at: [x, 0.5, ELBE_Z - 0.3], color: '#e9ecef' })
  }
  for (let x = -54, i = 0; x < 6; x += 9, i++) {
    lantern(d, x, 53)
    if (i % 2) bench(d, x + 4, 56.4, 0)
  }
  hhFlag(d, -10, 57, 8)
  // Elbstrand: sand, the lighthouse, seals, beach chairs (Strandkörbe)
  put(d, 'gLighthouse', 72, 51, { h: 15, solid: [2.2, 2.2] })
  put(d, 'gSeal', 66, 56.4, { scale: 1.1, rotY: 0.6, paint: tones('#4a5560', '#b6c6cd') })
  put(d, 'gSeal', 64, 57.4, { scale: 0.9, rotY: 1.6, paint: tones('#4a5560', '#b6c6cd') })
  for (const [x, z, c] of [[58, 50, '#2f6fd0'], [61.6, 52.6, '#d4473b'], [64.6, 49.6, '#3fae72']] as const) {
    s.push({ box: [1.5, 1.7, 1.0], at: [x, 0.85, z], color: '#e6d3a8' }, { box: [1.5, 0.5, 1.2], at: [x, 1.8, z + 0.1], rot: [0.25, 0, 0], color: c }, { box: [1.3, 0.5, 0.5], at: [x, 0.5, z + 0.5], color: c })
    d.solid.push([x, z, 0.8, 0.65])
  }
  for (const [x, z] of [[56, 47], [75, 47.4]] as const) put(d, 'grass2', x, z, { h: 1.0 })
  sign(d, 3.4, 0.6, [60, 1.9, 46.6], Math.PI, '#2f8c9f', '#ffffff', 'ELBSTRAND')
  for (const q of [-1.4, 1.4]) s.push({ cyl: [0.06, 0.07, 1.7, 6], at: [60 + q, 0.85, 46.7], color: '#8a7a62' })
  return d
}

/** The container port across the Elbe, wind turbines, the far city. */
export function backdrop(): District {
  const d = district()
  for (const [x, k] of [[-70, 1.5], [-18, 1.6], [40, 1.5]] as const) put(d, 'gPort', x, 118, { scale: k, y: -1.2, rotY: Math.PI })
  for (const [x, z, r] of [[-44, 104, 0.3], [8, 102, 2], [66, 106, 1.2], [86, 110, 2.8]] as const) put(d, 'gHarborCrane', x, z, { h: 26, rotY: r })
  put(d, 'gContainerShip', 92, 88, { scale: 1, y: -1.4, rotY: Math.PI / 2 })
  for (let i = 0; i < 18; i++) put(d, 'gContainer', -92 + i * 10.4, 100 + (i % 3) * 3, { scale: 1.1, y: (i % 2) * 3.2, paint: { Red: ['#d4473b', '#2f6fd0', '#3fae72', '#f39a2b'][i % 4] } })
  for (const x of [-100, -56, 30, 74, 110]) put(d, 'gWindTurbine', x, 138, { h: 44, rotY: 0.4 })
  const low = ['kcLowA', 'kcLowC', 'kcLowF', 'kcLowH', 'kcLowK', 'kcLowB', 'kcLowE']
  const brick = (_m: string, c: string) => (parseInt(c.slice(1, 3), 16) > 190 ? '#c98a72' : c)
  for (let x = -116, i = 0; x < 116; x += 7, i++) if (x < -16 || x > 62) put(d, low[i % 7], x, HH.minZ - 6 - (i % 3) * 2, { h: 9 + (i % 4) * 2, paint: i % 2 ? brick : undefined })
  for (let z = -92, i = 0; z < 56; z += 7, i++) {
    if (z > -4 && z < 16) continue
    put(d, low[i % 7], HH.minX - 5 - (i % 2) * 3, z, { h: 9 + (i % 4) * 2, paint: i % 2 ? brick : undefined })
    if (!(z > 24 && z < 40)) put(d, low[(i + 3) % 7], HH.maxX + 5 + (i % 2) * 3, z, { h: 9 + (i % 3) * 2.4, paint: i % 2 ? undefined : brick })
  }
  for (let x = -20; x < 70; x += 8) put(d, ['common1', 'common3', 'common5'][Math.abs(x) % 3], x, -134, { h: 6, paint: { Green: '#7cb85f', DarkGreen: '#5f9e4f', Wood: '#7c5b45' } })
  put(d, 'gTvTower', -100, -70, { scale: 2, paint: { c0: '#d4202a', c1: '#e8e8ea', c2: '#b8bcc2', c3: '#d3d6da' } })
  return d
}
