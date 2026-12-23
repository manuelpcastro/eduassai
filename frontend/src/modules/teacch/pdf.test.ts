import { describe, expect, it, vi } from 'vitest'
import i18n from '../../i18n'
import { defaultOptions, type Material, type MaterialType } from './materials'
import { buildMaterialPdf, pdfFileName, type ImageLoader } from './pdf'
import { pdfText } from './pdfText'
import { fitsPdfFont } from './textImage'

// A 2x2 white PNG stands in for every pictogram.
const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8//8/AwMDEwMDAwMDAwAkBgMB/DXemwAAAABJRU5ErkJggg=='

function material(type: MaterialType, options: Partial<Material['options']> = {}, count = 3): Material {
  return {
    id: 'm',
    type,
    title: 'Prueba',
    options: { ...defaultOptions(type), ...options },
    items: Array.from({ length: count }, (_, i) => ({
      text: `Tarea ${i + 1}`,
      picture: { kind: 'arasaac', id: 100 + i },
    })),
    next: type === 'workSystem' ? { text: 'Recreo', picture: { kind: 'arasaac', id: 6204 } } : undefined,
  }
}

async function build(m: Material, load: ImageLoader = async () => ({ data: PNG, format: 'PNG' })) {
  const doc = await buildMaterialPdf(m, pdfText(i18n.t), load, { compress: false })
  return { doc, text: doc.output() }
}

describe('buildMaterialPdf', () => {
  it('prints an agenda with every card, the finished box and the ARASAAC credit', async () => {
    const load = vi.fn<ImageLoader>(async () => ({ data: PNG, format: 'PNG' }))
    const { doc, text } = await build(material('agenda'), load)
    expect(doc.getNumberOfPages()).toBe(1)
    for (const word of ['TAREA 1', 'TAREA 2', 'TAREA 3', 'TERMINADO', 'Sergio Palao']) expect(text).toContain(word)
    // Each card's pictogram plus the "terminado" pictogram.
    expect(load).toHaveBeenCalledTimes(4)
  })

  it('adds a page of cards to cut out, leaving the board empty', async () => {
    const { doc, text } = await build(material('agenda', { cutouts: true }))
    expect(doc.getNumberOfPages()).toBe(2)
    expect(text).toContain('Tarjetas para recortar')
  })

  it('flows long schedules onto more pages', async () => {
    const { doc } = await build(material('agenda', { size: 'l', finished: false }, 12))
    expect(doc.getNumberOfPages()).toBeGreaterThan(1)
  })

  it('prints a first/then board with the chosen headings', async () => {
    const { text } = await build(material('firstThen', { firstThenLabels: 'now' }, 2))
    expect(text).toContain('AHORA')
    expect(text).toContain('DESPU')
  })

  it('prints a work system: a strip of symbols and the tray labels', async () => {
    const { doc, text } = await build(material('workSystem', { symbols: 'colors', taskCount: 3 }, 0))
    expect(doc.getNumberOfPages()).toBe(2)
    for (const word of ['ROJO', 'AZUL', 'VERDE', 'RECREO', 'Etiquetas para las bandejas']) expect(text).toContain(word)
    expect(text).not.toContain('AMARILLO')
  })

  it('prints two area signs per page', async () => {
    const { doc } = await build(material('labels', { perPage: 2 }, 3))
    expect(doc.getNumberOfPages()).toBe(2)
  })

  it('still prints the words when a pictogram cannot be downloaded', async () => {
    const { text } = await build(material('sequence', { uppercase: false }), async () => null)
    expect(text).toContain('Tarea 2')
  })

  it('shrinks a long word instead of cutting it', async () => {
    const m = material('sequence', { size: 's' }, 1)
    m.items[0].text = 'Recoger todos los juguetes de la alfombra y guardarlos bien'
    const { text } = await build(m)
    expect(text).toContain('BIEN')
  })

  it('knows which texts the PDF font can print', () => {
    for (const ok of ['Mañana ¿sí? ¡Adiós!', 'Plaça', 'Größe']) expect(fitsPdfFont(ok)).toBe(true)
    for (const no of ['Comer 🍎', 'Обед', 'łóżko', 'أكل']) expect(fitsPdfFont(no)).toBe(false)
  })

  it('makes a safe file name', () => {
    expect(pdfFileName('Agenda de mañana: lunes')).toBe('agenda-de-manana-lunes.pdf')
  })
})
