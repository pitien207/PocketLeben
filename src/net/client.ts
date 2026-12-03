import type { Outfit } from '../data/npcs'
import type { MotionState } from '../game/components/ChibiModel'
import { localSnapshot, type PlayerSnapshot } from '../game/systems/netState'
import { playerState } from '../game/systems/playerState'
import { usePlayer } from '../store/playerStore'
import { useNet, type EmoteId } from '../store/netStore'
import { useSettings } from '../store/settingsStore'
import { useWorld } from '../store/worldStore'
import { getAccount, pushCloudSave, SERVER_URL } from './auth'
import { noteServerVersion } from '../updates'
import { pushToast } from '../store/toastStore'

/**
 * Multiplayer client (docs/MULTIPLAYER_PLAN.md, phase 1 "see each other"): one WebSocket,
 * my PlayerSnapshot up to 10× a second (1.52: only while somebody is near), other players' snapshots into `remotes`. Each player
 * keeps their own clock and progress; only position, pose, outfit and emotes are shared.
 */

export interface Remote {
  id: number
  name: string
  /** Latest received snapshot (the model eases toward it). */
  snap: PlayerSnapshot
  /** Smoothed position for drawing. */
  x: number
  z: number
  yaw: number
  motion: MotionState
  outfit: Outfit
  /** JSON of the outfit, computed when it arrives (the model rebuilds when it changes). */
  outfitKey: string
  /**
   * 1.42 the last positions with their arrival time (performance.now): RemotePlayers draws each player ~130 ms in the
   * past, interpolating between two real samples (smooth even when packets arrive unevenly), and extrapolates a little
   * when a packet is late.
   */
  buf: RemoteSample[]
}

export interface RemoteSample {
  t: number
  x: number
  z: number
  yaw: number
  /** Walking / riding when this was sent (no extrapolation past a standing sample). */
  moving: boolean
}

/** Keep this many samples per remote (≈ 1 s at 10 Hz). */
const BUF = 10
function pushSample(r: Remote, s: PlayerSnapshot) {
  const t = performance.now()
  const last = r.buf[r.buf.length - 1]
  // a teleport / new scene: restart the buffer so nobody glides across the map
  if (last && Math.hypot(s.x - last.x, s.z - last.z) > 12) r.buf.length = 0
  // walking, or (riding: the pose speed is 0) the position changed since the last sample
  const moved = !!last && Math.hypot(s.x - last.x, s.z - last.z) > 0.01
  r.buf.push({ t, x: s.x, z: s.z, yaw: s.yaw, moving: (s.motion?.speed ?? 0) > 0.05 || moved })
  if (r.buf.length > BUF) r.buf.shift()
}

/** Read every frame by RemotePlayers: plain objects, no React state per update. */
export const remotes = new Map<number, Remote>()

let ws: WebSocket | null = null
let retry = 0
let retryTimer: number | undefined
let sendTimer: number | undefined
let lastSent = ''
let lastSentAt = 0
let wanted = false

function rosterUpdate() {
  useNet.getState().set({ roster: [...remotes.values()].map((r) => ({ id: r.id, name: r.name })) })
}

/** My connection id (the batched room updates include everyone, me too). */
let myId = -1

/** 1.52 [id, x cm, z cm, yaw ×100, speed ×100, pose fields that are not at rest] — server/snap.mjs. */
type Wire = [number, number, number, number, number, (Partial<MotionState> & { veh?: string })?]
function unpack([id, x, z, yaw, speed, e = {}]: Wire) {
  const r = remotes.get(id)
  if (!r) return // not introduced yet ('join' / 'room' carry the full snapshot)
  const { veh, ...pose } = e
  const motion: MotionState = { speed: speed / 100, sit: 0, seatY: undefined, ride: null, pedal: 0, sip: 0, fan: 0, arms: 0, kick: 0, held: null, swing: undefined, ...pose }
  upsert(id, undefined, { scene: r.snap.scene, x: x / 100, z: z / 100, yaw: yaw / 100, motion, outfit: r.outfit, veh: veh ?? null })
}

/** A snapshot arrived. Batched updates leave the outfit out when it hasn't changed (1.21). */
function upsert(id: number, name: string | undefined, s: PlayerSnapshot | null) {
  if (!s || id === myId) return
  const r = remotes.get(id)
  if (r) {
    if (!s.outfit) s = { ...s, outfit: r.outfit }
    else {
      const key = JSON.stringify(s.outfit)
      if (key !== r.outfitKey) {
        r.outfit = s.outfit
        r.outfitKey = key
      }
    }
    r.snap = s
    pushSample(r, s)
    if (name) r.name = name
    return
  }
  if (!s.outfit) return // never seen and no outfit yet: wait for the full snapshot ('join' / 'room')
  const fresh: Remote = { id, name: name ?? '?', snap: s, x: s.x, z: s.z, yaw: s.yaw, motion: { ...s.motion }, outfit: s.outfit, outfitKey: JSON.stringify(s.outfit), buf: [] }
  pushSample(fresh, s)
  remotes.set(id, fresh)
  rosterUpdate()
}

function snapshot(): PlayerSnapshot {
  const o = localSnapshot.override
  const p = o ?? playerState.position
  const m = o?.motion ?? localSnapshot.motion ?? { speed: 0 }
  return {
    scene: useWorld.getState().scene,
    x: Math.round(p.x * 100) / 100,
    z: Math.round(p.z * 100) / 100,
    yaw: Math.round((o?.yaw ?? localSnapshot.yaw) * 100) / 100,
    motion: { speed: Math.round(m.speed * 100) / 100, sit: m.sit, seatY: m.seatY, ride: m.ride ?? null, pedal: m.pedal, sip: m.sip, held: m.held ?? null, swing: m.swing ? Math.round(m.swing * 100) / 100 : undefined },
    outfit: usePlayer.getState().outfit,
    veh: localSnapshot.veh,
  }
}

/** Other modules (friends, chat) listen to server messages and send their own. */
const listeners = new Set<(msg: { t: string; [k: string]: unknown }) => void>()
export function onNetMessage(fn: (msg: { t: string; [k: string]: unknown }) => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export function sendNet(msg: unknown) {
  // picking up a bottle: the server compares with my last position, so tell it first
  if ((msg as { t?: string }).t === 'pfand.take') tick(true)
  send(msg)
  return ws?.readyState === WebSocket.OPEN
}

function send(msg: unknown) {
  if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg))
}

/**
 * How often my position goes out (1.52): 10× a second while somebody is close enough to see me, 2× while others are in
 * the room but far away, once a second while I am alone — and never when nothing changed (a sign of life every 20 s; the
 * connection itself is checked by the server's pings). Inside one scene the short form is used; a new scene or new
 * clothes send the full snapshot.
 */
const SEE_SQ = 75 * 75
let lastScene = ''
let short = false
let lastOutfit = ''
function sendGap(): number {
  if (!remotes.size) return 1000
  const p = playerState.position
  for (const r of remotes.values()) if ((r.snap.x - p.x) ** 2 + (r.snap.z - p.z) ** 2 < SEE_SQ) return 100
  return 500
}
const r2 = (v: number) => Math.round(v * 100)
function tick(now_ = false) {
  if (ws?.readyState !== WebSocket.OPEN) return
  const now = Date.now()
  const { outfit, ...s } = snapshot()
  const outfitText = JSON.stringify(outfit)
  const full = s.scene !== lastScene || outfitText !== lastOutfit || !short
  // a match is on: the opponent follows every move
  if (!now_ && s.scene === lastScene && now - lastSentAt < (localSnapshot.override ? 100 : sendGap()) - 20) return
  let text: string
  if (full) {
    const dressed = s.scene !== lastScene || outfitText !== lastOutfit
    text = JSON.stringify({ t: 'snap', s: dressed ? { ...s, outfit } : s })
  } else {
    const m = s.motion
    const e: Record<string, unknown> = {}
    for (const k of ['sit', 'seatY', 'ride', 'pedal', 'sip', 'held', 'swing'] as const) if (m[k]) e[k] = k === 'pedal' ? Math.round((m[k] ?? 0) * 10) / 10 : m[k]
    if (s.veh) e.veh = s.veh
    const a: unknown[] = [r2(s.x), r2(s.z), r2(s.yaw), r2(m.speed)]
    if (Object.keys(e).length) a.push(e)
    text = JSON.stringify({ t: 's', s: a })
  }
  const same = text === lastSent || (document.visibilityState === 'hidden' && !full)
  if (same && !now_ && now - lastSentAt < 20_000) return
  lastSent = text
  lastSentAt = now
  lastScene = s.scene
  lastOutfit = outfitText
  ws.send(text)
}

function onMessage(ev: MessageEvent<string>) {
  let msg: { t: string; [k: string]: unknown }
  try {
    msg = JSON.parse(ev.data)
  } catch {
    return
  }
  const net = useNet.getState()
  for (const fn of listeners) fn(msg)
  switch (msg.t) {
    case 'welcome':
      retry = 0
      myId = typeof msg.id === 'number' ? msg.id : -1
      net.set({ status: 'online', name: msg.name as string, key: (msg.key as string) ?? null })
      lastSent = ''
      lastOutfit = ''
      lastScene = ''
      short = Array.isArray(msg.feat) && msg.feat.includes('snap2')
      if (typeof msg.v === 'string') noteServerVersion(msg.v)
      tick()
      send({ t: 'ping', at: Date.now() })
      break
    case 'room':
      remotes.clear()
      for (const p of msg.players as { id: number; name: string; s: PlayerSnapshot }[]) upsert(p.id, p.name, p.s)
      rosterUpdate()
      break
    case 'join':
      upsert(msg.id as number, msg.name as string, msg.s as PlayerSnapshot)
      break
    case 'snap':
      upsert(msg.id as number, undefined, msg.s as PlayerSnapshot)
      break
    case 'snaps':
      // One message per room tick with everyone who moved: [id, snapshot][]
      for (const [id, snap] of msg.l as [number, PlayerSnapshot][]) upsert(id, undefined, snap)
      break
    case 'p':
      // 1.52 the short form of the same
      for (const w of msg.l as Wire[]) unpack(w)
      break
    case 'o': {
      const r = remotes.get(msg.id as number)
      if (r && msg.o) {
        r.outfit = msg.o as Outfit
        r.outfitKey = JSON.stringify(r.outfit)
      }
      break
    }
    case 'leave':
      remotes.delete(msg.id as number)
      rosterUpdate()
      break
    case 'emote': {
      const id = msg.id as number
      net.set({ emotes: { ...net.emotes, [id]: { e: msg.e as EmoteId, key: Date.now() } } })
      break
    }
    case 'chat':
      // A world message from someone in my room also pops up above their head.
      if (typeof msg.id === 'number') net.set({ chats: { ...net.chats, [msg.id]: { text: msg.text as string, key: Date.now() } } })
      break
    case 'pong':
      net.set({ online: msg.online as number })
      break
  }
}

function socketUrl() {
  const base = SERVER_URL || window.location.origin
  return `${base.replace(/^http/, 'ws')}/ws`
}

function connect() {
  const account = getAccount()
  if (!wanted || !account || ws) return
  useNet.getState().set({ status: 'connecting', name: account.name })
  const socket = new WebSocket(socketUrl())
  ws = socket
  socket.onopen = () => socket.send(JSON.stringify({ t: 'auth', token: account.token, caps: ['batch', 'pfand', 'snap2'] }))
  socket.onmessage = onMessage
  socket.onclose = (e) => {
    if (ws !== socket) return
    ws = null
    remotes.clear()
    rosterUpdate()
    // 1.42: tell the listeners (an online pickleball match ends instead of waiting forever)
    for (const fn of listeners) fn({ t: 'net.closed', code: e.code })
    if (e.code === 4002) {
      useNet.getState().set({ status: 'replaced' })
      return
    }
    useNet.getState().set({ status: wanted ? 'offline' : 'off' })
    if (!wanted) return
    // Back off: 2 s, 4 s, 8 s … up to 30 s, with ±40 % jitter so a restarted server (an update) is not hit by
    // every player in the same second. 1012 = the server is restarting for an update: try again soon.
    retry++
    if (e.code === 1012) pushToast('toast.event', 'info', { text: 'Máy chủ đang cập nhật bản mới — đang kết nối lại… (bạn cứ chơi tiếp)' })
    window.clearTimeout(retryTimer)
    const base = e.code === 1012 ? 1500 * retry : Math.min(30_000, 1000 * 2 ** retry)
    retryTimer = window.setTimeout(connect, base * (0.6 + Math.random() * 0.8))
  }
}

function disconnect() {
  window.clearTimeout(retryTimer)
  const socket = ws
  ws = null
  socket?.close()
  remotes.clear()
  rosterUpdate()
  useNet.getState().set({ status: 'off', online: 0 })
}

function update() {
  const should = !!getAccount() && useSettings.getState().online
  if (should === wanted) return
  wanted = should
  if (wanted) {
    retry = 0
    connect()
  } else disconnect()
}

/** Show an emote above my head and send it to the room. */
export function sendEmote(e: EmoteId) {
  useNet.getState().set({ myEmote: { e, key: Date.now() } })
  send({ t: 'emote', e })
}

/** Reconnect after "playing in another tab" took over. */
export function reconnect() {
  wanted = false
  update()
}

/** Called once from boot.tsx. */
export function startNet() {
  update()
  window.addEventListener('vh-account', update)
  useSettings.subscribe(update)
  sendTimer = window.setInterval(() => tick(), 100)
  // 1.42: back online / back in the foreground → reconnect now instead of waiting for the back-off
  const retryNow = () => {
    if (!wanted || ws || document.visibilityState === 'hidden') return
    window.clearTimeout(retryTimer)
    retry = 0
    connect()
  }
  window.addEventListener('online', retryNow)
  document.addEventListener('visibilitychange', retryNow)
  // Online player count + latency check.
  window.setInterval(() => document.visibilityState === 'visible' && send({ t: 'ping', at: Date.now() }), 30_000)
  // Cloud save: every 2 minutes if something changed (1.52, was 30 s: the biggest cost of the database), and when the
  // page is hidden or closed. The device keeps its own copy all the time.
  window.setInterval(() => void pushCloudSave(), 120_000)
  const flush = () => void pushCloudSave(true)
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush())
  return () => window.clearInterval(sendTimer)
}
