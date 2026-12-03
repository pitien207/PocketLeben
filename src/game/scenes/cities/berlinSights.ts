import { nearBusStop } from '../../../data/transit'
import { modelShapes } from '../shared/models'
import { place } from '../shared/props'
import { kHedge, kStall } from '../GermanyStreet/townProps'
import { carModelShapes, carModelsReady } from '../shared/carModels'
import { bench, bin, deHouse, deRow, district, flowers, hedge, lantern, paintAll, put, sign, streetTable, tones, tree, type District } from './kit'
import { BE, BE_ROWS, BE_SPOTS, BRIDGE_N, BRIDGES_S, CHARLIE, DOM, FERNSEHTURM, FRIEDRICH, GEDAECHTNIS, GENDARMEN, HBF, LINDEN, MUSEUM, OBERBAUM, PARISER, POND, POTSDAM, RATHAUS, REICHSTAG, SIEGES, SPREE_N, SPREE_S, STELAE, TOR, WALL, WELTUHR, ZOO } from './berlinLayout'

/** 1.51 The districts and sights of Berlin (layout: berlinLayout.ts). */

const SAND = tones('#8f8268', '#f2e8d0')
const WHITE = tones('#cfcac0', '#fbfaf6')
const GOLD = tones('#b5812a', '#ffe08a')
const COPPER = tones('#4f7f72', '#9fcfbc')

/** A standing lion / bear flag on a pole: German flag stripes. */
function deFlag(d: District, x: number, z: number, h = 8, y = 0) {
  d.s.push({ cyl: [0.06, 0.08, h, 8], at: [x, y + h / 2, z], color: '#e9e9e9' })
  ;['#1f1f1f', '#d3202a', '#f4c400'].forEach((c, i) => d.s.push({ box: [1.9, 0.42, 0.04], at: [x + 1.0, y + h - 0.4 - i * 0.42, z], color: c }))
  if (!y) d.trunks.push([x, z])
}
/** A round column with base and capital (library column stretched). */
function column(d: District, x: number, z: number, h: number, y = 0, color = '#e6d8b8') {
  d.s.push({ cyl: [0.42, 0.5, h, 14], at: [x, y + h / 2, z], color, grad: [0.9, 1.06] })
  put(d, 'gColumn', x, z, { h: 0.9, maxW: 1.3, y: y + h - 0.45, paint: paintAll(color) })
  d.s.push({ box: [1.2, 0.3, 1.2], at: [x, y + 0.15, z], color })
}

/** Brandenburger Tor, Pariser Platz, Unter den Linden, the stelae. */
export function tor(): District {
  const d = district()
  const s = d.s
  const { x, z, w } = TOR
  const C = '#e2d2aa'
  const xs = [-8.6, -5.2, -1.9, 1.9, 5.2, 8.6]
  // two rows of six Doric columns, walls between them, the attic with the quadriga
  for (const q of [-2.6, 2.6]) for (const cx of xs) column(d, x + cx, z + q, 8.4, 0, C)
  for (const cx of xs) {
    s.push({ box: [0.7, 8.4, 4.4], at: [x + cx, 4.2, z], color: '#dccba2' })
    d.solid.push([x + cx, z, 0.6, 3.2])
  }
  s.push({ box: [w + 0.4, 1.1, 7.4], at: [x, 8.9, z], color: C })
  s.push({ box: [w + 1.2, 0.4, 8.2], at: [x, 9.6, z], color: '#efe2c2' })
  for (let i = 0; i < 19; i++) for (const q of [-3.75, 3.75]) s.push({ box: [0.45, 0.8, 0.1], at: [x - 9.6 + i * 1.07, 8.9, z + q], color: i % 2 ? '#c9b88e' : '#efe2c2' })
  s.push({ box: [w - 5, 2.4, 5.6], at: [x, 11, z], color: C })
  s.push({ box: [w - 4.4, 0.35, 6.2], at: [x, 12.3, z], color: '#efe2c2' })
  s.push({ box: [5.4, 0.8, 4], at: [x, 12.8, z], color: '#dccba2' })
  // side pavilions
  for (const q of [-1, 1]) {
    s.push({ box: [5, 5.2, 7], at: [x + q * (w / 2 + 2.6), 2.6, z], color: '#e6d8b4' })
    for (const k of [-1.6, 0, 1.6]) column(d, x + q * (w / 2 + 2.6) + k, z + 4.1, 4.4, 0, C)
    s.push({ box: [5.8, 0.5, 9], at: [x + q * (w / 2 + 2.6), 5.3, z + 0.4], color: '#efe2c2' })
    d.solid.push([x + q * (w / 2 + 2.6), z + 0.4, 2.6, 4.2])
  }
  // the quadriga: four horses, the chariot, Victoria with her staff
  for (const k of [-1.8, -0.6, 0.6, 1.8]) put(d, 'gHorse', x + k, z + 1.0, { h: 2.3, y: 13.2, paint: COPPER })
  s.push({ cyl: [0.9, 0.9, 1.0, 12], at: [x, 13.8, z - 1.2], color: '#5f9486' })
  put(d, 'sStatueRobe', x, z - 1.2, { h: 2.8, y: 14.2, paint: COPPER })
  s.push({ cyl: [0.06, 0.06, 4, 6], at: [x + 0.8, 16, z - 1.0], color: '#5f9486' })
  s.push({ torus: [0.4, 0.07, 6, 16], at: [x + 0.8, 18, z - 1.0], color: '#7fb3a2' })
  put(d, 'sGull', x + 0.8, z - 1.0, { scale: 0.9, y: 18.2, paint: COPPER })
  for (let i = 0; i < 12; i++) d.glow.push({ box: [0.5, 0.06, 0.3], at: [x - 8 + i * 1.45, 0.06, z + 3.9], color: '#ffe0a0' })
  // Pariser Platz: lawns, fountains, buddy bears, lamps
  for (const q of [-1, 1]) {
    const fx = x + q * 9
    s.push({ cyl: [2.4, 2.5, 0.5, 24], at: [fx, 0.25, -33], color: '#d9d0bc' }, { cyl: [2.1, 2.1, 0.52, 24], at: [fx, 0.27, -33], color: '#5fa3b8' })
    d.fountains.push({ x: fx, z: -33, basinY: 0.56, basinR: 1.9, bowlY: 0.7, bowlR: 0.4, topY: 0.7, jet: 2 })
    d.solid.push([fx, -33, 2.3, 2.3])
    hedge(d, fx - 3, -29.6, fx + 3, -29.6)
    bench(d, fx - 4, -33, Math.PI / 2)
    for (const k of [-5.4, 5.4]) lantern(d, fx + k, -37)
  }
  put(d, 'gBear', x - 4, -27, { h: 2.1, rotY: 0.4, paint: { c0: '#1f3f8f', c1: '#4f8fd9', c2: '#ffd23f' }, solid: [0.7, 1.1] })
  put(d, 'gBear', x + 4, -27, { h: 2.1, rotY: -0.4, paint: { c0: '#8f1f2f', c1: '#e8574d', c2: '#ffffff' }, solid: [0.7, 1.1] })
  sign(d, 4.4, 0.7, [PARISER.x1 + 0.6, 3.0, -41], 0, '#ffffff', '#1f3f8f', 'Unter den Linden', undefined, '#1f3f8f')
  for (const q of [-1.8, 1.8]) s.push({ cyl: [0.06, 0.07, 2.8, 6], at: [PARISER.x1 + 0.6 + q, 1.4, -41.1], color: '#5d6a62' })
  // Unter den Linden: two lines of lime trees, lamps, benches
  for (let tx = LINDEN.x0 + 4, i = 0; tx < LINDEN.x1 - 3; tx += 6, i++) {
    tree(d, tx, -35.6, i + 510, 'linden', 1.2)
    tree(d, tx + 3, -30.4, i + 530, 'linden', 1.2)
    if (i % 2) lantern(d, tx + 3, -35.6)
    else bench(d, tx + 1.4, -33, 0)
  }
  put(d, 'gHorseStatue', -8, -33, { h: 6.4, rotY: Math.PI / 2, paint: tones('#33463e', '#8fae9f'), solid: [1.8, 1.0] })
  put(d, 'gHotdogCart', 6, -33.6, { h: 2.5, rotY: 0.3, solid: [0.9, 0.8] })
  // the Memorial: a field of grey stelae of different heights
  let k = 0
  for (let sx = STELAE.x0 + 0.8; sx < STELAE.x1; sx += 2.3)
    for (let sz = STELAE.z0 + 1; sz < STELAE.z1; sz += 2.6) {
      const h = 0.5 + ((k * 37) % 10) * 0.16 + Math.sin(sz * 0.3) * 0.4 + 0.4
      s.push({ box: [1.0, h, 1.8], at: [sx, h / 2, sz], color: k % 2 ? '#7d8187' : '#868a90' })
      d.solid.push([sx, sz, 0.5, 0.9])
      k++
    }
  return d
}

/** Reichstag with its glass dome, the lawn, Siegessäule, Hauptbahnhof, the north bank. */
export function north(): District {
  const d = district()
  const s = d.s
  const { x, z, w, d: dep } = REICHSTAG
  deHouse(d, 'palais', x, z, w, dep, 0, 601, { floors: 2, wall: '#d9c7a0', roof: '#8a8478', shop: false })
  for (const cx of [-w / 2 + 2.4, w / 2 - 2.4]) {
    deHouse(d, 'palais', x + cx, z, 5, dep + 1.6, 0, 602 + Math.round(cx), { floors: 3, wall: '#d9c7a0', roof: '#8a8478', shop: false }, false)
    for (const q of [-1.6, 1.6]) put(d, 'sStatueMary', x + cx + q, z + dep / 2, { h: 1.8, y: 12.2, paint: SAND })
  }
  const f = z + dep / 2
  for (const cx of [-5, -3, -1, 1, 3, 5]) column(d, x + cx, f + 1.4, 7.6, 1, '#dccba6')
  s.push({ box: [12.6, 1, 3.6], at: [x, 9.1, f + 0.8], color: '#d9c7a0' })
  s.push({ cyl: [0, 7.4, 2.6, 3], at: [x, 10.7, f + 1.2], rot: [0, Math.PI / 6, 0], scale: [1, 1, 0.28], color: '#e6d8b4' })
  for (let i = 0; i < 6; i++) s.push({ box: [13 + i * 0.5, 0.17 * (6 - i), 0.5], at: [x, 0.085 * (6 - i), f + 2.6 + i * 0.5], color: '#d3cab2' })
  d.solid.push([x, f + 1.6, 7, 2.2])
  sign(d, 8, 0.7, [x, 9.1, f + 2.7], 0, '#d9c7a0', '#5b4a2a', 'DEM DEUTSCHEN VOLKE')
  // the glass dome (library geodesic dome, glass-blue)
  s.push({ cyl: [7.4, 7.8, 1.2, 28], at: [x, 8.6, z], color: '#8a8f96' })
  put(d, 'gGlassDome', x, z, { scale: 1.0, y: 9.0, paint: { c0: '#bfe6f2', c1: '#a9d6ea', c2: '#e9f2f7', c3: '#cfdbe4' } })
  d.glow.push({ sphere: [1.2, 12, 8], at: [x, 11, z], color: '#fff2c8' })
  deFlag(d, x - w / 2 + 2.4, z, 5, 12)
  deFlag(d, x + w / 2 - 2.4, z, 5, 12)
  // Platz der Republik
  for (const [tx, tz, i] of [[-68, -52, 1], [-68, -60, 2], [-32, -52, 3], [-32, -60, 4], [-60, -51, 5], [-40, -51, 6]] as const) tree(d, tx, tz, i + 560, 'linden', 1.25)
  for (const q of [-12, 12]) {
    lantern(d, x + q, -58)
    bench(d, x + q * 0.6, -54, 0)
    deFlag(d, x + q * 0.72, -66, 8)
  }
  // Siegessäule: the column with golden rings and the golden angel
  const S = SIEGES
  s.push({ cyl: [2.6, 2.8, 1.2, 20], at: [S.x, 0.6, S.z], color: '#a8513f' })
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2
    s.push({ cyl: [0.18, 0.2, 2.6, 8], at: [S.x + Math.cos(a) * 2.1, 2.5, S.z + Math.sin(a) * 2.1], color: '#d9c7a0' })
  }
  s.push({ cyl: [2.7, 2.7, 0.4, 20], at: [S.x, 3.9, S.z], color: '#d9c7a0' })
  for (let k = 0; k < 4; k++) {
    s.push({ cyl: [1.15 - k * 0.1, 1.25 - k * 0.1, 4, 16], at: [S.x, 6 + k * 4, S.z], color: '#d3c4a2' })
    s.push({ torus: [1.18 - k * 0.1, 0.16, 6, 20], at: [S.x, 7.9 + k * 4, S.z], rot: [Math.PI / 2, 0, 0], color: '#f2c14e' })
  }
  s.push({ cyl: [1.4, 1.0, 0.7, 16], at: [S.x, 20.2, S.z], color: '#d9c7a0' })
  put(d, 'gAngel', S.x, S.z, { h: 4.4, y: 20.4, rotY: 0.3, paint: GOLD })
  d.solid.push([S.x, S.z, 2.4, 2.4])
  // Hauptbahnhof: a long glass barrel over a curtain of steel, the cross hall, an ICE waiting
  const H = HBF
  const glass = '#a9d3e4'
  for (let i = 0; i < 20; i++) {
    const hx = H.x - H.w / 2 + 1 + i * 2
    s.push({ torus: [5.2, 0.16, 5, 20, Math.PI], at: [hx, 5.4, H.z], rot: [0, Math.PI / 2, 0], color: '#e9eef2' })
  }
  s.push({ cyl: [5.1, 5.1, H.w, 24], at: [H.x, 5.4, H.z], rot: [0, 0, Math.PI / 2], scale: [1, 1, 1], color: glass })
  s.push({ box: [H.w, 5.4, 8], at: [H.x, 2.7, H.z - 0.2], color: '#cfdbe4' })
  for (let i = 0; i <= 20; i++) s.push({ box: [0.2, 5.4, 0.2], at: [H.x - H.w / 2 + i * 2, 2.7, H.z + 3.9], color: '#5d6a76' })
  for (const y of [1.8, 3.6]) s.push({ box: [H.w, 0.12, 0.15], at: [H.x, y, H.z + 3.9], color: '#5d6a76' })
  s.push({ box: [12, 13, 7], at: [H.x, 6.5, H.z - 1], color: '#8fb9cc' })
  for (let y = 1; y < 13; y += 1.5) s.push({ box: [12.1, 0.12, 7.1], at: [H.x, y, H.z - 1], color: '#e9eef2' })
  d.solid.push([H.x, H.z - 0.4, H.w / 2, 4.2])
  sign(d, 11, 1.2, [H.x, 7.2, H.z + 2.8], 0, '#ffffff', '#1f1f24', 'Berlin Hauptbahnhof')
  sign(d, 1.4, 1.0, [H.x - 6.8, 7.2, H.z + 2.8], 0, '#d4202a', '#ffffff', 'DB')
  put(d, 'gIce', H.x + 30, H.z - 2, { scale: 0.9, rotY: Math.PI / 2, paint: { F44336: '#f4f6f8', FFFFFF: '#ffffff', '78909C': '#8d95a0', '1A1A1A': '#20242c', FFEB3B: '#ffd23f', '80DEEA': '#2f3a48' }, solid: [10.6, 1.7] })
  s.push({ box: [23, 0.1, 0.3], at: [H.x + 30, 1.5, H.z - 0.5], color: '#d4202a' })
  for (const q of [-12, 12]) lantern(d, H.x + q, -97.4)
  // the north bank: trees; Monbijou park behind the museums
  for (let tx = -74, i = 0; tx < -30; tx += 7, i++) tree(d, tx, -100, i + 580, i % 3 ? 'green' : 'birch', 1.3, false)
  for (let tx = 28, i = 0; tx < 76; tx += 7, i++) tree(d, tx, -84 - (i % 3) * 5, i + 600, i % 2 ? 'linden' : 'birch', 1.4, false)
  for (const q of [34, 50, 66]) bench(d, q, -79, 0)
  // railings along the north arm, boats, the footbridge
  for (const rz of [SPREE_N.z0 - 0.3, SPREE_N.z1 + 0.3])
    for (let rx = BE.minX; rx < SPREE_S.x0; rx += 2) {
      if (rx > BRIDGE_N.x0 - 3 && rx < BRIDGE_N.x1 + 1) continue
      s.push({ box: [2, 0.06, 0.08], at: [rx + 1, 0.95, rz], color: '#3a4a44' }, { cyl: [0.05, 0.06, 1, 6], at: [rx, 0.5, rz], color: '#3a4a44' })
    }
  for (const rx of [BRIDGE_N.x0 + 0.1, BRIDGE_N.x1 - 0.1]) {
    s.push({ box: [0.25, 1, SPREE_N.z1 - SPREE_N.z0], at: [rx, 0.5, (SPREE_N.z0 + SPREE_N.z1) / 2], color: '#c9c1ae' })
    d.solid.push([rx, (SPREE_N.z0 + SPREE_N.z1) / 2, 0.2, (SPREE_N.z1 - SPREE_N.z0) / 2])
  }
  put(d, 'gSteamer', -46, -91, { scale: 0.75, y: -0.6, rotY: 0.05 })
  put(d, 'gTugOld', -24, -90, { scale: 0.6, y: -0.6, rotY: 0.1 })
  return d
}

/** Museumsinsel: the cathedral, the Altes Museum, Lustgarten; the south arm of the Spree. */
export function museum(): District {
  const d = district()
  const s = d.s
  put(d, 'gDomCathedral', DOM.x, DOM.z, { h: 25, solid: [7, 15], paint: (_m, c) => (c === '#79909e' ? '#6fae9a' : c === '#ffcd89' ? '#e0cfa8' : c === '#f53f30' ? '#f2c14e' : c === '#191919' ? '#4a5560' : c === '#ff5519' ? '#f2c14e' : c) })
  // the great copper dome on its drum, cornices and the columned portal
  const fz = DOM.z + 16.2
  s.push({ cyl: [5.4, 5.6, 5, 24], at: [DOM.x, 19, DOM.z - 1], color: '#e0cfa8' }, { cyl: [6, 6, 0.5, 24], at: [DOM.x, 21.6, DOM.z - 1], color: '#efe2c2' })
  for (let k = 0; k < 16; k++) s.push({ box: [0.9, 2.6, 0.16], at: [DOM.x + Math.sin((k / 16) * 6.283) * 5.5, 19.2, DOM.z - 1 + Math.cos((k / 16) * 6.283) * 5.5], rot: [0, (k / 16) * 6.283, 0], color: '#5f7f8a' })
  s.push({ sphere: [5.6, 24, 14, Math.PI / 2], at: [DOM.x, 21.8, DOM.z - 1], scale: [1, 1.2, 1], color: '#6fae9a' })
  for (let k = 0; k < 12; k++) s.push({ torus: [5.66, 0.12, 4, 14, Math.PI / 2], at: [DOM.x, 21.8, DOM.z - 1], rot: [0, (k / 12) * 6.283, 0], scale: [1, 1.2, 1], color: '#5a9482' })
  s.push({ cyl: [1.1, 1.3, 2.2, 12], at: [DOM.x, 29.2, DOM.z - 1], color: '#e0cfa8' }, { sphere: [1.2, 14, 8, Math.PI / 2], at: [DOM.x, 30.3, DOM.z - 1], color: '#6fae9a' }, { box: [0.14, 2.2, 0.14], at: [DOM.x, 32.6, DOM.z - 1], color: '#f2c14e' }, { box: [1, 0.14, 0.14], at: [DOM.x, 32.9, DOM.z - 1], color: '#f2c14e' })
  for (const y of [6.6, 11.4]) s.push({ box: [14.6, 0.5, 0.7], at: [DOM.x, y, fz - 1.0], color: '#efe2c2' })
  for (const cx of [-5.4, -2.9, 2.9, 5.4]) column(d, DOM.x + cx, fz - 0.2, 6.2, 0, '#e6d8b4')
  s.push({ box: [14, 0.8, 2.2], at: [DOM.x, 6.6, fz - 0.4], color: '#e6d8b4' })
  for (const cx of [-5.4, 5.4]) put(d, 'sStatueMary', DOM.x + cx, fz - 0.4, { h: 2.2, y: 7, paint: COPPER })
  d.solid.push([DOM.x - 4.2, fz - 0.2, 1.9, 0.6], [DOM.x + 4.2, fz - 0.2, 1.9, 0.6])
  // the two corner towers of the Berliner Dom
  for (const q of [-8.6, 8.6]) {
    s.push({ cyl: [1.6, 1.8, 13, 12], at: [DOM.x + q, 6.5, DOM.z + 12], color: '#e0cfa8' })
    s.push({ cyl: [1.9, 1.7, 0.5, 12], at: [DOM.x + q, 13.2, DOM.z + 12], color: '#efe2c2' })
    s.push({ sphere: [1.7, 14, 9, Math.PI / 2], at: [DOM.x + q, 13.4, DOM.z + 12], scale: [1, 1.3, 1], color: '#6fae9a' })
    s.push({ cyl: [0.08, 0.2, 1.8, 6], at: [DOM.x + q, 16.2, DOM.z + 12], color: '#f2c14e' })
    d.solid.push([DOM.x + q, DOM.z + 12, 1.7, 1.7])
  }
  sign(d, 5, 0.7, [DOM.x, 6.6, DOM.z + 16.95], 0, '#efe2c2', '#5b4a2a', 'BERLINER DOM')
  put(d, 'gTemple', MUSEUM.x, MUSEUM.z, { scale: 1, rotY: 0, solid: [10.6, 8.4], paint: tones('#b5a580', '#f2e6ca') })
  sign(d, 9, 0.7, [MUSEUM.x, 3.2, MUSEUM.z + 9.2], 0, '#efe2c2', '#5b4a2a', 'ALTES MUSEUM')
  // Lustgarten: lawns round a fountain
  const lx = 60
  s.push({ cyl: [3.4, 3.6, 0.5, 28], at: [lx, 0.25, -37], color: '#d9d0bc' }, { cyl: [3, 3, 0.52, 28], at: [lx, 0.27, -37], color: '#5fa3b8' })
  d.fountains.push({ x: lx, z: -37, basinY: 0.56, basinR: 2.8, bowlY: 0.8, bowlR: 0.6, topY: 0.8, jet: 2.6 })
  d.solid.push([lx, -37, 3.3, 3.3])
  for (let k = 0; k < 10; k++) flowers(d, lx + Math.cos((k / 10) * 6.28) * 4.6, -37 + Math.sin((k / 10) * 6.28) * 4.4, k, 0.7)
  for (const [tx, tz, i] of [[46, -42, 1], [46, -31, 2], [74, -42, 3], [74, -31, 4], [52, -44, 5], [69, -45, 6]] as const) tree(d, tx, tz, i + 620, 'linden', 1.2)
  for (const tx of [51, 69]) lantern(d, tx, -33)
  for (const [bx, r] of [[54.4, Math.PI / 2], [65.6, -Math.PI / 2]] as const) bench(d, bx, -37, r)
  put(d, 'gPedestal', 47.4, -36.4, { h: 1.4, paint: SAND, solid: [0.8, 0.8] })
  s.push({ sphere: [1.5, 18, 9, Math.PI / 2], at: [47.4, 2.9, -36.4], rot: [Math.PI, 0, 0], color: '#a5705f' })
  // the river bank: railings, boats, bridges with statues
  for (const rx of [SPREE_S.x0 - 0.3, SPREE_S.x1 + 0.3])
    for (let rz = SPREE_N.z0; rz < BE.maxZ; rz += 2) {
      if (BRIDGES_S.some((b) => rz > b.z0 - 2.4 && rz < b.z1 + 0.6)) continue
      if (rx < 20 && rz < SPREE_N.z1 + 1) continue
      s.push({ box: [0.08, 0.06, 2], at: [rx, 0.95, rz + 1], color: '#3a4a44' }, { cyl: [0.05, 0.06, 1, 6], at: [rx, 0.5, rz], color: '#3a4a44' })
    }
  for (const b of BRIDGES_S) {
    for (const rz of [b.z0 + 0.15, b.z1 - 0.15]) {
      s.push({ box: [SPREE_S.x1 - SPREE_S.x0 + 1, 1, 0.3], at: [(SPREE_S.x0 + SPREE_S.x1) / 2, 0.5, rz], color: b.name === 'Oberbaumbrücke' ? '#a8513f' : '#d3c7ae' })
      d.solid.push([(SPREE_S.x0 + SPREE_S.x1) / 2, rz, (SPREE_S.x1 - SPREE_S.x0) / 2 + 0.5, 0.2])
    }
  }
  const sb = BRIDGES_S[0]
  for (const bx of [SPREE_S.x0 + 1, SPREE_S.x1 - 1]) for (const bz of [sb.z0 + 0.15, sb.z1 - 0.15]) {
    s.push({ box: [1.2, 1.8, 1.2], at: [bx, 0.9, bz], color: '#d9cdb4' })
    put(d, 'sStatueRobe', bx, bz, { h: 2.2, y: 1.8, rotY: bz < -33 ? 0 : Math.PI, paint: WHITE })
  }
  put(d, 'gSteamer', 19, -56, { scale: 0.7, y: -0.6, rotY: Math.PI / 2 })
  put(d, 'gTug', 19, 24, { scale: 0.6, y: -0.5, rotY: Math.PI / 2 })
  put(d, 'sShip', 18.4, 80, { scale: 0.7, y: -0.6 })
  return d
}

/** Alexanderplatz: TV tower, world clock, Rotes Rathaus, Neptune fountain. */
export function alex(): District {
  const d = district()
  const s = d.s
  const F = FERNSEHTURM
  // the TV tower: the library tower for shaft and antenna, the famous steel ball round its basket
  put(d, 'gTvTower', F.x, F.z, { scale: 2.5, paint: { c0: '#d4202a', c1: '#e8e8ea', c2: '#b8bcc2', c3: '#d3d6da' } })
  s.push({ sphere: [7, 28, 18], at: [F.x, 50, F.z], color: '#c3d0da', grad: [0.78, 1.18] })
  for (let k = -2; k <= 2; k++) s.push({ torus: [Math.sqrt(49.6 - (k * 2) ** 2), 0.18, 5, 36], at: [F.x, 50 + k * 2, F.z], rot: [Math.PI / 2, 0, 0], color: k === 0 ? '#5d6a76' : '#dfe6ec' })
  for (let k = 0; k < 16; k++) d.glow.push({ box: [0.5, 0.4, 0.5], at: [F.x + Math.cos((k / 16) * 6.28) * 6.9, 49, F.z + Math.sin((k / 16) * 6.28) * 6.9], color: '#ffe9b0' })
  d.glow.push({ sphere: [0.4, 8, 6], at: [F.x, 77, F.z], color: '#ff4a4a' })
  // the folded-roof pavilion at its foot
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2
    s.push({ cyl: [0, 3.2, 0.5, 3], at: [F.x + Math.cos(a) * 3.6, 3.4, F.z + Math.sin(a) * 3.2], rot: [0, -a, 0.12], color: '#dfe3e8' })
  }
  s.push({ cyl: [4.6, 5, 3.2, 8], at: [F.x, 1.6, F.z], color: '#a9c4d4' })
  d.solid.push([F.x, F.z, 4.6, 4.6])
  sign(d, 5, 0.8, [F.x, 2.6, F.z + 5.2], 0, '#1f3f8f', '#ffffff', 'FERNSEHTURM', 'Aussicht · 203 m')
  // Weltzeituhr
  const W = WELTUHR
  s.push({ cyl: [0.5, 0.6, 2.4, 12], at: [W.x, 1.2, W.z], color: '#5d6a76' })
  s.push({ cyl: [2, 2, 1.7, 24], at: [W.x, 3.2, W.z], color: '#8d95a0' })
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2
    s.push({ box: [0.42, 1.4, 0.06], at: [W.x + Math.sin(a) * 2.02, 3.2, W.z + Math.cos(a) * 2.02], rot: [0, a, 0], color: k % 2 ? '#c9d2da' : '#2a3240' })
  }
  for (const [r, y] of [[1.2, 5.0], [1.7, 5.4]] as const) s.push({ torus: [r, 0.05, 5, 28], at: [W.x, y, W.z], rot: [Math.PI / 2 - 0.4, 0.3, 0], color: '#c9ced8' })
  for (const [px, py, pz, r] of [[0, 5.2, 0, 0.45], [1.2, 5.2, 0.3, 0.2], [-1.5, 5.6, -0.4, 0.26]] as const) s.push({ sphere: [r, 12, 9], at: [W.x + px, py, W.z + pz], color: r > 0.4 ? '#f2c14e' : '#c86a4a' })
  d.solid.push([W.x, W.z, 1.0, 1.0])
  // Rotes Rathaus
  const R = RATHAUS
  deHouse(d, 'palais', R.x, R.z, R.w, R.d, 0, 651, { floors: 3, wall: '#b5503c', roof: '#7a6a62', shop: false })
  s.push({ box: [4.4, 22, 4.4], at: [R.x, 11, R.z], color: '#b5503c' })
  for (const y of [13, 17, 21.6]) s.push({ box: [4.9, 0.4, 4.9], at: [R.x, y, R.z], color: '#8f3f2f' })
  for (const [rx, rz, ry] of [[0, 2.26, 0], [2.26, 0, Math.PI / 2], [-2.26, 0, -Math.PI / 2]] as const) {
    s.push({ group: [{ cyl: [1.3, 1.3, 0.12, 24], rot: [Math.PI / 2, 0, 0], color: '#fffdf4' }, { torus: [1.3, 0.1, 6, 24], at: [0, 0, 0.05], color: '#3a2a22' }, { box: [0.1, 0.9, 0.06], at: [0.05, 0.4, 0.1], rot: [0, 0, -0.3], color: '#1f1f1f' }, { box: [0.1, 0.65, 0.06], at: [-0.2, 0.2, 0.1], rot: [0, 0, 0.9], color: '#1f1f1f' }], at: [R.x + rx, 19.4, R.z + rz], rot: [0, ry, 0] })
  }
  deFlag(d, R.x, R.z, 6, 22)
  sign(d, 5.6, 0.7, [R.x, 5.4, R.z + R.d / 2 + 0.3], 0, '#8f3f2f', '#ffe9c8', 'ROTES RATHAUS')
  put(d, 'gFountain', 54.2, -13.4, { scale: 0.62, solid: [2.7, 2.7], paint: { Stone: '#9fa39c', Green: '#6fae5a', Water: '#5fa3b8' } })
  // market stalls, sausage cart, tram, benches
  for (const [sx, i] of [[66, 1], [70, 2]] as const) {
    const st = kStall(i, i % 2 ? 'red' : 'green')
    if (st) s.push(place(st, [sx, 0, -11.4], 0))
    d.solid.push([sx, -11.4, 1.4, 1.2])
  }
  put(d, 'gHotdogCart', 43, -12, { h: 2.5, rotY: -0.3, solid: [0.9, 0.8] })
  for (const [tx, i] of [[30, 1], [74, 2]] as const) tree(d, tx, -10.6, i + 640, 'linden', 1.0)
  for (const lx of [51, 59, 34]) lantern(d, lx, -10)
  put(d, 'gBear', 49.6, -23, { h: 2.1, rotY: 0.2, paint: { c0: '#2f6b4f', c1: '#5fbf8a', c2: '#ffe08a' }, solid: [0.7, 1.1] })
  put(d, 'gTram', 64, -28.6, { scale: 0.62, rotY: Math.PI / 2, solid: [5.6, 1.1], paint: { c1: '#f4c400', c4: '#f4c400', c2: '#ffffff' } })
  return d
}

/** The home street, shops, Checkpoint Charlie, Gendarmenmarkt, Potsdamer Platz. */
export function mitte(): District {
  const d = district()
  const s = d.s
  for (const r of BE_ROWS) deRow(d, r, { styles: r.id === 'e1' || r.id === 'e2' ? ['nachkrieg', 'altbau', 'nachkrieg', 'jugendstil'] : ['altbau', 'jugendstil', 'nachkrieg', 'altbau'] })
  // Torstraße pavements
  for (let x = -72, i = 0; x < 76; x += 9, i++) {
    if (x > 8 && x < 28) continue
    if (Math.abs(x + 20) > 3) {
      if (x < 8 && !nearBusStop('berlin', x, -6.4)) tree(d, x, -6.4, i + 661, 'linden', 0.95)
      if (Math.abs(x + 4.5 + 20) > 4 && !nearBusStop('berlin', x + 4.5, -6.0)) lantern(d, x + 4.5, -6.0)
    }
    if (Math.abs(x + 20) > 6 && x !== 9) {
      if (!nearBusStop('berlin', x + 1, 6.6)) tree(d, x + 1, 6.6, i + 681, i % 3 ? 'linden' : 'birch', 0.95)
      if (!nearBusStop('berlin', x + 5, 6.2)) lantern(d, x + 5, 6.2)
    }
  }
  // tram stop
  const T = BE_SPOTS.tram
  s.push({ box: [3, 0.1, 1.1], at: [T.x, 2.5, T.z + 1.1], color: '#3a4a44' }, { box: [3, 2.4, 0.06], at: [T.x, 1.25, T.z + 1.6], color: '#cfe8f6' })
  s.push({ cyl: [0.05, 0.05, 2.8, 6], at: [T.x - 2, 1.4, T.z + 0.7], color: '#3a4a44' }, { cyl: [0.32, 0.32, 0.06, 20], at: [T.x - 2, 2.8, T.z + 0.7], rot: [Math.PI / 2, 0, 0], color: '#f4c400' })
  d.solid.push([T.x, T.z + 1.5, 1.5, 0.25])
  // Döner + Currywurst caravan on the corner
  put(d, 'gCaravan', BE_SPOTS.kiosk.x - 0.3, BE_SPOTS.kiosk.z + 2.9, { scale: 0.85, rotY: Math.PI / 2, solid: [2.2, 1.0], paint: { c2: '#f4f1ea', c4: '#f4f1ea', c3: '#ff9b8f', c1: '#d4473b' } })
  sign(d, 3, 0.6, [BE_SPOTS.kiosk.x - 0.3, 2.9, BE_SPOTS.kiosk.z + 1.85], Math.PI, '#d4473b', '#ffe08a', 'DÖNER · CURRYWURST')
  for (const [x, i] of [[-56, 1], [-64, 2]] as const) streetTable(d, x, -7.8, i, false)
  bin(d, 0.4, -9.2)
  put(d, 'uTrashCan', -8.2, -9.2, { h: 0.9 })
  // parked Trabis and cars at the kerb (north pavement edge)
  put(d, 'gTrabi', -66.4, -8.2, { scale: 1, rotY: Math.PI / 2, solid: true, paint: { c1: '#9fd0e4' } })
  put(d, 'gTrabi', -40, 8.2, { scale: 1, rotY: -Math.PI / 2, solid: true, paint: { c1: '#e8dcb8' } })
  // Checkpoint Charlie: the white guard house, sandbags, the sign, flags
  const C = CHARLIE
  s.push({ box: [3, 2.6, 2.2], at: [C.x, 1.5, C.z], color: '#f6f6f2' }, { box: [3.4, 0.25, 2.6], at: [C.x, 2.95, C.z], color: '#e9e9e4' }, { box: [1.6, 0.9, 0.06], at: [C.x, 1.7, C.z + 1.13], color: '#8fb6cf' })
  for (let k = 0; k < 14; k++) s.push({ sphere: [0.36, 8, 6], at: [C.x - 1.9 + (k % 7) * 0.63, 0.2 + Math.floor(k / 7) * 0.32, C.z + 1.9], scale: [1.2, 0.6, 0.8], color: k % 2 ? '#c9b48a' : '#b9a478' })
  d.solid.push([C.x, C.z + 0.4, 2.0, 1.9])
  sign(d, 3.2, 0.6, [C.x, 3.5, C.z + 1.2], 0, '#1f3f8f', '#ffffff', 'US ARMY CHECKPOINT')
  sign(d, 2.6, 1.8, [C.x - 3.6, 2.2, C.z - 1.6], 0, '#f6f6f2', '#1f1f1f', 'YOU ARE LEAVING THE AMERICAN SECTOR', 'Sie verlassen den amerikanischen Sektor', '#1f1f1f')
  s.push({ cyl: [0.06, 0.06, 1.4, 6], at: [C.x - 3.6, 0.7, C.z - 1.7], color: '#5d6a62' })
  put(d, 'gMini', C.x + 3.2, C.z + 4.6, { scale: 1, rotY: 0.1, solid: true, paint: { c2: '#5f7f6a' } })
  for (const z of [12, 30, 38]) for (const q of [FRIEDRICH.x0 + 1.2, FRIEDRICH.x1 - 1.2]) lantern(d, q, z)
  // Gendarmenmarkt: the Konzerthaus between its twin cathedrals
  const gx = (GENDARMEN.x0 + GENDARMEN.x1) / 2
  put(d, 'gTemple', gx, 28, { scale: 0.72, solid: [7.6, 6.2], paint: tones('#a89a78', '#efe3c6') })
  put(d, 'gHorse', gx - 4, 36.4, { h: 2, paint: COPPER, solid: [0.4, 1.1] })
  put(d, 'gHorse', gx + 4, 36.4, { h: 2, paint: COPPER, solid: [0.4, 1.1] })
  sign(d, 5, 0.6, [gx, 2.4, 34.6], 0, '#efe3c6', '#5b4a2a', 'KONZERTHAUS')
  for (const q of [-1, 1]) {
    const cx = gx + q * 15
    deHouse(d, 'palais', cx, 29, 9, 8, 0, 671 + q, { floors: 2, wall: '#e6d8b4', roof: '#8a8478', shop: false })
    s.push({ cyl: [2.6, 2.9, 5, 16], at: [cx, 9.6, 29], color: '#e6d8b4' })
    for (let k = 0; k < 12; k++) s.push({ cyl: [0.2, 0.22, 4, 8], at: [cx + Math.cos((k / 12) * 6.28) * 3.1, 9.4, 29 + Math.sin((k / 12) * 6.28) * 3.1], color: '#efe3c6' })
    s.push({ cyl: [3.5, 3.5, 0.4, 20], at: [cx, 11.8, 29], color: '#efe3c6' })
    s.push({ sphere: [2.7, 18, 10, Math.PI / 2], at: [cx, 12, 29], scale: [1, 1.35, 1], color: '#6fae9a' })
    put(d, 'sStatueRobe', cx, 29, { h: 2, y: 15.6, paint: GOLD })
    sign(d, 4.4, 0.6, [cx, 4.4, 33.4], 0, '#efe3c6', '#5b4a2a', q < 0 ? 'FRANZÖSISCHER DOM' : 'DEUTSCHER DOM')
  }
  for (const [tx, i] of [[-72, 1], [-60.5, 2], [-43.5, 3], [-33, 4]] as const) {
    tree(d, tx, 41.6, i + 690, 'linden', 1.1)
    lantern(d, tx + 3, 38.6)
  }
  for (const q of [-8, 8]) bench(d, gx + q, 40.6, 0)
  for (const [x, i] of [[-66, 3], [-39, 2]] as const) streetTable(d, x, 37.4, i)
  // Potsdamer Platz: three towers, the old traffic-light clock, a piece of the Wall
  const P = POTSDAM
  for (const [n, x, z, h, c] of [['kcSkyB', -8, 26, 38, '#a8513f'], ['kcSkyD', 1.4, 25, 46, '#8fb9cc'], ['kcSkyE', 9, 28, 32, '#c9b48a']] as const) put(d, n, x, z, { h, maxW: 8.4, solid: true, paint: (_m, col) => { const l = parseInt(col.slice(1, 3), 16); return l > 190 ? c : col } })
  s.push({ cyl: [0.16, 0.2, 5, 5], at: [-2, 2.5, 38], color: '#3a4a44' }, { cyl: [1.1, 1.1, 2, 5], at: [-2, 6, 38], color: '#4a5a54' })
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2
    d.glow.push({ sphere: [0.18, 8, 6], at: [-2 + Math.sin(a) * 1.1, 5.6, 38 + Math.cos(a) * 1.1], color: ['#ff5a4a', '#ffd23f', '#5fe08a', '#ff5a4a', '#ffd23f'][k] })
  }
  d.trunks.push([-2, 38])
  for (let k = 0; k < 3; k++) {
    s.push({ box: [1.2, 3.4, 0.25], at: [5 + k * 1.5, 1.7, 40], color: '#cfd2d4' }, { box: [1.2, 0.3, 1.4], at: [5 + k * 1.5, 0.15, 40], color: '#b9bcc0' })
    d.labels.push({ w: 1.15, h: 2.6, at: [5 + k * 1.5, 1.9, 40.14], rotY: 0, draw: mural(k + 20) })
    d.solid.push([5 + k * 1.5, 40, 0.6, 0.7])
  }
  sign(d, 3.4, 0.7, [P.x0 + 2.4, 2.6, 34.4], 0, '#1f5fae', '#ffffff', 'U  Potsdamer Platz')
  s.push({ cyl: [0.06, 0.06, 2.4, 6], at: [P.x0 + 2.4, 1.2, 34.3], color: '#5d6a62' })
  for (const [x, z] of [[-11, 42], [9.6, 43]] as const) tree(d, x, z, Math.round(x) + 720, 'linden', 1.0)
  if (carModelsReady()) {
    const c = carModelShapes('Taxi', '#efe3c2')
    if (c) {
      s.push(place(c, [-60, 0, 8.3], Math.PI / 2))
      d.solid.push([-60, 8.3, 1.6, 0.8])
    }
  }
  return d
}

/** A painted field of the East Side Gallery / a piece of the Wall. */
function mural(seed: number) {
  const sets = [['#ff5a6a', '#ffd23f', '#2f6fd0'], ['#3fae72', '#f4f1ea', '#e0457b'], ['#8a5ac0', '#5ad1ff', '#ffe08a'], ['#f39a2b', '#1f3f8f', '#ffffff'], ['#e8574d', '#1f1f24', '#9bff8a']]
  return (ctx: CanvasRenderingContext2D, W: number, H: number) => {
    const c = sets[seed % sets.length]
    const g = ctx.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, c[0])
    g.addColorStop(1, c[2])
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    const rnd = (k: number) => Math.abs(Math.sin((seed + 1) * 12.9 + k * 78.2) * 43758.5) % 1
    for (let k = 0; k < 9; k++) {
      ctx.fillStyle = c[k % 3]
      ctx.globalAlpha = 0.85
      ctx.beginPath()
      ctx.ellipse(rnd(k) * W, rnd(k + 9) * H, W * (0.05 + rnd(k + 18) * 0.16), H * (0.1 + rnd(k + 27) * 0.3), rnd(k) * 3, 0, 7)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    ctx.strokeStyle = '#1f1f24'
    ctx.lineWidth = Math.max(2, H * 0.03)
    const kind = seed % 4
    if (kind === 0) {
      // two faces leaning together
      for (const q of [-1, 1]) {
        ctx.fillStyle = '#f2d0b0'
        ctx.beginPath()
        ctx.ellipse(W / 2 + q * H * 0.3, H * 0.55, H * 0.3, H * 0.36, 0, 0, 7)
        ctx.fill()
        ctx.stroke()
      }
    } else if (kind === 1) {
      ctx.font = `800 ${H * 0.4}px 'Barlow Condensed', sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#ffffff'
      ctx.strokeText(['FREIHEIT', 'PEACE', 'HOPE', 'LIEBE'][Math.floor(seed / 4) % 4], W / 2, H / 2)
      ctx.fillText(['FREIHEIT', 'PEACE', 'HOPE', 'LIEBE'][Math.floor(seed / 4) % 4], W / 2, H / 2)
    } else if (kind === 2) {
      // a little car breaking through
      ctx.fillStyle = '#dff2f6'
      ctx.fillRect(W * 0.3, H * 0.42, W * 0.4, H * 0.3)
      ctx.strokeRect(W * 0.3, H * 0.42, W * 0.4, H * 0.3)
      ctx.fillRect(W * 0.38, H * 0.24, W * 0.24, H * 0.2)
      ctx.strokeRect(W * 0.38, H * 0.24, W * 0.24, H * 0.2)
      ctx.fillStyle = '#1f1f24'
      for (const q of [0.38, 0.62]) {
        ctx.beginPath()
        ctx.arc(W * q, H * 0.74, H * 0.1, 0, 7)
        ctx.fill()
      }
    } else {
      // doves
      ctx.fillStyle = '#ffffff'
      for (let k = 0; k < 4; k++) {
        ctx.beginPath()
        ctx.ellipse(W * (0.15 + k * 0.23), H * (0.35 + (k % 2) * 0.25), H * 0.13, H * 0.07, -0.4, 0, 7)
        ctx.fill()
        ctx.stroke()
      }
    }
  }
}

/** East Side Gallery, Friedrichshain, the Oberbaum bridge's towers. */
export function eastSide(): District {
  const d = district()
  const s = d.s
  const n = Math.floor((WALL.x1 - WALL.x0) / 4.4)
  for (let i = 0; i < n; i++) {
    const x = WALL.x0 + 2.2 + i * 4.4
    s.push({ box: [4.4, 3.4, 0.3], at: [x, 1.7, WALL.z], color: '#cfd2d4' })
    s.push({ cyl: [0.26, 0.26, 4.4, 10], at: [x, 3.45, WALL.z], rot: [0, 0, Math.PI / 2], color: '#b9bcc0' })
    d.labels.push({ w: 4.3, h: 3.0, at: [x, 1.6, WALL.z + 0.18], rotY: 0, draw: mural(i) })
    d.labels.push({ w: 4.3, h: 3.0, at: [x, 1.6, WALL.z - 0.18], rotY: Math.PI, draw: mural(i + 7) })
  }
  d.solid.push([(WALL.x0 + WALL.x1) / 2, WALL.z, (WALL.x1 - WALL.x0) / 2, 0.35])
  sign(d, 5, 0.8, [WALL.x0 - 2.6, 2.4, WALL.z + 1.4], 0, '#1f1f24', '#ffffff', 'EAST SIDE GALLERY', '1,3 km Berliner Mauer')
  for (const q of [-4.6, -0.6]) s.push({ cyl: [0.06, 0.07, 2.2, 6], at: [WALL.x0 + q, 1.1, WALL.z + 1.3], color: '#5d6a62' })
  for (let x = 32, i = 0; x < 75; x += 8, i++) {
    tree(d, x, 23.6, i + 740, i % 2 ? 'birch' : 'linden', 1.0)
    lantern(d, x + 4, 22.4)
    if (i % 2) bench(d, x + 2, 19.4, Math.PI)
    if (i % 2 === 0 && x < 70) tree(d, x + 3, 10.6, i + 760, 'linden', 1.0)
  }
  put(d, 'gTrabi', 72, 9.2, { scale: 1, rotY: Math.PI / 2, solid: true, paint: { c1: '#f2c14e' } })
  for (const [x, i] of [[40, 1], [56, 2], [66, 3]] as const) streetTable(d, x, 37.6, i)
  for (let x = 30; x < 76; x += 10) lantern(d, x, 42)
  put(d, 'gCaravan', 45, 41.4, { scale: 0.8, rotY: Math.PI / 2, solid: [2.1, 0.9], paint: { c2: '#f4c04e', c4: '#f4c04e', c3: '#c8322b' } })
  // the two brick towers of the Oberbaumbrücke
  for (const x of [SPREE_S.x0 + 3, SPREE_S.x1 - 3])
    for (const z of [OBERBAUM.z - 4.2]) {
      s.push({ cyl: [1.5, 1.6, 13, 12], at: [x, 6.5, z], color: '#a8513f' })
      for (const y of [4, 8, 12]) s.push({ torus: [1.6, 0.14, 5, 16], at: [x, y, z], rot: [Math.PI / 2, 0, 0], color: '#7a382b' })
      s.push({ cyl: [0.1, 1.9, 4.6, 12], at: [x, 15.3, z], color: '#6b7280' })
      s.push({ sphere: [0.25, 8, 6], at: [x, 17.8, z], color: '#f2c14e' })
      d.solid.push([x, z, 1.4, 1.2])
    }
  for (let k = 0; k < 8; k++) {
    const x = SPREE_S.x0 + 0.6 + k * 1.25
    for (const z of [BRIDGES_S[2].z1 - 0.15]) s.push({ torus: [0.55, 0.14, 5, 12, Math.PI], at: [x, 1.0, z], color: '#8f4434' })
  }
  return d
}

/** The park (pond, swings, kiosk), Gedächtniskirche, the zoo gate. */
export function west(): District {
  const d = district()
  const s = d.s
  s.push({ cyl: [1.06, 1.06, 0.06, 32], at: [POND.x, 0.03, POND.z], scale: [POND.rx, 1, POND.rz], color: '#cfc8bb' }, { cyl: [1, 1, 0.07, 32], at: [POND.x, 0.04, POND.z], scale: [POND.rx, 1, POND.rz], color: '#7fbccf' })
  d.solid.push([POND.x, POND.z, POND.rx - 0.6, POND.rz - 0.4])
  for (const [dx, dz, r] of [[-2, 0.6, 0.4], [1.2, -0.8, 2], [2.6, 0.9, -1], [-0.4, 1.4, 3]] as const) put(d, 'gDuck', POND.x + dx, POND.z + dz, { h: 0.5, y: -0.08, rotY: r })
  put(d, 'lilypad', POND.x - 3.4, POND.z - 0.6, { h: 0.2, maxW: 1.1, y: 0.06 })
  for (const [tx, tz, i] of [[-73, 52, 1], [-73, 64, 2], [-65, 66, 3], [-46, 66, 4], [-35, 65, 5], [-47, 51, 6], [-64, 51, 7], [-34, 52, 8]] as const) tree(d, tx, tz, i + 780, i % 3 ? 'linden' : 'birch', 1.25, false)
  // swings
  for (const q of [-1.6, 1.6]) for (const k of [-0.5, 0.5]) s.push({ cyl: [0.06, 0.06, 2.7, 6], at: [-68 + q, 1.3, 57 + k], rot: [k > 0 ? -0.3 : 0.3, 0, 0], color: '#8a5a32' })
  s.push({ cyl: [0.06, 0.06, 3.4, 6], at: [-68, 2.6, 57], rot: [0, 0, Math.PI / 2], color: '#8a5a32' })
  for (const q of [-0.8, 0.8]) {
    for (const k of [-0.2, 0.2]) s.push({ cyl: [0.015, 0.015, 2, 4], at: [-68 + q + k, 1.55, 57], color: '#3a3a40' })
    s.push({ box: [0.5, 0.05, 0.25], at: [-68 + q, 0.55, 57], color: '#d4473b' })
  }
  d.solid.push([-68, 57, 1.8, 0.3])
  // lakeside kiosk and Luca's ice-cream cart
  put(d, 'sBooth', -41, 62, { h: 2.7, paint: { mat8: '#3f7d5c' }, solid: [1.5, 0.8] })
  sign(d, 2.8, 0.5, [-41, 2.85, 62.8], 0, '#f4c04e', '#5b4636', 'KIOSK AM SEE')
  put(d, 'sVendor', -36.4, 57, { h: 2.4, rotY: 0.2, solid: [1.1, 1.0] })
  bench(d, -56, 53.2, 0)
  bench(d, -50, 63.4, Math.PI)
  // flea market tables (Mauerpark)
  for (const q of [-1.7, 1.7]) {
    const t = modelShapes('ktStall', { paint: (_m, c) => (parseInt(c.slice(1, 3), 16) > 150 ? '#a07a52' : c) })
    if (t) s.push(place([{ group: t, scale: [1.3, 2.05, 1.6] }], [BE_SPOTS.flea.x + q, 0, BE_SPOTS.flea.z - 1.2], Math.PI / 2))
    for (let i = 0; i < 4; i++) s.push({ box: [0.3, 0.14 + (i % 2) * 0.12, 0.3], at: [BE_SPOTS.flea.x + q - 0.5 + i * 0.34, 0.88, BE_SPOTS.flea.z - 1.2], color: ['#a9d6ff', '#ffe08a', '#ff9fb2', '#a8e6cf'][i] })
  }
  d.solid.push([BE_SPOTS.flea.x, BE_SPOTS.flea.z - 1.2, 2.9, 0.5])
  sign(d, 3.6, 0.6, [BE_SPOTS.flea.x, 2.8, BE_SPOTS.flea.z - 2.9], 0, '#3f7d5c', '#ffffff', 'MAUERPARK FLOHMARKT')
  for (const q of [-1.6, 1.6]) s.push({ cyl: [0.06, 0.06, 2.6, 6], at: [BE_SPOTS.flea.x + q, 1.3, BE_SPOTS.flea.z - 3.0], color: '#8a7a62' })
  for (const [lx, lz] of [[-60, 52], [-50, 52], [-60, 64.6], [-44, 59]] as const) lantern(d, lx, lz)
  const h = kHedge(8)
  if (h) for (const x of [-70, -54]) s.push(place(h, [x, 0, 48.6]))
  // Gedächtniskirche: the broken tower kept as a memorial, the blue-glass octagon beside it
  const G = GEDAECHTNIS
  deHouse(d, 'palais', G.x, G.z, 8, 7, 0, 801, { floors: 2, wall: '#8f8474', roof: '#6b6258', shop: false })
  s.push({ box: [6, 12, 6], at: [G.x, 14, G.z], color: '#8a7f6e' })
  for (const y of [9, 13, 17]) s.push({ box: [6.5, 0.4, 6.5], at: [G.x, y, G.z], color: '#a39784' })
  for (const [k, hh] of [[0, 7], [1, 4.6], [2, 2.6], [3, 5.6], [4, 3.2]] as const) s.push({ cyl: [0.4, 1.5, hh, 5], at: [G.x - 2 + k, 20 + hh / 2, G.z - 1 + (k % 2) * 2], color: k % 2 ? '#7a705f' : '#8a7f6e' })
  for (const [rx, rz, ry] of [[0, 3.06, 0], [3.06, 0, Math.PI / 2], [-3.06, 0, -Math.PI / 2]] as const) s.push({ group: [{ cyl: [1.1, 1.1, 0.1, 20], rot: [Math.PI / 2, 0, 0], color: '#3a3a40' }, { torus: [1.1, 0.1, 6, 20], color: '#f2c14e' }], at: [G.x + rx, 15, G.z + rz], rot: [0, ry, 0] })
  s.push({ cyl: [3.4, 3.4, 6, 8], at: [G.x + 9, 3, G.z + 1], color: '#3a4a6a' })
  for (let k = 0; k < 8; k++) for (let y = 0; y < 4; y++) d.glow.push({ box: [1.8, 0.9, 0.06], at: [G.x + 9 + Math.sin((k + 0.5) * 0.785) * 3.18, 1 + y * 1.4, G.z + 1 + Math.cos((k + 0.5) * 0.785) * 3.18], rot: [0, (k + 0.5) * 0.785, 0], color: y % 2 ? '#2f5fd0' : '#1f4fb8' })
  d.solid.push([G.x + 9, G.z + 1, 3.2, 3.2])
  sign(d, 5.4, 0.7, [G.x, 4.2, G.z + 3.9], 0, '#a39784', '#2a2420', 'GEDÄCHTNISKIRCHE')
  // the Elephant Gate of the zoo
  const Z = ZOO
  for (const q of [-1, 1]) {
    put(d, 'sElephant', Z.x + q * 4.3, Z.z, { h: 2.6, rotY: q * 0.2, paint: tones('#8f8a7c', '#d9d2be'), solid: [1.1, 1.7] })
    s.push({ cyl: [0.5, 0.6, 5, 10], at: [Z.x + q * 2.2, 2.5, Z.z + 0.4], color: '#c8432f' })
    d.solid.push([Z.x + q * 2.2, Z.z + 0.4, 0.6, 0.6])
  }
  put(d, 'sPagodaGreen', Z.x, Z.z + 0.4, { h: 4, y: 4.6, maxW: 6 })
  sign(d, 4.2, 0.7, [Z.x, 4.4, Z.z + 1.6], 0, '#2f6b4f', '#ffe7a8', 'ZOO BERLIN', 'Elefantentor')
  put(d, 'sGiraffe', Z.x - 4, Z.z + 5, { h: 4.2, rotY: 0.6 })
  put(d, 'sZebra', Z.x + 4, Z.z + 5, { h: 1.6, rotY: -0.5 })
  put(d, 'gBear2', Z.x, Z.z + 5.6, { h: 1.6, rotY: 0.4, paint: { Brown: '#f4f2ea', 'Mat.10': '#ffffff' } })
  return d
}

/** Houses and towers beyond the edges. */
export function backdrop(): District {
  const d = district()
  const low = ['kcLowA', 'kcLowC', 'kcLowF', 'kcLowH', 'kcLowK', 'kcLowB', 'kcLowE']
  for (let x = -116, i = 0; x < 116; x += 7, i++) {
    if (x > 8 && x < 28) continue
    put(d, low[i % 7], x, BE.maxZ + 6 + (i % 3) * 2, { h: 9 + (i % 4) * 2 })
    put(d, low[(i + 2) % 7], x, BE.minZ - 7 - (i % 3) * 2, { h: 9 + (i % 3) * 2.4 })
  }
  for (let z = -100, i = 0; z < 66; z += 7, i++) {
    if (Math.abs(z) < 10 || (z > -100 && z < -82 && i)) continue
    put(d, low[i % 7], BE.minX - 5 - (i % 2) * 3, z, { h: 9 + (i % 4) * 2 })
    put(d, low[(i + 3) % 7], BE.maxX + 5 + (i % 2) * 3, z, { h: 9 + (i % 3) * 2.4 })
  }
  for (const [n, x, z, h] of [['kcSkyA', 92, 20, 30], ['kcSkyC', 96, 44, 36], ['kcSkyB', -94, 30, 28], ['kcSkyE', 60, 92, 30], ['kcSkyD', -40, 92, 34]] as const) put(d, n, x, z, { h })
  put(d, 'gTowerCrane', 44, -116, { h: 34, rotY: 0.6 })
  put(d, 'gTowerCrane', -30, 96, { h: 30, rotY: 2.2 })
  put(d, 'gWindTurbine', -110, -120, { h: 34 })
  return d
}
