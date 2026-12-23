import type { TFunction } from 'i18next'
import { SYMBOL_COLORS, SYMBOL_SHAPES } from './materials'
import type { PdfText } from './pdf'

/** The printed texts in the current language. */
export function pdfText(t: TFunction): PdfText {
  return {
    finished: t('teacch.pdf.finished'),
    first: t('teacch.pdf.first'),
    now: t('teacch.pdf.now'),
    then: t('teacch.pdf.then'),
    next: t('teacch.pdf.next'),
    cutoutsTitle: t('teacch.pdf.cutoutsTitle'),
    cutoutsHint: t('teacch.pdf.cutoutsHint'),
    stripHint: t('teacch.pdf.stripHint'),
    traysTitle: t('teacch.pdf.traysTitle'),
    traysHint: t('teacch.pdf.traysHint'),
    attribution: t('teacch.pdf.attribution'),
    colorNames: Object.fromEntries(SYMBOL_COLORS.map((c) => [c, t(`teacch.colors.${c}`)])) as PdfText['colorNames'],
    shapeNames: Object.fromEntries(SYMBOL_SHAPES.map((s) => [s, t(`teacch.shapes.${s}`)])) as PdfText['shapeNames'],
  }
}
