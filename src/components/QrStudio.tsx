import { useEffect, useMemo, useRef, useState } from 'react'
import QRCode from 'qrcode'
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Contact,
  Copy,
  Download,
  ImagePlus,
  Link2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  QrCode,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Type,
  Wifi,
  X,
} from 'lucide-react'
import { contrastRatio, relativeLuminance } from '../lib/color'
import {
  buildQrPayload,
  createDefaultQrForm,
  DEFAULT_QR_SETTINGS,
  estimateQrDensity,
  getQrKindLabel,
  QR_KINDS,
  QR_PRESETS,
  type QrForm,
  type QrKind,
  type QrSettings,
} from '../lib/qr'
import {
  drawQrToCanvas,
  loadImage,
  qrToSvg,
  renderQrPng,
} from '../lib/qr-render'
import {
  copyPng,
  copyText,
  downloadBlob,
  downloadText,
  slugify,
} from '../lib/download'
import { ChoiceGroup, ColorField, TextAreaField, TextField, Toggle } from './fields'

interface QrStudioProps {
  notify: (message: string) => void
  onExported: (label: string, value: string) => void
}

interface LogoAsset {
  name: string
  dataUrl: string
}

const KIND_ICONS: Record<QrKind, typeof Type> = {
  text: Type,
  url: Link2,
  wifi: Wifi,
  email: Mail,
  phone: Phone,
  sms: MessageSquare,
  vcard: Contact,
  geo: MapPin,
  event: CalendarDays,
}

const EXPORT_SIZES = [1024, 2048, 4096]

export function QrStudio({ notify, onExported }: QrStudioProps) {
  const [form, setForm] = useState<QrForm>(createDefaultQrForm)
  const [settings, setSettings] = useState<QrSettings>(DEFAULT_QR_SETTINGS)
  const [logo, setLogo] = useState<LogoAsset | null>(null)
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null)
  const [exportSize, setExportSize] = useState(1024)
  const [busy, setBusy] = useState<'png' | 'svg' | 'copy' | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const payload = useMemo(() => buildQrPayload(form), [form])

  const symbolResult = useMemo(() => {
    if (!payload.valid) return { symbol: null, error: null }
    try {
      return {
        symbol: QRCode.create(payload.value, {
          errorCorrectionLevel: settings.errorCorrection,
        }),
        error: null,
      }
    } catch {
      return {
        symbol: null,
        error:
          'Ce contenu dépasse la capacité d’un QR code. Réduisez le texte ou baissez le niveau de correction.',
      }
    }
  }, [payload.valid, payload.value, settings.errorCorrection])

  const symbol = symbolResult.symbol
  const contentError = payload.error ?? symbolResult.error

  useEffect(() => {
    if (!logo) {
      setLogoImage(null)
      return
    }
    let cancelled = false
    loadImage(logo.dataUrl)
      .then((image) => {
        if (!cancelled) setLogoImage(image)
      })
      .catch(() => {
        if (!cancelled) {
          setLogo(null)
          notify('Ce logo n’a pas pu être chargé.')
        }
      })
    return () => {
      cancelled = true
    }
  }, [logo, notify])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !symbol) return
    drawQrToCanvas(canvas, symbol, settings, 1024, logoImage)
  }, [symbol, settings, logoImage])

  function patch<K extends keyof QrForm>(key: K, value: QrForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }))
  }

  function patchSettings<K extends keyof QrSettings>(key: K, value: QrSettings[K]) {
    setSettings((previous) => ({ ...previous, [key]: value }))
  }

  function applyPreset(foreground: string, background: string, foreground2?: string) {
    setSettings((previous) => ({
      ...previous,
      foreground,
      background,
      foreground2: foreground2 ?? foreground,
    }))
  }

  function swapColors() {
    setSettings((previous) => ({
      ...previous,
      foreground: previous.background,
      background: previous.foreground,
    }))
  }

  function handleLogo(file: File) {
    if (!file.type.startsWith('image/')) {
      notify('Choisissez un fichier image (PNG, JPG ou SVG).')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      notify('Le logo doit peser moins de 2 Mo.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') return
      setLogo({ name: file.name, dataUrl: reader.result })
      setSettings((previous) => ({ ...previous, errorCorrection: 'H' }))
      notify('Logo ajouté · correction d’erreur réglée sur H.')
    }
    reader.onerror = () => notify('Impossible de lire ce fichier.')
    reader.readAsDataURL(file)
  }

  function registerExport() {
    onExported(payload.label, payload.value)
  }

  async function handleDownloadPng() {
    if (!symbol) return
    setBusy('png')
    try {
      const blob = await renderQrPng(symbol, settings, exportSize, logo?.dataUrl)
      downloadBlob(
        blob,
        `getqralpha-qr-${slugify(payload.label)}-${exportSize}.png`,
      )
      registerExport()
      notify(`PNG ${exportSize} px téléchargé.`)
    } catch {
      notify('Le PNG n’a pas pu être généré. Réessayez.')
    } finally {
      setBusy(null)
    }
  }

  function handleDownloadSvg() {
    if (!symbol) return
    try {
      const svg = qrToSvg(symbol, settings, exportSize, logo?.dataUrl)
      downloadText(svg, `getqralpha-qr-${slugify(payload.label)}.svg`)
      registerExport()
      notify('SVG vectoriel téléchargé.')
    } catch {
      notify('Le SVG n’a pas pu être généré. Réessayez.')
    }
  }

  async function handleCopy() {
    if (!symbol) return
    setBusy('copy')
    try {
      const blob = await renderQrPng(symbol, settings, 1024, logo?.dataUrl)
      await copyPng(blob)
      notify('QR code copié dans le presse-papiers.')
    } catch {
      try {
        await copyText(payload.value)
        notify('Le presse-papiers image est indisponible : contenu copié en texte.')
      } catch {
        notify('Copie impossible dans ce navigateur.')
      }
    } finally {
      setBusy(null)
    }
  }

  function renderContentFields() {
    switch (form.kind) {
      case 'text':
        return (
          <TextAreaField
            label="Texte à encoder"
            value={form.text}
            onChange={(value) => patch('text', value)}
            placeholder="Une phrase, un identifiant, un message…"
            rows={4}
            maxLength={1200}
            hint={`${form.text.length}/1200 caractères`}
            required
          />
        )

      case 'url':
        return (
          <TextField
            label="Adresse du lien"
            type="url"
            inputMode="url"
            value={form.url}
            onChange={(value) => patch('url', value)}
            placeholder="https://exemple.com"
            hint="Le préfixe https:// est ajouté automatiquement si besoin."
            required
          />
        )

      case 'wifi':
        return (
          <>
            <TextField
              label="Nom du réseau (SSID)"
              value={form.wifiSsid}
              onChange={(value) => patch('wifiSsid', value)}
              placeholder="Mon réseau"
              required
            />
            <div className="field-row">
              <label className="field">
                <span className="field-label">Sécurité</span>
                <span className="select-wrap">
                  <select
                    className="field-input field-select"
                    value={form.wifiSecurity}
                    onChange={(event) =>
                      patch('wifiSecurity', event.target.value as QrForm['wifiSecurity'])
                    }
                  >
                    <option value="WPA">WPA / WPA2 / WPA3</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Aucune</option>
                  </select>
                </span>
              </label>
              <TextField
                label="Mot de passe"
                type="text"
                value={form.wifiPassword}
                onChange={(value) => patch('wifiPassword', value)}
                placeholder="••••••••"
                hint={form.wifiSecurity === 'nopass' ? 'Réseau ouvert' : 'Sensible à la casse'}
              />
            </div>
            <Toggle
              label="Réseau masqué"
              description="Indique au téléphone que le SSID n’est pas diffusé."
              checked={form.wifiHidden}
              onChange={(value) => patch('wifiHidden', value)}
            />
          </>
        )

      case 'email':
        return (
          <>
            <TextField
              label="Destinataire"
              type="email"
              inputMode="email"
              value={form.emailTo}
              onChange={(value) => patch('emailTo', value)}
              placeholder="bonjour@exemple.com"
              required
            />
            <TextField
              label="Objet"
              value={form.emailSubject}
              onChange={(value) => patch('emailSubject', value)}
              placeholder="Bonjour"
            />
            <TextAreaField
              label="Message"
              value={form.emailBody}
              onChange={(value) => patch('emailBody', value)}
              placeholder="Votre message…"
              rows={3}
            />
          </>
        )

      case 'phone':
        return (
          <TextField
            label="Numéro de téléphone"
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={(value) => patch('phone', value)}
            placeholder="+225 07 00 00 00 00"
            hint="Les espaces sont retirés du contenu encodé."
            required
          />
        )

      case 'sms':
        return (
          <>
            <TextField
              label="Numéro de téléphone"
              type="tel"
              inputMode="tel"
              value={form.smsPhone}
              onChange={(value) => patch('smsPhone', value)}
              placeholder="+225 07 00 00 00 00"
              required
            />
            <TextAreaField
              label="Message prérempli"
              value={form.smsMessage}
              onChange={(value) => patch('smsMessage', value)}
              placeholder="Votre message…"
              rows={3}
              maxLength={300}
              hint={`${form.smsMessage.length}/300 caractères`}
            />
          </>
        )

      case 'vcard':
        return (
          <>
            <div className="field-row">
              <TextField
                label="Prénom"
                value={form.firstName}
                onChange={(value) => patch('firstName', value)}
                placeholder="Awa"
                required
              />
              <TextField
                label="Nom"
                value={form.lastName}
                onChange={(value) => patch('lastName', value)}
                placeholder="Koné"
              />
            </div>
            <div className="field-row">
              <TextField
                label="Organisation"
                value={form.organisation}
                onChange={(value) => patch('organisation', value)}
                placeholder="Studio Alpha"
              />
              <TextField
                label="Fonction"
                value={form.jobTitle}
                onChange={(value) => patch('jobTitle', value)}
                placeholder="Directrice artistique"
              />
            </div>
            <div className="field-row">
              <TextField
                label="Téléphone"
                type="tel"
                inputMode="tel"
                value={form.vcardPhone}
                onChange={(value) => patch('vcardPhone', value)}
                placeholder="+225 07 00 00 00 00"
              />
              <TextField
                label="E-mail"
                type="email"
                inputMode="email"
                value={form.vcardEmail}
                onChange={(value) => patch('vcardEmail', value)}
                placeholder="awa@studio-alpha.ci"
              />
            </div>
            <TextField
              label="Site web"
              type="url"
              inputMode="url"
              value={form.website}
              onChange={(value) => patch('website', value)}
              placeholder="https://exemple.com"
            />
            <TextField
              label="Adresse"
              value={form.address}
              onChange={(value) => patch('address', value)}
              placeholder="Abidjan, Côte d’Ivoire"
            />
            <TextAreaField
              label="Note"
              value={form.note}
              onChange={(value) => patch('note', value)}
              placeholder="Une précision utile…"
              rows={2}
            />
          </>
        )

      case 'geo':
        return (
          <>
            <div className="field-row">
              <TextField
                label="Latitude"
                inputMode="decimal"
                value={form.latitude}
                onChange={(value) => patch('latitude', value)}
                placeholder="5.3167"
                hint="-90 à 90"
                required
              />
              <TextField
                label="Longitude"
                inputMode="decimal"
                value={form.longitude}
                onChange={(value) => patch('longitude', value)}
                placeholder="-4.0333"
                hint="-180 à 180"
                required
              />
            </div>
            <p className="inline-note">
              <MapPin size={14} />
              Astuce : cliquez droit sur un lieu dans Google Maps pour copier ses coordonnées.
            </p>
          </>
        )

      case 'event':
        return (
          <>
            <TextField
              label="Titre de l’événement"
              value={form.eventTitle}
              onChange={(value) => patch('eventTitle', value)}
              placeholder="Lancement de GetQR Alpha"
              required
            />
            <TextField
              label="Lieu"
              value={form.eventLocation}
              onChange={(value) => patch('eventLocation', value)}
              placeholder="Abidjan, Côte d’Ivoire"
            />
            <div className="field-row">
              <TextField
                label="Début"
                type="datetime-local"
                value={form.eventStart}
                onChange={(value) => patch('eventStart', value)}
                required
              />
              <TextField
                label="Fin"
                type="datetime-local"
                value={form.eventEnd}
                onChange={(value) => patch('eventEnd', value)}
              />
            </div>
            <TextAreaField
              label="Description"
              value={form.eventDescription}
              onChange={(value) => patch('eventDescription', value)}
              placeholder="Quelques mots sur l’événement…"
              rows={2}
            />
          </>
        )
    }
  }

  const formatVersion = symbol ? String(symbol.version).padStart(2, '0') : '—'
  const moduleCount = symbol ? `${symbol.modules.size} × ${symbol.modules.size}` : '—'
  const density = payload.valid ? estimateQrDensity(payload.bytes) : '—'
  const foregroundContrast = Math.min(
    contrastRatio(settings.foreground, settings.background),
    settings.gradient ? contrastRatio(settings.foreground2, settings.background) : 99,
  )
  const colorsReversed =
    relativeLuminance(settings.foreground) > relativeLuminance(settings.background)

  return (
    <div className="studio">
      <section className="controls" aria-label="Réglages du QR code">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Atelier 01</span>
            <h2>Composez votre QR</h2>
          </div>
          <span className="panel-badge">
            <Sparkles size={13} />
            9 usages
          </span>
        </div>

        <div className="section-head">
          <span className="section-number">01</span>
          <h3>Type de contenu</h3>
        </div>
        <div className="kind-grid" role="group" aria-label="Type de contenu QR">
          {QR_KINDS.map((kind) => {
            const Icon = KIND_ICONS[kind.id]
            return (
              <button
                key={kind.id}
                type="button"
                className={`kind-button ${form.kind === kind.id ? 'is-active' : ''}`}
                onClick={() => patch('kind', kind.id)}
                aria-pressed={form.kind === kind.id}
                title={kind.label}
              >
                <Icon size={15} strokeWidth={2.1} />
                <span>{kind.short}</span>
              </button>
            )
          })}
        </div>

        <div className="section-head">
          <span className="section-number">02</span>
          <h3>{getQrKindLabel(form.kind)}</h3>
          <span className="section-fill" />
          <span className="section-meta">{payload.bytes} octets</span>
        </div>
        <div className="form-card">
          {renderContentFields()}
          {contentError ? (
            <p className="form-alert" role="status">
              <AlertTriangle size={14} />
              {contentError}
            </p>
          ) : null}
        </div>

        <div className="section-head">
          <span className="section-number">03</span>
          <h3>Apparence</h3>
          <span className="section-fill" />
          <button
            type="button"
            className="text-button text-button--accent"
            onClick={swapColors}
            title="Inverser les couleurs"
          >
            <Shuffle size={13} />
            Inverser
          </button>
        </div>

        <div className="design-card">
          <div className="style-row">
            <ChoiceGroup
              label="Modules"
              value={settings.dotStyle}
              onChange={(value) => patchSettings('dotStyle', value)}
              compact
              options={[
                {
                  value: 'square',
                  label: 'Carrés',
                  icon: <span className="dot-glyph dot-glyph--square" aria-hidden="true"><i /><i /><i /><i /></span>,
                },
                {
                  value: 'rounded',
                  label: 'Arrondis',
                  icon: <span className="dot-glyph dot-glyph--rounded" aria-hidden="true"><i /><i /><i /><i /></span>,
                },
                {
                  value: 'dots',
                  label: 'Points',
                  icon: <span className="dot-glyph dot-glyph--dots" aria-hidden="true"><i /><i /><i /><i /></span>,
                },
              ]}
            />
            <ChoiceGroup
              label="Yeux"
              value={settings.eyeStyle}
              onChange={(value) => patchSettings('eyeStyle', value)}
              compact
              options={[
                {
                  value: 'square',
                  label: 'Carrés',
                  icon: <span className="eye-glyph eye-glyph--square" aria-hidden="true" />,
                },
                {
                  value: 'rounded',
                  label: 'Arrondis',
                  icon: <span className="eye-glyph eye-glyph--rounded" aria-hidden="true" />,
                },
                {
                  value: 'circle',
                  label: 'Cercles',
                  icon: <span className="eye-glyph eye-glyph--circle" aria-hidden="true" />,
                },
              ]}
            />
          </div>

          <div className="palette-row" aria-label="Palettes prêtes à l’emploi">
            {QR_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                className={`palette-swatch ${
                  settings.foreground === preset.foreground &&
                  settings.background === preset.background
                    ? 'is-active'
                    : ''
                }`}
                style={{
                  background:
                    preset.foreground2 && settings.gradient
                      ? undefined
                      : preset.background,
                }}
                onClick={() =>
                  applyPreset(preset.foreground, preset.background, preset.foreground2)
                }
                title={preset.name}
                aria-label={`Palette ${preset.name}`}
              >
                <span
                  style={{
                    background: preset.foreground2
                      ? `linear-gradient(135deg, ${preset.foreground}, ${preset.foreground2})`
                      : preset.foreground,
                  }}
                />
              </button>
            ))}
            <span className="palette-label">Palettes</span>
          </div>

          <div className="field-row color-row">
            <ColorField
              label="Modules"
              value={settings.foreground}
              onChange={(value) => patchSettings('foreground', value)}
            />
            <ColorField
              label="Fond"
              value={settings.background}
              onChange={(value) => patchSettings('background', value)}
            />
          </div>

          <Toggle
            label="Dégradé"
            description="Deux teintes sur les modules et les yeux."
            checked={settings.gradient}
            onChange={(value) => patchSettings('gradient', value)}
          />
          {settings.gradient ? (
            <ColorField
              label="Seconde teinte"
              value={settings.foreground2}
              onChange={(value) => patchSettings('foreground2', value)}
            />
          ) : null}
          {foregroundContrast < 4.5 || colorsReversed ? (
            <p className="form-alert form-alert--soft">
              <AlertTriangle size={14} />
              {colorsReversed
                ? 'Les modules sont plus clairs que le fond : certains lecteurs refusent les QR inversés.'
                : 'Contraste faible : gardez des modules sombres sur un fond clair pour garantir le scan.'}
            </p>
          ) : null}

          <div className="logo-block">
            <div className="field-label-row">
              <span className="field-label">Logo central</span>
              <span className="field-aside">Optionnel · 2 Mo max</span>
            </div>
            {logo ? (
              <div className="logo-current">
                <img src={logo.dataUrl} alt="" />
                <span className="logo-copy">
                  <strong>{logo.name}</strong>
                  <span>Correction H recommandée · active</span>
                </span>
                <button
                  type="button"
                  className="icon-button icon-button--small"
                  onClick={() => setLogo(null)}
                  aria-label="Retirer le logo"
                  title="Retirer le logo"
                >
                  <X size={15} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="upload-zone"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={20} strokeWidth={1.8} />
                <span>
                  <strong>Importer un logo</strong>
                  <small>PNG, JPG ou SVG · fond transparent conseillé</small>
                </span>
              </button>
            )}
            <input
              ref={fileInputRef}
              className="visually-hidden"
              type="file"
              aria-label="Importer un logo pour le QR code"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) handleLogo(file)
                event.target.value = ''
              }}
            />
            {logo ? (
              <p className="field-help">
                Un logo réduit la surface lisible : testez toujours le code avant impression.
              </p>
            ) : null}
          </div>
        </div>

        <div className="section-head">
          <span className="section-number">04</span>
          <h3>Robustesse</h3>
          <span className="section-fill" />
          <span className="section-meta">Correction {settings.errorCorrection}</span>
        </div>

        <div className="design-card">
          <ChoiceGroup
            label="Correction d’erreur"
            value={settings.errorCorrection}
            onChange={(value) => patchSettings('errorCorrection', value)}
            compact
            options={[
              { value: 'L', label: 'L · 7 %' },
              { value: 'M', label: 'M · 15 %' },
              { value: 'Q', label: 'Q · 25 %' },
              { value: 'H', label: 'H · 30 %' },
            ]}
          />
          <ChoiceGroup
            label="Marge blanche"
            value={String(settings.margin)}
            onChange={(value) => patchSettings('margin', Number(value))}
            compact
            options={[
              { value: '2', label: '2 modules' },
              { value: '4', label: '4 modules' },
              { value: '6', label: '6 modules' },
            ]}
          />
          {settings.margin < 4 ? (
            <p className="form-alert form-alert--soft">
              <AlertTriangle size={14} />
              Une marge de 4 modules est recommandée pour garantir le scan.
            </p>
          ) : null}
          <p className="inline-note">
            <ShieldCheck size={14} />
            Le niveau Q résiste aux salissures. Le niveau H est idéal avec un logo.
          </p>
        </div>
      </section>

      <aside className="stage" aria-label="Aperçu du QR code">
        <div className="stage-head">
          <div>
            <span className="eyebrow eyebrow--light">Aperçu en direct</span>
            <h2>Votre code, prêt à scanner.</h2>
          </div>
          <span className="live-badge">
            <span className="live-dot" />
            Actif
          </span>
        </div>

        <div className="paper">
          <div className="paper-top">
            <span>QR / {form.kind.toUpperCase()}</span>
            <span>{symbol ? `VERSION ${formatVersion}` : 'EN ATTENTE'}</span>
          </div>

          <div className="code-well">
            {symbol ? (
              <canvas
                ref={canvasRef}
                className="qr-canvas"
                aria-label={`QR code ${payload.label}`}
              >
                Votre navigateur ne prend pas en charge le canvas.
              </canvas>
            ) : (
              <div className="preview-empty">
                <span className="preview-empty-icon">
                  <QrCode size={30} strokeWidth={1.5} />
                </span>
                <strong>En attente de contenu</strong>
                <p>{contentError ?? 'Complétez le formulaire pour générer votre QR code.'}</p>
              </div>
            )}
          </div>

          <div className="paper-foot">
            <span className="paper-label">{payload.valid ? payload.label : 'Aucun contenu'}</span>
            <span className="paper-bytes">{payload.bytes} o</span>
          </div>
        </div>

        <div className="stage-stats">
          <div>
            <span>Correction</span>
            <strong>{symbol ? settings.errorCorrection : '—'}</strong>
          </div>
          <div>
            <span>Version</span>
            <strong>{formatVersion}</strong>
          </div>
          <div>
            <span>Modules</span>
            <strong>{moduleCount}</strong>
          </div>
          <div>
            <span>Densité</span>
            <strong>{density}</strong>
          </div>
        </div>

        <div className="export-block">
          <div className="export-top">
            <span className="export-title">
              <Download size={15} />
              Exporter
            </span>
            <label className="size-picker">
              <span>Taille PNG</span>
              <select
                value={exportSize}
                onChange={(event) => setExportSize(Number(event.target.value))}
              >
                {EXPORT_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size} px
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="export-actions">
            <button
              type="button"
              className="button button--primary"
              onClick={handleDownloadPng}
              disabled={!symbol || busy !== null}
            >
              {busy === 'png' ? <span className="spinner" /> : <Download size={16} />}
              Télécharger PNG
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={handleDownloadSvg}
              disabled={!symbol || busy !== null}
            >
              <Download size={15} />
              SVG
            </button>
            <button
              type="button"
              className="button button--icon"
              onClick={handleCopy}
              disabled={!symbol || busy !== null}
              aria-label="Copier le QR code en image"
              title="Copier l’image"
            >
              {busy === 'copy' ? <span className="spinner" /> : <Copy size={16} />}
            </button>
          </div>
          <p className="export-note">
            <Check size={13} />
            PNG haute définition ou SVG vectoriel, sans filigrane.
          </p>
        </div>

        <div className="stage-tip">
          <ShieldCheck size={16} strokeWidth={1.9} />
          <p>
            <strong>Bon réflexe.</strong> Testez le code sur deux téléphones avant de
            l’imprimer. La marge blanche fait partie du code : ne la rognez pas.
          </p>
        </div>
      </aside>
    </div>
  )
}
