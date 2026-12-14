import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Simulation } from '../src/lib/simulation.js'
import { DEFAULT_PARAMS, LIMITS } from '../src/constants/simulator.js'
import { diagnose } from '../src/lib/diagnostics.js'

const close = (actual, expected, tolerance, message) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${message ?? 'valor'}: esperado ${expected} ± ${tolerance}, recibido ${actual}`,
  )
}

const run = (simulation, seconds, step = 1 / 60) => {
  let left = seconds
  while (left > 0) {
    simulation.advance(Math.min(step, left))
    left -= step
  }
}

test('el 555 produce la frecuencia esperada con los valores por defecto', () => {
  const simulation = new Simulation(DEFAULT_PARAMS)
  assert.ok(simulation.period > 0)
  close(simulation.period, 0.6584, 0.001, 'periodo')
  close(1 / simulation.period, 1.519, 0.01, 'frecuencia')
  close(simulation.highTime / simulation.period, 0.505, 0.01, 'ciclo útil')
})

test('la corriente de LED por defecto queda en zona segura', () => {
  const simulation = new Simulation(DEFAULT_PARAMS)
  const snapshot = simulation.snapshot()
  close(snapshot.currents.active, (5 - 3.2) / 330, 1e-6, 'corriente del LED activo')
  close(snapshot.currents.peak, (5 - 1.9) / 330, 1e-6, 'peor rama (LED rojo)')
  assert.ok(snapshot.currents.peak < LIMITS.ledMaxCurrent)
  assert.equal(snapshot.supply.mode, 'CV')
  assert.ok(snapshot.powers.resistor < LIMITS.resistorPower)
})

test('la fuente entra en modo CC y baja la tensión al alcanzar el límite', () => {
  const simulation = new Simulation({ ...DEFAULT_PARAMS, V: 12, RL: 100, I: 0.03 })
  const snapshot = simulation.snapshot()
  assert.equal(snapshot.supply.mode, 'CC')
  close(snapshot.supply.current, 0.03, 0.001, 'corriente limitada')
  close(snapshot.supply.voltage, 5.6, 0.05, 'tensión de trabajo')
  assert.ok(snapshot.supply.voltage < 12)
})

test('sin tensión suficiente el 555 no oscila y los LED se apagan', () => {
  const simulation = new Simulation({ ...DEFAULT_PARAMS, V: 3 })
  assert.equal(simulation.snapshot().clocking, false)
  run(simulation, 1)
  assert.ok(simulation.ledBrightness(0) < 0.05)
  assert.equal(simulation.count, 0)
})

test('una sobretensión daña el integrado y bloquea la fuente', () => {
  const simulation = new Simulation({ ...DEFAULT_PARAMS, V: 17 })
  run(simulation, 0.2)
  const snapshot = simulation.snapshot()
  assert.equal(snapshot.failures.chip, true)
  assert.equal(snapshot.supply.mode, 'FAULT')
  assert.equal(snapshot.clocking, false)
})

test('el cortocircuito de prueba dispara la protección y se puede reiniciar', () => {
  const simulation = new Simulation(DEFAULT_PARAMS)
  simulation.setShortTest(true)
  run(simulation, 0.4)
  const snapshot = simulation.snapshot()
  assert.equal(snapshot.failures.short, true)
  assert.equal(snapshot.supply.mode, 'FAULT')
  assert.equal(simulation.ledBrightness(0), 0)

  simulation.setShortTest(false)
  simulation.reset()
  assert.equal(simulation.snapshot().supply.mode, 'CV')
})

test('una RL demasiado baja quema el LED o abre la resistencia', () => {
  const simulation = new Simulation({ ...DEFAULT_PARAMS, RL: 5, I: 1.5 })
  run(simulation, 1.2)
  const snapshot = simulation.snapshot()
  assert.ok(
    snapshot.failures.leds.some(Boolean) || snapshot.failures.resistor,
    'debe registrarse algún daño',
  )
  assert.equal(diagnose(snapshot).level, 'fault')
})

test('el contador avanza una posición por periodo y se mantiene entre 0 y 5', () => {
  const simulation = new Simulation(DEFAULT_PARAMS)
  const period = simulation.period
  run(simulation, period * 3.5)
  assert.ok(simulation.count >= 0 && simulation.count < 6)
  assert.equal(simulation.count, 3)
  run(simulation, period * 12)
  assert.ok(simulation.count >= 0 && simulation.count < 6)
})

test('cambiar el color de un LED actualiza su tensión directa y la corriente', () => {
  const simulation = new Simulation(DEFAULT_PARAMS, ['red', 'red', 'red', 'red', 'red', 'red'])
  const red = simulation.snapshot()
  close(red.currents.peak, (5 - 1.9) / 330, 1e-6, 'corriente del LED rojo')

  simulation.setLedColors(['blue', 'blue', 'blue', 'blue', 'blue', 'blue'])
  const blue = simulation.snapshot()
  close(blue.currents.peak, (5 - 3.2) / 330, 1e-6, 'corriente del LED azul')
  assert.ok(blue.currents.peak < red.currents.peak)
})

test('el diagnóstico no genera avisos con los valores de fábrica', () => {
  const simulation = new Simulation(DEFAULT_PARAMS)
  const report = diagnose(simulation.snapshot())
  assert.equal(report.level, 'ok')
  assert.equal(report.alerts.length, 0)
})

test('el diagnóstico detecta corriente excesiva y fuente limitada', () => {
  const overcurrent = new Simulation({ ...DEFAULT_PARAMS, RL: 33 })
  const report = diagnose(overcurrent.snapshot())
  assert.equal(report.level, 'danger')
  assert.ok(report.alerts.some((entry) => entry.id === 'led-current'))

  const limited = new Simulation({ ...DEFAULT_PARAMS, V: 12, RL: 100, I: 0.03 })
  const limitedReport = diagnose(limited.snapshot())
  assert.ok(limitedReport.alerts.some((entry) => entry.id === 'current-limit'))
})
