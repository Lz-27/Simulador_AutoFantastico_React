import { Icon } from './Icon.jsx'

const ICON_BY_SEVERITY = {
  info: 'info',
  warn: 'warning',
  danger: 'warning',
}

export function Notices({ report, onOpen }) {
  const alerts = report?.alerts ?? []

  return (
    <section className="notices" aria-live="polite" aria-label="Estado de los parámetros">
      {alerts.length === 0 ? (
        <p className="notice notice--ok">
          <span className="notice__icon">
            <Icon name="check" size={15} />
          </span>
          <span>
            <strong>Parámetros dentro de rango.</strong> El CD4017 y los LED trabajan en zona
            segura.
          </span>
        </p>
      ) : (
        alerts.slice(0, 3).map((entry) => (
          <div className={`notice notice--${entry.severity}`} key={entry.id}>
            <span className="notice__icon">
              <Icon name={ICON_BY_SEVERITY[entry.severity] ?? 'info'} size={15} />
            </span>
            <span>
              <strong>{entry.title}</strong>
              <span className="notice__detail">{entry.message}</span>
              <button
                type="button"
                className="notice__action"
                onClick={() => onOpen?.(entry.id)}
              >
                Ver detalle
              </button>
            </span>
          </div>
        ))
      )}
      {alerts.length > 3 && (
        <p className="notices__more">Hay {alerts.length - 3} avisos más activos.</p>
      )}
    </section>
  )
}
