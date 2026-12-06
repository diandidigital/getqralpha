import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Header } from './components/Header'
import { ModeTabs, type GeneratorMode } from './components/ModeTabs'
import { QrStudio } from './components/QrStudio'
import { HistoryPanel } from './components/HistoryPanel'
import { copyText } from './lib/download'
import {
  addHistoryEntry,
  type HistoryEntry,
  type HistoryMode,
} from './lib/history'
import { GITHUB_URL } from './lib/config'

const BarcodeStudio = lazy(() =>
  import('./components/BarcodeStudio').then((module) => ({
    default: module.BarcodeStudio,
  })),
)

export default function App() {
  const [mode, setMode] = useState<GeneratorMode>('qr')
  const [barcodeLoaded, setBarcodeLoaded] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  const notify = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 3200)
  }, [])

  const addExport = useCallback((modeOfEntry: HistoryMode, label: string, value: string) => {
    setHistory((previous) =>
      addHistoryEntry(previous, { mode: modeOfEntry, label, value }),
    )
  }, [])

  const handleQrExport = useCallback(
    (label: string, value: string) => addExport('qr', label, value),
    [addExport],
  )
  const handleBarcodeExport = useCallback(
    (label: string, value: string) => addExport('barcode', label, value),
    [addExport],
  )

  async function copyHistoryEntry(entry: HistoryEntry) {
    try {
      await copyText(entry.value)
      notify('Contenu encodé copié dans le presse-papiers.')
    } catch {
      notify('Copie impossible dans ce navigateur.')
    }
  }

  return (
    <div className="app">
      <Header />

      <main className="app-main">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">
              Générateur de codes <span className="eyebrow-separator">·</span> édition 01
            </span>
            <h1>
              Un code.
              <br />
              <em>Toutes les formes.</em>
            </h1>
          </div>
          <div className="hero-aside">
            <p>
              QR codes, EAN, Code 128, Data Matrix, PDF417. Composez, personnalisez et
              exportez en PNG ou SVG — sans serveur, sans compte, sans compromis.
            </p>
            <div className="hero-stats">
              <div>
                <strong>09</strong>
                <span>usages QR</span>
              </div>
              <div>
                <strong>12</strong>
                <span>symbologies</span>
              </div>
              <div>
                <strong>00</strong>
                <span>donnée envoyée</span>
              </div>
            </div>
          </div>
        </section>

        <ModeTabs
          mode={mode}
          onChange={(nextMode) => {
            if (nextMode === 'barcode') setBarcodeLoaded(true)
            setMode(nextMode)
          }}
        />

        <div hidden={mode !== 'qr'}>
          <QrStudio notify={notify} onExported={handleQrExport} />
        </div>
        <div hidden={mode !== 'barcode'}>
          {barcodeLoaded ? (
            <Suspense
              fallback={
                <div className="studio-loading" role="status">
                  <span className="spinner spinner--dark" />
                  Chargement de l’atelier codes-barres…
                </div>
              }
            >
              <BarcodeStudio notify={notify} onExported={handleBarcodeExport} />
            </Suspense>
          ) : null}
        </div>

        <HistoryPanel
          entries={history}
          onCopy={copyHistoryEntry}
          onClear={() => {
            setHistory([])
            notify('Historique effacé.')
          }}
        />
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <strong>GetQR Alpha</strong>
          <span>Des codes bien faits, depuis votre navigateur.</span>
        </div>
        <div className="footer-meta">
          <span className="footer-dot" aria-hidden="true" />
          <span>Aucun pistage</span>
          <span className="footer-separator">/</span>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">
            Code source · MIT
          </a>
        </div>
      </footer>

      <div className={`toast ${toast ? 'is-visible' : ''}`} role="status" aria-live="polite">
        <CheckCircle2 size={17} />
        <span>{toast}</span>
      </div>
    </div>
  )
}
