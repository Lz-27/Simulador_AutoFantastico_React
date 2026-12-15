import { engineering, formatEngineering, formatFixed, formatPercent } from '../lib/format.js'

export function Telemetry({ telemetry }) {
  const frequency = engineering(telemetry.frequency, 'Hz')
  const { outputs, leds } = telemetry
  const active = outputs.findIndex((value) => value === 1)
  const live = telemetry.clocking
  const idle = '—'

  return (
    <section className="telemetry" aria-label="Telemetría del circuito">
      <div className="telemetry__primary">
        <span className="telemetry__label">Frecuencia</span>
        <div className="telemetry__freq">
          <b>{live ? frequency.value : idle}</b>
          <span>{live ? frequency.unit : ''}</span>
        </div>
      </div>

      <dl className="telemetry__stats">
        <div>
          <dt>Periodo T</dt>
          <dd>{live ? formatEngineering(telemetry.period, 's') : idle}</dd>
        </div>
        <div>
          <dt>Ciclo útil</dt>
          <dd>{live ? formatPercent(telemetry.duty) : idle}</dd>
        </div>
        <div>
          <dt>Corriente LED</dt>
          <dd>{formatFixed(telemetry.currents.peak * 1000, 1)} mA</dd>
        </div>
        <div>
          <dt>Tiempo alto</dt>
          <dd>{live ? formatEngineering(telemetry.highTime, 's') : idle}</dd>
        </div>
        <div>
          <dt>Tiempo bajo</dt>
          <dd>{live ? formatEngineering(telemetry.lowTime, 's') : idle}</dd>
        </div>
        <div>
          <dt>Disipación RL</dt>
          <dd>{formatFixed(telemetry.powers.resistor * 1000, 0)} mW</dd>
        </div>
      </dl>

      <div className="counter">
        <div className="counter__head">
          <span className="telemetry__label">Salidas decodificadas</span>
          <span className="counter__decimal">{telemetry.clocking ? `Q${active}` : '—'}</span>
        </div>
        <div
          className="counter__outputs"
          aria-label={`Salidas del CD4017: ${outputs
            .map((value, index) => `Q${index} ${value ? 'alta' : 'baja'}`)
            .join(', ')}`}
        >
          {outputs.map((value, index) => (
            <span key={`Q${index}`} className={`q-bit${value ? ' is-on' : ''}`}>
              <i>Q{index}</i>
              <b>{value}</b>
            </span>
          ))}
        </div>
        <ol className="led-row">
          {leds.map((led, index) => (
            <li
              key={led.name}
              className={`led-cell${active === index && telemetry.clocking ? ' is-on' : ''}${
                led.damaged ? ' is-damaged' : ''
              }`}
              style={{ '--led': led.color }}
            >
              <span className="led-cell__dot" aria-hidden="true" />
              {led.name}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
