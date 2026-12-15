import { LIMITS } from '../constants/simulator.js'
import { formatFixed } from './format.js'

const SEVERITY_ORDER = { danger: 3, warn: 2, info: 1 }

const alert = (id, severity, title, message, hint, action) => ({
  id,
  severity,
  title,
  message,
  hint,
  action,
})

/**
 * Traduce la telemetría en avisos accionables. Es una función pura: la UI decide
 * cuándo enseñarlos (ventana modal, aviso flotante o lista del panel) y el banco
 * no necesita saber nada de React.
 */
export function diagnose(telemetry) {
  if (!telemetry) return { level: 'ok', alerts: [] }

  const { supply, failures, currents, powers, leds } = telemetry
  const alerts = []

  if (failures.short) {
    alerts.push(
      alert(
        'short',
        'danger',
        'Protección por cortocircuito',
        'La fuente detectó un puente entre +V y GND y bloqueó la salida para no quemar nada. El banco está apagado.',
        'Retira el puente, revisa el cableado y reinicia el banco.',
        'reset',
      ),
    )
  }

  if (failures.chip) {
    alerts.push(
      alert(
        'chip-damage',
        'danger',
        'Integrado dañado por sobretensión',
        `La fuente superó los ${LIMITS.damageVoltage} V. El NE555 y el CD4017 no soportan esa tensión: el oscilador se detuvo.`,
        'Reinicia el banco y mantén Vcc por debajo de 12 V.',
        'reset',
      ),
    )
  }

  if (failures.resistor) {
    alerts.push(
      alert(
        'resistor-open',
        'danger',
        'Resistencia de LED abierta',
        `La resistencia de LED disipó más de ${LIMITS.resistorDamagePower} W y se abrió. Ningún LED puede encenderse.`,
        'Reinicia el banco, sube RL o baja Vcc.',
        'reset',
      ),
    )
  }

  const damaged = leds.filter((led) => led.damaged)
  if (damaged.length > 0) {
    alerts.push(
      alert(
        'led-damage',
        'danger',
        damaged.length === 1 ? `El LED ${damaged[0].name} está dañado` : `${damaged.length} LED están dañados`,
        `La corriente superó ${Math.round(LIMITS.ledDamageCurrent * 1000)} mA durante demasiado tiempo y la unión se quemó.`,
        'Reinicia el banco o cambia el color de ese LED para sustituirlo.',
        'reset',
      ),
    )
  }

  if (supply.mode === 'OFF') {
    alerts.push(
      alert(
        'supply-off',
        'info',
        'Fuente apagada',
        'La salida está desconectada: el 555 no recibe alimentación y los LED permanecen apagados.',
        'Enciende la fuente o sube la tensión.',
      ),
    )
  } else if (supply.mode !== 'FAULT' && supply.voltage > 0 && supply.voltage < LIMITS.icMinVoltage) {
    alerts.push(
      alert(
        'undervoltage',
        'danger',
        'El 555 no oscila',
        `La fuente entrega ${formatFixed(supply.voltage, 2)} V y el NE555 necesita al menos ${LIMITS.icMinVoltage} V para arrancar. El contador está detenido.`,
        'Sube la tensión o revisa el límite de corriente.',
      ),
    )
  }

  if (supply.mode === 'CC' && !failures.short) {
    alerts.push(
      alert(
        'current-limit',
        'warn',
        'Fuente en modo corriente constante',
        `La carga pide ${formatFixed(supply.demanded * 1000, 0)} mA y el límite está en ${formatFixed(supply.limit * 1000, 0)} mA. La tensión cayó a ${formatFixed(supply.voltage, 2)} V para proteger el circuito.`,
        'Sube el límite de corriente o aumenta RL.',
      ),
    )
  }

  if (currents.peak > LIMITS.ledMaxCurrent && !damaged.length) {
    alerts.push(
      alert(
        'led-current',
        'danger',
        'Corriente excesiva en los LED',
        `Cada LED recibiría ${formatFixed(currents.peak * 1000, 0)} mA; el máximo recomendado es ${LIMITS.ledMaxCurrent * 1000} mA.`,
        'Sube RL por encima de 220 Ω o baja Vcc.',
      ),
    )
  }

  if (powers.resistor > LIMITS.resistorPower && !failures.resistor) {
    alerts.push(
      alert(
        'resistor-power',
        'warn',
        'Resistencia al límite de potencia',
        `La resistencia de LED disipa ${formatFixed(powers.resistor, 2)} W; una de ¼ W se calienta demasiado por encima de ${LIMITS.resistorPower} W.`,
        'Sube RL y reparte mejor la caída de tensión.',
      ),
    )
  }

  if (supply.setVoltage > LIMITS.recommendedVoltage[1] && supply.mode !== 'FAULT') {
    alerts.push(
      alert(
        'high-voltage',
        'warn',
        'Tensión por encima de lo recomendado',
        `Con ${formatFixed(supply.setVoltage, 1)} V los LED y las resistencias trabajan al límite. El montaje didáctico está pensado para 5–12 V.`,
        'Baja Vcc a 12 V o menos.',
      ),
    )
  }

  if (telemetry.frequency > LIMITS.readableFrequency) {
    alerts.push(
      alert(
        'fast',
        'info',
        'Frecuencia demasiado alta para verla',
        `A ${formatFixed(telemetry.frequency, 0)} Hz los seis LED parpadearán tan rápido que parecerán encendidos a la vez.`,
        'Sube C o R2 para ralentizar el conteo.',
      ),
    )
  }

  if (telemetry.supply.short) {
    alerts.push(
      alert(
        'short-test',
        'info',
        'Puente de prueba activo',
        'El banco está simulando un cortocircuito controlado entre los raíles de alimentación.',
        'Desactiva el puente para volver al montaje normal.',
      ),
    )
  }

  alerts.sort((a, b) => SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity])

  const worst = alerts[0]?.severity ?? 'ok'
  const level = failures.short || failures.chip || failures.resistor || damaged.length > 0
    ? 'fault'
    : worst === 'danger'
      ? 'danger'
      : worst === 'warn'
        ? 'warn'
        : 'ok'

  return { level, alerts }
}

/** Mensaje único para la cabecera del panel cuando todo está en orden. */
export function safeSummary(telemetry) {
  if (!telemetry) return 'Sin datos'
  if (telemetry.supply.mode === 'CC') return 'Fuente limitando corriente'
  return 'Parámetros dentro de rango'
}
