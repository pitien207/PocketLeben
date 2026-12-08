import { create } from 'zustand'

import type { Localized } from '../i18n/localized'

export type Panel =
  | { type: 'shop'; shopId: string }
  | { type: 'clothes'; shopId: string }
  | { type: 'bag' }
  | { type: 'quests' }
  | { type: 'visa' }
  | { type: 'clock' }
  | { type: 'guide' }
  | { type: 'ending' }
  | { type: 'map' }
  | { type: 'phone' }
  | { type: 'create'; step?: 'city' }
  | { type: 'secret'; id: string }
  /** 1.34 Tiệm vàng (systems/gold.ts). */
  | { type: 'gold'; mode: 'buy' | 'sell' }
  /** 1.35 Showroom Xe Phố Cổ (systems/vehicles.ts). */
  | { type: 'vehicles' }
  /** 1.39 Pickleball lobby (ui/PickleLobby.tsx). */
  | { type: 'pickleball' }
  /** 1.43 the first flight: boarding pass, departures board (ui/BoardingPass.tsx) and the test tools / milestones. */
  | { type: 'boardingPass' }
  | { type: 'flightBoard' }
  | { type: 'testTools' }
  /** 1.48 getting about: where to ride from this bus stop / U-Bahn platform (ui/TransitPanel.tsx). */
  | { type: 'bus'; stop: string }
  | { type: 'ubahn'; gleis: 1 | 2 }
  /** 1.49 MVV ticket machine: day / week / month passes. */
  | { type: 'tickets' }
  /** 1.50 domestic flights at the airport (ui/DomesticPanel.tsx). */
  | { type: 'domestic'; fast?: boolean }
  /** 1.53 the diamond shop (ui/GemShop.tsx). */
  | { type: 'gems'; tab?: string }
  /** 1.53 the German mailbox (ui/PostPanel.tsx, systems/dePost.ts). */
  | { type: 'post' }
  /** 1.53 own flat: ELCH Möbel shop + floor plan (ui/FlatDecorPanel.tsx). */
  | { type: 'flatDecor' }
  /** 1.51 Germany: choose the city to live in (ui/DeCityPanel.tsx), ICE / plane between the cities (ui/IcePanel.tsx). */
  | { type: 'deCity' }
  | { type: 'ice' }

/** Full-screen fade between scenes, with an optional caption ("✈ Bay sang Đức…"). */
export interface Transition {
  label: Localized | null
  long: boolean
  /** Big emoji above the caption (🔔 class bell, 📝 exam…). */
  icon?: string
  subtitle?: Localized | null
  /** Card colours: night sky (travel), school chalkboard, exam paper. */
  tone?: 'night' | 'chalk' | 'paper'
}

/** Waiting: the clock runs fast until `remaining` game minutes have passed. */
export interface FastForward {
  remaining: number
  total: number
  label: Localized | null
  onDone?: () => void
}

/** What happened yesterday, shown on the "new day" card after waking up. */
export interface DaySummary {
  /** The day that just started. */
  day: number
  money: number
  currency: 'VND' | 'EUR'
  germanXp: number
  steps: number
  passedOut: boolean
}

interface UIState {
  settingsOpen: boolean
  /** True once the 3D scene (physics + first frames) is up. */
  sceneReady: boolean
  /** True while the game moves the player (auto-walk, working, talking). */
  movementLocked: boolean
  /** Shop / bag sheet. */
  panel: Panel | null
  /** Full-screen "Zzz…" while sleeping. */
  sleeping: boolean
  transition: Transition | null
  fastForward: FastForward | null
  /** Summary waiting to be shown (set at midnight / on waking). */
  daySummary: DaySummary | null
  /** The new-day card is on screen. */
  newDayOpen: boolean
  /** Chapter narration card (systems/story.ts), or null. */
  chapterCard: number | null
  setSettingsOpen: (open: boolean) => void
  markSceneReady: () => void
  setMovementLocked: (locked: boolean) => void
  openPanel: (panel: Panel) => void
  closePanel: () => void
  setSleeping: (sleeping: boolean) => void
  setTransition: (transition: Transition | null) => void
  setFastForward: (fastForward: FastForward | null) => void
  setDaySummary: (summary: DaySummary | null) => void
  setNewDayOpen: (open: boolean) => void
  setChapterCard: (chapter: number | null) => void
}

export const useUI = create<UIState>()((set) => ({
  settingsOpen: false,
  sceneReady: false,
  movementLocked: false,
  panel: null,
  sleeping: false,
  transition: null,
  fastForward: null,
  daySummary: null,
  newDayOpen: false,
  chapterCard: null,
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  markSceneReady: () => set({ sceneReady: true }),
  setMovementLocked: (movementLocked) => set({ movementLocked }),
  openPanel: (panel) => set({ panel }),
  closePanel: () => set({ panel: null }),
  setSleeping: (sleeping) => set({ sleeping }),
  setTransition: (transition) => set({ transition }),
  setFastForward: (fastForward) => set({ fastForward }),
  setDaySummary: (daySummary) => set({ daySummary }),
  setNewDayOpen: (newDayOpen) => set({ newDayOpen }),
  setChapterCard: (chapterCard) => set({ chapterCard }),
}))
