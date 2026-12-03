import type { Localized } from '../i18n/localized'

/**
 * 1.50 The three Vietnamese cities (user: "thêm Đà Nẵng và TP.HCM, chọn thành phố khi bắt đầu, bay qua lại"). Hà Nội is
 * the old scene `vietnam`. The whole Vietnam story (home, German centre, Mai Anh office, papers, side jobs) can be
 * played in each of them: flag `city.home` = where the family lives (picked for a new game), `city.now` = the city you
 * are in. The rooms behind the doors are shared scenes; their exits lead back to the city you are in (systems/city.ts).
 * No imports from the game here.
 */

export type CityId = 'hanoi' | 'danang' | 'saigon'
export type CityScene = 'vietnam' | 'danang' | 'saigon'

/**
 * "Hà Nội" with a hard space: systems/city.ts rewrites the plain names of Hà Nội places in story texts while you are in
 * another city; text that really means Hà Nội uses these names, which are never rewritten.
 */
export const HN = 'Hà Nội'

export interface CityDef {
  id: CityId
  scene: CityScene
  name: Localized
  /** Two lines for the new-game card. */
  tagline: Localized
  famous: Localized
  airport: Localized
  code: string
  /** The visa place the xe ôm takes you to. */
  visaPlace: Localized
}

export const CITY_IDS: CityId[] = ['hanoi', 'danang', 'saigon']

export const CITIES: Record<CityId, CityDef> = {
  hanoi: {
    id: 'hanoi',
    scene: 'vietnam',
    name: { vi: HN, en: 'Hanoi' },
    tagline: { vi: 'Phố cổ, hồ Gươm, phở nóng', en: 'Old Quarter, lake, hot phở' },
    famous: { vi: 'Đền Ngọc Sơn · cầu Thê Húc · Nhà thờ Lớn · phố đi bộ', en: 'Ngọc Sơn temple · Thê Húc bridge · cathedral' },
    airport: { vi: 'Sân bay Nội Bài', en: 'Nội Bài Airport' },
    code: 'HAN',
    visaPlace: { vi: 'Đại sứ quán Đức', en: 'German Embassy' },
  },
  danang: {
    id: 'danang',
    scene: 'danang',
    name: { vi: 'Đà Nẵng', en: 'Đà Nẵng' },
    tagline: { vi: 'Biển xanh, cầu Rồng, núi gần', en: 'Blue sea, Dragon Bridge, hills nearby' },
    famous: { vi: 'Cầu Rồng · biển Mỹ Khê · chùa Linh Ứng · Cầu Vàng Bà Nà', en: 'Dragon Bridge · Mỹ Khê beach · Lady Buddha · Golden Bridge' },
    airport: { vi: 'Sân bay Đà Nẵng', en: 'Đà Nẵng Airport' },
    code: 'DAD',
    visaPlace: { vi: 'Văn phòng visa Đức', en: 'German visa office' },
  },
  saigon: {
    id: 'saigon',
    scene: 'saigon',
    name: { vi: 'TP. Hồ Chí Minh', en: 'Hồ Chí Minh City' },
    tagline: { vi: 'Sài Gòn rực rỡ, ngày đêm đều vui', en: 'Bright Sài Gòn, day and night' },
    famous: { vi: 'Chợ Bến Thành · Nhà thờ Đức Bà · Nguyễn Huệ · Landmark 81', en: 'Bến Thành market · Notre-Dame · Nguyễn Huệ · Landmark 81' },
    airport: { vi: 'Sân bay Tân Sơn Nhất', en: 'Tân Sơn Nhất Airport' },
    code: 'SGN',
    visaPlace: { vi: 'Tổng lãnh sự quán Đức', en: 'German Consulate General' },
  },
}

/** Story plaques of shared rooms (ui/TimeOverlays): the embassy and the airport are called differently in each city. */
export const CITY_SCENES: CityScene[] = ['vietnam', 'danang', 'saigon']
export const isCityScene = (scene: string): scene is CityScene => (CITY_SCENES as string[]).includes(scene)
export const cityOfScene = (scene: CityScene): CityId => CITY_IDS.find((c) => CITIES[c].scene === scene)!

/** Domestic flights: minutes in the air and the fare (VND), the same both ways. */
export interface DomesticRoute {
  a: CityId
  b: CityId
  minutes: number
  fare: number
  flight: string
}
export const ROUTES: DomesticRoute[] = [
  { a: 'hanoi', b: 'danang', minutes: 80, fare: 590_000, flight: 'SV 163' },
  { a: 'hanoi', b: 'saigon', minutes: 130, fare: 990_000, flight: 'SV 219' },
  { a: 'danang', b: 'saigon', minutes: 85, fare: 690_000, flight: 'SV 127' },
]
export const routeBetween = (a: CityId, b: CityId) => ROUTES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a))

/** Check-in, security, boarding before every domestic flight (minutes) and the hours flights leave [from, to). */
export const CHECKIN_MIN = 45
export const FLIGHT_HOURS: [number, number] = [5, 21.5]
/** One night in the travel hotel (cities where you have no home). */
export const HOTEL_PRICE = 300_000
