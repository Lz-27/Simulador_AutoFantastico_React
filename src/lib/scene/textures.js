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

const SEGMENT_MAP = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abged',
  '3': 'abgcd',
  '4': 'fgbc',
  '5': 'afgcd',
  '6': 'afgecd',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcdfg',
  '-': 'g',
  ' ': '',
}

function drawDigit(g, x, y, w, h, char, color, thickness) {
  const t = thickness
  const half = h / 2
  const segments = {
    a: [x + t, y, x + w - t, y],
    b: [x + w, y + t, x + w, y + half - t],
    c: [x + w, y + half + t, x + w, y + h - t],
    d: [x + t, y + h, x + w - t, y + h],
    e: [x, y + half + t, x, y + h - t],
    f: [x, y + t, x, y + half - t],
    g: [x + t, y + half, x + w - t, y + half],
  }
  const lit = SEGMENT_MAP[char] ?? ''

  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.lineWidth = t
  for (const [name, [x1, y1, x2, y2]] of Object.entries(segments)) {
    const on = lit.includes(name)
    g.beginPath()
    g.moveTo(x1, y1)
    g.lineTo(x2, y2)
    if (on) {
      g.shadowColor = color
      g.shadowBlur = 16
      g.strokeStyle = color
    } else {
      g.shadowBlur = 0
      g.strokeStyle = 'rgba(130, 150, 175, 0.075)'
    }
    g.stroke()
  }
  g.restore()
}

function drawSevenDisplay(g, { x, y, width, height, value, decimals, color, unit, label }) {
  // El display es un rectángulo oscuro con marco metálico y cuatro dígitos.
  g.save()
  g.fillStyle = '#05080c'
  g.beginPath()
  g.roundRect(x, y, width, height, 16)
  g.fill()
  g.strokeStyle = 'rgba(140, 165, 195, 0.22)'
  g.lineWidth = 2
  g.stroke()

  const digits = Math.min(9999, Math.max(0, value))
    .toFixed(decimals)
    .replace('.', '')
    .slice(-4)
    .padStart(4, '0')

  const digitHeight = height * 0.56
  const digitWidth = digitHeight * 0.52
  const gap = digitWidth * 0.3
  const dotIndex = 4 - decimals - 1
  const total = digitWidth * 4 + gap * 3 + gap
  let cursor = x + (width - total) / 2
  const top = y + height * 0.16

  for (let index = 0; index < 4; index += 1) {
    drawDigit(g, cursor, top, digitWidth, digitHeight, digits[index], color, Math.max(7, digitHeight * 0.13))
    cursor += digitWidth + gap
    if (index === dotIndex) {
      g.fillStyle = color
      g.shadowColor = color
      g.shadowBlur = 12
      g.beginPath()
      g.arc(cursor - gap / 2, top + digitHeight, 5, 0, Math.PI * 2)
      g.fill()
      g.shadowBlur = 0
    }
  }

  g.fillStyle = color
  g.globalAlpha = 0.85
  g.font = '700 26px "IBM Plex Mono", ui-monospace, monospace'
  g.textAlign = 'right'
  g.textBaseline = 'alphabetic'
  g.fillText(unit, x + width - 22, y + height * 0.42)

  g.globalAlpha = 1
  g.fillStyle = 'rgba(150, 168, 190, 0.72)'
  g.font = '600 15px "IBM Plex Mono", ui-monospace, monospace'
  g.textAlign = 'left'
  g.textBaseline = 'alphabetic'
  g.fillText(label, x + 20, y + height + 20)
  g.restore()
}

/**
 * Panel superior de la fuente de laboratorio. Devuelve `draw(state)` para que
 * los displays de 7 segmentos, el modo CV/CC y la barra de carga reflejen el
 * estado eléctrico real sin reasignar geometría.
 */
export function createSupplyTexture() {
  const { canvas, ctx: g } = makeCanvas(1024, 392)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  const MODE_INFO = {
    CV: { label: 'CV', color: '#63e6a4' },
    CC: { label: 'CC', color: '#ffb45f' },
    FAULT: { label: 'FAULT', color: '#ff5b5b' },
    OFF: { label: 'OFF', color: '#6b7686' },
  }

  const draw = (state = {}) => {
    const voltage = state.voltage ?? 5
    const current = state.current ?? 0
    const mode = state.mode ?? 'CV'
    const limit = state.limit ?? 0.5
    const powered = state.powered !== false
    const setVoltage = state.setVoltage ?? voltage

    // Chasis: aluminio cepillado oscuro.
    const base = g.createLinearGradient(0, 0, 0, 392)
    base.addColorStop(0, '#343b45')
    base.addColorStop(0.5, '#262c34')
    base.addColorStop(1, '#1b2027')
    g.fillStyle = base
    g.fillRect(0, 0, 1024, 392)

    g.save()
    g.globalAlpha = 0.06
    g.strokeStyle = '#dbe6f5'
    g.lineWidth = 1
    for (let line = 0; line < 392; line += 4) {
      g.beginPath()
      g.moveTo(0, line + 0.5)
      g.lineTo(1024, line + 0.5)
      g.stroke()
    }
    g.restore()

    // Tornillos de esquina.
    ;[
      [22, 22],
      [1002, 22],
      [22, 370],
      [1002, 370],
    ].forEach(([sx, sy]) => {
      g.fillStyle = '#11151a'
      g.beginPath()
      g.arc(sx, sy, 9, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = 'rgba(210, 225, 245, 0.35)'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(sx - 5, sy)
      g.lineTo(sx + 5, sy)
      g.stroke()
    })

    // Marca y modelo.
    g.textBaseline = 'alphabetic'
    g.textAlign = 'left'
    g.fillStyle = 'rgba(232, 240, 250, 0.9)'
    g.font = '700 26px "Space Grotesk", system-ui, sans-serif'
    g.fillText('PULSO', 48, 52)
    g.fillStyle = 'rgba(150, 168, 190, 0.75)'
    g.font = '600 13px "IBM Plex Mono", ui-monospace, monospace'
    g.fillText('LAB · FUENTE DE BANCO', 146, 50)

    g.textAlign = 'right'
    g.fillStyle = 'rgba(150, 168, 190, 0.7)'
    g.fillText('PS-1815  ·  0–18 V  ·  1,5 A', 990, 50)

    // Displays.
    drawSevenDisplay(g, {
      x: 36,
      y: 72,
      width: 356,
      height: 152,
      value: mode === 'FAULT' ? 0 : voltage,
      decimals: 2,
      color: voltage > 12 ? '#ff8a5c' : powered ? '#ffb45f' : '#7d6a52',
      unit: 'V',
      label: `TENSIÓN · CONSIGNA ${setVoltage.toFixed(2)} V`,
    })
    drawSevenDisplay(g, {
      x: 408,
      y: 72,
      width: 356,
      height: 152,
      value: mode === 'FAULT' ? 0 : current,
      decimals: 3,
      color: mode === 'CC' ? '#ffcb7a' : powered ? '#5fe0e6' : '#4c7274',
      unit: 'A',
      label: `CORRIENTE DE CARGA · LÍMITE ${limit.toFixed(2)} A`,
    })

    // Indicadores de modo bajo el display de tensión.
    const indicators = [
      ['CV', 'CV'],
      ['CC', 'CC'],
      ['FAULT', 'FALLA'],
    ]
    let ix = 44
    indicators.forEach(([key, label]) => {
      const active = mode === key
      const color = MODE_INFO[key].color
      g.beginPath()
      g.arc(ix + 7, 274, 7, 0, Math.PI * 2)
      g.fillStyle = active ? color : 'rgba(120, 138, 160, 0.22)'
      if (active) {
        g.shadowColor = color
        g.shadowBlur = 14
      }
      g.fill()
      g.shadowBlur = 0
      g.fillStyle = active ? 'rgba(235, 242, 250, 0.92)' : 'rgba(140, 156, 176, 0.5)'
      g.font = '600 13px "IBM Plex Mono", ui-monospace, monospace'
      g.textAlign = 'left'
      g.fillText(label, ix + 22, 279)
      ix += key === 'FAULT' ? 112 : 82
    })

    if (mode === 'OFF') {
      g.fillStyle = '#7f8da0'
      g.textAlign = 'left'
      g.font = '600 13px "IBM Plex Mono", ui-monospace, monospace'
      g.fillText('SALIDA DESCONECTADA', ix + 6, 279)
    }

    // Barra de carga bajo el display de corriente.
    const barX = 408
    const barY = 276
    const barW = 356
    const barH = 9
    const fraction = limit > 0 ? Math.max(0, Math.min(1, current / limit)) : 0
    g.fillStyle = 'rgba(140, 160, 185, 0.16)'
    g.beginPath()
    g.roundRect(barX, barY, barW, barH, 4.5)
    g.fill()
    const barColor = mode === 'CC' ? '#ffb45f' : fraction > 0.8 ? '#ffd86a' : '#63e6a4'
    if (fraction > 0.005) {
      g.fillStyle = barColor
      g.shadowColor = barColor
      g.shadowBlur = 10
      g.beginPath()
      g.roundRect(barX, barY, Math.max(barH, barW * fraction), barH, 4.5)
      g.fill()
      g.shadowBlur = 0
    }
    g.fillStyle = 'rgba(150, 168, 190, 0.7)'
    g.font = '600 11px "IBM Plex Mono", ui-monospace, monospace'
    g.textAlign = 'left'
    g.fillText('CARGA', barX, barY - 5)
    g.textAlign = 'right'
    g.fillText(`${Math.round(fraction * 100)} %`, barX + barW, barY - 5)

    // Escalas impresas de las dos perillas (la perilla 3D gira sobre ellas).
    const dial = (cx, cy, label) => {
      g.save()
      g.strokeStyle = 'rgba(150, 168, 190, 0.3)'
      g.lineWidth = 2
      g.beginPath()
      g.arc(cx, cy, 55, 0, Math.PI * 2)
      g.stroke()
      for (let step = 0; step <= 10; step += 1) {
        const angle = -Math.PI * 0.75 + (step / 10) * Math.PI * 1.5
        const inner = step % 5 === 0 ? 44 : 48
        g.strokeStyle = step % 5 === 0 ? 'rgba(214, 227, 244, 0.6)' : 'rgba(150, 168, 190, 0.34)'
        g.lineWidth = step % 5 === 0 ? 2.4 : 1.4
        g.beginPath()
        g.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner)
        g.lineTo(cx + Math.cos(angle) * 53, cy + Math.sin(angle) * 53)
        g.stroke()
      }
      g.fillStyle = 'rgba(150, 168, 190, 0.8)'
      g.font = '700 16px "IBM Plex Mono", ui-monospace, monospace'
      g.textAlign = 'center'
      g.fillText(label, cx, cy + 68)
      g.restore()
    }
    dial(905, 128, 'V')
    dial(905, 262, 'A')

    // Bornes de salida y botón de encendido (las piezas 3D se apoyan aquí).
    const post = (cx, cy, sign, tint) => {
      g.save()
      g.strokeStyle = tint
      g.lineWidth = 2.4
      g.beginPath()
      g.arc(cx, cy, 30, 0, Math.PI * 2)
      g.stroke()
      g.fillStyle = tint
      g.font = '700 26px "IBM Plex Mono", ui-monospace, monospace'
      g.textAlign = 'center'
      g.fillText(sign, cx, cy + 9)
      g.restore()
    }
    post(126, 340, '+', 'rgba(220, 84, 74, 0.85)')
    post(224, 340, '−', 'rgba(160, 178, 200, 0.75)')
    g.fillStyle = 'rgba(150, 168, 190, 0.7)'
    g.font = '600 11px "IBM Plex Mono", ui-monospace, monospace'
    g.textAlign = 'left'
    g.fillText('SALIDA CC', 76, 306)

    g.strokeStyle = powered ? 'rgba(99, 230, 164, 0.7)' : 'rgba(130, 146, 166, 0.4)'
    g.lineWidth = 2.4
    g.beginPath()
    g.arc(352, 340, 30, 0, Math.PI * 2)
    g.stroke()
    g.fillStyle = powered ? 'rgba(99, 230, 164, 0.9)' : 'rgba(150, 168, 190, 0.55)'
    g.font = '700 13px "IBM Plex Mono", ui-monospace, monospace'
    g.textAlign = 'center'
    g.fillText(powered ? 'ON' : 'OFF', 352, 345)
    g.fillStyle = 'rgba(150, 168, 190, 0.7)'
    g.font = '600 11px "IBM Plex Mono", ui-monospace, monospace'
    g.textAlign = 'left'
    g.fillText('SALIDA', 318, 306)

    // Línea de separación inferior.
    g.strokeStyle = 'rgba(220, 232, 248, 0.08)'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(40, 288)
    g.lineTo(770, 288)
    g.stroke()

    texture.needsUpdate = true
  }

  draw({})
  return { texture, draw }
}
