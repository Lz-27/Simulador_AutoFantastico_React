import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from './Icon.jsx'

const SEVERITY_LABEL = {
  danger: 'Peligro',
  warn: 'Advertencia',
  info: 'Información',
}

const SEVERITY_ICON = {
  danger: 'warning',
  warn: 'warning',
  info: 'info',
}

function useFocusTrap(active, panelRef) {
  useEffect(() => {
    if (!active) return undefined
    const panel = panelRef.current
    if (!panel) return undefined

    const previous = document.activeElement
    const focusables = () =>
      [...panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(
        (element) => !element.hasAttribute('disabled'),
      )

    focusables()[0]?.focus()

    const onKeyDown = (event) => {
      if (event.key !== 'Tab') return
      const items = focusables()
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

    panel.addEventListener('keydown', onKeyDown)
    return () => {
      panel.removeEventListener('keydown', onKeyDown)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [active, panelRef])
}

/**
 * Centro de avisos. Las fallas graves se muestran como ventana modal; el resto
 * aparece como ventanas flotantes sobre la escena y se retiran al corregirse.
 */
export function AlertCenter({ report, requestedId, onRequestHandled, onReset }) {
  // El descarte se recuerda por mensaje: si el aviso cambia (otra tensión, otra
  // corriente) vuelve a mostrarse; el mismo aviso descartado no insiste.
  const [dismissed, setDismissed] = useState({})
  const [hiddenToasts, setHiddenToasts] = useState({})
  const panelRef = useRef(null)

  const alerts = report?.alerts ?? []
  const requested = alerts.find((entry) => entry.id === requestedId) ?? null
  const isDismissed = (entry) => dismissed[entry.id] === entry.message
  const isHidden = (entry) => hiddenToasts[entry.id] === entry.message
  // Solo las averías latcheadas abren ventana solas; los parámetros peligrosos
  // avisan con ventanas flotantes para no interrumpir el ajuste de las perillas.
  const danger =
    report?.level === 'fault'
      ? alerts.find((entry) => entry.severity === 'danger' && !isDismissed(entry)) ?? null
      : null
  const open = requested ?? danger
  const openId = open?.id ?? null
  const openMessage = open?.message ?? null

  useFocusTrap(Boolean(open), panelRef)

  const close = useCallback(() => {
    if (openId && openMessage !== null) {
      setDismissed((map) =>
        map[openId] === openMessage ? map : { ...map, [openId]: openMessage },
      )
    }
    onRequestHandled?.()
  }, [openId, openMessage, onRequestHandled])

  useEffect(() => {
    if (!openId) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openId, close])

  const handleReset = () => {
    setDismissed({})
    setHiddenToasts({})
    onRequestHandled?.()
    onReset?.()
  }

  const toasts = alerts.filter((entry) => entry.id !== openId && !isHidden(entry)).slice(0, 2)

  return (
    <>
      {toasts.length > 0 && (
        <div className="toast-stack" aria-live="polite">
          {toasts.map((entry) => (
            <div key={entry.id} className={`toast toast--${entry.severity}`}>
              <span className="toast__icon">
                <Icon name={SEVERITY_ICON[entry.severity]} size={16} />
              </span>
              <div className="toast__body">
                <strong>{entry.title}</strong>
                <p>{entry.message}</p>
              </div>
              <button
                type="button"
                className="toast__close"
                aria-label={`Ocultar ${entry.title}`}
                onClick={() =>
                  setHiddenToasts((map) =>
                    map[entry.id] === entry.message ? map : { ...map, [entry.id]: entry.message },
                  )
                }
              >
                <Icon name="close" size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div
          className="alert-window"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close()
          }}
        >
          <div
            className="alert-window__panel"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="alert-title"
            aria-describedby="alert-body"
            data-severity={open.severity}
            ref={panelRef}
          >
            <header className="alert-window__head">
              <span className="alert-window__badge" data-severity={open.severity}>
                <Icon name={SEVERITY_ICON[open.severity] ?? 'info'} size={16} />
                {SEVERITY_LABEL[open.severity] ?? 'Aviso'}
              </span>
              <button
                type="button"
                className="alert-window__close"
                aria-label="Cerrar aviso"
                onClick={close}
              >
                <Icon name="close" size={16} />
              </button>
            </header>
            <h2 id="alert-title" className="alert-window__title">
              {open.title}
            </h2>
            <p id="alert-body" className="alert-window__body">
              {open.message}
            </p>
            {open.hint && (
              <p className="alert-window__hint">
                <Icon name="arrow" size={14} />
                <span>{open.hint}</span>
              </p>
            )}
            <footer className="alert-window__actions">
              <button type="button" className="alert-window__ok" onClick={close}>
                Entendido
              </button>
              {open.action === 'reset' && (
                <button type="button" className="alert-window__reset" onClick={handleReset}>
                  Reiniciar banco
                </button>
              )}
            </footer>
          </div>
        </div>
      )}
    </>
  )
}
