import type { TFunction } from 'i18next'
import type { Collection } from '../../data/records'
import { useRecords } from '../../data/useRecords'
import { savePhoto } from '../../lib/photos'
import type { Card } from '../../pictures/CardsEditor'
import { devicePhotoIds } from '../../pictures/types'

export type WordCard = Card

/** A list of cards made by a teacher or parent. */
export interface WordList {
  id: string
  title: string
  cards: WordCard[]
}

export const WORD_LISTS: Collection = {
  module: 'words',
  kind: 'list',
  // Photos stay on the device: never upload one inline.
  prepareForAccount: (list: WordList): WordList => ({
    ...list,
    cards: list.cards.map((c) =>
      c.picture.kind === 'photo' && 'src' in c.picture
        ? { ...c, picture: { kind: 'photo', photoId: savePhoto(c.picture.src) } }
        : c,
    ),
  }),
}

export function useWordLists() {
  return useRecords<WordList>(WORD_LISTS)
}

export function listPhotoIds(list: Pick<WordList, 'cards'>): string[] {
  return devicePhotoIds(list.cards.map((c) => c.picture))
}

/**
 * Example lists. Texts live in the locale files under
 * `words.examples.<list>.title` and `words.examples.<list>.cards.<card>`;
 * pictures are ARASAAC pictograms checked by hand, with the emoji as the
 * offline fallback.
 */
const EXAMPLES: { id: string; cards: { id: string; pictogram: number; emoji: string }[] }[] = [
  {
    id: 'home',
    cards: [
      { id: 'house', pictogram: 2317, emoji: '🏠' },
      { id: 'bed', pictogram: 2304, emoji: '🛏️' },
      { id: 'chair', pictogram: 3155, emoji: '🪑' },
      { id: 'door', pictogram: 3244, emoji: '🚪' },
    ],
  },
  {
    id: 'animals',
    cards: [
      { id: 'dog', pictogram: 2517, emoji: '🐶' },
      { id: 'cat', pictogram: 2406, emoji: '🐱' },
      { id: 'bird', pictogram: 2490, emoji: '🐦' },
      { id: 'fish', pictogram: 2520, emoji: '🐟' },
    ],
  },
  {
    id: 'food',
    cards: [
      { id: 'apple', pictogram: 2462, emoji: '🍎' },
      { id: 'bread', pictogram: 2494, emoji: '🍞' },
      { id: 'milk', pictogram: 2445, emoji: '🥛' },
      { id: 'water', pictogram: 2248, emoji: '💧' },
    ],
  },
]

export function exampleLists(t: TFunction): WordList[] {
  return EXAMPLES.map((list) => ({
    id: list.id,
    title: t(`words.examples.${list.id}.title`),
    cards: list.cards.map((c) => ({
      text: t(`words.examples.${list.id}.cards.${c.id}`),
      picture: { kind: 'arasaac', id: c.pictogram, emoji: c.emoji },
    })),
  }))
}
