import { DEFAULT_PARAMS, KNOBS, KNOB_BY_KEY } from '../constants/simulator.js'
import { clamp, engineering } from './format.js'

export function formatKnobValue(spec, value) {
  if (spec.fixed !== undefined) return `${value.toFixed(spec.fixed)} ${spec.unit}`
  return engineering(value, spec.unit).text
}

/** Convierte un valor eléctrico en la posición 0–1 de su perilla. */
export function toFraction(key, value) {
  const knob = KNOB_BY_KEY[key]
  if (!knob) return 0
  if (knob.scale === 'linear') return clamp((value - knob.min) / (knob.max - knob.min), 0, 1)
  return clamp(Math.log(value / knob.min) / Math.log(knob.max / knob.min), 0, 1)
}

/** Convierte la posición 0–1 de la perilla en el valor eléctrico. */
export function fromFraction(key, fraction) {
  const knob = KNOB_BY_KEY[key]
  if (!knob) return 0
  const t = clamp(fraction, 0, 1)
  if (knob.scale === 'linear') return knob.min + (knob.max - knob.min) * t
  return knob.min * (knob.max / knob.min) ** t
}

/** Valida parámetros persistidos y descarta valores corruptos o antiguos. */
export function normalizeParams(candidate) {
  const result = { ...DEFAULT_PARAMS }
  if (!candidate || typeof candidate !== 'object') return result

  for (const knob of KNOBS) {
    const value = Number(candidate[knob.key])
    if (Number.isFinite(value)) result[knob.key] = clamp(value, knob.min, knob.max)
  }
  return result
}
