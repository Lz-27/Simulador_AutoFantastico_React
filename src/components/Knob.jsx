import { useEffect, useRef, useState } from 'react'
import { formatKnobValue, fromFraction, toFraction } from '../lib/knobs.js'
import { clamp } from '../lib/format.js'

const SIZE = 68
const CENTER = SIZE / 2
const ANGLE_RANGE = 270
const START_ANGLE = -135

const polar = (radius, angle) => {
  const radians = (angle * Math.PI) / 180
  return [CENTER + radius * Math.sin(radians), CENTER - radius * Math.cos(radians)]
}

/**
 * Perilla analógica accesible. Se maneja con arrastre, rueda, flechas y
 * doble clic para volver al valor inicial; el valor real vive en React.
 */
export function Knob({ spec, value, onChange }) {
  const [dragging, setDragging] = useState(false)
  const knobRef = useRef(null)
  const valueRef = useRef(value)
  const onChangeRef = useRef(onChange)
  const dragRef = useRef(null)

  useEffect(() => {
    valueRef.current = value
  }, [value])

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const fraction = toFraction(spec.key, value)
  const angle = START_ANGLE + ANGLE_RANGE * fraction

  const commit = (nextFraction) => {
    const next = fromFraction(spec.key, clamp(nextFraction, 0, 1))
    if (Math.abs(next - valueRef.current) < 1e-12) return
    onChange(next)
  }

  // La rueda debe ser no pasiva para poder evitar el scroll del panel.
  useEffect(() => {
    const element = knobRef.current
    if (!element) return undefined
    const handleWheel = (event) => {
      event.preventDefault()
      const direction = event.deltaY < 0 ? 1 : -1
      const step = event.shiftKey ? 0.008 : 0.03
      const next = fromFraction(
        spec.key,
        clamp(toFraction(spec.key, valueRef.current) + direction * step, 0, 1),
      )
      if (Math.abs(next - valueRef.current) >= 1e-12) onChangeRef.current(next)
    }
    element.addEventListener('wheel', handleWheel, { passive: false })
    return () => element.removeEventListener('wheel', handleWheel)
  }, [spec.key])

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      t: toFraction(spec.key, valueRef.current),
    }
    setDragging(true)
  }

  const handlePointerMove = (event) => {
    const drag = dragRef.current
    if (!drag) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    drag.x = event.clientX
    drag.y = event.clientY
    const fine = event.shiftKey ? 0.3 : 1
    drag.t = clamp(drag.t + ((dx - dy) / 165) * fine, 0, 1)
    commit(drag.t)
  }

  const endDrag = (event) => {
    if (!dragRef.current) return
    dragRef.current = null
    setDragging(false)
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleKeyDown = (event) => {
    const current = toFraction(spec.key, valueRef.current)
    const step = event.shiftKey ? 0.006 : 0.02
    let next = null

    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowRight':
        next = current + step
        break
      case 'ArrowDown':
      case 'ArrowLeft':
        next = current - step
        break
      case 'PageUp':
        next = current + 0.1
        break
      case 'PageDown':
        next = current - 0.1
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = 1
        break
      default:
        return
    }
    event.preventDefault()
    commit(next)
  }

  const handleDoubleClick = () => {
    onChange(spec.default)
  }

  const tickAngles = Array.from({ length: 11 }, (_, index) => START_ANGLE + (ANGLE_RANGE * index) / 10)
  const [arcStartX, arcStartY] = polar(27, START_ANGLE)
  const [arcEndX, arcEndY] = polar(27, angle)
  const arcSize = Math.abs(angle - START_ANGLE)
  const [startX, startY] = polar(27, START_ANGLE)
  const [endX, endY] = polar(27, angle)

  return (
    <div
      ref={knobRef}
      className={`knob${dragging ? ' is-dragging' : ''}`}
      role="slider"
      tabIndex={0}
      aria-label={`${spec.label}, ${spec.caption}`}
      aria-valuemin={spec.min}
      aria-valuemax={spec.max}
      aria-valuenow={value}
      aria-valuetext={formatKnobValue(spec, value)}
      title={`${spec.hint} Arrastra, usa la rueda o las flechas. Doble clic para volver al valor inicial.`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
      onDoubleClick={handleDoubleClick}
    >
      <svg className="knob__dial" viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
        {tickAngles.map((tickAngle, index) => {
          const [x1, y1] = polar(31.5, tickAngle)
          const [x2, y2] = polar(34, tickAngle)
          const active = index / 10 <= fraction + 0.0001
          return (
            <line
              key={tickAngle}
              className={`knob__tick${active ? ' is-active' : ''}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
            />
          )
        })}
        <path
          className="knob__track"
          d={`M ${startX} ${startY} A 32 32 0 ${arcSize > 180 ? 1 : 0} 1 ${endX} ${endY}`}
        />
        <path
          className="knob__arc"
          d={`M ${arcStartX} ${arcStartY} A 27 27 0 ${arcSize > 180 ? 1 : 0} 1 ${arcEndX} ${arcEndY}`}
        />
        <circle className="knob__face" cx={CENTER} cy={CENTER} r="21.5" />
        <circle className="knob__rim" cx={CENTER} cy={CENTER} r="17.5" />
        <line
          className="knob__needle"
          x1={CENTER}
          y1={CENTER - 4}
          x2={CENTER}
          y2={CENTER - 16}
          transform={`rotate(${angle} ${CENTER} ${CENTER})`}
        />
        <circle className="knob__cap" cx={CENTER} cy={CENTER} r="2.4" />
      </svg>
      <div className="knob__meta">
        <span className="knob__title">
          <b>{spec.label}</b>
          <span>{spec.caption}</span>
        </span>
        <output className="knob__value">{formatKnobValue(spec, value)}</output>
      </div>
    </div>
  )
}
