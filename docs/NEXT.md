# Việc đang làm / làm tiếp (backlog 1.53+)

Đọc file này đầu mỗi phiên "làm tiếp". Cập nhật sau mỗi mục xong. Nếu dừng giữa chừng (giới hạn usage 5h ~95 %), ghi rõ "bước tiếp theo".

## Danh sách (thứ tự làm)
1. [x] **Kim cương**: kiếm (đăng nhập mỗi ngày, xong quest chính, thành tựu, chai Pfand vàng, thắng pickleball online); tiêu (quần áo / sơn xe độc quyền, đồ trang trí nhà, vé "đi nhanh" bay nội địa).
2. [x] **Việc làm thêm ở Đức**: giao đồ ăn bằng xe đạp (Lieferando/Wolt, dùng lại logic Grab) ở München / Berlin / Hamburg; Minijob Späti / Bäckerei (mini-game kiểu Circle K bằng tiếng Đức).
3. [x] **Cửa hàng có phòng bên trong ở Đức** (khung shop rooms 1.41): Bäckerei, Döner, Rewe, Apotheke, Späti; mở các chỗ "sắp mở cửa" ở Hàng Khay.
4. [x] **Giấy tờ Đức thành mini-game**: thư Bürgeramt, GEZ / Rundfunkbeitrag, Steuererklärung, Mietvertrag tìm điều khoản bẫy, Kündigung.
5. [x] **Nghề / ngành mới**: Ausbildung đầu bếp, điện, Fachinformatiker — mỗi nghề một mini-game.
6. [x] **Sự kiện theo mùa**: Tết, Trung thu (VN); Oktoberfest (München), Weihnachtsmarkt, tuyết (thời tiết mới).
7. [x] **Trang trí căn hộ riêng ở Đức**: cửa hàng nội thất kiểu IKEA, kéo thả đồ.
8. [x] **Metro TP.HCM** (Bến Thành – Suối Tiên) + xe buýt Đà Nẵng / Sài Gòn.
9. [x] **Bật lại bí mật**: viết bí mật cho 4 thành phố mới, `SECRETS_ENABLED = true`.

## Tiến độ chi tiết
- Mục 1 xong (code + typecheck; chưa chạy test trình duyệt — test một lần ở cuối). Files: systems/gems.ts, ui/GemShop.tsx, data/homeDecor.ts, clothes.ts (shop gems), vehiclesMore.ts (GEM_PAINTS), city.ts (flyFast), Home decorShapes.
- Mục 2 xong (code + typecheck): grab.ts mode de (Lieferfix), systems/deliveryStops.ts, systems/deJobs.ts, minigames/Minijob.tsx, JobBoard DeJobBoard, vehicle lieferRad, nút Minijob ở BAKERY/KIOSK (München + CityParts).
- Mục 3 xong (code + typecheck): shopRoomIds de*, shopRooms.ts country de + spot, plans.ts (deBaeckerei…deSpaeti), registry spawns shop-de*, lô apotheke Berlin/Hamburg, systems/hangKhay.ts (hk.do) + shops sieuThi/choHoa/apotheke/spaeti.
- Mục 4 xong (code + typecheck): systems/dePost.ts (hộp thư, hạn chót, phạt), ui/PostPanel.tsx (panel post), spot wg-post trong WgRoom, paperwork.ts (letter gezWg / kuendigung, clauses amtBrief / gezBescheid / mietvertrag, DE_FORMS steuer), minigame kind deForm (DeFormGame), career.ts rentFlat đọc Mietvertrag trước (flag flat.contract fair|trap).
- Mục 5 xong (code + typecheck): data/trades.ts, minigames/Trades.tsx (KochGame / ElektroGame / FiaeGame, kind 'trade'), systems/trades.ts (ausb.go: Bewerbung letter ausbBewerbung → ca → thi; flags trade.<id>, trade.<id>.count/.day/.done, trade.enrolled/shifts/geselle), CONFIG.trades, nút ở AMT / DE_HOTEL / HBF (CityParts), München AMT + hauptbahnhof + hofbraeuhaus, JobBoard thẻ nghề, quest phụ ausbildungPlus.
- Mục 6 xong (code + typecheck): data/festivals.ts (festivalOn, TET / TRUNG_THU tables, FEST_BOOTHS), systems/festivals.ts (festivalHere, greet, fest.shop / fest.do, startFestivals in boot), components/FestivalDecor.tsx (in Game), items + shops fest*, weather 'snow' (weather.ts, Lighting, Weather.tsx Snow, config particles.snow). Vị trí gian hàng CHƯA kiểm tra bằng ảnh / overlap — làm trong test cuối (ngày test: 20 = Oktoberfest, 36 = Trung thu 2025, 88 = Advent, 170 = Tết 2026).
- Mục 7 xong (code + typecheck): data/furniture.ts (FURNITURE, FLAT fixed / keepFree), systems/flatDecor.ts (flag flat.items JSON, fits / findSpot / buyFurniture, action flat.decor), ui/FlatDecorPanel.tsx (panel flatDecor: SVG plan drag & drop, rotate, store; shop tab), WgRoom FlatFurniture (+ pack interior), laptop action furnish.

- Mục 8 xong (code + typecheck): transit.ts (bus stops dn*/sg*, lines dnR16 / sg03, route sgM1 kind 'M', stations sgBenThanh/sgNhaHat/sgBaSon, places with `drawn`, `routeWords`, `isVnBus`, BUS_RANGE), scene `metro` (registry + server ALL_SCENES + guide link), UBahn/index.tsx Vietnamese words, UBahnEntrances drawn places, BusStops range, SaiGon/DaNang mount them. Sight 'metro' moved to (−41.6, −8.4). Chưa kiểm tra bằng ảnh.
- Mục 9 xong (code + typecheck): 16 bí mật mới trong data/secrets.ts (danang / saigon / berlin / hamburg), `SECRETS_ENABLED = true`, phần thưởng `gems` (mặc định 2, `secretGems`), thẻ bí mật hiện kim cương. Vị trí CHƯA kiểm tra (cả 18 bí mật cũ — bản đồ Hà Nội / München đã đổi nhiều từ 1.10).

## Bước tiếp theo
✅ Xong cả 9 mục, đã test (v153.mjs), version 1.53.0. Chưa commit / push (chờ user). Việc nhỏ còn để ngỏ: 2 cặp va chạm cũ (Sendlinger Tor München, cầu tàu Landungsbrücken Hamburg) — xem CHANGELOG 1.53 "Test".

(Ghi chú cũ:) Tất cả 9 mục đã có code. Còn: MỘT script test headless cho cả 1.53 (vite 5199) — kim cương, Lieferfix, Minijob, shop rooms Đức, Hàng Khay, hộp thư + giấy tờ, học nghề, lễ hội / tuyết, xếp nội thất, metro / xe buýt, bí mật (quét chỗ đi được cho cả 34 điểm + overlap gian hàng lễ hội / lối metro / trạm buýt); sửa lỗi; cập nhật CLAUDE.md; version 1.53.0.
