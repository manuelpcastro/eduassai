import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { WordListEditorPage } from './WordListEditorPage'
import { MyWordListPage } from './WordViewerPage'

function mockArasaac() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const word = decodeURIComponent(url.split('/').pop()!)
      return new Response(JSON.stringify([{ _id: word.length * 100, keywords: [{ keyword: word }] }]))
    }),
  )
}

async function addCard(word: string) {
  const panel = screen.getByRole('region', { name: 'Añadir una tarjeta' })
  await userEvent.type(within(panel).getByRole('searchbox'), word)
  await userEvent.click(within(panel).getByRole('button', { name: /Buscar/ }))
  await userEvent.click(await within(panel).findByRole('button', { name: word }))
  await userEvent.click(within(panel).getByRole('button', { name: /Añadir a la lista/ }))
}

describe('WordListEditorPage', () => {
  it('builds a list of pictograms, reorders it, saves it and opens it', async () => {
    mockArasaac()
    render(
      <MemoryRouter initialEntries={['/pictogramas/crear']}>
        <Routes>
          <Route path="/pictogramas/crear" element={<WordListEditorPage />} />
          <Route path="/pictogramas/mis/:listId" element={<MyWordListPage />} />
        </Routes>
      </MemoryRouter>,
    )
    const save = screen.getByRole('button', { name: 'Guardar la lista' })
    expect(save).toBeDisabled()

    await userEvent.type(screen.getByLabelText(/Nombre de la lista/), 'En el cole')
    await addCard('mesa')
    await addCard('lápiz')
    expect(screen.getByText('2 tarjetas en la lista')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Subir: Lápiz' }))
    await userEvent.click(save)

    const [saved] = JSON.parse(localStorage.getItem('eduassai.records.words.list')!)
    expect(saved.title).toBe('En el cole')
    expect(saved.cards.map((c: { text: string }) => c.text)).toEqual(['Lápiz', 'Mesa'])
    expect(await screen.findByRole('heading', { name: 'En el cole' })).toBeInTheDocument()
    expect(screen.getByText('Lápiz')).toBeInTheDocument()
  })
})
