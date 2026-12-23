import type { TFunction } from 'i18next'
import type { Collection } from '../../data/records'
import { useRecords } from '../../data/useRecords'
import { savePhoto } from '../../lib/photos'
import { devicePhotoIds, type Picture } from '../../pictures/types'

export interface WordCard {
  text: string
  picture: Picture
}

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
 * pictures are ARASAAC pictograms found by these Spanish keywords, with the
 * emoji as the offline fallback.
 */
const EXAMPLES: { id: string; cards: { id: string; keywords: string[]; emoji: string }[] }[] = [
  {
    id: 'home',
    cards: [
      { id: 'house', keywords: ['casa'], emoji: '🏠' },
      { id: 'bed', keywords: ['cama'], emoji: '🛏️' },
      { id: 'chair', keywords: ['silla'], emoji: '🪑' },
      { id: 'door', keywords: ['puerta'], emoji: '🚪' },
    ],
  },
  {
    id: 'animals',
    cards: [
      { id: 'dog', keywords: ['perro'], emoji: '🐶' },
      { id: 'cat', keywords: ['gato'], emoji: '🐱' },
      { id: 'bird', keywords: ['pájaro'], emoji: '🐦' },
      { id: 'fish', keywords: ['pez'], emoji: '🐟' },
    ],
  },
  {
    id: 'food',
    cards: [
      { id: 'apple', keywords: ['manzana'], emoji: '🍎' },
      { id: 'bread', keywords: ['pan'], emoji: '🍞' },
      { id: 'milk', keywords: ['leche'], emoji: '🥛' },
      { id: 'water', keywords: ['agua'], emoji: '💧' },
    ],
  },
]

export function exampleLists(t: TFunction): WordList[] {
  return EXAMPLES.map((list) => ({
    id: list.id,
    title: t(`words.examples.${list.id}.title`),
    cards: list.cards.map((c) => ({
      text: t(`words.examples.${list.id}.cards.${c.id}`),
      picture: { kind: 'arasaacSearch', keywords: c.keywords, emoji: c.emoji },
    })),
  }))
}
