import { useEffect, useMemo, useRef, useState } from 'react'
import bwipjs from 'bwip-js/browser'
import {
  AlertTriangle,
  Barcode,
  Check,
  Copy,
  Download,
  Info,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { contrastRatio, relativeLuminance } from '../lib/color'
import {
  BARCODE_FORMATS,
  barcodeFilename,
  buildBarcodeOptions,
  createBarcodeDrafts,
  DEFAULT_BARCODE_SETTINGS,
  getBarcodeFormat,
  validateBarcode,
  type BarcodeFormatId,
  type BarcodeSettings,
} from '../lib/barcode'
import { copyPng, downloadBlob, downloadText } from '../lib/download'
import { ChoiceGroup, ColorField, Toggle } from './fields'

interface BarcodeStudioProps {
  notify: (message: string) => void
  onExported: (label: string, value: string) => void
}

interface Dimensions {
  width: number
  height: number
}

export function BarcodeStudio({ notify, onExported }: BarcodeStudioProps) {
  const [formatId, setFormatId] = useState<BarcodeFormatId>('code128')
  const [drafts, setDrafts] = useState(createBarcodeDrafts)
  const [settings, setSettings] = useState<BarcodeSettings>(DEFAULT_BARCODE_SETTINGS)
  const [dimensions, setDimensions] = useState<Dimensions | null>(null)
  const [renderError, setRenderError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'png' | 'svg' | 'copy' | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const format = getBarcodeFormat(formatId)
  const text = drafts[formatId] ?? ''
  const validation = useMemo(() => validateBarcode(formatId, text), [formatId, text])
  const normalizedText = validation.valid ? validation.text : ''

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !validation.valid) {
      setDimensions(null)
      setRenderError(null)
      return
    }

    try {
      const options = buildBarcodeOptions(formatId, validation.text, settings)
      bwipjs.toCanvas(canvas, options)
      setDimensions({ width: canvas.width, height: canvas.height })
      setRenderError(null)
    } catch {
      setDimensions(null)
      setRenderError(
        'Ce contenu n’est pas accepté par cette symbologie. Vérifiez le nombre de caractères et les chiffres.',
      )
    }
  }, [formatId, validation.valid, validation.text, settings])

  function patchSettings<K extends keyof BarcodeSettings>(key: K, value: BarcodeSettings[K]) {
    setSettings((previous) => ({ ...previous, [key]: value }))
  }

  function updateText(value: string) {
    setDrafts((previous) => ({ ...previous, [formatId]: value }))
  }

  function resetExample() {
    setDrafts((previous) => ({ ...previous, [formatId]: format.placeholder }))
    notify(`Exemple ${format.name} chargé.`)
  }

  function registerExport() {
    onExported(`${format.name} · ${text.slice(0, 32)}`, normalizedText)
  }

  async function handleDownloadPng() {
    if (!validation.valid) return
    setBusy('png')
    try {
      const canvas = document.createElement('canvas')
      bwipjs.toCanvas(canvas, buildBarcodeOptions(formatId, validation.text, settings))
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result)
          else reject(new Error('PNG indisponible'))
        }, 'image/png')
      })
      downloadBlob(blob, `${barcodeFilename(formatId, validation.text)}.png`)
      registerExport()
      notify(`PNG ${format.name} téléchargé.`)
    } catch {
      notify('Le PNG n’a pas pu être généré. Réessayez.')
    } finally {
      setBusy(null)
    }
  }

  function handleDownloadSvg() {
    if (!validation.valid) return
    try {
      const svg = bwipjs.toSVG(buildBarcodeOptions(formatId, validation.text, settings))
      downloadText(svg, `${barcodeFilename(formatId, validation.text)}.svg`)
      registerExport()
      notify(`SVG ${format.name} téléchargé.`)
    } catch {
      notify('Le SVG n’a pas pu être généré. Réessayez.')
    }
  }

  async function handleCopy() {
    if (!validation.valid) return
    setBusy('copy')
    try {
      const canvas = document.createElement('canvas')
      bwipjs.toCanvas(canvas, buildBarcodeOptions(formatId, validation.text, settings))
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result)
          else reject(new Error('Image indisponible'))
        }, 'image/png')
      })
      await copyPng(blob)
      notify('Code-barres copié dans le presse-papiers.')
    } catch {
      notify('Copie de l’image impossible dans ce navigateur.')
    } finally {
      setBusy(null)
    }
  }

  const oneDimensional = BARCODE_FORMATS.filter((item) => item.dimension === '1D')
  const twoDimensional = BARCODE_FORMATS.filter((item) => item.dimension === '2D')
  const currentError = validation.error ?? renderError
  const barcodeContrast = contrastRatio(settings.barColor, settings.backgroundColor)
  const barcodeReversed =
    relativeLuminance(settings.barColor) > relativeLuminance(settings.backgroundColor)

  return (
    <div className="studio">
      <section className="controls" aria-label="Réglages du code-barres">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Atelier 02</span>
            <h2>Tracez votre code-barres</h2>
          </div>
          <span className="panel-badge">
            <Sparkles size={13} />
            12 formats
          </span>
        </div>

        <div className="section-head">
          <span className="section-number">01</span>
          <h3>Symbologie</h3>
          <span className="section-fill" />
          <span className="section-meta">{format.dimension} · {format.name}</span>
        </div>

        <div className="format-group-label">Linéaires</div>
        <div className="format-grid" role="group" aria-label="Codes-barres linéaires">
          {oneDimensional.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`format-button ${formatId === item.id ? 'is-active' : ''}`}
              onClick={() => setFormatId(item.id)}
              aria-pressed={formatId === item.id}
              title={item.description}
            >
              <span>{item.name}</span>
              <small>{item.dimension}</small>
            </button>
          ))}
        </div>

        <div className="format-group-label">Matriciels</div>
        <div className="format-grid format-grid--three" role="group" aria-label="Codes-barres matriciels">
          {twoDimensional.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`format-button ${formatId === item.id ? 'is-active' : ''}`}
              onClick={() => setFormatId(item.id)}
              aria-pressed={formatId === item.id}
              title={item.description}
            >
              <span>{item.name}</span>
              <small>{item.dimension}</small>
            </button>
          ))}
        </div>

        <div className="section-head">
          <span className="section-number">02</span>
          <h3>Données</h3>
          <span className="section-fill" />
          <button type="button" className="text-button" onClick={resetExample}>
            <RefreshCw size={12} />
            Exemple
          </button>
        </div>

        <div className="form-card">
          <div className="field-label-row">
            <span className="field-label">Contenu du {format.name}</span>
            <span className="field-aside">{text.length} car.</span>
          </div>
          <textarea
            className={`field-input field-textarea barcode-input ${currentError ? 'is-invalid' : ''}`}
            value={text}
            onChange={(event) => updateText(event.target.value)}
            rows={3}
            spellCheck={false}
            aria-label={`Contenu du code-barres ${format.name}`}
            aria-invalid={Boolean(currentError)}
          />
          {currentError ? (
            <p className="form-alert" role="status">
              <AlertTriangle size={14} />
              {currentError}
            </p>
          ) : (
            <p className="field-help">
              {validation.note ?? format.hint}
            </p>
          )}
          <p className="format-description">{format.description}</p>
        </div>

        <div className="section-head">
          <span className="section-number">03</span>
          <h3>Réglages</h3>
          <span className="section-fill" />
          <span className="section-meta">{format.dimension === '2D' ? 'Matriciel' : 'Linéaire'}</span>
        </div>

        <div className="design-card">
          {format.dimension === '1D' ? (
            <>
              <div className="range-field">
                <div className="range-head">
                  <span className="field-label">Hauteur des barres</span>
                  <strong>{settings.heightMm} mm</strong>
                </div>
                <input
                  type="range"
                  min="8"
                  max="40"
                  step="1"
                  value={settings.heightMm}
                  onChange={(event) => patchSettings('heightMm', Number(event.target.value))}
                  aria-label="Hauteur des barres en millimètres"
                />
              </div>
              <Toggle
                label="Texte sous le code"
                description="Affiche la valeur lisible par un humain."
                checked={settings.includeText}
                onChange={(value) => patchSettings('includeText', value)}
              />
              {settings.includeText ? (
                <div className="range-field">
                  <div className="range-head">
                    <span className="field-label">Taille du texte</span>
                    <strong>{settings.textSize} pt</strong>
                  </div>
                  <input
                    type="range"
                    min="7"
                    max="18"
                    step="1"
                    value={settings.textSize}
                    onChange={(event) => patchSettings('textSize', Number(event.target.value))}
                    aria-label="Taille du texte"
                  />
                </div>
              ) : null}
            </>
          ) : (
            <p className="inline-note">
              <Info size={14} />
              Les symboles matriciels n’ont ni hauteur de barres ni texte intégré. Leur
              densité est calculée par la symbologie.
            </p>
          )}

          <ChoiceGroup
            label="Densité d’export"
            value={String(settings.scale)}
            onChange={(value) => patchSettings('scale', Number(value))}
            compact
            options={[
              { value: '3', label: '×3 · écran' },
              { value: '4', label: '×4' },
              { value: '6', label: '×6 · print' },
              { value: '8', label: '×8 · max' },
            ]}
          />

          <div className="range-field">
            <div className="range-head">
              <span className="field-label">Zone de silence</span>
              <strong>{settings.quietZone} pt</strong>
            </div>
            <input
              type="range"
              min="4"
              max="28"
              step="2"
              value={settings.quietZone}
              onChange={(event) => patchSettings('quietZone', Number(event.target.value))}
              aria-label="Zone de silence"
            />
            <p className="field-help">La marge blanche autour des barres est obligatoire au scan.</p>
          </div>

          <div className="field-row color-row">
            <ColorField
              label="Barres"
              value={settings.barColor}
              onChange={(value) => patchSettings('barColor', value)}
            />
            <ColorField
              label="Fond"
              value={settings.backgroundColor}
              onChange={(value) => patchSettings('backgroundColor', value)}
            />
          </div>
          <p className="inline-note">
            <ShieldCheck size={14} />
            Gardez un contraste élevé : barres sombres sur fond clair.
          </p>
          {barcodeContrast < 4.5 || barcodeReversed ? (
            <p className="form-alert form-alert--soft">
              <AlertTriangle size={14} />
              {barcodeReversed
                ? 'Barres plus claires que le fond : la plupart des lecteurs ne décoderont pas ce code.'
                : 'Contraste trop faible pour une lecture fiable. Choisissez des barres nettement plus sombres.'}
            </p>
          ) : null}
        </div>
      </section>

      <aside className="stage" aria-label="Aperçu du code-barres">
        <div className="stage-head">
          <div>
            <span className="eyebrow eyebrow--light">Aperçu en direct</span>
            <h2>Chaque barre compte.</h2>
          </div>
          <span className="live-badge">
            <span className="live-dot" />
            {format.dimension}
          </span>
        </div>

        <div className="paper paper--barcode">
          <div className="paper-top">
            <span>{format.name.toUpperCase()}</span>
            <span>{dimensions ? `${dimensions.width} × ${dimensions.height} PX` : 'EN ATTENTE'}</span>
          </div>

          <div className="barcode-well">
            {validation.valid && !renderError && dimensions ? null : (
              <div className="preview-empty preview-empty--wide">
                <span className="preview-empty-icon">
                  <Barcode size={30} strokeWidth={1.5} />
                </span>
                <strong>Rien à tracer pour l’instant</strong>
                <p>{currentError ?? 'Saisissez une valeur valide pour voir le code-barres.'}</p>
              </div>
            )}
            <canvas
              ref={canvasRef}
              className={`barcode-canvas ${
                validation.valid && !renderError && dimensions ? '' : 'is-hidden'
              }`}
              aria-label={`Code-barres ${format.name} : ${validation.text}`}
            >
              Votre navigateur ne prend pas en charge le canvas.
            </canvas>
          </div>

          <div className="paper-foot">
            <span className="paper-label">
              {validation.valid ? validation.text : 'Aucun contenu'}
            </span>
            <span className="paper-bytes">×{settings.scale}</span>
          </div>
        </div>

        <div className="stage-stats">
          <div>
            <span>Symbologie</span>
            <strong>{format.name}</strong>
          </div>
          <div>
            <span>Famille</span>
            <strong>{format.dimension === '1D' ? 'Linéaire' : 'Matricielle'}</strong>
          </div>
          <div>
            <span>Caractères</span>
            <strong>{validation.valid ? validation.text.length : '—'}</strong>
          </div>
          <div>
            <span>Sortie</span>
            <strong>{dimensions ? `${Math.round(dimensions.width)} px` : '—'}</strong>
          </div>
        </div>

        <div className="export-block">
          <div className="export-top">
            <span className="export-title">
              <Download size={15} />
              Exporter
            </span>
            <span className="export-quality">Sortie ×{settings.scale}</span>
          </div>
          <div className="export-actions">
            <button
              type="button"
              className="button button--primary"
              onClick={handleDownloadPng}
              disabled={!validation.valid || Boolean(renderError) || busy !== null}
            >
              {busy === 'png' ? <span className="spinner" /> : <Download size={16} />}
              Télécharger PNG
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={handleDownloadSvg}
              disabled={!validation.valid || Boolean(renderError) || busy !== null}
            >
              <Download size={15} />
              SVG
            </button>
            <button
              type="button"
              className="button button--icon"
              onClick={handleCopy}
              disabled={!validation.valid || Boolean(renderError) || busy !== null}
              aria-label="Copier le code-barres en image"
              title="Copier l’image"
            >
              {busy === 'copy' ? <span className="spinner" /> : <Copy size={16} />}
            </button>
          </div>
          <p className="export-note">
            <Check size={13} />
            Le SVG reste net à toutes les échelles, pour l’impression comme pour le web.
          </p>
        </div>

        <div className="stage-tip">
          <Info size={16} strokeWidth={1.9} />
          <p>
            <strong>À vérifier.</strong> Respectez la zone de silence et la clé de contrôle.
            Pour un usage commercial, validez votre code avec le lecteur de votre prestataire.
          </p>
        </div>
      </aside>
    </div>
  )
}
