import type { Localized } from '../i18n/localized'

/**
 * 1.51 The three German cities: München (the old scene `germany`), Berlin, Hamburg. Flag `de.city` = where you live
 * (asked after choosing Studium / Ausbildung with chị Mai, at the latest at the airport gate; old saves: München),
 * `de.now` = the city you are in. The WG is only in your own city; the Bürgeramt, the care home, the university, the
 * shops exist in all three (systems/deCity.ts). No imports from the game here.
 */
export type DeCityId = 'munich' | 'berlin' | 'hamburg'
export type DeScene = 'germany' | 'berlin' | 'hamburg'

/**
 * "München" with a separate umlaut sign: looks the same, but the text filter (systems/deCity.ts) does not rename it
 * while you are in Berlin / Hamburg. For text that really means München.
 */
export const MUC = 'München'.normalize('NFD')

export interface DeCityDef {
  id: DeCityId
  scene: DeScene
  name: Localized
  tagline: Localized
  famous: Localized
  /** Airport code on the boarding pass. */
  code: 'MUC' | 'BER' | 'HAM'
  station: string
}

export const DE_CITY_IDS: DeCityId[] = ['munich', 'berlin', 'hamburg']
export const DE_CITIES: Record<DeCityId, DeCityDef> = {
  munich: {
    id: 'munich',
    scene: 'germany',
    name: { vi: MUC, en: MUC },
    tagline: { vi: 'Gần núi Alps, yên bình, nhiều vườn bia', en: 'Near the Alps, calm, beer gardens' },
    famous: { vi: 'Marienplatz · Englischer Garten · sóng Eisbach · sông Isar', en: 'Marienplatz · Englischer Garten · Eisbach wave' },
    code: 'MUC',
    station: `${MUC} Hbf`,
  },
  berlin: {
    id: 'berlin',
    scene: 'berlin',
    name: { vi: 'Berlin', en: 'Berlin' },
    tagline: { vi: 'Thủ đô sôi động, đông người Việt', en: 'The lively capital, many Vietnamese' },
    famous: { vi: 'Cổng Brandenburg · tháp truyền hình · Reichstag · Bức tường', en: 'Brandenburg Gate · TV Tower · Reichstag · the Wall' },
    code: 'BER',
    station: 'Berlin Hbf',
  },
  hamburg: {
    id: 'hamburg',
    scene: 'hamburg',
    name: { vi: 'Hamburg', en: 'Hamburg' },
    tagline: { vi: 'Thành phố cảng, gió biển, tàu lớn', en: 'The port city, sea wind, big ships' },
    famous: { vi: 'Elbphilharmonie · khu kho Speicherstadt · hồ Alster · cảng', en: 'Elbphilharmonie · Speicherstadt · Alster · harbour' },
    code: 'HAM',
    station: 'Hamburg Hbf',
  },
}
export const DE_SCENES: DeScene[] = ['germany', 'berlin', 'hamburg']
export const isDeScene = (scene: string): scene is DeScene => (DE_SCENES as string[]).includes(scene)
export const deCityOfScene = (scene: DeScene): DeCityId => DE_CITY_IDS.find((c) => DE_CITIES[c].scene === scene)!

/** Trips between the cities: the ICE and the plane (minutes, euros), the same both ways. */
export interface DeRoute {
  a: DeCityId
  b: DeCityId
  ice: { minutes: number; fare: number; train: string }
  air: { minutes: number; fare: number; flight: string }
}
export const DE_ROUTES: DeRoute[] = [
  { a: 'munich', b: 'berlin', ice: { minutes: 240, fare: 49, train: 'ICE 1006' }, air: { minutes: 70, fare: 89, flight: 'RF 1942' } },
  { a: 'munich', b: 'hamburg', ice: { minutes: 340, fare: 59, train: 'ICE 786' }, air: { minutes: 80, fare: 99, flight: 'RF 2064' } },
  { a: 'berlin', b: 'hamburg', ice: { minutes: 105, fare: 25, train: 'ICE 704' }, air: { minutes: 55, fare: 79, flight: 'RF 1417' } },
]
export const deRouteBetween = (a: DeCityId, b: DeCityId) => DE_ROUTES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a))
/** Getting to the airport, security, boarding. */
export const AIR_EXTRA_MIN = 90
export const DE_TRAVEL_HOURS: [number, number] = [5, 21]
/** One night in a hotel in a city where you do not live (euros). */
export const DE_HOTEL_PRICE = 39
