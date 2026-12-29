import type { T } from '@/i18n'

import list from './model/places.json'

/*
 * Pushpodhara: the places on the city model, from the company's Sector maps (sizes as written there).
 * After a change of a place with a picture run: node scripts/city-model/pictures.cjs <id>
 */
export type Place = (typeof list)[number]
export const PLACES: Place[] = list
export const placesOf = (sector: number) => PLACES.filter((p) => p.sector === sector)
export const placeName = (p: Place, t: T) => t(p.en, p.bn)
export const placeNote = (p: Place, t: T) => t(p.noteEn, p.noteBn)

/** The page of a sector: /pushpo-eco-city-sector-1 … 3 */
export const sectorUrl = (n: number) => `/pushpo-eco-city-sector-${n}`

/** One part of the page asks another one: show a place on the model / choose this plot */
export const SEE = 'ct-see'
export const PICK = 'ct-pick'
export type Pick = { sector: number; size?: number }
export const send = (name: string, detail: unknown) =>
  window.dispatchEvent(new CustomEvent(name, { detail }))
export const listen = <V>(name: string, then: (v: V) => void) => {
  const on = (e: Event) => then((e as CustomEvent<V>).detail)
  window.addEventListener(name, on)
  return () => window.removeEventListener(name, on)
}
