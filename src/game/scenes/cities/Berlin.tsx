import { memo, useMemo } from 'react'
import { SIGHTS } from '../../../data/citySights'
import { ActiveArea } from '../../components/ActiveArea'
import { CARS_DE, Traffic, type VehicleKind } from '../../components/npc/Traffic'
import { PfandBottles } from '../GermanyStreet/PfandBottles'
import { UBahnEntrances } from '../GermanyStreet/UBahnEntrances'
import { BusStops } from '../shared/BusStops'
import { solidMaterial } from '../shared/materials'
import { Shapes, type ShapeItem } from '../shared/Shapes'
import { ALEX, BE, BE_DOORS, BE_LANES, BE_SPOTS, BE_WRAP, BRIDGE_N, BRIDGES_S, FRIEDRICH, GENDARMEN, LINDEN, LUSTGARTEN, OBERBAUM, PARISER, PARK, PLATZ, POND, POTSDAM, ROAD, SPREE_N, SPREE_S } from './berlinLayout'
import { alex, backdrop, eastSide, mitte, museum, north, tor, west } from './berlinSights'
import { CityBody, CityGround, Crowds, DeCore, GlidingShip, Viaduct, walk, Water, type CrowdDef, type DePark } from './CityParts'
import { roadX, slab, type Solid } from './kit'

/** 1.51 Berlin (layout: berlinLayout.ts, sights: berlinSights.ts). */

function ground(): ShapeItem[] {
  const s: ShapeItem[] = []
  roadX(s, -120, 120, ROAD.z0, ROAD.z1, [-20, 8, 30, -50, 56])
  const b = (x0: number, x1: number, z0: number, z1: number) => s.push(slab(x0 - 0.6, z0, x1 + 0.6, z1, 0.0, '#b9b3a6', 0.03))
  for (const q of BRIDGES_S) b(SPREE_S.x0, SPREE_S.x1, q.z0, q.z1)
  s.push(slab(SPREE_S.x0 - 0.6, ROAD.z0, SPREE_S.x1 + 0.6, ROAD.z1, 0.014, '#868d9b'))
  s.push(slab(BRIDGE_N.x0, SPREE_N.z0 - 0.6, BRIDGE_N.x1, SPREE_N.z1 + 0.6, 0.0, '#cbc3b4', 0.03))
  const flat = (r: { x0: number; x1: number; z0: number; z1: number }, c: string, y = 0.008) => s.push(slab(r.x0, r.z0, r.x1, r.z1, y, c))
  flat(PARISER, '#d9d0bc')
  flat(LINDEN, '#e2d8c4')
  flat(ALEX, '#cfcac0')
  flat(GENDARMEN, '#d9d0bc')
  flat(FRIEDRICH, '#a9adb3')
  flat(POTSDAM, '#cfd2d4')
  s.push({ box: [0.3, 0.02, FRIEDRICH.z1 - FRIEDRICH.z0], at: [-20, 0.016, (FRIEDRICH.z0 + FRIEDRICH.z1) / 2], color: '#f6f1e7' })
  for (let x = LINDEN.x0; x < LINDEN.x1; x += 4) s.push(slab(x, LINDEN.z0 + 4.6, x + 2, LINDEN.z1 - 4.6, 0.012, '#cfc2a6', 0.01))
  // the line of the Wall: a double row of cobbles through the city
  s.push(slab(-68, -22.4, -30, -22, 0.014, '#8a8f96', 0.01), slab(-14.6, 9, -14.2, 46, 0.014, '#8a8f96', 0.01))
  return s
}
function softGround(): ShapeItem[] {
  const s: ShapeItem[] = []
  s.push(slab(PLATZ.x0, PLATZ.z0, PLATZ.x1, PLATZ.z1, 0.01, '#a3cd84', 0.02), slab(-52, PLATZ.z0, -48, PLATZ.z1, 0.018, '#e6dcc6', 0.02))
  s.push(slab(LUSTGARTEN.x0 + 18, LUSTGARTEN.z0, LUSTGARTEN.x1, LUSTGARTEN.z1, 0.01, '#a3cd84', 0.02), { cyl: [6.4, 6.4, 0.03, 32], at: [60, 0.022, -37], color: '#e6dcc6' }, slab(57.6, LUSTGARTEN.z0 - 5, 62.4, LUSTGARTEN.z1, 0.02, '#e6dcc6', 0.02))
  s.push(slab(26, -104, 76, -76, 0.01, '#a3cd84', 0.02), slab(-76, -106, -34, -97, 0.01, '#a3cd84', 0.02))
  s.push(slab(PARK.x0, PARK.z0, PARK.x1, PARK.z1, 0.01, '#a3cd84', 0.02), { cyl: [1.35, 1.35, 0.03, 32], at: [POND.x, 0.02, POND.z], scale: [POND.rx, 1, POND.rz], color: '#e6dcc6' }, slab(-71, 55, -65, 59, 0.024, '#d9c39a', 0.01))
  s.push(slab(-30, 56, -14, 68, 0.01, '#b7d69a', 0.02))
  s.push(slab(30, 18.4, 76, 24, 0.01, '#a3cd84', 0.02))
  return s
}
const PAVE: [number, number, number, number][] = [
  [-100, SPREE_N.z1, SPREE_S.x0, 78],
  [-100, -118, SPREE_S.x1, SPREE_N.z0],
  [SPREE_S.x1, -118, 100, 78],
]
const GRASS: [number, number, number, number][] = [
  [-190, SPREE_N.z1, SPREE_S.x0, 150],
  [-190, -170, SPREE_S.x1, SPREE_N.z0],
  [SPREE_S.x1, -170, 190, 150],
]

function walls(): Solid[] {
  const w: Solid[] = []
  const { minX, maxX, minZ, maxZ } = BE
  const cz = (minZ + maxZ) / 2
  const hz = (maxZ - minZ) / 2 + 1
  w.push([minX - 0.5, cz, 0.5, hz], [maxX + 0.5, cz, 0.5, hz], [0, minZ - 0.5, maxX + 2, 0.5], [0, maxZ + 0.5, maxX + 2, 0.5])
  // north arm
  const nz = (SPREE_N.z0 + SPREE_N.z1) / 2
  const nh = (SPREE_N.z1 - SPREE_N.z0) / 2
  w.push([(minX + BRIDGE_N.x0) / 2, nz, (BRIDGE_N.x0 - minX) / 2, nh], [(BRIDGE_N.x1 + SPREE_S.x1) / 2, nz, (SPREE_S.x1 - BRIDGE_N.x1) / 2, nh])
  // south arm between its bridges
  const cx = (SPREE_S.x0 + SPREE_S.x1) / 2
  const hx = (SPREE_S.x1 - SPREE_S.x0) / 2
  let z = SPREE_N.z1
  for (const b of BRIDGES_S) {
    w.push([cx, (z + b.z0) / 2, hx, (b.z0 - z) / 2])
    z = b.z1
  }
  w.push([cx, (z + maxZ) / 2, hx, (maxZ - z) / 2])
  return w
}

const when = {
  tor: (x: number, z: number) => x < 14 && z > -90 && z < -2,
  home: (x: number, z: number) => x < 26 && z > -34 && z < 40,
  south: (x: number, z: number) => x < 20 && z > 6,
  east: (x: number, z: number) => x > 4 && z < 20,
  side: (x: number, z: number) => x > 4 && z > -20,
  north: (x: number, z: number) => x < 30 && z < -60,
  road: (_x: number, z: number) => z > -50 && z < 52,
}
const C = 'be'
const CROWDS: CrowdDef[] = [
  { when: when.tor, people: [walk(C, [-60, -38], [-40, -38]), walk(C, [-50, -30], [-50, -58]), walk(C, [-30, -33], [12, -33]), walk(C, [-28, -38], [10, -38]), walk(C, [-66, -50], [-34, -50])] },
  { when: when.home, people: [walk(C, [-70, -8.4], [10, -8.4]), walk(C, [4, 7.8], [-14, 7.8]), walk(C, [-74, 8], [-28, 8])] },
  { when: when.south, people: [walk(C, [-22.6, 12], [-22.6, 44]), walk(C, [-68, 36.4], [-36, 36.4]), walk(C, [-10, 34], [10, 36]), walk(C, [-62, 54], [-38, 54]), walk(C, [-12, 50], [8, 50])] },
  { when: when.east, people: [walk(C, [28, -11.4], [73, -11.4]), walk(C, [30, -30], [72, -30]), walk(C, [50, -46.8], [72, -46.8]), walk(C, [28, -76], [74, -76])] },
  { when: when.side, people: [walk(C, [30, 18], [74, 18]), walk(C, [74, 39.4], [30, 39.4]), walk(C, [26.6, 12], [26.6, 44])] },
  { when: when.north, people: [walk(C, [-26, -64], [10, -64]), walk(C, [-9, -84], [-9, -97]), walk(C, [-40, -82], [-18, -82])] },
]
const KINDS: VehicleKind[] = ['car', 'bicycle', 'car', 'car']
const PARK_SPOTS: DePark = { ducks: { x: -56, z: 62.2 }, swing: { x: -68, z: 58.6 }, kiosk: { x: -41, z: 62 }, eis: { x: -36.4, z: 57 }, gerda: { x: -56, z: 53.2, yaw: 0 }, beck: { x: -50, z: 63.4, yaw: Math.PI } }
const WALKS: [{ x: number; z: number }, { x: number; z: number }][] = [
  [{ x: -66, z: -7.8 }, { x: 8, z: -7.8 }],
  [{ x: -10, z: 8.4 }, { x: 6, z: 8.4 }],
  [{ x: -62, z: 49.8 }, { x: -50, z: 49.8 }],
]

export const Berlin = memo(function Berlin() {
  const parts = useMemo(() => [mitte(), tor(), north(), museum(), alex(), eastSide(), west()], [])
  const far = useMemo(() => backdrop(), [])
  const shapes = useMemo(ground, [])
  const soft = useMemo(softGround, [])
  const w = useMemo(walls, [])
  return (
    <group>
      <CityGround shapes={shapes} pave={PAVE} grass={GRASS} floor={[-170, -170, 170, 150]} tile={TILE} />
      <Shapes shapes={soft} material={solidMaterial} castShadow={false} />
      <Water x0={-190} z0={SPREE_N.z0 - 0.5} x1={SPREE_S.x1 + 0.5} z1={SPREE_N.z1 + 0.5} y={-0.06} color="#6f9c9a" axis="x" />
      <Water x0={SPREE_S.x0 - 0.5} z0={SPREE_N.z1} x1={SPREE_S.x1 + 0.5} z1={150} y={-0.05} color="#6f9c9a" />
      <CityBody parts={parts} walls={w} />
      <Shapes shapes={far.s} castShadow={false} receiveShadow={false} />
      <DeCore city="berlin" doors={BE_DOORS} spots={BE_SPOTS} park={PARK_SPOTS} sights={SIGHTS.berlin} walks={WALKS} />
      <ActiveArea when={when.road}>
        <Traffic lanes={BE_LANES} perLane={3} kinds={KINDS} wrapX={BE_WRAP} cars={CARS_DE} />
      </ActiveArea>
      <Viaduct x0={6} x1={82} z={OBERBAUM.z} y={6.2} color="#f4c400" />
      <GlidingShip model="sShip" scale={0.55} z={-91} x0={-74} x1={-20} speed={1.4} />
      <Crowds crowds={CROWDS} />
      <UBahnEntrances scene="berlin" />
      <BusStops scene="berlin" />
      <PfandBottles />
    </group>
  )
})
const TILE: [string, string] = ['#d6d2ca', '#bab4aa']
export default Berlin
