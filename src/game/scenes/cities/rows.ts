import type { HanoiStyle } from '../VietnamStreet/hanoiHouses'

/**
 * 1.50 Rows of houses of the new cities as plain data (no three.js here: the registry, the map, the guide and Grab read
 * it). A row stands along x or z, every lot is a house with a sign — its `id` is a shop room, 'home', 'center' (German
 * centre), 'mai', 'hotel', 'showroom' or just a name board; the gaps between lots are filled with seeded houses.
 */
export interface Rect {
  x0: number
  x1: number
  z0: number
  z1: number
}
export interface Lot {
  id: string
  /** Centre along the row. */
  at: number
  w: number
  style?: HanoiStyle
  floors?: number
  wall?: string
  /** 1.51 German house style (kenneyHouses ModuleStyle) and whether it has a shop front. */
  mod?: 'altbau' | 'jugendstil' | 'nachkrieg' | 'palais' | 'giebel'
  shop?: boolean
  title: string
  sub?: string
  bg: string
  fg: string
}
export interface Row {
  id: string
  axis: 'x' | 'z'
  a0: number
  a1: number
  /** Facade line (z for axis x, x for axis z) and the way it faces along the other axis. */
  front: number
  face: 1 | -1
  depth: number
  seed: number
  lots?: Lot[]
}

export interface Door {
  x: number
  z: number
  /** The way the door faces (0 = +z). */
  yaw: number
  halfW: number
  halfD: number
}

export function lotDoor(r: Row, l: Lot, out = 0.95): Door {
  const halfW = Math.min(1.6, l.w / 2 - 0.5)
  if (r.axis === 'x') return { x: l.at, z: r.front + r.face * out, yaw: r.face === 1 ? 0 : Math.PI, halfW, halfD: 0.85 }
  return { x: r.front + r.face * out, z: l.at, yaw: r.face === 1 ? Math.PI / 2 : -Math.PI / 2, halfW, halfD: 0.85 }
}

export function doorsOf(rows: Row[]): Record<string, Door> {
  const out: Record<string, Door> = {}
  for (const r of rows) for (const l of r.lots ?? []) out[l.id] = lotDoor(r, l)
  return out
}

/** Where you stand when you come out of a door (a step in front, the camera behind you looking along the facade normal). */
export const doorSpawn = (d: Door, more = 0.7) => ({ x: d.x + Math.sin(d.yaw) * more, z: d.z + Math.cos(d.yaw) * more, yaw: d.yaw })

export function rowRect(r: Row): Rect {
  const back = r.front - r.face * r.depth
  const lo = Math.min(r.front, back)
  const hi = Math.max(r.front, back)
  return r.axis === 'x' ? { x0: r.a0, x1: r.a1, z0: lo, z1: hi } : { x0: lo, x1: hi, z0: r.a0, z1: r.a1 }
}
