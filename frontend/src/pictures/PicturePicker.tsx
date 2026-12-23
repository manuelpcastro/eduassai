import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../components/Icon'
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
const FIRST_RESULTS = 8

interface Props {
  selected: Picture | null
  /** keyword is the pictogram's name, handy as a default text. */
  onPick: (picture: Picture, keyword?: string) => void
  /** Accessible name for the results list. */
  resultsLabel: string
  /** Searched when the box is empty, e.g. the card's text. */
  fallbackQuery?: string
  /** Shown before the first search, so there is something to choose from. */
  suggestions?: PictogramResult[]
  /** Write each pictogram's name under it, and show a few at a time instead of a scrolling box. */
  captions?: boolean
  disabled?: boolean
}

/** Search ARASAAC or pick a device photo (which never leaves the device). */
export function PicturePicker({
  selected,
  onPick,
  resultsLabel,
  fallbackQuery = '',
  suggestions,
  captions = false,
  disabled = false,
}: Props) {
  const { t, i18n } = useTranslation()
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<SearchState>({ status: 'idle' })
  const [showAll, setShowAll] = useState(false)
  const [photoError, setPhotoError] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  async function runSearch(e: FormEvent) {
    e.preventDefault()
    const text = query.trim() || fallbackQuery.trim()
    if (!text) return
    setQuery(text)
    setShowAll(false)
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

  function grid(results: PictogramResult[], label: string) {
    return (
      <ul className={`picto-results ${captions ? 'with-captions' : ''}`} aria-label={label}>
        {results.map((r) => {
          const isSelected = selected?.kind === 'arasaac' && selected.id === r.id
          return (
            <li key={r.id}>
              <button
                type="button"
                className={`picto-option ${isSelected ? 'is-selected' : ''}`}
                aria-pressed={captions ? undefined : isSelected}
                aria-label={r.keyword || String(r.id)}
                disabled={disabled}
                onClick={() => onPick({ kind: 'arasaac', id: r.id }, r.keyword)}
              >
                <img src={pictogramUrl(r.id)} alt="" loading="lazy" />
                {captions && <span className="picto-caption">{r.keyword}</span>}
              </button>
            </li>
          )
        })}
      </ul>
    )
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
              <Icon name="search" />
              {t('editor.search')}
            </button>
          </span>
        </label>
      </form>

      {search.status === 'idle' && suggestions && suggestions.length > 0 && (
        <div>
          <p className="field-label picto-heading">{t('editor.suggestions')}</p>
          {grid(suggestions, t('editor.suggestions'))}
        </div>
      )}
      <div aria-live="polite">
        {search.status === 'loading' && <p className="search-status">{t('editor.searching')}</p>}
        {search.status === 'error' && <p className="search-status">{t('editor.searchError')}</p>}
        {search.status === 'done' && search.results.length === 0 && (
          <p className="search-status">{t('editor.noResults')}</p>
        )}
        {search.status === 'done' && search.results.length > 0 && (
          <>
            {grid(captions && !showAll ? search.results.slice(0, FIRST_RESULTS) : search.results, resultsLabel)}
            {captions && !showAll && search.results.length > FIRST_RESULTS && (
              <button type="button" className="text-button" onClick={() => setShowAll(true)}>
                {t('editor.showMore', { count: search.results.length - FIRST_RESULTS })}
              </button>
            )}
          </>
        )}
      </div>

      <div className="photo-row">
        <span className="field-label">{t('editor.orPhoto')}</span>
        <button
          type="button"
          className="secondary-button"
          disabled={disabled}
          onClick={() => fileInput.current?.click()}
        >
          <Icon name="image" />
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
