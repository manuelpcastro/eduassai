/** How a card's picture is stored. Shared by every module. */
export type Picture =
  | { kind: 'emoji'; emoji: string }
  /**
   * A specific ARASAAC pictogram. Built-in content adds an emoji to show when
   * the pictogram can't load (offline); saved records never carry it.
   */
  | { kind: 'arasaac'; id: number; emoji?: string }
  /** A photo kept only on this device (src/lib/photos.ts); never uploaded. */
  | { kind: 'photo'; photoId: string }
  /** Older device-only format with the photo inline. Still shown; never uploaded. */
  | { kind: 'photo'; src: string }

/** Ids of the device photos among these pictures. */
export function devicePhotoIds(pictures: Picture[]): string[] {
  return pictures.flatMap((p) => (p.kind === 'photo' && 'photoId' in p ? [p.photoId] : []))
}

/** True when the picture is a device photo that isn't on this device. */
export function isMissingPhoto(picture: Picture | null, getPhoto: (id: string) => string | null): boolean {
  return picture?.kind === 'photo' && 'photoId' in picture && getPhoto(picture.photoId) === null
}

/** What gets saved: built-in extras (the offline emoji) are dropped. */
export function storablePicture(picture: Picture): Picture {
  return picture.kind === 'arasaac' ? { kind: 'arasaac', id: picture.id } : picture
}
