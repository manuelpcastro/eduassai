import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon'
import { newRecordId } from '../../data/records'
import { deletePhoto, getPhoto } from '../../lib/photos'
import { CardsEditor } from '../../pictures/CardsEditor'
import { isMissingPhoto } from '../../pictures/types'
import { listPhotoIds, useWordLists, type WordCard, type WordList } from './lists'

const MAX_CARDS = 100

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

      <CardsEditor cards={cards} onChange={setCards} max={MAX_CARDS} />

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
            <Icon name="delete" />
            {t('editor.delete')}
          </button>
        )}
      </div>
      <p className="hint">{lists.inAccount ? t('editor.storageAccount') : t('editor.storageNote')}</p>
    </>
  )
}
