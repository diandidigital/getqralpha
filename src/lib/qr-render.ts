import type { QRCode as QRCodeSymbol } from 'qrcode'
import type { QrSettings } from './qr'

export type QrRenderOptions = QrSettings

type EyeStyle = QrSettings['eyeStyle']

interface LogoGeometry {
  start: number
  size: number
  pad: number
}

function logoGeometry(modules: number, margin: number): LogoGeometry {
  const plateModules = modules >= 45 ? 9 : 7
  const start = margin + (modules - plateModules) / 2
  return { start, size: plateModules, pad: 0.75 }
}

function isFinderModule(row: number, col: number, size: number): boolean {
  const top = row < 7
  const bottom = row >= size - 7
  const left = col < 7
  const right = col >= size - 7
  return (top && left) || (top && right) || (bottom && left)
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function drawFinder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  style: EyeStyle,
  foreground: string | CanvasGradient,
  background: string,
): void {
  if (style === 'circle') {
    ctx.fillStyle = foreground
    ctx.beginPath()
    ctx.arc(x + 3.5, y + 3.5, 3.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = background
    ctx.beginPath()
    ctx.arc(x + 3.5, y + 3.5, 2.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = foreground
    ctx.beginPath()
    ctx.arc(x + 3.5, y + 3.5, 1.5, 0, Math.PI * 2)
    ctx.fill()
    return
  }

  const radius = style === 'rounded' ? 1.55 : 0
  const innerRadius = style === 'rounded' ? 1.05 : 0
  const coreRadius = style === 'rounded' ? 0.7 : 0

  ctx.fillStyle = foreground
  roundedRect(ctx, x, y, 7, 7, radius)
  ctx.fill()

  ctx.fillStyle = background
  roundedRect(ctx, x + 1, y + 1, 5, 5, innerRadius)
  ctx.fill()

  ctx.fillStyle = foreground
  roundedRect(ctx, x + 2, y + 2, 3, 3, coreRadius)
  ctx.fill()
}

function finderSvg(
  x: number,
  y: number,
  style: EyeStyle,
  foreground: string,
  background: string,
): string {
  if (style === 'circle') {
    return [
      `<circle cx="${x + 3.5}" cy="${y + 3.5}" r="3.5" fill="${foreground}"/>`,
      `<circle cx="${x + 3.5}" cy="${y + 3.5}" r="2.5" fill="${background}"/>`,
      `<circle cx="${x + 3.5}" cy="${y + 3.5}" r="1.5" fill="${foreground}"/>`,
    ].join('')
  }

  const radius = style === 'rounded' ? 1.55 : 0
  const innerRadius = style === 'rounded' ? 1.05 : 0
  const coreRadius = style === 'rounded' ? 0.7 : 0

  return [
    `<rect x="${x}" y="${y}" width="7" height="7" rx="${radius}" fill="${foreground}"/>`,
    `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="${innerRadius}" fill="${background}"/>`,
    `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="${coreRadius}" fill="${foreground}"/>`,
  ].join('')
}

export function drawQrToCanvas(
  canvas: HTMLCanvasElement,
  symbol: QRCodeSymbol,
  settings: QrRenderOptions,
  size: number,
  logo?: HTMLImageElement | null,
): void {
  const context = canvas.getContext('2d')
  if (!context) return

  const modules = symbol.modules.size
  const margin = Math.max(0, settings.margin)
  const total = modules + margin * 2
  const scale = size / total

  canvas.width = size
  canvas.height = size
  context.clearRect(0, 0, size, size)
  context.imageSmoothingEnabled = true

  context.save()
  context.scale(scale, scale)

  context.fillStyle = settings.background
  context.fillRect(0, 0, total, total)

  const foreground = settings.gradient
    ? (() => {
        const gradient = context.createLinearGradient(0, 0, total, total)
        gradient.addColorStop(0, settings.foreground)
        gradient.addColorStop(1, settings.foreground2)
        return gradient
      })()
    : settings.foreground

  context.fillStyle = foreground

  const data = symbol.modules.data
  for (let row = 0; row < modules; row += 1) {
    for (let col = 0; col < modules; col += 1) {
      if (!data[row * modules + col]) continue
      if (isFinderModule(row, col, modules)) continue

      const x = margin + col
      const y = margin + row

      if (settings.dotStyle === 'dots') {
        context.beginPath()
        context.arc(x + 0.5, y + 0.5, 0.65, 0, Math.PI * 2)
        context.fill()
      } else if (settings.dotStyle === 'rounded') {
        roundedRect(context, x + 0.01, y + 0.01, 0.98, 0.98, 0.28)
        context.fill()
      } else {
        context.fillRect(x, y, 1.005, 1.005)
      }
    }
  }

  context.fillStyle = foreground
  drawFinder(context, margin, margin, settings.eyeStyle, foreground, settings.background)
  drawFinder(
    context,
    margin + modules - 7,
    margin,
    settings.eyeStyle,
    foreground,
    settings.background,
  )
  drawFinder(
    context,
    margin,
    margin + modules - 7,
    settings.eyeStyle,
    foreground,
    settings.background,
  )

  context.restore()

  if (logo?.complete && logo.naturalWidth > 0) {
    drawLogo(context, size, logo, modules, margin)
  }
}

function drawLogo(
  context: CanvasRenderingContext2D,
  size: number,
  logo: HTMLImageElement,
  modules: number,
  margin: number,
): void {
  const total = modules + margin * 2
  const moduleSize = size / total
  const geometry = logoGeometry(modules, margin)
  const plate = geometry.size * moduleSize
  const pad = geometry.pad * moduleSize
  const plateX = geometry.start * moduleSize
  const plateY = plateX
  const box = plate - pad * 2

  context.save()
  context.fillStyle = '#ffffff'
  roundedRect(context, plateX, plateY, plate, plate, moduleSize * 1.1)
  context.fill()

  const sourceRatio = logo.naturalWidth / logo.naturalHeight
  let width = box
  let height = box
  if (sourceRatio > 1) height = box / sourceRatio
  else width = box * sourceRatio

  context.drawImage(
    logo,
    plateX + (plate - width) / 2,
    plateY + (plate - height) / 2,
    width,
    height,
  )
  context.restore()
}

export function qrToSvg(
  symbol: QRCodeSymbol,
  settings: QrSettings,
  size: number,
  logoDataUrl?: string | null,
): string {
  const modules = symbol.modules.size
  const margin = Math.max(0, settings.margin)
  const total = modules + margin * 2
  const data = symbol.modules.data
  const foreground = settings.gradient ? 'url(#qr-foreground)' : settings.foreground

  const moduleMarkup: string[] = []
  for (let row = 0; row < modules; row += 1) {
    for (let col = 0; col < modules; col += 1) {
      if (!data[row * modules + col]) continue
      if (isFinderModule(row, col, modules)) continue
      const x = margin + col
      const y = margin + row
      if (settings.dotStyle === 'dots') {
        moduleMarkup.push(`<circle cx="${x + 0.5}" cy="${y + 0.5}" r="0.65"/>`)
      } else if (settings.dotStyle === 'rounded') {
        moduleMarkup.push(
          `<rect x="${(x + 0.01).toFixed(2)}" y="${(y + 0.01).toFixed(
            2,
          )}" width="0.98" height="0.98" rx="0.28"/>`,
        )
      } else {
        moduleMarkup.push(`<rect x="${x}" y="${y}" width="1.005" height="1.005"/>`)
      }
    }
  }

  const eyes = [
    finderSvg(margin, margin, settings.eyeStyle, foreground, settings.background),
    finderSvg(margin + modules - 7, margin, settings.eyeStyle, foreground, settings.background),
    finderSvg(margin, margin + modules - 7, settings.eyeStyle, foreground, settings.background),
  ].join('')

  const gradientMarkup = settings.gradient
    ? `<defs><linearGradient id="qr-foreground" x1="0" y1="0" x2="${total}" y2="${total}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${settings.foreground}"/><stop offset="1" stop-color="${settings.foreground2}"/></linearGradient></defs>`
    : ''

  const logoMarkup = logoDataUrl
    ? (() => {
        const geometry = logoGeometry(modules, margin)
        const plate = geometry.size
        const plateX = geometry.start
        const box = plate - geometry.pad * 2
        return `<rect x="${plateX}" y="${plateX}" width="${plate}" height="${plate}" rx="${
          plate * 0.16
        }" fill="#ffffff"/><image href="${logoDataUrl}" x="${plateX + geometry.pad}" y="${
          plateX + geometry.pad
        }" width="${box}" height="${box}" preserveAspectRatio="xMidYMid meet"/>`
      })()
    : ''

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" role="img" aria-label="QR code généré par GetQR Alpha">
${gradientMarkup}
<rect width="${total}" height="${total}" fill="${settings.background}"/>
<g fill="${foreground}" shape-rendering="${
    settings.dotStyle === 'square' ? 'crispEdges' : 'geometricPrecision'
  }">${moduleMarkup.join('')}</g>
${eyes}
${logoMarkup}
</svg>`
}

export function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Impossible de charger le logo.'))
    image.src = source
  })
}

export async function renderQrPng(
  symbol: QRCodeSymbol,
  settings: QrSettings,
  size: number,
  logoDataUrl?: string | null,
): Promise<Blob> {
  const canvas = document.createElement('canvas')
  const logo = logoDataUrl ? await loadImage(logoDataUrl) : null
  drawQrToCanvas(canvas, symbol, settings, size, logo)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('Le navigateur n’a pas pu produire le PNG.'))
    }, 'image/png')
  })
}
