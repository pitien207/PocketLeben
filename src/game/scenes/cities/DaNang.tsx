import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, SphereGeometry, Vector3, type Group } from 'three'
import { SIGHTS } from '../../../data/citySights'
import { ActiveArea } from '../../components/ActiveArea'
import { BusStops } from '../shared/BusStops'
import { Traffic, type VehicleKind } from '../../components/npc/Traffic'
import { playSfx } from '../../systems/audio'
import { dragonShow } from '../../systems/citySights'
import { playerState } from '../../systems/playerState'
import { solidMaterial } from '../shared/materials'
import { modelShapes } from '../shared/models'
import { Shapes, type ShapeItem } from '../shared/Shapes'
import { CityBody, CityCore, CityGround, Crowds, Gulls, sit, Surf, walk, Water, type CrowdDef } from './CityParts'
import { asiaPark, backdrop, baNa, cableCar, DRAGON_MOUTH, dragonBridge, east, hanBridge, marble, riverside, sonTra, west } from './danangSights'
import { roadX, roadZ, slab, type Solid } from './kit'
import { ASIA, AVE, AVE_LANES, BANA, BEACH_LANES, BEACH_ROAD, deckZ, DN, DN_DOORS, DN_SPOTS, HAN_BRIDGE, HUNG_VUONG, LOVE, MARBLE, RIVER, SAND, SEA_X, SON_TRA } from './danangLayout'

/** 1.50 Đà Nẵng (layout: danangLayout.ts, sights: danangSights.ts). */

function ground(): ShapeItem[] {
  const s: ShapeItem[] = []
  roadX(s, -120, AVE.x1 + 1, AVE.z0, AVE.z1, [-29, -60, -23, 22])
  // the bridge deck over the river + the median
  s.push(slab(RIVER.x0 - 0.5, -9.3, RIVER.x1 + 0.5, 9.3, 0.0, '#b9b3a6', 0.03))
  s.push(slab(-36, -1.1, 37, 1.1, 0.06, '#d9d4c6', 0.14))
  s.push(slab(RIVER.x0 - 0.5, HAN_BRIDGE.z0, RIVER.x1 + 0.5, HAN_BRIDGE.z1, 0.03, '#cbc3b4', 0.06))
  roadZ(s, BEACH_ROAD.x0, BEACH_ROAD.x1, -160, 140, [-12, -36, 34, -66, 12])
  // paving accents
  s.push(slab(HUNG_VUONG.x0, HUNG_VUONG.z0, HUNG_VUONG.x1, HUNG_VUONG.z1, 0.008, '#e6cfa8'))
  for (let z = -100; z < 74; z += 3) if (Math.abs(z) > 12) s.push(slab(-21, z, -9, z + 1.4, 0.008, z % 2 ? '#e9ded0' : '#d8c8b2'))
  s.push(slab(ASIA.x0, ASIA.z0, ASIA.x1, ASIA.z1, 0.008, '#b7d69a'))
  s.push(slab(-53, ASIA.z0 - 1, -47, ASIA.z1, 0.016, '#f0dcc0'), slab(-72, 56, -26, 59.4, 0.014, '#f0dcc0'))
  s.push(slab(-52, -86, -26, -64, 0.008, '#b7d69a'), { cyl: [7, 7, 0.02, 28], at: [-40, 0.02, -76], color: '#ece0cc' })
  s.push(slab(SON_TRA.x0, SON_TRA.z0, SON_TRA.x1, SON_TRA.z1, 0.008, '#a3c98a'), slab(31, -104, 39, SON_TRA.z1, 0.016, '#e6dcc6'), { cyl: [11, 11, 0.02, 32], at: [35, 0.019, -90], color: '#e6dcc6' })
  s.push(slab(24, -78, 31, -68, 0.013, '#c9b080'))
  s.push(slab(MARBLE.x0, MARBLE.z0, MARBLE.x1, MARBLE.z1, 0.008, '#b3c89a'), slab(31, MARBLE.z0, 38, 60, 0.016, '#e6dcc6'))
  // Bà Nà
  s.push(slab(-50, -199, 50, -170, 0.0, '#a9cf8e', 0.03), slab(-34, -196, 34, -179, 0.02, '#e6dcc6'))
  s.push(slab(-34, -205, -29, -195, 0.02, '#e6dcc6', 0.03), slab(29, -205, 34, -195, 0.02, '#e6dcc6', 0.03))
  return s
}

/** Sand and lawns: plain colours (the paving grain looked like cracked stone on them). */
function softGround(): ShapeItem[] {
  const s: ShapeItem[] = []
  s.push(slab(BEACH_ROAD.x1 + 4, -160, SAND.x1, 140, 0.004, '#f6e6bc'))
  s.push(slab(72, -160, SAND.x1, 140, 0.012, '#dfc38c'))
  for (let i = 0; i < 46; i++) s.push({ sphere: [1.4, 10, 5], at: [61 + ((i * 7.3) % 11), -0.3, -100 + ((i * 41) % 172)], scale: [1.8, 0.35, 1.3], color: i % 2 ? '#f9edca' : '#efdba8' })
  return s
}

const PAVE: [number, number, number, number][] = [
  [-100, -110, RIVER.x0, 84],
  [RIVER.x1, -110, BEACH_ROAD.x1 + 4, 84],
]
/** Grass planes: the city's two banks (the river and the Bà Nà valley stay open). */
const GRASS: [number, number, number, number][] = [
  [-190, -158, RIVER.x0, 150],
  [RIVER.x1, -158, SAND.x1, 150],
]

function walls(): Solid[] {
  const w: Solid[] = []
  const { minX, maxX, minZ, maxZ } = DN
  const cz = (minZ + maxZ) / 2
  const hz = (maxZ - minZ) / 2 + 1
  w.push([minX - 0.5, cz, 0.5, hz], [SEA_X + 0.5, cz, 0.5, hz], [0, minZ - 0.5, maxX + 2, 0.5], [0, maxZ + 0.5, maxX + 2, 0.5])
  // the river between the bridges; the pier of the Love bridge stays open
  const cx = (RIVER.x0 + RIVER.x1) / 2
  const hx = (RIVER.x1 - RIVER.x0) / 2
  w.push([cx, (9.4 + maxZ) / 2, hx, (maxZ - 9.4) / 2])
  w.push([cx, (minZ + HAN_BRIDGE.z0) / 2, hx, (HAN_BRIDGE.z0 - minZ) / 2])
  w.push([cx, (HAN_BRIDGE.z1 + LOVE.z0) / 2, hx, (LOVE.z0 - HAN_BRIDGE.z1) / 2])
  w.push([(RIVER.x0 + LOVE.x0) / 2, (LOVE.z0 + LOVE.z1) / 2, (LOVE.x0 - RIVER.x0) / 2, (LOVE.z1 - LOVE.z0) / 2])
  w.push([cx, (LOVE.z1 - 9.4) / 2, hx, (-9.4 - LOVE.z1) / 2])
  // Bà Nà: round the village and the ends of the deck
  w.push([BANA.minX - 0.5, -190, 0.5, 14], [BANA.maxX + 0.5, -190, 0.5, 14])
  w.push([0, -196.6, 28.6, 0.4])
  for (const q of [-1, 1]) w.push([q * 34.8, -201, 0.4, 5], [q * 33.6, -205.4, 1.6, 0.4], [q * 36.4, -196.6, 2, 0.4])
  return w
}

const when = {
  west: (x: number, z: number) => x < 0 && z > -60 && z < 34,
  north: (x: number, z: number) => x < 0 && z < -30 && z > -120,
  park: (x: number, z: number) => x < 0 && z > 24,
  east: (x: number, z: number) => x > 6 && z > -110,
  ave: (_x: number, z: number) => z > -70 && z < 66,
  beachRoad: (x: number, z: number) => x > 8 && z > -120,
  bana: (_x: number, z: number) => z < -150,
}
const C = 'dn'
const CROWDS: CrowdDef[] = [
  { when: when.west, people: [walk(C, [-72, -12], [-25, -12]), walk(C, [-25, 12], [-60, 12]), walk(C, [-15, -18], [-15, -60]), walk(C, [-14, 16], [-14, 62]), walk(C, [-70, -35], [-26, -35]), walk(C, [-26, -43], [-66, -43]), sit(C, -18.4, 29.25, 0, 0.31, true), sit(C, -18.4, -36.25, Math.PI, 0.31, true)] },
  { when: when.north, people: [walk(C, [-49, -66], [-30, -66], [-30, -85], [-49, -85]), walk(C, [-18, -62], [-18, -98]), walk(C, [-53, -72], [-68, -72])] },
  { when: when.park, people: [walk(C, [-50, 44], [-50, 67]), walk(C, [-70, 57.6], [-30, 57.6]), walk(C, [-72, 35], [-40, 35])] },
  { when: when.east, people: [walk(C, [57, -60], [57, 60]), walk(C, [73.4, -55], [73.4, 50]), walk(C, [27, 32], [43, 32]), walk(C, [22, 20], [22, 66]), walk(C, [34, -72], [34, -79]), sit(C, 70, 24, Math.PI / 2, 0.06), sit(C, 69.4, 25.4, Math.PI / 2 + 0.3, 0.06), sit(C, 71.4, -16, Math.PI / 2, 0.06)] },
  { when: when.bana, people: [walk(C, [-26, deckZ(-26)], [-13, deckZ(-13)], [0, deckZ(0)], [13, deckZ(13)], [26, deckZ(26)], [13, deckZ(13)], [0, deckZ(0)], [-13, deckZ(-13)]), walk(C, [-14, -186], [14, -186]), walk(C, [16, -193.6], [-20, -193.6])] },
]
const KINDS: VehicleKind[] = ['motorbike', 'motorbike', 'car', 'motorbike', 'car']

/** 21:00: the dragon breathes fire (instanced additive puffs), only near the bridge. */
function DragonFire() {
  const N = 70
  const { mesh, seeds } = useMemo(() => {
    const m = new InstancedMesh(new SphereGeometry(0.5, 8, 6), new MeshBasicMaterial({ transparent: true, opacity: 0.75, blending: AdditiveBlending, depthWrite: false }), N)
    m.frustumCulled = false
    m.visible = false
    for (let i = 0; i < N; i++) m.setColorAt(i, new Color('#ff8a1f'))
    return { mesh: m, seeds: Array.from({ length: N }, (_, i) => ({ t: i / N, y: Math.sin(i * 12.9) * 0.5, z: Math.sin(i * 78.2) * 0.5 })) }
  }, [])
  const on = useRef(false)
  const tmp = useMemo(() => ({ m: new Matrix4(), p: new Vector3(), q: new Quaternion(), s: new Vector3(), c: new Color() }), [])
  useFrame(({ clock }) => {
    const near = Math.hypot(playerState.position.x - 20, playerState.position.z) < 90
    // a burst of 4 s every 7 s
    const t = clock.elapsedTime
    const now = near && dragonShow() && t % 7 < 4
    if (now && !on.current) playSfx('whistle')
    on.current = now
    mesh.visible = now
    if (!now) return
    for (let i = 0; i < N; i++) {
      const s = seeds[i]
      const k = (t * 0.9 + s.t) % 1
      tmp.p.set(DRAGON_MOUTH[0] + k * 13, DRAGON_MOUTH[1] - k * 1.2 + s.y * k * 5 + k * k * 2.4, s.z * k * 6)
      tmp.s.setScalar(0.5 + k * 3.2)
      mesh.setMatrixAt(i, tmp.m.compose(tmp.p, tmp.q, tmp.s))
      mesh.setColorAt(i, tmp.c.setHSL(0.13 - k * 0.12, 1, Math.max(0.05, 0.6 - k * 0.5)))
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })
  return <primitive object={mesh} />
}

/** Cable-car cabins gliding up into the hills. */
function Cabins() {
  const refs = useRef<(Group | null)[]>([])
  const cabin = useMemo<ShapeItem[]>(() => {
    const body = modelShapes('klTramRound', { height: 1.6, paint: (_m, c) => (parseInt(c.slice(1, 3), 16) > 160 ? '#f4f4f0' : c) })
    return [...(body ? [{ group: body, scale: [1, 1, 0.8] } as ShapeItem] : [{ box: [1.3, 1.5, 1.6], at: [0, 0.75, 0], color: '#d8432f' } as ShapeItem]), { cyl: [0.04, 0.04, 1.2, 5], at: [0, 2.1, 0], color: '#3a3f48' }]
  }, [])
  const path = useMemo(() => [new Vector3(-73, 4.8, -60), new Vector3(-79, 10.8, -72), new Vector3(-84, 14, -92), new Vector3(-90, 18.8, -116), new Vector3(-104, 41.4, -170)], [])
  useFrame(({ clock }) => {
    refs.current.forEach((g, i) => {
      if (!g) return
      const t = ((clock.elapsedTime * 0.016 + i / 5) % 1) * (path.length - 1)
      const k = Math.floor(t)
      g.position.lerpVectors(path[k], path[Math.min(path.length - 1, k + 1)], t - k)
    })
  })
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)} rotation={[0, 0.3, 0]}>
          <Shapes shapes={cabin} castShadow={false} />
        </group>
      ))}
    </>
  )
}

export const DaNang = memo(function DaNang() {
  const parts = useMemo(() => [west(), dragonBridge(), hanBridge(), riverside(), east(), asiaPark(), sonTra(), marble(), cableCar(), baNa()], [])
  const far = useMemo(() => backdrop(), [])
  const shapes = useMemo(ground, [])
  const sand = useMemo(softGround, [])
  const w = useMemo(walls, [])
  return (
    <group>
      <CityGround shapes={shapes} pave={PAVE} grass={GRASS} floor={[-160, -230, 160, 150]} />
      <Shapes shapes={sand} material={solidMaterial} castShadow={false} />
      <Water x0={RIVER.x0 - 1} z0={-158} x1={RIVER.x1 + 1} z1={150} y={-0.06} color="#5f9fb8" />
      <Water x0={SEA_X - 1} z0={-158} x1={300} z1={180} y={0.03} color="#3fa9bf" flow={0.05} axis="x" />
      <Surf x={SEA_X - 3} z0={-120} z1={90} />
      <CityBody parts={parts} walls={w} />
      <Shapes shapes={far.s} castShadow={false} receiveShadow={false} />
      <CityCore city="danang" doors={DN_DOORS} spots={DN_SPOTS} sights={SIGHTS.danang} />
      {/* 1.53 bus line R16 on the avenue */}
      <BusStops scene="danang" />
      <ActiveArea when={when.ave}>
        <Traffic lanes={AVE_LANES} perLane={3} kinds={KINDS} />
      </ActiveArea>
      <ActiveArea when={when.beachRoad}>
        <Traffic lanes={BEACH_LANES} perLane={4} kinds={KINDS} />
      </ActiveArea>
      <Crowds crowds={CROWDS} />
      <DragonFire />
      <Cabins />
      <Gulls x={78} z={-4} />
    </group>
  )
})
export default DaNang
