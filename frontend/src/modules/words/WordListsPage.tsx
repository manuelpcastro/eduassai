import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../auth/AuthContext'
import { PictureView } from '../../pictures/PictureView'
import { exampleLists, useWordLists, type WordList } from './lists'

export function WordListsPage() {
  const { t } = useTranslation()
  const auth = useAuth()
  const lists = useWordLists()
  const [moving, setMoving] = useState<'idle' | 'busy' | 'error'>('idle')

  async function moveToAccount() {
    setMoving('busy')
    try {
      await lists.moveDeviceRecordsToAccount()
      setMoving('idle')
    } catch {
      setMoving('error')
    }
  }

  return (
    <>
      <h1>{t('modules.words.title')}</h1>
      <p className="subtitle">{t('words.subtitle')}</p>

      <h2>{t('words.myLists')}</h2>
      {auth.enabled && !auth.loading && !auth.user && (
        <p className="notice">
          {t('words.savedOnDevice')}{' '}
          <Link to="/entrar" state={{ from: '/pictogramas' }}>
            {t('account.signInToSave')}
          </Link>
        </p>
      )}
      {lists.deviceCount > 0 && (
        <div className="notice">
          <p>{t('words.deviceItems', { count: lists.deviceCount })}</p>
          <button type="button" className="secondary-button" disabled={moving === 'busy'} onClick={moveToAccount}>
            {t('account.moveToAccount')}
          </button>
          {moving === 'error' && <p className="form-message">{t('account.moveError')}</p>}
        </div>
      )}
      {lists.status === 'error' && <p className="notice">{t('words.loadError')}</p>}

      <ul className="tile-grid">
        {lists.items.map((list) => (
          <li key={list.id} className="tile-with-action">
            <ListTile list={list} to={`/pictogramas/mis/${list.id}`} />
            <Link to={`/pictogramas/mis/${list.id}/editar`} className="tile-action">
              <span aria-hidden="true">✏️ </span>
              {t('beforeAfter.edit')}
              <span className="visually-hidden">: {list.title}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link to="/pictogramas/crear" className="tile tile-create">
            <span className="tile-emoji" aria-hidden="true">
              ➕
            </span>
            <span className="tile-title">{t('words.create')}</span>
            <span className="tile-text">{t('words.createHint')}</span>
          </Link>
        </li>
      </ul>

      <h2>{t('words.exampleLists')}</h2>
      <ul className="tile-grid">
        {exampleLists(t).map((list) => (
          <li key={list.id}>
            <ListTile list={list} to={`/pictogramas/ejemplos/${list.id}`} />
          </li>
        ))}
      </ul>
    </>
  )
}

function ListTile({ list, to }: { list: WordList; to: string }) {
  const { t } = useTranslation()
  return (
    <Link to={to} className="tile">
      <span className="tile-pictures">
        {list.cards.slice(0, 3).map((card, i) => (
          <PictureView key={i} picture={card.picture} className="tile-picture tile-picture-small" />
        ))}
      </span>
      <span className="tile-title">{list.title}</span>
      <span className="tile-text">{t('words.cardCount', { count: list.cards.length })}</span>
    </Link>
  )
}
