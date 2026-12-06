import { describe, expect, it } from 'vitest'
import {
  buildQrPayload,
  createDefaultQrForm,
  DEFAULT_QR_SETTINGS,
  estimateQrDensity,
  getQrKindLabel,
  type QrForm,
} from './qr'

function form(overrides: Partial<QrForm> = {}): QrForm {
  return { ...createDefaultQrForm(), ...overrides }
}

describe('buildQrPayload', () => {
  it('normalise une URL sans protocole', () => {
    const result = buildQrPayload(form({ kind: 'url', url: 'github.com/diandidigital/getqralpha' }))
    expect(result.valid).toBe(true)
    expect(result.value).toBe('https://github.com/diandidigital/getqralpha')
  })

  it('refuse une URL invalide', () => {
    const result = buildQrPayload(form({ kind: 'url', url: 'javascript:alert(1)' }))
    expect(result.valid).toBe(false)
    expect(result.error).toContain('adresse web valide')
  })

  it('encode un réseau Wi-Fi avec échappement', () => {
    const result = buildQrPayload(
      form({
        kind: 'wifi',
        wifiSsid: 'Café;Maison',
        wifiPassword: 'mot:de;pass\\test',
        wifiSecurity: 'WPA',
        wifiHidden: true,
      }),
    )
    expect(result.valid).toBe(true)
    expect(result.value).toBe(
      'WIFI:T:WPA;S:Café\\;Maison;P:mot\\:de\\;pass\\\\test;H:true;;',
    )
  })

  it('accepte un réseau Wi-Fi ouvert sans mot de passe', () => {
    const result = buildQrPayload(
      form({ kind: 'wifi', wifiSsid: 'Invités', wifiPassword: '', wifiSecurity: 'nopass' }),
    )
    expect(result.valid).toBe(true)
    expect(result.value).toBe('WIFI:T:nopass;S:Invités;;')
  })

  it('encode les espaces mailto avec %20', () => {
    const result = buildQrPayload(
      form({
        kind: 'email',
        emailTo: 'hello@example.com',
        emailSubject: 'Bonjour à tous',
        emailBody: 'Message avec espaces',
      }),
    )
    expect(result.valid).toBe(true)
    expect(result.value).toContain('subject=Bonjour%20%C3%A0%20tous')
    expect(result.value).toContain('body=Message%20avec%20espaces')
  })

  it('construit une vCard 3.0 complète et échappée', () => {
    const result = buildQrPayload(
      form({
        kind: 'vcard',
        firstName: 'Awa',
        lastName: 'Koné',
        organisation: 'Studio;Alpha',
        note: 'Ligne 1\nLigne 2',
      }),
    )
    expect(result.valid).toBe(true)
    expect(result.value).toContain('BEGIN:VCARD\nVERSION:3.0')
    expect(result.value).toContain('N:Koné;Awa;;;')
    expect(result.value).toContain('ORG:Studio\\;Alpha')
    expect(result.value).toContain('NOTE:Ligne 1\\nLigne 2')
    expect(result.value).toContain('END:VCARD')
  })

  it('nettoie les espaces d’un numéro de téléphone', () => {
    const result = buildQrPayload(form({ kind: 'phone', phone: '+225 07 00 00 00 00' }))
    expect(result.valid).toBe(true)
    expect(result.value).toBe('tel:+2250700000000')
  })

  it('encode un SMS prérempli', () => {
    const result = buildQrPayload(
      form({ kind: 'sms', smsPhone: '+225 07 00 00 00 00', smsMessage: 'Bonjour !' }),
    )
    expect(result.valid).toBe(true)
    expect(result.value).toBe('SMSTO:+2250700000000:Bonjour !')
  })

  it('valide les coordonnées GPS', () => {
    const valid = buildQrPayload(form({ kind: 'geo', latitude: '5.3167', longitude: '-4.0333' }))
    expect(valid.valid).toBe(true)
    expect(valid.value).toBe('geo:5.316700,-4.033300')

    const invalid = buildQrPayload(form({ kind: 'geo', latitude: '200', longitude: '0' }))
    expect(invalid.valid).toBe(false)
  })

  it('refuse un événement dont la fin précède le début', () => {
    const result = buildQrPayload(
      form({
        kind: 'event',
        eventStart: '2026-12-10T18:00',
        eventEnd: '2026-12-10T17:00',
      }),
    )
    expect(result.valid).toBe(false)
    expect(result.error).toContain('postérieure')
  })

  it('produit un événement iCalendar valide', () => {
    const result = buildQrPayload(
      form({
        kind: 'event',
        eventTitle: 'Lancement',
        eventStart: '2026-12-10T18:00',
        eventEnd: '2026-12-10T20:00',
      }),
    )
    const expectedStart = new Date('2026-12-10T18:00')
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z')
    expect(result.valid).toBe(true)
    expect(result.value).toContain('BEGIN:VCALENDAR')
    expect(result.value).toContain('SUMMARY:Lancement')
    expect(result.value).toContain(`DTSTART:${expectedStart}`)
    expect(result.value).toContain('END:VCALENDAR')
  })

  it('refuse un texte vide', () => {
    const result = buildQrPayload(form({ kind: 'text', text: '   ' }))
    expect(result.valid).toBe(false)
  })
})

describe('QR helpers', () => {
  it('expose un label lisible par type', () => {
    expect(getQrKindLabel('wifi')).toBe('Réseau Wi-Fi')
    expect(getQrKindLabel('vcard')).toBe('Carte de visite')
  })

  it('estime la densité à partir du poids UTF-8', () => {
    expect(estimateQrDensity(40)).toBe('faible')
    expect(estimateQrDensity(300)).toBe('moyenne')
    expect(estimateQrDensity(2000)).toBe('élevée')
  })

  it('définit des réglages sûrs par défaut', () => {
    expect(DEFAULT_QR_SETTINGS.margin).toBe(4)
    expect(DEFAULT_QR_SETTINGS.errorCorrection).toBe('Q')
  })
})
