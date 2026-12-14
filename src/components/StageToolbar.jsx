import { VIEWS } from '../constants/simulator.js'
import { Icon } from './Icon.jsx'

function ToolButton({ icon, label, active, onClick }) {
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={onClick}
    >
      <Icon name={icon} size={17} />
    </button>
  )
}

export function StageToolbar({
  view,
  onViewChange,
  labels,
  onToggleLabels,
  autoOrbit,
  onToggleAutoOrbit,
  theme,
  onToggleTheme,
  cinema,
  onToggleCinema,
}) {
  return (
    <div className="toolbar" role="toolbar" aria-label="Herramientas de vista">
      <div className="segmented" role="group" aria-label="Ángulo de cámara">
        {Object.entries(VIEWS).map(([key, option]) => (
          <button
            key={key}
            type="button"
            className={`segmented__item${view === key ? ' is-active' : ''}`}
            aria-pressed={view === key}
            onClick={() => onViewChange(key)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <span className="toolbar__divider" aria-hidden="true" />
      <ToolButton
        icon="tag"
        label={labels ? 'Ocultar etiquetas (L)' : 'Mostrar etiquetas (L)'}
        active={labels}
        onClick={onToggleLabels}
      />
      <ToolButton
        icon="orbit"
        label={autoOrbit ? 'Detener órbita automática (O)' : 'Activar órbita automática (O)'}
        active={autoOrbit}
        onClick={onToggleAutoOrbit}
      />
      <ToolButton
        icon={theme === 'dark' ? 'sun' : 'moon'}
        label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
        onClick={onToggleTheme}
      />
      <ToolButton
        icon={cinema ? 'minimize' : 'maximize'}
        label={cinema ? 'Mostrar instrumentos (F)' : 'Ver solo el 3D (F)'}
        active={cinema}
        onClick={onToggleCinema}
      />
    </div>
  )
}
