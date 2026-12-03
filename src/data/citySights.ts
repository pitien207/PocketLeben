import type { I18nKey } from '../i18n'
import type { Localized } from '../i18n/localized'
import type { ActionIconName } from './tasks'

/**
 * 1.50 Sights of Đà Nẵng and TP.HCM (1.51 also Berlin and Hamburg): stand there → "Ngắm cảnh" (a short story, flag `sight.<city>.<id>`), the side quests
 * "Khám phá Đà Nẵng / Sài Gòn". Some have something to do (`action`). Positions: scenes/cities/*Layout.ts.
 */
export interface CitySight {
  id: string
  name: Localized
  zone: { x: number; z: number; halfX: number; halfZ: number }
  blurb: Localized
  action?: { label: I18nKey; icon: ActionIconName; id: string; arg?: string }
}
const N = (vi: string, en: string): Localized => ({ vi, en })
const S = (id: string, vi: string, en: string, x: number, z: number, halfX: number, halfZ: number, blurb: string, action?: CitySight['action']): CitySight => ({ id, name: N(vi, en), zone: { x, z, halfX, halfZ }, blurb: N(blurb, en), action })

export type SightCity = 'danang' | 'saigon' | 'berlin' | 'hamburg'
export const SIGHTS: Record<SightCity, CitySight[]> = {
  danang: [
    S('cauRong', 'Cầu Rồng', 'Dragon Bridge', 20, 10.6, 3, 1.4, 'Con rồng thép vàng dài hơn 500 m bay qua sông Hàn. 21h tối là rồng phun lửa rồi phun nước — nhớ canh giờ ra xem!', { label: 'action.dragonFire', icon: 'sight', id: 'city.dragon' }),
    S('cauSongHan', 'Cầu Sông Hàn', 'Hàn River Bridge', 4, -76, 5, 2.4, 'Cầu quay đầu tiên do kỹ sư Việt Nam làm. Nửa đêm, nhịp giữa quay 90 độ cho tàu lớn đi qua.'),
    S('cauTinhYeu', 'Cầu Tình Yêu', 'Love Bridge', 11, -23, 3.4, 2.4, 'Cầu tàu treo đầy ổ khóa và đèn trái tim đỏ. Các đôi khóa tên mình vào đây rồi ném chìa khóa xuống sông.'),
    S('caChep', 'Cá chép hóa rồng', 'Carp turning into a dragon', 20, -30.4, 2.4, 1.2, 'Tượng đá trắng nặng 200 tấn bên sông Hàn: cá chép vượt sóng để hóa rồng. Miệng cá phun nước xuống sông.'),
    S('choHan', 'Chợ Hàn', 'Hàn Market', -36, -45.4, 4, 1.2, 'Chợ hơn 100 năm tuổi: mực rim, bò khô, chả bò, nón lá, áo dài may lấy liền. Nhớ trả giá một chút nhé!'),
    S('conGa', 'Nhà thờ Con Gà', 'Pink Cathedral', -59, -45.6, 3, 1.4, 'Nhà thờ Chính tòa màu hồng xây năm 1923. Trên đỉnh tháp có con gà quay theo gió nên ai cũng gọi là Nhà thờ Con Gà.'),
    S('cham', 'Bảo tàng Chăm', 'Cham Museum', -21, 23, 1.2, 4, 'Nơi giữ nhiều tượng đá Chăm nhất thế giới: vũ nữ Trà Kiệu, đài thờ Mỹ Sơn, chim thần Garuda.'),
    S('hanhChinh', 'Tòa nhà Hành chính', 'Administration Centre', -62, -73.4, 4, 1.2, 'Tòa tháp tròn 34 tầng, người Đà Nẵng hay gọi vui là „trái bắp". Tầng cao nhìn thấy cả sông lẫn biển.'),
    S('sunWheel', 'Asia Park · Sun Wheel', 'Asia Park · Sun Wheel', -60, 57, 3, 1.4, 'Vòng quay cao 115 m, lên tới đỉnh thấy Cầu Rồng, núi Sơn Trà và cả thành phố lên đèn.', { label: 'action.rideWheel', icon: 'ticket', id: 'city.wheel' }),
    S('myKhe', 'Biển Mỹ Khê', 'Mỹ Khê beach', 64, 4, 3, 4, 'Một trong những bãi biển đẹp nhất hành tinh (tạp chí Forbes). Cát trắng mịn, sóng êm, sáng sớm cả thành phố ra tắm biển.', { label: 'action.swim', icon: 'sight', id: 'city.swim' }),
    S('thung', 'Thúng chai ngư dân', 'Basket boats', 66, -30, 2.6, 2, 'Ngư dân đan thuyền bằng tre, trét dầu rái, tròn như cái thúng. Chèo phải lắc mái chèo kiểu số 8, không khéo là quay vòng vòng!'),
    S('linhUng', 'Chùa Linh Ứng · Tượng Quan Âm', 'Linh Ứng pagoda · Lady Buddha', 35, -79.4, 4, 1.4, 'Tượng Phật Bà cao 67 m nhìn ra biển, trong lòng tượng có 17 tầng thờ. Ngư dân tin Phật Bà che chở cho tàu thuyền ngoài khơi.', { label: 'action.prayHere', icon: 'comfort', id: 'city.pray', arg: 'linhUng' }),
    S('vooc', 'Voọc chà vá Sơn Trà', 'Sơn Trà monkeys', 28, -72, 1.8, 1.6, 'Bán đảo Sơn Trà có hàng ngàn con voọc chà vá chân nâu — „nữ hoàng linh trưởng". Đừng cho chúng ăn bánh kẹo nhé.'),
    S('nguHanh', 'Ngũ Hành Sơn', 'Marble Mountains', 34, 44, 4, 1.6, 'Năm ngọn núi đá cẩm thạch Kim – Mộc – Thủy – Hỏa – Thổ. Trong núi có hang động, dưới chân là làng đá Non Nước tạc tượng mấy trăm năm nay.'),
    S('capTreo', 'Ga cáp treo Bà Nà', 'Bà Nà cable car', -72, -52, 2, 1.4, 'Cáp treo một dây từng giữ kỷ lục dài nhất thế giới: 20 phút lơ lửng qua rừng, từ 35 độ lên 18 độ.', { label: 'action.cableUp', icon: 'ticket', id: 'city.cableUp' }),
    S('cauVang', 'Cầu Vàng', 'Golden Bridge', 0, -206.4, 8, 2.4, 'Cây cầu dát vàng dài 150 m nằm trên hai bàn tay đá khổng lồ, cao 1.400 m giữa mây. Ảnh chụp ở đây đi khắp thế giới!'),
    S('langPhap', 'Làng Pháp Bà Nà', 'French Village', 0, -186, 6, 1.6, 'Làng cổ kiểu Pháp trên đỉnh núi: quảng trường lát đá, hoa tulip, đêm nào cũng có lễ hội.', { label: 'action.cableDown', icon: 'ticket', id: 'city.cableDown' }),
  ],
  saigon: [
    S('benThanh', 'Chợ Bến Thành', 'Bến Thành Market', -60, -12, 4, 1.4, 'Ngôi chợ biểu tượng của Sài Gòn (1914), tháp đồng hồ bốn mặt. Trong chợ bán đủ thứ: mắm, vải, trái cây, bánh tráng… và cả nghệ thuật trả giá.'),
    S('ducBa', 'Nhà thờ Đức Bà', 'Notre-Dame Cathedral', 3, -69.4, 4, 1.4, 'Gạch đỏ chở từ Marseille sang, hai tháp chuông cao 57 m (1880). Trước cửa là tượng Đức Mẹ Hòa Bình.'),
    S('buuDien', 'Bưu điện Trung tâm', 'Central Post Office', 33, -72.4, 4, 1.2, 'Tòa nhà vàng 1891, mái vòm thép đẹp như nhà ga. Bên trong còn hai tấm bản đồ vẽ tay và buồng điện thoại gỗ.', { label: 'action.postcard', icon: 'book', id: 'city.postcard' }),
    S('dinh', 'Dinh Độc Lập', 'Independence Palace', -52, -69, 5, 1.6, 'Công trình của kiến trúc sư Ngô Viết Thụ, mặt tiền như những đốt trúc. Ngày 30/4/1975, xe tăng tiến qua cổng chính — chiến tranh kết thúc.'),
    S('ubnd', 'Trụ sở UBND Thành phố', 'City Hall', 0, -33.6, 4, 1.4, 'Tòa thị chính kiểu Pháp (1909) ở đầu phố đi bộ Nguyễn Huệ. Buổi tối lên đèn vàng rực.'),
    S('nguyenHue', 'Phố đi bộ Nguyễn Huệ', 'Nguyễn Huệ walking street', 0, 24, 4, 4, 'Con kênh xưa được lấp thành đại lộ, nay là phố đi bộ: nhạc đường phố, ván trượt, đường hoa mỗi dịp Tết.'),
    S('nhaHat', 'Nhà hát Thành phố', 'Opera House', 44, -8, 4, 1.2, 'Nhà hát hơn 120 tuổi với vòm cung hoa văn kiểu Pháp. Hay diễn „À Ố Show" — xiếc tre Việt Nam.'),
    S('bitexco', 'Tháp Bitexco', 'Bitexco Tower', 64, 27, 3, 1.2, 'Tòa tháp 68 tầng hình búp sen, có sân bay trực thăng nhô ra ở tầng 52 và đài quan sát nhìn cả thành phố.', { label: 'action.skydeck', icon: 'ticket', id: 'city.skydeck' }),
    S('landmark81', 'Ngắm Landmark 81', 'Landmark 81', 0, 66, 3, 3, 'Bên kia sông là Landmark 81 — 461 m, tòa nhà cao nhất Việt Nam, dáng như bó tre. Cạnh đó là cầu Ba Son dây văng.'),
    S('benNhaRong', 'Bến Nhà Rồng', 'Nhà Rồng Wharf', -61, 60.4, 4, 0.8, 'Trụ sở hãng tàu 1863, mái có đôi rồng chầu. Từ bến này, năm 1911 người thanh niên Nguyễn Tất Thành lên tàu đi tìm đường cứu nước.'),
    S('hoConRua', 'Hồ Con Rùa', 'Turtle Lake', 62, -71.4, 4, 1.4, 'Vòng xoay hình bát giác với đài hoa vươn cao. Chiều chiều giới trẻ ra ngồi ăn bánh tráng trộn, uống nước dừa.'),
    S('duongSach', 'Đường sách Nguyễn Văn Bình', 'Book Street', -20, -73, 3, 1.6, 'Con đường rợp bóng cây chỉ toàn sách. Ngồi ghế bệt đọc cả buổi không ai đuổi.', { label: 'action.readHere', icon: 'book', id: 'city.read' }),
    S('thaoCamVien', 'Thảo Cầm Viên', 'Zoo & Botanical Garden', 65, -25, 4, 1.4, 'Một trong những vườn thú lâu đời nhất thế giới (1864): voi, hươu cao cổ, sư tử… và hàng ngàn cây cổ thụ.'),
    S('buiVien', 'Phố Tây Bùi Viện', 'Bùi Viện street', -32, 32, 5, 3, 'Ban ngày lim dim, ban đêm rực đèn neon. Bia, ốc, nhạc sống, đủ thứ tiếng trên đời.'),
    S('chuaBa', 'Chùa Bà Thiên Hậu', 'Thiên Hậu Temple', 54, 38.4, 3, 1.2, 'Ngôi chùa của người Hoa Chợ Lớn (1760), mái gốm tượng người nhỏ xíu. Vòng nhang khổng lồ treo cháy cả tháng.', { label: 'action.prayHere', icon: 'comfort', id: 'city.pray', arg: 'chuaBa' }),
    S('chungCuCafe', 'Chung cư cà phê 42', 'Café Apartments', 8, 28, 1.6, 4, 'Khu chung cư cũ mà mỗi căn hộ là một quán cà phê. Đi thang máy mất 3.000đ, vào quán uống nước được trả lại.'),
    S('tranHungDao', 'Tượng Trần Hưng Đạo', 'Trần Hưng Đạo statue', 24, 58.4, 3, 1.2, 'Đức Thánh Trần chỉ tay xuống sông — tượng đài quen thuộc của Hải quân bên bến Bạch Đằng.'),
    S('metro', 'Ga Metro Bến Thành', 'Bến Thành metro station', -44.6, -6.6, 1.6, 1.0, 'Tuyến Metro số 1 Bến Thành – Suối Tiên, chạy từ tháng 12/2024. Ga ngầm có giếng trời hình hoa sen.'),
  ],
  berlin: [
    S('tor', 'Cổng Brandenburg', 'Brandenburg Gate', -50, -38, 5, 1.4, 'Cổng thành 1791 với cỗ xe bốn ngựa trên nóc. Suốt thời Bức tường cổng nằm giữa vùng cấm; đêm 9/11/1989 người hai miền ôm nhau ở đây.'),
    S('reichstag', 'Tòa nhà Reichstag', 'Reichstag', -50, -61.4, 5, 1.6, 'Quốc hội Đức. Mái vòm kính cho dân đi vòng trôn ốc lên trên, nhìn xuống đầu các nghị sĩ — ý là dân ở trên chính quyền.', { label: 'action.dome', icon: 'sight', id: 'city.dome' }),
    S('sieges', 'Cột Chiến thắng', 'Victory Column', -70, -70.6, 2.4, 1.4, 'Cột cao 67 m, trên đỉnh là nữ thần mạ vàng. Người Berlin gọi thân mật là „Goldelse" — cô Else vàng.'),
    S('stelae', 'Đài tưởng niệm Holocaust', 'Holocaust Memorial', -64.6, -33, 1.2, 8, '2.711 khối bê tông xám tưởng nhớ 6 triệu người Do Thái bị Đức Quốc xã sát hại. Đi vào giữa, tiếng phố xá lặng dần. Nơi này xin giữ yên lặng.'),
    S('linden', 'Đại lộ Unter den Linden', 'Unter den Linden', -14, -33, 4, 2, 'Đại lộ „dưới hàng cây đoạn" dẫn từ Cổng Brandenburg tới Đảo Bảo tàng. Đại học Humboldt ở ngay bên đường — Einstein từng dạy ở đây.'),
    S('dom', 'Nhà thờ Berliner Dom', 'Berlin Cathedral', 38, -41, 4, 1.4, 'Nhà thờ lớn nhất Berlin trên Đảo Bảo tàng, mái vòm đồng xanh cao 98 m. Leo 270 bậc là nhìn thấy cả trung tâm.'),
    S('museum', 'Đảo Bảo tàng', 'Museum Island', 61, -47.6, 4, 1.4, 'Năm bảo tàng trên một hòn đảo giữa sông Spree, di sản UNESCO. Cổng Ishtar của Babylon và tượng nữ hoàng Nefertiti đang ở đây.', { label: 'action.museum', icon: 'ticket', id: 'city.museum' }),
    S('fernsehturm', 'Tháp truyền hình', 'TV Tower', 62, -12.4, 3, 1.2, 'Tháp cao 368 m, cao nhất nước Đức. Nắng chiếu lên quả cầu thép thành hình chữ thập — người Đông Đức cũ gọi vui là „Cái phạt của Giáo hoàng".', { label: 'action.tvTower', icon: 'ticket', id: 'city.tvTower' }),
    S('weltuhr', 'Đồng hồ thế giới', 'World Clock', 48, -11.6, 2.4, 1.0, 'Điểm hẹn kinh điển ở Alexanderplatz: 24 mặt đồng hồ ghi giờ các thành phố — tìm thử xem có Hà\u00a0Nội không!'),
    S('rathaus', 'Tòa thị chính Đỏ', 'Red Town Hall', 37, -11.4, 4, 1.0, 'Rotes Rathaus xây bằng gạch đỏ năm 1869 — „đỏ" vì màu gạch, không phải vì chính trị.'),
    S('gendarmen', 'Quảng trường Gendarmenmarkt', 'Gendarmenmarkt', -52, 38, 5, 1.6, 'Nhiều người bảo đây là quảng trường đẹp nhất Berlin: Nhà hòa nhạc ở giữa, hai nhà thờ song sinh Pháp và Đức hai bên.'),
    S('charlie', 'Checkpoint Charlie', 'Checkpoint Charlie', -20, 26.6, 2.4, 1.4, 'Chốt gác nổi tiếng nhất thời Chiến tranh Lạnh. Năm 1961 xe tăng Mỹ và Liên Xô chĩa nòng vào nhau ngay tại đây suốt 16 tiếng.'),
    S('potsdamer', 'Potsdamer Platz', 'Potsdamer Platz', -2, 40.4, 2.6, 1.2, 'Từng là bãi đất trống giữa hai bức tường, giờ là rừng nhà cao tầng. Cột đèn xanh đỏ là bản sao đèn giao thông đầu tiên của châu Âu (1924).'),
    S('eastSide', 'East Side Gallery', 'East Side Gallery', 48, 17.6, 12, 1.0, 'Đoạn Bức tường dài nhất còn lại, hơn 100 bức tranh của họa sĩ khắp thế giới. Nổi tiếng nhất là „Nụ hôn" và chiếc Trabant đâm thủng tường.', { label: 'action.photoWall', icon: 'sight', id: 'city.photoWall' }),
    S('oberbaum', 'Cầu Oberbaumbrücke', 'Oberbaum Bridge', 19, 54.4, 4, 1.2, 'Cây cầu gạch đỏ hai tháp nối Kreuzberg với Friedrichshain, tàu U1 màu vàng chạy ầm ầm trên đầu.'),
    S('gedaechtnis', 'Nhà thờ Tưởng niệm', 'Memorial Church', -4, 63.4, 3, 1.0, 'Tháp chuông gãy vì bom năm 1943 được giữ nguyên để nhắc về chiến tranh. Nhà thờ mới bên cạnh ghép từ 21.000 ô kính xanh.'),
    S('zoo', 'Cổng voi Sở thú Berlin', 'Berlin Zoo', -22, 64.4, 2.2, 1.0, 'Sở thú lâu đời nhất nước Đức (1844), nhiều loài nhất thế giới. Cổng vào có hai chú voi đá đội mái cong kiểu Á Đông.'),
    S('mauerpark', 'Công viên Mauerpark', 'Mauerpark', -44, 55, 2.6, 1.2, 'Công viên trên dải đất cũ của Bức tường. Chủ nhật có chợ đồ cũ và sân karaoke ngoài trời, ai hát cũng được vỗ tay.'),
    S('hbf', 'Ga Berlin Hauptbahnhof', 'Berlin Central Station', 4, -97.6, 3, 1.0, 'Nhà ga nhiều tầng lớn nhất châu Âu, toàn kính và thép. Từ đây ICE đi Hamburg chưa tới hai tiếng.'),
  ],
  hamburg: [
    S('elphi', 'Elbphilharmonie', 'Elbphilharmonie', 36, 58.6, 5, 0.9, 'Nhà hòa nhạc bằng kính hình con sóng đặt trên kho ca cao cũ. Người Hamburg gọi là „Elphi". Lên sân Plaza ngắm cảng thì miễn phí!', { label: 'action.plaza', icon: 'sight', id: 'city.plaza' }),
    S('speicher', 'Khu kho Speicherstadt', 'Speicherstadt', 40.5, 20, 3, 1.2, 'Khu nhà kho lớn nhất thế giới dựng trên cọc gỗ sồi, di sản UNESCO. Ngày xưa chứa cà phê, trà, gia vị, thảm.'),
    S('wasserschloss', 'Lâu đài nước Wasserschloss', 'Wasserschloss', 68.5, 38.4, 2, 1.4, 'Ngôi nhà gạch như lâu đài tí hon giữa hai nhánh kênh — góc chụp ảnh nổi tiếng nhất Speicherstadt.'),
    S('wunderland', 'Miniatur Wunderland', 'Miniatur Wunderland', 62, -0.4, 3, 1.0, 'Mô hình tàu hỏa lớn nhất thế giới: hơn 1.000 đoàn tàu, cả sân bay có máy bay cất cánh thật.', { label: 'action.wunderland', icon: 'ticket', id: 'city.wunderland' }),
    S('michel', 'Nhà thờ Michel', 'St. Michaelis', -48, 31.6, 4, 1.4, 'Nhà thờ St. Michaelis, biểu tượng của Hamburg. Thủy thủ về cảng nhìn thấy tháp Michel là biết đã tới nhà.', { label: 'action.climb', icon: 'ticket', id: 'city.climb' }),
    S('landung', 'Cầu tàu Landungsbrücken', 'Landungsbrücken', -36, 52.4, 6, 1.4, 'Bến tàu dài 700 m nổi trên mặt nước. Sáng sớm mù sương, còi tàu vang, mùi Fischbrötchen thơm lừng.', { label: 'action.harbourTrip', icon: 'ticket', id: 'city.harbourTrip' }),
    S('rickmer', 'Tàu buồm Rickmer Rickmers', 'Rickmer Rickmers', -42, 64.2, 4, 1.0, 'Tàu buồm ba cột 1896 sơn xanh, từng chở gạo và tre từ châu Á, giờ là bảo tàng nổi.'),
    S('elbtunnel', 'Hầm Elbtunnel cũ', 'Old Elbe Tunnel', -66, 54.4, 3, 1.2, 'Hầm đi bộ dưới đáy sông Elbe từ 1911, đi xuống bằng thang máy chở cả ô tô. Bên kia sông nhìn lại thành phố đẹp nhất.'),
    S('uboot', 'Tàu ngầm U-434', 'Submarine U-434', -72, 58.4, 2.4, 0.8, 'Tàu ngầm Liên Xô thật, dài 90 m, giờ nằm nghỉ ở chợ cá cho khách chui vào xem.'),
    S('fischmarkt', 'Chợ cá Fischmarkt', 'Fish Market', -68, 26.4, 4, 1.0, 'Mở từ năm 1703, chỉ họp sáng Chủ nhật từ 5 giờ. Người bán vừa rao vừa ném cá, hội trường có ban nhạc rock.'),
    S('rathaus', 'Tòa thị chính Hamburg', 'Hamburg City Hall', 4, -9.4, 5, 1.2, 'Tòa nhà 647 phòng — nhiều hơn cả Cung điện Buckingham! Tháp cao 112 m, dựng trên 4.000 cọc gỗ.'),
    S('arkaden', 'Dãy Alsterarkaden', 'Alster Arcades', 20.4, -19, 1.2, 4, 'Dãy hành lang vòm trắng kiểu Venice bên kênh, có thiên nga bơi ngay dưới chân.'),
    S('alster', 'Hồ Binnenalster', 'Binnenalster', 12, -33, 8, 1.2, 'Hồ giữa lòng phố với cột nước phun cao 60 m. Thiên nga Alster được thành phố nuôi từ thế kỷ 16 và có luật bảo vệ riêng.'),
    S('aussen', 'Hồ Außenalster', 'Außenalster', 12, -66.5, 8, 2.4, 'Cả hồ đầy thuyền buồm trắng. Chạy bộ một vòng hồ là 7,4 km — thú vui sau giờ làm của người Hamburg.'),
    S('chile', 'Tòa nhà Chilehaus', 'Chilehaus', 44, 0.4, 4, 1.0, 'Tòa nhà gạch hình mũi tàu (1924), xây bằng 4,8 triệu viên gạch, di sản UNESCO.'),
    S('reeperbahn', 'Phố Reeperbahn', 'Reeperbahn', -34, -30, 4, 2.4, 'Con phố đêm nổi tiếng nhất nước Đức. Ngày xưa thợ bện dây thừng (Reep) cho tàu biển ở đây.'),
    S('beatles', 'Quảng trường Beatles', 'Beatles-Platz', -44, -27.4, 3, 1.4, 'The Beatles chơi nhạc ở St. Pauli gần 300 đêm trước khi nổi tiếng. John Lennon nói: „Tôi sinh ra ở Liverpool nhưng lớn lên ở Hamburg."'),
    S('tuerme', 'Tháp Nhảy múa', 'Dancing Towers', -70, -24.8, 3, 1.0, 'Hai tòa tháp kính uốn hông như đang nhảy tango ở đầu phố Reeperbahn.'),
    S('dom', 'Hội chợ Hamburger Dom', 'Hamburger Dom', -52, -73, 4, 1.4, 'Hội chợ lớn nhất miền bắc nước Đức, mỗi năm ba lần: vòng quay, kẹo hạnh nhân, bánh gừng.', { label: 'action.rideWheel', icon: 'ticket', id: 'city.wheel' }),
    S('planten', 'Công viên Planten un Blomen', 'Planten un Blomen', 60, -39, 3, 1.4, 'Tên tiếng Hạ Đức nghĩa là „Cây và Hoa". Tối hè có đài phun nước ánh sáng theo nhạc, xem miễn phí.'),
    S('strand', 'Bãi biển sông Elbe', 'Elbe beach', 64, 53.6, 3, 1.6, 'Bãi cát bên sông, ngồi ghế Strandkorb ngắm tàu container to như tòa nhà trôi qua. Có cả hải cẩu ghé chơi.'),
  ],
}
