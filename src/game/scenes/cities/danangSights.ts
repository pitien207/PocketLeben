import type { Vec3 } from '../../../data/config'
import { modelShapes } from '../shared/models'
import { place } from '../shared/props'
import { vnRoofShapes } from '../shared/vnRoof'
import { fountainWater, kFountain, kStall } from '../GermanyStreet/townProps'
import { moduleHouse } from '../GermanyStreet/kenneyHouses'
import { bench, bigHouse, bin, curvePoint, district, flag, flowers, hedge, houseRow, lamp, lathe, palm, paintAll, pot, put, rope, sign, slab, streetTable, tones, tree, tube, type District } from './kit'
import { ADMIN, ASIA, AVE, BANA, BEACH_ROAD, CABLE, CARP, CHAM, CHURCH, DN, DN_ROWS, DN_SPOTS, deckZ, HAN_BRIDGE, LINH_UNG, LOVE, MARBLE, MARINA, MARKET, NOVOTEL, RIVER, WHEEL } from './danangLayout'

/** 1.50 The districts and sights of Đà Nẵng (layout: danangLayout.ts). */

const GOLD = '#f2b52e'
const GOLD_D = '#d48f1c'
const STONE = tones('#9a9c94', '#e6e6de')
const MARBLE_W = tones('#b9b6ac', '#fbfaf4')

/** The dragon's body over the median of the bridge: tail in the west, head in the east looking at the sea. */
export const DRAGON: Vec3[] = [
  [-27, 0.6, 0], [-25, 3.4, 0], [-22.4, 5.4, 0], [-19.4, 4.4, 0], [-16.4, 1.4, 0], [-13, 0.9, 0], [-8.4, 3.2, 0], [-3.4, 7, 0], [4, 8.8, 0],
  [11.4, 7, 0], [16.4, 3.2, 0], [20, 1.1, 0], [23, 1.9, 0], [25.4, 5, 0], [27, 8.2, 0], [28.8, 10.2, 0], [31, 10.9, 0],
]
export const DRAGON_MOUTH: Vec3 = [36, 10.2, 0]

export function dragonBridge(): District {
  const d = district()
  const s = d.s
  // parapets over the water
  for (const z of [-9.2, 9.2]) {
    s.push({ box: [RIVER.x1 - RIVER.x0 + 2, 0.5, 0.36], at: [4, 0.25, z], color: '#e6e2d8' })
    s.push({ box: [RIVER.x1 - RIVER.x0 + 2, 0.08, 0.1], at: [4, 1.0, z], color: '#b8bcc4' })
    for (let x = RIVER.x0; x <= RIVER.x1; x += 1.5) s.push({ box: [0.07, 0.55, 0.07], at: [x, 0.74, z], color: '#b8bcc4' })
    for (let x = RIVER.x0 + 2; x < RIVER.x1; x += 6) lamp(d, x, z, z > 0 ? -1 : 1, 'z', '#8d95a0')
    d.solid.push([4, z, (RIVER.x1 - RIVER.x0) / 2 + 1, 0.2])
  }
  // body: the gold tube, darker rings, a fin of plates along the back, struts down to the median
  s.push({ geometry: tube(DRAGON, 0.95, 170, 14), color: GOLD, grad: [0.8, 1.12] })
  for (let i = 1; i < 96; i++) {
    const { p, dir } = curvePoint(DRAGON, i / 96)
    const a = Math.atan2(dir.y, dir.x)
    s.push({ group: [{ torus: [0.95, 0.075, 5, 18], at: [0, 0, 0], rot: [0, Math.PI / 2, 0], color: GOLD_D }], at: [p.x, p.y, 0], rot: [0, 0, a] })
    if (i % 2 === 0) s.push({ group: [{ cyl: [0, 0.42, 1.0, 4], at: [-0.12, 1.25, 0], rot: [0, 0, 0.35], scale: [1, 1, 0.3], color: i % 4 ? '#e86a2a' : '#f39a2b' }], at: [p.x, p.y, 0], rot: [0, 0, a] })
    // the lights along both flanks at night
    if (i % 3 === 0) for (const z of [-0.98, 0.98]) d.glow.push({ sphere: [0.13, 6, 5], at: [p.x, p.y, z], color: i % 2 ? '#ffd27a' : '#ff9a4a' })
    if (i % 5 === 0 && p.y > 2.4) for (const z of [-0.5, 0.5]) s.push({ cyl: [0.1, 0.1, p.y - 0.6, 6], at: [p.x, (p.y - 0.6) / 2, z], color: '#e9e6df' })
  }
  // the curled tail
  s.push({ cyl: [0.95, 0.3, 1.4, 12], at: [-27.2, 0.1, 0], rot: [0, 0, -0.2], color: GOLD })
  for (const [x, y, r] of [[-28.4, 1.2, 0.9], [-29, 2.6, 0.7], [-28.2, 3.6, 0.5]] as const) s.push({ cyl: [0, r * 0.6, r * 2, 5], at: [x, y, 0], rot: [0, 0, 0.9], scale: [1, 1, 0.4], color: '#f39a2b' })
  // the head (a library dragon's head, painted gold)
  s.push({ sphere: [1.25, 16, 12], at: [31.1, 10.9, 0], scale: [1.2, 1, 1], color: GOLD })
  put(d, 'sDragonHead', 32.6, 0, { h: 6, y: 8.2, rotY: Math.PI / 2, paint: { c0: '#2a1a10', c1: GOLD, c2: '#c8502a', c3: '#fff0c0' } })
  for (const z of [-0.75, 0.75]) {
    d.glow.push({ sphere: [0.24, 10, 8], at: [34.5, 12.0, z], color: '#ff5a3a' })
    s.push({ geometry: tube([[34.6, 10.3, z], [35.6, 9.8, z * 2.2], [35.2, 8.8, z * 3], [36.2, 8.2, z * 3.2]], 0.07, 20, 5), color: '#ffe9a8' })
  }
  // the median under it: a planted strip
  for (let x = -34; x < 37; x += 2.2) {
    if (x > RIVER.x0 - 1 && x < RIVER.x1 + 1) continue
    put(d, 'shrub1', x, 0, { h: 0.55, maxW: 1.2, paint: paintAll(Math.round(x) % 3 ? '#7cb85f' : '#e0708a') })
  }
  d.solid.push([0, 0, 36, 1.0])
  for (let x = -24; x <= 26; x += 3) d.glow.push({ sphere: [0.12, 6, 5], at: [x, 0.25, 1.05], color: '#ffd27a' })
  // the underpass portal at the east end of the avenue
  const px = AVE.x1
  s.push({ box: [1.2, 1.6, 18], at: [px + 1.2, 5.1, 0], color: '#d9d6cf' })
  for (const z of [-8.6, 8.6]) s.push({ box: [3.4, 5.9, 1], at: [px + 1.6, 2.95, z], color: '#cfcac0' })
  s.push({ box: [0.4, 4.4, 16.4], at: [px + 2.6, 2.2, 0], color: '#1b1d22' })
  s.push({ box: [6, 0.5, 19], at: [px + 4, 5.8, 0], color: '#8fbf6a' })
  s.push({ box: [4.2, 5.6, 18.4], at: [px + 5.1, 2.8, 0], color: '#cfcac0' })
  sign(d, 8, 1.1, [px + 0.5, 5.1, 0], -Math.PI / 2, '#1f5fae', '#ffffff', 'HẦM CHUI VÕ VĂN KIỆT', '→ Biển Mỹ Khê')
  d.solid.push([px + 4.6, 0, 2.7, 9.3])
  return d
}

export function hanBridge(): District {
  const d = district()
  const s = d.s
  const cz = (HAN_BRIDGE.z0 + HAN_BRIDGE.z1) / 2
  for (const z of [HAN_BRIDGE.z0, HAN_BRIDGE.z1]) {
    s.push({ box: [RIVER.x1 - RIVER.x0 + 1, 0.9, 0.25], at: [4, 0.45, z], color: '#dfe3e8' })
    d.solid.push([4, z, (RIVER.x1 - RIVER.x0) / 2 + 0.5, 0.2])
  }
  // two pylons with a fan of cables
  for (const z of [HAN_BRIDGE.z0 + 0.5, HAN_BRIDGE.z1 - 0.5]) {
    s.push({ box: [1.0, 15, 0.9], at: [4, 7.5, z], color: '#f4f1ea' })
    s.push({ cyl: [0, 0.55, 1.6, 4], at: [4, 15.8, z], color: '#d8432f' })
    for (let k = 1; k <= 7; k++) for (const q of [-1, 1]) s.push(rope([4, 14.5 - k * 0.5, z], [4 + q * (2 + k * 1.45), 0.9, z], 0.05, k % 2 ? '#ffffff' : '#f4c94e'))
    d.solid.push([4, z, 0.7, 0.6])
  }
  for (const y of [5.5, 10.5]) s.push({ box: [0.8, 0.8, HAN_BRIDGE.z1 - HAN_BRIDGE.z0 - 1], at: [4, y, cz], color: '#f4f1ea' })
  for (let x = RIVER.x0 + 1; x < RIVER.x1; x += 1.2) for (const z of [HAN_BRIDGE.z0, HAN_BRIDGE.z1]) d.glow.push({ sphere: [0.09, 6, 4], at: [x, 1.0, z], color: ['#ff5a6a', '#ffd23f', '#5ad1ff', '#9b7bff'][Math.abs(Math.round(x)) % 4] })
  sign(d, 5, 0.8, [RIVER.x0 - 2.6, 2.6, HAN_BRIDGE.z1 + 0.8], 0, '#1f5fae', '#ffffff', 'CẦU SÔNG HÀN')
  for (const x of [RIVER.x0 - 4.6, RIVER.x0 - 0.7]) s.push({ cyl: [0.07, 0.08, 2.4, 6], at: [x, 1.2, HAN_BRIDGE.z1 + 0.7], color: '#8d95a0' })
  return d
}

/** Boats on the river, Love Bridge, the carp, DHC marina. */
export function riverside(): District {
  const d = district()
  const s = d.s
  // Love bridge: a pier with heart lamps and padlocks on the rails
  s.push(slab(LOVE.x0, LOVE.z0, LOVE.x1 + 0.4, LOVE.z1, 0.05, '#b98a64', 0.08))
  for (let x = LOVE.x0 + 0.8; x < LOVE.x1; x += 2.1)
    for (const z of [LOVE.z0 + 0.3, LOVE.z1 - 0.3]) {
      s.push({ cyl: [0.05, 0.07, 3.2, 6], at: [x, 1.6, z], color: '#8d95a0' })
      const heart = modelShapes('sHeart', { height: 0.8, paint: paintAll('#ff3b5c') })
      if (heart) d.glow.push(place(heart, [x, 3.1, z]))
      s.push({ box: [2.1, 0.06, 0.06], at: [x, 0.95, z], color: '#8d95a0' })
      for (let k = -3; k <= 3; k++) s.push({ box: [0.12, 0.16, 0.06], at: [x + k * 0.28, 0.8 - (k % 2) * 0.12, z], color: ['#f4c04e', '#d4473b', '#c9ced8', '#e86a92'][(k + 8) % 4] })
    }
  for (const z of [LOVE.z0 + 0.3, LOVE.z1 - 0.3]) d.solid.push([(LOVE.x0 + LOVE.x1) / 2, z, (LOVE.x1 - LOVE.x0) / 2, 0.15])
  d.solid.push([LOVE.x0 + 0.1, (LOVE.z0 + LOVE.z1) / 2, 0.15, (LOVE.z1 - LOVE.z0) / 2])
  sign(d, 4.4, 1.0, [LOVE.x1 + 0.6, 3.6, (LOVE.z0 + LOVE.z1) / 2], Math.PI / 2, '#ff6f91', '#ffffff', 'CẦU TÌNH YÊU', '♥ Love Bridge ♥')
  for (const z of [LOVE.z0 + 1.6, LOVE.z1 - 1.6]) s.push({ cyl: [0.08, 0.1, 3.4, 6], at: [LOVE.x1 + 0.5, 1.7, z], color: '#d94f74' })
  // the carp turning into a dragon: white marble on waves, a fountain at its feet
  const f = kFountain(3)
  if (f) s.push(place(f, [CARP.x, 0, CARP.z]))
  d.fountains.push({ ...fountainWater(CARP.x, CARP.z, 3), jet: 2.2 })
  d.solid.push([CARP.x, CARP.z, 2.7, 2.7])
  put(d, 'sCarp', CARP.x, CARP.z, { h: 4.2, y: 1.6, rotY: -Math.PI / 2, paint: { c0: '#3a3a3a', c1: '#f4f2ea', c2: '#e6e2d6', c3: '#fbfaf4' } })
  put(d, 'sDragonHead', CARP.x - 1.8, CARP.z, { h: 2.4, y: 3.0, rotY: -Math.PI / 2, paint: MARBLE_W })
  for (const [dx, dz] of [[-1.2, 0.8], [1.0, -0.9], [0.4, 1.2]]) put(d, 'ktRockSmall', CARP.x + dx, CARP.z + dz, { h: 1.1, y: 0.4, paint: MARBLE_W })
  // marina: floating jetties, yachts and sailing boats
  for (const z of [MARINA.z0 + 4, MARINA.z0 + 12, MARINA.z0 + 19]) s.push(slab(9, z - 0.6, 16, z + 0.6, 0.04, '#c4a074', 0.1))
  put(d, 'sYacht', 11, MARINA.z0 + 7.6, { scale: 0.75, y: -0.35, rotY: 0.02, paint: tones('#39404a', '#ffffff') })
  put(d, 'sYacht', 11.4, MARINA.z0 + 1.0, { scale: 0.6, y: -0.3, paint: tones('#2f4f8f', '#f4f4f4') })
  put(d, 'sSailboat', 11, MARINA.z0 + 15.4, { h: 6.4, y: -0.6, rotY: Math.PI / 2 + 0.1 })
  put(d, 'sSailboat', 12.6, MARINA.z0 + 17.4, { h: 5.8, y: -0.6, rotY: Math.PI / 2 - 0.2 })
  // boats elsewhere on the river
  put(d, 'sShip', 1, 40, { scale: 0.9, y: -0.6, rotY: 0.05 })
  put(d, 'sFishingBoat', 8, 60, { scale: 0.9, y: -0.5, rotY: 1.5 })
  put(d, 'sFishingBoat2', -2, -42, { scale: 0.95, y: -0.5, rotY: 1.7 })
  put(d, 'sCruise', 3, -112, { scale: 0.8, y: -1, rotY: 0 })
  put(d, 'sFishingBoat', 11, 26, { scale: 0.8, y: -0.5, rotY: 1.2 })
  // both promenades: railings, lamps, trees, benches
  for (const [x, side] of [[RIVER.x0 - 0.3, -1], [RIVER.x1 + 0.3, 1]] as const) {
    for (let z = DN.minZ; z < DN.maxZ; z += 2) {
      const open = (z > -11 && z < 9) || (z > HAN_BRIDGE.z0 - 2 && z < HAN_BRIDGE.z1) || (side === 1 && ((z > LOVE.z0 - 2 && z < LOVE.z1) || (z > MARINA.z0 - 1 && z < MARINA.z1)))
      if (open) continue
      s.push({ box: [0.08, 0.06, 2], at: [x, 0.95, z + 1], color: '#dfe3e8' })
      s.push({ box: [0.06, 0.05, 2], at: [x, 0.5, z + 1], color: '#dfe3e8' })
      s.push({ cyl: [0.06, 0.08, 1, 6], at: [x, 0.5, z], color: '#f4f4f0' })
    }
    const tx = side === -1 ? -12 : 19.4
    for (let z = DN.minZ + 5, i = 0; z < DN.maxZ; z += 9, i++) {
      if (Math.abs(z) < 13 || (z > HAN_BRIDGE.z0 - 4 && z < HAN_BRIDGE.z1 + 4)) continue
      if (side === 1 && z > CARP.z - 7 && z < LOVE.z1 + 4) continue
      if (i % 2) palm(d, tx, z, i + 40)
      else tree(d, tx, z, i + 60, i % 4 ? 'green' : 'blossom', 1.2)
      lamp(d, tx - side * 2, z + 4.5, side === -1 ? 1 : -1, 'x', '#5d6a76')
      if (i % 3 === 0) bench(d, tx + side * 1.8, z + 2.4, side === -1 ? Math.PI / 2 : -Math.PI / 2)
    }
  }
  // marble sculptures on Bạch Đằng, food carts
  put(d, 'sStatueMary', -17, 24, { h: 2.8, rotY: 1.2, paint: MARBLE_W, solid: [0.6, 0.6] })
  put(d, 'sLion', -17, -22, { h: 1.6, rotY: 1.2, paint: MARBLE_W, solid: [0.5, 1.0] })
  put(d, 'sElephant', -17, 44, { h: 2.2, rotY: 1.5, paint: MARBLE_W, solid: [0.9, 1.4] })
  put(d, 'sTurtle', -17, -60, { scale: 1.2, rotY: 1.2, paint: MARBLE_W, solid: [0.9, 1.3] })
  put(d, 'sVendor', -17.6, 36, { h: 2.3, rotY: 1.4, solid: [0.9, 1.2] })
  put(d, 'sVendor', -17.6, -32, { h: 2.3, rotY: 1.8, solid: [0.9, 1.2] })
  for (const [z, i] of [[30, 1], [-37, 2], [-50, 3]] as const) streetTable(d, -18.4, z, i)
  sign(d, 5.6, 0.9, [-15, 3.0, -15.5], 0, '#1f5fae', '#ffffff', 'PHỐ ĐI BỘ BẠCH ĐẰNG')
  for (const x of [-17.6, -12.4]) s.push({ cyl: [0.07, 0.09, 2.9, 6], at: [x, 1.45, -15.6], color: '#dfe3e8' })
  flag(d, -10, 13, 7)
  return d
}

function chamTower(d: District, x: number, z: number) {
  const brick = tones('#7a3a24', '#c9764a')
  for (const [y, w, h] of [[0, 4.2, 4.4], [4.4, 3.3, 2.8], [7.2, 2.4, 2.2], [9.4, 1.5, 1.6]] as const) {
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2
      const m = modelShapes('kfWindowDoorRound', { paint: brick })
      if (m) d.s.push({ group: [{ group: m, scale: [w * 0.5, h / 0.625, w * 0.5] }], at: [x + Math.sin(a) * w * 0.26, y, z + Math.cos(a) * w * 0.26], rot: [0, a, 0] })
    }
    d.s.push({ box: [w * 0.82, h, w * 0.82], at: [x, y + h / 2, z], color: '#b0623c' })
    d.s.push({ box: [w + 0.2, 0.3, w + 0.2], at: [x, y + h - 0.1, z], color: '#8f4a2c' })
  }
  d.s.push({ cyl: [0, 0.8, 1.6, 8], at: [x, 11.7, z], color: '#a85a36' })
  d.solid.push([x, z, 2.1, 2.1])
}

/** West: home row, offices, Chợ Hàn, the pink church, the administration tower. */
export function west(): District {
  const d = district()
  const s = d.s
  for (const r of DN_ROWS.filter((q) => q.id.startsWith('w'))) houseRow(d, r)
  // avenue pavements: trees and lamps
  for (let x = -73, i = 0; x < -24; x += 8, i++) {
    if (x < -33) {
      tree(d, x, -9.6, i + 11, i % 3 === 1 ? 'blossom' : 'green', 1.05)
      lamp(d, x + 4, -8.9, 1)
    }
    lamp(d, x + 4, 8.9, -1)
    if (i > 1) tree(d, x + 1, 10, i + 31, i % 3 ? 'green' : 'blossom', 1.05)
  }
  bin(d, -37.4, -12.9)
  pot(d, -24.4, -13.3, 3)
  pot(d, -29.8, -13.3, 4)
  // bubble tea kiosk
  put(d, 'sBooth', DN_SPOTS.tea.x, DN_SPOTS.tea.z - 0.4, { h: 2.6, paint: { mat8: '#ff8fb0' } })
  d.solid.push([DN_SPOTS.tea.x, DN_SPOTS.tea.z - 0.4, 1.4, 0.7])
  sign(d, 2.7, 0.5, [DN_SPOTS.tea.x, 2.75, DN_SPOTS.tea.z + 0.5], 0, '#c2527a', '#ffffff', 'TRÀ SỮA BIỂN XANH')
  // petrol pumps + airport shuttle on the south side
  for (const x of [-73.4, -71.4]) put(d, 'gasCan', x, 12.2, { h: 1.6, maxW: 1.2, solid: [0.5, 0.35], paint: tones('#b0281f', '#f39a2b') })
  sign(d, 3.2, 0.7, [-72.4, 3.1, 12.6], Math.PI, '#f39a2b', '#ffffff', 'XĂNG DẦU', 'A95 · E5')
  for (const x of [-74, -70.8]) s.push({ cyl: [0.06, 0.06, 2.8, 6], at: [x, 1.4, 12.7], color: '#8d95a0' })
  put(d, 'kvVan', -66.8, 11.6, { h: 1.9, rotY: Math.PI / 2, solid: true, paint: (_m, c) => (parseInt(c.slice(1, 3), 16) > 180 ? '#f6f6f2' : c) })
  sign(d, 2.6, 0.8, [-62.6, 2.5, 12.6], Math.PI, '#2f6fb0', '#ffffff', 'SÂN BAY ✈', 'Shuttle')
  s.push({ cyl: [0.06, 0.06, 2.4, 6], at: [-62.6, 1.2, 12.7], color: '#8d95a0' })
  // Cham museum: yellow colonial wing, a brick Cham tower in the garden
  bigHouse(d, 'colonial', CHAM.x, CHAM.z, CHAM.d + 3, CHAM.w - 4, Math.PI / 2, 77, { floors: 2, wall: '#f4cf7a', shutter: '#8a5a3a', fh: 3.2 })
  sign(d, 7, 0.9, [CHAM.x + 5.5, 3.6, CHAM.z], Math.PI / 2, '#7a3a1f', '#ffe7b0', 'BẢO TÀNG ĐIÊU KHẮC CHĂM', 'Museum of Cham Sculpture')
  chamTower(d, -26, 35.4)
  put(d, 'sElephant', -22.8, 28.6, { h: 1.6, rotY: 1.6, paint: tones('#7a4a34', '#c98a5a'), solid: [1.0, 0.7] })
  put(d, 'sLion', -22.8, 17.4, { h: 1.3, rotY: 1.6, paint: tones('#7a4a34', '#c98a5a'), solid: [0.8, 0.5] })
  // Chợ Hàn
  bigHouse(d, 'colonial', MARKET.x, MARKET.z, MARKET.w, MARKET.d, 0, 81, { floors: 2, fh: 4.0, wall: '#f4dfae', awning: '#d4473b', rail: '#c8653d', shutter: '#c8653d', shop: true })
  s.push(...vnRoofShapes([MARKET.x, 10.6, MARKET.z + 2], 9, 6, { tiers: 1, color: '#c8502a', rise: 2 }))
  sign(d, 8, 1.6, [MARKET.x, 7.6, MARKET.z + MARKET.d / 2 + 0.7], 0, '#c8322b', '#ffe08a', 'CHỢ HÀN', 'Hàn Market · 1940')
  for (let i = 0; i < 6; i++) {
    const st = kStall(i, i % 2 ? 'red' : 'green', ['#d4473b', '#f4c04e', '#3fae72', '#4f86d9'][i % 4])
    const x = MARKET.x - 13.5 + i * 3 + (i > 2 ? 12 : 0)
    if (st) s.push(place(st, [x, 0, -40.2], Math.PI))
    d.solid.push([x, -40.2, 1.3, 1.1])
  }
  // the pink cathedral
  put(d, 'sChurchPink', CHURCH.x, CHURCH.z, { h: 25, solid: [5.0, 9.4], paint: { c0: '#6b5a66', c1: '#e8688a', c2: '#ffd23f', c3: '#f7b9c8' } })
  put(d, 'sStatueMary', CHURCH.x + 8.2, CHURCH.z + 4, { h: 2.6, paint: MARBLE_W, solid: [0.6, 0.6] })
  for (const [dx, dz] of [[-7.4, 8], [8, 8.6], [8, 1]]) flowers(d, CHURCH.x + dx, CHURCH.z + dz, Math.round(dx * 3 + dz + 60))
  // Hùng Vương market street
  for (let x = -70, i = 0; x < -25; x += 11, i++) {
    lamp(d, x, -44.2, 1)
    if (i % 2 === 0 && x < -52) tree(d, x + 5, -38.6, i + 71, 'green', 1.1)
  }
  put(d, 'sVendor', -71, -38.8, { h: 2.3, rotY: 0.3, solid: [1.2, 0.9] })
  // administration centre: the round glass "corn" tower
  const A = ADMIN
  const prof: [number, number][] = [[0, 0], [7.2, 0], [7.4, 3], [6.2, 5], [6.6, 14], [6.5, 24], [6.0, 34], [5.0, 41], [3.4, 45.5], [0, 46]]
  s.push({ geometry: lathe(prof, 36), at: [A.x, 0, A.z], color: '#8fc4d8', grad: [0.82, 1.1] })
  for (let y = 6; y < 44; y += 1.5) {
    const r = y < 14 ? 6.55 : y < 24 ? 6.6 : y < 34 ? 6.5 - ((y - 24) / 10) * 0.45 : y < 41 ? 6.05 - (y - 34) / 7 : 5 - ((y - 41) / 4.5) * 1.6
    s.push({ torus: [r, 0.13, 4, 36], at: [A.x, y, A.z], rot: [Math.PI / 2, 0, 0], color: '#f4f6f8' })
  }
  s.push({ cyl: [0.1, 0.16, 5, 6], at: [A.x, 48, A.z], color: '#dfe3e8' })
  s.push({ cyl: [9.4, 9.8, 0.3, 32], at: [A.x, 0.15, A.z], color: '#e6e2d8' })
  d.solid.push([A.x, A.z, 7, 7])
  sign(d, 7, 0.9, [A.x, 3.9, A.z + 7.6], 0, '#c8322b', '#ffe08a', 'TRUNG TÂM HÀNH CHÍNH', 'Thành phố Đà Nẵng')
  for (const x of [-71.5, -53]) flag(d, x, -75, 7)
  // Novotel + a square with a fountain
  put(d, 'sHotel', NOVOTEL.x, NOVOTEL.z, { h: 30, solid: [13, 6], paint: { c0: '#1f4a5c', c1: '#5f9cc4', c2: '#3f86c8', c3: '#b7c9ea', c4: '#f2f4fa' } })
  const ff = kFountain(3.2)
  if (ff) s.push(place(ff, [-40, 0, -76]))
  d.fountains.push(fountainWater(-40, -76, 3.2))
  d.solid.push([-40, -76, 3, 3])
  for (const [x, z, i] of [[-48, -70, 1], [-32, -70, 2], [-48, -82, 3], [-32, -82, 4], [-28, -76, 5], [-49.5, -62.5, 6]] as const) tree(d, x, z, i + 90, i % 2 ? 'blossom' : 'green', 1.3)
  for (const [x, r] of [[-44.5, Math.PI / 2], [-35.5, -Math.PI / 2]] as const) bench(d, x, -76, r)
  for (let k = 0; k < 8; k++) flowers(d, -40 + Math.cos((k / 8) * 6.28 + 0.4) * 5.4, -76 + Math.sin((k / 8) * 6.28 + 0.4) * 5.4, k)
  return d
}

/** Asia Park: the gate, the Sun Wheel, booths, balloons, little temples of Asia. */
export function asiaPark(): District {
  const d = district()
  const s = d.s
  const gx = -50
  s.push(...vnRoofShapes([gx, 5.2, 40.6], 9, 2.2, { tiers: 2, color: '#d8432f', wall: '#f4c04e' }))
  for (const x of [gx - 4.2, gx + 4.2]) {
    s.push({ cyl: [0.4, 0.45, 5.2, 10], at: [x, 2.6, 40.6], color: '#c8322b' })
    d.solid.push([x, 40.6, 0.5, 0.5])
    put(d, 'sLanternRed', x, 41.2, { h: 0.9, y: 3.6 })
  }
  sign(d, 5.2, 0.9, [gx, 4.8, 39.3], Math.PI, '#c8322b', '#ffe08a', 'ASIA PARK', 'Công viên Châu Á')
  sign(d, 5.2, 0.9, [gx, 4.8, 41.8], 0, '#c8322b', '#ffe08a', 'ASIA PARK', 'Công viên Châu Á')
  put(d, 'sFerris', WHEEL.x, WHEEL.z, { h: 27, solid: [8, 2.4], paint: { c0: '#e0457b', c1: '#f4f4f0' } })
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2
    d.glow.push({ sphere: [0.22, 8, 6], at: [WHEEL.x + Math.cos(a) * 11.4, 13.6 + Math.sin(a) * 11.4, WHEEL.z + 1.2], color: ['#ff5a6a', '#ffd23f', '#5ad1ff', '#9bff8a'][k % 4] })
  }
  sign(d, 4.4, 0.8, [WHEEL.x, 2.6, WHEEL.z + 3.6], 0, '#2f4f8f', '#ffd23f', 'SUN WHEEL', 'Vé 100.000đ')
  for (const x of [WHEEL.x - 2, WHEEL.x + 2]) s.push({ cyl: [0.07, 0.08, 2.4, 6], at: [x, 1.2, WHEEL.z + 3.5], color: '#8d95a0' })
  put(d, 'sPagodaGreen', -34, 65, { h: 10, solid: true })
  put(d, 'sPagodaRed', -71, 49, { h: 15, maxW: 8, solid: true })
  put(d, 'sPagodaDark', -41, 50, { h: 9, solid: true })
  put(d, 'sBalloon', -28, 52, { h: 11 })
  d.solid.push([-28, 52, 0.8, 0.8])
  put(d, 'sElephant', -50, 71, { h: 2.6, rotY: 2.6, solid: true })
  put(d, 'sGiraffe', -45.4, 71, { h: 4.2, rotY: 3.0, solid: true })
  for (const [x, z, r, c] of [[-74, 60, Math.PI / 2, '#f4c04e'], [-74, 67, Math.PI / 2, '#4f86d9'], [-25, 45, -Math.PI / 2, '#3fae72'], [-41.5, 61.6, 0, '#ff8fb0']] as const) put(d, 'sBooth', x, z, { h: 2.6, rotY: r, solid: true, paint: { mat8: c } })
  const keep: [number, number, number][] = [[WHEEL.x, WHEEL.z, 13], [-34, 65, 7], [-71, 49, 7], [-41, 50, 7], [-28, 52, 4], [-48, 71, 6], [-41.5, 61.6, 3], [-25, 45, 4]]
  for (let i = 0; i < 16; i++) {
    const x = ASIA.x0 + 4 + ((i * 17.3) % 46)
    const z = 44 + ((i * 11.7) % 27)
    if (Math.abs(x - gx) < 4.4 || (z > 55 && z < 60.4) || keep.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r)) continue
    if (i % 2) palm(d, x, z, i + 5)
    else tree(d, x, z, i + 120, 'blossom', 1.1)
  }
  for (const [x, z] of [[-54, 48], [-46, 48], [-54, 54], [-46, 54]] as const) {
    lamp(d, x, z, 1, 'z', '#7a3a5a')
    flowers(d, x + (x < -50 ? -1.2 : 1.2), z + 1, Math.round(100 + x + z))
  }
  hedge(d, ASIA.x0, ASIA.z0 - 0.4, gx - 6, ASIA.z0 - 0.4)
  hedge(d, gx + 6, ASIA.z0 - 0.4, ASIA.x1, ASIA.z0 - 0.4)
  return d
}

/** East: An Thượng, hotels, the beach. */
export function east(): District {
  const d = district()
  const s = d.s
  for (const r of DN_ROWS.filter((q) => q.id.startsWith('e'))) houseRow(d, r, ['hotel', 'modern', 'pastel', 'colonial'])
  for (let x = 26, i = 0; x < 34; x += 7, i++) {
    lamp(d, x, -8.9, 1)
    lamp(d, x, 8.9, -1)
    palm(d, x + 3.5, -10.2, i + 3)
    palm(d, x + 3.5, 10.4, i + 7)
  }
  for (let x = 27, i = 0; x < 44; x += 6, i++) {
    lamp(d, x, -38, 1)
    if (i % 2) streetTable(d, x + 2, -35, i)
    streetTable(d, x + 2, 34, i + 2)
    if (i % 2 === 0) palm(d, x, 37.4, i + 20)
  }
  put(d, 'sSurfboard', 26.4, 30.5, { h: 2.1, rotY: 0.4, paint: { FFFFFF: '#ffffff', F44336: '#2f8c9f' } })
  put(d, 'sSurfboard', 27.1, 30.5, { h: 2.1, rotY: 0.2, paint: { FFFFFF: '#ffe08a', F44336: '#d4473b' } })
  // tall hotels behind the map edge
  put(d, 'sTowerBrown', -24, -118, { h: 30 })
  // beach road: palms and lamps
  for (let z = DN.minZ + 3, i = 0; z < DN.maxZ; z += 8, i++) {
    palm(d, BEACH_ROAD.x1 + 1.4, z, i + 50, 7)
    if (Math.abs(z) > 12 && z < 50) palm(d, BEACH_ROAD.x0 - 1.2, z + 4, i + 80, 6.4)
    lamp(d, BEACH_ROAD.x1 + 0.8, z + 4, -1, 'x', '#5d6a76')
  }
  // the beach
  sign(d, 7, 1.5, [60.6, 1.9, 0], -Math.PI / 2, '#2f8c9f', '#ffffff', 'BIỂN MỸ KHÊ', 'My Khe Beach')
  for (const z of [-2.8, 2.8]) s.push({ cyl: [0.12, 0.14, 1.4, 8], at: [60.7, 0.7, z], color: '#f4f4f0' })
  d.solid.push([60.7, 0, 0.2, 3.4])
  for (let z = DN.minZ + 8, i = 0; z < DN.maxZ - 3; z += 6.2, i++) {
    if ((z > -38 && z < -22) || Math.abs(z - 10) < 5 || Math.abs(z + 8) < 4.6 || Math.abs(z + 70) < 4) continue
    const x = 65 + (i % 2) * 3.2
    if (i % 3 === 0) put(d, 'sBeachSet', x, z, { h: 2.7, rotY: -Math.PI / 2 + 0.2, solid: [0.9, 0.9] })
    else {
      put(d, i % 3 === 1 ? 'sParasol' : 'sThatch', x, z, { h: 2.6, paint: i % 3 === 1 ? { mat5: ['#d4473b', '#f4c04e', '#3fae72', '#009ee6'][i % 4] } : undefined })
      d.trunks.push([x, z])
      for (const q of [-1, 1]) put(d, 'sLounger', x + 0.2, z + q * 1.1, { scale: 1, rotY: 0.05 * q, paint: { mat11: ['#2f8c9f', '#f39a2b'][i % 2] }, solid: [0.8, 0.35] })
    }
  }
  for (const z of [10, -70]) {
    put(d, 'sLifeguard', 69.4, z, { h: 4.2, rotY: -Math.PI / 2, solid: [1.6, 1.4] })
    s.push({ cyl: [0.04, 0.05, 3.4, 5], at: [72, 1.7, z + 3.2], color: '#e9e9e9' })
    s.push({ box: [0.9, 0.35, 0.03], at: [72.5, 3.2, z + 3.2], color: '#d4473b' })
    s.push({ box: [0.9, 0.35, 0.03], at: [72.5, 2.85, z + 3.2], color: '#f4c04e' })
  }
  put(d, 'sLifeRing', 67.2, 13.0, { scale: 1.2, y: 0.05 })
  put(d, 'sBeachBall', 64, -12, { h: 0.5 })
  put(d, 'sBeachBall', 62, 30, { h: 0.5 })
  // volleyball
  for (const z of [-5.5, -11.5]) s.push({ cyl: [0.06, 0.06, 2.4, 6], at: [66.5, 1.2, z], color: '#f4f4f0' })
  s.push({ box: [0.03, 0.9, 6], at: [66.5, 1.9, -8.5], color: '#e9ecef' })
  // thúng chai: round basket boats (the food pack's bowl in woven-bamboo colours)
  for (const [x, z, y, r] of [[64, -26, 0, 0], [66.6, -28.6, 0, 0.3], [63.4, -31, 0, 0], [67.4, -32.4, 0.1, 0.4], [64.6, -35.2, 0, 0]] as const) {
    const b = modelShapes('bowl', { height: 0.85, paint: (_m, c) => (parseInt(c.slice(1, 3), 16) > 120 ? '#b98a54' : '#6b4a2c') })
    if (b) s.push({ group: b, at: [x, y, z], rot: [r, z, 0] })
    s.push({ torus: [1.28, 0.07, 5, 24], at: [x, 0.84 + y, z], rot: [Math.PI / 2 + r, 0, 0], color: '#4a3220' })
    d.solid.push([x, z, 1.1, 1.1])
  }
  for (let k = 0; k < 4; k++) s.push({ cyl: [0.04, 0.04, 2.2, 5], at: [61.2, 0.06, -24 - k * 0.3], rot: [0, 0, Math.PI / 2], color: '#8a5a3a' })
  put(d, 'sFishingBoat', 92, -40, { scale: 1.2, y: -0.4, rotY: 0.5 })
  put(d, 'sFishingBoat2', 100, 10, { scale: 1.2, y: -0.4, rotY: 2.1 })
  put(d, 'sSailboat', 96, 38, { h: 9, y: -0.6, rotY: 0.4 })
  put(d, 'sSailboat', 110, -14, { h: 9, y: -0.6, rotY: 2.4 })
  put(d, 'sCruise', 128, 60, { scale: 1.2, y: -1.4, rotY: 0.3 })
  return d
}

/** Sơn Trà: the hill, Linh Ứng pagoda, the Lady Buddha on her lotus. */
export function sonTra(): District {
  const d = district()
  const s = d.s
  const { x, z } = LINH_UNG
  s.push({ cyl: [8.2, 8.6, 0.5, 8], at: [x, 0.25, z], color: '#d9d4c6' })
  s.push({ cyl: [6.2, 6.6, 1.4, 8], at: [x, 1.0, z], color: '#e9e5da' })
  s.push({ cyl: [4.6, 5.0, 1.6, 8], at: [x, 2.4, z], color: '#f4f1e8' })
  put(d, 'sLotus', x, z, { scale: 0.86, y: 2.9, paint: paintAll('#fbe3ea') })
  put(d, 'sStatueRobe', x, z, { h: 18, y: 4.2, paint: paintAll('#fbfaf6') })
  s.push({ torus: [2.0, 0.14, 8, 36], at: [x, 20.6, z - 0.9], color: '#f4d27a' })
  // her long veil (a soft cape behind)
  s.push({ geometry: lathe([[0.2, 18.2], [1.1, 17.2], [1.6, 14.5], [2.1, 10], [2.6, 5.4]], 20), at: [x, 4.0, z - 0.9], scale: [1.2, 1, 0.5], color: '#f2f0ea' })
  d.solid.push([x, z, 7.4, 7.4])
  // the hall to the side and the three-door gate
  bigHouse(d, 'colonial', 28.6, -97.4, 7, 6, 0, 301, { floors: 1, fh: 3.8, wall: '#f4cf7a', shop: false }, true)
  s.push(...vnRoofShapes([28.6, 4.0, -97.4], 7.4, 6.4, { tiers: 2, color: '#b8573a' }))
  put(d, 'sPagodaRed', 43, -99, { h: 17, maxW: 6, solid: true, paint: { c0: '#a8432f', c1: '#b8573a', c2: '#e8c070', c3: '#f2d9a8', c4: '#7a4434', c5: '#f4e6c8' } })
  const gz = -68
  for (const gx of [x - 5, x, x + 5]) {
    const mid = gx === x
    const w = mid ? 4.2 : 3
    const h = mid ? 5 : 3.9
    s.push(...vnRoofShapes([gx, h, gz], w, 1.8, { color: '#b8573a', tiers: mid ? 2 : 1 }))
    for (const q of [-1, 1]) {
      s.push({ box: [0.6, h, 0.9], at: [gx + (q * w) / 2, h / 2, gz], color: '#e8c070' })
      d.solid.push([gx + (q * w) / 2, gz, 0.35, 0.5])
    }
  }
  sign(d, 3.6, 0.8, [x, 4.6, gz + 1.05], 0, '#8a2f1f', '#ffe08a', 'CHÙA LINH ỨNG')
  for (const q of [-1, 1]) {
    put(d, 'sLion', x + q * 3, gz + 3.4, { h: 1.7, rotY: 0, paint: MARBLE_W, solid: [0.5, 1.0] })
    put(d, 'uBrassPot', x + q * 1.6, -81, { h: 0.9 })
  }
  put(d, 'uBrassPot', x, -81.2, { h: 1.3, solid: [0.5, 0.5] })
  for (let k = 0; k < 5; k++) for (const q of [-1, 1]) put(d, 'sStatueRobe', x + q * 6.4, -70 - k * 2.3, { h: 1.9, rotY: -q * 1.2, paint: MARBLE_W, solid: [0.4, 0.4] })
  for (const [mx, mz, r, n, y] of [[26.4, -70.6, 0.6, 'sMonkey', 0], [26.9, -74.6, 2.0, 'sMonkey2', 0], [25.2, -72.8, -0.4, 'sMonkey', 1.15], [24.9, -69.4, 1.2, 'sMonkey2', 0]] as const) put(d, n, mx, mz, { scale: 1.1, rotY: r, y, paint: n === 'sMonkey' ? { c0: '#5a4a44', c1: '#8a5a3a', c2: '#c9b8a8', c3: '#f0e0d0' } : undefined })
  put(d, 'sRockD', 25.2, -72.8, { h: 1.2, paint: STONE, solid: [0.6, 0.6] })
  for (const [rx, rz, h, n] of [[45, -103, 6, 'sRockB'], [45.4, -84, 2.6, 'sRockC'], [25, -89.6, 2.0, 'sRockD'], [45, -72, 2, 'sRockC']] as const) put(d, n, rx, rz, { h, paint: STONE, solid: true })
  for (let i = 0; i < 8; i++) tree(d, i % 2 ? 24.6 : 45.6, -76 - i * 3.4, i + 200, i % 3 ? 'green' : 'blossom', 1.1, false)
  for (let i = 0; i < 12; i++) flowers(d, x + Math.cos((i / 12) * 6.28) * 9.3, z + Math.sin((i / 12) * 6.28) * 9.3, i, 0.8)
  return d
}

/** Ngũ Hành Sơn: limestone rocks with a cave gate, the seven-storey tower, the stone carvers' village. */
export function marble(): District {
  const d = district()
  const s = d.s
  const R: [string, number, number, number, number][] = [
    ['sRockA', 29, 65, 17, 0.4], ['sRockB', 41, 66.4, 20, 1.4], ['sRockC', 34.8, 70, 12, 2], ['sRockD', 26, 73, 9, 0.2], ['sRockC', 44.6, 59, 6, 1], ['sRockA', 25.2, 57.6, 6, 2.2],
  ]
  let i2 = 0
  for (const [n, x, z, h, r] of R) put(d, n, x, z, { h, rotY: r, paint: paintAll(i2++ % 2 ? '#b9bfb4' : '#c9cdc2'), solid: true })
  for (let i = 0; i < 16; i++) {
    const [, x, z, h] = R[i % R.length]
    put(d, ['bush1', 'bush2', 'shrub1'][i % 3], x + Math.sin(i * 2.4) * 2.4, z + Math.cos(i * 1.7) * 2.2, { h: 1.5, y: h * (0.25 + (i % 4) * 0.17), paint: paintAll(['#6fae5a', '#5f9e4f', '#86bf63'][i % 3]) })
  }
  // cave gate + steps (faces north, toward the village)
  s.push(...vnRoofShapes([34.8, 4.4, 59], 5, 1.8, { tiers: 2, color: '#7a6a5a', wall: '#e8c070' }))
  for (const q of [-1, 1]) {
    s.push({ box: [0.7, 4.4, 0.9], at: [34.8 + q * 2.5, 2.2, 59], color: '#d9c39a' })
    d.solid.push([34.8 + q * 2.5, 59, 0.4, 0.5])
  }
  s.push({ box: [4.2, 4, 0.3], at: [34.8, 2, 61.4], color: '#23211f' })
  for (let k = 0; k < 3; k++) s.push({ box: [4, 0.12 * (3 - k), 0.6], at: [34.8, 0.06 * (3 - k), 58.6 - k * 0.6], color: '#cfcac0' })
  sign(d, 3.6, 0.8, [34.8, 4.0, 57.9], Math.PI, '#5b3427', '#ffe08a', 'NGŨ HÀNH SƠN', 'Động Huyền Không')
  d.solid.push([34.8, 61.4, 2.4, 0.5])
  put(d, 'sPagodaRed', 42, 52, { h: 18, maxW: 6.6, solid: true, paint: { c0: '#b98a6a', c1: '#8f8a80', c2: '#c9b8a0', c3: '#e0d6c4', c4: '#a39c8e', c5: '#f2ece0' } })
  // Non Nước stone village: white statues for sale
  for (const [n, x, z, h, r] of [['sStatueRobe', 26.4, 46.6, 2.6, 3.1], ['sStatueMary', 28.6, 46.6, 2.2, 3.1], ['sLion', 24.9, 49.6, 1.2, 3.1], ['sElephant', 27.4, 51, 1.5, 2.6], ['sTurtle', 29.8, 51, 0, 2.4], ['sStatueRobe', 39.6, 44.6, 2.2, 3.1]] as const) put(d, n, x, z, { ...(h ? { h } : { scale: 0.7 }), rotY: r, paint: MARBLE_W, solid: [0.6, 0.7] })
  sign(d, 4.6, 0.8, [28, 3.2, 48.6], Math.PI, '#d9d4c6', '#5b3427', 'LÀNG ĐÁ NON NƯỚC')
  for (const x of [26, 30]) s.push({ cyl: [0.07, 0.08, 3, 6], at: [x, 1.5, 48.7], color: '#8a7a62' })
  for (const [x, z, i] of [[24.6, 43.4, 1], [44.6, 43.6, 2], [38.4, 55.4, 4]] as const) tree(d, x, z, i + 250, i % 2 ? 'blossom' : 'green', 1.2, false)
  for (let x = MARBLE.x0 + 3; x < MARBLE.x1; x += 6) lamp(d, x, 41.2, 1)
  return d
}

/** The cable-car station and its line into the north-west hills. */
export function cableCar(): District {
  const d = district()
  const s = d.s
  bigHouse(d, 'modern', CABLE.x, CABLE.z, CABLE.w, CABLE.d, 0, 401, { floors: 2, fh: 3.4, wall: '#f4f4f0', rail: '#d8432f' })
  sign(d, 5.4, 1.1, [CABLE.x, 4.3, CABLE.z + CABLE.d / 2 + 0.3], 0, '#1f5fae', '#ffffff', 'GA CÁP TREO BÀ NÀ', '07:00 – 20:00')
  for (const [x, z, y] of [[-79, -72, 0], [-84, -92, 3], [-90, -116, 8]] as const) put(d, 'sLiftPole', x, z, { h: 14, y, rotY: 0.3, paint: tones('#5d6470', '#c9ced8') })
  s.push(rope([-73, 7.4, -60], [-79, 13.4, -72], 0.05, '#3a3f48'), rope([-79, 13.4, -72], [-84, 16.6, -92], 0.05, '#3a3f48'), rope([-84, 16.6, -92], [-90, 21.4, -116], 0.05, '#3a3f48'), rope([-90, 21.4, -116], [-104, 44, -170], 0.05, '#3a3f48'))
  return d
}

/** Mountains and the far city round the map. */
export function backdrop(): District {
  const d = district()
  const green = (_m: string, c: string) => (c === '#b0b1a6' ? '#8fb08a' : c === '#888880' ? '#5f8f6a' : '#6b8a52')
  for (const [x, z, k, r] of [[-130, -60, 2.2, 0.4], [-140, 20, 2.0, 2.0], [-110, -140, 2.4, 1.1], [56, -146, 1.8, 0.2], [90, -160, 2.0, 1.7], [-60, 160, 1.6, 2.2]] as const) put(d, 'sMountains', x, z, { scale: k, y: -2, rotY: r, paint: green })
  for (const [x, z, n, h] of [[-92, -30, 'kcSkyC', 34], [-96, 24, 'kcSkyD', 42], [-90, 46, 'kcSkyA', 26], [-88, -18, 'kcSkyB', 30], [-84, 84, 'kcSkyE', 30], [-60, 92, 'kcSkyB', 34], [-30, 90, 'kcSkyD', 40], [-16, 96, 'kcSkyA', 28], [24, 92, 'kcSkyC', 36]] as const) put(d, n, x, z, { h })
  for (let x = -110, i = 0; x < 46; x += 7, i++) {
    if (x > -14 && x < 22) continue
    put(d, ['kcLowA', 'kcLowC', 'kcLowF', 'kcLowH', 'kcLowK'][i % 5], x, DN.maxZ + 6 + (i % 3) * 2, { h: 9 + (i % 4) * 2.4 })
    put(d, ['kcLowB', 'kcLowD', 'kcLowG', 'kcLowM'][i % 4], x, DN.minZ - 8 - (i % 3) * 2, { h: 9 + (i % 3) * 2.6 })
  }
  for (let z = -100, i = 0; z < 74; z += 7, i++) if (Math.abs(z) > 12) put(d, ['kcLowE', 'kcLowI', 'kcLowL'][i % 3], DN.minX - 6 - (i % 2) * 3, z, { h: 9 + (i % 4) * 2 })
  return d
}

/** Bà Nà: the Golden Bridge on two stone hands above the clouds, the French village and its garden. */
export function baNa(): District {
  const d = district()
  const s = d.s
  const N = 40
  for (let i = 0; i < N; i++) {
    const x0 = -32 + (64 * i) / N
    const x1 = -32 + (64 * (i + 1)) / N
    const xm = (x0 + x1) / 2
    const a = Math.atan2(deckZ(x1) - deckZ(x0), x1 - x0)
    const len = Math.hypot(x1 - x0, deckZ(x1) - deckZ(x0)) + 0.1
    s.push({ box: [len, 0.3, 4.2], at: [xm, -0.13, deckZ(xm)], rot: [0, -a, 0], color: '#c9a05a' })
    for (const q of [-1, 1]) {
      const ox = Math.sin(a) * q * 2.05
      const oz = Math.cos(a) * q * 2.05
      s.push({ box: [len, 0.09, 0.12], at: [xm - ox, 1.05, deckZ(xm) + oz], rot: [0, -a, 0], color: '#f4c04e' })
      s.push({ box: [len, 0.06, 0.08], at: [xm - ox, 0.6, deckZ(xm) + oz], rot: [0, -a, 0], color: '#f4c04e' })
      s.push({ box: [0.09, 1.05, 0.09], at: [x0 - ox, 0.52, deckZ(x0) + oz], rot: [0, -a, 0], color: '#e0a52e' })
      d.solid.push([xm - ox * 1.12, deckZ(xm) + oz * 1.12, len / 2, 0.22])
      if (i % 2 === 0) put(d, 'sFlowerBush', xm - ox * 0.86, deckZ(xm) + oz * 0.86, { h: 0.5, rotY: i, paint: { c0: '#6fae5a', c1: ['#b88de2', '#e0457b', '#f4c04e'][i % 3] } })
    }
  }
  // two giant hands rising from the valley, mossy stone
  for (const [hx, side] of [[BANA.hands[0], -1], [BANA.hands[1], 1]] as const) {
    put(d, 'sHandArm', hx, deckZ(hx) - 3.6, { h: 26, y: -20.5, rotY: side > 0 ? -0.8 : -0.3, paint: { c0: '#7d7f74', c1: '#8f9186', c2: '#9ea093' } })
    for (let k = 0; k < 4; k++) put(d, 'bush1', hx - 1.5 + k, deckZ(hx) - 3.4, { h: 1.2, y: -7 - k * 2, paint: paintAll('#7fa35c') })
  }
  // the valley: clouds and mountain tops below and behind
  const green = (_m: string, c: string) => (c === '#b0b1a6' ? '#9fc09a' : c === '#888880' ? '#5f8f6a' : '#6b8a52')
  for (const [x, z, k, y, r] of [[-30, -244, 1.6, -22, 0.3], [34, -254, 1.9, -24, 1.4], [0, -280, 2.4, -26, 2.2], [-84, -226, 1.8, -22, 2.8], [86, -220, 1.8, -22, 0.8], [-70, -274, 2.2, -22, 1.0], [70, -284, 2.2, -22, 1.9]] as const) put(d, 'sMountains', x, z, { scale: k, y, rotY: r, paint: green })
  for (let i = 0; i < 70; i++) {
    const x = -90 + ((i * 37.7) % 180)
    const z = -216 - ((i * 23.3) % 70)
    s.push({ sphere: [3 + (i % 4), 10, 7], at: [x, -9 - (i % 5) * 0.8, z], scale: [1.7, 0.5, 1.2], color: i % 3 ? '#ffffff' : '#eef4f8' })
  }
  for (let i = 0; i < 26; i++) s.push({ sphere: [2 + (i % 3), 10, 7], at: [-60 + ((i * 29) % 120), -6 - (i % 3), -226 + ((i * 13) % 16)], scale: [1.8, 0.5, 1.2], color: '#ffffff' })
  // French village: library town houses left, right and behind, a fountain square, tulips
  for (const [x, w, style, seed, rot] of [[-43, 12, 'giebel', 11, 1], [43, 12, 'giebel', 12, -1], [-43, 10, 'altbau', 13, 1], [43, 10, 'jugendstil', 14, -1]] as const) {
    const z = style === 'giebel' ? -184 : -195
    const h = moduleHouse(style, w - 0.2, 8, seed)
    if (h) s.push(place(h, [x, 0, z], (rot * Math.PI) / 2))
    d.solid.push([x, z, 4, w / 2])
  }
  for (const [x, w, style, seed] of [[-24, 12, 'giebel', 21], [-11, 12, 'palais', 22], [2, 12, 'giebel', 23], [15, 12, 'altbau', 24], [27, 10, 'giebel', 25]] as const) {
    const h = moduleHouse(style, w - 0.1, 8, seed)
    if (h) s.push(place(h, [x, 0, -174], Math.PI))
  }
  d.solid.push([0, -174.4, 40, 4])
  const f = kFountain(2.8)
  if (f) s.push(place(f, [0, 0, -190]))
  d.fountains.push(fountainWater(0, -190, 2.8))
  d.solid.push([0, -190, 2.6, 2.6])
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const r = 3.6 + (i % 3) * 0.5
    put(d, 'flowers', Math.cos(a) * r, -190 + Math.sin(a) * r, { h: 0.5, rotY: i, paint: { Green: '#6fae5a', Cyan: ['#e0457b', '#f4c04e', '#b88de2', '#ff8fc4', '#f2643a'][i % 5], Yellow: '#ffe08a' } })
  }
  for (let x = -28; x <= 28; x += 4) if (Math.abs(x) > 5) flowers(d, x, -195.6, Math.abs(Math.round(x)), 0.8)
  for (const x of [-34, -18, 18, 34]) tree(d, x, -180.4, Math.abs(x) + 300, 'pine', 1.2, false)
  for (const x of [-10, 10, -26, 26]) lamp(d, x, -185, 1, 'z', '#2f4a40')
  for (const [x, r] of [[-7, Math.PI / 2], [7, -Math.PI / 2]] as const) bench(d, x, -190, r)
  put(d, 'sLiftPole', -38, -206, { h: 10, y: -3, rotY: 0.4, paint: tones('#5d6470', '#c9ced8') })
  sign(d, 5, 0.9, [0, 3.2, -183.4], Math.PI, '#1f5fae', '#ffffff', 'LÀNG PHÁP BÀ NÀ', 'Cáp treo xuống núi ở đây')
  for (const x of [-2.2, 2.2]) s.push({ cyl: [0.07, 0.08, 3, 6], at: [x, 1.5, -183.3], color: '#8a7a62' })
  sign(d, 3.4, 0.8, [-27, 2.4, -194.4], 0, '#e0a52e', '#5b3427', 'CẦU VÀNG', 'Golden Bridge')
  for (const x of [-28.4, -25.6]) s.push({ cyl: [0.06, 0.07, 2.2, 6], at: [x, 1.1, -194.5], color: '#8a7a62' })
  return d
}
