import { memo } from 'react'
import { Icon } from './Icon.jsx'

/** Explicación pedagógica, disponible sin salir del simulador. */
export const Explainer = memo(function Explainer() {
  return (
    <details className="explainer">
      <summary>
        <span className="section-title">Cómo funciona</span>
        <Icon name="chevron" size={16} />
      </summary>
      <div className="explainer__body">
        <p>
          El NE555 carga el capacitor C entre un tercio y dos tercios de Vcc. Esa oscilación se convierte en una
          onda cuadrada en la salida: alta mientras carga, baja mientras descarga.
        </p>
        <dl className="explainer__formulas">
          <div>
            <dt>Tiempo en alto</dt>
            <dd>
              <code>t₁ = ln 2 · (R1 + R2) · C</code>
            </dd>
          </div>
          <div>
            <dt>Tiempo en bajo</dt>
            <dd>
              <code>t₂ = ln 2 · R2 · C</code>
            </dd>
          </div>
          <div>
            <dt>Frecuencia</dt>
            <dd>
              <code>f = 1 / (t₁ + t₂)</code>
            </dd>
          </div>
        </dl>
        <p>
          El SN74LS90 recibe cada flanco de bajada y avanza su cuenta de 0 a 5 antes de reiniciarse. La señal queda
          dividida entre seis y cada paso enciende un LED distinto: la secuencia visible recorre L1 → L6.
        </p>
        <p>
          Sube R2 o C para ralentizar el conteo; bájalos para acelerarlo. RL no cambia la frecuencia: solo limita la
          corriente que atraviesa los LED.
        </p>
      </div>
    </details>
  )
})
