import { CITY_PLACES } from '../../data/cityPlaces'
import type { CityId } from '../../data/cities'
import { CITY_EATERIES, CITY_EATERY_IDS } from '../../data/cityEateries'
import { EATERY_DEFS, EATERY_IDS } from '../../data/eateries'
import { BA_TRIEU, BUILDINGS, OZ, ROW_FRONT } from '../scenes/HangKhay/layout'
import { EATERIES, EAST, eateryKerb, LAKE, NORTH, SOUTH } from '../scenes/VietnamStreet/layout'
import { DN_DOORS } from '../scenes/cities/danangLayout'
import { SG_DOORS } from '../scenes/cities/saigonLayout'
import type { Door } from '../scenes/cities/rows'

/**
 * 1.40 Grab in the open city (systems/grab.ts): every place a fare can start or end — on the pavement or the kerb in
 * front of it, where a scooter can stop. Coordinates come from the layouts, so the stops follow the buildings.
 * `food` = an eatery (pick-up of food orders, only while it is open), `post` = the post office (parcels).
 * Every stop must stay reachable on two wheels: the headless test (scratchpad v140.mjs) checks them all.
 */

export interface GrabStop {
  id: string
  /** Shown in the app: "Nhà thờ Lớn", "Số 18 Hàng Gai"… */
  name: string
  x: number
  z: number
  /** Area for the distance estimate: north of the lake (old quarter) or south (Hàng Khay). */
  side: 'north' | 'south'
  food?: string
  post?: boolean
  /** 1.53 Lieferfix kitchens (deliveryStops.ts): opening hours [from, to). */
  open?: [number, number]
}

const N = (id: string, name: string, x: number, z: number, extra: Partial<GrabStop> = {}): GrabStop => ({ id, name, x, z, side: 'north', ...extra })
const S = (id: string, name: string, x: number, z: number, extra: Partial<GrabStop> = {}): GrabStop => ({ id, name, x, z, side: 'south', ...extra })

const { rowB, rowC, rowC2, rowD, plaza, walk } = NORTH
/** Kerbside lines of each street (pavement, about a metre from the house fronts or the kerb). */
const HANG_GAI = -2.6
const DAO_B = rowB.front - 1.6
const DAO_C = rowC.front + 1.6
const AVE_C2 = rowC2.front - 2.2
const AVE_D = rowD.front + 2.2
const KHAY = ROW_FRONT - 2.2

const eateryStops: GrabStop[] = EATERY_IDS.map((id) => {
  const k = eateryKerb(EATERIES[id], id === 'pho' ? 2.8 : 2.6)
  return N(`food-${id}`, EATERY_DEFS[id].name.vi, k.x, k.z, { food: id })
})

const restaurant = BUILDINGS.find((b) => b.id === 'restaurant')!

export const GRAB_STOPS: GrabStop[] = [
  ...eateryStops,
  S('food-nhaHang', CITY_PLACES.restaurant.name.vi, restaurant.x, KHAY, { food: 'nhaHang' }),
  N('post', 'Bưu điện Bờ Hồ', 12, AVE_D, { post: true }),
  // Landmarks north of the lake
  N('church', 'Nhà thờ Lớn', walk.x0 + 2.6, (walk.z0 + walk.z1) / 2 + 3.2),
  N('fountain', 'Quảng trường đài phun nước', plaza.fountain.x, rowC.front - 2.2),
  N('ngocSon', 'Cổng đền Ngọc Sơn', 13.2, 12 + SOUTH),
  N('market', 'Chợ đêm phố cổ', 23.5, EAST.market.z - 2.2),
  N('teaShop', 'Tiệm Trà Sữa Phố Cổ', 4.5, 0.6),
  N('circleK', 'Circle K Hàng Bông', 15.2, -2.2),
  N('dinh', 'Đình Hàng Gai', 20, HANG_GAI),
  N('bookshop', 'Hiệu sách cũ', 32, HANG_GAI),
  N('maiOffice', 'Văn phòng du học Mai Anh', 11.0, -10.6),
  N('bank', 'Ngân hàng Hàng Gai', -44.5, HANG_GAI),
  N('photo', 'Tiệm ảnh Hàng Gai', -34.9, HANG_GAI),
  N('notary', 'Văn phòng công chứng', -20, DAO_C),
  N('pharmacy', 'Nhà thuốc Hàng Đào', 28.2, DAO_C),
  N('showroom', 'Showroom Xe Phố Cổ', -16, AVE_D),
  N('aps', 'Văn phòng APS', -4, AVE_D),
  N('lakePark', 'Vườn hoa Lý Thái Tổ', (LAKE.east + LAKE.path) / 2, 44),
  // Homes north of the lake
  N('home-hg18', 'Số 18 Hàng Gai', -47.6, HANG_GAI),
  N('home-hg52', 'Số 52 Hàng Gai', 27.6, HANG_GAI),
  N('home-hd7', 'Số 7 Hàng Đào', -36.5, DAO_B),
  N('home-hd23', 'Số 23 Hàng Đào', -7.5, DAO_B),
  N('home-hd40', 'Số 40 Hàng Đào', 26, DAO_B),
  N('home-hd15', 'Số 15 Hàng Đào', -2, DAO_C),
  N('home-tt9', 'Số 9 Tràng Tiền', -40, AVE_C2),
  N('home-tt24', 'Số 24 Tràng Tiền', 1, AVE_C2),
  N('home-tt31', 'Số 31 Tràng Tiền', 29, AVE_D),
  N('home-tt12', 'Số 12 Tràng Tiền', -50, AVE_D),
  // South of the lake: Hàng Khay, Bà Triệu
  S('lakeSouth', 'Bờ hồ phía Hàng Khay', -20, OZ + 2.6),
  ...BUILDINGS.filter((b) => b.id && b.id !== 'restaurant' && b.face === 'north').map((b) => S(`city-${b.id}`, CITY_PLACES[b.id!].name.vi, b.x, KHAY)),
  S('hospital', CITY_PLACES.hospital.name.vi, BA_TRIEU.px1 - 0.8, OZ + 40),
  S('police', CITY_PLACES.police.name.vi, BA_TRIEU.px1 - 0.8, OZ + 53.2),
  S('library', CITY_PLACES.library.name.vi, BA_TRIEU.px1 - 0.8, OZ + 59.6),
  S('school', CITY_PLACES.school.name.vi, BA_TRIEU.px0 + 0.8, OZ + 35.2),
  S('home-bt14', 'Số 14 Bà Triệu', BA_TRIEU.px0 + 0.8, OZ + 50),
  S('home-hk6', 'Số 6 Hàng Khay', -45.5, KHAY),
]

/** 1.50 stops of the other cities: the doors and the squares (all reachable on two wheels). */
const doorStop = (id: string, name: string, d: Door, extra: Partial<GrabStop> = {}): GrabStop => ({ id, name, x: d.x + Math.sin(d.yaw) * 1.3, z: d.z + Math.cos(d.yaw) * 1.3, side: 'north', ...extra })
const foods = (doors: Record<string, Door>) => CITY_EATERY_IDS.filter((id) => doors[id]).map((id) => doorStop(`food-${id}`, CITY_EATERIES[id].name.vi, doors[id], { food: id }))
const P = (id: string, name: string, x: number, z: number, extra: Partial<GrabStop> = {}): GrabStop => ({ id, name, x, z, side: 'north', ...extra })
const DN_STOPS: GrabStop[] = [
  ...foods(DN_DOORS),
  P('post', 'Bưu cục Bạch Đằng', -20, 13, { post: true }),
  doorStop('bank', 'Ngân hàng Sông Hàn', DN_DOORS.bank), doorStop('center', 'Trung tâm Đức ngữ', DN_DOORS.center), doorStop('circleK', 'Circle K', DN_DOORS.circleK), doorStop('notary', 'Văn phòng công chứng', DN_DOORS.notary), doorStop('pharmacy', 'Nhà thuốc', DN_DOORS.pharmacy), doorStop('hotel', 'Khách sạn Sông Hàn', DN_DOORS.hotel), doorStop('showroom', 'Showroom Xe Sông Hàn', DN_DOORS.showroom),
  P('choHan', 'Chợ Hàn', -36, -43.4), P('conGa', 'Nhà thờ Con Gà', -59, -44), P('hanhChinh', 'Tòa nhà Hành chính', -62, -70.6), P('songHan', 'Cầu Sông Hàn', -11, -70), P('asia', 'Asia Park', -50, 38), P('cham', 'Bảo tàng Chăm', -20.4, 22), P('bachDang', 'Phố đi bộ Bạch Đằng', -15, 40),
  P('caChep', 'Tượng cá chép', 22.6, -30), P('cauRong', 'Đầu cầu Rồng', 21, 11.4), P('anThuong', 'Phố An Thượng', 32, 36), P('nguHanh', 'Ngũ Hành Sơn', 34, 43), P('linhUng', 'Chùa Linh Ứng', 34.6, -71), P('myKhe', 'Biển Mỹ Khê', 57, 18), P('myKhe2', 'Bãi thuyền thúng', 57, -30), P('home-vnb', 'Số 88 Võ Nguyên Giáp', 45.6, -46), P('home-hv', 'Số 15 Hùng Vương', -70, -42), P('home-29', 'Số 40 đường 2/9', -56, 36),
]
const SG_STOPS: GrabStop[] = [
  ...foods(SG_DOORS),
  P('post', 'Bưu điện Trung tâm', 33, -70, { post: true }),
  doorStop('bank', 'Ngân hàng Bến Thành', SG_DOORS.bank), doorStop('center', 'Trung tâm Đức ngữ', SG_DOORS.center), doorStop('circleK', 'Circle K', SG_DOORS.circleK), doorStop('notary', 'Văn phòng công chứng', SG_DOORS.notary), doorStop('pharmacy', 'Nhà thuốc', SG_DOORS.pharmacy), doorStop('hotel', 'Khách sạn Đồng Khởi', SG_DOORS.hotel), doorStop('showroom', 'Showroom Xe Bến Thành', SG_DOORS.showroom), doorStop('aps', 'Văn phòng APS', SG_DOORS.aps),
  P('benThanh', 'Chợ Bến Thành', -52, -8.6), P('ducBa', 'Nhà thờ Đức Bà', 3, -68.6), P('dinh', 'Dinh Độc Lập', -52, -68.4), P('turtle', 'Hồ Con Rùa', 62, -69.6), P('ubnd', 'UBND Thành phố', 6, -33), P('opera', 'Nhà hát Thành phố', 44, -7.4), P('zoo', 'Thảo Cầm Viên', 66, -24.4), P('bitexco', 'Bitexco', 64, 28), P('buiVien', 'Bùi Viện', -30, 33), P('nhaRong', 'Bến Nhà Rồng', -46, 56), P('bachDang', 'Bến Bạch Đằng', 8, 59), P('chuaBa', 'Chùa Bà Thiên Hậu', 49, 38.8), P('home-nh', 'Số 60 Nguyễn Huệ', 6.4, 38), P('home-ltt', 'Số 21 Lê Thánh Tôn', -30, -30), P('home-ld', 'Số 5 Lê Duẩn', 30, -53.4), P('home-bv', 'Số 144 Bùi Viện', -66, 31), P('home-tdt', 'Số 12 Tôn Đức Thắng', 70, 38.6),
]
export const grabStopsOf = (city: CityId): GrabStop[] => (city === 'danang' ? DN_STOPS : city === 'saigon' ? SG_STOPS : GRAB_STOPS)

export const STOP_BY_ID = Object.fromEntries(GRAB_STOPS.map((s) => [s.id, s])) as Record<string, GrabStop>

/** The east lake path joins the two halves (the lake is in between). */
const GATE_N = { x: (LAKE.east + LAKE.path) / 2, z: LAKE.north + 1.5 }
const GATE_S = { x: (LAKE.east + LAKE.path) / 2, z: LAKE.south + 4 }

/**
 * Road distance estimate in metres: streets are a grid, so the straight line × 1.3; between the two sides of the
 * lake the way goes round by the east path.
 */
export function roadDist(a: { x: number; z: number; side?: 'north' | 'south' }, b: { x: number; z: number; side?: 'north' | 'south' }, city: CityId | 'de' = 'hanoi') {
  if (city !== 'hanoi') return Math.hypot(a.x - b.x, a.z - b.z) * 1.3
  const sideOf = (p: { z: number; side?: 'north' | 'south' }) => p.side ?? (p.z > LAKE.south - 2 ? 'south' : 'north')
  const d = (p: { x: number; z: number }, q: { x: number; z: number }) => Math.hypot(p.x - q.x, p.z - q.z)
  const sa = sideOf(a)
  const sb = sideOf(b)
  // On the east path itself both sides are close
  const onPath = (p: { x: number; z: number }) => p.x > LAKE.east - 1 && p.z > LAKE.north && p.z < LAKE.south
  if (sa === sb || onPath(a) || onPath(b)) return d(a, b) * 1.3
  const [n, s] = sa === 'north' ? [a, b] : [b, a]
  return (d(n, GATE_N) + d(GATE_N, GATE_S) + d(GATE_S, s)) * 1.15
}
