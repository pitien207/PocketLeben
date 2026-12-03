import { useCallback } from 'react'
import { useSettings, type Language } from '../store/settingsStore'

/**
 * Game content (dialogue, item names, NPC names) lives in data/ with its translations
 * inline. UI strings stay in the JSON dictionaries. German falls back to English.
 */
export interface Localized {
  vi: string
  en: string
  de?: string
}

/** 1.50 story texts follow the city you are in (systems/city.ts): Hà Nội place names are rewritten elsewhere. */
let textFilter: (s: string) => string = (s) => s
export const setTextFilter = (fn: (s: string) => string) => {
  textFilter = fn
}
export const filterText = (s: string) => textFilter(s)

export function localize(text: Localized, language: Language): string {
  return textFilter(text[language] ?? text.en ?? text.vi)
}

export function useLocalize() {
  const language = useSettings((s) => s.language)
  return useCallback((text: Localized) => localize(text, language), [language])
}

/** Current language outside React (for toasts built in game logic). */
export function currentLanguage(): Language {
  return useSettings.getState().language
}
