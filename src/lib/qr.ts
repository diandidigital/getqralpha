export type QrKind =
  | 'text'
  | 'url'
  | 'wifi'
  | 'email'
  | 'phone'
  | 'sms'
  | 'vcard'
  | 'geo'
  | 'event'

export type WifiSecurity = 'WPA' | 'WEP' | 'nopass'

export interface QrForm {
  kind: QrKind
  text: string
  url: string
  wifiSsid: string
  wifiPassword: string
  wifiSecurity: WifiSecurity
  wifiHidden: boolean
  emailTo: string
  emailSubject: string
  emailBody: string
  phone: string
  smsPhone: string
  smsMessage: string
  firstName: string
  lastName: string
  organisation: string
  jobTitle: string
  vcardPhone: string
  vcardEmail: string
  website: string
  address: string
  note: string
  latitude: string
  longitude: string
  eventTitle: string
  eventLocation: string
  eventStart: string
  eventEnd: string
  eventDescription: string
}

export interface QrPayload {
  valid: boolean
  value: string
  label: string
  summary: string
  error?: string
  bytes: number
}

export interface QrSettings {
  errorCorrection: 'L' | 'M' | 'Q' | 'H'
  margin: number
  dotStyle: 'square' | 'rounded' | 'dots'
  eyeStyle: 'square' | 'rounded' | 'circle'
  foreground: string
  background: string
  gradient: boolean
  foreground2: string
}

export type QRCodeColorPreset = {
  name: string
  foreground: string
  background: string
  foreground2?: string
}

export const QR_KINDS: Array<{
  id: QrKind
  label: string
  short: string
}> = [
  { id: 'text', label: 'Texte libre', short: 'Texte' },
  { id: 'url', label: 'Lien web', short: 'Lien' },
  { id: 'wifi', label: 'Réseau Wi-Fi', short: 'Wi-Fi' },
  { id: 'email', label: 'E-mail', short: 'E-mail' },
  { id: 'phone', label: 'Téléphone', short: 'Tél.' },
  { id: 'sms', label: 'SMS', short: 'SMS' },
  { id: 'vcard', label: 'Carte de visite', short: 'Contact' },
  { id: 'geo', label: 'Coordonnées GPS', short: 'Lieu' },
  { id: 'event', label: 'Événement', short: 'Agenda' },
]

export const QR_PRESETS: QRCodeColorPreset[] = [
  { name: 'Encre', foreground: '#171814', background: '#ffffff' },
  { name: 'Argile', foreground: '#c8401b', background: '#fff8f1' },
  { name: 'Forêt', foreground: '#174d3b', background: '#f2f7ed' },
  { name: 'Terre', foreground: '#5a2a1c', background: '#fff7eb' },
  { name: 'Cobalt', foreground: '#173a8a', background: '#f5f7ff' },
  { name: 'Prune', foreground: '#5b1f5f', background: '#fff5fb' },
]

export const DEFAULT_QR_SETTINGS: QrSettings = {
  errorCorrection: 'Q',
  margin: 4,
  dotStyle: 'rounded',
  eyeStyle: 'rounded',
  foreground: '#171814',
  background: '#ffffff',
  gradient: false,
  foreground2: '#c8401b',
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function toDateTimeInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`
}

export function createDefaultQrForm(): QrForm {
  const start = new Date()
  start.setDate(start.getDate() + 7)
  start.setHours(18, 0, 0, 0)
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000)

  return {
    kind: 'url',
    text: 'Bonjour ! Scannez-moi pour découvrir GetQR Alpha.',
    url: 'https://github.com/diandidigital/getqralpha',
    wifiSsid: 'GetQR Alpha',
    wifiPassword: 'scannez-moi',
    wifiSecurity: 'WPA',
    wifiHidden: false,
    emailTo: 'hello@getqralpha.app',
    emailSubject: 'Bonjour depuis GetQR Alpha',
    emailBody: 'Votre message ici…',
    phone: '+225 07 00 00 00 00',
    smsPhone: '+225 07 00 00 00 00',
    smsMessage: 'Bonjour ! Je vous contacte après avoir scanné votre QR code.',
    firstName: 'Awa',
    lastName: 'Koné',
    organisation: 'Studio Alpha',
    jobTitle: 'Directrice artistique',
    vcardPhone: '+225 07 00 00 00 00',
    vcardEmail: 'awa@studio-alpha.ci',
    website: 'https://getqralpha.app',
    address: 'Abidjan, Côte d’Ivoire',
    note: 'Rencontré·e lors du salon du design.',
    latitude: '5.3167',
    longitude: '-4.0333',
    eventTitle: 'Lancement de GetQR Alpha',
    eventLocation: 'Abidjan, Côte d’Ivoire',
    eventStart: toDateTimeInput(start),
    eventEnd: toDateTimeInput(end),
    eventDescription: 'Une soirée pour célébrer des codes bien faits.',
  }
}

function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1')
}

function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
}

function escapeICal(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

function normalizeUrl(input: string): string | null {
  const raw = input.trim()
  if (!raw) return null
  const candidate = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(raw) ? raw : `https://${raw}`
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    return parsed.toString()
  } catch {
    return null
  }
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
}

function toICalDate(value: string): string | null {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

function makeSummary(value: string): string {
  return value.replace(/\r?\n/g, ' ').trim()
}

function payload(
  valid: boolean,
  value: string,
  label: string,
  error?: string,
): QrPayload {
  return {
    valid,
    value,
    label,
    summary: makeSummary(value),
    error,
    bytes: new TextEncoder().encode(value).length,
  }
}

export function buildQrPayload(form: QrForm): QrPayload {
  switch (form.kind) {
    case 'text': {
      const value = form.text.trim()
      if (!value) return payload(false, '', 'Texte', 'Saisissez le texte à encoder.')
      return payload(true, value, 'Texte libre')
    }

    case 'url': {
      const value = normalizeUrl(form.url)
      if (!value) {
        return payload(false, '', 'Lien', 'Saisissez une adresse web valide (http ou https).')
      }
      return payload(true, value, 'Lien web')
    }

    case 'wifi': {
      const ssid = form.wifiSsid.trim()
      if (!ssid) return payload(false, '', 'Wi-Fi', 'Le nom du réseau est obligatoire.')
      const password = form.wifiPassword
      if (form.wifiSecurity !== 'nopass' && !password) {
        return payload(false, '', 'Wi-Fi', 'Saisissez le mot de passe du réseau.')
      }
      const parts = [`WIFI:T:${form.wifiSecurity};S:${escapeWifi(ssid)};`]
      if (form.wifiSecurity !== 'nopass') parts.push(`P:${escapeWifi(password)};`)
      if (form.wifiHidden) parts.push('H:true;')
      parts.push(';')
      return payload(true, parts.join(''), `Wi-Fi · ${ssid}`)
    }

    case 'email': {
      const to = form.emailTo.trim()
      if (!isEmail(to)) {
        return payload(false, '', 'E-mail', 'Saisissez une adresse e-mail valide.')
      }
      const params: string[] = []
      if (form.emailSubject.trim()) {
        params.push(`subject=${encodeURIComponent(form.emailSubject.trim())}`)
      }
      if (form.emailBody.trim()) {
        params.push(`body=${encodeURIComponent(form.emailBody.trim())}`)
      }
      const query = params.join('&')
      return payload(true, `mailto:${to}${query ? `?${query}` : ''}`, `E-mail · ${to}`)
    }

    case 'phone': {
      const phone = form.phone.trim()
      if (!phone) return payload(false, '', 'Téléphone', 'Saisissez un numéro de téléphone.')
      return payload(true, `tel:${phone.replace(/\s+/g, '')}`, `Téléphone · ${phone}`)
    }

    case 'sms': {
      const phone = form.smsPhone.trim()
      if (!phone) return payload(false, '', 'SMS', 'Saisissez un numéro de téléphone.')
      const message = form.smsMessage.trim()
      return payload(
        true,
        `SMSTO:${phone.replace(/\s+/g, '')}:${message}`,
        `SMS · ${phone}`,
      )
    }

    case 'vcard': {
      const first = form.firstName.trim()
      const last = form.lastName.trim()
      if (!first && !last) {
        return payload(false, '', 'Contact', 'Indiquez au moins un prénom ou un nom.')
      }
      const fullName = [first, last].filter(Boolean).join(' ')
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${escapeVCard(last)};${escapeVCard(first)};;;`,
        `FN:${escapeVCard(fullName)}`,
      ]
      if (form.organisation.trim()) lines.push(`ORG:${escapeVCard(form.organisation.trim())}`)
      if (form.jobTitle.trim()) lines.push(`TITLE:${escapeVCard(form.jobTitle.trim())}`)
      if (form.vcardPhone.trim()) lines.push(`TEL;TYPE=CELL:${form.vcardPhone.trim()}`)
      if (form.vcardEmail.trim()) lines.push(`EMAIL:${form.vcardEmail.trim()}`)
      if (form.website.trim()) lines.push(`URL:${form.website.trim()}`)
      if (form.address.trim()) lines.push(`ADR;TYPE=WORK:;;${escapeVCard(form.address.trim())};;;;`)
      if (form.note.trim()) lines.push(`NOTE:${escapeVCard(form.note.trim())}`)
      lines.push('END:VCARD')
      return payload(true, lines.join('\n'), `Contact · ${fullName}`)
    }

    case 'geo': {
      const latitude = Number(form.latitude.replace(',', '.'))
      const longitude = Number(form.longitude.replace(',', '.'))
      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return payload(
          false,
          '',
          'Lieu',
          'Utilisez une latitude entre -90 et 90 et une longitude entre -180 et 180.',
        )
      }
      return payload(
        true,
        `geo:${latitude.toFixed(6)},${longitude.toFixed(6)}`,
        'Coordonnées GPS',
      )
    }

    case 'event': {
      const title = form.eventTitle.trim()
      if (!title) return payload(false, '', 'Événement', 'Donnez un titre à l’événement.')
      const start = toICalDate(form.eventStart)
      if (!start) return payload(false, '', 'Événement', 'La date de début est invalide.')
      const end = form.eventEnd ? toICalDate(form.eventEnd) : null
      if (form.eventEnd && !end) {
        return payload(false, '', 'Événement', 'La date de fin est invalide.')
      }
      if (end && new Date(form.eventEnd) <= new Date(form.eventStart)) {
        return payload(false, '', 'Événement', 'La fin doit être postérieure au début.')
      }
      const stamp = toICalDate(new Date().toISOString()) ?? start
      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//GetQR Alpha//FR',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        `UID:getqralpha-${Date.now()}@local`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${start}`,
      ]
      if (end) lines.push(`DTEND:${end}`)
      lines.push(`SUMMARY:${escapeICal(title)}`)
      if (form.eventLocation.trim()) lines.push(`LOCATION:${escapeICal(form.eventLocation.trim())}`)
      if (form.eventDescription.trim()) {
        lines.push(`DESCRIPTION:${escapeICal(form.eventDescription.trim())}`)
      }
      lines.push('END:VEVENT', 'END:VCALENDAR')
      return payload(true, lines.join('\r\n'), `Agenda · ${title}`)
    }
  }
}

export function getQrKindLabel(kind: QrKind): string {
  return QR_KINDS.find((item) => item.id === kind)?.label ?? kind
}

export function estimateQrDensity(bytes: number): 'faible' | 'moyenne' | 'élevée' {
  if (bytes < 180) return 'faible'
  if (bytes < 700) return 'moyenne'
  return 'élevée'
}
