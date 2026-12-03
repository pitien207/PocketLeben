import { modelShapes } from '../shared/models'
import { cycloShapes, place } from '../shared/props'
import { vnRoofShapes } from '../shared/vnRoof'
import { fountainWater, kFountain, kStall } from '../GermanyStreet/townProps'
import { bench, bigHouse, bin, district, flag, flowers, hedge, houseRow, lamp, lathe, palm, paintAll, pot, put, rope, sign, slab, streetTable, tones, tree, type District } from './kit'
import { BEN_THANH, BITEXCO, BOOK_STREET, BUI_VIEN, CAFE_FLATS, CATHEDRAL, CITY_HALL, DINH, DINH_LAWN, LE_DUAN, LE_LOI, METRO, NHA_RONG, OPERA, PIER, POST, RIVER_Z, SG, SG_ROWS, SG_SPOTS, TEMPLE, TON_DUC_THANG, TRAN_HUNG_DAO, TURTLE, ZOO } from './saigonLayout'

/** 1.50 The districts and sights of TP. Hồ Chí Minh (layout: saigonLayout.ts). */

const BRONZE = tones('#3a2c1c', '#b08a4a')
const STONE = tones('#77756d', '#e9e5da')
const WHITE = tones('#cfcac0', '#fbfaf6')

/** A clock face (numbers as ticks). */
function clock(d: District, x: number, y: number, z: number, r: number, rotY = 0) {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2
    return { box: [0.08, 0.22 * r, 0.06] as [number, number, number], at: [Math.sin(a) * r * 0.78, Math.cos(a) * r * 0.78, 0.06] as [number, number, number], rot: [0, 0, -a] as [number, number, number], color: '#2a2a2a' }
  })
  d.s.push({
    group: [
      { cyl: [r, r, 0.12, 28], rot: [Math.PI / 2, 0, 0], color: '#fffdf4' },
      { torus: [r, 0.09, 6, 28], at: [0, 0, 0.05], color: '#3a3a3a' },
      ...ticks,
      { box: [0.07, r * 0.62, 0.05], at: [r * 0.1, r * 0.22, 0.09], rot: [0, 0, -0.4], color: '#1f1f1f' },
      { box: [0.07, r * 0.45, 0.05], at: [-r * 0.16, r * 0.1, 0.09], rot: [0, 0, 1.0], color: '#1f1f1f' },
    ],
    at: [x, y, z],
    rot: [0, rotY, 0],
  })
}

/** The rows of houses, street trees, lamps, parked things. */
export function streets(): District {
  const d = district()
  const s = d.s
  for (const r of SG_ROWS) houseRow(d, r)
  // Lê Lợi: trees, lamps (the boulevard stays open)
  for (let x = -72, i = 0; x < 76; x += 9, i++) {
    if (Math.abs(x) < 12) continue
    const free = (q: number) => Math.abs(q + 60) > 7 && Math.abs(q + 14.5) > 4 && Math.abs(q - 44) > 9
    if (x > -42 && free(x)) tree(d, x, -6.6, i + 11, i % 3 ? 'green' : 'blossom', 1.0)
    if (x < -14 || x > 14) tree(d, x + 1, 6.6, i + 31, i % 4 ? 'green' : 'blossom', 1.0)
    if (free(x + 4.5)) lamp(d, x + 4.5, -6.2, 1)
    lamp(d, x + 4.5, 6.2, -1)
  }
  // Lê Thánh Tôn (the lane north of the home block)
  for (let x = -38, i = 0; x < 50; x += 10, i++) if (Math.abs(x) > 11) lamp(d, x, -31.8, 1)
  for (const [x, i] of [[-33, 1], [-25, 2], [20, 3], [28, 0]] as const) streetTable(d, x, -33.4, i)
  // Lê Duẩn: the big old trees of Sài Gòn
  for (let x = -72, i = 0; x < 76; x += 8, i++) {
    if (x > -10 || x < -13) tree(d, x, LE_DUAN.z1 + 2.2, i + 51, 'green', 1.35)
    if (x > 16 || x < -6) {
      const lx = x + 4
      if (Math.abs(lx + 52) > 6 && Math.abs(lx + 19.6) > 5 && Math.abs(lx - 33) > 4) lamp(d, lx, LE_DUAN.z0 - 0.9, 1)
    }
    lamp(d, x + 4, LE_DUAN.z1 + 0.9, -1)
  }
  // Tôn Đức Thắng
  for (let x = -72, i = 0; x < 76; x += 9, i++) {
    lamp(d, x + 2, TON_DUC_THANG.z0 - 0.9, 1)
    if (Math.abs(x) > 9 && x > -48) tree(d, x + 6, TON_DUC_THANG.z1 + 1.8, i + 81, i % 3 ? 'green' : 'blossom', 1.2, false)
  }
  // xe ôm corner, shuttle, petrol
  put(d, 'kvVan', -66.4, 8.0, { h: 1.9, rotY: Math.PI / 2, solid: true, paint: (_m, c) => (parseInt(c.slice(1, 3), 16) > 180 ? '#f6f6f2' : c) })
  s.push(place(cycloShapes('#2f6b8f'), [-26.6, 0, 7.9], 1.4))
  d.solid.push([-26.6, 7.9, 1.0, 0.6])
  s.push(place(cycloShapes('#8f2f2f'), [34.4, 0, -7.4], -1.4))
  d.solid.push([34.4, -7.4, 1.0, 0.6])
  for (const x of [-73.8, -72.2]) put(d, 'gasCan', x, 8.2, { h: 1.6, maxW: 1.1, solid: [0.5, 0.3], paint: tones('#b0281f', '#f39a2b') })
  bin(d, 33.6, -11)
  pot(d, -11.8, -8.9, 3)
  pot(d, -17.2, -8.9, 4)
  return d
}

/** Bến Thành market with its clock tower, stalls, the square, the metro entrance. */
export function benThanh(): District {
  const d = district()
  const s = d.s
  const { x, z, w, d: dep } = BEN_THANH
  const front = z + dep / 2
  // two long wings of library modules under tiled roofs, the hall between
  bigHouse(d, 'oldLow', x, z + dep / 2 - 3.5, w, 7, 0, 501, { fh: 4.4, wall: '#f2c96a', awning: '#d4473b', shop: true }, false)
  bigHouse(d, 'oldLow', x, z - dep / 2 + 3.5, w, 7, Math.PI, 502, { fh: 4.4, wall: '#f2c96a', awning: '#3f7d8a', shop: true }, false)
  s.push({ box: [w - 2, 6, dep - 12], at: [x, 3, z], color: '#f2c96a' })
  s.push(...vnRoofShapes([x, 6, z], w - 4, dep - 9, { color: '#c8502a', rise: 3, curl: 0.2, pearl: false }))
  d.solid.push([x, z, w / 2, dep / 2])
  // the gate tower: arched doorway (module), four clocks, tiled cap
  for (const [y, tw, h] of [[0, 8.4, 6], [6, 6.4, 5], [11, 5.4, 4.4]] as const) {
    s.push({ box: [tw, h, 4.4], at: [x, y + h / 2, front + 0.4], color: '#f4cf7a' })
    s.push({ box: [tw + 0.5, 0.4, 4.9], at: [x, y + h, front + 0.4], color: '#fff3d6' })
  }
  for (const q of [-1, 0, 1]) {
    const m = modelShapes('kfWindowDoorRound', { paint: tones('#3a2416', '#ffe9b8') })
    if (m) s.push({ group: [{ group: m, scale: [2.4, 5 / 0.625, 1] }], at: [x + q * 2.6, 0, front + 2.2] })
    const u = modelShapes('kfHighTopRound', { paint: tones('#4a3a2a', '#fff0c8') })
    if (u) s.push({ group: [{ group: u, scale: [1.7, 4 / 0.625, 0.8] }], at: [x + q * 1.9, 6.4, front + 2.3] })
  }
  clock(d, x, 13.2, front + 2.7, 1.5)
  clock(d, x + 2.78, 13.2, front + 0.4, 1.3, Math.PI / 2)
  clock(d, x - 2.78, 13.2, front + 0.4, 1.3, -Math.PI / 2)
  s.push(...vnRoofShapes([x, 15.5, front + 0.4], 5.2, 4.4, { color: '#c8502a', rise: 2.6, curl: 0.25 }))
  d.solid.push([x, front + 0.8, 4.3, 2.2])
  sign(d, 7.2, 1.2, [x, 5.6, front + 2.95], 0, '#c8322b', '#ffe08a', 'CHỢ BẾN THÀNH', 'Bến Thành Market · 1914')
  // fruit and souvenir stalls on both sides of the door
  for (let i = 0; i < 4; i++) {
    const st = kStall(i + 2, i % 2 ? 'red' : 'green', ['#f4c04e', '#d4473b', '#3fae72', '#e86a92'][i])
    const sx = x + [-11.2, -7.6, 7.6, 11.2][i]
    if (st) s.push(place(st, [sx, 0, front + 2.2]))
    d.solid.push([sx, front + 2.2, 1.4, 1.2])
  }
  put(d, 'sVendor', -74, -9, { h: 2.3, rotY: 0.6, solid: [1.1, 1.0] })
  // metro entrance: a glass canopy with the line's blue band
  const M = METRO
  s.push({ box: [3.2, 0.14, 3.4], at: [M.x, 3.0, M.z], rot: [0.12, 0, 0], color: '#1f5fae' })
  for (const q of [-1, 1]) {
    for (const k of [-1.4, 1.4]) s.push({ cyl: [0.06, 0.06, 3, 6], at: [M.x + q * 1.4, 1.5, M.z + k], color: '#c9ced8' })
    s.push({ box: [0.08, 1.1, 3.2], at: [M.x + q * 1.4, 0.55, M.z], color: '#bfe6f2' })
    d.solid.push([M.x + q * 1.4, M.z, 0.15, 1.7])
  }
  for (let k = 0; k < 5; k++) s.push({ box: [2.7, 0.04, 0.5], at: [M.x, 0.03, M.z + 1.3 - k * 0.6], color: ['#8d95a0', '#79818c', '#666d78', '#4f555f', '#3a3f48'][k] })
  d.solid.push([M.x, M.z - 0.6, 1.4, 1.0])
  sign(d, 3.0, 0.7, [M.x, 2.5, M.z + 1.75], 0, '#1f5fae', '#ffffff', 'METRO · BẾN THÀNH', 'Tuyến 1 → Suối Tiên')
  return d
}

/** City Hall and the Nguyễn Huệ walking street. */
export function nguyenHue(): District {
  const d = district()
  const s = d.s
  const H = CITY_HALL
  put(d, 'sPalace', H.x, H.z, { h: 22, solid: [H.w / 2, H.d / 2], paint: { lambert3SG: '#c8643a', SM_PalaceSG: '#f6dc9c', lambert8SG: '#8a7a62', lambert5SG: '#fff3d6', lambert7SG: '#e9c46a', lambert4SG: '#fffaf0', lambert6SG: '#8fb6cf' } })
  clock(d, H.x, 15.0, H.z + 5.4, 0.9)
  sign(d, 8.6, 0.8, [H.x, 4.4, H.z + 7.35], 0, '#c8322b', '#ffe08a', 'ỦY BAN NHÂN DÂN THÀNH PHỐ')
  flag(d, H.x - 0.9, -35.2, 8)
  // the flower carpet and fountains down the middle, palms on both sides
  for (const z of [-22, 20, 33]) {
    const f = kFountain(2.4)
    if (f) s.push(place(f, [0, 0, z]))
    d.fountains.push(fountainWater(0, z, 2.4))
    d.solid.push([0, z, 2.2, 2.2])
    for (let k = 0; k < 10; k++) flowers(d, Math.cos((k / 10) * 6.28) * 3.5, z + Math.sin((k / 10) * 6.28) * 3.5, k, 0.7)
  }
  for (const z of [-31, -27.6, -16, 11.4, 27]) {
    put(d, 'sLotus', 0, z, { scale: 0.14, y: 0, paint: paintAll('#ff8fc0') })
    for (let k = -2; k <= 2; k++) flowers(d, k * 0.9, z + (k % 2 ? 0.7 : -0.7), k + 12, 0.6)
  }
  for (let z = -33, i = 0; z < 40; z += 6, i++) {
    if (z > -9 && z < 9) continue
    for (const q of [-1, 1]) {
      if (i % 2) palm(d, q * 7.8, z, i * 2 + q + 5, 6)
      else lamp(d, q * 7.8, z, -q as 1 | -1, 'x', '#2f4a40')
    }
    if (i % 3 === 0) for (const q of [-1, 1]) bench(d, q * 5.6, z + 2, q === 1 ? -Math.PI / 2 : Math.PI / 2)
  }
  // bubble tea kiosk
  put(d, 'sBooth', SG_SPOTS.tea.x, SG_SPOTS.tea.z - 0.4, { h: 2.6, paint: { mat8: '#ff8fb0' } })
  d.solid.push([SG_SPOTS.tea.x, SG_SPOTS.tea.z - 0.4, 1.4, 0.7])
  sign(d, 2.7, 0.5, [SG_SPOTS.tea.x, 2.75, SG_SPOTS.tea.z + 0.5], 0, '#c2527a', '#ffffff', 'TRÀ SỮA SÀI GÒN')
  sign(d, 5.6, 0.9, [-5.6, 3.0, 8.6], 0, '#1f5fae', '#ffffff', 'PHỐ ĐI BỘ NGUYỄN HUỆ')
  for (const x of [-8.2, -3]) s.push({ cyl: [0.07, 0.09, 2.9, 6], at: [x, 1.45, 8.5], color: '#dfe3e8' })
  put(d, 'sVendor', -6.4, 31, { h: 2.3, rotY: 1.2, solid: [1.0, 1.1] })
  // the café flats: an old block, every balcony a coffee shop with its own sign
  const C = CAFE_FLATS
  const cz = (C.z0 + C.z1) / 2
  bigHouse(d, 'tapThe', C.x + C.d / 2, cz, C.z1 - C.z0, C.d, -Math.PI / 2, 611, { floors: 8, fh: 2.8, wall: '#f0dcae' })
  const names = ['Cà phê Mây', 'Trà Đá Vỉa Hè', 'The Letter', 'Gấu Nâu', 'Bạc Xỉu', 'Mộc', 'Nắng', 'Tiệm Bánh', 'Saigon Ơi', 'Boo Coffee', 'Lá', 'Mèo Lười', 'Sách & Trà', 'Ban Công', 'Kem Bơ', 'Hẻm']
  const cols = ['#d4473b', '#2f8c7f', '#f4c04e', '#5b3a2a', '#e86a92', '#4f6fa8', '#5f9e57', '#8a5ac0']
  names.slice(0, 12).forEach((n, i) => {
    const f = 2 + (Math.floor(i / 2) % 6)
    const y = f * 2.8 + 0.9
    const z = cz + (i % 2 ? 1 : -1) * (2.2 + (i % 3) * 1.6)
    const c = cols[i % cols.length]
    sign(d, 2.3, 0.6, [C.x - 1.1, y, z], -Math.PI / 2, c, c === '#f4c04e' ? '#3a2a1a' : '#ffffff', n)
    d.glow.push({ box: [0.06, 0.06, 2.2], at: [C.x - 1.05, y - 0.4, z], color: '#ffd98a' })
  })
  sign(d, 5, 1, [C.x - 0.2, 3.3, cz], -Math.PI / 2, '#3a2a1a', '#ffe08a', '42 NGUYỄN HUỆ', 'Chung cư cà phê')
  return d
}

/** Opera House. */
export function opera(): District {
  const d = district()
  const s = d.s
  const { x, z, w, d: dep } = OPERA
  const f = z + dep / 2
  bigHouse(d, 'colonial', x, z - 1, w - 3, dep - 2, 0, 521, { floors: 2, fh: 4.4, wall: '#f4e6c8', shutter: '#b98a64', shop: false }, false)
  d.solid.push([x, z, w / 2 - 0.6, dep / 2])
  // the great arch front: nested half rings, a window of modules inside, statues and columns
  s.push({ box: [9.6, 5, 1.6], at: [x, 2.5, f - 0.6], color: '#f7ecd2' })
  for (const [r, t, c] of [[4.6, 0.5, '#fff6e0'], [3.8, 0.3, '#e9d3a0'], [3.2, 0.24, '#fff6e0']] as const) s.push({ torus: [r, t, 8, 28, Math.PI], at: [x, 5, f - 0.3], color: c })
  s.push({ geometry: lathe([[0, 0], [4.5, 0]], 2), at: [x, 5, f], color: '#f7ecd2' })
  s.push({ cyl: [4.5, 4.5, 1.2, 28], at: [x, 5, f - 0.9], rot: [Math.PI / 2, 0, 0], color: '#f3e2bd' })
  for (const q of [-1, 0, 1]) {
    const m = modelShapes('kfWindowDoorRound', { paint: tones('#5b3420', '#fff3d6') })
    if (m) s.push({ group: [{ group: m, scale: [2.4, 4.6 / 0.625, 0.8] }], at: [x + q * 2.9, 0, f + 0.0] })
  }
  for (const q of [-1, 1]) {
    for (const k of [4.9, 6.1]) put(d, 'ktPillarStone', x + q * k, f + 0.4, { h: 5.2, paint: WHITE })
    put(d, 'sStatueMary', x + q * 2.2, f + 0.2, { h: 2.6, y: 5.2, paint: WHITE })
    put(d, 'sStatueRobe', x + q * 5.5, f + 0.2, { h: 2.0, y: 5.2, paint: WHITE })
  }
  put(d, 'sStatueRobe', x, f - 0.2, { h: 2.2, y: 9.6, paint: WHITE })
  for (let k = 0; k < 4; k++) s.push({ box: [11 + k * 0.6, 0.16 * (4 - k), 0.5], at: [x, 0.08 * (4 - k), f + 0.9 + k * 0.5], color: '#d9d2c2' })
  d.solid.push([x, f + 0.6, 6.2, 0.7])
  for (let k = -3; k <= 3; k++) d.glow.push({ sphere: [0.13, 8, 6], at: [x + k * 1.5, 4.8, f + 0.9], color: '#ffe7a8' })
  sign(d, 5.6, 0.8, [x, 5.6, f + 0.45], 0, '#f7ecd2', '#7a4a1f', 'NHÀ HÁT THÀNH PHỐ', 'Saigon Opera House')
  return d
}

/** Notre-Dame, the Central Post Office, the book street. */
export function cathedralSquare(): District {
  const d = district()
  const s = d.s
  const brick = tones('#8a4a3a', '#dc947c')
  put(d, 'sCathedral', CATHEDRAL.x, CATHEDRAL.z, {
    h: 28,
    solid: [9, 13],
    paint: (m, c) => (m.startsWith('Spire') ? '#8d95a0' : m.startsWith('DarkGlass') ? '#2f3a4d' : m.startsWith('Wood') ? '#5b3a2a' : m.startsWith('Tegulae') ? '#a8553f' : brick(m, c)),
  })
  for (const q of [-1, 1]) clock(d, CATHEDRAL.x + q * 5.7, 12.2, CATHEDRAL.z + 14.7, 0.7)
  s.push({ cyl: [0.9, 1.2, 1.6, 8], at: [CATHEDRAL.x - 8.5, 0.8, -69], color: '#cfcac0' })
  put(d, 'sStatueMary', CATHEDRAL.x - 8.5, -69, { h: 4, y: 1.6, paint: WHITE })
  d.solid.push([CATHEDRAL.x - 8.5, -69, 1.2, 1.2])
  for (let k = 0; k < 6; k++) flowers(d, CATHEDRAL.x - 8.5 + Math.cos((k / 6) * 6.28) * 2, -69 + Math.sin((k / 6) * 6.28) * 1.6, k, 0.7)
  // Post office: a yellow colonial palace with a big arch and a clock
  const P = POST
  const f = P.z + P.d / 2
  bigHouse(d, 'colonial', P.x, P.z, P.w, P.d, 0, 531, { floors: 2, fh: 4.4, wall: '#f2c46d', shutter: '#3f7d5c', shop: false })
  s.push({ box: [6.4, 11, 1.2], at: [P.x, 5.5, f + 0.2], color: '#f6cf7a' })
  s.push({ torus: [2.4, 0.32, 8, 24, Math.PI], at: [P.x, 4.5, f + 0.9], color: '#fff3d6' })
  const door = modelShapes('kfWindowDoorRound', { paint: tones('#3f7d5c', '#fff3d6') })
  if (door) s.push({ group: [{ group: door, scale: [4.4, 5.6 / 0.625, 0.6] }], at: [P.x, 0, f + 0.7] })
  clock(d, P.x, 9.6, f + 0.9, 1.0)
  s.push({ box: [7.2, 0.4, 1.8], at: [P.x, 11, f + 0.2], color: '#fff3d6' })
  s.push({ cyl: [0, 4.4, 1.6, 3], at: [P.x, 11.9, f + 0.2], rot: [0, Math.PI / 6, 0], scale: [1, 1, 0.3], color: '#f6cf7a' })
  sign(d, 6, 0.8, [P.x, 7.9, f + 0.95], 0, '#f6cf7a', '#2f6b4f', 'BƯU ĐIỆN TRUNG TÂM', 'Thành phố · 1891')
  for (const q of [-1, 1]) {
    put(d, 'uBarrier', P.x + q * 8, f + 2.4, { h: 0.5, paint: paintAll('#d9d2c2') })
    flag(d, P.x + q * 5.4, f + 2, 6)
    pot(d, P.x + q * 3.9, f + 1.6, 3 + q, 1.1)
  }
  // book street: two lines of kiosks under big trees
  const B = BOOK_STREET
  for (let i = 0; i < 4; i++) {
    for (const q of [0, 1]) {
      const bx = B.x0 + 2.4 + i * 4.8
      const bz = q ? B.z0 + 1.6 : B.z1 - 1.0
      if (q === 0) continue
      put(d, 'sBooth', bx, bz, { h: 2.6, rotY: q ? 0 : Math.PI, solid: [1.4, 0.8], paint: { mat8: ['#8a5a32', '#2f6b4f', '#2f4f8f', '#b0487a'][(i + q) % 4], mat21: '#f6efe0' } })
      for (let k = 0; k < 8; k++) s.push({ box: [0.16, 0.3 + (k % 3) * 0.06, 0.24], at: [bx - 0.9 + k * 0.25, 1.15, bz + (q ? 0.35 : -0.35)], color: ['#d4473b', '#f4c04e', '#4f86d9', '#3fae72', '#8a5ac0'][(k + i) % 5] })
    }
  }
  for (const [tx, tz, i] of [[-27.4, -77.4, 1], [-19.5, -78.6, 2], [-11.6, -77.4, 3]] as const) tree(d, tx, tz, i + 400, 'green', 1.5, false)
  for (const [bx, bz] of [[-23.4, -76.6], [-15.6, -76.6]] as const) bench(d, bx, bz, 0)
  sign(d, 5.4, 0.9, [-19.6, 3.6, B.z1 + 0.4], 0, '#8a5a32', '#ffe7b0', 'ĐƯỜNG SÁCH', 'Nguyễn Văn Bình')
  for (const q of [-2.6, 2.6]) s.push({ cyl: [0.09, 0.1, 3.4, 6], at: [-19.6 + q, 1.7, B.z1 + 0.3], color: '#6b4a32' })
  return d
}

/** Independence Palace with its lawn, fountain, tanks at the gate. */
export function palace(): District {
  const d = district()
  const s = d.s
  const { x, z, w, d: dep } = DINH
  const f = z + dep / 2
  // Ngô Viết Thụ's modernist front: three storeys behind a curtain of stone "bamboo" columns
  s.push({ box: [w, 11.4, dep - 2], at: [x, 5.7, z - 1], color: '#efece2' })
  for (const [y, ww] of [[0.5, w + 2], [4.2, w + 1.4], [8, w + 1.4], [11.6, w + 1]] as const) s.push({ box: [ww, 0.5, dep], at: [x, y, z], color: '#fbfaf4' })
  for (const y of [2.3, 6.1]) s.push({ box: [w - 0.6, 3.2, 0.2], at: [x, y, f - 2.0], color: '#5f7f8a' })
  for (let i = 0; i <= 34; i++) {
    const cx = x - w / 2 + 0.5 + (i * (w - 1)) / 34
    if (Math.abs(cx - x) < 4.4) continue
    for (const y of [1.6, 2.8, 5.0, 6.2, 7.0]) s.push({ cyl: [0.13, 0.22, 1.1, 6], at: [cx, y, f - 0.3], color: '#f4f1e6' })
  }
  for (let i = 0; i <= 6; i++) s.push({ box: [0.5, 11, 0.5], at: [x - 4.2 + i * 1.4, 5.6, f - 0.2], color: '#fbfaf4' })
  s.push({ box: [9.6, 3, 5], at: [x, 13.2, z], color: '#efece2' })
  s.push({ box: [11, 0.4, 6], at: [x, 14.9, z], color: '#fbfaf4' })
  for (let k = 0; k < 5; k++) s.push({ box: [10 + k * 0.8, 0.14 * (5 - k), 0.6], at: [x, 0.07 * (5 - k), f + 0.6 + k * 0.6], color: '#dcd6c8' })
  d.solid.push([x, z, w / 2 + 0.6, dep / 2 + 0.4])
  flag(d, x, z + 0.2, 8)
  // the round lawn with a fountain, gates, flags, two tanks
  const L = DINH_LAWN
  const cz = (L.z0 + L.z1) / 2
  const g = kFountain(3)
  if (g) s.push(place(g, [x, 0, cz]))
  d.fountains.push({ ...fountainWater(x, cz, 3), jet: 2.4 })
  d.solid.push([x, cz, 2.8, 2.8])
  for (const [tx, tz, r] of [[L.x0 + 5, cz + 1, 0.7], [L.x1 - 5, cz + 1, -0.7 + Math.PI]] as const) put(d, 'sTank', tx, tz, { scale: 0.95, rotY: r, solid: [2.8, 2.4] })
  for (const q of [-1, 1]) {
    hedge(d, x + q * 4.4, L.z1 - 0.4, q < 0 ? L.x0 : L.x1, L.z1 - 0.4)
    s.push({ box: [0.9, 2.8, 0.9], at: [x + q * 3.8, 1.4, L.z1 - 0.4], color: '#efece2' })
    d.solid.push([x + q * 3.8, L.z1 - 0.4, 0.5, 0.5])
    d.glow.push({ sphere: [0.26, 10, 8], at: [x + q * 3.8, 3.0, L.z1 - 0.4], color: '#ffe7a8' })
    for (let k = 0; k < 3; k++) palm(d, x + q * (9 + k * 3.4), L.z0 + 1.2, k * 3 + q + 8, 7)
  }
  sign(d, 5.6, 0.8, [x, 3.7, L.z1 - 0.4], 0, '#c8322b', '#ffe08a', 'DINH ĐỘC LẬP', 'Hội trường Thống Nhất')
  s.push({ box: [8.4, 0.3, 0.3], at: [x, 3.2, L.z1 - 0.45], color: '#3a3f48' })
  return d
}

/** Turtle Lake. */
export function turtleLake(): District {
  const d = district()
  const s = d.s
  const { x, z, r } = TURTLE
  s.push({ cyl: [r, r + 0.3, 0.5, 8], at: [x, 0.25, z], color: '#d9d4c6' })
  s.push({ cyl: [r - 1.1, r - 1.1, 0.52, 8], at: [x, 0.27, z], color: '#5fa3b8' })
  d.solid.push([x, z, r * 0.92, r * 0.92])
  // the five spiral ramps (a curved slab each) to the concrete flower tower
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + 0.4
    for (let i = 0; i < 8; i++) {
      const t = i / 8
      const rr = r - 1 - t * 5.4
      s.push({ box: [1.4, 0.3, 1.6], at: [x + Math.cos(a + t * 1.1) * rr, 0.6 + t * 1.2, z + Math.sin(a + t * 1.1) * rr], rot: [0, -(a + t * 1.1), 0], color: '#e6e2d6' })
    }
  }
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2
    s.push({ cyl: [0.22, 0.36, 10, 6], at: [x + Math.cos(a) * 1.1, 5, z + Math.sin(a) * 1.1], rot: [Math.sin(a) * 0.06, 0, -Math.cos(a) * 0.06], color: '#e9e5da' })
  }
  put(d, 'sLotus', x, z, { scale: 0.62, y: 9.4, paint: paintAll('#f2eee2') })
  put(d, 'sTurtle', x - 4.6, z + 4.4, { scale: 1.2, rotY: 0.6, y: 0.5, paint: BRONZE })
  put(d, 'sLotus', x + 4.6, z + 3.6, { scale: 0.12, y: 0.5, paint: paintAll('#ff8fc0') })
  put(d, 'lilypad', x + 5.4, z - 2, { h: 0.3, maxW: 1.6, y: 0.5 })
  put(d, 'lilypad', x - 5.2, z - 3, { h: 0.3, maxW: 1.6, y: 0.5 })
  d.fountains.push({ x: x, z: z, basinY: 0.55, basinR: 3, bowlY: 0.9, bowlR: 1, topY: 1.0, jet: 1.4 })
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.2
    const tx = x + Math.cos(a) * (r + 2.6)
    const tz = z + Math.sin(a) * (r + 2.6)
    if (tx < SG.maxX - 1 && tz > SG.minZ + 1 && tz < -71) tree(d, tx, tz, k + 440, 'green', 1.2, false)
  }
  for (const q of [-5, 5]) streetTable(d, x + q, z + r + 2.2, Math.abs(q), false)
  return d
}

/** The zoo behind its fence. */
export function zoo(): District {
  const d = district()
  const s = d.s
  const Z = ZOO
  const cx = (Z.x0 + Z.x1) / 2
  for (let x = Z.x0; x < Z.x1; x += 2) {
    s.push({ box: [0.12, 1.5, 0.12], at: [x, 0.75, Z.z1], color: '#2f6b4f' })
    for (const y of [0.5, 1.2]) s.push({ box: [2, 0.06, 0.06], at: [x + 1, y, Z.z1], color: '#3f7d5c' })
  }
  d.solid.push([cx, Z.z1, (Z.x1 - Z.x0) / 2, 0.2])
  for (let z = Z.z0; z < Z.z1; z += 2) {
    s.push({ box: [0.12, 1.5, 0.12], at: [Z.x0, 0.75, z], color: '#2f6b4f' })
    for (const y of [0.5, 1.2]) s.push({ box: [0.06, 0.06, 2], at: [Z.x0, y, z + 1], color: '#3f7d5c' })
  }
  d.solid.push([Z.x0, (Z.z0 + Z.z1) / 2, 0.2, (Z.z1 - Z.z0) / 2])
  d.solid.push([cx, Z.z0, (Z.x1 - Z.x0) / 2, 0.3])
  s.push(...vnRoofShapes([cx, 4.4, Z.z1 + 0.1], 7, 1.6, { tiers: 1, color: '#b8573a' }))
  for (const q of [-1, 1]) s.push({ box: [0.7, 4.4, 0.9], at: [cx + q * 3.3, 2.2, Z.z1 + 0.1], color: '#e8c070' })
  sign(d, 5.4, 0.9, [cx, 3.9, Z.z1 + 1.0], 0, '#2f6b4f', '#ffe7b0', 'THẢO CẦM VIÊN', 'Từ 1864')
  for (const [n, x, z, o] of [
    ['sElephant', 60, -33, { h: 2.8, rotY: 0.5 }],
    ['sElephant', 63, -36.4, { h: 2.0, rotY: 0.2 }],
    ['sGiraffe', 70, -34, { h: 4.6, rotY: -0.4 }],
    ['sGiraffe', 73, -38, { h: 3.8, rotY: 0.3 }],
    ['sZebra', 66.4, -31.4, { h: 1.6, rotY: 0.8 }],
    ['sZebra', 68.4, -30, { h: 1.5, rotY: 0.2 }],
    ['sLion', 59.6, -43, { h: 1.3, rotY: 0.3 }],
    ['sLion', 62.4, -44.2, { h: 1.2, rotY: -0.6 }],
    ['sMonkey', 73.4, -30, { scale: 1.1, rotY: -0.3 }],
    ['sMonkey2', 72, -29, { scale: 1.1, rotY: 0.4 }],
    ['sTurtle', 58, -29, { scale: 0.6, rotY: 0.4 }],
  ] as const) put(d, n, x, z, o)
  for (let i = 0; i < 10; i++) tree(d, Z.x0 + 2 + ((i * 7.7) % 18), Z.z0 + 2 + ((i * 3.3) % 7), i + 460, 'green', 1.5, false)
  put(d, 'sRockC', 72, -45, { h: 3, paint: STONE })
  put(d, 'sRockD', 57.6, -46.6, { h: 2.6, paint: STONE })
  return d
}

/** Bùi Viện at night: bars, neon, plastic tables, lanterns across the street. */
export function buiVien(): District {
  const d = district()
  const s = d.s
  const B = BUI_VIEN
  const neon: [string, string, string][] = [['BEER 20K', '#ff4fa0', '#1a1026'], ['ỐC ĐÊM', '#ffd23f', '#1a1026'], ['LIVE MUSIC', '#5ad1ff', '#10182a'], ['MASSAGE CHÂN', '#9bff8a', '#10201a'], ['KARAOKE', '#ff7a5a', '#2a1010'], ['BÁNH MÌ 24/7', '#ffe08a', '#2a1c10']]
  neon.forEach(([t, fg, bg], i) => {
    const x = -70 + i * 10.4
    sign(d, 3.4, 0.9, [x, 5.2, 25.9], 0, bg, fg, t, undefined, fg)
    d.glow.push({ box: [3.5, 0.07, 0.07], at: [x, 5.75, 25.95], color: fg }, { box: [3.5, 0.07, 0.07], at: [x, 4.65, 25.95], color: fg })
    // a vertical blade sign
    d.glow.push({ box: [0.1, 2.6, 0.5], at: [x + 4.4, 6.6, 25.9], color: ['#ff4fa0', '#5ad1ff', '#ffd23f'][i % 3] })
  })
  // strings of lanterns across the walking street
  for (let k = 0; k < 6; k++) {
    const x = -66 + k * 10
    s.push(rope([x, 6, 25.4], [x, 6, 38.4], 0.03, '#3a3a40'))
    s.push({ cyl: [0.06, 0.08, 6.1, 6], at: [x, 3.05, 38.5], color: '#4f5d75' })
    d.trunks.push([x, 38.5])
    for (let i = 0; i < 4; i++) put(d, 'sLanternRed', x, 27.6 + i * 2.9, { h: 0.8, y: 5.2, paint: { mat8: ['#e8433a', '#f4c04e', '#ff8fc0', '#5ab0ff'][(i + k) % 4] } })
    for (let i = 0; i < 6; i++) d.glow.push({ sphere: [0.09, 6, 5], at: [x, 5.85, 26.4 + i * 2.2], color: '#ffd98a' })
  }
  // tables on the south side, carts, barrels
  for (let k = 0; k < 9; k++) streetTable(d, B.x0 + 6 + k * 6.6, 35.6 + (k % 2) * 0.6, k, k % 3 === 0)
  for (const [x, r] of [[-60, 0.4], [-27, -0.3]] as const) put(d, 'sVendor', x, 27.4, { h: 2.3, rotY: r, solid: [1.2, 1.0] })
  for (const x of [-45, -14.5]) put(d, 'barrel', x, 26.2, { h: 0.95, solid: true })
  sign(d, 6, 1.1, [-13.6, 4.2, 31.6], Math.PI / 2, '#1a1026', '#ff4fa0', 'PHỐ TÂY BÙI VIỆN', 'Walking Street · 19h–2h', '#5ad1ff')
  for (const z of [28.8, 34.4]) {
    s.push({ cyl: [0.1, 0.12, 4.8, 8], at: [-13.7, 2.4, z], color: '#3a2a4a' })
    d.trunks.push([-13.7, z])
  }
  return d
}

/** East: Bitexco, the Chinese temple. */
export function eastSide(): District {
  const d = district()
  const s = d.s
  const B = BITEXCO
  // the lotus-bud tower: an oval lathe of glass, fins, the helipad
  const prof: [number, number][] = [[0, 0], [6.6, 0], [6.9, 6], [7.1, 14], [6.8, 24], [6.0, 34], [4.8, 44], [3.2, 54], [1.2, 62], [0, 64]]
  s.push({ geometry: lathe(prof, 40), at: [B.x, 0, B.z], scale: [1, 1, 0.82], color: '#8fb9d4', grad: [0.78, 1.12] })
  for (let y = 2; y < 60; y += 2) {
    let r = 0
    for (let i = 1; i < prof.length; i++) if (y <= prof[i][1] && y >= prof[i - 1][1] && prof[i][1] > prof[i - 1][1]) r = prof[i - 1][0] + ((prof[i][0] - prof[i - 1][0]) * (y - prof[i - 1][1])) / (prof[i][1] - prof[i - 1][1])
    if (r > 0) s.push({ torus: [r + 0.02, 0.07, 4, 40], at: [B.x, y, B.z], rot: [Math.PI / 2, 0, 0], scale: [1, 0.82, 1], color: '#e9f2f7' })
  }
  s.push({ cyl: [4.2, 3.4, 0.7, 28], at: [B.x - 6.4, 42, B.z], color: '#dfe6ec' })
  s.push({ cyl: [3.8, 3.8, 0.1, 28], at: [B.x - 6.4, 42.4, B.z], color: '#5d6a76' })
  s.push({ torus: [2.4, 0.16, 4, 28], at: [B.x - 6.4, 42.48, B.z], rot: [Math.PI / 2, 0, 0], color: '#ffd23f' })
  for (const [bx, w] of [[-0.8, 0.3], [0.8, 0.3]] as const) s.push({ box: [w, 0.04, 2.2], at: [B.x - 6.4 + bx, 42.5, B.z], color: '#ffffff' })
  s.push({ box: [1.6, 0.04, 0.3], at: [B.x - 6.4, 42.5, B.z], color: '#ffffff' })
  s.push({ cyl: [8.6, 8.8, 0.4, 32], at: [B.x, 0.2, B.z], color: '#d9d4c6' })
  for (let k = 0; k < 10; k++) d.glow.push({ box: [0.3, 2.4, 0.3], at: [B.x + Math.cos((k / 10) * 6.28) * 7.0, 1.6, B.z + Math.sin((k / 10) * 6.28) * 5.8], color: '#bfe6ff' })
  d.solid.push([B.x, B.z, 6.8, 5.8])
  sign(d, 6.4, 0.9, [B.x, 3.4, B.z + 6.6], 0, '#1f3a5c', '#ffffff', 'BITEXCO TOWER', 'Saigon Skydeck · tầng 49')
  for (const [x, i] of [[53, 1], [74.6, 2]] as const) palm(d, x, 25.6, i, 7)
  // the temple of Thiên Hậu: a gate hall with stacked curling roofs, lanterns, incense
  const T = TEMPLE
  bigHouse(d, 'oldLow', T.x, T.z - 0.5, T.w, T.d - 1, 0, 541, { fh: 4.2, wall: '#c8503a', shop: true }, false)
  s.push(...vnRoofShapes([T.x, 4.6, T.z], T.w - 4, T.d - 0.6, { tiers: 2, color: '#3f7d6a', wall: '#c8322b', ridge: '#2f6b5a', curl: 1.1 }))
  for (const q of [-1, 1]) s.push(...vnRoofShapes([T.x + q * 5, 4.3, T.z], 3, T.d - 1.4, { color: '#3f7d6a', ridge: '#2f6b5a', curl: 0.8, pearl: false }))
  d.solid.push([T.x, T.z - 0.3, T.w / 2, T.d / 2])
  const tf = T.z + T.d / 2
  for (const q of [-4.4, -1.6, 1.6, 4.4]) put(d, 'sLanternRed', T.x + q, tf + 0.5, { h: 0.9, y: 3.2 })
  for (const q of [-1, 1]) put(d, 'sLion', T.x + q * 3.4, tf + 1.1, { h: 1.4, rotY: 0, paint: STONE, solid: [0.45, 0.8] })
  put(d, 'uBrassPot', T.x, tf + 1.2, { h: 1.1, solid: [0.45, 0.45] })
  // hanging incense coils
  for (const q of [-2.8, 0, 2.8]) for (let k = 0; k < 4; k++) s.push({ torus: [0.16 + k * 0.13, 0.025, 4, 18], at: [T.x + q, 3.8 - k * 0.14, tf + 0.1], rot: [Math.PI / 2, 0, 0], color: '#b8412f' })
  sign(d, 4.6, 0.8, [T.x, 4.15, tf + 0.2], 0, '#8a1f1f', '#ffd76a', 'CHÙA BÀ THIÊN HẬU', '天后宮')
  return d
}

/** Bến Bạch Đằng: the riverside park, Nhà Rồng wharf, Trần Hưng Đạo, the pier, boats, Ba Son bridge, Thủ Thiêm. */
export function riverfront(): District {
  const d = district()
  const s = d.s
  for (let x = SG.minX; x < SG.maxX; x += 2) {
    if (x > PIER.x0 - 2 && x < PIER.x1) continue
    s.push({ box: [2, 0.06, 0.08], at: [x + 1, 0.95, RIVER_Z - 0.6], color: '#dfe3e8' })
    s.push({ box: [2, 0.05, 0.06], at: [x + 1, 0.5, RIVER_Z - 0.6], color: '#dfe3e8' })
    s.push({ cyl: [0.06, 0.08, 1, 6], at: [x, 0.5, RIVER_Z - 0.6], color: '#f4f4f0' })
  }
  for (let x = -44, i = 0; x < 74; x += 9, i++) {
    if (Math.abs(x) < 8 || Math.abs(x - TRAN_HUNG_DAO.x) < 5) continue
    palm(d, x, 57.6, i + 20, 7)
    lamp(d, x + 4.5, 59.8, -1, 'z', '#2f4a40')
    if (i % 2) bench(d, x + 2.4, 58.6, 0)
    flowers(d, x - 1.6, 56.4, i)
  }
  // Nhà Rồng wharf: a French building with a Vietnamese roof and two dragons
  const N = NHA_RONG
  bigHouse(d, 'colonial', N.x, N.z, N.w, N.d, 0, 551, { floors: 2, fh: 3.4, wall: '#e8a88a', shutter: '#2f6b6b', shop: false })
  s.push(...vnRoofShapes([N.x, 6.9, N.z], N.w - 2, N.d - 1, { color: '#b8573a', rise: 2.6, curl: 0.9 }))
  for (const q of [-1, 1]) put(d, 'sDragonHead', N.x + q * 4.6, N.z, { h: 1.8, y: 9.0, rotY: q > 0 ? -Math.PI / 2 : Math.PI / 2, paint: { c0: '#1f3a2c', c1: '#3f8f6a', c2: '#c8322b', c3: '#ffe9a8' } })
  sign(d, 6.4, 0.9, [N.x, 3.7, N.z + N.d / 2 + 0.95], 0, '#2f6b6b', '#ffffff', 'BẾN NHÀ RỒNG', 'Bảo tàng · 1863')
  flag(d, N.x - 10.4, N.z + 4.6, 7)
  // Trần Hưng Đạo on his tall pedestal
  const T = TRAN_HUNG_DAO
  s.push({ cyl: [1.6, 2.6, 5, 3], at: [T.x, 2.5, T.z], color: '#cfcac0' })
  s.push({ cyl: [3.6, 3.8, 0.4, 24], at: [T.x, 0.2, T.z], color: '#d9d4c6' })
  put(d, 'sStatueRobe', T.x, T.z, { h: 5, y: 5, rotY: 0.1, paint: BRONZE })
  d.solid.push([T.x, T.z, 2.4, 2.4])
  // the waterbus pier and boats
  s.push(slab(PIER.x0, RIVER_Z - 1, PIER.x1, PIER.z1, 0.05, '#b98a64', 0.12))
  for (const q of [PIER.x0 + 0.2, PIER.x1 - 0.2]) {
    s.push({ box: [0.08, 0.06, PIER.z1 - RIVER_Z + 0.4], at: [q, 0.95, (PIER.z1 + RIVER_Z) / 2], color: '#dfe3e8' })
    for (let z = RIVER_Z; z <= PIER.z1; z += 2) s.push({ cyl: [0.05, 0.06, 1, 6], at: [q, 0.5, z], color: '#f4f4f0' })
    d.solid.push([q, (PIER.z1 + RIVER_Z) / 2, 0.15, (PIER.z1 - RIVER_Z) / 2])
  }
  d.solid.push([0, PIER.z1, (PIER.x1 - PIER.x0) / 2, 0.2])
  sign(d, 3.6, 0.8, [0, 3.2, RIVER_Z - 0.9], 0, '#f4c04e', '#2a3240', 'BẾN BẠCH ĐẰNG', 'Saigon Waterbus')
  for (const q of [-1.9, 1.9]) s.push({ cyl: [0.07, 0.08, 3, 6], at: [q, 1.5, RIVER_Z - 1], color: '#8d95a0' })
  put(d, 'sShip', 10, 68, { scale: 0.7, y: -0.5, rotY: Math.PI / 2, paint: (_m, c) => (c === '#d1373a' ? '#f4c04e' : c) })
  put(d, 'sCruise', -38, 76, { scale: 1.05, y: -1.2, rotY: Math.PI / 2 })
  put(d, 'sFishingBoat2', 34, 72, { scale: 1, y: -0.5, rotY: 0.2 })
  put(d, 'sFishingBoat', -12, 84, { scale: 1, y: -0.5, rotY: -0.3 })
  put(d, 'sYacht', 52, 69, { scale: 0.9, y: -0.4, rotY: 0.1, paint: tones('#39404a', '#ffffff') })
  // water hyacinth drifting (lily pads)
  for (let i = 0; i < 14; i++) put(d, 'lilypad', -70 + i * 10.6, 64.5 + (i % 4) * 2.4, { h: 0.25, maxW: 1.4, y: 0.02, rotY: i })
  // Ba Son bridge: one leaning pylon and its fan of cables
  const bx = 66
  s.push({ box: [9, 0.8, 70], at: [bx, 4.6, 98], color: '#d9d6cf' })
  for (const z of [66, 80, 112, 126]) s.push({ box: [6, 5, 1.6], at: [bx, 2, z], color: '#c9c4b8' })
  s.push({ box: [2, 40, 2.6], at: [bx, 22, 92], rot: [-0.22, 0, 0], color: '#f4f4f0' })
  for (let k = 0; k < 12; k++) for (const q of [-3.8, 3.8]) s.push(rope([bx, 40 - k * 1.4, 96 - k * 0.3 - 8.0 + 0.2], [bx + q, 5, 98 + k * 2.6], 0.07, '#ffffff'))
  for (let k = 0; k < 6; k++) for (const q of [-3.8, 3.8]) s.push(rope([bx, 40 - k * 1.6, 88 - k * 0.3], [bx + q, 5, 84 - k * 3], 0.07, '#ffffff'))
  return d
}

/** Landmark 81: a bundle of square tubes, each as tall as its place (like bamboo). */
function landmark81(d: District, x: number, z: number, k: number) {
  const H = [26, 34, 42, 30, 58, 64, 74, 50, 46, 60, 52, 38, 22, 36, 28, 20]
  for (let i = 0; i < 16; i++) {
    const cx = x + ((i % 4) - 1.5) * 3.4 * k
    const cz = z + (Math.floor(i / 4) - 1.5) * 3.4 * k
    const h = H[i] * k
    d.s.push({ box: [3.3 * k, h, 3.3 * k], at: [cx, h / 2, cz], color: i % 2 ? '#a9c9dc' : '#bcd6e6', grad: [0.8, 1.1] })
    d.s.push({ box: [3.4 * k, 0.4, 3.4 * k], at: [cx, h, cz], color: '#f4f6f8' })
    for (let y = 4; y < h - 1; y += 4) d.s.push({ box: [3.36 * k, 0.16, 3.36 * k], at: [cx, y, cz], color: '#e3edf3' })
  }
  d.s.push({ cyl: [0.12, 0.5, 14 * k, 6], at: [x + 0.5 * 3.4 * k, 81 * k, z - 0.5 * 3.4 * k], color: '#f4f6f8' })
  d.glow.push({ sphere: [0.5, 8, 6], at: [x + 0.5 * 3.4 * k, 88 * k, z - 0.5 * 3.4 * k], color: '#ff4a4a' })
}

/** The far city: Thủ Thiêm across the river, District 1 towers, Landmark 81 (seen from the river and the north). */
export function backdrop(): District {
  const d = district()
  landmark81(d, 18, 108, 0.82)
  landmark81(d, 102, -116, 0.8)
  const sky = ['kcSkyA', 'kcSkyB', 'kcSkyC', 'kcSkyD', 'kcSkyE']
  for (let i = 0; i < 14; i++) if (Math.abs(-100 + i * 15 - 18) > 9) put(d, sky[i % 5], -100 + i * 15, 106 + (i % 3) * 7, { h: 22 + ((i * 7) % 22) })
  for (let i = 0; i < 12; i++) put(d, sky[(i + 2) % 5], -84 + i * 15, -114 - (i % 3) * 8, { h: 26 + ((i * 11) % 24) })
  for (let i = 0; i < 9; i++) {
    put(d, sky[(i + 1) % 5], -90 - (i % 3) * 8, -90 + i * 17, { h: 26 + ((i * 5) % 20) })
    put(d, sky[(i + 3) % 5], 90 + (i % 3) * 8, -84 + i * 16, { h: 24 + ((i * 9) % 22) })
  }
  for (let x = -100, i = 0; x < 104; x += 7, i++) put(d, ['kcLowA', 'kcLowC', 'kcLowF', 'kcLowH', 'kcLowK'][i % 5], x, SG.minZ - 5 - (i % 3) * 2, { h: 9 + (i % 4) * 2.4 })
  for (let z = -96, i = 0; z < 58; z += 7, i++) {
    const road = [LE_DUAN, LE_LOI, TON_DUC_THANG].some((r) => z > r.z0 - 4 && z < r.z1 + 4)
    if (road) continue
    put(d, ['kcLowB', 'kcLowE', 'kcLowI', 'kcLowL'][i % 4], SG.minX - 5 - (i % 2) * 3, z, { h: 9 + (i % 4) * 2 })
    put(d, ['kcLowD', 'kcLowG', 'kcLowM', 'kcLowA'][i % 4], SG.maxX + 5 + (i % 2) * 3, z, { h: 9 + (i % 3) * 2.4 })
  }
  for (let x = -110; x < 120; x += 9) put(d, ['common1', 'common3', 'common5'][Math.abs(x) % 3], x, 94 + (Math.abs(x) % 4), { h: 5, paint: { Green: '#7cb85f', DarkGreen: '#5f9e4f', Wood: '#7c5b45' } })
  return d
}
