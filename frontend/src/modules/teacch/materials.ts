import type { Collection } from '../../data/records'
import { useRecords } from '../../data/useRecords'
import { savePhoto } from '../../lib/photos'
import type { Card } from '../../pictures/CardsEditor'
import { devicePhotoIds, storablePicture } from '../../pictures/types'

/**
 * Printable supports for TEACCH structured teaching (see docs/teacch.md):
 * - agenda: visual schedule, WHERE to go and WHEN (one card per activity).
 * - firstThen: a two-step "primero / después" board.
 * - workSystem: a matching work system (numbers, colours or shapes) that says
 *   what work, how much, when it's finished and what comes next.
 * - sequence: the steps of one task or routine, in order (visual instructions).
 * - labels: signs for the areas of the classroom (physical structure).
 */
export type MaterialType = 'agenda' | 'firstThen' | 'workSystem' | 'sequence' | 'labels'

export const MATERIAL_TYPES: MaterialType[] = ['agenda', 'firstThen', 'workSystem', 'sequence', 'labels']

export const SYMBOL_COLORS = ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown'] as const
export const SYMBOL_SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon', 'cross', 'heart'] as const
export type SymbolColor = (typeof SYMBOL_COLORS)[number]

export const COLOR_HEX: Record<SymbolColor, string> = {
  red: '#E53935',
  blue: '#1E88E5',
  green: '#43A047',
  yellow: '#FDD835',
  orange: '#FB8C00',
  purple: '#8E24AA',
  pink: '#EC407A',
  brown: '#6D4C41',
}

export interface MaterialOptions {
  /** Pictogram size on paper: s 35 mm, m 50 mm, l 70 mm. */
  size: 's' | 'm' | 'l'
  /** Where the word goes, if anywhere. */
  textPosition: 'below' | 'above' | 'none'
  uppercase: boolean
  /** agenda and sequence: top-to-bottom or left-to-right. */
  orientation: 'vertical' | 'horizontal'
  /** agenda and sequence: add a "TERMINADO" box for finished cards. */
  finished: boolean
  /** Print the cards separately to cut out and stick with velcro, and leave the board's places empty. */
  cutouts: boolean
  /** firstThen: "Primero / Después" or "Ahora / Después". */
  firstThenLabels: 'first' | 'now'
  /** workSystem: how many tasks and what the matching symbols are. */
  taskCount: number
  symbols: 'numbers' | 'colors' | 'shapes'
  /** labels: one or two signs per page, and the colour of their band. */
  perPage: 1 | 2
  color: SymbolColor
}

export const DEFAULT_OPTIONS: MaterialOptions = {
  size: 'm',
  textPosition: 'below',
  uppercase: true,
  orientation: 'vertical',
  finished: true,
  cutouts: false,
  firstThenLabels: 'first',
  taskCount: 4,
  symbols: 'numbers',
  perPage: 2,
  color: 'blue',
}

export type MaterialItem = Card

export interface Material {
  id: string
  title: string
  type: MaterialType
  options: MaterialOptions
  items: MaterialItem[]
  /** workSystem: what comes after the work. */
  next?: MaterialItem
}

/** How many cards each kind of material takes. */
export const ITEM_LIMITS: Record<MaterialType, { min: number; max: number }> = {
  agenda: { min: 1, max: 12 },
  firstThen: { min: 2, max: 2 },
  workSystem: { min: 0, max: 0 },
  sequence: { min: 1, max: 12 },
  labels: { min: 1, max: 20 },
}

export function defaultOptions(type: MaterialType): MaterialOptions {
  return {
    ...DEFAULT_OPTIONS,
    orientation: type === 'sequence' ? 'horizontal' : 'vertical',
    size: type === 'firstThen' ? 'l' : 'm',
  }
}

export const TEACCH_MATERIALS: Collection = {
  module: 'teacch',
  kind: 'material',
  // Photos stay on the device: never upload one inline.
  prepareForAccount: (m: Material): Material => ({
    ...m,
    items: m.items.map(keepPhotoOnDevice),
    next: m.next && keepPhotoOnDevice(m.next),
  }),
}

function keepPhotoOnDevice(item: MaterialItem): MaterialItem {
  return item.picture.kind === 'photo' && 'src' in item.picture
    ? { ...item, picture: { kind: 'photo', photoId: savePhoto(item.picture.src) } }
    : item
}

export function useMaterials() {
  return useRecords<Material>(TEACCH_MATERIALS)
}

export function materialPhotoIds(m: Pick<Material, 'items' | 'next'>): string[] {
  return devicePhotoIds([...m.items, ...(m.next ? [m.next] : [])].map((i) => i.picture))
}

/** What gets saved: no offline emoji on pictograms. */
export function storableMaterial(m: Material): Material {
  const clean = (i: MaterialItem): MaterialItem => ({ text: i.text.trim(), picture: storablePicture(i.picture) })
  return { ...m, items: m.items.map(clean), next: m.next && clean(m.next) }
}

/**
 * The "terminado" (finished) pictogram, ARASAAC 5358, drawn on finished boxes
 * and labels.
 */
export const FINISHED_PICTOGRAM = 5358

/**
 * Example content per material, with ARASAAC pictograms checked by hand.
 * Texts are under teacch.examples.<type>.<key> in the locale files.
 */
export const EXAMPLES: Record<MaterialType, { key: string; pictogram: number }[]> = {
  agenda: [
    { key: 'school', pictogram: 3082 },
    { key: 'assembly', pictogram: 27574 },
    { key: 'work', pictogram: 2599 },
    { key: 'break', pictogram: 6204 },
    { key: 'eat', pictogram: 2349 },
    { key: 'home', pictogram: 16807 },
  ],
  firstThen: [
    { key: 'work', pictogram: 2599 },
    { key: 'play', pictogram: 2439 },
  ],
  workSystem: [{ key: 'break', pictogram: 6204 }],
  sequence: [
    { key: 'tapOn', pictogram: 11737 },
    { key: 'wet', pictogram: 8975 },
    { key: 'soap', pictogram: 2443 },
    { key: 'tapOff', pictogram: 11739 },
    { key: 'dry', pictogram: 2566 },
  ],
  labels: [
    { key: 'assembly', pictogram: 27574 },
    { key: 'work', pictogram: 2599 },
    { key: 'play', pictogram: 2439 },
    { key: 'rest', pictogram: 3299 },
    { key: 'computer', pictogram: 2487 },
  ],
}
