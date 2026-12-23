import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon'

interface Props {
  /** The PDF file's bytes: what is shown is exactly what will be printed. */
  data: ArrayBuffer
  title: string
  onError: () => void
}

/**
 * Draws one page of the PDF at a time. Uses PDF.js because phones and tablets
 * generally can't show a PDF inside a page. The previous drawing stays until the
 * new one is ready, so nothing flashes or jumps.
 */
export function PdfPreview({ data, title, onError }: Props) {
  const { t } = useTranslation()
  const holder = useRef<HTMLDivElement>(null)
  const reportError = useRef(onError)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const label = t('teacch.sheet', { current: Math.min(page, pages), total: pages })

  useEffect(() => {
    reportError.current = onError
  }, [onError])

  useEffect(() => {
    let cancelled = false
    async function draw() {
      const [pdfjs, worker] = await Promise.all([
        import('pdfjs-dist/legacy/build/pdf.mjs'),
        import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
      ])
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default
      // PDF.js takes ownership of the bytes, so give it a copy.
      const task = pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) })
      try {
        const doc = await task.promise
        const current = await doc.getPage(Math.min(page, doc.numPages))
        const canvas = document.createElement('canvas')
        // Sharp enough for a pane on any screen.
        const viewport = current.getViewport({ scale: 1.6 })
        canvas.width = Math.round(viewport.width)
        canvas.height = Math.round(viewport.height)
        await current.render({ canvas, viewport }).promise
        if (cancelled) return
        setPages(doc.numPages)
        setPage((p) => Math.min(p, doc.numPages))
        holder.current?.replaceChildren(canvas)
      } finally {
        void task.destroy()
      }
    }
    draw().catch(() => {
      if (!cancelled) reportError.current()
    })
    return () => {
      cancelled = true
    }
  }, [data, page])

  return (
    <>
      <div ref={holder} className="sheet" role="img" aria-label={`${title}. ${label}`} />
      {pages > 1 && (
        <div className="sheet-nav">
          <button type="button" className="icon-button" disabled={page <= 1} aria-label={t('teacch.previousSheet')} onClick={() => setPage(page - 1)}>
            <Icon name="left" />
          </button>
          <span aria-live="polite">{label}</span>
          <button type="button" className="icon-button" disabled={page >= pages} aria-label={t('teacch.nextSheet')} onClick={() => setPage(page + 1)}>
            <Icon name="right" />
          </button>
        </div>
      )}
    </>
  )
}
