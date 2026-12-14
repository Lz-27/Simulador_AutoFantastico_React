import { LED_SPECS } from '../constants/simulator.js'
import { engineering, formatEngineering, formatPercent } from '../lib/format.js'

const BIT_LABELS = ['QC', 'QB', 'QA']

export function Telemetry({ telemetry }) {
  const frequency = engineering(telemetry.frequency, 'Hz')
  const bits = [telemetry.bits[2], telemetry.bits[1], telemetry.bits[0]]

  return (
    <section className="telemetry" aria-label="Telemetría del circuito">
      <div className="telemetry__primary">
        <span className="telemetry__label">Frecuencia</span>
        <div className="telemetry__freq">
          <b>{frequency.value}</b>
          <span>{frequency.unit}</span>
        </div>
      </div>

      <dl className="telemetry__stats">
        <div>
          <dt>Periodo T</dt>
          <dd>{formatEngineering(telemetry.period, 's')}</dd>
        </div>
        <div>
          <dt>Ciclo útil</dt>
          <dd>{formatPercent(telemetry.duty)}</dd>
        </div>
        <div>
          <dt>Corriente</dt>
          <dd>{formatEngineering(telemetry.currents.peak, 'A')}</dd>
        </div>
        <div>
          <dt>Tiempo alto</dt>
          <dd>{formatEngineering(telemetry.highTime, 's')}</dd>
        </div>
        <div>
          <dt>Tiempo bajo</dt>
          <dd>{formatEngineering(telemetry.lowTime, 's')}</dd>
        </div>
        <div>
          <dt>Salida</dt>
          <dd className="telemetry__decimal">0{telemetry.count}</dd>
        </div>
      </dl>

      <div className="counter">
        <div className="counter__head">
          <span className="telemetry__label">Secuencia</span>
          <div
            className="counter__bits"
            aria-label={`Bits de salida QC QB QA: ${bits.join(' ')}, valor decimal ${telemetry.count}`}
          >
            {bits.map((bit, index) => (
              <span key={BIT_LABELS[index]} className={`bit${bit ? ' is-on' : ''}`}>
                <i>{BIT_LABELS[index]}</i>
                <b>{bit}</b>
              </span>
            ))}
            <span className="counter__decimal">= {telemetry.count}</span>
          </div>
        </div>
        <ol className="led-row">
          {LED_SPECS.map((led, index) => (
            <li
              key={led.name}
              className={`led-cell${telemetry.count === index ? ' is-on' : ''}`}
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
