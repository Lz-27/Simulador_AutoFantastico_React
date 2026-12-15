import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { LIMITS, VIEWS } from '../../constants/simulator.js'
import { clamp, damping } from '../format.js'
import { buildScene } from './nodes.js'

const THEMES = {
  dark: {
    background: 0x090c11,
    fogNear: 150,
    fogFar: 330,
    exposure: 0.98,
    environment: 0.28,
    hemiSky: 0xcfe4ff,
    hemiGround: 0x2a1c12,
    hemiIntensity: 0.5,
    keyColor: 0xfff2df,
    keyIntensity: 2.35,
    rimColor: 0x74b6ff,
    rimIntensity: 1.45,
    fillColor: 0xffc48a,
    fillIntensity: 0.45,
  },
  light: {
    background: 0xe9e6df,
    fogNear: 160,
    fogFar: 340,
    exposure: 1.0,
    environment: 0.6,
    hemiSky: 0xffffff,
    hemiGround: 0xb8a88f,
    hemiIntensity: 0.95,
    keyColor: 0xfff8ee,
    keyIntensity: 2.6,
    rimColor: 0xb9d2ea,
    rimIntensity: 0.8,
    fillColor: 0xffe7c7,
    fillIntensity: 0.65,
  },
}

const FOV = 36
const TARGET = { x: -6.8, y: 0.4, z: 8.5 }

/** La vista superior y la frontal necesitan más distancia para abarcar la placa. */
const VIEW_FIT = { iso: 1, top: 1.17, front: 1.22 }

/**
 * La cámara retrocede en pantallas estrechas y se acerca en monitores anchos.
 * El encuadre incluye la fuente de alimentación, no solo la protoboard.
 */
function fitFor(width, height) {
  const aspect = width / Math.max(1, height)
  const base = width < 560 ? 140 : width < 900 ? 120 : 112
  return base * Math.max(1, 0.92 / aspect)
}

/**
 * Motor de escena imperativo. React solo lo crea, le pasa estado y lo destruye:
 * ningún frame de simulación provoca un render de componentes.
 */
export class SceneEngine {
  constructor(canvas, labelLayer, options = {}) {
    this.canvas = canvas
    this.labelLayer = labelLayer
    this.theme = options.theme ?? 'dark'
    this.reducedMotion = Boolean(options.reducedMotion)
    this.disposed = false
    this.width = 1
    this.height = 1
    this.ledColors = options.ledColors ?? null
    this.inspectHandler = options.onInspect ?? null
    this.raycaster = new THREE.Raycaster()
    this.pointer = new THREE.Vector2()
    this.hoverDirty = false
    this.hoverClient = null
    this.hoverKey = ''
    this.cursor = ''

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.renderer.shadowMap.autoUpdate = false

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 700)
    this.target = new THREE.Vector3(TARGET.x, TARGET.y, TARGET.z)

    this.group = new THREE.Group()
    this.scene.add(this.group)

    this.setupEnvironment()
    this.setupLights()

    this.circuit = buildScene({
      group: this.group,
      renderer: this.renderer,
      theme: this.theme,
      ledColors: this.ledColors,
    })

    this.orbit = {
      theta: VIEWS.iso.theta,
      phi: VIEWS.iso.phi,
      radius: 120,
      targetTheta: VIEWS.iso.theta,
      targetPhi: VIEWS.iso.phi,
      targetRadius: 120,
      zoom: 1,
      autoOrbit: Boolean(options.autoOrbit),
      dragging: false,
    }
    this.fit = 120
    this.currentView = options.view ?? 'iso'
    this.viewFactor = VIEW_FIT[this.currentView] ?? 1
    this.pointers = new Map()
    this.pinchDistance = 0
    this.initialized = false
    this.ready = false
    this.labelClock = 0.12

    this.createLabels()
    this.bindEvents()
    this.resize()
    this.applyTheme(this.theme)
    this.syncParams(options.params)
    if (options.view) this.setView(options.view, false)
    if (options.labels !== undefined) this.setLabelsVisible(options.labels)

    if (!this.reducedMotion) {
      // Pequeño asentamiento de cámara al entrar: un único gesto, no un bucle.
      this.orbit.radius = this.fit * 1.16
      this.orbit.targetRadius = this.fit
      this.orbit.theta -= 0.16
      this.orbit.phi = Math.min(1.5, this.orbit.phi + 0.06)
    } else {
      this.orbit.radius = this.fit
    }
  }

  setupEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    const room = new RoomEnvironment()
    this.environmentTexture = pmrem.fromScene(room, 0.04).texture
    this.scene.environment = this.environmentTexture
    room.dispose?.()
    pmrem.dispose()
  }

  setupLights() {
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.7)
    this.scene.add(this.hemi)

    this.keyLight = new THREE.DirectionalLight(0xffffff, 3)
    this.keyLight.position.set(-32, 58, 30)
    this.keyLight.castShadow = true
    this.keyLight.shadow.mapSize.set(2048, 2048)
    this.keyLight.shadow.camera.left = -52
    this.keyLight.shadow.camera.right = 52
    this.keyLight.shadow.camera.top = 58
    this.keyLight.shadow.camera.bottom = -58
    this.keyLight.shadow.camera.near = 5
    this.keyLight.shadow.camera.far = 180
    this.keyLight.shadow.bias = -0.0006
    this.keyLight.shadow.normalBias = 0.03
    this.scene.add(this.keyLight)

    this.rimLight = new THREE.DirectionalLight(0xffffff, 1.2)
    this.rimLight.position.set(38, 32, -44)
    this.scene.add(this.rimLight)

    this.fillLight = new THREE.DirectionalLight(0xffffff, 0.6)
    this.fillLight.position.set(34, 16, 52)
    this.scene.add(this.fillLight)
  }

  createLabels() {
    this.labelEntries = this.circuit.labels.map((label) => {
      const element = document.createElement('div')
      element.className = 'scene-label'
      if (label.tone) element.dataset.tone = label.tone
      element.style.visibility = 'hidden'
      this.labelLayer.appendChild(element)
      return {
        ...label,
        element,
        priority: label.priority ?? (label.tone === 'led' ? 1 : 4),
        width: 0,
        height: 0,
        visible: false,
      }
    })

    // La tipografía local puede terminar de cargar después del primer frame.
    document.fonts?.ready.then(() => {
      if (!this.disposed) this.updateLabelText()
    })
  }

  syncParams(params) {
    if (!params) return
    this.params = params
    this.circuit.updateResistance('R1', params.R1)
    this.circuit.updateResistance('R2', params.R2)
    this.circuit.updateResistance('RL', params.RL)
    this.circuit.updateCapacitance(params.C)
    this.updateLabelText()
  }

  updateLabelText() {
    if (!this.params) return
    this.labelEntries.forEach((entry) => {
      entry.element.textContent = entry.resolve(this.params, this.ledColors)
      entry.width = entry.element.offsetWidth
      entry.height = entry.element.offsetHeight
    })
    this.labelClock = 0.12
  }

  setLedColors(colors) {
    if (!colors) return
    this.ledColors = colors
    this.circuit.setLedColors?.(colors)
    this.updateLabelText()
  }

  /**
   * Lanza un rayo desde un punto de pantalla y devuelve la primera pieza
   * inspeccionable que encuentra (subiendo por los grupos hasta `userData.inspect`).
   */
  pickInspect(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hits = this.raycaster.intersectObject(this.group, true)
    for (const hit of hits) {
      let node = hit.object
      while (node && node !== this.group) {
        const info = node.userData?.inspect
        if (info) return { ...info }
        node = node.parent
      }
    }
    return null
  }

  applyTheme(theme) {
    this.theme = theme
    const config = THEMES[theme] ?? THEMES.dark

    this.renderer.toneMappingExposure = config.exposure
    this.scene.background = new THREE.Color(config.background)
    this.scene.fog = new THREE.Fog(config.background, config.fogNear, config.fogFar)
    this.scene.environmentIntensity = config.environment

    this.hemi.color.set(config.hemiSky)
    this.hemi.groundColor.set(config.hemiGround)
    this.hemi.intensity = config.hemiIntensity
    this.keyLight.color.set(config.keyColor)
    this.keyLight.intensity = config.keyIntensity
    this.rimLight.color.set(config.rimColor)
    this.rimLight.intensity = config.rimIntensity
    this.fillLight.color.set(config.fillColor)
    this.fillLight.intensity = config.fillIntensity

    this.circuit.setTheme(theme)
    this.renderer.shadowMap.needsUpdate = true
  }

  setTheme(theme) {
    if (theme !== this.theme) this.applyTheme(theme)
  }

  setLabelsVisible(visible) {
    this.labelLayer.dataset.visible = visible ? 'true' : 'false'
  }

  setAutoOrbit(enabled) {
    this.orbit.autoOrbit = Boolean(enabled)
  }

  radiusForView() {
    return this.fit * this.orbit.zoom * this.viewFactor
  }

  setView(name, animate = true) {
    const view = VIEWS[name] ?? VIEWS.iso
    this.currentView = VIEWS[name] ? name : 'iso'
    this.viewFactor = VIEW_FIT[this.currentView] ?? 1
    this.orbit.zoom = 1
    this.orbit.targetTheta = view.theta
    this.orbit.targetPhi = view.phi
    this.orbit.targetRadius = this.radiusForView()
    if (!animate || this.reducedMotion) {
      this.orbit.theta = view.theta
      this.orbit.phi = view.phi
      this.orbit.radius = this.orbit.targetRadius
    }
  }

  zoom(factor) {
    this.orbit.zoom = clamp(this.orbit.zoom * factor, 0.55, 2.1)
    this.orbit.targetRadius = this.radiusForView()
  }

  resize() {
    const width = Math.max(1, this.canvas.clientWidth || this.canvas.parentElement?.clientWidth || 1)
    const height = Math.max(1, this.canvas.clientHeight || this.canvas.parentElement?.clientHeight || 1)
    if (width === this.width && height === this.height && this.initialized) return

    this.width = width
    this.height = height
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()

    this.fit = fitFor(width, height)
    this.orbit.targetRadius = this.radiusForView()
    if (!this.initialized) {
      this.orbit.radius = this.orbit.targetRadius
      this.initialized = true
    }
  }

  bindEvents() {
    const canvas = this.canvas

    this.onPointerDown = (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      canvas.setPointerCapture?.(event.pointerId)
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      this.orbit.dragging = this.pointers.size > 0
      this.pinchDistance = this.getPinchDistance()
    }

    this.onPointerMove = (event) => {
      if (event.pointerType === 'mouse') {
        this.hoverClient = { x: event.clientX, y: event.clientY }
        if (!this.orbit.dragging) this.hoverDirty = true
      }

      const previous = this.pointers.get(event.pointerId)
      if (!previous) return
      const next = { x: event.clientX, y: event.clientY }

      if (this.pointers.size === 1) {
        const dx = next.x - previous.x
        const dy = next.y - previous.y
        this.orbit.targetTheta -= dx * 0.0072
        this.orbit.targetPhi = clamp(this.orbit.targetPhi - dy * 0.006, 0.07, 1.5)
      } else {
        this.pointers.set(event.pointerId, next)
        const distance = this.getPinchDistance()
        if (this.pinchDistance > 0 && distance > 0) {
          this.orbit.zoom = clamp(this.orbit.zoom * (this.pinchDistance / distance), 0.55, 2.1)
          this.orbit.targetRadius = this.fit * this.orbit.zoom
        }
        this.pinchDistance = distance
        return
      }
      this.pointers.set(event.pointerId, next)
    }

    this.onPointerUp = (event) => {
      this.pointers.delete(event.pointerId)
      this.pinchDistance = this.getPinchDistance()
      this.orbit.dragging = this.pointers.size > 0
      if (event.pointerType === 'mouse') {
        this.hoverClient = { x: event.clientX, y: event.clientY }
        this.hoverDirty = true
      }
    }

    this.onPointerLeave = () => {
      this.hoverClient = null
      this.hoverDirty = true
    }

    this.onWheel = (event) => {
      event.preventDefault()
      this.orbit.zoom = clamp(this.orbit.zoom * (1 + Math.sign(event.deltaY) * 0.075), 0.55, 2.1)
      this.orbit.targetRadius = this.fit * this.orbit.zoom
    }

    this.onKeyDown = (event) => {
      const step = 0.11
      switch (event.key) {
        case 'ArrowLeft':
          this.orbit.targetTheta += step
          break
        case 'ArrowRight':
          this.orbit.targetTheta -= step
          break
        case 'ArrowUp':
          this.orbit.targetPhi = clamp(this.orbit.targetPhi - step * 0.7, 0.07, 1.5)
          break
        case 'ArrowDown':
          this.orbit.targetPhi = clamp(this.orbit.targetPhi + step * 0.7, 0.07, 1.5)
          break
        case '+':
        case '=':
          this.zoom(0.88)
          break
        case '-':
        case '_':
          this.zoom(1.14)
          break
        default:
          return
      }
      event.preventDefault()
    }

    this.onDoubleClick = (event) => {
      if (event.target !== canvas) return
      const target = this.pickInspect(event.clientX, event.clientY)
      if (target) {
        this.inspectHandler?.(target)
        return
      }
      this.setView(this.currentView || 'iso')
    }

    canvas.addEventListener('pointerdown', this.onPointerDown)
    canvas.addEventListener('pointermove', this.onPointerMove)
    canvas.addEventListener('pointerup', this.onPointerUp)
    canvas.addEventListener('pointercancel', this.onPointerUp)
    canvas.addEventListener('pointerleave', this.onPointerLeave)
    canvas.addEventListener('wheel', this.onWheel, { passive: false })
    canvas.addEventListener('keydown', this.onKeyDown)
    canvas.addEventListener('dblclick', this.onDoubleClick)
  }

  /** Resuelve el hover una vez por frame: barato y sin re-renders de React. */
  updateHover() {
    if (this.hoverDirty) {
      this.hoverDirty = false
      const target = this.hoverClient ? this.pickInspect(this.hoverClient.x, this.hoverClient.y) : null
      this.hoverKey = target ? `${target.id}:${target.ledIndex ?? ''}` : ''
    }

    const cursor = this.orbit.dragging ? 'grabbing' : this.hoverKey ? 'help' : 'grab'
    if (cursor !== this.cursor) {
      this.cursor = cursor
      this.canvas.style.cursor = cursor
    }
  }

  getPinchDistance() {
    if (this.pointers.size < 2) return 0
    const [a, b] = [...this.pointers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  updateCamera(dt) {
    const orbit = this.orbit
    if (orbit.autoOrbit && !orbit.dragging) {
      orbit.targetTheta += dt * 0.085
    }

    const lambda = this.reducedMotion ? 40 : 7.5
    orbit.theta = damping(orbit.theta, orbit.targetTheta, lambda, dt)
    orbit.phi = damping(orbit.phi, orbit.targetPhi, lambda, dt)
    orbit.radius = damping(orbit.radius, orbit.targetRadius, lambda, dt)

    const sinPhi = Math.sin(orbit.phi)
    this.camera.position.set(
      this.target.x + orbit.radius * sinPhi * Math.sin(orbit.theta),
      this.target.y + orbit.radius * Math.cos(orbit.phi),
      this.target.z + orbit.radius * sinPhi * Math.cos(orbit.theta),
    )
    this.camera.lookAt(this.target)
  }

  updateLabels(dt = 0) {
    const { width, height } = this
    const shouldDeclutter = this.labelClock >= 0.12
    this.labelClock = shouldDeclutter ? 0 : this.labelClock + dt
    const placed = []
    const entries = shouldDeclutter
      ? [...this.labelEntries].sort((a, b) => b.priority - a.priority)
      : this.labelEntries

    for (const entry of entries) {
      const projected = entry.position.clone().project(this.camera)
      const inFront = projected.z > -1 && projected.z < 1
      const x = (projected.x * 0.5 + 0.5) * width
      const y = (-projected.y * 0.5 + 0.5) * height

      if (!inFront) {
        if (entry.visible) {
          entry.visible = false
          entry.element.style.visibility = 'hidden'
        }
        continue
      }

      entry.element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`

      if (shouldDeclutter) {
        if (!entry.width || !entry.height) {
          entry.width = entry.element.offsetWidth
          entry.height = entry.element.offsetHeight
        }
        const boxWidth = entry.width || 46
        const boxHeight = entry.height || 14
        const box = {
          left: x - boxWidth / 2 - 3,
          right: x + boxWidth / 2 + 3,
          top: y - boxHeight - 3,
          bottom: y + 3,
        }
        let show =
          entry.element.offsetParent !== null &&
          box.right > 2 &&
          box.left < width - 2 &&
          box.bottom > 2 &&
          box.top < height - 2

        // En pantallas estrechas, las etiquetas de los LED saturan la escena;
        // la tira de secuencia del panel ya identifica cada LED.
        if (show && entry.tone === 'led' && width < 640) show = false

        if (show) {
          for (const other of placed) {
            if (
              box.left < other.right &&
              box.right > other.left &&
              box.top < other.bottom &&
              box.bottom > other.top
            ) {
              show = false
              break
            }
          }
        }

        entry.visible = show
        entry.element.style.visibility = show ? 'visible' : 'hidden'
        if (show) placed.push(box)
      }
    }
  }

  render(dt, simulation) {
    if (this.disposed) return
    this.updateCamera(dt)
    this.updateHover()

    if (simulation) {
      const failures = simulation.failures
      for (let index = 0; index < 6; index += 1) {
        this.circuit.setLedBrightness(index, simulation.ledBrightness(index), failures.leds[index])
      }

      this.circuit.setSupplyState?.(simulation.supplyState(), dt)

      // Chispas solo si hay un puente real alimentado; el fallo latcheado corta la salida.
      const stress = simulation.stress
      let spark = 0
      if (simulation.powered && simulation.shortTest) {
        spark = Math.min(1, 0.45 + stress.short / LIMITS.shortCircuitTime)
      } else if (
        simulation.powered &&
        simulation.electrical.mode !== 'FAULT' &&
        simulation.electrical.demanded > LIMITS.shortCircuitCurrent
      ) {
        spark = 0.4
      }
      this.circuit.setSparks?.(spark, dt)
    }

    this.updateLabels(dt)
    this.renderer.render(this.scene, this.camera)

    if (!this.ready) {
      this.ready = true
      this.canvas.classList.add('is-ready')
    }
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    const canvas = this.canvas

    canvas.removeEventListener('pointerdown', this.onPointerDown)
    canvas.removeEventListener('pointermove', this.onPointerMove)
    canvas.removeEventListener('pointerup', this.onPointerUp)
    canvas.removeEventListener('pointercancel', this.onPointerUp)
    canvas.removeEventListener('pointerleave', this.onPointerLeave)
    canvas.removeEventListener('wheel', this.onWheel)
    canvas.removeEventListener('keydown', this.onKeyDown)
    canvas.removeEventListener('dblclick', this.onDoubleClick)
    canvas.style.cursor = ''

    this.labelEntries.forEach((entry) => entry.element.remove())
    this.labelEntries = []

    const textures = new Set()
    this.scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.filter(Boolean).forEach((material) => {
        Object.values(material).forEach((value) => {
          if (value?.isTexture) textures.add(value)
        })
        material.dispose()
      })
    })
    textures.forEach((texture) => texture.dispose())
    this.environmentTexture?.dispose()
    this.renderer.dispose()
    this.scene.clear()
    this.canvas.classList.remove('is-ready')
  }
}
