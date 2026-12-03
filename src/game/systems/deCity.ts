import { AIR_EXTRA_MIN, DE_CITIES, DE_CITY_IDS, DE_HOTEL_PRICE, DE_TRAVEL_HOURS, deCityOfScene, deRouteBetween, isDeScene, type DeCityId, type DeScene } from '../../data/deCities'
import { useCutscene } from '../../store/cutsceneStore'
import { useDialogue } from '../../store/dialogueStore'
import { usePlayer } from '../../store/playerStore'
import { useTime } from '../../store/timeStore'
import { useUI } from '../../store/uiStore'
import { useWorld } from '../../store/worldStore'
import { registerActions, runAction } from './actions'
import { playSfx } from './audio'
import { bumpFlag, getFlag, registerTests, setFlag } from './conditions'
import { say } from './say'
import { travelTo } from './travel'

/**
 * 1.51 Living in München, Berlin or Hamburg: which German city is yours (`de.city`), which one you are in (`de.now`),
 * the ICE and the plane between them (panel `ice`, ui/IcePanel.tsx), the hotel away from home, and the München names in
 * story texts, which are rewritten for the other two cities (called from the text filter in systems/city.ts).
 */

const asDe = (v: unknown): DeCityId | null => (typeof v === 'string' && (DE_CITY_IDS as string[]).includes(v) ? (v as DeCityId) : null)

/** Where you live (or will live) in Germany. */
export const deCity = (): DeCityId => asDe(getFlag('de.city')) ?? 'munich'
/** The German city you are in (inside a room: the one of its street). */
export function deNow(): DeCityId {
  const scene = useWorld.getState().scene
  if (isDeScene(scene)) return deCityOfScene(scene)
  if (scene === 'wg') return deCity()
  return asDe(getFlag('de.now')) ?? deCity()
}
/** The street behind the doors of the shared rooms (Bürgeramt, care home, university…). */
export const deStreet = (): DeScene => DE_CITIES[deNow()].scene
export const deHomeScene = (): DeScene => DE_CITIES[deCity()].scene
export const deAway = () => deNow() !== deCity()
/** The long-distance station of the city you are in (guide). */
export const stationSpot = () => (deNow() === 'munich' ? 'muc-hauptbahnhof' : 'de-hbf')

useWorld.subscribe((s, prev) => {
  if (s.scene === prev.scene) return
  if (isDeScene(s.scene)) {
    const c = deCityOfScene(s.scene)
    if (getFlag('de.now') !== c) setFlag('de.now', c)
    if (!getFlag(`de.seen.${c}`)) setFlag(`de.seen.${c}`, true)
  } else if (s.scene === 'wg' && getFlag('de.now') !== deCity()) setFlag('de.now', deCity())
})

// --- Story texts ----------------------------------------------------------------------------------------------------------

const COMMON: [string, string][] = [
  ['Sparbank ở cuối phố bên phải', 'Sparbank (xem bản đồ)'],
  ['Vào Lindenstraße 12 (cửa bên trái phố)', 'Vào nhà số 12 cùng phố (xem bản đồ)'],
  ['ở hồ vịt Stadtpark (phía đông)', 'ở hồ vịt Stadtpark (xem bản đồ)'],
]
const RENAME: Record<'berlin' | 'hamburg', [string, string][]> = {
  berlin: [
    ...COMMON,
    ['Đại học LMU München', 'Đại học Humboldt Berlin'],
    ['Ludwig-Maximilians-Universität', 'Humboldt-Universität'],
    ['LMU München', 'Humboldt-Universität'],
    ['LMU', 'HU Berlin'],
    ['Lindenstraße', 'Kastanienallee'],
    ['nước Đức: München', 'nước Đức: Berlin'],
    ['München', 'Berlin'],
    ['Munich', 'Berlin'],
    ['Servus', 'Tach'],
  ],
  hamburg: [
    ...COMMON,
    ['Đại học LMU München', 'Đại học Hamburg'],
    ['Ludwig-Maximilians-Universität', 'Universität Hamburg'],
    ['LMU München', 'Universität Hamburg'],
    ['LMU', 'Uni Hamburg'],
    ['Lindenstraße', 'Lange Reihe'],
    ['München', 'Hamburg'],
    ['Munich', 'Hamburg'],
    ['Servus', 'Moin'],
  ],
}
const QUICK = /München|Munich|Lindenstra|LMU|Ludwig-Max|Sparbank ở cuối|Stadtpark \(phía/

/** `there` = you are in Germany now (then the city you are in counts, else the one you will live in). */
export function deText(s: string, there: boolean): string {
  const c = there ? deNow() : deCity()
  if (c === 'munich' || !QUICK.test(s)) return s
  let out = s
  for (const [from, to] of RENAME[c]) if (out.includes(from)) out = out.split(from).join(to)
  return out
}

// --- Choosing the city ------------------------------------------------------------------------------------------------------

/** Asked once, as soon as the conversation is over. */
export function askGermanCity() {
  if (getFlag('de.city') || getFlag('de.arrived')) return
  const wait = () => {
    const ui = useUI.getState()
    if (getFlag('de.city') || getFlag('de.arrived')) return
    if (useDialogue.getState().npcId || ui.panel || ui.transition || ui.sleeping) {
      window.setTimeout(wait, 400)
      return
    }
    ui.openPanel({ type: 'deCity' })
  }
  window.setTimeout(wait, 600)
}

// --- Trips ------------------------------------------------------------------------------------------------------------------

export const travelHours = () => {
  const h = useTime.getState().minutes / 60
  return h >= DE_TRAVEL_HOURS[0] && h < DE_TRAVEL_HOURS[1]
}

/** Take the ICE or the plane to another German city. */
export function tripTo(to: DeCityId, mode: 'ice' | 'air'): boolean {
  const from = deNow()
  const r = deRouteBetween(from, to)
  if (!r || !isDeScene(useWorld.getState().scene) || useUI.getState().transition) return false
  if (!travelHours()) {
    say({ vi: 'Hôm nay hết chuyến rồi. Tàu và máy bay đi từ 5h đến 21h.', en: 'No more departures today.' }, 'info')
    return false
  }
  const fare = r[mode].fare
  const p = usePlayer.getState()
  if (p.currency !== 'EUR' || p.money < fare) {
    playSfx('wrong')
    say({ vi: `Vé ${fare} €, bạn chưa đủ tiền.`, en: `The ticket is ${fare} €.` }, 'bad')
    return false
  }
  p.addMoney(-fare)
  playSfx('till')
  bumpFlag(mode === 'ice' ? 'stats.ice' : 'stats.deFlights')
  bumpFlag('stats.deTrips')
  useUI.getState().closePanel()
  const A = DE_CITIES[from]
  const B = DE_CITIES[to]
  const no = mode === 'ice' ? r.ice.train : r.air.flight
  const hm = (m: number) => `${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ''}`
  travelTo(B.scene, 'hbf', {
    minutes: r[mode].minutes + (mode === 'air' ? AIR_EXTRA_MIN : 10),
    long: true,
    label: { vi: `${mode === 'ice' ? '🚄' : '✈'} ${no}: ${A.name.vi} → ${B.name.vi}`, en: `${no}: ${A.name.en} → ${B.name.en}` },
    subtitle: { vi: mode === 'ice' ? `Đi ${hm(r.ice.minutes)} · đến ${B.station}` : `Bay ${hm(r.air.minutes)}, rồi S-Bahn vào ${B.station}`, en: B.station },
    onArrive: () => setFlag('de.now', to),
    onDone: () => say({ vi: to === 'hamburg' ? 'Moin! Chào mừng bạn đến Hamburg.' : to === 'berlin' ? 'Willkommen in Berlin!' : `Servus! Chào mừng bạn đến ${B.name.vi}.`, en: `Welcome to ${B.name.en}!` }, 'good'),
  })
  useCutscene.getState().play({ kind: mode === 'ice' ? 'train' : 'flight', from: { code: A.code, name: A.name }, to: { code: B.code, name: B.name } })
  return true
}

function hotel() {
  if (!deAway() && getFlag('de.wg')) {
    say({ vi: 'Phòng mình ở ngay thành phố này mà, về nhà ngủ thôi!', en: 'You live in this city.' }, 'info')
    return false
  }
  const h = useTime.getState().minutes / 60
  if (h >= 5 && h < 18) {
    say({ vi: `Nhận phòng từ 18h. Một đêm ${DE_HOTEL_PRICE} €.`, en: 'Check-in from 18:00.' }, 'info')
    return false
  }
  const p = usePlayer.getState()
  if (p.currency !== 'EUR' || p.money < DE_HOTEL_PRICE) {
    say({ vi: `Một đêm ${DE_HOTEL_PRICE} €, bạn chưa đủ tiền.`, en: 'Not enough money.' }, 'bad')
    return false
  }
  p.addMoney(-DE_HOTEL_PRICE)
  playSfx('door')
  bumpFlag('stats.hotel')
  runAction('home.sleep')
  return true
}

registerActions({
  'de.station': () => {
    playSfx('click')
    useUI.getState().openPanel({ type: 'ice' })
    return true
  },
  'de.trip': (arg) => {
    const [to, mode] = (arg ?? '').split(':')
    const c = asDe(to)
    return c ? tripTo(c, mode === 'air' ? 'air' : 'ice') : false
  },
  'de.hotel': hotel,
})

registerTests({
  'de.home': () => !deAway(),
  'de.allSeen': () => DE_CITY_IDS.every((c) => !!getFlag(`de.seen.${c}`) || deNow() === c),
})
