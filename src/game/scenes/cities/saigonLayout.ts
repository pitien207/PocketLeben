import type { Lane } from '../../components/npc/Traffic'
import { doorsOf, type Rect, type Row } from './rows'

/**
 * 1.50 TP. Hồ Chí Minh (scene `saigon`). x → east, z → south.
 *
 *   z −102  Dinh Độc Lập · Nhà thờ Đức Bà · Bưu điện · Hồ Con Rùa
 *   z −61   ══ Lê Duẩn ══
 *   z −43   Ủy ban (City Hall) · Thảo Cầm Viên (east)
 *   z −20   Chợ Bến Thành (west) · home row · Nhà hát Thành phố
 *   z 0     ══ Lê Lợi ══ (phố đi bộ Nguyễn Huệ crosses it)
 *   z 25    Bùi Viện (west) · Chung cư cà phê · Bitexco · chùa Bà Thiên Hậu
 *   z 45    ══ Tôn Đức Thắng ══ · bến Bạch Đằng, Bến Nhà Rồng
 *   z 62+   sông Sài Gòn, Thủ Thiêm, Landmark 81
 */
export const SG = { minX: -76, maxX: 76, minZ: -102, maxZ: 61 }
export const LE_DUAN = { z0: -66, z1: -56 }
export const LE_LOI = { z0: -5.5, z1: 5.5 }
export const TON_DUC_THANG = { z0: 40, z1: 50 }
const two = (z0: number, z1: number): Lane[] => {
  const w = (z1 - z0) / 4
  return [
    { z: z1 - w * 0.6, dir: 1 },
    { z: z1 - w * 1.5, dir: 1 },
    { z: z0 + w * 0.6, dir: -1 },
    { z: z0 + w * 1.5, dir: -1 },
  ]
}
export const LE_DUAN_LANES = two(LE_DUAN.z0, LE_DUAN.z1)
export const LE_LOI_LANES = two(LE_LOI.z0, LE_LOI.z1)
export const TDT_LANES = two(TON_DUC_THANG.z0, TON_DUC_THANG.z1)
export const ROAD_WRAP_SG = 100

export const NGUYEN_HUE: Rect = { x0: -9, x1: 9, z0: -36, z1: 40 }
export const CITY_HALL = { x: 0, z: -43, w: 30, d: 14 }
export const BEN_THANH = { x: -60, z: -23, w: 27, d: 18 }
export const OPERA = { x: 44, z: -17, w: 18, d: 15 }
export const DINH = { x: -52, z: -93, w: 34, d: 9 }
export const DINH_LAWN: Rect = { x0: -72, x1: -33, z0: -87, z1: -70 }
export const CATHEDRAL = { x: 3, z: -86 }
export const POST = { x: 33, z: -80, w: 22, d: 12 }
export const BOOK_STREET: Rect = { x0: -29, x1: -10, z0: -84, z1: -71 }
export const TURTLE = { x: 62, z: -84, r: 9.5 }
export const ZOO: Rect = { x0: 55, x1: 76, z0: -51, z1: -26 }
export const BITEXCO = { x: 64, z: 18, r: 7 }
export const CAFE_FLATS = { x: 12, z0: 19, z1: 36, d: 9 }
export const BUI_VIEN: Rect = { x0: -76, x1: -11, z0: 25, z1: 38 }
export const TEMPLE = { x: 54, z: 33, w: 13, d: 8 }
export const NHA_RONG = { x: -61, z: 55.5, w: 22, d: 8 }
export const RIVER_Z = 62
export const PIER = { x0: -4, x1: 4, z1: 70 }
export const TRAN_HUNG_DAO = { x: 24, z: 55.5 }
export const METRO = { x: -44.6, z: -9.6 }

const L = (id: string, at: number, w: number, title: string, sub: string, bg: string, fg: string, extra: object = {}) => ({ id, at, w, title, sub, bg, fg, ...extra })

export const SG_ROWS: Row[] = [
  {
    id: 'r1', axis: 'x', a0: -42, a1: -11, front: -9.5, face: 1, depth: 9, seed: 701,
    lots: [
      L('home', -14.5, 5, 'NHÀ MÌNH', 'Số 12 Lê Lợi', '#c8322b', '#ffe08a', { style: 'tube', wall: '#f7d488', floors: 4 }),
      L('taphoa', -20.5, 5.4, 'TẠP HÓA CÔ LIÊN', 'Bia · Nước ngọt · Mì tôm', '#d4473b', '#ffe08a'),
      L('center', -27.5, 7, 'TRUNG TÂM ĐỨC NGỮ', 'Deutschkurse A1 · A2 · B1 — Thầy Minh', '#3f7d5c', '#ffffff', { style: 'colonial', wall: '#f2c46d', floors: 2 }),
      L('mai', -34.6, 5.4, 'TƯ VẤN DU HỌC MAI ANH', 'Tầng 2 · Du học & học nghề Đức', '#2f6fb0', '#ffffff', { wall: '#f3d9c4' }),
    ],
  },
  {
    id: 'r1e', axis: 'x', a0: 11, a1: 33, front: -9.5, face: 1, depth: 9, seed: 711,
    lots: [
      L('circleK', 14.2, 5.4, 'CIRCLE K', 'Cửa hàng tiện lợi · 24/7', '#d4202a', '#ffffff', { style: 'modern' }),
      L('bank', 21, 7, 'NGÂN HÀNG BẾN THÀNH', 'Đổi ngoại tệ · Tiết kiệm · ATM', '#1f6f5c', '#fff6d8', { style: 'modern', floors: 6 }),
      L('photo', 28.4, 5.4, 'TIỆM ẢNH SÀI GÒN XƯA', 'Ảnh thẻ · Ảnh visa lấy ngay', '#3f5f8f', '#ffffff'),
    ],
  },
  {
    id: 'r1f', axis: 'x', a0: 55, a1: 76, front: -9.5, face: 1, depth: 9, seed: 721,
    lots: [
      L('hotel', 60, 8, 'KHÁCH SẠN ĐỒNG KHỞI', 'Hotel · Phòng view thành phố', '#6b4a8a', '#fff3c4', { style: 'hotel', floors: 8 }),
      L('showroom', 70.4, 9.6, 'SHOWROOM XE BẾN THÀNH', 'Xe số · Tay ga · Ô tô', '#d4473b', '#ffffff', { style: 'modern', floors: 2 }),
    ],
  },
  {
    id: 'r2', axis: 'x', a0: -42, a1: -11, front: -27.5, face: -1, depth: 9, seed: 731,
    lots: [
      L('notary', -15, 5.6, 'VĂN PHÒNG CÔNG CHỨNG', 'Sao y · Dịch thuật công chứng', '#2c5aa0', '#ffffff', { style: 'modern' }),
      L('pharmacy', -22, 5.4, 'NHÀ THUỐC', 'Thuốc tây · Tư vấn miễn phí', '#1f8f5c', '#ffffff'),
      L('tailor', -29, 5.4, 'TIỆM MAY ÁO DÀI', 'May đo · Lấy ngay trong ngày', '#b0487a', '#ffffff'),
      L('aps', -36.5, 6, 'VĂN PHÒNG APS', 'Akademische Prüfstelle', '#2a3240', '#ffd76a', { style: 'modern', floors: 5 }),
    ],
  },
  {
    id: 'r2e', axis: 'x', a0: 11, a1: 33, front: -27.5, face: -1, depth: 9, seed: 741,
    lots: [
      L('hoangKim', 15, 5.4, 'HOÀNG KIM', 'BAO VISA 100% · BAY NGAY', '#1a1a22', '#ffd23f', { style: 'modern' }),
      L('b-pq', 24, 6, 'BÚN BÒ HUẾ', 'Giò heo · Chả cua', '#c8322b', '#ffe08a'),
    ],
  },
  { id: 'r3', axis: 'x', a0: -42, a1: -18, front: -36, face: 1, depth: 7, seed: 751 },
  { id: 'r3b', axis: 'x', a0: -42, a1: -18, front: -50, face: -1, depth: 7, seed: 755 },
  { id: 'r3e', axis: 'x', a0: 18, a1: 51, front: -36, face: 1, depth: 7, seed: 761, lots: [L('b-dk', 34, 9, 'ĐỒNG KHỞI PLAZA', 'Thời trang · Lụa · Quà lưu niệm', '#8a6a1f', '#fff6d8', { style: 'modern', floors: 5 })] },
  { id: 'r3eb', axis: 'x', a0: 18, a1: 51, front: -50, face: -1, depth: 7, seed: 765 },
  {
    id: 'r5', axis: 'x', a0: -76, a1: -11, front: 9.5, face: -1, depth: 8, seed: 771,
    lots: [
      L('comTam', -16, 6.4, 'CƠM TẤM BA GHIỀN', 'Sườn bì chả · Trứng ốp la', '#c8322b', '#ffe08a', { wall: '#f6d6a8' }),
      L('banhMiSg', -24.5, 6, 'BÁNH MÌ HÒA MÃ', 'Bánh mì chảo · Pate · Xíu mại', '#f4c04e', '#5b3a1a', { wall: '#fff0d0' }),
      L('b-vape', -55, 6, 'KARAOKE ĐÊM SÀI GÒN', 'Phòng lạnh · Loa xịn', '#c2185b', '#ffd1e8', { style: 'hotel' }),
    ],
  },
  { id: 'r6', axis: 'x', a0: -76, a1: -11, front: 25, face: 1, depth: 7, seed: 781, lots: [L('b-bar1', -20, 6, 'SAIGON BEER CLUB', 'Bia tươi · DJ mỗi đêm', '#1a1a22', '#ff4fa0', { style: 'modern' }), L('b-bar2', -34, 6, 'BÙI VIỆN HOSTEL', 'Backpackers · 24/7', '#2f8c7f', '#ffffff', { style: 'hotel' }), L('b-bar3', -49, 6, 'ỐC ĐÊM', 'Ốc len xào dừa · Sò điệp', '#f39a2b', '#ffffff')] },
  {
    id: 'r5e', axis: 'x', a0: 11, a1: 50, front: 9.5, face: -1, depth: 8, seed: 791,
    lots: [L('caPheVot', 16, 5.6, 'CÀ PHÊ VỢT', 'Cà phê vợt · Bạc xỉu · Từ 1954', '#5b3a2a', '#ffe7b0', { style: 'tubeTiled', wall: '#e9c9a0' }), L('b-tiem', 26, 6, 'TIỆM VẢI SOÁI KÌNH LÂM', 'Lụa · Gấm · Vải áo dài', '#b0487a', '#ffffff')],
  },
  { id: 'r6e', axis: 'x', a0: 24, a1: 45, front: 31, face: 1, depth: 8, seed: 795, lots: [L('b-nt', 34, 8, 'NHÀ HÀNG BẾN NGHÉ', 'Cơm niêu · Cá lóc nướng trui', '#8a3b1f', '#ffe7b0', { style: 'colonial' })] },
]
export const SG_DOORS = doorsOf(SG_ROWS)
export const SG_SPOTS = { xeOm: { x: -22, z: 7.6 }, tea: { x: 6, z: 14 }, airport: { x: -70, z: 7.6 }, gas: { x: -68, z: 7.4 } }
