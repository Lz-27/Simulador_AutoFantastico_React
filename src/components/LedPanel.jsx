import { useState } from 'react'
import { LED_PALETTE, LED_PALETTE_BY_ID, LED_PRESETS } from '../constants/simulator.js'
import { formatFixed } from '../lib/format.js'

/**
 * Personalización de los seis LED. Cambiar el color cambia también su tensión
 * directa, así que la corriente y los avisos se recalculan al instante.
 */
export function LedPanel({ colors, leds, onChange }) {
  const [selected, setSelected] = useState(0)
  const active = leds[selected]
  const activeColor = LED_PALETTE_BY_ID[active.colorId] ?? LED_PALETTE[0]
  const paletteId = `led-palette-${selected}`

  const applyColor = (colorId) => {
    const next = [...colors]
    next[selected] = colorId
    onChange(next)
  }

  const applyPreset = (preset) => {
    onChange([...preset.colors])
  }

  const applyToAll = () => {
    onChange(colors.map(() => colors[selected]))
  }

  return (
    <section className="leds" aria-labelledby="leds-title">
      <div className="section-head">
        <h2 id="leds-title" className="section-title">
          LED
        </h2>
        <span className="section-meta">color y Vf</span>
      </div>

      <div className="leds__slots" role="group" aria-label="Elegir LED para personalizar">
        {colors.map((colorId, index) => {
          const led = leds[index]
          return (
            <button
              key={led.name}
              type="button"
              className={`leds__slot${selected === index ? ' is-selected' : ''}${
                led.damaged ? ' is-damaged' : ''
              }`}
              style={{ '--led': led.glow, '--led-core': led.color }}
              aria-pressed={selected === index}
              aria-label={`${led.name}, ${LED_PALETTE_BY_ID[led.colorId]?.name ?? led.colorId}${led.damaged ? ', dañado' : ''}`}
              onClick={() => setSelected(index)}
            >
              <span aria-hidden="true" className="leds__dot" />
              <span className="leds__name">{led.name}</span>
            </button>
          )
        })}
      </div>

      <div className="leds__palette" role="group" id={paletteId} aria-label={`Color de ${active.name}`}>
        {LED_PALETTE.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className="leds__swatch"
            style={{ '--swatch': entry.color }}
            aria-pressed={active.colorId === entry.id}
            aria-label={`${entry.name}, Vf ${formatFixed(entry.vf, 1)} V`}
            title={`${entry.name} · Vf ${formatFixed(entry.vf, 1)} V`}
            onClick={() => applyColor(entry.id)}
          />
        ))}
        <button
          type="button"
          className="leds__all"
          onClick={applyToAll}
          title="Copiar este color a los seis LED"
        >
          Todos
        </button>
      </div>

      <p className="leds__hint">
        <b>{active.name}</b> · {activeColor.name} · Vf {formatFixed(active.vf, 1)} V ·{' '}
        {formatFixed(active.current * 1000, 1)} mA
        {active.damaged ? ' · dañado, reinicia el banco' : ''}
      </p>

      <div className="leds__presets" role="group" aria-label="Combinaciones rápidas">
        {LED_PRESETS.map((preset) => (
          <button key={preset.id} type="button" className="leds__preset" onClick={() => applyPreset(preset)}>
            {preset.name}
          </button>
        ))}
      </div>
    </section>
  )
}
