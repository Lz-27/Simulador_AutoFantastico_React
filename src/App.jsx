import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AlertCenter } from './components/AlertCenter.jsx'
import { ComponentSheet } from './components/ComponentSheet.jsx'
import { InstrumentPanel } from './components/InstrumentPanel.jsx'
import { Stage } from './components/Stage.jsx'
import { StageDock } from './components/StageDock.jsx'
import { StageToolbar } from './components/StageToolbar.jsx'
import { Icon } from './components/Icon.jsx'
import { DEFAULT_PARAMS } from './constants/simulator.js'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion.js'
import { diagnose } from './lib/diagnostics.js'
import { Simulation } from './lib/simulation.js'
import { loadSettings, saveSettings } from './lib/storage.js'

function App() {
  const [initialSettings] = useState(loadSettings)
  const [params, setParams] = useState(initialSettings.params)
  const [ledColors, setLedColors] = useState(initialSettings.ledColors)
  const [theme, setTheme] = useState(initialSettings.theme)
  const [view, setView] = useState(initialSettings.view)
  const [labels, setLabels] = useState(initialSettings.labels)
  const [autoOrbit, setAutoOrbit] = useState(initialSettings.autoOrbit)
  const [powered, setPowered] = useState(initialSettings.powered)
  const [paused, setPaused] = useState(false)
  const [cinema, setCinema] = useState(false)
  const [shortTest, setShortTest] = useState(false)
  const [inspect, setInspect] = useState(null)
  const [alertRequest, setAlertRequest] = useState(null)

  const sceneRef = useRef(null)
  const [simulation] = useState(() => {
    const instance = new Simulation(initialSettings.params, initialSettings.ledColors)
    instance.setPower(initialSettings.powered)
    return instance
  })
  const [telemetry, setTelemetry] = useState(() => simulation.snapshot())

  const report = useMemo(() => diagnose(telemetry), [telemetry])
  const reducedMotion = usePrefersReducedMotion()

  const handleParamChange = useCallback(
    (key, value) => {
      simulation.setParam(key, value)
      setParams((previous) => {
        if (Object.is(previous[key], value)) return previous
        return { ...previous, [key]: value }
      })
      setTelemetry(simulation.snapshot())
    },
    [simulation],
  )

  const handleReset = useCallback(() => {
    simulation.setParams(DEFAULT_PARAMS)
    simulation.reset()
    simulation.setPower(true)
    setParams({ ...DEFAULT_PARAMS })
    setPowered(true)
    setShortTest(false)
    setPaused(false)
    setTelemetry(simulation.snapshot())
  }, [simulation])

  const handleTogglePause = useCallback(() => {
    setPaused((value) => !value)
  }, [])

  const handleTogglePower = useCallback(() => {
    const next = !powered
    simulation.setPower(next)
    setPowered(next)
    setTelemetry(simulation.snapshot())
  }, [powered, simulation])

  const handleToggleShort = useCallback(() => {
    const next = !shortTest
    simulation.setShortTest(next)
    setShortTest(next)
    setTelemetry(simulation.snapshot())
  }, [shortTest, simulation])

  const handleLedColors = useCallback(
    (next) => {
      simulation.setLedColors(next)
      setLedColors(next)
      setTelemetry(simulation.snapshot())
    },
    [simulation],
  )

  const handleToggleTheme = useCallback(() => {
    setTheme((value) => (value === 'dark' ? 'light' : 'dark'))
  }, [])

  const handleToggleLabels = useCallback(() => {
    setLabels((value) => !value)
  }, [])

  const handleToggleAutoOrbit = useCallback(() => {
    setAutoOrbit((value) => !value)
  }, [])

  const handleToggleCinema = useCallback(() => {
    setCinema((value) => !value)
  }, [])

  const handleZoomIn = useCallback(() => sceneRef.current?.zoom(0.85), [])
  const handleZoomOut = useCallback(() => sceneRef.current?.zoom(1.18), [])
  const handleRecenter = useCallback(() => sceneRef.current?.setView(view), [view])

  const handleInspect = useCallback((target) => setInspect(target), [])
  const handleCloseInspect = useCallback(() => setInspect(null), [])
  const handleNavigate = useCallback((id) => setInspect({ id }), [])
  const handleOpenAlert = useCallback((id) => setAlertRequest(id), [])
  const handleAlertHandled = useCallback(() => setAlertRequest(null), [])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.style.colorScheme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#080b10' : '#e7e3da')
  }, [theme])

  useEffect(() => {
    const timer = setTimeout(() => {
      saveSettings({ params, ledColors, view, labels, autoOrbit, powered, theme })
    }, 300)
    return () => clearTimeout(timer)
  }, [params, ledColors, view, labels, autoOrbit, powered, theme])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.defaultPrevented) return
      if (event.key === 'Escape') {
        if (cinema) {
          event.preventDefault()
          setCinema(false)
        }
        return
      }
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return

      // Con una ficha o un aviso abiertos, el teclado pertenece a la ventana.
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return

      const target = event.target
      if (
        target instanceof Element &&
        target.closest('input, select, textarea, [contenteditable="true"]')
      ) {
        return
      }

      if (event.code === 'Space') {
        // Deja que botones, enlaces y perillas gestionen Espacio con su comportamiento nativo.
        if (target instanceof Element && target.closest('button, a, summary, [role="slider"]')) {
          return
        }
        event.preventDefault()
        setPaused((value) => !value)
        return
      }

      const key = event.key.toLowerCase()
      if (key === 'r') {
        handleReset()
      } else if (key === 'p') {
        handleTogglePower()
      } else if (key === 'l') {
        setLabels((value) => !value)
      } else if (key === 'f') {
        setCinema((value) => !value)
      } else if (key === 't') {
        setTheme((value) => (value === 'dark' ? 'light' : 'dark'))
      } else if (key === 'o') {
        setAutoOrbit((value) => !value)
      } else if (key === '1') {
        setView('iso')
      } else if (key === '2') {
        setView('top')
      } else if (key === '3') {
        setView('front')
      } else if (key === '0') {
        sceneRef.current?.setView(view)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [cinema, handleReset, handleTogglePower, view])

  return (
    <div className={`app${cinema ? ' is-cinema' : ''}`} data-theme={theme}>
      <Stage
        sceneRef={sceneRef}
        simulation={simulation}
        params={params}
        ledColors={ledColors}
        paused={paused}
        theme={theme}
        view={view}
        labels={labels}
        autoOrbit={autoOrbit}
        reducedMotion={reducedMotion}
        onTelemetry={setTelemetry}
        onInspect={handleInspect}
      >
        <div className="stage__top">
          {cinema && (
            <div className="cinema-mark">
              <Icon name="chip" size={18} />
              <span>Pulso</span>
            </div>
          )}
          <StageToolbar
            view={view}
            onViewChange={setView}
            labels={labels}
            onToggleLabels={handleToggleLabels}
            autoOrbit={autoOrbit}
            onToggleAutoOrbit={handleToggleAutoOrbit}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            cinema={cinema}
            onToggleCinema={handleToggleCinema}
          />
        </div>

        <div className="stage__bottom">
          <p className="stage__hint">
            Arrastra para orbitar · rueda para zoom · doble clic en una pieza para inspeccionarla
          </p>
          <StageDock
            paused={paused}
            onTogglePause={handleTogglePause}
            onReset={handleReset}
            onRecenter={handleRecenter}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
          />
          <span className="stage__spacer" aria-hidden="true" />
        </div>
      </Stage>

      <InstrumentPanel
        telemetry={telemetry}
        params={params}
        ledColors={ledColors}
        report={report}
        paused={paused}
        theme={theme}
        simulation={simulation}
        powered={powered}
        shortTest={shortTest}
        onParamChange={handleParamChange}
        onLedColors={handleLedColors}
        onTogglePower={handleTogglePower}
        onToggleShort={handleToggleShort}
        onReset={handleReset}
        onOpenAlert={handleOpenAlert}
        onInspect={() => setInspect({ id: 'counter' })}
      />

      <AlertCenter
        report={report}
        requestedId={alertRequest}
        onRequestHandled={handleAlertHandled}
        onReset={handleReset}
      />

      <ComponentSheet
        target={inspect}
        params={params}
        telemetry={telemetry}
        onClose={handleCloseInspect}
        onNavigate={handleNavigate}
      />
    </div>
  )
}

export default App
