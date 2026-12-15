import { ControlRack } from './ControlRack.jsx'
import { Explainer } from './Explainer.jsx'
import { Icon } from './Icon.jsx'
import { LedPanel } from './LedPanel.jsx'
import { Notices } from './Notices.jsx'
import { Oscilloscope } from './Oscilloscope.jsx'
import { PowerPanel } from './PowerPanel.jsx'
import { SignalFlow } from './SignalFlow.jsx'
import { StatusPill } from './StatusPill.jsx'
import { Telemetry } from './Telemetry.jsx'

export function InstrumentPanel({
  telemetry,
  params,
  ledColors,
  report,
  paused,
  theme,
  simulation,
  powered,
  shortTest,
  onParamChange,
  onLedColors,
  onTogglePower,
  onToggleShort,
  onReset,
  onOpenAlert,
  onInspect,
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
            <p>NE555 + CD4017 · ÷6 · 6 LED</p>
          </div>
        </div>
        <StatusPill paused={paused} level={report.level} />
      </header>

      <div className="rail__body">
        <SignalFlow telemetry={telemetry} paused={paused} />
        <Telemetry telemetry={telemetry} />
        <PowerPanel
          params={params}
          telemetry={telemetry}
          powered={powered}
          shortTest={shortTest}
          onParamChange={onParamChange}
          onTogglePower={onTogglePower}
          onToggleShort={onToggleShort}
          onReset={onReset}
        />
        <ControlRack
          params={params}
          onParamChange={onParamChange}
          group="circuit"
          title="Circuito"
          hint="R1, R2 y C fijan el ritmo · RL limita la corriente de los LED"
        />
        <ControlRack
          params={params}
          onParamChange={onParamChange}
          group="sim"
          title="Simulación"
          meta="tiempo"
          hint="Multiplica el tiempo del banco sin alterar la electricidad"
        />
        <LedPanel colors={ledColors} leds={telemetry.leds} onChange={onLedColors} />
        <Oscilloscope simulation={simulation} paused={paused} theme={theme} />
        <Notices report={report} onOpen={onOpenAlert} />
        <Explainer onInspect={onInspect} />
      </div>

      <footer className="rail__foot">
        <Icon name="keyboard" size={15} />
        <span>
          <kbd>Espacio</kbd> pausa · <kbd>R</kbd> reinicia · <kbd>P</kbd> fuente ·{' '}
          <kbd>F</kbd> solo 3D
        </span>
      </footer>
    </aside>
  )
}
