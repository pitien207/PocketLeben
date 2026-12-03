import { create } from 'zustand'
import type { Localized } from '../i18n/localized'

/** A short full-screen film over the fade between two cities (ui/FlightFilm.tsx): 1.50 the plane, 1.51 the ICE. */
export interface FilmEnd {
  code: string
  name: Localized
}
export interface Cutscene {
  kind: 'flight' | 'train'
  from: FilmEnd
  to: FilmEnd
}

export const useCutscene = create<{ scene: Cutscene | null; play: (c: Cutscene) => void; end: () => void }>()((set) => ({
  scene: null,
  play: (scene) => set({ scene }),
  end: () => set({ scene: null }),
}))
