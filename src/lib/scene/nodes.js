import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { LED_SPECS } from '../../constants/simulator.js'
import { formatEngineering, formatFixed } from '../format.js'
import {
  createBreadboardTexture,
  createGlowTexture,
  createIcTexture,
  createSupplyTexture,
  createWoodTexture,
} from './textures.js'

/** Coordenadas de las columnas de la protoboard. */
export const CX = {
  a: -5.5,
  b: -4.5,
  c: -3.5,
  d: -2.5,
  e: -1.5,
  f: 1.5,
  g: 2.5,
  h: 3.5,
  i: 4.5,
  j: 5.5,
  lp: -9,
  ln: -8,
  rn: 8,
  rp: 9,
}

const LED_COLUMN = 6.25
const LED_ROWS = [31, 36, 41, 46, 51, 56]
const V3 = (x, y, z) => new THREE.Vector3(x, y, z)
const P3 = (column, row, y = 0.5) => V3(CX[column], y, row - 30.5)

const BAND_COLORS = [
  '#111111',
  '#7a3b12',
  '#d62828',
  '#f77f00',
  '#ffd60a',
  '#2a9d3f',
  '#2b6cff',
  '#8a2be2',
  '#888888',
  '#f4f4f4',
]

/** Código de colores de 4 bandas a partir del valor en ohmios. */
function resistorBands(value) {
  let exponent = Math.floor(Math.log10(value)) - 1
  let mantissa = Math.round(value / 10 ** exponent)
  if (mantissa >= 100) {
    mantissa = 10
    exponent += 1
  }
  return [
    BAND_COLORS[Math.max(0, Math.min(9, Math.floor(mantissa / 10)))],
    BAND_COLORS[Math.max(0, Math.min(9, mantissa % 10))],
    BAND_COLORS[Math.max(0, Math.min(9, exponent))],
    '#caa22b',
  ]
}

function createGlowSprite(texture, color) {
  const material = new THREE.SpriteMaterial({
    map: texture,
    color,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    opacity: 0,
    toneMapped: false,
  })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(1, 1, 1)
  return sprite
}

function createContactShadowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 512
  const g = canvas.getContext('2d')
  const gradient = g.createRadialGradient(128, 256, 10, 128, 256, 250)
  gradient.addColorStop(0, 'rgba(0,0,0,.46)')
  gradient.addColorStop(0.45, 'rgba(0,0,0,.24)')
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  g.save()
  g.translate(128, 256)
  g.scale(0.62, 1)
  g.translate(-128, -256)
  g.fillStyle = gradient
  g.fillRect(0, 0, 256, 512)
  g.restore()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/**
 * Construye el banco completo: superficie de madera, alfombrilla, protoboard y
 * circuito. Devuelve únicamente los handles que el motor necesita actualizar.
 */
export function buildScene({ group, renderer, theme }) {
  const glowTexture = createGlowTexture()
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0xc9ced6,
    metalness: 0.85,
    roughness: 0.26,
  })
  const standard = (color, options = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...options })

  const circuit = new THREE.Group()
  group.add(circuit)

  /* ------------------------------- Banco -------------------------------- */

  const woodTexture = createWoodTexture(theme)
  const bench = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), standard(0xffffff, { map: woodTexture, roughness: 0.9 }))
  bench.rotation.x = -Math.PI / 2
  bench.position.y = -0.62
  bench.receiveShadow = true
  group.add(bench)

  const matMaterial = standard(theme === 'light' ? '#b8b1a1' : '#242b28', { roughness: 0.94 })
  const mat = new THREE.Mesh(new RoundedBoxGeometry(52, 0.12, 90, 4, 0.7), matMaterial)
  mat.position.set(0, -0.56, 0)
  mat.receiveShadow = true
  group.add(mat)

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 78),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: theme === 'light' ? 0.5 : 0.8,
      depthWrite: false,
    }),
  )
  contactShadow.rotation.x = -Math.PI / 2
  contactShadow.position.set(0, -0.495, 0)
  group.add(contactShadow)

  /* ---------------------------- Protoboard ------------------------------ */

  const boardTexture = createBreadboardTexture(renderer)
  const boardBody = new THREE.Mesh(
    new RoundedBoxGeometry(21.4, 1, 63.4, 4, 0.32),
    standard(0xcfcbbf, { roughness: 0.64 }),
  )
  boardBody.receiveShadow = true
  boardBody.castShadow = true
  group.add(boardBody)

  const boardTop = new THREE.Mesh(
    new THREE.PlaneGeometry(21, 63),
    standard(0xe4e0d4, { map: boardTexture, roughness: 0.72 }),
  )
  boardTop.rotation.x = -Math.PI / 2
  boardTop.position.y = 0.505
  boardTop.receiveShadow = true
  group.add(boardTop)

  /* ------------------------------ Helpers ------------------------------- */

  const add = (mesh, { cast = true } = {}) => {
    mesh.castShadow = cast
    mesh.receiveShadow = true
    circuit.add(mesh)
    return mesh
  }

  const segment = (from, to, radius, material) => {
    const direction = to.clone().sub(from)
    const length = direction.length()
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 10), material)
    mesh.position.copy(from).addScaledVector(direction, 0.5)
    mesh.quaternion.setFromUnitVectors(V3(0, 1, 0), direction.normalize())
    return add(mesh)
  }

  const wire = (from, to, color, height = 2, radius = 0.15) => {
    const start = P3(...from)
    const end = P3(...to)
    const middle = start.clone().add(end).multiplyScalar(0.5)
    const curve = new THREE.CatmullRomCurve3([
      start,
      start.clone().setY(0.5 + height * 0.5),
      middle.setY(0.5 + height),
      end.clone().setY(0.5 + height * 0.5),
      end,
    ])
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, radius, 7),
      standard(color, { roughness: 0.4, metalness: 0.02 }),
    )
    add(tube)
    ;[start, end].forEach((point) => {
      segment(point.clone().setY(0.2), point.clone().setY(0.9), 0.11, metalMaterial)
    })
  }

  const leads = (from, to, height) => {
    ;[from, to].forEach((point) => {
      segment(point.clone().setY(0.2), point.clone().setY(height), 0.07, metalMaterial)
    })
    segment(from.clone().setY(height), to.clone().setY(height), 0.07, metalMaterial)
  }

  /* ------------------------------ Circuito ------------------------------ */

  // NE555 y SN74LS90.
  const chipTexture555 = createIcTexture('NE555P', 'TIMER ASTABLE', 3.7)
  const chipTexture7490 = createIcTexture('SN74LS90N', 'DECADE COUNTER', 6.7)

  const addChip = (startRow, pins, texture) => {
    const half = pins / 2
    const length = half - 0.3
    const centerZ = startRow - 30.5 + (half - 1) / 2

    const body = new THREE.Mesh(
      new RoundedBoxGeometry(2.5, 0.85, length, 3, 0.08),
      standard('#191b20', { roughness: 0.38, metalness: 0.08 }),
    )
    body.position.set(0, 1.2, centerZ)
    add(body)

    for (let i = 0; i < half; i += 1) {
      const z = startRow - 30.5 + i
      ;[-1.5, 1.5].forEach((x) => {
        segment(V3(x, 0.5, z), V3(x, 0.95, z), 0.09, metalMaterial)
        segment(V3(x, 0.95, z), V3(Math.sign(x) * 1.25, 1.05, z), 0.09, metalMaterial)
      })
    }

    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, length - 0.04),
      new THREE.MeshStandardMaterial({ map: texture, roughness: 0.5, metalness: 0.05 }),
    )
    plate.rotation.x = -Math.PI / 2
    plate.position.set(0, 1.631, centerZ)
    add(plate, { cast: false })
  }

  addChip(2, 8, chipTexture555)
  addChip(15, 14, chipTexture7490)

  // Resistencias.
  const resistorHandles = new Map()

  const addResistor = (key, from, to, bodyColor) => {
    const start = P3(...from)
    const end = P3(...to)
    const y = 1.1
    leads(start, end, y)

    const direction = end.clone().sub(start)
    const totalLength = direction.length()
    direction.normalize()
    const bodyLength = Math.min(2.6, totalLength - 0.9)
    const center = start.clone().add(end).multiplyScalar(0.5).setY(y)

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.41, 0.41, bodyLength, 24),
      standard(bodyColor, { roughness: 0.34 }),
    )
    body.position.copy(center)
    body.quaternion.setFromUnitVectors(V3(0, 1, 0), direction)
    add(body)

    const bandMaterials = [-0.3, -0.12, 0.06, 0.32].map((offset) => {
      const material = standard('#111111', { roughness: 0.4 })
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.428, 0.428, 0.12, 24), material)
      band.position.copy(center.clone().addScaledVector(direction, offset * bodyLength))
      band.quaternion.setFromUnitVectors(V3(0, 1, 0), direction)
      add(band)
      return material
    })

    const update = (value) => {
      const colors = resistorBands(value)
      bandMaterials.forEach((material, index) => material.color.set(colors[index]))
    }
    resistorHandles.set(key, update)
    return update
  }

  addResistor('R1', ['g', 3], ['j', 3], '#d8b987')
  addResistor('R2', ['a', 8], ['a', 11], '#4a86d8')

  // Diodos de protección y resistencia de los LED.
  const addDiode = (from, to) => {
    const start = P3(...from)
    const end = P3(...to)
    const y = 1
    leads(start, end, y)
    const direction = end.clone().sub(start)
    const length = direction.length()
    direction.normalize()
    const center = start.clone().add(end).multiplyScalar(0.5).setY(y)
    const bodyLength = Math.min(1.5, length - 0.6)

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, bodyLength, 20),
      standard('#161616', { roughness: 0.35 }),
    )
    body.position.copy(center)
    body.quaternion.setFromUnitVectors(V3(0, 1, 0), direction)
    add(body)

    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.16, 20),
      standard('#c8c8c8', { metalness: 0.6, roughness: 0.3 }),
    )
    band.position.copy(center.clone().addScaledVector(direction, bodyLength / 2 - 0.28))
    band.quaternion.setFromUnitVectors(V3(0, 1, 0), direction)
    add(band)
  }

  const ledResistors = []
  LED_ROWS.forEach((row) => {
    const handle = addResistor(`RL${row}`, ['d', row], ['g', row], '#d8b987')
    ledResistors.push(handle)
    addDiode(['d', row - 3], ['d', row - 1])
    addDiode(['g', row + 1], ['g', row + 3])
    wire(['g', row], ['i', row], '#8c9096', 1.1, 0.12)
  })

  // LED.
  const leds = LED_ROWS.map((row, index) => {
    const spec = LED_SPECS[index]
    const z = row - 30.5
    const color = new THREE.Color(spec.color)
    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0,
      roughness: 0.2,
      metalness: 0.02,
      transparent: true,
      opacity: 0.96,
    })

    segment(P3('i', row), V3(LED_COLUMN - 0.25, 1.7, z), 0.07, metalMaterial)
    segment(P3('rn', row), V3(LED_COLUMN + 0.25, 1.7, z), 0.07, metalMaterial)

    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.16, 24), material)
    flange.position.set(LED_COLUMN, 1.7, z)
    add(flange)
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.28, 24), material)
    body.position.set(LED_COLUMN, 2.3, z)
    add(body)
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      material,
    )
    dome.position.set(LED_COLUMN, 2.94, z)
    add(dome)

    const glow = createGlowSprite(glowTexture, spec.color)
    glow.position.set(LED_COLUMN, 3.42, z)
    glow.renderOrder = 2
    circuit.add(glow)

    return { material, glow, spec }
  })

  // Una sola luz compartida aporta el resplandor físico del LED activo sobre la
  // protoboard sin multiplicar las luces por seis.
  const ledLight = new THREE.PointLight(0xffffff, 0, 9, 2)
  ledLight.position.set(LED_COLUMN, 3.4, LED_ROWS[0] - 30.5)
  circuit.add(ledLight)
  const ledLevels = new Array(LED_ROWS.length).fill(0)

  // Capacitor electrolítico.
  const capA = P3('d', 8)
  const capB = P3('d', 9)
  const capCenter = capA.clone().add(capB).multiplyScalar(0.5)
  const capGroup = new THREE.Group()
  capGroup.position.set(capCenter.x, 0.6, capCenter.z)
  circuit.add(capGroup)

  const capBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 2.3, 28),
    standard('#20357a', { roughness: 0.32, metalness: 0.12 }),
  )
  capBody.position.y = 1.15
  capBody.castShadow = true
  capBody.receiveShadow = true
  capGroup.add(capBody)

  const capTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.86, 0.07, 28),
    standard('#b8bec9', { metalness: 0.75, roughness: 0.28 }),
  )
  capTop.position.y = 2.31
  capTop.castShadow = true
  capGroup.add(capTop)

  const capStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 2.1, 0.05),
    standard('#e9eef7', { roughness: 0.5 }),
  )
  capStripe.position.set(0, 1.15, 0.9)
  capGroup.add(capStripe)

  ;[capA, capB].forEach((point) => segment(point, V3(point.x, 0.7, point.z), 0.06, metalMaterial))

  // Fuente de alimentación.
  const supply = new THREE.Group()
  supply.position.set(-16, 0.9, 42)
  group.add(supply)

  const supplyBody = new THREE.Mesh(
    new RoundedBoxGeometry(8, 3, 5, 4, 0.22),
    standard('#33383f', { roughness: 0.5, metalness: 0.2 }),
  )
  supplyBody.castShadow = true
  supplyBody.receiveShadow = true
  supply.add(supplyBody)

  const { texture: supplyTexture, draw: drawSupply } = createSupplyTexture()
  const supplyPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 3.2),
    new THREE.MeshStandardMaterial({ map: supplyTexture, roughness: 0.55, metalness: 0.1 }),
  )
  supplyPlate.rotation.x = -Math.PI / 2
  supplyPlate.position.set(0, 1.505, 0)
  supply.add(supplyPlate)

  const supplyLedMaterial = new THREE.MeshStandardMaterial({
    color: '#63e6a4',
    emissive: '#63e6a4',
    emissiveIntensity: 1.6,
    roughness: 0.3,
  })
  const supplyLed = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10), supplyLedMaterial)
  supplyLed.position.set(3.1, 1.6, 2.1)
  supply.add(supplyLed)
  const supplyGlow = createGlowSprite(glowTexture, '#63e6a4')
  supplyGlow.position.set(3.1, 1.7, 2.1)
  supplyGlow.scale.set(0.9, 0.9, 1)
  supplyGlow.material.opacity = 0.5
  supply.add(supplyGlow)

  // Cableado del montaje, fiel a la disposición original.
  const BROWN = '#6b3b24'
  const GREY = '#8c9096'
  const RED = '#d9342b'
  const ORANGE = '#f08a24'
  const YELLOW = '#f2d21a'
  const BLUE = '#2a62d9'
  const TEAL = '#1aa6a0'

  ;[3, 13, 24, 35, 40, 45, 50, 55].forEach((row) => wire(['a', row], ['ln', row], BROWN, 1))

  const jumpers = [
    ['b', 5, 'ln', 5, GREY, 1],
    ['b', 16, 'b', 57, RED, 3.4],
    ['c', 21, 'c', 54, ORANGE, 3.8],
    ['d', 17, 'e', 38, GREY, 3],
    ['d', 19, 'd', 34, GREY, 2.4],
    ['e', 22, 'e', 44, BROWN, 2.2],
    ['f', 8, 'f', 12, RED, 1.6],
    ['h', 7, 'h', 3, ORANGE, 1.6],
    ['e', 6, 'e', 14, YELLOW, 2.4],
    ['i', 22, 'i', 52, ORANGE, 3.2],
    ['h', 24, 'h', 33, BLUE, 2.2],
    ['j', 26, 'j', 45, GREY, 2.8],
    ['f', 23, 'f', 26, RED, 1.2],
    ['c', 3, 'c', 4, BLUE, 0.8],
    ['g', 1, 'g', 2, TEAL, 0.5],
    ['d', 14, 'd', 15, TEAL, 0.5],
    ['d', 27, 'd', 28, TEAL, 0.5],
    ['a', 8, 'd', 8, RED, 0.9],
    ['lp', 59, 'b', 59, RED, 1.2],
    ['rn', 59, 'ln', 59, '#222222', 2.6],
    ['i', 58, 'rn', 58, YELLOW, 1],
  ]
  jumpers.forEach(([a, ar, b, br, color, height]) => wire([a, ar], [b, br], color, height))

  const cable = (from, to, color) => {
    const start = P3(...from)
    const end = to.clone()
    const middle = start.clone().lerp(end, 0.5)
    middle.y = 3.6
    const curve = new THREE.CatmullRomCurve3([
      start,
      start.clone().setY(2.6),
      middle,
      end.clone().setY(4.2),
      end,
    ])
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 40, 0.25, 8),
      standard(color, { roughness: 0.5 }),
    )
    add(tube)
  }
  cable(['lp', 60], V3(-14.5, 2.45, 41), RED)
  cable(['ln', 60], V3(-17.5, 2.45, 41), '#111111')

  /* ---------------------------- Actualización ---------------------------- */

  const updateResistance = (key, value) => {
    if (key === 'RL') {
      ledResistors.forEach((handle) => handle(value))
      return
    }
    resistorHandles.get(key)?.(value)
  }

  const updateCapacitance = (value) => {
    const factor = 0.55 + 0.4 * Math.log10(value / 1e-6)
    const scaleXZ = Math.sqrt(factor)
    capGroup.scale.set(scaleXZ, factor, scaleXZ)
  }

  const setLedBrightness = (index, brightness) => {
    const led = leds[index]
    if (!led) return
    const level = Math.max(0, Math.min(1, brightness))
    led.material.emissiveIntensity = level * 3.4
    led.glow.material.opacity = Math.min(1, level * 1.35)
    const scale = 0.65 + level * 6.4
    led.glow.scale.set(scale, scale, 1)

    ledLevels[index] = level
    let brightest = 0
    let brightestIndex = 0
    for (let i = 0; i < ledLevels.length; i += 1) {
      if (ledLevels[i] > brightest) {
        brightest = ledLevels[i]
        brightestIndex = i
      }
    }

    if (brightest > 0.01) {
      ledLight.position.set(LED_COLUMN, 3.5, LED_ROWS[brightestIndex] - 30.5)
      ledLight.color.set(LED_SPECS[brightestIndex].color)
      ledLight.intensity = brightest * 5.2
    } else {
      ledLight.intensity = 0
    }
  }

  const setSupplyVoltage = (voltage) => drawSupply(voltage)

  const setTheme = (nextTheme) => {
    const nextWood = createWoodTexture(nextTheme)
    bench.material.map?.dispose()
    bench.material.map = nextWood
    bench.material.needsUpdate = true
    matMaterial.color.set(nextTheme === 'light' ? '#b8b1a1' : '#242b28')
    contactShadow.material.opacity = nextTheme === 'light' ? 0.5 : 0.8
  }

  // Las sombras no cambian con la cámara: se renderizan una sola vez.
  circuit.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = true
      object.receiveShadow = true
    }
  })

  const labels = [
    { position: V3(0, 4.1, -27), priority: 5, resolve: () => 'NE555' },
    { position: V3(0, 3.5, -12.5), priority: 5, resolve: () => '74LS90 · ÷6' },
    { position: V3(7.0, 2.5, -27.5), priority: 4, resolve: (params) => `R1 · ${formatEngineering(params.R1, 'Ω')}` },
    { position: V3(-7.0, 2.8, -20.5), priority: 4, resolve: (params) => `R2 · ${formatEngineering(params.R2, 'Ω')}` },
    { position: V3(-2.5, 4.3, -18.5), priority: 4, resolve: (params) => `C · ${formatEngineering(params.C, 'F')}` },
    { position: V3(-16, 3.8, 42), priority: 5, resolve: (params) => `Fuente · ${formatFixed(params.V, 2)} V` },
    ...LED_ROWS.map((row, index) => ({
      position: V3(LED_COLUMN, 4.3, row - 30.5),
      priority: 1,
      resolve: () => LED_SPECS[index].name,
      tone: 'led',
    })),
  ]

  return {
    labels,
    leds,
    updateResistance,
    updateCapacitance,
    setLedBrightness,
    setSupplyVoltage,
    setTheme,
  }
}
