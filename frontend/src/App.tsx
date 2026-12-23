import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { LoginPage } from './auth/LoginPage'
import { Layout } from './components/Layout'
import { BeforeAfterPage, CustomBeforeAfterPage } from './modules/before-after/BeforeAfterPage'
import { ScenarioEditorPage } from './modules/before-after/ScenarioEditorPage'
import { ScenarioListPage } from './modules/before-after/ScenarioListPage'
import { MaterialEditorPage } from './modules/teacch/MaterialEditorPage'
import { TeacchPage } from './modules/teacch/TeacchPage'
import { WordListEditorPage } from './modules/words/WordListEditorPage'
import { WordListsPage } from './modules/words/WordListsPage'
import { ExampleWordListPage, MyWordListPage } from './modules/words/WordViewerPage'
import { HomePage } from './pages/HomePage'
import { PrivacyPage } from './pages/PrivacyPage'

// HashRouter keeps deep links working on GitHub Pages, which has no
// server-side fallback to index.html.
export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="entrar" element={<LoginPage />} />
        <Route path="privacidad" element={<PrivacyPage />} />
        <Route path="antes-despues" element={<ScenarioListPage />} />
        <Route path="antes-despues/crear" element={<ScenarioEditorPage />} />
        <Route path="antes-despues/mis/:customId" element={<CustomBeforeAfterPage mode="practice" />} />
        <Route path="antes-despues/mis/:customId/presentar" element={<CustomBeforeAfterPage mode="present" />} />
        <Route path="antes-despues/mis/:customId/editar" element={<ScenarioEditorPage />} />
        <Route path="antes-despues/:scenarioId" element={<BeforeAfterPage mode="practice" />} />
        <Route path="antes-despues/:scenarioId/presentar" element={<BeforeAfterPage mode="present" />} />
        <Route path="pictogramas" element={<WordListsPage />} />
        <Route path="pictogramas/crear" element={<WordListEditorPage />} />
        <Route path="pictogramas/ejemplos/:listId" element={<ExampleWordListPage />} />
        <Route path="pictogramas/mis/:listId" element={<MyWordListPage />} />
        <Route path="pictogramas/mis/:listId/editar" element={<WordListEditorPage />} />
        <Route path="teacch" element={<TeacchPage />} />
        <Route path="teacch/nuevo/:type" element={<MaterialEditorPage />} />
        <Route path="teacch/mis/:materialId" element={<MaterialEditorPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
