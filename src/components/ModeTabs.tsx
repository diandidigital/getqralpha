import { Barcode, QrCode } from 'lucide-react'

export type GeneratorMode = 'qr' | 'barcode'

interface ModeTabsProps {
  mode: GeneratorMode
  onChange: (mode: GeneratorMode) => void
}

export function ModeTabs({ mode, onChange }: ModeTabsProps) {
  return (
    <div className="mode-bar">
      <div className="mode-switch" role="group" aria-label="Type de code à générer">
        <button
          type="button"
          aria-pressed={mode === 'qr'}
          className={`mode-tab ${mode === 'qr' ? 'is-active' : ''}`}
          onClick={() => onChange('qr')}
        >
          <QrCode size={17} strokeWidth={2.2} />
          <span>QR Code</span>
          <span className="mode-count">09</span>
        </button>
        <button
          type="button"
          aria-pressed={mode === 'barcode'}
          className={`mode-tab ${mode === 'barcode' ? 'is-active' : ''}`}
          onClick={() => onChange('barcode')}
        >
          <Barcode size={17} strokeWidth={2.2} />
          <span>Code-barres</span>
          <span className="mode-count">12</span>
        </button>
      </div>
      <p className="mode-note">
        <span className="note-dot" aria-hidden="true" />
        Génération instantanée dans votre navigateur
      </p>
    </div>
  )
}
