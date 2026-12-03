import type { EateryDef } from './eateries'

/** 1.50 The eateries of Đà Nẵng and TP.HCM (rooms: scenes/ShopRoom, doors: scenes/cities/*Layout.ts). */
export const CITY_EATERY_IDS = ['miQuang', 'banhXeo', 'haiSan', 'comTam', 'banhMiSg', 'caPheVot'] as const
export type CityEateryId = (typeof CITY_EATERY_IDS)[number]
type Def = Omit<EateryDef, 'id' | 'sign'> & { id: CityEateryId; bg: string; fg: string; sub: string }

export const CITY_EATERIES: Record<CityEateryId, Def> = {
  miQuang: {
    id: 'miQuang', name: { vi: 'Mì Quảng Bà Mua', en: 'Bà Mua’s mì Quảng' }, short: 'Mì Quảng', sub: 'Mì Quảng gà · tôm thịt · ếch', bg: '#c8322b', fg: '#ffe08a', owner: 'baMua', shop: 'miQuang', hours: [6, 22],
    orders: ['2 tô mì Quảng gà', '1 mì Quảng ếch + bánh tráng', '3 tô mì Quảng tôm thịt'],
    hello: [{ vi: 'Mì Quảng nước xâm xấp thôi con, bẻ bánh tráng vô ăn mới đúng điệu!', en: 'Just a little broth — break the rice cracker into it!' }, { vi: 'Ăn cay được không con? Ớt xanh Quảng Nam cay lắm nghen.', en: 'Spicy? Our green chillies bite.' }],
  },
  banhXeo: {
    id: 'banhXeo', name: { vi: 'Bánh Xèo Bà Dưỡng', en: 'Bà Dưỡng’s bánh xèo' }, short: 'Bánh xèo', sub: 'Bánh xèo · Nem lụi', bg: '#2f6b4f', fg: '#ffe7a8', owner: 'coDuong', shop: 'banhXeo', hours: [9, 22],
    orders: ['2 phần bánh xèo tôm', '10 cây nem lụi', '1 bánh xèo + 5 nem lụi'],
    hello: [{ vi: 'Cuốn bánh xèo với rau sống, chấm nước lèo đậu phộng là quên lối về luôn!', en: 'Roll it with herbs, dip in peanut sauce!' }, { vi: 'Nghe tiếng xèo xèo không con? Mới đổ bột đó!', en: 'Hear it sizzle? Fresh batter!' }],
  },
  haiSan: {
    id: 'haiSan', name: { vi: 'Hải Sản Mỹ Khê', en: 'Mỹ Khê seafood' }, short: 'Hải sản', sub: 'Tôm · Mực · Nghêu hấp sả', bg: '#2f8c9f', fg: '#ffffff', owner: 'chuTuBien', shop: 'haiSan', hours: [10, 23],
    orders: ['1 kg nghêu hấp sả', '2 phần mực một nắng', '1 lẩu hải sản'],
    hello: [{ vi: 'Mực câu hồi khuya, còn nhấp nháy đây nè con. Nướng muối ớt hay hấp gừng?', en: 'Squid caught last night. Grilled or steamed?' }, { vi: 'Ngồi ngó biển ăn nghêu hấp sả, hết sảy con ơi!', en: 'Clams with a sea view!' }],
  },
  comTam: {
    id: 'comTam', name: { vi: 'Cơm Tấm Ba Ghiền', en: 'Ba Ghiền broken rice' }, short: 'Cơm tấm', sub: 'Sườn bì chả · Trứng ốp la', bg: '#c8322b', fg: '#ffe08a', owner: 'diNam', shop: 'comTam', hours: [6, 22],
    orders: ['2 dĩa cơm tấm sườn bì chả', '1 cơm tấm sườn + trứng', '4 hộp cơm tấm văn phòng'],
    hello: [{ vi: 'Sườn bự bằng bàn tay nè cưng! Ăn sườn bì chả hay thêm trứng?', en: 'Ribs as big as your hand! Add an egg?' }, { vi: 'Chan nước mắm kẹo kẹo vô, trời ơi nó đã!', en: 'Pour on the sweet fish sauce — so good!' }],
  },
  banhMiSg: {
    id: 'banhMiSg', name: { vi: 'Bánh Mì Hòa Mã', en: 'Hòa Mã bánh mì' }, short: 'Bánh mì chảo', sub: 'Bánh mì chảo · Pate · Xíu mại', bg: '#f4c04e', fg: '#5b3a1a', owner: 'chuHoaMa', shop: 'banhMiSg', hours: [6, 20],
    orders: ['3 ổ bánh mì thịt', '1 bánh mì chảo đầy đủ', '2 bánh mì xíu mại'],
    hello: [{ vi: 'Chảo nóng hổi: trứng, pate, chả, cá mòi — xé bánh mì chấm liền nghen!', en: 'Hot pan: eggs, pâté, ham — tear the bread and dip!' }, { vi: 'Quán này bán từ 1958 đó con, công thức y chang.', en: 'Same recipe since 1958.' }],
  },
  caPheVot: {
    id: 'caPheVot', name: { vi: 'Cà Phê Vợt', en: 'Sock-brewed coffee' }, short: 'Cà phê vợt', sub: 'Cà phê vợt · Bạc xỉu', bg: '#5b3a2a', fg: '#ffe7b0', owner: 'ongBa', shop: 'caPheVot', hours: [4, 24],
    orders: ['3 bạc xỉu đá', '2 cà phê sữa', '1 cà phê đen + 1 trà đá'],
    hello: [{ vi: 'Cà phê kho trong siêu đất, rót qua vợt — sáu mấy năm rồi qua vẫn pha vậy.', en: 'Brewed in a clay pot through a cloth sock for sixty years.' }, { vi: 'Đen đá, sữa đá hay bạc xỉu? Trà đá free nghen!', en: 'Black, milk, or bạc xỉu? Free iced tea!' }],
  },
}
