/**
 * Notación de ingeniería y utilidades numéricas.
 */

const PREFIXES = [
  [1e9, 'G'],
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'µ'],
  [1e-9, 'n'],
  [1e-12, 'p'],
]

const trim = (value, precision) => {
  if (!Number.isFinite(value)) return '—'
  const rounded = Number(value.toPrecision(precision))
  return String(rounded)
}

/**
 * Devuelve el valor y la unidad por separado para poder darles estilos distintos.
 * @returns {{ value: string, unit: string, text: string }}
 */
export function engineering(value, unit = '', precision = 3) {
  if (!Number.isFinite(value)) return { value: '—', unit, text: '—' }
  if (value === 0) return { value: '0', unit, text: `0 ${unit}`.trim() }

  const magnitude = Math.abs(value)
  for (const [factor, prefix] of PREFIXES) {
    if (magnitude >= factor * 0.9995) {
      const scaled = value / factor
      const text = trim(scaled, precision)
      return {
        value: text,
        unit: `${prefix}${unit}`,
        text: `${text} ${prefix}${unit}`.trim(),
      }
    }
  }

  const scaled = value / 1e-12
  const text = trim(scaled, precision)
  return { value: text, unit: `p${unit}`, text: `${text} p${unit}`.trim() }
}

export function formatEngineering(value, unit = '', precision = 3) {
  return engineering(value, unit, precision).text
}

export function formatFixed(value, digits = 2) {
  return Number.isFinite(value) ? value.toFixed(digits) : '—'
}

export function formatPercent(value, digits = 1) {
  return Number.isFinite(value) ? `${(value * 100).toFixed(digits)} %` : '—'
}

export function formatBits(bits) {
  return `${bits[2]}${bits[1]}${bits[0]}`
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function lerp(a, b, t) {
  return a + (b - a) * t
}

/** Interpolación independiente del framerate. */
export function damping(current, target, lambda, dt) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt))
}

export function pathRounded(value, digits = 3) {
  return Number.isFinite(value) ? Number(value.toFixed(digits)) : 0
}
