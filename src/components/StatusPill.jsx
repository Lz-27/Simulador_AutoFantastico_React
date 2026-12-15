const LABELS = {
  fault: 'Falla',
  danger: 'Revisar',
  warn: 'Aviso',
  ok: 'Simulando',
}

export function StatusPill({ paused, level = 'ok' }) {
  const tone = paused ? 'paused' : level
  return (
    <span className="status-pill" data-paused={paused || undefined} data-tone={tone} role="status">
      <span className="status-pill__dot" aria-hidden="true" />
      {paused ? 'En pausa' : LABELS[level] ?? LABELS.ok}
    </span>
  )
}
