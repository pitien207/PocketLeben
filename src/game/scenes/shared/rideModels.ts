import { Color } from 'three'
import type { Vec3 } from '../../../data/config'
import { modelShapes, modelSize } from './models'
import type { ShapeItem } from './Shapes'
import { RIDES, type RideAnchors } from './vehicles'

/**
 * 1.52 Vehicles from the model pack "rides" (poly.pizza, names vh…, tools/polypizza2props.mjs): which materials are the
 * paintwork, how big they are drawn, and where the driver sits. Two-wheelers, boards and open cars show the driver; their
 * anchors are added to RIDES under the model's name (so a motion state can say `ride: 'vhVespa'`).
 */
interface RideModel {
  /** Materials painted in the chosen colour (the first one sets the tone, the others stay lighter / darker than it). */
  body: string[]
  /** Scale on top of the pack's size. */
  k?: number
  /** Where the driver sits, in vehicle space at that scale: z of the rider, seat height, grips, feet (from the rider). */
  at?: { z: number; seat: number; grip: Vec3; lean?: number; foot?: Vec3; pedal?: boolean }
  /** Widest collider (mirrors and flaps do not count). */
  w?: number
}

const bike = (z: number, seat: number, grip: Vec3, lean = 0.12, foot: Vec3 = [0.14, seat - 0.17, 0.16]) => ({ z, seat, grip, lean, foot })
const cycle = (z: number, seat: number, grip: Vec3, lean: number) => ({ z, seat, grip, lean, foot: [0.1, seat - 0.2, 0.14] as Vec3, pedal: true })
/** Standing on something: the hips at standing height above the deck. */
const stand = (z: number, deck: number, grip: Vec3 = [0.36, deck + 0.52, 0.1]) => ({ z, seat: deck + 0.3, grip, lean: 0.04, foot: [0.09, deck + 0.06, 0] as Vec3 })
const driver = (z: number, seat: number, dy = 0.3) => ({ z, seat, grip: [0.13, seat + dy, 0.3] as Vec3, lean: 0.05, foot: [0.1, seat - 0.05, 0.2] as Vec3 })

export const RIDE_MODELS: Record<string, RideModel> = {
  vhVespa: { body: ['Material.001'], at: bike(-0.14, 0.64, [0.27, 0.85, 0.24]) },
  vhSwift: { body: ['HARDblue', 'BLUE'], k: 0.95, at: bike(-0.24, 0.64, [0.24, 0.84, 0.16], 0.16) },
  vhCloud: { body: ['c2'], k: 0.92, at: bike(-0.26, 0.6, [0.23, 0.77, 0.09], 0.14) },
  vhMint: { body: ['c4', 'c1'], at: bike(-0.16, 0.57, [0.32, 0.78, 0.18], 0.14) },
  vhRetro: { body: ['c4'], k: 0.95, at: bike(-0.14, 0.58, [0.3, 0.92, 0.26], 0.16) },
  vhSuper: { body: ['c1'], at: bike(-0.16, 0.66, [0.24, 0.66, 0.35], 0.5, [0.17, 0.44, 0.02]) },
  vhCruiser: { body: ['c0'], at: bike(-0.2, 0.62, [0.33, 0.85, 0.18], 0.1, [0.2, 0.44, 0.22]) },
  vhCafe: { body: ['01___'], at: bike(-0.22, 0.5, [0.25, 0.75, 0.2], 0.22) },
  vhScout: { body: ['Green_Motor'], k: 1.05, at: bike(-0.26, 0.56, [0.32, 0.7, 0.12], 0.2) },
  vhPatrol: { body: ['455A64'], k: 0.95, at: bike(-0.14, 0.6, [0.28, 0.79, 0.28], 0.25, [0.18, 0.42, 0.1]) },
  vhNaked: { body: ['Blue'], at: bike(-0.14, 0.62, [0.3, 0.69, 0.33], 0.4, [0.18, 0.42, 0.06]) },
  vhPurple: { body: ['LightPurple', 'DarkPurple'], at: bike(-0.24, 0.62, [0.17, 0.7, 0.2], 0.25, [0.18, 0.44, 0.1]) },
  vhFix: { body: ['c2'], k: 0.82, at: cycle(-0.16, 0.63, [0.18, 0.59, 0.26], 0.42) },
  vhCity: { body: ['Mat.2'], k: 0.82, at: cycle(-0.16, 0.62, [0.18, 0.67, 0.17], 0.22) },
  vhRace: { body: ['FF5722'], k: 0.85, at: cycle(-0.17, 0.58, [0.16, 0.54, 0.27], 0.46) },
  vhFat: { body: ['Green_Bike'], k: 0.82, at: cycle(-0.14, 0.61, [0.19, 0.62, 0.21], 0.28) },
  vhUni: { body: ['c2', 'c1'], k: 0.85, at: { z: 0, seat: 0.61, grip: [0.44, 0.86, 0.06], lean: 0, foot: [0.08, 0.36, 0.04], pedal: true } },
  vhTri: { body: ['c1', 'c3'], at: { z: -0.14, seat: 0.4, grip: [0.24, 0.67, 0.25], lean: 0.14, foot: [0.12, 0.28, 0.2] } },
  vhKick: { body: ['009688'], at: stand(-0.06, 0.1, [0.15, 0.92, 0.3]) },
  vhHover: { body: ['c2', 'c1'], at: stand(0, 0.11) },
  vhBoard: { body: ['c1'], at: stand(0, 0.17) },
  vhLong: { body: ['mat18', 'mat19'], at: stand(0, 0.11) },
  vhPink: { body: ['mat4'], at: stand(0, 0.18) },
  vhLightning: { body: ['c4', 'c3', 'c2'] },
  vhBreeze: { body: ['c1'], at: driver(-0.25, 0.42) },
  vhCharger: { body: ['Red_Chasis'] },
  vhDrift: { body: ['c5'] },
  vhF: { body: ['bodywork', 'bumpers'] },
  vhRoyal: { body: ['car'] },
  vhOldTruck: { body: ['mat18', 'mat19'] },
  vhJeep: { body: ['LightGreen', 'DarkGreen'], at: driver(-0.25, 0.62) },
  vhCliff: { body: ['c4'] },
  vhMonster: { body: ['Body'], w: 1.9 },
  vhSunny: { body: ['c2'] },
  vhCyber: { body: ['mat15'], w: 1.7 },
  vhPickup: { body: ['c4'] },
  vhBoxVan: { body: ['07___'], w: 1.7 },
  vhMiniBus: { body: ['FFFFFF'] },
  vhHome: { body: ['Material.012', 'Material.018'], w: 1.7 },
  vhCab: { body: ['c4', 'c2'] },
  vhFormula: { body: ['Material.005'], at: driver(-0.3, 0.3, 0.2) },
  vhKart: { body: ['Blue_Kart1'], at: driver(-0.1, 0.24, 0.24) },
  vhGolf: { body: ['mat21'], at: driver(-0.05, 0.78) },
  vhSnack: { body: ['mat13'], w: 1.8 },
  vhTractor: { body: ['c1'], at: driver(-0.7, 0.98) },
  vhUnimog: { body: ['DarkGreen'] },
  vhFuture: { body: ['Chasis'] },
  vhCute: { body: ['01___'] },
  vhCop: { body: ['c1'] },
  vhFire: { body: ['mat8'] },
  vhBanana: { body: ['banana_yellow'], at: driver(-0.1, 0.62) },
  vhCargo: { body: ['bodywork'] },
  vhSchool: { body: ['07___'] },
  vhTerra: { body: ['Color_I07'] },
  vhTrabi: { body: ['c1'] },
  vhMini: { body: ['c2'] },
}

for (const [name, m] of Object.entries(RIDE_MODELS)) {
  if (!m.at) continue
  const { z, seat, grip, lean = 0.1, foot = [0.12, seat - 0.16, 0.17], pedal } = m.at
  const a: RideAnchors = { riderZ: z, seatY: seat, grip: [grip[0], grip[1], grip[2] - (pedal || seat < 0.7 ? z : 0)], foot, lean, pedalRadius: pedal ? 0.055 : undefined }
  RIDES[name] = a
}
// the open cars' `driver()` grips are already measured from the driver
for (const name of ['vhBreeze', 'vhJeep', 'vhFormula', 'vhKart', 'vhGolf', 'vhTractor', 'vhBanana']) RIDES[name].grip = [...RIDE_MODELS[name].at!.grip]

export const isRideModel = (name: string | undefined): name is string => !!name && name in RIDE_MODELS
export const rideModelScale = (name: string) => RIDE_MODELS[name]?.k ?? 1
/** Size [w, h, l] as drawn (w without mirrors). */
export function rideModelSize(name: string): Vec3 {
  const k = rideModelScale(name)
  const s = modelSize(name)
  return [Math.min(s[0] * k, RIDE_MODELS[name].w ?? 9), s[1] * k, s[2] * k]
}

const own = new Color()
const base = new Color()
const want = new Color()
const A = { h: 0, s: 0, l: 0 }
const C = { h: 0, s: 0, l: 0 }
const W = { h: 0, s: 0, l: 0 }

/** The vehicle in its own colours, or with its paintwork in `color`. Null while the pack is loading. */
export function rideModelShapes(name: string, color: string | null): ShapeItem[] | null {
  const m = RIDE_MODELS[name]
  if (!m) return null
  let first: string | null = null
  const paint = (mat: string, c: string) => {
    const i = m.body.findIndex((b) => mat.startsWith(b))
    if (!color || i < 0) return c
    if (i === 0) first = c
    want.set(color).getHSL(W)
    if (i === 0) return color
    own.set(c).getHSL(A)
    base.set(first ?? c).getHSL(C)
    return '#' + want.setHSL(W.h, W.s, Math.min(0.9, Math.max(0.08, W.l + (A.l - C.l) * 0.8))).getHexString()
  }
  return modelShapes(name, { scale: rideModelScale(name), paint })
}
