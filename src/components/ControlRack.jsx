import { KNOBS } from '../constants/simulator.js'
import { Knob } from './Knob.jsx'

export function ControlRack({ params, onParamChange }) {
  return (
    <section className="controls" aria-labelledby="controls-title">
      <div className="section-head">
        <h2 id="controls-title" className="section-title">
          Perillas
        </h2>
        <span className="section-meta">6 parámetros</span>
      </div>
      <div className="controls__grid">
        {KNOBS.map((spec) => (
          <Knob
            key={spec.key}
            spec={spec}
            value={params[spec.key]}
            onChange={(value) => onParamChange(spec.key, value)}
          />
        ))}
      </div>
      <p className="controls__hint">
        Arrastra o usa la rueda · doble clic restaura el valor
      </p>
    </section>
  )
}
