// 1.52 Player snapshots on the wire. One snapshot used to be a JSON object of ~190 bytes; clients with the cap 'snap2' now
// send and get small arrays instead:
//
//   client → server  {t:'s', s:[x, z, yaw, speed, extra?]}            (same scene as the last full 'snap')
//   server → client  {t:'p', l:[[id, x, z, yaw, speed, extra?], …]}   people who moved
//                    {t:'o', id, o}                                     somebody changed clothes
//
// x / z are centimetres, yaw and speed hundredths; `extra` holds only the pose fields that are not at rest (sitting,
// riding, sipping, the vehicle …). Who gets what: people within about one map cell (64 m; the game draws others up to
// 60 m) hear about each move at once (10×/s), the rest of the room once a second (their dots on the big map).
// Older clients (cap 'batch' only, or none) keep the old messages — see server/index.mjs.

const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : 0)
const str = (v, max = 24) => (typeof v === 'string' ? v.slice(0, max) : undefined)

/** Every Outfit field a client may send (src/data/npcs.ts): add new ones here too. */
export const OUTFIT_KEYS = ['skin', 'hair', 'hairStyle', 'shirt', 'shorts', 'shoe', 'bag', 'bagType', 'accessory', 'accent', 'top', 'bottom', 'neck', 'neckColor', 'eye', 'expression', 'shoeType', 'pattern', 'patternColor', 'patternBottom', 'patternBottomColor', 'apron', 'socks', 'hairTie', 'eyeShape', 'faceMark']

/** Known, bounded outfit fields only, or null. */
export function cleanOutfit(o) {
  if (!o || typeof o !== 'object') return null
  const out = {}
  for (const k of OUTFIT_KEYS) {
    const v = o[k] === null ? null : str(o[k])
    if (v !== undefined) out[k] = v
  }
  if (typeof o.lashes === 'boolean') out.lashes = o.lashes
  return out
}

function cleanMotion(m, speed) {
  return {
    speed,
    sit: num(m.sit, 0, 1),
    seatY: m.seatY === undefined ? undefined : num(m.seatY, 0, 2),
    ride: str(m.ride, 12) ?? null,
    pedal: num(m.pedal, -1e6, 1e6),
    sip: num(m.sip, 0, 1),
    fan: num(m.fan, 0, 1),
    arms: num(m.arms, 0, 1),
    kick: num(m.kick, 0, 1),
    held: m.held === 'glass' || m.held === 'fan' || m.held === 'paddle' ? m.held : null,
    swing: m.swing === undefined ? undefined : num(m.swing, 0, 1),
  }
}
const VEH = 24

/** A full snapshot ({t:'snap'}): never relay arbitrary client data. The outfit is null when it was left out. */
export function cleanSnap(s, isKnownScene) {
  if (!s || typeof s !== 'object' || !isKnownScene(s.scene)) return null
  const m = s.motion && typeof s.motion === 'object' ? s.motion : {}
  return { scene: s.scene, x: num(s.x, -300, 300), z: num(s.z, -300, 300), yaw: num(s.yaw, -100, 100), motion: cleanMotion(m, num(m.speed, 0, 2)), outfit: cleanOutfit(s.outfit), veh: str(s.veh, VEH) ?? null }
}

/** A short snapshot ({t:'s'}) on top of the last full one, or null when it is malformed. */
export function cleanShort(a, last) {
  if (!Array.isArray(a) || a.length < 4 || a.length > 5 || !last) return null
  const e = a[4] && typeof a[4] === 'object' ? a[4] : {}
  return { scene: last.scene, x: num(a[0], -30000, 30000) / 100, z: num(a[1], -30000, 30000) / 100, yaw: num(a[2], -10000, 10000) / 100, motion: cleanMotion(e, num(a[3], 0, 200) / 100), outfit: last.outfit, veh: str(e.veh, VEH) ?? null }
}

const r2 = (v) => Math.round(v * 100)
/** The wire text of a player's move: `[id,x,z,yaw,speed]`, plus the pose fields that are not at rest. */
export function wireOf(id, s) {
  const m = s.motion
  const e = {}
  let any = false
  const add = (k, v) => {
    e[k] = v
    any = true
  }
  if (m.sit) add('sit', m.sit)
  if (m.seatY) add('seatY', m.seatY)
  if (m.ride) add('ride', m.ride)
  if (m.pedal) add('pedal', Math.round(m.pedal * 10) / 10)
  for (const k of ['sip', 'fan', 'arms', 'kick', 'swing']) if (m[k]) add(k, Math.round(m[k] * 100) / 100)
  if (m.held) add('held', m.held)
  if (s.veh) add('veh', s.veh)
  const head = `[${id},${r2(s.x)},${r2(s.z)},${r2(s.yaw)},${r2(m.speed)}`
  return any ? `${head},${JSON.stringify(e)}]` : `${head}]`
}

const CELL = 64
const FAR_EVERY = 10
/** Skip updates to a connection that already has this much waiting (a phone in a tunnel): it gets the next ones. */
const MAX_WAITING = 128 * 1024

/**
 * The room tick (called every 100 ms).
 * @param {{ clients: Map<number, any>, rooms: Map<string, Set<number>>, out: { msgs: number, bytes: number } }} deps
 */
export function createTick({ clients, rooms, out }) {
  let tick = 0
  const push = (c, text) => {
    if (c.ws.readyState !== 1 || c.ws.bufferedAmount > MAX_WAITING) return
    out.msgs++
    out.bytes += text.length
    c.ws.send(text)
  }
  return function roomTick() {
    tick++
    const farTick = tick % FAR_EVERY === 0
    for (const ids of rooms.values()) {
      // alone in the room: nobody to tell
      if (ids.size < 2) {
        for (const id of ids) {
          const c = clients.get(id)
          if (c) c.dirty = c.farDirty = c.outfitDirty = false
        }
        continue
      }
      const moved = []
      const far = []
      const legacy = []
      const cells = new Map()
      for (const id of ids) {
        const c = clients.get(id)
        if (!c?.snap) continue
        c.cx = Math.floor(c.snap.x / CELL)
        c.cz = Math.floor(c.snap.z / CELL)
        if (c.snap2) {
          const key = c.cx * 1000 + c.cz
          const list = cells.get(key)
          if (list) list.push(c)
          else cells.set(key, [c])
        } else if (c.batch) legacy.push(c)
        if (c.outfitDirty) {
          c.outfitDirty = false
          c.outfitNew = true
          c.dirty = true
          const text = JSON.stringify({ t: 'o', id, o: c.snap.outfit })
          for (const other of ids) {
            const q = clients.get(other)
            if (q?.snap2 && other !== id) push(q, text)
          }
        }
        if (c.dirty) {
          c.dirty = false
          c.farDirty = true
          c.wire = wireOf(id, c.snap)
          moved.push(c)
        }
        if (farTick && c.farDirty) {
          c.farDirty = false
          far.push(c)
        }
      }
      if (!moved.length && !far.length) continue
      for (const group of cells.values()) {
        const { cx, cz } = group[0]
        const parts = []
        let only = null
        const near = (c) => Math.abs(c.cx - cx) <= 1 && Math.abs(c.cz - cz) <= 1
        for (const c of moved)
          if (near(c)) {
            parts.push(c.wire)
            only = c
          }
        for (const c of far)
          if (!near(c)) {
            parts.push(c.wire)
            only = c
          }
        if (!parts.length) continue
        const text = `{"t":"p","l":[${parts.join(',')}]}`
        // my own move on its own is no news to me
        for (const c of group) if (parts.length > 1 || only !== c) push(c, text)
      }
      if (legacy.length && moved.length) {
        const l = moved.map((c) => {
          if (c.outfitNew) return [c.id, c.snap]
          const { outfit: _outfit, ...rest } = c.snap
          return [c.id, rest]
        })
        const text = JSON.stringify({ t: 'snaps', l })
        for (const c of legacy) push(c, text)
      }
      for (const c of moved) c.outfitNew = false
    }
  }
}
