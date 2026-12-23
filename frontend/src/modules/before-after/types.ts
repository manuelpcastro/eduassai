import { devicePhotoIds, type Picture } from '../../pictures/types'

export type { Picture }

export interface PlayableStep {
  text: string
  picture: Picture
}

/** Everything the game needs, already translated. */
export interface PlayableScenario {
  id: string
  title: string
  before: PlayableStep
  after: PlayableStep
}

/** Ids of the device photos a scenario uses. */
export function photoIds(s: Pick<PlayableScenario, 'before' | 'after'>): string[] {
  return devicePhotoIds([s.before.picture, s.after.picture])
}
