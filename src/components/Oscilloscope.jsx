import { useEffect, useRef } from 'react'
import { formatEngineering } from '../lib/format.js'

const TRACES = {
  dark: {
    vc: '#ffb45f',
    out: '#e8eef6',
    q0: '#5fe0e6',
    q1: '#6aa8ff',
    q2: '#c08cff',
    grid: 'rgba(232,238,246,.09)',
    gridStrong: 'rgba(232,238,246,.16)',
    text: '#93a0b4',
    glow: 7,
  },
  light: {
    vc: '#a85a00',
    out: '#252b34',
    q0: '#0a7f88',
    q1: '#1e5fc4',
    q2: '#7a3fb8',
    grid: 'rgba(30,34,40,.11)',
    gridStrong: 'rgba(30,34,40,.2)',
    text: '#5f6672',
    glow: 0,
  },
}

const CHANNELS = [
  { key: 'out', label: 'OUT' },
  { key: 'q0', label: 'Q0' },
  { key: 'q1', label: 'Q1' },
  { key: 'q2', label: 'Q2' },
]

function drawScope(ctx, width, height, simulation, palette) {
  const padLeft = 40
  const padRight = 10
  const padTop = 8
  const padBottom = 4
  const plotWidth = width - padLeft - padRight
  const usableHeight = height - padTop - padBottom
  const analogHeight = Math.max(66, usableHeight * 0.44)
  const laneHeight = (usableHeight - analogHeight - 10) / 4
  const plotTop = padTop + 6
  const analogBottom = plotTop + analogHeight
  const period = Math.max(simulation.period, 1e-9)
  const highTime = simulation.highTime
  const windowSpan = period * 7
  const now = simulation.out ? simulation.phase : highTime + simulation.phase
  const nowEdges =
    Math.floor(now / period) + ((now - Math.floor(now / period) * period) >= highTime ? 1 : 0)

  const edgesAt = (time) => {
    const cycle = Math.floor(time / period)
    const phase = time - cycle * period
    return cycle + (phase >= highTime ? 1 : 0)
  }

  const tauCharge = (simulation.params.R1 + simulation.params.R2) * simulation.params.C
  const tauDischarge = simulation.params.R2 * simulation.params.C
  const supply = simulation.electrical.voltage

  ctx.setTransform(ctx.__dpr ?? 1, 0, 0, ctx.__dpr ?? 1, 0, 0)
  ctx.clearRect(0, 0, width, height)

  ctx.lineWidth = 1
  ctx.font = '500 9px "IBM Plex Mono", ui-monospace, monospace'
  ctx.textBaseline = 'middle'

  // Retícula vertical: una línea por periodo.
  for (let cycle = 0; cycle <= 7; cycle += 1) {
    const x = padLeft + (plotWidth * cycle) / 7
    ctx.strokeStyle = cycle === 7 ? palette.gridStrong : palette.grid
    ctx.beginPath()
    ctx.moveTo(x, plotTop)
    ctx.lineTo(x, height - padBottom)
    ctx.stroke()
  }

  // Retícula de tensión.
  ;[0, 1 / 3, 2 / 3, 1].forEach((fraction) => {
    const y = analogBottom - analogHeight * fraction
    ctx.strokeStyle = fraction === 0 ? palette.gridStrong : palette.grid
    ctx.beginPath()
    ctx.moveTo(padLeft, y)
    ctx.lineTo(width - padRight, y)
    ctx.stroke()
  })

  ctx.fillStyle = palette.text
  ctx.textAlign = 'left'
  ctx.fillText('Vc', 5, plotTop + 2)
  ctx.fillText('2/3', 5, analogBottom - (analogHeight * 2) / 3)
  ctx.fillText('1/3', 5, analogBottom - analogHeight / 3)

  const samples = Math.max(80, Math.floor(plotWidth))
  const voltage = []
  const digital = [[], [], [], []]

  for (let index = 0; index <= samples; index += 1) {
    const t = index / samples
    const time = now - windowSpan * (1 - t)
    const cycle = Math.floor(time / period)
    const phase = time - cycle * period
    let v

    if (phase < highTime) {
      v = supply - ((2 * supply) / 3) * Math.exp(-phase / tauCharge)
    } else {
      v = ((2 * supply) / 3) * Math.exp(-(phase - highTime) / tauDischarge)
    }

    voltage.push(analogBottom - (v / Math.max(supply, 1e-9)) * analogHeight)
    const count = (((simulation.count - (nowEdges - edgesAt(time))) % 6) + 6) % 6
    const live = simulation.electrical.clocking ? 1 : 0
    digital[0].push(phase < highTime ? live : 0)
    digital[1].push(count === 0 ? live : 0)
    digital[2].push(count === 1 ? live : 0)
    digital[3].push(count === 2 ? live : 0)
  }

  // Traza analógica con brillo de fósforo.
  if (palette.glow > 0) {
    ctx.shadowColor = palette.vc
    ctx.shadowBlur = palette.glow
  }
  ctx.strokeStyle = palette.vc
  ctx.lineWidth = 1.7
  ctx.lineJoin = 'round'
  ctx.beginPath()
  voltage.forEach((y, index) => {
    const x = padLeft + (plotWidth * index) / samples
    if (index === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.shadowColor = 'transparent'

  // Canales digitales.
  const colors = [palette.out, palette.q0, palette.q1, palette.q2]
  CHANNELS.forEach((channel, lane) => {
    const laneTop = analogBottom + 10 + lane * laneHeight
    const yHigh = laneTop + 3
    const yLow = laneTop + laneHeight - 7

    ctx.strokeStyle = palette.grid
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padLeft, laneTop + laneHeight - 5)
    ctx.lineTo(width - padRight, laneTop + laneHeight - 5)
    ctx.stroke()

    ctx.strokeStyle = colors[lane]
    ctx.lineWidth = 1.35
    ctx.beginPath()
    digital[lane].forEach((bit, index) => {
      const x = padLeft + (plotWidth * index) / samples
      const y = bit ? yHigh : yLow
      if (index === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()

    ctx.fillStyle = colors[lane]
    ctx.fillText(channel.label, 5, laneTop + 6)
  })

  // Marcador de "ahora".
  const nowX = width - padRight
  ctx.strokeStyle = palette.gridStrong
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(nowX, plotTop)
  ctx.lineTo(nowX, height - padBottom)
  ctx.stroke()

  ctx.fillStyle = palette.vc
  ctx.beginPath()
  ctx.arc(nowX - 1, voltage[voltage.length - 1], 2.4, 0, Math.PI * 2)
  ctx.fill()
}

export function Oscilloscope({ simulation, paused, theme }) {
  const canvasRef = useRef(null)
  const palette = TRACES[theme] ?? TRACES.dark
  const windowSpan = formatEngineering(simulation.period * 7, 's')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    let frame = 0
    let lastDraw = 0
    let width = 0
    let height = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.__dpr = dpr
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    const loop = (time) => {
      frame = requestAnimationFrame(loop)
      if (time - lastDraw < 30) return
      lastDraw = time
      drawScope(ctx, width, height, simulation, palette)
    }
    frame = requestAnimationFrame(loop)
    drawScope(ctx, width, height, simulation, palette)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [simulation, palette])

  return (
    <section className="scope" aria-labelledby="scope-title">
      <div className="scope__head">
        <h2 id="scope-title" className="section-title">
          Osciloscopio
        </h2>
        <span className="scope__state" data-paused={paused || undefined}>
          {paused ? 'En pausa' : 'En vivo'}
        </span>
      </div>
      <div className="scope__frame">
        <canvas
          ref={canvasRef}
          className="scope__canvas"
          role="img"
          aria-label="Osciloscopio en vivo: tensión del capacitor y salidas decodificadas OUT, Q0, Q1 y Q2 en una ventana de siete periodos"
        />
      </div>
      <div className="scope__foot">
        <ul className="scope__legend" aria-hidden="true">
          <li style={{ '--trace': palette.vc }}>Vc</li>
          {CHANNELS.map((channel) => (
            <li key={channel.key} style={{ '--trace': palette[channel.key] }}>
              {channel.label}
            </li>
          ))}
        </ul>
        <span className="scope__window">7 T · {windowSpan}</span>
      </div>
    </section>
  )
}
