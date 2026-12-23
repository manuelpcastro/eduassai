import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { pictogramUrl, searchPictograms, type PictogramResult } from '../lib/arasaac'
import { resizeImage } from '../lib/images'
import { savePhoto } from '../lib/photos'
import type { Picture } from './types'

type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; results: PictogramResult[] }
  | { status: 'error' }

const MAX_RESULTS = 24

interface Props {
  selected: Picture | null
  /** keyword is the pictogram's name, handy as a default text. */
  onPick: (picture: Picture, keyword?: string) => void
  /** Accessible name for the results list. */
  resultsLabel: string
  /** Searched when the box is empty, e.g. the card's text. */
  fallbackQuery?: string
}

/** Search ARASAAC or pick a device photo (which never leaves the device). */
export function PicturePicker({ selected, onPick, resultsLabel, fallbackQuery = '' }: Props) {
  const { t, i18n } = useTranslation()
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<SearchState>({ status: 'idle' })
  const [photoError, setPhotoError] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  async function runSearch(e: FormEvent) {
    e.preventDefault()
    const text = query.trim() || fallbackQuery.trim()
    if (!text) return
    setQuery(text)
    setSearch({ status: 'loading' })
    try {
      const results = await searchPictograms(text, i18n.language)
      setSearch({ status: 'done', results: results.slice(0, MAX_RESULTS) })
    } catch {
      setSearch({ status: 'error' })
    }
  }

  async function choosePhoto(file: File | undefined) {
    if (!file) return
    setPhotoError(false)
    try {
      onPick({ kind: 'photo', photoId: savePhoto(await resizeImage(file)) })
    } catch {
      setPhotoError(true)
    }
  }

  return (
    <>
      <form className="search-form" onSubmit={runSearch} role="search">
        <label className="field">
          <span className="field-label">{t('editor.searchLabel')}</span>
          <span className="search-row">
            <input
              type="search"
              value={query}
              placeholder={t('editor.searchPlaceholder')}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="secondary-button">
              <span aria-hidden="true">🔍 </span>
              {t('editor.search')}
            </button>
          </span>
        </label>
      </form>

      <div aria-live="polite">
        {search.status === 'loading' && <p className="search-status">{t('editor.searching')}</p>}
        {search.status === 'error' && <p className="search-status">{t('editor.searchError')}</p>}
        {search.status === 'done' && search.results.length === 0 && (
          <p className="search-status">{t('editor.noResults')}</p>
        )}
        {search.status === 'done' && search.results.length > 0 && (
          <ul className="picto-results" aria-label={resultsLabel}>
            {search.results.map((r) => {
              const isSelected = selected?.kind === 'arasaac' && selected.id === r.id
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    className={`picto-option ${isSelected ? 'is-selected' : ''}`}
                    aria-pressed={isSelected}
                    aria-label={r.keyword || String(r.id)}
                    onClick={() => onPick({ kind: 'arasaac', id: r.id }, r.keyword)}
                  >
                    <img src={pictogramUrl(r.id)} alt="" loading="lazy" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="photo-row">
        <span className="field-label">{t('editor.orPhoto')}</span>
        <button type="button" className="secondary-button" onClick={() => fileInput.current?.click()}>
          <span aria-hidden="true">📷 </span>
          {t('editor.usePhoto')}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            void choosePhoto(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <p className="search-status">{t('editor.photoPrivacy')}</p>
        {photoError && <p className="form-message">{t('editor.photoError')}</p>}
      </div>
    </>
  )
}
