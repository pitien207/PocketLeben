import type { Localized } from '../i18n/localized'
import type { ShopId } from './shops'

/**
 * 1.53 seasonal festivals (user: "Tết, Trung thu (VN); Oktoberfest (München), Weihnachtsmarkt, tuyết").
 * They follow the GAME calendar (day 1 = CONFIG.time.startDate, systems/calendar.ts dateOf). Lunar dates are a table.
 * A booth stands in the city while the festival runs (components/FestivalDecor.tsx, positions `FEST_BOOTHS`), with a
 * shop and one activity that gives diamonds once per festival and year (systems/festivals.ts).
 */

export type FestId = 'tet' | 'trungThu' | 'oktoberfest' | 'advent'

export interface FestDef {
  id: FestId
  country: 'vn' | 'de'
  name: Localized
  /** Toast on the first day you are in that country during the festival. */
  hello: Localized
  shop: ShopId
  /** The booth's second button. */
  activity: Localized
  /** Possible results of the activity (one is picked). */
  results: Localized[]
}

const L = (vi: string, en: string): Localized => ({ vi, en })

/** Mùng 1 Tết (month-day) by year. */
const TET: Record<number, string> = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11' }
/** Rằm tháng Tám by year. */
const TRUNG_THU: Record<number, string> = { 2025: '10-06', 2026: '09-25', 2027: '09-15', 2028: '10-03', 2029: '09-22', 2030: '09-12', 2031: '10-01', 2032: '09-19' }

const md = (s: string) => s.split('-').map(Number) as [number, number]
/** Days from (month, day) of the festival to (month, day) of the date, in the same year. */
function offset(year: number, mmdd: string, month: number, day: number) {
  const [m, d] = md(mmdd)
  return (Date.UTC(year, month - 1, day) - Date.UTC(year, m - 1, d)) / 86_400_000
}

/** Which festival runs on this date in this country (at most one per country). */
export function festivalOn(date: { year: number; month: number; day: number }, country: 'vn' | 'de'): FestId | null {
  const { year, month, day } = date
  if (country === 'vn') {
    // Tết: from 23 tháng Chạp (about a week before) to mùng 3
    const tet = TET[year]
    if (tet) {
      const o = offset(year, tet, month, day)
      if (o >= -7 && o <= 3) return 'tet'
    }
    const tt = TRUNG_THU[year]
    if (tt) {
      const o = offset(year, tt, month, day)
      if (o >= -3 && o <= 1) return 'trungThu'
    }
    return null
  }
  // Oktoberfest: about 20 Sept – 5 Oct; Weihnachtsmarkt: 27 Nov – 23 Dec
  if ((month === 9 && day >= 20) || (month === 10 && day <= 5)) return 'oktoberfest'
  if ((month === 11 && day >= 27) || (month === 12 && day <= 23)) return 'advent'
  return null
}

/** Snow season in Germany (Dec – Feb). */
export const snowSeason = (month: number) => month === 12 || month <= 2

export const FESTIVALS: Record<FestId, FestDef> = {
  tet: {
    id: 'tet',
    country: 'vn',
    name: L('Tết Nguyên Đán', 'Lunar New Year'),
    hello: L('Tết đến rồi! Phố treo đèn lồng, chợ Tết bán bánh chưng, ông đồ cho chữ trên phố đi bộ.', 'Tết is here! Lanterns everywhere and a Tết market on the walking street.'),
    shop: 'festTet',
    activity: L('Xin chữ ông đồ', 'Ask the calligrapher for a word'),
    results: [L('Ông đồ viết chữ „Phúc“ — chúc bạn năm mới nhiều may mắn.', '“Phúc” — good fortune.'), L('Ông đồ viết chữ „An“ — bình an nơi đất khách.', '“An” — peace abroad.'), L('Ông đồ viết chữ „Chí“ — có chí thì nên.', '“Chí” — where there’s a will.'), L('Ông đồ viết chữ „Học“ — học tiếng Đức chăm vào!', '“Học” — keep studying!')],
  },
  trungThu: {
    id: 'trungThu',
    country: 'vn',
    name: L('Tết Trung thu', 'Mid-Autumn Festival'),
    hello: L('Rằm tháng Tám: phố Hàng Đào treo đèn ông sao, có gian bánh trung thu và rước đèn buổi tối.', 'Mid-Autumn: star lanterns, mooncakes and a lantern walk in the evening.'),
    shop: 'festTrungThu',
    activity: L('Rước đèn ông sao', 'Join the lantern walk'),
    results: [L('Bạn cầm đèn ông sao đi cùng lũ trẻ, nghe tiếng trống múa lân rộn ràng.', 'You walk with the kids and their star lanterns, drums beating.'), L('Chú Cuội, chị Hằng… bọn trẻ kể chuyện cho bạn nghe suốt đường.', 'The kids tell you the moon legend all the way.')],
  },
  oktoberfest: {
    id: 'oktoberfest',
    country: 'de',
    name: L('Oktoberfest', 'Oktoberfest'),
    hello: L('O’zapft is! Oktoberfest bắt đầu — có lều Wiesn trên quảng trường, Brezn khổng lồ và nhạc kèn.', 'O’zapft is! The Wiesn is on: a tent, giant pretzels and brass music.'),
    shop: 'festWiesn',
    activity: L('Thử búa „Hau den Lukas“', 'Try “Hau den Lukas”'),
    results: [L('BOONG! Quả chuông kêu vang — cả lều vỗ tay.', 'DING! The bell rings — the whole tent cheers.'), L('Lên được nửa cột… người Bayern bên cạnh cười: „Nächstes Jahr!“', 'Half way… “Nächstes Jahr!” laughs a Bavarian.'), L('Gần chạm chuông! Bạn được tặng một trái tim Lebkuchen.', 'Almost! You win a gingerbread heart.')],
  },
  advent: {
    id: 'advent',
    country: 'de',
    name: L('Chợ Giáng sinh', 'Christmas market'),
    hello: L('Weihnachtsmarkt đã mở: cây thông, đèn lấp lánh, mùi Glühwein và hạnh nhân rang khắp quảng trường.', 'The Christmas market is open: lights, a tree, mulled wine and roasted almonds.'),
    shop: 'festAdvent',
    activity: L('Hát mừng Giáng sinh cùng mọi người', 'Sing carols with everyone'),
    results: [L('„O Tannenbaum…“ — bạn thuộc cả bài, bà cụ bên cạnh mỉm cười.', '“O Tannenbaum…” — you know every word.'), L('„Stille Nacht…“ — tuyết rơi nhẹ, bạn bỗng nhớ nhà.', '“Stille Nacht…” — snow falls, you miss home.')],
  },
}

/** Where the booth stands (front = the counter side, `yaw` turns +z to the street). */
export interface FestBooth {
  x: number
  z: number
  yaw: number
}
export const FEST_BOOTHS: Partial<Record<string, FestBooth>> = {
  // Hà Nội: phố đi bộ Hàng Đào, between the trees in the middle and the north pavement, counter toward the middle
  vietnam: { x: -23.75, z: -25.2, yaw: Math.PI },
  // München: east side of Marienplatz (the west side has the U-Bahn stairs), counter toward the Mariensäule
  germany: { x: -9, z: -32, yaw: -Math.PI / 2 },
  // Berlin: Breitscheidplatz by the Gedächtniskirche (a real Weihnachtsmarkt spot), west of the U Zoologischer Garten stairs
  berlin: { x: -20, z: 54, yaw: Math.PI },
  // Hamburg: Rathausmarkt
  hamburg: { x: 15, z: -4.4, yaw: -Math.PI / 2 },
}
