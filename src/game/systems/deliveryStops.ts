import { BUS_STOPS } from '../../data/transit'
import { MUC_SIGHTS } from '../../data/munich'
import { BE_DOORS, BE_ROWS } from '../scenes/cities/berlinLayout'
import { HH_DOORS, HH_ROWS } from '../scenes/cities/hamburgLayout'
import type { Door, Row } from '../scenes/cities/rows'
import type { GrabStop } from './grabStops'

/**
 * 1.53 Lieferfix (the bicycle food-delivery app in Germany, systems/grab.ts in its `de` mode): pick-ups are restaurants,
 * bakeries and snack bars (`food` = an id of DE_FOOD, `open` hours), drop-offs are front doors, sights and bus stops.
 * Every stop is a place you already reach on foot (door mats, sight spots, shelters) — and so on a bicycle.
 */

export type DeScene = 'germany' | 'berlin' | 'hamburg'
export const DE_SCENES: DeScene[] = ['germany', 'berlin', 'hamburg']
export const isDeStreet = (scene: string): scene is DeScene => (DE_SCENES as string[]).includes(scene)

/** What each kind of kitchen sends out. */
const MENUS: Record<string, string[]> = {
  bakery: ['2 Brezen + Butter', 'Frühstückstüte (4 Brötchen)', 'Bienenstich + Kaffee', 'Laugenstange Käse'],
  doener: ['Döner Kebab mit allem', 'Dürüm scharf', '2× Döner + Ayran', 'Lahmacun'],
  market: ['Einkaufstüte (Milch, Brot, Eier)', 'Wasserkasten', 'Obstkorb'],
  beer: ['Schweinshaxe + Knödel', 'Weißwurstfrühstück', 'Obatzda + Brezn', 'Brotzeitbrett'],
  curry: ['Currywurst mit Pommes', 'Currywurst Darm ohne', '2× Pommes Schranke'],
  fish: ['Fischbrötchen Matjes', 'Backfisch + Kartoffelsalat', 'Labskaus'],
  cafe: ['Galão + Pastel de Nata', 'Franzbrötchen ×3', 'Kaffee + Kuchen'],
  asia: ['Phở bò (gửi kèm rau thơm)', 'Bún chả 2 suất', 'Reis + Gyoza'],
  viktualien: ['Käse + Obst vom Markt', 'Wurstplatte', 'Saft frisch gepresst'],
}
export const menuOf = (s: GrabStop) => MENUS[s.food ?? ''] ?? MENUS.bakery

const D = (id: string, name: string, x: number, z: number, extra: Partial<GrabStop> = {}): GrabStop => ({ id, name, x, z, side: 'north', ...extra })
const doorStop = (id: string, name: string, d: Door, extra: Partial<GrabStop> = {}): GrabStop => D(id, name, d.x + Math.sin(d.yaw) * 1.3, d.z + Math.cos(d.yaw) * 1.3, extra)
const nice = (t: string) => t.toLowerCase().replace(/(^|[\s&·-])(\p{L})/gu, (_m, a: string, b: string) => a + b.toUpperCase())

/** Every titled lot of a city's rows → a stop; kitchens get their menu and hours. */
function rowStops(rows: Row[], doors: Record<string, Door>, foods: Record<string, { food: string; open: [number, number] }>): GrabStop[] {
  const out: GrabStop[] = []
  for (const r of rows) {
    for (const lot of r.lots ?? []) {
      const d = doors[lot.id]
      if (!d) continue
      const f = foods[lot.id]
      out.push(doorStop(`d-${lot.id}`, nice(lot.title), d, f ? { food: f.food, open: f.open } : {}))
    }
  }
  return out
}
const busStops = (scene: DeScene) => Object.values(BUS_STOPS).filter((b) => b.scene === scene).map((b) => D(`bus-${b.id}`, `Haltestelle ${b.name.de ?? b.name.vi}`, b.x, b.z + (b.face > 0 ? 1.2 : -1.2)))

const MUC_FOOD: Record<string, { food: string; open: [number, number] }> = {
  hofbraeuhaus: { food: 'beer', open: [10, 23] },
  viktualienmarkt: { food: 'viktualien', open: [8, 20] },
  chinTurm: { food: 'beer', open: [11, 22] },
}
const MUC: GrabStop[] = [
  D('linden-bakery', 'Bäckerei Lindenstraße', 9.6, -2.1, { food: 'bakery', open: [6, 19] }),
  D('linden-doener', 'Döner-Kiosk Lindenstraße', 9.2, 0.6, { food: 'doener', open: [10, 23] }),
  D('linden-market', 'Supermarkt Lindenstraße', 4.6, -2.1, { food: 'market', open: [8, 22] }),
  D('linden-asia', 'Asia-Markt Lindenstraße', -23.4, -2.1, { food: 'asia', open: [9, 20] }),
  D('linden-wg', 'Lindenstraße 12', -9.5, -2.1),
  D('linden-amt', 'Bürgerbüro Lindenstraße', -2.0, -2.1),
  ...MUC_SIGHTS.map((s) => D(`muc-${s.id}`, s.name.vi.split(' · ')[0], s.zone.x, s.zone.z, MUC_FOOD[s.id] ?? {})),
  ...busStops('germany'),
]
const BE: GrabStop[] = [
  ...rowStops(BE_ROWS, BE_DOORS, {
    bakery: { food: 'bakery', open: [6, 19] },
    'b-kebap': { food: 'doener', open: [10, 23] },
    'b-curry': { food: 'curry', open: [11, 23] },
    'b-dong': { food: 'asia', open: [9, 20] },
    market: { food: 'market', open: [8, 22] },
  }),
  ...busStops('berlin'),
]
const HH: GrabStop[] = [
  ...rowStops(HH_ROWS, HH_DOORS, {
    bakery: { food: 'bakery', open: [6, 19] },
    'b-port': { food: 'cafe', open: [8, 20] },
    'b-fisch': { food: 'fish', open: [11, 22] },
    'b-fb': { food: 'fish', open: [9, 21] },
    market: { food: 'market', open: [8, 22] },
  }),
  ...busStops('hamburg'),
]

export const deliveryStopsOf = (scene: DeScene): GrabStop[] => (scene === 'berlin' ? BE : scene === 'hamburg' ? HH : MUC)
