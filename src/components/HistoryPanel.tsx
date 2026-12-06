import { Barcode, Clock3, Copy, QrCode, Trash2 } from 'lucide-react'
import type { HistoryEntry } from '../lib/history'
import { formatHistoryTime } from '../lib/history'

interface HistoryPanelProps {
  entries: HistoryEntry[]
  onCopy: (entry: HistoryEntry) => void
  onClear: () => void
}

export function HistoryPanel({ entries, onCopy, onClear }: HistoryPanelProps) {
  return (
    <section className="history" aria-labelledby="history-title">
      <div className="history-head">
        <div className="history-heading">
          <Clock3 size={16} strokeWidth={2} />
          <h2 id="history-title">Exports de la session</h2>
          <span className="history-count">{entries.length}/8</span>
        </div>
        {entries.length > 0 ? (
          <button type="button" className="text-button" onClick={onClear}>
            <Trash2 size={13} />
            Effacer
          </button>
        ) : null}
      </div>

      {entries.length === 0 ? (
        <p className="history-empty">
          Vos exports de cette session apparaîtront ici, prêts à être copiés à nouveau.
          L’historique reste en mémoire et disparaît à la fermeture de l’onglet.
        </p>
      ) : (
        <div className="history-list">
          {entries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className="history-card"
              onClick={() => onCopy(entry)}
              title="Copier le contenu encodé"
            >
              <span className={`history-icon history-icon--${entry.mode}`}>
                {entry.mode === 'qr' ? (
                  <QrCode size={16} strokeWidth={2} />
                ) : (
                  <Barcode size={16} strokeWidth={2} />
                )}
              </span>
              <span className="history-copy">
                <span className="history-label">{entry.label}</span>
                <span className="history-value">{entry.value}</span>
              </span>
              <span className="history-time">{formatHistoryTime(entry.createdAt)}</span>
              <Copy className="history-copy-icon" size={14} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
