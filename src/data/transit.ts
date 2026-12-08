import type { Localized } from '../i18n/localized'
import type { DeScene } from './deCities'

/**
 * 1.48 Getting round the city: bus stops (one line per city, ride to any other stop of the line) and trains: 1.48 the München
 * U-Bahn, 1.52 U-Bahn + S-Bahn in Berlin and Hamburg. One station scene `ubahn` becomes whichever platform you are at.
 * A ROUTE is a line (or two sharing the track) with its platforms (stations) in travel order of Gleis 1; a PLACE is the
 * entrance in the street, which may lead to several routes (change on the platform: `ubahn.change`). Logic: game/systems/transit.ts; stops: game/scenes/shared/BusStops.tsx; station: game/scenes/UBahn; panel:
 * ui/TransitPanel.tsx. Plain data — the numbers are copied from the street layouts (comments say which).
 */

// --- Buses -------------------------------------------------------------------------------------------------------------

export type BusStopId =
  | 'boHo' | 'trangTien' | 'hangKhay' | 'hbf' | 'linden' | 'maxStr' | 'prinz'
  | 'beTorstr' | 'beFriedrich' | 'beAlex' | 'beEast'
  | 'hhDavid' | 'hhMichel' | 'hhRathaus' | 'hhSpeicher' | 'hhHbf'
  | 'dnRong' | 'dnCham' | 'dnHungVuong' | 'sgNguyenHue' | 'sgBenThanhBus' | 'sgBuiVien'
export type BusScene = 'vietnam' | 'danang' | 'saigon' | DeScene
/** 1.53 Vietnamese bus look (shelters, signs) for these scenes. */
export const isVnBus = (scene: string) => scene === 'vietnam' || scene === 'danang' || scene === 'saigon'
/** Where trains / U-Bahn routes run. */
export type TransitScene = DeScene | 'saigon'

export interface BusStop {
  id: BusStopId
  scene: BusScene
  name: Localized
  /** Shelter centre (on the pavement). */
  x: number
  z: number
  /** The shelter opens toward the road: +1 = toward +z, −1 = toward −z. */
  face: 1 | -1
  /** The traffic lane next to the kerb the bus stops in (the scene's Traffic lane: same z and direction). */
  lane: { z: number; dir: 1 | -1 }
}

export interface BusLine {
  id: string
  scene: BusScene
  /** Number on the bus and the stop sign. */
  number: string
  /** Where the line goes (shown on the sign / panel). */
  towards: Localized
  /** Paint of the bus body. */
  color: string
  stops: BusStopId[]
}

export const BUS_STOPS: Record<BusStopId, BusStop> = {
  // Hà Nội. Main road lanes: VietnamStreet/layout.ts TRAFFIC_LANES (11.4 east, far side by the lake: pavement 12.7…19)
  boHo: { id: 'boHo', scene: 'vietnam', name: { vi: 'Bờ Hồ', en: 'Bờ Hồ (Hoàn Kiếm Lake)' }, x: -21, z: 14.6, face: -1, lane: { z: 11.4, dir: 1 } },
  // Tràng Tiền avenue (AVENUE_LANES −60.6 westbound; north pavement −54…−59)
  trangTien: { id: 'trangTien', scene: 'vietnam', name: { vi: 'Tràng Tiền', en: 'Tràng Tiền' }, x: 25, z: -57.2, face: -1, lane: { z: -60.6, dir: -1 } },
  // Hàng Khay (HangKhay/layout.ts: OZ = 71.2, promenade OZ−1…OZ+6, lane OZ+7.3 westbound)
  hangKhay: { id: 'hangKhay', scene: 'vietnam', name: { vi: 'Hàng Khay', en: 'Hàng Khay' }, x: 14, z: 75.1, face: 1, lane: { z: 78.5, dir: -1 } },
  // München. Lindenstraße road 3.2…8.6, lanes 4.55 westbound (house side) — the pavement −4.5…3.2
  hbf: { id: 'hbf', scene: 'germany', name: { vi: 'Hauptbahnhof', en: 'Hauptbahnhof', de: 'Hauptbahnhof' }, x: -46, z: 1.5, face: 1, lane: { z: 4.55, dir: -1 } },
  linden: { id: 'linden', scene: 'germany', name: { vi: 'Lindenstraße', en: 'Lindenstraße', de: 'Lindenstraße' }, x: 24, z: 1.5, face: 1, lane: { z: 4.55, dir: -1 } },
  // Maximilianstraße road −70…−62 (lane −64 eastbound), north pavement −62…−58
  maxStr: { id: 'maxStr', scene: 'germany', name: { vi: 'Maximilianstraße', en: 'Maximilianstraße', de: 'Maximilianstraße' }, x: -2, z: -60.1, face: -1, lane: { z: -64, dir: 1 } },
  // Prinzregentenstraße road −108…−100 (lane −102 eastbound), north pavement −100…−98
  prinz: { id: 'prinz', scene: 'germany', name: { vi: 'Prinzregentenstraße', en: 'Prinzregentenstraße', de: 'Prinzregentenstraße' }, x: 12, z: -98.9, face: -1, lane: { z: -102, dir: 1 } },
  // 1.52 Berlin. Torstraße (berlinLayout.ts ROAD −5…5, kerb lanes ∓3.4)
  beTorstr: { id: 'beTorstr', scene: 'berlin', name: { vi: 'Brandenburger Tor / Torstraße', en: 'Torstraße', de: 'Torstraße' }, x: -52, z: -6.8, face: 1, lane: { z: -3.4, dir: -1 } },
  beFriedrich: { id: 'beFriedrich', scene: 'berlin', name: { vi: 'Friedrichstraße', en: 'Friedrichstraße', de: 'Friedrichstraße' }, x: -12.5, z: 6.9, face: -1, lane: { z: 3.4, dir: 1 } },
  beAlex: { id: 'beAlex', scene: 'berlin', name: { vi: 'Alexanderplatz', en: 'Alexanderplatz', de: 'Alexanderplatz' }, x: 45.5, z: -6.8, face: 1, lane: { z: -3.4, dir: -1 } },
  beEast: { id: 'beEast', scene: 'berlin', name: { vi: 'East Side Gallery', en: 'East Side Gallery', de: 'East Side Gallery' }, x: 32.5, z: 6.9, face: -1, lane: { z: 3.4, dir: 1 } },
  // 1.52 Hamburg. Willy-Brandt-Straße (hamburgLayout.ts ROAD 2…12, kerb lanes 3.6 / 10.4)
  hhDavid: { id: 'hhDavid', scene: 'hamburg', name: { vi: 'Davidstraße (St. Pauli)', en: 'Davidstraße', de: 'Davidstraße' }, x: -67, z: 0.2, face: 1, lane: { z: 3.6, dir: -1 } },
  hhMichel: { id: 'hhMichel', scene: 'hamburg', name: { vi: 'Michel', en: 'Michaeliskirche', de: 'Michaeliskirche' }, x: -46.5, z: 13.9, face: -1, lane: { z: 10.4, dir: 1 } },
  hhRathaus: { id: 'hhRathaus', scene: 'hamburg', name: { vi: 'Rathausmarkt', en: 'Rathausmarkt', de: 'Rathausmarkt' }, x: 18, z: 0.2, face: 1, lane: { z: 3.6, dir: -1 } },
  hhSpeicher: { id: 'hhSpeicher', scene: 'hamburg', name: { vi: 'Speicherstadt', en: 'Speicherstadt', de: 'Speicherstadt' }, x: 43, z: 14, face: -1, lane: { z: 10.4, dir: 1 } },
  // 1.53 Đà Nẵng: north pavement of the avenue (danangLayout AVE z −8…8, lane −6 westbound; buses come out of the underpass at x 40)
  dnRong: { id: 'dnRong', scene: 'danang', name: { vi: 'Cầu Rồng', en: 'Dragon Bridge' }, x: 29, z: -9.6, face: 1, lane: { z: -6.0, dir: -1 } },
  dnCham: { id: 'dnCham', scene: 'danang', name: { vi: 'Bảo tàng Chăm', en: 'Cham Museum' }, x: -40.5, z: -9.6, face: 1, lane: { z: -6.0, dir: -1 } },
  dnHungVuong: { id: 'dnHungVuong', scene: 'danang', name: { vi: 'Hùng Vương', en: 'Hùng Vương' }, x: -62, z: -9.6, face: 1, lane: { z: -6.0, dir: -1 } },
  // 1.53 Sài Gòn: north pavement of Lê Lợi (saigonLayout LE_LOI z −5.5…5.5, lane −3.85 westbound)
  sgNguyenHue: { id: 'sgNguyenHue', scene: 'saigon', name: { vi: 'Nguyễn Huệ', en: 'Nguyễn Huệ' }, x: 24, z: -7.6, face: 1, lane: { z: -3.85, dir: -1 } },
  sgBenThanhBus: { id: 'sgBenThanhBus', scene: 'saigon', name: { vi: 'Chợ Bến Thành', en: 'Bến Thành Market' }, x: -27, z: -7.6, face: 1, lane: { z: -3.85, dir: -1 } },
  sgBuiVien: { id: 'sgBuiVien', scene: 'saigon', name: { vi: 'Phạm Ngũ Lão – Bùi Viện', en: 'Bùi Viện' }, x: -62, z: -7.6, face: 1, lane: { z: -3.85, dir: -1 } },
  hhHbf: { id: 'hhHbf', scene: 'hamburg', name: { vi: 'Hauptbahnhof', en: 'Hauptbahnhof', de: 'Hauptbahnhof' }, x: 54.5, z: 0.2, face: 1, lane: { z: 3.6, dir: -1 } },
}

export const BUS_LINES: BusLine[] = [
  {
    id: 'vn09',
    scene: 'vietnam',
    number: '09',
    towards: { vi: 'Bờ Hồ – Tràng Tiền – Hàng Khay', en: 'Bờ Hồ – Tràng Tiền – Hàng Khay' },
    color: '#d8362f',
    stops: ['boHo', 'trangTien', 'hangKhay'],
  },
  {
    id: 'de100',
    scene: 'germany',
    number: '100',
    towards: { vi: 'Hauptbahnhof ↔ Prinzregentenstraße', en: 'Hauptbahnhof ↔ Prinzregentenstraße', de: 'Hauptbahnhof ↔ Ostbahnhof' },
    color: '#1d5fb0',
    stops: ['hbf', 'linden', 'maxStr', 'prinz'],
  },
  {
    id: 'be100',
    scene: 'berlin',
    number: '100',
    towards: { vi: 'Torstraße ↔ East Side Gallery', en: 'Torstraße ↔ East Side Gallery', de: 'Torstraße ↔ East Side Gallery' },
    color: '#f0c000',
    stops: ['beTorstr', 'beFriedrich', 'beAlex', 'beEast'],
  },
  {
    id: 'hh111',
    scene: 'hamburg',
    number: '111',
    towards: { vi: 'St. Pauli ↔ Hauptbahnhof', en: 'St. Pauli ↔ Hauptbahnhof', de: 'St. Pauli ↔ Hauptbahnhof' },
    color: '#d4202a',
    stops: ['hhDavid', 'hhMichel', 'hhRathaus', 'hhSpeicher', 'hhHbf'],
  },
  {
    id: 'dnR16',
    scene: 'danang',
    number: 'R16',
    towards: { vi: 'Cầu Rồng – Bảo tàng Chăm – Hùng Vương', en: 'Dragon Bridge – Cham Museum – Hùng Vương' },
    color: '#0f8a5f',
    stops: ['dnRong', 'dnCham', 'dnHungVuong'],
  },
  {
    id: 'sg03',
    scene: 'saigon',
    number: '03',
    towards: { vi: 'Nguyễn Huệ – Bến Thành – Bùi Viện', en: 'Nguyễn Huệ – Bến Thành – Bùi Viện' },
    color: '#1f5fae',
    stops: ['sgNguyenHue', 'sgBenThanhBus', 'sgBuiVien'],
  },
]

/** 1.49 where the buses come from / drive off to: the ends of the street in the fog (= the Traffic wrap of each city). */
export const BUS_EDGE: Record<BusScene, number> = { vietnam: 48, germany: 82, berlin: 112, hamburg: 112, danang: 112, saigon: 100 }
/** 1.53 roads that do not run both ways to the fog: [min x, max x] where buses appear / vanish (Đà Nẵng: the underpass at x 40). */
export const BUS_RANGE: Partial<Record<BusScene, [number, number]>> = { danang: [-112, 40] }

export const busLineOf = (stop: BusStopId) => BUS_LINES.find((l) => l.stops.includes(stop))!
export const busStopsIn = (scene: string) => Object.values(BUS_STOPS).filter((s) => s.scene === scene)
/** 1.52 the transport company of each city: the name on the machines / passes and its colour. */
export const TRANSIT_BRAND: Record<BusScene, { name: string; color: string }> = {
  vietnam: { name: 'Transerco', color: '#1f5fae' },
  danang: { name: 'Buýt Đà Nẵng', color: '#0f8a5f' },
  saigon: { name: 'Buýt Sài Gòn', color: '#1f5fae' },
  germany: { name: 'MVV', color: '#0065ae' },
  berlin: { name: 'BVG', color: '#c99a00' },
  hamburg: { name: 'HVV', color: '#c8102e' },
}
/** Keep street trees and lamps this far (along x) from a bus shelter. */
export const nearBusStop = (scene: BusScene, x: number, z: number) => Object.values(BUS_STOPS).some((s) => s.scene === scene && Math.abs(s.x - x) < 3.7 && Math.abs(s.z - z) < 2.6)

export const busSpawnKey = (stop: BusStopId) => `bus-${stop}`
/** Where you stand when you get off: on the pavement beside the shelter (the end the bus comes from). */
export const busSpawn = (s: BusStop) => ({ x: s.x - s.lane.dir * 2.9, z: s.z + s.face * 0.4, yaw: 0 })

// --- U-Bahn / S-Bahn ---------------------------------------------------------------------------------------------------

export type Gleis = 1 | 2
export type URouteId = 'mucU' | 'beU5' | 'beU2' | 'beS' | 'hhU3' | 'hhU1' | 'hhS' | 'sgM1'
/** One platform hall. The four München ids are older than 1.52 (saved in flag ubahn.at). */
export type UStationId =
  | 'universitaet' | 'odeonsplatz' | 'marienplatz' | 'sendlingerTor'
  | 'be5hbf' | 'be5tor' | 'be5museum' | 'be5alex'
  | 'be2zoo' | 'be2potsdam' | 'be2stadtmitte' | 'be2alex'
  | 'besZoo' | 'besHbf' | 'besFriedrich' | 'besAlex' | 'besWarschauer'
  | 'hh3pauli' | 'hh3landung' | 'hh3baumwall' | 'hh3rathaus' | 'hh3hbf'
  | 'hh1stephan' | 'hh1jungfern' | 'hh1messberg' | 'hh1hbf'
  | 'hhsReeper' | 'hhsLandung' | 'hhsJungfern' | 'hhsHbf'
  | 'sgBenThanh' | 'sgNhaHat' | 'sgBaSon'
export interface TrainEnd {
  line: string
  to: string
}

export interface URoute {
  id: URouteId
  scene: TransitScene
  /** 'M' = 1.53 Metro TP.HCM (Vietnamese signs, fare in đồng). */
  kind: 'U' | 'S' | 'M'
  /** 'tunnel' = underground hall, 'glass' = the elevated S-Bahn / harbour stations: glass walls, daylight, steel arches. */
  hall: 'tunnel' | 'glass'
  /** Platforms in the order trains of Gleis 1 pass them. */
  stations: UStationId[]
  /** Stations beyond the map per platform (greyed on the line plan). */
  beyond: Record<Gleis, string[]>
  /** End stations of the trains, taken in turn. */
  ends: Record<Gleis, TrainEnd[]>
  colors: Record<string, string>
  /** Paint of the cars: main colour and the stripe. */
  train: { body: string; stripe: string }
}

export const U_ROUTES: Record<URouteId, URoute> = {
  mucU: {
    id: 'mucU', scene: 'germany', kind: 'U', hall: 'tunnel',
    stations: ['universitaet', 'odeonsplatz', 'marienplatz', 'sendlingerTor'],
    beyond: { 1: ['Goetheplatz', 'Implerstraße'], 2: ['Giselastraße', 'Münchner Freiheit'] },
    ends: { 1: [{ line: 'U3', to: 'Fürstenried West' }, { line: 'U6', to: 'Klinikum Großhadern' }], 2: [{ line: 'U3', to: 'Moosach' }, { line: 'U6', to: 'Garching-Forschungszentrum' }] },
    colors: { U3: '#ec6725', U6: '#0065ae' },
    train: { body: '#dfe3e8', stripe: '#0065ae' },
  },
  beU5: {
    id: 'beU5', scene: 'berlin', kind: 'U', hall: 'tunnel',
    stations: ['be5hbf', 'be5tor', 'be5museum', 'be5alex'],
    beyond: { 1: ['Schillingstraße', 'Frankfurter Allee'], 2: [] },
    ends: { 1: [{ line: 'U5', to: 'Hönow' }], 2: [{ line: 'U5', to: 'Hauptbahnhof' }] },
    colors: { U5: '#7e5330' },
    train: { body: '#f4c400', stripe: '#e0ac00' },
  },
  beU2: {
    id: 'beU2', scene: 'berlin', kind: 'U', hall: 'tunnel',
    stations: ['be2zoo', 'be2potsdam', 'be2stadtmitte', 'be2alex'],
    beyond: { 1: ['Eberswalder Straße', 'Pankow'], 2: ['Ernst-Reuter-Platz', 'Olympia-Stadion'] },
    ends: { 1: [{ line: 'U2', to: 'Pankow' }], 2: [{ line: 'U2', to: 'Ruhleben' }] },
    colors: { U2: '#da421e' },
    train: { body: '#f4c400', stripe: '#e0ac00' },
  },
  beS: {
    id: 'beS', scene: 'berlin', kind: 'S', hall: 'glass',
    stations: ['besZoo', 'besHbf', 'besFriedrich', 'besAlex', 'besWarschauer'],
    beyond: { 1: ['Ostkreuz', 'Lichtenberg'], 2: ['Charlottenburg', 'Westkreuz'] },
    ends: { 1: [{ line: 'S3', to: 'Erkner' }, { line: 'S5', to: 'Strausberg Nord' }, { line: 'S7', to: 'Ahrensfelde' }], 2: [{ line: 'S3', to: 'Spandau' }, { line: 'S5', to: 'Westkreuz' }, { line: 'S7', to: 'Potsdam Hbf' }] },
    colors: { S3: '#0a4c99', S5: '#eb7405', S7: '#816da6' },
    train: { body: '#e3b04b', stripe: '#9b2423' },
  },
  hhU3: {
    id: 'hhU3', scene: 'hamburg', kind: 'U', hall: 'glass',
    stations: ['hh3pauli', 'hh3landung', 'hh3baumwall', 'hh3rathaus', 'hh3hbf'],
    beyond: { 1: ['Berliner Tor', 'Lübecker Straße'], 2: ['Sternschanze', 'Schlump'] },
    ends: { 1: [{ line: 'U3', to: 'Wandsbek-Gartenstadt' }], 2: [{ line: 'U3', to: 'Barmbek' }] },
    colors: { U3: '#f2c500' },
    train: { body: '#e4e7ea', stripe: '#d4202a' },
  },
  hhU1: {
    id: 'hhU1', scene: 'hamburg', kind: 'U', hall: 'tunnel',
    stations: ['hh1stephan', 'hh1jungfern', 'hh1messberg', 'hh1hbf'],
    beyond: { 1: ['Lohmühlenstraße', 'Wandsbek Markt'], 2: ['Hallerstraße', 'Kellinghusenstraße'] },
    ends: { 1: [{ line: 'U1', to: 'Großhansdorf' }, { line: 'U1', to: 'Ohlstedt' }], 2: [{ line: 'U1', to: 'Norderstedt Mitte' }] },
    colors: { U1: '#1c6ab3' },
    train: { body: '#e4e7ea', stripe: '#d4202a' },
  },
  sgM1: {
    id: 'sgM1', scene: 'saigon', kind: 'M', hall: 'tunnel',
    stations: ['sgBenThanh', 'sgNhaHat', 'sgBaSon'],
    beyond: { 1: ['Văn Thánh', 'Tân Cảng', 'Thảo Điền', 'An Phú', 'Suối Tiên'], 2: [] },
    ends: { 1: [{ line: 'M1', to: 'Suối Tiên' }], 2: [{ line: 'M1', to: 'Bến Thành' }] },
    colors: { M1: '#d7262f' },
    train: { body: '#f2f4f6', stripe: '#1f5fae' },
  },
  hhS: {
    id: 'hhS', scene: 'hamburg', kind: 'S', hall: 'tunnel',
    stations: ['hhsReeper', 'hhsLandung', 'hhsJungfern', 'hhsHbf'],
    beyond: { 1: ['Berliner Tor', 'Barmbek'], 2: ['Königstraße', 'Altona'] },
    ends: { 1: [{ line: 'S1', to: 'Poppenbüttel' }, { line: 'S3', to: 'Neugraben' }], 2: [{ line: 'S1', to: 'Wedel' }, { line: 'S3', to: 'Pinneberg' }] },
    colors: { S1: '#31962b', S3: '#622181' },
    train: { body: '#c8102e', stripe: '#8f0f22' },
  },
}

export interface UStation {
  id: UStationId
  route: URouteId
  place: string
  name: string
  /** What the exit leads to (the arrow sign at the stairs). */
  exit: string
  /** Wall tiles of the platform hall. */
  wall: string
}
const st = (id: UStationId, route: URouteId, place: string, name: string, exit: string, wall: string): UStation => ({ id, route, place, name, exit, wall })
const STATION_LIST: UStation[] = [
  // München: every station has its own colour
  st('universitaet', 'mucU', 'universitaet', 'Universität', 'Ludwigstraße · LMU', '#d6b23c'),
  st('odeonsplatz', 'mucU', 'odeonsplatz', 'Odeonsplatz', 'Feldherrnhalle · Hofgarten', '#3f8f6a'),
  st('marienplatz', 'mucU', 'marienplatz', 'Marienplatz', 'Rathaus · Marienplatz', '#e2752e'),
  st('sendlingerTor', 'mucU', 'sendlingerTor', 'Sendlinger Tor', 'Sendlinger Straße · Sendlinger Tor', '#3a6db4'),
  // Berlin U5
  st('be5hbf', 'beU5', 'beHbf', 'Hauptbahnhof', 'Hauptbahnhof · Spree', '#d9dde2'),
  st('be5tor', 'beU5', 'beTor', 'Brandenburger Tor', 'Pariser Platz · Reichstag', '#b9b3a4'),
  st('be5museum', 'beU5', 'beMuseum', 'Museumsinsel', 'Berliner Dom · Altes Museum', '#27407a'),
  st('be5alex', 'beU5', 'beAlexPl', 'Alexanderplatz', 'Fernsehturm · Weltzeituhr', '#4f9c94'),
  // Berlin U2
  st('be2zoo', 'beU2', 'beZoo', 'Zoologischer Garten', 'Zoo · Gedächtniskirche', '#e0c24a'),
  st('be2potsdam', 'beU2', 'bePotsdam', 'Potsdamer Platz', 'Potsdamer Platz · Mauer', '#c9ccd1'),
  st('be2stadtmitte', 'beU2', 'beStadtmitte', 'Stadtmitte', 'Gendarmenmarkt · Checkpoint Charlie', '#d8874a'),
  st('be2alex', 'beU2', 'beAlexPl', 'Alexanderplatz', 'Fernsehturm · Weltzeituhr', '#4f9c94'),
  // Berlin S-Bahn (Stadtbahn)
  st('besZoo', 'beS', 'beZoo', 'Zoologischer Garten', 'Zoo · Gedächtniskirche', '#a5563f'),
  st('besHbf', 'beS', 'beHbf', 'Hauptbahnhof', 'Hauptbahnhof · Spree', '#8f9aa5'),
  st('besFriedrich', 'beS', 'beFriedrichS', 'Friedrichstraße', 'Charité · Unter den Linden', '#a5563f'),
  st('besAlex', 'beS', 'beAlexPl', 'Alexanderplatz', 'Fernsehturm · Weltzeituhr', '#9a5a44'),
  st('besWarschauer', 'beS', 'beWarschauer', 'Warschauer Straße', 'Oberbaumbrücke · East Side Gallery', '#7f6f62'),
  // Hamburg U3
  st('hh3pauli', 'hhU3', 'hhPauli', 'St. Pauli', 'Reeperbahn · Hamburger Dom', '#c9a23f'),
  st('hh3landung', 'hhU3', 'hhLandung', 'Landungsbrücken', 'Hafen · Alter Elbtunnel', '#a5563f'),
  st('hh3baumwall', 'hhU3', 'hhBaumwall', 'Baumwall (Elbphilharmonie)', 'Elbphilharmonie · Speicherstadt', '#8f4a3a'),
  st('hh3rathaus', 'hhU3', 'hhRathausU', 'Rathaus', 'Rathausmarkt · Mönckebergstraße', '#d9cfae'),
  st('hh3hbf', 'hhU3', 'hhHbfU', 'Hauptbahnhof Süd', 'Hauptbahnhof · Chilehaus', '#8fb0bd'),
  // Hamburg U1
  st('hh1stephan', 'hhU1', 'hhStephan', 'Stephansplatz', 'Planten un Blomen · Alster', '#4d8f6a'),
  st('hh1jungfern', 'hhU1', 'hhJungfern', 'Jungfernstieg', 'Binnenalster · Alsterarkaden', '#6aa6bb'),
  st('hh1messberg', 'hhU1', 'hhMessberg', 'Meßberg', 'Chilehaus · Miniatur Wunderland', '#b5705a'),
  st('hh1hbf', 'hhU1', 'hhHbfU', 'Hauptbahnhof Süd', 'Hauptbahnhof · Chilehaus', '#8fb0bd'),
  // Hamburg S-Bahn
  st('hhsReeper', 'hhS', 'hhReeper', 'Reeperbahn', 'Reeperbahn · Beatles-Platz', '#c2417b'),
  st('hhsLandung', 'hhS', 'hhLandung', 'Landungsbrücken', 'Hafen · Alter Elbtunnel', '#3f7f95'),
  st('hhsJungfern', 'hhS', 'hhJungfern', 'Jungfernstieg', 'Binnenalster · Alsterarkaden', '#6aa6bb'),
  st('hhsHbf', 'hhS', 'hhHbfU', 'Hauptbahnhof', 'Hauptbahnhof · Chilehaus', '#8f9aa5'),
  // 1.53 Metro số 1 TP.HCM (the three underground stations of the real line)
  st('sgBenThanh', 'sgM1', 'sgBenThanh', 'Bến Thành', 'Chợ Bến Thành · Lê Lợi', '#d9c27a'),
  st('sgNhaHat', 'sgM1', 'sgNhaHat', 'Nhà hát Thành phố', 'Nhà hát · Đồng Khởi', '#c98a7a'),
  st('sgBaSon', 'sgM1', 'sgBaSon', 'Ba Son', 'Tôn Đức Thắng · Bến Bạch Đằng', '#7aa6c9'),
]
export const U_STATIONS = Object.fromEntries(STATION_LIST.map((q) => [q.id, q])) as Record<UStationId, UStation>

/** An entrance in the street: centre of the stairwell, and the side you walk in from (+1 = +z). */
export interface UPlace {
  id: string
  scene: TransitScene
  /** 1.53 the entrance is built by the city scene itself (only the spot comes from UBahnEntrances). */
  drawn?: boolean
  name: string
  street: { x: number; z: number; open: 1 | -1 }
  stations: UStationId[]
}
const pl = (id: string, scene: TransitScene, x: number, z: number, open: 1 | -1, drawn = false): UPlace => {
  const list = STATION_LIST.filter((q) => q.place === id)
  return { id, scene, name: list[0].name, street: { x, z, open }, stations: list.map((q) => q.id), drawn }
}
export const U_PLACES: UPlace[] = [
  // mucLayout.ts: LUDWIG x −52…−34 (Ludwigstraße), ODEONSPLATZ, MARIENPLATZ, Sendlinger Straße just north of the gate
  pl('universitaet', 'germany', -37.2, -134, 1),
  pl('odeonsplatz', 'germany', -53, -79, 1),
  pl('marienplatz', 'germany', -27.5, -39, 1),
  pl('sendlingerTor', 'germany', -32.9, -16.8, 1),
  // 1.52 Berlin (positions checked against every collider, sight and spawn)
  pl('beHbf', 'berlin', 2, -83, 1),
  pl('beTor', 'berlin', -40, -26, 1),
  pl('beMuseum', 'berlin', 31, -38, 1),
  pl('beAlexPl', 'berlin', 54, -24, 1),
  pl('beZoo', 'berlin', -14, 52, 1),
  pl('bePotsdam', 'berlin', 2, 33, 1),
  pl('beStadtmitte', 'berlin', -27, 34, 1),
  pl('beFriedrichS', 'berlin', -16, -64, 1),
  pl('beWarschauer', 'berlin', 33, 44, 1),
  // 1.52 Hamburg
  pl('hhPauli', 'hamburg', -17.5, -50, 1),
  pl('hhLandung', 'hamburg', -15.5, 54, 1),
  pl('hhBaumwall', 'hamburg', 16, 52, 1),
  pl('hhRathausU', 'hamburg', 7, -5, 1),
  pl('hhHbfU', 'hamburg', 42, -20, 1),
  pl('hhStephan', 'hamburg', 41, -37.5, -1),
  pl('hhJungfern', 'hamburg', -16, -31, 1),
  pl('hhMessberg', 'hamburg', 34, 15, 1),
  pl('hhReeper', 'hamburg', -53, -26, -1),
  // 1.53 Sài Gòn: Bến Thành = the glass canopy of saigonSights (METRO −44.6, −9.6; steps down toward −z), Nhà hát = between the
  // Lê Lợi row r5e (x ≤ 50) and Bitexco (x ≥ 57), Ba Son = the pavement north of Tôn Đức Thắng in front of row r6e
  pl('sgBenThanh', 'saigon', -44.6, -9.6, 1, true),
  pl('sgNhaHat', 'saigon', 53.5, 13.5, -1),
  pl('sgBaSon', 'saigon', 35, 35.5, 1),
]
export const uPlace = (id: string) => U_PLACES.find((p) => p.id === id)
export const uPlacesIn = (scene: string) => U_PLACES.filter((p) => p.scene === scene)
export const uRouteOf = (id: UStationId) => U_ROUTES[U_STATIONS[id].route]
/** The lines that stop at a place, e.g. U5 · S3 · S5 · S7. */
export const uLinesAt = (p: UPlace) => [...new Set(p.stations.flatMap((id) => Object.keys(uRouteOf(id).colors)))]
/** Dark letters on yellow line badges. */
export const lineInk = (bg: string) => {
  const n = parseInt(bg.slice(1), 16)
  return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 165 ? '#1d1d1b' : '#ffffff'
}

/** Stations you can ride to from `from` on platform `g` (in travel order). */
export function uStationsAhead(from: UStationId, g: Gleis): UStationId[] {
  const list = uRouteOf(from).stations
  const i = list.indexOf(from)
  return g === 1 ? list.slice(i + 1) : list.slice(0, i).reverse()
}
export const uSpawnKey = (place: string) => `u-${place}`
/** Where you come up in the street: beside the stairwell, on its open side. */
export const uStreetSpawn = (p: UPlace) => ({ x: p.street.x, z: p.street.z + p.street.open * 3.4, yaw: 0 })

/** 1.53 words on the platform signs: German, or Vietnamese for the Metro TP.HCM. */
export function routeWords(r: URoute) {
  return r.kind === 'M'
    ? { gleis: 'Sân ga', exit: 'Lối ra', next: 'chuyến sau', now: 'đang vào ga', change: 'Đổi tuyến', kind: 'Metro', min: 'phút' }
    : { gleis: 'Gleis', exit: 'Ausgang', next: 'danach', now: 'sofort', change: 'Umsteigen', kind: `${r.kind}-Bahn`, min: 'min' }
}
