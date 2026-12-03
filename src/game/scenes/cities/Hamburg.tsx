import { memo, useMemo } from 'react'
import { SIGHTS } from '../../../data/citySights'
import { ActiveArea } from '../../components/ActiveArea'
import { CARS_DE, Traffic, type VehicleKind } from '../../components/npc/Traffic'
import { PfandBottles } from '../GermanyStreet/PfandBottles'
import { UBahnEntrances } from '../GermanyStreet/UBahnEntrances'
import { BusStops } from '../shared/BusStops'
import { solidMaterial } from '../shared/materials'
import { Shapes, type ShapeItem } from '../shared/Shapes'
import { CityBody, CityGround, Crowds, DeCore, GlidingShip, Gulls, Viaduct, walk, Water, type CrowdDef, type DePark } from './CityParts'
import { ALSTER, AUSSEN, DOMFAIR, ELBE_Z, FLEET, FLEET_BRIDGES, HH, HH_DOORS, HH_LANES, HH_SPOTS, HH_WRAP, JUNGFERN, LOMBARD, PIER, PLANTEN, POND, RATHAUSMARKT, REEPER, ROAD, STRAND, VIADUCT } from './hamburgLayout'
import { alster, backdrop, centre, elphi, harbour, planten, speicher, stPauli } from './hamburgSights'
import { roadX, slab, type Solid } from './kit'

/** 1.51 Hamburg (layout: hamburgLayout.ts, sights: hamburgSights.ts). */

function ground(): ShapeItem[] {
  const s: ShapeItem[] = []
  roadX(s, -120, 120, ROAD.z0, ROAD.z1, [-48, -8, 22, 62])
  const flat = (r: { x0: number; x1: number; z0: number; z1: number }, c: string, y = 0.008) => s.push(slab(r.x0, r.z0, r.x1, r.z1, y, c))
  flat(RATHAUSMARKT, '#d3cab8')
  flat(JUNGFERN, '#ddd5c6')
  flat(REEPER, '#b9b3b8')
  s.push(slab(ALSTER.x0 - 1, LOMBARD.z0, ALSTER.x1 + 1, LOMBARD.z1, 0.0, '#cbc3b4', 0.03))
  for (const [x0, x1] of FLEET_BRIDGES) s.push(slab(x0, FLEET.z0 - 0.4, x1, FLEET.z1 + 0.4, 0.0, '#a9a196', 0.03))
  s.push(slab(PIER.x0, PIER.z0 - 0.6, PIER.x1, PIER.z1, 0.02, '#b98a64', 0.1))
  s.push(slab(-76, 50, 10, ELBE_Z - 0.4, 0.008, '#cfc8bb'))
  s.push({ box: [240, 1, 0.5], at: [0, -0.45, ELBE_Z - 0.1], color: '#8a8478' })
  return s
}
function softGround(): ShapeItem[] {
  const s: ShapeItem[] = []
  s.push(slab(PLANTEN.x0, PLANTEN.z0, PLANTEN.x1, PLANTEN.z1, 0.01, '#9fcd82', 0.02), { cyl: [1.35, 1.35, 0.03, 32], at: [POND.x, 0.02, POND.z], scale: [POND.rx, 1, POND.rz], color: '#e6dcc6' }, slab(58.4, -56, 61.6, PLANTEN.z1, 0.022, '#e6dcc6', 0.02), slab(63, -48, 69, -44, 0.024, '#d9c39a', 0.01))
  s.push(slab(DOMFAIR.x0, DOMFAIR.z0, DOMFAIR.x1, DOMFAIR.z1 - 4, 0.01, '#c9c2a8', 0.02))
  s.push(slab(-20, -96, ALSTER.x0, -62, 0.01, '#9fcd82', 0.02), slab(62, -96, 76, -64, 0.01, '#9fcd82', 0.02))
  s.push(slab(STRAND.x0, STRAND.z0, STRAND.x1 + 20, STRAND.z1 + 4, 0.012, '#f2e2b8', 0.03))
  s.push(slab(-60, 15, -35, 36, 0.01, '#b7d69a', 0.02), slab(-56, 29, -40, 36, 0.016, '#e6dcc6', 0.02))
  return s
}
const PAVE: [number, number, number, number][] = [
  [-100, -110, ALSTER.x0, ELBE_Z],
  [ALSTER.x0, LOMBARD.z0, ALSTER.x1, LOMBARD.z1],
  [ALSTER.x1, LOMBARD.z0, 100, FLEET.z0],
  [ALSTER.x0, ALSTER.z1, ALSTER.x1, FLEET.z0],
  [ALSTER.x0, FLEET.z0, 8, ELBE_Z],
  [8, FLEET.z1, 100, ELBE_Z],
  [60, -110, 100, LOMBARD.z0],
]
const GRASS: [number, number, number, number][] = [
  [-190, -170, ALSTER.x0, ELBE_Z],
  [60, -170, 190, LOMBARD.z0],
  [ALSTER.x1, LOMBARD.z0, 190, FLEET.z0],
  [-190, 98, 190, 190],
  [-190, -190, 190, -130],
]

function walls(): Solid[] {
  const { minX, maxX, minZ } = HH
  const cz = (minZ + ELBE_Z) / 2
  const hz = (ELBE_Z - minZ) / 2 + 1
  const w: Solid[] = [
    [minX - 0.5, cz, 0.5, hz],
    [maxX + 0.5, cz, 0.5, hz],
    [0, minZ - 0.5, maxX + 2, 0.5],
    // the Elbe, except the pontoon
    [(minX + PIER.x0) / 2, ELBE_Z + 0.1, (PIER.x0 - minX) / 2, 0.5],
    [(maxX + PIER.x1) / 2, ELBE_Z + 0.1, (maxX - PIER.x1) / 2, 0.5],
    [(PIER.x0 + PIER.x1) / 2, PIER.z1, (PIER.x1 - PIER.x0) / 2, 0.3],
    [PIER.x0, (PIER.z0 + PIER.z1) / 2, 0.2, (PIER.z1 - PIER.z0) / 2],
    [PIER.x1, (PIER.z0 + PIER.z1) / 2, 0.2, (PIER.z1 - PIER.z0) / 2],
    // the two Alster lakes
    [(ALSTER.x0 + ALSTER.x1) / 2, (ALSTER.z0 + ALSTER.z1) / 2, (ALSTER.x1 - ALSTER.x0) / 2, (ALSTER.z1 - ALSTER.z0) / 2],
    [(AUSSEN.x0 + AUSSEN.x1) / 2, (minZ + AUSSEN.z1) / 2, (AUSSEN.x1 - AUSSEN.x0) / 2, (AUSSEN.z1 - minZ) / 2],
  ]
  // the canal of the Speicherstadt between its bridges
  let x = 8
  for (const [x0, x1] of [...FLEET_BRIDGES, [maxX, maxX]]) {
    if (x0 > x) w.push([(x + x0) / 2, (FLEET.z0 + FLEET.z1) / 2, (x0 - x) / 2, (FLEET.z1 - FLEET.z0) / 2])
    x = x1
  }
  return w
}

const when = {
  centre: (x: number, z: number) => z > -40 && z < 40 && x > -80,
  pauli: (x: number, z: number) => x < -4 && z < 4,
  alster: (x: number, z: number) => x > -40 && z < 4,
  harbour: (_x: number, z: number) => z > 8,
  road: (_x: number, z: number) => z > -44 && z < 56,
}
const C = 'hh'
const CROWDS: CrowdDef[] = [
  { when: when.centre, people: [walk(C, [-72, -1.2], [-20, -1.2]), walk(C, [-10, -3], [18, -3]), walk(C, [28, -0.2], [74, -0.2]), walk(C, [-30, 13.4], [4, 13.4]), walk(C, [14, 18], [66, 18])] },
  { when: when.pauli, people: [walk(C, [-70, -30], [-24, -30]), walk(C, [-24, -33], [-68, -33]), walk(C, [-66, -71], [-34, -71]), walk(C, [-70, -60], [-24, -60])] },
  { when: when.alster, people: [walk(C, [-12, -31], [36, -31]), walk(C, [36, -29], [-10, -29]), walk(C, [-10, -66.5], [36, -66.5]), walk(C, [47, -31], [74, -31]), walk(C, [58, -42], [58, -54])] },
  { when: when.harbour, people: [walk(C, [-58, 52], [-4, 52]), walk(C, [-54, 64], [-18, 64]), walk(C, [14, 45], [60, 45]), walk(C, [12, 58.4], [26, 58.4]), walk(C, [-30, 35], [2, 35]), walk(C, [56, 55], [70, 57])] },
]
const KINDS: VehicleKind[] = ['car', 'car', 'bicycle', 'car']
const PARK_SPOTS: DePark = { ducks: { x: 55, z: -45.6 }, swing: { x: 66, z: -44.4 }, kiosk: { x: 60, z: -57 }, eis: { x: 50.6, z: -45.6 }, gerda: { x: 55, z: -54.8, yaw: 0 }, beck: { x: 61.6, z: -49.6, yaw: -Math.PI / 2 } }
const WALKS: [{ x: number; z: number }, { x: number; z: number }][] = [
  [{ x: -70, z: -0.9 }, { x: -26, z: -0.9 }],
  [{ x: -32, z: 13.9 }, { x: 2, z: 13.9 }],
  [{ x: 48, z: -32 }, { x: 72, z: -32 }],
]
const TILE: [string, string] = ['#d3cdc6', '#b5ada4']

export const Hamburg = memo(function Hamburg() {
  const parts = useMemo(() => [centre(), alster(), stPauli(), planten(), speicher(), elphi(), harbour()], [])
  const far = useMemo(() => backdrop(), [])
  const shapes = useMemo(ground, [])
  const soft = useMemo(softGround, [])
  const w = useMemo(walls, [])
  return (
    <group>
      <CityGround shapes={shapes} pave={PAVE} grass={GRASS} floor={[-170, -170, 170, 150]} tile={TILE} />
      <Shapes shapes={soft} material={solidMaterial} castShadow={false} />
      <Water x0={-190} z0={ELBE_Z} x1={190} z1={100} y={-0.06} color="#6f93a3" axis="x" flow={0.05} />
      <Water x0={ALSTER.x0} z0={ALSTER.z0} x1={ALSTER.x1} z1={ALSTER.z1} y={-0.05} color="#6aa6bb" flow={0.01} />
      <Water x0={AUSSEN.x0} z0={AUSSEN.z0} x1={AUSSEN.x1} z1={AUSSEN.z1} y={-0.05} color="#6aa6bb" flow={0.01} />
      <Water x0={8} z0={FLEET.z0} x1={130} z1={FLEET.z1} y={-0.5} color="#5f8a92" axis="x" flow={0.02} />
      <CityBody parts={parts} walls={w} />
      <Shapes shapes={far.s} castShadow={false} receiveShadow={false} />
      <DeCore city="hamburg" doors={HH_DOORS} spots={HH_SPOTS} park={PARK_SPOTS} sights={SIGHTS.hamburg} walks={WALKS} />
      <ActiveArea when={when.road}>
        <Traffic lanes={HH_LANES} perLane={3} kinds={KINDS} wrapX={HH_WRAP} cars={CARS_DE} />
      </ActiveArea>
      <Viaduct x0={VIADUCT.x0} x1={VIADUCT.x1} z={VIADUCT.z} y={5.6} color="#f4c400" />
      <GlidingShip model="gContainerShip" scale={1.1} z={88} x0={-130} x1={130} speed={3} y={-1.6} />
      <GlidingShip model="sShip" scale={0.7} z={76} x0={-60} x1={60} speed={2.2} />
      <Crowds crowds={CROWDS} />
      <UBahnEntrances scene="hamburg" />
      <BusStops scene="hamburg" />
      <PfandBottles />
      <Gulls x={-30} z={70} />
      <Gulls x={30} z={74} n={4} />
    </group>
  )
})
export default Hamburg
