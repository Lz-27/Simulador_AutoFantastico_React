import { Icon } from './Icon.jsx'

export function Notices({ warnings }) {
  return (
    <section className="notices" aria-live="polite" aria-label="Estado de los parámetros">
      {warnings.length === 0 ? (
        <p className="notice notice--ok">
          <span className="notice__icon">
            <Icon name="check" size={15} />
          </span>
          <span>
            <strong>Parámetros dentro de rango.</strong> El 74LS90 y los LED trabajan en zona segura.
          </span>
        </p>
      ) : (
        warnings.map((warning) => (
          <div className={`notice notice--${warning.tone}`} key={warning.id}>
            <span className="notice__icon">
              <Icon name="warning" size={15} />
            </span>
            <span>
              <strong>{warning.title}</strong>
              <span className="notice__detail">{warning.detail}</span>
            </span>
          </div>
        ))
      )}
    </section>
  )
}
