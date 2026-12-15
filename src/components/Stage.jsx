import { useEffect, useRef } from 'react'
import { SceneEngine } from '../lib/scene/SceneEngine.js'

/**
 * Contiene el canvas y el bucle de animación. El motor 3D y la simulación son
 * imperativos: aquí no se guarda estado por frame ni se re-renderiza React.
 */
export function Stage({
  sceneRef,
  simulation,
  params,
  ledColors,
  paused,
  theme,
  view,
  labels,
  autoOrbit,
  reducedMotion,
  onTelemetry,
  onInspect,
  children,
}) {
  const canvasRef = useRef(null)
  const labelsRef = useRef(null)
  const pausedRef = useRef(paused)
  const telemetryRef = useRef(onTelemetry)
  const inspectRef = useRef(onInspect)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    telemetryRef.current = onTelemetry
  }, [onTelemetry])

  useEffect(() => {
    inspectRef.current = onInspect
  }, [onInspect])

  const initialOptions = useRef({
    theme,
    view,
    labels,
    autoOrbit,
    reducedMotion,
    params,
    ledColors,
    onInspect: (target) => inspectRef.current?.(target),
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const engine = new SceneEngine(canvas, labelsRef.current, initialOptions.current)
    sceneRef.current = engine

    const observer = new ResizeObserver(() => engine.resize())
    observer.observe(canvas)

    let frame = 0
    let last = performance.now()
    let telemetryClock = 0
    telemetryRef.current?.(simulation.snapshot())

    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!pausedRef.current && !document.hidden) simulation.advance(dt * simulation.params.S)
      engine.render(dt, simulation)

      telemetryClock += dt
      if (telemetryClock >= 0.1) {
        telemetryClock = 0
        telemetryRef.current?.(simulation.snapshot())
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      if (sceneRef.current === engine) sceneRef.current = null
      engine.dispose()
    }
  }, [sceneRef, simulation])

  useEffect(() => {
    sceneRef.current?.syncParams(params)
  }, [params, sceneRef])

  useEffect(() => {
    sceneRef.current?.setLedColors(ledColors)
  }, [ledColors, sceneRef])

  useEffect(() => {
    sceneRef.current?.setTheme(theme)
  }, [theme, sceneRef])

  useEffect(() => {
    sceneRef.current?.setLabelsVisible(labels)
  }, [labels, sceneRef])

  useEffect(() => {
    sceneRef.current?.setAutoOrbit(autoOrbit)
  }, [autoOrbit, sceneRef])

  useEffect(() => {
    sceneRef.current?.setView(view)
  }, [view, sceneRef])

  useEffect(() => {
    if (sceneRef.current) sceneRef.current.reducedMotion = reducedMotion
  }, [reducedMotion, sceneRef])

  return (
    <main className="stage">
      <canvas
        ref={canvasRef}
        className="stage__canvas"
        tabIndex={0}
        role="img"
        aria-label="Protoboard 3D interactiva con un temporizador NE555, un contador CD4017 y seis LED. Arrastra para girar, usa la rueda para acercar, las flechas del teclado para orbitar y el doble clic sobre una pieza para ver su ficha."
        aria-describedby="scene-description"
      />
      <div ref={labelsRef} className="stage__labels" data-visible="true" aria-hidden="true" />
      <div className="stage__vignette" aria-hidden="true" />
      <p id="scene-description" className="sr-only">
        El NE555 genera pulsos que el CD4017 divide entre seis. Cada paso enciende uno de los seis
        LED de la protoboard. Los valores de frecuencia, tensión, corriente y señales se muestran en
        el panel de instrumentos.
      </p>
      <div className="stage__ui">{children}</div>
    </main>
  )
}
