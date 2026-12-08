import type { Lane } from '../../components/npc/Traffic'
import { doorsOf, type Rect, type Row } from './rows'

/**
 * 1.51 Hamburg (scene `hamburg`). x → east, z → south.
 *
 *   z −92   Außenalster (sailing boats) · Lombardsbrücke │ Hamburger Dom (fair)
 *   z −60   Reeperbahn (west) │ Binnenalster with the fountain │ Planten un Blomen
 *   z −18   home row (Lange Reihe) · Rathaus · Alsterarkaden · Chilehaus · Hauptbahnhof
 *   z 7     ══ Willy-Brandt-Straße (traffic) ══
 *   z 25    Michel · Portugiesenviertel · Speicherstadt with its canals
 *   z 48    U3 viaduct · Landungsbrücken · Elbphilharmonie · Elbstrand
 *   z 60+   the Elbe, ships, the container port
 */
export const HH = { minX: -76, maxX: 76, minZ: -96, maxZ: 59 }
export const ROAD = { z0: 2, z1: 12 }
export const HH_LANES: Lane[] = [
  { z: 10.4, dir: 1 },
  { z: 8.2, dir: 1 },
  { z: 3.6, dir: -1 },
  { z: 5.8, dir: -1 },
]
export const HH_WRAP = 112
export const ELBE_Z = 60

export const ALSTER: Rect = { x0: -14, x1: 38, z0: -62, z1: -36 }
export const AUSSEN: Rect = { x0: -14, x1: 60, z0: -130, z1: -71 }
export const LOMBARD = { z0: -71, z1: -62 }
export const JUNGFERN: Rect = { x0: -14, x1: 38, z0: -36, z1: -27 }
export const RATHAUS = { x: 4, z: -19, w: 32, d: 14 }
export const RATHAUSMARKT: Rect = { x0: -13, x1: 22, z0: -11.5, z1: 1 }
export const ARKADEN = { x: 27, z: -19.5, w: 9, d: 12 }
export const CHILE = { x: 43, z: -6 }
export const HBF = { x: 60, z: -24, w: 30, d: 13 }
export const REEPER: Rect = { x0: -76, x1: -20, z0: -36, z1: -24 }
export const TUERME = { x: -70, z: -20 }
export const PLANTEN: Rect = { x0: 44, x1: 75, z0: -62, z1: -37 }
export const POND = { x: 55, z: -50, rx: 5.5, rz: 3 }
export const DOMFAIR: Rect = { x0: -76, x1: -20, z0: -94, z1: -62 }
export const WHEEL = { x: -52, z: -80 }
export const MICHEL = { x: -48, z: 24 }
export const SPEICHER: Rect = { x0: 8, x1: 76, z0: 22, z1: 43 }
/** The canal between the two warehouse rows and its bridges (x ranges). */
export const FLEET = { z0: 29, z1: 36 }
export const FLEET_BRIDGES: [number, number][] = [
  [8, 13],
  [38, 43],
  [66, 71],
]
export const ELPHI = { x: 36, z: 51, w: 22, d: 12 }
export const LANDUNG = { x: -36, z: 47, w: 44, d: 6 }
export const ELBTUNNEL = { x: -66, z: 47 }
export const VIADUCT = { z: 38.6, x0: -80, x1: 4 }
export const PIER: Rect = { x0: -58, x1: -14, z0: 59, z1: 66 }
export const STRAND: Rect = { x0: 54, x1: 76, z0: 46, z1: 60 }
export const FISCH: Rect = { x0: -76, x1: -60, z0: 14, z1: 36 }

const L = (id: string, at: number, w: number, title: string, sub: string, bg: string, fg: string, extra: object = {}) => ({ id, at, w, title, sub, bg, fg, ...extra })
const BRICK = '#b5806c'

export const HH_ROWS: Row[] = [
  {
    id: 'm1', axis: 'x', a0: -76, a1: -16, front: -3, face: 1, depth: 8, seed: 401,
    lots: [
      L('wg', -22, 7, 'Lange Reihe 12', 'WG · 3. OG · Klingel: Lena & Jonas', '#4f6fa8', '#ffffff', { mod: 'altbau', wall: '#f6edd8', floors: 4, shop: false }),
      L('amt', -30, 8, 'KUNDENZENTRUM', 'Bürgeramt · Mo–Fr 8–16 Uhr', '#ffffff', '#2f3a4d', { mod: 'nachkrieg', wall: BRICK, shop: false }),
      L('market', -39, 8, 'SUPERMARKT', 'Mo–Sa 8–22 · Sonntag geschlossen!', '#d4473b', '#ffffff', { mod: 'nachkrieg', wall: '#f4f4f4', floors: 3 }),
      L('bakery', -47, 6, 'BÄCKEREI', 'Franzbrötchen & Rundstücke', '#f4c04e', '#5b4636', { mod: 'giebel', wall: '#f2d0b4' }),
      L('bank', -55, 7, 'SPARBANK', 'Geldautomat 24h', '#2f8c7f', '#ffffff', { mod: 'nachkrieg', wall: '#dfe8ef', floors: 5 }),
      L('asia', -63, 7, 'ASIA-MARKT', 'Reis · Nudeln · Nước mắm · Phở', '#c8322b', '#ffe08a', { mod: 'altbau', wall: '#efe2c4' }),
      L('hotel', -71, 7, 'HOTEL HAFENBLICK', 'Zimmer ab 39 €', '#2f4f8f', '#ffffff', { mod: 'jugendstil', wall: '#d9e6cf', floors: 6 }),
    ],
  },
  { id: 'm2', axis: 'x', a0: -64, a1: -18, front: -19, face: -1, depth: 8, seed: 411, lots: [L('b-davids', -26, 9, 'DAVIDWACHE', 'Polizei · seit 1914', '#1f3f8f', '#ffffff', { mod: 'giebel', wall: '#a87060', floors: 3, shop: false }), L('b-op', -40, 9, 'OPERETTENHAUS', 'Musical', '#c2185b', '#ffd1e8', { mod: 'nachkrieg', wall: '#d9b8c4' }), L('apotheke', -61, 5.5, 'APOTHEKE', 'Nhà thuốc · Notdienst', '#ffffff', '#d4473b', { mod: 'altbau', wall: '#eef3ee' }), L('b-panik', -54, 8, 'PANIK CITY', 'Udo Lindenberg', '#1a1a22', '#ffd23f', { mod: 'nachkrieg', wall: '#4a4a55' })] },
  { id: 'm3', axis: 'x', a0: -76, a1: -20, front: -41, face: 1, depth: 8, seed: 421, lots: [L('b-dollhouse', -30, 8, 'DOCKS', 'Live · Club', '#d4202a', '#ffffff', { mod: 'nachkrieg', wall: '#6b5a72' }), L('b-star', -44, 9, 'STAR-CLUB', 'Hier spielten die Beatles', '#1a1026', '#ff4fa0', { mod: 'altbau', wall: '#c98a9a' }), L('b-mojo', -60, 8, 'MOJO CLUB', 'Jazz · Soul', '#2f8c7f', '#ffffff', { mod: 'nachkrieg', wall: '#8fa3ad' })] },
  { id: 'm4', axis: 'x', a0: -76, a1: -20, front: -57, face: -1, depth: 8, seed: 425 },
  { id: 'e1', axis: 'x', a0: 55, a1: 76, front: -3, face: 1, depth: 8, seed: 431, lots: [L('autohaus', 71.4, 8, 'AUTO & RAD', 'Fahrräder · Roller · Autos · Zapfsäule', '#1f4f8f', '#ffd23f', { mod: 'nachkrieg', wall: '#dfe8ef', floors: 3 }), L('b-mw', 62, 9, 'MINIATUR WUNDERLAND', 'Die größte Modelleisenbahn', '#c8322b', '#ffe08a', { mod: 'giebel', wall: BRICK, floors: 4 })] },
  { id: 's1', axis: 'x', a0: -34, a1: 5, front: 15, face: -1, depth: 8, seed: 441, lots: [L('b-port', -24, 7, 'PORTUGIESENVIERTEL', 'Galão · Pastéis de Nata', '#2f6b4f', '#ffe7a8', { mod: 'altbau' }), L('b-fisch', -10, 7, 'OLD COMMERCIAL ROOM', 'Labskaus · Matjes', '#1f3a5c', '#ffffff', { mod: 'giebel', wall: BRICK })] },
  { id: 's2', axis: 'x', a0: -34, a1: 5, front: 33, face: 1, depth: 8, seed: 445, lots: [L('b-fb', -18, 6, 'BRÜCKE 10', 'Fischbrötchen', '#f39a2b', '#ffffff', { mod: 'altbau' })] },
]
export const HH_DOORS = doorsOf(HH_ROWS)
export const HH_SPOTS = {
  tram: { x: -17.4, z: 0.2 },
  wagner: { x: -53.4, z: -1.6 },
  herrLi: { x: -65, z: -1.6 },
  kiosk: { x: -33.4, z: -27 },
  flea: { x: -69, z: 34 },
  hbf: { x: 60, z: -16.6 },
}
export const HH_PFAND: [number, number][] = [
  [-72, -0.6], [-50, 0.4], [-34, 0.2], [-14, -0.5], [-8, -4], [12, -6], [20, -2], [40, 0], [58, -0.6], [72, -0.4], [-70, 13.4], [-40, 13.4], [-20, 13.6], [4, 13.4], [30, 14], [56, 14],
  [-60, -29], [-44, -31], [-28, -30], [-70, -34], [-8, -31], [12, -30], [34, -31], [50, -32], [70, -30], [46, -56], [66, -42], [58, -60], [-30, -66], [-60, -70], [-46, -91], [-68, -88], [20, -66], [0, -67],
  [-48, 38], [-30, 41], [-8, 40], [-66, 56], [-50, 54], [-20, 54], [10, 54], [20, 46], [58, 50], [68, 54], [14, 26], [50, 19], [72, 40], [-72, 24], [-64, 30],
]
