export type HistoryMode = 'qr' | 'barcode'

export interface HistoryEntry {
  id: string
  mode: HistoryMode
  label: string
  value: string
  createdAt: number
}

const MAX_ENTRIES = 8

export function addHistoryEntry(
  entries: HistoryEntry[],
  entry: Omit<HistoryEntry, 'id' | 'createdAt'>,
): HistoryEntry[] {
  const next: HistoryEntry = {
    ...entry,
    id: `${entry.mode}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
  }
  return [next, ...entries].slice(0, MAX_ENTRIES)
}

export function formatHistoryTime(timestamp: number): string {
  const delta = Date.now() - timestamp
  const minutes = Math.floor(delta / 60_000)
  if (minutes < 1) return 'à l’instant'
  if (minutes < 60) return `il y a ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `il y a ${hours} h`
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(timestamp)
}
