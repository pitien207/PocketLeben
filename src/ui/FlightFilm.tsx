import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { loadModelPack, modelShapes } from '../game/scenes/shared/models'
import { solidMaterial } from '../game/scenes/shared/materials'
import { Shapes, type ShapeItem } from '../game/scenes/shared/Shapes'
import { useLocalize } from '../i18n/localized'
import { useCutscene } from '../store/cutsceneStore'
import { useTime } from '../store/timeStore'
import { useUI } from '../store/uiStore'
import { Icon3d } from './Icon3d'

/**
 * 1.50 The flight between two cities: a little film over the fade — the plane above the clouds, the route on a ticket
 * strip. It ends with the fade (systems/city.ts flyTo); tapping it hides it early.
 */

function Clouds() {
  const g = useRef<Group>(null)
  const puffs = useMemo<ShapeItem[][]>(() => {
    const list: ShapeItem[][] = []
    for (let i = 0; i < 16; i++) {
      const s: ShapeItem[] = []
      for (let k = 0; k < 4; k++) s.push({ sphere: [1.3 + ((i + k) % 3) * 0.5, 12, 8], at: [k * 1.5 - 2, (k % 2) * 0.5, (k % 3) * 0.6], scale: [1.3, 0.6, 1], color: '#ffffff', grad: [0.82, 1.05] })
      list.push(s)
    }
    return list
  }, [])
  useFrame(({ clock }) => {
    g.current?.children.forEach((c, i) => {
      const speed = 7 + (i % 4) * 2
      const span = 70
      c.position.x = ((((i * 13.7 - clock.elapsedTime * speed) % span) + span) % span) - span / 2
    })
  })
  return (
    <group ref={g}>
      {puffs.map((s, i) => (
        <group key={i} position={[0, -5.4 - (i % 3) * 1.1, -14 + (i % 8) * 4]} scale={0.8 + (i % 3) * 0.4}>
          <Shapes shapes={s} material={solidMaterial} castShadow={false} receiveShadow={false} />
        </group>
      ))}
    </group>
  )
}

function Plane({ shapes }: { shapes: ShapeItem[] }) {
  const g = useRef<Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (!g.current) return
    g.current.position.set(Math.sin(t * 0.4) * 1.2 - 1, -0.6 + Math.sin(t * 0.9) * 0.35, 0)
    g.current.rotation.set(Math.sin(t * 0.7) * 0.05, Math.PI / 2 + Math.sin(t * 0.5) * 0.05, 0.02)
  })
  return (
    <group ref={g}>
      <Shapes shapes={shapes} material={solidMaterial} castShadow={false} receiveShadow={false} />
    </group>
  )
}

/** 1.51 the ICE racing through the fields: the train stands still, the land slides by. */
function TrainRide() {
  const near = useRef<Group>(null)
  const far = useRef<Group>(null)
  const train = useMemo<ShapeItem[]>(() => {
    const car = modelShapes('gIce', { scale: 0.5, paint: { F44336: '#f4f6f8', FFFFFF: '#ffffff', '78909C': '#8d95a0', '1A1A1A': '#20242c', FFEB3B: '#ffd23f', '80DEEA': '#2f3a48' } }) ?? []
    return [
      { group: car, at: [1, 0, 0], rot: [0, Math.PI / 2, 0] },
      { group: car, at: [-11, 0, 0], rot: [0, -Math.PI / 2, 0] },
      { box: [23, 0.12, 0.04], at: [-5, 0.82, 0.99], color: '#d4202a' },
    ]
  }, [])
  const land = useMemo<ShapeItem[]>(() => [{ box: [80, 0.1, 60], at: [0, -0.06, -20], color: '#9fcd82' }, { box: [80, 0.14, 3], at: [0, -0.02, 0], color: '#b9b3a6' }, { box: [80, 0.08, 0.1], at: [0, 0.06, 0.55], color: '#8d95a0' }, { box: [80, 0.08, 0.1], at: [0, 0.06, -0.55], color: '#8d95a0' }], [])
  const trees = useMemo<ShapeItem[][]>(() => Array.from({ length: 22 }, (_, i) => modelShapes(['common1', 'common3', 'pine1', 'birch2', 'common5'][i % 5], { height: 2.4 + (i % 4) * 0.5, paint: { Green: '#7cb85f', DarkGreen: '#5f9e4f', Wood: '#7c5b45' } }) ?? []), [])
  const hills = useMemo<ShapeItem[][]>(() => Array.from({ length: 7 }, (_, i) => [{ sphere: [6, 20, 10], at: [0, -2, 0], scale: [1.6, 0.6, 0.8], color: i % 2 ? '#86b86f' : '#97c47c' }]), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    near.current?.children.forEach((c, i) => {
      const span = 66
      c.position.x = ((((i * 8.3 - t * 19) % span) + span) % span) - span / 2
    })
    far.current?.children.forEach((c, i) => {
      const span = 98
      c.position.x = ((((i * 14 - t * 5) % span) + span) % span) - span / 2
    })
  })
  return (
    <group position={[0, -2.2, 0]}>
      <Shapes shapes={land} material={solidMaterial} castShadow={false} receiveShadow={false} />
      <Shapes shapes={train} material={solidMaterial} castShadow={false} receiveShadow={false} />
      <group ref={near}>
        {trees.map((s, i) => (
          <group key={i} position={[0, 0, i % 3 === 0 ? 3.4 : -4 - (i % 5) * 2.2]}>
            {s.length > 0 && <Shapes shapes={s} material={solidMaterial} castShadow={false} receiveShadow={false} />}
          </group>
        ))}
      </group>
      <group ref={far}>
        {hills.map((s, i) => (
          <group key={i} position={[0, 0, -26 - (i % 3) * 5]}>
            <Shapes shapes={s} material={solidMaterial} castShadow={false} receiveShadow={false} />
          </group>
        ))}
      </group>
    </group>
  )
}

export function FlightFilm() {
  const scene = useCutscene((s) => s.scene)
  const end = useCutscene((s) => s.end)
  const transition = useUI((s) => s.transition !== null)
  const localize = useLocalize()
  const [ready, setReady] = useState(false)
  const night = useTime((s) => s.minutes >= 18.5 * 60 || s.minutes < 5.5 * 60)

  useEffect(() => {
    if (!scene) return
    let alive = true
    void Promise.all([loadModelPack('sights'), loadModelPack('bund'), loadModelPack('nature')]).then(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [scene])
  // gone with the fade
  useEffect(() => {
    if (scene && !transition) end()
  }, [scene, transition, end])

  const plane = useMemo<ShapeItem[]>(() => (ready ? [{ group: modelShapes('sPlane', { scale: 0.3 }) ?? [], at: [0, -1.4, 0] }] : []), [ready])
  if (!scene) return null
  const A = scene.from
  const B = scene.to
  const train = scene.kind === 'train'
  return (
    <div className="pointer-events-auto absolute inset-0 z-[60] overflow-hidden" data-testid="flight-film" onClick={end}>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 2.2, 13], fov: 40 }} gl={{ antialias: true }} style={{ background: night ? 'linear-gradient(#152244,#3a4a7a 55%,#8a7fa8)' : 'linear-gradient(#4f9be0,#9fd0f5 55%,#ffe9cc)' }}>
        <hemisphereLight args={night ? ['#8fa6e0', '#4a4a6a', 1.6] : ['#ffffff', '#b9d0e0', 2]} />
        <directionalLight position={[4, 6, 6]} intensity={night ? 0.8 : 1.8} />
        {train ? (
          ready && <TrainRide />
        ) : (
          <>
            <Clouds />
            {ready && plane.length > 0 && <Plane shapes={plane} />}
          </>
        )}
      </Canvas>
      <div className="absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] flex justify-center px-4">
        <div className="panel animate-pop flex w-full max-w-lg items-center gap-3 px-5 py-3 text-ink">
          <div className="text-center">
            <div className="font-display text-2xl leading-none font-extrabold">{A.code}</div>
            <div className="text-[11px] font-bold text-ink/60">{localize(A.name)}</div>
          </div>
          <div className="relative h-8 flex-1">
            <div className="absolute top-1/2 right-0 left-0 border-t-[3px] border-dashed border-outline/40" />
            <div className="flight-dot absolute top-1/2 -translate-y-1/2 text-2xl">
              <Icon3d name={train ? 'light-rail' : 'airplane'} />
            </div>
          </div>
          <div className="text-center">
            <div className="font-display text-2xl leading-none font-extrabold">{B.code}</div>
            <div className="text-[11px] font-bold text-ink/60">{localize(B.name)}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
