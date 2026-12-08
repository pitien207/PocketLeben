/**
 * 1.53 decorations for the family home, bought with diamonds (ui/GemShop.tsx, systems/gems.ts → flag `decor.<id>`),
 * drawn by scenes/Home (decorShapes). They stay whatever the debts do — they were bought with your own diamonds.
 */
export type DecorId = 'meoThanTai' | 'bonsai' | 'beCa' | 'tranhSonMai' | 'denLong' | 'cupVang'

export interface DecorDef {
  id: DecorId
  name: string
  blurb: string
  gems: number
  /** Icon3d picture for the shop card. */
  icon: string
}

export const HOME_DECOR: DecorDef[] = [
  { id: 'meoThanTai', name: 'Mèo thần tài', blurb: 'Vẫy tay gọi lộc trên tủ đầu giường. Mẹ bảo đặt quay ra cửa.', gems: 20, icon: 'coin' },
  { id: 'bonsai', name: 'Chậu bonsai', blurb: 'Cây sanh dáng trực trong chậu men lam, góc nhà sáng hẳn.', gems: 30, icon: 'potted-plant' },
  { id: 'denLong', name: 'Dây đèn lồng Hội An', blurb: 'Ba chiếc đèn lồng lụa, tối bật lên ấm cả nhà.', gems: 35, icon: 'diya-lamp' },
  { id: 'tranhSonMai', name: 'Tranh sơn mài', blurb: 'Bức sơn mài Hồ Gươm vàng son treo tường.', gems: 40, icon: 'classical-building' },
  { id: 'beCa', name: 'Bể cá vàng', blurb: 'Bể kính có rong và ba chú cá vàng, em gái mê lắm.', gems: 50, icon: 'droplet' },
  { id: 'cupVang', name: 'Cúp vàng Pocket Leben', blurb: 'Cúp vàng trên kệ sách: "Người con xa xứ giỏi nhất nhà".', gems: 80, icon: 'trophy' },
]

export const decorById = (id: string) => HOME_DECOR.find((d) => d.id === id)
