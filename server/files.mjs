// The built game (dist/) over HTTP.
// 1.52: in production the list of files (size, ETag, which have .br / .gz copies) is read ONCE at start instead of asking
// the disk 4–5 times per request, and small files are kept in memory. Bandwidth savers as before:
// - hashed files in assets/ are cached by the browser for a year ("immutable");
// - everything else gets an ETag: an unchanged file answers 304 with no body;
// - .br / .gz copies made at build time (vite.config.ts) go to browsers that accept them.
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join, sep } from 'node:path'

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.wasm': 'application/wasm', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' }
/** Files up to this size stay in memory, up to this much in all. */
const KEEP_FILE = 256 * 1024
const KEEP_ALL = 48 * 1024 * 1024

const describe = (file) => {
  const st = statSync(file)
  return {
    file,
    size: st.size,
    etag: `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`,
    br: existsSync(`${file}.br`) ? statSync(`${file}.br`).size : 0,
    gz: existsSync(`${file}.gz`) ? statSync(`${file}.gz`).size : 0,
  }
}

/** @param {string} dist @param {boolean} production */
export function createFiles(dist, production) {
  /** url path → file */
  const index = new Map()
  if (production && existsSync(dist)) {
    const walk = (dir, url) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory()) walk(join(dir, e.name), `${url}${e.name}/`)
        else if (!/\.(br|gz)$/.test(e.name)) index.set(`${url}${e.name}`, describe(join(dir, e.name)))
      }
    }
    walk(dist, '/')
  }
  const memory = new Map()
  let kept = 0
  function body(path, size) {
    const hit = memory.get(path)
    if (hit) return hit
    if (!production || size > KEEP_FILE || kept + size > KEEP_ALL) return null
    const buf = readFileSync(path)
    memory.set(path, buf)
    kept += buf.length
    return buf
  }
  /** Development (dist may be rebuilt while we run): look at the disk every time. */
  function onDisk(path) {
    const file = join(dist, path)
    if (!file.startsWith(dist + sep) || !existsSync(file) || statSync(file).isDirectory()) return null
    return describe(file)
  }

  return function serve(req, res, notFound) {
    let path
    try {
      path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    } catch {
      return notFound(400)
    }
    let f = production ? index.get(path) : onDisk(path)
    // 1.42: an old tab asking for a chunk of the previous version gets a real 404 (it then reloads, src/updates.ts)
    if (!f && path.startsWith('/assets/')) return notFound(404)
    f ??= production ? index.get('/index.html') : onDisk('/index.html')
    if (!f) return notFound(404)
    const headers = {
      'content-type': MIME[extname(f.file)] ?? 'application/octet-stream',
      'cache-control': f.file.startsWith(join(dist, 'assets') + sep) ? 'public, max-age=31536000, immutable' : 'no-cache',
      etag: f.etag,
      vary: 'Accept-Encoding',
    }
    if (req.headers['if-none-match'] === f.etag) {
      res.writeHead(304, headers)
      return res.end()
    }
    // Music: byte ranges (media players ask for them; Safari insists).
    const audio = /\.(ogg|mp3|m4a)$/.test(f.file)
    const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range ?? ''))
    if (range && audio && (range[1] || range[2])) {
      const start = range[1] ? Number(range[1]) : Math.max(0, f.size - Number(range[2]))
      const end = range[1] && range[2] ? Math.min(Number(range[2]), f.size - 1) : f.size - 1
      if (!(start <= end && start < f.size)) {
        res.writeHead(416, { 'content-range': `bytes */${f.size}` })
        return res.end()
      }
      res.writeHead(206, { ...headers, 'accept-ranges': 'bytes', 'content-range': `bytes ${start}-${end}/${f.size}`, 'content-length': end - start + 1 })
      if (req.method === 'HEAD') return res.end()
      return createReadStream(f.file, { start, end }).pipe(res)
    }
    if (audio) headers['accept-ranges'] = 'bytes'
    const accept = String(req.headers['accept-encoding'] ?? '')
    let send = f.file
    let size = f.size
    if (f.br && /\bbr\b/.test(accept)) {
      send = `${f.file}.br`
      size = f.br
      headers['content-encoding'] = 'br'
    } else if (f.gz && /\bgzip\b/.test(accept)) {
      send = `${f.file}.gz`
      size = f.gz
      headers['content-encoding'] = 'gzip'
    }
    headers['content-length'] = size
    res.writeHead(200, headers)
    if (req.method === 'HEAD') return res.end()
    const buf = body(send, size)
    if (buf) return res.end(buf)
    createReadStream(send).pipe(res)
  }
}
