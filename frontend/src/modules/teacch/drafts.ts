import type { Material } from './materials'

/**
 * Unsaved work, kept on this device after every change so that leaving the page
 * by accident never loses it. Cleared when the material is saved.
 */
export type Draft = Pick<Material, 'title' | 'options' | 'items' | 'next'>

const PREFIX = 'eduassai.teacch.draft.'

export function readDraft(key: string): Draft | null {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null') as Draft | null
  } catch {
    return null
  }
}

export function writeDraft(key: string, draft: Draft | null) {
  try {
    if (draft) localStorage.setItem(PREFIX + key, JSON.stringify(draft))
    else localStorage.removeItem(PREFIX + key)
  } catch {
    // Storage full or unavailable: the work is still on screen.
  }
}
