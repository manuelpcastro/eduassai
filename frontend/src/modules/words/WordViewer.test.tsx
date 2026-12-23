import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { WordList } from './lists'
import { WordViewer } from './WordViewer'

const list: WordList = {
  id: 'l',
  title: 'Animales',
  cards: [
    { text: 'Perro', picture: { kind: 'emoji', emoji: '🐶' } },
    { text: 'Gato', picture: { kind: 'emoji', emoji: '🐱' } },
  ],
}

describe('WordViewer', () => {
  it('lets the teacher hide the word, then reveal it', async () => {
    render(<WordViewer list={list} onFinish={() => {}} />)
    expect(screen.getByText('Perro')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Palabra/ }))
    expect(screen.queryByText('Perro')).toBeNull()
    expect(screen.getByLabelText('Palabra oculta')).toBeInTheDocument()
    expect(screen.getByText('🐶')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Mostrar/ }))
    expect(screen.getByText('Perro')).toBeInTheDocument()

    // The next card starts hidden again.
    await userEvent.click(screen.getByRole('button', { name: /Siguiente/ }))
    expect(screen.queryByText('Gato')).toBeNull()
    expect(screen.getByText('🐱')).toBeInTheDocument()
  })

  it('can hide the pictogram instead, but never both', async () => {
    render(<WordViewer list={list} onFinish={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: /Pictograma/ }))
    expect(screen.queryByText('🐶')).toBeNull()
    expect(screen.getByText('Perro')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Palabra/ })).toBeDisabled()
  })

  it('remembers the choice and finishes on the last card', async () => {
    const onFinish = vi.fn()
    const { unmount } = render(<WordViewer list={list} onFinish={onFinish} />)
    await userEvent.click(screen.getByRole('button', { name: /Palabra/ }))
    unmount()

    render(<WordViewer list={list} onFinish={onFinish} />)
    expect(screen.queryByText('Perro')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: /Siguiente/ }))
    await userEvent.click(screen.getByRole('button', { name: /Volver a la lista/ }))
    expect(onFinish).toHaveBeenCalled()
  })
})
