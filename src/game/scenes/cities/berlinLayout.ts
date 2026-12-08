import type { Lane } from '../../components/npc/Traffic'
import { doorsOf, type Rect, type Row } from './rows'

/**
 * 1.51 Berlin (scene `berlin`). x → east, z → south.
 *
 *   z −100  Hauptbahnhof (glass hall) · Spree
 *   z −72   Reichstag (glass dome) · Siegessäule │ Berliner Dom · Altes Museum (Museumsinsel)
 *   z −44   Brandenburger Tor · Pariser Platz · Unter den Linden │ Lustgarten · Fernsehturm
 *   z −10   home row (Kastanienallee) │ Alexanderplatz, Rotes Rathaus
 *   z 0     ══ Torstraße (traffic) ════════════ bridge ════════
 *   z 20    Gendarmenmarkt · Checkpoint Charlie · Potsdamer Platz │ East Side Gallery
 *   z 50    Stadtpark (Mauerpark) · Zoo, Gedächtniskirche │ Oberbaumbrücke (U1)
 */
export const BE = { minX: -76, maxX: 76, minZ: -106, maxZ: 68 }
export const ROAD = { z0: -5, z1: 5 }
export const BE_LANES: Lane[] = [
  { z: 3.4, dir: 1 },
  { z: 1.2, dir: 1 },
  { z: -3.4, dir: -1 },
  { z: -1.2, dir: -1 },
]
export const BE_WRAP = 112
/** The Spree: an arm from the west (north of the Reichstag) that bends south through the city. */
export const SPREE_N: Rect = { x0: -120, x1: 24, z0: -96, z1: -86 }
export const SPREE_S: Rect = { x0: 14, x1: 24, z0: -86, z1: 110 }
/** Bridges over the south arm (z ranges) and over the north arm (x ranges). */
export const BRIDGES_S = [
  { name: 'Schloßbrücke', z0: -38, z1: -28 },
  { name: 'Mühlendamm', z0: -7.5, z1: 7.5 },
  { name: 'Oberbaumbrücke', z0: 46, z1: 56 },
]
export const BRIDGE_N = { x0: -14, x1: -4 }

export const HBF = { x: -8, z: -102, w: 40 }
export const REICHSTAG = { x: -50, z: -74, w: 32, d: 13 }
export const PLATZ: Rect = { x0: -70, x1: -30, z0: -67, z1: -49 }
export const SIEGES = { x: -72, z: -76 }
export const TOR = { x: -50, z: -45, w: 21 }
export const PARISER: Rect = { x0: -66, x1: -32, z0: -43, z1: -24 }
export const LINDEN: Rect = { x0: -32, x1: 14, z0: -39, z1: -27 }
export const STELAE: Rect = { x0: -75, x1: -67, z0: -44, z1: -22 }
export const DOM = { x: 38, z: -58 }
export const MUSEUM = { x: 61, z: -60 }
export const LUSTGARTEN: Rect = { x0: 26, x1: 74, z0: -46, z1: -27 }
export const FERNSEHTURM = { x: 62, z: -20 }
export const ALEX: Rect = { x0: 26, x1: 74, z0: -26, z1: -9 }
export const WELTUHR = { x: 48, z: -14 }
export const RATHAUS = { x: 37, z: -18, w: 20, d: 9 }
export const GENDARMEN: Rect = { x0: -74, x1: -30, z0: 21, z1: 45 }
export const CHARLIE = { x: -20, z: 22 }
export const FRIEDRICH: Rect = { x0: -24.5, x1: -15.5, z0: 9.5, z1: 46 }
export const POTSDAM: Rect = { x0: -13, x1: 12, z0: 20, z1: 45 }
export const PARK: Rect = { x0: -75, x1: -32, z0: 49, z1: 67 }
export const POND = { x: -56, z: 58, rx: 5.5, rz: 3 }
export const GEDAECHTNIS = { x: -4, z: 58 }
export const ZOO = { x: -22, z: 61 }
export const WALL = { x0: 30, x1: 74, z: 16 }
export const OBERBAUM = { z: 51 }

const L = (id: string, at: number, w: number, title: string, sub: string, bg: string, fg: string, extra: object = {}) => ({ id, at, w, title, sub, bg, fg, ...extra })

export const BE_ROWS: Row[] = [
  {
    id: 'm1', axis: 'x', a0: -76, a1: 12, front: -10, face: 1, depth: 8, seed: 301,
    lots: [
      L('wg', -20, 7, 'Kastanienallee 12', 'WG · 3. OG · Klingel: Lena & Jonas', '#4f6fa8', '#ffffff', { mod: 'altbau', wall: '#a9c8e8', floors: 4, shop: false }),
      L('amt', -12, 8, 'BÜRGERAMT MITTE', 'Mo–Fr 8–16 Uhr', '#ffffff', '#2f3a4d', { mod: 'palais', wall: '#e8dcc0', shop: false }),
      L('market', -3, 8, 'SUPERMARKT', 'Mo–Sa 8–22 · Sonntag geschlossen!', '#d4473b', '#ffffff', { mod: 'nachkrieg', wall: '#f4f4f4', floors: 3 }),
      L('bakery', 4.6, 6, 'BÄCKEREI', 'Frische Schrippen & Pfannkuchen', '#f4c04e', '#5b4636', { mod: 'altbau', wall: '#f6edd8' }),
      L('bank', -28, 7, 'SPARBANK', 'Geldautomat 24h', '#2f8c7f', '#ffffff', { mod: 'nachkrieg', wall: '#dfe8ef', floors: 5 }),
      L('asia', -36, 7, 'ASIA-MARKT', 'Reis · Nudeln · Nước mắm · Phở', '#c8322b', '#ffe08a', { mod: 'altbau', wall: '#efe2c4' }),
      L('hotel', -46, 9, 'HOTEL AM TOR', 'Zimmer ab 39 €', '#6b4a8a', '#fff3c4', { mod: 'jugendstil', wall: '#e9d8ee', floors: 6 }),
      L('apotheke', -68, 7, 'APOTHEKE', 'Nhà thuốc · Notdienst', '#ffffff', '#d4473b', { mod: 'altbau', wall: '#eef3ee' }),
      L('b-kino', -58, 8, 'KINO INTERNATIONAL', 'Heute: Berlinale-Filme', '#2a2440', '#ffd76a', { mod: 'nachkrieg', wall: '#cfd4da' }),
    ],
  },
  { id: 'm2', axis: 'x', a0: -30, a1: 12, front: -26, face: -1, depth: 8, seed: 311, lots: [L('b-adlon', -24, 11, 'HOTEL ADLON', 'Unter den Linden 77', '#5b7f6a', '#fff6d8', { mod: 'palais', wall: '#f2e6c8', floors: 4, shop: false }), L('b-buch', -6, 7, 'DUSSMANN', 'Bücher · Musik', '#c8322b', '#ffffff', { mod: 'nachkrieg' })] },
  { id: 'm3', axis: 'x', a0: -30, a1: 12, front: -42, face: 1, depth: 8, seed: 321, lots: [L('hu', -4, 14, 'HUMBOLDT-UNIVERSITÄT', 'zu Berlin · seit 1810', '#e9e2d4', '#4a3a2a', { mod: 'palais', wall: '#efe3c8', floors: 3, shop: false })] },
  { id: 'm4', axis: 'x', a0: -30, a1: 12, front: -58, face: -1, depth: 8, seed: 325 },
  { id: 'n1', axis: 'x', a0: -30, a1: 12, front: -70, face: 1, depth: 8, seed: 331, lots: [L('b-char', -8, 12, 'CHARITÉ', 'Universitätsmedizin Berlin', '#1f5fae', '#ffffff', { mod: 'nachkrieg', wall: '#c9826a', floors: 5 })] },
  { id: 's1', axis: 'x', a0: -76, a1: -25, front: 9.5, face: -1, depth: 8, seed: 341, lots: [L('autohaus', -62, 10, 'AUTO & RAD', 'Fahrräder · Roller · Autos · Zapfsäule', '#1f4f8f', '#ffd23f', { mod: 'nachkrieg', wall: '#dfe8ef', floors: 3 }), L('b-kebap', -34, 6, 'MUSTAFAS DÖNER', 'Gemüse Kebap', '#ff9b8f', '#ffffff', { mod: 'altbau' }), L('b-dong', -48, 7, 'DONG XUAN', 'Chợ Đồng Xuân Berlin', '#c8322b', '#ffe08a', { mod: 'nachkrieg' })] },
  { id: 's1b', axis: 'x', a0: -15, a1: 12, front: 9.5, face: -1, depth: 8, seed: 345, lots: [L('b-mauer', -8, 8, 'MAUERMUSEUM', 'Haus am Checkpoint Charlie', '#2a2a30', '#ffffff', { mod: 'nachkrieg' })] },
  { id: 'e1', axis: 'x', a0: 28, a1: 76, front: 34, face: 1, depth: 8, seed: 351, lots: [L('b-club', 36, 8, 'CLUB DER VISIONÄRE', 'Techno · 24h', '#1a1026', '#5ad1ff', { mod: 'nachkrieg', wall: '#6b5a72' }), L('b-curry', 48, 6, 'CURRY 36', 'Seit 1980', '#f4c04e', '#c8322b', { mod: 'altbau' })] },
  { id: 'e2', axis: 'x', a0: 28, a1: 76, front: 60, face: -1, depth: 8, seed: 361 },
]
export const BE_DOORS = doorsOf(BE_ROWS)
export const BE_SPOTS = {
  tram: { x: 9.6, z: 7.4 },
  wagner: { x: -26.4, z: -8.6 },
  herrLi: { x: -38, z: -8.6 },
  kiosk: { x: -17.6, z: 7.6 },
  flea: { x: -44, z: 51.5 },
  hbf: { x: -8, z: -97.9 },
}
/** Pfand bottles (offline): pavements, squares, benches, lawns. */
export const BE_PFAND: [number, number][] = [
  [-70, -8], [-52, -8], [-40, 7.6], [-6, 7.4], [9, -8], [-30, -32], [-10, -33], [8, -30], [-60, -28], [-40, -30], [-50, -38], [-60, -56], [-40, -54], [-66, -62], [-12, -82], [4, -80],
  [30, -32], [48, -34], [66, -40], [34, -10.4], [52, -22], [70, -14], [30, 20], [46, 21], [66, 20], [40, 38], [60, 40], [30, 44], [-20, 14], [-20, 34], [-40, 24], [-60, 40], [-34, 34], [2, 42], [6, 40], [-36, 54], [-64, 52], [-48, 64], [-10, 48], [4, 50],
]
