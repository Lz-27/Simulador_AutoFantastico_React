/**
 * Parámetros eléctricos y de interacción del banco.
 * Los rangos y valores iniciales provienen del montaje original.
 */

export const DEFAULT_PARAMS = Object.freeze({
  R1: 1000,
  R2: 47000,
  C: 10e-6,
  RL: 330,
  V: 5,
  S: 1,
})

export const KNOBS = [
  {
    key: 'R1',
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
    label: 'RL',
    caption: 'Resistencia LED',
    min: 100,
    max: 2200,
    scale: 'log',
    unit: 'Ω',
    default: DEFAULT_PARAMS.RL,
    hint: 'Limita la corriente de los seis LEDs. Nunca por debajo de 220 Ω.',
  },
  {
    key: 'V',
    label: 'Vcc',
    caption: 'Fuente',
    min: 4.5,
    max: 5.5,
    scale: 'linear',
    unit: 'V',
    default: DEFAULT_PARAMS.V,
    fixed: 2,
    hint: 'Tensión de alimentación. El 74LS90 admite 4,75–5,25 V.',
  },
  {
    key: 'S',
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

/** Colores de cada LED: tres azules y tres rojos, como en el montaje. */
export const LED_SPECS = [
  { name: 'L1', color: '#3d7bff', vf: 3 },
  { name: 'L2', color: '#3d7bff', vf: 3 },
  { name: 'L3', color: '#3d7bff', vf: 3 },
  { name: 'L4', color: '#ff3b3b', vf: 1.9 },
  { name: 'L5', color: '#ff3b3b', vf: 1.9 },
  { name: 'L6', color: '#ff3b3b', vf: 1.9 },
]

export const VIEWS = {
  iso: { label: 'Perspectiva', theta: 0.55, phi: 0.95 },
  top: { label: 'Superior', theta: 0, phi: 0.14 },
  front: { label: 'Frontal', theta: Math.PI / 2, phi: 1.36 },
}

export const LIMITS = {
  vcc: [4.75, 5.25],
  ledCurrent: 0.03,
  readableFrequency: 40,
}

export const STORAGE_KEY = 'pulso:v1'
