import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { MaterialEditorPage } from './MaterialEditorPage'

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/teacch/nuevo/:type" element={<MaterialEditorPage />} />
        <Route path="/teacch/mis/:materialId" element={<MaterialEditorPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('MaterialEditorPage', () => {
  it('fills a schedule from the example, previews the PDF and saves it', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:preview') }))
    renderAt('/teacch/nuevo/agenda')

    expect(screen.getByRole('heading', { name: 'Agenda visual' })).toBeInTheDocument()
    const download = screen.getByRole('button', { name: /Descargar PDF/ })
    expect(download).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: /Usar el ejemplo/ }))
    expect(screen.getByText('6 tarjetas (máximo 12)')).toBeInTheDocument()
    expect(download).toBeEnabled()

    await userEvent.click(screen.getByRole('radio', { name: 'De izquierda a derecha' }))
    await userEvent.click(screen.getByRole('button', { name: /Vista previa/ }))
    expect(await screen.findByTitle('Vista previa del PDF')).toHaveAttribute('src', 'blob:preview')

    await userEvent.click(screen.getByRole('button', { name: /Guardar/ }))
    const [saved] = JSON.parse(localStorage.getItem('eduassai.records.teacch.material')!)
    expect(saved).toMatchObject({ type: 'agenda', title: 'Agenda de hoy', options: { orientation: 'horizontal' } })
    expect(saved.items[1]).toEqual({ text: 'Asamblea', picture: { kind: 'arasaac', id: 27574 } })
    // Now it can be opened again by its id.
    expect(await screen.findByRole('button', { name: /Borrar/ })).toBeInTheDocument()
  })

  it('sets up a work system without cards', async () => {
    renderAt('/teacch/nuevo/workSystem')
    await userEvent.click(screen.getByRole('radio', { name: 'Formas' }))
    await userEvent.click(screen.getByRole('radio', { name: '6' }))
    expect(screen.getByRole('button', { name: /Descargar PDF/ })).toBeEnabled()
    expect(screen.getByRole('heading', { name: '¿Qué viene después del trabajo?' })).toBeInTheDocument()
  })
})
