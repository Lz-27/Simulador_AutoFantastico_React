import { memo } from 'react'
import { Icon } from './Icon.jsx'

/** Explicación pedagógica, disponible sin salir del simulador. */
export const Explainer = memo(function Explainer({ onInspect }) {
  return (
    <details className="explainer">
      <summary>
        <span className="section-title">Cómo funciona</span>
        <Icon name="chevron" size={16} />
      </summary>
      <div className="explainer__body">
        <p>
          El NE555 carga el capacitor C entre un tercio y dos tercios de Vcc. Esa oscilación se
          convierte en una onda cuadrada en la salida: alta mientras carga, baja mientras descarga.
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
          <div>
            <dt>Corriente del LED</dt>
            <dd>
              <code>I = (Vcc − Vf) / RL</code>
            </dd>
          </div>
        </dl>
        <p>
          El CD4017 avanza una salida con cada flanco de reloj y solo una queda en alta. La patilla
          de reset está unida a Q6, así que la cuenta recorre Q0 → Q5 y vuelve a empezar: el reloj
          queda dividido entre seis y cada paso enciende un LED distinto.
        </p>
        <p>
          La corriente de cada LED depende de su color y de RL. Si sube demasiado, el LED se
          calienta y termina quemándose; si RL es muy baja, la resistencia se abre. La fuente
          también protege el montaje: al alcanzar el límite de corriente baja la tensión en modo CC
          y, ante un cortocircuito, corta la salida.
        </p>
        <button type="button" className="explainer__inspect" onClick={onInspect}>
          <Icon name="info" size={15} />
          Ver la ficha del CD4017
        </button>
        <p className="explainer__tip">
          Doble clic sobre cualquier pieza del 3D abre su foto, su función y su papel en el circuito.
        </p>
      </div>
    </details>
  )
})
