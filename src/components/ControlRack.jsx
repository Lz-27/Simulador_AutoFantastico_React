import { KNOBS_BY_GROUP } from '../constants/simulator.js'
import { Knob } from './Knob.jsx'

/**
 * Bloque de perillas de un mismo grupo. El grupo decide qué parámetros entran:
 * circuito, fuente o simulación.
 */
export function ControlRack({
  params,
  onParamChange,
  group = 'circuit',
  title = 'Circuito',
  meta,
  hint = 'Arrastra o usa la rueda · doble clic restaura el valor',
}) {
  const knobs = KNOBS_BY_GROUP[group] ?? []
  if (knobs.length === 0) return null

  return (
    <section className="controls" aria-labelledby={`controls-${group}`}>
      <div className="section-head">
        <h2 id={`controls-${group}`} className="section-title">
          {title}
        </h2>
        <span className="section-meta">{meta ?? `${knobs.length} parámetros`}</span>
      </div>
      <div className={`controls__grid${knobs.length === 2 ? ' controls__grid--pair' : ''}`}>
        {knobs.map((spec) => (
          <Knob
            key={spec.key}
            spec={spec}
            value={params[spec.key]}
            onChange={(value) => onParamChange(spec.key, value)}
          />
        ))}
      </div>
      <p className="controls__hint">{hint}</p>
    </section>
  )
}
