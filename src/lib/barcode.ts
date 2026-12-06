export interface BarcodeRenderOptions {
  bcid: string
  text: string
  scale: number
  barcolor: string
  backgroundcolor: string
  textcolor: string
  paddingwidth: number
  paddingheight: number
  paddingbottom?: number
  includetext: boolean
  textxalign: 'center'
  textsize: number
  textyoffset?: number
  height?: number
}

export type BarcodeFormatId =
  | 'code128'
  | 'code39'
  | 'ean13'
  | 'ean8'
  | 'upca'
  | 'upce'
  | 'itf14'
  | 'interleaved2of5'
  | 'codabar'
  | 'datamatrix'
  | 'pdf417'
  | 'aztec'

export type BarcodeDimension = '1D' | '2D'

export interface BarcodeFormat {
  id: BarcodeFormatId
  name: string
  dimension: BarcodeDimension
  description: string
  placeholder: string
  hint: string
}

const BWIP_BCID_OVERRIDES: Partial<Record<BarcodeFormatId, string>> = {
  codabar: 'rationalizedCodabar',
  aztec: 'azteccode',
}

export interface BarcodeSettings {
  heightMm: number
  scale: number
  includeText: boolean
  textSize: number
  barColor: string
  backgroundColor: string
  quietZone: number
}

export interface BarcodeCheck {
  valid: boolean
  text: string
  error?: string
  note?: string
}

export const BARCODE_FORMATS: BarcodeFormat[] = [
  {
    id: 'code128',
    name: 'Code 128',
    dimension: '1D',
    description: 'Le plus polyvalent : lettres, chiffres et ponctuation.',
    placeholder: 'GETQR-ALPHA-2026',
    hint: 'Caractères ASCII imprimables, jusqu’à 80 caractères.',
  },
  {
    id: 'code39',
    name: 'Code 39',
    dimension: '1D',
    description: 'Un classique industriel, lisible par presque tous les lecteurs.',
    placeholder: 'GETQR-2026',
    hint: 'Chiffres, majuscules et les symboles - . $ / + %.',
  },
  {
    id: 'ean13',
    name: 'EAN-13',
    dimension: '1D',
    description: 'Le standard des produits de grande consommation.',
    placeholder: '376012345678',
    hint: '12 chiffres : la clé de contrôle est calculée automatiquement.',
  },
  {
    id: 'ean8',
    name: 'EAN-8',
    dimension: '1D',
    description: 'Version compacte de l’EAN pour les petits emballages.',
    placeholder: '1234567',
    hint: '7 chiffres : la clé de contrôle est calculée automatiquement.',
  },
  {
    id: 'upca',
    name: 'UPC-A',
    dimension: '1D',
    description: 'Le standard nord-américain de la distribution.',
    placeholder: '03600029145',
    hint: '11 chiffres : la clé de contrôle est calculée automatiquement.',
  },
  {
    id: 'upce',
    name: 'UPC-E',
    dimension: '1D',
    description: 'UPC compressé pour les emballages de petite taille.',
    placeholder: '0123456',
    hint: '6 à 8 chiffres selon le système de numérotation.',
  },
  {
    id: 'itf14',
    name: 'ITF-14',
    dimension: '1D',
    description: 'Le code des cartons et des palettes logistiques.',
    placeholder: '1001234567890',
    hint: '13 chiffres : la clé de contrôle est calculée automatiquement.',
  },
  {
    id: 'interleaved2of5',
    name: 'ITF / I2of5',
    dimension: '1D',
    description: 'Compact et robuste pour les entrepôts et l’industrie.',
    placeholder: '1234567890',
    hint: 'Un nombre pair de chiffres (2 à 40).',
  },
  {
    id: 'codabar',
    name: 'Codabar',
    dimension: '1D',
    description: 'Apprécié des bibliothèques et des laboratoires.',
    placeholder: 'A123456789B',
    hint: 'Chiffres et - $ : / . +. Délimiteurs A, B, C ou D.',
  },
  {
    id: 'datamatrix',
    name: 'Data Matrix',
    dimension: '2D',
    description: 'Miniaturisable à l’extrême, parfait pour l’industrie.',
    placeholder: 'GETQR-ALPHA-MATRIX',
    hint: 'Jusqu’à 1 200 caractères, chiffres et texte.',
  },
  {
    id: 'pdf417',
    name: 'PDF417',
    dimension: '2D',
    description: 'Haute capacité, utilisé sur les cartes et documents.',
    placeholder: 'GETQR ALPHA / PDF417 / ABIDJAN / 2026',
    hint: 'Jusqu’à 1 500 caractères.',
  },
  {
    id: 'aztec',
    name: 'Aztec',
    dimension: '2D',
    description: 'Compact et tolérant, idéal sur les écrans et billets.',
    placeholder: 'GETQR-ALPHA-AZTEC',
    hint: 'Jusqu’à 1 000 caractères.',
  },
]

export const DEFAULT_BARCODE_SETTINGS: BarcodeSettings = {
  heightMm: 20,
  scale: 4,
  includeText: true,
  textSize: 12,
  barColor: '#171814',
  backgroundColor: '#ffffff',
  quietZone: 12,
}

export function createBarcodeDrafts(): Record<BarcodeFormatId, string> {
  return Object.fromEntries(
    BARCODE_FORMATS.map((format) => [format.id, format.placeholder]),
  ) as Record<BarcodeFormatId, string>
}

export function getBarcodeFormat(id: BarcodeFormatId): BarcodeFormat {
  return BARCODE_FORMATS.find((format) => format.id === id) ?? BARCODE_FORMATS[0]
}

export function eanCheckDigit(payload: string): number {
  let sum = 0
  let weight = 3
  for (let index = payload.length - 1; index >= 0; index -= 1) {
    sum += Number(payload[index]) * weight
    weight = weight === 3 ? 1 : 3
  }
  return (10 - (sum % 10)) % 10
}

function validateCheckedDigits(
  raw: string,
  dataLength: number,
  label: string,
): BarcodeCheck {
  if (!/^\d+$/.test(raw)) {
    return { valid: false, text: raw, error: `${label} n’accepte que des chiffres.` }
  }
  if (raw.length !== dataLength && raw.length !== dataLength + 1) {
    return {
      valid: false,
      text: raw,
      error: `Saisissez ${dataLength} chiffres (ou ${dataLength + 1} avec la clé).`,
    }
  }
  const payload = raw.slice(0, dataLength)
  const expected = eanCheckDigit(payload)
  if (raw.length === dataLength + 1 && Number(raw[dataLength]) !== expected) {
    return {
      valid: false,
      text: raw,
      error: `Clé de contrôle invalide : ${expected} attendu, ${raw[dataLength]} saisi.`,
    }
  }
  return {
    valid: true,
    text: payload,
    note: `Clé de contrôle calculée : ${expected}.`,
  }
}

export function validateBarcode(formatId: BarcodeFormatId, value: string): BarcodeCheck {
  const raw = value.trim()

  if (!raw) {
    return { valid: false, text: raw, error: 'Saisissez une valeur à encoder.' }
  }

  switch (formatId) {
    case 'code128': {
      if (raw.length > 80) {
        return { valid: false, text: raw, error: '80 caractères maximum pour le Code 128.' }
      }
      if (/[^\x20-\x7E]/.test(raw)) {
        return {
          valid: false,
          text: raw,
          error: 'Le Code 128 de cet outil accepte les caractères ASCII imprimables.',
        }
      }
      return { valid: true, text: raw }
    }

    case 'code39': {
      const normalized = raw.toUpperCase()
      if (!/^[0-9A-Z\-. $/+%]+$/.test(normalized)) {
        return {
          valid: false,
          text: normalized,
          error: 'Le Code 39 accepte les majuscules, les chiffres et - . $ / + %.',
        }
      }
      if (normalized.length > 40) {
        return { valid: false, text: normalized, error: '40 caractères maximum pour le Code 39.' }
      }
      return {
        valid: true,
        text: normalized,
        note: normalized === raw ? undefined : 'Le texte a été converti en majuscules.',
      }
    }

    case 'ean13':
      return validateCheckedDigits(raw, 12, 'L’EAN-13')

    case 'ean8':
      return validateCheckedDigits(raw, 7, 'L’EAN-8')

    case 'upca':
      return validateCheckedDigits(raw, 11, 'L’UPC-A')

    case 'itf14':
      return validateCheckedDigits(raw, 13, 'L’ITF-14')

    case 'upce': {
      if (!/^\d{6,8}$/.test(raw)) {
        return { valid: false, text: raw, error: 'L’UPC-E accepte 6 à 8 chiffres.' }
      }
      return { valid: true, text: raw }
    }

    case 'interleaved2of5': {
      if (!/^\d+$/.test(raw)) {
        return { valid: false, text: raw, error: 'L’ITF n’accepte que des chiffres.' }
      }
      if (raw.length % 2 !== 0) {
        return { valid: false, text: raw, error: 'Un nombre pair de chiffres est requis.' }
      }
      if (raw.length < 2 || raw.length > 40) {
        return { valid: false, text: raw, error: 'Utilisez entre 2 et 40 chiffres.' }
      }
      return { valid: true, text: raw }
    }

    case 'codabar': {
      const normalized = raw.toUpperCase()
      if (normalized.length > 40) {
        return { valid: false, text: normalized, error: '40 caractères maximum pour le Codabar.' }
      }
      const hasStart = /^[A-D]/.test(normalized)
      const hasEnd = /[A-D]$/.test(normalized)
      if (hasStart !== hasEnd) {
        return {
          valid: false,
          text: normalized,
          error: 'Ajoutez le délimiteur de début et de fin (A, B, C ou D).',
        }
      }
      const inner = hasStart ? normalized.slice(1, -1) : normalized
      if (/[A-D]/.test(inner) || !/^[0-9\-$:/.+]+$/.test(inner)) {
        return {
          valid: false,
          text: normalized,
          error: 'Le Codabar accepte les chiffres et - $ : / . + (délimiteurs A-D).',
        }
      }
      return { valid: true, text: hasStart ? normalized : `A${normalized}A` }
    }

    case 'datamatrix': {
      if (raw.length > 1200) {
        return { valid: false, text: raw, error: '1 200 caractères maximum pour le Data Matrix.' }
      }
      return { valid: true, text: raw }
    }

    case 'pdf417': {
      if (raw.length > 1500) {
        return { valid: false, text: raw, error: '1 500 caractères maximum pour le PDF417.' }
      }
      return { valid: true, text: raw }
    }

    case 'aztec': {
      if (raw.length > 1000) {
        return { valid: false, text: raw, error: '1 000 caractères maximum pour l’Aztec.' }
      }
      return { valid: true, text: raw }
    }
  }
}

export function buildBarcodeOptions(
  formatId: BarcodeFormatId,
  text: string,
  settings: BarcodeSettings,
  scaleOverride?: number,
): BarcodeRenderOptions {
  const format = getBarcodeFormat(formatId)
  const scale = Math.max(1, Math.min(12, Math.round(scaleOverride ?? settings.scale)))
  const isTwoDimensional = format.dimension === '2D'

  const options: BarcodeRenderOptions = {
    bcid: BWIP_BCID_OVERRIDES[formatId] ?? formatId,
    text,
    scale,
    barcolor: settings.barColor,
    backgroundcolor: settings.backgroundColor,
    textcolor: settings.barColor,
    paddingwidth: settings.quietZone,
    paddingheight: Math.round(settings.quietZone * 0.7),
    includetext: !isTwoDimensional && settings.includeText,
    textxalign: 'center',
    textsize: settings.textSize,
  }

  if (!isTwoDimensional) {
    options.height = settings.heightMm
  }

  if (settings.includeText && !isTwoDimensional) {
    // BWIPP place le texte sous les barres mais ne réserve pas toujours assez
    // d'espace pour les descendantes. On ajoute une marge basse proportionnelle.
    options.paddingbottom = settings.quietZone + Math.round(settings.textSize * 2)
    options.textyoffset = -Math.max(4, Math.round(settings.textSize * 0.8))
  }

  return options
}

export function barcodeFilename(formatId: BarcodeFormatId, text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  return `code-barres-${formatId}${base ? `-${base}` : ''}`
}
