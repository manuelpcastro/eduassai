/**
 * The PDF's built-in font only has Western European letters. Anything else
 * (emoji, Arabic, Cyrillic, Polish…) would print as garbage, so those texts are
 * drawn by the browser, which has the right fonts, and placed as an image.
 */
const WESTERN = /^[\x20-\x7e\xa0-\xff]*$/
const RIGHT_TO_LEFT = /[\u0590-\u08ff\ufb1d-\ufefc]/
/** Close to the PDF's own font, so both kinds of text look alike side by side. */
const FONT = 'Helvetica, Arial, sans-serif'
/** Pixels per millimetre: about 400 dpi, sharp on paper. */
const SCALE = 16
const LINE_HEIGHT = 1.25
const MM_PER_POINT = 0.3528

export function fitsPdfFont(text: string) {
  return WESTERN.test(text)
}

export interface TextImage {
  data: string
  /** Size on paper, in millimetres. */
  width: number
  height: number
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const longer = line ? `${line} ${word}` : word
    if (line && ctx.measureText(longer).width > width) {
      lines.push(line)
      line = word
    } else line = longer
  }
  return [...lines, line]
}

/** Draws bold text, shrinking it until it fits. Null if the browser can't draw. */
export function drawTextImage(
  text: string,
  width: number,
  points: number,
  maxLines: number,
  align: 'center' | 'left' = 'center',
): TextImage | null {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const maxWidth = width * SCALE
  let size = points * MM_PER_POINT * SCALE
  let lines: string[]
  for (;;) {
    ctx.font = `bold ${size}px ${FONT}`
    lines = wrap(ctx, text, maxWidth)
    const fits = lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxWidth)
    if (fits || size < 2 * SCALE) break
    size *= 0.92
  }
  canvas.width = Math.ceil(maxWidth)
  canvas.height = Math.ceil(lines.length * size * LINE_HEIGHT)
  // Resizing a canvas resets its settings.
  ctx.font = `bold ${size}px ${FONT}`
  ctx.fillStyle = '#222222'
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.direction = RIGHT_TO_LEFT.test(text) ? 'rtl' : 'ltr'
  lines.forEach((l, i) => ctx.fillText(l, align === 'center' ? maxWidth / 2 : 0, (i + 0.5) * size * LINE_HEIGHT))
  return { data: canvas.toDataURL('image/png'), width, height: canvas.height / SCALE }
}
