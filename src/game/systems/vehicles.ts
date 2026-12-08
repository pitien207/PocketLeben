import { create } from 'zustand'
import { CONFIG } from '../../data/config'
import { currencyOfVehicle, isVehicleId, marketOf, VEHICLE_LIST, VEHICLES, type VehicleDef, type VehicleId } from '../../data/vehicles'
import { ALL_PAINTS as PAINTS, GEM_PAINT_FROM } from '../../data/vehiclesMore'
import { isDeScene } from '../../data/deCities'
import { formatMoney } from '../../i18n/format'
import { useFlags } from '../../store/flagsStore'
import { usePlayer } from '../../store/playerStore'
import { useTime } from '../../store/timeStore'
import { useUI } from '../../store/uiStore'
import { useWorld } from '../../store/worldStore'
import { registerActions } from './actions'
import { hornFor, playSfx } from './audio'
import { getFlag, registerTests, setFlag } from './conditions'
import { playerState } from './playerState'
import { say } from './say'

/**
 * 1.35 Your own vehicle (data/vehicles.ts). Flags (saved): `veh.own.<id>` = day bought (false once sold),
 * `veh.fuel.<id>` 0–1 (missing = full), `veh.plate.<id>`, `veh.current` = the one the ride button takes.
 * Riding is not saved: you start every session on foot. The Player reads `rideState`/`useRide` every frame,
 * calls `burnFuel(metres)` and `dismount()` when the scene does not allow riding.
 */

interface RideState {
  /** The vehicle you sit on, or null on foot. */
  riding: VehicleId | null
  /** Fuel of the ridden vehicle in whole percent (for the HUD). */
  fuelPct: number
}

export const useRide = create<RideState>()(() => ({ riding: null, fuelPct: 100 }))

/** Fuel of the ridden vehicle, exact; saved to the flags in steps (CONFIG.vehicles.saveStep). */
const live = { fuel: 1, saved: 1 }

export const ownsVehicle = (id: VehicleId) => typeof getFlag(`veh.own.${id}`) === 'number'
export const ownedVehicles = (): VehicleDef[] => VEHICLE_LIST.filter((v) => ownsVehicle(v.id))
export function fuelOf(id: VehicleId) {
  if (useRide.getState().riding === id) return live.fuel
  const f = getFlag(`veh.fuel.${id}`)
  return typeof f === 'number' ? Math.max(0, Math.min(1, f)) : 1
}
export const plateOf = (id: VehicleId) => String(getFlag(`veh.plate.${id}`) ?? '')

/** 1.52 Vietnamese vehicles stay in Việt Nam, German ones in Germany. */
export const marketHere = (scene: string = useWorld.getState().scene): 'vn' | 'de' => (isDeScene(scene) ? 'de' : 'vn')
export const ownedHere = () => ownedVehicles().filter((v) => marketOf(v) === marketHere())
const curFlag = (m: 'vn' | 'de') => (m === 'de' ? 'veh.currentDe' : 'veh.current')
/** The vehicle the ride button takes: the one you chose in this country if you still own it, else the first you own here. */
export function currentVehicle(): VehicleDef | null {
  const m = marketHere()
  const cur = getFlag(curFlag(m))
  if (isVehicleId(cur) && ownsVehicle(cur) && marketOf(VEHICLES[cur]) === m) return VEHICLES[cur]
  return ownedHere()[0] ?? null
}

/** 1.52 the paint shop: index into PAINTS + 1, 0 = the colour it came in. */
export function paintIndex(id: VehicleId): number {
  const n = Number(getFlag(`veh.color.${id}`) ?? 0)
  return Number.isInteger(n) && n > 0 && n <= PAINTS.length ? n : 0
}
export const paintOf = (id: VehicleId): string | null => PAINTS[paintIndex(id) - 1] ?? null
/** 1.53 an exclusive paint bought in the gem shop (flag `gem.paint.<index>`). */
export const paintUnlocked = (index: number) => index < GEM_PAINT_FROM || !!getFlag(`gem.paint.${index}`)
export const paintPrice = (def: VehicleDef) => CONFIG.vehicles.paint[marketOf(def)]
export function paintVehicle(id: VehicleId, index: number): boolean {
  const def = VEHICLES[id]
  if (!def || !ownsVehicle(id) || index === paintIndex(id) || index < 0 || index > PAINTS.length) return false
  const p = usePlayer.getState()
  // 1.53 exclusive paints: unlocked once with diamonds (gem shop), then free on every vehicle
  if (index >= GEM_PAINT_FROM) {
    if (!paintUnlocked(index)) {
      playSfx('wrong')
      say({ vi: 'Màu độc quyền này cần mở khóa bằng kim cương trước.', en: 'Unlock this paint with diamonds first.' }, 'info')
      return false
    }
    setFlag(`veh.color.${id}`, index)
    playSfx('success')
    return true
  }
  const price = index === 0 ? 0 : paintPrice(def)
  if (p.currency !== currencyOfVehicle(def) || p.money < price) {
    playSfx('wrong')
    say({ vi: `Sơn lại hết ${formatMoney(price, currencyOfVehicle(def))}, bạn chưa đủ tiền.`, en: 'Not enough money.' }, 'bad')
    return false
  }
  if (price) p.addMoney(-price)
  setFlag(`veh.color.${id}`, index)
  playSfx('success')
  return true
}

export const rideAllowed = (scene = useWorld.getState().scene) => CONFIG.vehicles.rideScenes.includes(scene)

function saveFuel() {
  const id = useRide.getState().riding
  if (!id) return
  live.saved = live.fuel
  setFlag(`veh.fuel.${id}`, Math.round(live.fuel * 1000) / 1000)
}

/** Get on the current (or given) vehicle. Returns false (with a note) when that's not possible here. */
export function mount(id?: VehicleId): boolean {
  const def = id ? VEHICLES[id] : currentVehicle()
  if (!def || !ownsVehicle(def.id)) return false
  if (!rideAllowed() || marketOf(def) !== marketHere()) {
    say({ vi: 'Ở đây không đi xe được — ra ngoài phố đã nhé.', en: 'You can’t ride here.' }, 'info')
    return false
  }
  if (playerState.locked || playerState.pose) return false
  if (def.tank > 0 && fuelOf(def.id) <= 0.001) {
    playSfx('wrong')
    say({ vi: `${def.name.vi} hết xăng rồi! ${GAS_HINT()}`, en: 'Out of fuel — refill at the petrol station.' }, 'bad')
    return false
  }
  live.fuel = fuelOf(def.id)
  live.saved = live.fuel
  setFlag(curFlag(marketOf(def)), def.id)
  useRide.setState({ riding: def.id, fuelPct: Math.round(live.fuel * 100) })
  // 1.49 bells for bicycles, a scooter horn for motorbikes, the engine revs when you start a car
  playSfx(def.kind === 'car' ? 'enginerev' : hornFor(def.kind))
  return true
}

/**
 * 1.40 Grab (systems/grab.ts): with a passenger on the back you may not just get off (`blockGetOff` returns why);
 * `onGetOff` hears every dismount, also the forced ones (out of fuel, a room, sitting down).
 */
export const rideHooks: { blockGetOff: (() => string | null) | null; onGetOff: (() => void) | null } = { blockGetOff: null, onGetOff: null }

export function dismount() {
  if (!useRide.getState().riding) return
  saveFuel()
  useRide.setState({ riding: null })
  rideHooks.onGetOff?.()
}

export function toggleRide() {
  if (useRide.getState().riding) {
    const why = rideHooks.blockGetOff?.()
    if (why) {
      playSfx('wrong')
      say({ vi: why, en: why }, 'info')
      return
    }
    dismount()
  } else mount()
}

const GAS_HINT = () => (marketHere() === 'de' ? 'Dắt ra cửa hàng Auto & Rad để đổ xăng nhé.' : 'Dắt ra cây xăng cạnh showroom xe để đổ nhé.')
/** Called by the Player with the distance ridden this frame. */
export function burnFuel(metres: number) {
  const id = useRide.getState().riding
  if (!id || metres <= 0) return
  const def = VEHICLES[id]
  if (def.tank <= 0) return
  const before = live.fuel
  live.fuel = Math.max(0, live.fuel - metres / def.range)
  const pct = Math.ceil(live.fuel * 100)
  if (pct !== useRide.getState().fuelPct) useRide.setState({ fuelPct: pct })
  if (live.saved - live.fuel >= CONFIG.vehicles.saveStep) saveFuel()
  if (live.fuel <= 0) {
    dismount()
    playSfx('fail')
    say({ vi: `Xe hết xăng, phải xuống dắt bộ! ${GAS_HINT()}`, en: 'Out of fuel! The petrol station is on Phố Tràng Tiền.' }, 'bad')
  } else if (before > 0.1 && live.fuel <= 0.1) {
    say({ vi: 'Đèn báo xăng nháy đỏ — sắp hết xăng rồi!', en: 'The fuel light is blinking.' }, 'bad')
  }
}

/** A Vietnamese plate (29–33, a series letter + digit, five digits) or a German one (M-PL 123). */
function newPlate(market: 'vn' | 'de') {
  const r = (n: number) => Math.floor(Math.random() * n)
  const letters = 'ABCDEFGHKLMNPSTUVXYZ'
  if (market === 'de') {
    const city = { germany: 'M', berlin: 'B', hamburg: 'HH' }[useWorld.getState().scene as 'germany' | 'berlin' | 'hamburg'] ?? 'M'
    return `${city}-${letters[r(20)]}${letters[r(20)]} ${100 + r(900)}`
  }
  const digits = String(10000 + r(90000))
  return `${29 + r(5)}-${letters[r(letters.length)]}${1 + r(9)} ${digits.slice(0, 3)}.${digits.slice(3)}`
}

export const showroomOpen = () => {
  const h = useTime.getState().minutes / 60
  const [from, to] = CONFIG.vehicles.hours
  return h >= from && h < to
}

export function buyVehicle(id: VehicleId): boolean {
  const def = VEHICLES[id]
  const p = usePlayer.getState()
  if (ownsVehicle(id)) return false
  if (p.currency !== currencyOfVehicle(def) || p.money < def.price) {
    playSfx('wrong')
    say({ vi: `Chưa đủ tiền: ${def.name.vi} giá ${formatMoney(def.price, currencyOfVehicle(def))}.`, en: 'Not enough money.' }, 'bad')
    return false
  }
  p.addMoney(-def.price)
  setFlag(`veh.own.${id}`, useTime.getState().day)
  setFlag(`veh.fuel.${id}`, 1)
  setFlag(`veh.plate.${id}`, def.kind === 'bicycle' ? '' : newPlate(marketOf(def)))
  setFlag(curFlag(marketOf(def)), id)
  playSfx('till')
  say(
    def.kind === 'bicycle'
      ? { vi: `Đã mua ${def.name.vi}! Bấm nút xe (phím F) để đi.`, en: `Bought the ${def.name.en}! Tap the ride button (F).` }
      : { vi: `Đã mua ${def.name.vi}, biển số ${plateOf(id)}, ${def.tank ? 'đầy bình xăng' : 'đầy pin'}! Bấm nút xe (phím F) để lên xe.`, en: `Bought the ${def.name.en}, full tank! Tap the ride button (F).` },
    'good',
  )
  return true
}

export const resaleOf = (def: VehicleDef) => {
  const step = marketOf(def) === 'de' ? 5 : 100_000
  return Math.round((def.price * CONFIG.vehicles.resale) / step) * step
}

export function sellVehicle(id: VehicleId): boolean {
  const def = VEHICLES[id]
  if (def.borrowed || !ownsVehicle(id) || usePlayer.getState().currency !== currencyOfVehicle(def)) return false
  if (useRide.getState().riding === id) dismount()
  const pay = resaleOf(def)
  usePlayer.getState().addMoney(pay)
  setFlag(`veh.own.${id}`, false)
  setFlag(`veh.fuel.${id}`, 1)
  setFlag(`veh.plate.${id}`, '')
  setFlag(`veh.color.${id}`, 0)
  const flag = curFlag(marketOf(def))
  if (getFlag(flag) === id) setFlag(flag, ownedHere()[0]?.id ?? '')
  playSfx('coin')
  say({ vi: `Đã bán lại ${def.name.vi}: nhận ${formatMoney(pay, currencyOfVehicle(def))}.`, en: `Sold the ${def.name.en} for ${formatMoney(pay, currencyOfVehicle(def))}.` }, 'good')
  return true
}

export function chooseVehicle(id: VehicleId) {
  if (!ownsVehicle(id)) return
  const riding = useRide.getState().riding
  setFlag(curFlag(marketOf(VEHICLES[id])), id)
  if (riding && riding !== id) {
    dismount()
    mount(id)
  }
  playSfx('click')
}

/** The petrol station (1.52 also the pump at Auto & Rad): fill the current engine vehicle (as much as the money allows). */
function refuel() {
  const de = marketHere() === 'de'
  const say2 = (vi: string, en: string, tone: 'info' | 'bad' | 'good' = 'info') => say({ vi: `${de ? 'Nhân viên' : 'Anh bơm xăng'}: „${vi}"`, en }, tone)
  const money = (n: number) => formatMoney(n, de ? 'EUR' : 'VND')
  const engines = ownedHere().filter((v) => v.tank > 0)
  if (engines.length === 0) {
    say2(
      ownedHere().length ? 'Xe đạp, xe điện thì đổ xăng vào đâu em! Muốn xe máy thì sang showroom ngay bên cạnh.' : 'Chưa có xe thì đổ vào đâu em? Showroom xe ngay bên cạnh đấy, sang xem đi!',
      'No engine to fill. The showroom is next door.',
    )
    return true
  }
  const cur = currentVehicle()
  const def = cur && cur.tank > 0 ? cur : engines.slice().sort((a, b) => fuelOf(a.id) - fuelOf(b.id))[0]
  const fuel = fuelOf(def.id)
  const litres = (1 - fuel) * def.tank
  if (litres < 0.05) {
    say2(`${def.name.vi} vẫn đầy bình mà em!`, 'The tank is still full.')
    return true
  }
  const fuelPrice = de ? CONFIG.vehicles.fuelPriceEur : CONFIG.vehicles.fuelPrice
  const fuelStep = de ? 0.5 : CONFIG.vehicles.fuelStep
  const full = Math.ceil((litres * fuelPrice) / fuelStep) * fuelStep
  const p = usePlayer.getState()
  if (p.currency !== (de ? 'EUR' : 'VND') || p.money < fuelStep) {
    playSfx('wrong')
    say2(`Đầy bình hết ${money(full)}, em không đủ tiền rồi.`, 'Not enough money.', 'bad')
    return true
  }
  const pay = Math.min(full, Math.floor(p.money / fuelStep) * fuelStep)
  const added = pay >= full ? 1 - fuel : pay / fuelPrice / def.tank
  const next = Math.min(1, fuel + added)
  p.addMoney(-pay)
  setFlag(`veh.fuel.${def.id}`, Math.round(next * 1000) / 1000)
  if (useRide.getState().riding === def.id) {
    live.fuel = next
    live.saved = next
    useRide.setState({ fuelPct: Math.round(next * 100) })
  }
  playSfx('till')
  const l = (added * def.tank).toFixed(1).replace('.', ',')
  say(
    pay >= full
      ? { vi: `Đổ đầy bình ${def.name.vi}: ${l} lít, ${money(pay)}.`, en: `Filled up: ${l} l for ${money(pay)}.` }
      : { vi: `Đổ được ${l} lít cho ${def.name.vi} (${money(pay)}), hết tiền rồi.`, en: `Put in ${l} l for ${money(pay)}.` },
    'good',
  )
  return true
}

function openShowroom() {
  if (!showroomOpen()) {
    const [from, to] = CONFIG.vehicles.hours
    playSfx('door')
    say({ vi: `Showroom đã kéo cửa (mở ${from}h–${to}h). Xe bạn đã mua vẫn đi được bình thường.`, en: 'The showroom is closed.' }, 'info')
    return true
  }
  useUI.getState().openPanel({ type: 'vehicles' })
  return true
}

registerActions({
  'veh.shop': openShowroom,
  'veh.ride': () => {
    toggleRide()
    return true
  },
  'place.gas': refuel,
})

registerTests({
  'veh.owned': () => ownedVehicles().length > 0,
  'veh.riding': () => useRide.getState().riding !== null,
})

// Selling or loading another save can take the ridden vehicle away.
useFlags.subscribe((s, prev) => {
  if (s.flags === prev.flags) return
  const id = useRide.getState().riding
  if (id && typeof s.flags[`veh.own.${id}`] !== 'number') useRide.setState({ riding: null })
})
