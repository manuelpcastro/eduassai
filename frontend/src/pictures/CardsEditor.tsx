import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getPhoto } from '../lib/photos'
import { PicturePicker } from './PicturePicker'
import { PictureView } from './PictureView'
import { isMissingPhoto, type Picture } from './types'

export interface Card {
  text: string
  picture: Picture
}

interface Props {
  cards: Card[]
  onChange: (cards: Card[]) => void
  max: number
  /** Heading for the list, e.g. "3 tarjetas en la lista". */
  heading?: string
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** An ordered list of cards (picture + word) with a panel to add more. Shared by modules. */
export function CardsEditor({ cards, onChange, max, heading }: Props) {
  const { t } = useTranslation()

  function update(index: number, card: Card) {
    onChange(cards.map((c, i) => (i === index ? card : c)))
  }

  function move(index: number, by: -1 | 1) {
    const next = [...cards]
    ;[next[index], next[index + by]] = [next[index + by], next[index]]
    onChange(next)
  }

  return (
    <>
      <h2>{heading ?? t('words.cardsInList', { count: cards.length })}</h2>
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
                  onChange={(e) => update(i, { ...card, text: e.target.value })}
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
                  onClick={() => onChange(cards.filter((_, j) => j !== i))}
                >
                  🗑️
                </button>
              </span>
            </li>
          ))}
        </ol>
      )}
      {cards.length < max && <NewCard onAdd={(card) => onChange([...cards, card])} />}
    </>
  )
}

/** The panel for adding one card: choose a picture, write its word, add it. */
export function NewCard({
  onAdd,
  title,
  buttonLabel,
}: {
  onAdd: (card: Card) => void
  title?: string
  buttonLabel?: string
}) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [picture, setPicture] = useState<Picture | null>(null)
  // Remount the picker after each card so its search starts empty.
  const [round, setRound] = useState(0)
  const titleId = `new-card-${title ?? 'default'}`.replace(/\W+/g, '-')

  function add() {
    if (!picture || !text.trim()) return
    onAdd({ text: text.trim(), picture })
    setText('')
    setPicture(null)
    setRound(round + 1)
  }

  return (
    <section className="new-card" aria-labelledby={titleId}>
      <h2 id={titleId}>{title ?? t('words.addCard')}</h2>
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
        {buttonLabel ?? t('words.addToList')}
      </button>
    </section>
  )
}
