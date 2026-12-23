import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { MaterialEditorPage } from './MaterialEditorPage'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/teacch/nuevo/:type" element={<MaterialEditorPage />} />
        <Route path="/teacch/mis/:materialId" element={<MaterialEditorPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

// Drawing a PDF needs a real canvas; what matters here is when it is shown.
vi.mock('./PdfPreview', () => ({ PdfPreview: ({ title }: { title: string }) => <div>Hoja: {title}</div> }))

const card = (name: string) => screen.getByRole('button', { name })

describe('MaterialEditorPage', () => {
  it('loads the example, shows the sheet by itself and saves', async () => {
    renderAt('/teacch/nuevo/agenda')
    const download = card('Descargar PDF')
    expect(download).toBeDisabled()
    expect(screen.getByText('Añade 1 tarjeta para continuar.')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Usar el ejemplo' }))
    expect(screen.getByText('6 tarjetas (máximo 12)')).toBeInTheDocument()
    expect(download).toBeEnabled()
    expect(await screen.findByText('Hoja: Agenda de hoy', {}, { timeout: 4000 })).toBeInTheDocument()
    // Tests can't reach ARASAAC: the missing pictograms are reported, not hidden.
    expect(screen.getByText(/No se han podido descargar 7 pictogramas/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('radio', { name: 'De izquierda a derecha' }))
    await userEvent.click(card('Guardar'))
    const [saved] = JSON.parse(localStorage.getItem('eduassai.records.teacch.material')!)
    expect(saved).toMatchObject({ type: 'agenda', title: 'Agenda de hoy', options: { orientation: 'horizontal' } })
    expect(saved.items[1]).toEqual({ text: 'Asamblea', picture: { kind: 'arasaac', id: 27574 } })
    expect(await screen.findByRole('button', { name: 'Borrar este material' })).toBeInTheDocument()
    expect(screen.getByText('Guardado.')).toBeInTheDocument()
    expect(localStorage.getItem('eduassai.teacch.draft.agenda')).toBeNull()
  })

  it('adds a card with one tap, and a removed card can be brought back', async () => {
    renderAt('/teacch/nuevo/agenda')
    await userEvent.click(card('Recreo'))
    await userEvent.click(card('Comer'))
    expect(screen.getByDisplayValue('Recreo')).toBeInTheDocument()

    await userEvent.click(card('Quitar: Recreo'))
    expect(screen.queryByDisplayValue('Recreo')).toBeNull()
    expect(screen.getByText('Quitado: Recreo.')).toBeInTheDocument()
    await userEvent.click(card('Deshacer'))
    expect(screen.getByDisplayValue('Recreo')).toBeInTheDocument()
  })

  it('stops at two cards on a first/then board', async () => {
    renderAt('/teacch/nuevo/firstThen')
    await userEvent.click(card('Trabajar'))
    expect(screen.getByText('Añade 1 tarjeta para continuar.')).toBeInTheDocument()
    expect(screen.getByText('Añadido: Trabajar.')).toBeInTheDocument()
    await userEvent.click(card('Jugar'))
    expect(screen.getByText(/Ya están todas las tarjetas/)).toBeInTheDocument()
    expect(screen.queryByRole('searchbox')).toBeNull()
    expect(card('Descargar PDF')).toBeEnabled()
  })

  it('recovers unfinished work after leaving the page', async () => {
    const { unmount } = renderAt('/teacch/nuevo/agenda')
    await userEvent.click(card('Recreo'))
    unmount()

    renderAt('/teacch/nuevo/agenda')
    expect(screen.getByText('Hemos recuperado lo que dejaste a medias.')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Recreo')).toBeInTheDocument()
    await userEvent.click(card('Empezar de cero'))
    expect(screen.queryByDisplayValue('Recreo')).toBeNull()
  })

  it('sets up a work system without cards', async () => {
    renderAt('/teacch/nuevo/workSystem')
    await userEvent.click(screen.getByRole('radio', { name: 'Formas' }))
    await userEvent.click(screen.getByRole('radio', { name: '6' }))
    await userEvent.click(card('Recreo'))
    expect(screen.getByDisplayValue('Recreo')).toBeInTheDocument()
    expect(card('Descargar PDF')).toBeEnabled()
  })
})
