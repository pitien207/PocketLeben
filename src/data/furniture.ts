import type { Localized } from '../i18n/localized'

/**
 * 1.53 furniture for your own flat in Germany (user: "cửa hàng nội thất kiểu IKEA, kéo thả đồ"). Bought in the online shop
 * "ELCH Möbel" on the flat's laptop (ui/FlatDecorPanel.tsx), placed by drag and drop on the floor plan; drawn by
 * scenes/WgRoom (FlatFurniture) with the Quaternius interior pack. `w` × `d` = footprint in metres before turning (the model
 * is scaled to fit it), `flat` = lies on the floor (no collider, may go under things).
 */

export interface FurnitureDef {
  id: string
  name: string
  what: Localized
  price: number
  model: string
  w: number
  d: number
  /** Fallback box height while the pack loads. */
  h: number
  color: string
  flat?: boolean
}

const F = (id: string, name: string, vi: string, price: number, model: string, w: number, d: number, h: number, color: string, flat = false): FurnitureDef => ({
  id,
  name,
  what: { vi, en: vi },
  price,
  model,
  w,
  d,
  h,
  color,
  flat,
})

export const FURNITURE: FurnitureDef[] = [
  F('soffa', 'Sofa KLUMPA', 'Sofa ba chỗ', 249, 'iCouchMedium1', 1.9, 0.85, 0.85, '#6b8fc4'),
  F('sessel', 'Sessel MYSIG', 'Ghế bành', 89, 'iCouchSmall1', 0.95, 0.85, 0.85, '#c97b63'),
  F('regal', 'Regal BOKVÄGG', 'Kệ sách cao', 69, 'iBookshelf', 1.0, 0.4, 1.8, '#c49a6c'),
  F('kommode', 'Kommode FÖRVARA', 'Tủ ngăn kéo', 79, 'iDrawer2', 0.9, 0.45, 0.9, '#e9dcc4'),
  F('tisch', 'Tisch RUNDA', 'Bàn tròn nhỏ', 49, 'iTableRoundSmall', 0.8, 0.8, 0.75, '#b98a5a'),
  F('stuhl', 'Stuhl SITTA', 'Ghế gỗ', 25, 'iChair1', 0.5, 0.5, 0.9, '#a0744a'),
  F('hocker', 'Hocker PALL', 'Ghế đẩu', 12, 'iStool', 0.4, 0.4, 0.45, '#c49a6c'),
  F('nachttisch', 'Nachttisch NATT', 'Tủ đầu giường', 29, 'iNightStand1', 0.5, 0.4, 0.55, '#e9dcc4'),
  F('lampe', 'Stehlampe LJUSA', 'Đèn cây', 35, 'iLightFloor1', 0.45, 0.45, 1.6, '#f4e4b0'),
  F('monstera', 'Monstera GRÖNA', 'Cây trầu bà lá xẻ', 22, 'iHouseplant1', 0.55, 0.55, 1.1, '#3f8f52'),
  F('ficus', 'Ficus LÖVA', 'Cây sung cảnh', 18, 'iHouseplant4', 0.45, 0.45, 0.9, '#4a9a5a'),
  F('teppich', 'Teppich MJUK', 'Thảm tròn', 39, 'iCarpetRound', 1.6, 1.6, 0.02, '#e8a0a8', true),
  F('laeufer', 'Läufer GÅNG', 'Thảm dài', 29, 'iCarpet1', 2.0, 1.0, 0.02, '#8fb8d8', true),
  F('muell', 'Mülleimer SORTERA', 'Thùng rác phân loại', 9, 'iTrashcanGreen', 0.4, 0.4, 0.6, '#3f8f52'),
]
export const furnitureById = (id: string) => FURNITURE.find((f) => f.id === id)

/** One owned piece: placed (`p` 1) at x, z turned r × 90°, or in storage (`p` 0). */
export interface FlatItem {
  id: string
  x: number
  z: number
  r: number
  p: 0 | 1
}

/** The own flat (scenes/WgRoom, W 9 × D 7): where things may stand. Rects are [x, z, halfX, halfZ]. */
export const FLAT = {
  x0: -4.4,
  x1: 4.4,
  z0: -3.4,
  z1: 3.4,
  /** Fixed furniture of the room (bed, desk, wardrobe, kitchen, fridge, dining table, sideboard, sofa + table, plants). */
  fixed: [
    [-3.6, -2.3, 0.6, 1.0],
    [-1.6, -3.15, 0.75, 0.3],
    [-4.0, 0.2, 0.5, 0.3],
    [2.9, -3.1, 1.3, 0.35],
    [4.2, -2.2, 0.35, 0.35],
    [2.4, -0.2, 0.7, 0.45],
    [2.6, 3.27, 0.42, 0.2],
    [0.9, 1.65, 0.9, 0.4],
    [0.9, 0.6, 0.35, 0.25],
    [-0.9, 2.6, 0.35, 0.35],
    [-0.4, -3.1, 0.35, 0.35],
  ] as [number, number, number, number][],
  /** Must stay walkable: the door, and where you stand to use the laptop, the bed and the mailbox. */
  keepFree: [
    [0, 2.95, 1.25, 0.6],
    [-1.6, -2.3, 0.7, 0.5],
    [-3.6, -0.9, 0.8, 0.4],
    [2.6, 2.75, 0.5, 0.4],
  ] as [number, number, number, number][],
}
