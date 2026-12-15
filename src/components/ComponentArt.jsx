/**
 * Ilustraciones de los componentes para la ficha de inspección. Son SVG
 * procedurales: no dependen de archivos externos ni de red.
 */

function Studio({ children, label }) {
  return (
    <svg
      className="component-art"
      viewBox="0 0 320 200"
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <radialGradient id="art-bg" cx="50%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#243041" />
          <stop offset="100%" stopColor="#0d131b" />
        </radialGradient>
        <linearGradient id="art-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#33373f" />
          <stop offset="55%" stopColor="#1b1e24" />
          <stop offset="100%" stopColor="#101216" />
        </linearGradient>
        <linearGradient id="art-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4f7fb" />
          <stop offset="45%" stopColor="#b9c2ce" />
          <stop offset="100%" stopColor="#7d8794" />
        </linearGradient>
        <linearGradient id="art-beige" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2d9a8" />
          <stop offset="50%" stopColor="#dcc08a" />
          <stop offset="100%" stopColor="#b9985f" />
        </linearGradient>
        <linearGradient id="art-cap" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1b2c63" />
          <stop offset="42%" stopColor="#3a58b5" />
          <stop offset="100%" stopColor="#16224a" />
        </linearGradient>
        <linearGradient id="art-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff8a6a" />
          <stop offset="60%" stopColor="#c8371f" />
          <stop offset="100%" stopColor="#7d1b10" />
        </linearGradient>
        <linearGradient id="art-panel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a414b" />
          <stop offset="100%" stopColor="#1e232a" />
        </linearGradient>
        <linearGradient id="art-board" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0eee3" />
          <stop offset="100%" stopColor="#cfcaba" />
        </linearGradient>
        <filter id="art-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#000" floodOpacity="0.55" />
        </filter>
        <filter id="art-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="9" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="320" height="200" rx="14" fill="url(#art-bg)" />
      <g opacity="0.16" stroke="#8fa4bd" strokeWidth="0.6">
        {Array.from({ length: 16 }, (_, index) => (
          <line key={index} x1={index * 21} y1="0" x2={index * 21} y2="200" />
        ))}
      </g>
      {children}
    </svg>
  )
}

function Dip({ pins, label, subtitle, width = 108, body = 'art-body' }) {
  const half = pins / 2
  const bodyWidth = width
  const bodyHeight = 56
  const x = 160 - bodyWidth / 2
  const y = 100 - bodyHeight / 2
  const step = bodyWidth / (half + 1)

  return (
    <g filter="url(#art-shadow)">
      {Array.from({ length: half }, (_, index) => {
        const px = x + step * (index + 1)
        return (
          <g key={index}>
            <rect x={px - 3} y={y + bodyHeight} width="6" height="30" rx="1.6" fill="url(#art-metal)" />
            <rect x={px - 3} y={y - 30} width="6" height="30" rx="1.6" fill="url(#art-metal)" />
            <rect x={px - 4.6} y={y - 33} width="9.2" height="5" rx="1.4" fill="#dfe6ef" />
            <rect x={px - 4.6} y={y + bodyHeight + 28} width="9.2" height="5" rx="1.4" fill="#dfe6ef" />
          </g>
        )
      })}
      <rect x={x} y={y} width={bodyWidth} height={bodyHeight} rx="5" fill={`url(#${body})`} />
      <rect x={x + 2} y={y + 2} width={bodyWidth - 4} height={bodyHeight - 4} rx="4" fill="none" stroke="#4b525d" strokeOpacity="0.5" />
      <path d={`M ${x + 6} ${y} a 10 10 0 0 0 20 0 Z`} fill="#0b0d10" />
      <circle cx={x + 16} cy={y + 12} r="3" fill="#6f7885" />
      <text x="160" y={y + bodyHeight / 2 - 4} textAnchor="middle" fill="#e8eef6" fontSize="15" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.06em">
        {label}
      </text>
      <text x="160" y={y + bodyHeight / 2 + 14} textAnchor="middle" fill="#93a0b4" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" letterSpacing="0.14em">
        {subtitle}
      </text>
    </g>
  )
}

const ARTS = {
  timer: () => (
    <Studio label="Ilustración de un NE555 en encapsulado DIP-8">
      <Dip pins={8} label="NE555P" subtitle="TIMER · ASTABLE" width={104} />
    </Studio>
  ),
  counter: () => (
    <Studio label="Ilustración de un CD4017BE en encapsulado DIP-16">
      <Dip pins={16} label="CD4017BE" subtitle="DECADE COUNTER" width={168} />
    </Studio>
  ),
  resistor: () => (
    <Studio label="Ilustración de una resistencia axial con código de colores">
      <g filter="url(#art-shadow)">
        <rect x="40" y="97" width="70" height="5" rx="2.5" fill="url(#art-metal)" />
        <rect x="210" y="97" width="70" height="5" rx="2.5" fill="url(#art-metal)" />
        <rect x="98" y="76" width="124" height="47" rx="21" fill="url(#art-beige)" />
        <rect x="98" y="76" width="124" height="16" rx="8" fill="#ffffff" opacity="0.18" />
        <rect x="112" y="76" width="13" height="47" fill="#7a3b12" />
        <rect x="140" y="76" width="13" height="47" fill="#d62828" />
        <rect x="168" y="76" width="13" height="47" fill="#ffd60a" />
        <rect x="198" y="76" width="10" height="47" fill="#caa22b" />
      </g>
    </Studio>
  ),
  capacitor: () => (
    <Studio label="Ilustración de un capacitor electrolítico">
      <g filter="url(#art-shadow)">
        <rect x="120" y="52" width="80" height="104" rx="10" fill="url(#art-cap)" />
        <ellipse cx="160" cy="52" rx="40" ry="11" fill="#8f98a6" />
        <ellipse cx="160" cy="50" rx="34" ry="8.5" fill="#c3cad4" />
        <path d="M148 50h24M160 42v16" stroke="#7d8794" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="120" y="72" width="17" height="84" fill="#e9eef7" opacity="0.92" />
        <text x="150" y="96" fill="#dfe7f5" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          −
        </text>
        <text x="200" y="96" fill="#9fb4dd" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          +
        </text>
        <text x="166" y="112" fill="#c9d6ee" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          10 µF
        </text>
        <text x="166" y="128" fill="#8fa0c4" fontSize="8" fontFamily="IBM Plex Mono, monospace">
          25 V
        </text>
        <rect x="146" y="152" width="5" height="28" fill="url(#art-metal)" />
        <rect x="170" y="152" width="5" height="28" fill="url(#art-metal)" />
      </g>
    </Studio>
  ),
  led: () => (
    <Studio label="Ilustración de un LED de 5 milímetros encendido">
      <g filter="url(#art-glow)">
        <circle cx="160" cy="88" r="34" fill="#3d7bff" opacity="0.55" />
      </g>
      <g filter="url(#art-shadow)">
        <rect x="147" y="150" width="5" height="34" rx="2" fill="url(#art-metal)" />
        <rect x="169" y="132" width="5" height="52" rx="2" fill="url(#art-metal)" />
        <rect x="132" y="120" width="56" height="14" rx="4" fill="#2b3a63" />
        <path d="M134 122v-30a26 26 0 0 1 52 0v30Z" fill="#5b8cff" opacity="0.9" />
        <path d="M142 118v-24a18 18 0 0 1 36 0v24Z" fill="#a9c4ff" opacity="0.55" />
        <ellipse cx="160" cy="120" rx="28" ry="8" fill="#7fa4ff" opacity="0.65" />
        <circle cx="160" cy="94" r="8" fill="#ffffff" opacity="0.85" />
      </g>
    </Studio>
  ),
  diode: () => (
    <Studio label="Ilustración de un diodo 1N4148">
      <g filter="url(#art-shadow)">
        <rect x="44" y="97" width="76" height="5" rx="2.5" fill="url(#art-metal)" />
        <rect x="200" y="97" width="76" height="5" rx="2.5" fill="url(#art-metal)" />
        <rect x="112" y="84" width="96" height="32" rx="15" fill="url(#art-glass)" />
        <rect x="112" y="84" width="96" height="10" rx="5" fill="#ffffff" opacity="0.16" />
        <rect x="186" y="84" width="12" height="32" fill="#2b2b2b" />
        <rect x="186" y="84" width="3" height="32" fill="#8b8b8b" opacity="0.6" />
      </g>
    </Studio>
  ),
  supply: () => (
    <Studio label="Ilustración de una fuente de laboratorio con display y bornes">
      <g filter="url(#art-shadow)">
        <rect x="34" y="52" width="252" height="110" rx="10" fill="url(#art-panel)" />
        <rect x="34" y="52" width="252" height="16" rx="8" fill="#ffffff" opacity="0.07" />
        <rect x="48" y="76" width="150" height="54" rx="6" fill="#0a0f14" />
        <text x="60" y="112" fill="#ffb45f" fontSize="26" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
          05.00
        </text>
        <text x="150" y="112" fill="#5fe0e6" fontSize="16" fontFamily="IBM Plex Mono, monospace">
          V
        </text>
        <text x="60" y="126" fill="#7b8899" fontSize="7.5" fontFamily="IBM Plex Mono, monospace">
          CV · 0.012 A
        </text>
        <circle cx="236" cy="88" r="17" fill="#12161c" stroke="#4a525d" strokeWidth="2" />
        <circle cx="236" cy="88" r="10" fill="#262d36" />
        <line x1="236" y1="88" x2="236" y2="78" stroke="#ffb45f" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="236" cy="128" r="13" fill="#12161c" stroke="#4a525d" strokeWidth="2" />
        <line x1="236" y1="128" x2="244" y2="122" stroke="#5fe0e6" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="64" cy="148" r="7" fill="#d9342b" />
        <circle cx="86" cy="148" r="7" fill="#1b1d21" stroke="#4a525d" />
        <circle cx="284" cy="70" r="3.4" fill="#63e6a4" />
      </g>
    </Studio>
  ),
  breadboard: () => (
    <Studio label="Ilustración de una protoboard de 830 puntos">
      <g filter="url(#art-shadow)">
        <rect x="26" y="46" width="268" height="108" rx="8" fill="url(#art-board)" />
        <rect x="26" y="46" width="268" height="108" rx="8" fill="none" stroke="#a9a390" />
        <rect x="26" y="60" width="12" height="80" fill="#c2362e" opacity="0.25" />
        <rect x="40" y="60" width="12" height="80" fill="#2f5fbf" opacity="0.22" />
        <rect x="268" y="60" width="12" height="80" fill="#2f5fbf" opacity="0.22" />
        <rect x="282" y="60" width="12" height="80" fill="#c2362e" opacity="0.25" />
        <rect x="74" y="86" width="172" height="14" fill="#d7d4c5" />
        {Array.from({ length: 10 }, (_, column) =>
          Array.from({ length: 7 }, (_, row) => (
            <circle
              key={`${column}-${row}`}
              cx={80 + column * 18}
              cy={66 + row * 6.6}
              r="2.1"
              fill="#2b2b2a"
            />
          )),
        )}
        {Array.from({ length: 10 }, (_, column) =>
          Array.from({ length: 7 }, (_, row) => (
            <circle
              key={`b-${column}-${row}`}
              cx={80 + column * 18}
              cy={106 + row * 6.6}
              r="2.1"
              fill="#2b2b2a"
            />
          )),
        )}
      </g>
    </Studio>
  ),
}

export function ComponentArt({ id }) {
  const Art = ARTS[id] ?? ARTS.breadboard
  return <Art />
}
