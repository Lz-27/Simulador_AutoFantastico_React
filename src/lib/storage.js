import {
  DEFAULT_LED_COLORS,
  DEFAULT_PARAMS,
  KNOB_BY_KEY,
  LEGACY_STORAGE_KEY,
  LED_PALETTE_BY_ID,
  STORAGE_KEY,
  VIEWS,
} from '../constants/simulator.js'
import { normalizeParams } from './knobs.js'
import { clamp } from './format.js'

/** Fuerza seis identificadores de color válidos. */
export function normalizeLedColors(candidate) {
  const source = Array.isArray(candidate) ? candidate : DEFAULT_LED_COLORS
  return DEFAULT_LED_COLORS.map((fallback, index) => {
    const id = source[index]
    return LED_PALETTE_BY_ID[id] ? id : fallback
  })
}

function defaultTheme() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark'
}

function readStored(key) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function loadSettings() {
  const fallback = {
    params: { ...DEFAULT_PARAMS },
    ledColors: [...DEFAULT_LED_COLORS],
    view: 'iso',
    labels: true,
    autoOrbit: false,
    powered: true,
    theme: defaultTheme(),
  }

  if (typeof window === 'undefined') return fallback

  // v2 es el formato actual; si no existe se migran los parámetros de v1.
  const stored = readStored(STORAGE_KEY)
  const legacy = stored ? null : readStored(LEGACY_STORAGE_KEY)
  const source = stored ?? legacy
  if (!source) return fallback

  return {
    params: normalizeParams(source.params),
    ledColors: normalizeLedColors(source.ledColors),
    view: source.view in VIEWS ? source.view : fallback.view,
    labels: typeof source.labels === 'boolean' ? source.labels : fallback.labels,
    autoOrbit: typeof source.autoOrbit === 'boolean' ? source.autoOrbit : fallback.autoOrbit,
    powered: typeof source.powered === 'boolean' ? source.powered : fallback.powered,
    theme: source.theme === 'light' || source.theme === 'dark' ? source.theme : fallback.theme,
  }
}

export function saveSettings(settings) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        params: settings.params,
        ledColors: settings.ledColors,
        view: settings.view,
        labels: settings.labels,
        autoOrbit: settings.autoOrbit,
        powered: settings.powered,
        theme: settings.theme,
      }),
    )
  } catch {
    // El almacenamiento puede estar deshabilitado; la simulación sigue funcionando.
  }
}

export function clampParam(key, value) {
  const knob = KNOB_BY_KEY[key]
  return knob ? clamp(value, knob.min, knob.max) : value
}
