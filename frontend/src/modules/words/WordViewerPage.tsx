import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { exampleLists, useWordLists, type WordList } from './lists'
import { WordViewer } from './WordViewer'

const LIST_PATH = '/pictogramas'

export function ExampleWordListPage() {
  const { t } = useTranslation()
  const { listId } = useParams()
  return <Screen list={exampleLists(t).find((l) => l.id === listId)} />
}

export function MyWordListPage() {
  const { t } = useTranslation()
  const { listId } = useParams()
  const { status, items } = useWordLists()
  if (status === 'loading') return <p className="loading">{t('app.loading')}</p>
  return <Screen list={items.find((l) => l.id === listId)} />
}

function Screen({ list }: { list: WordList | undefined }) {
  const navigate = useNavigate()
  if (!list || list.cards.length === 0) return <Navigate to={LIST_PATH} replace />
  return (
    <>
      <h1>{list.title}</h1>
      <WordViewer key={list.id} list={list} onFinish={() => navigate(LIST_PATH)} />
    </>
  )
}
