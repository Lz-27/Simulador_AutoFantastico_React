import { useEffect, useRef } from 'react'
import { COMPONENTS, componentInfo } from '../lib/componentInfo.js'
import { ComponentArt } from './ComponentArt.jsx'
import { Icon } from './Icon.jsx'

const ORDER = ['timer', 'counter', 'resistor', 'capacitor', 'led', 'diode', 'supply', 'breadboard']

/**
 * Ficha del componente. Se abre con doble clic sobre la pieza en el 3D y deja
 * cambiar de componente sin cerrar la ventana.
 */
export function ComponentSheet({ target, params, telemetry, onClose, onNavigate }) {
  const closeRef = useRef(null)
  const info = target ? componentInfo(target.id, { params, telemetry, ledIndex: target.ledIndex }) : null

  useEffect(() => {
    if (!target) return undefined
    const previous = document.activeElement
    closeRef.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const dialog = document.querySelector('.sheet')
      if (!dialog) return
      const items = [...dialog.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')].filter(
        (element) => !element.hasAttribute('disabled'),
      )
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [target, onClose])

  if (!info) return null

  return (
    <div
      className="sheet-window"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <aside
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        aria-describedby="sheet-description"
      >
        <header className="sheet__head">
          <div>
            <span className="sheet__package">{info.package}</span>
            <h2 id="sheet-title" className="sheet__title">
              {info.title}
            </h2>
          </div>
          <button
            type="button"
            className="sheet__close"
            ref={closeRef}
            onClick={onClose}
            aria-label="Cerrar ficha del componente"
          >
            <Icon name="close" size={17} />
          </button>
        </header>

        <figure className="sheet__photo">
          <ComponentArt id={info.art} />
          <figcaption>Vista ilustrada · doble clic en el 3D para volver a inspeccionar</figcaption>
        </figure>

        <p id="sheet-description" className="sheet__text">
          {info.description}
        </p>

        {info.live.length > 0 && (
          <dl className="sheet__live">
            {info.live.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}

        <section className="sheet__role">
          <h3>
            <Icon name="arrow" size={14} /> En este montaje
          </h3>
          <p>{info.role}</p>
        </section>

        <dl className="sheet__specs">
          {info.specs.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <nav className="sheet__nav" aria-label="Otros componentes">
          {ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className="sheet__chip"
              aria-current={id === info.id ? 'true' : undefined}
              onClick={() => onNavigate(id)}
            >
              {COMPONENTS[id].name}
            </button>
          ))}
        </nav>
      </aside>
    </div>
  )
}
