import { describe, expect, it } from 'vitest'
import {
  BARCODE_FORMATS,
  DEFAULT_BARCODE_SETTINGS,
  barcodeFilename,
  buildBarcodeOptions,
  createBarcodeDrafts,
  eanCheckDigit,
  getBarcodeFormat,
  validateBarcode,
} from './barcode'

describe('validateBarcode', () => {
  it('valide tous les exemples proposés', () => {
    for (const format of BARCODE_FORMATS) {
      const result = validateBarcode(format.id, format.placeholder)
      expect(result.valid, `${format.name} : ${result.error}`).toBe(true)
    }
  })

  it('calcule la clé EAN-13 et la retire du texte encodé', () => {
    expect(eanCheckDigit('376012345678')).toBe(4)
    const result = validateBarcode('ean13', '3760123456784')
    expect(result.valid).toBe(true)
    expect(result.text).toBe('376012345678')
    expect(result.note).toContain('4')
  })

  it('refuse une clé EAN-13 incorrecte', () => {
    const result = validateBarcode('ean13', '3760123456789')
    expect(result.valid).toBe(false)
    expect(result.error).toContain('Clé de contrôle invalide')
  })

  it('vérifie la clé EAN-8', () => {
    expect(eanCheckDigit('1234567')).toBe(0)
    expect(validateBarcode('ean8', '12345670').valid).toBe(true)
  })

  it('met le Code 39 en majuscules et rejette les minuscules non convertibles', () => {
    const upper = validateBarcode('code39', 'getqr-2026')
    expect(upper.valid).toBe(true)
    expect(upper.text).toBe('GETQR-2026')
    expect(upper.note).toContain('majuscules')

    const invalid = validateBarcode('code39', 'abc_123')
    expect(invalid.valid).toBe(false)
  })

  it('exige un nombre pair de chiffres pour l’ITF', () => {
    expect(validateBarcode('interleaved2of5', '12345').valid).toBe(false)
    expect(validateBarcode('interleaved2of5', '123456').valid).toBe(true)
  })

  it('ajoute les délimiteurs Codabar si nécessaire', () => {
    const result = validateBarcode('codabar', '123456')
    expect(result.valid).toBe(true)
    expect(result.text).toBe('A123456A')
  })

  it('rejette un délimiteur Codabar orphelin', () => {
    const result = validateBarcode('codabar', 'A123456')
    expect(result.valid).toBe(false)
  })

  it('refuse un contenu non ASCII en Code 128', () => {
    expect(validateBarcode('code128', 'Café').valid).toBe(false)
  })
})

describe('buildBarcodeOptions', () => {
  it('mappe les noms bwip-js spécifiques', () => {
    expect(buildBarcodeOptions('codabar', 'A123B', DEFAULT_BARCODE_SETTINGS).bcid).toBe(
      'rationalizedCodabar',
    )
    expect(buildBarcodeOptions('aztec', 'ABC', DEFAULT_BARCODE_SETTINGS).bcid).toBe('azteccode')
    expect(buildBarcodeOptions('ean13', '376012345678', DEFAULT_BARCODE_SETTINGS).bcid).toBe(
      'ean13',
    )
  })

  it('réserve de la place au texte sous les barres', () => {
    const options = buildBarcodeOptions('code128', 'ABC', DEFAULT_BARCODE_SETTINGS)
    expect(options.includetext).toBe(true)
    expect(options.paddingbottom).toBeGreaterThan(DEFAULT_BARCODE_SETTINGS.quietZone)
    expect(options.textyoffset).toBeLessThan(0)
  })

  it('désactive le texte des symboles matriciels', () => {
    const options = buildBarcodeOptions('datamatrix', 'ABC', DEFAULT_BARCODE_SETTINGS)
    expect(options.includetext).toBe(false)
    expect(options.height).toBeUndefined()
  })
})

describe('barcode helpers', () => {
  it('fournit un exemple pour chaque format', () => {
    const drafts = createBarcodeDrafts()
    for (const format of BARCODE_FORMATS) {
      expect(drafts[format.id]).toBe(format.placeholder)
    }
  })

  it('retombe sur le Code 128 pour un format inconnu', () => {
    expect(getBarcodeFormat('inconnu' as never).name).toBe('Code 128')
  })

  it('produit un nom de fichier propre', () => {
    expect(barcodeFilename('ean13', '376012345678')).toBe('code-barres-ean13-376012345678')
  })
})
