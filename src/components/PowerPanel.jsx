import { KNOBS_BY_GROUP } from '../constants/simulator.js'
import { engineering } from '../lib/format.js'
import { Knob } from './Knob.jsx'

const MODES = {
  CV: { label: 'CV · regulada', tone: 'ok' },
  CC: { label: 'CC · limitando', tone: 'warn' },
  FAULT: { label: 'FALLA · salida bloqueada', tone: 'danger' },
  OFF: { label: 'Salida apagada', tone: 'off' },
}

/** Lectura de la fuente: tensión, corriente y modo de trabajo. */
function Readout({ supply }) {
  const voltage = engineering(supply.voltage, 'V')
  const current = engineering(supply.current, 'A')
  const power = engineering(supply.power, 'W')
  const mode = MODES[supply.mode] ?? MODES.CV

  return (
    <div className="power__readout" data-tone={mode.tone}>
      <div className="power__display" aria-live="off">
        <div className="power__cell">
          <span>V salida</span>
          <b>{voltage.value}</b>
          <i>{voltage.unit}</i>
        </div>
        <div className="power__cell">
          <span>I carga</span>
          <b>{current.value}</b>
          <i>{current.unit}</i>
        </div>
        <div className="power__cell power__cell--minor">
          <span>P</span>
          <b>{power.value}</b>
          <i>{power.unit}</i>
        </div>
      </div>
      <p className="power__mode" data-tone={mode.tone}>
        <span aria-hidden="true" className="power__mode-dot" />
        {mode.label}
      </p>
    </div>
  )
}

export function PowerPanel({
  params,
  telemetry,
  powered,
  shortTest,
  onParamChange,
  onTogglePower,
  onToggleShort,
  onReset,
}) {
  const supply = telemetry.supply
  const knobs = KNOBS_BY_GROUP.supply ?? []
  const failed = telemetry.failures.short || telemetry.failures.chip || telemetry.failures.resistor

  return (
    <section className="power" aria-labelledby="power-title">
      <div className="section-head">
        <h2 id="power-title" className="section-title">
          Fuente de alimentación
        </h2>
        <button
          type="button"
          className="power__switch"
          aria-pressed={powered}
          onClick={onTogglePower}
          title={powered ? 'Apagar la salida (P)' : 'Encender la salida (P)'}
        >
          <span aria-hidden="true" className="power__switch-dot" />
          {powered ? 'ON' : 'OFF'}
        </button>
      </div>

      <Readout supply={supply} />

      <div className="controls__grid controls__grid--pair">
        {knobs.map((spec) => (
          <Knob
            key={spec.key}
            spec={spec}
            value={params[spec.key]}
            onChange={(value) => onParamChange(spec.key, value)}
          />
        ))}
      </div>

      <div className="power__actions">
        <button
          type="button"
          className={`power__test${shortTest ? ' is-active' : ''}`}
          aria-pressed={shortTest}
          onClick={onToggleShort}
        >
          {shortTest ? 'Quitar puente' : 'Probar cortocircuito'}
        </button>
        {failed && (
          <button type="button" className="power__reset" onClick={onReset}>
            Reiniciar banco
          </button>
        )}
      </div>
      <p className="controls__hint">
        La fuente limita la corriente y cae en CC cuando la carga lo exige.
      </p>
    </section>
  )
}
