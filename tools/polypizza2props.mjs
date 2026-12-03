// 1.50: poly.pizza models (CC BY 3.0 / CC0; every author is credited in src/data/credits.ts) → the game's model pack
// "sights" (Đà Nẵng, TP.HCM) and "bund" (1.51 Berlin, Hamburg) (src/assets/models/<pack>.bin + .json), read by src/game/scenes/shared/models.ts like every other pack.
//
//   SHARP_DIR=<folder with node_modules/sharp> node tools/polypizza2props.mjs <folder> [sights|bund|rides]
//
// <folder>/polypizza/<id>.glb. Plain materials keep their colour; a textured material is sampled per triangle and its
// colours are clustered (k-means, k per model), so the model becomes a few flat-coloured groups (c0 = darkest …).
// Own pack: these licences ask for credit, the Quaternius / Kenney packs are CC0.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { Vector3 } from 'three'
import { readGlb, simplifyGroup } from './glb.mjs'

const SRC = process.argv[2]
if (!SRC) throw new Error('usage: node tools/polypizza2props.mjs <folder>')
const sharp = createRequire(path.join(process.env.SHARP_DIR ?? '.', 'x.js'))('sharp')
const OUT = path.resolve('src/assets/models')

/** name → { id, h (height, m) or len (longest horizontal side, m), tris budget, k colours for textures, crop, rotY } */
const SIGHTS = {
  sPagodaGreen: { id: 'eHOI2VgW1ol', h: 10, tris: 1500 },
  sPagodaRed: { id: '1zS7ucaAd4J', h: 22, tris: 1600, k: 6 },
  sPagodaDark: { id: 'd1M5ncMBUDi', h: 12, tris: 1500 },
  sStatueRobe: { id: 'JXmywADgSk', h: 16, tris: 1035 },
  sStatueMary: { id: 'OoxOKtoXsO', h: 4, tris: 1000 },
  sDragonHead: { id: 'aQ6YU1JK1wC', h: 6, tris: 2000, k: 5, crop: { z: [0.68, 1], y: [0.4, 1], x: [0.3, 0.7] } },
  sLotus: { id: 'n31PjUy6Ra', len: 12, tris: 500, k: 3 },
  sChurchPink: { id: '0Oe72PEPCK6', h: 24, tris: 1470, k: 5 },
  sCathedral: { id: 'fEJKTKNRAsN', h: 26, tris: 5200, rotY: Math.PI },
  sFerris: { id: '1VmmK6Gus8f', h: 24, tris: 2600, k: 2 },
  sPlane: { id: '0ZVPPr6X6gM', len: 30, tris: 1400, k: 6 },
  sLiftPole: { id: '1nMSE0mYj_C', h: 14, tris: 500, k: 3 },
  sFishingBoat: { id: '1ZuSXvhkRg_', len: 8, tris: 1500, k: 6 },
  sFishingBoat2: { id: 'd2QPCNGeGp3', len: 8, tris: 1500, k: 6 },
  sCruise: { id: 'cPiY_8RZMHE', len: 30, tris: 1800, k: 5 },
  sShip: { id: 'yq9EKmEmfC', len: 22, tris: 858 },
  sYacht: { id: '9znU2c-dTSR', len: 11, tris: 900 },
  sSailboat: { id: '7AOnch2wREC', h: 8, tris: 600, k: 4 },
    sQueenPalm: { id: 'ficLBIjGliK', h: 7, tris: 560, k: 4 },
  sSunPalm: { id: '2RUnO1Yi99P', h: 6, tris: 560, k: 4 },
  sParasol: { id: '1BLLDjRdxoa', h: 2.5, tris: 214 },
  sBeachSet: { id: '8jd7pa_LdMY', h: 2.7, tris: 500, k: 5 },
  sThatch: { id: '936irBEUnpu', h: 2.7, tris: 72, k: 4 },
  sLounger: { id: '7DzApo8dST5', len: 1.9, tris: 420 },
  sDeckChair: { id: '9TN4PyhWvz1', h: 1.0, tris: 264 },
  sSurfboard: { id: '3js4cQ-O-p2', h: 2.1, tris: 240 },
  sLifeguard: { id: 'eTXK45QuLQT', h: 3.6, tris: 1300 },
  sLifeRing: { id: '7n1vrlFN0GH', len: 0.8, tris: 240 },
  sBeachBall: { id: '4IwPTeOmq6c', h: 0.5, tris: 192 },
  sTowerBrown: { id: '5mOW8KZSHtU', h: 30, tris: 1500 },
  sVendor: { id: 'f_LuAcP2_Yh', h: 2.4, tris: 2000 },
  sBooth: { id: '4NizXJZsuO2', h: 2.6, tris: 500 },
  sMonkey: { id: '29hG1_J1Uiq', h: 0.7, tris: 420, k: 4 },
  sMonkey2: { id: '8J_6QDW6au1', len: 1.1, tris: 420, k: 4 },
  sElephant: { id: 'a27MA0rXyyj', h: 2.6, tris: 600, k: 4 },
  sGiraffe: { id: '80w8kwQU0QH', h: 4.2, tris: 500, k: 4 },
  sZebra: { id: '8Ut7mhb-aqK', h: 1.6, tris: 500, k: 3 },
  sLion: { id: '3XAJojWxSWz', h: 1.2, tris: 600, k: 4 },
  sTurtle: { id: '2LCcq8vhqJ3', len: 2.2, tris: 900 },
  sHandArm: { id: '5Y0KpTEVXli', h: 18, tris: 800, k: 3 },
  sTank: { id: 'cW3zvvkMOM', len: 7, tris: 1800 },
  sCarp: { id: '3GPUntjwqCa', len: 6, tris: 508, k: 4 },
  sPalace: { id: '3Xf6ko_eSAC', len: 30, tris: 3000 },
  sCinema: { id: 'c-5balfj4bu', len: 22, tris: 958, k: 6 },
  sHotel: { id: '3ZMq1s7B76q', h: 26, tris: 2200, k: 5 },
  sHostel: { id: 'e0NvYcgQABj', len: 18, tris: 1800, k: 5 },
  sMountains: { id: 'w9VBrh7Nz0', len: 30, tris: 1100 },
  sRockA: { id: 'd2VWOdthtR', h: 8, tris: 448, k: 4 },
  sRockB: { id: 'R2UjZAX3By', h: 8, tris: 456, k: 4 },
  sRockC: { id: '34W5ymEePk', h: 6, tris: 224, k: 4 },
  sRockD: { id: 'b7gRkv0cEa', h: 6, tris: 224, k: 4 },
  sHeart: { id: '1yCRUwFnwX', h: 1, tris: 160 },
  sFlowerBush: { id: 'U1ymDy8tbY', h: 1.2, tris: 420, k: 2 },
  sBalloon: { id: '7Fej0Jd3_Di', h: 12, tris: 1000, k: 6 },
  sGull: { id: '6Tpj_vcWP3f', len: 1.2, tris: 300, k: 3 },
  sLanternRed: { id: '7PZhxLFiGc2', h: 0.8, tris: 220 },
  sVilla: { id: '03rq-iA54uU', len: 14, tris: 2400 },
  sArchBridge: { id: 'ccxRFIgIvIL', len: 12, tris: 900 },
}

/** 1.51 Berlin and Hamburg (names g…). */
const BUND = {
  gTvTower: { id: '44JZ7nNNy_x', h: 31, tris: 230, k: 4 },
  gTemple: { id: 'cdMQnl19MB9', len: 22, tris: 2600 },
  gColumn: { id: 'n8ZvVFcJhl', h: 6, tris: 332 },
  gPedestal: { id: 'VE1kTjVgJf', h: 3, tris: 900 },
  gHorse: { id: 'qvTrSG9pZF', h: 2.4, tris: 900 },
  gHorseStatue: { id: 'AK9CmjFnL6', h: 6, tris: 1400 },
  gAngel: { id: '6v4CL0nKfT', h: 6, tris: 1400 },
  gBear: { id: '4knUstaaX5C', h: 2, tris: 326, k: 3 },
  gBear2: { id: 'a4hZyH8vVph', len: 2.6, tris: 700 },
  gHarborCrane: { id: 'aZFdGwasy60', h: 24, tris: 2200 },
  gPort: { id: 'bzRjbJ74JCr', len: 30, tris: 4200 },
  gTowerCrane: { id: 'gCcpjaxFdv', h: 26, tris: 1800 },
  gContainerShip: { id: '3AmDGcCu6Ll', len: 31, tris: 2600 },
  gContainer: { id: 'dQXRtm5GbO', len: 6, tris: 300 },
  gLighthouse: { id: 'KRebJXIRb8', h: 14, tris: 1200, k: 6 },
  gTallShip: { id: 'cIzO4MBPqI', len: 24, tris: 3000 },
  gSwan: { id: '5d10ZQ9QzuS', h: 1.1, tris: 460, k: 4 },
  gDuck: { id: 'frSLi6b6Vid', h: 0.5, tris: 360, k: 5 },
  gBrickA: { id: 'lbNz2dClar', h: 17, tris: 1500 },
  gIce: { id: 'b9NCKiXV0IZ', len: 24, tris: 1300 },
  gTrabi: { id: '75h3mi6uHuC', len: 3.2, tris: 1100, k: 5 },
  gMini: { id: 'cvKjiD6ysLh', len: 3.0, tris: 1100, k: 5 },
  gHotdogCart: { id: '8n7WTYXqb2n', h: 2.5, tris: 2200 },
  gCaravan: { id: '77t77GQMubf', len: 5, tris: 1400, k: 5 },
  gTug: { id: '0C28iix4FPm', len: 11, tris: 2400 },
  gTugOld: { id: 'eEbXA8_6MeJ', len: 14, tris: 1200 },
  gSteamer: { id: '8dw7mnAVeVl', len: 20, tris: 1800, k: 6 },
  gBigTop: { id: '0TmXixFN81A', h: 9, tris: 286 },
  gGreenhouse: { id: 'exys3emjr1', len: 9, tris: 500 },
  gWindTurbine: { id: '8Tke6WIyZtg', h: 26, tris: 500, k: 3 },
  gSeal: { id: '428MKgODp0H', len: 1.4, tris: 438 },
  gGlassDome: { id: 'T7Ge6maWq4', len: 14, tris: 1432, k: 4 },
  gDomCathedral: { id: '5V3U0irP_Nm', h: 24, tris: 14000 },
  gChurchTower: { id: '2-J0Y-8AQOG', h: 26, tris: 1800, k: 6 },
  gChurchDark: { id: 'GHzPfvoyzX', h: 24, tris: 1500, k: 5 },
  gSubmarine: { id: '8PgPdFGg3MO', len: 26, tris: 1100, k: 3 },
  gFountain: { id: 'sPY1OPVCAX', len: 9, tris: 2200 },
  gTram: { id: 'e9pQgEqPGir', len: 18, tris: 1500, k: 6 },
  gGazebo: { id: 'G4avnYChAA', h: 5.5, tris: 900 },
  gArch: { id: 'uS8wgBVxOL', h: 6, tris: 436, k: 3 },
}

/** 1.52 vehicles to ride (names vh…): data/vehicles.ts, shared/rideModels.ts. All face +z. */
const H = Math.PI / 2
const RIDES = {
  vhVespa: { id: 'blGLclvvdEM', len: 1.55, tris: 1665 },
  vhSwift: { id: 'awXCP7LUcz6', len: 1.5, tris: 1122 },
  vhCloud: { id: 'eHdEFPwUfCt', len: 1.5, tris: 1400, k: 5 },
  vhMint: { id: 'DN6DCPopeH', len: 1.5, tris: 1700, k: 6 },
  vhRetro: { id: '9RqkkBOPNtd', len: 1.5, tris: 1600, k: 5, rotY: H },
  vhSuper: { id: 'dse64pqMKAR', len: 1.65, tris: 2400, k: 5, rotY: Math.PI },
  vhCruiser: { id: '5_MTCnqfUTr', len: 1.7, tris: 2000, k: 5, rotY: -H },
  vhCafe: { id: 'cFvmALDjMKw', len: 1.6, tris: 2200 },
  vhScout: { id: '9SwnIlPjNv', len: 1.65, tris: 2000 },
  vhPatrol: { id: '0lBe-ApqJs4', len: 1.65, tris: 2092, rotY: -H },
  vhNaked: { id: '1yfyze7uGxS', len: 1.6, tris: 684 },
  vhPurple: { id: 'j20srJUjpB', len: 1.6, tris: 1500, rotY: Math.PI },
  vhFix: { id: '19VoUuA2pcN', len: 1.35, tris: 1500, k: 4, rotY: -H },
  vhCity: { id: '5pBoRkAPQk6', len: 1.35, tris: 2200 },
  vhRace: { id: 'axc03j3xKfz', len: 1.35, tris: 1900, rotY: Math.PI },
  vhFat: { id: 'NHjJnFYYCc', len: 1.35, tris: 1900, rotY: Math.PI },
  vhUni: { id: 'c4eT6ivB_Tm', h: 0.72, tris: 900, k: 3 },
  vhTri: { id: '6jsXF2JOqfp', len: 1.1, tris: 1800, k: 4, rotY: Math.PI },
  vhKick: { id: 'aQ_Us04oiz1', h: 0.95, tris: 728, rotY: Math.PI },
  vhHover: { id: 'bc3IRfe17b1', len: 0.62, tris: 900, k: 4 },
  vhBoard: { id: 'TyiZbm5TNL', len: 0.85, tris: 240, k: 4 },
  vhLong: { id: '9ARtBYmBKs-', len: 1.1, tris: 964, rotY: H },
  vhPink: { id: '3C0mzQB3obs', len: 0.9, tris: 1300 },
  vhLightning: { id: '5zUWP5UsLg-', len: 3.5, tris: 3000, k: 6 },
  vhBreeze: { id: 'dggOiBLYyuR', len: 3.4, tris: 1671, k: 6 },
  vhCharger: { id: '4b80hRVxqvv', len: 3.5, tris: 3000 },
  vhDrift: { id: 'ZEFWmOPSgh', len: 3.3, tris: 3000, k: 6 },
  vhF: { id: 'RTwim9bhNd', len: 3.4, tris: 2900 },
  vhRoyal: { id: '3DtJTlxgO_U', len: 3.8, tris: 2900 },
  vhOldTruck: { id: 'bkSACPrC0Ej', len: 3.2, tris: 2700, rotY: -H },
  vhJeep: { id: 'AcSdGGrgYP', len: 3.0, tris: 1942 },
  vhCliff: { id: '36sY8cTSgKL', len: 3.1, tris: 1560, k: 5 },
  vhMonster: { id: 'etWba3RYzmi', len: 2.3, tris: 3000 },
  vhSunny: { id: 'bSUF7N6ZGmn', len: 3.1, tris: 2300, k: 5 },
  vhCyber: { id: 'fbDxapxkwY9', len: 3.5, tris: 1900, rotY: H },
  vhPickup: { id: 'qn4grQgHm8', len: 3.5, tris: 2700, k: 6 },
  vhBoxVan: { id: 'akcsFuPMt3b', len: 3.1, tris: 2500 },
  vhMiniBus: { id: '9hUUD2DWk1v', len: 3.5, tris: 2600, rotY: -H },
  vhHome: { id: 'zrqfTP5xNh', len: 3.5, tris: 2300, rotY: H },
  vhCab: { id: '2Me_E4PMM5J', len: 3.0, tris: 1208, k: 6, rotY: H },
  vhFormula: { id: 'EMcTJiXibv', len: 3.3, tris: 1120, rotY: H },
  vhKart: { id: 'MkByxZCSMA', len: 1.9, tris: 1680 },
  vhGolf: { id: 'cHsYy--qKC0', len: 2.4, tris: 1750, rotY: H },
  vhSnack: { id: 'a9BBXYUpw2g', len: 3.6, tris: 2700, rotY: H },
  vhTractor: { id: '5TGoA5N14c5', len: 2.9, tris: 2400, k: 5 },
  vhUnimog: { id: 'EWp0hGvZPV', len: 3.3, tris: 1820 },
  vhFuture: { id: '1uZKezeldGG', len: 3.4, tris: 2800 },
  vhCute: { id: 'csi46jKTLGH', len: 3.0, tris: 3000 },
  vhCop: { id: 'edxXN7Fah1m', len: 3.0, tris: 1382, k: 6, rotY: H },
  vhFire: { id: '7iHJ519SwxG', len: 3.9, tris: 2120, rotY: -H },
  vhBanana: { id: '1RjuCX8gI9w', len: 2.7, tris: 2200, k: 5 },
  vhCargo: { id: 'BbRojf2v3H', len: 3.3, tris: 2400, rotY: H },
  vhSchool: { id: '8xacyNqdJ3t', len: 4.2, tris: 2600 },
  vhTerra: { id: 'fWGNi96ckzn', len: 3.4, tris: 2300, rotY: -H },
  vhTrabi: { id: '75h3mi6uHuC', len: 3.1, tris: 1100, k: 5 },
  vhMini: { id: 'cvKjiD6ysLh', len: 2.9, tris: 1100, k: 5 },
}

async function images(g, bin) {
  const out = []
  for (const im of g.json.images ?? []) {
    const v = g.json.bufferViews[im.bufferView]
    const buf = bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)
    const { data, info } = await sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    out.push({ w: info.width, h: info.height, at: (u, vv) => {
      const x = Math.min(info.width - 1, Math.floor((((u % 1) + 1) % 1) * info.width))
      const y = Math.min(info.height - 1, Math.floor((((vv % 1) + 1) % 1) * info.height))
      const o = (y * info.width + x) * info.channels
      return [data[o], data[o + 1], data[o + 2]]
    } })
  }
  return out
}

function kmeans(cols, k) {
  const uniq = new Map()
  for (const c of cols) { const key = c.map((v) => v >> 3).join(); if (!uniq.has(key)) uniq.set(key, { c, n: 0 }); uniq.get(key).n++ }
  const list = [...uniq.values()].sort((a, b) => b.n - a.n)
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
  const cent = [list[0].c.slice()]
  while (cent.length < Math.min(k, list.length)) {
    let best = null, bd = -1
    for (const e of list) { const d = Math.min(...cent.map((c) => d2(c, e.c))) * Math.sqrt(e.n); if (d > bd) ((bd = d), (best = e)) }
    cent.push(best.c.slice())
  }
  let lab = []
  for (let it = 0; it < 12; it++) {
    lab = cols.map((c) => { let b = 0; for (let i = 1; i < cent.length; i++) if (d2(c, cent[i]) < d2(c, cent[b])) b = i; return b })
    cent.forEach((c, i) => { const m = cols.filter((_, j) => lab[j] === i); if (m.length) for (let a = 0; a < 3; a++) c[a] = m.reduce((s, x) => s + x[a], 0) / m.length })
  }
  return { cent, lab }
}
const hex = (c) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')

async function groupsOf(id, k) {
  const file = path.join(SRC, 'polypizza', `${id}.glb`)
  const g = readGlb(file)
  const b = fs.readFileSync(file)
  const jl = b.readUInt32LE(12)
  const bin = b.subarray(20 + jl + 8)
  const imgs = await images(g, bin)
  const flat = new Map()
  const tex = []
  g.json.nodes.forEach((node, ni) => {
    if (node.mesh == null) return
    const m = g.world(ni)
    const flip = m.determinant() < 0
    for (const prim of g.json.meshes[node.mesh].primitives) {
      if (prim.mode != null && prim.mode !== 4) continue
      const pos = g.accessor(prim.attributes.POSITION)
      const idx = prim.indices != null ? g.accessor(prim.indices).data : [...Array(pos.count).keys()]
      const P = []
      const v = new Vector3()
      for (let q = 0; q < pos.count; q++) { v.set(pos.data[q * 3], pos.data[q * 3 + 1], pos.data[q * 3 + 2]).applyMatrix4(m); P.push([v.x, v.y, v.z]) }
      const mat = g.json.materials?.[prim.material]
      const ti = mat?.pbrMetallicRoughness?.baseColorTexture?.index
      const uv = ti != null && prim.attributes.TEXCOORD_0 != null ? g.accessor(prim.attributes.TEXCOORD_0).data : null
      const img = uv ? imgs[g.json.textures[ti].source ?? g.json.textures[ti].extensions?.EXT_texture_webp?.source] : null
      for (let t = 0; t < idx.length; t += 3) {
        const tri = flip ? [idx[t], idx[t + 2], idx[t + 1]] : [idx[t], idx[t + 1], idx[t + 2]]
        const pts = tri.map((i) => P[i])
        if (img) {
          const u = (uv[tri[0] * 2] + uv[tri[1] * 2] + uv[tri[2] * 2]) / 3
          const w = (uv[tri[0] * 2 + 1] + uv[tri[1] * 2 + 1] + uv[tri[2] * 2 + 1]) / 3
          const s = [img.at(u, w)]
          for (const i of tri) s.push(img.at(uv[i * 2] * 0.5 + u * 0.5, uv[i * 2 + 1] * 0.5 + w * 0.5))
          tex.push({ pts, col: [0, 1, 2].map((a) => s.reduce((x, c) => x + c[a], 0) / s.length) })
        } else {
          const name = g.materialName(prim.material)
          if (!flat.has(name)) flat.set(name, { mat: name, color: g.materialColor(prim.material), tris: [] })
          flat.get(name).tris.push(pts)
        }
      }
    }
  })
  const out = [...flat.values()]
  if (tex.length) {
    const { cent, lab } = kmeans(tex.map((t) => t.col), k ?? 5)
    const order = cent.map((c, i) => [c[0] + c[1] + c[2], i]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
    order.forEach((ci, n) => { const ts = tex.filter((_, j) => lab[j] === ci).map((t) => t.pts); if (ts.length) out.push({ mat: `c${n}`, color: hex(cent[ci]), tris: ts }) })
  }
  return out
}

for (const [PACK, M] of Object.entries({ sights: SIGHTS, bund: BUND, rides: RIDES })) {
if (process.argv[3] && process.argv[3] !== PACK) continue
const pos16 = []
const idx16 = []
const manifest = { source: 'poly.pizza (CC BY 3.0 and CC0), authors in src/data/credits.ts', models: {} }
let total = 0
for (const [name, o] of Object.entries(M)) {
  let groups = await groupsOf(o.id, o.k)
  // same colour → one group
  const byCol = new Map()
  for (const g of groups) { const key = g.color; if (byCol.has(key)) byCol.get(key).tris.push(...g.tris); else byCol.set(key, g) }
  groups = [...byCol.values()]
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]
  const each = (f) => { const seen = new Set(); groups.forEach((g) => g.tris.forEach((t) => t.forEach((p) => { if (!seen.has(p)) { seen.add(p); f(p) } }))) }
  if (o.crop) {
    const a = [Infinity, Infinity, Infinity], z = [-Infinity, -Infinity, -Infinity]
    each((p) => { for (let i = 0; i < 3; i++) ((a[i] = Math.min(a[i], p[i])), (z[i] = Math.max(z[i], p[i]))) })
    for (const g of groups) g.tris = g.tris.filter((t) => ['x', 'y', 'z'].every((ax, i) => { const r = o.crop[ax]; if (!r) return true; const m = ((t[0][i] + t[1][i] + t[2][i]) / 3 - a[i]) / (z[i] - a[i]); return m >= r[0] && m <= r[1] }))
    groups = groups.filter((g) => g.tris.length)
  }
  if (o.rotY) { const c = Math.cos(o.rotY), s = Math.sin(o.rotY); each((p) => { const [x, , z] = p; p[0] = x * c + z * s; p[2] = -x * s + z * c }) }
  each((p) => { for (let a = 0; a < 3; a++) ((min[a] = Math.min(min[a], p[a])), (max[a] = Math.max(max[a], p[a]))) })
  const dim = max.map((v, a) => v - min[a])
  const k = o.h ? o.h / dim[1] : o.len / Math.max(dim[0], dim[2])
  const size = dim.map((v) => +(v * k).toFixed(3))
  const all = groups.reduce((s, g) => s + g.tris.length, 0)
  const keep = Math.min(1, o.tris / all)
  const model = { size, groups: [] }
  for (const g of groups) {
    const weld = new Map()
    let local = []
    let idx = []
    for (const t of g.tris) {
      const ids = t.map((p) => {
        const q = [(p[0] - (min[0] + max[0]) / 2) * k, (p[1] - min[1]) * k, (p[2] - (min[2] + max[2]) / 2) * k].map((v) => Math.round(v * 1000))
        const key = q.join(',')
        if (!weld.has(key)) { weld.set(key, local.length / 3); local.push(...q) }
        return weld.get(key)
      })
      if (ids[0] !== ids[1] && ids[1] !== ids[2] && ids[0] !== ids[2]) idx.push(...ids)
    }
    if (keep < 1 && idx.length > 60) {
      const s = await simplifyGroup(local, idx, keep, 0.06)
      local = s.used.flatMap((i) => local.slice(i * 3, i * 3 + 3))
      idx = s.idx
    }
    if (!idx.length) continue
    if (local.some((v) => Math.abs(v) > 32767)) throw new Error(`${name} too big`)
    model.groups.push({ mat: g.mat, color: g.color, v: [pos16.length / 3, local.length / 3], i: [idx16.length, idx.length] })
    pos16.push(...local)
    idx16.push(...idx)
    total += idx.length / 3
  }
  manifest.models[name] = model
  console.log(name.padEnd(15), size.join(' × ').padEnd(26), model.groups.map((x) => `${x.mat.slice(0, 12)}${x.color}:${x.i[1] / 3}`).join(' '))
}
manifest.int16Bytes = pos16.length * 2
const buf = Buffer.alloc(pos16.length * 2 + idx16.length * 2)
pos16.forEach((v, i) => buf.writeInt16LE(v, i * 2))
idx16.forEach((v, i) => buf.writeUInt16LE(v, pos16.length * 2 + i * 2))
fs.writeFileSync(path.join(OUT, `${PACK}.bin`), buf)
fs.writeFileSync(path.join(OUT, `${PACK}.json`), JSON.stringify(manifest))
console.log(`${PACK}.bin`, buf.length, 'bytes', total, 'triangles')
}
