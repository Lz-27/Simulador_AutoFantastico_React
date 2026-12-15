import { CHIP, LED_PALETTE_BY_ID, LIMITS } from '../constants/simulator.js'
import { formatEngineering, formatFixed } from './format.js'

/**
 * Fichas didácticas de cada componente del montaje. Se abren al hacer doble clic
 * sobre la pieza en el 3D y también desde el botón de la barra de la escena.
 */
export const COMPONENTS = {
  timer: {
    id: 'timer',
    name: 'NE555',
    title: 'NE555P · temporizador',
    package: 'DIP-8',
    art: 'timer',
    description:
      'Temporizador analógico de ocho patillas. Compara la tensión del capacitor con dos umbrales internos (1/3 y 2/3 de Vcc) y conmuta su salida. En modo astable se retroalimenta a sí mismo y oscila sin parar.',
    role: 'Genera la onda cuadrada que sirve de reloj. Carga C a través de R1 + R2 y la descarga a través de R2: de ahí salen el tiempo en alto y el tiempo en bajo.',
    specs: [
      ['Alimentación', '4,5 – 16 V'],
      ['Salida', 'hasta ±200 mA'],
      ['Umbrales', '1/3 y 2/3 de Vcc'],
      ['Patillas', 'GND, TRIG, OUT, RESET, CTRL, THRESH, DISCH, VCC'],
    ],
  },
  counter: {
    id: 'counter',
    name: CHIP.model,
    title: `${CHIP.model} · ${CHIP.subtitleLong}`,
    package: 'DIP-16',
    art: 'counter',
    description:
      'Contador CMOS de la familia 4000 con diez salidas decodificadas (Q0–Q9). Avanza una posición con cada flanco de subida de su reloj y solo una salida está en alta cada vez.',
    role: `Recibe los pulsos del 555 en la patilla 14. La patilla 15 (RESET) está conectada a Q6, así que al llegar a la sexta cuenta vuelve a Q0: el montaje divide entre ${CHIP.divisor} y cada salida enciende un LED distinto.`,
    specs: [
      ['Alimentación', '3 – 15 V'],
      ['Salidas', '10 decodificadas'],
      ['Reloj', 'flanco de subida'],
      ['Patillas', 'Q0–Q9, CLOCK, RESET, INHIBIT, CO, VDD, VSS'],
    ],
  },
  resistor: {
    id: 'resistor',
    name: 'Resistencia',
    title: 'Resistencia de película metálica',
    package: 'axial · ¼ W',
    art: 'resistor',
    description:
      'Limita la corriente y reparte la tensión. Su valor se lee con el código de colores de cuatro bandas impreso en el cuerpo; el color de la última banda indica la tolerancia.',
    role: 'R1 y R2 fijan la constante de tiempo del 555. RL, en serie con cada LED, limita la corriente para que la unión no se queme.',
    specs: [
      ['Potencia típica', '0,25 W'],
      ['Tolerancia', '±5 % (banda dorada)'],
      ['Montaje', 'sin polaridad'],
    ],
  },
  capacitor: {
    id: 'capacitor',
    name: 'Capacitor',
    title: 'Capacitor electrolítico',
    package: 'radial · 25 V',
    art: 'capacitor',
    description:
      'Almacena carga eléctrica. En el 555, la tensión sobre él sube y baja entre un tercio y dos tercios de Vcc: esa rampa es la que produce el ritmo del oscilador.',
    role: 'Junto con R1 y R2 define la frecuencia. Un valor mayor tarda más en cargarse y descargarse, así que los LED cambian más despacio.',
    specs: [
      ['Polaridad', 'sí, franja negativa'],
      ['Tensión máx.', '25 V'],
      ['Tolerancia', '±20 % típica'],
    ],
  },
  led: {
    id: 'led',
    name: 'LED',
    title: 'Diodo emisor de luz',
    package: '5 mm · difuso',
    art: 'led',
    description:
      'Diodo que emite luz cuando circula corriente en sentido directo. Cada color tiene una tensión directa distinta: los rojos caen alrededor de 1,9 V y los azules o blancos superan los 3 V.',
    role: 'Muestra la cuenta del CD4017: solo se enciende la salida activa. Cada LED lleva su propia resistencia en serie para limitar la corriente.',
    specs: [
      ['Corriente nominal', '10 – 20 mA'],
      ['Corriente máx.', `${Math.round(LIMITS.ledMaxCurrent * 1000)} mA`],
      ['Polaridad', 'ánodo largo (+)'],
    ],
  },
  diode: {
    id: 'diode',
    name: 'Diodo',
    title: 'Diodo de señal 1N4148',
    package: 'DO-35',
    art: 'diode',
    description:
      'Deja pasar la corriente en un solo sentido. La banda gris marca el cátodo, el extremo por el que sale la corriente.',
    role: 'Protege las salidas del contador frente a picos y evita que la corriente vuelva hacia el integrado.',
    specs: [
      ['Corriente media', '200 mA'],
      ['Tensión directa', '≈ 0,7 V'],
      ['Tensión inversa', '100 V'],
    ],
  },
  supply: {
    id: 'supply',
    name: 'Fuente',
    title: `Fuente de laboratorio 0–${LIMITS.maxVoltage} V`,
    package: 'banco · CV/CC',
    art: 'supply',
    description:
      'Fuente regulable con doble lazo: mantiene la tensión (CV) hasta que la carga pide más corriente que el límite, y entonces cae la tensión para no entregar más de la cuenta (CC).',
    role: 'Alimenta el 555, el CD4017 y los LED. Su límite de corriente protege el montaje ante un cortocircuito o una resistencia demasiado baja.',
    specs: [
      ['Tensión', `0 – ${LIMITS.maxVoltage} V`],
      ['Corriente', `0,02 – ${formatFixed(LIMITS.maxCurrentLimit, 1).replace('.', ',')} A`],
      ['Protección', 'límite CC y corte por cortocircuito'],
    ],
  },
  breadboard: {
    id: 'breadboard',
    name: 'Protoboard',
    title: 'Protoboard BB-830',
    package: '830 puntos',
    art: 'breadboard',
    description:
      'Matriz de contactos sin soldadura. Cada grupo de cinco taladros de una columna está unido por dentro; los raíles laterales reparten la alimentación a lo largo de toda la placa.',
    role: 'Sostiene y conecta el montaje. Los cables puente llevan la señal entre integrados, resistencias y LED.',
    specs: [
      ['Puntos', '830'],
      ['Filas', '63 × 10 columnas'],
      ['Raíles', '+V y GND a ambos lados'],
    ],
  },
}

const NUMBER = (value, unit) => formatEngineering(value, unit)

/** Ficha concreta: añade el valor actual del componente elegido. */
export function componentInfo(id, { params, telemetry, ledIndex } = {}) {
  const base = COMPONENTS[id] ?? COMPONENTS.breadboard
  if (!params || !telemetry) return { ...base, live: [] }

  switch (id) {
    case 'timer':
      return {
        ...base,
        live: [
          ['Frecuencia', NUMBER(telemetry.frequency, 'Hz')],
          ['Tensión de trabajo', `${formatFixed(telemetry.supply.voltage, 2)} V`],
          ['Estado', telemetry.clocking ? 'oscilando' : 'detenido'],
        ],
      }
    case 'counter':
      return {
        ...base,
        live: [
          ['Salida activa', telemetry.clocking ? `Q${telemetry.count}` : '—'],
          ['División', `÷ ${CHIP.divisor}`],
          ['Reloj', NUMBER(telemetry.frequency, 'Hz')],
        ],
      }
    case 'resistor':
      return {
        ...base,
        live: [
          ['R1', NUMBER(params.R1, 'Ω')],
          ['R2', NUMBER(params.R2, 'Ω')],
          ['RL', NUMBER(params.RL, 'Ω')],
          ['Disipación RL', `${formatFixed(telemetry.powers.resistor * 1000, 0)} mW`],
        ],
      }
    case 'capacitor':
      return {
        ...base,
        live: [
          ['Capacitancia', NUMBER(params.C, 'F')],
          ['Tiempo de carga', NUMBER(telemetry.highTime, 's')],
        ],
      }
    case 'led': {
      const led = telemetry.leds[ledIndex ?? telemetry.count] ?? telemetry.leds[0]
      return {
        ...base,
        title: `${base.title} · ${led.name}`,
        live: [
          ['Color', LED_PALETTE_BY_ID[led.colorId]?.name ?? led.colorId],
          ['Tensión directa', `${formatFixed(led.vf, 1)} V`],
          ['Corriente', `${formatFixed(led.current * 1000, 1)} mA`],
          ['Estado', led.damaged ? 'dañado' : led.brightness > 0.05 ? 'encendido' : 'apagado'],
        ],
      }
    }
    case 'supply':
      return {
        ...base,
        live: [
          ['Consigna', `${formatFixed(params.V, 2)} V`],
          ['Salida', `${formatFixed(telemetry.supply.voltage, 2)} V`],
          ['Corriente', `${formatFixed(telemetry.supply.current * 1000, 0)} mA`],
          ['Modo', telemetry.supply.mode],
        ],
      }
    case 'breadboard':
      return {
        ...base,
        live: [
          ['LED activo', telemetry.clocking ? telemetry.leds[telemetry.count].name : '—'],
          ['Simulación', `${formatFixed(params.S, 2)} ×`],
        ],
      }
    default:
      return { ...base, live: [] }
  }
}
