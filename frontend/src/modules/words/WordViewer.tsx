import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { canSpeak, speak } from '../../lib/speech'
import { PictureView } from '../../pictures/PictureView'
import type { WordList } from './lists'
import { useViewSettings } from './viewSettings'

interface Props {
  list: WordList
  onFinish: () => void
}

/**
 * Shows a list one card at a time. The teacher chooses whether the picture
 * and the word are visible, so the child has to say what is hidden, and can
 * reveal it afterwards.
 */
export function WordViewer({ list, onFinish }: Props) {
  const { t, i18n } = useTranslation()
  const [settings, setSettings] = useViewSettings()
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)

  const card = list.cards[index]
  const showPicture = settings.picture || revealed
  const showText = settings.text || revealed
  const somethingHidden = !settings.picture || !settings.text
  const isLast = index === list.cards.length - 1

  function go(to: number) {
    setIndex(to)
    setRevealed(false)
  }

  return (
    <div className="word-viewer">
      <div className="view-toggles" role="group" aria-label={t('words.showLabel')}>
        <button
          type="button"
          className={`toggle-button ${settings.picture ? 'is-on' : ''}`}
          aria-pressed={settings.picture}
          disabled={settings.picture && !settings.text}
          onClick={() => setSettings({ ...settings, picture: !settings.picture })}
        >
          <span aria-hidden="true">🖼️ </span>
          {t('words.showPicture')}
        </button>
        <button
          type="button"
          className={`toggle-button ${settings.text ? 'is-on' : ''}`}
          aria-pressed={settings.text}
          disabled={settings.text && !settings.picture}
          onClick={() => setSettings({ ...settings, text: !settings.text })}
        >
          <span aria-hidden="true">🔤 </span>
          {t('words.showText')}
        </button>
      </div>

      <div className="word-card">
        <div className="word-picture">
          {showPicture ? (
            <PictureView picture={card.picture} className="word-picture-img" />
          ) : (
            <span className="word-hidden" aria-label={t('words.hiddenPicture')}>
              ?
            </span>
          )}
        </div>
        <div className="word-text">
          {showText ? (
            <span>{card.text}</span>
          ) : (
            <span className="word-hidden" aria-label={t('words.hiddenText')}>
              ?
            </span>
          )}
        </div>
      </div>

      <div className="word-actions" aria-live="polite">
        {somethingHidden && !revealed && (
          <button type="button" className="action-button" onClick={() => setRevealed(true)}>
            <span aria-hidden="true">👁️ </span>
            {t('words.reveal')}
          </button>
        )}
        {/* Hearing the word would give away the answer while it's hidden. */}
        {showText && canSpeak() && (
          <button type="button" className="secondary-button" onClick={() => speak(card.text, i18n.language)}>
            <span aria-hidden="true">🔊 </span>
            {t('beforeAfter.listen')}
          </button>
        )}
      </div>

      <div className="word-nav">
        <button type="button" className="secondary-button" disabled={index === 0} onClick={() => go(index - 1)}>
          <span aria-hidden="true">◀ </span>
          {t('words.previous')}
        </button>
        <span className="progress">{t('beforeAfter.progress', { current: index + 1, total: list.cards.length })}</span>
        {isLast ? (
          <button type="button" className="action-button" onClick={onFinish}>
            {t('beforeAfter.backToList')}
          </button>
        ) : (
          <button type="button" className="action-button" onClick={() => go(index + 1)}>
            {t('beforeAfter.next')} <span aria-hidden="true">▶</span>
          </button>
        )}
      </div>
    </div>
  )
}
