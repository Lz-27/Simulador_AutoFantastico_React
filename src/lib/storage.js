import { DEFAULT_PARAMS, KNOB_BY_KEY, STORAGE_KEY, VIEWS } from '../constants/simulator.js'
import { normalizeParams } from './knobs.js'
import { clamp } from './format.js'

export function loadSettings() {
  const fallback = {
    params: { ...DEFAULT_PARAMS },
    view: 'iso',
    labels: true,
    autoOrbit: false,
    theme:
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark',
  }

  if (typeof window === 'undefined') return fallback

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const stored = JSON.parse(raw)
    return {
      params: normalizeParams(stored.params),
      view: stored.view in VIEWS ? stored.view : fallback.view,
      labels: typeof stored.labels === 'boolean' ? stored.labels : fallback.labels,
      autoOrbit: typeof stored.autoOrbit === 'boolean' ? stored.autoOrbit : fallback.autoOrbit,
      theme: stored.theme === 'light' || stored.theme === 'dark' ? stored.theme : fallback.theme,
    }
  } catch {
    return fallback
  }
}

export function saveSettings(settings) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        params: settings.params,
        view: settings.view,
        labels: settings.labels,
        autoOrbit: settings.autoOrbit,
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
