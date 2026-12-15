import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { CHIP, LIMITS, ledSpec } from '../../constants/simulator.js'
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

/** Panel de la fuente: mismas medidas en píxeles de textura y en unidades 3D. */
const PANEL_W = 9.4
const PANEL_H = 3.6
const panelX = (px) => (px / 1024) * PANEL_W - PANEL_W / 2
const panelY = (py) => PANEL_H / 2 - (py / 392) * PANEL_H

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
 * Construye el banco completo: superficie de madera, alfombrilla, protoboard,
 * circuito y fuente de laboratorio. Devuelve los handles que el motor actualiza
 * sin tocar la escena de React.
 */
export function buildScene({ group, renderer, theme, ledColors }) {
  const glowTexture = createGlowTexture()
  const metalMaterial = new THREE.MeshStandardMaterial({
    color: 0xc9ced6,
    metalness: 0.88,
    roughness: 0.24,
  })
  const standard = (color, options = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...options })

  const circuit = new THREE.Group()
  group.add(circuit)

  /* ------------------------------- Banco -------------------------------- */

  const woodTexture = createWoodTexture(theme)
  const bench = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 420),
    standard(0xffffff, { map: woodTexture, roughness: 0.9 }),
  )
  bench.rotation.x = -Math.PI / 2
  bench.position.y = -0.62
  bench.receiveShadow = true
  group.add(bench)

  const matMaterial = standard(theme === 'light' ? '#b8b1a1' : '#242b28', { roughness: 0.94 })
  const mat = new THREE.Mesh(new RoundedBoxGeometry(52, 0.12, 90, 4, 0.7), matMaterial)
  mat.position.set(0, -0.56, 0)
  mat.receiveShadow = true
  group.add(mat)

  const contactShadowTexture = createContactShadowTexture()
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 78),
    new THREE.MeshBasicMaterial({
      map: contactShadowTexture,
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
  boardBody.userData.inspect = { id: 'breadboard' }
  group.add(boardBody)

  const boardTop = new THREE.Mesh(
    new THREE.PlaneGeometry(21, 63),
    standard(0xe4e0d4, { map: boardTexture, roughness: 0.72 }),
  )
  boardTop.rotation.x = -Math.PI / 2
  boardTop.position.y = 0.505
  boardTop.receiveShadow = true
  boardTop.userData.inspect = { id: 'breadboard' }
  group.add(boardTop)

  /* ------------------------------ Helpers ------------------------------- */

  const add = (mesh, { cast = true, parent = circuit } = {}) => {
    mesh.castShadow = cast
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  /** Grupo inspeccionable: el raycaster sube por los padres hasta este sello. */
  const piece = (id, extra = {}) => {
    const holder = new THREE.Group()
    holder.userData.inspect = { id, ...extra }
    circuit.add(holder)
    return holder
  }

  const segment = (from, to, radius, material, parent = circuit) => {
    const direction = to.clone().sub(from)
    const length = direction.length()
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 10), material)
    mesh.position.copy(from).addScaledVector(direction, 0.5)
    mesh.quaternion.setFromUnitVectors(V3(0, 1, 0), direction.normalize())
    return add(mesh, { parent })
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

  const leads = (from, to, height, parent = circuit) => {
    ;[from, to].forEach((point) => {
      segment(point.clone().setY(0.2), point.clone().setY(height), 0.07, metalMaterial, parent)
    })
    segment(from.clone().setY(height), to.clone().setY(height), 0.07, metalMaterial, parent)
  }

  /* ------------------------------ Circuito ------------------------------ */

  const chipBodyMaterial = standard('#191b20', { roughness: 0.4, metalness: 0.1 })

  const addChip = (startRow, pins, texture, inspectId) => {
    const chip = piece(inspectId)
    const half = pins / 2
    const length = half - 0.3
    const centerZ = startRow - 30.5 + (half - 1) / 2

    const body = new THREE.Mesh(
      new RoundedBoxGeometry(2.5, 0.85, length, 3, 0.08),
      chipBodyMaterial,
    )
    body.position.set(0, 1.2, centerZ)
    add(body, { parent: chip })

    const pinMaterial = new THREE.MeshStandardMaterial({
      color: 0xd8dde4,
      metalness: 0.95,
      roughness: 0.18,
    })
    for (let i = 0; i < half; i += 1) {
      const z = startRow - 30.5 + i
      ;[-1.5, 1.5].forEach((x) => {
        segment(V3(x, 0.5, z), V3(x, 0.98, z), 0.085, pinMaterial, chip)
        segment(V3(x, 0.98, z), V3(Math.sign(x) * 1.22, 1.12, z), 0.085, pinMaterial, chip)
      })
    }

    // Muesca de orientación en el extremo de la patilla 1.
    const notch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.05, 18, 1, false, 0, Math.PI),
      standard('#0a0c0f', { roughness: 0.7 }),
    )
    notch.position.set(0, 1.628, centerZ - length / 2 + 0.12)
    notch.rotation.y = Math.PI / 2
    add(notch, { cast: false, parent: chip })

    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, length - 0.04),
      new THREE.MeshStandardMaterial({ map: texture, roughness: 0.46, metalness: 0.08 }),
    )
    plate.rotation.x = -Math.PI / 2
    plate.position.set(0, 1.632, centerZ)
    add(plate, { cast: false, parent: chip })

    return chip
  }

  addChip(2, 8, createIcTexture('NE555P', 'TIMER ASTABLE', 3.7), 'timer')
  addChip(
    CHIP.startRow,
    CHIP.pins,
    createIcTexture(CHIP.model, CHIP.subtitle, CHIP.pins / 2 - 0.3),
    'counter',
  )

  // Resistencias.
  const resistorHandles = new Map()

  const addResistor = (key, from, to, bodyColor) => {
    const holder = piece('resistor')
    const start = P3(...from)
    const end = P3(...to)
    const y = 1.1
    leads(start, end, y, holder)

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
    add(body, { parent: holder })

    const bandMaterials = [-0.3, -0.12, 0.06, 0.32].map((offset) => {
      const material = standard('#111111', { roughness: 0.4 })
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.428, 0.428, 0.12, 24), material)
      band.position.copy(center.clone().addScaledVector(direction, offset * bodyLength))
      band.quaternion.setFromUnitVectors(V3(0, 1, 0), direction)
      add(band, { parent: holder })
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
    const holder = piece('diode')
    const start = P3(...from)
    const end = P3(...to)
    const y = 1
    leads(start, end, y, holder)
    const direction = end.clone().sub(start)
    const length = direction.length()
    direction.normalize()
    const center = start.clone().add(end).multiplyScalar(0.5).setY(y)
    const bodyLength = Math.min(1.5, length - 0.6)

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, bodyLength, 20),
      standard('#b5482e', { roughness: 0.28, metalness: 0.05, transparent: true, opacity: 0.92 }),
    )
    body.position.copy(center)
    body.quaternion.setFromUnitVectors(V3(0, 1, 0), direction)
    add(body, { parent: holder })

    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.16, 20),
      standard('#2a2a2a', { metalness: 0.3, roughness: 0.4 }),
    )
    band.position.copy(center.clone().addScaledVector(direction, bodyLength / 2 - 0.28))
    band.quaternion.setFromUnitVectors(V3(0, 1, 0), direction)
    add(band, { parent: holder })
  }

  const ledResistors = []
  LED_ROWS.forEach((row) => {
    const handle = addResistor(`RL${row}`, ['d', row], ['g', row], '#d8b987')
    ledResistors.push(handle)
    addDiode(['d', row - 3], ['d', row - 1])
    addDiode(['g', row + 1], ['g', row + 3])
    wire(['g', row], ['i', row], '#8c9096', 1.1, 0.12)
  })

  // LED: cuerpo translúcido teñido por el color elegido y un halo aditivo.
  const initialColors = ledColors?.length ? ledColors : undefined
  const leds = LED_ROWS.map((row, index) => {
    const holder = piece('led', { ledIndex: index })
    const spec = ledSpec(index, initialColors)
    const z = row - 30.5
    const color = new THREE.Color(spec.color)
    const material = new THREE.MeshStandardMaterial({
      color: color.clone().multiplyScalar(0.72),
      emissive: color,
      emissiveIntensity: 0,
      roughness: 0.18,
      metalness: 0.02,
      transparent: true,
      opacity: 0.94,
    })

    segment(P3('i', row), V3(LED_COLUMN - 0.25, 1.7, z), 0.07, metalMaterial, holder)
    segment(P3('rn', row), V3(LED_COLUMN + 0.25, 1.7, z), 0.07, metalMaterial, holder)

    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.16, 28), material)
    flange.position.set(LED_COLUMN, 1.7, z)
    add(flange, { parent: holder })
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.28, 28), material)
    body.position.set(LED_COLUMN, 2.3, z)
    add(body, { parent: holder })
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      material,
    )
    dome.position.set(LED_COLUMN, 2.94, z)
    add(dome, { parent: holder })

    const glow = createGlowSprite(glowTexture, spec.glow)
    glow.position.set(LED_COLUMN, 3.42, z)
    glow.renderOrder = 2
    holder.add(glow)

    return { material, glow, spec, damaged: false }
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
  const capGroup = piece('capacitor')
  capGroup.position.set(capCenter.x, 0.6, capCenter.z)

  const capBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 2.3, 32),
    standard('#20357a', { roughness: 0.28, metalness: 0.18 }),
  )
  capBody.position.y = 1.15
  capBody.castShadow = true
  capBody.receiveShadow = true
  capGroup.add(capBody)

  const capTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.86, 0.07, 32),
    standard('#c2c8d2', { metalness: 0.82, roughness: 0.24 }),
  )
  capTop.position.y = 2.31
  capTop.castShadow = true
  capGroup.add(capTop)

  // Sector de seguridad pintado en la tapa, como en un electrolítico real.
  const capSafe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 0.012, 32, 1, false, 0, Math.PI),
    standard('#30343c', { roughness: 0.6 }),
  )
  capSafe.position.y = 2.352
  capGroup.add(capSafe)

  const capStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 2.1, 0.05),
    standard('#e9eef7', { roughness: 0.5 }),
  )
  capStripe.position.set(0, 1.15, 0.9)
  capGroup.add(capStripe)

  ;[capA, capB].forEach((point) => segment(point, V3(point.x, 0.7, point.z), 0.06, metalMaterial, capGroup))

  /* -------------------------- Fuente de laboratorio ---------------------- */

  const supply = piece('supply')
  supply.position.set(-16, -0.5, 42)

  // Sombra de contacto propia bajo el chasis.
  const supplyShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 13),
    new THREE.MeshBasicMaterial({
      map: contactShadowTexture,
      transparent: true,
      opacity: theme === 'light' ? 0.4 : 0.72,
      depthWrite: false,
    }),
  )
  supplyShadow.rotation.x = -Math.PI / 2
  supplyShadow.position.set(0, 0.012, 0.2)
  supply.add(supplyShadow)

  const supplyChassis = standard('#2c323a', { roughness: 0.48, metalness: 0.35 })
  const supplyBody = new THREE.Mesh(
    new RoundedBoxGeometry(11, 4, 7.4, 5, 0.32),
    supplyChassis,
  )
  supplyBody.position.y = 2
  supplyBody.castShadow = true
  supplyBody.receiveShadow = true
  supply.add(supplyBody)

  // Bloque trasero que sostiene el panel inclinado.
  const supplyRiser = new THREE.Mesh(
    new RoundedBoxGeometry(10.6, 0.9, 6.9, 4, 0.22),
    standard('#252a31', { roughness: 0.52, metalness: 0.3 }),
  )
  supplyRiser.position.y = 4.35
  supplyRiser.castShadow = true
  supplyRiser.receiveShadow = true
  supply.add(supplyRiser)

  // Asa trasera.
  const supplyHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.1, 10, 28, Math.PI),
    standard('#1d2127', { roughness: 0.42, metalness: 0.45 }),
  )
  supplyHandle.position.set(0, 4.32, -3.25)
  supplyHandle.castShadow = true
  supply.add(supplyHandle)

  // Patas de goma.
  ;[
    [-4.4, -2.8],
    [4.4, -2.8],
    [-4.4, 2.8],
    [4.4, 2.8],
  ].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.14, 18),
      standard('#14171b', { roughness: 0.9 }),
    )
    foot.position.set(fx, 0.06, fz)
    supply.add(foot)
  })

  // Panel inclinado hacia el observador.
  const panelGroup = new THREE.Group()
  panelGroup.position.set(0, 4.72, 0.25)
  panelGroup.rotation.x = -Math.PI / 2 + 0.16
  supply.add(panelGroup)

  const panelBacking = new THREE.Mesh(
    new RoundedBoxGeometry(PANEL_W + 0.5, PANEL_H + 0.5, 0.16, 3, 0.06),
    standard('#434b56', { roughness: 0.36, metalness: 0.55 }),
  )
  panelBacking.position.z = -0.1
  panelBacking.castShadow = true
  panelBacking.receiveShadow = true
  panelGroup.add(panelBacking)

  const { texture: supplyTexture, draw: drawSupply } = createSupplyTexture()
  const supplyPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(PANEL_W, PANEL_H),
    new THREE.MeshStandardMaterial({
      map: supplyTexture,
      emissiveMap: supplyTexture,
      emissive: 0xffffff,
      emissiveIntensity: 0.32,
      roughness: 0.46,
      metalness: 0.16,
    }),
  )
  supplyPlate.position.z = 0.02
  panelGroup.add(supplyPlate)

  // Perillas 3D sobre las escalas impresas.
  const makeKnob = (local) => {
    const knob = new THREE.Group()
    knob.position.set(local.x, local.y, 0.16)
    panelGroup.add(knob)

    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.37, 0.3, 32),
      standard('#1d2229', { roughness: 0.42, metalness: 0.4 }),
    )
    skirt.rotation.x = Math.PI / 2
    skirt.castShadow = true
    knob.add(skirt)

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.25, 0.36, 28),
      standard('#3b434f', { roughness: 0.28, metalness: 0.7 }),
    )
    cap.rotation.x = Math.PI / 2
    cap.position.z = 0.03
    cap.castShadow = true
    knob.add(cap)

    const pointer = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.25, 0.05),
      standard('#f1f5fb', { roughness: 0.4, emissive: '#f1f5fb', emissiveIntensity: 0.15 }),
    )
    pointer.position.set(0, 0.16, 0.22)
    knob.add(pointer)

    return knob
  }

  const voltageKnob = makeKnob({ x: panelX(905), y: panelY(128) })
  const currentKnob = makeKnob({ x: panelX(905), y: panelY(262) })

  // Bornes de salida.
  const makePost = (local, color) => {
    const post = new THREE.Group()
    post.position.set(local.x, local.y, 0.16)
    panelGroup.add(post)

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.24, 0.34, 22),
      standard(color, { roughness: 0.42, metalness: 0.08 }),
    )
    base.rotation.x = Math.PI / 2
    base.castShadow = true
    post.add(base)

    const nut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.2, 18),
      metalMaterial,
    )
    nut.rotation.x = Math.PI / 2
    nut.position.z = 0.2
    post.add(nut)

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), metalMaterial)
    tip.position.z = 0.33
    post.add(tip)
  }

  const redLocal = { x: panelX(126), y: panelY(340) }
  const blackLocal = { x: panelX(224), y: panelY(340) }
  makePost(redLocal, '#b93026')
  makePost(blackLocal, '#181b20')

  // Botón de salida (lleva la luz de encendido).
  const buttonMaterial = new THREE.MeshStandardMaterial({
    color: '#1a1f25',
    emissive: '#63e6a4',
    emissiveIntensity: 0.9,
    roughness: 0.35,
    metalness: 0.1,
  })
  const powerButton = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.25, 0.14, 24),
    buttonMaterial,
  )
  powerButton.rotation.x = Math.PI / 2
  powerButton.position.set(panelX(352), panelY(340), 0.2)
  panelGroup.add(powerButton)

  // Piloto de estado en el frontal del chasis.
  const statusMaterial = new THREE.MeshStandardMaterial({
    color: '#63e6a4',
    emissive: '#63e6a4',
    emissiveIntensity: 1.8,
    roughness: 0.3,
  })
  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 12), statusMaterial)
  statusLed.position.set(4.5, 3.3, 3.75)
  supply.add(statusLed)

  const statusGlow = createGlowSprite(glowTexture, '#63e6a4')
  statusGlow.position.set(4.5, 3.3, 4.0)
  statusGlow.scale.set(1.25, 1.25, 1)
  supply.add(statusGlow)

  // Bornes en coordenadas de mundo para que los cables lleguen exactamente.
  supply.updateMatrixWorld(true)
  const postWorld = (local) =>
    panelGroup.localToWorld(V3(local.x, local.y, 0.42))
  const redPostWorld = postWorld(redLocal)
  const blackPostWorld = postWorld(blackLocal)

  /* -------------------------- Cableado del banco -------------------------- */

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
    middle.y = Math.max(start.y, end.y) + 3.6
    const curve = new THREE.CatmullRomCurve3([
      start,
      start.clone().setY(start.y + 2.2),
      middle,
      end.clone().add(V3(0, 2.6, 0)),
      end,
    ])
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 48, 0.25, 9),
      standard(color, { roughness: 0.5 }),
    )
    add(tube)
  }
  cable(['lp', 60], redPostWorld, RED)
  cable(['ln', 60], blackPostWorld, '#111111')

  /* ------------------------------- Chispas -------------------------------- */

  const SPARK_COUNT = 56
  const sparkPositions = new Float32Array(SPARK_COUNT * 3)
  const sparkState = new Float32Array(SPARK_COUNT * 4) // vx, vy, vz, vida
  const sparkGeometry = new THREE.BufferGeometry()
  sparkGeometry.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3))
  const sparkMaterial = new THREE.PointsMaterial({
    map: glowTexture,
    color: 0xc4e8ff,
    size: 1.05,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  })
  const sparks = new THREE.Points(sparkGeometry, sparkMaterial)
  sparks.position.set(0, 1.15, 28.4)
  sparks.frustumCulled = false
  sparks.visible = false
  sparks.renderOrder = 3
  circuit.add(sparks)

  const updateSparks = (level, dt) => {
    const active = level > 0.01
    if (!active && !sparks.visible) return
    sparks.visible = active
    sparkMaterial.opacity = Math.min(1, level)
    if (!active) return

    const step = Math.min(dt, 0.04)
    const budget = 0.5 + level * 1.4
    for (let i = 0; i < SPARK_COUNT; i += 1) {
      const offset = i * 3
      const stateOffset = i * 4
      sparkState[stateOffset + 3] -= step
      if (sparkState[stateOffset + 3] <= 0) {
        if (Math.random() > budget) {
          sparkPositions[offset + 1] = -50
          continue
        }
        const angle = Math.random() * Math.PI * 2
        const speed = 1.6 + Math.random() * 4.2
        sparkState[stateOffset] = Math.cos(angle) * speed * 0.8
        sparkState[stateOffset + 1] = 1.2 + Math.random() * 4.4
        sparkState[stateOffset + 2] = Math.sin(angle) * speed * 0.8
        sparkState[stateOffset + 3] = 0.18 + Math.random() * 0.32
        sparkPositions[offset] = (Math.random() - 0.5) * 0.5
        sparkPositions[offset + 1] = Math.random() * 0.3
        sparkPositions[offset + 2] = (Math.random() - 0.5) * 0.5
      } else {
        sparkState[stateOffset + 1] -= 9 * step
        sparkPositions[offset] += sparkState[stateOffset] * step
        sparkPositions[offset + 1] += sparkState[stateOffset + 1] * step
        sparkPositions[offset + 2] += sparkState[stateOffset + 2] * step
      }
    }
    sparkGeometry.attributes.position.needsUpdate = true
  }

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

  const setLedColors = (colors) => {
    leds.forEach((led, index) => {
      const spec = ledSpec(index, colors)
      const color = new THREE.Color(spec.color)
      led.spec = spec
      led.material.emissive.set(color)
      led.glow.material.color.set(spec.glow)
      if (!led.damaged) led.material.color.copy(color).multiplyScalar(0.72)
    })
  }

  const setLedDamaged = (index, damaged) => {
    const led = leds[index]
    if (!led || led.damaged === damaged) return
    led.damaged = damaged
    if (damaged) {
      led.material.color.set('#231f1d')
      led.material.emissiveIntensity = 0
      led.material.opacity = 0.86
      led.glow.material.opacity = 0
    } else {
      const color = new THREE.Color(led.spec.color)
      led.material.color.copy(color).multiplyScalar(0.72)
      led.material.opacity = 0.94
    }
  }

  const setLedBrightness = (index, brightness, damaged = false) => {
    const led = leds[index]
    if (!led) return
    setLedDamaged(index, damaged)
    const level = damaged ? 0 : Math.max(0, Math.min(1, brightness))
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
      ledLight.color.set(leds[brightestIndex].spec.glow)
      ledLight.intensity = brightest * 5.2
    } else {
      ledLight.intensity = 0
    }
  }

  const MODE_COLORS = {
    CV: '#63e6a4',
    CC: '#ffb45f',
    FAULT: '#ff5b5b',
    OFF: '#59616e',
  }
  let lastSupplyKey = ''
  let voltageKnobValue = -1
  let currentKnobValue = -1
  let buttonOn = null
  let statusMode = null

  const knobAngle = (fraction) => (135 - fraction * 270) * (Math.PI / 180)
  const clamp01 = (value) => Math.max(0, Math.min(1, value))

  /**
   * Refleja el estado eléctrico real en el panel: displays, perillas, piloto y
   * botón. La textura solo se redibuja cuando cambia algún valor visible.
   */
  const setSupplyState = (state, dt = 0.016) => {
    const {
      mode = 'CV',
      voltage = 5,
      current = 0,
      limit = 0.5,
      setVoltage = 5,
      powered = true,
    } = state

    const key = `${voltage.toFixed(2)}|${current.toFixed(3)}|${mode}|${limit.toFixed(2)}|${setVoltage.toFixed(2)}|${powered}`
    if (key !== lastSupplyKey) {
      lastSupplyKey = key
      drawSupply(state)
    }

    const voltageTarget = knobAngle(clamp01(setVoltage / LIMITS.maxVoltage))
    const currentTarget = knobAngle(
      clamp01(
        Math.log(Math.max(limit, LIMITS.minCurrentLimit) / LIMITS.minCurrentLimit) /
          Math.log(LIMITS.maxCurrentLimit / LIMITS.minCurrentLimit),
      ),
    )
    const lambda = 1 - Math.exp(-Math.max(dt, 0) * 14)
    voltageKnobValue =
      voltageKnobValue < -2 ? voltageTarget : voltageKnobValue + (voltageTarget - voltageKnobValue) * lambda
    currentKnobValue =
      currentKnobValue < -2 ? currentTarget : currentKnobValue + (currentTarget - currentKnobValue) * lambda
    voltageKnob.rotation.z = voltageKnobValue
    currentKnob.rotation.z = currentKnobValue

    if (buttonOn !== powered) {
      buttonOn = powered
      buttonMaterial.emissive.set(powered ? '#63e6a4' : '#1b2027')
      buttonMaterial.emissiveIntensity = powered ? 1.1 : 0
    }

    if (statusMode !== mode) {
      statusMode = mode
      const color = MODE_COLORS[mode] ?? MODE_COLORS.CV
      statusMaterial.color.set(color)
      statusMaterial.emissive.set(color)
      statusMaterial.emissiveIntensity = mode === 'OFF' ? 0.15 : 1.8
      statusGlow.material.color.set(color)
      statusGlow.material.opacity = mode === 'OFF' ? 0.12 : 0.55
    }
  }

  const setTheme = (nextTheme) => {
    const nextWood = createWoodTexture(nextTheme)
    bench.material.map?.dispose()
    bench.material.map = nextWood
    bench.material.needsUpdate = true
    matMaterial.color.set(nextTheme === 'light' ? '#b8b1a1' : '#242b28')
    contactShadow.material.opacity = nextTheme === 'light' ? 0.5 : 0.8
    supplyShadow.material.opacity = nextTheme === 'light' ? 0.4 : 0.72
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
    {
      position: V3(0, 3.6, CHIP.startRow - 30.5 + CHIP.pins / 4 - 0.5),
      priority: 5,
      resolve: () => `${CHIP.model} · ÷${CHIP.divisor}`,
    },
    {
      position: V3(7.0, 2.5, -27.5),
      priority: 4,
      resolve: (params) => `R1 · ${formatEngineering(params.R1, 'Ω')}`,
    },
    {
      position: V3(-7.0, 2.8, -20.5),
      priority: 4,
      resolve: (params) => `R2 · ${formatEngineering(params.R2, 'Ω')}`,
    },
    {
      position: V3(-2.5, 4.3, -18.5),
      priority: 4,
      resolve: (params) => `C · ${formatEngineering(params.C, 'F')}`,
    },
    {
      position: V3(-16, 6.2, 42),
      priority: 5,
      resolve: (params) => `Fuente · ${formatFixed(params.V, 2)} V`,
    },
    ...LED_ROWS.map((row, index) => ({
      position: V3(LED_COLUMN, 4.3, row - 30.5),
      priority: 1,
      resolve: (_params, colors) => ledSpec(index, colors).name,
      tone: 'led',
    })),
  ]

  return {
    labels,
    leds,
    updateResistance,
    updateCapacitance,
    setLedBrightness,
    setLedColors,
    setSupplyState,
    setSparks: updateSparks,
    setTheme,
  }
}
