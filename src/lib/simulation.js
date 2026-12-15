import {
  DEFAULT_LED_COLORS,
  DEFAULT_PARAMS,
  LED_PALETTE_BY_ID,
  LIMITS,
  ledSpec,
} from '../constants/simulator.js'

const LN2 = Math.LN2

const clamp01 = (value) => Math.max(0, Math.min(1, value))

const voltageOf = (colorId) => LED_PALETTE_BY_ID[colorId]?.vf ?? 1.9

/**
 * Modelo del 555 astable + CD4017 configurado como divisor entre seis.
 *
 * Dos capas conviven aquí:
 *  1. El tiempo: ecuaciones del 555 (`t = ln2·R·C`) y un contador que avanza en
 *     cada flanco de reloj, como el CD4017 real.
 *  2. La electricidad: la fuente resuelve su punto de trabajo (CV o CC con
 *     límite de corriente), calcula la corriente de cada rama de LED y acumula
 *     el estrés térmico que termina en averías.
 *
 * La simulación es analítica: no guarda historial de muestras, solo el estado
 * instantáneo, así el osciloscopio reconstruye la ventana hacia atrás sin
 * consumir memoria y el render corre a 60 fps.
 */
export class Simulation {
  constructor(params = DEFAULT_PARAMS, ledColors = DEFAULT_LED_COLORS) {
    this.params = { ...DEFAULT_PARAMS, ...params }
    this.ledColors = [...ledColors]
    this.out = 1
    this.phase = 0
    this.count = 0
    this.accum = [0, 0, 0, 0, 0, 0]
    this.display = [1, 0, 0, 0, 0, 0]
    this.elapsed = 0
    this.powered = true
    this.shortTest = false
    this.stress = { leds: [0, 0, 0, 0, 0, 0], resistor: 0, short: 0 }
    this.failures = {
      leds: [false, false, false, false, false, false],
      resistor: false,
      chip: false,
      short: false,
    }
    this.electrical = this.solve()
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

  get vfs() {
    return this.ledColors.map(voltageOf)
  }

  /** Compatibilidad con la lectura binaria anterior del contador. */
  get bits() {
    return [this.count & 1, (this.count >> 1) & 1, (this.count >> 2) & 1]
  }

  get outputs() {
    const values = new Array(6).fill(0)
    if (this.electrical.clocking && this.powered) values[this.count] = 1
    return values
  }

  get hasFailure() {
    const { leds, resistor, chip, short } = this.failures
    return short || chip || resistor || leds.some(Boolean)
  }

  /**
   * Punto de trabajo de la fuente. La carga es el consumo propio del 555 más la
   * rama del LED activo (el CD4017 enciende una salida cada vez). Si la demanda
   * supera el límite, la tensión cae hasta que la corriente coincide: modo CC.
   */
  solve() {
    const { V, I: limit, RL } = this.params
    const activeVf = this.vfs[this.count] ?? Math.min(...this.vfs)
    // Una resistencia abierta o un LED quemado dejan la rama del LED sin camino.
    const branchOpen = this.failures.resistor || Boolean(this.failures.leds[this.count])
    const demandAt = (voltage) => {
      if (!(voltage > 0)) return 0
      // El consumo propio del 555 aparece en cuanto la fuente entrega tensión útil.
      const quiescent = voltage >= 1 ? LIMITS.quiescentCurrent : LIMITS.quiescentCurrent * voltage
      const branch = branchOpen ? 0 : Math.max(0, (voltage - activeVf) / Math.max(RL, 0.01))
      return quiescent + branch
    }

    const wanted = demandAt(V)
    const safeLimit = Math.max(limit, LIMITS.minCurrentLimit)
    let voltage = V
    let current = wanted
    let mode = 'CV'

    if (this.failures.short || this.failures.chip) {
      voltage = 0
      current = 0
      mode = 'FAULT'
    } else if (!this.powered) {
      voltage = 0
      current = 0
      mode = 'OFF'
    } else if (wanted > safeLimit) {
      let low = 0
      let high = V
      for (let step = 0; step < 48; step += 1) {
        const middle = (low + high) / 2
        if (demandAt(middle) < safeLimit) low = middle
        else high = middle
      }
      voltage = (low + high) / 2
      current = demandAt(voltage)
      mode = 'CC'
    }

    const ledCurrents = this.vfs.map((vf, index) =>
      this.failures.resistor || this.failures.leds[index] || voltage <= vf
        ? 0
        : (voltage - vf) / Math.max(RL, 0.01),
    )
    const activeCurrent = ledCurrents[this.count] ?? 0
    const peakCurrent = Math.max(0, ...ledCurrents)
    const resistorAt = (current) => current * current * RL
    const clocking =
      this.powered &&
      mode !== 'FAULT' &&
      !this.failures.chip &&
      voltage >= LIMITS.icMinVoltage

    return {
      mode,
      voltage,
      current,
      demanded: wanted,
      limit: safeLimit,
      power: voltage * current,
      ledCurrents,
      activeCurrent,
      peakCurrent,
      activePower: resistorAt(activeCurrent),
      peakPower: resistorAt(peakCurrent),
      clocking,
      voltageDrop: Math.max(0, V - voltage),
    }
  }

  /** Estado listo para la escena 3D y para la telemetría de la fuente. */
  supplyState() {
    const electric = this.electrical
    return {
      mode: electric.mode,
      voltage: electric.voltage,
      current: electric.current,
      demanded: electric.demanded,
      limit: this.params.I,
      setVoltage: this.params.V,
      power: electric.power,
      powered: this.powered,
      short: this.failures.short,
      failed: electric.mode === 'FAULT',
      overloaded: electric.mode === 'CC',
    }
  }

  setParam(key, value) {
    if (!(key in this.params)) return
    // Conserva la fracción del semiciclo actual para que el cambio de valor
    // no produzca un salto visual en el osciloscopio.
    const fraction = this.halfDuration > 0 ? this.phase / this.halfDuration : 0
    this.params[key] = value
    this.phase = fraction * this.halfDuration
    this.electrical = this.solve()
  }

  setParams(next) {
    for (const [key, value] of Object.entries(next)) this.setParam(key, value)
  }

  setPower(enabled) {
    this.powered = Boolean(enabled)
    this.electrical = this.solve()
  }

  setLedColors(colors) {
    this.ledColors = colors.map((colorId, index) => {
      const valid = LED_PALETTE_BY_ID[colorId] ? colorId : DEFAULT_LED_COLORS[index]
      // Cambiar un LED quemado equivale a sustituirlo: vuelve a funcionar.
      if (this.failures.leds[index] && valid !== this.ledColors[index]) {
        this.failures.leds[index] = false
        this.stress.leds[index] = 0
      }
      return valid
    })
    this.electrical = this.solve()
  }

  /** Simula un puente accidental entre +V y GND. */
  setShortTest(active) {
    this.shortTest = Boolean(active)
    if (!this.shortTest) this.stress.short = 0
  }

  /**
   * Acumula daño por sobretensión, sobrecorriente y disipación. Es lo que hace
   * que una mala combinación de perillas termine apagando el banco.
   */
  updateStress(dt) {
    const electric = this.electrical

    if (this.powered && this.params.V > LIMITS.damageVoltage) {
      this.failures.chip = true
    }

    const overloadDemand = electric.demanded > LIMITS.shortCircuitCurrent
    if (this.shortTest || overloadDemand) {
      this.stress.short += dt
      if (this.stress.short >= LIMITS.shortCircuitTime) this.failures.short = true
    } else {
      this.stress.short = 0
    }

    const powered = this.powered && !this.failures.chip && !this.failures.short

    electric.ledCurrents.forEach((current, index) => {
      if (!powered) {
        this.stress.leds[index] = 0
        return
      }
      if (current > LIMITS.ledDamageCurrent) {
        this.stress.leds[index] += dt
        if (this.stress.leds[index] >= LIMITS.ledDamageTime) {
          this.failures.leds[index] = true
        }
      } else if (this.stress.leds[index] > 0) {
        this.stress.leds[index] = Math.max(0, this.stress.leds[index] - dt * 0.5)
      }
    })

    if (powered && electric.peakPower > LIMITS.resistorDamagePower) {
      this.stress.resistor += dt
      if (this.stress.resistor >= LIMITS.resistorDamageTime) this.failures.resistor = true
    } else {
      this.stress.resistor = Math.max(0, this.stress.resistor - dt * 0.5)
    }

    this.electrical = this.solve()
  }

  advance(dt) {
    if (!(dt > 0)) return
    this.updateStress(dt)

    const electric = this.electrical
    this.elapsed += dt

    if (!electric.clocking) {
      // Sin reloj no hay salida activa: los LED se apagan con la misma suavidad
      // con la que se encendían.
      const decay = 1 - Math.exp(-dt * 14)
      for (let i = 0; i < 6; i += 1) this.display[i] += (0 - this.display[i]) * decay
      return
    }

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
        // El CD4017 avanza con el flanco de subida de su reloj.
        if (this.out === 1) this.count = (this.count + 1) % 6
      }
    }

    const total = this.accum.reduce((sum, value) => sum + value, 0)
    const smoothing = 1 - Math.exp(-dt * 22)
    for (let i = 0; i < 6; i += 1) {
      const target = total > 0 ? this.accum[i] / total : this.display[i]
      this.display[i] += (target - this.display[i]) * smoothing
    }
  }

  reset() {
    this.out = 1
    this.phase = 0
    this.count = 0
    this.accum.fill(0)
    this.display = [1, 0, 0, 0, 0, 0]
    this.elapsed = 0
    this.stress = { leds: [0, 0, 0, 0, 0, 0], resistor: 0, short: 0 }
    this.failures = {
      leds: [false, false, false, false, false, false],
      resistor: false,
      chip: false,
      short: false,
    }
    this.shortTest = false
    this.electrical = this.solve()
  }

  /** Brillo 0–1 de cada LED: corriente real, daño y decaimiento visual. */
  ledBrightness(index) {
    if (this.failures.leds[index] || this.failures.resistor) return 0
    const current = this.electrical.ledCurrents[index] ?? 0
    const drive = clamp01(Math.sqrt(current / 0.01))
    return clamp01(this.display[index]) * drive
  }

  snapshot() {
    const highTime = this.highTime
    const lowTime = this.lowTime
    const period = highTime + lowTime
    const frequency = period > 0 ? 1 / period : 0
    const electric = this.electrical
    const leds = this.ledColors.map((colorId, index) => {
      const spec = ledSpec(index, this.ledColors)
      return {
        name: spec.name,
        colorId: spec.id,
        color: spec.color,
        glow: spec.glow,
        vf: spec.vf,
        current: electric.ledCurrents[index] ?? 0,
        brightness: this.ledBrightness(index),
        damaged: this.failures.leds[index],
      }
    })

    return {
      highTime,
      lowTime,
      period,
      frequency,
      duty: period > 0 ? highTime / period : 0,
      count: this.count,
      bits: this.bits,
      outputs: this.outputs,
      out: this.out,
      clocking: electric.clocking,
      supply: this.supplyState(),
      currents: {
        quiescent: LIMITS.quiescentCurrent,
        active: electric.activeCurrent,
        peak: electric.peakCurrent,
        led: electric.ledCurrents,
      },
      powers: {
        resistor: electric.peakPower,
        active: electric.activePower,
      },
      leds,
      failures: {
        leds: [...this.failures.leds],
        resistor: this.failures.resistor,
        chip: this.failures.chip,
        short: this.failures.short,
      },
      stress: {
        leds: [...this.stress.leds],
        resistor: this.stress.resistor,
        short: this.stress.short,
      },
      display: [...this.display],
      elapsed: this.elapsed,
    }
  }
}
