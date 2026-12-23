import { z } from 'zod'

/**
 * Every kind of record the API accepts, by module. Adding a module's data is a
 * matter of adding its schema here (and a matching Collection in the frontend);
 * no database change is needed. Unknown collections are rejected.
 */
export interface CollectionDef {
  schema: z.ZodType
  /** Upper bound per user, to keep a single account from growing without limit. */
  maxRecords: number
}

const picture = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('arasaac'), id: z.number().int().positive() }).strict(),
  z.object({ kind: z.literal('emoji'), emoji: z.string().min(1).max(16) }).strict(),
  // Photos stay on the user's device: only a reference to them is stored here,
  // and anything carrying image data is rejected.
  z.object({ kind: z.literal('photo'), photoId: z.uuid() }).strict(),
])

const card = z.object({ text: z.string().trim().min(1).max(60), picture }).strict()

const step = z.object({ text: z.string().trim().min(1).max(80), picture }).strict()

export const COLLECTIONS: Record<string, Record<string, CollectionDef>> = {
  beforeAfter: {
    situation: {
      schema: z.object({ title: z.string().trim().min(1).max(80), before: step, after: step }).strict(),
      maxRecords: 500,
    },
  },
  teacch: {
    // Printable TEACCH materials (see docs/teacch.md).
    material: {
      schema: z
        .object({
          title: z.string().trim().min(1).max(80),
          type: z.enum(['agenda', 'firstThen', 'workSystem', 'sequence', 'labels']),
          options: z
            .object({
              size: z.enum(['s', 'm', 'l']),
              textPosition: z.enum(['below', 'above', 'none']),
              uppercase: z.boolean(),
              orientation: z.enum(['vertical', 'horizontal']),
              finished: z.boolean(),
              cutouts: z.boolean(),
              firstThenLabels: z.enum(['first', 'now']),
              taskCount: z.number().int().min(1).max(8),
              symbols: z.enum(['numbers', 'colors', 'shapes']),
              perPage: z.union([z.literal(1), z.literal(2)]),
              color: z.enum(['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown']),
            })
            .strict(),
          items: z.array(card).max(20),
          next: card.optional(),
        })
        .strict(),
      maxRecords: 500,
    },
  },
  words: {
    list: {
      schema: z
        .object({
          title: z.string().trim().min(1).max(80),
          cards: z
            .array(card)
            .min(1)
            .max(100),
        })
        .strict(),
      maxRecords: 500,
    },
  },
}

export function findCollection(module: string, kind: string): CollectionDef | undefined {
  return Object.hasOwn(COLLECTIONS, module) && Object.hasOwn(COLLECTIONS[module], kind)
    ? COLLECTIONS[module][kind]
    : undefined
}
