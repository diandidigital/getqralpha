import { describe, expect, it } from 'vitest'
import { contrastRatio, hexToRgb, relativeLuminance } from './color'

describe('couleurs', () => {
  it('convertit les formats hexadécimaux courts et longs', () => {
    expect(hexToRgb('#000')).toEqual({ r: 0, g: 0, b: 0 })
    expect(hexToRgb('#f45a34')).toEqual({ r: 244, g: 90, b: 52 })
    expect(hexToRgb('nope')).toBeNull()
  })

  it('calcule le contraste noir / blanc', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 4)
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 4)
  })

  it('mesure la luminance relative', () => {
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 4)
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 4)
  })
})
