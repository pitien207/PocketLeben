import type { MapLabel, MapRect, SceneMap } from '../maps'
import { busLineOf, busStopsIn, uLinesAt, uPlacesIn } from '../../../data/transit'
import { rowRect, type Row } from './rows'
import * as D from './danangLayout'
import * as S from './saigonLayout'
import * as B from './berlinLayout'
import * as H from './hamburgLayout'

/** 1.50 The big map of Đà Nẵng and TP.HCM, drawn from the same numbers as the 3D city. */
const ROAD = '#9aa3b2'
const LINE = '#f6f1e7'
const WATER = '#8cc2bb'
const rows = (list: Row[]): MapRect[] => list.map((r, i) => ({ ...rowRect(r), color: ['#ecd9b4', '#f2c46d', '#e6cfa6', '#f0d3b8'][i % 4] }))
/** Named lots: shown from a closer zoom on. */
const SHORT: Record<string, string> = { autohaus: 'Cửa hàng xe', home: 'Nhà mình', center: 'Trung tâm Đức ngữ', mai: 'VP Mai Anh', hoangKim: 'Hoàng Kim', circleK: 'Circle K', bank: 'Ngân hàng', photo: 'Tiệm ảnh', notary: 'Công chứng', pharmacy: 'Nhà thuốc', aps: 'Văn phòng APS', tailor: 'Tiệm may', taphoa: 'Tạp hóa', showroom: 'Showroom xe', hotel: 'Khách sạn', wg: 'WG (nhà số 12)', amt: 'Bürgeramt', market: 'Siêu thị', bakery: 'Tiệm bánh', asia: 'Chợ châu Á', hu: 'Đại học Humboldt', miQuang: 'Mì Quảng', banhXeo: 'Bánh xèo', haiSan: 'Hải sản', comTam: 'Cơm tấm', banhMiSg: 'Bánh mì', caPheVot: 'Cà phê vợt' }
const lots = (list: Row[]): MapLabel[] =>
  list.flatMap((r) => {
    const q = rowRect(r)
    return (r.lots ?? []).filter((l) => SHORT[l.id]).map((l): MapLabel => ({ x: r.axis === 'x' ? l.at : (q.x0 + q.x1) / 2, z: r.axis === 'x' ? (q.z0 + q.z1) / 2 : l.at, kind: 'area', minZoom: 2.4, text: { vi: SHORT[l.id], en: SHORT[l.id] } }))
  })
const box = (x: number, z: number, w: number, d: number, color: string): MapRect => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, color })
const L = (x: number, z: number, vi: string, kind: MapLabel['kind'] = 'area', extra: Partial<MapLabel> = {}): MapLabel => ({ x, z, kind, text: { vi, en: vi }, ...extra })
/** 1.52 stations and bus stops, with their lines. */
const transitLabels = (scene: string): MapLabel[] => [
  ...uPlacesIn(scene).map((p): MapLabel => ({ x: p.street.x, z: p.street.z, kind: 'area', minZoom: 1.8, text: { vi: `${uLinesAt(p).join(' ')} · ${p.name}`, en: p.name } })),
  ...busStopsIn(scene).map((b): MapLabel => ({ x: b.x, z: b.z, kind: 'area', minZoom: 2.6, text: { vi: `Bus ${busLineOf(b.id).number} · ${b.name.de ?? b.name.en}`, en: b.name.en } })),
]
const soft = (r: { x0: number; x1: number; z0: number; z1: number }, color: string): MapRect => ({ x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, color, soft: true })

export const DANANG_MAP: SceneMap = {
  bounds: { minX: D.DN.minX - 1, maxX: 96, minZ: -216, maxZ: D.DN.maxZ + 1 },
  ground: '#efe2c8',
  rects: [
    { x0: -90, x1: 100, z0: -220, z1: -106, color: '#dfeaf0' },
    { x0: -46, x1: 46, z0: -199, z1: -170, color: '#b7d69a', soft: true },
    { x0: -32, x1: 32, z0: -211, z1: -200, color: '#f2c14e', soft: true },
    { x0: D.RIVER.x0, x1: D.RIVER.x1, z0: -106, z1: 80, color: WATER },
    { x0: 59, x1: D.SEA_X, z0: -106, z1: 80, color: '#f2e0b4' },
    { x0: D.SEA_X, x1: 100, z0: -106, z1: 80, color: '#7cc4d4' },
    soft(D.ASIA, '#b7d69a'), soft(D.SON_TRA, '#a3c98a'), soft(D.MARBLE, '#b3c89a'), soft({ x0: -52, x1: -26, z0: -86, z1: -64 }, '#b7d69a'),
    { x0: -90, x1: D.AVE.x1, z0: D.AVE.z0, z1: D.AVE.z1, color: ROAD },
    { x0: -90, x1: D.AVE.x1, z0: -0.2, z1: 0.2, color: LINE },
    { x0: D.BEACH_ROAD.x0, x1: D.BEACH_ROAD.x1, z0: -106, z1: 80, color: ROAD },
    { x0: 50.9, x1: 51.1, z0: -106, z1: 80, color: LINE },
    { x0: D.RIVER.x0, x1: D.RIVER.x1, z0: D.HAN_BRIDGE.z0, z1: D.HAN_BRIDGE.z1, color: '#cbc3b4' },
    { x0: D.LOVE.x0, x1: D.LOVE.x1, z0: D.LOVE.z0, z1: D.LOVE.z1, color: '#ff9fb2' },
    { x0: -28, x1: 33, z0: -1, z1: 1, color: '#f2b52e' },
    ...rows(D.DN_ROWS),
    box(D.MARKET.x, D.MARKET.z, D.MARKET.w, D.MARKET.d, '#f2b6a0'), box(D.CHURCH.x, D.CHURCH.z, 10.7, 19.4, '#ff9fc0'), box(D.CHAM.x, D.CHAM.z, 10, 14, '#f4cf7a'), box(D.CABLE.x, D.CABLE.z, D.CABLE.w, D.CABLE.d, '#a9c8e8'), box(D.NOVOTEL.x, D.NOVOTEL.z, 27, 13, '#d9e6f2'),
  ],
  circles: [
    { x: D.ADMIN.x, z: D.ADMIN.z, r: D.ADMIN.r, color: '#8fc4d8' },
    { x: D.WHEEL.x, z: D.WHEEL.z, r: 6, color: '#ff8fb0' },
    { x: D.LINH_UNG.x, z: D.LINH_UNG.z, r: 8, color: '#f4f1e8' },
    { x: D.CARP.x, z: D.CARP.z, r: 2.6, color: '#8cc2d8' },
    { x: -40, z: -76, r: 3, color: '#8cc2d8' },
    { x: 41, z: 66, r: 4, color: '#8f978c' }, { x: 29, z: 65, r: 4, color: '#8f978c' },
  ],
  labels: [
    L(-52, 0, 'Nguyễn Văn Linh', 'street'), L(4, 4.6, 'Cầu Rồng'), L(51, 22, 'Võ Nguyên Giáp', 'street', { vertical: true }), L(4, 44, 'Sông Hàn', 'water', { vertical: true }), L(88, 10, 'Biển Đông', 'water', { vertical: true }), L(66, -50, 'Biển Mỹ Khê', 'area', { vertical: true }),
    L(-15, -50, 'Phố đi bộ Bạch Đằng', 'street', { vertical: true }), L(-50, -39, 'Đường Hùng Vương', 'street'), L(-36, -54, 'Chợ Hàn'), L(-59, -57, 'Nhà thờ Con Gà'), L(-62, -84, 'Tòa Hành chính'), L(-40, -71, 'Quảng trường'), L(-30, 23, 'Bảo tàng Chăm'), L(-60, 52, 'Asia Park'), L(-72, -60, 'Cáp treo Bà Nà'),
    L(4, -76, 'Cầu Sông Hàn'), L(11, -23, 'Cầu Tình Yêu'), L(20, -38, 'Cá chép hóa rồng', 'area', { minZoom: 2 }), L(35, -84, 'Chùa Linh Ứng'), L(35, -101, 'Bán đảo Sơn Trà'), L(34, 52, 'Ngũ Hành Sơn'), L(34, 34, 'An Thượng', 'street'), L(0, -205, 'Cầu Vàng'), L(0, -186, 'Làng Pháp · Bà Nà'), L(-48, 36, 'Đường 2/9', 'street'),
    ...lots(D.DN_ROWS),
  ],
}

const G = S
export const SAIGON_MAP: SceneMap = {
  bounds: { minX: G.SG.minX - 1, maxX: G.SG.maxX + 1, minZ: G.SG.minZ - 1, maxZ: 84 },
  ground: '#efe2c8',
  rects: [
    { x0: -90, x1: 90, z0: G.RIVER_Z, z1: 90, color: WATER },
    soft({ x0: -80, x1: 80, z0: 50, z1: G.RIVER_Z - 0.5 }, '#b7d69a'),
    soft(G.DINH_LAWN, '#a8d08d'), soft(G.ZOO, '#a3c98a'), soft(G.BOOK_STREET, '#d9c3a0'), soft({ x0: -9, x1: 48, z0: -100, z1: -67 }, '#ead9c4'),
    ...[G.LE_DUAN, G.LE_LOI, G.TON_DUC_THANG].flatMap((r): MapRect[] => [{ x0: -90, x1: 90, z0: r.z0, z1: r.z1, color: ROAD }, { x0: -90, x1: 90, z0: (r.z0 + r.z1) / 2 - 0.1, z1: (r.z0 + r.z1) / 2 + 0.1, color: LINE }]),
    { x0: -9, x1: 9, z0: -36, z1: G.LE_LOI.z0, color: '#e9e2d6' }, { x0: -9, x1: 9, z0: G.LE_LOI.z1, z1: 40, color: '#e9e2d6' },
    { ...G.BUI_VIEN, color: '#d9c9dc' },
    { x0: G.PIER.x0, x1: G.PIER.x1, z0: G.RIVER_Z, z1: G.PIER.z1, color: '#b98a64' },
    ...rows(G.SG_ROWS),
    box(G.CITY_HALL.x, G.CITY_HALL.z, 30, 14, '#f6dc9c'), box(G.BEN_THANH.x, G.BEN_THANH.z, G.BEN_THANH.w, G.BEN_THANH.d, '#f2b6a0'), box(G.OPERA.x, G.OPERA.z, G.OPERA.w, G.OPERA.d, '#f4e6c8'), box(G.DINH.x, G.DINH.z, G.DINH.w, G.DINH.d, '#e9e6dc'), box(G.CATHEDRAL.x, G.CATHEDRAL.z, 18, 26, '#c97a64'), box(G.POST.x, G.POST.z, G.POST.w, G.POST.d, '#f2c46d'), box(G.TEMPLE.x, G.TEMPLE.z, G.TEMPLE.w, G.TEMPLE.d, '#d8705a'), box(G.NHA_RONG.x, G.NHA_RONG.z, G.NHA_RONG.w, G.NHA_RONG.d, '#e8a88a'), { x0: G.CAFE_FLATS.x, x1: G.CAFE_FLATS.x + G.CAFE_FLATS.d, z0: G.CAFE_FLATS.z0, z1: G.CAFE_FLATS.z1, color: '#e9d9a8' }, box(G.METRO.x, G.METRO.z, 3.2, 3.4, '#4f86d9'),
  ],
  circles: [
    { x: G.BITEXCO.x, z: G.BITEXCO.z, r: G.BITEXCO.r, color: '#8fb9d4' },
    { x: G.TURTLE.x, z: G.TURTLE.z, r: G.TURTLE.r, color: '#8cc2d8' },
    { x: G.TRAN_HUNG_DAO.x, z: G.TRAN_HUNG_DAO.z, r: 2.2, color: '#b8863a' },
    { x: -52, z: -78.5, r: 3, color: '#8cc2d8' }, { x: 0, z: -22, r: 2.2, color: '#8cc2d8' }, { x: 0, z: 20, r: 2.2, color: '#8cc2d8' }, { x: 0, z: 33, r: 2.2, color: '#8cc2d8' },
  ],
  labels: [
    L(-24, 0, 'Đường Lê Lợi', 'street'), L(-20, -61, 'Đường Lê Duẩn', 'street'), L(30, 45, 'Tôn Đức Thắng', 'street'), L(0, 12, 'Nguyễn Huệ', 'street', { vertical: true }), L(-30, 74, 'Sông Sài Gòn', 'water'), L(-40, 31, 'Phố Tây Bùi Viện', 'street'), L(-26, -31, 'Lê Thánh Tôn', 'street', { minZoom: 2 }),
    L(-60, -23, 'Chợ Bến Thành'), L(0, -43, 'UBND Thành phố'), L(44, -17, 'Nhà hát Thành phố'), L(3, -86, 'Nhà thờ Đức Bà'), L(33, -80, 'Bưu điện'), L(-52, -93, 'Dinh Độc Lập'), L(62, -84, 'Hồ Con Rùa'), L(-20, -77, 'Đường sách'), L(65, -38, 'Thảo Cầm Viên'), L(64, 18, 'Bitexco'), L(54, 33, 'Chùa Bà Thiên Hậu'), L(-61, 55, 'Bến Nhà Rồng'), L(24, 55.5, 'Trần Hưng Đạo', 'area', { minZoom: 2 }), L(0, 66, 'Bến Bạch Đằng'), L(16.5, 27.5, 'Chung cư cà phê', 'area', { minZoom: 1.8 }), L(-44.6, -9.6, 'Metro', 'area', { minZoom: 1.8 }),
    ...lots(G.SG_ROWS),
  ],
}

export const BERLIN_MAP: SceneMap = {
  bounds: { minX: B.BE.minX - 1, maxX: B.BE.maxX + 1, minZ: B.BE.minZ - 1, maxZ: B.BE.maxZ + 1 },
  ground: '#e6e1d8',
  rects: [
    { x0: -90, x1: B.SPREE_N.x1, z0: B.SPREE_N.z0, z1: B.SPREE_N.z1, color: WATER },
    { x0: B.SPREE_S.x0, x1: B.SPREE_S.x1, z0: B.SPREE_S.z0, z1: 80, color: WATER },
    soft(B.PLATZ, '#a8d08d'), soft(B.LUSTGARTEN, '#b7d69a'), soft(B.PARK, '#a8d08d'), soft({ x0: 26, x1: 76, z0: -104, z1: -76 }, '#a8d08d'), soft({ x0: -30, x1: -14, z0: 56, z1: 68 }, '#b7d69a'),
    { ...B.PARISER, color: '#ece4d4' }, { ...B.LINDEN, color: '#e2d8c4' }, { ...B.ALEX, color: '#d9d5cc' }, { ...B.GENDARMEN, color: '#ece4d4' }, { ...B.FRIEDRICH, color: '#c3c6ca' }, { ...B.POTSDAM, color: '#dcdfe1' }, { ...B.STELAE, color: '#9a9da1' },
    { x0: -90, x1: 90, z0: B.ROAD.z0, z1: B.ROAD.z1, color: ROAD }, { x0: -90, x1: 90, z0: -0.15, z1: 0.15, color: LINE },
    ...B.BRIDGES_S.map((b): MapRect => ({ x0: B.SPREE_S.x0, x1: B.SPREE_S.x1, z0: b.z0, z1: b.z1, color: '#cbc3b4' })),
    { x0: B.BRIDGE_N.x0, x1: B.BRIDGE_N.x1, z0: B.SPREE_N.z0, z1: B.SPREE_N.z1, color: '#cbc3b4' },
    { x0: 6, x1: 82, z0: B.OBERBAUM.z - 2, z1: B.OBERBAUM.z + 2, color: '#7fae9a' },
    { x0: B.WALL.x0, x1: B.WALL.x1, z0: B.WALL.z - 0.6, z1: B.WALL.z + 0.6, color: '#e0457b' },
    ...rows(B.BE_ROWS),
    box(B.HBF.x, B.HBF.z, B.HBF.w, 8, '#a9d3e4'), box(B.REICHSTAG.x, B.REICHSTAG.z, B.REICHSTAG.w, B.REICHSTAG.d, '#d9c7a0'), box(B.TOR.x, B.TOR.z, 31, 7, '#e2d2aa'), box(B.DOM.x, B.DOM.z, 14.5, 30, '#cfe0cf'), box(B.MUSEUM.x, B.MUSEUM.z, 22, 18, '#e6d8bc'), box(B.RATHAUS.x, B.RATHAUS.z, B.RATHAUS.w, B.RATHAUS.d, '#c9705a'), box(-52, 28, 16, 12, '#e6d8bc'), box(-67, 29, 9, 8, '#e6d8bc'), box(-37, 29, 9, 8, '#e6d8bc'), box(B.GEDAECHTNIS.x, B.GEDAECHTNIS.z, 8, 7, '#a39784'),
  ],
  circles: [
    { x: B.REICHSTAG.x, z: B.REICHSTAG.z, r: 5, color: '#a9d3e4' }, { x: B.SIEGES.x, z: B.SIEGES.z, r: 2.4, color: '#f2c14e' }, { x: B.FERNSEHTURM.x, z: B.FERNSEHTURM.z, r: 4.6, color: '#8fa9ba' }, { x: B.WELTUHR.x, z: B.WELTUHR.z, r: 1.6, color: '#5d6a76' }, { x: 60, z: -37, r: 3, color: '#8cc2d8' }, { x: B.POND.x, z: B.POND.z, r: 4, color: '#8cc2d8' }, { x: -59, z: -33, r: 2.2, color: '#8cc2d8' }, { x: -41, z: -33, r: 2.2, color: '#8cc2d8' },
  ],
  labels: [
    L(-60, 0, 'Torstraße', 'street'), L(50, 0, 'Karl-Liebknecht-Straße', 'street'), L(-10, -33, 'Unter den Linden', 'street'), L(19, 20, 'Spree', 'water', { vertical: true }), L(-50, -91, 'Spree', 'water'), L(-20, 34, 'Friedrichstraße', 'street', { vertical: true }),
    L(-50, -45, 'Cổng Brandenburg'), L(-50, -75, 'Reichstag'), L(-50, -33, 'Pariser Platz'), L(-71, -32, 'Đài tưởng niệm', 'area', { vertical: true, minZoom: 1.8 }), L(-70, -77, 'Cột Chiến thắng', 'area', { minZoom: 1.6 }), L(-8, -102, 'Hauptbahnhof'), L(38, -58, 'Berliner Dom'), L(61, -60, 'Altes Museum'), L(60, -31, 'Lustgarten'), L(62, -20, 'Fernsehturm'), L(50, -24, 'Alexanderplatz'), L(37, -18, 'Rotes Rathaus'), L(-52, 41, 'Gendarmenmarkt'), L(-20, 22, 'Checkpoint Charlie', 'area', { minZoom: 1.4 }), L(0, 31, 'Potsdamer Platz'), L(52, 19, 'East Side Gallery'), L(19, 51, 'Oberbaumbrücke'), L(-54, 53, 'Stadtpark · Mauerpark'), L(-4, 58, 'Gedächtniskirche'), L(-22, 64, 'Zoo'), L(50, -90, 'Monbijoupark'),
    ...lots(B.BE_ROWS),
    ...transitLabels('berlin'),
  ],
}

export const HAMBURG_MAP: SceneMap = {
  bounds: { minX: H.HH.minX - 1, maxX: H.HH.maxX + 1, minZ: H.HH.minZ - 1, maxZ: 84 },
  ground: '#e6e1d8',
  rects: [
    { x0: -90, x1: 90, z0: H.ELBE_Z, z1: 90, color: '#8cb4c4' },
    { ...H.ALSTER, color: WATER }, { x0: H.AUSSEN.x0, x1: H.AUSSEN.x1, z0: -110, z1: H.AUSSEN.z1, color: WATER },
    { x0: 8, x1: 90, z0: H.FLEET.z0, z1: H.FLEET.z1, color: WATER },
    soft(H.PLANTEN, '#a8d08d'), soft(H.STRAND, '#f2e2b8'), soft({ x0: -60, x1: -35, z0: 15, z1: 36 }, '#b7d69a'), { ...H.DOMFAIR, color: '#d9d2bc' },
    { ...H.REEPER, color: '#d9c9dc' }, { ...H.JUNGFERN, color: '#ece4d4' }, { ...H.RATHAUSMARKT, color: '#ece4d4' }, { x0: H.ALSTER.x0, x1: H.ALSTER.x1, z0: H.LOMBARD.z0, z1: H.LOMBARD.z1, color: '#cbc3b4' },
    { x0: -90, x1: 90, z0: H.ROAD.z0, z1: H.ROAD.z1, color: ROAD }, { x0: -90, x1: 90, z0: 6.85, z1: 7.15, color: LINE },
    ...H.FLEET_BRIDGES.map(([x0, x1]): MapRect => ({ x0, x1, z0: H.FLEET.z0, z1: H.FLEET.z1, color: '#cbc3b4' })),
    { ...H.PIER, color: '#b98a64' },
    { x0: H.VIADUCT.x0, x1: H.VIADUCT.x1, z0: H.VIADUCT.z - 2, z1: H.VIADUCT.z + 2, color: '#7fae9a' },
    ...([[13.4, 37.6], [43.4, 65.6]] as const).flatMap(([x0, x1]): MapRect[] => [{ x0, x1, z0: 22, z1: 29, color: '#c97a64' }, { x0, x1, z0: 36, z1: 43, color: '#c97a64' }]),
    ...rows(H.HH_ROWS),
    box(H.RATHAUS.x, H.RATHAUS.z, H.RATHAUS.w, H.RATHAUS.d, '#b9d0bc'), box(H.ARKADEN.x, H.ARKADEN.z, H.ARKADEN.w, H.ARKADEN.d, '#f7f4ec'), box(H.CHILE.x, H.CHILE.z, 22, 9, '#b5604a'), box(H.HBF.x, H.HBF.z, H.HBF.w, H.HBF.d, '#c9ced8'), box(H.MICHEL.x, H.MICHEL.z, 22, 9, '#e0cda8'), box(H.ELPHI.x, H.ELPHI.z, H.ELPHI.w, H.ELPHI.d, '#a9cbdc'), box(H.LANDUNG.x, H.LANDUNG.z, H.LANDUNG.w, H.LANDUNG.d, '#d9c7a0'), box(-68, 20, 14, 9, '#c97a64'), box(H.TUERME.x, H.TUERME.z, 10, 5, '#8fa9ba'),
  ],
  circles: [
    { x: H.ELBTUNNEL.x, z: H.ELBTUNNEL.z, r: 5.4, color: '#9fcfbc' }, { x: H.WHEEL.x, z: H.WHEEL.z, r: 6, color: '#ff8f8f' }, { x: H.POND.x, z: H.POND.z, r: 4, color: '#8cc2d8' }, { x: 12, z: -49, r: 2, color: '#ffffff' }, { x: 72, z: 51, r: 2, color: '#d4202a' }, { x: -32, z: -84, r: 3, color: '#f2b6a0' },
  ],
  labels: [
    L(-40, 7, 'Willy-Brandt-Straße', 'street'), L(-46, -30, 'Reeperbahn', 'street'), L(12, -48, 'Binnenalster', 'water'), L(22, -84, 'Außenalster', 'water'), L(0, 74, 'Sông Elbe', 'water'), L(30, -31, 'Jungfernstieg', 'street'), L(12, -66.5, 'Lombardsbrücke', 'street'),
    L(4, -19, 'Rathaus'), L(27, -19, 'Alsterarkaden', 'area', { minZoom: 1.6 }), L(46, -6, 'Chilehaus'), L(60, -24, 'Hauptbahnhof'), L(-48, 24, 'Michel'), L(40, 25.5, 'Speicherstadt'), L(36, 51, 'Elbphilharmonie'), L(-36, 47, 'Landungsbrücken'), L(-66, 47, 'Elbtunnel'), L(-68, 20, 'Fischmarkt'), L(-44, -27, 'Beatles-Platz', 'area', { minZoom: 1.8 }), L(-70, -20, 'Tanzende Türme', 'area', { minZoom: 1.6 }), L(-50, -76, 'Hamburger Dom'), L(60, -54, 'Planten un Blomen'), L(64, 54, 'Elbstrand'), L(-38, 38.6, 'Cầu cạn U3', 'area', { minZoom: 1.6 }), L(-36, 63, 'Bến tàu', 'area', { minZoom: 1.6 }),
    ...lots(H.HH_ROWS),
    ...transitLabels('hamburg'),
  ],
}
