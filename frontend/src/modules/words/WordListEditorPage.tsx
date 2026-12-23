import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { newRecordId } from '../../data/records'
import { deletePhoto, getPhoto } from '../../lib/photos'
import { PicturePicker } from '../../pictures/PicturePicker'
import { PictureView } from '../../pictures/PictureView'
import { isMissingPhoto, type Picture } from '../../pictures/types'
import { listPhotoIds, useWordLists, type WordCard, type WordList } from './lists'

const MAX_CARDS = 100

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Create (no id in the URL) or edit a list of cards. */
export function WordListEditorPage() {
  const { t } = useTranslation()
  const { listId } = useParams()
  const lists = useWordLists()
  if (listId && lists.status === 'loading') return <p className="loading">{t('app.loading')}</p>
  const existing = lists.items.find((l) => l.id === listId)
  if (listId && !existing) return <Navigate to="/pictogramas" replace />
  return <Editor key={listId ?? 'new'} existing={existing} />
}

function Editor({ existing }: { existing: WordList | undefined }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const lists = useWordLists()
  const [title, setTitle] = useState(existing?.title ?? '')
  const [cards, setCards] = useState<WordCard[]>(existing?.cards ?? [])
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState(false)

  const usable = cards.filter((c) => c.text.trim() !== '' && !isMissingPhoto(c.picture, getPhoto))
  const canSave = cards.length > 0 && usable.length === cards.length

  function updateCard(index: number, card: WordCard) {
    setCards(cards.map((c, i) => (i === index ? card : c)))
  }

  function move(index: number, by: -1 | 1) {
    const next = [...cards]
    ;[next[index], next[index + by]] = [next[index + by], next[index]]
    setCards(next)
  }

  async function save() {
    const list: WordList = {
      id: existing?.id ?? newRecordId(),
      title: title.trim() || t('words.defaultTitle'),
      cards: cards.map((c) => ({ ...c, text: c.text.trim() })),
    }
    setBusy(true)
    setSaveError(false)
    try {
      await lists.save(list)
      // Drop photos this list no longer uses.
      const kept = listPhotoIds(list)
      if (existing) listPhotoIds(existing).filter((p) => !kept.includes(p)).forEach(deletePhoto)
    } catch {
      setSaveError(true)
      setBusy(false)
      return
    }
    navigate(`/pictogramas/mis/${list.id}`)
  }

  async function remove() {
    if (!existing || !window.confirm(t('words.confirmDelete'))) return
    setBusy(true)
    try {
      await lists.remove(existing.id)
      listPhotoIds(existing).forEach(deletePhoto)
      navigate('/pictogramas')
    } catch {
      setSaveError(true)
      setBusy(false)
    }
  }

  return (
    <>
      <h1>{existing ? t('words.editTitle') : t('words.createTitle')}</h1>
      <p className="subtitle">{t('words.editorIntro')}</p>

      <label className="field field-title">
        <span className="field-label">{t('words.listName')}</span>
        <input
          type="text"
          value={title}
          maxLength={40}
          placeholder={t('words.listPlaceholder')}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>

      <h2>{t('words.cardsInList', { count: cards.length })}</h2>
      {cards.length === 0 ? (
        <p className="search-status">{t('words.noCardsYet')}</p>
      ) : (
        <ol className="card-list">
          {cards.map((card, i) => (
            <li key={i} className="card-list-item">
              <PictureView picture={card.picture} className="card-list-picture" />
              <label className="field card-list-text">
                <span className="visually-hidden">{t('words.cardText', { number: i + 1 })}</span>
                <input
                  type="text"
                  value={card.text}
                  maxLength={60}
                  onChange={(e) => updateCard(i, { ...card, text: e.target.value })}
                />
                {isMissingPhoto(card.picture, getPhoto) && (
                  <span className="form-message">{t('editor.photoMissing')}</span>
                )}
              </label>
              <span className="card-list-buttons">
                <button
                  type="button"
                  className="icon-button"
                  disabled={i === 0}
                  aria-label={t('words.moveUp', { text: card.text })}
                  onClick={() => move(i, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="icon-button"
                  disabled={i === cards.length - 1}
                  aria-label={t('words.moveDown', { text: card.text })}
                  onClick={() => move(i, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={t('words.removeCard', { text: card.text })}
                  onClick={() => setCards(cards.filter((_, j) => j !== i))}
                >
                  🗑️
                </button>
              </span>
            </li>
          ))}
        </ol>
      )}

      {cards.length < MAX_CARDS && <NewCard onAdd={(card) => setCards([...cards, card])} />}

      <div className="editor-actions">
        {cards.length === 0 && <p className="search-status">{t('words.missing')}</p>}
        {saveError && (
          <p className="form-message">{lists.inAccount ? t('editor.saveErrorAccount') : t('editor.saveError')}</p>
        )}
        <button type="button" className="action-button" disabled={!canSave || busy} onClick={save}>
          {t('words.save')}
        </button>
        <Link to="/pictogramas" className="secondary-button">
          {t('editor.cancel')}
        </Link>
        {existing && (
          <button type="button" className="secondary-button danger" disabled={busy} onClick={remove}>
            <span aria-hidden="true">🗑️ </span>
            {t('editor.delete')}
          </button>
        )}
      </div>
      <p className="hint">{lists.inAccount ? t('editor.storageAccount') : t('editor.storageNote')}</p>
    </>
  )
}

/** The panel for adding one card: choose a picture, write its word, add it. */
function NewCard({ onAdd }: { onAdd: (card: WordCard) => void }) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [picture, setPicture] = useState<Picture | null>(null)
  // Remount the picker after each card so its search starts empty.
  const [round, setRound] = useState(0)

  function add() {
    if (!picture || !text.trim()) return
    onAdd({ text: text.trim(), picture })
    setText('')
    setPicture(null)
    setRound(round + 1)
  }

  return (
    <section className="new-card" aria-labelledby="new-card-title">
      <h2 id="new-card-title">{t('words.addCard')}</h2>
      <div className="new-card-body">
        <div className="step-preview">
          {picture ? (
            <PictureView picture={picture} className="card-picture" />
          ) : (
            <span className="step-preview-empty">{t('editor.noPicture')}</span>
          )}
        </div>
        <div className="new-card-fields">
          <label className="field">
            <span className="field-label">{t('words.word')}</span>
            <input
              type="text"
              value={text}
              maxLength={60}
              placeholder={t('words.wordPlaceholder')}
              onChange={(e) => setText(e.target.value)}
            />
          </label>
          <PicturePicker
            key={round}
            selected={picture}
            fallbackQuery={text}
            resultsLabel={t('words.pictogramResults')}
            onPick={(p, keyword) => {
              setPicture(p)
              if (!text && keyword) setText(capitalize(keyword))
            }}
          />
        </div>
      </div>
      <button type="button" className="action-button" disabled={!picture || !text.trim()} onClick={add}>
        <span aria-hidden="true">➕ </span>
        {t('words.addToList')}
      </button>
    </section>
  )
}
