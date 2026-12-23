/**
 * Client for the ARASAAC pictogram API (https://arasaac.org).
 * Pictograms are by Sergio Palao, owned by the Gobierno de Aragón and licensed
 * CC BY-NC-SA 4.0; the attribution is shown in the page footer.
 */
const API = 'https://api.arasaac.org/v1'
const STATIC = 'https://static.arasaac.org/pictograms'

export interface PictogramResult {
  id: number
  keyword: string
}

interface ApiPictogram {
  _id: number
  keywords?: { keyword: string }[]
}

export function pictogramUrl(id: number, size: 300 | 500 = 300): string {
  return `${STATIC}/${id}/${id}_${size}.png`
}

async function fetchPictograms(path: string, signal?: AbortSignal): Promise<PictogramResult[]> {
  const res = await fetch(`${API}${path}`, { signal })
  // The API answers 404 when nothing matches.
  if (res.status === 404) return []
  if (!res.ok) throw new Error(`ARASAAC request failed: ${res.status}`)
  const data = (await res.json()) as ApiPictogram[]
  return data.map((p) => ({ id: p._id, keyword: p.keywords?.[0]?.keyword ?? '' }))
}

export function searchPictograms(text: string, locale: string, signal?: AbortSignal) {
  return fetchPictograms(`/pictograms/${locale}/search/${encodeURIComponent(text.trim())}`, signal)
}
