import { memo, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier'
import { CanvasTexture, MeshLambertMaterial, RepeatWrapping, SRGBColorSpace, type Group, type Mesh } from 'three'
import type { Vec3 } from '../../../data/config'
import type { CitySight } from '../../../data/citySights'
import { NPCS, type NpcDef } from '../../../data/npcs'
import { SHOP_ROOMS, type ShopRoomId } from '../../../data/shopRooms'
import { useFlags } from '../../../store/flagsStore'
import { useTime } from '../../../store/timeStore'
import { ActionSpot, type SpotAction } from '../../components/ActionSpot'
import { ActiveArea } from '../../components/ActiveArea'
import { InteractMarker } from '../../components/Interactable'
import { NPC, type NpcPath } from '../../components/npc/NPC'
import { runAction } from '../../systems/actions'
import { BUILDING_GROUPS, PROP_GROUPS } from '../../systems/collisionGroups'
import { CONFIG } from '../../../data/config'
import type { PointXZ } from '../../systems/playerState'
import { FountainWater } from '../shared/FountainWater'
import { LabelSheet } from '../shared/LabelSheet'
import { glowMaterial, groundMaterial, lambert, withGroundDetail } from '../shared/materials'
import { modelShapes } from '../shared/models'
import { motorbikeShapes, place, RIDES } from '../shared/props'
import { Shapes, type ShapeItem } from '../shared/Shapes'
import { makeTileTexture } from '../shared/textures'
import { fitTree, TreeClearance, useBlockerVersion } from '../shared/treeFit'
import { guest } from '../ShopRoom/people'
import { LampPools } from '../VietnamStreet/LampPools'
import type { District, Solid } from './kit'
import type { Door } from './rows'

/** 1.50 What every new Vietnamese city has: the merged districts, ground, doors, the story people, sights, crowds. */

// --- Districts ----------------------------------------------------------------------------------------------------------
export const CityBody = memo(function CityBody({ parts, walls, shadows = true }: { parts: District[]; walls: Solid[]; shadows?: boolean }) {
  const fit = useBlockerVersion()
  const fitted = useMemo(() => parts.flatMap((p) => p.fitted.map((f) => fitTree(f.t, f.at, f.rot, f.scale))), [parts, fit])
  const glow = useMemo(() => parts.flatMap((p) => p.glow), [parts])
  const labels = useMemo(() => parts.flatMap((p) => p.labels), [parts])
  const lamps = useMemo(() => parts.flatMap((p) => p.lamps), [parts])
  const fountains = useMemo(() => parts.flatMap((p) => p.fountains), [parts])
  const solids = useMemo(() => parts.flatMap((p) => p.solid), [parts])
  const trunks = useMemo(() => parts.flatMap((p) => p.trunks), [parts])
  return (
    <>
      {parts.map((p, i) => (p.s.length ? <Shapes key={i} shapes={p.s} castShadow={shadows} /> : null))}
      {fitted.length > 0 && <Shapes shapes={fitted} />}
      {glow.length > 0 && <Shapes shapes={glow} material={glowMaterial} castShadow={false} receiveShadow={false} />}
      <LabelSheet labels={labels} ppm={110} />
      {fountains.length > 0 && <FountainWater fountains={fountains} />}
      <LampPools spots={lamps} />
      <RigidBody type="fixed" colliders={false}>
        {solids.map(([x, z, hx, hz], i) => (
          <CuboidCollider key={`b${i}`} args={[hx, 4, hz]} position={[x, 4, z]} collisionGroups={Math.min(hx, hz) > 2.4 ? BUILDING_GROUPS : PROP_GROUPS} />
        ))}
        {trunks.map(([x, z], i) => (
          <CylinderCollider key={`t${i}`} args={[0.8, 0.22]} position={[x, 0.8, z]} collisionGroups={PROP_GROUPS} />
        ))}
        {walls.map(([x, z, hx, hz], i) => (
          <CuboidCollider key={`w${i}`} args={[hx, 4, hz]} position={[x, 4, z]} collisionGroups={PROP_GROUPS} />
        ))}
      </RigidBody>
      <TreeClearance />
    </>
  )
})

const TILE: [string, string] = ['#e2d5c0', '#c9b99f']
/** Grass far around, paving (tile texture) on rectangles, flat shapes (roads, lawns), the physical floor. */
export function CityGround({ shapes, pave, floor, grass, tile = TILE }: { shapes: ShapeItem[]; pave: [number, number, number, number][]; floor: [number, number, number, number]; grass: [number, number, number, number][]; tile?: [string, string] }) {
  const planes = useMemo(
    () =>
      pave.map(([x0, z0, x1, z1]) => {
        const map = makeTileTexture(tile[0], tile[1], (x1 - x0) / 2, (z1 - z0) / 2)
        return { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] as Vec3, w: x1 - x0, d: z1 - z0, material: withGroundDetail(new MeshLambertMaterial({ map }), 'concrete', 3.1, 0.45) }
      }),
    [pave, tile],
  )
  useEffect(
    () => () =>
      planes.forEach((p) => {
        p.material.map?.dispose()
        p.material.dispose()
      }),
    [planes],
  )
  const [fx0, fz0, fx1, fz1] = floor
  return (
    <>
      {grass.map(([x0, z0, x1, z1], i) => (
        <mesh key={`g${i}`} rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, -0.03, (z0 + z1) / 2]} material={lambert('#a9cf8e')} receiveShadow>
          <planeGeometry args={[x1 - x0, z1 - z0]} />
        </mesh>
      ))}
      {planes.map((p, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={p.at} material={p.material} receiveShadow>
          <planeGeometry args={[p.w, p.d]} />
        </mesh>
      ))}
      <Shapes shapes={shapes} material={groundMaterial} castShadow={false} />
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[(fx1 - fx0) / 2, 0.5, (fz1 - fz0) / 2]} position={[(fx0 + fx1) / 2, -0.5, (fz0 + fz1) / 2]} />
      </RigidBody>
    </>
  )
}

// --- Water ---------------------------------------------------------------------------------------------------------------
function waveTexture(strokes: number, long: number) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  for (let i = 0; i < strokes; i++) {
    const x = (i * 97) % 256
    const y = (i * 53) % 256
    g.strokeStyle = `rgba(255,255,255,${0.12 + ((i * 13) % 10) / 34})`
    g.lineWidth = 1.5 + (i % 3)
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + 2, y + long / 2, x - 1, y + long + (i % 5) * 4)
    g.stroke()
  }
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping
  t.colorSpace = SRGBColorSpace
  return t
}
/** A lake / river / sea surface: a coloured plane and a drifting layer of streaks (texture offset only). */
export function Water({ x0, z0, x1, z1, y = 0.01, color = '#5fa3b8', flow = 0.03, axis = 'z' }: { x0: number; z0: number; x1: number; z1: number; y?: number; color?: string; flow?: number; axis?: 'x' | 'z' }) {
  const w = x1 - x0
  const d = z1 - z0
  const { base, streak } = useMemo(() => {
    const map = waveTexture(70, 16)
    map.repeat.set(axis === 'z' ? w / 14 : d / 14, axis === 'z' ? d / 14 : w / 14)
    return { base: new MeshLambertMaterial({ color }), streak: new MeshLambertMaterial({ map, transparent: true, opacity: 0.6, depthWrite: false }) }
  }, [w, d, color, axis])
  useEffect(
    () => () => {
      base.dispose()
      streak.map?.dispose()
      streak.dispose()
    },
    [base, streak],
  )
  useFrame((_, dt) => {
    if (streak.map) streak.map.offset.y -= Math.min(dt, 0.1) * flow
  })
  const at: Vec3 = [(x0 + x1) / 2, y, (z0 + z1) / 2]
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={at} material={base}>
        <planeGeometry args={[w, d]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, axis === 'z' ? 0 : -Math.PI / 2]} position={[at[0], y + 0.02, at[2]]} material={streak} renderOrder={1}>
        <planeGeometry args={axis === 'z' ? [w, d] : [d, w]} />
      </mesh>
    </>
  )
}

/** Foam lines rolling up the beach (along z, the sea lies at larger x). */
export function Surf({ x, z0, z1 }: { x: number; z0: number; z1: number }) {
  const refs = useRef<(Mesh | null)[]>([])
  const mats = useMemo(() => {
    return [0, 1, 2].map(() => {
      const c = document.createElement('canvas')
      c.width = 64
      c.height = 256
      const g = c.getContext('2d')!
      for (let y = 0; y < 256; y += 2) {
        const e = 20 + Math.sin(y / 11) * 6 + Math.sin(y / 5 + 2) * 4
        const gr = g.createLinearGradient(e - 14, 0, 64, 0)
        gr.addColorStop(0, 'rgba(255,255,255,0)')
        gr.addColorStop(0.16, 'rgba(255,255,255,0.95)')
        gr.addColorStop(0.5, 'rgba(255,255,255,0.35)')
        gr.addColorStop(1, 'rgba(255,255,255,0)')
        g.fillStyle = gr
        g.fillRect(0, y, 64, 2)
      }
      const t = new CanvasTexture(c)
      t.wrapT = RepeatWrapping
      t.repeat.set(1, (z1 - z0) / 12)
      t.colorSpace = SRGBColorSpace
      return new MeshLambertMaterial({ map: t, transparent: true, depthWrite: false })
    })
  }, [z0, z1])
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const t = (clock.elapsedTime * 0.11 + i / 3) % 1
      // in from the sea, up the sand, fading back
      m.position.x = x + 11 * (1 - t) - 2.2 * Math.sin(t * Math.PI)
      mats[i].opacity = Math.sin(t * Math.PI) * 0.9
    })
  })
  return (
    <>
      {mats.map((m, i) => (
        <mesh key={i} ref={(r) => void (refs.current[i] = r)} rotation-x={-Math.PI / 2} position={[x, 0.05 + i * 0.004, (z0 + z1) / 2]} material={m} renderOrder={2}>
          <planeGeometry args={[4, z1 - z0]} />
        </mesh>
      ))}
    </>
  )
}

/** Seagulls circling over the water. */
export function Gulls({ x, z, n = 5 }: { x: number; z: number; n?: number }) {
  const refs = useRef<(Group | null)[]>([])
  const gull = useMemo<ShapeItem[]>(() => modelShapes('sGull', { scale: 1.1 }) ?? [], [])
  useFrame(({ clock }) => {
    refs.current.forEach((g, i) => {
      if (!g) return
      const t = clock.elapsedTime * (0.22 + i * 0.02) + i * 1.9
      const r = 12 + i * 4
      g.position.set(x + Math.cos(t) * r, 9 + i * 1.3 + Math.sin(t * 2.3) * 0.8, z + Math.sin(t) * r * 1.4)
      g.rotation.set(0, -t, Math.sin(t * 3) * 0.2)
    })
  })
  if (!gull.length) return null
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)}>
          <Shapes shapes={gull} castShadow={false} />
        </group>
      ))}
    </>
  )
}

// --- People --------------------------------------------------------------------------------------------------------------
export interface Walker {
  def: NpcDef
  at: [number, number]
  path?: NpcPath
  yaw?: number
  seatY?: number
  sip?: boolean
}
let seq = 0
const person = (city: string): NpcDef => {
  const i = seq++
  const g = guest(city, i, i * 5 + 1)
  return { ...g, name: { vi: ['Người đi đường', 'Du khách', 'Sinh viên', 'Dân địa phương'][i % 4], en: 'Passer-by' } }
}
export const walk = (city: string, ...pts: [number, number][]): Walker => ({ def: person(city), at: pts[0], path: { points: pts.map(([x, z]) => ({ x, z })), pauseSec: [0.5, 4], loop: pts.length > 2 } })
export const sit = (city: string, x: number, z: number, yaw: number, seatY = 0.45, sip = false): Walker => ({ def: person(city), at: [x, z], yaw, seatY, sip })
export interface CrowdDef {
  when: (x: number, z: number) => boolean
  people: Walker[]
}
export const Crowds = memo(function Crowds({ crowds }: { crowds: CrowdDef[] }) {
  return (
    <>
      {crowds.map((c, i) => (
        <ActiveArea key={i} when={c.when}>
          {c.people.map((p) => (
            <NPC key={p.def.id} def={p.def} at={{ x: p.at[0], z: p.at[1] }} yaw={p.yaw ?? 0} path={p.path} seatY={p.seatY} activity={p.sip ? 'sip' : null} />
          ))}
        </ActiveArea>
      ))}
    </>
  )
})

// --- Trains on a viaduct (U1 over the Oberbaumbrücke, U3 at the Landungsbrücken) -------------------------------------------
export function Viaduct({ x0, x1, z, y = 6, color, model = 'klSubwayA' }: { x0: number; x1: number; z: number; y?: number; color: string; model?: string }) {
  const refs = useRef<(Group | null)[]>([])
  const car = useMemo<ShapeItem[]>(() => {
    const m = modelShapes(model, { height: 2.9, paint: (_m, c) => { return parseInt(c.slice(1, 3), 16) > parseInt(c.slice(3, 5), 16) + 60 ? color : c } })
    return m ? [{ group: m, rot: [0, Math.PI / 2, 0], scale: [1, 1, 1.15] }] : [{ box: [5.4, 2.6, 2.2], at: [0, 1.3, 0], color }]
  }, [color, model])
  const deck = useMemo<ShapeItem[]>(() => {
    const s: ShapeItem[] = []
    const cx = (x0 + x1) / 2
    s.push({ box: [x1 - x0, 0.5, 4.4], at: [cx, y - 0.35, z], color: '#5f6b66' })
    for (const q of [-2.2, 2.2]) {
      s.push({ box: [x1 - x0, 0.7, 0.14], at: [cx, y + 0.25, z + q], color: '#4f7f6a' })
      for (let x = x0 + 1; x < x1; x += 2) s.push({ box: [0.08, 0.7, 0.2], at: [x, y + 0.25, z + q], color: '#3f6f5a' })
    }
    for (const q of [-0.7, 0.7]) s.push({ box: [x1 - x0, 0.1, 0.1], at: [cx, y - 0.02, z + q], color: '#b8bcc4' })
    for (let x = x0 + 4; x < x1; x += 8) {
      for (const q of [-1.6, 1.6]) {
        s.push({ cyl: [0.22, 0.3, y - 0.6, 8], at: [x, (y - 0.6) / 2, z + q], color: '#4f7f6a' })
        s.push({ box: [0.5, 0.3, 0.5], at: [x, 0.15, z + q], color: '#b9b3a6' })
      }
      s.push({ box: [0.4, 0.4, 4.2], at: [x, y - 0.75, z], color: '#4f7f6a' })
      for (const k of [-1, 1]) s.push({ box: [2.4, 0.18, 0.18], at: [x + k * 1.1, y - 1.2, z - 1.6], rot: [0, 0, -k * 0.6], color: '#4f7f6a' })
    }
    return s
  }, [x0, x1, y, z])
  const piers = useMemo(() => {
    const out: number[] = []
    for (let x = x0 + 4; x < x1; x += 8) out.push(x)
    return out
  }, [x0, x1])
  const len = 5.6
  useFrame(({ clock }) => {
    const span = x1 - x0 + 60
    const t = (clock.elapsedTime * 9) % (span * 2)
    const dir = t < span ? 1 : -1
    const head = dir > 0 ? x0 - 30 + t : x1 + 30 - (t - span)
    refs.current.forEach((g, i) => {
      if (!g) return
      const x = head - dir * i * len
      g.visible = x > x0 - 1 && x < x1 + 1
      g.position.set(x, y + 0.02, z)
    })
  })
  return (
    <>
      <Shapes shapes={deck} />
      {[0, 1, 2].map((i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)}>
          <Shapes shapes={car} />
        </group>
      ))}
      <RigidBody type="fixed" colliders={false}>
        {piers.flatMap((x) => [-1.6, 1.6].map((q) => <CylinderCollider key={`${x}${q}`} args={[1.5, 0.3]} position={[x, 1.5, z + q]} collisionGroups={PROP_GROUPS} />))}
      </RigidBody>
    </>
  )
}

/** A ship gliding up and down the river (along x). */
export function GlidingShip({ model, scale, z, x0, x1, speed, y = -0.6, rot = 0 }: { model: string; scale: number; z: number; x0: number; x1: number; speed: number; y?: number; rot?: number }) {
  const g = useRef<Group>(null)
  const shapes = useMemo<ShapeItem[]>(() => modelShapes(model, { scale }) ?? [], [model, scale])
  useFrame(({ clock }) => {
    if (!g.current) return
    const span = x1 - x0
    const t = (clock.elapsedTime * speed + span * 0.6) % (span * 2)
    const dir = t < span ? 1 : -1
    g.current.position.set(dir > 0 ? x0 + t : x1 - (t - span), y + Math.sin(clock.elapsedTime * 0.8) * 0.06, z)
    g.current.rotation.y = (dir > 0 ? Math.PI / 2 : -Math.PI / 2) + rot
  })
  if (!shapes.length) return null
  return (
    <group ref={g}>
      <Shapes shapes={shapes} castShadow={false} />
    </group>
  )
}

// --- Doors ---------------------------------------------------------------------------------------------------------------
const LABEL = { eat: 'action.enterEatery', shop: 'action.enterShop', office: 'action.enterRoom' } as const
const zoneOf = (d: Door) => {
  const turned = Math.abs(Math.sin(d.yaw)) > 0.5
  return { x: d.x, z: d.z, halfX: turned ? d.halfD : d.halfW, halfZ: turned ? d.halfW : d.halfD }
}
const A = (id: string, labelKey: SpotAction['labelKey'], icon: SpotAction['icon'], action: string, arg?: string): SpotAction[] => [{ id, labelKey, icon, action, arg, primary: true }]
const HOME_ACTIONS = A('enter', 'action.goInside', 'door', 'home.enter')
const CENTER_ACTIONS = A('enter', 'action.enterClass', 'book', 'school.enter')
const MAI_ACTIONS = A('enter', 'action.enterOffice', 'door', 'mai.enter')
const HOTEL_ACTIONS = A('sleep', 'action.hotelNight', 'sleep', 'city.hotel')
const VEH_ACTIONS = A('shop', 'action.vehicleShop', 'wheel', 'veh.shop')
const GAS_ACTIONS = A('gas', 'action.refuel', 'shop', 'place.gas')
const SHUTTLE_ACTIONS = A('airport', 'action.toAirport', 'ticket', 'xeOm.domestic')

const ShopSpot = memo(function ShopSpot({ id, door }: { id: ShopRoomId; door: Door }) {
  const r = SHOP_ROOMS[id]
  const actions = useMemo(() => A('enter', LABEL[r.enter], 'door', 'shop.enter', id), [id, r.enter])
  const zone = useMemo(() => zoneOf(door), [door])
  return <ActionSpot id={`shopdoor-${id}`} name={r.name} zone={zone} actions={actions} priority={2} />
})

function HomeSpot({ door, isHome }: { door: Door; isHome: boolean }) {
  const late = useTime((s) => s.minutes >= 21 * 60 || s.minutes < CONFIG.time.wakeHour * 60)
  const zone = useMemo(() => zoneOf(door), [door])
  if (!isHome) return null
  return (
    <>
      <ActionSpot id="home" nameKey="interact.home" zone={zone} actions={HOME_ACTIONS} />
      <InteractMarker id="home" position={[door.x, 2.6, door.z]} visible={late} />
    </>
  )
}

/** Every door of the city + the story people who stand in the street (xe ôm, tea shop). */
export const CityCore = memo(function CityCore({
  city,
  doors,
  spots,
  sights,
}: {
  city: 'danang' | 'saigon'
  doors: Record<string, Door>
  spots: { xeOm: PointXZ; tea: PointXZ; airport: PointXZ; gas: PointXZ }
  sights: CitySight[]
}) {
  const isHome = useFlags((s) => s.flags['city.home'] === city)
  const shops = useMemo(() => Object.keys(doors).filter((id): id is ShopRoomId => id in SHOP_ROOMS), [doors])
  const zones = useMemo(() => ({ center: zoneOf(doors.center), mai: zoneOf(doors.mai), hotel: zoneOf(doors.hotel), showroom: zoneOf(doors.showroom) }), [doors])
  const bike = useMemo<ShapeItem[]>(() => [place(motorbikeShapes('#8fbf6a'), [spots.xeOm.x, 0, spots.xeOm.z], Math.PI / 2)], [spots])
  const shift = useMemo(() => [{ id: 'shift', labelKey: 'action.startShift' as const, icon: 'start' as const, onPress: () => runAction('job.tea') }], [])
  return (
    <>
      <HomeSpot door={doors.home} isHome={isHome} />
      <ActionSpot id="center-door" nameKey="interact.germanCenter" zone={zones.center} actions={CENTER_ACTIONS} priority={2} marker={{ at: [doors.center.x, 4.4, doors.center.z], when: { noFlag: 'course.0' } }} />
      <ActionSpot id="mai-door" nameKey="interact.maiOffice" zone={zones.mai} actions={MAI_ACTIONS} priority={2} />
      <ActionSpot id="city-hotel" name={{ vi: 'Khách sạn du lịch', en: 'Travel hotel' }} zone={zones.hotel} actions={HOTEL_ACTIONS} />
      <ActionSpot id="vn-showroom" name={{ vi: 'Showroom xe', en: 'Vehicle showroom' }} zone={zones.showroom} actions={VEH_ACTIONS} />
      <ActionSpot id="vn-gas" name={{ vi: 'Cây xăng', en: 'Petrol station' }} zone={{ x: spots.gas.x, z: spots.gas.z, halfX: 3, halfZ: 1.6 }} actions={GAS_ACTIONS} />
      <ActionSpot id="airport-shuttle" name={{ vi: 'Xe đưa đón sân bay', en: 'Airport shuttle' }} zone={{ x: spots.airport.x + 5.5, z: spots.airport.z, halfX: 1.4, halfZ: 1.2 }} actions={SHUTTLE_ACTIONS} />
      {shops.map((id) => (
        <ShopSpot key={id} id={id} door={doors[id]} />
      ))}
      <Shapes shapes={bike} />
      <NPC def={NPCS.anhTu} at={{ x: spots.xeOm.x + RIDES.motorbike.riderZ, z: spots.xeOm.z }} yaw={Math.PI / 2} ride="motorbike" zone={{ x: spots.xeOm.x, z: spots.xeOm.z, halfX: 1.4, halfZ: 1.4 }} />
      <NPC def={NPCS.chiVy} at={{ x: spots.tea.x, z: spots.tea.z - 0.25 }} yaw={0} zone={{ x: spots.tea.x, z: spots.tea.z + 1.5, halfX: 1.5, halfZ: 0.9 }} extraActions={shift} />
      {sights.map((s) => (
        <Sight key={s.id} city={city} s={s} />
      ))}
    </>
  )
})

// --- Germany --------------------------------------------------------------------------------------------------------------
const WG_ACTIONS: SpotAction[] = [
  { id: 'enter', labelKey: 'action.enterHome', icon: 'door', action: 'de.viewWg', primary: true, if: { flag: 'de.wg' } },
  { id: 'view', labelKey: 'action.viewWg', icon: 'door', action: 'de.viewWg', primary: true, if: { noFlag: 'de.wg' } },
  { id: 'hostel', labelKey: 'action.hostel', icon: 'sleep', action: 'de.hostel', if: { noFlag: 'de.wg' } },
  { id: 'flat', labelKey: 'action.rentFlat', icon: 'door', action: 'de.rentFlat', if: { all: [{ flag: 'job.fulltime' }, { noFlag: 'de.ownFlat' }] } },
]
const AMT_ACTIONS: SpotAction[] = [...A('enter', 'action.enter', 'door', 'de.enterBuergeramt'), { id: 'ausb', labelKey: 'action.tradeIt', icon: 'laptop', action: 'ausb.go', arg: 'fiae', if: { flag: 'de.anmeldung' } }]
const MARKET_ACTIONS: SpotAction[] = [...A('shop', 'action.shop', 'shop', 'de.openShop', 'supermarkt'), { id: 'enter', labelKey: 'action.enter', icon: 'enter', action: 'shop.enter', arg: 'deMarkt' }, { id: 'pfand', labelKey: 'action.pfandReturn', icon: 'bottle', action: 'de.pfandReturn', if: { test: 'pfand.carrying' } }]
const BAKERY_ACTIONS: SpotAction[] = [...A('shop', 'action.shop', 'shop', 'de.openShop', 'baeckerei'), { id: 'enter', labelKey: 'action.enter', icon: 'enter', action: 'shop.enter', arg: 'deBaeckerei' }, { id: 'minijob', labelKey: 'action.minijob', icon: 'start', action: 'de.minijob', arg: 'baeckerei' }]
const ASIA_ACTIONS = A('shop', 'action.shop', 'shop', 'de.openShop', 'asiaMarkt')
const KIOSK_ACTIONS: SpotAction[] = [...A('shop', 'action.shop', 'shop', 'de.openShop', 'imbiss'), { id: 'enter', labelKey: 'action.enter', icon: 'enter', action: 'shop.enter', arg: 'deDoener' }, { id: 'minijob', labelKey: 'action.minijob', icon: 'start', action: 'de.minijob', arg: 'spaeti' }]
const FLEA_ACTIONS = A('shop', 'action.shop', 'hanger', 'clothes.open', 'flohmarkt')
const DE_HOTEL_ACTIONS: SpotAction[] = [...A('sleep', 'action.hotelNight', 'sleep', 'de.hotel'), { id: 'ausb', labelKey: 'action.tradeKoch', icon: 'start', action: 'ausb.go', arg: 'koch', if: { flag: 'de.anmeldung' } }]
const HBF_ACTIONS: SpotAction[] = [...A('ice', 'action.station', 'ticket', 'de.station'), { id: 'ausb', labelKey: 'action.tradeElektro', icon: 'start', action: 'ausb.go', arg: 'elektro', if: { flag: 'de.anmeldung' } }]
const AUTO_ACTIONS: SpotAction[] = [{ id: 'shop', labelKey: 'action.vehicleShop', icon: 'wheel', action: 'veh.shop', primary: true }, { id: 'gas', labelKey: 'action.refuel', icon: 'shop', action: 'place.gas' }]
const SWING_ACTIONS = A('swing', 'action.swing', 'swing', 'park.swing')
const DUCK_ACTIONS = A('ducks', 'action.feedDucks', 'duck', 'park.ducks')
const EIS_ACTIONS = A('shop', 'action.shop', 'shop', 'park.eis')
const SEE_ACTIONS: SpotAction[] = [...A('shop', 'action.shop', 'shop', 'de.openShop', 'kiosk'), { id: 'enter', labelKey: 'action.enter', icon: 'enter', action: 'shop.enter', arg: 'deSpaeti' }, { id: 'minijob', labelKey: 'action.minijob', icon: 'start', action: 'de.minijob', arg: 'spaeti' }]
const APO_ACTIONS: SpotAction[] = [{ ...({ id: 'enter', labelKey: 'action.enter', icon: 'enter', action: 'shop.enter', arg: 'deApotheke' }), primary: true }]
const TRAM_ACTIONS: SpotAction[] = [
  ...A('tram', 'action.tramCare', 'tram', 'de.tram', 'careHome'),
  { id: 'uni', labelKey: 'action.tramUni', icon: 'tram', action: 'de.tram', arg: 'university', if: { any: [{ flag: 'visa.path', is: 'studium' }, { flag: 'talked.anna' }] } },
  { id: 'ticket', labelKey: 'action.buyTicket', icon: 'ticket', action: 'de.buyTicket', if: { not: { test: 'de.ticketValid' } } },
]
/** The park of the old Stadtpark: pond edge, swing, kiosk, ice-cream cart, Gerda's bench (facing yaw). */
export interface DePark {
  ducks: PointXZ
  swing: PointXZ
  kiosk: PointXZ
  eis: PointXZ
  gerda: PointXZ & { yaw: number }
  beck: PointXZ & { yaw: number }
}
export interface DeSpots {
  tram: PointXZ
  wagner: PointXZ
  herrLi: PointXZ
  kiosk: PointXZ
  flea: PointXZ
  hbf: PointXZ
}

/** 1.51 Every door and story person of a German city (the same ids as on Lindenstraße, so quests and guide keep working). */
export const DeCore = memo(function DeCore({ city, doors, spots, park, sights, walks }: { city: 'berlin' | 'hamburg'; doors: Record<string, Door>; spots: DeSpots; park: DePark; sights: CitySight[]; walks: [PointXZ, PointXZ][] }) {
  const isHome = useFlags((s) => s.flags['de.city'] === city)
  const z = useMemo(() => Object.fromEntries(Object.entries(doors).map(([id, d]) => [id, zoneOf(d)])), [doors])
  const zone = (p: PointXZ, halfX: number, halfZ: number) => ({ x: p.x, z: p.z, halfX, halfZ })
  const zones = useMemo(
    () => ({ tram: zone(spots.tram, 1.8, 1.1), kiosk: zone({ x: spots.kiosk.x, z: spots.kiosk.z }, 1.6, 1.2), flea: zone(spots.flea, 2.2, 1.1), hbf: zone(spots.hbf, 4, 1.2), ducks: zone(park.ducks, 2, 0.8), swing: zone(park.swing, 1.4, 0.9), see: zone({ x: park.kiosk.x, z: park.kiosk.z + 1.7 }, 1.5, 0.8), eis: zone({ x: park.eis.x, z: park.eis.z + 1.4 }, 1.3, 0.8) }),
    [spots, park],
  )
  return (
    <>
      {isHome && <ActionSpot id="de-wg" name={{ vi: 'Nhà số 12 (WG)', en: 'No. 12 (WG)' }} zone={z.wg} actions={WG_ACTIONS} priority={2} marker={{ at: [doors.wg.x, 3.9, doors.wg.z], when: { noFlag: 'de.wg' } }} />}
      <ActionSpot id="de-amt" nameKey="interact.buergeramt" zone={z.amt} actions={AMT_ACTIONS} priority={2} marker={{ at: [doors.amt.x, 4.4, doors.amt.z], when: { all: [{ flag: 'de.wg' }, { noFlag: 'de.anmeldung' }] } }} />
      <ActionSpot id="de-market" nameKey="interact.supermarket" zone={z.market} actions={MARKET_ACTIONS} />
      <ActionSpot id="de-bakery" nameKey="interact.bakery" zone={z.bakery} actions={BAKERY_ACTIONS} />
      <ActionSpot id="de-asia" nameKey="interact.asiaMarkt" zone={z.asia} actions={ASIA_ACTIONS} />
      {z.apotheke && <ActionSpot id="de-apotheke" name={{ vi: 'Apotheke (nhà thuốc)', en: 'Pharmacy', de: 'Apotheke' }} zone={z.apotheke} actions={APO_ACTIONS} />}
      <ActionSpot id="de-hotel" name={{ vi: 'Khách sạn', en: 'Hotel' }} zone={z.hotel} actions={DE_HOTEL_ACTIONS} />
      <ActionSpot id="de-auto" name={{ vi: 'Cửa hàng xe Auto & Rad', en: 'Auto & Rad' }} zone={z.autohaus} actions={AUTO_ACTIONS} />
      <ActionSpot id="de-kiosk" nameKey="interact.doener" zone={zones.kiosk} actions={KIOSK_ACTIONS} />
      <ActionSpot id="de-tram" nameKey="interact.tramStop" zone={zones.tram} actions={TRAM_ACTIONS} marker={{ at: [spots.tram.x, 3.4, spots.tram.z], when: { all: [{ test: 'de.paperworkDone' }, { not: { flag: 'stats.careShifts', atLeast: 1 } }] } }} />
      <ActionSpot id="de-flea" nameKey="interact.flohmarkt" zone={zones.flea} actions={FLEA_ACTIONS} />
      <ActionSpot id="de-hbf" name={{ vi: 'Ga trung tâm (Hbf)', en: 'Central station' }} zone={zones.hbf} actions={HBF_ACTIONS} />
      <ActionSpot id="park-ducks" name={{ vi: 'Hồ vịt', en: 'Duck pond' }} zone={zones.ducks} actions={DUCK_ACTIONS} />
      <ActionSpot id="park-swing" name={{ vi: 'Xích đu', en: 'Swings' }} zone={zones.swing} actions={SWING_ACTIONS} />
      <ActionSpot id="park-kiosk" name={{ vi: 'Kiosk bên hồ', en: 'Lakeside kiosk' }} zone={zones.see} actions={SEE_ACTIONS} />
      <ActionSpot id="park-eis" name={{ vi: 'Xe kem Luca', en: 'Luca’s ice cream' }} zone={zones.eis} actions={EIS_ACTIONS} />
      <NPC def={NPCS.wagner} at={spots.wagner} yaw={0} zone={{ x: spots.wagner.x, z: spots.wagner.z + 0.4, halfX: 1.3, halfZ: 1.0 }} />
      <NPC def={NPCS.herrLi} at={spots.herrLi} yaw={0} />
      <NPC def={NPCS.tom} at={{ x: spots.flea.x, z: spots.flea.z - 2.1 }} yaw={0} seatY={0.33} activity="sip" />
      <NPC def={NPCS.omaGerda} at={park.gerda} yaw={park.gerda.yaw} seatY={0.45} />
      <NPC def={NPCS.frauBeck} at={park.beck} yaw={park.beck.yaw} seatY={0.45} />
      <NPC def={NPCS.kioskWirt} at={{ x: park.kiosk.x - 1.9, z: park.kiosk.z + 0.9 }} yaw={0.3} />
      <NPC def={NPCS.luca} at={{ x: park.eis.x + 1.3, z: park.eis.z + 0.3 }} yaw={0.2} />
      <NPC def={NPCS.sophie} at={walks[0][0]} path={{ points: walks[0], pauseSec: [0.5, 3] }} yieldLines="yieldDe" />
      <NPC def={NPCS.anhKhoa} at={walks[1][0]} path={{ points: walks[1], pauseSec: [1, 4] }} yieldLines="yieldDe" />
      <NPC def={NPCS.herrMueller} at={walks[2][0]} path={{ points: walks[2], pauseSec: [2, 6] }} yieldLines="yieldDe" />
      {sights.map((s) => (
        <Sight key={s.id} city={city} s={s} />
      ))}
    </>
  )
})

const Sight = memo(function Sight({ city, s }: { city: string; s: CitySight }) {
  const actions = useMemo<SpotAction[]>(() => {
    const look: SpotAction = { id: 'look', labelKey: 'action.lookAround', icon: 'sight', action: 'city.sight', arg: s.id, primary: !s.action }
    if (!s.action) return [look]
    return [{ id: 'do', labelKey: s.action.label, icon: s.action.icon, action: s.action.id, arg: s.action.arg, primary: true }, look]
  }, [s])
  return <ActionSpot id={`${city}-${s.id}`} name={s.name} zone={s.zone} actions={actions} />
})
