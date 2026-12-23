import { useEffect, useId, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon'
import { useAuth } from '../../auth/AuthContext'
import { newRecordId } from '../../data/records'
import { deletePhoto, getPhoto } from '../../lib/photos'
import { CardsEditor } from '../../pictures/CardsEditor'
import { PicturePicker } from '../../pictures/PicturePicker'
import { isMissingPhoto, type Picture } from '../../pictures/types'
import { useWordLists } from '../words/lists'
import { readDraft, writeDraft, type Draft } from './drafts'
import {
  COLOR_HEX,
  EXAMPLES,
  ITEM_LIMITS,
  MATERIAL_TYPES,
  SYMBOL_COLORS,
  defaultOptions,
  materialPhotoIds,
  storableMaterial,
  useMaterials,
  type Material,
  type MaterialItem,
  type MaterialOptions,
  type MaterialType,
} from './materials'
import { MaterialThumb } from './MaterialThumb'
import { pdfText } from './pdfText'
import { PdfPreview } from './PdfPreview'

/** Long enough to finish typing a word before the sheet is redrawn. */
const PREVIEW_DELAY = 500

/** /teacch/nuevo/:type creates; /teacch/mis/:materialId edits a saved one. */
export function MaterialEditorPage() {
  const { t } = useTranslation()
  const { type, materialId } = useParams()
  const materials = useMaterials()
  if (materialId) {
    if (materials.status === 'loading') return <p className="loading">{t('app.loading')}</p>
    const existing = materials.items.find((m) => m.id === materialId)
    if (!existing) return <Navigate to="/teacch" replace />
    return <Editor key={existing.id} initial={existing} isNew={false} />
  }
  if (!MATERIAL_TYPES.includes(type as MaterialType)) return <Navigate to="/teacch" replace />
  const materialType = type as MaterialType
  const fresh: Material = {
    id: newRecordId(),
    type: materialType,
    title: '',
    options: defaultOptions(materialType),
    items: [],
  }
  return <Editor key={materialType} initial={fresh} isNew />
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function draftOf(m: Draft): Draft {
  return { title: m.title, options: m.options, items: m.items, next: m.next }
}

/** What just happened, and how to go back to how it was before. */
interface Notice {
  text: string
  undo?: Draft
}

/**
 * Three numbered steps (cards, design, print) with the real sheet always in
 * view: beside the form on wide screens, after it on phones. See
 * docs/teacch-ux.md for the guidelines behind the layout.
 */
function Editor({ initial, isNew }: { initial: Material; isNew: boolean }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const auth = useAuth()
  const materials = useMaterials()
  const wordLists = useWordLists()

  const type = initial.type
  const limits = ITEM_LIMITS[type]
  const usesItems = limits.max > 0
  const typeTitle = t(`teacch.types.${type}.title`)
  const draftKey = isNew ? type : initial.id

  const [id] = useState(initial.id)
  /** The last saved version: what "unsaved changes" is measured against. */
  const [saved, setSaved] = useState<Material>(initial)
  const [recovered] = useState(() => readDraft(draftKey))
  const [work, setWork] = useState<Draft>(() => recovered ?? draftOf(initial))
  const [showRecovered, setShowRecovered] = useState(recovered !== null)
  const [notice, setNotice] = useState<Notice | null>(
    (location.state as { saved?: boolean } | null)?.saved ? { text: t('teacch.saved') } : null,
  )
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'pdf' | 'save' | null>(null)
  const [sheet, setSheet] = useState<{ data: ArrayBuffer; missing: number } | null>(null)
  const [previewFailed, setPreviewFailed] = useState(false)

  const { title, options, items, next } = work
  const dirty = JSON.stringify(work) !== JSON.stringify(draftOf(saved))
  const full = items.length >= limits.max
  const hasContent = !usesItems || items.length > 0
  const pictures = [...items, ...(next ? [next] : [])]
  const problem =
    items.length < limits.min
      ? t('teacch.missing', { count: limits.min - items.length })
      : pictures.some((i) => !i.text.trim())
        ? t('teacch.missingWord')
        : pictures.some((i) => isMissingPhoto(i.picture, getPhoto))
          ? t('teacch.missingPhoto')
          : null

  /** Every edit goes through here. Edits that remove something can be undone. */
  function edit(change: Partial<Draft>, message?: string, undoable = false) {
    setNotice(message ? { text: message, undo: undoable ? work : undefined } : null)
    setError(null)
    setWork({ ...work, ...change })
  }
  const set = <K extends keyof MaterialOptions>(key: K, value: MaterialOptions[K]) =>
    edit({ options: { ...options, [key]: value } })

  useEffect(() => {
    writeDraft(draftKey, dirty ? work : null)
  }, [draftKey, dirty, work])

  async function makePdf() {
    // jsPDF is large: load it only when there is something to draw.
    const { buildMaterialPdf, loadPicture, pdfFileName } = await import('./pdf')
    const material: Material = { ...work, id, type, title: title.trim() || typeTitle }
    let missing = 0
    const doc = await buildMaterialPdf(material, pdfText(t), async (picture) => {
      const image = await loadPicture(picture)
      if (!image) missing++
      return image
    })
    return { doc, missing, fileName: pdfFileName(material.title) }
  }

  // Redraw the sheet shortly after each change.
  useEffect(() => {
    if (!hasContent) return
    let cancelled = false
    const timer = setTimeout(() => {
      makePdf().then(
        ({ doc, missing }) => {
          if (cancelled) return
          setSheet({ data: doc.output('arraybuffer'), missing })
          setPreviewFailed(false)
        },
        () => !cancelled && setPreviewFailed(true),
      )
    }, PREVIEW_DELAY)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
    // makePdf only depends on the work and the language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [work, hasContent, i18n.language])

  async function download() {
    setBusy('pdf')
    setError(null)
    try {
      const { doc, fileName } = await makePdf()
      doc.save(fileName)
      setNotice({ text: t('teacch.downloaded', { file: fileName }) })
    } catch {
      setError(t('teacch.pdfError'))
    }
    setBusy(null)
  }

  async function save() {
    setBusy('save')
    setError(null)
    const m = storableMaterial({ ...work, id, type, title: title.trim() || typeTitle })
    try {
      await materials.save(m)
    } catch {
      setError(materials.inAccount ? t('editor.saveErrorAccount') : t('editor.saveError'))
      setBusy(null)
      return
    }
    const kept = materialPhotoIds(m)
    materialPhotoIds(saved)
      .filter((p) => !kept.includes(p))
      .forEach(deletePhoto)
    writeDraft(draftKey, null)
    setSaved(m)
    setWork(draftOf(m))
    setShowRecovered(false)
    setNotice({ text: t('teacch.saved') })
    setBusy(null)
    if (isNew) navigate(`/teacch/mis/${m.id}`, { replace: true, state: { saved: true } })
  }

  async function remove() {
    if (!window.confirm(t('teacch.confirmDelete'))) return
    try {
      await materials.remove(id)
      materialPhotoIds(saved).forEach(deletePhoto)
      writeDraft(draftKey, null)
      navigate('/teacch')
    } catch {
      setError(t('editor.saveErrorAccount'))
    }
  }

  function useExample() {
    const example = EXAMPLES[type].map(
      (e): MaterialItem => ({ text: t(`teacch.examples.${e.key}`), picture: { kind: 'arasaac', id: e.pictogram } }),
    )
    edit(
      { items: example, title: title || t(`teacch.types.${type}.exampleTitle`) },
      t('teacch.exampleUsed'),
      items.length > 0,
    )
  }

  function addCard(picture: Picture, keyword?: string) {
    const card = { text: keyword ? capitalize(keyword) : '', picture }
    if (usesItems) edit({ items: [...items, card] }, t('teacch.added', { text: card.text || t('teacch.photo') }))
    else edit({ next: card }, t('teacch.added', { text: card.text || t('teacch.photo') }))
  }

  function changeCards(cards: MaterialItem[]) {
    const removed = items.find((i) => !cards.includes(i))
    if (cards.length < items.length && removed) edit({ items: cards }, t('teacch.removed', { text: removed.text }), true)
    else edit({ items: cards })
  }

  const suggestions = EXAMPLES[type].map((e) => ({ id: e.pictogram, keyword: t(`teacch.examples.${e.key}`) }))

  return (
    <div className="teacch teacch-editor">
      <p className="breadcrumb">
        <Link to="/teacch">
          <Icon name="left" />
          {t('modules.teacch.title')}
        </Link>
      </p>
      <h1>{typeTitle}</h1>
      <p className="subtitle">{t(`teacch.types.${type}.description`)}</p>

      {showRecovered && (
        <div className="notice recovered">
          <p>{t('teacch.recovered')}</p>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setShowRecovered(false)
              edit(draftOf(saved), t('teacch.discarded'), true)
            }}
          >
            {isNew ? t('teacch.startOver') : t('teacch.backToSaved')}
          </button>
        </div>
      )}

      <div className="panes">
        <div className="form-pane">
          <Step number={1} title={usesItems ? t('teacch.stepCards') : t('teacch.stepWork')}>
            {!usesItems && (
              <>
                <Choice
                  label={t('teacch.options.taskCount')}
                  value={options.taskCount}
                  choices={[2, 3, 4, 5, 6, 7, 8].map((n) => ({ value: n, label: String(n) }))}
                  onChange={(v) => set('taskCount', v)}
                />
                <Choice
                  label={t('teacch.options.symbols')}
                  value={options.symbols}
                  choices={(['numbers', 'colors', 'shapes'] as const).map((v) => ({
                    value: v,
                    label: t(`teacch.options.symbol.${v}`),
                    icon: SYMBOL_ICONS[v],
                  }))}
                  onChange={(v) => set('symbols', v)}
                />
                <h3>{t('teacch.nextTitle')}</h3>
              </>
            )}

            {usesItems && items.length === 0 && (
              <button type="button" className="secondary-button" onClick={useExample}>
                <Icon name="list" />
                {t('teacch.useExample')}
              </button>
            )}

            {!usesItems && next ? (
              <CardsEditor
                cards={[next]}
                max={1}
                heading=""
                hideAdd
                rowLabel={() => t('teacch.pdf.next')}
                onChange={([card]) =>
                  card ? edit({ next: card }) : edit({ next: undefined }, t('teacch.removed', { text: next.text }), true)
                }
              />
            ) : (
              <>
                <p className="step-hint">
                  {!usesItems ? t('teacch.nextHint') : full ? t('teacch.full', { max: limits.max }) : t('teacch.tapToAdd')}
                </p>
                {!full || !usesItems ? (
                  <PicturePicker
                    selected={null}
                    captions
                    suggestions={suggestions}
                    resultsLabel={t('words.pictogramResults')}
                    onPick={addCard}
                  />
                ) : null}
              </>
            )}

            {usesItems && (
              <>
                {!full && wordLists.items.length > 0 && (
                  <label className="field inline-field">
                    <span className="field-label">{t('teacch.fromMyLists')}</span>
                    <select
                      value=""
                      onChange={(e) => {
                        const list = wordLists.items.find((l) => l.id === e.target.value)
                        if (!list) return
                        edit(
                          { items: [...items, ...list.cards].slice(0, limits.max) },
                          t('teacch.added', { text: list.title }),
                          true,
                        )
                      }}
                    >
                      <option value="">{t('teacch.chooseList')}</option>
                      {wordLists.items.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.title}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {items.length > 0 && (
                  <CardsEditor
                    cards={items}
                    onChange={changeCards}
                    max={limits.max}
                    hideAdd
                    heading={t('teacch.cardsHeading', { count: items.length, max: limits.max })}
                    rowLabel={(i) =>
                      type === 'firstThen'
                        ? i === 0
                          ? t(`teacch.pdf.${options.firstThenLabels}`)
                          : t('teacch.pdf.then')
                        : String(i + 1)
                    }
                  />
                )}
              </>
            )}
          </Step>

          <Step number={2} title={t('teacch.stepDesign')}>
            <label className="field">
              <span className="field-label">{t('teacch.materialName')}</span>
              <input
                type="text"
                value={title}
                maxLength={60}
                placeholder={typeTitle}
                onChange={(e) => edit({ title: e.target.value })}
              />
            </label>
            {(type === 'agenda' || type === 'sequence') && (
              <>
                <Choice
                  label={t('teacch.options.orientation')}
                  value={options.orientation}
                  choices={(['vertical', 'horizontal'] as const).map((v) => ({
                    value: v,
                    label: t(`teacch.options.orientations.${v}`),
                    icon: <Icon name={v === 'vertical' ? 'down' : 'right'} />,
                  }))}
                  onChange={(v) => set('orientation', v)}
                />
                <Choice
                  label={t('teacch.options.size')}
                  value={options.size}
                  choices={(['s', 'm', 'l'] as const).map((v) => ({ value: v, label: t(`teacch.options.sizes.${v}`) }))}
                  onChange={(v) => set('size', v)}
                />
              </>
            )}
            {type === 'firstThen' && (
              <Choice
                label={t('teacch.options.firstThenLabels')}
                value={options.firstThenLabels}
                choices={[
                  { value: 'first' as const, label: `${t('teacch.pdf.first')} / ${t('teacch.pdf.then')}` },
                  { value: 'now' as const, label: `${t('teacch.pdf.now')} / ${t('teacch.pdf.then')}` },
                ]}
                onChange={(v) => set('firstThenLabels', v)}
              />
            )}
            {type === 'labels' && (
              <>
                <Choice
                  label={t('teacch.options.perPage')}
                  value={options.perPage}
                  choices={([1, 2] as const).map((v) => ({ value: v, label: t(`teacch.options.perPages.${v}`) }))}
                  onChange={(v) => set('perPage', v)}
                />
                <Choice
                  label={t('teacch.options.color')}
                  value={options.color}
                  choices={SYMBOL_COLORS.map((c) => ({
                    value: c,
                    label: t(`teacch.colors.${c}`),
                    icon: <span className="swatch" style={{ background: COLOR_HEX[c] }} />,
                  }))}
                  onChange={(v) => set('color', v)}
                />
              </>
            )}
            <Choice
              label={usesItems ? t('teacch.options.textPosition') : t('teacch.options.symbolNames')}
              value={options.textPosition}
              choices={(type === 'workSystem' || type === 'labels'
                ? (['below', 'none'] as const)
                : (['below', 'above', 'none'] as const)
              ).map((v) => ({ value: v, label: t(`teacch.options.textPositions.${v}`) }))}
              onChange={(v) => set('textPosition', v)}
            />
            <div className="checks">
              <Check
                label={t('teacch.options.uppercase')}
                checked={options.uppercase}
                onChange={(v) => set('uppercase', v)}
              />
              {(type === 'agenda' || type === 'sequence') && (
                <Check
                  label={t('teacch.options.finished')}
                  checked={options.finished}
                  onChange={(v) => set('finished', v)}
                />
              )}
              {usesItems && type !== 'labels' && (
                <Check
                  label={t('teacch.options.cutouts')}
                  checked={options.cutouts}
                  onChange={(v) => set('cutouts', v)}
                />
              )}
            </div>
          </Step>
        </div>

        <div className="preview-pane" id="hoja">
          <Step number={3} title={t('teacch.stepPrint')}>
            {hasContent && sheet && !previewFailed ? (
              <PdfPreview data={sheet.data} title={title || typeTitle} onError={() => setPreviewFailed(true)} />
            ) : (
              <div className="sheet-empty">
                <MaterialThumb type={type} />
                <p>
                  {previewFailed ? t('teacch.previewFailed') : hasContent ? t('teacch.making') : t('teacch.previewEmpty')}
                </p>
              </div>
            )}
            {hasContent && sheet !== null && sheet.missing > 0 && (
              <p className="form-message">{t('teacch.missingPictures', { count: sheet.missing })}</p>
            )}
            <details className="help">
              <summary>{t('teacch.howTitle')}</summary>
              <p>{t(`teacch.types.${type}.how`)}</p>
              <p>{t('teacch.printTip')}</p>
            </details>
            <p className="step-hint">
              {materials.inAccount
                ? t('editor.storageAccount')
                : auth.enabled
                  ? t('editor.storageNote')
                  : t('teacch.storageDevice')}
            </p>
            {!isNew && (
              <button type="button" className="text-button danger" onClick={remove}>
                <Icon name="delete" />
                {t('teacch.deleteMaterial')}
              </button>
            )}
          </Step>
        </div>
      </div>

      <div className="action-bar">
        <div className="action-status" role="status">
          {error ? (
            <span className="form-message">{error}</span>
          ) : notice ? (
            <>
              <span>{notice.text}</span>
              {notice.undo && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setWork(notice.undo!)
                    setNotice({ text: t('teacch.undone') })
                  }}
                >
                  <Icon name="undo" />
                  {t('teacch.undo')}
                </button>
              )}
              {problem && <span>{problem}</span>}
            </>
          ) : (
            <span>{problem ?? (dirty ? t('teacch.unsaved') : t('teacch.ready'))}</span>
          )}
        </div>
        <div className="action-buttons">
          <button
            type="button"
            className="secondary-button"
            disabled={problem !== null || busy !== null || (!isNew && !dirty)}
            onClick={save}
          >
            <Icon name="save" />
            {busy === 'save' ? t('teacch.saving') : t('teacch.save')}
          </button>
          <button
            type="button"
            className="action-button"
            disabled={problem !== null || busy !== null}
            onClick={download}
          >
            <Icon name="download" />
            {busy === 'pdf' ? t('teacch.making') : t('teacch.download')}
          </button>
        </div>
      </div>
    </div>
  )
}

const SYMBOL_ICONS: Record<MaterialOptions['symbols'], ReactNode> = {
  numbers: '1 2 3',
  colors: (
    <span className="swatches">
      {SYMBOL_COLORS.slice(0, 3).map((c) => (
        <span key={c} className="swatch" style={{ background: COLOR_HEX[c] }} />
      ))}
    </span>
  ),
  shapes: (
    <svg className="shapes" viewBox="0 0 60 20">
      <path d="M2 10a8 8 0 1 0 16 0 8 8 0 1 0-16 0zM23 3h14v14H23zM50 2l9 16H41z" />
    </svg>
  ),
}

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section className="step" aria-labelledby={id}>
      <h2 id={id}>
        <span className="step-number">{number}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function Choice<T extends string | number>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string
  value: T
  choices: { value: T; label: string; icon?: ReactNode }[]
  onChange: (value: T) => void
}) {
  const name = useId()
  return (
    <fieldset className="choice">
      <legend className="field-label">{label}</legend>
      <div className="choice-options">
        {choices.map((c) => (
          <label key={String(c.value)} className={`choice-option ${c.value === value ? 'is-selected' : ''}`}>
            <input type="radio" name={name} checked={c.value === value} onChange={() => onChange(c.value)} />
            {c.icon && (
              <span className="choice-icon" aria-hidden="true">
                {c.icon}
              </span>
            )}
            {c.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}
