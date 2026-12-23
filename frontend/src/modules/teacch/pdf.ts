import { jsPDF } from 'jspdf'
import { pictogramUrl } from '../../lib/arasaac'
import { getPhoto } from '../../lib/photos'
import type { Picture } from '../../pictures/types'
import { drawTextImage, fitsPdfFont } from './textImage'
import {
  COLOR_HEX,
  FINISHED_PICTOGRAM,
  SYMBOL_COLORS,
  SYMBOL_SHAPES,
  type Material,
  type MaterialItem,
  type MaterialOptions,
} from './materials'

/** Every piece of text printed on the sheets, already translated. */
export interface PdfText {
  finished: string
  first: string
  now: string
  then: string
  next: string
  cutoutsTitle: string
  cutoutsHint: string
  stripHint: string
  traysTitle: string
  traysHint: string
  attribution: string
  colorNames: Record<(typeof SYMBOL_COLORS)[number], string>
  shapeNames: Record<(typeof SYMBOL_SHAPES)[number], string>
}

export interface LoadedImage {
  data: string
  format: 'PNG' | 'JPEG'
}

export type ImageLoader = (picture: Picture) => Promise<LoadedImage | null>

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** Pictograms already downloaded, so refreshing the preview doesn't fetch them again. */
const downloaded = new Map<number, LoadedImage>()

/**
 * Fetches a picture for the PDF. ARASAAC serves its pictograms with
 * Access-Control-Allow-Origin: *, so they can be embedded from the browser.
 * Emoji are drawn by the browser and placed as an image.
 */
export async function loadPicture(picture: Picture): Promise<LoadedImage | null> {
  try {
    if (picture.kind === 'arasaac') {
      const cached = downloaded.get(picture.id)
      if (cached) return cached
      const res = await fetch(pictogramUrl(picture.id, 500))
      if (!res.ok) return null
      const image: LoadedImage = { data: await blobToDataUrl(await res.blob()), format: 'PNG' }
      downloaded.set(picture.id, image)
      return image
    }
    if (picture.kind === 'emoji') {
      const image = drawTextImage(picture.emoji, 50, 110, 1)
      return image && { data: image.data, format: 'PNG' }
    }
    if (picture.kind === 'photo') {
      const src = 'src' in picture ? picture.src : getPhoto(picture.photoId)
      if (!src) return null
      return { data: src, format: src.startsWith('data:image/png') ? 'PNG' : 'JPEG' }
    }
  } catch {
    // Offline or blocked: print the word without the picture.
  }
  return null
}

// ---------- Layout constants (millimetres) ----------

const MARGIN = 12
const FOOTER = 9
const HEADER = 14
const GAP = 6
const PAD = 4
const PICTURE = { s: 35, m: 50, l: 70 }
const FONT = { s: 12, m: 16, l: 20 }
const PT = 0.3528
const INK = '#222222'
const LINE = '#555555'
const NOW = '#4f7fae'
const THEN = '#4f9465'

interface Cell {
  w: number
  h: number
  draw: (x: number, y: number) => void
}

interface Area {
  x: number
  y: number
  w: number
  h: number
}

class Sheet {
  readonly doc: jsPDF
  private first = true
  private readonly images: Map<string, LoadedImage | null>
  private readonly opts: MaterialOptions
  private readonly title: string

  constructor(images: Map<string, LoadedImage | null>, opts: MaterialOptions, title: string, compress: boolean) {
    this.doc = new jsPDF({ unit: 'mm', format: 'a4', compress })
    this.images = images
    this.opts = opts
    this.title = title
  }

  text(s: string) {
    return this.opts.uppercase ? s.toLocaleUpperCase('es') : s
  }

  /** Starts a page (reusing the blank first one) and returns the area left for content. */
  page(orientation: 'p' | 'l', heading = this.title, hint?: string): Area {
    if (this.first) {
      this.first = false
      if (orientation === 'l') {
        this.doc.deletePage(1)
        this.doc.addPage('a4', 'l')
      }
    } else {
      this.doc.addPage('a4', orientation)
    }
    const w = this.doc.internal.pageSize.getWidth()
    const h = this.doc.internal.pageSize.getHeight()
    let top = MARGIN
    if (heading) {
      this.doc.setFont('helvetica', 'bold').setFontSize(18).setTextColor(INK)
      const text = heading.normalize('NFC')
      const image = fitsPdfFont(text) ? null : drawTextImage(text, w - 2 * MARGIN, 18, 1, 'left')
      if (image) this.doc.addImage(image.data, 'PNG', MARGIN, MARGIN, image.width, image.height, undefined, 'FAST')
      else this.doc.text(text, MARGIN, MARGIN + 6)
      top += HEADER
    }
    if (hint) {
      this.doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor('#555555')
      this.doc.text(hint, MARGIN, top - 3, { maxWidth: w - 2 * MARGIN })
      top += 6
    }
    return { x: MARGIN, y: top, w: w - 2 * MARGIN, h: h - top - MARGIN - FOOTER }
  }

  image(picture: Picture) {
    return this.images.get(JSON.stringify(picture)) ?? null
  }

  /** Draws an image scaled to fit (contain) inside the box. */
  picture(img: LoadedImage, x: number, y: number, w: number, h: number) {
    const props = this.doc.getImageProperties(img.data)
    const scale = Math.min(w / props.width, h / props.height)
    const dw = props.width * scale
    const dh = props.height * scale
    this.doc.addImage(img.data, img.format, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh, undefined, 'FAST')
  }

  border(x: number, y: number, w: number, h: number, dashed: boolean, fill?: string) {
    const doc = this.doc
    doc.setLineWidth(dashed ? 0.4 : 0.6).setDrawColor(LINE)
    doc.setLineDashPattern(dashed ? [2, 1.5] : [], 0)
    if (fill) doc.setFillColor(fill)
    doc.roundedRect(x, y, w, h, 3, 3, fill ? 'FD' : 'S')
    doc.setLineDashPattern([], 0)
  }

  badge(n: number, x: number, y: number) {
    const doc = this.doc
    doc.setFillColor(INK).circle(x + 5.5, y + 5.5, 4, 'F')
    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor('#ffffff')
    doc.text(String(n), x + 5.5, y + 5.5, { align: 'center', baseline: 'middle' })
  }

  /** The words' height for this size, fitting up to two lines. */
  textHeight(size: keyof typeof PICTURE) {
    return this.opts.textPosition === 'none' ? 0 : FONT[size] * PT * 1.25 * 2 + 2
  }

  /** Centred bold text starting at y, shrunk if needed so that no word is lost. */
  words(s: string, cx: number, y: number, width: number, points: number, maxLines = 2) {
    const doc = this.doc
    const text = this.text(s).normalize('NFC')
    if (!fitsPdfFont(text)) {
      const image = drawTextImage(text, width, points, maxLines)
      if (image) {
        doc.addImage(image.data, 'PNG', cx - width / 2, y, image.width, image.height, undefined, 'FAST')
        return
      }
    }
    doc.setFont('helvetica', 'bold').setTextColor(INK)
    let size = points
    let lines: string[]
    for (;;) {
      doc.setFontSize(size)
      lines = doc.splitTextToSize(text, width) as string[]
      if (lines.length <= maxLines || size <= 6) break
      size -= 1
    }
    doc.text(lines, cx, y, { align: 'center', baseline: 'top', lineHeightFactor: 1.25 })
  }

  /** A pictogram card: picture plus its word above or below. */
  card(item: MaterialItem, size: keyof typeof PICTURE, opts: { number?: number; dashed?: boolean } = {}): Cell {
    const pic = PICTURE[size]
    const th = this.textHeight(size)
    const w = pic + 2 * PAD
    const h = pic + 2 * PAD + th
    return {
      w,
      h,
      draw: (x, y) => {
        this.border(x, y, w, h, !!opts.dashed)
        const above = this.opts.textPosition === 'above'
        const picY = y + PAD + (above ? th : 0)
        const img = this.image(item.picture)
        if (img) this.picture(img, x + PAD, picY, pic, pic)
        if (th > 0) this.words(item.text, x + w / 2, above ? y + PAD : picY + pic + 2, w - 2, FONT[size])
        else if (!img) this.words(item.text, x + w / 2, picY + pic / 2 - 4, w - 4, FONT[size])
        if (opts.number) this.badge(opts.number, x, y)
      },
    }
  }

  /** An empty place on a board where a cut-out card is stuck (velcro dot in the middle). */
  slot(size: keyof typeof PICTURE, number?: number): Cell {
    const w = PICTURE[size] + 2 * PAD
    const h = w + this.textHeight(size)
    return {
      w,
      h,
      draw: (x, y) => {
        this.border(x, y, w, h, true)
        this.doc.setDrawColor('#999999').setLineWidth(0.4).circle(x + w / 2, y + h / 2, 5, 'S')
        if (number) this.badge(number, x, y)
      },
    }
  }

  /** The "TERMINADO" box: where finished cards or work go. */
  finished(size: keyof typeof PICTURE, label: string): Cell {
    const w = PICTURE[size] + 2 * PAD
    const h = w + this.textHeight(size)
    return {
      w,
      h,
      draw: (x, y) => {
        this.border(x, y, w, h, false, '#f2f2f2')
        const img = this.image({ kind: 'arasaac', id: FINISHED_PICTOGRAM })
        const pic = PICTURE[size] * 0.7
        if (img) this.picture(img, x + (w - pic) / 2, y + PAD + 2, pic, pic)
        this.words(label, x + w / 2, y + h - FONT[size] * PT * 1.25 - PAD - 2, w - 2, FONT[size])
      },
    }
  }

  /** Places cells in reading order, wrapping to new rows/columns and pages as needed. */
  flow(cells: Cell[], dir: 'row' | 'column', newPage: () => Area) {
    let area = newPage()
    let x = area.x
    let y = area.y
    let line = 0
    for (const cell of cells) {
      if (dir === 'row') {
        if (x + cell.w > area.x + area.w + 0.01 && x > area.x) {
          x = area.x
          y += line + GAP
          line = 0
        }
        if (y + cell.h > area.y + area.h + 0.01 && y > area.y) {
          area = newPage()
          x = area.x
          y = area.y
          line = 0
        }
        cell.draw(x, y)
        x += cell.w + GAP
        line = Math.max(line, cell.h)
      } else {
        if (y + cell.h > area.y + area.h + 0.01 && y > area.y) {
          y = area.y
          x += line + GAP
          line = 0
        }
        if (x + cell.w > area.x + area.w + 0.01 && x > area.x) {
          area = newPage()
          x = area.x
          y = area.y
          line = 0
        }
        cell.draw(x, y)
        y += cell.h + GAP
        line = Math.max(line, cell.w)
      }
    }
  }

  footer(text: string) {
    const doc = this.doc
    for (let i = 1; i <= doc.getNumberOfPages(); i++) {
      doc.setPage(i)
      const w = doc.internal.pageSize.getWidth()
      const h = doc.internal.pageSize.getHeight()
      doc.setFont('helvetica', 'normal').setFontSize(7).setTextColor('#777777')
      doc.text(text, w / 2, h - 6, { align: 'center', maxWidth: w - 2 * MARGIN })
    }
  }
}

// ---------- Symbols for work systems ----------

function polygon(doc: jsPDF, points: [number, number][]) {
  const [x0, y0] = points[0]
  const deltas = points.slice(1).map(([x, y], i) => [x - points[i][0], y - points[i][1]])
  doc.lines(deltas, x0, y0, [1, 1], 'F', true)
}

function regular(cx: number, cy: number, r: number, n: number, rotate = -Math.PI / 2): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = rotate + (i * 2 * Math.PI) / n
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  })
}

function drawShape(doc: jsPDF, shape: (typeof SYMBOL_SHAPES)[number], cx: number, cy: number, r: number) {
  doc.setFillColor(INK)
  switch (shape) {
    case 'circle':
      doc.circle(cx, cy, r, 'F')
      break
    case 'square':
      doc.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7, 'F')
      break
    case 'triangle':
      doc.triangle(cx, cy - r, cx - r * 0.98, cy + r * 0.75, cx + r * 0.98, cy + r * 0.75, 'F')
      break
    case 'diamond':
      polygon(doc, regular(cx, cy, r, 4))
      break
    case 'hexagon':
      polygon(doc, regular(cx, cy, r, 6))
      break
    case 'star':
      polygon(
        doc,
        Array.from({ length: 10 }, (_, i) => {
          const a = -Math.PI / 2 + (i * Math.PI) / 5
          const rr = i % 2 === 0 ? r : r * 0.45
          return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)] as [number, number]
        }),
      )
      break
    case 'cross': {
      const a = r * 0.33
      doc.rect(cx - a, cy - r, 2 * a, 2 * r, 'F')
      doc.rect(cx - r, cy - a, 2 * r, 2 * a, 'F')
      break
    }
    case 'heart':
      doc.circle(cx - r * 0.47, cy - r * 0.25, r * 0.52, 'F')
      doc.circle(cx + r * 0.47, cy - r * 0.25, r * 0.52, 'F')
      doc.triangle(cx - r * 0.97, cy - r * 0.05, cx + r * 0.97, cy - r * 0.05, cx, cy + r * 0.95, 'F')
      break
  }
}

function symbolCell(sheet: Sheet, m: Material, index: number, size: keyof typeof PICTURE, text: PdfText): Cell {
  const { symbols } = m.options
  const pic = PICTURE[size]
  const named = symbols !== 'numbers' && m.options.textPosition !== 'none'
  const th = named ? sheet.textHeight(size) : 0
  const w = pic + 2 * PAD
  const h = pic + 2 * PAD + th
  return {
    w,
    h,
    draw: (x, y) => {
      const doc = sheet.doc
      sheet.border(x, y, w, h, true)
      const cx = x + w / 2
      const cy = y + PAD + pic / 2
      if (symbols === 'numbers') {
        doc.setFont('helvetica', 'bold').setFontSize(pic * 2.2).setTextColor(INK)
        doc.text(String(index + 1), cx, cy, { align: 'center', baseline: 'middle' })
      } else if (symbols === 'colors') {
        const color = SYMBOL_COLORS[index % SYMBOL_COLORS.length]
        doc.setFillColor(COLOR_HEX[color]).setDrawColor(LINE).setLineWidth(0.4)
        doc.roundedRect(x + PAD + 3, y + PAD + 3, pic - 6, pic - 6, 4, 4, 'FD')
        if (named) sheet.words(text.colorNames[color], cx, y + PAD + pic + 2, w - 2, FONT[size])
      } else {
        const shape = SYMBOL_SHAPES[index % SYMBOL_SHAPES.length]
        drawShape(doc, shape, cx, cy, pic * 0.4)
        if (named) sheet.words(text.shapeNames[shape], cx, y + PAD + pic + 2, w - 2, FONT[size])
      }
    },
  }
}

// ---------- Materials ----------

function renderBoard(sheet: Sheet, m: Material, text: PdfText) {
  const { size, orientation, cutouts, finished } = m.options
  // Numbers keep the order clear when cards wrap into several rows or columns.
  const cells = m.items.map((item, i) => (cutouts ? sheet.slot(size, i + 1) : sheet.card(item, size, { number: i + 1 })))
  if (finished) cells.push(sheet.finished(size, text.finished))
  const dir = orientation === 'vertical' ? 'column' : 'row'
  sheet.flow(cells, dir, () => sheet.page(orientation === 'vertical' ? 'p' : 'l'))
  if (cutouts) {
    const cards = m.items.map((item) => sheet.card(item, size, { dashed: true }))
    sheet.flow(cards, 'row', () => sheet.page('p', text.cutoutsTitle, text.cutoutsHint))
  }
}

function renderFirstThen(sheet: Sheet, m: Material, text: PdfText) {
  const doc = sheet.doc
  const area = sheet.page('l')
  const arrow = 18
  const boxW = (area.w - arrow) / 2
  const band = 16
  const labels = [m.options.firstThenLabels === 'now' ? text.now : text.first, text.then]
  m.items.slice(0, 2).forEach((item, i) => {
    const x = area.x + i * (boxW + arrow)
    const color = i === 0 ? NOW : THEN
    doc.setFillColor(color).roundedRect(x, area.y, boxW, band, 3, 3, 'F')
    doc.setFont('helvetica', 'bold').setFontSize(22).setTextColor('#ffffff')
    doc.text(sheet.text(labels[i]), x + boxW / 2, area.y + band / 2, { align: 'center', baseline: 'middle' })
    const boxY = area.y + band + 4
    const boxH = area.h - band - 4
    doc.setDrawColor(color).setLineWidth(1).roundedRect(x, boxY, boxW, boxH, 4, 4, 'S')
    const cell = m.options.cutouts ? sheet.slot('l') : sheet.card(item, 'l')
    cell.draw(x + (boxW - cell.w) / 2, boxY + (boxH - cell.h) / 2)
  })
  // Arrow between the two boxes.
  const ax = area.x + boxW + 3
  const ay = area.y + area.h / 2 + 8
  doc.setFillColor(LINE).triangle(ax + arrow - 6, ay, ax, ay - 7, ax, ay + 7, 'F')
  if (m.options.cutouts) {
    const cards = m.items.slice(0, 2).map((item) => sheet.card(item, 'l', { dashed: true }))
    sheet.flow(cards, 'row', () => sheet.page('p', text.cutoutsTitle, text.cutoutsHint))
  }
}

function renderWorkSystem(sheet: Sheet, m: Material, text: PdfText) {
  const count = Math.max(1, Math.min(8, m.options.taskCount))
  const strip: Cell[] = Array.from({ length: count }, (_, i) => symbolCell(sheet, m, i, 's', text))
  if (m.next) strip.push(sheet.card(m.next, 's', { dashed: true }))
  sheet.flow(strip, 'row', () => sheet.page('l', m.title, text.stripHint))

  const trays: Cell[] = Array.from({ length: count }, (_, i) => symbolCell(sheet, m, i, 'm', text))
  trays.push(sheet.finished('m', text.finished))
  sheet.flow(trays, 'row', () => sheet.page('p', text.traysTitle, text.traysHint))
}

function renderLabels(sheet: Sheet, m: Material) {
  const doc = sheet.doc
  const perPage = m.options.perPage
  const band = COLOR_HEX[m.options.color]
  m.items.forEach((item, i) => {
    // Signs have no page title: the sign is the page.
    if (perPage === 1 || i % 2 === 0) sheet.page(perPage === 1 ? 'l' : 'p', '')
    const pageW = doc.internal.pageSize.getWidth()
    const full: Area = {
      x: MARGIN,
      y: MARGIN,
      w: pageW - 2 * MARGIN,
      h: doc.internal.pageSize.getHeight() - 2 * MARGIN - FOOTER,
    }
    const half = (full.h - GAP) / 2
    const area: Area = perPage === 1 ? full : { ...full, y: full.y + (i % 2) * (half + GAP), h: half }
    if (perPage === 2 && i % 2 === 1) {
      // Cut line between the two signs.
      doc.setDrawColor('#999999').setLineWidth(0.3).setLineDashPattern([2, 2], 0)
      doc.line(0, area.y - GAP / 2, pageW, area.y - GAP / 2)
      doc.setLineDashPattern([], 0)
    }
    sheet.border(area.x, area.y, area.w, area.h, false)
    doc.setFillColor(band).roundedRect(area.x, area.y, area.w, 14, 3, 3, 'F')
    doc.rect(area.x, area.y + 7, area.w, 7, 'F')
    const fontSize = perPage === 1 ? 60 : 40
    const textH = m.options.textPosition === 'none' ? 0 : fontSize * PT * 1.3 + 6
    const picBox = Math.min(area.h - 14 - textH - 16, area.w * 0.7)
    const img = sheet.image(item.picture)
    const picY = area.y + 14 + 8
    if (img) sheet.picture(img, area.x + (area.w - picBox) / 2, picY, picBox, picBox)
    if (textH > 0 || !img) {
      sheet.words(item.text, area.x + area.w / 2, picY + picBox + 4, area.w - 10, fontSize, 1)
    }
  })
}

/** Builds the printable PDF for a material. `compress: false` keeps the text readable, for tests. */
export async function buildMaterialPdf(
  m: Material,
  text: PdfText,
  load: ImageLoader = loadPicture,
  { compress = true } = {},
): Promise<jsPDF> {
  const pictures: Picture[] = [
    ...m.items.map((i) => i.picture),
    ...(m.next ? [m.next.picture] : []),
    { kind: 'arasaac', id: FINISHED_PICTOGRAM },
  ]
  const images = new Map<string, LoadedImage | null>()
  await Promise.all(
    pictures.map(async (p) => {
      const key = JSON.stringify(p)
      if (!images.has(key)) {
        images.set(key, null)
        images.set(key, await load(p))
      }
    }),
  )

  const sheet = new Sheet(images, m.options, m.title, compress)
  sheet.doc.setProperties({ title: m.title, creator: 'EduAssAI' })
  switch (m.type) {
    case 'agenda':
    case 'sequence':
      renderBoard(sheet, m, text)
      break
    case 'firstThen':
      renderFirstThen(sheet, m, text)
      break
    case 'workSystem':
      renderWorkSystem(sheet, m, text)
      break
    case 'labels':
      renderLabels(sheet, m)
      break
  }
  sheet.footer(text.attribution)
  return sheet.doc
}

export function pdfFileName(title: string) {
  const slug = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${slug || 'material'}.pdf`
}
