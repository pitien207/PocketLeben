import type { ComponentType } from 'react'
import type { Localized } from '../../i18n/localized'
import type { Condition } from '../../data/conditions'
import type { SceneId } from '../../store/worldStore'
import { loadModelPacks, type ModelPack } from './shared/models'
import { chunk } from '../../updates'
import { SHOP_ROOM_LIST, shopExit, shopScene, shopStreetSpawns, type ShopSceneId } from '../../data/shopRooms'
import { BUS_STOPS, busSpawn, busSpawnKey, uPlacesIn, uSpawnKey, uStreetSpawn, type BusScene } from '../../data/transit'
import { U_SPAWNS } from './UBahn/layout'
import { doorSpawn, type Door } from './cities/rows'
import { DN_DOORS, DN_SPOTS, deckZ } from './cities/danangLayout'
import { SG_DOORS, SG_SPOTS } from './cities/saigonLayout'
import { BE_DOORS, BE_SPOTS } from './cities/berlinLayout'
import { HH_DOORS, HH_SPOTS } from './cities/hamburgLayout'

/** 1.51 spawns of a German city: the WG, the Bürgeramt, the hotel, the tram stop, the station. */
function deSpawns(doors: Record<string, Door>, spots: { tram: { x: number; z: number }; hbf: { x: number; z: number }; kiosk: { x: number; z: number } }, parkKiosk: { x: number; z: number }): { default: SpawnPoint } & Record<string, SpawnPoint> {
  // 1.53 out of the German shop rooms (data/shopRooms.ts)
  const shops: Record<string, SpawnPoint> = { 'shop-deBaeckerei': doorSpawn(doors.bakery), 'shop-deMarkt': doorSpawn(doors.market), 'shop-deDoener': { x: spots.kiosk.x, z: spots.kiosk.z, yaw: Math.PI }, 'shop-deSpaeti': { x: parkKiosk.x, z: parkKiosk.z + 1.7, yaw: 0 } }
  if (doors.apotheke) shops['shop-deApotheke'] = doorSpawn(doors.apotheke)
  return { ...shops, default: doorSpawn(doors.wg), wg: doorSpawn(doors.wg), buergeramt: doorSpawn(doors.amt), hotel: doorSpawn(doors.hotel), tram: { x: spots.tram.x, z: spots.tram.z, yaw: spots.tram.z > 2 ? Math.PI : 0 }, hbf: { x: spots.hbf.x, z: spots.hbf.z + 0.5, yaw: 0 } }
}

/** 1.50 spawns of a new city: in front of every door (shop-<id>, home, center, maiDoor, hotel), the xe ôm, the airport shuttle. */
function citySpawns(doors: Record<string, Door>, spots: { xeOm: { x: number; z: number }; airport: { x: number; z: number } }): Record<string, SpawnPoint> {
  const out: Record<string, SpawnPoint> = {}
  for (const [id, d] of Object.entries(doors)) out[id === 'mai' ? 'maiDoor' : id === 'home' || id === 'center' || id === 'hotel' ? id : `shop-${id}`] = doorSpawn(d)
  out.xeOm = { x: spots.xeOm.x, z: spots.xeOm.z + (spots.xeOm.z < 0 ? 1.4 : -1.4) * (spots.xeOm.z < 0 ? 0.6 : -0.6), yaw: spots.xeOm.z < 0 ? 0 : Math.PI }
  // south pavement: the camera looks south, so the houses do not stand in front of it
  out.airport = { x: spots.airport.x + 6.4, z: spots.airport.z - 0.8, yaw: Math.PI }
  return out
}

/** 1.48 spawn points beside every bus stop and (German cities) at every U- / S-Bahn exit. */
function transitSpawns(scene: BusScene): Record<string, SpawnPoint> {
  const out: Record<string, SpawnPoint> = {}
  for (const st of Object.values(BUS_STOPS)) if (st.scene === scene) out[busSpawnKey(st.id)] = busSpawn(st)
  for (const p of uPlacesIn(scene)) out[uSpawnKey(p.id)] = uStreetSpawn(p)
  return out
}

/** 1.33: a scene's code chunk and the model packs it draws with, fetched together. */
const withModels =
  (packs: ModelPack[], load: () => Promise<{ default: ComponentType }>) =>
  (): Promise<{ default: ComponentType }> =>
    // 1.42: a chunk of an older version gone from the server → save + reload into the new one (src/updates.ts)
    Promise.all([chunk(load()), loadModelPacks(packs)]).then(([m]) => m)

export interface SpawnPoint {
  x: number
  z: number
  /** Camera yaw on arrival. */
  yaw: number
}

export interface SceneInfo {
  id: SceneId
  country: 'vn' | 'de'
  /** Indoor scenes use fixed warm lighting instead of the day/night sky. */
  indoor: boolean
  name: Localized
  spawns: { default: SpawnPoint } & Record<string, SpawnPoint>
  /** 1.43 a journey (the first flight): the clock jumps through the night, nobody passes out here. */
  journey?: boolean
  /** Camera distance multiplier (rooms are viewed a little closer). */
  cameraZoom?: number
  /** Place-name plaque shown when you arrive (street sign style per country). */
  plaque: { style: 'hanoi' | 'german' | 'room'; title: Localized; subtitle?: Localized; alt?: { if: Condition; title: Localized; subtitle?: Localized } }
  /** Each scene is its own code chunk, loaded on first visit (plan §3: lazy-load each scene). */
  load: () => Promise<{ default: ComponentType }>
}

/** 1.41 one scene per shop room (data/shopRooms.ts); they all share the scenes/ShopRoom chunk. */
const loadShopRoom = withModels(['nature', 'food', 'interior'], () => import('./ShopRoom'))
const shopRoomScenes = Object.fromEntries(
  SHOP_ROOM_LIST.map((r): [SceneId, SceneInfo] => {
    const exit = shopExit(r)
    const id = shopScene(r.id)
    return [
      id,
      {
        id,
        country: r.country ?? 'vn',
        indoor: true,
        name: r.name,
        plaque: { style: 'room', title: r.name, subtitle: r.subtitle },
        // a little way in from the mat, so the camera frames the room and its back wall (signs, counter)
        spawns: { default: { x: exit.x - 0.3, z: exit.z - 1.6, yaw: 0 } },
        // wide rooms (lẩu, the restaurant) need the camera further back (stays < 1 = indoor rules)
        cameraZoom: r.w >= 11 ? 0.98 : 0.9,
        load: loadShopRoom,
      },
    ]
  }),
) as Record<ShopSceneId, SceneInfo>

export const SCENES: Record<SceneId, SceneInfo> = {
  ...shopRoomScenes,
  vietnam: {
    id: 'vietnam',
    country: 'vn',
    indoor: false,
    name: { vi: 'Phố Hàng Gai, Hà Nội', en: 'Hàng Gai Street, Hanoi', de: 'Hàng-Gai-Straße, Hanoi' },
    plaque: { style: 'hanoi', title: { vi: 'PHỐ HÀNG GAI', en: 'HÀNG GAI STREET', de: 'HÀNG-GAI-STRASSE' }, subtitle: { vi: 'Q. Hoàn Kiếm · Hà Nội', en: 'Hoàn Kiếm · Hanoi', de: 'Hoàn Kiếm · Hanoi' } },
    spawns: {
      default: { x: -5.5, z: -2.6, yaw: 0 },
      xeOm: { x: 8.4, z: 0.6, yaw: 0 },
      home: { x: -5.5, z: -3.2, yaw: 0 },
      center: { x: -1.1, z: -11.0, yaw: 0 },
      maiDoor: { x: 10.7, z: -10.6, yaw: Math.PI / 2 },
      /** 1.39 the gate of the pickleball court in Vườn hoa Hàng Khay (HangKhay/layout.ts PICKLE). */
      pickleball: { x: -30, z: 114.2, yaw: 0 },
      /** 1.41 in front of each shop door (data/shopRooms.ts). */
      ...shopStreetSpawns(),
      ...transitSpawns('vietnam'),
    },
    load: withModels(['nature', 'city', 'food', 'town', 'facade', 'street', 'towers', 'citybits', 'urban', 'vehicles', 'bus'], () => import('./VietnamStreet')),
  },
  /** 1.50 Đà Nẵng and TP. Hồ Chí Minh (scenes/cities). */
  danang: {
    id: 'danang',
    country: 'vn',
    indoor: false,
    name: { vi: 'Thành phố Đà Nẵng', en: 'Đà Nẵng' },
    plaque: { style: 'hanoi', title: { vi: 'ĐÀ NẴNG', en: 'ĐÀ NẴNG' }, subtitle: { vi: 'Q. Hải Châu · Thành phố những cây cầu', en: 'The city of bridges' } },
    spawns: { default: doorSpawn(DN_DOORS.home), ...transitSpawns('danang'), ...citySpawns(DN_DOORS, DN_SPOTS), cable: { x: -72, z: -50.5, yaw: 0 }, baNa: { x: -24, z: -190, yaw: 0 }, cauVang: { x: 0, z: deckZ(0), yaw: 0 }, myKhe: { x: 62.5, z: 6, yaw: -Math.PI / 2 }, linhUng: { x: 35, z: -76, yaw: 0 }, cauRong: { x: 20, z: 11.2, yaw: 0 }, choHan: { x: -36, z: -42.6, yaw: 0 }, nguHanh: { x: 34, z: 43, yaw: Math.PI } },
    load: withModels(['nature', 'city', 'food', 'town', 'facade', 'street', 'towers', 'citybits', 'urban', 'vehicles', 'rail', 'farm', 'sights', 'bus'], () => import('./cities/DaNang')),
  },
  saigon: {
    id: 'saigon',
    country: 'vn',
    indoor: false,
    name: { vi: 'Thành phố Hồ Chí Minh', en: 'Hồ Chí Minh City' },
    plaque: { style: 'hanoi', title: { vi: 'TP. HỒ CHÍ MINH', en: 'HỒ CHÍ MINH CITY' }, subtitle: { vi: 'Quận 1 · Sài Gòn', en: 'District 1 · Sài Gòn' } },
    spawns: { default: doorSpawn(SG_DOORS.home), ...transitSpawns('saigon'), ...citySpawns(SG_DOORS, SG_SPOTS), nguyenHue: { x: 3, z: 15, yaw: 0 }, benThanh: { x: -60, z: -9.4, yaw: 0 }, ducBa: { x: 3, z: -68, yaw: 0 }, dinh: { x: -52, z: -68, yaw: 0 }, benBachDang: { x: 0, z: 60, yaw: Math.PI }, buiVien: { x: -30, z: 33, yaw: 0 } },
    load: withModels(['nature', 'city', 'food', 'town', 'facade', 'street', 'towers', 'citybits', 'urban', 'vehicles', 'sights', 'bus'], () => import('./cities/SaiGon')),
  },
  home: {
    id: 'home',
    country: 'vn',
    indoor: true,
    name: { vi: 'Nhà mình', en: 'Home', de: 'Zuhause' },
    plaque: { style: 'room', title: { vi: 'Nhà mình', en: 'Home', de: 'Zuhause' }, subtitle: { vi: 'Số 12, ngõ Hàng Gai', en: 'No. 12, Hàng Gai lane', de: 'Nr. 12, Hàng-Gai-Gasse' } },
    spawns: { default: { x: 3.4, z: 2.4, yaw: 0 }, bed: { x: -2.2, z: -0.7, yaw: 0 }, backDoor: { x: 0.95, z: -2.2, yaw: 0 } },
    cameraZoom: 0.8,
    load: withModels(['nature', 'interior', 'urban'], () => import('./Home')),
  },
  /** 1.42 the back yard with the hens (scenes/HomeYard, systems/homeYard.ts): outdoors, private. */
  homeYard: {
    id: 'homeYard',
    country: 'vn',
    indoor: false,
    name: { vi: 'Vườn sau nhà', en: 'The back yard' },
    plaque: { style: 'room', title: { vi: 'Vườn sau nhà', en: 'The back yard' }, subtitle: { vi: 'Chuồng gà · luống rau · chum nước', en: 'Hens · vegetable beds · water jars' } },
    spawns: { default: { x: 0, z: -3.3, yaw: 0 } },
    cameraZoom: 0.92,
    load: withModels(['nature', 'farm'], () => import('./HomeYard').then((m) => import('../components/animals/Animal').then((A) => A.loadAnimals(['hen', 'chick', 'cat', 'dog'])).then(() => m, () => m))),
  },
  maiOffice: {
    id: 'maiOffice',
    country: 'vn',
    indoor: true,
    name: { vi: 'Văn phòng Mai Anh', en: 'Mai Anh office', de: 'Büro Mai Anh' },
    plaque: { style: 'room', title: { vi: 'Văn phòng Mai Anh', en: 'Mai Anh office', de: 'Büro Mai Anh' }, subtitle: { vi: 'Tầng 2 · Phố Hàng Bông', en: '2nd floor · Hàng Bông street', de: '2. Stock · Hàng-Bông-Straße' } },
    spawns: { default: { x: 2.9, z: 1.7, yaw: 0 } },
    cameraZoom: 0.8,
    load: withModels(['nature'], () => import('./MaiOffice')),
  },
  classroom: {
    id: 'classroom',
    country: 'vn',
    indoor: true,
    name: { vi: 'Lớp tiếng Đức Thầy Minh', en: 'Teacher Minh’s German class', de: 'Deutschkurs bei Lehrer Minh' },
    plaque: { style: 'room', title: { vi: 'Trung tâm Đức ngữ', en: 'German language centre', de: 'Deutsches Sprachzentrum' }, subtitle: { vi: 'Phòng 2 · Lớp Thầy Minh', en: 'Room 2 · Teacher Minh', de: 'Raum 2 · Lehrer Minh' } },
    spawns: { default: { x: 4.6, z: 2.7, yaw: 0 } },
    cameraZoom: 0.82,
    load: withModels(['nature'], () => import('./Classroom')),
  },
  examHall: {
    id: 'examHall',
    country: 'vn',
    indoor: true,
    name: { vi: 'Phòng thi tiếng Đức', en: 'German exam room', de: 'Prüfungsraum' },
    plaque: { style: 'room', title: { vi: 'Phòng thi', en: 'Exam room', de: 'Prüfungsraum' }, subtitle: { vi: 'Kỳ thi tiếng Đức · Deutschprüfung', en: 'German exam · Deutschprüfung', de: 'Deutschprüfung' } },
    spawns: { default: { x: 4.6, z: 2.7, yaw: 0 } },
    cameraZoom: 0.82,
    load: withModels(['nature'], () => import('./ExamHall')),
  },
  embassy: {
    id: 'embassy',
    country: 'vn',
    indoor: true,
    name: { vi: 'Đại sứ quán Đức', en: 'German Embassy', de: 'Deutsche Botschaft' },
    plaque: { style: 'room', title: { vi: 'Đại sứ quán Đức', en: 'German Embassy', de: 'Deutsche Botschaft' }, subtitle: { vi: 'Phòng visa · Hà Nội', en: 'Visa section · Hanoi', de: 'Visastelle · Hanoi' } },
    spawns: { default: { x: 0, z: 2.6, yaw: 0 } },
    cameraZoom: 0.8,
    load: withModels(['nature'], () => import('./Embassy')),
  },
  airport: {
    id: 'airport',
    country: 'vn',
    indoor: true,
    name: { vi: 'Sân bay Nội Bài', en: 'Nội Bài Airport', de: 'Flughafen Nội Bài' },
    plaque: { style: 'room', title: { vi: 'Sân bay Nội Bài', en: 'Nội Bài Airport', de: 'Flughafen Nội Bài' }, subtitle: { vi: 'Ga quốc tế T2', en: 'International terminal T2', de: 'Internationales Terminal T2' } },
    spawns: { default: { x: 0, z: 2.8, yaw: 0 } },
    cameraZoom: 0.85,
    load: withModels(['nature', 'interior', 'urban', 'sights'], () => import('./Airport')),
  },
  /** 1.43 the jet bridge + cabin of the first flight (systems/flight.ts): find your seat. */
  plane: {
    id: 'plane',
    country: 'vn',
    indoor: true,
    name: { vi: 'Chuyến bay SH 701', en: 'Flight SH 701' },
    plaque: { style: 'room', title: { vi: 'Chuyến bay SH 701', en: 'Flight SH 701' }, subtitle: { vi: 'Hà Nội → Frankfurt · tìm ghế trên thẻ lên máy bay', en: 'Hanoi → Frankfurt · find the seat on your boarding pass' } },
    spawns: { default: { x: -6.5, z: 13.4, yaw: 0 }, aisle: { x: 0, z: -0.4, yaw: 0 } },
    cameraZoom: 0.9,
    journey: true,
    load: withModels(['nature'], () => import('./Plane')),
  },
  /** 1.43 transit at Frankfurt: Passkontrolle, the departures board, gates G / H. */
  transit: {
    id: 'transit',
    country: 'de',
    indoor: true,
    name: { vi: 'Sân bay Frankfurt (transit)', en: 'Frankfurt Airport (transit)', de: 'Flughafen Frankfurt' },
    plaque: { style: 'german', title: { vi: 'Flughafen Frankfurt', en: 'Flughafen Frankfurt', de: 'Flughafen Frankfurt' }, subtitle: { vi: 'Transit · nối chuyến đi München', en: 'Transfer · connecting to München', de: 'Transfer · Anschlussflüge' } },
    spawns: { default: { x: 0, z: 14.4, yaw: 0 }, hall: { x: 3, z: 1.4, yaw: 0 } },
    cameraZoom: 0.95,
    journey: true,
    load: withModels(['nature'], () => import('./Transit')),
  },
  germany: {
    id: 'germany',
    country: 'de',
    indoor: false,
    // 1.44 the whole of München (scenes/GermanyStreet: Lindenstraße + the city round it)
    name: { vi: 'München, nước Đức', en: 'Munich, Germany', de: 'München' },
    plaque: { style: 'german', title: { vi: 'München', en: 'München', de: 'München' }, subtitle: { vi: 'Lindenstraße · Bayern', en: 'Lindenstraße · Bavaria', de: 'Lindenstraße · Bayern' } },
    spawns: {
      default: { x: -1.0, z: -1.2, yaw: 0 },
      wg: { x: -9.5, z: -3.2, yaw: 0 },
      buergeramt: { x: -2.0, z: -3.2, yaw: 0 },
      tram: { x: 3.4, z: 0.4, yaw: 0 },
      /** 1.44 sights of München (test tools / tests) */
      marienplatz: { x: -19, z: -27, yaw: 0 },
      hbf: { x: -50, z: -1.5, yaw: 0 },
      garten: { x: 10, z: -114, yaw: 0 },
      isar: { x: 38, z: -40, yaw: 0 },
      // 1.53 out of the German shop rooms
      'shop-deBaeckerei': { x: 9.6, z: -2.6, yaw: 0 },
      'shop-deMarkt': { x: 4.6, z: -2.6, yaw: 0 },
      'shop-deApotheke': { x: -16.4, z: -2.6, yaw: 0 },
      'shop-deDoener': { x: 9.2, z: 0.7, yaw: Math.PI },
      'shop-deSpaeti': { x: 32, z: -9.3, yaw: 0 },
      ...transitSpawns('germany'),
    },
    // 1.45 the car models too (parked taxis are built once when the city mounts)
    load: withModels(['nature', 'city', 'food', 'town', 'facade', 'street', 'towers', 'citybits', 'urban', 'vehicles', 'bus', 'rail'], () => import('./GermanyStreet').then((m) => import('./shared/carModels').then((c) => c.loadCarModels()).then(() => m, () => m))),
  },
  /** 1.51 Berlin and Hamburg (scenes/cities). */
  berlin: {
    id: 'berlin',
    country: 'de',
    indoor: false,
    name: { vi: 'Berlin, nước Đức', en: 'Berlin, Germany', de: 'Berlin' },
    plaque: { style: 'german', title: { vi: 'Berlin', en: 'Berlin', de: 'Berlin' }, subtitle: { vi: 'Kastanienallee · thủ đô nước Đức', en: 'Kastanienallee · capital of Germany', de: 'Kastanienallee · Berlin-Mitte' } },
    spawns: { ...transitSpawns('berlin'), ...deSpawns(BE_DOORS, BE_SPOTS, { x: -41, z: 62 }), tor: { x: -50, z: -34, yaw: 0 }, reichstag: { x: -50, z: -58, yaw: 0 }, alex: { x: 52, z: -10.6, yaw: 0 }, dom: { x: 38, z: -39, yaw: 0 }, eastSide: { x: 48, z: 18.4, yaw: 0 }, gendarmen: { x: -52, z: 39, yaw: 0 }, zoo: { x: -12, z: 64, yaw: 0 }, park: { x: -50, z: 55, yaw: 0 }, museum: { x: 56, z: -78, yaw: 0 } },
    load: withModels(['nature', 'city', 'food', 'town', 'facade', 'street', 'towers', 'citybits', 'urban', 'vehicles', 'bus', 'rail', 'sights', 'bund'], () => import('./cities/Berlin').then((m) => import('./shared/carModels').then((c) => c.loadCarModels()).then(() => m, () => m))),
  },
  hamburg: {
    id: 'hamburg',
    country: 'de',
    indoor: false,
    name: { vi: 'Hamburg, nước Đức', en: 'Hamburg, Germany', de: 'Hamburg' },
    plaque: { style: 'german', title: { vi: 'Hamburg', en: 'Hamburg', de: 'Hamburg' }, subtitle: { vi: 'Lange Reihe · Hansestadt', en: 'Lange Reihe · Hanseatic city', de: 'Lange Reihe · Hansestadt' } },
    spawns: { ...transitSpawns('hamburg'), ...deSpawns(HH_DOORS, HH_SPOTS, { x: 60, z: -57 }), elphi: { x: 30, z: 58.6, yaw: 0 }, speicher: { x: 40.5, z: 20.8, yaw: 0 }, landung: { x: -33, z: 53.4, yaw: 0 }, reeperbahn: { x: -36, z: -29, yaw: 0 }, alster: { x: 12, z: -31, yaw: 0 }, rathaus: { x: 4, z: -6, yaw: 0 }, michel: { x: -48, z: 33, yaw: 0 }, dom: { x: -52, z: -68, yaw: 0 }, strand: { x: 60, z: 55, yaw: 0 }, park: { x: 60, z: -46, yaw: 0 }, pier: { x: -36, z: 63.8, yaw: Math.PI } },
    load: withModels(['nature', 'city', 'food', 'town', 'facade', 'street', 'towers', 'citybits', 'urban', 'vehicles', 'bus', 'rail', 'sights', 'bund'], () => import('./cities/Hamburg').then((m) => import('./shared/carModels').then((c) => c.loadCarModels()).then(() => m, () => m))),
  },
  /** 1.48 a U-Bahn / S-Bahn platform (1.52 all three German cities): the same hall for every station, flag ubahn.at says which (data/transit.ts). */
  ubahn: {
    id: 'ubahn',
    country: 'de',
    indoor: true,
    name: { vi: 'Ga U-Bahn / S-Bahn', en: 'U-Bahn / S-Bahn station', de: 'U-Bahn / S-Bahn' },
    plaque: { style: 'german', title: { vi: 'Ga tàu', en: 'Station', de: 'Bahnhof' }, subtitle: { vi: 'U-Bahn · S-Bahn', en: 'U-Bahn · S-Bahn', de: 'U-Bahn · S-Bahn' } },
    spawns: { default: U_SPAWNS.default, gleis1: U_SPAWNS.gleis1, gleis2: { ...U_SPAWNS.gleis2, yaw: Math.PI } },
    cameraZoom: 0.95,
    load: withModels(['nature', 'city', 'rail'], () => import('./UBahn')),
  },
  /** 1.53 the Metro TP.HCM platform: the same hall as the U-Bahn, Vietnamese signs, paid in đồng (country vn keeps the wallet). */
  metro: {
    id: 'metro',
    country: 'vn',
    indoor: true,
    name: { vi: 'Ga Metro', en: 'Metro station' },
    plaque: { style: 'room', title: { vi: 'Ga Metro', en: 'Metro station' }, subtitle: { vi: 'Tuyến số 1 · Bến Thành – Suối Tiên', en: 'Line 1 · Bến Thành – Suối Tiên' } },
    spawns: { default: U_SPAWNS.default, gleis1: U_SPAWNS.gleis1, gleis2: { ...U_SPAWNS.gleis2, yaw: Math.PI } },
    cameraZoom: 0.95,
    load: withModels(['nature', 'city', 'rail'], () => import('./UBahn')),
  },
  buergeramt: {
    id: 'buergeramt',
    country: 'de',
    indoor: true,
    name: { vi: 'Bürgeramt', en: 'Bürgeramt (citizens’ office)', de: 'Bürgeramt' },
    plaque: { style: 'room', title: { vi: 'Bürgeramt', en: 'Bürgeramt', de: 'Bürgeramt' }, subtitle: { vi: 'Phòng đăng ký cư trú', en: 'Citizens’ office', de: 'Bürgerservice' } },
    spawns: { default: { x: 0, z: 2.6, yaw: 0 } },
    cameraZoom: 0.8,
    load: withModels(['nature'], () => import('./Buergeramt')),
  },
  wg: {
    id: 'wg',
    country: 'de',
    indoor: true,
    name: { vi: 'Căn hộ WG', en: 'The flat-share (WG)', de: 'Die WG' },
    plaque: { style: 'room', title: { vi: 'Căn hộ WG', en: 'The WG', de: 'Die WG' }, subtitle: { vi: 'Lindenstraße 12, tầng 3', en: 'Lindenstraße 12, 3rd floor', de: 'Lindenstraße 12, 3. OG' }, alt: { if: { flag: 'de.ownFlat' }, title: { vi: 'Căn hộ của mình', en: 'My own flat', de: 'Meine Wohnung' }, subtitle: { vi: 'Lindenstraße 12, tầng 4', en: 'Lindenstraße 12, 4th floor', de: 'Lindenstraße 12, 4. OG' } } },
    spawns: { default: { x: 1.5, z: 2.4, yaw: 0 } },
    cameraZoom: 0.78,
    load: withModels(['nature', 'interior'], () => import('./WgRoom')),
  },
  university: {
    id: 'university',
    country: 'de',
    indoor: true,
    name: { vi: 'Đại học LMU München', en: 'LMU Munich', de: 'LMU München' },
    plaque: { style: 'room', title: { vi: 'LMU München', en: 'LMU Munich', de: 'LMU München' }, subtitle: { vi: 'Hörsaal 2 · Khoa Điều dưỡng', en: 'Lecture hall 2 · Nursing', de: 'Hörsaal 2 · Pflege' } },
    spawns: { default: { x: 5.0, z: 3.6, yaw: 0 } },
    cameraZoom: 0.95,
    load: withModels(['nature'], () => import('./University')),
  },
  careHome: {
    id: 'careHome',
    country: 'de',
    indoor: true,
    name: { vi: 'Viện dưỡng lão Sonnenhof', en: 'Sonnenhof care home', de: 'Pflegeheim Sonnenhof' },
    plaque: { style: 'room', title: { vi: 'Pflegeheim Sonnenhof', en: 'Sonnenhof care home', de: 'Pflegeheim Sonnenhof' } },
    spawns: { default: { x: 0, z: 3.0, yaw: 0 } },
    cameraZoom: 0.85,
    load: withModels(['nature'], () => import('./CareHome')),
  },
}
