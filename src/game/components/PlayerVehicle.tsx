import { useEffect, useMemo, useState } from 'react'
import type { VehicleDef } from '../../data/vehicles'
import { carModelsReady, loadCarModels } from '../scenes/shared/carModels'
import { loadModelPack, modelPackReady } from '../scenes/shared/models'
import { vehicleShapes } from '../scenes/shared/ownVehicles'
import { isRideModel } from '../scenes/shared/rideModels'
import { Shapes } from '../scenes/shared/Shapes'

/** True once the car models are loaded (starts loading them when `want`). */
export function useCarsReady(want = true) {
  const [ready, setReady] = useState(carModelsReady)
  useEffect(() => {
    if (!want || ready) return
    let alive = true
    void loadCarModels().then(() => alive && setReady(carModelsReady()))
    return () => {
      alive = false
    }
  }, [want, ready])
  return ready
}

/** 1.52 true once the pack "rides" is loaded (starts loading it when `want`). */
export function useRidesReady(want: boolean) {
  const [ready, setReady] = useState(() => modelPackReady('rides'))
  useEffect(() => {
    if (!want || ready) return
    let alive = true
    void loadModelPack('rides').then(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [want, ready])
  return ready
}

/** 1.35: one owned vehicle (data/vehicles.ts) as a single merged mesh, facing +Z. Used by the player, other
 * online players, the showroom and the shop preview. */
export function VehicleMesh({ def, color = null, shadows = true }: { def: VehicleDef; color?: string | null; shadows?: boolean }) {
  const mine = isRideModel(def.model)
  const carsReady = useCarsReady(def.kind === 'car' && !mine)
  const ridesReady = useRidesReady(mine)
  const shapes = useMemo(() => vehicleShapes(def, carsReady, color), [def, carsReady, ridesReady, color])
  return <Shapes shapes={shapes} castShadow={shadows} receiveShadow={shadows} />
}
