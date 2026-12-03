import type { Lane } from '../../components/npc/Traffic'
import { doorsOf, type Rect, type Row } from './rows'

/**
 * 1.50 Đà Nẵng (scene `danang`). x → east, z → south.
 *
 *   west: Hải Châu (home, German centre, offices, Chợ Hàn, Nhà thờ Con Gà, Asia Park) │ sông Hàn │ east: Sơn Trà hill with
 *   chùa Linh Ứng (north), An Thượng, Ngũ Hành Sơn (south), Võ Nguyên Giáp beach road, Mỹ Khê beach, the sea.
 *   Bà Nà (Cầu Vàng) lies far north (z −230…−180), reached by the cable car.
 */
export const DN = { minX: -76, maxX: 76, minZ: -104, maxZ: 74 }
/** Nguyễn Văn Linh → Cầu Rồng → Võ Văn Kiệt (the road dives into an underpass at x 38). */
export const AVE = { z0: -8, z1: 8, x1: 38 }
export const AVE_LANES: Lane[] = [
  { z: 2.9, dir: 1, range: [-112, 40] },
  { z: 6.0, dir: 1, range: [-112, 40] },
  { z: -2.9, dir: -1, range: [-112, 40] },
  { z: -6.0, dir: -1, range: [-112, 40] },
]
export const RIVER = { x0: -8, x1: 16 }
export const PROM_W: Rect = { x0: -22, x1: -8, z0: DN.minZ, z1: DN.maxZ }
export const PROM_E: Rect = { x0: 16, x1: 24, z0: DN.minZ, z1: DN.maxZ }
/** Cầu Sông Hàn (walkers only, the cable-stayed swing bridge). */
export const HAN_BRIDGE = { z0: -80, z1: -72 }
export const LOVE = { x0: 7, x1: 16, z0: -27, z1: -19 }
export const CARP = { x: 20, z: -34 }
export const MARINA = { z0: -62, z1: -40 }

/** Võ Nguyên Giáp, the beach road. */
export const BEACH_ROAD = { x0: 47, x1: 55 }
export const BEACH_LANES: Lane[] = [
  { z: 49, dir: 1, axis: 'z', range: [-150, 128] },
  { z: 53, dir: -1, axis: 'z', range: [-150, 128] },
]
export const SAND = { x0: 59, x1: 84 }
export const SEA_X = 76

export const MARKET = { x: -36, z: -54, w: 22, d: 14 }
export const CHURCH = { x: -59, z: -57 }
export const CABLE = { x: -72, z: -58, w: 7, d: 8 }
export const ADMIN = { x: -62, z: -84, r: 8 }
export const NOVOTEL = { x: -36, z: -95 }
export const HUNG_VUONG: Rect = { x0: -76, x1: -22, z0: -46, z1: -32 }
export const CHAM = { x: -30, z: 23, w: 14, d: 11 }
export const ASIA: Rect = { x0: -76, x1: -23, z0: 41, z1: 74 }
export const WHEEL = { x: -60, z: 64 }

export const LINH_UNG = { x: 35, z: -90 }
export const SON_TRA: Rect = { x0: 24, x1: 46, z0: -104, z1: -66 }
export const MARBLE: Rect = { x0: 24, x1: 45, z0: 41, z1: 74 }

/** Bà Nà, up in the clouds (its own piece of ground). */
export const BANA = { minX: -38, maxX: 38, minZ: -214, maxZ: -180, gardenZ: -197, hands: [-13, 13] as [number, number] }
/** The golden deck: an arc from east to west; z of its middle line at x. */
export const deckZ = (x: number) => -202 - 6 * (1 - (x / 32) ** 2)

const L = (id: string, at: number, w: number, title: string, sub: string, bg: string, fg: string, extra: object = {}) => ({ id, at, w, title, sub, bg, fg, ...extra })

export const DN_ROWS: Row[] = [
  {
    id: 'w1', axis: 'x', a0: -76, a1: -23, front: -14, face: 1, depth: 9, seed: 901,
    lots: [
      L('home', -27, 5, 'NHÀ MÌNH', 'Số 12 Nguyễn Văn Linh', '#c8322b', '#ffe08a', { style: 'tube', wall: '#9fd6e8', floors: 3 }),
      L('taphoa', -33, 5.4, 'TẠP HÓA CÔ LIÊN', 'Bia · Nước ngọt · Mì tôm', '#d4473b', '#ffe08a'),
      L('center', -40, 7, 'TRUNG TÂM ĐỨC NGỮ', 'Deutschkurse A1 · A2 · B1 — Thầy Minh', '#3f7d5c', '#ffffff', { style: 'colonial', wall: '#f2c46d', floors: 2 }),
      L('mai', -47.2, 5.6, 'TƯ VẤN DU HỌC MAI ANH', 'Tầng 2 · Du học & học nghề Đức', '#2f6fb0', '#ffffff', { wall: '#f3d9c4' }),
      L('hoangKim', -53.4, 5.4, 'HOÀNG KIM', 'BAO VISA 100% · BAY NGAY', '#1a1a22', '#ffd23f', { style: 'modern' }),
      L('circleK', -59.4, 5.4, 'CIRCLE K', 'Cửa hàng tiện lợi · 24/7', '#d4202a', '#ffffff', { style: 'modern' }),
      L('bank', -66.2, 7, 'NGÂN HÀNG SÔNG HÀN', 'Đổi ngoại tệ · Tiết kiệm · ATM', '#1f6f5c', '#fff6d8', { style: 'modern', floors: 5 }),
      L('photo', -73, 5, 'TIỆM ẢNH BIỂN XANH', 'Ảnh thẻ · Ảnh visa lấy ngay', '#3f5f8f', '#ffffff'),
    ],
  },
  {
    id: 'w2', axis: 'x', a0: -76, a1: -23, front: -32, face: -1, depth: 9, seed: 911,
    lots: [
      L('miQuang', -28, 6.4, 'MÌ QUẢNG BÀ MUA', 'Mì Quảng gà · tôm · ếch', '#c8322b', '#ffe08a', { style: 'tubeTiled', wall: '#f6d6a8' }),
      L('banhXeo', -36, 6.4, 'BÁNH XÈO BÀ DƯỠNG', 'Bánh xèo · Nem lụi · Bò lá lốt', '#2f6b4f', '#ffe7a8', { style: 'tubeTiled', wall: '#f2c46d' }),
      L('notary', -44, 5.6, 'VĂN PHÒNG CÔNG CHỨNG', 'Sao y · Dịch thuật công chứng', '#2c5aa0', '#ffffff', { style: 'modern' }),
      L('pharmacy', -51, 5.4, 'NHÀ THUỐC', 'Thuốc tây · Tư vấn miễn phí', '#1f8f5c', '#ffffff'),
      L('tailor', -58, 5.4, 'TIỆM MAY ÁO DÀI', 'May đo · Lấy ngay trong ngày', '#b0487a', '#ffffff'),
      L('aps', -66, 6, 'VĂN PHÒNG APS', 'Akademische Prüfstelle', '#2a3240', '#ffd76a', { style: 'modern', floors: 4 }),
    ],
  },
  {
    id: 'w6', axis: 'x', a0: -76, a1: -38, front: 14, face: -1, depth: 9, seed: 921,
    lots: [
      L('hotel', -44, 9, 'KHÁCH SẠN SÔNG HÀN', 'Hotel · Phòng view cầu Rồng', '#6b4a8a', '#fff3c4', { style: 'hotel', floors: 7 }),
      L('showroom', -57, 10, 'SHOWROOM XE SÔNG HÀN', 'Xe số · Tay ga · Ô tô', '#d4473b', '#ffffff', { style: 'modern', floors: 2 }),
    ],
  },
  { id: 'w7', axis: 'x', a0: -76, a1: -38, front: 32, face: 1, depth: 9, seed: 931 },
  { id: 'w8', axis: 'x', a0: -76, a1: -50, front: -96, face: 1, depth: 7, seed: 941 },
  {
    id: 'e1', axis: 'x', a0: 25, a1: 44, front: -14, face: 1, depth: 9, seed: 951,
    lots: [L('haiSan', 39, 8.4, 'HẢI SẢN MỸ KHÊ', 'Tôm · Cua · Mực · Nghêu hấp', '#2f8c9f', '#ffffff', { style: 'modern', wall: '#e9f4f6', floors: 3 })],
  },
  { id: 'e2', axis: 'x', a0: 25, a1: 44, front: -32, face: -1, depth: 9, seed: 961, lots: [L('b-ks', 36, 8, 'KHÁCH SẠN BIỂN ĐÔNG', '★★★★ · Hồ bơi tầng thượng', '#2f4f8f', '#ffffff', { style: 'hotel', floors: 8 })] },
  { id: 'e3', axis: 'x', a0: 25, a1: 44, front: -44, face: 1, depth: 9, seed: 971, lots: [L('b-cf', 31, 6, 'CÀ PHÊ MUỐI', 'Cà phê muối · Trà đào', '#5b3a2a', '#ffe7b0', { wall: '#f6ead0' })] },
  { id: 'e3b', axis: 'x', a0: 25, a1: 44, front: -62, face: -1, depth: 9, seed: 975 },
  { id: 'e4', axis: 'x', a0: 25, a1: 44, front: 14, face: -1, depth: 8, seed: 981, lots: [L('b-hs', 34, 8, 'AN THƯỢNG HOMESTAY', 'Rooms · Bike · Surf', '#2f8c7f', '#ffffff', { style: 'hotel', floors: 6 })] },
  { id: 'e5', axis: 'x', a0: 25, a1: 44, front: 30, face: 1, depth: 8, seed: 991, lots: [L('b-sf', 30, 6, 'SURF SHOP', 'Ván lướt · Đồ bơi', '#f39a2b', '#ffffff', { wall: '#bfe6f2' }), L('b-kem', 38, 6, 'KEM BƠ CÔ VÂN', 'Kem bơ · Chè Thái', '#5f9e57', '#fffbe0', { wall: '#d9ecd0' })] },
]

export const DN_DOORS = doorsOf(DN_ROWS)
/** Xe ôm stand, tea kiosk, airport shuttle, petrol pump. */
export const DN_SPOTS = { xeOm: { x: -31, z: -10.4 }, tea: { x: -50, z: -10.6 }, airport: { x: -70, z: 11 }, gas: { x: -70, z: 10.6 } }
