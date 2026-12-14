import { DEFAULT_PARAMS, LED_SPECS, LIMITS } from '../constants/simulator.js'

const LN2 = Math.LN2

/**
 * Modelo del 555 astable + contador 74LS90 en configuración ÷6.
 *
 * La simulación es analítica: no guarda un historial de muestras, solo el
 * estado instantáneo. Así el osciloscopio puede reconstruir la ventana de
 * tiempo hacia atrás sin coste de memoria y el render corre a 60 fps.
 */
export class Simulation {
  constructor(params = DEFAULT_PARAMS) {
    this.params = { ...DEFAULT_PARAMS, ...params }
    this.out = 1
    this.phase = 0
    this.count = 0
    this.accum = [0, 0, 0, 0, 0, 0]
    this.display = [1, 0, 0, 0, 0, 0]
    this.elapsed = 0
  }

  get highTime() {
    return LN2 * (this.params.R1 + this.params.R2) * this.params.C
  }

  get lowTime() {
    return LN2 * this.params.R2 * this.params.C
  }

  get period() {
    return this.highTime + this.lowTime
  }

  get halfDuration() {
    return this.out ? this.highTime : this.lowTime
  }

  get bits() {
    return [this.count & 1, (this.count >> 1) & 1, (this.count >> 2) & 1]
  }

  setParam(key, value) {
    if (!(key in this.params)) return
    // Conserva la fracción del semiciclo actual para que el cambio de valor
    // no produzca un salto visual en el osciloscopio.
    const fraction = this.halfDuration > 0 ? this.phase / this.halfDuration : 0
    this.params[key] = value
    this.phase = fraction * this.halfDuration
  }

  setParams(next) {
    for (const [key, value] of Object.entries(next)) this.setParam(key, value)
  }

  advance(dt) {
    if (!(dt > 0)) return
    this.accum.fill(0)
    let remaining = Math.min(dt, 30)
    let guard = 0

    while (remaining > 1e-9 && guard++ < 4000) {
      const left = this.halfDuration - this.phase
      if (remaining < left) {
        this.phase += remaining
        this.accum[this.count] += remaining
        remaining = 0
      } else {
        this.accum[this.count] += left
        remaining -= left
        this.phase = 0
        this.out ^= 1
        // El contador avanza en el flanco de bajada, igual que el 74LS90.
        if (this.out === 0) this.count = (this.count + 1) % 6
      }
    }

    const total = this.accum.reduce((sum, value) => sum + value, 0)
    const smoothing = 1 - Math.exp(-dt * 22)
    for (let i = 0; i < 6; i += 1) {
      const target = total > 0 ? this.accum[i] / total : this.display[i]
      this.display[i] += (target - this.display[i]) * smoothing
    }
    this.elapsed += dt
  }

  reset() {
    this.out = 1
    this.phase = 0
    this.count = 0
    this.accum.fill(0)
    this.display = [1, 0, 0, 0, 0, 0]
    this.elapsed = 0
  }

  ledBrightness(index) {
    const spec = LED_SPECS[index]
    if (!spec) return 0
    const current = Math.max(0, this.params.V - 0.7 - spec.vf) / this.params.RL
    return Math.max(0, Math.min(1, this.display[index] * Math.min(1, current / 0.008)))
  }

  snapshot() {
    const { V, RL } = this.params
    const highTime = this.highTime
    const lowTime = this.lowTime
    const period = highTime + lowTime
    const frequency = period > 0 ? 1 / period : 0
    const currentBlue = Math.max(0, V - 0.7 - 3) / RL
    const currentRed = Math.max(0, V - 0.7 - 1.9) / RL
    const peakCurrent = Math.max(currentBlue, currentRed)
    const warnings = []

    if (V < LIMITS.vcc[0] || V > LIMITS.vcc[1]) {
      warnings.push({
        id: 'vcc',
        tone: 'danger',
        title: 'Vcc fuera del rango del 74LS90',
        detail: `Ajusta la fuente entre 4,75 y 5,25 V. Ahora entrega ${V.toFixed(2)} V.`,
      })
    }

    if (peakCurrent > LIMITS.ledCurrent) {
      warnings.push({
        id: 'current',
        tone: 'danger',
        title: 'Corriente excesiva en los LED',
        detail: `Cada LED recibe hasta ${Math.round(peakCurrent * 1000)} mA. Sube RL por encima de ${Math.ceil(
          (Math.max(V - 0.7 - 3, V - 0.7 - 1.9) / LIMITS.ledCurrent) / 10,
        ) * 10} Ω o baja Vcc.`,
      })
    }

    if (frequency > LIMITS.readableFrequency) {
      warnings.push({
        id: 'frequency',
        tone: 'warn',
        title: 'Frecuencia demasiado alta para verla',
        detail: `A ${Math.round(frequency)} Hz los seis LEDs parecerán encendidos a la vez. Sube C o R2.`,
      })
    }

    return {
      highTime,
      lowTime,
      period,
      frequency,
      duty: period > 0 ? highTime / period : 0,
      count: this.count,
      bits: this.bits,
      out: this.out,
      currents: { blue: currentBlue, red: currentRed, peak: peakCurrent },
      warnings,
      display: [...this.display],
      elapsed: this.elapsed,
    }
  }
}
