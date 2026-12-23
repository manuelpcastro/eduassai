import type { TFunction } from 'i18next'
import type { PlayableScenario } from './types'

/**
 * Built-in before/after scenarios. Texts live in the locale files under
 * `scenarios.<id>.{title,before,after}`. Pictures are ARASAAC pictograms,
 * chosen and checked by hand (a keyword search can return unrelated ones);
 * the emoji shows when they can't load.
 */
interface StepDef {
  pictogram: number
  emoji: string
}

export interface Scenario {
  id: string
  before: StepDef
  after: StepDef
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'wakeBreakfast',
    before: { pictogram: 8988, emoji: '⏰' },
    after: { pictogram: 4625, emoji: '🥣' },
  },
  {
    id: 'eatBrush',
    before: { pictogram: 2349, emoji: '🍎' },
    after: { pictogram: 2326, emoji: '🪥' },
  },
  {
    id: 'seedFlower',
    before: { pictogram: 2828, emoji: '🌱' },
    after: { pictogram: 3102, emoji: '🌻' },
  },
]

export function toPlayable(s: Scenario, t: TFunction): PlayableScenario {
  return {
    id: s.id,
    title: t(`scenarios.${s.id}.title`),
    before: { text: t(`scenarios.${s.id}.before`), picture: { kind: 'arasaac', id: s.before.pictogram, emoji: s.before.emoji } },
    after: { text: t(`scenarios.${s.id}.after`), picture: { kind: 'arasaac', id: s.after.pictogram, emoji: s.after.emoji } },
  }
}
