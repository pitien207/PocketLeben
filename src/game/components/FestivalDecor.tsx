import { memo, useMemo } from 'react'
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier'
import { FEST_BOOTHS, FESTIVALS, type FestId } from '../../data/festivals'
import { useTime } from '../../store/timeStore'
import { useWorld } from '../../store/worldStore'
import { SCENES } from '../scenes/registry'
import { glowMaterial } from '../scenes/shared/materials'
import { Shapes, type ShapeItem } from '../scenes/shared/Shapes'
import { SignBoard } from '../scenes/shared/SignBoard'
import type { SignOptions } from '../scenes/shared/textures'
import { PROP_GROUPS } from '../systems/collisionGroups'
import { festivalToday } from '../systems/festivals'
import { ActionSpot, type SpotAction } from './ActionSpot'

/**
 * 1.53 the festival booth (data/festivals.ts FEST_BOOTHS): a market stall in the festival's colours with a sign, two
 * side pieces (peach trees for Tết, star lanterns for Trung thu, blue-white flags for the Wiesn, a Christmas tree and
 * fairy lights for the Weihnachtsmarkt), ONE solid mesh + ONE glow mesh, colliders, and a spot (shop + activity).
 * Local space: the counter faces +z; the group turns by the booth's yaw. Footprint ≈ 5.6 × 2.2 m.
 */

const ACTIONS: SpotAction[] = [
  { id: 'shop', labelKey: 'action.shop', icon: 'shop', action: 'fest.shop', primary: true },
  { id: 'do', labelKey: 'action.festDo', icon: 'start', action: 'fest.do' },
]

const LOOK: Record<FestId, { counter: string; roof: string; roof2: string; post: string; sign: SignOptions }> = {
  tet: { counter: '#c8322b', roof: '#f4c04e', roof2: '#d4473b', post: '#8f1f1f', sign: { title: 'CHỢ TẾT', subtitle: 'Bánh chưng · Mứt · Cho chữ', background: '#c8322b', border: '#f4c04e', color: '#ffe08a', accent: '#f4c04e', aspect: 3 } },
  trungThu: { counter: '#5a3fa0', roof: '#f4c04e', roof2: '#e86a3a', post: '#3a2a6a', sign: { title: 'TRUNG THU', subtitle: 'Bánh nướng · Bánh dẻo · Đèn ông sao', background: '#3a2a6a', border: '#f4c04e', color: '#ffe08a', accent: '#f4c04e', aspect: 3 } },
  oktoberfest: { counter: '#8a5a32', roof: '#ffffff', roof2: '#3f7fd0', post: '#5b3a1f', sign: { title: 'WIESN', subtitle: 'O’zapft is! · Brezn · Maß', background: '#ffffff', border: '#3f7fd0', color: '#1f4f8f', accent: '#3f7fd0', aspect: 3 } },
  advent: { counter: '#7a4a24', roof: '#f6f6f2', roof2: '#e9eef5', post: '#5b3a1f', sign: { title: 'WEIHNACHTSMARKT', subtitle: 'Glühwein · Lebkuchen · Mandeln', background: '#2f5a3a', border: '#c8322b', color: '#ffe8a8', accent: '#c8322b', aspect: 3 } },
}

function boothShapes(f: FestId): { s: ShapeItem[]; glow: ShapeItem[] } {
  const L = LOOK[f]
  const s: ShapeItem[] = []
  const glow: ShapeItem[] = []
  // counter, back wall, posts, a slanted roof in two-colour stripes
  s.push({ box: [2.8, 1.0, 0.9], at: [0, 0.5, 0.2], color: L.counter })
  s.push({ box: [2.9, 0.06, 1.0], at: [0, 1.03, 0.2], color: '#e9d8b4' })
  s.push({ box: [2.8, 2.2, 0.1], at: [0, 1.1, -0.6], color: L.post })
  for (const x of [-1.4, 1.4]) for (const z of [-0.55, 0.6]) s.push({ box: [0.1, 2.4, 0.1], at: [x, 1.2, z], color: L.post })
  for (let i = 0; i < 6; i++) s.push({ box: [0.54, 0.08, 1.7], at: [-1.35 + i * 0.54, 2.42, 0.05], rot: [0.18, 0, 0], color: i % 2 ? L.roof2 : L.roof })
  // goods on the counter
  for (let i = 0; i < 5; i++) s.push({ box: [0.34, 0.16, 0.28], at: [-1.1 + i * 0.55, 1.14, 0.25], color: ['#f2e2b8', '#c9824a', '#f4c04e', '#e8a06a', '#ffffff'][i] })
  if (f === 'tet') {
    // two peach trees in pots + red lanterns under the roof
    for (const x of [-2.25, 2.25]) {
      s.push({ cyl: [0.32, 0.26, 0.45, 12], at: [x, 0.23, 0.2], color: '#a34a2a' })
      s.push({ cyl: [0.05, 0.08, 1.2, 6], at: [x, 1.05, 0.2], color: '#5b3a1f' })
      for (let k = 0; k < 7; k++) s.push({ sphere: [0.26, 8, 6], at: [x + Math.sin(k * 2.4) * 0.35, 1.55 + (k % 3) * 0.2, 0.2 + Math.cos(k * 2.4) * 0.3], color: k % 2 ? '#ff9fb2' : '#ffc2cf' })
    }
    for (const x of [-1.0, 0, 1.0]) glow.push({ sphere: [0.17, 10, 8], at: [x, 1.95, 0.75], scale: [1, 1.2, 1], color: '#e8402f' })
  } else if (f === 'trungThu') {
    for (const x of [-2.2, 2.2]) {
      s.push({ cyl: [0.05, 0.05, 2.4, 6], at: [x, 1.2, 0.2], color: '#5b3a1f' })
      s.push({ cyl: [0.22, 0.26, 0.12, 10], at: [x, 0.06, 0.2], color: '#5b3a1f' })
      glow.push({ ico: [0.32, 0], at: [x, 2.45, 0.2], scale: [1, 1, 0.35], color: x < 0 ? '#ffd23f' : '#ff7a4a' })
    }
    for (const x of [-1.0, 0, 1.0]) glow.push({ ico: [0.15, 0], at: [x, 1.95, 0.75], scale: [1, 1, 0.4], color: '#ffd23f' })
  } else if (f === 'oktoberfest') {
    for (const x of [-2.2, 2.2]) {
      s.push({ cyl: [0.05, 0.05, 3.2, 6], at: [x, 1.6, 0.2], color: '#f6f6f2' })
      s.push({ cyl: [0.2, 0.24, 0.12, 10], at: [x, 0.06, 0.2], color: '#8a8f96' })
      for (let k = 0; k < 4; k++) s.push({ box: [0.03, 0.3, 0.3], at: [x, 2.85 - Math.floor(k / 2) * 0.3, 0.05 + (k % 2) * 0.3], color: (k + Math.floor(k / 2)) % 2 ? '#3f7fd0' : '#ffffff' })
    }
    glow.push({ torus: [0.24, 0.07, 6, 14], at: [0, 1.95, 0.72], color: '#c9824a' })
  } else {
    // Christmas tree on one side, a snowy crate on the other, fairy lights along the roof
    s.push({ cyl: [0.08, 0.1, 0.5, 6], at: [2.3, 0.25, 0.2], color: '#5b3a1f' })
    for (const [y, r] of [[0.9, 0.62], [1.45, 0.48], [1.95, 0.32]] as const) s.push({ cyl: [0, r, 0.75, 10], at: [2.3, y, 0.2], color: '#2f6a3f' })
    glow.push({ ico: [0.12, 0], at: [2.3, 2.42, 0.2], color: '#ffd23f' })
    for (let k = 0; k < 8; k++) glow.push({ sphere: [0.05, 6, 4], at: [2.3 + Math.sin(k * 2.1) * (0.25 + (k % 3) * 0.12), 0.9 + (k % 4) * 0.32, 0.2 + Math.cos(k * 2.1) * (0.25 + (k % 3) * 0.12)], color: k % 2 ? '#ff5a4a' : '#ffe08a' })
    s.push({ box: [0.7, 0.55, 0.6], at: [-2.25, 0.28, 0.2], color: '#8a5a32' })
    s.push({ box: [0.72, 0.08, 0.62], at: [-2.25, 0.59, 0.2], color: '#ffffff' })
    for (let k = 0; k < 12; k++) glow.push({ sphere: [0.045, 6, 4], at: [-1.4 + k * 0.255, 2.16 - Math.sin((k / 11) * Math.PI) * 0.08, 0.9], color: k % 3 === 0 ? '#ff8a6a' : '#fff2b3' })
  }
  return { s, glow }
}

const Booth = memo(function Booth({ fest, x, z, yaw }: { fest: FestId; x: number; z: number; yaw: number }) {
  const { s, glow } = useMemo(() => boothShapes(fest), [fest])
  // the spot in front of the counter, in world axes
  const fx = x + Math.sin(yaw) * 1.45
  const fz = z + Math.cos(yaw) * 1.45
  const across = Math.abs(Math.cos(yaw)) > 0.5
  return (
    <>
      <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
        <Shapes shapes={s} />
        <Shapes shapes={glow} material={glowMaterial} castShadow={false} />
        <SignBoard options={LOOK[fest].sign} width={2.6} position={[0, 2.95, 0.72]} />
      </group>
      <RigidBody type="fixed" colliders={false} position={[x, 0, z]} rotation={[0, yaw, 0]}>
        <CuboidCollider args={[1.5, 1.2, 0.65]} position={[0, 1.2, 0]} collisionGroups={PROP_GROUPS} />
        <CylinderCollider args={[1.0, 0.4]} position={[-2.25, 1.0, 0.2]} collisionGroups={PROP_GROUPS} />
        <CylinderCollider args={[1.0, 0.4]} position={[2.25, 1.0, 0.2]} collisionGroups={PROP_GROUPS} />
      </RigidBody>
      <ActionSpot id="fest-booth" name={FESTIVALS[fest].name} zone={{ x: fx, z: fz, halfX: across ? 1.5 : 0.7, halfZ: across ? 0.7 : 1.5 }} actions={ACTIONS} />
    </>
  )
})

/** Mounted in Game: shows the booth of today's festival in the current street, if any. */
export function FestivalDecor() {
  const scene = useWorld((s) => s.scene)
  const day = useTime((s) => s.day)
  const booth = FEST_BOOTHS[scene]
  const country = SCENES[scene]?.country
  if (!booth || !country) return null
  const fest = festivalToday(country, day)
  if (!fest || (fest === 'oktoberfest' && scene !== 'germany')) return null
  return <Booth key={`${scene}-${fest}`} fest={fest} x={booth.x} z={booth.z} yaw={booth.yaw} />
}
