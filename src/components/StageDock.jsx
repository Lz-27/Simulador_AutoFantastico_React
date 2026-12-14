import { Icon } from './Icon.jsx'

export function StageDock({ paused, onTogglePause, onReset, onRecenter, onZoomIn, onZoomOut }) {
  return (
    <div className="dock" role="group" aria-label="Controles de simulación">
      <button type="button" className="dock__primary" onClick={onTogglePause}>
        <Icon name={paused ? 'play' : 'pause'} size={15} />
        <span>{paused ? 'Reanudar' : 'Pausar'}</span>
      </button>
      <span className="dock__divider" aria-hidden="true" />
      <button
        type="button"
        className="icon-button"
        aria-label="Restablecer simulación (R)"
        title="Restablecer (R)"
        onClick={onReset}
      >
        <Icon name="reset" size={17} />
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label="Centrar la vista (0)"
        title="Centrar vista (0)"
        onClick={onRecenter}
      >
        <Icon name="target" size={17} />
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label="Alejar la cámara"
        title="Alejar"
        onClick={onZoomOut}
      >
        <Icon name="zoomOut" size={17} />
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label="Acercar la cámara"
        title="Acercar"
        onClick={onZoomIn}
      >
        <Icon name="zoomIn" size={17} />
      </button>
    </div>
  )
}
