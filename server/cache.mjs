// 1.52 A small memory cache in front of the database (server/store.mjs). There is exactly one server process (rooms live in
// memory too), so a cached value can only go stale when somebody edits the database by hand: entries live 10 minutes.
// Login tokens, accounts, friend lists and "when was the cloud save written" are read on almost every request and hardly
// ever change; saves themselves are never kept in memory.

const TTL = 10 * 60_000
const MAX = 5000

function table() {
  const m = new Map()
  return {
    get(k) {
      const e = m.get(k)
      if (!e) return undefined
      if (e.until < Date.now()) {
        m.delete(k)
        return undefined
      }
      return e.v
    },
    set(k, v) {
      // full: forget the oldest entries (Map keeps insertion order)
      if (m.size >= MAX) for (const old of [...m.keys()].slice(0, MAX / 10)) m.delete(old)
      m.delete(k)
      m.set(k, { v, until: Date.now() + TTL })
    },
    del: (k) => m.delete(k),
  }
}

/** @param {import('./store.mjs').Store} store */
export function cachedStore(store) {
  const tokens = table()
  const users = table()
  const social = table()
  const saveAt = table()
  let hits = 0
  let misses = 0
  /** Read through: only real answers are remembered, never "not found". */
  const through = async (t, key, load) => {
    const v = t.get(key)
    if (v !== undefined) {
      hits++
      return v
    }
    misses++
    const fresh = await load()
    if (fresh !== null && fresh !== undefined) t.set(key, fresh)
    return fresh
  }
  const copy = (s) => ({ friends: [...s.friends], incoming: [...s.incoming], outgoing: [...s.outgoing], blocked: [...s.blocked] })
  return {
    ...store,
    stats: () => ({ hits, misses }),
    tokenUser: (token) => through(tokens, token, () => store.tokenUser(token)),
    async deleteToken(token) {
      tokens.del(token)
      await store.deleteToken(token)
      tokens.del(token)
    },
    getUser: (key) => through(users, key, () => store.getUser(key)),
    async createUser(key, user) {
      const made = await store.createUser(key, user)
      if (made) users.set(key, user)
      return made
    },
    // callers change the lists they get, so they get copies
    getSocial: async (user) => copy(await through(social, user, () => store.getSocial(user))),
    async setSocial(user, data) {
      social.del(user)
      await store.setSocial(user, data)
      social.set(user, copy(data))
    },
    getSaveAt: (user) => through(saveAt, user, () => store.getSaveAt(user)),
    async putSave(user, gz, savedAt) {
      await store.putSave(user, gz, savedAt)
      saveAt.set(user, savedAt)
    },
    async deleteSave(user) {
      saveAt.del(user)
      await store.deleteSave(user)
      saveAt.del(user)
    },
  }
}
