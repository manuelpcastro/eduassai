import { useEffect, useId, useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { newRecordId } from '../../data/records'
import { deletePhoto, getPhoto } from '../../lib/photos'
import { CardsEditor, NewCard } from '../../pictures/CardsEditor'
import { PictureView } from '../../pictures/PictureView'
import { isMissingPhoto } from '../../pictures/types'
import { useWordLists } from '../words/lists'
import {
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
import { pdfText } from './pdfText'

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

function Editor({ initial, isNew }: { initial: Material; isNew: boolean }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const materials = useMaterials()
  const wordLists = useWordLists()
  const [title, setTitle] = useState(initial.title)
  const [options, setOptions] = useState<MaterialOptions>(initial.options)
  const [items, setItems] = useState<MaterialItem[]>(initial.items)
  const [next, setNext] = useState<MaterialItem | undefined>(initial.next)
  const [pdfState, setPdfState] = useState<'idle' | 'busy' | 'error'>('idle')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [saveState, setSaveState] = useState<'idle' | 'busy' | 'saved' | 'error'>('idle')

  const type = initial.type
  const limits = ITEM_LIMITS[type]
  const usesItems = limits.max > 0
  const set = <K extends keyof MaterialOptions>(key: K, value: MaterialOptions[K]) =>
    setOptions((o) => ({ ...o, [key]: value }))

  const missingPhoto = [...items, ...(next ? [next] : [])].some((i) => isMissingPhoto(i.picture, getPhoto))
  const ready = items.length >= limits.min && items.every((i) => i.text.trim()) && !missingPhoto

  useEffect(() => () => void (previewUrl && URL.revokeObjectURL(previewUrl)), [previewUrl])

  function material(): Material {
    return {
      id: initial.id,
      type,
      title: title.trim() || t(`teacch.types.${type}.title`),
      options,
      items,
      next,
    }
  }

  async function makePdf(action: 'preview' | 'download') {
    setPdfState('busy')
    try {
      const m = material()
      // jsPDF is large: load it only when a PDF is actually made.
      const { buildMaterialPdf, pdfFileName } = await import('./pdf')
      const doc = await buildMaterialPdf(m, pdfText(t))
      if (action === 'download') doc.save(pdfFileName(m.title))
      else setPreviewUrl(URL.createObjectURL(doc.output('blob')))
      setPdfState('idle')
    } catch {
      setPdfState('error')
    }
  }

  async function save() {
    setSaveState('busy')
    const m = storableMaterial(material())
    try {
      await materials.save(m)
      const kept = materialPhotoIds(m)
      if (!isNew) materialPhotoIds(initial).filter((p) => !kept.includes(p)).forEach(deletePhoto)
    } catch {
      setSaveState('error')
      return
    }
    setSaveState('saved')
    if (isNew) navigate(`/teacch/mis/${m.id}`, { replace: true })
  }

  async function remove() {
    if (!window.confirm(t('teacch.confirmDelete'))) return
    try {
      await materials.remove(initial.id)
      materialPhotoIds(initial).forEach(deletePhoto)
      navigate('/teacch')
    } catch {
      setSaveState('error')
    }
  }

  function useExample() {
    setItems(
      EXAMPLES[type].map((e) => ({
        text: t(`teacch.examples.${e.key}`),
        picture: { kind: 'arasaac', id: e.pictogram },
      })),
    )
    if (!title) setTitle(t(`teacch.types.${type}.exampleTitle`))
  }

  return (
    <>
      <p className="breadcrumb">
        <Link to="/teacch">{t('modules.teacch.title')}</Link>
      </p>
      <h1>{t(`teacch.types.${type}.title`)}</h1>
      <p className="subtitle">{t(`teacch.types.${type}.description`)}</p>

      <aside className="notice tip">
        <p>
          <strong>{t('teacch.howTitle')}</strong> {t(`teacch.types.${type}.how`)}
        </p>
      </aside>

      <label className="field field-title">
        <span className="field-label">{t('teacch.materialName')}</span>
        <input
          type="text"
          value={title}
          maxLength={60}
          placeholder={t(`teacch.types.${type}.exampleTitle`)}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>

      <section aria-labelledby="options-title" className="options-panel">
        <h2 id="options-title">{t('teacch.optionsTitle')}</h2>
        <div className="options-grid">
          {type === 'workSystem' && (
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
                }))}
                onChange={(v) => set('symbols', v)}
              />
            </>
          )}
          {(type === 'agenda' || type === 'sequence') && (
            <>
              <Choice
                label={t('teacch.options.orientation')}
                value={options.orientation}
                choices={(['vertical', 'horizontal'] as const).map((v) => ({
                  value: v,
                  label: t(`teacch.options.orientations.${v}`),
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
                choices={SYMBOL_COLORS.map((c) => ({ value: c, label: t(`teacch.colors.${c}`) }))}
                onChange={(v) => set('color', v)}
              />
            </>
          )}
          <Choice
            label={type === 'workSystem' ? t('teacch.options.symbolNames') : t('teacch.options.textPosition')}
            value={options.textPosition}
            choices={(type === 'workSystem' || type === 'labels'
              ? (['below', 'none'] as const)
              : (['below', 'above', 'none'] as const)
            ).map((v) => ({ value: v, label: t(`teacch.options.textPositions.${v}`) }))}
            onChange={(v) => set('textPosition', v)}
          />
        </div>
        <div className="checks">
          <Check label={t('teacch.options.uppercase')} checked={options.uppercase} onChange={(v) => set('uppercase', v)} />
          {(type === 'agenda' || type === 'sequence') && (
            <Check
              label={t('teacch.options.finished')}
              checked={options.finished}
              onChange={(v) => set('finished', v)}
            />
          )}
          {(type === 'agenda' || type === 'sequence' || type === 'firstThen') && (
            <Check
              label={t('teacch.options.cutouts')}
              checked={options.cutouts}
              onChange={(v) => set('cutouts', v)}
            />
          )}
        </div>
      </section>

      {usesItems && (
        <section aria-label={t('teacch.cardsTitle')}>
          <div className="quick-fill">
            <button type="button" className="secondary-button" onClick={useExample}>
              <span aria-hidden="true">✨ </span>
              {t('teacch.useExample')}
            </button>
            {wordLists.items.length > 0 && (
              <label className="field inline-field">
                <span className="field-label">{t('teacch.fromMyLists')}</span>
                <select
                  value=""
                  onChange={(e) => {
                    const list = wordLists.items.find((l) => l.id === e.target.value)
                    if (list) setItems([...items, ...list.cards].slice(0, limits.max))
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
          </div>
          <CardsEditor
            cards={items}
            onChange={setItems}
            max={limits.max}
            heading={t('teacch.cardsHeading', { count: items.length, max: limits.max })}
          />
        </section>
      )}

      {type === 'workSystem' && (
        <section aria-labelledby="next-title" className="next-activity">
          <h2 id="next-title">{t('teacch.nextTitle')}</h2>
          <p className="search-status">{t('teacch.nextHint')}</p>
          {next ? (
            <div className="card-list-item">
              <PictureView picture={next.picture} className="card-list-picture" />
              <span className="card-list-text">{next.text}</span>
              <button
                type="button"
                className="icon-button"
                aria-label={t('words.removeCard', { text: next.text })}
                onClick={() => setNext(undefined)}
              >
                🗑️
              </button>
            </div>
          ) : (
            <NewCard title={t('teacch.chooseNext')} buttonLabel={t('teacch.useNext')} onAdd={setNext} />
          )}
        </section>
      )}

      <div className="editor-actions">
        {!ready && <p className="search-status">{t('teacch.missing', { count: limits.min })}</p>}
        {pdfState === 'error' && <p className="form-message">{t('teacch.pdfError')}</p>}
        {saveState === 'error' && (
          <p className="form-message">{materials.inAccount ? t('editor.saveErrorAccount') : t('editor.saveError')}</p>
        )}
        {saveState === 'saved' && <p className="form-message">{t('teacch.saved')}</p>}
        <button
          type="button"
          className="action-button"
          disabled={!ready || pdfState === 'busy'}
          onClick={() => makePdf('download')}
        >
          <span aria-hidden="true">📄 </span>
          {t('teacch.download')}
        </button>
        <button
          type="button"
          className="secondary-button"
          disabled={!ready || pdfState === 'busy'}
          onClick={() => makePdf('preview')}
        >
          <span aria-hidden="true">👁️ </span>
          {t('teacch.preview')}
        </button>
        <button
          type="button"
          className="secondary-button"
          disabled={!ready || saveState === 'busy'}
          onClick={save}
        >
          <span aria-hidden="true">💾 </span>
          {t('teacch.save')}
        </button>
        {!isNew && (
          <button type="button" className="secondary-button danger" onClick={remove}>
            <span aria-hidden="true">🗑️ </span>
            {t('editor.delete')}
          </button>
        )}
      </div>
      <div aria-live="polite">
        {pdfState === 'busy' && <p className="search-status">{t('teacch.making')}</p>}
      </div>
      <p className="hint">{t('teacch.printTip')}</p>
      {previewUrl && (
        <iframe className="pdf-preview" title={t('teacch.previewTitle')} src={previewUrl} />
      )}
    </>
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
  choices: { value: T; label: ReactNode }[]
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
