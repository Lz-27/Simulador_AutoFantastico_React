import { ControlRack } from './ControlRack.jsx'
import { Explainer } from './Explainer.jsx'
import { Icon } from './Icon.jsx'
import { Notices } from './Notices.jsx'
import { Oscilloscope } from './Oscilloscope.jsx'
import { SignalFlow } from './SignalFlow.jsx'
import { StatusPill } from './StatusPill.jsx'
import { Telemetry } from './Telemetry.jsx'

export function InstrumentPanel({
  telemetry,
  params,
  paused,
  theme,
  simulation,
  onParamChange,
}) {
  return (
    <aside className="rail" aria-label="Instrumentos del banco">
      <header className="rail__head">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <Icon name="chip" size={22} />
          </span>
          <div className="brand__text">
            <h1>Pulso</h1>
            <p>NE555 astable · ÷6 · 6 LED</p>
          </div>
        </div>
        <StatusPill paused={paused} />
      </header>

      <div className="rail__body">
        <SignalFlow telemetry={telemetry} paused={paused} />
        <Telemetry telemetry={telemetry} />
        <ControlRack params={params} onParamChange={onParamChange} />
        <Oscilloscope simulation={simulation} paused={paused} theme={theme} />
        <Notices warnings={telemetry.warnings} />
        <Explainer />
      </div>

      <footer className="rail__foot">
        <Icon name="keyboard" size={15} />
        <span>
          <kbd>Espacio</kbd> pausa · <kbd>R</kbd> reinicia · <kbd>L</kbd> etiquetas · <kbd>F</kbd> solo 3D
        </span>
      </footer>
    </aside>
  )
}
