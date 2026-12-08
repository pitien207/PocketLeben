import { memo, useMemo } from 'react'
import { SIGHTS } from '../../../data/citySights'
import { ActiveArea } from '../../components/ActiveArea'
import { UBahnEntrances } from '../GermanyStreet/UBahnEntrances'
import { BusStops } from '../shared/BusStops'
import { Traffic, type VehicleKind } from '../../components/npc/Traffic'
import { Shapes, type ShapeItem } from '../shared/Shapes'
import { CityBody, CityCore, CityGround, Crowds, Gulls, sit, walk, Water, type CrowdDef } from './CityParts'
import { roadX, slab, type Solid } from './kit'
import { backdrop, benThanh, buiVien, cathedralSquare, eastSide, nguyenHue, opera, palace, riverfront, streets, turtleLake, zoo } from './saigonSights'
import { BOOK_STREET, BUI_VIEN, DINH_LAWN, LE_DUAN, LE_DUAN_LANES, LE_LOI, LE_LOI_LANES, NGUYEN_HUE, PIER, RIVER_Z, ROAD_WRAP_SG, SG, SG_DOORS, SG_SPOTS, TDT_LANES, TON_DUC_THANG, ZOO } from './saigonLayout'

/** 1.50 TP. Hồ Chí Minh (layout: saigonLayout.ts, sights: saigonSights.ts). */

function ground(): ShapeItem[] {
  const s: ShapeItem[] = []
  roadX(s, -120, 120, LE_LOI.z0, LE_LOI.z1, [-45, -4, 4, 34, 56])
  roadX(s, -120, 120, LE_DUAN.z0, LE_DUAN.z1, [-52, 3, 33, 60])
  roadX(s, -120, 120, TON_DUC_THANG.z0, TON_DUC_THANG.z1, [-61, 0, 24, 54])
  // the Nguyễn Huệ boulevard: pale granite with darker bands, the flower strip
  for (const [a, b] of [[NGUYEN_HUE.z0, LE_LOI.z0], [LE_LOI.z1, NGUYEN_HUE.z1]]) {
    s.push(slab(NGUYEN_HUE.x0, a, NGUYEN_HUE.x1, b, 0.008, '#e9e2d6'))
    for (let z = a + 2; z < b; z += 4) s.push(slab(NGUYEN_HUE.x0, z, NGUYEN_HUE.x1, z + 0.5, 0.012, '#d3c6b2', 0.01))
  }
  s.push(slab(-76, -13.5, -42, LE_LOI.z0, 0.008, '#ead9b8'))
  s.push(slab(BUI_VIEN.x0, BUI_VIEN.z0, BUI_VIEN.x1, TON_DUC_THANG.z0, 0.008, '#c9c2cc'))
  for (let x = BUI_VIEN.x0; x < BUI_VIEN.x1; x += 5) s.push(slab(x, 26, x + 2.5, 34, 0.012, '#b8aebd', 0.01))
  // squares and lawns of the north
  s.push(slab(-9, -100, 48, -67, 0.008, '#ead9c4'))
  s.push(slab(BOOK_STREET.x0, BOOK_STREET.z0, BOOK_STREET.x1, BOOK_STREET.z1, 0.009, '#d9c3a0'))
  s.push(slab(DINH_LAWN.x0, DINH_LAWN.z0, DINH_LAWN.x1, DINH_LAWN.z1, 0.008, '#9fcd82', 0.03))
  s.push({ cyl: [6.6, 6.6, 0.03, 32], at: [-52, 0.018, -78.5], color: '#e6dcc6' }, slab(-55, -89, -49, LE_DUAN.z0, 0.02, '#e6dcc6', 0.03))
  s.push(slab(ZOO.x0, ZOO.z0, ZOO.x1, ZOO.z1, 0.008, '#93c47a', 0.03))
  s.push({ cyl: [14, 14, 0.02, 32], at: [62, 0.01, -84], color: '#e6dcc6' })
  // the river park
  s.push(slab(-120, 53.4, 120, 57.4, 0.008, '#9fcd82'), slab(-120, 57.4, 120, RIVER_Z - 0.4, 0.01, '#e6d8c0'))
  s.push(slab(-6, 50.2, 6, RIVER_Z - 0.4, 0.016, '#e9e2d6'), slab(-74, 50.4, -48, RIVER_Z - 0.4, 0.016, '#ead9c4'), slab(19, 50.4, 29, RIVER_Z - 0.4, 0.016, '#e9e2d6'))
  s.push({ box: [240, 1, 0.5], at: [0, -0.45, RIVER_Z - 0.2], color: '#b9b3a6' })
  return s
}
const PAVE: [number, number, number, number][] = [[-100, -112, 100, RIVER_Z]]
const GRASS: [number, number, number, number][] = [[-190, -170, 190, RIVER_Z], [-190, 91, 190, 190]]

function walls(): Solid[] {
  const { minX, maxX, minZ } = SG
  const cz = (minZ + RIVER_Z) / 2
  const hz = (RIVER_Z - minZ) / 2 + 1
  return [
    [minX - 0.5, cz, 0.5, hz],
    [maxX + 0.5, cz, 0.5, hz],
    [0, minZ - 0.5, maxX + 2, 0.5],
    [(minX + PIER.x0) / 2, RIVER_Z - 0.1, (PIER.x0 - minX) / 2, 0.6],
    [(maxX + PIER.x1) / 2, RIVER_Z - 0.1, (maxX - PIER.x1) / 2, 0.6],
  ]
}

const when = {
  leLoi: (_x: number, z: number) => z > -46 && z < 46,
  north: (_x: number, z: number) => z < -22,
  river: (_x: number, z: number) => z > 2,
  bui: (x: number, z: number) => x < 14 && z > 0,
  hue: (x: number, z: number) => Math.abs(x) < 50 && z > -62,
}
const C = 'sg'
const CROWDS: CrowdDef[] = [
  { when: when.leLoi, people: [walk(C, [-70, -8.2], [-46, -8.2]), walk(C, [-40, -7.8], [-12, -7.8]), walk(C, [12, -7.8], [33, -7.8]), walk(C, [-12, 8.2], [-60, 8.2]), walk(C, [14, 8.2], [48, 8.2]), walk(C, [-40, -30], [-12, -30]), walk(C, [12, -30.6], [50, -30.6]), walk(C, [-72, -10.6], [-50, -10.6])] },
  { when: when.hue, people: [walk(C, [4.6, -34], [4.6, -10]), walk(C, [-4.6, -10], [-4.6, -34]), walk(C, [4.6, 16], [4.6, 38]), walk(C, [-4.6, 38], [-4.6, 10]), walk(C, [8.6, 18], [8.6, 37])] },
  { when: when.north, people: [walk(C, [-6, -68], [14, -68]), walk(C, [20, -70], [46, -70]), walk(C, [-28, -75], [-12, -75]), walk(C, [-46, -71], [-46, -85], [-58, -85], [-58, -71]), walk(C, [50, -70], [74, -70]), walk(C, [-40, -54], [40, -54]), sit(C, -23.4, -76.6, 0, 0.45), sit(C, -15.6, -76.6, 0, 0.45)] },
  { when: when.bui, people: [walk(C, [-72, 30], [-16, 30]), walk(C, [-16, 33], [-70, 33]), sit(C, -70, 34.85, 0, 0.31, true), sit(C, -56.8, 34.85, 0, 0.31, true), sit(C, -43.6, 34.85, 0, 0.31, true)] },
  { when: when.river, people: [walk(C, [-44, 59.4], [-8, 59.4]), walk(C, [8, 59.4], [72, 59.4]), walk(C, [0, 52], [0, 67]), walk(C, [-72, 60.4], [-50, 60.4]), walk(C, [50, 39.2], [70, 39.2])] },
]
const KINDS: VehicleKind[] = ['motorbike', 'motorbike', 'motorbike', 'car', 'motorbike', 'bicycle']

export const SaiGon = memo(function SaiGon() {
  const parts = useMemo(() => [streets(), benThanh(), nguyenHue(), opera(), cathedralSquare(), palace(), turtleLake(), zoo(), buiVien(), eastSide(), riverfront()], [])
  const far = useMemo(() => backdrop(), [])
  const shapes = useMemo(ground, [])
  const w = useMemo(walls, [])
  return (
    <group>
      <CityGround shapes={shapes} pave={PAVE} grass={GRASS} floor={[-160, -170, 160, 140]} />
      <Water x0={-190} z0={RIVER_Z} x1={190} z1={92} y={-0.06} color="#7d9f8a" axis="x" flow={0.05} />
      <CityBody parts={parts} walls={w} />
      <Shapes shapes={far.s} castShadow={false} receiveShadow={false} />
      <CityCore city="saigon" doors={SG_DOORS} spots={SG_SPOTS} sights={SIGHTS.saigon} />
      {/* 1.53 Metro số 1 entrances + bus line 03 on Lê Lợi */}
      <UBahnEntrances scene="saigon" />
      <BusStops scene="saigon" />
      <ActiveArea when={when.leLoi}>
        <Traffic lanes={LE_LOI_LANES} perLane={3} kinds={KINDS} wrapX={ROAD_WRAP_SG} />
      </ActiveArea>
      <ActiveArea when={when.north}>
        <Traffic lanes={LE_DUAN_LANES} perLane={3} kinds={KINDS} wrapX={ROAD_WRAP_SG} />
      </ActiveArea>
      <ActiveArea when={when.river}>
        <Traffic lanes={TDT_LANES} perLane={3} kinds={KINDS} wrapX={ROAD_WRAP_SG} />
      </ActiveArea>
      <Crowds crowds={CROWDS} />
      <Gulls x={0} z={78} n={4} />
    </group>
  )
})
export default SaiGon
