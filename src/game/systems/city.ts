import { CHECKIN_MIN, CITIES, CITY_IDS, cityOfScene, FLIGHT_HOURS, HOTEL_PRICE, isCityScene, routeBetween, type CityId, type CityScene } from '../../data/cities'
import { setTextFilter } from '../../i18n/localized'
import { useCutscene } from '../../store/cutsceneStore'
import { usePlayer } from '../../store/playerStore'
import { useTime } from '../../store/timeStore'
import { useUI } from '../../store/uiStore'
import { useWorld } from '../../store/worldStore'
import { registerActions, runAction } from './actions'
import { playSfx } from './audio'
import { bumpFlag, getFlag, registerTests, setFlag } from './conditions'
import { deText } from './deCity'
import { SCENES } from '../scenes/registry'
import { say, vnd } from './say'
import { travelTo } from './travel'
import { takeFastPass } from './gems'

/**
 * 1.50 Which city is home (`city.home`), which one you are in (`city.now`), domestic flights (`city.fly`), the travel
 * hotel (`city.hotel`), and story texts that follow the city: the old texts name Hà Nội streets, so while you are in
 * Đà Nẵng / Sài Gòn those names are rewritten (data/cities.ts explains the hard-space names that stay).
 */

const asCity = (v: unknown): CityId | null => (typeof v === 'string' && (CITY_IDS as string[]).includes(v) ? (v as CityId) : null)

/** Where the family lives. */
export const homeCity = (): CityId => asCity(getFlag('city.home')) ?? 'hanoi'
/** The city you are in (inside a room: the city of its street; in Germany: the hometown). */
export function currentCity(): CityId {
  const scene = useWorld.getState().scene
  if (isCityScene(scene)) return cityOfScene(scene)
  if (scene === 'home' || scene === 'homeYard') return homeCity()
  return asCity(getFlag('city.now')) ?? homeCity()
}
/** The outdoor scene behind the doors of shops, offices, the airport… */
export const streetScene = (): CityScene => CITIES[currentCity()].scene
export const homeScene = (): CityScene => CITIES[homeCity()].scene

// --- Story texts follow the city ------------------------------------------------------------------------------------

/** Longer names first. Plain-space names only: hard-space names (data/cities.ts HN) stay as they are. */
const RENAME: Record<'danang' | 'saigon', [string, string][]> = {
  danang: [
    ['Đại sứ quán Đức', 'Văn phòng visa Đức'],
    ['Đại sứ quán', 'Văn phòng visa'],
    ['sân bay Nội Bài', 'sân bay Đà Nẵng'],
    ['Sân bay Nội Bài', 'Sân bay Đà Nẵng'],
    ['Nội Bài', 'sân bay Đà Nẵng'],
    ['Phố đi bộ Hàng Đào', 'Phố chợ Hàn'],
    ['phố đi bộ Hàng Đào', 'phố chợ Hàn'],
    ['Phố Hàng Gai', 'Đường Nguyễn Văn Linh'],
    ['phố Hàng Gai', 'đường Nguyễn Văn Linh'],
    ['Hàng Gai', 'Nguyễn Văn Linh'],
    ['Phố Hàng Bông', 'Đường Trần Phú'],
    ['Hàng Bông', 'Trần Phú'],
    ['Hàng Đào', 'Hùng Vương'],
    ['Đại lộ Tràng Tiền', 'Đường Bạch Đằng'],
    ['Phố Tràng Tiền', 'Đường Bạch Đằng'],
    ['Tràng Tiền', 'Bạch Đằng'],
    ['Phố Hàng Khay', 'Phố An Thượng'],
    ['Hàng Khay', 'An Thượng'],
    ['Hồ Hoàn Kiếm', 'Sông Hàn'],
    ['hồ Hoàn Kiếm', 'sông Hàn'],
    ['Hồ Gươm', 'Sông Hàn'],
    ['hồ Gươm', 'sông Hàn'],
    ['Bờ Hồ', 'Bờ sông Hàn'],
    ['bờ hồ', 'bờ sông Hàn'],
    ['Hoàn Kiếm', 'Hải Châu'],
    ['Showroom Xe Phố Cổ', 'Showroom Xe Sông Hàn'],
    ['Hà Nội', 'Đà Nẵng'],
  ],
  saigon: [
    ['Đại sứ quán', 'Tổng lãnh sự quán'],
    ['đại sứ quán', 'tổng lãnh sự quán'],
    ['sân bay Nội Bài', 'sân bay Tân Sơn Nhất'],
    ['Nội Bài', 'Tân Sơn Nhất'],
    ['Phố đi bộ Hàng Đào', 'Phố đi bộ Nguyễn Huệ'],
    ['phố đi bộ Hàng Đào', 'phố đi bộ Nguyễn Huệ'],
    ['Phố Hàng Gai', 'Đường Lê Lợi'],
    ['phố Hàng Gai', 'đường Lê Lợi'],
    ['Hàng Gai', 'Lê Lợi'],
    ['Phố Hàng Bông', 'Đường Pasteur'],
    ['Hàng Bông', 'Pasteur'],
    ['Hàng Đào', 'Nguyễn Huệ'],
    ['Đại lộ Tràng Tiền', 'Đường Tôn Đức Thắng'],
    ['Phố Tràng Tiền', 'Đường Tôn Đức Thắng'],
    ['Tràng Tiền', 'Tôn Đức Thắng'],
    ['Phố Hàng Khay', 'Đường Lê Duẩn'],
    ['Hàng Khay', 'Lê Duẩn'],
    ['Hồ Hoàn Kiếm', 'Sông Sài Gòn'],
    ['hồ Hoàn Kiếm', 'sông Sài Gòn'],
    ['Hồ Gươm', 'Sông Sài Gòn'],
    ['hồ Gươm', 'sông Sài Gòn'],
    ['Bờ Hồ', 'Bến Bạch Đằng'],
    ['bờ hồ', 'bờ sông'],
    ['Hoàn Kiếm', 'Quận 1'],
    ['Showroom Xe Phố Cổ', 'Showroom Xe Bến Thành'],
    ['Hà Nội', 'Sài Gòn'],
  ],
}
/** Directions that only fit the Old Quarter (applied before the street names). */
const DIRECTIONS: [string, string][] = [
  ['Đi vào ngõ giữa nhà mình và tiệm trà sữa, tới Trung tâm Đức ngữ ở cuối ngõ', 'Trung tâm Đức ngữ ở cùng dãy với nhà mình'],
  ['Trung tâm tiếng Đức trong ngõ', 'Trung tâm tiếng Đức gần nhà'],
  ['Tiệm Trà Sữa Phố Cổ (đầu phố, ', 'Tiệm trà sữa (quầy sọc hồng, '],
  ['Circle K góc ngõ Hàng Bông', 'Circle K'],
  ['(tầng 2, đầu phố Hàng Bông — ngõ bên cạnh tiệm trà sữa)', '(tầng 2, gần nhà)'],
  ['(biển LED nhấp nháy, bên kia ngõ Hàng Bông, đối diện văn phòng chị Mai)', '(xem bản đồ)'],
  ['đi vào ngõ Hàng Bông (cạnh tiệm trà sữa), cửa có cầu thang hẹp lên tầng 2', 'cùng phố với nhà mình, lên tầng 2'],
  ['Cuối phố phía tây (qua cây đa) → Tiệm ảnh Hùng', 'Tiệm ảnh (xem bản đồ)'],
  ['(phố Tràng Tiền, đại lộ phía bắc, gần Bưu điện)', '(xem bản đồ)'],
  ['Ngân hàng Phố Cổ (cuối phố phía tây)', 'Ngân hàng (xem bản đồ)'],
  ['Ngân hàng Phố Cổ', 'Ngân hàng'],
  ['(đầu phố Hàng Bông)', '(gần nhà)'],
  ['ở đầu phố Hàng Bông', 'gần đây'],
  ['(cuối phố phía tây)', '(xem bản đồ)'],
  ['Tiệm Trà Sữa Phố Cổ, đầu phố', 'Tiệm trà sữa'],
  ['Tiệm Trà Sữa Phố Cổ', 'Tiệm trà sữa'],
  ['Đình Hàng Gai', 'Đình Hàng\u00a0Gai (Hà\u00a0Nội)'],
]
const QUICK = /Phố Cổ|trong ngõ|tiệm trà sữa|phố phía tây|Hà Nội|Hàng (Gai|Bông|Đào|Khay)|Tràng Tiền|Nội Bài|[Hh]ồ (Gươm|Hoàn)|Hoàn Kiếm|[Bb]ờ [Hh]ồ|ại sứ quán|Xe Phố Cổ/

export function cityText(raw: string): string {
  // 1.51 the München names follow the German city (deCity.ts)
  const s = deText(raw, SCENES[useWorld.getState().scene].country === 'de')
  const city = currentCity()
  if (city === 'hanoi' || !QUICK.test(s)) return s
  let out = s
  for (const [from, to] of DIRECTIONS) if (out.includes(from)) out = out.split(from).join(to)
  for (const [from, to] of RENAME[city]) if (out.includes(from)) out = out.split(from).join(to)
  return out
}
setTextFilter(cityText)

// --- Moving between the cities ----------------------------------------------------------------------------------------

useWorld.subscribe((s, prev) => {
  if (s.scene === prev.scene) return
  if (isCityScene(s.scene)) {
    const city = cityOfScene(s.scene)
    if (getFlag('city.now') !== city) setFlag('city.now', city)
    if (!getFlag(`city.seen.${city}`)) setFlag(`city.seen.${city}`, true)
  } else if (s.scene === 'home' && getFlag('city.now') !== homeCity()) setFlag('city.now', homeCity())
})

const fmt = (m: number) => `${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ''}`

/** The domestic counter of the airport hall. */
function counter() {
  useUI.getState().openPanel({ type: 'domestic' })
  return true
}

export const flightsNow = () => {
  const h = useTime.getState().minutes / 60
  return h >= FLIGHT_HOURS[0] && h < FLIGHT_HOURS[1]
}

/** Buy a ticket and fly (panel ui/DomesticPanel.tsx). */
export function flyTo(to: CityId, opts: { fast?: boolean } = {}): boolean {
  const from = currentCity()
  const r = routeBetween(from, to)
  if (!r || useUI.getState().transition) return false
  if (opts.fast) return flyFast(to)
  if (useWorld.getState().scene !== 'airport') return false
  if (!flightsNow()) {
    say({ vi: `Hôm nay hết chuyến rồi — chuyến bay nội địa từ 5h đến 21h30.`, en: 'No more domestic flights today.' }, 'info')
    return false
  }
  const p = usePlayer.getState()
  if (p.currency !== 'VND' || p.money < r.fare) {
    playSfx('wrong')
    say({ vi: `Vé hết ${vnd(r.fare)}, bạn chưa đủ tiền.`, en: `The ticket is ${vnd(r.fare)}.` }, 'bad')
    return false
  }
  p.addMoney(-r.fare)
  playSfx('till')
  bumpFlag('stats.flights')
  useUI.getState().closePanel()
  const A = CITIES[from]
  const B = CITIES[to]
  travelTo(B.scene, 'airport', {
    minutes: CHECKIN_MIN + r.minutes,
    long: true,
    label: { vi: `✈ ${r.flight}: ${A.name.vi} → ${B.name.vi}`, en: `✈ ${r.flight}: ${A.name.en} → ${B.name.en}` },
    subtitle: { vi: `Bay ${fmt(r.minutes)} · hạ cánh ${B.airport.vi}`, en: `${r.minutes} min in the air` },
    onArrive: () => setFlag('city.now', to),
    onDone: () => say({ vi: `Chào mừng bạn đến ${B.name.vi}!`, en: `Welcome to ${B.name.en}!` }, 'good'),
  })
  useCutscene.getState().play({ kind: 'flight', from: { code: A.code, name: A.name }, to: { code: B.code, name: B.name } })
  return true
}

/** Scenes a "đi nhanh" ticket can leave from: anywhere in Vietnam except the journeys (planes, transit). */
export function canFlyFast(scene = useWorld.getState().scene): boolean {
  const def = SCENES[scene]
  return def.country === 'vn' && !def.journey && !getFlag('fly.boarded')
}

/** 1.53 a diamond "đi nhanh" ticket: from anywhere in Vietnam, any hour, no fare and no check-in queue. */
function flyFast(to: CityId): boolean {
  const from = currentCity()
  const r = routeBetween(from, to)
  if (!r) return false
  if (!canFlyFast()) {
    say({ vi: 'Vé đi nhanh chỉ dùng được khi đang ở Việt Nam.', en: 'Fast passes work in Vietnam only.' }, 'info')
    return false
  }
  if (!takeFastPass()) {
    say({ vi: 'Bạn chưa có vé đi nhanh — mua trong Cửa hàng kim cương.', en: 'No fast pass.' }, 'info')
    return false
  }
  playSfx('stamp')
  bumpFlag('stats.flights')
  useUI.getState().closePanel()
  const A = CITIES[from]
  const B = CITIES[to]
  travelTo(B.scene, 'airport', {
    minutes: r.minutes,
    long: true,
    label: { vi: `✈ Đi nhanh: ${A.name.vi} → ${B.name.vi}`, en: `✈ Fast pass: ${A.name.en} → ${B.name.en}` },
    subtitle: { vi: `Bay ${fmt(r.minutes)} · hạ cánh ${B.airport.vi}`, en: `${r.minutes} min in the air` },
    onArrive: () => setFlag('city.now', to),
    onDone: () => say({ vi: `Chào mừng bạn đến ${B.name.vi}!`, en: `Welcome to ${B.name.en}!` }, 'good'),
  })
  useCutscene.getState().play({ kind: 'flight', from: { code: A.code, name: A.name }, to: { code: B.code, name: B.name } })
  return true
}

/** The travel hotel: sleep until the morning in a city where you have no home. */
function hotel() {
  if (currentCity() === homeCity() && !getFlag('de.arrived')) {
    say({ vi: 'Nhà mình ở ngay thành phố này mà — về nhà ngủ cho ấm!', en: 'Your home is in this city — sleep there!' }, 'info')
    return false
  }
  const h = useTime.getState().minutes / 60
  if (h >= 5 && h < 18) {
    say({ vi: `Nhận phòng từ 18h. Một đêm ${vnd(HOTEL_PRICE)}.`, en: 'Check-in from 18:00.' }, 'info')
    return false
  }
  const p = usePlayer.getState()
  if (p.currency !== 'VND' || p.money < HOTEL_PRICE) {
    say({ vi: `Một đêm ${vnd(HOTEL_PRICE)} — bạn chưa đủ tiền.`, en: 'Not enough money.' }, 'bad')
    return false
  }
  p.addMoney(-HOTEL_PRICE)
  playSfx('door')
  bumpFlag('stats.hotel')
  runAction('home.sleep')
  return true
}

registerActions({
  'city.counter': counter,
  'city.fly': (to) => {
    const c = asCity(to)
    return c ? flyTo(c) : false
  },
  'city.hotel': hotel,
})

registerTests({
  'city.atHome': () => currentCity() === homeCity(),
  'city.allSeen': () => CITY_IDS.every((c) => !!getFlag(`city.seen.${c}`) || homeCity() === c || currentCity() === c),
})
