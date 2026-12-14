import * as THREE from 'three'

const makeCanvas = (width, height) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return { canvas, ctx: canvas.getContext('2d') }
}

/** Generador pseudoaleatorio determinista para que la textura no cambie entre renders. */
const rng = (seed) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const COLUMNS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']
const COLUMN_X = { a: -5.5, b: -4.5, c: -3.5, d: -2.5, e: -1.5, f: 1.5, g: 2.5, h: 3.5, i: 4.5, j: 5.5 }

/**
 * La protoboard completa se dibuja en un canvas: plástico, canales, pistas de
 * alimentación, taladros, numeración y serigrafía. Un solo material texturizado
 * cuesta mucho menos que cientos de mallas y conserva el detalle de cerca.
 */
export function createBreadboardTexture(renderer) {
  const S = 24
  const width = 21 * S
  const height = 63 * S
  const { canvas, ctx: g } = makeCanvas(width, height)
  const X = (x) => (x + 10.5) * S
  const Y = (row) => (row + 1) * S
  const random = rng(5557490)

  // Plástico base con variación muy leve.
  g.fillStyle = '#e9e7dc'
  g.fillRect(0, 0, width, height)
  for (let i = 0; i < 2600; i += 1) {
    const a = random() * 0.035
    g.fillStyle = random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(80,76,64,${a})`
    g.fillRect(random() * width, random() * height, 1.6, 1.6)
  }

  // Bisel exterior.
  g.strokeStyle = 'rgba(255,255,255,.55)'
  g.lineWidth = 3
  g.strokeRect(2, 2, width - 4, height - 4)
  g.strokeStyle = 'rgba(120,116,101,.35)'
  g.lineWidth = 1.5
  g.strokeRect(7, 7, width - 14, height - 14)

  // Canal central.
  const channelX = X(-0.82)
  const channelW = (0.82 * 2) * S
  g.fillStyle = '#d7d4c5'
  g.fillRect(channelX, Y(0.4), channelW, Y(60.6) - Y(0.4))
  g.strokeStyle = 'rgba(110,104,88,.32)'
  g.lineWidth = 2
  g.strokeRect(channelX, Y(0.4), channelW, Y(60.6) - Y(0.4))
  g.fillStyle = 'rgba(255,255,255,.5)'
  g.fillRect(channelX + 2, Y(0.4) + 2, channelW - 4, 3)

  // Pistas de alimentación: rojo (+) exterior, azul (−) interior.
  const rails = [
    { x: -9.15, color: 'rgba(194,54,46,.38)' },
    { x: -7.85, color: 'rgba(47,95,191,.34)' },
    { x: 7.85, color: 'rgba(47,95,191,.34)' },
    { x: 9.15, color: 'rgba(194,54,46,.38)' },
  ]
  rails.forEach(({ x, color }) => {
    g.fillStyle = color
    g.fillRect(X(x) - 5, Y(0.3), 10, Y(60.7) - Y(0.3))
  })

  // Taladros de las pistas.
  const drawHole = (cx, cy, scale = 1) => {
    g.beginPath()
    g.arc(cx, cy + 1.4, 4.6 * scale, 0, Math.PI * 2)
    g.fillStyle = 'rgba(55,51,43,.16)'
    g.fill()
    g.beginPath()
    g.arc(cx, cy, 4.2 * scale, 0, Math.PI * 2)
    g.fillStyle = '#f6f4ea'
    g.fill()
    g.beginPath()
    g.arc(cx, cy, 2.55 * scale, 0, Math.PI * 2)
    g.fillStyle = '#2b2b2a'
    g.fill()
    g.beginPath()
    g.arc(cx - 0.6, cy - 0.7, 0.75 * scale, 0, Math.PI * 2)
    g.fillStyle = 'rgba(255,255,255,.18)'
    g.fill()
  }

  ;[-9, -8, 8, 9].forEach((x) => {
    for (let row = 1; row <= 60; row += 1) drawHole(X(x), Y(row), 0.82)
  })

  // Matriz central 2 × 10.
  for (let row = 1; row <= 60; row += 1) {
    for (const column of COLUMNS) drawHole(X(COLUMN_X[column]), Y(row))
  }

  // Numeración cada cinco filas, en los márgenes laterales.
  g.font = '600 15px "IBM Plex Mono", ui-monospace, monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let row = 5; row <= 60; row += 5) {
    g.fillStyle = 'rgba(70,66,56,.55)'
    g.fillText(String(row), X(-6.85), Y(row))
    g.fillText(String(row), X(6.85), Y(row))
    g.strokeStyle = 'rgba(90,85,72,.25)'
    g.lineWidth = 1
    ;[-6.85, 6.85].forEach((x) => {
      g.beginPath()
      g.moveTo(X(x) - 9, Y(row) + 1)
      g.lineTo(X(x) + 9, Y(row) + 1)
      g.stroke()
    })
  }

  // Letras de columna en los extremos.
  g.font = '700 14px "IBM Plex Mono", ui-monospace, monospace'
  g.fillStyle = 'rgba(58,55,47,.72)'
  COLUMNS.forEach((column) => {
    g.fillText(column, X(COLUMN_X[column]), Y(0) + 4)
    g.fillText(column, X(COLUMN_X[column]), Y(61) + 4)
  })

  // Signos de alimentación.
  g.font = '700 16px "IBM Plex Mono", ui-monospace, monospace'
  ;[
    [-9, '+', 'rgba(170,42,36,.8)'],
    [-8, '−', 'rgba(38,79,166,.8)'],
    [8, '−', 'rgba(38,79,166,.8)'],
    [9, '+', 'rgba(170,42,36,.8)'],
  ].forEach(([x, sign, color]) => {
    g.fillStyle = color
    g.fillText(sign, X(x), Y(0) + 4)
    g.fillText(sign, X(x), Y(61) + 4)
  })

  // Serigrafía del fabricante.
  g.textAlign = 'left'
  g.font = '600 12px "Space Grotesk", system-ui, sans-serif'
  g.fillStyle = 'rgba(90,86,74,.46)'
  g.fillText('BB-830  ·  PROTOBOARD', 18, 23)
  g.textAlign = 'right'
  g.fillText('BANCO 555  ·  63 × 21', width - 18, height - 16)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = renderer?.capabilities?.getMaxAnisotropy?.() ?? 8
  return texture
}

/** Veta de madera procedural para el banco de trabajo. */
export function createWoodTexture(theme) {
  const size = 1024
  const { canvas, ctx: g } = makeCanvas(size, size)
  const random = rng(theme === 'light' ? 412 : 903)
  const base = theme === 'light' ? '#b58a5a' : '#2c2119'
  const dark = theme === 'light' ? 'rgba(116,78,42,' : 'rgba(14,9,6,'
  const light = theme === 'light' ? 'rgba(230,193,146,' : 'rgba(104,76,52,'

  g.fillStyle = base
  g.fillRect(0, 0, size, size)

  // Juntas de tablones.
  const plank = size / 4
  for (let i = 0; i <= 4; i += 1) {
    const y = i * plank
    g.fillStyle = `${dark}.5)`
    g.fillRect(0, y - 1, size, 2)
    g.fillStyle = `${light}.08)`
    g.fillRect(0, y + 2, size, 2)
  }

  // Veta: líneas sinusoidales con fase propia.
  for (let i = 0; i < 150; i += 1) {
    const y0 = random() * size
    const amplitude = 2 + random() * 16
    const frequency = 0.004 + random() * 0.016
    const phase = random() * Math.PI * 2
    g.beginPath()
    for (let x = 0; x <= size; x += 8) {
      const y = y0 + Math.sin(x * frequency + phase) * amplitude + Math.sin(x * 0.09 + i) * 1.2
      if (x === 0) g.moveTo(x, y)
      else g.lineTo(x, y)
    }
    g.strokeStyle = random() > 0.45 ? `${dark}${0.05 + random() * 0.1})` : `${light}${0.04 + random() * 0.08})`
    g.lineWidth = 0.6 + random() * 2.2
    g.stroke()
  }

  // Nudos y poros.
  for (let i = 0; i < 10; i += 1) {
    const cx = random() * size
    const cy = random() * size
    const r = 5 + random() * 14
    const gradient = g.createRadialGradient(cx, cy, 0, cx, cy, r)
    gradient.addColorStop(0, `${dark}.35)`)
    gradient.addColorStop(0.6, `${dark}.12)`)
    gradient.addColorStop(1, `${dark}0)`)
    g.fillStyle = gradient
    g.beginPath()
    g.ellipse(cx, cy, r, r * 0.55, random() * Math.PI, 0, Math.PI * 2)
    g.fill()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(2.4, 2.4)
  texture.anisotropy = 8
  return texture
}

/** Resplandor radial reutilizado por todos los LED. */
export function createGlowTexture() {
  const { canvas, ctx: g } = makeCanvas(128, 128)
  const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.16, 'rgba(255,255,255,.82)')
  gradient.addColorStop(0.42, 'rgba(255,255,255,.24)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = gradient
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(canvas)
}

/**
 * Placa serigrafiada del integrado. El lienzo se dibuja en vertical porque el
 * plano se rota sobre la protoboard y el texto debe leerse a lo largo del chip.
 */
export function createIcTexture(model, subtitle, lengthUnits) {
  const width = 128
  const height = Math.max(160, Math.round(lengthUnits * 44))
  const { canvas, ctx: g } = makeCanvas(width, height)

  g.fillStyle = '#191b20'
  g.fillRect(0, 0, width, height)

  // Punto de pin 1 y marca de orientación.
  g.fillStyle = 'rgba(225,229,238,.85)'
  g.beginPath()
  g.arc(width / 2, 26, 5, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = 'rgba(225,229,238,.38)'
  g.lineWidth = 2
  g.beginPath()
  g.arc(width / 2, 0, 12, 0, Math.PI)
  g.stroke()

  g.save()
  g.translate(width / 2, height / 2)
  g.rotate(Math.PI / 2)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = 'rgba(232,238,246,.9)'
  g.font = '700 19px "Space Grotesk", system-ui, sans-serif'
  g.fillText(model, 0, -8)
  g.fillStyle = 'rgba(160,171,188,.85)'
  g.font = '500 11px "IBM Plex Mono", ui-monospace, monospace'
  g.fillText(subtitle, 0, 14)
  g.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/**
 * Etiqueta de la fuente de alimentación. Devuelve un `draw(voltage)` para que
 * el display físico refleje el valor real de Vcc mientras se gira la perilla.
 */
export function createSupplyTexture() {
  const { canvas, ctx: g } = makeCanvas(512, 256)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  const draw = (voltage = 5) => {
    g.fillStyle = '#24282e'
    g.fillRect(0, 0, 512, 256)

    g.strokeStyle = 'rgba(255,255,255,.09)'
    g.lineWidth = 3
    g.strokeRect(6, 6, 500, 244)

    g.fillStyle = 'rgba(232,238,246,.72)'
    g.font = '600 21px "Space Grotesk", system-ui, sans-serif'
    g.textAlign = 'left'
    g.fillText('FUENTE CC', 34, 54)

    const [integer, decimals] = voltage.toFixed(2).split('.')
    g.fillStyle = 'rgba(255,179,92,.96)'
    g.font = '700 62px "IBM Plex Mono", ui-monospace, monospace'
    g.fillText(integer, 34, 140)
    const wholeWidth = g.measureText(integer).width
    g.font = '700 38px "IBM Plex Mono", ui-monospace, monospace'
    g.fillText(`.${decimals}`, 34 + wholeWidth + 2, 140)
    g.fillStyle = 'rgba(232,238,246,.5)'
    g.font = '500 24px "IBM Plex Mono", ui-monospace, monospace'
    g.fillText('V', 196, 140)

    g.fillStyle = 'rgba(150,162,178,.7)'
    g.font = '500 17px "IBM Plex Mono", ui-monospace, monospace'
    g.fillText('SALIDA  0 – 30 V   ·   3 A', 34, 188)

    // Barra de estado.
    g.fillStyle = 'rgba(99,230,164,.85)'
    g.fillRect(34, 212, 120, 4)
    g.fillStyle = 'rgba(255,255,255,.1)'
    g.fillRect(158, 212, 320, 4)

    texture.needsUpdate = true
  }

  draw(5)
  return { texture, draw }
}
