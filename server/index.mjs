// Pocket Leben server: accounts, cloud saves and multiplayer rooms (docs/MULTIPLAYER_PLAN.md, phase 1).
// Plain Node + `ws`, no build step. Usage: `npm run server` (PORT=8787, DATA_DIR=server/data).
// In production (Docker / Azure Container Apps, see docs/DEPLOY.md) it also serves dist/ so the whole
// game runs from one process, and stores data in Azure Cosmos DB for MongoDB (MONGO_URI, MONGO_DB).
// Rooms live in memory: run exactly ONE instance (Container App max replicas = 1).
import { createServer } from 'node:http'
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { gunzip as gunzipCb, gzip as gzipCb } from 'node:zlib'
import { WebSocketServer } from 'ws'
import { openStore } from './store.mjs'
import { GOOGLE_CLIENT_ID, verifyGoogleToken } from './google.mjs'
import { createSocial } from './social.mjs'
import { createPickleball } from './pickleball.mjs'
import { createPfand } from './pfand.mjs'
import { cachedStore } from './cache.mjs'
import { createFiles } from './files.mjs'
import { cleanShort, cleanSnap, createTick } from './snap.mjs'

const scrypt = promisify(scryptCb)
const gzip = promisify(gzipCb)
const gunzip = promisify(gunzipCb)
const PORT = Number(process.env.PORT ?? 8787)
const ROOT = resolve(import.meta.dirname, '..')
const DATA_DIR = resolve(process.env.DATA_DIR ?? join(ROOT, 'server', 'data'))
const DIST = join(ROOT, 'dist')
const MAX_SAVE = 512 * 1024
/**
 * 1.42 the game version this server ships (dist/version.json, written by the build). Sent in 'welcome' so a client
 * running an older cached copy knows a newer game is out and can reload at a good moment (src/updates.ts).
 */
const GAME_VERSION = (() => {
  try {
    return JSON.parse(readFileSync(join(DIST, 'version.json'), 'utf8')).version ?? null
  } catch {
    return null
  }
})()
const ROOM_CAP = 25

/** Scenes everyone shares. Homes, exams and interviews stay private (instances). */
const PUBLIC_SCENES = new Set(['vietnam', 'danang', 'saigon', 'berlin', 'hamburg', 'hangKhay', 'germany', 'classroom', 'buergeramt', 'university', 'airport', 'careHome'])
// Private scenes (no room): 1.43 adds the first flight's cabin + München transit (and the back yard, missing since 1.42)
const ALL_SCENES = new Set([...PUBLIC_SCENES, 'home', 'homeYard', 'examHall', 'embassy', 'wg', 'plane', 'transit', 'ubahn', 'metro'])
/** 1.41 shop rooms (src/data/shopRoomIds.ts): `shop.<id>`, each one a public room of its own. */
const SHOP_SCENE = /^shop\.[A-Za-z]{1,24}$/
const isPublicScene = (scene) => PUBLIC_SCENES.has(scene) || SHOP_SCENE.test(scene)
const isKnownScene = (scene) => typeof scene === 'string' && (ALL_SCENES.has(scene) || SHOP_SCENE.test(scene))
const EMOTES = new Set(['wave', 'heart', 'laugh', 'wow', 'sad', 'dance', 'hello', 'thanks', 'luck', 'tschuess', 'follow', 'yes'])

// ---------------------------------------------------------------------------------------
// Storage (server/store.mjs): DocumentDB / MongoDB in production, JSON files locally.
// 1.52 with a small memory cache in front (server/cache.mjs).
const store = cachedStore(await openStore({ mongoUri: process.env.MONGO_URI, mongoDb: process.env.MONGO_DB ?? 'pocketleben', dataDir: DATA_DIR }))

const keyOf = (name) => name.trim().toLowerCase()
const NAME_RE = /^[\p{L}\p{N}_ .-]{3,16}$/u

async function hashPassword(password, salt) {
  return /** @type {Buffer} */ (await scrypt(password, salt, 32)).toString('hex')
}

async function newToken(user) {
  const token = randomBytes(24).toString('base64url')
  await store.createToken(token, user)
  return token
}

/** Pending Google sign-ups (Google account verified, player name not chosen yet). */
const tickets = new Map()
setInterval(() => {
  for (const [k, t] of tickets) if (t.until < Date.now()) tickets.delete(k)
}, 60_000).unref()

const bearer = (header) => /^Bearer (.+)$/.exec(header ?? '')?.[1] ?? null

/** Account key for a bearer token, or null. */
async function auth(header) {
  const token = bearer(header)
  return token ? store.tokenUser(token) : null
}

/**
 * Behind a proxy the socket address is the proxy: use the client's address. Cloudflare (the NAS tunnel, docs/NAS.md) sends
 * CF-Connecting-IP; Azure's ingress sends X-Forwarded-For.
 */
const clientIp = (req) => (req.headers['cf-connecting-ip'] ?? req.headers['x-forwarded-for']?.split(',')[0] ?? req.socket.remoteAddress ?? '').trim()

// ---------------------------------------------------------------------------------------
// HTTP: tiny JSON API + static files.
function send(res, status, body) {
  const text = body === undefined ? '' : JSON.stringify(body)
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' })
  res.end(text)
}

/** The raw bytes of a request body (at most `limit`). */
function readRaw(req, limit) {
  return new Promise((ok, fail) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > limit) {
        fail(new Error('too large'))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => ok(Buffer.concat(chunks)))
    req.on('error', fail)
  })
}
function parseJson(buf) {
  try {
    return buf.length ? JSON.parse(buf.toString('utf8')) : {}
  } catch {
    throw new Error('bad json')
  }
}
const readBody = async (req, limit = 4096) => parseJson(await readRaw(req, limit))

/**
 * Slow down guessing: per address and minute, 10 password attempts and 30 Google sign-ins
 * (Google tokens can't be guessed; the limit only stops floods). AUTH_RATE_LIMIT scales both (tests).
 */
const RATE = Number(process.env.AUTH_RATE_LIMIT ?? 1)
const attempts = new Map()
setInterval(() => attempts.clear(), 10 * 60_000).unref()
function limited(ip, kind = 'password') {
  const key = `${kind}:${ip}`
  const now = Date.now()
  const a = attempts.get(key) ?? { n: 0, at: now }
  if (now - a.at > 60_000) Object.assign(a, { n: 0, at: now })
  a.n++
  attempts.set(key, a)
  return a.n > (kind === 'google' ? 30 : 10) * RATE
}

const routes = {
  async 'POST /api/register'(req, res) {
    if (limited(clientIp(req))) return send(res, 429, { error: 'tooMany' })
    const { name, password } = await readBody(req)
    if (typeof name !== 'string' || !NAME_RE.test(name.trim())) return send(res, 400, { error: 'badName' })
    if (typeof password !== 'string' || password.length < 6 || password.length > 100) return send(res, 400, { error: 'badPassword' })
    const user = keyOf(name)
    const salt = randomBytes(16).toString('hex')
    const account = { name: name.trim(), salt, hash: await hashPassword(password, salt), created: Date.now() }
    if (!(await store.createUser(user, account))) return send(res, 409, { error: 'taken' })
    send(res, 200, { token: await newToken(user), name: account.name })
  },
  async 'POST /api/login'(req, res) {
    if (limited(clientIp(req))) return send(res, 429, { error: 'tooMany' })
    const { name, password } = await readBody(req)
    const account = typeof name === 'string' ? await store.getUser(keyOf(name)) : null
    if (!account || typeof password !== 'string') return send(res, 401, { error: 'wrong' })
    if (!account.hash || !account.salt) return send(res, 401, { error: 'useGoogle' })
    const hash = Buffer.from(await hashPassword(password, account.salt), 'hex')
    if (!timingSafeEqual(hash, Buffer.from(account.hash, 'hex'))) return send(res, 401, { error: 'wrong' })
    send(res, 200, { token: await newToken(keyOf(name)), name: account.name })
  },
  async 'POST /api/logout'(req, res) {
    const token = bearer(req.headers.authorization)
    if (token) await store.deleteToken(token)
    send(res, 200, {})
  },
  async 'GET /api/me'(req, res) {
    const user = await auth(req.headers.authorization)
    const account = user && (await store.getUser(user))
    if (!account) return send(res, 401, { error: 'auth' })
    send(res, 200, { name: account.name, savedAt: (await store.getSaveAt(user)) ?? null, google: await store.googleOf(user), password: !!account.hash })
  },
  /** Public settings for the client (which sign-in methods exist). */
  async 'GET /api/config'(_req, res) {
    send(res, 200, { google: GOOGLE_CLIENT_ID })
  },
  /**
   * Sign in with Google. Linked → logged in. New Google account → a short-lived ticket; the
   * player then picks a player name (POST /api/google/register).
   */
  async 'POST /api/google'(req, res) {
    if (limited(clientIp(req), 'google')) return send(res, 429, { error: 'tooMany' })
    const { credential } = await readBody(req, 8192)
    const g = await verifyGoogleToken(credential)
    if (!g) return send(res, 401, { error: 'googleInvalid' })
    const user = await store.googleUser(g.sub)
    const account = user && (await store.getUser(user))
    if (account) return send(res, 200, { token: await newToken(user), name: account.name })
    const ticket = randomBytes(18).toString('base64url')
    tickets.set(ticket, { ...g, until: Date.now() + 10 * 60_000 })
    const suggested = (g.name ?? g.email?.split('@')[0] ?? '').replace(/[^\p{L}\p{N}_ .-]/gu, '').slice(0, 16)
    send(res, 200, { needName: true, ticket, suggested, email: g.email, greeting: g.name, picture: g.picture })
  },
  async 'POST /api/google/register'(req, res) {
    if (limited(clientIp(req), 'google')) return send(res, 429, { error: 'tooMany' })
    const { ticket, name } = await readBody(req)
    const t = typeof ticket === 'string' ? tickets.get(ticket) : undefined
    if (!t || t.until < Date.now()) return send(res, 401, { error: 'googleInvalid' })
    if (typeof name !== 'string' || !NAME_RE.test(name.trim())) return send(res, 400, { error: 'badName' })
    const user = keyOf(name)
    // Someone else may have linked this Google account meanwhile (two tabs).
    if (await store.googleUser(t.sub)) return send(res, 409, { error: 'googleTaken' })
    const account = { name: name.trim(), salt: null, hash: null, created: Date.now() }
    if (!(await store.createUser(user, account))) return send(res, 409, { error: 'taken' })
    await store.linkGoogle(t.sub, user, t.email)
    tickets.delete(ticket)
    send(res, 200, { token: await newToken(user), name: account.name })
  },
  /** Link Google to the signed-in account (then either way of signing in works). */
  async 'POST /api/google/link'(req, res) {
    const user = await auth(req.headers.authorization)
    if (!user) return send(res, 401, { error: 'auth' })
    const { credential } = await readBody(req, 8192)
    const g = await verifyGoogleToken(credential)
    if (!g) return send(res, 401, { error: 'googleInvalid' })
    const owner = await store.googleUser(g.sub)
    if (owner && owner !== user) return send(res, 409, { error: 'googleTaken' })
    if (!owner && (await store.googleOf(user)) !== null) return send(res, 409, { error: 'alreadyLinked' })
    if (!owner) await store.linkGoogle(g.sub, user, g.email)
    send(res, 200, { google: g.email ?? '' })
  },
  async 'GET /api/save'(req, res) {
    const user = await auth(req.headers.authorization)
    if (!user) return send(res, 401, { error: 'auth' })
    // 1.52 ?after=<savedAt of the copy on the device>: nothing is sent when the cloud copy is not newer
    const after = Number(new URL(req.url, 'http://x').searchParams.get('after'))
    if (Number.isFinite(after) && after > 0 && ((await store.getSaveAt(user)) ?? 0) <= after) return send(res, 200, { save: null, same: true })
    const saved = await store.getSave(user)
    if (!saved) return send(res, 200, { save: null })
    const text = `{"save":${await gunzip(saved.gz)}}`
    const headers = { 'content-type': 'application/json', 'cache-control': 'no-store' }
    if (!/\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''))) return res.writeHead(200, headers).end(text)
    res.writeHead(200, { ...headers, 'content-encoding': 'gzip' }).end(await gzip(text, { level: 4 }))
  },
  async 'PUT /api/save'(req, res) {
    const user = await auth(req.headers.authorization)
    if (!user) return send(res, 401, { error: 'auth' })
    // 1.52 the game sends the save gzipped (about a sixth of the size); it is stored exactly like that
    const raw = await readRaw(req, MAX_SAVE)
    const packed = req.headers['content-encoding'] === 'gzip'
    const save = parseJson(packed ? await gunzip(raw, { maxOutputLength: 4 * MAX_SAVE }).catch(() => Buffer.from('x')) : raw)
    if (typeof save !== 'object' || save === null || typeof save.version !== 'number' || typeof save.savedAt !== 'number') {
      return send(res, 400, { error: 'badSave' })
    }
    await store.putSave(user, packed ? raw : await gzip(raw), save.savedAt)
    send(res, 200, { savedAt: save.savedAt })
  },
  /** "Delete character" in Settings: the cloud copy goes too, so it can't come back on the next Play. */
  async 'DELETE /api/save'(req, res) {
    const user = await auth(req.headers.authorization)
    if (!user) return send(res, 401, { error: 'auth' })
    await store.deleteSave(user)
    send(res, 200, {})
  },
  async 'GET /api/health'(_req, res) {
    send(res, 200, { ok: true, store: store.kind.split(' ')[0], online: clients.size, pickleball: pickleball.stats(), sent: { ...out }, cache: store.stats() })
  },
  async 'GET /api/online'(_req, res) {
    const scenes = {}
    for (const c of clients.values()) if (c.scene) scenes[c.scene] = (scenes[c.scene] ?? 0) + 1
    send(res, 200, { total: clients.size, scenes })
  },
}

const serveFile = createFiles(DIST, process.env.NODE_ENV === 'production')
const serveStatic = (req, res) => serveFile(req, res, (status) => send(res, status, { error: status === 400 ? 'badPath' : 'notFound' }))

const http = createServer(async (req, res) => {
  const route = routes[`${req.method} ${new URL(req.url, 'http://x').pathname}`]
  try {
    if (route) await route(req, res)
    else if (req.url.startsWith('/api/')) send(res, 404, { error: 'notFound' })
    else serveStatic(req, res)
  } catch (e) {
    const known = e.message === 'too large' || e.message === 'bad json'
    if (!known) console.error(e)
    if (!res.headersSent) send(res, e.message === 'too large' ? 413 : known ? 400 : 500, { error: known ? e.message : 'server' })
  }
})

// ---------------------------------------------------------------------------------------
// Multiplayer: one room per public scene (split into #2, #3… when full). The server
// relays snapshots between players in the same room; private scenes see nobody.
const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 })
/** @type {Map<number, { id: number, user: string, name: string, ws: import('ws').WebSocket, scene: string | null, room: string | null, snap: object | null, lastSnap: number, lastEmote: number }>} */
const clients = new Map()
/** @type {Map<string, Set<number>>} */
const rooms = new Map()
let nextId = 1

/** The connected client of an account (one connection per account), if any. */
const byUser = new Map()
const clientOf = (user) => byUser.get(user) ?? null
/** 1.52 room updates sent since the start (in /api/health, for load tests). */
const out = { msgs: 0, bytes: 0 }
const broadcastAll = (msg) => {
  const text = JSON.stringify(msg)
  for (const c of clients.values()) if (c.ws.readyState === 1) c.ws.send(text)
}
// Friends, private messages, world chat (server/social.mjs)
const social = createSocial({ store, auth, keyOf, readBody, send, clientOf, broadcastAll })
Object.assign(routes, social.routes)
// 1.39 pickleball lobby + match relay (server/pickleball.mjs)
const pickleball = createPickleball({ clients })
// 1.44 Pfand bottles shared by everyone in a München room (server/pfand.mjs)
const pfand = createPfand({ clients, rooms })

http.on('upgrade', (req, socket, head) => {
  if (!req.url.startsWith('/ws')) return socket.destroy()
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws))
})

/** Old clients (a cached app from before 1.21) still get every snapshot on its own. */
function broadcastLegacy(room, msg, except) {
  const ids = rooms.get(room)
  if (!ids) return
  let text = null
  for (const id of ids) {
    const c = clients.get(id)
    if (!c || c.batch || id === except || c.ws.readyState !== 1) continue
    text ??= JSON.stringify(msg)
    c.ws.send(text)
  }
}

/**
 * Room tick (1.21; 1.52 server/snap.mjs): everyone who moved since the last tick goes out in one message per group of
 * players who stand near each other, so N players cost N sends per tick instead of N².
 */
const ROOM_TICK_MS = 100
setInterval(createTick({ clients, rooms, out }), ROOM_TICK_MS).unref()

function broadcast(room, msg, except) {
  const ids = rooms.get(room)
  if (!ids) return
  const text = JSON.stringify(msg)
  for (const id of ids) {
    const c = clients.get(id)
    if (c && id !== except && c.ws.readyState === 1) c.ws.send(text)
  }
}

function leaveRoom(c) {
  if (!c.room) return
  const ids = rooms.get(c.room)
  ids?.delete(c.id)
  broadcast(c.room, { t: 'leave', id: c.id })
  if (ids && ids.size === 0) rooms.delete(c.room)
  c.room = null
}

function joinRoom(c, scene) {
  if (!isPublicScene(scene)) return
  let n = 1
  while ((rooms.get(n === 1 ? scene : `${scene}#${n}`)?.size ?? 0) >= ROOM_CAP) n++
  const room = n === 1 ? scene : `${scene}#${n}`
  if (!rooms.has(room)) rooms.set(room, new Set())
  const others = [...rooms.get(room)].map((id) => clients.get(id)).filter((o) => o?.snap)
  rooms.get(room).add(c.id)
  c.room = room
  // 'join' below carries the full snapshot (outfit included)
  c.dirty = false
  c.outfitDirty = false
  c.outfitKey = JSON.stringify(c.snap?.outfit ?? null)
  c.ws.send(JSON.stringify({ t: 'room', room, players: others.map((o) => ({ id: o.id, name: o.name, s: o.snap })) }))
  broadcast(room, { t: 'join', id: c.id, name: c.name, s: c.snap }, c.id)
  pfand.onJoin(c, room)
}

/** At most 80 messages at once and 90 per second from one player (a pickleball match sends up to 60). */
function allow(c, now) {
  c.budget = Math.min(80, c.budget + (now - c.budgetAt) * 0.09)
  c.budgetAt = now
  if (c.budget < 1) return false
  c.budget--
  return true
}

wss.on('connection', (ws) => {
  /** @type {any} */
  let c = null
  let authing = false
  const timeout = setTimeout(() => ws.close(4001, 'auth'), 8000)
  ws.on('message', async (raw) => {
    let msg
    try {
      msg = JSON.parse(raw.toString())
    } catch {
      return
    }
    if (!msg || typeof msg !== 'object') return
    if (!c) {
      // Only the first message (auth) counts until we know who this is.
      if (authing) return
      authing = true
      const user = msg.t === 'auth' && typeof msg.token === 'string' ? await store.tokenUser(msg.token).catch(() => null) : null
      const account = user && (await store.getUser(user).catch(() => null))
      if (!account || ws.readyState !== 1) return ws.close(4001, 'auth')
      clearTimeout(timeout)
      // One connection per account: a new tab replaces the old one.
      clientOf(user)?.ws.close(4002, 'replaced')
      const caps = Array.isArray(msg.caps) ? msg.caps : []
      c = { id: nextId++, user, name: account.name, ws, scene: null, room: null, snap: null, lastSnap: 0, lastEmote: 0, batch: caps.includes('batch'), snap2: caps.includes('snap2'), pfand: caps.includes('pfand'), dirty: false, farDirty: false, outfitDirty: false, outfitNew: false, outfitKey: '', wire: '', cx: 0, cz: 0, budget: 60, budgetAt: Date.now() }
      clients.set(c.id, c)
      byUser.set(user, c)
      ws.send(JSON.stringify({ t: 'welcome', id: c.id, name: c.name, key: user, v: GAME_VERSION, feat: ['pfand', 'snap2'] }))
      void social.presence(user, true)
      return
    }
    const now = Date.now()
    if (!allow(c, now)) return
    if (pickleball.onMessage(c, msg)) return
    if (pfand.onMessage(c, msg)) return
    if (msg.t === 'chat' || msg.t === 'dm') {
      await social.onMessage(c, msg).catch((e) => console.error('chat', e))
      return
    }
    if (msg.t === 's') {
      // 1.52 the short form: a move inside the scene of the last full snapshot
      if (now - c.lastSnap < 60 || !c.room) return
      const snap = cleanShort(msg.s, c.snap)
      if (!snap) return
      c.lastSnap = now
      c.snap = snap
      c.dirty = true
      broadcastLegacy(c.room, { t: 'snap', id: c.id, s: snap }, c.id)
    } else if (msg.t === 'snap') {
      if (now - c.lastSnap < 60 && msg.s?.scene === c.scene) return // ~15 Hz max
      c.lastSnap = now
      const snap = cleanSnap(msg.s, isKnownScene)
      if (!snap) return
      const dressed = snap.outfit !== null
      snap.outfit ??= c.snap?.outfit ?? null
      if (!snap.outfit) return // the very first snapshot must carry the outfit
      c.snap = snap
      if (snap.scene !== c.scene) {
        leaveRoom(c)
        c.scene = snap.scene
        joinRoom(c, snap.scene)
      } else if (c.room) {
        if (dressed) {
          const key = JSON.stringify(snap.outfit)
          if (key !== c.outfitKey) {
            c.outfitKey = key
            c.outfitDirty = true
          }
        }
        c.dirty = true
        broadcastLegacy(c.room, { t: 'snap', id: c.id, s: snap }, c.id)
      }
    } else if (msg.t === 'emote' && EMOTES.has(msg.e) && c.room) {
      if (now - c.lastEmote < 1000) return
      c.lastEmote = now
      broadcast(c.room, { t: 'emote', id: c.id, e: msg.e }, c.id)
    } else if (msg.t === 'ping') {
      ws.send(JSON.stringify({ t: 'pong', at: msg.at, online: clients.size }))
    }
  })
  ws.on('close', () => {
    clearTimeout(timeout)
    if (!c) return
    leaveRoom(c)
    pickleball.onClose(c)
    clients.delete(c.id)
    if (byUser.get(c.user) === c) byUser.delete(c.user)
    if (!clientOf(c.user)) void social.presence(c.user, false)
  })
})

// Keep idle connections alive through proxies, drop dead ones.
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      ws.terminate()
      continue
    }
    ws.isAlive = false
    ws.ping()
  }
}, 30_000).unref()
wss.on('connection', (ws) => {
  ws.isAlive = true
  ws.on('pong', () => (ws.isAlive = true))
})

const shutdown = async () => {
  for (const ws of wss.clients) ws.close(1012, 'restart')
  http.close()
  await store.close().catch(() => {})
  process.exit(0)
}
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

http.listen(PORT, () => console.log(`Pocket Leben server on http://localhost:${PORT} (storage: ${store.kind})`))
