import { useEffect, useState } from 'react'
import { DirectionalLight, HemisphereLight, Mesh, MeshLambertMaterial, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { VehicleDef } from '../data/vehicles'
import { loadCarModels } from '../game/scenes/shared/carModels'
import { loadModelPacks } from '../game/scenes/shared/models'
import { vehicleShapes, vehicleSize } from '../game/scenes/shared/ownVehicles'
import { buildShapes } from '../game/scenes/shared/Shapes'

/**
 * 1.52 Pictures of the vehicles for the shop list (there are far too many for one icon): one small offscreen renderer takes
 * a photo of each, in idle time, and keeps it as a data URL (like chibi/portraitShot.ts).
 */
const W = 132
const H = 92
const cache = new Map<string, string>()
const waiting = new Map<string, ((url: string | null) => void)[]>()
const queue: { key: string; def: VehicleDef; color: string | null }[] = []
let renderer: WebGLRenderer | null | undefined
let busy = false

function shoot(def: VehicleDef, color: string | null): string | null {
  if (renderer === undefined) {
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' })
      renderer.setPixelRatio(1)
      renderer.setSize(W, H, false)
    } catch {
      renderer = null
    }
  }
  if (!renderer) return null
  const scene = new Scene()
  scene.add(new HemisphereLight('#fff6e0', '#a08870', 1.9))
  const sun = new DirectionalLight('#ffffff', 1.7)
  sun.position.set(3, 5, 4)
  scene.add(sun)
  const geometry = buildShapes(vehicleShapes(def, true, color))
  const material = new MeshLambertMaterial({ vertexColors: true })
  scene.add(new Mesh(geometry, material))
  const [w, h, l] = vehicleSize(def)
  const r = Math.hypot(w, h, l) / 2
  const cam = new PerspectiveCamera(26, W / H, 0.05, 60)
  const d = r * 3.5
  cam.position.set(d * 0.78, d * 0.34 + h * 0.4, d * 0.56)
  cam.lookAt(0, h * 0.46, 0)
  renderer.render(scene, cam)
  const url = renderer.domElement.toDataURL('image/png')
  geometry.dispose()
  material.dispose()
  return url
}

function pump() {
  if (busy || !queue.length) return
  busy = true
  const run = () => {
    const job = queue.shift()!
    let url: string | null = null
    try {
      url = shoot(job.def, job.color)
    } catch (e) {
      console.warn('vehicle photo', e)
    }
    if (url) cache.set(job.key, url)
    for (const done of waiting.get(job.key) ?? []) done(url)
    waiting.delete(job.key)
    busy = false
    if (queue.length) window.setTimeout(pump, 16)
  }
  const idle = (window as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
  if (idle) idle.call(window, run, { timeout: 250 })
  else setTimeout(run, 1)
}

let models: Promise<unknown> | null = null

export function useVehicleShot(def: VehicleDef, color: string | null): string | null {
  const key = `${def.id}|${color ?? ''}`
  const [, set] = useState(0)
  useEffect(() => {
    if (cache.has(key)) return
    let alive = true
    const done = () => alive && set((n) => n + 1)
    models ??= Promise.all([loadModelPacks(['vehicles', 'rides']), loadCarModels()])
    void models.then(() => {
      if (!alive) return
      const list = waiting.get(key)
      if (list) list.push(done)
      else {
        waiting.set(key, [done])
        queue.push({ key, def, color })
        pump()
      }
    })
    return () => {
      alive = false
    }
  }, [key, def, color])
  return cache.get(key) ?? null
}
