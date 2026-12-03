import type { CityId } from '../data/cities'
import type { DeCityId } from '../data/deCities'

/** 1.50 Postcards of the cities: screenshots of the game itself (src/assets/cities/<id>.webp). */
const files = import.meta.glob<string>('../assets/cities/*.webp', { eager: true, query: '?url', import: 'default' })
export const CITY_PICTURES = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.split('/').pop()!.replace('.webp', ''), v])) as Partial<Record<CityId | DeCityId, string>>
