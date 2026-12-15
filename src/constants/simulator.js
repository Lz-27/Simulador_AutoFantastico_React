/**
 * Parámetros eléctricos, límites del montaje y datos de los componentes.
 * Los valores iniciales reproducen el montaje del laboratorio: 555 astable
 * alimentando un CD4017 que reparte los pulsos entre seis LED.
 */

export const DEFAULT_PARAMS = Object.freeze({
  R1: 1000,
  R2: 47000,
  C: 10e-6,
  RL: 330,
  V: 5,
  I: 0.5,
  S: 1,
})

/**
 * Cada perilla declara su rango real y cómo se recorre. El grupo decide en qué
 * bloque del panel aparece: circuito, fuente o simulación.
 */
export const KNOBS = [
  {
    key: 'R1',
    group: 'circuit',
    label: 'R1',
    caption: 'Carga',
    min: 100,
    max: 1e4,
    scale: 'log',
    unit: 'Ω',
    default: DEFAULT_PARAMS.R1,
    hint: 'Resistencia entre descarga y umbral. Con R2 define el tiempo en alto.',
  },
  {
    key: 'R2',
    group: 'circuit',
    label: 'R2',
    caption: 'Potenciómetro',
    min: 1e3,
    max: 1e5,
    scale: 'linear',
    unit: 'Ω',
    default: DEFAULT_PARAMS.R2,
    hint: 'Controla el tiempo en bajo y, por tanto, la frecuencia del pulso.',
  },
  {
    key: 'C',
    group: 'circuit',
    label: 'C',
    caption: 'Capacitor',
    min: 1e-6,
    max: 470e-6,
    scale: 'log',
    unit: 'F',
    default: DEFAULT_PARAMS.C,
    hint: 'Carga y descarga a través de R1 + R2 y R2 respectivamente.',
  },
  {
    key: 'RL',
    group: 'circuit',
    label: 'RL',
    caption: 'Resistencia LED',
    min: 5,
    max: 2200,
    scale: 'log',
    unit: 'Ω',
    default: DEFAULT_PARAMS.RL,
    hint: 'Limita la corriente de cada LED. Por debajo de 220 Ω la corriente se dispara.',
  },
  {
    key: 'V',
    group: 'supply',
    label: 'Vcc',
    caption: 'Tensión',
    min: 0,
    max: 18,
    scale: 'linear',
    unit: 'V',
    default: DEFAULT_PARAMS.V,
    fixed: 2,
    hint: 'Tensión de salida de la fuente. Por debajo de 4,5 V el 555 deja de oscilar; por encima de 16 V los integrados se dañan.',
  },
  {
    key: 'I',
    group: 'supply',
    label: 'Imax',
    caption: 'Límite',
    min: 0.02,
    max: 1.5,
    scale: 'log',
    unit: 'A',
    default: DEFAULT_PARAMS.I,
    fixed: 2,
    hint: 'Límite de corriente de la fuente. Si se alcanza, la tensión cae en modo CC.',
  },
  {
    key: 'S',
    group: 'sim',
    label: 'Vel.',
    caption: 'Simulación',
    min: 0.1,
    max: 5,
    scale: 'linear',
    unit: '×',
    default: DEFAULT_PARAMS.S,
    fixed: 2,
    hint: 'Multiplica el tiempo simulado sin alterar los valores eléctricos.',
  },
]

export const KNOB_BY_KEY = Object.fromEntries(KNOBS.map((knob) => [knob.key, knob]))
export const KNOBS_BY_GROUP = KNOBS.reduce((groups, knob) => {
  groups[knob.group] = [...(groups[knob.group] ?? []), knob]
  return groups
}, {})

/** Integrado del montaje: contador/divisor con salidas decodificadas. */
export const CHIP = Object.freeze({
  id: 'cd4017',
  model: 'CD4017BE',
  family: 'CMOS 4000',
  subtitle: 'DECADE COUNTER',
  subtitleLong: 'Contador decimal / divisor',
  pins: 16,
  startRow: 14,
  divisor: 6,
})

export const LED_NAMES = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6']

/**
 * Catálogo de LED reales. `vf` es la caída directa típica y decide la corriente
 * que circula con una RL dada; `color` es el cuerpo apagado y `glow` el halo.
 */
export const LED_PALETTE = [
  { id: 'red', name: 'Rojo', color: '#ff3b30', glow: '#ff7a6a', vf: 1.9, wavelength: 625 },
  { id: 'amber', name: 'Ámbar', color: '#ff9f0a', glow: '#ffc06a', vf: 2.0, wavelength: 605 },
  { id: 'yellow', name: 'Amarillo', color: '#ffd60a', glow: '#ffe873', vf: 2.1, wavelength: 585 },
  { id: 'green', name: 'Verde', color: '#34d158', glow: '#7cf0a0', vf: 2.2, wavelength: 525 },
  { id: 'cyan', name: 'Cian', color: '#3ddbd9', glow: '#93f5f2', vf: 3.1, wavelength: 505 },
  { id: 'blue', name: 'Azul', color: '#3d7bff', glow: '#8fb4ff', vf: 3.2, wavelength: 470 },
  { id: 'violet', name: 'Violeta', color: '#b26bff', glow: '#d3a8ff', vf: 3.0, wavelength: 430 },
  { id: 'white', name: 'Blanco', color: '#f4f7ff', glow: '#ffffff', vf: 3.3, wavelength: 0 },
]

export const LED_PALETTE_BY_ID = Object.fromEntries(LED_PALETTE.map((entry) => [entry.id, entry]))

export const DEFAULT_LED_COLORS = Object.freeze(['blue', 'blue', 'blue', 'red', 'red', 'red'])

export const LED_PRESETS = [
  { id: 'classic', name: 'Montaje original', colors: ['blue', 'blue', 'blue', 'red', 'red', 'red'] },
  { id: 'semaforo', name: 'Semáforo', colors: ['green', 'green', 'amber', 'amber', 'red', 'red'] },
  { id: 'arcoiris', name: 'Arcoíris', colors: ['red', 'amber', 'yellow', 'green', 'blue', 'violet'] },
  { id: 'blanco', name: 'Blanco frío', colors: ['white', 'white', 'white', 'white', 'white', 'white'] },
]

/** Resuelve el LED `index` con el color elegido; nunca devuelve undefined. */
export function ledSpec(index, colors = DEFAULT_LED_COLORS) {
  const colorId = colors[index] ?? DEFAULT_LED_COLORS[index] ?? 'red'
  const entry = LED_PALETTE_BY_ID[colorId] ?? LED_PALETTE_BY_ID.red
  // `...entry` primero: el nombre del montaje (L1–L6) manda sobre el del color.
  return { ...entry, name: LED_NAMES[index] ?? `L${index + 1}`, colorId: entry.id }
}

/** Compatibilidad: seis LED con la paleta por defecto. */
export const LED_SPECS = LED_NAMES.map((_, index) => ledSpec(index))

export const VIEWS = {
  iso: { label: 'Perspectiva', theta: 0.55, phi: 0.95 },
  top: { label: 'Superior', theta: 0, phi: 0.14 },
  front: { label: 'Frontal', theta: Math.PI / 2, phi: 1.36 },
}

/**
 * Límites de seguridad del banco. Los valores separan tres zonas: segura,
 * aviso y daño irreversible (el banco hay que reiniciarlo).
 */
export const LIMITS = {
  icMinVoltage: 4.5,
  icMaxVoltage: 15,
  damageVoltage: 16,
  recommendedVoltage: [5, 12],
  ledMaxCurrent: 0.03,
  ledDamageCurrent: 0.055,
  ledDamageTime: 0.35,
  resistorPower: 0.25,
  resistorDamagePower: 0.42,
  resistorDamageTime: 0.8,
  readableFrequency: 40,
  quiescentCurrent: 0.006,
  shortCircuitCurrent: 1.8,
  shortCircuitTime: 0.2,
  maxVoltage: 18,
  minVoltage: 0,
  minCurrentLimit: 0.02,
  maxCurrentLimit: 1.5,
}

export const STORAGE_KEY = 'pulso:v2'
export const LEGACY_STORAGE_KEY = 'pulso:v1'
