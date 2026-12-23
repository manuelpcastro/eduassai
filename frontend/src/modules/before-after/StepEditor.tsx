import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { getPhoto } from '../../lib/photos'
import { PicturePicker } from '../../pictures/PicturePicker'
import { PictureView } from '../../pictures/PictureView'
import { isMissingPhoto, type Picture } from '../../pictures/types'

export interface StepDraft {
  text: string
  picture: Picture | null
}

interface Props {
  step: 'before' | 'after'
  value: StepDraft
  onChange: (value: StepDraft) => void
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Lets an adult choose the picture and text for the Ahora or Después card. */
export function StepEditor({ step, value, onChange }: Props) {
  const { t } = useTranslation()
  const ids = useId()
  const label = t(`beforeAfter.${step}`)

  return (
    <section className={`step-editor slot-${step}`} aria-labelledby={`${ids}-title`}>
      <h2 id={`${ids}-title`} className="slot-label">
        {label}
      </h2>

      <div className="step-preview">
        {value.picture ? (
          <PictureView picture={value.picture} className="card-picture" />
        ) : (
          <span className="step-preview-empty">{t('editor.noPicture')}</span>
        )}
      </div>
      {isMissingPhoto(value.picture, getPhoto) && <p className="form-message">{t('editor.photoMissing')}</p>}

      <label className="field">
        <span className="field-label">{t('editor.cardText')}</span>
        <input
          type="text"
          value={value.text}
          maxLength={60}
          placeholder={t(`editor.textPlaceholder.${step}`)}
          onChange={(e) => onChange({ ...value, text: e.target.value })}
        />
      </label>

      <PicturePicker
        selected={value.picture}
        fallbackQuery={value.text}
        resultsLabel={t('editor.resultsLabel', { step: label })}
        onPick={(picture, keyword) =>
          onChange({ text: value.text || (keyword ? capitalize(keyword) : ''), picture })
        }
      />
    </section>
  )
}
