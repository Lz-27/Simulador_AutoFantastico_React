import { memo } from 'react'
import { clamp } from '../lib/format.js'

/**
 * Firma visual del banco: la cadena de señal se dibuja como un raíl vivo.
 * La velocidad del pulso sigue el periodo real, acotada para que sea legible.
 */
export const SignalFlow = memo(function SignalFlow({ telemetry, paused }) {
  const duration = clamp(telemetry.period * 2.4, 0.9, 3.6)
  const active = telemetry.clocking ? telemetry.count : -1

  return (
    <div
      className={`signal-flow${paused ? ' is-paused' : ''}`}
      style={{ '--flow-duration': `${duration}s` }}
      aria-label={`Cadena de señal: NE555 astable a ${telemetry.frequency.toFixed(2)} hercios, CD4017 dividiendo entre 6, y seis LED en secuencia`}
    >
      <div className="signal-flow__node">
        <span className="signal-flow__name">NE555</span>
        <span className="signal-flow__meta">astable</span>
      </div>
      <div className="signal-flow__link" aria-hidden="true">
        <span className="signal-flow__pulse" />
      </div>
      <div className="signal-flow__node">
        <span className="signal-flow__name">CD4017</span>
        <span className="signal-flow__meta">÷ 6</span>
      </div>
      <div className="signal-flow__link" aria-hidden="true">
        <span className="signal-flow__pulse signal-flow__pulse--delayed" />
      </div>
      <div className="signal-flow__node signal-flow__node--leds">
        <span className="signal-flow__name">6 LED</span>
        <span className="signal-flow__dots" aria-hidden="true">
          {telemetry.leds.map((led, index) => (
            <span
              key={led.name}
              className={`signal-flow__dot${active === index ? ' is-on' : ''}`}
              style={{ '--led': led.color }}
            />
          ))}
        </span>
      </div>
    </div>
  )
})
