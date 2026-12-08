import { FLAT, FURNITURE, furnitureById, type FlatItem } from '../../data/furniture'
import { usePlayer } from '../../store/playerStore'
import { useUI } from '../../store/uiStore'
import { useWorld } from '../../store/worldStore'
import { registerActions } from './actions'
import { playSfx } from './audio'
import { getFlag, registerTests, setFlag } from './conditions'
import { pay } from './effects'
import { say } from './say'

/**
 * 1.53 decorating the own flat: flag `flat.items` = JSON list of FlatItem (data/furniture.ts). Buying puts a piece on the
 * first free spot (or in storage when nothing fits); the floor plan in ui/FlatDecorPanel.tsx moves / turns / stores them.
 * `fits()` keeps pieces inside the room, off the fixed furniture, the walkways and each other (carpets may lie under).
 */

export function flatItems(): FlatItem[] {
  const v = getFlag('flat.items')
  if (typeof v !== 'string') return []
  try {
    const list = JSON.parse(v) as FlatItem[]
    return Array.isArray(list) ? list.filter((i) => furnitureById(i.id)) : []
  } catch {
    return []
  }
}
export function saveFlatItems(list: FlatItem[]) {
  setFlag('flat.items', JSON.stringify(list.map((i) => ({ id: i.id, x: Math.round(i.x * 100) / 100, z: Math.round(i.z * 100) / 100, r: i.r & 3, p: i.p }))))
}

/** Half extents on the floor of a piece turned r × 90°. */
export function halfOf(i: Pick<FlatItem, 'id' | 'r'>): [number, number] {
  const f = furnitureById(i.id)!
  return i.r % 2 ? [f.d / 2, f.w / 2] : [f.w / 2, f.d / 2]
}

const overlap = (ax: number, az: number, ahx: number, ahz: number, b: [number, number, number, number], gap = 0.05) =>
  Math.abs(ax - b[0]) < ahx + b[2] + gap && Math.abs(az - b[1]) < ahz + b[3] + gap

/** May this piece stand here (ignoring the item at index `self`)? */
export function fits(item: FlatItem, list: FlatItem[], self = -1): boolean {
  const [hx, hz] = halfOf(item)
  if (item.x - hx < FLAT.x0 || item.x + hx > FLAT.x1 || item.z - hz < FLAT.z0 || item.z + hz > FLAT.z1) return false
  const flat = !!furnitureById(item.id)?.flat
  if (!flat) {
    for (const b of FLAT.fixed) if (overlap(item.x, item.z, hx, hz, b)) return false
    for (const b of FLAT.keepFree) if (overlap(item.x, item.z, hx, hz, b, 0)) return false
  }
  for (let k = 0; k < list.length; k++) {
    const o = list[k]
    if (k === self || !o.p) continue
    // carpets lie under furniture; two carpets must not overlap
    const oFlat = !!furnitureById(o.id)?.flat
    if (flat !== oFlat) continue
    const [ox, oz] = halfOf(o)
    if (overlap(item.x, item.z, hx, hz, [o.x, o.z, ox, oz])) return false
  }
  return true
}

/** The first free spot for a piece (a 0.25 m grid, both turns), or null. */
export function findSpot(id: string, list: FlatItem[]): FlatItem | null {
  for (const r of [0, 1]) {
    for (let z = FLAT.z0 + 0.3; z <= FLAT.z1 - 0.3; z += 0.25) {
      for (let x = FLAT.x0 + 0.3; x <= FLAT.x1 - 0.3; x += 0.25) {
        const it: FlatItem = { id, x, z, r, p: 1 }
        if (fits(it, list)) return it
      }
    }
  }
  return null
}

export function buyFurniture(id: string) {
  const f = furnitureById(id)
  if (!f) return false
  if (usePlayer.getState().currency !== 'EUR') {
    say({ vi: 'ELCH Möbel chỉ giao hàng trong nước Đức.', en: 'ELCH only delivers within Germany.' }, 'info')
    return false
  }
  if (!pay(f.price)) return false
  const list = flatItems()
  const spot = findSpot(id, list)
  list.push(spot ?? { id, x: 0, z: 0, r: 0, p: 0 })
  saveFlatItems(list)
  playSfx('coin')
  say(
    spot ? { vi: 'ELCH Möbel giao {name} tới tận nhà và lắp sẵn. Kéo trên bản vẽ để đổi chỗ.', en: '{name} delivered and set up.' } : { vi: '{name} đã giao — phòng chật quá, tạm cất trong kho.', en: '{name} delivered — no room, it went into storage.' },
    'good',
    { name: f.name },
  )
  return true
}

registerActions({
  'flat.decor': () => {
    if (!getFlag('de.ownFlat') || useWorld.getState().scene !== 'wg') return false
    useUI.getState().openPanel({ type: 'flatDecor' })
    return true
  },
})

registerTests({
  'flat.furnished': () => flatItems().some((i) => i.p),
})

/** Dev / tests. */
export const flatDebug = { FURNITURE, flatItems, saveFlatItems, fits, findSpot }
