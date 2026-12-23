import { useState } from 'react'

/** What the child sees on each card. The teacher hides one so the child says it. */
export interface ViewSettings {
  picture: boolean
  text: boolean
}

const STORAGE_KEY = 'eduassai.words.view'
const DEFAULT: ViewSettings = { picture: true, text: true }

function read(): ViewSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as ViewSettings | null
    if (saved && (saved.picture || saved.text)) return { picture: !!saved.picture, text: !!saved.text }
  } catch {
    // Fall back to showing both.
  }
  return DEFAULT
}

/** Remembered on the device, so the teacher's choice survives between lists. */
export function useViewSettings(): [ViewSettings, (next: ViewSettings) => void] {
  const [settings, setSettings] = useState(read)
  function update(next: ViewSettings) {
    // Never hide both: there would be nothing to look at.
    if (!next.picture && !next.text) return
    setSettings(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore: it just won't be remembered.
    }
  }
  return [settings, update]
}
