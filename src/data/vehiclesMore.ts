import type { VehicleDef, VehicleKind } from './vehicles'

/**
 * 1.52 (user: "thêm càng nhiều phương tiện càng tốt") more vehicles for the Vietnamese showrooms and the whole range of the
 * German shop "Auto & Rad" (market 'de', prices in euro, ridden in München / Berlin / Hamburg). Names are made up.
 * `model` = vh… (shared/rideModels.ts), kv… (Kenney Car Kit) or a Quaternius car.
 */
const ICON: Record<VehicleKind, string> = { bicycle: 'bicycle', motorbike: 'motor-scooter', car: 'automobile' }
/** speed × walk, turn, accel, tank litres (0 = no petrol), range metres */
type Drive = [number, number, number, number, number]
const CYCLE: Drive = [2.0, 3.8, 3.2, 0, 0]
const BOARD: Drive = [1.8, 4.2, 3.4, 0, 0]
const SCOOTER: Drive = [2.9, 3.1, 2.8, 5, 3000]
const MOTO: Drive = [3.3, 2.9, 3.0, 12, 2800]
const CAR: Drive = [3.15, 2.4, 1.9, 40, 2300]
const FAST: Drive = [3.65, 2.4, 2.5, 55, 1700]
const BIG: Drive = [2.9, 1.9, 1.5, 70, 2100]
const EV: Drive = [3.2, 2.4, 2.2, 0, 0]

function v(market: 'vn' | 'de', id: string, kind: VehicleKind, vi: string, blurb: string, price: number, color: string, d: Drive, model: string, extra: Partial<VehicleDef> = {}): VehicleDef {
  return { id, kind, market, name: { vi, en: vi }, blurb: { vi: blurb, en: blurb }, price, color, color2: '#2a2a30', speed: d[0], turn: d[1], accel: d[2], tank: d[3], range: d[4], model, icon: ICON[kind], ...extra }
}
const tr = 1_000_000

export const MORE_VEHICLES: VehicleDef[] = [
  // --- Việt Nam: pedals and boards
  v('vn', 'xeNu', 'bicycle', 'Xe đạp Hoa Đào', 'Khung thấp, yên xanh bạc hà. Đi chợ hoa là hợp nhất.', 2.4 * tr, '#ec7979', CYCLE, 'vhCity'),
  v('vn', 'xeFix', 'bicycle', 'Xe đạp Fixie Xanh', 'Nhẹ tênh, không phanh rườm rà, dân chơi xe mê mẩn.', 4.2 * tr, '#1864b3', [2.15, 3.8, 3.4, 0, 0], 'vhFix'),
  v('vn', 'xeDua', 'bicycle', 'Xe đạp đua Mặt Trời', 'Ghi đông cong, cúi người là lao vun vút quanh Hồ Tây.', 6.5 * tr, '#ff5519', [2.3, 3.6, 3.4, 0, 0], 'vhRace'),
  v('vn', 'xeBeo', 'bicycle', 'Xe đạp Bánh Béo', 'Bánh to như bánh mì, leo vỉa hè như không.', 9 * tr, '#3f7d3a', [2.1, 3.7, 3.0, 0, 0], 'vhFat'),
  v('vn', 'baBanh', 'bicycle', 'Xe ba bánh tuổi thơ', 'Hồi bé ai cũng từng mơ có một chiếc.', 0.9 * tr, '#9c3232', [1.5, 4.2, 3.0, 0, 0], 'vhTri'),
  v('vn', 'motBanh', 'bicycle', 'Xe một bánh xiếc', 'Giữ thăng bằng giỏi thì cả phố vỗ tay.', 1.2 * tr, '#8496a5', [1.6, 4.6, 3.0, 0, 0], 'vhUni'),
  v('vn', 'vanTruot', 'bicycle', 'Ván trượt Phố Đi Bộ', 'Cuối tuần ra Hồ Gươm trượt với hội bạn.', 0.45 * tr, '#cd5e49', BOARD, 'vhBoard'),
  v('vn', 'vanHong', 'bicycle', 'Ván trượt Bánh Ngọc', 'Bánh xe màu ngọc, đen tuyền rất ngầu.', 0.65 * tr, '#00bfd4', BOARD, 'vhPink'),
  v('vn', 'vanDai', 'bicycle', 'Ván dài Gió Chiều', 'Dài và êm, lướt thẳng một mạch dọc bờ sông.', 1.1 * tr, '#ffcd89', [2.0, 3.6, 3.0, 0, 0], 'vhLong'),
  v('vn', 'xeTruot', 'bicycle', 'Xe trượt Tốc Hành', 'Đứng lên là đi. Gập lại xách lên tàu cũng được.', 2.9 * tr, '#00cac1', [2.1, 4.0, 3.4, 0, 0], 'vhKick'),
  v('vn', 'canBang', 'bicycle', 'Xe điện cân bằng', 'Nghiêng người là chạy. Đừng nhìn điện thoại nhé!', 3.6 * tr, '#5c386b', [2.0, 4.6, 3.0, 0, 0], 'vhHover'),
  // --- Việt Nam: scooters and motorbikes
  v('vn', 'gaTrang', 'motorbike', 'Xe ga Phố Trắng', 'Dáng cổ, gương tròn, đi làm đi chơi đều sang.', 72 * tr, '#e7e7e7', SCOOTER, 'vhVespa'),
  v('vn', 'gioNhe', 'motorbike', 'Xe ga Gió Nhẹ', 'Nhẹ, gọn, yên dày. Học sinh sinh viên ai cũng thích.', 28 * tr, '#8ab3d1', SCOOTER, 'vhSwift'),
  v('vn', 'mayBong', 'motorbike', 'Xe ga Mây Bông', 'Đầu to tròn che gió, trời mưa cũng đỡ ướt.', 31 * tr, '#e2e2e2', SCOOTER, 'vhCloud'),
  v('vn', 'bacHa', 'motorbike', 'Xe ga Bạc Hà', 'Gương vàng, thân xanh mát mắt.', 46 * tr, '#65b3e5', SCOOTER, 'vhMint'),
  v('vn', 'hoaiCo', 'motorbike', 'Xe ga Hoài Cổ', 'Yên da nâu, màu xanh khói như phim cũ.', 58 * tr, '#91adcc', SCOOTER, 'vhRetro'),
  v('vn', 'laNon', 'motorbike', 'Xe điện Lá Non', 'Sạc một đêm đi cả ngày. Không khói, không tiếng ồn.', 22 * tr, '#8fd18a', [2.5, 3.2, 2.8, 0, 0], '', { style: 'scooter', color2: '#3f5a4c' }),
  v('vn', 'dienHong', 'motorbike', 'Xe điện Kẹo Hồng', 'Xe điện nhỏ xinh, đi học đi chợ đều tiện.', 19 * tr, '#ffb3c7', [2.4, 3.3, 2.8, 0, 0], '', { style: 'vespa', color2: '#8a5a3c' }),
  v('vn', 'cubXanh', 'motorbike', 'Xe số Đồng Xanh', 'Xe số bền bỉ, ông bà cha mẹ đều từng đi.', 17 * tr, '#4f8f6a', [2.65, 3.2, 2.6, 4, 3400], '', { style: 'cub', color2: '#5b4038' }),
  v('vn', 'caPheDen', 'motorbike', 'Mô tô Cà Phê Đen', 'Độ kiểu cổ, bình xăng vàng, tiếng nổ trầm ấm.', 118 * tr, '#e29f16', MOTO, 'vhCafe'),
  v('vn', 'linhCu', 'motorbike', 'Mô tô Người Lính', 'Màu xanh rêu, đi rừng lội suối không ngại.', 135 * tr, '#4d5b1d', [3.1, 2.9, 2.6, 14, 3000], 'vhScout'),
  v('vn', 'soiXam', 'motorbike', 'Mô tô Sói Xám', 'Gọn, khỏe, bốc đầu nhẹ là đi.', 168 * tr, '#4d6a8a', [3.4, 2.9, 3.2, 14, 2600], 'vhNaked'),
  v('vn', 'demXanh', 'motorbike', 'Mô tô Đêm Xanh', 'Kính chắn gió xanh, đi đường dài rất êm.', 190 * tr, '#455965', MOTO, 'vhPatrol'),
  v('vn', 'mongTim', 'motorbike', 'Mô tô Mộng Tím', 'Tím từ đầu đến cuối. Không ai có chiếc thứ hai.', 155 * tr, '#8488d3', MOTO, 'vhPurple'),
  v('vn', 'daiBang', 'motorbike', 'Mô tô Đại Bàng', 'Tay lái cao, ngồi ngả người như phim cao bồi.', 320 * tr, '#1c2139', [3.2, 2.7, 2.6, 16, 2800], 'vhCruiser'),
  v('vn', 'rongLua', 'motorbike', 'Mô tô Rồng Lửa', 'Nhanh nhất showroom. Nhớ đội mũ bảo hiểm!', 420 * tr, '#c3320b', [3.8, 2.8, 3.4, 17, 2200], 'vhSuper'),
  // --- Việt Nam: cars
  v('vn', 'xeKart', 'car', 'Xe kart Tí Hon', 'Sát mặt đường, rẽ góc nào cũng ngọt.', 85 * tr, '#0652dd', [3.2, 3.0, 2.8, 8, 2000], 'vhKart'),
  v('vn', 'xeDien', 'car', 'Xe điện tham quan', 'Giống xe điện chở khách quanh phố cổ, mát rượi.', 180 * tr, '#f2f2ee', [2.2, 2.8, 2.0, 0, 0], 'vhGolf'),
  v('vn', 'mayCay', 'car', 'Máy cày Mùa Vàng', 'Chậm mà chắc. Về quê là thành ngôi sao.', 210 * tr, '#ae0505', [2.0, 2.3, 1.6, 50, 2600], 'vhTractor'),
  v('vn', 'quaChuoi', 'car', 'Xe Quả Chuối', 'Một quả chuối chạy được. Trẻ con cả phố chạy theo.', 333 * tr, '#fff700', [3.0, 2.6, 2.2, 25, 2200], 'vhBanana'),
  v('vn', 'meoCon', 'car', 'Ô tô Mèo Con', 'Tròn trịa như trong phim hoạt hình.', 350 * tr, '#719fb0', CAR, 'vhCute'),
  v('vn', 'taxiCo', 'car', 'Taxi Phim Xưa', 'Vàng óng, vạch đen, bước ra từ phim cũ.', 390 * tr, '#f6e344', CAR, 'vhCab'),
  v('vn', 'songHong', 'car', 'Sedan Sông Hồng', 'Bốn chỗ gọn gàng, đi phố hay đi tỉnh đều ổn.', 510 * tr, '#c9ced6', CAR, 'kvSedan'),
  v('vn', 'nangVang', 'car', 'Bán tải Nắng Vàng', 'Nhỏ mà chở được cả vườn cây cảnh.', 540 * tr, '#efc400', CAR, 'vhSunny'),
  v('vn', 'dongQue', 'car', 'Bán tải Đồng Quê', 'Kiểu Mỹ ngày xưa, thùng sau rộng thênh thang.', 620 * tr, '#4e8aac', CAR, 'vhPickup'),
  v('vn', 'hopXanh', 'car', 'Xe van Hộp Xanh', 'Vuông như cái hộp, xếp đồ khỏi chê.', 460 * tr, '#7d9fc0', BIG, 'vhBoxVan', { icon: 'bus' }),
  v('vn', 'vanXam', 'car', 'Xe van Đường Dài', 'Chở hàng liên tỉnh, cách âm tốt.', 690 * tr, '#b4b4b4', BIG, 'vhCargo', { icon: 'bus' }),
  v('vn', 'giaoHang', 'car', 'Xe tải Giao Nhanh', 'Thùng kín, giao hàng trời mưa cũng khô.', 560 * tr, '#f2c230', BIG, 'kvDelivery', { icon: 'sport-utility-vehicle' }),
  v('vn', 'xeKeo', 'car', 'Xe Kẹo Bông', 'Xe bán quà vặt kiểu cổ, màu kem đáng yêu.', 480 * tr, '#ffcd89', BIG, 'vhOldTruck', { icon: 'sport-utility-vehicle' }),
  v('vn', 'xeDoAn', 'car', 'Xe đồ ăn Góc Phố', 'Mở cánh ra là thành quán. Sau này bán trà sữa nhé?', 720 * tr, '#ffcb00', BIG, 'vhSnack', { icon: 'sport-utility-vehicle' }),
  v('vn', 'xe16', 'car', 'Xe khách 16 chỗ', 'Cả họ đi đám cưới chung một xe.', 880 * tr, '#f4f4f4', BIG, 'vhMiniBus', { icon: 'bus' }),
  v('vn', 'xeTruong', 'car', 'Xe buýt Trường Học', 'Vàng rực, ai cũng nhường đường.', 950 * tr, '#f7cf58', BIG, 'vhSchool', { icon: 'bus' }),
  v('vn', 'nhaDiDong', 'car', 'Nhà Di Động', 'Có giường, có bếp. Xuyên Việt thôi!', 1500 * tr, '#cccccc', BIG, 'vhHome', { icon: 'bus' }),
  v('vn', 'doiThong', 'car', 'SUV Đồi Thông', 'Đi Đà Lạt ngắm thông, đường dốc không ngán.', 820 * tr, '#8a9a5b', [3.2, 2.2, 1.8, 55, 2100], 'kvSuv', { icon: 'sport-utility-vehicle' }),
  v('vn', 'caoNguyen', 'car', 'SUV Cao Nguyên', 'Lốp dự phòng treo sau, dân phượt rất mê.', 760 * tr, '#4d71a5', [3.2, 2.2, 1.8, 60, 2200], 'vhTerra', { icon: 'sport-utility-vehicle' }),
  v('vn', 'vuotDoc', 'car', 'Jeep Vượt Dốc', 'Mui đen, gầm cao, đường nào cũng qua.', 930 * tr, '#0072c3', [3.2, 2.3, 1.9, 60, 2100], 'vhCliff', { icon: 'sport-utility-vehicle' }),
  v('vn', 'rungXanh', 'car', 'Jeep Rừng Xanh', 'Mui trần, gió lồng lộng. Nhớ mang áo mưa.', 680 * tr, '#4f7027', [3.1, 2.3, 1.9, 55, 2200], 'vhJeep', { icon: 'sport-utility-vehicle' }),
  v('vn', 'xeLinh', 'car', 'Xe tải Trường Sơn', 'Cứng cáp, màu xanh rừng, chở gì cũng được.', 870 * tr, '#435b19', BIG, 'vhUnimog', { icon: 'sport-utility-vehicle' }),
  v('vn', 'quaiVat', 'car', 'Quái Vật Bánh To', 'Bánh xe cao bằng người. Ai cũng phải tránh.', 1250 * tr, '#f32020', [3.1, 2.1, 2.0, 80, 1600], 'vhMonster', { icon: 'sport-utility-vehicle' }),
  v('vn', 'gioLoc', 'car', 'Xe thể thao Gió Lốc', 'Bốn cửa mà chạy như hai cửa.', 1100 * tr, '#3a64a8', FAST, 'kvSedanSports'),
  v('vn', 'banhTruot', 'car', 'Xe Bánh Trượt', 'Dáng thập niên 80, vào cua là trượt điệu nghệ.', 980 * tr, '#dfdfdf', FAST, 'vhDrift'),
  v('vn', 'tuongLai', 'car', 'Xe Tương Lai', 'Thân thép xám bạc. Chưa bay được, nhưng trông như sắp.', 1700 * tr, '#99aab0', FAST, 'vhFuture'),
  v('vn', 'coBap', 'car', 'Xe Cơ Bắp 69', 'Đầu dài, tiếng máy to, đỏ rực.', 1350 * tr, '#d12111', FAST, 'vhCharger'),
  v('vn', 'gioBien', 'car', 'Mui trần Gió Biển', 'Mở mui chạy dọc biển Mỹ Khê là nhất.', 1480 * tr, '#053868', FAST, 'vhBreeze'),
  v('vn', 'kimCuong', 'car', 'Bán tải Kim Cương', 'Góc cạnh như viên kim cương, chạy điện hoàn toàn.', 1900 * tr, '#d0dadd', [3.4, 2.3, 2.4, 0, 0], 'vhCyber', { icon: 'sport-utility-vehicle' }),
  v('vn', 'nguaVang', 'car', 'Siêu xe Ngựa Vàng', 'Cánh gió to, máy đặt giữa, quay đầu cả phố.', 3600 * tr, '#b37100', [3.8, 2.4, 2.8, 60, 1500], 'vhF'),
  v('vn', 'tiaChop', 'car', 'Siêu xe Tia Chớp', 'Vàng chóe, thấp lè tè, giá cũng… chóng mặt.', 4800 * tr, '#fcba02', [3.9, 2.4, 2.9, 65, 1400], 'vhLightning'),
  v('vn', 'hoangGia', 'car', 'Sedan Hoàng Gia', 'Dài, êm, ghế như sofa. Đi đám cưới là đúng bài.', 5200 * tr, '#868686', [3.4, 2.0, 1.9, 80, 1900], 'vhRoyal'),
  v('vn', 'congThuc', 'car', 'Xe đua Công Thức', 'Xe đua thật sự. Phố cổ thì… hơi phí.', 6500 * tr, '#bc2f29', [4.0, 2.6, 3.2, 40, 1200], 'vhFormula'),

  // --- Germany: "Auto & Rad" (EUR)
  // 1.53 lent by Lieferfix (systems/grab.ts, German mode) — not sold
  v('de', 'lieferRad', 'bicycle', 'Xe đạp Lieferfix (mượn)', 'Xe đạp cam của hãng giao đồ ăn, có thùng giữ nhiệt. Được mượn khi chạy Lieferfix.', 0, '#ff7a1a', [2.2, 3.8, 3.4, 0, 0], 'vhCity', { borrowed: true }),
  v('de', 'deStadtrad', 'bicycle', 'Stadtrad Emma', 'Xe đạp phố, yên êm, có chuông. Ở Đức ai cũng đạp xe.', 180, '#ec7979', CYCLE, 'vhCity'),
  v('de', 'deFixie', 'bicycle', 'Fixie Blau', 'Nhẹ, nhanh, hợp đường xe đạp phẳng lì.', 320, '#1864b3', [2.15, 3.8, 3.4, 0, 0], 'vhFix'),
  v('de', 'deRennrad', 'bicycle', 'Rennrad Alpen', 'Xe đua đường trường, cuối tuần đạp ra ngoại ô.', 690, '#ff5519', [2.35, 3.6, 3.5, 0, 0], 'vhRace'),
  v('de', 'deEbike', 'bicycle', 'E-Bike Waldweg', 'Xe đạp trợ lực điện, lên dốc không thở dốc.', 1850, '#3f7d3a', [2.5, 3.6, 3.2, 0, 0], 'vhFat'),
  v('de', 'deEscooter', 'bicycle', 'E-Scooter Flitz', 'Nhỏ gọn để đi nốt đoạn cuối từ ga U-Bahn.', 420, '#00cac1', [2.2, 4.0, 3.4, 0, 0], 'vhKick'),
  v('de', 'deBoard', 'bicycle', 'Skateboard Kreuzberg', 'Đỏ đen, trượt ở Alexanderplatz là chuẩn.', 65, '#cd5e49', BOARD, 'vhBoard'),
  v('de', 'deLongboard', 'bicycle', 'Longboard Elbe', 'Dài, êm, hợp đường ven sông.', 120, '#ffcd89', [2.0, 3.6, 3.0, 0, 0], 'vhLong'),
  v('de', 'deHover', 'bicycle', 'Hoverboard Neon', 'Nghiêng người là chạy.', 190, '#5c386b', [2.0, 4.6, 3.0, 0, 0], 'vhHover'),
  v('de', 'deDreirad', 'bicycle', 'Dreirad Retro', 'Xe ba bánh kiểu cũ, mua ở chợ đồ cũ về sửa.', 45, '#9c3232', [1.5, 4.2, 3.0, 0, 0], 'vhTri'),
  v('de', 'deEinrad', 'bicycle', 'Einrad Zirkus', 'Xe một bánh. Người Đức cũng biết làm xiếc.', 85, '#8496a5', [1.6, 4.6, 3.0, 0, 0], 'vhUni'),
  v('de', 'deRoller', 'motorbike', 'Roller Bianca', 'Xe ga trắng kiểu Ý, mùa hè rất hợp.', 2600, '#e7e7e7', SCOOTER, 'vhVespa'),
  v('de', 'deSchwalbe', 'motorbike', 'Roller Schwälbchen', 'Xe ga cổ kiểu Đông Đức, dân Berlin rất mê.', 1900, '#65b3e5', SCOOTER, 'vhMint'),
  v('de', 'deOldie', 'motorbike', 'Roller Nostalgie', 'Màu xanh khói, yên da nâu.', 2300, '#91adcc', SCOOTER, 'vhRetro'),
  v('de', 'deStudi', 'motorbike', 'Roller Studi', 'Rẻ và bền, sinh viên nào cũng mua được.', 1200, '#8ab3d1', SCOOTER, 'vhSwift'),
  v('de', 'deCafe', 'motorbike', 'Café Racer Hamburg', 'Độ kiểu cổ, tiếng máy trầm.', 6800, '#e29f16', MOTO, 'vhCafe'),
  v('de', 'deWolf', 'motorbike', 'Motorrad Grauwolf', 'Khỏe, gọn, đi Autobahn cũng được.', 7900, '#4d6a8a', [3.4, 2.9, 3.2, 14, 2600], 'vhNaked'),
  v('de', 'deTour', 'motorbike', 'Motorrad Alpentour', 'Có kính chắn gió, đi đèo Alps cuối tuần.', 11500, '#455965', MOTO, 'vhPatrol'),
  v('de', 'deAdler', 'motorbike', 'Chopper Adler', 'Ngồi ngả người, đi chậm ngắm cảnh.', 14900, '#1c2139', [3.2, 2.7, 2.6, 16, 2800], 'vhCruiser'),
  v('de', 'deFeuer', 'motorbike', 'Superbike Feuer', 'Đỏ lửa, nhanh nhất cửa hàng.', 18900, '#c3320b', [3.8, 2.8, 3.4, 17, 2200], 'vhSuper'),
  v('de', 'deTrabant', 'car', 'Trabi Himmelblau', 'Huyền thoại Đông Đức, vỏ nhựa, máy hai thì.', 3900, '#0076b3', [2.6, 2.5, 1.5, 26, 2400], 'vhTrabi'),
  v('de', 'deMini', 'car', 'Kleinwagen Knirps', 'Nhỏ xíu, đỗ đâu cũng lọt.', 6200, '#3f65c5', [3.1, 2.6, 2.1, 34, 2400], 'vhMini'),
  v('de', 'dePfiff', 'car', 'Oldtimer Pfiff', 'Tròn trịa như phim hoạt hình.', 8400, '#719fb0', CAR, 'vhCute'),
  v('de', 'deGolfi', 'car', 'Kompaktwagen Berta', 'Xe hơi quốc dân, bền và thực dụng.', 9800, '#7cc6a4', CAR, 'kvHatchback'),
  v('de', 'deLimo', 'car', 'Limousine Rhein', 'Êm ru, chạy thẳng một mạch từ München lên Hamburg.', 21500, '#c9ced6', CAR, 'kvSedan'),
  v('de', 'deKombi', 'car', 'Kombi Familie', 'Cốp to, chở vừa cả tủ lạnh lẫn xe đạp.', 17800, '#4d71a5', CAR, 'vhTerra'),
  v('de', 'deBulli', 'car', 'Bulli Sommer', 'Xe van cắm trại, ra biển Bắc là hết ý.', 24900, '#f4f4f4', BIG, 'vhMiniBus', { icon: 'bus' }),
  v('de', 'deTransporter', 'car', 'Transporter Umzug', 'Chuyển nhà WG thì cần chiếc này.', 16500, '#b4b4b4', BIG, 'vhCargo', { icon: 'bus' }),
  v('de', 'dePost', 'car', 'Lieferwagen Gelb', 'Vàng như xe bưu điện.', 13900, '#ffd23f', BIG, 'kvDelivery', { icon: 'sport-utility-vehicle' }),
  v('de', 'deCamper', 'car', 'Wohnmobil Fernweh', 'Nhà trên bánh xe, đi khắp châu Âu.', 46000, '#cccccc', BIG, 'vhHome', { icon: 'bus' }),
  v('de', 'deWald', 'car', 'Geländewagen Förster', 'Đi rừng, đi tuyết đều được.', 28900, '#0072c3', [3.2, 2.3, 1.9, 60, 2100], 'vhCliff', { icon: 'sport-utility-vehicle' }),
  v('de', 'deUnimog', 'car', 'Laster Bergziege', 'Leo núi khỏe như dê.', 32500, '#435b19', BIG, 'vhUnimog', { icon: 'sport-utility-vehicle' }),
  v('de', 'deTraktor', 'car', 'Traktor Bayern', 'Máy cày đỏ, nông dân Bayern ai cũng có.', 15500, '#ae0505', [2.0, 2.3, 1.6, 50, 2600], 'vhTractor'),
  v('de', 'deKart', 'car', 'Gokart Blitz', 'Chạy vòng quanh công viên cho vui.', 3200, '#0652dd', [3.2, 3.0, 2.8, 8, 2000], 'vhKart'),
  v('de', 'deSolar', 'car', 'E-Buggy Sonne', 'Xe điện mui trần, không cần xăng.', 7900, '#f2f2ee', [2.3, 2.8, 2.0, 0, 0], 'vhGolf'),
  v('de', 'deStrom', 'car', 'Elektroauto Strom', 'Chạy điện, im lặng, không khí thải.', 33900, '#8fd3c1', EV, 'kvSuvLuxury', { icon: 'sport-utility-vehicle' }),
  v('de', 'deKante', 'car', 'E-Pickup Kante', 'Góc cạnh, thép sáng, chạy điện.', 69000, '#d0dadd', [3.4, 2.3, 2.4, 0, 0], 'vhCyber', { icon: 'sport-utility-vehicle' }),
  v('de', 'deCabrio', 'car', 'Cabrio Ostsee', 'Mở mui chạy ra biển Baltic.', 38500, '#053868', FAST, 'vhBreeze'),
  v('de', 'deSport', 'car', 'Sportwagen Autobahn', 'Autobahn không giới hạn tốc độ… nhưng trong phố thì có.', 54000, '#3a64a8', FAST, 'kvSedanSports'),
  v('de', 'deZukunft', 'car', 'Coupé Zukunft', 'Thép xám, dáng phim viễn tưởng.', 62000, '#99aab0', FAST, 'vhFuture'),
  v('de', 'deRenner', 'car', 'Supersportwagen Komet', 'Cánh gió to, tiếng máy rền.', 185000, '#b37100', [3.8, 2.4, 2.8, 60, 1500], 'vhF'),
  v('de', 'deBlitz', 'car', 'Supersportwagen Blitz', 'Vàng và thấp, nhanh như tên gọi.', 240000, '#fcba02', [3.9, 2.4, 2.9, 65, 1400], 'vhLightning'),
  v('de', 'deKaiser', 'car', 'Limousine Kaiser', 'Dài, sang, ghế như sofa.', 290000, '#868686', [3.4, 2.0, 1.9, 80, 1900], 'vhRoyal'),
  v('de', 'deBanane', 'car', 'Bananenauto', 'Một quả chuối. Chạy được. Có giấy đăng kiểm TÜV.', 11111, '#fff700', [3.0, 2.6, 2.2, 25, 2200], 'vhBanana'),
  v('de', 'deFormel', 'car', 'Rennwagen Formel', 'Xe đua thật sự.', 350000, '#bc2f29', [4.0, 2.6, 3.2, 40, 1200], 'vhFormula'),
]

/** 1.52 paint shop: any vehicle in one of these colours (index 1…; 0 = as delivered). */
export const PAINTS = ['#e84a3c', '#ff8a5c', '#f4c04e', '#fff176', '#8fd18a', '#2f8c7f', '#7cc6e8', '#3a64a8', '#8e6bb8', '#f7a8c8', '#ffffff', '#b9bec6', '#2b2f36', '#8a5a3a', '#c8a24a', '#0f5c4a']
/** 1.53 exclusive paints, unlocked with diamonds (systems/gems.ts); appended so old paint indices stay valid. */
export const GEM_PAINTS = [
  { color: '#e3b02c', name: 'Vàng kim' },
  { color: '#ff3fa4', name: 'Hồng neon' },
  { color: '#12d6f0', name: 'Xanh điện' },
  { color: '#6b2cff', name: 'Tím ngân hà' },
  { color: '#101114', name: 'Đen bóng đêm' },
]
/** Paint index (into ALL_PAINTS + 1) of the first exclusive paint. */
export const GEM_PAINT_FROM = PAINTS.length + 1
export const ALL_PAINTS = [...PAINTS, ...GEM_PAINTS.map((p) => p.color)]
