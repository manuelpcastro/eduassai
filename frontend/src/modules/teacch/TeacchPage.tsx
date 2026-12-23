import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../auth/AuthContext'
import { PictureView } from '../../pictures/PictureView'
import { MATERIAL_TYPES, useMaterials, type MaterialType } from './materials'

const TYPE_EMOJI: Record<MaterialType, string> = {
  agenda: '🗓️',
  firstThen: '➡️',
  workSystem: '🧺',
  sequence: '🔢',
  labels: '🏷️',
}

export function TeacchPage() {
  const { t } = useTranslation()
  const auth = useAuth()
  const materials = useMaterials()
  const [moving, setMoving] = useState<'idle' | 'busy' | 'error'>('idle')

  async function moveToAccount() {
    setMoving('busy')
    try {
      await materials.moveDeviceRecordsToAccount()
      setMoving('idle')
    } catch {
      setMoving('error')
    }
  }

  return (
    <>
      <h1>{t('modules.teacch.title')}</h1>
      <p className="subtitle">{t('teacch.subtitle')}</p>
      <div className="notice">
        <p>
          <strong>{t('teacch.aboutTitle')}</strong> {t('teacch.about')}
        </p>
      </div>

      <h2>{t('teacch.createHeading')}</h2>
      <ul className="tile-grid">
        {MATERIAL_TYPES.map((type) => (
          <li key={type}>
            <Link to={`/teacch/nuevo/${type}`} className="tile">
              <span className="tile-emoji" aria-hidden="true">
                {TYPE_EMOJI[type]}
              </span>
              <span className="tile-title">{t(`teacch.types.${type}.title`)}</span>
              <span className="tile-text">{t(`teacch.types.${type}.description`)}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2>{t('teacch.myMaterials')}</h2>
      {auth.enabled && !auth.loading && !auth.user && (
        <p className="notice">
          {t('teacch.savedOnDevice')}{' '}
          <Link to="/entrar" state={{ from: '/teacch' }}>
            {t('account.signInToSave')}
          </Link>
        </p>
      )}
      {materials.deviceCount > 0 && (
        <div className="notice">
          <p>{t('teacch.deviceItems', { count: materials.deviceCount })}</p>
          <button type="button" className="secondary-button" disabled={moving === 'busy'} onClick={moveToAccount}>
            {t('account.moveToAccount')}
          </button>
          {moving === 'error' && <p className="form-message">{t('account.moveError')}</p>}
        </div>
      )}
      {materials.status === 'error' && <p className="notice">{t('teacch.loadError')}</p>}
      {materials.status === 'ready' && materials.items.length === 0 && (
        <p className="search-status">{t('teacch.noMaterials')}</p>
      )}
      <ul className="tile-grid">
        {materials.items.map((m) => {
          const cover = m.items[0] ?? m.next
          return (
            <li key={m.id}>
              <Link to={`/teacch/mis/${m.id}`} className="tile">
                <span className="tile-pictures">
                  {cover ? (
                    <PictureView picture={cover.picture} className="tile-picture" />
                  ) : (
                    <span className="tile-emoji" aria-hidden="true">
                      {TYPE_EMOJI[m.type]}
                    </span>
                  )}
                </span>
                <span className="tile-title">{m.title}</span>
                <span className="tile-text">{t(`teacch.types.${m.type}.title`)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}
