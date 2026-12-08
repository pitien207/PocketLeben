import type { Localized } from '../i18n/localized'

/**
 * 1.53 three more Ausbildungen in Germany (user: "Ausbildung đầu bếp, điện, Fachinformatiker — mỗi nghề một mini-game").
 * Optional, next to the main nursing / Studium story: Bewerbung (letter `ausbBewerbung`) → shifts (mini-games in
 * minigames/Trades.tsx) → the final exam (the same game, harder, pass `CONFIG.trades.examPass`). Logic: systems/trades.ts.
 * Workplaces: Koch = hotel kitchen (Berlin / Hamburg hotel, München Hofbräuhaus), Elektroniker = Deutsche-Bahn-like
 * workshop at the Hbf, Fachinformatiker = the city's IT department in the Bürgeramt.
 */

const L = (vi: string, en: string): Localized => ({ vi, en })

export type TradeId = 'koch' | 'elektro' | 'fiae'

export interface TradeDef {
  id: TradeId
  name: Localized
  /** German job title. */
  de: string
  place: Localized
  icon: string
  exam: string
}

export const TRADES: TradeDef[] = [
  { id: 'koch', name: L('Đầu bếp', 'Cook'), de: 'Koch / Köchin', place: L('Bếp khách sạn (München: Hofbräuhaus)', 'Hotel kitchen (Munich: Hofbräuhaus)'), icon: 'pot-of-food', exam: 'Gesellenprüfung' },
  { id: 'elektro', name: L('Thợ điện', 'Electrician'), de: 'Elektroniker/in', place: L('Xưởng điện ở ga trung tâm (Hbf)', 'Electrical workshop at the central station'), icon: 'light-bulb', exam: 'Gesellenprüfung' },
  { id: 'fiae', name: L('Lập trình viên / IT', 'IT specialist'), de: 'Fachinformatiker/in', place: L('Phòng IT của Bürgeramt', 'IT department in the Bürgeramt'), icon: 'laptop', exam: 'IHK-Abschlussprüfung' },
]
export const tradeById = (id: string) => TRADES.find((t) => t.id === id)

// --- Koch: tickets, steps in the right order ---------------------------------------------------------

export interface Step {
  de: string
  vi: string
}
export interface Recipe {
  de: string
  vi: string
  rank: number
  steps: Step[]
}
const S = (de: string, vi: string): Step => ({ de, vi })
const KLOPFEN = S('Fleisch klopfen', 'đập mỏng thịt')
export const RECIPES: Recipe[] = [
  { de: 'Wiener Schnitzel', vi: 'thịt tẩm bột chiên', rank: 0, steps: [KLOPFEN, S('in Mehl wenden', 'lăn bột mì'), S('durch Ei ziehen', 'nhúng trứng'), S('Semmelbrösel', 'lăn vụn bánh mì'), S('in Butterschmalz braten', 'chiên bơ'), S('Zitronenscheibe', 'lát chanh')] },
  { de: 'Gemüsesuppe', vi: 'súp rau', rank: 0, steps: [S('Gemüse schneiden', 'thái rau'), S('anbraten', 'xào sơ'), S('Brühe aufgießen', 'đổ nước dùng'), S('würzen', 'nêm gia vị')] },
  { de: 'Käsespätzle', vi: 'mì trứng phô mai', rank: 0, steps: [S('Teig rühren', 'trộn bột'), S('Spätzle schaben', 'nạo mì vào nồi'), S('Käse schichten', 'rải lớp phô mai'), S('Röstzwiebeln', 'hành phi')] },
  { de: 'Kartoffelsalat', vi: 'salad khoai tây', rank: 1, steps: [S('Kartoffeln kochen', 'luộc khoai'), S('schälen', 'bóc vỏ'), S('in Scheiben schneiden', 'thái lát'), S('Brühe und Essig', 'nước dùng + giấm'), S('Schnittlauch', 'hẹ')] },
  { de: 'Rinderroulade', vi: 'thịt bò cuộn', rank: 1, steps: [KLOPFEN, S('mit Senf bestreichen', 'phết mù tạt'), S('Speck und Gurke', 'thịt xông khói + dưa chuột'), S('rollen', 'cuộn lại'), S('schmoren', 'om')] },
  { de: 'Apfelstrudel', vi: 'bánh táo cuộn', rank: 2, steps: [S('Teig ausziehen', 'kéo mỏng bột'), S('Äpfel schneiden', 'thái táo'), S('Zimt und Zucker', 'quế + đường'), S('rollen', 'cuộn lại'), S('backen', 'nướng'), S('Puderzucker', 'rắc đường bột')] },
]
/** Wrong buttons mixed into the station. */
export const KITCHEN_DISTRACT: Step[] = [S('Salz in den Kaffee', 'muối vào cà phê'), S('frittieren', 'chiên ngập dầu'), S('einfrieren', 'đông lạnh'), S('mit Ketchup', 'thêm tương cà'), S('roh servieren', 'dọn sống')]

// --- Elektro: safety first, then the right wire on each terminal -------------------------------------

export type Wire = 'braun' | 'schwarz' | 'grau' | 'blau' | 'gruengelb'
export const WIRES: { id: Wire; de: string; vi: string; color: string; stripe?: string }[] = [
  { id: 'braun', de: 'braun', vi: 'nâu', color: '#7a4a24' },
  { id: 'schwarz', de: 'schwarz', vi: 'đen', color: '#222228' },
  { id: 'grau', de: 'grau', vi: 'xám', color: '#8f949c' },
  { id: 'blau', de: 'blau', vi: 'xanh dương', color: '#2f6fd1' },
  { id: 'gruengelb', de: 'grün-gelb', vi: 'xanh-vàng', color: '#3aa24a', stripe: '#f4d03a' },
]
export interface Device {
  de: string
  vi: string
  rank: number
  terminals: { label: string; vi: string; wire: Wire }[]
}
export const DEVICES: Device[] = [
  { de: 'Steckdose', vi: 'ổ cắm', rank: 0, terminals: [{ label: 'L', vi: 'dây pha', wire: 'braun' }, { label: 'N', vi: 'dây trung tính', wire: 'blau' }, { label: 'PE', vi: 'dây tiếp đất', wire: 'gruengelb' }] },
  { de: 'Deckenlampe', vi: 'đèn trần', rank: 0, terminals: [{ label: 'L', vi: 'dây pha', wire: 'braun' }, { label: 'N', vi: 'trung tính', wire: 'blau' }, { label: 'PE', vi: 'tiếp đất', wire: 'gruengelb' }] },
  { de: 'Lichtschalter', vi: 'công tắc đèn', rank: 1, terminals: [{ label: 'L (Eingang)', vi: 'pha vào', wire: 'braun' }, { label: '↑ Lampe', vi: 'pha ra đèn', wire: 'schwarz' }] },
  { de: 'Elektroherd (400 V)', vi: 'bếp điện 3 pha', rank: 2, terminals: [{ label: 'L1', vi: 'pha 1', wire: 'braun' }, { label: 'L2', vi: 'pha 2', wire: 'schwarz' }, { label: 'L3', vi: 'pha 3', wire: 'grau' }, { label: 'N', vi: 'trung tính', wire: 'blau' }, { label: 'PE', vi: 'tiếp đất', wire: 'gruengelb' }] },
]
/** The safety steps before touching a wire, in order (the shuffled third one is a trap). */
export const SAFETY: Step[] = [S('Sicherung ausschalten', 'ngắt cầu dao'), S('Spannungsfreiheit prüfen', 'đo xem còn điện không')]
export const SAFETY_TRAP: Step = S('Sofort anschließen', 'đấu luôn cho nhanh')

// --- Fachinformatiker: helpdesk tickets and bugs ------------------------------------------------------

export interface Ticket {
  de: string
  vi: string
  options: { de: string; vi: string; ok?: boolean }[]
}
export const TICKETS: Ticket[] = [
  { de: 'Mein Drucker druckt nicht mehr.', vi: 'Máy in của tôi không in nữa.', options: [{ de: 'Ist er eingeschaltet und im Netzwerk?', vi: 'Máy có bật và nối mạng không?', ok: true }, { de: 'Neuen Drucker bestellen.', vi: 'Đặt mua máy in mới.' }, { de: 'Windows neu installieren.', vi: 'Cài lại Windows.' }] },
  { de: 'Ich habe mein Passwort vergessen.', vi: 'Tôi quên mật khẩu.', options: [{ de: 'Identität prüfen, dann zurücksetzen.', vi: 'Xác minh danh tính rồi đặt lại.', ok: true }, { de: 'Altes Passwort aus der Datenbank vorlesen.', vi: 'Đọc mật khẩu cũ trong cơ sở dữ liệu.' }, { de: 'Neues Passwort per Mail im Klartext.', vi: 'Gửi mật khẩu mới qua mail, không mã hóa.' }] },
  { de: 'Im ganzen Büro geht kein Internet.', vi: 'Cả văn phòng mất mạng.', options: [{ de: 'Router und Switch prüfen.', vi: 'Kiểm tra router và switch.', ok: true }, { de: 'Jeden PC einzeln neu starten.', vi: 'Khởi động lại từng máy.' }, { de: 'Den Vertrag beim Provider kündigen.', vi: 'Hủy hợp đồng nhà mạng.' }] },
  { de: 'Ich habe eine Mail mit „Rechnung.exe“ bekommen.', vi: 'Tôi nhận mail có tệp „Rechnung.exe“.', options: [{ de: 'Nicht öffnen, an die IT-Sicherheit melden.', vi: 'Đừng mở, báo bộ phận an ninh IT.', ok: true }, { de: 'Kurz öffnen und schauen.', vi: 'Mở thử xem sao.' }, { de: 'An alle Kollegen weiterleiten.', vi: 'Chuyển tiếp cho cả phòng.' }] },
  { de: 'Mein PC ist extrem langsam.', vi: 'Máy tính chậm kinh khủng.', options: [{ de: 'Im Task-Manager schauen, was so viel braucht.', vi: 'Xem Task-Manager chương trình nào ngốn máy.', ok: true }, { de: 'Mehr Bildschirme anschließen.', vi: 'Cắm thêm màn hình.' }, { de: 'Den PC in den Kühlschrank stellen.', vi: 'Cho máy vào tủ lạnh.' }] },
  { de: 'Der Bildschirm bleibt schwarz.', vi: 'Màn hình cứ đen thui.', options: [{ de: 'Kabel und Eingangsquelle prüfen.', vi: 'Kiểm tra dây và nguồn vào.', ok: true }, { de: 'Den Bildschirm sofort wegwerfen.', vi: 'Vứt màn hình đi luôn.' }, { de: 'Das Passwort zurücksetzen.', vi: 'Đặt lại mật khẩu.' }] },
]
export interface BugHunt {
  task: Localized
  lines: string[]
  bug: number
  why: Localized
}
export const BUGS: BugHunt[] = [
  { task: L('Hàm kiểm tra đủ 18 tuổi — 18 tuổi bị báo sai.', 'Age check — 18 is rejected.'), lines: ['funktion istVolljaehrig(alter):', '  wenn alter > 18:', '    gib wahr zurück', '  gib falsch zurück'], bug: 1, why: L('Phải là alter >= 18', 'Should be alter >= 18') },
  { task: L('Tính tổng 1 đến 10 — kết quả ra 10.', 'Sum 1 to 10 — the result is 10.'), lines: ['summe = 0', 'für i von 1 bis 10:', '  summe = i', 'gib summe zurück'], bug: 2, why: L('Phải là summe = summe + i', 'Should be summe = summe + i') },
  { task: L('Tính thuế 19 % — giá gấp 20 lần!', '19 % VAT — the price is 20 times higher!'), lines: ['preis = 19.99', 'mwst = preis * 19', 'gesamt = preis + mwst', 'zeige gesamt'], bug: 1, why: L('Phải nhân 0,19', 'Should be * 0.19') },
  { task: L('Script sao lưu — sau khi chạy, thư mục trống trơn.', 'Backup script — the folder is empty afterwards.'), lines: ['für jede datei in ordner:', '  lösche datei', 'zeige "Backup fertig"'], bug: 1, why: L('Sao lưu là chép (kopiere), không phải xóa!', 'A backup copies, it doesn’t delete!') },
  { task: L('Đăng nhập — ai cũng vào được.', 'Login — anyone gets in.'), lines: ['eingabe = frage("Passwort?")', 'wenn eingabe = passwort:', '  einloggen()', 'sonst: zeige "Falsch"'], bug: 1, why: L('So sánh phải dùng ==, không phải gán =', 'Compare with ==, not assign =') },
]
